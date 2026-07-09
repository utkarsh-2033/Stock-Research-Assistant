import mongoose, { Schema, Document } from 'mongoose';

export interface ICompany extends Document {
    symbol: string;
    name: string;
    sector: string;
    industry: string;
    marketCap: number;
    website?: string;
    description?: string;
    logo?: string;
    lastUpdated: Date;
}

const CompanySchema: Schema = new Schema({
    symbol: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    sector: { type: String },
    industry: { type: String },
    marketCap: { type: Number },
    website: { type: String },
    description: { type: String },
    logo: { type: String },
    lastUpdated: { type: Date, default: Date.now }
}, {
    timestamps: true
});

export const Company = mongoose.model<ICompany>('Company', CompanySchema);
