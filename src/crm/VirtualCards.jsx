import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard, Check, ShieldCheck, ShieldAlert, X, Globe, ShoppingBag, Store,
  Pause, Play, Settings, Lock, Unlock, LockKeyhole, Wifi, Landmark, RefreshCw, Sliders,
  KeyRound, Copy, Eye, EyeOff, AlertTriangle, MapPin, Smartphone, RotateCcw, Receipt,
  Calendar, DollarSign, CheckCircle2, ArrowUpRight
} from 'lucide-react';
import './workspace.css';
import './virtual-cards.css';

function Dialog({ title, children, onClose }) {
  const ref = useRef(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previous = document.activeElement;
    const before = document.body.style.overflow;
    const beforeHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.classList.add('w-modal-open');
    document.documentElement.classList.add('w-modal-open');

    const key = e => {
      if (e.key === 'Escape') onCloseRef.current?.();
      if (e.key === 'Tab') {
        const f = [...ref.current.querySelectorAll('button:not([disabled]),input,select,textarea')];
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f.at(-1)?.focus();
        } else if (!e.shiftKey && document.activeElement === f.at(-1)) {
          e.preventDefault();
          f[0]?.focus();
        }
      }
    };
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('keydown', key);
      document.body.style.overflow = before;
      document.documentElement.style.overflow = beforeHtml;
      document.body.classList.remove('w-modal-open');
      document.documentElement.classList.remove('w-modal-open');
      previous?.focus();
    };
  }, []);

  return (
    <div className="w-overlay">
      <section className="w-modal" role="dialog" aria-modal="true" aria-label={title} ref={ref} onClick={e => e.stopPropagation()}>
        <header>
          <h2>{title}</h2>
          <button className="w-icon-btn" onClick={() => onCloseRef.current?.()} aria-label="Close dialog">
            <X size={21} />
          </button>
        </header>
        <div className="w-modal-body">{children}</div>
      </section>
    </div>
  );
}

