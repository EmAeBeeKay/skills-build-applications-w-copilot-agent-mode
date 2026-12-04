import { Schema, model } from 'mongoose';

const teamSchema = new Schema({
  seedKey: { type: String, trim: true, unique: true, sparse: true, select: false },
  name: { type: String, required: true, trim: true },
  mascot: { type: String, required: true, trim: true },
  members: { type: [{ type: Schema.Types.ObjectId, ref: 'User' }], default: [] },
});

export const Team = model('Team', teamSchema);
