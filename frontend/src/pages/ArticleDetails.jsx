import { API_URL } from "../api.js";

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import "./ArticleDetails.css";



function ArticleDetails() {
  const { id } = useParams();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // ========================================
  // 1. FETCH ARTICLE DETAILS
  // ========================================

  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true);
      setArticle(null);
      setMessage("");

      if (!id || !/^\d+$/.test(id)) {
        setMessage("Invalid article ID.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          API_URL +
            `article_details.php?id=${encodeURIComponent(id)}`,
          {
            method: "GET",
            credentials: "include"
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to retrieve article."
          );
        }

        setArticle(data.article);

      } catch (error) {
        console.error("Article details error:", error);
        setMessage(error.message);
        setMessageType("error");

      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  // ========================================
  // 2. SUBMIT ARTICLE FOR REVIEW
  // ========================================

  const handleSubmitForReview = async () => {
    if (!article) return;

    if (
      !window.confirm(
        "Submit this article to the editor for review?"
      )
    ) {
      return;
    }

    setSubmitting(true);
    setMessage("");
    setMessageType("");

    try {
      const response = await fetch(
        API_URL + "submit_for_review.php",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            article_id: article.id
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to submit article."
        );
      }

      // Update article status
      setArticle((previous) => ({
        ...previous,
        status: "For Review"
      }));

      setMessage(
        "Your article has been submitted successfully!"
      );

      setMessageType("success");

    } catch (error) {
      console.error("Article submission error:", error);

      setMessage(error.message);
      setMessageType("error");

    } finally {
      setSubmitting(false);
    }
  };

  // ========================================
  // 3. ARTICLE STATUS DESIGN
  // ========================================

  const getStatusClass = (status) => {
    switch (status) {
      case "Approved":
        return "status-approved";

      case "Published":
        return "status-published";

      case "For Revision":
        return "status-revision";

      case "For Review":
        return "status-review";

      default:
        return "status-draft";
    }
  };

  // ========================================
  // 4. CHECK ARTICLE PERMISSIONS
  // ========================================

  const canEdit =
    article &&
    ["Draft", "For Revision"].includes(article.status);

  // ========================================
  // 5. PAGE DESIGN
  // ========================================

  return (
    <div className="article-details-page">

      {/* HEADER */}

      <header className="details-header">
        <div>
          <h1>PahayagLumina</h1>
          <p>Writer Workspace</p>
        </div>

        <span>ARTICLE DETAILS</span>
      </header>

      <main className="details-container">

        {/* BACK BUTTON */}

        <Link
          to="/my-submissions"
          className="details-back"
        >
          ← Back to My Submissions
        </Link>

        {/* LOADING */}

        {loading ? (

          <div className="details-message">
            Loading article...
          </div>

        ) : !article ? (

          /* ERROR */

          <div className="details-error">
            <h2>Article Not Found</h2>
            <p>{message}</p>
          </div>

        ) : (

          /* ARTICLE DETAILS */

          <div className="details-card">

            {/* STATUS AND DATE */}

            <div className="details-top">

              <span
                className={`details-status ${getStatusClass(
                  article.status
                )}`}
              >
                {article.status}
              </span>

              <span className="details-date">
                Submitted:{" "}
                {article.created_at
                  ? new Date(
                      article.created_at.replace(" ", "T")
                    ).toLocaleString()
                  : "N/A"}
              </span>

            </div>

            {/* ARTICLE TITLE */}

            <h2>{article.title}</h2>

            {/* ARTICLE INFORMATION */}

            <div className="details-information">

              <div>
                <span>Article ID</span>
                <strong>#{article.id}</strong>
              </div>

              <div>
                <span>Section</span>
                <strong>
                  {article.section_name || "Uncategorized"}
                </strong>
              </div>

              <div>
                <span>Writer</span>
                <strong>
                  {article.author_name || "Unknown"}
                </strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{article.status}</strong>
              </div>

            </div>

            {/* ARTICLE CONTENT */}

            <div className="details-content">
              <h3>Article Content</h3>

              <p>{article.content}</p>
            </div>

            {/* REVISION NOTICE */}

            {article.status === "For Revision" && (
              <div className="revision-notice">
                <h3>Revision Required</h3>

                <p>
                  Your article has been returned by the editor.
                  Please check the editor's feedback, revise
                  your article, and submit it again.
                </p>
              </div>
            )}

            {article.feedback?.length > 0 && (
              <section className="details-content">
                <h3>Editor Feedback</h3>
                {article.feedback.map((note, index) => (
                  <div key={index}>
                    <small>{note.created_at}</small>
                    <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                      {note.comment}
                    </p>
                  </div>
                ))}
              </section>
            )}

            {/* APPROVED NOTICE */}

            {article.status === "Approved" && (
              <div className="approved-notice">
                Your article has been approved and is awaiting
                the next publication stage.
              </div>
            )}

            {/* PUBLISHED NOTICE */}

            {article.status === "Published" && (
              <div className="published-notice">
                Your article has been published!
              </div>
            )}

            {/* ACTION MESSAGE */}

            {message && (
              <div
                className={`details-action-message ${messageType}`}
              >
                {message}
              </div>
            )}

            {/* ARTICLE ACTIONS */}

            {canEdit && (
              <div className="article-actions">

                {/* EDIT ARTICLE */}

                <Link
                  to={`/submit-article?edit=${article.id}`}
                  className="edit-article-button"
                >
                  Edit Article
                </Link>

                {/* SUBMIT FOR REVIEW */}

                <button
                  type="button"
                  className="submit-review-button"
                  onClick={handleSubmitForReview}
                  disabled={submitting}
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit for Review"}
                </button>

              </div>
            )}

          </div>
        )}

      </main>

    </div>
  );
}

export default ArticleDetails;
