
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import "./SubmitArticle.css";

function SubmitArticle() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("News");
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      setLoading(true);

      // Backend submission will be connected in the next step.
      const data = await api.post("submit-article.php", {
        title,
        category,
        content,
      });

      if (!data.success) {
        throw new Error(data.message || "Submission failed.");
      }

      setMessage("Article submitted successfully!");
      setTitle("");
      setCategory("News");
      setContent("");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="submit-container">
      <div className="submit-card">
        <h1>Submit New Article</h1>
        <p>Share your story with the campus community.</p>

        <form onSubmit={handleSubmit}>
          <label>Article Title</label>
          <input
            type="text"
            placeholder="Enter your article title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label>Article Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="News">News</option>
            <option value="Feature">Feature</option>
            <option value="Editorial">Editorial</option>
            <option value="Sports">Sports</option>
            <option value="Literary">Literary</option>
          </select>

          <label>Article Content</label>
          <textarea
            placeholder="Write your article here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            required
          />

          {message && <p className="submit-message">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "SUBMITTING..." : "SUBMIT ARTICLE"}
          </button>
        </form>

        <Link to="/writer-dashboard" className="back-link">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default SubmitArticle;
