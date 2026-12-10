import { Link } from "react-router-dom";

function Dashboard() {
  return (
    <div className="dashboard">
      <section className="dashboard-hero">
        <div className="hero-copy">
          <span className="eyebrow">Workspace overview</span>
          <h1>
            Welcome to <span>TaskFlow</span>
          </h1>
          <p>
            Plan your projects, organize every task, and keep your team moving
            in one beautifully simple workspace.
          </p>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="orb orb-one" />
          <div className="orb orb-two" />
          <div className="progress-card">
            <div className="progress-head">
              <span>Weekly progress</span>
              <strong>78%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" />
            </div>
          </div>
        </div>
      </section>

      <div className="dashboard-grid">
        <Link className="feature-card projects-card" to="/projects">
          <div className="feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M3 7.5h18M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
            </svg>
          </div>
          <div>
            <span>Organize</span>
            <h2>Projects</h2>
            <p>Create and manage all of your active projects.</p>
          </div>
          <span className="card-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;
