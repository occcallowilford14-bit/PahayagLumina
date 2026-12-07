
import { useEffect, useState } from "react";
import { api } from "../api";
import "./Articles.css";

function Articles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadArticles() {
      try {
        const data = await api.get("articles.php");

        if (!data.success) {
          throw new Error(data.message || "Unable to load articles.");
        }

        setArticles(data.articles || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadArticles();
  }, []);

  return (
    <section className="articles-page container">
      <div className="articles-heading">
        <span>PAHAYAGLUMINA PUBLICATION</span>
        <h1>Campus Articles</h1>
        <p>Discover the latest stories from our campus community.</p>
      </div>

      {loading && <p>Loading articles...</p>}

      {error && <p className="articles-error">{error}</p>}

      {!loading && !error && articles.length === 0 && (
        <p>No published articles available yet.</p>
      )}

      <div className="articles-grid">
        {articles.map((article) => (
          <article className="published-article" key={article.id}>
            <span className="article-category">{article.category}</span>

            <h2>{article.title}</h2>

            <p>{article.content}</p>

            <div className="article-meta">
              <span>By {article.author}</span>
              <span>{article.created_at}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Articles;
