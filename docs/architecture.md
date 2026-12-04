# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Use React 19 components and a shared API client to render loading, empty, success, and accessible error states for each capability.
- Logic tier decision: Use explicit Express route handlers and TypeScript service functions, with deliberate 4xx responses for invalid input and missing resources.
- Data tier decision: Use Mongoose schemas with required fields and stable seed upserts in MongoDB, preserving unrelated records and existing user data.
- Activity tracking approach: Validate user and team ObjectIds and references, require a positive minute count and activity type, then store computed points and the creation timestamp.
- Team management approach: Require a team name and mascot, validate optional member ObjectIds against existing users, and keep the members array.
- Leaderboard approach: Aggregate activity points by team, resolve team names, sort descending by points, and assign 1-based ranks.
- Workout suggestions approach: Match a seeded user by decoded email, use their recent activity or fitness goal to choose a matching workout focus, and include a reason.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Result: 5/5 passing.
  - Meaning: Confirms Mongoose validation and idempotent, non-destructive seed behavior.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Result: 4/4 passing.
  - Meaning: Confirms activity/team contracts, leaderboard ranking, workout matching, and 4xx invalid-input behavior.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Result: 15/15 passing.
  - Meaning: Confirms route rendering and accessible loading, empty, success, and error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Result: Passing.
  - Meaning: Confirms the backend TypeScript implementation compiles.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Result: Passing.
  - Meaning: Confirms the React/TypeScript application and Vite production bundle compile.
