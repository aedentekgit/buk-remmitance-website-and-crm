import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  QrCode,
  Copy,
  Plus,
  ArrowRight,
  ArrowLeft,
  ArrowDownLeft,
  Check,
  Landmark,
  ArrowUpRight,
  ChevronRight,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useW, DEPOSIT_ADDRESSES } from '../WorkspaceContext';
import { Card, Field, Button, Icon, Modal, Details } from '../components/WorkspaceUI';

const STEPS = [
  { id: 1, title: 'Network', fullTitle: 'Select Network', desc: 'Choose blockchain' },
  { id: 2, title: 'Details', fullTitle: 'Transfer Details', desc: 'Amount & sender' },
  { id: 3, title: 'Pay', fullTitle: 'Deposit & Pay', desc: 'Scan QR & transfer' }
];

export default function AddFunds() {
  const w = useW();
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [network, setNetwork] = useState('TRC20');
  const [amount, setAmount] = useState('1000.00');
  const [source, setSource] = useState('');
  const [showTransferPopup, setShowTransferPopup] = useState(false);
  const [review, setReview] = useState(false);
  const [copied, setCopied] = useState(false);

  const depositAddress = DEPOSIT_ADDRESSES[network] || DEPOSIT_ADDRESSES.TRC20;
  const numAmount = Number(amount) > 0 ? Number(amount) : 1000;

  const handleOpenTransferPopup = () => {
    setShowTransferPopup(true);
  };

  const handleGenerateAddress = e => {
    if (e && e.preventDefault) e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      setAmount('1000.00');
    }
    setShowTransferPopup(false);
    setStep(3);
    w.notify(`Deposit address and payment QR code generated for USDT (${network}).`);
  };

  const handleCopy = () => {
    w.copy(depositAddress);
    setCopied(true);
    w.notify('Deposit address copied.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = e => {
    if (e && e.preventDefault) e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      setAmount('1000.00');
    }
    setReview(true);
  };

  const handleConfirm = () => {
    const finalAmount = Number(amount) > 0 ? Number(amount) : 1000;
    const newRecord = w.addRecord({
      kind: 'Deposit',
      status: 'Pending',
      currency: 'USDT',
      sourceAsset: 'USDT',
      network,
      amount: finalAmount,
      beneficiary: 'Corporate Vault',
      destination: depositAddress,
      source: source || 'External Wallet',
      purpose: `USDT (${network}) deposit`,
      note: 'Direct on-chain deposit'
    });
    w.notify(`Deposit of ${finalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT submitted successfully! Status: Pending.`);
    setReview(false);
    nav('/crm/payments', {
      state: {
        depositSuccess: true,
        amount: finalAmount,
        network
      }
    });

    // Automatically simulate blockchain confirmation: Pending -> Transferred -> Completed
    if (w.updateRecordStatus && newRecord?.id) {
      setTimeout(() => {
        w.updateRecordStatus(newRecord.id, 'Transferred');
      }, 5000);
      setTimeout(() => {
        w.updateRecordStatus(newRecord.id, 'Completed');
      }, 12000);
    }
  };

  return (
    <>
      <div className="w-payment-layout">
        <Card title="Deposit USDT" icon={Plus} desc="Generate dedicated corporate funding address">
          {/* Step Progress Navigation */}
          <div className="w-steps-nav">
            {STEPS.map((s, idx) => {
              const isDone = step > s.id;
              const isActive = step === s.id;
              return (
                <React.Fragment key={s.id}>
                  <div
                    className={`w-step-pill ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
                    onClick={() => {
                      if (s.id === 1) {
                        setStep(1);
                      } else if (s.id === 2) {
                        setShowTransferPopup(true);
                      } else if (s.id === 3 && step >= 2) {
                        setStep(3);
                      }
                    }}
                    title={s.fullTitle}
                  >
                    <span className="w-step-badge">
                      {isDone ? <Check size={13} strokeWidth={2.5} /> : s.id}
                    </span>
                    <div className="w-step-info">
                      <b>
                        <span className="w-step-full">{s.fullTitle}</span>
                        <span className="w-step-short">{s.title}</span>
                      </b>
                      <small>{s.desc}</small>
                    </div>
                  </div>
                  {idx < STEPS.length - 1 && (
                    <ChevronRight size={16} className="w-step-arrow" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* STEP 1: Select Network */}
          {step === 1 && (
            <div className="w-form">
              <div className="w-field">
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>
                  Select blockchain network *
                </span>
                <p style={{ fontSize: 12, color: '#64748b', marginTop: 2, marginBottom: 14 }}>
                  Choose the network you will use to send USDT to your Buk corporate treasury vault.
                </p>

                <div className="w-net-grid">
                  <button
                    type="button"
                    className={'w-net-card ' + (network === 'TRC20' ? 'active' : '')}
                    onClick={() => setNetwork('TRC20')}
                  >
                    <div className="w-net-card-head">
                      <span className="w-net-badge trc">TRX</span>
                      <span className="w-net-tag" style={{ background: '#fef2f2', color: '#dc2626' }}>
                        Fast & Cheap
                      </span>
                    </div>
                    <b>TRC-20</b>
                    <small>Tron Network</small>
                  </button>

                  <button
                    type="button"
                    className={'w-net-card ' + (network === 'ERC20' ? 'active' : '')}
                    onClick={() => setNetwork('ERC20')}
                  >
                    <div className="w-net-card-head">
                      <span className="w-net-badge erc">ETH</span>
                      <span className="w-net-tag" style={{ background: '#f5f3ff', color: '#6366f1' }}>
                        Institutional
                      </span>
                    </div>
                    <b>ERC-20</b>
                    <small>Ethereum Network</small>
                  </button>

                  <button
                    type="button"
                    className={'w-net-card ' + (network === 'BEP20' ? 'active' : '')}
                    onClick={() => setNetwork('BEP20')}
                  >
                    <div className="w-net-card-head">
                      <span className="w-net-badge bep">BNB</span>
                      <span className="w-net-tag" style={{ background: '#fffbeb', color: '#d97706' }}>
                        Low Fee
                      </span>
                    </div>
                    <b>BEP-20</b>
                    <small>BNB Smart Chain</small>
                  </button>
                </div>
              </div>

              <div style={{ padding: '12px 14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Selected Network</span>
                  <strong style={{ fontSize: 13, color: '#0f172a' }}>USDT ({network}) Protocol</strong>
                </div>
                <span className="w-badge positive">Instant Settlement</span>
              </div>

              <div className="w-actions" style={{ marginTop: 24, justifyContent: 'flex-end' }}>
                <Button type="button" icon={ArrowRight} onClick={handleOpenTransferPopup}>
                  Continue to Transfer Details
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: Transfer Details (Fallback if opened directly) */}
          {step === 2 && (
            <div className="w-form">
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>
                  Transfer Details for USDT ({network})
                </span>
                <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                  Provide the deposit amount and sender details to generate your corporate payment address & QR.
                </p>
              </div>

              <div style={{ padding: '12px 14px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: '#1e3a8a' }}>
                  <b>Protocol:</b> USDT ({network}) Global Settlement
                </div>
                <button
                  type="button"
                  style={{ border: 'none', background: 'transparent', color: '#2563eb', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => setStep(1)}
                >
                  Change Network
                </button>
              </div>

              <div className="w-form-grid">
                <div>
                  <Field
                    label="Deposit Amount (USDT) *"
                    type="number"
                    step="0.01"
                    placeholder="1000.00"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                  />
                  <div className="w-amount-presets">
                    {[100, 500, 1000, 2500, 5000, 10000].map(val => (
                      <button
                        key={val}
                        type="button"
                        className={`w-preset-btn ${Number(amount) === val ? 'active' : ''}`}
                        onClick={() => setAmount(val.toFixed(2))}
                      >
                        ${val.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                <Field
                  label="Sender Name / Exchange"
                  placeholder="e.g. Binance, OKX, Bybit"
                  value={source}
                  onChange={e => setSource(e.target.value)}
                />
              </div>

              <div className="w-actions w-step2-actions" style={{ marginTop: 24 }}>
                <Button secondary type="button" icon={ArrowLeft} onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button type="button" icon={QrCode} onClick={handleGenerateAddress}>
                  Generate Address & QR Code
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: Deposit Address & QR to Pay */}
          {step === 3 && (
            <div className="w-form">
              <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>
                    Deposit Address & Payment QR Code
                  </span>
                  <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                    Scan the QR code or copy the generated corporate address below to transfer <b>{numAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT</b>.
                  </p>
                </div>
                <button
                  type="button"
                  style={{ border: 'none', background: '#eff6ff', color: '#1d4ed8', padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  onClick={handleOpenTransferPopup}
                >
                  <Sparkles size={13} />
                  <span>Edit Details</span>
                </button>
              </div>

              {/* Main Pay Grid: QR Code Left + Address & Info Right */}
              <div className="w-deposit-pay-grid">
                {/* Left: Dedicated QR Code Frame */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: 14,
                  padding: '20px 16px',
                  textAlign: 'center',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)'
                }}>
                  <div className="w-qr-code-frame" style={{ marginBottom: 10 }}>
                    <QRCodeSVG value={depositAddress} size={185} level="H" includeMargin={true} />
                  </div>
                  <span className="w-qr-network-tag" style={{ marginBottom: 10 }}>
                    USDT · {network}
                  </span>
                  <div className="w-qr-amount-callout" style={{ marginBottom: 8 }}>
                    <small>Amount</small>
                    <strong>{numAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT</strong>
                  </div>
                </div>

                {/* Right: Address Box, Transfer Details & Security */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {/* Generated Corporate Address Box */}
                  <div className="w-deposit-card">
                    <div className="w-deposit-header">
                      <span className="w-deposit-title">USDT ({network}) Corporate Deposit Address</span>
                      <button
                        type="button"
                        className={`w-copy-address-btn ${copied ? 'copied' : ''}`}
                        onClick={handleCopy}
                      >
                        {copied ? <Check size={14} strokeWidth={2.5} /> : <Copy size={14} />}
                        <span>{copied ? 'Copied!' : 'Copy Address'}</span>
                      </button>
                    </div>

                    <div
                      className="w-deposit-addr-row"
                      onClick={handleCopy}
                      title="Click to copy deposit address"
                    >
                      <code>{depositAddress}</code>
                    </div>

                    <div style={{ fontSize: 11.5, color: '#64748b', display: 'flex', alignItems: 'flex-start', gap: 8, lineHeight: 1.5 }}>
                      <ShieldCheck size={16} color="#143d7c" style={{ flexShrink: 0, marginTop: 1.5 }} />
                      <span>
                        Send only <b>USDT</b> on the <b>{network}</b> network. Transfers are credited automatically.
                      </span>
                    </div>
                  </div>

                  {/* Transfer Summary Card */}
                  <div style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    padding: '14px 16px'
                  }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>Transfer Summary</span>
                      <span className="w-badge positive">Ready for payment</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, fontSize: 12 }}>
                      <div>
                        <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Deposit Amount</span>
                        <strong style={{ color: '#0f172a' }}>{numAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Blockchain Network</span>
                        <strong style={{ color: '#0f172a' }}>{network}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Sender Exchange</span>
                        <strong style={{ color: '#0f172a' }}>{source || 'External Wallet'}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Credited Balance</span>
                        <strong style={{ color: '#16a34a' }}>+${numAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="w-actions w-step3-actions" style={{ marginTop: 24 }}>
                <div className="w-step3-secondary-actions">
                  <Button secondary type="button" icon={ArrowLeft} onClick={() => setStep(1)}>
                    Change Network
                  </Button>
                  <Button secondary type="button" icon={Sparkles} onClick={handleOpenTransferPopup}>
                    Edit Details
                  </Button>
                </div>
                <Button type="button" icon={Check} onClick={handleConfirm} className="w-step3-btn-confirm">
                  Confirm Deposit
                </Button>
              </div>
            </div>
          )}
        </Card>

        <aside className="w-payment-aside">
          <div className="w-service-info">
            <Icon icon={ArrowDownLeft} large />
            <h3>Multi-Chain USDT Deposits</h3>
            <p>Direct institutional custody for corporate operations and payroll:</p>
            <ul>
              <li>
                <Check size={16} /> Supported: TRC-20, ERC-20, BEP-20
              </li>
              <li>
                <Check size={16} /> 0% deposit spread & direct 1:1 USD peg
              </li>
              <li>
                <Check size={16} /> Immediate availability for bank wire and cards
              </li>
            </ul>
          </div>
          <Link className="w-aside-link" to="/crm/transfer-bank">
            <Landmark size={20} />
            <span>
              Need to send funds out?<b>Transfer to Bank</b>
            </span>
            <ArrowUpRight size={17} />
          </Link>
        </aside>
      </div>

      {/* POPUP MODAL: Transfer Details Popup */}
      {showTransferPopup && (
        <Modal
          title="Transfer Details"
          desc={`Enter deposit details for USDT (${network}) to generate your payment address & QR code`}
          onClose={() => setShowTransferPopup(false)}
        >
          <form className="w-form" onSubmit={handleGenerateAddress}>
            {/* Network Banner */}
            <div style={{
              padding: '12px 14px',
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16
            }}>
              <div>
                <span style={{ fontSize: 11, color: '#3b82f6', display: 'block', fontWeight: 600 }}>Selected Blockchain</span>
                <strong style={{ fontSize: 13, color: '#1e3a8a' }}>USDT ({network}) Protocol</strong>
              </div>
              <span className="w-badge positive">Instant Settlement</span>
            </div>

            <div className="w-form-grid">
              <div>
                <Field
                  label="Deposit Amount (USDT) *"
                  type="number"
                  step="0.01"
                  placeholder="1000.00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  required
                />
                <div className="w-amount-presets">
                  {[100, 500, 1000, 2500, 5000, 10000].map(val => (
                    <button
                      key={val}
                      type="button"
                      className={`w-preset-btn ${Number(amount) === val ? 'active' : ''}`}
                      onClick={() => setAmount(val.toFixed(2))}
                    >
                      ${val.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <Field
                label="Sender Name / Exchange"
                placeholder="e.g. Binance, OKX, Bybit"
                value={source}
                onChange={e => setSource(e.target.value)}
              />
            </div>

            <div style={{
              marginTop: 12,
              padding: '10px 12px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              fontSize: 12,
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              <ShieldCheck size={16} color="#143d7c" style={{ flexShrink: 0 }} />
              <span>A dedicated corporate address and dynamic QR code will be generated for your transfer.</span>
            </div>

            <div className="w-actions w-form-end" style={{ marginTop: 22 }}>
              <Button secondary type="button" onClick={() => setShowTransferPopup(false)}>
                Cancel
              </Button>
              <Button type="submit" icon={QrCode}>
                Generate Address & QR Code
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Review & Confirmation Popup */}
      {review && (
        <Modal
          title="Review USDT Deposit"
          desc="Confirm incoming deposit details before crediting"
          onClose={() => setReview(false)}
        >
          <div className="w-record-amount" style={{ marginBottom: 18 }}>
            <Icon icon={ArrowDownLeft} large />
            <strong style={{ color: '#16a34a' }}>
              +{numAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
            </strong>
            <span className="w-badge positive">Ready to Credit</span>
          </div>

          <Details
            rows={[
              ['Asset & Network', `USDT (${network})`],
              ['Deposit Amount', `${numAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`],
              ['Credited Balance', `${numAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD (1:1)`],
              ['Deposit Address', depositAddress],
              ['Sender Source / Exchange', source || 'External Wallet'],
              ['Settlement Route', `${network} Global Settlement Network`],
              ['Status', 'Ready to Credit']
            ]}
          />

          <div className="w-actions w-form-end" style={{ marginTop: 22 }}>
            <Button secondary onClick={() => setReview(false)}>
              Back / Edit
            </Button>
            <Button icon={Check} onClick={handleConfirm}>
              Confirm & Credit Balance
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
