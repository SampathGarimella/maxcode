import React from "react";
import "./public-footer.css";

export default function PublicFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <span>© 2027 SATURNMAX TECHNOLOGIES PRIVATE LIMITED, India</span>
        <nav className="site-footer__links" aria-label="Footer">
          <a href="/careers">Careers</a>
          <a href="/#contact">Contact</a>
          <a href="https://www.linkedin.com/company/saturnmax/">LinkedIn</a>
        </nav>
      </div>
    </footer>
  );
}
