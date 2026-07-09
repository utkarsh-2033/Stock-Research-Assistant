import mongoose, { Schema, Document } from 'mongoose';

export interface ISystemLog extends Document {
    event: string;
    service: string;
    duration: number;
    timestamp: Date;
    status: string;
    meta?: any;
}

const SystemLogSchema: Schema = new Schema({
    event: { type: String, required: true },
    service: { type: String, required: true },
    duration: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now, index: true },
    status: { type: String, required: true },
    meta: { type: Schema.Types.Mixed }
});

export const SystemLog = mongoose.model<ISystemLog>('SystemLog', SystemLogSchema);
