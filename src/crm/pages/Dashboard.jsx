import React from 'react';
import { Link } from 'react-router-dom';
import {
  Landmark,
  CreditCard,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Activity,
  ArrowUpRight,
  ArrowRight,
  Copy,
  X,
  Plus,
  Send,
  History,
  Headphones
} from 'lucide-react';
import { useW } from '../WorkspaceContext';
import { Card, Empty, Icon } from '../components/WorkspaceUI';
import { RecordsTable } from './PaymentsPage';

export default function Dashboard() {
  const w = useW();
  const bal = w.balance('USDT');
  const activeCard =
    w.cards?.find(c => c.status?.toLowerCase().includes('active')) ||
    w.cards?.[0] || { last4: '4892', label: 'BUK everyday', limit: 5000 };
  const pendingCount = w.records.filter(r => r.status === 'Processing' || r.status === 'Pending').length;
  // Outgoing transfer & settlement requests completed
  const completedTransferRequests = w.records.filter(
    r =>
      r.status === 'Completed' &&
      (r.kind === 'Transfer to bank' ||
        r.kind === 'Crypto transfer' ||
        r.payoutType ||
        r.kind?.toLowerCase().includes('transfer'))
  );
  const completedCount = completedTransferRequests.length;

  // Payment activity over the last 7 days
  const activityDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    const count = w.records.filter(r => new Date(r.created).toDateString() === d.toDateString()).length;
    return {
      date: d,
      day: d.toLocaleDateString('en', { weekday: 'short' }),
      count
    };
  });
  const maxVal = Math.max(...activityDays.map(d => d.count), 4);
  const totalRequests = activityDays.reduce((acc, curr) => acc + curr.count, 0);

  // Dynamic KYC Verification Banner state
  const kycState = w.kycState || {};
  const kycStatus = kycState.status || 'none';
  const kycType = 'Business';
  const totalKycSteps = 5;
  const completedKycList = kycState.completedSteps?.Business || [];
  const completedKycCount = completedKycList.length;
  const kycProgress =
    kycStatus === 'verified'
      ? 100
      : kycStatus === 'review'
      ? 100
      : Math.round((completedKycCount / totalKycSteps) * 100);

  const currentStepNum = Math.min(
    Math.max((kycState.activeStep || 0) + 1, completedKycCount > 0 ? completedKycCount + 1 : 1),
    totalKycSteps
  );

  let bannerTitle = 'Complete your verification';
  let bannerSub = 'Verify your corporate identity to enable bank transfers and cards. Review takes up to 7 business days.';
  let bannerBtnText = 'Start verification';
  let bannerIcon = <ShieldCheck size={28} strokeWidth={1.8} />;

  if (kycStatus === 'verified') {
    bannerTitle = 'Identity fully verified';
    bannerSub = 'Your identity and compliance credentials have been approved. All limits unlocked.';
    bannerBtnText = 'View verification';
    bannerIcon = <CheckCircle2 size={28} strokeWidth={1.8} />;
  } else if (kycStatus === 'review') {
    bannerTitle = 'Verification under review';
    bannerSub = 'Compliance team is reviewing your documents. Typically takes up to 7 business days.';
    bannerBtnText = 'Check status';
    bannerIcon = <Clock size={28} strokeWidth={1.8} />;
  } else if (completedKycCount > 0 || (kycState.activeStep && kycState.activeStep > 0)) {
    bannerTitle = 'Complete your verification';
    bannerSub = `Step ${currentStepNum} of ${totalKycSteps}: Continue verification to unlock all features.`;
    bannerBtnText = 'Continue verification';
  }

  const displayName = w.displayName || w.userProfile?.name || w.userName || 'Alex';

  return (
    <>
      {/* Welcome Hero Banner (Executive Blue Box) */}
      <div className="w-welcome">
        <div className="w-welcome-content">
          <div className="w-welcome-pill">
            <span className="w-welcome-pill-dot" />
            <span>BUK REMITTANCE · GLOBAL PAYMENT GATEWAY</span>
          </div>
          <h2>Welcome, {displayName} 👋</h2>
          <p>Real-time overview of your treasury, active cards, and recent transactions.</p>
        </div>

        <div className="w-welcome-logo-panel">
          <div className="w-welcome-logo-card">
            <img src="/logo.png" alt="Buk Remittance" className="w-welcome-brand-logo" />
          </div>
        </div>
      </div>

      {/* Complete Your Verification Top Banner */}
      {!kycState.dismissed && (
        <div className="w-kyc-top-banner">
          <div className="w-kyc-banner-main">
            <span className="w-kyc-banner-ico">{bannerIcon}</span>
            <div className="w-kyc-banner-content">
              <div className="w-kyc-banner-title-row">
                <b>{bannerTitle}</b>
                {kycStatus !== 'verified' && <span className="w-kyc-banner-pct">{kycProgress}%</span>}
              </div>
              <div className="w-kyc-banner-sub">{bannerSub}</div>
              <div className="w-kyc-banner-prog">
                <i style={{ width: `${Math.max(kycProgress, 6)}%` }} />
              </div>
            </div>
          </div>
          <div className="w-kyc-banner-actions">
            <Link to="/crm/kyc" className="w-btn w-kyc-banner-btn">
              {bannerBtnText}
            </Link>
            <button
              type="button"
              className="w-kyc-banner-dismiss"
              title="Dismiss banner"
              aria-label="Dismiss banner"
              onClick={() => w.setKycState?.({ dismissed: true })}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Primary KPI Hero - 4 Stat Cards */}
      <div className="w-kpi-grid w-dashboard-kpi-grid">
        {/* Card 1: Corporate USD Account */}
        <div className="w-kpi-card w-stat-card">
          <div className="w-stat-top">
            <span className="w-stat-title">Account Balance</span>
            <span className="w-stat-icon-badge" title="Corporate Account">
              <Landmark size={18} strokeWidth={1.8} />
            </span>
          </div>
          <div className="w-stat-value">
            {Number(bal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
          </div>
          <div className="w-stat-sub" style={{ fontSize: 13.5, fontWeight: 500, color: '#475569' }}>
            <span>Account Number : {w.usdAccount.accountNumber}</span>
            <button
              type="button"
              className="w-stat-copy-btn"
              title="Copy account number"
              onClick={() => {
                w.copy(w.usdAccount.accountNumber.replace(/\s/g, ''));
                w.notify('Account number copied to clipboard.');
              }}
            >
              <Copy size={15} strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Card 2: Active card */}
        <Link to="/crm/cards" className="w-kpi-card w-stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="w-stat-top">
            <div className="w-stat-title-wrap">
              <span className="w-stat-title">Active card</span>
              <span className="w-stat-pill-badge">Active</span>
            </div>
            <span className="w-stat-icon-badge" title="Debit Card">
              <CreditCard size={18} strokeWidth={1.8} />
            </span>
          </div>
          <div className="w-stat-value">•••• {activeCard?.last4 || '4892'}</div>
          <div className="w-stat-sub">
            {activeCard?.label || 'BUK everyday'} · ${Number(activeCard?.limit || 5000).toLocaleString()} limit
          </div>
        </Link>

        {/* Card 3: Pending requests */}
        <Link to="/crm/payments" className="w-kpi-card w-stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="w-stat-top">
            <span className="w-stat-title">Pending requests</span>
            <span className="w-stat-icon-badge" title="Pending requests">
              <Clock size={18} strokeWidth={1.8} />
            </span>
          </div>
          <div className="w-stat-value">{pendingCount}</div>
          <div className="w-stat-sub">
            {pendingCount > 0 ? `${pendingCount} awaiting confirmation` : 'All requests processed'}
          </div>
        </Link>

        {/* Card 4: Completed requests */}
        <Link to="/crm/payments" className="w-kpi-card w-stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="w-stat-top">
            <span className="w-stat-title">Completed requests</span>
            <span className="w-stat-icon-badge" title="Completed requests">
              <CheckCircle2 size={18} strokeWidth={1.8} />
            </span>
          </div>
          <div className="w-stat-value">{completedCount}</div>
          <div className="w-stat-sub">
            {completedCount} settled transfer{completedCount === 1 ? '' : 's'}
          </div>
        </Link>
      </div>

      <div className="w-grid-two">
        {/* Payment Activity */}
        <Card title="Payment activity" desc="Your local requests over the last seven days" icon={Activity}>
          <div className="w-payment-activity">
            <div className="w-activity-canvas">
              <div className="w-activity-grid">
                <span className="w-activity-grid-line" />
                <span className="w-activity-grid-line" />
                <span className="w-activity-grid-line" />
                <span className="w-activity-grid-line" />
                <span className="w-activity-grid-line" />
              </div>
              <div className="w-activity-bars">
                {activityDays.map((item, i) => (
                  <div key={i} className="w-activity-col">
                    {item.count > 0 && <span className="w-activity-count">{item.count}</span>}
                    {item.count > 0 ? (
                      <div
                        className="w-activity-bar"
                        style={{ height: `${Math.max(28, (item.count / maxVal) * 140)}px` }}
                      />
                    ) : (
                      <div className="w-activity-pill" />
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="w-activity-days">
              {activityDays.map((item, i) => (
                <span key={i} className="w-activity-day">
                  {item.day}
                </span>
              ))}
            </div>
            <div className="w-activity-legend">
              <span className="w-activity-legend-dot" />
              <span>Requests created · {totalRequests} total</span>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card title="Quick actions" desc="Direct paths to daily payment tasks" icon={ArrowUpRight}>
          <div className="w-quick-list">
            {[
              ['Add funds', 'Deposit USDT into corporate multi-chain vault', 'add-funds', Plus],
              ['Transfer to Bank', 'Pay external bank account via Wire or ACH', 'transfer-bank', Landmark],
              ['Transfer to Crypto Address', 'Send USDT on TRC20, ERC20, or BEP20', 'transfer-crypto', Send],
              ['Debit Card', 'Manage card spending limits & permissions', 'cards', CreditCard],
              ['Support Tickets', `24/7 treasury support (${w.openTicketsCount || 0} active)`, 'tickets', Headphones]
            ].map(([a, b, p, I]) => (
              <Link key={p} to={'/crm/' + p}>
                <Icon icon={I} />
                <span>
                  <b>{a}</b>
                  <small>{b}</small>
                </span>
                <ArrowUpRight size={18} />
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Payments Card */}
      <Card
        title="Recent payments"
        desc="Latest deposits and outgoing transfers"
        icon={History}
        action={
          <Link to="/crm/payments" className="w-text-link">
            View all <ArrowRight size={15} />
          </Link>
        }
      >
        {w.records.length ? (
          <RecordsTable records={w.records.slice(0, 5)} />
        ) : (
          <Empty icon={History} title="No activity yet" text="Your transactions will appear here as you work." />
        )}
      </Card>
    </>
  );
}
