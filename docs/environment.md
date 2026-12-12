# Environment settings

Use the root `.env` for Docker Compose. When running the development servers directly, the API and web app each read their own file. The database package gets its connection through the API.

## Docker Compose · root `.env`

All settings are optional for the standard local stack. A fresh checkout can start with `docker compose up`. The [example file](../.env.example) lists every project-specific Compose setting.

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Empty | Enables live Gemini requests from the API. With an empty key, the app uses built-in responses. |
| `GOOGLE_CLIENT_ID` | Empty | Enables Google sign-in. Use a web OAuth client ID and authorize the website origin, normally `http://localhost:8080`. |
| `APP_PORT` | `8080` | Port visitors use on localhost. Update the Google origin if you change it. |
| `JWT_SECRET` | Generated and saved in a volume | Signs login tokens. Supply your own stable secret if needed. Changing it invalidates existing tokens. |
| `COMPOSE_FILE` | `compose.yaml` | On Linux hosts where Docker cannot create a bridge, use `compose.yaml:compose.host.yaml`. Keep this setting if your checkout already uses it. |
| `LOCAL_MONGO_PORT` | `27093` in host mode | Loopback database port for the Linux host-network override. The standard stack connects internally on port 27017. |

Apply runtime changes with `docker compose up -d`. For a changed Google client ID, run `docker compose up -d --build` so the browser bundle and API use the same ID.

## Direct development · `apps/api/.env`

| Variable | Requirement or default | Purpose |
| --- | --- | --- |
| `MONGO_URI` | Required | Connection string for a reachable MongoDB instance, such as `mongodb://127.0.0.1:27017/switchback`. Compose supplies its own URI. |
| `JWT_SECRET` | Required for sign-in | A stable secret shared across API restarts. Generate one locally with `node -p "require('node:crypto').randomBytes(48).toString('hex')"`. |
| `GEMINI_API_KEY` | Optional | Server-side key for live Gemini responses. |
| `GOOGLE_CLIENT_ID` | Optional | Web OAuth client ID used to validate Google sign-in tokens. |
| `PORT` | `5000` | API listening port. |
| `HOST` | Node's default listening address | Set to `127.0.0.1` to bind the API to loopback. The Compose host-network override supplies this automatically. |
| `CLIENT_URL` | `http://localhost:5173` | Browser origin allowed by the API's CORS configuration. |
| `NODE_ENV` | Unset locally | `development` enables stack traces on API errors. The Docker image sets `production`. |
| `STATIC_DIR` | Unset locally | Optional path to a compiled frontend served by Express. The Docker image sets `/app/public`. Leave unset when using Vite's development server. |

## Direct development · `apps/web/.env`

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api` | Base URL for browser API requests. The Docker build sets `/api` for same-origin requests. |
| `VITE_GOOGLE_CLIENT_ID` | Empty | Public OAuth client ID. Match the API's `GOOGLE_CLIENT_ID` and authorize the frontend origin. The Docker build derives this from the root `GOOGLE_CLIENT_ID`. |

Vite exposes `VITE_*` values in the browser bundle. Keep Gemini keys, database credentials, and JWT secrets in the server environment. Restart the corresponding development server after editing its environment file.
