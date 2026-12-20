import { API_URL } from "../api.js";

import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useSearchParams
} from "react-router-dom";
import "./SubmitArticle.css";



function SubmitArticle() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Check if editing an existing article
  const editId = searchParams.get("edit");
  const isEditing = Boolean(editId);

  // STATES
  const [sections, setSections] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [sectionId, setSectionId] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [loading, setLoading] = useState(false);
  const [sectionsLoading, setSectionsLoading] = useState(true);
  const [articleLoading, setArticleLoading] = useState(isEditing);

  // LOAD SECTIONS
  useEffect(() => {
    const fetchSections = async () => {
      try {
        const response = await fetch(
          API_URL + "sections.php"
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load sections."
          );
        }

        setSections(result.sections || []);

      } catch (error) {
        console.error(error);
        setMessage(error.message);
        setMessageType("error");

      } finally {
        setSectionsLoading(false);
      }
    };

    fetchSections();
  }, []);

  // LOAD EXISTING ARTICLE WHEN EDITING
  useEffect(() => {
    if (!isEditing) {
      setArticleLoading(false);
      return;
    }

    if (!/^\d+$/.test(editId)) {
      setMessage("Invalid article ID.");
      setMessageType("error");
      setArticleLoading(false);
      return;
    }

    const fetchArticle = async () => {
      try {
        const response = await fetch(
          API_URL +
            `article_details.php?id=${encodeURIComponent(editId)}`,
          {
            method: "GET",
            credentials: "include"
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load article."
          );
        }

        const article = result.article;

        // Only allow editing Draft or For Revision
        if (!["Draft", "For Revision"].includes(article.status)) {
          throw new Error(
            "This article can no longer be edited."
          );
        }

        setTitle(article.title || "");
        setContent(article.content || "");

        // article_details.php must return section_id
        setSectionId(
          article.section_id
            ? String(article.section_id)
            : ""
        );

      } catch (error) {
        console.error("Article loading error:", error);
        setMessage(error.message);
        setMessageType("error");

      } finally {
        setArticleLoading(false);
      }
    };

    fetchArticle();
  }, [editId, isEditing]);

  // SUBMIT OR UPDATE ARTICLE
  const handleSubmit = async (status) => {
    if (
      !title.trim() ||
      !content.trim() ||
      !sectionId
    ) {
      setMessage("Please complete all article fields.");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      let response;
      let result;

      if (isEditing) {
        // UPDATE EXISTING ARTICLE
        response = await fetch(
          API_URL + "update_article.php",
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              article_id: Number(editId),
              title: title.trim(),
              content: content.trim(),
              section_id: Number(sectionId)
            })
          }
        );

        result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to update article."
          );
        }

        // If the writer wants to submit for review,
        // submit the updated article afterward.
        if (status === "For Review") {
          response = await fetch(
            API_URL + "submit_for_review.php",
            {
              method: "POST",
              credentials: "include",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                article_id: Number(editId)
              })
            }
          );

          result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error(
              result.message ||
                "Article updated, but submission for review failed. Please try submitting again."
            );
          }
        }

      } else {
        // CREATE NEW ARTICLE
        response = await fetch(
          API_URL + "submit_article.php",
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              title: title.trim(),
              content: content.trim(),
              section_id: Number(sectionId),
              status: status
            })
          }
        );

        result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to save article."
          );
        }
      }

      setMessage(
        isEditing
          ? status === "For Review"
            ? "Article updated and submitted for review successfully!"
            : "Article updated successfully!"
          : result.message || "Article saved successfully!"
      );

      setMessageType("success");

      setTimeout(() => {
        navigate("/my-submissions");
      }, 1200);

    } catch (error) {
      console.error("Article submission error:", error);
      setMessage(error.message);
      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  // PAGE DESIGN
  return (
    <div className="submit-container">

      <div className="submit-form">

        <h1>PahayagLumina</h1>

        <h2>
          {isEditing ? "Edit Article" : "Submit New Article"}
        </h2>

        <p>
          {isEditing
            ? "Update your article and submit it again for review."
            : "Create your campus publication article."}
        </p>

        {articleLoading ? (
          <p className="submit-message">
            Loading article information...
          </p>
        ) : (
          <>
            {/* ARTICLE TITLE */}

            <label>Article Title</label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter article title"
              disabled={loading}
            />

            {/* ARTICLE SECTION */}

            <label>Article Section</label>

            <select
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              disabled={sectionsLoading || loading}
            >
              <option value="">
                {sectionsLoading
                  ? "Loading sections..."
                  : "Select a section"}
              </option>

              {sections.map((section) => (
                <option
                  key={section.id}
                  value={section.id}
                >
                  {section.section_name}
                </option>
              ))}
            </select>

            {/* ARTICLE CONTENT */}

            <label>Article Content</label>

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your article here..."
              rows={12}
              disabled={loading}
            />

            {/* MESSAGE */}

            {message && (
              <p className={`submit-message ${messageType}`}>
                {message}
              </p>
            )}

            {/* BUTTONS */}

            <div className="submit-actions">

              <button
                type="button"
                disabled={
                  loading ||
                  sectionsLoading ||
                  !sections.length
                }
                onClick={() => handleSubmit("Draft")}
              >
                {loading
                  ? "PLEASE WAIT..."
                  : isEditing
                    ? "SAVE CHANGES"
                    : "SAVE DRAFT"}
              </button>

              <button
                type="button"
                disabled={
                  loading ||
                  sectionsLoading ||
                  !sections.length
                }
                onClick={() => handleSubmit("For Review")}
              >
                {loading
                  ? "PLEASE WAIT..."
                  : isEditing
                    ? "UPDATE & RESUBMIT"
                    : "SUBMIT FOR REVIEW"}
              </button>

            </div>
          </>
        )}

        <Link to="/my-submissions">
          Back to My Submissions
        </Link>

      </div>

    </div>
  );
}

export default SubmitArticle;
