# Thunder Blog

A small pnpm monorepo demonstrating a React blogging app, an Express API, and ThunderID authentication.

## Stack

- **Frontend:** React + Vite
- **Backend:** Express.js
- **Authentication:** ThunderID using the official `@thunderid/express` SDK
- **Storage:** In-memory JavaScript array (posts reset when the API restarts)
- **Workspace:** pnpm

## Project structure

```text
thunder-demo/
├── apps/
│   ├── api/                 # Express API and ThunderID integration
│   └── web/                 # React + Vite frontend
├── .gitignore
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

## Prerequisites

- Node.js 20+
- pnpm 9+
- A running ThunderID instance

Start ThunderID locally using its getting-started instructions. The local console is commonly available at `https://localhost:8090/console`.

## Configure ThunderID

1. Open the ThunderID Console and create an **Express** application.
2. Choose the sign-in methods you want (for example, email/password).
3. Keep the redirect-based sign-in approach.
4. Add these authorized redirect URIs:
   - `http://localhost:3000/login` (the Express SDK sign-in callback)
   - `http://localhost:5173/` (the app's post-sign-in and post-sign-out destination)
5. Copy the application's **Client ID** and **Client Secret**.

The client secret is used only by the Express API. Do not put it in a `VITE_*` variable or commit it.

## Run locally

1. Install dependencies from the repository root:

   ```bash
   pnpm install
   ```

2. Create the API environment file:

   **macOS / Linux**
   ```bash
   cp apps/api/.env.example apps/api/.env
   ```

   **PowerShell**
   ```powershell
   Copy-Item apps/api/.env.example apps/api/.env
   ```

3. Set `THUNDERID_CLIENT_ID` and `THUNDERID_CLIENT_SECRET` in `apps/api/.env`. Check the other values match your ThunderID instance and local URLs.

4. Start the frontend and backend:

   ```bash
   pnpm dev
   ```

5. Open [http://localhost:5173](http://localhost:5173) and sign in. The sign-in and sign-out links redirect through the Express API to ThunderID.

## API overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| GET | `/api/auth/me` | Signed-in user | Current ThunderID user |
| GET | `/api/posts` | Public | List blog posts |
| POST | `/api/posts` | Signed-in user | Create a blog post |
| GET | `/login` | Public | Start/complete ThunderID sign-in |
| GET | `/logout` | Signed-in user | Sign out |

The React app sends requests with credentials enabled so the browser includes the server-managed session cookie. The API uses ThunderID's `protect()` middleware for authenticated endpoints.

## Important notes

- Posts are stored in process memory. They are not durable and disappear when the API restarts.
- This is a learning/demo project, not a production deployment template.
- Use HTTPS, trusted TLS certificates, secure cookie settings, and a durable database before deploying.
- Never commit `apps/api/.env` or expose the ThunderID client secret in frontend code.

## References

- [ThunderID Express Quickstart](https://thunderid.dev/docs/getting-started/connect-your-application/express/)
- [ThunderID Express SDK](https://thunderid.dev/docs/sdks-and-tools/express/overview/)
