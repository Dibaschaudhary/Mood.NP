import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ───────────────────────────── Constants ─────────────────────────────

const FINGER_NAMES = ['thumb', 'index', 'middle', 'ring', 'pinky'];

// MediaPipe landmark indices per finger: [MCP, PIP, DIP, TIP]
const FINGER_LANDMARKS = {
  thumb:  [1, 2, 3, 4],
  index:  [5, 6, 7, 8],
  middle: [9, 10, 11, 12],
  ring:   [13, 14, 15, 16],
  pinky:  [17, 18, 19, 20],
};

// Segment lengths for the 3D hand (relative units)
const SEGMENT_LENGTHS = {
  thumb:  [0.35, 0.28, 0.22],
  index:  [0.45, 0.30, 0.20],
  middle: [0.50, 0.33, 0.22],
  ring:   [0.45, 0.30, 0.20],
  pinky:  [0.35, 0.25, 0.18],
};

// MCP positions on the palm (x, y relative to wrist)
const MCP_OFFSETS = {
  thumb:  new THREE.Vector3( 0.35,  0.15, 0.05),
  index:  new THREE.Vector3( 0.22,  0.55, 0),
  middle: new THREE.Vector3( 0.05,  0.58, 0),
  ring:   new THREE.Vector3(-0.12,  0.53, 0),
  pinky:  new THREE.Vector3(-0.28,  0.45, 0),
};

const ROBOT_COLORS = {
  joint:   0x00c8ff,
  segment: 0x1a2a3a,
  palm:    0x0d1b2a,
  glow:    0x00c8ff,
  tip:     0x7ed957,
};

// ───────────────────────────── State ─────────────────────────────────

let camera, scene, renderer, controls;
let handGroup, palmMesh;
const fingerJoints = {};   // { thumb: [joint0, joint1, joint2], ... }
const fingerSegments = {}; // { thumb: [seg0, seg1, seg2], ... }

let stream = null;
let handDetector = null;
let isRunning = false;
let lastLandmarks = null;
let handDetected = false;

// FPS tracking
let frameCount = 0;
let lastFpsTime = performance.now();
let currentFps = 0;

// Smoothing
const smoothedAngles = {};
const SMOOTH_FACTOR = 0.35;

// ───────────────────────────── DOM ───────────────────────────────────

const canvas = document.getElementById('three-canvas');
const video = document.getElementById('webcam');
const landmarkCanvas = document.getElementById('landmark-canvas');
const landmarkCtx = landmarkCanvas.getContext('2d');
const webcamContainer = document.getElementById('webcam-container');
const toggleBtn = document.getElementById('toggle-btn');
const fpsCounter = document.getElementById('fps-counter');
const trackingStatus = document.getElementById('tracking-status');

toggleBtn.addEventListener('click', toggleCamera);

// ───────────────────────────── Three.js Setup ───────────────────────

function initScene() {
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0a0f, 0.15);

  camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 1.5, 3.5);

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(0, 0.8, 0);
  controls.update();

  // Lights
  const ambient = new THREE.AmbientLight(0x334455, 0.8);
  scene.add(ambient);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
  dirLight.position.set(3, 5, 4);
  scene.add(dirLight);

  const pointLight = new THREE.PointLight(0x00c8ff, 2, 10);
  pointLight.position.set(0, 2, 2);
  scene.add(pointLight);

  const backLight = new THREE.PointLight(0x4444ff, 1.5, 10);
  backLight.position.set(-2, 1, -3);
  scene.add(backLight);

  // Ground reference grid
  const gridHelper = new THREE.GridHelper(6, 30, 0x112233, 0x0a1520);
  gridHelper.position.y = -0.5;
  scene.add(gridHelper);

  buildRoboticHand();

  window.addEventListener('resize', onResize);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// ───────────────────────────── Build 3D Hand ────────────────────────

function createJointSphere(radius, color) {
  const geo = new THREE.SphereGeometry(radius, 16, 16);
  const mat = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.7,
    roughness: 0.3,
    emissive: color,
    emissiveIntensity: 0.15,
  });
  return new THREE.Mesh(geo, mat);
}

