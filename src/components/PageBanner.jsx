import React, {useEffect} from 'react';
import './page-hero-headings.css';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Check } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PageBanner({
  category = 'Solutions',
  title = '',
  kicker = '',
  desc = '',
  primaryCtaText = 'Get Started',
  primaryCtaHref = '/contact#contact-form-section',
  secondaryCtaText = 'Contact Us',
  secondaryCtaHref = '/contact#contact-form-section',
  imageSrc = '',
  visual = null,
  badgeText = 'Institutional Tier',
  badgeSub = 'Sub-30s Execution',
  trustPoints = [
    'Direct Bank Wire & Same-Day ACH',
    'Deep Institutional Liquidity',
    'Bank-Grade Compliance'
  ]
}) {
  useEffect(() => { document.title = `${kicker || category} | Buk Remittance Global Payment Solutions`; const meta = document.querySelector('meta[name="description"]'); if(meta) meta.content = desc; }, [kicker, category, desc]);
  return (
    <section className={`page-banner-section ${visual ? "page-banner-motion" : ""}`}>
      <div className="banner-bg-grid" />
      <div className="banner-glow-orb orb-primary" />
      <div className="banner-glow-orb orb-secondary" />

      <div className="container">
        <div className={`banner-hero-layout ${(imageSrc || visual) ? 'has-image' : 'no-image'}`}>
          {/* Left Column: Narrative & Actions */}
          <motion.div
            className="banner-copy-col"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            {/* Kicker Eyebrow */}
            {kicker && (
              <div className="page-eyebrow">
                <Sparkles size={13} />
                <span>{kicker}</span>
              </div>
            )}

            {/* Main Title */}
            <h1 className="page-title refined-page-title">{title.split("\n").map((line, index) => <span key={index} className={index ? "page-heading-line page-heading-accent" : "page-heading-line"}>{line}</span>)}</h1>

            {/* Description */}
            {desc && <p className="page-desc">{desc}</p>}

            {/* Actions */}
            <div className="page-banner-actions">
              {primaryCtaHref.startsWith('#') ? (
                <a href={primaryCtaHref} className="btn primary banner-btn-main">
                  {primaryCtaText} <ArrowRight size={15} />
                </a>
              ) : (
                <Link to={primaryCtaHref} className="btn primary banner-btn-main">
                  {primaryCtaText} <ArrowRight size={15} />
                </Link>
              )}

              {secondaryCtaText && (
                secondaryCtaHref.startsWith('/') ? (
                  <Link to={secondaryCtaHref} className="btn secondary btn-outline">
                    {secondaryCtaText}
                  </Link>
                ) : (
                  <a href={secondaryCtaHref} className="btn secondary btn-outline">
                    {secondaryCtaText}
                  </a>
                )
              )}
            </div>

            {/* Micro Trust Strip below buttons */}
            {trustPoints && trustPoints.length > 0 && (
              <div className="banner-trust-points" role="list">
                {trustPoints.map((pt, i) => (
                  <div key={i} className="banner-trust-item" role="listitem">
                    <span className="trust-check-bubble" aria-hidden="true">
                      <Check size={11} strokeWidth={3} />
                    </span>
                    <span className="trust-label">{pt}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Right Column: Visual Graphic Card */}
          {(imageSrc || visual) && (
            <motion.div
              className="banner-visual-col"
              initial={{ opacity: 0, scale: 0.96, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
            >
              {visual ? visual : <div className="banner-visual-card">
                <div className="banner-card-glow" />
                <div className="banner-card-frame">
                  <img
                    src={imageSrc}
                    alt={title.replaceAll("\n", " ")}
                    className="banner-hero-img"
                    loading="eager"
                  />
                  <div className="banner-img-vignette" />

                  {/* Floating Top Pill */}
                  {badgeText && (
                    <div className="banner-floating-badge badge-top">
                      <Sparkles size={13} className="badge-sparkle-icon" />
                      <span>{badgeText}</span>
                    </div>
                  )}

                  {/* Floating Bottom Card */}
                  {badgeSub && (
                    <div className="banner-floating-badge badge-bottom">
                      <div className="badge-pulse-indicator" />
                      <div className="badge-text-group">
                        <span className="badge-status-title">USD-to-USDT Request</span>
                        <span className="badge-status-sub">{badgeSub}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
