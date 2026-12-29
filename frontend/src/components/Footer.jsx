import { SITE_CONFIG } from '../config/siteConfig';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__meta">
          <span className="footer__portal">{SITE_CONFIG.portalName}</span>
          <span className="footer__divider" aria-hidden="true">•</span>
          <span className="footer__institution">{SITE_CONFIG.institutionLabel}</span>
        </div>
        <div className="footer__author">
          <span>
            Submitted by: <strong>{SITE_CONFIG.studentName}</strong>
          </span>
          <span className="footer__divider" aria-hidden="true">|</span>
          <span>
            Roll Number: <strong>{SITE_CONFIG.rollNumber}</strong>
          </span>
        </div>
      </div>
    </footer>
  );
}