function createSegmentCylinder(length, radius, color) {
  const geo = new THREE.CylinderGeometry(radius * 0.85, radius, length, 12);
  geo.translate(0, length / 2, 0);
  const mat = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.8,
    roughness: 0.25,
    emissive: 0x001122,
    emissiveIntensity: 0.1,
  });
  return new THREE.Mesh(geo, mat);
}

function buildRoboticHand() {
  handGroup = new THREE.Group();
  scene.add(handGroup);

  // Palm
  const palmShape = new THREE.Shape();
  palmShape.moveTo(-0.35, 0);
  palmShape.lineTo(-0.32, 0.45);
  palmShape.lineTo(-0.20, 0.55);
  palmShape.lineTo(0.15, 0.58);
  palmShape.lineTo(0.30, 0.50);
  palmShape.lineTo(0.40, 0.20);
  palmShape.lineTo(0.35, 0);
  palmShape.lineTo(-0.35, 0);

  const extrudeSettings = { depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 };
  const palmGeo = new THREE.ExtrudeGeometry(palmShape, extrudeSettings);
  palmGeo.translate(0, 0, -0.06);
  const palmMat = new THREE.MeshStandardMaterial({
    color: ROBOT_COLORS.palm,
    metalness: 0.85,
    roughness: 0.2,
    emissive: 0x001a2e,
    emissiveIntensity: 0.2,
  });
  palmMesh = new THREE.Mesh(palmGeo, palmMat);
  handGroup.add(palmMesh);

  // Wrist joint
  const wristJoint = createJointSphere(0.08, ROBOT_COLORS.joint);
  wristJoint.position.set(0, 0, 0);
  handGroup.add(wristJoint);

  // Build fingers
  for (const finger of FINGER_NAMES) {
    const joints = [];
    const segments = [];
    const lengths = SEGMENT_LENGTHS[finger];
    const mcpPos = MCP_OFFSETS[finger];

    let parent = handGroup;
    let currentPos = mcpPos.clone();

    for (let i = 0; i < 3; i++) {
      // Joint pivot
      const pivot = new THREE.Group();
      pivot.position.copy(i === 0 ? currentPos : new THREE.Vector3(0, lengths[i - 1], 0));
      parent.add(pivot);

      // Joint sphere
      const jointMesh = createJointSphere(0.04, ROBOT_COLORS.joint);
      pivot.add(jointMesh);

      // Segment cylinder
      const seg = createSegmentCylinder(lengths[i], 0.03, ROBOT_COLORS.segment);
      pivot.add(seg);

      joints.push(pivot);
      segments.push(seg);
      parent = pivot;
      currentPos = new THREE.Vector3(0, 0, 0);
    }

    // Fingertip
    const tipSphere = createJointSphere(0.035, ROBOT_COLORS.tip);
    tipSphere.position.set(0, lengths[2], 0);
    joints[2].add(tipSphere);

    fingerJoints[finger] = joints;
    fingerSegments[finger] = segments;

    // Initialize smoothed angles
    smoothedAngles[finger] = [0, 0, 0];
  }

  // Position the hand
  handGroup.position.set(0, 0.5, 0);
  handGroup.rotation.x = -0.2;
}

// ───────────────────────────── MediaPipe ─────────────────────────────

async function loadMediaPipe() {
  const { Hands } = await import(
    'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js'
  );

  // Also load drawing utils and camera utils
  await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils@0.3.1675466124/drawing_utils.js');
  await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils@0.3.1675466862/camera_utils.js');

  handDetector = new Hands({
    locateFile: (file) =>
      `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`,
  });

  handDetector.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.6,
  });

  handDetector.onResults(onHandResults);
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

// ───────────────────────────── Camera ────────────────────────────────

async function toggleCamera() {
  if (isRunning) {
    stopCamera();
  } else {
    await startCamera();
  }
}

async function startCamera() {
  toggleBtn.disabled = true;
  toggleBtn.textContent = 'LOADING...';

  try {
    if (!handDetector) {
      await loadMediaPipe();
    }

    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: 'user' },
    });

    video.srcObject = stream;
    await video.play();

    landmarkCanvas.width = video.videoWidth;
    landmarkCanvas.height = video.videoHeight;

    webcamContainer.classList.add('active');
    isRunning = true;

    toggleBtn.textContent = 'STOP CAMERA';
    toggleBtn.classList.remove('btn-start');
    toggleBtn.classList.add('btn-stop');
    toggleBtn.disabled = false;

    sendFrame();
  } catch (err) {
    console.error('Camera error:', err);
    toggleBtn.textContent = 'START CAMERA';
    toggleBtn.disabled = false;
    alert('Could not access camera. Please allow camera permissions.');
  }
}

