import { API_URL } from "../api.js";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        API_URL + "login.php",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (data.success) {
        const user = data.user;

        if (user.role === "writer") {
          navigate("/writer-dashboard");
        } else if (user.role === "editor") {
          navigate("/editor-dashboard");
        } else {
          setMessage("Unknown account role.");
        }
      } else {
        setMessage(data.message || "Login failed.");
      }
    } catch (error) {
      setMessage("Cannot connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-logo">P</div>

        <h1>PahayagLumina</h1>
        <p className="login-subtitle">CAMPUS PAPER WORKFLOW SYSTEM</p>

        <div className="login-heading">
          <h2>Welcome Back!</h2>
          <p>Sign in to your account to continue.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
          />

          {message && <p className="login-message">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "LOGGING IN..." : "LOGIN"}
          </button>

          <p className="register-text">
            Don't have an account? <Link to="/register">Register here</Link>
          </p>
          <p className="register-text"><Link to="/articles">Read published articles</Link></p>
        </form>

        <div className="login-footer">
          Every Story Deserves To Be Heard.
        </div>
      </div>
    </div>
  );
}

export default Login;
