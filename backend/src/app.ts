import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { config } from './config';
import routes from './routes';
import { globalErrorHandler } from './middleware';
import { logger } from './utils';

const app = express();

// ─── Middleware ───
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'DELETE'] }));
app.use(express.json({ limit: '1mb' }));

// ─── API Routes (versioned) ───
app.use('/api/v1', routes);

// ─── Global Error Handler (must be last middleware) ───
app.use(globalErrorHandler);

// ─── Database Connection ───
export async function connectDatabase(): Promise<void> {
    try {
        await mongoose.connect(config.mongoUri);
        logger.info('MongoDB connected', { uri: config.mongoUri.replace(/\/\/.*@/, '//***@') });
    } catch (error: any) {
        logger.error('MongoDB connection failed', error);
        throw error;
    }
}

// ─── Server Bootstrap ───
export async function startServer(): Promise<void> {
    await connectDatabase();
    app.listen(config.port, () => {
        logger.info(`MoneyLogix Backend running on port ${config.port}`, {
            env: config.nodeEnv,
            version: 'v1',
        });
    });
}

export default app;
