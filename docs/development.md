# Development without Docker

See the [environment reference](environment.md) for all API and browser settings.

Use Node.js 24, pnpm, and a running MongoDB instance or Atlas cluster. Install the dependencies for all three packages from the repository root:

```sh
pnpm --dir packages/database install --frozen-lockfile
pnpm --dir apps/api install --frozen-lockfile
pnpm --dir apps/web install --frozen-lockfile
```

Create `apps/api/.env` with your MongoDB connection string and a session-signing key. The URI below assumes a local MongoDB instance. Generate a key with `node -p "require('node:crypto').randomBytes(48).toString('hex')"` and paste its output in place of the placeholder.

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/switchback
JWT_SECRET=replace_with_generated_key
```

For live Gemini responses, add `GEMINI_API_KEY` to `apps/api/.env`. For Google sign-in, set `GOOGLE_CLIENT_ID` in `apps/api/.env` and `VITE_GOOGLE_CLIENT_ID` to the same value in `apps/web/.env`. Register `http://localhost:5173` as an authorized JavaScript origin for this workflow.

Start the API and frontend in separate terminals:

```sh
# Terminal 1
pnpm --dir apps/api dev
```

```sh
# Terminal 2
pnpm --dir apps/web dev
```

Open [the development site](http://localhost:5173). The frontend calls `http://localhost:5000/api` by default. If you change either origin, update `CLIENT_URL` in the backend environment and `VITE_API_URL` in the frontend environment to match.
