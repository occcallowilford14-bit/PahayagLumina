
import { useState } from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:8080/it304-3e-callo-wilford/api/login.php";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Login failed.");
        return;
      }

      setUser(data.user);
       navigate("/writer-dashboard");


    } catch (error) {
      console.error("Login error:", error);
      setMessage("Cannot connect to PHP server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <div className="login-header">
          <div className="login-logo">P</div>
          <h1>PahayagLumina</h1>
          <p>Campus Paper Workflow System</p>
        </div>

        {user ? (
          <div className="login-success">
            <h2>Welcome, {user.name}!</h2>
            <p>You have successfully logged in.</p>
            <p>Email: {user.email}</p>
            <p>Role: {user.role}</p>

            <button onClick={() => setUser(null)}>
              Logout
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin}>
            <h2>Welcome Back!</h2>
            <p className="login-subtitle">
              Sign in to your account
            </p>

            <div className="login-form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="login-form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {message && (
              <div className="login-message">
                {message}
              </div>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "PLEASE WAIT..." : "LOGIN"}
            </button>

            <p className="login-register">
              Don't have an account?{" "}
              <a href="/register">Register here</a>
            </p>
          </form>
        )}

      </div>
    </div>
  );
}

export default Login;
