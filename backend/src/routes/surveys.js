const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { z } = require('zod');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const surveySchema = z.object({
  clientId: z.string().uuid(),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  status: z.enum(['IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
  startDate: z.string(),
  endDate: z.string().optional().nullable(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
});

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const surveys = await prisma.survey.findMany({
      where: { userId: req.user.id },
      include: { _count: { select: { trees: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(surveys);
  } catch (err) {
    console.error('List surveys error:', err);
    res.status(500).json({ error: 'Failed to fetch surveys' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const survey = await prisma.survey.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { trees: true },
    });
    if (!survey) return res.status(404).json({ error: 'Survey not found' });
    res.json(survey);
  } catch (err) {
    console.error('Get survey error:', err);
    res.status(500).json({ error: 'Failed to fetch survey' });
  }
});

router.post('/', async (req, res) => {
  try {
    const data = surveySchema.parse(req.body);
    const survey = await prisma.survey.create({
      data: {
        clientId: data.clientId,
        name: data.name,
        description: data.description,
        status: data.status || 'IN_PROGRESS',
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        latitude: data.latitude,
        longitude: data.longitude,
        userId: req.user.id,
        syncedAt: new Date(),
      },
    });
    res.status(201).json(survey);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.errors });
    }
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Survey with this client ID already exists' });
    }
    console.error('Create survey error:', err);
    res.status(500).json({ error: 'Failed to create survey' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const existing = await prisma.survey.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Survey not found' });

    const data = surveySchema.partial().parse(req.body);
    const survey = await prisma.survey.update({
      where: { id: req.params.id },
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
    });
    res.json(survey);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.errors });
    }
    console.error('Update survey error:', err);
    res.status(500).json({ error: 'Failed to update survey' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const existing = await prisma.survey.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Survey not found' });

    await prisma.survey.delete({ where: { id: req.params.id } });
    res.json({ message: 'Survey deleted' });
  } catch (err) {
    console.error('Delete survey error:', err);
    res.status(500).json({ error: 'Failed to delete survey' });
  }
});

module.exports = router;
