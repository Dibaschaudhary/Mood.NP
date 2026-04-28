const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticate);
router.use(requireAdmin);

router.get('/stats', async (_req, res) => {
  try {
    const [userCount, surveyCount, treeCount] = await Promise.all([
      prisma.user.count(),
      prisma.survey.count(),
      prisma.tree.count(),
    ]);

    const recentSurveys = await prisma.survey.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { username: true } },
        _count: { select: { trees: true } },
      },
    });

    const speciesDistribution = await prisma.tree.groupBy({
      by: ['species'],
      _count: { species: true },
      orderBy: { _count: { species: 'desc' } },
      take: 20,
    });

    res.json({
      totals: { users: userCount, surveys: surveyCount, trees: treeCount },
      recentSurveys,
      speciesDistribution: speciesDistribution.map((s) => ({
        species: s.species,
        count: s._count.species,
      })),
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

router.get('/surveys', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [surveys, total] = await Promise.all([
      prisma.survey.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { username: true } },
          _count: { select: { trees: true } },
        },
      }),
      prisma.survey.count(),
    ]);

    res.json({ surveys, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Admin surveys error:', err);
    res.status(500).json({ error: 'Failed to fetch surveys' });
  }
});

router.get('/trees', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    const surveyId = req.query.surveyId;

    const where = surveyId ? { surveyId } : {};

    const [trees, total] = await Promise.all([
      prisma.tree.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { survey: { select: { name: true } } },
      }),
      prisma.tree.count({ where }),
    ]);

    res.json({ trees, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Admin trees error:', err);
    res.status(500).json({ error: 'Failed to fetch trees' });
  }
});

module.exports = router;
