import React from 'react';
import { motion } from 'framer-motion';

export default function PageStats({ stats = [] }) {
  if (!stats || stats.length === 0) return null;

  return (
    <section className="page-stats-section">
      <div className="container">
        <div className="page-stats-grid">
          {stats.map((s, i) => (
            <motion.div
              key={i}
              className="page-stat-item"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <div className="stat-number">{s.number}</div>
              <div className="stat-label">{s.label}</div>
              {s.sub && <div className="stat-sub">{s.sub}</div>}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

