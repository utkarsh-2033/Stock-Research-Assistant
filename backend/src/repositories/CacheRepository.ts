import { ICacheRepository } from '../interfaces';
import { Cache } from '../models/Cache';
import { logger } from '../utils';

/**
 * CacheRepository — owns all persistence for the cache collection.
 * TTL expiry is handled by MongoDB's TTL index on expiresAt.
 */
export class CacheRepository implements ICacheRepository {
    async get(key: string): Promise<any | null> {
        const entry = await Cache.findOne({ key, expiresAt: { $gt: new Date() } }).lean();
        if (!entry) {
            logger.debug('Cache miss', { key });
            return null;
        }
        logger.debug('Cache hit', { key });
        return (entry as any).data;
    }

    async set(key: string, data: any, ttlSeconds?: number): Promise<boolean> {
        const ttl = ttlSeconds ?? 3600;
        const expiresAt = new Date(Date.now() + ttl * 1000);

        await Cache.findOneAndUpdate(
            { key },
            { $set: { key, data, expiresAt, provider: 'internal' } },
            { upsert: true, new: true }
        );

        logger.debug('Cache set', { key, ttlSeconds: ttl });
        return true;
    }

    async invalidate(key: string): Promise<boolean> {
        const result = await Cache.findOneAndDelete({ key });
        return result !== null;
    }
}
