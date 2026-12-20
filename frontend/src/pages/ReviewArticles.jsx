import { API_URL } from "../api.js";

import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./ReviewArticles.css";



function ReviewArticles() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const response = await fetch(
        API_URL + "review_articles.php",
        {
          method: "GET",
          credentials: "include"
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load articles."
        );
      }

      setArticles(data.articles || []);

    } catch (error) {
      console.error(error);
      setMessage(error.message);

    } finally {
      setLoading(false);
    }
  };

  // Open Submit Review page
  const handleReview = (article) => {
    navigate(`/submit-review/${article.id}`);
  };

  return (
    <div className="review-page">

      <header className="review-header">
        <div>
          <h1>PahayagLumina</h1>
          <p>Editorial Review Workspace</p>
        </div>

        <span>EDITOR</span>
      </header>

      <main className="review-container">

        <Link to="/editor-dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <section className="review-heading">
          <h2>Review Articles</h2>
          <p>
            Review submissions and provide feedback to writers.
          </p>
        </section>

        {message && (
          <div className="review-message">
            {message}
          </div>
        )}

        {loading ? (
          <p className="review-loading">
            Loading articles...
          </p>

        ) : articles.length === 0 ? (
          <div className="empty-review">
            <h3>No articles awaiting review</h3>
            <p>
              New writer submissions will appear here.
            </p>
          </div>

        ) : (
          <div className="review-list">

            {articles.map((article) => (
              <article
                className="review-card"
                key={article.id}
              >

                <div className="review-card-top">
                  <span className="status-label">
                    {article.status}
                  </span>

                  <span className="article-date">
                    {article.created_at
                      ? new Date(
                          article.created_at
                        ).toLocaleDateString()
                      : "N/A"}
                  </span>
                </div>

                <h3>{article.title}</h3>

                <p className="article-meta">
                  Section: {
                    article.section_name || "Uncategorized"
                  }
                </p>

                <p className="article-meta">
                  Writer: {
                    article.author_name || "Unknown"
                  }
                </p>

                <p className="article-preview">
                  {article.content}
                </p>

                <button
                  className="review-button"
                  onClick={() => handleReview(article)}
                >
                  Review Article
                </button>

              </article>
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default ReviewArticles;
