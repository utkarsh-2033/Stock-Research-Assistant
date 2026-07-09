import mongoose, { Schema, Document } from 'mongoose';

export interface ISavedReport extends Document {
    sessionId: mongoose.Types.ObjectId;
    pdfUrl?: string;
    markdown: string;
    createdAt: Date;
}

const SavedReportSchema: Schema = new Schema({
    sessionId: { type: Schema.Types.ObjectId, ref: 'ResearchSession', required: true, unique: true },
    pdfUrl: { type: String },
    markdown: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

export const SavedReport = mongoose.model<ISavedReport>('SavedReport', SavedReportSchema);
