import React, { useEffect, useState } from "react";
import PublicFooter from "../components/PublicFooter";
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

  return (
    <div className="public-careers footer-page">
      <main className="public-careers__content">
        <a href="/">SaturnMax Technologies</a>
        <h1>Open roles at SaturnMax</h1>
        <p>Explore our current openings and apply through the Candidate Portal.</p>
        <Link className="public-careers__button" to={user?.role === "candidate" ? "/dashboard/profile" : "/login?mode=signup"}>Candidate profile</Link>
        <section aria-label="Current openings">
          {error && <p role="status">{error}</p>}
          {!jobs && !error && <p role="status">Loading open roles…</p>}
          {jobs?.length === 0 && <p>No open roles are published right now. Please check back soon.</p>}
          {jobs?.map((job) => (
            <article key={job.id}>
              <div>
                <h2>{job.title}</h2>
                <ul>{job.tags?.map((tag) => <li key={tag}>{tag}</li>)}</ul>
              </div>
              <button type="button" className="public-careers__button" onClick={() => apply(job)}>Apply now</button>
            </article>
          ))}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
