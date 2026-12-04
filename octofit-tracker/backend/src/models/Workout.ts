import { Schema, model } from 'mongoose';

const workoutSchema = new Schema({
  seedKey: { type: String, trim: true, unique: true, sparse: true, select: false },
  title: { type: String, required: true, trim: true },
  focus: { type: String, required: true, trim: true },
  minutes: { type: Number, required: true, min: 1 },
  difficulty: { type: String, required: true, trim: true },
});

export const Workout = model('Workout', workoutSchema);
