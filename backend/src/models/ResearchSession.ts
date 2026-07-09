import mongoose, { Schema, Document } from 'mongoose';
import { SessionStatus, Mode } from '../constants';

export interface IResearchSession extends Document {
    userId?: mongoose.Types.ObjectId;
    company: string;
    comparisonCompany?: string;
    mode: string;
    status: string;
    query?: string;
    analysis?: any;
    evidence?: any[];
    conversation?: any;
    confidence?: any;
    createdAt: Date;
    updatedAt: Date;
}

const ResearchSessionSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    company: { type: String, required: true, index: true },
    comparisonCompany: { type: String },
    mode: { type: String, enum: Object.values(Mode), default: Mode.INVESTOR },
    status: { type: String, enum: Object.values(SessionStatus), default: SessionStatus.CREATED },
    query: { type: String },
    analysis: { type: Schema.Types.Mixed },
    evidence: { type: [Schema.Types.Mixed] },
    conversation: { type: Schema.Types.Mixed },
    confidence: { type: Schema.Types.Mixed }
}, {
    timestamps: true
});

ResearchSessionSchema.index({ company: 1, createdAt: -1 });

export const ResearchSession = mongoose.model<IResearchSession>('ResearchSession', ResearchSessionSchema);
