import React, { useRef, useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import './hero-badge.css';
import {
  ArrowDown, ArrowRight,
  ChevronDown,
  CreditCard, Wallet, FileText,
  Building2,
  Landmark,
  ShieldCheck,
  LockKeyhole,
  Check,
  Globe2
} from 'lucide-react';

export default function HeroOrchestrationVisual() {
  const reduce = useReducedMotion();
  const wrapperRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    function updateScale() {
      if (!wrapperRef.current) return;
      const width = wrapperRef.current.offsetWidth;
      if (width < 500 && width > 0) {
        // Scale proportionally to fit mobile width with comfortable margin
        const targetScale = Math.min(1, Math.max(0.42, (width - 16) / 500));
        setScale(targetScale);
      } else {
        setScale(1);
      }
    }
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="hero-orchestration-wrapper"
      style={{
        height: Math.round(460 * scale)
      }}
    >
      <div
        className="hero-orchestration-stage"
        style={{
          transform: `translateX(-50%) scale(${scale})`
        }}
      >
        {/* ========================================================
            EXTENDED GLOBAL MAP & CONSTELLATION NETWORK WEB
            Spans beyond the cards into the surrounding canvas
            ======================================================== */}
        <svg
          className="hero-constellation-web"
          viewBox="0 0 660 580"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            {/* Soft linear gradients for trajectories */}
            <linearGradient id="traj-blue-teal" x1="0%" y1="0%" x2="USD" y2="USD">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.75" />
              <stop offset="USD" stopColor="#10b981" stopOpacity="0.75" />
            </linearGradient>
            <linearGradient id="traj-teal-blue" x1="0%" y1="USD" x2="USD" y2="0%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.75" />
              <stop offset="USD" stopColor="#2563eb" stopOpacity="0.7" />
            </linearGradient>
            <radialGradient id="map-hub-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.4" />
              <stop offset="USD" stopColor="#60a5fa" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* ----------------------------------------------------
              SUBTLE CONTINENTAL WORLD MAP SILHOUETTE (DOT/PATH MATRIX)
              ---------------------------------------------------- */}
          <g className="world-map-silhouette" opacity="0.42">
            {/* North America */}
            <path
              d="M100 135 C115 110, 155 105, 185 115 C215 125, 235 155, 215 190 C195 215, 165 240, 140 230 C120 220, 95 170, 100 135 Z"
              fill="#dbeafe"
              opacity="0.55"
            />
            {/* South America */}
            <path
              d="M175 270 C205 275, 235 310, 230 365 C225 410, 195 445, 180 435 C165 415, 160 325, 175 270 Z"
              fill="#dbeafe"
              opacity="0.5"
            />
            {/* Europe */}
            <path
              d="M295 125 C320 115, 360 120, 365 145 C370 170, 345 195, 315 190 C290 185, 280 145, 295 125 Z"
              fill="#dbeafe"
              opacity="0.6"
            />
            {/* Africa */}
            <path
              d="M305 215 C345 210, 375 245, 365 315 C355 375, 330 405, 310 395 C295 375, 285 270, 305 215 Z"
              fill="#dbeafe"
              opacity="0.55"
            />
            {/* Asia */}
            <path
              d="M380 115 C440 95, 530 110, 565 160 C585 200, 560 250, 500 255 C440 260, 395 200, 380 150 Z"
              fill="#dbeafe"
              opacity="0.6"
            />
            {/* Australia / Oceania */}
            <path
              d="M515 365 C555 350, 600 375, 595 425 C580 455, 535 450, 515 425 C500 400, 495 375, 515 365 Z"
              fill="#dbeafe"
              opacity="0.55"
            />
          </g>

          {/* ----------------------------------------------------
              EXTENDED PERIMETER & CROSSING CONSTELLATION LINES
              ---------------------------------------------------- */}
          {/* Far Outer Web (Extending deep into the background) */}
          <line x1="30" y1="85" x2="120" y2="40" stroke="#bfdbfe" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.65" />
          <line x1="120" y1="40" x2="260" y2="25" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.75" />
          <line x1="260" y1="25" x2="430" y2="20" stroke="#bfdbfe" strokeWidth="1.3" opacity="0.7" />
          <line x1="430" y1="20" x2="570" y2="45" stroke="#bfdbfe" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.65" />
          <line x1="570" y1="45" x2="635" y2="120" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.6" />
          <line x1="635" y1="120" x2="645" y2="270" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.65" strokeDasharray="3 3" />
          <line x1="645" y1="270" x2="630" y2="420" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.7" />
          <line x1="630" y1="420" x2="550" y2="525" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.65" strokeDasharray="4 3" />
          <line x1="550" y1="525" x2="380" y2="555" stroke="#bfdbfe" strokeWidth="1.3" opacity="0.7" />
          <line x1="380" y1="555" x2="200" y2="540" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.65" />
          <line x1="200" y1="540" x2="65" y2="475" stroke="#bfdbfe" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.6" />
          <line x1="65" y1="475" x2="20" y2="330" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.65" />
          <line x1="20" y1="330" x2="30" y2="185" stroke="#bfdbfe" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.6" />
          <line x1="30" y1="185" x2="30" y2="85" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.6" />

          {/* Radiating Inward Diagonals & Cross-Corridor Traces */}
          <line x1="30" y1="85" x2="120" y2="118" stroke="#93c5fd" strokeWidth="1.2" opacity="0.6" />
          <line x1="120" y1="118" x2="260" y2="25" stroke="#93c5fd" strokeWidth="1.2" opacity="0.55" />
          <line x1="120" y1="118" x2="200" y2="230" stroke="url(#traj-teal-blue)" strokeWidth="1.4" opacity="0.65" strokeDasharray="5 3" />
          <line x1="120" y1="118" x2="30" y2="185" stroke="#bfdbfe" strokeWidth="1.1" opacity="0.5" />

          <line x1="260" y1="25" x2="340" y2="110" stroke="#93c5fd" strokeWidth="1.2" opacity="0.65" />
          <line x1="340" y1="110" x2="430" y2="20" stroke="#bfdbfe" strokeWidth="1.1" opacity="0.55" />
          <line x1="340" y1="110" x2="510" y2="95" stroke="#93c5fd" strokeWidth="1.3" opacity="0.65" />

          <line x1="430" y1="20" x2="510" y2="95" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.55" />
          <line x1="570" y1="45" x2="510" y2="95" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.5" />
          <line x1="510" y1="95" x2="635" y2="120" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.5" />
          <line x1="510" y1="95" x2="590" y2="230" stroke="url(#traj-blue-teal)" strokeWidth="1.4" opacity="0.65" />

          <line x1="635" y1="120" x2="590" y2="230" stroke="#bfdbfe" strokeWidth="1.1" opacity="0.5" />
          <line x1="645" y1="270" x2="590" y2="230" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.55" />
          <line x1="590" y1="230" x2="536" y2="472" stroke="url(#traj-blue-teal)" strokeWidth="1.5" opacity="0.75" strokeDasharray="6 3" />
          <line x1="590" y1="230" x2="630" y2="420" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.5" />

          <line x1="630" y1="420" x2="536" y2="472" stroke="#86efac" strokeWidth="1.3" opacity="0.65" />
          <line x1="536" y1="472" x2="550" y2="525" stroke="#86efac" strokeWidth="1.3" opacity="0.65" />
          <line x1="536" y1="472" x2="380" y2="555" stroke="#93c5fd" strokeWidth="1.3" opacity="0.6" strokeDasharray="4 3" />
          <line x1="536" y1="472" x2="390" y2="430" stroke="#86efac" strokeWidth="1.4" opacity="0.7" />

          <line x1="380" y1="555" x2="310" y2="460" stroke="#93c5fd" strokeWidth="1.2" opacity="0.55" />
          <line x1="200" y1="540" x2="310" y2="460" stroke="#93c5fd" strokeWidth="1.2" opacity="0.5" />
          <line x1="310" y1="460" x2="160" y2="465" stroke="#93c5fd" strokeWidth="1.3" opacity="0.65" strokeDasharray="5 3" />
          <line x1="160" y1="465" x2="65" y2="475" stroke="#bfdbfe" strokeWidth="1.1" opacity="0.5" />
          <line x1="160" y1="465" x2="20" y2="330" stroke="#bfdbfe" strokeWidth="1.1" opacity="0.5" />
          <line x1="160" y1="465" x2="120" y2="320" stroke="#93c5fd" strokeWidth="1.2" opacity="0.55" />

          <line x1="20" y1="330" x2="120" y2="320" stroke="#bfdbfe" strokeWidth="1.1" opacity="0.5" />
          <line x1="30" y1="185" x2="120" y2="320" stroke="#bfdbfe" strokeWidth="1.2" opacity="0.55" />
          <line x1="120" y1="320" x2="120" y2="118" stroke="#93c5fd" strokeWidth="1.3" opacity="0.6" strokeDasharray="4 3" />
          <line x1="120" y1="320" x2="200" y2="230" stroke="#93c5fd" strokeWidth="1.2" opacity="0.55" />

          {/* Central Crossing Corridor connecting USDT & USD anchors */}
          <line x1="120" y1="118" x2="340" y2="270" stroke="#93c5fd" strokeWidth="1.2" opacity="0.45" />
          <line x1="340" y1="270" x2="536" y2="472" stroke="url(#traj-blue-teal)" strokeWidth="1.6" opacity="0.65" strokeDasharray="4 4" />

          {/* ----------------------------------------------------
              GLOBAL FINANCIAL NODE SATELLITES (DOTS & PULSE RINGS)
              ---------------------------------------------------- */}
          {/* Outer Perimeter Nodes */}
          <circle cx="30" cy="85" r="4.5" fill="#3b82f6" />
          <circle cx="120" cy="40" r="4.5" fill="#2563eb" />
          <circle cx="260" cy="25" r="5" fill="#10b981" />
          <circle cx="430" cy="20" r="4.5" fill="#2563eb" />
          <circle cx="570" cy="45" r="4.5" fill="#3b82f6" />
          <circle cx="635" cy="120" r="4.5" fill="#10b981" />
          <circle cx="645" cy="270" r="5" fill="#2563eb" />
          <circle cx="630" cy="420" r="4.5" fill="#3b82f6" />
          <circle cx="550" cy="525" r="5" fill="#10b981" />
          <circle cx="380" cy="555" r="5" fill="#2563eb" />
          <circle cx="200" cy="540" r="4.5" fill="#10b981" />
          <circle cx="65" cy="475" r="4.5" fill="#3b82f6" />
          <circle cx="20" cy="330" r="4.5" fill="#2563eb" />
          <circle cx="30" cy="185" r="4.5" fill="#10b981" />

          {/* Inner Intermediate Hub Nodes */}
          <circle cx="200" cy="230" r="4" fill="#3b82f6" />
          <circle cx="340" cy="110" r="4" fill="#2563eb" />
          <circle cx="510" cy="95" r="4.5" fill="#10b981" />
          <circle cx="590" cy="230" r="4.5" fill="#2563eb" />
          <circle cx="390" cy="430" r="4" fill="#10b981" />
          <circle cx="310" cy="460" r="4" fill="#3b82f6" />
          <circle cx="160" cy="465" r="4.5" fill="#2563eb" />
          <circle cx="120" cy="320" r="4" fill="#10b981" />

          {/* Tether USDT Hub Anchor at Top-Left */}
          <circle cx="120" cy="118" r="5.5" fill="#26a17b" />
          <circle cx="120" cy="118" r="11" stroke="#86efac" strokeWidth="1.2" opacity="0.75" />
          <circle cx="120" cy="118" r="19" stroke="#86efac" strokeWidth="0.8" opacity="0.35" strokeDasharray="3 3" />

          {/* USD Dollar Hub Anchor at Bottom-Right */}
          <circle cx="536" cy="472" r="5.5" fill="#10b981" />
          <circle cx="536" cy="472" r="12" stroke="#86efac" strokeWidth="1.2" opacity="0.75" />
          <circle cx="536" cy="472" r="20" stroke="#86efac" strokeWidth="0.8" opacity="0.35" strokeDasharray="3 3" />

          {/* Outer Ambient Glow Halos */}
          <circle cx="260" cy="25" r="11" stroke="#93c5fd" strokeWidth="1" opacity="0.5" />
          <circle cx="645" cy="270" r="11" stroke="#93c5fd" strokeWidth="1" opacity="0.5" />
          <circle cx="380" cy="555" r="11" stroke="#93c5fd" strokeWidth="1" opacity="0.5" />
          <circle cx="20" cy="330" r="11" stroke="#93c5fd" strokeWidth="1" opacity="0.5" />
        </svg>

        {/* Floating Badge 1: Top-Left USDT (Tether) Badge */}
        <motion.div
          className="hero-float-badge badge-top-left badge-usdt"
          animate={reduce ? {} : { y: [0, -6, 0], x: [0, 2, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          aria-label="USDT"
        >
          <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
            <path
              fill="#ffffff"
              d="M17.922 17.383c-.11.008-.68.04-1.922.04-1.044 0-1.743-.032-1.923-.04-4.218-.184-7.367-.91-7.367-1.785 0-.874 3.149-1.601 7.367-1.785.18-.008.879-.04 1.923-.04 1.242 0 1.812.032 1.922.04 4.219.184 7.367.911 7.367 1.785 0 .875-3.148 1.601-7.367 1.785zm0-4.148v-2.022h5.83V8.044H8.248v3.169h5.83v2.022c-4.757.227-8.328 1.137-8.328 2.235 0 1.099 3.571 2.008 8.328 2.235v7.251h3.844v-7.251c4.758-.227 8.328-1.136 8.328-2.235 0-1.098-3.57-2.008-8.328-2.235z"
            />
          </svg>
        </motion.div>

        {/* Floating Badge 2: Bottom-Right Dollar Badge */}
        <motion.div
          className="hero-float-badge badge-bottom-right"
          animate={reduce ? {} : { y: [0, 7, 0], x: [0, -2, 0] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
          aria-hidden="true"
        >
          <span>$</span>
        </motion.div>

        {/* ========================================================
            CARD 2 (TOP-RIGHT): PAYMENT & SETTLEMENT FORM
            Placed slightly higher and to the right
            ======================================================== */}
        <motion.div
          className="hero-orch-card box-settlement-engine"
          animate={reduce ? {} : { y: [0, 4, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
        >
          {/* Brand Header */}
          <div className="settlement-card-header">
            <div className="settlement-brand-wrap">
              <img src="/logo.png" alt="Buk Remittance" className="settlement-brand-img" />
            </div>
          </div>

          {/* Field 1: From */}
          <div className="clean-field-group">
            <label className="clean-field-label">USD Funding Source</label>
            <div className="clean-input-box">
              <div className="clean-box-left">
                <span className="field-icon-badge badge-primary">
                  <Landmark size={12} strokeWidth={2.4} />
                </span>
                <div>
                  <b>USD from your business</b>
                  <small>Approved payer details</small>
                </div>
              </div>
              <div className="clean-box-right">
                <b>USD</b>
                <ChevronDown size={13} className="clean-chevron" />
              </div>
            </div>
          </div>

          {/* Down Connector */}
          <div className="clean-divider-arrow">
            <span className="arrow-circle">
              <ArrowDown size={10} strokeWidth={2.6} />
            </span>
          </div>

          {/* Field 2: To */}
          <div className="clean-field-group">
            <label className="clean-field-label">Receiving Wallet</label>
            <div className="clean-input-box">
              <div className="clean-box-left">
                <span className="field-icon-badge badge-recipient">
                  <Wallet size={12} strokeWidth={2.4} />
                </span>
                <div>
                  <b>Your approved USDT wallet</b>
                  <small>Network confirmed before funding</small>
                </div>
              </div>
              <div className="clean-box-right">
                <ChevronDown size={13} className="clean-chevron" />
              </div>
            </div>
          </div>

          {/* Field 3: Amount with entered USD number */}
          <div className="clean-field-group">
            <div className="clean-label-row">
              <label className="clean-field-label">Funding amount</label>
              <span className="clean-fee-note">USD → USDT</span>
            </div>
            <div className="clean-input-box amount-input-box">
              <b className="clean-usd-val">Your USD amount</b>
              <span className="clean-currency-tag">USD</span>
            </div>
          </div>

          {/* Field 4: Reason */}
          <div className="clean-field-group">
            <label className="clean-field-label">Purpose</label>
            <div className="clean-input-box text-input-box">
              <span className="clean-field-text">Business conversion request</span>
            </div>
          </div>

          {/* Field 5: Note */}
          <div className="clean-field-group">
            <label className="clean-field-label">Delivery</label>
            <div className="clean-input-box text-input-box">
              <span className="clean-field-text">USDT on the agreed network</span>
            </div>
          </div>

          {/* Action Button */}
          <button className="clean-preview-btn" type="button" onClick={() => {window.location.href="/company/contact#contact-form-section";}}>
            Review requirements
          </button>
        </motion.div>

        {/* ========================================================
            CARD 1 (BOTTOM-LEFT): BUK REMITTANCE CHECKOUT GATEWAY
            Overlaps the bottom-left corner of Card 2
            ======================================================== */}
        <motion.div
          className="hero-orch-card box-payment-gateway"
          animate={reduce ? {} : { y: [0, -4, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Brand Header */}
          <div className="gateway-card-header">
            <div className="gateway-brand-wrap">
              <img src="/logo.png" alt="Buk Remittance" className="gateway-brand-img" />
            </div>
            <span className="gateway-live-pill conversion-badge" aria-label="USD to USDT conversion process"><span>USD</span><span className="conversion-badge-arrow"><ArrowRight size={11} strokeWidth={2} aria-hidden="true" /></span><span>USDT</span></span>
          </div>

          {/* Order Summary */}
          <div className="gateway-invoice-row">
            <div className="invoice-info">
              <span className="invoice-label">Business request</span>
              <span className="invoice-desc">USD-funded USDT conversion</span>
            </div>
            <div className="invoice-total">
              <span className="invoice-total-label">Conversion</span>
              <span className="invoice-amount">USD → USDT</span>
            </div>
          </div>

          {/* Section Title */}
          <div className="gateway-section-title">Your conversion journey</div>

          {/* General Payment Methods List */}
          <div className="gateway-methods-list">
            {/* Method 1: Credit & Debit Cards (Active) */}
            <div className="gateway-method-item">
              <div className="method-icon-wrap card-icon-wrap">
                <ShieldCheck size={16} />
              </div>
              <div className="method-details">
                <div className="method-title-row">
                  <b>Business Verification</b>
                  <span className="method-sub-tag">Review</span>
                </div>
                <small>Identity and funding information</small>
              </div>
              <span className="process-step-number">01</span>
            </div>

            {/* Method 2: Digital (Apple Pay, Google Pay) */}
            <div className="gateway-method-item">
              <div className="method-icon-wrap digital-icon-wrap">
                <Landmark size={16} />
              </div>
              <div className="method-details">
                <div className="method-title-row">
                  <b>USD Funding</b>
                  <span className="method-sub-tag">USD</span>
                </div>
                <small>Use your issued funding instructions</small>
              </div>
              <span className="process-step-number">02</span>
            </div>

            {/* Method 3: Bank Transfer */}
            <div className="gateway-method-item">
              <div className="method-icon-wrap wire-icon-wrap">
                <FileText size={15} />
              </div>
              <div className="method-details">
                <div className="method-title-row">
                  <b>Funding Verification</b>
                  <span className="method-sub-tag">Check</span>
                </div>
                <small>USD funds received and reconciled</small>
              </div>
              <span className="process-step-number">03</span>
            </div>

            {/* Method 4: Alternative Rails */}
            <div className="gateway-method-item">
              <div className="method-icon-wrap alt-icon-wrap">
                <Wallet size={15} />
              </div>
              <div className="method-details">
                <div className="method-title-row">
                  <b>USDT Delivery</b>
                  <span className="method-sub-tag">USDT</span>
                </div>
                <small>Approved wallet and network</small>
              </div>
              <span className="process-step-number">04</span>
            </div>
          </div>

          {/* Security & Action */}
          <div className="gateway-btn-wrap">
            <button className="gateway-pay-btn" type="button" onClick={() => {window.location.href="/company/contact#contact-form-section";}}>
              <LockKeyhole size={12} />
              <span>USD funding → USDT delivery</span>
            </button>
          </div>

          <div className="gateway-footer-note">
            <ShieldCheck size={11} className="shield-icon" />
            <span>Process illustration · no payment is collected here</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
