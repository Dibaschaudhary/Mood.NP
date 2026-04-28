const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get('/', async (_req, res) => {
  try {
    const species = await prisma.species.findMany({
      orderBy: { commonName: 'asc' },
    });
    res.json(species);
  } catch (err) {
    console.error('List species error:', err);
    res.status(500).json({ error: 'Failed to fetch species' });
  }
});

module.exports = router;
