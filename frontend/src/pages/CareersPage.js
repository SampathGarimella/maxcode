import React, { useEffect, useState } from "react";
import PublicFooter from "../components/PublicFooter";
import LoginMenu from "../components/LoginMenu";
import "./public-auth.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchJobs } from "../lib/api";
import "./careers-page.css";

export default function CareersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let mounted = true;
    fetchJobs().then((items) => {
      if (mounted) setJobs(items);
    }).catch(() => {
      if (mounted) setError("Open roles couldn’t be loaded. Please try again later.");
    });
    return () => { mounted = false; };
  }, []);

  const apply = (job) => {
    if (user?.uid && user.role && user.role !== "candidate") {
      setError("Please use a candidate account to apply for jobs.");
      return;
    }
    window.sessionStorage.setItem("saturnmax.pendingApplyJob", job.id);
    const jobId = encodeURIComponent(job.id);
    navigate(user?.uid ? `/dashboard/jobs?applyJob=${jobId}` : `/login?mode=signin&applyJob=${jobId}`);
  };

  const profileUrl = user?.role === "candidate" ? "/dashboard/profile" : "/login?mode=signup";

  return (
    <div className="public-auth public-careers footer-page">
      <header className="public-auth__header">
        <div className="public-auth__header-inner">
          <a href="/" className="public-auth__brand">
            <img src="/story/assets/saturnmax-mark.png" width="36" height="36" alt="" />
            <span>SaturnMax Technologies</span>
          </a>
          <div className="public-auth__nav">
            <a href="/" className="public-auth__home-link">Home</a>
            <LoginMenu />
          </div>
        </div>
      </header>

      <main className="public-careers__content">
        <section className="careers-hero" aria-labelledby="careers-title">
          <div className="careers-hero__copy">
            <p className="careers-kicker">Careers at SaturnMax</p>
            <h1 id="careers-title">Do work worth showing.</h1>
            <p>Explore opportunities to build software, solve business problems, and work with teams that show what they ship.</p>
            <div className="careers-actions">
              <a className="public-careers__button" href="#open-roles">View open roles</a>
              <Link className="public-careers__button careers-outline" to={profileUrl}>Candidate profile</Link>
            </div>
          </div>
          <figure className="careers-hero__art" aria-hidden="true">
            <img src="/story/assets/consulting-software-768.webp"
              srcSet="/story/assets/consulting-software-768.webp 768w, /story/assets/consulting-software-1440.webp 1440w"
              sizes="(max-width: 820px) 92vw, 43vw" width="768" height="432" alt="" fetchPriority="high" />
          </figure>
        </section>

        <section className="careers-openings" id="open-roles" aria-labelledby="open-roles-title">
          <div className="careers-openings__head">
            <p className="careers-kicker">Find your next role</p>
            <h2 id="open-roles-title">Open roles at SaturnMax</h2>
            <p>Browse current openings and apply through the Candidate Portal.</p>
          </div>
          {error && <p className="careers-status" role="status">{error}</p>}
          {!jobs && !error && <p className="careers-status" role="status">Loading open roles…</p>}
          {jobs?.length === 0 && (
            <div className="careers-status careers-empty">
              <h3>No open roles right now.</h3>
              <p>You can still set up a candidate profile and check back for new openings.</p>
              <Link className="public-careers__button" to={profileUrl}>Candidate profile</Link>
            </div>
          )}
          {jobs?.length > 0 && (
            <div className="careers-jobs">
              {jobs.map((job) => (
                <article key={job.id} className="careers-role">
                  <div>
                    <h3>{job.title}</h3>
                    {job.tags?.length > 0 && <ul>{job.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
                  </div>
                  <button type="button" className="public-careers__button" onClick={() => apply(job)}>Apply now</button>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
