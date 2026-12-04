import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { Activity, Team, User, Workout } from '../models/index.js';

async function upsertDemoTeam(seedKey: string, name: string, mascot: string) {
  const existing = await Team.findOne({ seedKey }).select('_id')
    ?? await Team.findOne({ name }).select('_id');
  return Team.findOneAndUpdate(
    existing ? { _id: existing._id } : { seedKey },
    { $set: { seedKey, name, mascot } },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
  );
}

// Seed stable demo records without clearing data owned by the application.
async function upsertDemoUser(seedKey: string, name: string, email: string, teamId: InstanceType<typeof Team>['_id'], fitnessGoal: string) {
  const existing = await User.findOne({ seedKey }).select('_id team')
    ?? await User.findOne({ email }).select('_id team');
  const user = await User.findOneAndUpdate(
    existing ? { _id: existing._id } : { seedKey },
    { $set: { seedKey, name, email, team: teamId, fitnessGoal } },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
  );
  await Team.updateMany(
    { _id: { $ne: teamId }, members: user._id },
    { $pull: { members: user._id } },
  );
  await Team.updateOne({ _id: teamId }, { $addToSet: { members: user._id } });
  return user;
}

async function upsertDemoActivity(
  seedKey: string,
  userId: InstanceType<typeof User>['_id'],
  teamId: InstanceType<typeof Team>['_id'],
  type: string,
  minutes: number,
  occurredAt: Date,
) {
  const identity = { user: userId, team: teamId, type, occurredAt };
  const existing = await Activity.findOne({ seedKey }).select('_id')
    ?? await Activity.findOne(identity).select('_id');
  return Activity.findOneAndUpdate(
    existing ? { _id: existing._id } : { seedKey },
    { $set: { seedKey, ...identity, minutes, points: minutes } },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
  );
}

async function upsertDemoWorkout(seedKey: string, title: string, focus: string, minutes: number, difficulty: string) {
  const existing = await Workout.findOne({ seedKey }).select('_id')
    ?? await Workout.findOne({ title }).select('_id');
  return Workout.findOneAndUpdate(
    existing ? { _id: existing._id } : { seedKey },
    { $set: { seedKey, title, focus, minutes, difficulty } },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
  );
}

export async function seed() {
  await connectDatabase();
  try {
    const octocats = await upsertDemoTeam('demo:team:octocats', 'Octocats', 'Mona');
    const robocats = await upsertDemoTeam('demo:team:robocats', 'Robocats', 'Hubot');
    const mona = await upsertDemoUser('demo:user:mona', 'Mona', 'mona@example.com', octocats._id, 'endurance');
    const hubot = await upsertDemoUser('demo:user:hubot', 'Hubot', 'hubot@example.com', robocats._id, 'strength');

    const monaRunAt = new Date('2026-01-10T12:00:00.000Z');
    const hubotCycleAt = new Date('2026-01-11T12:00:00.000Z');
    await upsertDemoActivity('demo:activity:mona-run', mona._id, octocats._id, 'run', 40, monaRunAt);
    await upsertDemoActivity('demo:activity:hubot-cycle', hubot._id, robocats._id, 'cycle', 25, hubotCycleAt);
    await upsertDemoWorkout('demo:workout:intervals', 'Intervals', 'endurance', 30, 'moderate');
    await upsertDemoWorkout('demo:workout:strength-circuit', 'Strength Circuit', 'strength', 30, 'moderate');
  } finally {
    await disconnectDatabase();
  }
}

if (process.argv[1]?.endsWith('seed.ts')) {
  await seed();
}
