import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Check } from 'lucide-react';

export default function PageFeatures({
  kicker,
  title,
  desc,
  features = [],
  columns
}) {
  const isBento = features.length === 4 || columns === 4;

  return (
    <section className="section-pad page-features-section" id="details">
      <div className="container">
        {(kicker || title) && (
          <div className="section-heading center">
            {kicker && (
              <span className="section-kicker">
                <Sparkles size={12} />
                <span>{kicker}</span>
              </span>
            )}
            {title && <h2>{title}</h2>}
            {desc && <p>{desc}</p>}
          </div>
        )}

        <div className={`page-features-grid ${isBento ? 'bento-grid' : ''}`}>
          {features.map((f, i) => {
            const Icon = f.icon;
            const isHero = isBento && (i === 0 || i === 3);
            const bentoSpanClass = isBento
              ? (i === 0 ? 'bento-span-7 bento-hero' : i === 1 ? 'bento-span-5 bento-compact' : i === 2 ? 'bento-span-5 bento-compact' : 'bento-span-7 bento-hero')
              : '';

            return (
              <motion.div
                key={f.title || i}
                className={`page-feature-card bento-card ${bentoSpanClass}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
              >
                {/* Decorative background watermark for hero cards */}
                {isHero && Icon && (
                  <div className="bento-watermark-wrap" aria-hidden="true">
                    <Icon size={140} strokeWidth={0.8} />
                  </div>
                )}
                <div className="bento-card-inner">
                  <div className="feature-card-header">
                    {Icon && (
                      <span className="page-feature-icon">
                        <Icon size={22} strokeWidth={2.2} />
                      </span>
                    )}
                    {f.tag && <span className="page-feature-tag">{f.tag}</span>}
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                  {f.points && (
                    <ul className={`page-feature-points ${isHero ? 'bento-hero-points' : ''}`}>
                      {f.points.map((p, idx) => (
                        <li key={idx} className="bento-point-item">
                          <span className="bento-check-circle">
                            <Check size={11} strokeWidth={2.8} />
                          </span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
