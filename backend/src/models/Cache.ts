import mongoose, { Schema, Document } from 'mongoose';

export interface ICache extends Document {
    key: string;
    provider: string;
    data: any;
    expiresAt: Date;
}

const CacheSchema: Schema = new Schema({
    key: { type: String, required: true, unique: true, index: true },
    provider: { type: String, required: true },
    data: { type: Schema.Types.Mixed, required: true },
    expiresAt: { type: Date, required: true }
}, {
    timestamps: true
});

CacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Cache = mongoose.model<ICache>('Cache', CacheSchema);
