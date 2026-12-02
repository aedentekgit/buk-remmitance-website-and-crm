import React from 'react';
import { motion } from 'framer-motion';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PageShowcase({
  kicker = 'INSTITUTIONAL ARCHITECTURE',
  title = '',
  desc = '',
  imageSrc = '',
  imageAlt = '',
  visualMock = null,
  badgeText = 'USD → USDT',
  badgeSub = 'Terms confirmed per request',
  points = [],
  ctaText = '',
  ctaHref = '/company/contact',
  reverse = false
}) {
  return (
    <section className="section-pad page-showcase-section">
      <div className="container">
        <div className={`page-showcase-grid ${reverse ? 'reverse' : ''}`}>
          {/* Copy Side */}
          <motion.div
            className="page-showcase-copy"
            initial={{ opacity: 0, x: reverse ? 30 : -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            {kicker && (
              <span className="section-kicker">
                <Sparkles size={12} />
                <span>{kicker}</span>
              </span>
            )}
            <h2 className="showcase-title">{title}</h2>
            <p className="showcase-desc">{desc}</p>

            {points && points.length > 0 && (
              <ul className="showcase-points">
                {points.map((p, i) => (
                  <li key={i}>
                    <span className="showcase-check-icon">
                      <Check size={14} strokeWidth={2.6} />
                    </span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            )}

            {ctaText && (
              <div className="showcase-action">
                {ctaHref.startsWith('/') ? (
                  <Link to={ctaHref} className="btn primary">
                    {ctaText} <ArrowRight size={14} />
                  </Link>
                ) : (
                  <a href={ctaHref} className="btn primary">
                    {ctaText} <ArrowRight size={14} />
                  </a>
                )}
              </div>
            )}
          </motion.div>

          {/* Visual Showcase Side: Either interactive mock or distinct graphic */}
          <motion.div
            className="page-showcase-visual"
            initial={{ opacity: 0, x: reverse ? -30 : 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {visualMock ? (
              <div className="showcase-mock-stage">
                {visualMock}
              </div>
            ) : imageSrc ? (
              <div className="showcase-frame">
                <img
                  src={imageSrc}
                  alt={imageAlt || title}
                  className="showcase-img"
                  loading="lazy"
                />
                <div className="showcase-frame-overlay" />
                {badgeText && (
                  <div className="showcase-floating-badge">
                    <div className="badge-pulse-dot" />
                    <div>
                      <strong>{badgeText}</strong>
                      {badgeSub && <small>{badgeSub}</small>}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
