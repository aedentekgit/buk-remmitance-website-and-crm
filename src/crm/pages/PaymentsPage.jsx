import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { History, Download, ArrowUpRight, ArrowDownLeft, CheckCircle2, Clock, X, CreditCard, Headphones } from 'lucide-react';
import { useW, money, date, download } from '../WorkspaceContext';
import { Card, Table, Empty, Button, Icon, Badge, Details, Modal, Pagination } from '../components/WorkspaceUI';

export function RecordDetail({ item, onClose }) {
  const nav = useNavigate();
  const w = useW();
  const r = w.records.find(x => x.id === item.id) || item;
  const isIn = r.kind === 'Deposit' || r.kind === 'Add Fund' || r.kind === 'Transfer in';
  const isCard = r.kind === 'Card payment' || r.payoutType === 'card';

  return (
    <Modal title={isCard ? 'BUK Card Payment Details' : 'Payment details'} desc={r.reference} onClose={onClose}>
      <div className="w-record-amount" style={{ marginBottom: 18 }}>
        <Icon icon={isIn ? ArrowDownLeft : isCard ? CreditCard : ArrowUpRight} large />
        <strong style={{ color: isIn ? '#16a34a' : '#0f172a' }}>
          {isIn ? '+' : '-'}{money(r.amount, isCard ? 'USD' : 'USDT')}
        </strong>
        <Badge>{r.status}</Badge>
      </div>

      <Details
        rows={[
          ['Reference ID', r.reference],
          ['Transaction Type', isCard ? 'BUK Corporate Debit Payment' : r.kind],
          [isCard ? 'Merchant / Vendor' : 'Counterparty', r.beneficiary],
          [isCard ? 'Card Details' : 'Destination / Address', isCard ? `BUK Remittance Debit Card •••• ${r.cardLast4 || '4892'} (Alex Adam)` : r.destination],
          [isCard ? 'Channel & Network' : 'Method / Network', isCard ? `${r.channel || 'Online / SaaS'} · Visa Platinum USD Corporate` : (r.network ? `${r.network} on-chain` : r.note || 'Bank Remittance')],
          ['Date & Time', date(r.created)],
          ['Purpose / Memo', r.purpose || (isCard ? 'Corporate debit card expense' : 'Treasury transfer')],
          ...(isCard ? [
            ['Authorization Code', r.authCode || 'AUTH-948201'],
            ['Card Account', 'BUK Corporate USD Account (•••• 849201)'],
            ['Cardholder', 'Alex Adam']
          ] : [])
        ]}
      />

      <div className="w-timeline" style={{ marginTop: 20 }}>
        <div>
          <CheckCircle2 size={18} style={{ color: '#16a34a' }} />
          <span>
            <b>Submitted</b>
            <small>{date(r.created)}</small>
          </span>
        </div>
        <div>
          <CheckCircle2
            size={18}
            style={{
              color: r.status === 'Completed' ? '#16a34a' : r.status === 'Transferred' ? '#2563eb' : '#d97706'
            }}
          />
          <span>
            <b>{r.status === 'Completed' ? 'Completed & Settled' : r.status === 'Transferred' ? 'Transferred on-chain' : 'Pending verification'}</b>
            <small>{r.status === 'Completed' ? (isCard ? 'Card authorized & settled' : 'Audited & Credited') : r.status === 'Transferred' ? 'Broadcasted to network' : 'Awaiting confirmation'}</small>
          </span>
        </div>
        <div>
          <Clock
            size={18}
            style={{
              color: r.status === 'Completed' ? '#16a34a' : '#94a3b8'
            }}
          />
          <span>
            <b>{r.status === 'Completed' ? 'Finalized' : r.status === 'Transferred' ? 'Awaiting settlement' : 'Pending completion'}</b>
          </span>
        </div>
      </div>

      <div style={{ marginTop: 18, padding: '10px 14px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <span style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>Change Status:</span>
        <div style={{ display: 'flex', gap: 6 }}>
          {['Pending', 'Transferred', 'Completed'].map(st => (
            <button
              key={st}
              type="button"
              style={{
                fontSize: 11,
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: 4,
                border: r.status === st ? '1px solid #143d7c' : '1px solid #cbd5e1',
                background: r.status === st ? '#143d7c' : '#fff',
                color: r.status === st ? '#fff' : '#334155',
                cursor: 'pointer'
              }}
              onClick={() => w.updateRecordStatus && w.updateRecordStatus(r.id, st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="w-actions w-form-end" style={{ marginTop: 20 }}>
        <Button
          secondary
          icon={Headphones}
          onClick={() => {
            onClose();
            nav(`/crm/tickets?new=1`);
          }}
        >
          Open Ticket
        </Button>
        <Button
          secondary
          icon={Download}
          onClick={() => download(`${r.reference}.json`, JSON.stringify(r, null, 2))}
        >
          Download receipt
        </Button>
        <Button onClick={onClose}>Close</Button>
      </div>
    </Modal>
  );
}

export function RecordsTable({ records }) {
  const [detail, setDetail] = useState(null);
  return (
    <>
      <Table heads={['Reference / Date', 'Type', 'Counterparty', 'Amount', 'Status', 'Details']}>
        {records.map(r => {
          const isIn = r.kind === 'Deposit' || r.kind === 'Add Fund' || r.kind === 'Transfer in';
          const isCard = r.kind === 'Card payment' || r.payoutType === 'card';
          return (
            <tr key={r.id}>
              <td>
                <b>{r.reference}</b>
                <small>{date(r.created)}</small>
              </td>
              <td>
                <span className={'w-type-pill ' + (isIn ? 'crypto' : isCard ? 'card' : 'bank')}>{r.kind}</span>
              </td>
              <td>
                <b>{r.beneficiary}</b>
                <small>{r.destination}</small>
              </td>
              <td style={{ fontWeight: 700, color: isIn ? '#16a34a' : '#0f172a' }}>
                {isIn ? '+' : '-'}
                {money(r.amount, isCard ? 'USD' : 'USDT')}
              </td>
              <td>
                <Badge>{r.status}</Badge>
              </td>
              <td>
                <button className="w-icon-btn" aria-label={'View ' + r.reference} onClick={() => setDetail(r)}>
                  <ArrowUpRight size={17} />
                </button>
              </td>
            </tr>
          );
        })}
      </Table>
      {detail && <RecordDetail item={detail} onClose={() => setDetail(null)} />}
    </>
  );
}

export default function PaymentsPage() {
  const w = useW();
  const loc = useLocation();
  const searchParams = new URLSearchParams(loc.search);
  const initialDir = searchParams.get('tab') === 'card' ? 'card' : 'all';

  const [successBanner, setSuccessBanner] = useState(() => Boolean(loc.state?.depositSuccess));
  const [q, setQ] = useState('');
  const [dirFilter, setDirFilter] = useState(initialDir);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailItem, setDetailItem] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  useEffect(() => {
    setPage(1);
  }, [q, dirFilter, typeFilter, statusFilter, pageSize]);

  const cardRecords = w.records.filter(r => r.kind === 'Card payment' || r.payoutType === 'card');
  const cardSpendTotal = cardRecords
    .filter(r => r.status === 'Completed')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);

  const rows = w.records.filter(r => {
    const textMatch = `${r.reference} ${r.kind} ${r.beneficiary} ${r.destination} ${r.purpose || ''} ${r.cardLast4 || ''} ${r.channel || ''} ${r.authCode || ''}`
      .toLowerCase()
      .includes(q.toLowerCase());
    const isDeposit = r.kind === 'Deposit' || r.kind === 'Add Fund' || r.kind === 'Transfer in';
    const isCard = r.kind === 'Card payment' || r.payoutType === 'card';
    const isOut = !isDeposit && !isCard;

    const dirMatch =
      dirFilter === 'all' ||
      (dirFilter === 'in' && isDeposit) ||
      (dirFilter === 'out' && isOut) ||
      (dirFilter === 'card' && isCard);

    let typeMatch = true;
    if (dirFilter === 'card') {
      if (typeFilter === 'online') typeMatch = (r.channel || '').toLowerCase().includes('online') || (r.channel || '').toLowerCase().includes('saas') || (r.channel || '').toLowerCase().includes('subscription');
      else if (typeFilter === 'pos') typeMatch = (r.channel || '').toLowerCase().includes('pos') || (r.channel || '').toLowerCase().includes('in-store');
      else if (typeFilter === 'contactless') typeMatch = (r.channel || '').toLowerCase().includes('contactless');
      else if (typeFilter === 'atm') typeMatch = (r.channel || '').toLowerCase().includes('atm');
      else typeMatch = isCard;
    } else {
      typeMatch =
        typeFilter === 'all' ||
        (typeFilter === 'deposit' && isDeposit) ||
        (typeFilter === 'bank' && r.kind === 'Transfer to bank') ||
        (typeFilter === 'crypto' && (r.kind === 'Crypto transfer' || r.kind === 'Transfer to crypto address')) ||
        (typeFilter === 'card' && isCard);
    }

    const statusMatch =
      statusFilter === 'all' || r.status.toLowerCase() === statusFilter.toLowerCase();

    return textMatch && dirMatch && typeMatch && statusMatch;
  });

  const totalRows = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedRows = rows.slice(startIndex, startIndex + pageSize);

  return (
    <>
      {/* Deposit Success Alert Banner */}
      {successBanner && (
        <div style={{
          background: '#ecfdf5',
          border: '1.5px solid #a7f3d0',
          borderRadius: 12,
          padding: '14px 18px',
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          boxShadow: '0 4px 12px rgba(16, 185, 129, 0.08)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#059669', flexShrink: 0 }}>
              <CheckCircle2 size={20} strokeWidth={2.5} />
            </div>
            <div>
              <strong style={{ color: '#065f46', fontSize: 13, display: 'block' }}>Deposit submitted successfully!</strong>
              <span style={{ color: '#047857', fontSize: 12 }}>
                Your deposit of <b>{loc.state?.amount ? Number(loc.state.amount).toLocaleString('en-US', { minimumFractionDigits: 2 }) : '1,000.00'} USDT</b> has been recorded and is currently <b>Pending</b> network verification.
              </span>
            </div>
          </div>
          <button
            type="button"
            style={{ background: 'transparent', border: 'none', color: '#059669', cursor: 'pointer', padding: 4 }}
            onClick={() => setSuccessBanner(false)}
            aria-label="Dismiss banner"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* KPI strip */}
      {dirFilter === 'card' ? (
        <div className="w-kpi-grid w-dashboard-kpi-grid">
          <div className="w-kpi-card">
            <small>Total card spend · 30 days</small>
            <b>
              {cardSpendTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span style={{ fontSize: 13, color: '#64748b' }}>USD</span>
            </b>
            <span className="delta down">▼ Visa Platinum Debit</span>
          </div>
          <div className="w-kpi-card">
            <small>Monthly card limit</small>
            <b>
              5,000.00 <span style={{ fontSize: 13, color: '#64748b' }}>USD</span>
            </b>
            <span className="delta up">▲ {(5000 - cardSpendTotal).toLocaleString('en-US', { minimumFractionDigits: 2 })} remaining</span>
          </div>
          <div className="w-kpi-card">
            <small>Card status & network</small>
            <b>
              Active <span style={{ fontSize: 13, color: '#16a34a' }}>•••• 4892</span>
            </b>
            <span style={{ fontSize: 11, color: '#143d7c', fontWeight: 600 }}>Visa Platinum Business</span>
          </div>
          <div className="w-kpi-card">
            <small>Card transactions</small>
            <b>
              {cardRecords.length}{' '}
              <span style={{ fontSize: 13, color: '#16a34a' }}>records</span>
            </b>
            <span className="delta up">▲ Authorizations active</span>
          </div>
        </div>
      ) : (
        <div className="w-kpi-grid w-dashboard-kpi-grid">
          <div className="w-kpi-card">
            <small>Total in · 30 days</small>
            <b>
              18,420.00 <span style={{ fontSize: 13, color: '#64748b' }}>USDT</span>
            </b>
            <span className="delta up">▲ Inflow</span>
          </div>
          <div className="w-kpi-card">
            <small>Total out · 30 days</small>
            <b>
              6,310.25 <span style={{ fontSize: 13, color: '#64748b' }}>USDT</span>
            </b>
            <span className="delta down">▼ Outflow</span>
          </div>
          <div className="w-kpi-card">
            <small>Pending / Processing</small>
            <b>
              {w.records.filter(r => r.status === 'Processing' || r.status === 'Pending').length}{' '}
              <span style={{ fontSize: 13, color: '#d97706' }}>requests</span>
            </b>
            <span style={{ fontSize: 11, color: '#b45309', fontWeight: 600 }}>Active network verification</span>
          </div>
          <div className="w-kpi-card">
            <small>Completed / Settled</small>
            <b>
              {w.records.filter(r => r.status === 'Completed').length}{' '}
              <span style={{ fontSize: 13, color: '#16a34a' }}>requests</span>
            </b>
            <span className="delta up">▲ Settled transfers</span>
          </div>
        </div>
      )}

      <Card>
        <div className="w-table-toolbar">
          <div className="w-table-toolbar-search">
            <input
              className="w-toolbar-input"
              placeholder={dirFilter === 'card' ? "Search card transactions, merchants, last4..." : "Search activity..."}
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>

          <div className="w-filter-chips">
            <button
              type="button"
              className={'w-chip-btn ' + (dirFilter === 'all' ? 'active' : '')}
              onClick={() => {
                setDirFilter('all');
                if (typeFilter !== 'deposit' && typeFilter !== 'bank' && typeFilter !== 'crypto') setTypeFilter('all');
              }}
            >
              All
            </button>
            <button
              type="button"
              className={'w-chip-btn ' + (dirFilter === 'in' ? 'active' : '')}
              onClick={() => {
                setDirFilter('in');
                if (typeFilter === 'card' || typeFilter === 'bank' || typeFilter === 'crypto') setTypeFilter('all');
              }}
            >
              In
            </button>
            <button
              type="button"
              className={'w-chip-btn ' + (dirFilter === 'out' ? 'active' : '')}
              onClick={() => {
                setDirFilter('out');
                if (typeFilter === 'card' || typeFilter === 'deposit') setTypeFilter('all');
              }}
            >
              Out
            </button>
            <button
              type="button"
              className={'w-chip-btn ' + (dirFilter === 'card' ? 'active' : '')}
              onClick={() => {
                setDirFilter('card');
                setTypeFilter('all');
              }}
            >
              Card History
            </button>
          </div>

          <div className="w-table-toolbar-selects">
            <select
              className="w-toolbar-select"
              value={typeFilter}
              onChange={e => {
                const val = e.target.value;
                setTypeFilter(val);
                if (val === 'card') {
                  setDirFilter('card');
                } else if (dirFilter === 'card' && val !== 'all') {
                  setDirFilter('all');
                }
              }}
            >
              {dirFilter === 'card' ? (
                <>
                  <option value="all">All card channels</option>
                  <option value="online">Online / SaaS</option>
                  <option value="pos">In-Store POS</option>
                  <option value="contactless">Contactless / Tap</option>
                  <option value="atm">ATM Withdrawal</option>
                </>
              ) : (
                <>
                  <option value="all">All types</option>
                  <option value="deposit">Deposit</option>
                  <option value="bank">Bank transfer</option>
                  <option value="crypto">Crypto transfer</option>
                  <option value="card">Card payment</option>
                </>
              )}
            </select>

            <select
              className="w-toolbar-select"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="transferred">Transferred</option>
              <option value="completed">Completed</option>
              <option value="processing">Processing</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <Button
            secondary
            icon={Download}
            className="w-toolbar-export-btn"
            onClick={() =>
              download(
                dirFilter === 'card' ? 'card-history-export.csv' : 'payments-export.csv',
                dirFilter === 'card'
                  ? 'Reference,Date,Merchant,Card,Channel,Amount,Status\n' +
                    rows.map(r => [r.reference, r.created, r.beneficiary, `•••• ${r.cardLast4 || '4892'}`, r.channel || 'Card', r.amount, r.status].join(',')).join('\n')
                  : 'Reference,Date,Type,Amount,Status\n' +
                    rows.map(r => [r.reference, r.created, r.kind, r.amount, r.status].join(',')).join('\n')
              )
            }
          >
            Export CSV
          </Button>
        </div>

        {/* Dedicated Card History Header Strip */}
        {dirFilter === 'card' && (
          <div style={{
            padding: '16px 20px',
            background: 'linear-gradient(135deg, #0e2a47 0%, #173863 100%)',
            color: '#fff',
            borderBottom: '1px solid #edf2f8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 60,
                height: 38,
                borderRadius: 6,
                background: 'linear-gradient(135deg, #1d4ed8 0%, #0f172a 100%)',
                border: '1px solid rgba(255,255,255,0.25)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '4px 6px',
                color: '#fff',
                fontSize: 8,
                fontWeight: 700,
                boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                flexShrink: 0
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 6, letterSpacing: '0.5px', color: '#93c5fd' }}>BUK</span>
                  <span style={{ fontSize: 7, fontWeight: 900 }}>VISA</span>
                </div>
                <div style={{ fontSize: 7, letterSpacing: '1px' }}>•••• 4892</div>
              </div>
              <div>
                <strong style={{ fontSize: 14, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 8 }}>
                  BUK Remittance Corporate Card · USD Corporate
                  <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 10, background: '#10b981', color: '#fff', fontWeight: 600 }}>Active</span>
                </strong>
                <span style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginTop: 2 }}>
                  Cardholder: <b style={{ color: '#e2e8f0' }}>Alex Adam</b> · Number: <b style={{ color: '#e2e8f0' }}>•••• •••• •••• 4892</b> · Valid: <b style={{ color: '#e2e8f0' }}>12/29</b> · Linked to Corporate USD
                </span>
              </div>
            </div>
            <Link
              to="/crm/cards"
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: '#ffffff',
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.25)',
                padding: '6px 14px',
                borderRadius: 8,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 5
              }}
            >
              Open Card Controls & PIN <ArrowUpRight size={14} />
            </Link>
          </div>
        )}

        {rows.length ? (
          <>
            <Table
              heads={
                dirFilter === 'card'
                  ? ['Date', 'Type', 'Merchant / Description', 'Card / Channel', 'Amount (USD)', 'Status', 'Details']
                  : ['Date', 'Type', 'Counterparty / Destination', 'Method', 'Amount (USDT)', 'Status', 'Details']
              }
            >
              {paginatedRows.map(r => {
                const isIn = r.kind === 'Deposit' || r.kind === 'Add Fund' || r.kind === 'Transfer in';
                const isCard = r.kind === 'Card payment' || r.payoutType === 'card';
                return (
                  <tr key={r.id}>
                    <td>
                      <b>{date(r.created)}</b>
                      <small>{r.reference}</small>
                    </td>
                    <td>
                      <span className={'w-type-pill ' + (isIn ? 'crypto' : isCard ? 'card' : r.kind === 'Transfer to bank' ? 'bank' : 'crypto')}>
                        {isCard ? 'BUK Card' : r.kind}
                      </span>
                    </td>
                    <td>
                      <b>{r.beneficiary}</b>
                      <small>{r.purpose || r.destination}</small>
                    </td>
                    <td>
                      {isCard ? (
                        <>
                          <b style={{ display: 'block', fontSize: 12, color: '#0f172a' }}>BUK Debit •••• {r.cardLast4 || '4892'}</b>
                          <small style={{ color: '#64748b' }}>{r.channel || 'Online / SaaS'} · Alex Adam</small>
                        </>
                      ) : (
                        r.network ? `${r.network} Network` : r.note || 'Wire Transfer'
                      )}
                    </td>
                    <td style={{ fontWeight: 700, color: isIn ? '#16a34a' : '#0f172a' }}>
                      {isIn ? '+' : '-'}
                      {money(r.amount, '')}
                    </td>
                    <td>
                      <Badge>{r.status}</Badge>
                    </td>
                    <td>
                      <button className="w-icon-btn" aria-label={'View ' + r.reference} onClick={() => setDetailItem(r)}>
                        <ArrowUpRight size={17} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </Table>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalRows}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={newSize => {
                setPageSize(newSize);
                setPage(1);
              }}
              itemLabel={dirFilter === 'card' ? 'card payments' : 'transactions'}
            />
          </>
        ) : (
          <Empty
            icon={dirFilter === 'card' ? CreditCard : History}
            title={dirFilter === 'card' ? "No card transactions match your filters" : "No payments match your filters"}
            text="Try resetting search or filter parameters to view transactions."
          />
        )}
      </Card>

      {detailItem && <RecordDetail item={detailItem} onClose={() => setDetailItem(null)} />}
    </>
  );
}
