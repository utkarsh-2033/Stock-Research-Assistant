import { startServer } from './app';
import { logger } from './utils';

startServer().catch((error) => {
    logger.error('Failed to start server', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at', { promise, reason });
});

process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception thrown', error);
    process.exit(1);
});
