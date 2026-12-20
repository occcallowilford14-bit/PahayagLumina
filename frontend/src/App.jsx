import Articles from "./pages/Articles.jsx";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import WriterDashboard from "./pages/WriterDashboard.jsx";
import EditorDashboard from "./pages/EditorDashboard.jsx";
import SubmitArticle from "./pages/SubmitArticle.jsx";
import ReviewArticles from "./pages/ReviewArticles.jsx";
import ApprovedArticles from "./pages/ApprovedArticles.jsx";
import MySubmissions from "./pages/MySubmissions.jsx";
import SubmitReview from "./pages/SubmitReview.jsx";
import ArticleDetails from "./pages/ArticleDetails.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/articles" element={<Articles />} />

        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Authentication */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* Dashboards */}
        <Route path="/writer-dashboard" element={<WriterDashboard />} />
        <Route path="/editor-dashboard" element={<EditorDashboard />} />

        {/* Writer */}
        <Route path="/submit-article" element={<SubmitArticle />} />
        <Route path="/my-submissions" element={<MySubmissions />} />
        <Route path="/article-details/:id" element={<ArticleDetails />} />

        {/* Editor */}
        <Route path="/review-articles" element={<ReviewArticles />} />
        <Route path="/submit-review/:id" element={<SubmitReview />} />
        <Route path="/approved-articles" element={<ApprovedArticles />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
