import mongoose, { Schema, Document } from 'mongoose';

export interface IResearchHistory extends Document {
    userId?: mongoose.Types.ObjectId;
    sessionId: mongoose.Types.ObjectId;
    company: string;
    summary: string;
    confidence: number;
    createdAt: Date;
}

const ResearchHistorySchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    sessionId: { type: Schema.Types.ObjectId, ref: 'ResearchSession', required: true },
    company: { type: String, required: true },
    summary: { type: String, required: true },
    confidence: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now }
});

ResearchHistorySchema.index({ userId: 1, createdAt: -1 });

export const ResearchHistory = mongoose.model<IResearchHistory>('ResearchHistory', ResearchHistorySchema);
