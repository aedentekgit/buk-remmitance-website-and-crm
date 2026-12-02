import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Send, FileText, Check, ArrowRight } from 'lucide-react';
import { useW } from '../WorkspaceContext';
import { Card, Select, Field, Button, Modal, Details } from '../components/WorkspaceUI';

export default function TransferCrypto() {
  const w = useW();
  const nav = useNavigate();
  const loc = useLocation();

  const cryptoBens = w.beneficiaries.filter(b => b.payoutType === 'crypto' || b.currency === 'USDT');
  const initialBen = cryptoBens.find(b => b.id === loc.state?.beneficiary);

  const [network, setNetwork] = useState('TRC20');
  const [benId, setBenId] = useState(initialBen?.id || '');
  const [address, setAddress] = useState(initialBen?.destination || '');
  const [amount, setAmount] = useState('');
  const [review, setReview] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  const bal = w.balance('USDT');
  const fees = { TRC20: 1.0, ERC20: 4.8, BEP20: 0.3 };
  const netFee = fees[network] || 1.0;
  const numAmount = Number(amount) || 0;
  const total = numAmount + netFee;

  const handleBenSelect = id => {
    setBenId(id);
    const found = cryptoBens.find(b => b.id === id);
    if (found) {
      setAddress(found.destination);
      if (found.network) setNetwork(found.network);
    }
  };

  const handleMax = () => {
    const maxVal = Math.max(0, bal - netFee);
    setAmount(maxVal.toFixed(2));
  };

  const handleOtpChange = (idx, val) => {
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
  };

  const handleConfirm = () => {
    w.addRecord({
      kind: 'Crypto transfer',
      currency: 'USDT',
      receiving: 'USDT',
      payoutType: 'crypto',
      network,
      amount: numAmount,
      beneficiary: benId ? cryptoBens.find(b => b.id === benId)?.name || 'Crypto Wallet' : 'External Wallet',
      destination: address,
      purpose: 'Transfer to crypto address',
      note: `Network: ${network} · Network fee: ${netFee} USDT`
    });
    w.notify('Crypto transfer confirmed and broadcasted.');
    setReview(false);
    nav('/crm/payments');
  };

  return (
    <>
      <div className="w-payment-layout">
        <Card title="Transfer details" icon={Send}>
          <form
            className="w-form"
            onSubmit={e => {
              e.preventDefault();
              if (!address.trim()) {
                w.notify('Please provide a recipient crypto address.');
                return;
              }
              if (numAmount < 10) {
                w.notify('Minimum transfer is 10 USDT.');
                return;
              }
              if (total > bal) {
                w.notify('Amount exceeds funding balance.');
                return;
              }
              setReview(true);
            }}
          >
            <div className="w-balance-callout">
              <div>
                <span style={{ fontSize: 11, color: '#475569', display: 'block' }}>From Funding Balance</span>
                <strong>{Number(bal).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT Available</strong>
              </div>
              <span className="w-badge positive">Available</span>
            </div>

            <div className="w-field">
              <span>Network *</span>
              <div className="w-filter-chips" style={{ marginTop: 4 }}>
                <button
                  type="button"
                  className={'w-chip-btn ' + (network === 'TRC20' ? 'active' : '')}
                  onClick={() => setNetwork('TRC20')}
                >
                  TRC20 · Tron (Fee: 1.00 USDT)
                </button>
                <button
                  type="button"
                  className={'w-chip-btn ' + (network === 'ERC20' ? 'active' : '')}
                  onClick={() => setNetwork('ERC20')}
                >
                  ERC20 · Ethereum (Fee: 4.80 USDT)
                </button>
                <button
                  type="button"
                  className={'w-chip-btn ' + (network === 'BEP20' ? 'active' : '')}
                  onClick={() => setNetwork('BEP20')}
                >
                  BEP20 · BNB Chain (Fee: 0.30 USDT)
                </button>
              </div>
            </div>

            <Select
              label="Saved Beneficiary"
              value={benId}
              onChange={e => handleBenSelect(e.target.value)}
              options={[
                { value: '', label: 'Enter address manually' },
                ...cryptoBens.map(b => ({
                  value: b.id,
                  label: `${b.name} (${b.network || 'TRC20'} · ${b.destination.slice(0, 10)}...)`
                }))
              ]}
            />

            <Field
              label="Recipient Crypto Address *"
              placeholder="Paste recipient wallet address"
              required
              value={address}
              onChange={e => setAddress(e.target.value)}
            />
            <small style={{ fontSize: 11, color: '#64748b', display: 'block', marginTop: -6, marginBottom: 12 }}>
              Check that the recipient supports <b>{network}</b>. Crypto transactions cannot be reversed once broadcasted.
            </small>

            <div className="w-field">
              <span>Amount (USDT) *</span>
              <div style={{ position: 'relative' }}>
                <input
                  type="number"
                  min="10"
                  step="0.01"
                  required
                  placeholder="0.00"
                  style={{ paddingRight: 75 }}
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleMax}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    fontWeight: 600,
                    fontSize: 11,
                    cursor: 'pointer',
                    padding: 0,
                    lineHeight: 1
                  }}
                >
                  Use max
                </button>
              </div>
            </div>

            <Button type="submit" icon={ArrowRight}>
              Review transfer
            </Button>
          </form>
        </Card>

        {/* Live Summary Card */}
        <aside className="w-payment-aside">
          <Card title="Summary" icon={FileText}>
            <div className="w-summary-card-body">
              <div className="w-summary-row">
                <span>Network</span>
                <b>{network}</b>
              </div>
              <div className="w-summary-row">
                <span>Amount</span>
                <b>{Number(numAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT</b>
              </div>
              <div className="w-summary-row">
                <span>Network fee</span>
                <b>{Number(netFee).toFixed(2)} USDT</b>
              </div>
              <div className="w-summary-row total">
                <span>Total Debited</span>
                <b>{Number(total).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT</b>
              </div>
              <div className="w-summary-row sub">
                <span>Estimated arrival</span>
                <b>~1–3 minutes</b>
              </div>
              <p className="w-summary-note">Direct on-chain debit from your corporate multi-chain vault balance.</p>
            </div>
          </Card>
        </aside>
      </div>

      {review && (
        <Modal title="Review crypto transfer" desc="Confirm on-chain USDT payout" onClose={() => setReview(false)}>
          <Details
            rows={[
              ['Recipient Address', address],
              ['Network', network],
              ['Amount', `${Number(numAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT`],
              ['Network Fee', `${Number(netFee).toFixed(2)} USDT`],
              ['Total Debited', `${Number(total).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT`]
            ]}
          />

          <div style={{ margin: '18px 0 6px', textAlign: 'center' }}>
            <span style={{ fontSize: 12, color: '#475569', fontWeight: 500 }}>
              Authenticator Code (Demo: any 6 digits)
            </span>
            <div className="w-otp-wrap">
              {otp.map((d, i) => (
                <input
                  key={i}
                  className="w-otp-input"
                  type="text"
                  maxLength="1"
                  value={d}
                  onChange={e => handleOtpChange(i, e.target.value)}
                />
              ))}
            </div>
          </div>

          <div className="w-actions w-form-end">
            <Button secondary onClick={() => setReview(false)}>
              Cancel
            </Button>
            <Button icon={Check} onClick={handleConfirm}>
              Confirm transfer
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
