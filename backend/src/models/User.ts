import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    avatar?: string;
    preferredMode: string;
    theme: string;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema: Schema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    avatar: { type: String },
    preferredMode: { type: String, default: 'INVESTOR' },
    theme: { type: String, default: 'light' }
}, {
    timestamps: true
});

export const User = mongoose.model<IUser>('User', UserSchema);