export default function VirtualCards({ workspace: w }) {
  const [modal, setModal] = useState('');
  const [activeTab, setActiveTab] = useState('channels');
  const [showDetails, setShowDetails] = useState(false);
  const [pinDraft, setPinDraft] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [limitsDraft, setLimitsDraft] = useState({
    limit: '5000',
    dailyLimit: '1500',
    singleLimit: '1000',
    atmLimit: '500'
  });

  // Security OTP Verification state (4-digit PIN)
  const [otpModal, setOtpModal] = useState(null);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const otpInputRefs = useRef([]);

  const userProfile = (() => {
    try {
      return JSON.parse(localStorage.getItem('buk.user_profile')) || {};
    } catch {
      return {};
    }
  })();
  const userPhone = userProfile.phone || '';
  const recipientText = userPhone && userPhone !== '+1 555 019 283'
    ? `your registered phone number (${userPhone.replace(/(\+\d{1,3}\s*)?(\d{2,4})\s*(\d{3})\s*(\d{2,4})/, '$1••• •••• $4')})`
    : 'your registered phone number';

  useEffect(() => {
    let timer;
    if (resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendTimer]);

  useEffect(() => {
    if (otpModal) {
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
        otpInputRefs.current[0]?.select();
      }, 60);
    }
  }, [otpModal]);

  const openOtpModal = ({ title, actionLabel, icon, badgeText, description, onConfirm }) => {
    setOtpDigits(['', '', '', '']);
    setOtpError('');
    setResendTimer(30);
    setIsVerifying(false);
    setOtpModal({ title, actionLabel, icon, badgeText, description, onConfirm });
  };

  const closeOtpModal = () => {
    setOtpModal(null);
    setOtpDigits(['', '', '', '']);
    setOtpError('');
    setIsVerifying(false);
  };

  const handleOtpDigitChange = (idx, e) => {
    const rawVal = e.target.value;
    const clean = rawVal.replace(/\D/g, '');
    const next = [...otpDigits];

    if (!clean) {
      next[idx] = '';
      setOtpDigits(next);
      return;
    }

    // If multiple digits (e.g. typing over an existing character or pasting)
    if (clean.length > 1) {
      // Typing over an existing digit in the slot: take the newly added character
      if (otpDigits[idx] && clean.length === 2) {
        const newlyAdded = clean.replace(otpDigits[idx], '') || clean.slice(-1);
        next[idx] = newlyAdded.slice(-1);
        setOtpDigits(next);
        setOtpError('');
        if (idx < 3) {
          setTimeout(() => {
            otpInputRefs.current[idx + 1]?.focus();
            otpInputRefs.current[idx + 1]?.select();
          }, 0);
        }
        return;
      }

      // Pasted string across boxes
      const chars = clean.split('');
      let lastFilled = idx;
      for (let i = 0; i < chars.length && idx + i < 4; i++) {
        next[idx + i] = chars[i];
        lastFilled = idx + i;
      }
      setOtpDigits(next);
      setOtpError('');
      const targetFocus = Math.min(3, lastFilled + 1);
      setTimeout(() => {
        otpInputRefs.current[targetFocus]?.focus();
        otpInputRefs.current[targetFocus]?.select();
      }, 0);
      return;
    }

    // Single digit entry
    next[idx] = clean;
    setOtpDigits(next);
    setOtpError('');
    if (idx < 3) {
      setTimeout(() => {
        otpInputRefs.current[idx + 1]?.focus();
        otpInputRefs.current[idx + 1]?.select();
      }, 0);
    }
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[idx] && idx > 0) {
        e.preventDefault();
        const next = [...otpDigits];
        next[idx - 1] = '';
        setOtpDigits(next);
        setTimeout(() => {
          otpInputRefs.current[idx - 1]?.focus();
          otpInputRefs.current[idx - 1]?.select();
        }, 0);
      } else if (otpDigits[idx]) {
        e.preventDefault();
        const next = [...otpDigits];
        next[idx] = '';
        setOtpDigits(next);
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      setTimeout(() => {
        otpInputRefs.current[idx - 1]?.focus();
        otpInputRefs.current[idx - 1]?.select();
      }, 0);
    } else if (e.key === 'ArrowRight' && idx < 3) {
      e.preventDefault();
      setTimeout(() => {
        otpInputRefs.current[idx + 1]?.focus();
        otpInputRefs.current[idx + 1]?.select();
      }, 0);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      confirmOtpVerification();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!pasted) return;
    const next = ['', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    setOtpError('');
    const nextFocusIdx = Math.min(3, pasted.length < 4 ? pasted.length : 3);
    setTimeout(() => {
      otpInputRefs.current[nextFocusIdx]?.focus();
      otpInputRefs.current[nextFocusIdx]?.select();
    }, 0);
  };

  const confirmOtpVerification = () => {
    const code = otpDigits.join('');
    if (code.length < 4) {
      setOtpError('Please enter all 4 digits of your security PIN.');
      return;
    }
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      const onConfirm = otpModal?.onConfirm;
      closeOtpModal();
      if (typeof onConfirm === 'function') {
        onConfirm();
      }
    }, 350);
  };

  const handleResendOtp = () => {
    if (resendTimer > 0) return;
    setResendTimer(45);
    setOtpDigits(['', '', '', '']);
    setOtpError('');
    w.notify(`A fresh 4-digit security PIN has been dispatched to ${recipientText}.`);
    setTimeout(() => {
      otpInputRefs.current[0]?.focus();
      otpInputRefs.current[0]?.select();
    }, 50);
  };

  const defaultCard = {
    id: 'buk-default-preview',
    label: 'BUK everyday',
    holder: w.name || 'Alex Adam',
    cardNumber: '4532 8921 7349 4892',
    last4: '4892',
    expiry: '12/29',
    cvv: '842',
    pin: '4829',
    currency: 'USD',
    status: 'Active preview',
    isDefault: true,
    online: true,
    inStore: true,
    contactless: true,
    international: true,
    atm: true,
    subscriptions: true,
    magstripe: false,
    limit: '5000',
    dailyLimit: '1500',
    singleLimit: '1000',
    atmLimit: '500',
    spentMonth: 1420,
    spentDay: 340,
    locationSecurity: true,
    gamblingBlock: true,
    requireOtp: true
  };

  const card = { ...defaultCard, ...(w.cards?.[0] || {}) };

  useEffect(() => {
    setLimitsDraft({
      limit: card.limit || '5000',
      dailyLimit: card.dailyLimit || '1500',
      singleLimit: card.singleLimit || '1000',
      atmLimit: card.atmLimit || '500'
    });
  }, [card.limit, card.dailyLimit, card.singleLimit, card.atmLimit]);

  const updateCard = (values) => {
    w.C(cs => {
      const current = cs && cs.length ? cs[0] : defaultCard;
      return [{ ...current, ...values }];
    });
  };

  const handleFreezeToggle = () => {
    const isCurrentlyFrozen = card.status === 'Frozen';
    openOtpModal({
      title: isCurrentlyFrozen ? 'Authorize Card Reactivation' : 'Authorize Card Freeze',
      actionLabel: isCurrentlyFrozen ? 'Verify & Reactivate' : 'Verify & Lock Card',
      icon: isCurrentlyFrozen ? Unlock : Lock,
      badgeText: 'Two-Factor Authentication Required',
      description: isCurrentlyFrozen
        ? `To unfreeze your card and restore transaction processing, enter the 4-digit security PIN sent to ${recipientText}.`
        : `To freeze your card and lock all authorizations immediately, enter the 4-digit security PIN sent to ${recipientText}.`,
      onConfirm: () => {
        const nextStatus = isCurrentlyFrozen ? 'Active preview' : 'Frozen';
        updateCard({ status: nextStatus });
        w.notify(
          isCurrentlyFrozen
            ? 'Card unfrozen. Online, in-store, and ATM transactions reactivated.'
            : 'Card frozen. All authorizations temporarily locked.'
        );
      }
    });
  };

  const handleRevealToggle = () => {
    if (showDetails) {
      setShowDetails(false);
    } else {
      openOtpModal({
        title: 'Authorize Card Detail Reveal',
        actionLabel: 'Verify & Reveal Info',
        icon: Eye,
        badgeText: 'Encrypted Credential Access',
        description: `Full 16-digit card number and CVV security code are protected. Enter the 4-digit security PIN sent to ${recipientText} to view.`,
        onConfirm: () => {
          setShowDetails(true);
          w.notify('Card details revealed securely.');
        }
      });
    }
  };

  const toggleControl = (key, label) => {
    const nextVal = !card[key];
    updateCard({ [key]: nextVal });
    w.notify(`${label} ${nextVal ? 'enabled' : 'disabled'}.`);
  };

  const toggleSecurityOption = (key, label) => {
    const nextVal = !card[key];
    openOtpModal({
      title: `Authorize Security Update: ${label}`,
      actionLabel: nextVal ? `Enable ${label}` : `Disable ${label}`,
      icon: ShieldCheck,
      badgeText: 'Bank Security & Fraud Guard',
      description: `Modifying ${label} requires security authentication. Enter the 4-digit security PIN sent to ${recipientText}.`,
      onConfirm: () => {
        updateCard({ [key]: nextVal });
        w.notify(`${label} ${nextVal ? 'enabled' : 'disabled'}.`);
      }
    });
  };

  const copyCardNumber = async () => {
    const num = card.cardNumber || `4532 8921 7349 ${card.last4}`;
    try {
      await navigator.clipboard.writeText(num.replace(/\s+/g, ''));
      w.notify('Card number copied to clipboard.');
    } catch {
      w.notify('Card number: ' + num);
    }
  };

  const saveLimits = (e) => {
    e.preventDefault();
    const l = Number(limitsDraft.limit);
    const d = Number(limitsDraft.dailyLimit);
    const s = Number(limitsDraft.singleLimit);
    const a = Number(limitsDraft.atmLimit);
    if (!l || l <= 0 || !d || d <= 0) {
      w.notify('Please enter valid limit amounts greater than zero.');
      return;
    }
    updateCard({
      limit: String(l),
      dailyLimit: String(d),
      singleLimit: String(s || 1000),
      atmLimit: String(a || 500)
    });
    w.notify('Card spending limits saved successfully.');
  };

  const handlePinUpdate = (e) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pinDraft)) {
      w.notify('PIN must be exactly 4 numeric digits.');
      return;
    }
    if (pinDraft !== pinConfirm) {
      w.notify('PIN confirmation does not match.');
      return;
    }
    const newPin = pinDraft;
    openOtpModal({
      title: 'Authorize Card PIN Update',
      actionLabel: 'Verify & Save PIN',
      icon: KeyRound,
      badgeText: 'PIN Cryptographic Security',
      description: `Updating your card PIN requires security authentication. Enter the 4-digit security PIN sent to ${recipientText}.`,
      onConfirm: () => {
        updateCard({ pin: newPin });
        setPinDraft('');
        setPinConfirm('');
        setModal('');
        w.notify('Card PIN updated successfully.');
      }
    });
  };

  const reissueCard = () => {
    const randDigits = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, '0');
    const randMid = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, '0');
    const newLast4 = randDigits;
    const newNumber = `4532 9410 ${randMid} ${newLast4}`;
    const newCvv = String((crypto.getRandomValues(new Uint32Array(1))[0] % 900) + 100);
    updateCard({
      cardNumber: newNumber,
      last4: newLast4,
      cvv: newCvv,
      status: 'Active preview',
      expiry: '12/30'
    });
    setModal('');
    w.notify('New debit card generated. Old card number permanently deactivated.');
  };

  const handleReissueRequest = () => {
    setModal('');
    openOtpModal({
      title: 'Authorize Emergency Card Replacement',
      actionLabel: 'Verify & Reissue Card',
      icon: AlertTriangle,
      badgeText: 'Permanent Card Invalidation',
      description: `Permanent cancellation and replacement of your card requires security verification. Enter the 4-digit security PIN sent to ${recipientText}.`,
      onConfirm: () => {
        reissueCard();
      }
    });
  };

  const isFrozen = card.status === 'Frozen';
  const monthPercent = Math.min(100, Math.round(((card.spentMonth || 1420) / Number(card.limit || 5000)) * 100));
  const dayPercent = Math.min(100, Math.round(((card.spentDay || 340) / Number(card.dailyLimit || 1500)) * 100));

  useEffect(() => {
    if (w?.setHeaderAction) {
      w.setHeaderAction(
        <div className="vc-header-badges">
          <span className={`w-badge ${isFrozen ? 'muted' : 'positive'}`}>
            {isFrozen ? 'Card Frozen' : 'Card Active'}
          </span>
        </div>
      );
      return () => w.setHeaderAction(null);
    }
  }, [isFrozen, w?.setHeaderAction]);

  return (
    <>

      <div className="vc-intro">
        <span className="w-icon w-icon-lg"><CreditCard size={27} /></span>
        <div>
          <b>One corporate card. Complete bank controls.</b>
          <p>Manage online, in-store, ATM, international, and contactless preferences in one place.</p>
        </div>
        <span className="w-badge">Linked to USD Account</span>
      </div>

      {isFrozen && (
        <div className="vc-frozen-alert" role="alert">
          <Lock size={18} />
          <div>
            <b>Card is currently frozen</b>
            <p>All in-store, online, contactless and ATM authorizations are paused. Click Unfreeze to restore immediate usage.</p>
          </div>
          <button className="w-btn vc-unfreeze-btn" onClick={handleFreezeToggle}>
            <Unlock size={15} /> Unfreeze card
          </button>
        </div>
      )}

      <div className="vc-bank-layout">
        {/* Left Column: Visual Card & Quick Card Actions */}
        <div className="vc-card-panel">
          <section className="vc-card-container">
            <div className={`w-plastic-card vc-card ${isFrozen ? 'vc-frozen' : ''}`} tabIndex={0} aria-label={`BUK debit card for ${card.holder || w.name}`}>
              <header>
                <span>BUK REMITTANCE</span>
                <div className="vc-card-badges">
                  {card.contactless && <Wifi size={21} title="Contactless enabled" />}
                  <span className="vc-visa-badge">VISA</span>
                </div>
              </header>

              <div className="vc-card-type">
                <span>DEBIT CARD</span>
                <span className="vc-currency-tag">{card.currency || 'USD'} CORPORATE</span>
              </div>

              <div className="w-chip" />

              <div className="vc-card-number-row">
                <b>
                  {showDetails
                    ? (card.cardNumber || `4532 8921 7349 ${card.last4}`)
                    : `••••  ••••  ••••  ${card.last4}`}
                </b>
                <button
                  type="button"
                  className="vc-copy-card-btn"
                  onClick={copyCardNumber}
                  title="Copy full card number"
                  aria-label="Copy card number"
                >
                  <Copy size={14} />
                </button>
              </div>

              <footer>
                <div className="vc-card-holder">
                  <small>CARDHOLDER</small>
                  <span>{card.holder || w.name}</span>
                </div>
                <div className="vc-card-meta">
                  <div>
                    <small>VALID THRU</small>
                    <span>{card.expiry}</span>
                  </div>
                  <div>
                    <small>CVV</small>
                    <span>{showDetails ? card.cvv : '•••'}</span>
                  </div>
                </div>
              </footer>

              {isFrozen && (
                <div className="vc-card-frost-overlay">
                  <Lock size={26} />
                  <span>CARD LOCKED</span>
                </div>
              )}

              <div className="vc-preview-stamp">ENTERPRISE TREASURY CARD</div>
            </div>

            <div className="vc-card-quick-actions">
              <button
                type="button"
                className={`vc-action-pill ${isFrozen ? 'unfreeze' : ''}`}
                onClick={handleFreezeToggle}
                aria-label={isFrozen ? 'Unfreeze card' : 'Freeze card'}
              >
                {isFrozen ? <Unlock size={17} /> : <Lock size={17} />}
                <span>{isFrozen ? 'Unfreeze' : 'Freeze'}</span>
              </button>

              <button
                type="button"
                className="vc-action-pill"
                onClick={handleRevealToggle}
                aria-label={showDetails ? 'Hide card numbers' : 'Show card numbers'}
              >
                {showDetails ? <EyeOff size={17} /> : <Eye size={17} />}
                <span>{showDetails ? 'Hide info' : 'Reveal info'}</span>
              </button>

              <button
                type="button"
                className="vc-action-pill"
                onClick={() => setModal('pin')}
                aria-label="View or change card PIN"
              >
                <KeyRound size={17} />
                <span>Card PIN</span>
              </button>

              <button
                type="button"
                className="vc-action-pill"
                onClick={() => setModal('details')}
                aria-label="View card details"
              >
                <CreditCard size={17} />
                <span>Details</span>
              </button>
            </div>
          </section>

          {/* Card Summary & Spending Progress */}
          <div className="vc-card-summary">
            <div className="vc-summary-title">
              <span className="w-icon"><Receipt size={17} /></span>
              <b>Card spending summary</b>
            </div>

            <div className="vc-meter-item">
              <div className="vc-meter-header">
                <span>Monthly spend</span>
                <b>${(card.spentMonth || 1420).toLocaleString()} <small>/ ${Number(card.limit).toLocaleString()}</small></b>
              </div>
              <div className="vc-meter-bar">
                <div className="vc-meter-fill" style={{ width: `${monthPercent}%` }} />
              </div>
              <div className="vc-meter-sub">
                <small>{monthPercent}% of monthly limit used</small>
                <small>${(Number(card.limit) - (card.spentMonth || 1420)).toLocaleString()} remaining</small>
              </div>
            </div>

            <div className="vc-meter-item" style={{ marginTop: '16px' }}>
              <div className="vc-meter-header">
                <span>Today's spend</span>
                <b>${(card.spentDay || 340).toLocaleString()} <small>/ ${Number(card.dailyLimit).toLocaleString()}</small></b>
              </div>
              <div className="vc-meter-bar">
                <div className="vc-meter-fill secondary" style={{ width: `${dayPercent}%` }} />
              </div>
              <div className="vc-meter-sub">
                <small>{dayPercent}% of daily limit used</small>
              </div>
            </div>

            <div className="vc-card-specs">
              <div>
                <span>Linked account</span>
                <b>BUK Corporate USD Account</b>
              </div>
              <div>
                <span>Billing country</span>
                <b>United States / Global USD</b>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Bank Card Controls Suite */}
        <div className="vc-controls-panel">
          <div className="vc-controls-card">
            <div className="vc-controls-nav" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'channels'}
                className={`vc-controls-tab ${activeTab === 'channels' ? 'active' : ''}`}
                onClick={() => setActiveTab('channels')}
              >
                <CreditCard size={17} />
                <span>Payment Channels</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'limits'}
                className={`vc-controls-tab ${activeTab === 'limits' ? 'active' : ''}`}
                onClick={() => setActiveTab('limits')}
              >
                <Sliders size={17} />
                <span>Spending Limits</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'security'}
                className={`vc-controls-tab ${activeTab === 'security' ? 'active' : ''}`}
                onClick={() => setActiveTab('security')}
              >
                <ShieldCheck size={17} />
                <span>Bank Security & Fraud</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'history'}
                className={`vc-controls-tab ${activeTab === 'history' ? 'active' : ''}`}
                onClick={() => setActiveTab('history')}
              >
                <Receipt size={17} />
                <span>Card History</span>
              </button>
            </div>

            {/* Tab 1: Payment Channels */}
            {activeTab === 'channels' && (
              <div className="vc-controls-body">
                <div className="vc-tab-intro">
                  <h3>Payment Channels & Transaction Controls</h3>
                  <p>Toggle real-time transaction routes just like in your bank mobile app.</p>
                </div>

                <div className="vc-bank-list">
                  <div className="vc-bank-item">
                    <span className="vc-bank-item-icon"><ShoppingBag size={20} /></span>
                    <div className="vc-bank-item-text">
                      <b>Online & E-commerce Payments</b>
                      <p>Allow purchases on websites, mobile applications, and online checkouts.</p>
                    </div>
                    <label className="vc-switch">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label="Online & E-commerce Payments"
                        checked={!!card.online}
                        onChange={() => toggleControl('online', 'Online purchases')}
                      />
                      <span />
                    </label>
                  </div>

                  <div className="vc-bank-item">
                    <span className="vc-bank-item-icon"><Store size={20} /></span>
                    <div className="vc-bank-item-text">
                      <b>In-Store & POS Terminals</b>
                      <p>Chip & PIN physical point-of-sale terminal transactions at stores.</p>
                    </div>
                    <label className="vc-switch">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label="In-Store & POS Terminals"
                        checked={!!card.inStore}
                        onChange={() => toggleControl('inStore', 'In-store purchases')}
                      />
                      <span />
                    </label>
                  </div>

                  <div className="vc-bank-item">
                    <span className="vc-bank-item-icon"><Wifi size={20} /></span>
                    <div className="vc-bank-item-text">
                      <b>Contactless Payments (NFC / Tap to Pay)</b>
                      <p>Enable or disable tap-and-pay functionality on contactless card readers.</p>
                    </div>
                    <label className="vc-switch">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label="Contactless Payments"
                        checked={!!card.contactless}
                        onChange={() => toggleControl('contactless', 'Contactless payments')}
                      />
                      <span />
                    </label>
                  </div>

                  <div className="vc-bank-item">
                    <span className="vc-bank-item-icon"><Globe size={20} /></span>
                    <div className="vc-bank-item-text">
                      <b>International & Cross-Border Usage</b>
                      <p>Allow transactions in foreign currencies and payments to overseas merchants.</p>
                    </div>
                    <label className="vc-switch">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label="International & Cross-Border Usage"
                        checked={!!card.international}
                        onChange={() => toggleControl('international', 'International payments')}
                      />
                      <span />
                    </label>
                  </div>

                  <div className="vc-bank-item">
                    <span className="vc-bank-item-icon"><Landmark size={20} /></span>
                    <div className="vc-bank-item-text">
                      <b>ATM Cash Withdrawals</b>
                      <p>Permit cash withdrawals at automated teller machines worldwide (PIN required).</p>
                    </div>
                    <label className="vc-switch">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label="ATM Cash Withdrawals"
                        checked={!!card.atm}
                        onChange={() => toggleControl('atm', 'ATM cash withdrawals')}
                      />
                      <span />
                    </label>
                  </div>

                  <div className="vc-bank-item">
                    <span className="vc-bank-item-icon"><RefreshCw size={20} /></span>
                    <div className="vc-bank-item-text">
                      <b>Recurring Subscriptions & SaaS</b>
                      <p>Authorize recurring monthly billing for SaaS software, cloud, and digital services.</p>
                    </div>
                    <label className="vc-switch">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label="Recurring Subscriptions"
                        checked={!!card.subscriptions}
                        onChange={() => toggleControl('subscriptions', 'Recurring subscriptions')}
                      />
                      <span />
                    </label>
                  </div>

                  <div className="vc-bank-item">
                    <span className="vc-bank-item-icon"><CreditCard size={20} /></span>
                    <div className="vc-bank-item-text">
                      <b>Magnetic Stripe (Swipe) Fallback</b>
                      <p>Allow legacy magnetic stripe reading at non-chip terminals (disabled for fraud prevention).</p>
                    </div>
                    <label className="vc-switch">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label="Magnetic Stripe Fallback"
                        checked={!!card.magstripe}
                        onChange={() => toggleControl('magstripe', 'Magnetic stripe payments')}
                      />
                      <span />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Spending Limits */}
            {activeTab === 'limits' && (
              <div className="vc-controls-body">
                <div className="vc-tab-intro">
                  <h3>Bank Spending Limits & Thresholds</h3>
                  <p>Enforce strict corporate spending rules to control expenses and protect funds.</p>
                </div>

                <form className="vc-limits-form" onSubmit={saveLimits}>
                  <div className="vc-limit-card">
                    <div className="vc-limit-header">
                      <b>Monthly Spending Limit (USD)</b>
                      <span>Current: ${Number(card.limit).toLocaleString()}</span>
                    </div>
                    <div className="vc-input-with-currency">
                      <span className="vc-currency-symbol">$</span>
                      <input
                        type="number"
                        min="100"
                        step="50"
                        required
                        value={limitsDraft.limit}
                        onChange={e => setLimitsDraft({ ...limitsDraft, limit: e.target.value })}
                        aria-label="Monthly spending limit"
                      />
                    </div>
                    <div className="vc-limit-presets">
                      {['2500', '5000', '10000', '25000'].map(val => (
                        <button
                          key={val}
                          type="button"
                          className={`vc-limit-pill ${limitsDraft.limit === val ? 'active' : ''}`}
                          onClick={() => setLimitsDraft({ ...limitsDraft, limit: val })}
                        >
                          ${Number(val).toLocaleString()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="vc-limit-card">
                    <div className="vc-limit-header">
                      <b>Daily Transaction Limit (USD)</b>
                      <span>Current: ${Number(card.dailyLimit).toLocaleString()}</span>
                    </div>
                    <div className="vc-input-with-currency">
                      <span className="vc-currency-symbol">$</span>
                      <input
                        type="number"
                        min="50"
                        step="50"
                        required
                        value={limitsDraft.dailyLimit}
                        onChange={e => setLimitsDraft({ ...limitsDraft, dailyLimit: e.target.value })}
                        aria-label="Daily spending limit"
                      />
                    </div>
                    <div className="vc-limit-presets">
                      {['500', '1000', '1500', '3000'].map(val => (
                        <button
                          key={val}
                          type="button"
                          className={`vc-limit-pill ${limitsDraft.dailyLimit === val ? 'active' : ''}`}
                          onClick={() => setLimitsDraft({ ...limitsDraft, dailyLimit: val })}
                        >
                          ${Number(val).toLocaleString()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="vc-limits-grid">
                    <div className="vc-limit-card">
                      <div className="vc-limit-header">
                        <b>Single Transaction Cap (USD)</b>
                      </div>
                      <div className="vc-input-with-currency">
                        <span className="vc-currency-symbol">$</span>
                        <input
                          type="number"
                          min="10"
                          step="50"
                          value={limitsDraft.singleLimit}
                          onChange={e => setLimitsDraft({ ...limitsDraft, singleLimit: e.target.value })}
                          aria-label="Single transaction cap"
                        />
                      </div>
                      <small className="vc-hint">Maximum charge per single swipe or checkout.</small>
                    </div>

                    <div className="vc-limit-card">
                      <div className="vc-limit-header">
                        <b>Daily ATM Withdrawal Cap (USD)</b>
                      </div>
                      <div className="vc-input-with-currency">
                        <span className="vc-currency-symbol">$</span>
                        <input
                          type="number"
                          min="0"
                          step="50"
                          value={limitsDraft.atmLimit}
                          onChange={e => setLimitsDraft({ ...limitsDraft, atmLimit: e.target.value })}
                          aria-label="Daily ATM withdrawal cap"
                        />
                      </div>
                      <small className="vc-hint">Maximum cash withdrawal from ATM in 24 hours.</small>
                    </div>
                  </div>

                  <div className="vc-limits-footer">
                    <button type="submit" className="w-btn">
                      <Check size={16} /> Save spending limits
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Tab 3: Bank Security & Fraud */}
            {activeTab === 'security' && (
              <div className="vc-controls-body">
                <div className="vc-tab-intro">
                  <h3>Fraud Protection & Security Settings</h3>
                  <p>Bank security mechanisms to keep your business funds protected 24/7.</p>
                </div>

                <div className="vc-bank-list">
                  <div className="vc-bank-item">
                    <span className="vc-bank-item-icon"><MapPin size={20} /></span>
                    <div className="vc-bank-item-text">
                      <b>
                        Location-Based Fraud Shield
                        <span className="vc-otp-pill-tag"><Lock size={10} /> 2FA required</span>
                      </b>
                      <p>Automatically decline in-store charges if the merchant location differs from your office or device.</p>
                    </div>
                    <label className="vc-switch">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label="Location-Based Fraud Shield"
                        checked={!!card.locationSecurity}
                        onChange={() => toggleSecurityOption('locationSecurity', 'Location security')}
                      />
                      <span />
                    </label>
                  </div>

                  <div className="vc-bank-item">
                    <span className="vc-bank-item-icon"><ShieldAlert size={20} /></span>
                    <div className="vc-bank-item-text">
                      <b>
                        Gambling & High-Risk Merchant Lock
                        <span className="vc-otp-pill-tag"><Lock size={10} /> 2FA required</span>
                      </b>
                      <p>Proactively block betting shops, casinos, lottery, and high-risk speculative merchant codes.</p>
                    </div>
                    <label className="vc-switch">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label="Gambling & High-Risk Merchant Lock"
                        checked={!!card.gamblingBlock}
                        onChange={() => toggleSecurityOption('gamblingBlock', 'High-risk merchant block')}
                      />
                      <span />
                    </label>
                  </div>

                  <div className="vc-bank-item">
                    <span className="vc-bank-item-icon"><Smartphone size={20} /></span>
                    <div className="vc-bank-item-text">
                      <b>
                        3D Secure (2FA) Passcode Verification
                        <span className="vc-otp-pill-tag"><Lock size={10} /> 2FA required</span>
                      </b>
                      <p>Always prompt for SMS or authenticator approval on online transactions exceeding $100.</p>
                    </div>
                    <label className="vc-switch">
                      <input
                        type="checkbox"
                        role="switch"
                        aria-label="3D Secure Verification"
                        checked={!!card.requireOtp}
                        onChange={() => toggleSecurityOption('requireOtp', '3D Secure 2FA')}
                      />
                      <span />
                    </label>
                  </div>

                  <div className="vc-security-action-row">
                    <div className="vc-security-action-text">
                      <KeyRound size={20} className="w-icon-inline" />
                      <div>
                        <b>
                          Card PIN Management
                          <span className="vc-otp-pill-tag"><Lock size={10} /> 2FA required</span>
                        </b>
                        <p>Current PIN: <strong>••••</strong> (used for ATM withdrawals and POS purchases)</p>
                      </div>
                    </div>
                    <button type="button" className="w-btn w-secondary" onClick={() => setModal('pin')}>
                      <KeyRound size={15} /> Change PIN
                    </button>
                  </div>

                  <div className="vc-security-action-row danger">
                    <div className="vc-security-action-text">
                      <RotateCcw size={20} className="w-icon-inline" />
                      <div>
                        <b>
                          Emergency Card Reissue
                          <span className="vc-otp-pill-tag"><Lock size={10} /> 2FA required</span>
                        </b>
                        <p>Report compromised or stolen details. Instantly generates a brand new card number and CVV.</p>
                      </div>
                    </div>
                    <button type="button" className="w-btn w-secondary vc-danger-btn" onClick={() => setModal('reissue')}>
                      <AlertTriangle size={15} /> Replace card
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Card History */}
            {activeTab === 'history' && (
              <div className="vc-controls-body">
                <div className="vc-tab-intro" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h3>Debit Card Transaction History</h3>
                    <p>Recent authorized transactions and settlements on Visa Platinum •••• {card.last4 || '4892'}.</p>
                  </div>
                  <Link
                    to="/crm/payments?tab=card"
                    className="w-btn w-secondary"
                    style={{ fontSize: 12, padding: '7px 12px', display: 'inline-flex', alignItems: 'center', gap: 5, textDecoration: 'none' }}
                  >
                    View in Payments Ledger <ArrowUpRight size={14} />
                  </Link>
                </div>

                <div className="vc-bank-list">
                  {(w.records || [])
                    .filter(r => r.kind === 'Card payment' || r.payoutType === 'card')
                    .slice(0, 6)
                    .map(r => (
                      <div key={r.id} className="vc-bank-item" style={{ alignItems: 'center' }}>
                        <span className="vc-bank-item-icon" style={{ background: '#f5f3ff', color: '#6d28d9' }}>
                          <CreditCard size={19} />
                        </span>
                        <div className="vc-bank-item-text">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <b>{r.beneficiary}</b>
                            <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: '#f1f5f9', color: '#475569', fontWeight: 600 }}>
                              {r.channel || 'Online / Card'}
                            </span>
                          </div>
                          <p style={{ margin: '3px 0 0', fontSize: 11.5, color: '#64748b' }}>
                            {new Date(r.created).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} · {r.reference}
                            {r.authCode ? ` · Auth: ${r.authCode}` : ''}
                          </p>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <strong style={{ fontSize: 14, color: '#0f172a', display: 'block' }}>
                            -${Number(r.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </strong>
                          <span style={{
                            fontSize: 10.5,
                            fontWeight: 600,
                            color: r.status === 'Completed' ? '#16a34a' : '#d97706',
                            textTransform: 'uppercase'
                          }}>
                            {r.status}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="w-note">
        <ShieldCheck size={20} />
        <span>
          Bank controls and real-time security rules are enforced on this debit card. Toggle switches, spending limits,
          and PIN changes take effect immediately in your workspace session.
        </span>
      </div>

      {/* Modal: View/Change PIN */}
      {modal === 'pin' && (
        <Dialog title="Card PIN management" onClose={() => setModal('')}>
          <div className="vc-pin-dialog">
            <div className="vc-current-pin-card">
              <div>
                <small>CURRENT CARD PIN</small>
                <b>{showPin ? card.pin : '• • • •'}</b>
              </div>
              <button
                type="button"
                className="w-icon-btn"
                onClick={() => setShowPin(s => !s)}
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
              >
                {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <form onSubmit={handlePinUpdate} className="w-form">
              <label className="w-field">
                <span>Enter new 4-digit PIN</span>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  pattern="\d{4}"
                  required
                  placeholder="e.g. 4829"
                  value={pinDraft}
                  onChange={e => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                />
              </label>

              <label className="w-field">
                <span>Confirm new PIN</span>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  pattern="\d{4}"
                  required
                  placeholder="Repeat 4-digit PIN"
                  value={pinConfirm}
                  onChange={e => setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4))}
                />
              </label>

              <div className="w-note">
                <LockKeyhole size={16} />
                <span>Your 4-digit PIN is encrypted and required for ATM withdrawals and offline chip terminals.</span>
              </div>

              <div className="w-actions w-form-end">
                <button type="button" className="w-btn w-secondary" onClick={() => setModal('')}>
                  Cancel
                </button>
                <button type="submit" className="w-btn">
                  <Check size={16} /> Update PIN
                </button>
              </div>
            </form>
          </div>
        </Dialog>
      )}

      {/* Modal: Emergency Reissue */}
      {modal === 'reissue' && (
        <Dialog title="Replace debit card" onClose={() => setModal('')}>
          <div className="vc-reissue-dialog">
            <div className="vc-warning-box">
              <AlertTriangle size={24} />
              <div>
                <b>Card will be permanently canceled</b>
                <p>
                  Your current card ending in <strong>{card.last4}</strong> will be terminated immediately.
                  A new debit card with a new 16-digit card number and CVV will be generated.
                </p>
              </div>
            </div>

            <p style={{ fontSize: '13px', color: '#475569', margin: '14px 0 20px', lineHeight: '1.6' }}>
              Your existing spending limits (${Number(card.limit).toLocaleString()}/month), channel preferences,
              and linked USD account will automatically transfer to your replacement card.
            </p>

            <div className="w-actions w-form-end">
              <button type="button" className="w-btn w-secondary" onClick={() => setModal('')}>
                Keep current card
              </button>
              <button type="button" className="w-btn vc-danger-btn" onClick={handleReissueRequest}>
                <RotateCcw size={16} /> Confirm & issue new card
              </button>
            </div>
          </div>
        </Dialog>
      )}

      {/* Modal: Card Details */}
      {modal === 'details' && (
        <Dialog title="Card specifications & billing" onClose={() => setModal('')}>
          <div className="vc-detail-heading">
            <span className="w-icon w-icon-lg"><CreditCard size={28} /></span>
            <div>
              <h3>{card.label}</h3>
              <span className={`w-badge ${isFrozen ? 'muted' : 'positive'}`}>
                {isFrozen ? 'Card Frozen' : 'Active'}
              </span>
            </div>
          </div>

          <dl className="w-details">
            {[
              ['Cardholder', card.holder || w.name],
              ['Full card number', card.cardNumber || `4532 8921 7349 ${card.last4}`],
              ['Expiry date', card.expiry],
              ['Security code (CVV)', card.cvv],
              ['Network', 'Visa Platinum Debit Card'],
              ['Card currency', 'USD (United States Dollar)'],
              ['Linked account', 'BUK Corporate Treasury USD Account'],
              ['Monthly spending limit', `$${Number(card.limit).toLocaleString()} USD`],
              ['Daily transaction limit', `$${Number(card.dailyLimit).toLocaleString()} USD`],
              ['Status', card.status]
            ].map(([a, b]) => (
              <div key={a}>
                <dt>{a}</dt>
                <dd>{b}</dd>
              </div>
            ))}
          </dl>

          <div className="w-actions w-form-end">
            <button type="button" className="w-btn w-secondary" onClick={() => setModal('')}>
              Close
            </button>
            <button type="button" className="w-btn" onClick={() => { setModal(''); setActiveTab('limits'); }}>
              <Sliders size={16} /> Adjust limits
            </button>
          </div>
        </Dialog>
      )}

      {/* Security OTP Verification Dialog */}
      {otpModal && (
        <Dialog title={otpModal.title} onClose={closeOtpModal}>
          <div className="vc-otp-modal-content">
            <div className="vc-otp-header-badge">
              <span className="vc-otp-icon-wrap">
                {otpModal.icon ? <otpModal.icon size={22} /> : <ShieldCheck size={22} />}
              </span>
              <div>
                <span className="vc-otp-badge-pill">{otpModal.badgeText || '2FA Security Authorization'}</span>
                <p className="vc-otp-desc">{otpModal.description}</p>
              </div>
            </div>

            <div className="vc-otp-input-section">
              <label className="vc-otp-label">
                <span>Enter 4-Digit Security PIN</span>
                <span className="vc-otp-demo-tag">Demo preview: enter any 4 digits (e.g. 1 2 3 4)</span>
              </label>

              <div className="w-otp-wrap vc-otp-boxes">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={el => (otpInputRefs.current[idx] = el)}
                    className="w-otp-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete={idx === 0 ? "one-time-code" : "off"}
                    maxLength={2}
                    value={digit}
                    onChange={e => handleOtpDigitChange(idx, e)}
                    onKeyDown={e => handleOtpKeyDown(idx, e)}
                    onFocus={e => e.target.select()}
                    onClick={e => e.target.select()}
                    onPaste={handleOtpPaste}
                    aria-label={`Security PIN digit ${idx + 1}`}
                  />
                ))}
              </div>

              {otpError && <div className="vc-otp-error-msg">{otpError}</div>}

              <div className="vc-otp-meta-row">
                <span>Didn't receive the code?</span>
                <button
                  type="button"
                  className="vc-otp-resend-btn"
                  onClick={handleResendOtp}
                  disabled={resendTimer > 0}
                >
                  Resend Code {resendTimer > 0 ? `(${resendTimer}s)` : ''}
                </button>
              </div>
            </div>

            <div className="w-actions w-form-end" style={{ marginTop: 20 }}>
              <button type="button" className="w-btn w-secondary" onClick={closeOtpModal} disabled={isVerifying}>
                Cancel
              </button>
              <button
                type="button"
                className="w-btn vc-otp-confirm-btn"
                onClick={confirmOtpVerification}
                disabled={isVerifying}
              >
                {isVerifying ? (
                  <>
                    <RefreshCw size={16} className="w-spin" /> Verifying...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} /> {otpModal.actionLabel || 'Verify & Confirm'}
                  </>
                )}
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
