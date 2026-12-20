import { randomUUID } from "node:crypto";

// Demo-only in-memory storage. Posts are lost when this API process restarts.
const posts = [
  {
    id: randomUUID(),
    title: "Welcome to Thunder Blog",
    content:
      "This is a tiny blogging app built with React, Express, and ThunderID. Sign in to publish your first post.",
    author: "Thunder Blog",
    authorId: "demo",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
  },
  {
    id: randomUUID(),
    title: "A simple idea is a great place to start",
    content:
      "Keep the first version focused: read posts, sign in, and share an idea. You can add comments, categories, and a database later.",
    author: "Community",
    authorId: "demo",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
  }
];

export function listPosts() {
  return [...posts].sort(
    (first, second) =>
      new Date(second.createdAt).getTime() -
      new Date(first.createdAt).getTime()
  );
}

export function addPost({ title, content, author, authorId }) {
  const post = {
    id: randomUUID(),
    title,
    content,
    author,
    authorId,
    createdAt: new Date().toISOString()
  };

  posts.push(post);
  return post;
}
