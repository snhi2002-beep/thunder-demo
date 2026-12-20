import { useCallback, useEffect, useState } from "react";
import {
  createPost,
  getCurrentUser,
  getPosts,
  signInUrl,
  signOutUrl
} from "./api.js";

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function getUserName(user) {
  return (
    user?.name ??
    user?.preferred_username ??
    user?.email ??
    "Writer"
  );
}

function PostCard({ post }) {
  return (
    <article className="post-card">
      <div className="post-meta">
        <span className="avatar">{(post.author || "T").charAt(0).toUpperCase()}</span>
        <span className="author-name">{post.author}</span>
        <span className="meta-dot">·</span>
        <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
      </div>
      <h2>{post.title}</h2>
      <p className="post-content">{post.content}</p>
      <div className="post-footer">
        <span>THUNDER BLOG</span>
        <span className="read-mark">↗</span>
      </div>
    </article>
  );
}

function App() {
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const loadPosts = useCallback(async () => {
    const result = await getPosts();
    setPosts(result.posts ?? []);
  }, []);

  const loadUser = useCallback(async () => {
    try {
      const result = await getCurrentUser();
      setUser(result.user ?? null);
    } catch {
      setUser(null);
    }
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError("");
    try {
      await Promise.all([loadPosts(), loadUser()]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [loadPosts, loadUser]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!title.trim() || !content.trim()) {
      setError("Add a title and some content before publishing.");
      return;
    }

    setSubmitting(true);
    try {
      await createPost({ title, content });
      setTitle("");
      setContent("");
      setNotice("Your story is published.");
      await loadPosts();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Thunder Blog home">
          <span className="brand-mark">t.</span>
          <span>thunder<span className="brand-light">blog</span></span>
        </a>

        <nav className="nav-actions" aria-label="Account">
          {user ? (
            <>
              <span className="welcome-user">
                <span className="online-dot" />
                {getUserName(user)}
              </span>
              <a className="button button-dark button-small" href={signOutUrl}>
                Sign out
              </a>
            </>
          ) : (
            <a className="button button-dark button-small" href={signInUrl}>
              Sign in <span aria-hidden="true">↗</span>
            </a>
          )}
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span /> A LITTLE SPACE FOR BIG IDEAS</div>
            <h1>Stories worth<br /><em>sharing.</em></h1>
            <p>
              A simple place to write, explore, and share what is on your mind.
              Good ideas grow when we put them into words.
            </p>
            <a className="hero-link" href="#write">
              Share your story <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-sun" />
            <div className="art-card">
              <span className="art-card-kicker">IDEAS / NOTES / STORIES</span>
              <span className="art-card-title">Make<br />something<br /><i>matter.</i></span>
              <span className="art-card-line" />
              <span className="art-card-bottom">EST. TODAY · WRITE OFTEN</span>
            </div>
            <span className="art-spark spark-one">✳</span>
            <span className="art-spark spark-two">✳</span>
          </div>
          <div className="hero-index"><span>01</span> / COMMUNITY JOURNAL</div>
        </section>

        <section className="content-layout" id="stories">
          <div className="feed-column">
            <div className="section-heading">
              <div>
                <div className="eyebrow">THE COMMUNITY</div>
                <h2>Latest stories<span className="heading-period">.</span></h2>
              </div>
              <span className="post-count">{posts.length.toString().padStart(2, "0")} POSTS</span>
            </div>

            {loading ? (
              <div className="state-panel">Loading stories…</div>
            ) : posts.length === 0 ? (
              <div className="state-panel">No stories yet. Be the first to write one.</div>
            ) : (
              <div className="post-list">
                {posts.map((post) => <PostCard key={post.id} post={post} />)}
              </div>
            )}
            <button className="text-button refresh-button" onClick={refresh} disabled={refreshing}>
              {refreshing ? "Refreshing…" : "Refresh stories"} <span aria-hidden="true">↻</span>
            </button>
          </div>

          <aside className="write-column" id="write">
            <div className="write-card">
              <div className="write-card-top">
                <span className="write-icon">✎</span>
                <span className="eyebrow">YOUR TURN</span>
              </div>
              <h2>Put your<br /><em>thoughts out there.</em></h2>
              {user ? (
                <>
                  <p className="write-intro">Writing as <strong>{getUserName(user)}</strong>. What would you like to share?</p>
                  <form onSubmit={handleSubmit} className="post-form">
                    <label htmlFor="post-title">TITLE</label>
                    <input
                      id="post-title"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      maxLength={120}
                      placeholder="Give your story a title"
                      required
                    />
                    <label htmlFor="post-content">YOUR STORY</label>
                    <textarea
                      id="post-content"
                      value={content}
                      onChange={(event) => setContent(event.target.value)}
                      maxLength={8000}
                      rows={7}
                      placeholder="Start with a thought…"
                      required
                    />
                    <div className="form-bottom">
                      <span>{content.length}/8000</span>
                      <button className="button button-accent" type="submit" disabled={submitting}>
                        {submitting ? "Publishing…" : "Publish story"} <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <>
                  <p className="write-intro">Sign in with ThunderID to publish a story and add your voice to the community.</p>
                  <a className="button button-accent button-wide" href={signInUrl}>
                    Continue with ThunderID <span aria-hidden="true">↗</span>
                  </a>
                  <div className="auth-note"><span className="lock-mark">⌑</span> Secure sign-in powered by ThunderID</div>
                </>
              )}
              {error && <p className="form-message error-message" role="alert">{error}</p>}
              {notice && <p className="form-message success-message" role="status">{notice}</p>}
            </div>
            <div className="aside-note">
              <span className="aside-note-mark">✳</span>
              <p>Small beginnings. Honest stories. A better internet, one post at a time.</p>
            </div>
          </aside>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="/">
          <span className="brand-mark">t.</span>
          <span>thunder<span className="brand-light">blog</span></span>
        </a>
        <span>MADE FOR IDEAS THAT DESERVE A PLACE.</span>
        <a href="#stories">BACK TO TOP ↑</a>
      </footer>
    </div>
  );
}

export default App;
