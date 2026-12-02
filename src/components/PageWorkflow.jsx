import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function PageWorkflow({
  kicker = 'HOW IT WORKS',
  title = 'Institutional Settlement Lifecycle',
  desc = 'Automated, compliant, and cryptographically verified at every phase of execution.',
  steps = []
}) {
  if (!steps || steps.length === 0) return null;

  return (
    <section className="section-pad page-workflow-section">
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

        <div className="page-workflow-grid">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              className="page-workflow-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
            >
              <div className="workflow-card-head">
                <span className="workflow-step-num">{step.step || `0${i + 1}`}</span>
                {step.tag && <span className="workflow-tag">{step.tag}</span>}
              </div>
              <h3 className="workflow-title">{step.title}</h3>
              <p className="workflow-desc">{step.desc}</p>
              {step.details && (
                <div className="workflow-details">
                  {step.details.map((d, idx) => (
                    <span key={idx} className="workflow-pill">
                      {d}
                    </span>
                  ))}
                </div>
              )}
              {i < steps.length - 1 && (
                <div className="workflow-connector-icon">
                  <ArrowRight size={18} />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

