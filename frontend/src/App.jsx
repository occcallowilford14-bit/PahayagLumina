
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Articles from "./pages/Articles.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import WriterDashboard from "./WriterDashboard.jsx";
import SubmitArticle from "./pages/SubmitArticle.jsx";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/writer-dashboard" element={<WriterDashboard />} />
          <Route path="/submit-article" element={<SubmitArticle />} />
        </Routes>
      </main>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
