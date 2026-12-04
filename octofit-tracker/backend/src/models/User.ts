import { Schema, model } from 'mongoose';

const userSchema = new Schema({
  seedKey: { type: String, trim: true, unique: true, sparse: true, select: false },
  name: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  team: { type: Schema.Types.ObjectId, ref: 'Team' },
  fitnessGoal: { type: String, required: true, trim: true },
});

userSchema.index({ email: 1 }, { unique: true });

export const User = model('User', userSchema);