function stopCamera() {
  isRunning = false;

  if (stream) {
    stream.getTracks().forEach((t) => t.stop());
    stream = null;
  }

  video.srcObject = null;
  webcamContainer.classList.remove('active');
  handDetected = false;
  lastLandmarks = null;

  trackingStatus.textContent = 'HAND: NOT DETECTED';
  trackingStatus.className = 'status-off';

  toggleBtn.textContent = 'START CAMERA';
  toggleBtn.classList.remove('btn-stop');
  toggleBtn.classList.add('btn-start');
}

async function sendFrame() {
  if (!isRunning) return;
  try {
    await handDetector.send({ image: video });
  } catch (e) {
    console.warn('Frame send error:', e);
  }
  // Schedule next frame slightly after to keep UI responsive
  setTimeout(sendFrame, 1000 / 30); // 30 fps capture rate
}

// ───────────────────────────── Hand Results ──────────────────────────

function onHandResults(results) {
  // Draw landmarks on webcam overlay
  landmarkCtx.clearRect(0, 0, landmarkCanvas.width, landmarkCanvas.height);

  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const landmarks = results.multiHandLandmarks[0];
    lastLandmarks = landmarks;
    handDetected = true;

    trackingStatus.textContent = 'HAND: TRACKING';
    trackingStatus.className = 'status-on';

    // Draw landmarks on small preview
    drawLandmarks(landmarks);
  } else {
    handDetected = false;
    lastLandmarks = null;

    trackingStatus.textContent = 'HAND: NOT DETECTED';
    trackingStatus.className = 'status-off';
  }
}

function drawLandmarks(landmarks) {
  const w = landmarkCanvas.width;
  const h = landmarkCanvas.height;
  const ctx = landmarkCtx;

  // Connections
  const connections = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [0,9],[9,10],[10,11],[11,12],
    [0,13],[13,14],[14,15],[15,16],
    [0,17],[17,18],[18,19],[19,20],
    [5,9],[9,13],[13,17],
  ];

  ctx.strokeStyle = 'rgba(0, 200, 255, 0.6)';
  ctx.lineWidth = 2;
  for (const [a, b] of connections) {
    ctx.beginPath();
    ctx.moveTo(landmarks[a].x * w, landmarks[a].y * h);
    ctx.lineTo(landmarks[b].x * w, landmarks[b].y * h);
    ctx.stroke();
  }

  // Points
  for (let i = 0; i < landmarks.length; i++) {
    const lm = landmarks[i];
    ctx.beginPath();
    ctx.arc(lm.x * w, lm.y * h, 3, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? '#ff4444' : '#00c8ff';
    ctx.fill();
  }
}

// ───────────────────────────── Angle Calculation ─────────────────────

function landmarkToVec3(lm) {
  return new THREE.Vector3(lm.x, lm.y, lm.z);
}

function angleBetweenVectors(v1, v2) {
  const dot = v1.dot(v2);
  const cross = new THREE.Vector3().crossVectors(v1, v2);
  return Math.atan2(cross.length(), dot);
}

function calcFingerAngles(landmarks, fingerName) {
  const indices = FINGER_LANDMARKS[fingerName];
  const wrist = landmarkToVec3(landmarks[0]);
  const angles = [];

  // For each joint (MCP, PIP, DIP), calculate the bend angle
  for (let i = 0; i < 3; i++) {
    let prevPoint, currentPoint, nextPoint;

    if (i === 0) {
      prevPoint = wrist;
    } else {
      prevPoint = landmarkToVec3(landmarks[indices[i - 1]]);
    }

    currentPoint = landmarkToVec3(landmarks[indices[i]]);
    nextPoint = landmarkToVec3(landmarks[indices[i + 1]]);

    const v1 = new THREE.Vector3().subVectors(prevPoint, currentPoint).normalize();
    const v2 = new THREE.Vector3().subVectors(nextPoint, currentPoint).normalize();

    let angle = angleBetweenVectors(v1, v2);
    // Convert to bend angle (straight = 0, fully bent ~ PI)
    angle = Math.PI - angle;

    // Clamp
    angle = Math.max(0, Math.min(angle, Math.PI * 0.55));

    angles.push(angle);
  }

  return angles;
}

