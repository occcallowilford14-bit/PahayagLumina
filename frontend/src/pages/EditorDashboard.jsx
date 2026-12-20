import { API_URL } from "../api.js";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./EditorDashboard.css";



function EditorDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [message, setMessage] = useState("");

  const [publishedArticles, setPublishedArticles] = useState([]);
  const [publishedLoading, setPublishedLoading] = useState(true);
  const [publishedMessage, setPublishedMessage] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await fetch(API_URL + "me.php", {
          credentials: "include"
        });

        const data = await response.json();

        if (!data.success || data.user?.role !== "editor") {
          navigate("/login", { replace: true });
          return;
        }

        setUser(data.user);

        const articlesResponse = await fetch(
          API_URL + "published_articles.php",
          {
            method: "GET",
            credentials: "include"
          }
        );

        const articlesData = await articlesResponse.json();

        if (!articlesResponse.ok || !articlesData.success) {
          throw new Error(
            articlesData.message || "Unable to load published articles."
          );
        }

        setPublishedArticles(articlesData.articles || []);
      } catch (error) {
        console.error("Dashboard loading error:", error);
        setPublishedMessage(error.message);
      } finally {
        setLoading(false);
        setPublishedLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const handleLogout = async () => {
    if (!window.confirm("Are you sure you want to log out?")) {
      return;
    }

    setLoggingOut(true);
    setMessage("");

    try {
      const response = await fetch(API_URL + "logout.php", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        }
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Unable to log out.");
        setLoggingOut(false);
        return;
      }

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      setMessage("Unable to connect to the server.");
      setLoggingOut(false);
    }
  };

  if (loading) {
    return <div className="editor-loading">Loading dashboard...</div>;
  }

  if (!user) return null;

  return (
    <div className="editor-dashboard">

      <header className="editor-header">
        <div className="editor-brand">
          <div className="editor-logo">P</div>
          <div>
            <h1>PahayagLumina</h1>
            <p>Campus Paper Workflow System</p>
          </div>
        </div>

        <div className="editor-header-actions">
          <span className="editor-role-badge">
            Editor Account
          </span>

          <button
            className="editor-logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </header>

      <main className="editor-content">

        {message && (
          <div className="editor-error-message">
            {message}
          </div>
        )}

        <section className="editor-welcome">
          <p className="editor-label">EDITOR WORKSPACE</p>

          <h2>Welcome, {user.name}!</h2>

          <p>
            Manage submitted articles, review student writers' work,
            and help every story meet publication standards.
          </p>
        </section>

        <section className="editor-info">

          <div className="editor-info-card">
            <span className="editor-info-icon">👤</span>
            <div>
              <p>Account Name</p>
              <h3>{user.name}</h3>
            </div>
          </div>

          <div className="editor-info-card">
            <span className="editor-info-icon">🖊️</span>
            <div>
              <p>Account Role</p>
              <h3>Editor</h3>
            </div>
          </div>

        </section>

        <section className="editor-actions">
          <h2>Editorial Management</h2>

          <p>
            Choose an action to manage publication submissions.
          </p>

          <div className="editor-action-grid">

            <div className="editor-action-card">
              <div className="editor-action-icon">📋</div>

              <h3>Review Articles</h3>

              <p>
                Read submitted articles, provide feedback, and
                return articles for revision when necessary.
              </p>

              <button
                className="editor-primary-button"
                onClick={() => navigate("/review-articles")}
              >
                Review Submissions →
              </button>
            </div>

            <div className="editor-action-card">
              <div className="editor-action-icon">✅</div>

              <h3>Approved Articles</h3>

              <p>
                Approved articles stay private until you select Publish Article.
              </p>

              <button
                className="editor-secondary-button"
                onClick={() => navigate("/approved-articles")}
              >
                View Approved Articles →
              </button>
            </div>

          </div>
        </section>

        {/* RECENTLY PUBLISHED ARTICLES */}

        <section className="editor-published-section">
          <div className="editor-published-heading">
            <div>
              <p className="editor-label">PUBLICATION RECORD</p>
              <h2>Recently Published Articles</h2>
              <p>
                Articles that have successfully completed the
                editorial process and are now published.
              </p>
            </div>

            <span className="editor-published-count">
              {publishedArticles.length} Published
            </span>
          </div>

          {publishedLoading ? (
            <div className="editor-published-empty">
              Loading published articles...
            </div>
          ) : publishedMessage ? (
            <div className="editor-published-error">
              {publishedMessage}
            </div>
          ) : publishedArticles.length === 0 ? (
            <div className="editor-published-empty">
              <span>📰</span>
              <h3>No Published Articles Yet</h3>
              <p>
                Published articles will appear here after the
                editor publishes them.
              </p>
            </div>
          ) : (
            <div className="editor-published-grid">
              {publishedArticles.map((article) => (
                <article
                  className="editor-published-card"
                  key={article.id}
                >
                  <div className="editor-published-card-top">
                    <span className="editor-published-badge">
                      Published
                    </span>

                    <span className="editor-published-id">
                      #{article.id}
                    </span>
                  </div>

                  <h3>{article.title}</h3>

                  <div className="editor-published-meta">
                    <p>
                      <strong>Section:</strong>{" "}
                      {article.section_name || "Uncategorized"}
                    </p>

                    <p>
                      <strong>Writer:</strong>{" "}
                      {article.author_name || "Unknown"}
                    </p>

                    <p>
                      <strong>Submitted:</strong>{" "}
                      {article.created_at
                        ? new Date(
                            article.created_at.replace(" ", "T")
                          ).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>

                  <p className="editor-published-preview">
                    {article.content}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

      </main>

      <footer className="editor-footer">
        <p>
          © 2026 PahayagLumina | Campus Paper Workflow System
        </p>
      </footer>

    </div>
  );
}

export default EditorDashboard;
