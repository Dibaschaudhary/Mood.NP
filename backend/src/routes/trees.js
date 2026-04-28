const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { z } = require('zod');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    cb(null, ext && mime);
  },
});

const treeSchema = z.object({
  clientId: z.string().uuid(),
  surveyId: z.string().uuid(),
  species: z.string().min(1),
  speciesOther: z.string().optional().nullable(),
  dbh: z.number().positive(),
  height: z.number().positive().optional().nullable(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().optional().nullable(),
  notes: z.string().optional().nullable(),
});

router.use(authenticate);

router.get('/survey/:surveyId', async (req, res) => {
  try {
    const survey = await prisma.survey.findFirst({
      where: { id: req.params.surveyId, userId: req.user.id },
    });
    if (!survey) return res.status(404).json({ error: 'Survey not found' });

    const trees = await prisma.tree.findMany({
      where: { surveyId: req.params.surveyId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(trees);
  } catch (err) {
    console.error('List trees error:', err);
    res.status(500).json({ error: 'Failed to fetch trees' });
  }
});

router.post('/', upload.single('photo'), async (req, res) => {
  try {
    const body = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body;
    const data = treeSchema.parse({
      ...body,
      dbh: Number(body.dbh),
      height: body.height ? Number(body.height) : null,
      latitude: Number(body.latitude),
      longitude: Number(body.longitude),
      accuracy: body.accuracy ? Number(body.accuracy) : null,
    });

    const survey = await prisma.survey.findFirst({
      where: { clientId: data.surveyId, userId: req.user.id },
    });
    if (!survey) {
      const surveyById = await prisma.survey.findFirst({
        where: { id: data.surveyId, userId: req.user.id },
      });
      if (!surveyById) return res.status(404).json({ error: 'Survey not found' });
      data.surveyId = surveyById.id;
    } else {
      data.surveyId = survey.id;
    }

    const tree = await prisma.tree.create({
      data: {
        ...data,
        photoUrl: req.file ? `/uploads/${req.file.filename}` : null,
        syncedAt: new Date(),
      },
    });
    res.status(201).json(tree);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.errors });
    }
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Tree with this client ID already exists' });
    }
    console.error('Create tree error:', err);
    res.status(500).json({ error: 'Failed to create tree' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const tree = await prisma.tree.findUnique({
      where: { id: req.params.id },
      include: { survey: true },
    });
    if (!tree || tree.survey.userId !== req.user.id) {
      return res.status(404).json({ error: 'Tree not found' });
    }

    await prisma.tree.delete({ where: { id: req.params.id } });
    res.json({ message: 'Tree deleted' });
  } catch (err) {
    console.error('Delete tree error:', err);
    res.status(500).json({ error: 'Failed to delete tree' });
  }
});

module.exports = router;
