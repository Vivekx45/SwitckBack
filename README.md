# Switchback

A career planning workspace for students and early-career developers. Choose a target role, compare its requirements with your current skills, and turn the gaps into a weekly plan you can practice and track.

[Quick start](#quick-start) · [Connect Gemini](#connect-gemini) · [Development guide](docs/development.md) · [Watch the walkthrough](https://drive.google.com/file/d/1L-2v7mFvZb2iKkE856RNsGYsLZr5HPn1/view?usp=sharing)

![Switchback landing page with an illustrated trail from career discovery to interview readiness](docs/media/landing.png)

## Quick start

With Docker running and Docker Compose installed, start the project from the repository root:

```sh
docker compose up
```

Open [Switchback on localhost:8080](http://localhost:8080). Select **Explore demo** and enter a demo ID, or create an account with email and password. Returning with the same demo ID opens your saved workspace.

Compose starts MongoDB and generates the session-signing key automatically. You can try the app with built-in AI fallback responses before connecting a Gemini account.

## Connect Gemini

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Open the **root `.env`**, beside `compose.yaml`. On a fresh checkout you can copy [.env.example](.env.example) to `.env`. If the file already exists, edit it in place so existing settings are preserved.
3. Paste your key after the equals sign and save:

   ```dotenv
   GEMINI_API_KEY=your_actual_key_here
   ```

4. Apply the change to the running API:

   ```sh
   docker compose up -d
   ```

The API reads the key at runtime. Keep the real value in the ignored `.env` file. For a setup **without Docker**, the key belongs in `apps/api/.env` instead.

## Inside the workspace

| Area | What you can do |
| --- | --- |
| Career discovery | Build a profile through a guided form or conversation and explore roles that match your interests. |
| Skill assessment | Compare your skills with role benchmarks, take a quiz, and review the gaps that need attention. |
| Roadmap and projects | Work through weekly milestones, track daily tasks, and attach repositories to portfolio projects. |
| Interview practice | Rehearse technical and behavioral interviews and review feedback on your answers. |
| Resume studio | Check a resume for missing keywords and generate a draft using your profile and projects. |

## Repository map

| Path | Purpose |
| --- | --- |
| [apps/web](apps/web/) | React, Vite, and Tailwind frontend. Routes live in `src/pages`, with UI grouped by feature under `src/components`. |
| [apps/api](apps/api/) | Express server, API routes, authentication middleware, and Gemini services. |
| [packages/database](packages/database/) | MongoDB connection and Mongoose schemas used by the API. |
| [docs](docs/) | Local development instructions, product screenshot, and [downloadable walkthrough](docs/media/switchback-demo.mp4). |

In Docker, Express serves the compiled web app and its API from the same origin. MongoDB records and the session-signing key persist in named volumes across restarts.

<details>
<summary><strong>Configuration and common commands</strong></summary>

| Setting | Use |
| --- | --- |
| `GOOGLE_CLIENT_ID` | Enable Google sign-in with a web OAuth client ID. Register `http://localhost:8080` as an authorized JavaScript origin and rebuild the frontend. |
| `APP_PORT` | Change the website port from `8080`. Update the Google origin if you use Google sign-in. |
| `JWT_SECRET` | Supply your own stable signing key in place of the automatically generated one. |
| `COMPOSE_FILE` | On Linux hosts where Docker cannot create a `veth` pair, use `compose.yaml:compose.host.yaml`. This binds both services to loopback. MongoDB uses port `27093`, configurable with `LOCAL_MONGO_PORT`. |

| Command | Purpose |
| --- | --- |
| `docker compose ps` | Check service health. The [API health endpoint](http://localhost:8080/api/health) also reports database connectivity. |
| `docker compose logs -f app` | Follow application logs. |
| `docker compose up -d --build` | Rebuild after source changes or a Google client ID change. |
| `docker compose down` | Stop the stack and retain your saved data. |

</details>

Built for the UnsaidTalks Hackathon 2026.
