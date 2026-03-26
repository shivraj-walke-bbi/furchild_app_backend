

import express from 'express';
import cors from 'cors';
import pinoHttp from 'pino-http';
import pino from 'pino';
import petRoutes from './routes/pet.routes';
import { errorHandler } from './middleware/errorHandler';

const logger = pino({ transport: { target: 'pino-pretty' } });

const app = express();

const PORT = process.env.PORT ?? 3000;


app.use(cors());

app.use(express.json());

app.use(pinoHttp({ logger }));


app.use('/api', petRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});


app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`🚀 Furchild BFF running on http://localhost:${PORT}`);
});

export default app;