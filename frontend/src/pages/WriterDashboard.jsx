import { API_URL } from "../api.js";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./WriterDashboard.css";



function WriterDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const [publishedArticles, setPublishedArticles] = useState([]);
  const [publishedLoading, setPublishedLoading] = useState(true);
  const [publishedError, setPublishedError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await fetch(API_URL + "me.php", {
          credentials: "include"
        });

        const data = await response.json();

        if (!data.success || data.user?.role !== "writer") {
          navigate("/login", { replace: true });
          return;
        }

        setUser(data.user);

        // LOAD THIS WRITER'S APPROVED AND PUBLISHED ARTICLES
        const articlesResponse = await fetch(
          API_URL + "writer_approved_articles.php",
          {
            method: "GET",
            credentials: "include"
          }
        );

        const articlesData = await articlesResponse.json();

        if (!articlesResponse.ok || !articlesData.success) {
          throw new Error(
            articlesData.message || "Unable to load your approved articles."
          );
        }

        setPublishedArticles(articlesData.articles || []);

      } catch (err) {
        console.error("Dashboard loading error:", err);
        setPublishedError(err.message || "Unable to load your approved articles.");
      } finally {
        setLoading(false);
        setPublishedLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const handleLogout = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to log out?"
    );

    if (!confirmed) return;

    setLoggingOut(true);
    setError("");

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
        throw new Error(data.message || "Unable to log out.");
      }

      setUser(null);
      navigate("/login", { replace: true });

    } catch (err) {
      setError(err.message || "Logout failed. Please try again.");
      setLoggingOut(false);
    }
  };

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  if (!user) return null;

  return (
    <div className="writer-dashboard">

      <header className="dashboard-header">
        <div className="brand">
          <div className="brand-logo">P</div>
          <div>
            <h1>PahayagLumina</h1>
            <p>Campus Paper Workflow System</p>
          </div>
        </div>

        <div className="writer-header-actions">
          <span className="role-badge">Writer Account</span>

          <button
            className="writer-logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "Logging out..." : "Logout ↪"}
          </button>
        </div>
      </header>

      <main className="dashboard-content">

        {error && (
          <div className="writer-error-message">
            {error}
          </div>
        )}

        <section className="welcome-section">
          <p className="welcome-label">WRITER WORKSPACE</p>
          <h2>Welcome, {user.name}!</h2>
          <p>
            Every story deserves to be heard. Manage your articles
            and track their progress here.
          </p>
        </section>

        <section className="dashboard-info">
          <div className="info-card">
            <span className="info-icon">✍️</span>
            <div>
              <p>Account Name</p>
              <h3>{user.name}</h3>
            </div>
          </div>

          <div className="info-card">
            <span className="info-icon">👤</span>
            <div>
              <p>Account Role</p>
              <h3>Writer</h3>
            </div>
          </div>
        </section>

        <section className="actions-section">
          <h2>Quick Actions</h2>
          <p>Choose what you want to do today.</p>

          <div className="action-grid">

            <div className="action-card">
              <div className="action-icon">📝</div>
              <h3>Submit New Article</h3>
              <p>
                Write and submit your article for editorial review.
              </p>
              <button
                className="primary-button"
                onClick={() => navigate("/submit-article")}
              >
                Submit Article →
              </button>
            </div>

            <div className="action-card">
              <div className="action-icon">📚</div>
              <h3>My Submissions</h3>
              <p>
                View your submitted articles and check their status.
              </p>
              <button
                className="secondary-button"
                onClick={() => navigate("/my-submissions")}
              >
                View Submissions →
              </button>
            </div>

          </div>
        </section>

        {/* MY APPROVED ARTICLES */}

        <section className="writer-published-section">

          <div className="writer-published-heading">
            <div>
              <p className="welcome-label">PUBLICATION RECORD</p>
                <h2>Approved and Published Articles</h2>
              <p>
                  Approved articles stay private until an editor publishes them.
              </p>
            </div>

            <span className="writer-published-count">
              {publishedArticles.length} Articles
            </span>
          </div>

          {publishedLoading ? (
            <div className="writer-published-empty">
              Loading approved articles...
            </div>
          ) : publishedError ? (
            <div className="writer-published-error">
              {publishedError}
            </div>
          ) : publishedArticles.length === 0 ? (
            <div className="writer-published-empty">
              <span>📰</span>
              <h3>No Approved Articles Yet</h3>
              <p>
                Your approved and published articles will appear here
                once the editor approves them.
              </p>
            </div>
          ) : (
            <div className="writer-published-grid">

              {publishedArticles.map((article) => (
                <article
                  className="writer-published-card"
                  key={article.id}
                >
                  <div className="writer-published-card-top">

                    <span
                      className={`writer-published-badge ${
                        article.status === "Published"
                          ? "status-published"
                          : "status-approved"
                      }`}
                    >
                      {article.status}
                    </span>

                    <span className="writer-published-id">
                      #{article.id}
                    </span>
                  </div>

                  <h3>{article.title}</h3>

                  {article.status === "Approved" && (
                    <p>Waiting for an editor to publish this article.</p>
                  )}

                  <div className="writer-published-meta">
                    <p>
                      <strong>Section:</strong>{" "}
                      {article.section_name || "Uncategorized"}
                    </p>

                    <p>
                      <strong>Writer:</strong>{" "}
                      {article.author_name || "Unknown"}
                    </p>

                    <p>
                      <strong>Date:</strong>{" "}
                      {article.created_at
                        ? new Date(
                            article.created_at.replace(" ", "T")
                          ).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>

                  <p className="writer-published-preview">
                    {article.content}
                  </p>
                </article>
              ))}

            </div>
          )}

        </section>

      </main>

      <footer className="dashboard-footer">
        <p>© 2026 PahayagLumina | Campus Paper Workflow System</p>
      </footer>

    </div>
  );
}

export default WriterDashboard;
