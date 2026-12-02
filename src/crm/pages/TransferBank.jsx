import React, { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Landmark, Plus, ArrowRight, FileText, FileSpreadsheet, Check, Upload, X } from 'lucide-react';
import { useW } from '../WorkspaceContext';
import { Card, Select, Button, Field, Modal, Details } from '../components/WorkspaceUI';
import { BeneficiaryEditor } from './Beneficiaries';

export default function TransferBank() {
  const w = useW();
  const nav = useNavigate();
  const loc = useLocation();

  const bankBens = w.beneficiaries.filter(b => b.payoutType === 'bank' || b.currency === 'USD');
  const initialBen = bankBens.find(b => b.id === loc.state?.beneficiary) || bankBens[0];

  const [benId, setBenId] = useState(initialBen?.id || '');
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [uploadedDocs, setUploadedDocs] = useState([]);
  const [refError, setRefError] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const [review, setReview] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [addingBen, setAddingBen] = useState(false);

  const bal = w.balance('USDT');
  const numAmount = Number(amount) || 0;
  const fee = numAmount > 0 ? Math.max(5, numAmount * 0.005) : 0;
  const total = numAmount + fee;
  const ben = bankBens.find(b => b.id === benId);

  const handleMax = () => {
    const maxVal = Math.max(0, bal - Math.max(5, bal * 0.005));
    setAmount(maxVal.toFixed(2));
  };

  const handleOtpChange = (idx, val) => {
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
  };

  const handleFiles = (files) => {
    if (!files || files.length === 0) return;
    const newDocs = Array.from(files).map(file => {
      const sizeStr = file.size
        ? file.size > 1024 * 1024
          ? (file.size / (1024 * 1024)).toFixed(1) + ' MB'
          : Math.round(file.size / 1024) + ' KB'
        : '1.2 MB';
      return {
        id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        name: file.name,
        size: sizeStr,
        type: file.type
      };
    });
    setUploadedDocs(prev => [...prev, ...newDocs]);
    setRefError(false);
  };

  const removeDoc = (id) => {
    setUploadedDocs(prev => prev.filter(d => d.id !== id));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleConfirm = () => {
    const docNames = uploadedDocs.map(d => d.name).join(', ');
    w.addRecord({
      kind: 'Transfer to bank',
      currency: 'USDT',
      receiving: 'USD',
      payoutType: 'bank',
      amount: numAmount,
      beneficiary: ben ? ben.name : 'Bank Beneficiary',
      destination: ben ? ben.destination : 'Bank Wire',
      purpose,
      documents: docNames || null,
      note: docNames ? `Ref: ${docNames}` : (purpose.trim() || 'Bank Wire')
    });
    w.notify('Transfer to bank confirmed and debited.');
    setReview(false);
    nav('/crm/payments');
  };

  return (
    <>
      <div className="w-payment-layout">
        <Card title="Transfer details" icon={Landmark}>
          <form
            className="w-form"
            onSubmit={e => {
              e.preventDefault();
              if (!ben) {
                w.notify('Please select a bank beneficiary.');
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
              if (uploadedDocs.length === 0) {
                setRefError(true);
                w.notify('Please upload an invoice or reference document (required).');
                return;
              }
              setRefError(false);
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

            <div className="w-field-action">
              <Select
                label="To (Bank Beneficiary) *"
                required
                value={benId}
                onChange={e => setBenId(e.target.value)}
                options={[
                  { value: '', label: bankBens.length ? 'Select bank beneficiary' : 'No bank beneficiaries saved' },
                  ...bankBens.map(b => ({ value: b.id, label: `${b.name} (${b.destination})` }))
                ]}
              />
              <Button icon={Plus} onClick={() => setAddingBen(true)}>
                Add new
              </Button>
            </div>

            <div className="w-form-grid">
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

              <Field
                label="Transfer Purpose"
                type="text"
                placeholder="e.g. Supplier payment"
                value={purpose}
                onChange={e => setPurpose(e.target.value)}
              />
            </div>

            <div className="w-field">
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>Reference *</span>
                {refError && uploadedDocs.length === 0 && (
                  <span style={{ color: '#ef4444', fontSize: 11, fontWeight: 550 }}>Document required</span>
                )}
              </span>
                <div
                  className={`w-doc-upload-dz ${isDragOver ? 'drag-active' : ''} ${uploadedDocs.length > 0 ? 'has-files' : ''} ${refError && uploadedDocs.length === 0 ? 'is-error' : ''}`}
                  onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.csv,.xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                    style={{ display: 'none' }}
                    onChange={e => {
                      if (e.target.files?.length) {
                        handleFiles(e.target.files);
                        e.target.value = '';
                      }
                    }}
                  />

                  {uploadedDocs.length === 0 ? (
                    <div className="w-doc-upload-empty">
                      <div className="w-doc-upload-icon-circle">
                        <Upload size={16} />
                      </div>
                      <div className="w-doc-upload-text">
                        <b>Invoice or note for the recipient *</b>
                        <small>Click to browse or drag & drop (PDF, PNG, JPG, CSV, Excel) · Required</small>
                      </div>
                    </div>
                  ) : (
                    <div className="w-doc-upload-list" onClick={e => e.stopPropagation()}>
                      {uploadedDocs.map(doc => {
                        const isSpreadsheet = doc.name?.match(/\.(csv|xlsx?)$/i);
                        return (
                          <div key={doc.id} className="w-doc-upload-item">
                            <div className="w-doc-upload-item-left">
                              {isSpreadsheet ? (
                                <FileSpreadsheet size={15} className="w-doc-file-icon" style={{ color: '#16a34a' }} />
                              ) : (
                                <FileText size={15} className="w-doc-file-icon" />
                              )}
                              <div className="w-doc-file-info">
                                <span className="w-doc-file-name" title={doc.name}>{doc.name}</span>
                                <span className="w-doc-file-size">{doc.size}</span>
                              </div>
                            </div>
                            <div className="w-doc-upload-item-right">
                              <span className="w-doc-badge-attached">
                                <Check size={10} /> Attached
                              </span>
                              <button
                                type="button"
                                className="w-doc-remove-btn"
                                title="Remove file"
                                onClick={() => removeDoc(doc.id)}
                              >
                                <X size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      <button
                        type="button"
                        className="w-doc-add-more-btn"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Plus size={11} /> Add more documents
                      </button>
                    </div>
                  )}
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
                <span>Transfer Amount</span>
                <b>{Number(numAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT</b>
              </div>
              <div className="w-summary-row">
                <span>Transfer Fee (0.5%, min 5)</span>
                <b>{Number(fee).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT</b>
              </div>
              <div className="w-summary-row total">
                <span>Total Debited</span>
                <b>{Number(total).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT</b>
              </div>
              <div className="w-summary-row sub">
                <span>Estimated arrival</span>
                <b>1–2 business days</b>
              </div>
              <p className="w-summary-note">
                Funds are remitted directly to the beneficiary's bank account via Buk's global settlement network.
              </p>
            </div>
          </Card>
        </aside>
      </div>

      {addingBen && <BeneficiaryEditor defaultPayoutType="bank" onClose={() => setAddingBen(false)} />}

      {review && (
        <Modal
          title="Review transfer to bank"
          desc="Enter 6-digit Google Authenticator code to authorize"
          onClose={() => setReview(false)}
        >
          <Details
            rows={[
              ['To Beneficiary', ben?.name || '—'],
              ['Destination Bank', ben?.destination || '—'],
              ['Purpose', purpose.trim() || '—'],
              ['Reference', uploadedDocs.length > 0 ? uploadedDocs.map(d => d.name).join(', ') : 'None attached'],
              ['Transfer Amount', `${Number(numAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT`],
              ['Transfer Fee', `${Number(fee).toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT`],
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
