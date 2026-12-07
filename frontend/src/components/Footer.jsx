
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div>
          <h2>PahayagLumina</h2>
          <p>
            A campus paper workflow system connecting student writers
            and editors through organized article submission and publication.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/articles">Articles</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <div>
          <h3>Campus Publication</h3>
          <p>News. Stories. Student Voices.</p>
          <p>Developed by: Wilford Callo</p>
          <p>BSIT-3E</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} PahayagLumina. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
