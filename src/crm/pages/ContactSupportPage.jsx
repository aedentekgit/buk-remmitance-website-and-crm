import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  LifeBuoy,
  Clock
} from 'lucide-react';
import { useW } from '../WorkspaceContext';

export default function ContactSupportPage() {
  const nav = useNavigate();
  const w = useW();

  const activeTickets = w?.tickets || [];
  const openCount = activeTickets.filter(t => t.status === 'Open' || t.status === 'In Progress').length;

  return (
    <div className="w-contact-container">
      {/* 1. Header Banner Card */}
      <div className="w-contact-banner">
        <div className="w-contact-banner-content">
          <div className="w-contact-banner-badges">
            <span className="w-contact-banner-badge-live">
              <Clock size={13} />
              <span>24/7/365 Live Treasury Desk</span>
            </span>
            <span className="w-contact-banner-badge-active">
              Desk Active
            </span>
          </div>
          <h2 className="w-contact-banner-title">
            Contact Customer Support
          </h2>
          <p className="w-contact-banner-desc">
            Direct lines to our dedicated senior treasury operations team, technical specialists, and dedicated account managers.
          </p>
        </div>

        <div className="w-contact-banner-action">
          <button
            type="button"
            className="w-contact-banner-btn"
            onClick={() => nav('/crm/tickets')}
          >
            <LifeBuoy size={17} style={{ color: '#2563eb' }} />
            <span>Support Tickets ({openCount} active)</span>
          </button>
        </div>
      </div>

      {/* 2. Official Email Desk Card */}
      <div className="w-contact-email-card">
        <div className="w-contact-email-header">
          <div className="w-contact-email-icon">
            <Mail size={24} />
          </div>
          <div className="w-contact-email-header-text">
            <h3>Official Email Desk</h3>
            <p>
              For institutional documentation, formal dispute notices, compliance requests, and general account inquiries.
            </p>
          </div>
        </div>

        <div className="w-contact-email-box">
          <div className="w-contact-email-info">
            <span className="w-contact-email-label">
              Official Treasury Support Email
            </span>
            <span className="w-contact-email-val">
              support@bukremittance.com
            </span>
          </div>

          <a
            href="mailto:support@bukremittance.com"
            className="w-btn w-contact-email-btn"
          >
            <Mail size={16} />
            <span>Send Direct Email</span>
          </a>
        </div>
      </div>
    </div>
  );
}