function calcWristRotation(landmarks) {
  const wrist = landmarkToVec3(landmarks[0]);
  const indexMcp = landmarkToVec3(landmarks[5]);
  const pinkyMcp = landmarkToVec3(landmarks[17]);
  const middleMcp = landmarkToVec3(landmarks[9]);

  // Up direction of hand (wrist to middle finger base)
  const up = new THREE.Vector3().subVectors(middleMcp, wrist).normalize();

  // Side direction (index to pinky)
  const side = new THREE.Vector3().subVectors(pinkyMcp, indexMcp).normalize();

  // Forward (normal to hand plane)
  const forward = new THREE.Vector3().crossVectors(up, side).normalize();

  // Calculate rotation angles
  const rotY = Math.atan2(side.x, side.z);
  const rotX = Math.atan2(-up.z, up.y);
  const rotZ = Math.atan2(side.y, side.x);

  return { rotX, rotY, rotZ };
}

// ───────────────────────────── Update 3D Hand ───────────────────────

function updateRoboticHand() {
  if (!lastLandmarks) {
    // Slowly return to rest pose
    for (const finger of FINGER_NAMES) {
      for (let i = 0; i < 3; i++) {
        smoothedAngles[finger][i] *= 0.95;
        fingerJoints[finger][i].rotation.x = -smoothedAngles[finger][i];
      }
    }
    // Reset hand rotation
    handGroup.rotation.x += (-0.2 - handGroup.rotation.x) * 0.05;
    handGroup.rotation.y *= 0.95;
    handGroup.rotation.z *= 0.95;
    return;
  }

  // Update finger bending
  for (const finger of FINGER_NAMES) {
    const rawAngles = calcFingerAngles(lastLandmarks, finger);

    for (let i = 0; i < 3; i++) {
      // Smooth the angle
      smoothedAngles[finger][i] +=
        (rawAngles[i] - smoothedAngles[finger][i]) * SMOOTH_FACTOR;

      // Apply rotation (negative X to bend forward)
      fingerJoints[finger][i].rotation.x = -smoothedAngles[finger][i];
    }
  }

  // Update wrist rotation
  const wristRot = calcWristRotation(lastLandmarks);

  // Mirror the hand: negate Y rotation for mirror effect
  const targetRotX = -0.2 + wristRot.rotX * 0.5;
  const targetRotY = -wristRot.rotY * 0.6;
  const targetRotZ = wristRot.rotZ * 0.3;

  handGroup.rotation.x += (targetRotX - handGroup.rotation.x) * 0.12;
  handGroup.rotation.y += (targetRotY - handGroup.rotation.y) * 0.12;
  handGroup.rotation.z += (targetRotZ - handGroup.rotation.z) * 0.12;
}

// ───────────────────────────── Glow Pulse ────────────────────────────

function updateGlow(time) {
  const pulse = 0.15 + Math.sin(time * 2) * 0.08;

  for (const finger of FINGER_NAMES) {
    for (let i = 0; i < 3; i++) {
      const joint = fingerJoints[finger][i].children[0]; // joint sphere
      if (joint && joint.material) {
        joint.material.emissiveIntensity = handDetected ? pulse + 0.1 : pulse;
      }
    }
  }

  if (palmMesh && palmMesh.material) {
    palmMesh.material.emissiveIntensity = handDetected ? 0.3 : 0.15;
  }
}

// ───────────────────────────── Render Loop ───────────────────────────

function animate(time) {
  requestAnimationFrame(animate);

  const t = time * 0.001;

  // FPS calculation
  frameCount++;
  if (time - lastFpsTime >= 1000) {
    currentFps = frameCount;
    frameCount = 0;
    lastFpsTime = time;
    fpsCounter.textContent = `FPS: ${currentFps}`;
  }

  updateRoboticHand();
  updateGlow(t);
  controls.update();
  renderer.render(scene, camera);
}

// ───────────────────────────── Init ──────────────────────────────────

initScene();
requestAnimationFrame(animate);
