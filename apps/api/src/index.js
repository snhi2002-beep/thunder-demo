import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import {
  thunderID,
  handleSignIn,
  handleSignOut,
  protect
} from "@thunderid/express";
import { addPost, listPosts } from "./posts.store.js";

const app = express();
const port = Number(process.env.PORT ?? 3000);
const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:5173";

const requiredEnvironment = [
  "THUNDERID_BASE_URL",
  "THUNDERID_CLIENT_ID",
  "THUNDERID_CLIENT_SECRET"
];

const missingEnvironment = requiredEnvironment.filter(
  (key) => !process.env[key]
);

if (missingEnvironment.length > 0) {
  console.error(
    `Missing required environment variables: ${missingEnvironment.join(", ")}`
  );
  console.error("Copy apps/api/.env.example to apps/api/.env and configure it.");
  process.exit(1);
}

// Allow the React dev server to send requests with the ThunderID session cookie.
app.use(
  cors({
    origin: frontendUrl,
    credentials: true
  })
);
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

// ThunderID owns the sign-in flow and server-side session.
// Keep the client secret in this API process; never expose it to the browser.
app.use(
  thunderID({
    baseUrl: process.env.THUNDERID_BASE_URL,
    clientId: process.env.THUNDERID_CLIENT_ID,
    clientSecret: process.env.THUNDERID_CLIENT_SECRET,
    afterSignInUrl:
      process.env.AFTER_SIGN_IN_URL ?? `${frontendUrl}/`,
    afterSignOutUrl:
      process.env.AFTER_SIGN_OUT_URL ?? `${frontendUrl}/`
  })
);

// ThunderID's redirect-based sign-in and sign-out handlers.
app.get("/login", handleSignIn());
app.get("/logout", handleSignOut());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "thunder-blog-api" });
});

app.get(
  "/api/auth/me",
  protect((res) =>
    res.status(401).json({
      authenticated: false,
      message: "You are not signed in."
    })
  ),
  async (req, res, next) => {
    try {
      const user = await req.thunderIDAuth.getUserFromRequest(req);
      res.json({ authenticated: true, user });
    } catch (error) {
      next(error);
    }
  }
);

app.get("/api/posts", (_req, res) => {
  res.json({ posts: listPosts() });
});

app.post(
  "/api/posts",
  protect((res) =>
    res.status(401).json({
      message: "Sign in with ThunderID before creating a post."
    })
  ),
  async (req, res, next) => {
    try {
      const user = await req.thunderIDAuth.getUserFromRequest(req);
      const title =
        typeof req.body?.title === "string" ? req.body.title.trim() : "";
      const content =
        typeof req.body?.content === "string" ? req.body.content.trim() : "";

      if (!title || !content) {
        return res.status(400).json({
          message: "Both a title and post content are required."
        });
      }

      if (title.length > 120) {
        return res.status(400).json({
          message: "The title must be 120 characters or fewer."
        });
      }

      if (content.length > 8000) {
        return res.status(400).json({
          message: "The post must be 8,000 characters or fewer."
        });
      }

      const author =
        user?.name ??
        user?.preferred_username ??
        user?.email ??
        "ThunderID user";
      const authorId =
        user?.sub ?? user?.id ?? user?.email ?? "authenticated-user";

      const post = addPost({ title, content, author, authorId });
      res.status(201).json({ post });
    } catch (error) {
      next(error);
    }
  }
);

// Return a clean JSON error instead of leaking internal details to the client.
app.use((error, _req, res, _next) => {
  console.error("API request failed:", error);
  res.status(500).json({ message: "An unexpected server error occurred." });
});

app.listen(port, () => {
  console.log(`Thunder Blog API is running at http://localhost:${port}`);
  console.log(`Allowed frontend origin: ${frontendUrl}`);
});
