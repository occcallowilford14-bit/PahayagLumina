import { API_URL } from "../api.js";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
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
        API_URL + "register.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessage(data.message);
        setForm({ name: "", email: "", password: "" });

        setTimeout(() => navigate("/login"), 1500);
      } else {
        setMessage(data.message || "Registration failed.");
      }
    } catch (error) {
      setMessage("Cannot connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-container">
      <Link to="/articles" className="register-back">← Back to articles</Link>
      <form className="register-form" onSubmit={handleSubmit}>
        <div className="register-brand">
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 29 7 12 18 8l6 6-4 11Z M3 29l9-9 M17 7l4-4 8 8-4 4Z" />
            <circle cx="14" cy="18" r="2.7" />
          </svg>
          PahayagLumina
        </div>
        <h1>Create your writer account</h1>

        <label htmlFor="register-name">Full name</label>
        <input
          id="register-name"
          autoComplete="name"
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Enter your full name"
          required
        />

        <label htmlFor="register-email">Email address</label>
        <input
          id="register-email"
          autoComplete="email"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter your email"
          required
        />

        <label htmlFor="register-password">Password</label>
        <input
          id="register-password"
          autoComplete="new-password"
          aria-describedby="password-hint"
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Create a password"
          minLength="8"
          required
        />

        <small id="password-hint">Use at least 8 characters.</small>
        {message && <p className="register-message" role="status">{message}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Creating account…" : "Create account"}
        </button>

        <p>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </main>
  );
}

export default Register;
