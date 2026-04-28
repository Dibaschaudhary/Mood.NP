const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.post('/push', async (req, res) => {
  try {
    const { surveys = [], trees = [] } = req.body;
    const results = { surveys: [], trees: [], errors: [] };

    for (const survey of surveys) {
      try {
        const existing = await prisma.survey.findUnique({
          where: { clientId: survey.clientId },
        });

        if (existing) {
          const serverUpdated = existing.updatedAt;
          const clientUpdated = new Date(survey.updatedAt);

          if (clientUpdated >= serverUpdated) {
            const updated = await prisma.survey.update({
              where: { clientId: survey.clientId },
              data: {
                name: survey.name,
                description: survey.description,
                status: survey.status,
                startDate: new Date(survey.startDate),
                endDate: survey.endDate ? new Date(survey.endDate) : null,
                latitude: survey.latitude,
                longitude: survey.longitude,
                syncedAt: new Date(),
              },
            });
            results.surveys.push({ clientId: survey.clientId, serverId: updated.id, action: 'updated' });
          } else {
            results.surveys.push({ clientId: survey.clientId, serverId: existing.id, action: 'skipped_server_newer' });
          }
        } else {
          const created = await prisma.survey.create({
            data: {
              clientId: survey.clientId,
              name: survey.name,
              description: survey.description,
              status: survey.status || 'IN_PROGRESS',
              startDate: new Date(survey.startDate),
              endDate: survey.endDate ? new Date(survey.endDate) : null,
              latitude: survey.latitude,
              longitude: survey.longitude,
              userId: req.user.id,
              syncedAt: new Date(),
            },
          });
          results.surveys.push({ clientId: survey.clientId, serverId: created.id, action: 'created' });
        }
      } catch (err) {
        results.errors.push({ type: 'survey', clientId: survey.clientId, error: err.message });
      }
    }

    for (const tree of trees) {
      try {
        const survey = await prisma.survey.findUnique({
          where: { clientId: tree.surveyClientId || tree.surveyId },
        });
        if (!survey) {
          results.errors.push({ type: 'tree', clientId: tree.clientId, error: 'Survey not found' });
          continue;
        }

        const existing = await prisma.tree.findUnique({
          where: { clientId: tree.clientId },
        });

        if (existing) {
          const serverUpdated = existing.updatedAt;
          const clientUpdated = new Date(tree.updatedAt);

          if (clientUpdated >= serverUpdated) {
            const updated = await prisma.tree.update({
              where: { clientId: tree.clientId },
              data: {
                species: tree.species,
                speciesOther: tree.speciesOther,
                dbh: tree.dbh,
                height: tree.height,
                latitude: tree.latitude,
                longitude: tree.longitude,
                accuracy: tree.accuracy,
                notes: tree.notes,
                syncedAt: new Date(),
              },
            });
            results.trees.push({ clientId: tree.clientId, serverId: updated.id, action: 'updated' });
          } else {
            results.trees.push({ clientId: tree.clientId, serverId: existing.id, action: 'skipped_server_newer' });
          }
        } else {
          const created = await prisma.tree.create({
            data: {
              clientId: tree.clientId,
              surveyId: survey.id,
              species: tree.species,
              speciesOther: tree.speciesOther,
              dbh: tree.dbh,
              height: tree.height,
              latitude: tree.latitude,
              longitude: tree.longitude,
              accuracy: tree.accuracy,
              notes: tree.notes,
              photoUrl: tree.photoUrl,
              syncedAt: new Date(),
            },
          });
          results.trees.push({ clientId: tree.clientId, serverId: created.id, action: 'created' });
        }
      } catch (err) {
        results.errors.push({ type: 'tree', clientId: tree.clientId, error: err.message });
      }
    }

    res.json({
      success: true,
      synced: {
        surveys: results.surveys.length,
        trees: results.trees.length,
        errors: results.errors.length,
      },
      details: results,
    });
  } catch (err) {
    console.error('Sync push error:', err);
    res.status(500).json({ error: 'Sync failed' });
  }
});

router.get('/pull', async (req, res) => {
  try {
    const since = req.query.since ? new Date(req.query.since) : new Date(0);

    const surveys = await prisma.survey.findMany({
      where: {
        userId: req.user.id,
        updatedAt: { gt: since },
      },
      include: { trees: true },
    });

    res.json({ surveys, serverTime: new Date().toISOString() });
  } catch (err) {
    console.error('Sync pull error:', err);
    res.status(500).json({ error: 'Pull failed' });
  }
});

module.exports = router;
