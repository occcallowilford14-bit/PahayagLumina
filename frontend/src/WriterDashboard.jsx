
import { Link } from "react-router-dom";
import "./WriterDashboard.css";

function WriterDashboard() {
  return (
    <div className="writer-dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Writer Dashboard</h1>
          <p>Welcome to your PahayagLumina workspace!</p>
        </div>
        <span className="writer-badge">WRITER</span>
      </header>

      <section className="dashboard-stats">
        <div className="stat-card">
          <h3>My Articles</h3>
          <h2>0</h2>
        </div>

        <div className="stat-card">
          <h3>Pending</h3>
          <h2>0</h2>
        </div>

        <div className="stat-card">
          <h3>Approved</h3>
          <h2>0</h2>
        </div>

        <div className="stat-card">
          <h3>Published</h3>
          <h2>0</h2>
        </div>
      </section>

      <section className="dashboard-content">
        <div className="dashboard-card">
          <h2>Quick Actions</h2>

          <Link to="/submit-article" className="dashboard-button">
            + Submit New Article
          </Link>

          <Link to="/my-submissions" className="dashboard-button secondary">
            View My Submissions
          </Link>
        </div>

        <div className="dashboard-card">
          <h2>Recent Submissions</h2>
          <p>You haven't submitted any articles yet.</p>
        </div>
      </section>
    </div>
  );
}

export default WriterDashboard;
