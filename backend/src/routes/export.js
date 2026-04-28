const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { createObjectCsvStringifier } = require('csv-writer');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get('/csv/survey/:surveyId', async (req, res) => {
  try {
    const survey = await prisma.survey.findFirst({
      where: { id: req.params.surveyId, userId: req.user.id },
      include: { trees: true },
    });
    if (!survey) return res.status(404).json({ error: 'Survey not found' });

    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'id', title: 'Tree ID' },
        { id: 'species', title: 'Species' },
        { id: 'speciesOther', title: 'Species (Other)' },
        { id: 'dbh', title: 'DBH (cm)' },
        { id: 'height', title: 'Height (m)' },
        { id: 'latitude', title: 'Latitude' },
        { id: 'longitude', title: 'Longitude' },
        { id: 'accuracy', title: 'GPS Accuracy (m)' },
        { id: 'notes', title: 'Notes' },
        { id: 'createdAt', title: 'Recorded At' },
      ],
    });

    const records = survey.trees.map((t) => ({
      id: t.clientId,
      species: t.species,
      speciesOther: t.speciesOther || '',
      dbh: t.dbh,
      height: t.height || '',
      latitude: t.latitude,
      longitude: t.longitude,
      accuracy: t.accuracy || '',
      notes: t.notes || '',
      createdAt: t.createdAt.toISOString(),
    }));

    const csv = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(records);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=survey-${survey.name.replace(/\s+/g, '_')}.csv`);
    res.send(csv);
  } catch (err) {
    console.error('Export CSV error:', err);
    res.status(500).json({ error: 'Export failed' });
  }
});

router.get('/report/survey/:surveyId', async (req, res) => {
  try {
    const survey = await prisma.survey.findFirst({
      where: { id: req.params.surveyId, userId: req.user.id },
      include: { trees: true, user: { select: { username: true } } },
    });
    if (!survey) return res.status(404).json({ error: 'Survey not found' });

    const speciesCounts = {};
    let totalDbh = 0;
    let totalHeight = 0;
    let heightCount = 0;

    for (const tree of survey.trees) {
      speciesCounts[tree.species] = (speciesCounts[tree.species] || 0) + 1;
      totalDbh += tree.dbh;
      if (tree.height) {
        totalHeight += tree.height;
        heightCount++;
      }
    }

    const report = {
      survey: {
        name: survey.name,
        description: survey.description,
        status: survey.status,
        startDate: survey.startDate,
        endDate: survey.endDate,
        collector: survey.user.username,
      },
      summary: {
        totalTrees: survey.trees.length,
        speciesCount: Object.keys(speciesCounts).length,
        averageDbh: survey.trees.length ? (totalDbh / survey.trees.length).toFixed(2) : 0,
        averageHeight: heightCount ? (totalHeight / heightCount).toFixed(2) : 0,
        speciesDistribution: speciesCounts,
      },
      generatedAt: new Date().toISOString(),
    };

    res.json(report);
  } catch (err) {
    console.error('Report error:', err);
    res.status(500).json({ error: 'Report generation failed' });
  }
});

module.exports = router;
