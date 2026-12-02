import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  getModelSummary,
  predictCvdRisk,
  validatePatientInput,
} from './src/ml/predictor.ts';
import type { PatientInput } from './src/ml/types.ts';

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'heartcast-cvd-risk' });
  });

  app.get('/api/model-info', (_req, res) => {
    res.json(getModelSummary());
  });

  app.post('/api/predict', (req, res) => {
    const body = req.body as Partial<PatientInput> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const input: PatientInput = {
      age: Number(body.age),
      sex: body.sex === 'Male' ? 'Male' : 'Female',
      education: body.education ?? 'HS Degree',
      currentSmoker: Boolean(body.currentSmoker),
      cigsPerDay: Number(body.cigsPerDay),
      bpMeds: Boolean(body.bpMeds),
      prevalentStroke: Boolean(body.prevalentStroke),
      prevalentHyp: Boolean(body.prevalentHyp),
      diabetes: Boolean(body.diabetes),
      totChol: Number(body.totChol),
      sysBP: Number(body.sysBP),
      diaBP: Number(body.diaBP),
      bmi: Number(body.bmi),
      heartRate: Number(body.heartRate),
      glucose: Number(body.glucose),
    };

    const errors = validatePatientInput(input);
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Validation failed.', fieldErrors: errors });
      return;
    }

    try {
      const prediction = predictCvdRisk(input);
      res.json(prediction);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to compute risk prediction.';
      res.status(400).json({ error: message });
    }
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const isDev =
    process.env.VITE_DEV === 'true' ||
    (process.env.NODE_ENV !== 'production' && !fs.existsSync(distIndex));

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('{*splat}', (_req, res) => {
      res.sendFile(distIndex);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HeartCast server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HeartCast server:', err);
  process.exit(1);
});
