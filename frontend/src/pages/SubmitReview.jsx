import { API_URL } from "../api.js";

import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import "./SubmitReview.css";



function SubmitReview() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [article, setArticle] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(
          `${API_URL}submit_review.php?article_id=${id}`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load article.");
        }

        setArticle(data.article);

      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  const handleDecision = async (status) => {
    if (status === "For Revision" && !feedback.trim()) {
      setMessage("Please provide feedback before returning the article.");
      return;
    }

    if (!window.confirm(
      status === "Approved"
        ? "Approve this article? It will stay private until an editor selects Publish Article."
        : "Return this article to the writer for revision?"
    )) {
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(
        API_URL + "review_article.php",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            article_id: Number(id),
            status,
            feedback
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update article.");
      }

      alert(data.message);

      navigate("/review-articles");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="submit-review-page">
        <p className="review-loading">Loading article...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="submit-review-page">
        <h2>Article Not Found</h2>
        <p>{message}</p>
        <Link to="/review-articles">Back to Review Articles</Link>
      </div>
    );
  }

  return (
    <div className="submit-review-page">

      <header className="submit-review-header">
        <div>
          <h1>PahayagLumina</h1>
          <p>Campus Publication Management System</p>
        </div>
        <span>EDITOR PANEL</span>
      </header>

      <main className="submit-review-container">

        <Link to="/review-articles" className="submit-review-back">
          ← Back to Review Articles
        </Link>

        <section className="submit-review-heading">
          <h2>Review Article</h2>
          <p>Read the submission and provide your editorial decision.</p>
        </section>

        {message && (
          <div className="submit-review-message">
            {message}
          </div>
        )}

        <section className="article-detail-card">

          <span className="detail-status">
            {article.status}
          </span>

          <h2>{article.title}</h2>

          <div className="article-information">
            <p>
              <strong>Writer:</strong>{" "}
              {article.author_name || "Unknown"}
            </p>

            <p>
              <strong>Section:</strong>{" "}
              {article.section_name || "Uncategorized"}
            </p>

            <p>
              <strong>Date Submitted:</strong>{" "}
              {article.created_at || "N/A"}
            </p>
          </div>

          <div className="article-full-content">
            <h3>Article Content</h3>
            <p>{article.content}</p>
          </div>

        </section>

        <section className="editor-feedback-card">

          <h2>Editor Feedback</h2>
          <p>
            Write comments, corrections, or suggestions for the writer.
          </p>

          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Enter your feedback here..."
            rows="7"
          />

          <div className="submit-review-actions">

            <button
              className="return-revision-button"
              onClick={() => handleDecision("For Revision")}
              disabled={saving}
            >
              Return for Revision
            </button>

            <button
              className="approve-review-button"
              onClick={() => handleDecision("Approved")}
              disabled={saving}
            >
              {saving ? "Processing..." : "Approve Article"}
            </button>

          </div>

        </section>

      </main>
    </div>
  );
}

export default SubmitReview;
