import { API_URL } from "../api.js";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./ApprovedArticles.css";



function ApprovedArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [publishingId, setPublishingId] = useState(null);

  // Load approved articles
  useEffect(() => {
    fetchApprovedArticles();
  }, []);

  const fetchApprovedArticles = async () => {
    try {
      const response = await fetch(
        API_URL + "approved_articles.php",
        {
          method: "GET",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Unable to load articles.");
        return;
      }

      setArticles(data.articles || []);
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // Publish an article
  const publishArticle = async (articleId) => {
    if (!window.confirm("Publish this article now? It will be visible to all readers.")) {
      return;
    }

    setPublishingId(articleId);
    setMessage("");

    try {
      const response = await fetch(
        API_URL + "approved_articles.php",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            article_id: articleId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Unable to publish article.");
        return;
      }

      setMessage("Article published successfully!");

      // Refresh the list after publication
      await fetchApprovedArticles();

    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to the server.");
    } finally {
      setPublishingId(null);
    }
  };

  return (
    <div className="approved-page">

      <header className="approved-header">
        <div>
          <h1>PahayagLumina</h1>
          <p>Campus Publication Management System</p>
        </div>

        <span>EDITOR PANEL</span>
      </header>

      <main className="approved-container">

        <Link to="/editor-dashboard" className="approved-back">
          ← Back to Dashboard
        </Link>

        <section className="approved-heading">
          <h2>Approved Articles</h2>
          <p>
            These articles are private. Select Publish Article when you are ready to share one with readers.
          </p>
        </section>

        {message && (
          <div className="approved-message">
            {message}
          </div>
        )}

        {loading ? (
          <div className="approved-empty">
            Loading articles...
          </div>
        ) : articles.length === 0 ? (
          <div className="approved-empty">
            <h3>No Articles Available</h3>
            <p>There are currently no articles awaiting publication.</p>
          </div>
        ) : (
          <div className="approved-list">

            {articles.map((article) => (
              <article className="approved-card" key={article.id}>

                <div className="approved-card-top">
                  <span className="approved-status">
                    {article.status}
                  </span>

                  <span className="approved-date">
                    {article.created_at}
                  </span>
                </div>

                <h3>{article.title}</h3>

                <p className="approved-meta">
                  Section: {article.section_name || "Uncategorized"}
                </p>

                <p className="approved-meta">
                  Writer: {article.author_name || "Unknown"}
                </p>

                <p className="approved-preview">
                  {article.content}
                </p>

                <button
                  className="approved-view-button"
                  onClick={() => publishArticle(article.id)}
                  disabled={publishingId === article.id}
                >
                  {publishingId === article.id
                    ? "Publishing..."
                    : "Publish Article"}
                </button>

              </article>
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default ApprovedArticles;
