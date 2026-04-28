const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const prisma = new PrismaClient();

const SPECIES_LIST = [
  { commonName: 'Douglas Fir', scientific: 'Pseudotsuga menziesii', category: 'Conifer' },
  { commonName: 'Western Red Cedar', scientific: 'Thuja plicata', category: 'Conifer' },
  { commonName: 'Sitka Spruce', scientific: 'Picea sitchensis', category: 'Conifer' },
  { commonName: 'Ponderosa Pine', scientific: 'Pinus ponderosa', category: 'Conifer' },
  { commonName: 'Lodgepole Pine', scientific: 'Pinus contorta', category: 'Conifer' },
  { commonName: 'White Oak', scientific: 'Quercus alba', category: 'Hardwood' },
  { commonName: 'Red Maple', scientific: 'Acer rubrum', category: 'Hardwood' },
  { commonName: 'Paper Birch', scientific: 'Betula papyrifera', category: 'Hardwood' },
  { commonName: 'Trembling Aspen', scientific: 'Populus tremuloides', category: 'Hardwood' },
  { commonName: 'Black Walnut', scientific: 'Juglans nigra', category: 'Hardwood' },
  { commonName: 'Sugar Maple', scientific: 'Acer saccharum', category: 'Hardwood' },
  { commonName: 'Eastern White Pine', scientific: 'Pinus strobus', category: 'Conifer' },
  { commonName: 'Balsam Fir', scientific: 'Abies balsamea', category: 'Conifer' },
  { commonName: 'Black Spruce', scientific: 'Picea mariana', category: 'Conifer' },
  { commonName: 'Yellow Birch', scientific: 'Betula alleghaniensis', category: 'Hardwood' },
];

async function main() {
  console.log('Seeding database...');

  await prisma.species.createMany({
    data: SPECIES_LIST.map((s) => ({ ...s, id: uuidv4() })),
    skipDuplicates: true,
  });
  console.log(`Seeded ${SPECIES_LIST.length} species`);

  const adminPassword = await bcrypt.hash('admin123', 10);
  const workerPassword = await bcrypt.hash('worker123', 10);

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      id: uuidv4(),
      username: 'admin',
      email: 'admin@forestinventory.app',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  const worker = await prisma.user.upsert({
    where: { username: 'fieldworker1' },
    update: {},
    create: {
      id: uuidv4(),
      username: 'fieldworker1',
      email: 'worker1@forestinventory.app',
      password: workerPassword,
      role: 'FIELD_WORKER',
    },
  });

  console.log('Seeded users:', admin.username, worker.username);

  const surveyId = uuidv4();
  const surveyClientId = uuidv4();
  const survey = await prisma.survey.upsert({
    where: { clientId: surveyClientId },
    update: {},
    create: {
      id: surveyId,
      clientId: surveyClientId,
      name: 'North Ridge Survey - Spring 2024',
      description: 'Annual inventory of North Ridge forest section A',
      status: 'IN_PROGRESS',
      startDate: new Date('2024-04-01'),
      latitude: 48.4284,
      longitude: -123.3656,
      userId: worker.id,
      syncedAt: new Date(),
    },
  });

  const sampleTrees = [];
  for (let i = 0; i < 25; i++) {
    const species = SPECIES_LIST[Math.floor(Math.random() * SPECIES_LIST.length)];
    sampleTrees.push({
      id: uuidv4(),
      clientId: uuidv4(),
      surveyId: survey.id,
      species: species.commonName,
      dbh: parseFloat((15 + Math.random() * 85).toFixed(1)),
      height: parseFloat((5 + Math.random() * 45).toFixed(1)),
      latitude: 48.4284 + (Math.random() - 0.5) * 0.01,
      longitude: -123.3656 + (Math.random() - 0.5) * 0.01,
      accuracy: parseFloat((3 + Math.random() * 15).toFixed(1)),
      notes: i % 5 === 0 ? 'Some visible bark damage' : null,
      syncedAt: new Date(),
    });
  }

  await prisma.tree.createMany({ data: sampleTrees, skipDuplicates: true });
  console.log(`Seeded ${sampleTrees.length} sample trees`);

  console.log('\n--- Test Accounts ---');
  console.log('Admin: admin / admin123');
  console.log('Field Worker: fieldworker1 / worker123');
  console.log('---');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
