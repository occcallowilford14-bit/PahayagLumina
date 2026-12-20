import { API_URL } from "../api.js";

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./MySubmissions.css";



function MySubmissions() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const response = await fetch(
          API_URL + "my_submissions.php",
          {
            method: "GET",
            credentials: "include"
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          if (response.status === 401) {
            navigate("/login");
            return;
          }

          throw new Error(
            data.message || "Unable to load your submissions."
          );
        }

        setArticles(data.articles || []);

      } catch (error) {
        setMessage(error.message || "Cannot connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [navigate]);

  const getStatusClass = (status) => {
    switch (status) {
      case "Draft":
        return "status-draft";
      case "For Review":
        return "status-review";
      case "For Revision":
        return "status-revision";
      case "Approved":
        return "status-approved";
      case "Published":
        return "status-published";
      default:
        return "status-default";
    }
  };

  return (
    <div className="submissions-page">

      {/* HEADER */}
      <header className="submissions-header">
        <div>
          <h1>PahayagLumina</h1>
          <p>Writer Submission Center</p>
        </div>

        <span className="writer-badge">WRITER</span>
      </header>

      <main className="submissions-container">

        <Link
          to="/writer-dashboard"
          className="submissions-back"
        >
          ← Back to Dashboard
        </Link>

        {/* PAGE TITLE */}
        <section className="submissions-heading">
          <div>
            <p className="submissions-label">WRITER WORKSPACE</p>
            <h2>My Submissions</h2>
            <p>
              Track your articles and monitor their editorial progress.
            </p>
          </div>

          <button
            className="new-article-button"
            onClick={() => navigate("/submit-article")}
          >
            + Submit New Article
          </button>
        </section>

        {/* SUMMARY */}
        <section className="submission-summary">

          <div className="summary-card">
            <p>Total Articles</p>
            <h3>{articles.length}</h3>
          </div>

          <div className="summary-card">
            <p>Pending Review</p>
            <h3>
              {articles.filter(
                article => article.status === "For Review"
              ).length}
            </h3>
          </div>

          <div className="summary-card">
            <p>Approved</p>
            <h3>
              {articles.filter(
                article => article.status === "Approved"
              ).length}
            </h3>
          </div>

          <div className="summary-card">
            <p>Published</p>
            <h3>
              {articles.filter(
                article => article.status === "Published"
              ).length}
            </h3>
          </div>

        </section>

        {/* ARTICLES */}
        <section className="submissions-list-section">

          <div className="list-heading">
            <h2>Your Articles</h2>
            <span>{articles.length} submission(s)</span>
          </div>

          {loading ? (
            <div className="submissions-loading">
              Loading your articles...
            </div>
          ) : message ? (
            <div className="submissions-error">
              {message}
            </div>
          ) : articles.length === 0 ? (
            <div className="submissions-empty">
              <div className="empty-icon">📝</div>
              <h3>No submissions yet</h3>
              <p>
                You have not submitted any articles.
                Start writing your first campus story!
              </p>

              <button
                onClick={() => navigate("/submit-article")}
              >
                Create Your First Article
              </button>
            </div>
          ) : (
            <div className="submissions-grid">

              {articles.map(article => (
                <article
                  className="submission-card"
                  key={article.id}
                >

                  <div className="submission-card-top">
                    <span className="submission-category">
                      {article.section_name || "Uncategorized"}
                    </span>

                    <span
                      className={`submission-status ${getStatusClass(
                        article.status
                      )}`}
                    >
                      {article.status}
                    </span>
                  </div>

                  <h3>{article.title}</h3>

                  <p className="submission-date">
                    Submitted:{" "}
                    {article.created_at
                      ? new Date(
                          article.created_at.replace(" ", "T")
                        ).toLocaleDateString()
                      : "N/A"}
                  </p>

                  <p className="submission-preview">
                    {article.content?.length > 180
                      ? article.content.substring(0, 180) + "..."
                      : article.content}
                  </p>

                  <div className="submission-card-footer">
                    <span>Article ID: #{article.id}</span>

                    <span className="submission-status-text">
                      {article.status === "Draft"
                        ? "Not yet submitted"
                        : article.status === "For Review"
                        ? "Waiting for editor review"
                        : article.status === "For Revision"
                        ? "Revision requested"
                        : article.status === "Approved"
                        ? "Waiting for an editor to publish"
                        : article.status === "Published"
                        ? "Available to readers"
                        : "Status updated"}
                    </span>
                  </div>

                  {/* VIEW DETAILS BUTTON */}
                  <Link
                    to={`/article-details/${article.id}`}
                    className="view-details-button"
                  >
                    View Article Details →
                  </Link>

                </article>
              ))}

            </div>
          )}

        </section>

      </main>

      <footer className="submissions-footer">
        © 2026 PahayagLumina | Campus Paper Workflow System
      </footer>

    </div>
  );
}

export default MySubmissions;
