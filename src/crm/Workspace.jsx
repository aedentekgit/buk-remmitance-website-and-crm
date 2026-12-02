import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, NavLink, useLocation, useNavigate, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Landmark,
  Send,
  Users,
  CreditCard,
  History,
  ShieldCheck,
  Plug,
  Settings,
  LogOut,
  Headphones,
  Menu,
  X,
  Plus,
  PlusCircle,
  Search,
  Bell,
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  ArrowRight,
  Copy,
  FileText,
  CheckCircle2,
  ArrowDownLeft,
  UserRound,
  PhoneCall,
  LifeBuoy
} from 'lucide-react';

import {
  WorkspaceContext,
  useW,
  uid,
  money,
  defaultUsdAccount,
  initialRecords,
  initialBeneficiaries
} from './WorkspaceContext';
import { Icon, Button, Modal, Field } from './components/WorkspaceUI';
import { useCrmAuth } from './AuthPages';
import './workspace.css';

// Modular Page Components
import Dashboard from './pages/Dashboard';
import AddFunds from './pages/AddFunds';
import TransferBank from './pages/TransferBank';
import TransferCrypto from './pages/TransferCrypto';
import Beneficiaries from './pages/Beneficiaries';
import CardsPage from './pages/CardsPage';
import PaymentsPage from './pages/PaymentsPage';
import KycPage from './pages/KycPage';
import BillingPage from './pages/BillingPage';
import IntegrationsPage from './pages/IntegrationsPage';
import SettingsPage from './pages/SettingsPage';
import SupportModal from './pages/SupportModal';
import SupportTicketsPage from './pages/SupportTicketsPage';
import ContactSupportPage from './pages/ContactSupportPage';
import MobileMenuSheet from './components/MobileMenuSheet';
import { initialSupportTickets } from './support-data';

// Re-export hook and context for backward compatibility
export { useW, WorkspaceContext };

export default function Workspace() {
  const auth = useCrmAuth();
  const nav = useNavigate();
  const loc = useLocation();

  if (!auth?.isLoggedIn) {
    return <Navigate to="/login" state={{ from: loc }} replace />;
  }

  const [records, R] = useState(initialRecords);
  const [beneficiaries, B] = useState(initialBeneficiaries);
  const [cards, C] = useState([
    {
      id: 'buk-default-preview',
      label: 'BUK everyday',
      holder: '',
      last4: '4892',
      cardNumber: '4532 8921 7349 4892',
      cvv: '842',
      pin: '4829',
      expiry: '12/29',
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
    }
  ]);
  const [apps, A] = useState([]);
  const [clients, CL] = useState([]);
  const [hooks, H] = useState([]);
  const [team, T] = useState(() => {
    try {
      const saved = localStorage.getItem('buk.team');
      if (saved) return JSON.parse(saved);
    } catch { }
    return [];
  });
  const updateTeam = nextOrFn => {
    T(prev => {
      const next = typeof nextOrFn === 'function' ? nextOrFn(prev) : nextOrFn;
      try {
        localStorage.setItem('buk.team', JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const [prefs, P] = useState(() => {
    try {
      const saved = localStorage.getItem('buk.notification_prefs');
      if (saved) return JSON.parse(saved);
    } catch { }
    return {};
  });
  const updatePrefs = nextOrFn => {
    P(prev => {
      const next = typeof nextOrFn === 'function' ? nextOrFn(prev) : nextOrFn;
      try {
        localStorage.setItem('buk.notification_prefs', JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const [tickets, setTickets] = useState(() => {
    try {
      const saved = localStorage.getItem('buk.support_tickets');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const existingIds = new Set(parsed.map(t => t.id));
          const missing = initialSupportTickets.filter(t => !existingIds.has(t.id));
          if (missing.length > 0) {
            const merged = [...parsed, ...missing];
            localStorage.setItem('buk.support_tickets', JSON.stringify(merged));
            return merged;
          }
          return parsed;
        }
      }
    } catch { }
    return initialSupportTickets;
  });

  const updateTicketsState = nextOrFn => {
    setTickets(prev => {
      const next = typeof nextOrFn === 'function' ? nextOrFn(prev) : nextOrFn;
      try {
        localStorage.setItem('buk.support_tickets', JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const updateTicket = (ticketId, patch) => {
    updateTicketsState(prev => prev.map(t => (t.id === ticketId ? { ...t, ...patch } : t)));
  };

  const addTicketMessage = (ticketId, msg) => {
    updateTicketsState(prev =>
      prev.map(t => {
        if (t.id === ticketId) {
          return {
            ...t,
            updated: new Date().toISOString(),
            status:
              msg.sender === 'user' && t.status === 'Waiting on Customer' ? 'In Progress' : t.status,
            messages: [...(t.messages || []), msg]
          };
        }
        return t;
      })
    );
  };

  const createTicket = newTicketObj => {
    const enriched = {
      ...newTicketObj,
      clientEmail: newTicketObj.clientEmail || (typeof userEmail !== 'undefined' ? userEmail : 'workspace@bukremittance.com'),
      clientName: newTicketObj.clientName || (typeof userName !== 'undefined' ? userName : 'Alex Adam'),
      clientProfileId: newTicketObj.clientProfileId || (typeof selected !== 'undefined' ? selected?.id : 'default-client')
    };
    updateTicketsState(prev => [enriched, ...prev]);
  };

  const [verification, V] = useState('Not submitted');
  const [showTransferSheet, setShowTransferSheet] = useState(false);
  const [kycState, setKycState] = useState(() => {
    try {
      const saved = localStorage.getItem('buk.kyc_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        const curProfile = JSON.parse(localStorage.getItem('buk.selected_profile') || 'null');
        if (curProfile?.id && parsed.profileId && parsed.profileId !== curProfile.id) {
          return {
            status: 'none',
            activeStep: 0,
            kycType: 'Business',
            completedSteps: { Business: [] },
            dismissed: false,
            profileId: curProfile.id
          };
        }
        if (curProfile?.status === 'Awaiting KYB submission' && parsed.status === 'none' && parsed.profileId !== curProfile.id) {
          return {
            status: 'none',
            activeStep: 0,
            kycType: 'Business',
            completedSteps: { Business: [] },
            dismissed: false,
            profileId: curProfile?.id
          };
        }
        if (parsed.kycType === 'Individual') {
          parsed.kycType = 'Business';
          parsed.activeStep = 0;
        }
        return parsed;
      }
    } catch { }
    return {
      status: 'none',
      activeStep: 0,
      kycType: 'Business',
      completedSteps: { Business: [] },
      dismissed: false
    };
  });

  const updateKycState = patchOrFn => {
    setKycState(prev => {
      const next = typeof patchOrFn === 'function' ? patchOrFn(prev) : { ...prev, ...patchOrFn };
      try {
        localStorage.setItem('buk.kyc_state', JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const [userProfile, setUserProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('buk.user_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.companyName === 'Tech Market') {
          parsed.companyName = auth?.person?.companyName || '';
        }
        return parsed;
      }
    } catch { }
    const initialFirst = auth?.person?.firstName || '';
    const initialLast = auth?.person?.lastName || '';
    const initialName =
      [initialFirst, initialLast].filter(Boolean).join(' ') ||
      (auth?.person?.email ? auth.person.email.split('@')[0] : '') ||
      'Alex';
    return {
      name: initialName,
      companyName: auth?.person?.companyName || '',
      email: auth?.person?.email || 'workspace@bukremittance.com',
      phone: ''
    };
  });

  const updateUserProfile = patch => {
    setUserProfile(prev => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem('buk.user_profile', JSON.stringify(next));
      } catch { }
      return next;
    });
    if (patch.name !== undefined) {
      const parts = patch.name.trim().split(/\s+/);
      const first = parts[0] || '';
      const last = parts.slice(1).join(' ') || '';
      if (auth?.setPerson) {
        auth.setPerson(p => ({
          ...p,
          firstName: first,
          lastName: last,
          email: patch.email !== undefined ? patch.email : (p?.email || 'workspace@bukremittance.com')
        }));
      }
    }
  };

  const [toast, S] = useState('');
  const [sidebar, SB] = useState(false);
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth <= 768;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [miniSidebar, setMiniSidebar] = useState(() => {
    try {
      return localStorage.getItem('buk.sidebar_mini') === '1';
    } catch {
      return false;
    }
  });
  const toggleMiniSidebar = () => {
    setMiniSidebar(m => {
      const next = !m;
      try {
        localStorage.setItem('buk.sidebar_mini', next ? '1' : '0');
      } catch { }
      return next;
    });
  };
  const [modal, M] = useState('');
  const [query, Q] = useState('');
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);

  // Path resolution
  const page = loc.pathname.split('/')[2] || 'dashboard';

  useEffect(() => {
    setShowTransferSheet(false);
    setHeaderAction(null);
  }, [loc.pathname]);

  const [headerAction, setHeaderAction] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 4);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const selected = auth.profiles.find(p => p.id === auth.selected) || (() => {
    try {
      const saved = localStorage.getItem('buk.selected_profile');
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  })();

  useEffect(() => {
    if (selected?.id) {
      if (selected.status === 'Awaiting KYB submission' && kycState.profileId !== selected.id) {
        updateKycState({
          status: 'none',
          activeStep: 0,
          kycType: 'Business',
          completedSteps: { Business: [] },
          dismissed: false,
          profileId: selected.id
        });
      }
    }
  }, [selected?.id, selected?.status]);
  const userName =
    userProfile.name ||
    [auth.person.firstName, auth.person.lastName].filter(Boolean).join(' ') ||
    (auth.person.email ? auth.person.email.split('@')[0] : '') ||
    selected?.name ||
    selected?.companyName ||
    'Alex';
  const name = userName;
  const companyName =
    selected?.companyName ||
    (userProfile?.companyName && userProfile?.companyName !== 'Tech Market' ? userProfile.companyName : '') ||
    userProfile?.company ||
    (selected?.accountType === 'business' ? selected?.name : '') ||
    '';
  const displayName = userProfile?.name || userName || 'Alex';
  const firstName =
    (userProfile.name ? userProfile.name.trim().split(/\s+/)[0] : '') ||
    auth.person.firstName ||
    (selected?.accountType === 'business' && selected?.companyName ? selected.companyName : '') ||
    (userName ? userName.trim().split(/\s+/)[0] : '') ||
    'Alex';
  const profileInitial = (displayName || 'A').trim().charAt(0).toUpperCase() || 'A';
  const userEmail = userProfile.email || auth.person.email || 'workspace@bukremittance.com';
  const userPhone = userProfile.phone || '';

  // Filter tickets to only show inquiries for the currently logged-in client
  const isTicketForCurrentClient = ticket => {
    const curEmail = (userEmail || '').toLowerCase().trim();
    const curName = (userName || '').toLowerCase().trim();
    const curProfileId = selected?.id;

    // Check if current user is the default demo treasury manager account
    const isDefaultDemoClient =
      curEmail === 'workspace@bukremittance.com' ||
      curEmail === 'alex@bukremittance.com' ||
      curEmail === 'alex.adam@bukremittance.com' ||
      (!curEmail && (curName === 'alex' || curName === 'alex adam'));

    const ticketEmail = (ticket.clientEmail || '').toLowerCase().trim();
    const ticketAuthor = (ticket.messages?.[0]?.authorName || ticket.clientName || '').toLowerCase().trim();

    // 1. Direct match on clientEmail
    if (ticketEmail && curEmail) {
      if (ticketEmail === curEmail) return true;
    }

    // 2. Direct match on clientProfileId
    if (ticket.clientProfileId && curProfileId) {
      if (ticket.clientProfileId === curProfileId) return true;
    }

    // 3. Match against creator author name
    if (ticketAuthor && curName && ticketAuthor === curName) {
      return true;
    }

    // 4. Default demo client gets access to initial seed tickets
    if (isDefaultDemoClient) {
      if (
        !ticketEmail ||
        ticketEmail === 'workspace@bukremittance.com' ||
        ticketEmail === 'alex@bukremittance.com' ||
        ticketAuthor === 'alex adam'
      ) {
        return true;
      }
    }

    return false;
  };

  const clientTickets = useMemo(() => {
    return tickets.filter(isTicketForCurrentClient);
  }, [tickets, userEmail, userName, selected?.id]);

  const openTicketsCount = clientTickets.filter(
    t => t.status === 'Open' || t.status === 'In Progress' || t.status === 'Waiting on Customer'
  ).length;

  // Title lookup
  const titles = {
    dashboard: 'Dashboard',
    'add-funds': 'Add Funds',
    'transfer-in': 'Add Funds',
    beneficiaries: 'Beneficiaries',
    'transfer-bank': 'Transfer to Bank',
    'transfer-out': 'Transfer to Bank',
    'transfer-crypto': 'Transfer to Crypto Address',
    payments: 'Payment History',
    'payment-history': 'Payment History',
    cards: 'Cards',
    kyc: 'KYC Verification',
    billing: 'Billing Statements',
    integrations: 'Integrations',
    settings: 'Settings',
    tickets: 'Support Tickets',
    support: 'Support Tickets',
    contact: 'Contact Support'
  };
  const title = titles[page] || 'Dashboard';

  const subtitles = {
    dashboard: 'Real-time overview of your treasury, active cards, and recent transactions.',
    'add-funds': 'Deposit USDT across multiple networks to fund your corporate treasury.',
    'transfer-in': 'Deposit USDT across multiple networks to fund your corporate treasury.',
    beneficiaries: 'Manage the saved bank accounts and crypto wallets receiving your transfers.',
    'transfer-bank': 'Transfer funds from your treasury vault to external corporate or personal bank accounts.',
    'transfer-out': 'Transfer funds from your treasury vault to external corporate or personal bank accounts.',
    'transfer-crypto': 'Send USDT on Tron (TRC20), Ethereum (ERC20), or BNB Chain (BEP20) with fast on-chain settlement.',
    payments: 'Review, filter, and track all inbound and outbound payment requests.',
    'payment-history': 'Review, filter, and track all inbound and outbound payment requests.',
    cards: 'Bank-grade controls, limits, and real-time security for your BUK business card.',
    kyc: 'Verify your identity or business entity to unlock multi-currency payouts and higher card limits.',
    billing: 'Transparent corporate pricing for settlement and remittance.',
    integrations: 'Configure client and webhook previews for your multi-chain payment workflows.',
    settings: 'Manage your personal profile, security credentials, and workspace preferences.',
    tickets: 'Track, manage, and submit requests directly to our customer support team.',
    support: 'Track, manage, and submit requests directly to our customer support team.',
    contact: 'Direct 24/7 channels to our customer support specialists and operations desk.'
  };
  const subtitle = subtitles[page] || '';

  useEffect(() => {
    document.body.classList.remove('crm-auth-open');
    document.documentElement.classList.remove('crm-auth-open', 'w-modal-open');
    document.body.classList.remove('w-modal-open');
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    document.body.classList.add('buk-workspace-open');
    return () => {
      document.body.classList.remove('buk-workspace-open');
    };
  }, []);

  useEffect(() => {
    SB(false);
    setAvatarMenuOpen(false);
    document.title = `${title} | Buk Remittance`;
    window.scrollTo(0, 0);
  }, [loc.pathname, loc.search, title]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => S(''), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!avatarMenuOpen) return;
    const close = e => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target)) setAvatarMenuOpen(false);
      if (e.key === 'Escape') setAvatarMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [avatarMenuOpen]);

  const addRecord = d => {
    const item = {
      id: uid(),
      reference: 'BUK-TX-' + String(Date.now()).slice(-8),
      created: new Date().toISOString(),
      status: d.status || 'Pending',
      ...d
    };
    if (d.status) item.status = d.status;
    R(rs => [item, ...rs]);
    return item;
  };

  const updateRecordStatus = (id, newStatus) => {
    R(rs => rs.map(r => r.id === id ? { ...r, status: newStatus } : r));
  };

  const complete = id => {
    R(rs => rs.map(r => (r.id === id ? { ...r, status: 'Completed' } : r)));
    S('Transaction marked completed.');
  };

  const cancel = id => {
    R(rs => rs.map(r => (r.id === id ? { ...r, status: 'Cancelled' } : r)));
    S('Transaction cancelled.');
  };

  const balance = () =>
    records
      .filter(r => r.status === 'Completed')
      .reduce((a, r) => {
        if (r.kind === 'Deposit' || r.kind === 'Add Fund' || r.kind === 'Transfer in') {
          return a + Number(r.amount);
        }
        if (
          r.kind === 'Transfer to bank' ||
          r.kind === 'Crypto transfer' ||
          r.kind === 'Transfer to crypto address' ||
          r.kind === 'Card payment'
        ) {
          return a - Number(r.amount);
        }
        return a;
      }, 25734.9);

  const fundingBal = balance('USDT');
  const userAmount = `${Number(fundingBal).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} USDT`;

  const copy = async s => {
    try {
      await navigator.clipboard.writeText(s);
      S('Copied to clipboard.');
    } catch {
      S('Select and copy manually.');
    }
  };

  const avatarMenuRef = useRef(null);
  const ctx = {
    auth,
    selectedProfile: selected,
    numberOfDirectors: selected?.numberOfDirectors || userProfile?.numberOfDirectors || 1,
    headerAction,
    setHeaderAction,
    name,
    displayName,
    firstName,
    userName,
    companyName,
    userEmail,
    userPhone,
    userProfile,
    updateUserProfile,
    usdAccount: defaultUsdAccount,
    records,
    beneficiaries,
    B,
    cards,
    C,
    apps,
    A,
    clients,
    CL,
    hooks,
    H,
    team,
    T: updateTeam,
    prefs,
    P: updatePrefs,
    verification,
    V,
    kycState,
    setKycState: updateKycState,
    tickets: clientTickets,
    clientTickets,
    allTickets: tickets,
    isTicketForCurrentClient,
    updateTicket,
    addTicketMessage,
    createTicket,
    openTicketsCount,
    notify: S,
    addRecord,
    updateRecordStatus,
    complete,
    cancel,
    balance,
    copy
  };

  // Main Page Content Switch
  const content =
    page === 'dashboard' ? (
      <Dashboard />
    ) : page === 'add-funds' || page === 'transfer-in' || page === 'add-fund' ? (
      <AddFunds />
    ) : page === 'beneficiaries' ? (
      <Beneficiaries />
    ) : page === 'transfer-bank' || page === 'transfer-out' || page === 'transfer-to-bank' ? (
      <TransferBank key={loc.key} />
    ) : page === 'transfer-crypto' ? (
      <TransferCrypto />
    ) : page === 'payments' || page === 'payment-history' ? (
      <PaymentsPage />
    ) : page === 'cards' ? (
      <CardsPage />
    ) : page === 'kyc' ? (
      <KycPage />
    ) : page === 'billing' ? (
      <BillingPage />
    ) : page === 'settings' ? (
      <SettingsPage />
    ) : page === 'integrations' ? (
      <IntegrationsPage />
    ) : page === 'tickets' || page === 'support' ? (
      <SupportTicketsPage />
    ) : page === 'contact' ? (
      <ContactSupportPage />
    ) : (
      <Navigate to="/crm/dashboard" replace />
    );

  return (
    <WorkspaceContext.Provider value={ctx}>
      <div className={'buk-workspace ' + (miniSidebar ? 'mini-sidebar' : '')}>
        {sidebar && !isMobile && <button className="w-sidebar-shade" aria-label="Close navigation" onClick={() => SB(false)} />}

        {/* SIDEBAR NAVIGATION - DESKTOP SIDEBAR */}
        <aside
          className={'w-sidebar ' + (sidebar ? 'open' : '') + (miniSidebar ? ' mini' : '')}
          aria-label="Workspace navigation"
        >
          <Link className="w-logo" to="/crm/dashboard" data-tip="Buk Remittance" onClick={() => SB(false)}>
            <img className="w-logo-full" src="/logo.png" alt="Buk Remittance" />
            <img className="w-logo-mini" src="/logo-mark.png" alt="Buk Remittance" />
          </Link>

          {/* User Account / Profile Card */}
          <div
            className="w-workspace-switch"
            data-tip={userName + ' (' + userAmount + ')'}
            title={userName}
            style={{ cursor: 'default' }}
          >
            <span className="w-icon w-workspace-avatar-letter">
              {profileInitial}
            </span>
            <span className="w-workspace-meta">
              <b>{userName}</b>
              <small className="w-workspace-amount" title="Funding balance">
                {userAmount}
              </small>
            </span>
          </div>

          <nav aria-label="Workspace navigation">
            <span className="w-nav-label">WORKSPACE</span>

            {/* 1. Dashboard */}
            <NavLink to="/crm/dashboard" end data-tip="Dashboard" onClick={() => SB(false)}>
              <LayoutDashboard size={19} strokeWidth={1.7} />
              <span>Dashboard</span>
              <ChevronRight size={16} className="w-nav-arrow" />
            </NavLink>

            {/* FUNDING SECTION */}
            <span className="w-nav-label">FUNDING & TRANSFERS</span>

            <NavLink to="/crm/add-funds" data-tip="Add Funds" onClick={() => SB(false)}>
              <Plus size={19} strokeWidth={2.2} />
              <span>Add Funds</span>
              <ChevronRight size={16} className="w-nav-arrow" />
            </NavLink>

            <NavLink to="/crm/transfer-bank" data-tip="Transfer to Bank" onClick={() => SB(false)}>
              <Landmark size={19} strokeWidth={1.7} />
              <span>Transfer to Bank</span>
              <ChevronRight size={16} className="w-nav-arrow" />
            </NavLink>

            <NavLink to="/crm/transfer-crypto" data-tip="Transfer to Crypto" onClick={() => SB(false)}>
              <Send size={19} strokeWidth={1.7} />
              <span>Transfer to Crypto</span>
              <ChevronRight size={16} className="w-nav-arrow" />
            </NavLink>

            <NavLink to="/crm/beneficiaries" data-tip="Beneficiaries" onClick={() => SB(false)}>
              <Users size={19} strokeWidth={1.7} />
              <span>Beneficiaries</span>
              <ChevronRight size={16} className="w-nav-arrow" />
            </NavLink>

            {/* CARDS */}
            <span className="w-nav-label">Cards</span>

            <NavLink to="/crm/cards" data-tip="Cards" onClick={() => SB(false)}>
              <CreditCard size={19} strokeWidth={1.7} />
              <span>Cards</span>
              <ChevronRight size={16} className="w-nav-arrow" />
            </NavLink>

            {/* PAYMENT HISTORY */}
            <span className="w-nav-label">Payment History</span>

            <NavLink to="/crm/payments" data-tip="Payment History" onClick={() => SB(false)}>
              <History size={19} strokeWidth={1.7} />
              <span>Payment History</span>
              <ChevronRight size={16} className="w-nav-arrow" />
            </NavLink>

            {/* COMPLIANCE & VERIFICATION */}
            <span className="w-nav-label">VERIFICATION</span>

            <NavLink to="/crm/kyc" data-tip="KYC Verification" onClick={() => SB(false)}>
              <ShieldCheck size={19} strokeWidth={1.7} />
              <span>KYC Verification</span>
              <ChevronRight size={16} className="w-nav-arrow" />
            </NavLink>

            {/* MANAGE SECTION */}
            <span className="w-nav-label">MANAGE</span>
            <NavLink to="/crm/tickets" data-tip="Support Tickets" onClick={() => SB(false)}>
              <Headphones size={18} strokeWidth={1.7} />
              <span>Support Tickets</span>
              {openTicketsCount > 0 && (
                <span
                  className="w-badge warn"
                  style={{
                    marginLeft: 'auto',
                    marginRight: 6,
                    fontSize: 10,
                    padding: '1px 7px',
                    borderRadius: 999
                  }}
                >
                  {openTicketsCount}
                </span>
              )}
              <ChevronRight size={16} className="w-nav-arrow" />
            </NavLink>
            <NavLink to="/crm/integrations" data-tip="Integrations" onClick={() => SB(false)}>
              <Plug size={18} strokeWidth={1.7} />
              <span>Integrations</span>
              <ChevronRight size={16} className="w-nav-arrow" />
            </NavLink>
            <NavLink to="/crm/settings" data-tip="Settings" onClick={() => SB(false)}>
              <Settings size={18} strokeWidth={1.7} />
              <span>Settings</span>
              <ChevronRight size={16} className="w-nav-arrow" />
            </NavLink>
          </nav>

          <div className="w-sidebar-bottom">
            <button
              className="w-support"
              onClick={() => {
                SB(false);
                M('support');
              }}
              data-tip="Here to help"
            >
              <span className="w-support-icon">
                <LifeBuoy size={18} strokeWidth={1.8} />
              </span>
              <span>
                <b>Here to help</b>
                <small>Support Tickets ({openTicketsCount} active)</small>
              </span>
              <ArrowUpRight size={16} className="w-support-arrow" />
            </button>
            <button
              className="w-logout"
              onClick={() => {
                SB(false);
                M('logout');
              }}
              data-tip="Log out"
            >
              <LogOut size={18} strokeWidth={2} />
              <span>Log out</span>
            </button>
          </div>
        </aside>

        {/* TOPBAR & MAIN CONTENT */}
        <div className="w-main">
          <header className={'w-topbar ' + (isScrolled ? 'scrolled' : '')}>
            <div>
              <Link
                to="/crm/dashboard"
                className="w-topbar-mobile-logo"
                aria-label="Buk Remittance Dashboard"
                onClick={() => SB(false)}
              >
                <img src="/logo-mark.png" alt="Buk Remittance" />
              </Link>
              <button
                className="w-icon-btn w-side-toggle"
                aria-label={miniSidebar ? 'Expand sidebar' : 'Mini sidebar'}
                title={miniSidebar ? 'Expand sidebar' : 'Mini sidebar'}
                onClick={toggleMiniSidebar}
              >
                <Menu size={19} />
              </button>
              <span className="w-breadcrumb">
                Workspace <ChevronRight size={13} />
              </span>
              <b>{title}</b>
            </div>

            <div>
              <button className="w-icon-btn" aria-label="Search workspace" onClick={() => M('search')}>
                <Search size={19} />
              </button>
              <button className="w-icon-btn" aria-label="Notifications" onClick={() => M('notifications')}>
                <Bell size={19} />
                {records.some(r => r.status === 'Processing' || r.status === 'Pending') && (
                  <i className="w-notification-dot" />
                )}
              </button>

              {/* User Avatar Menu */}
              <div className="w-avatar-menu-wrap" ref={avatarMenuRef}>
                <button
                  className={'w-topbar-user-btn ' + (avatarMenuOpen ? 'active' : '')}
                  aria-label="Account and settings menu"
                  aria-haspopup="true"
                  aria-expanded={avatarMenuOpen}
                  onClick={() => setAvatarMenuOpen(o => !o)}
                >
                  <span className="w-avatar">{profileInitial}</span>
                  <div className="w-topbar-user-info">
                    <b>{userName}</b>
                    <small>UID: 1006767</small>
                  </div>
                  <ChevronDown size={14} style={{ color: '#64748b' }} />
                </button>

                {avatarMenuOpen && (
                  <div className="w-avatar-dropdown" role="menu" aria-label="Settings dropdown menu">
                    <div className="w-avatar-dropdown-user">
                      <span className="w-avatar">{profileInitial}</span>
                      <div className="w-avatar-dropdown-user-info">
                        <b>{userName}</b>
                        <small>{userEmail}</small>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 4 }}>
                          <code
                            style={{
                              fontSize: 10.5,
                              color: '#1e3a8a',
                              background: '#eff6ff',
                              padding: '1px 6px',
                              borderRadius: 4,
                              fontFamily: 'monospace'
                            }}
                          >
                            Account Number: {defaultUsdAccount.accountNumber}
                          </code>
                          <button
                            type="button"
                            style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 2, color: '#2563eb' }}
                            title="Copy Account Number"
                            onClick={e => {
                              e.stopPropagation();
                              copy(defaultUsdAccount.accountNumber.replace(/\s/g, ''));
                              S('Account number copied.');
                            }}
                          >
                            <Copy size={11} />
                          </button>
                        </div>
                        <span className="w-avatar-dropdown-badge">
                          {selected?.accountType === 'individual' ? 'Individual' : 'Business'} workspace · UID: 1006767
                        </span>
                      </div>
                    </div>

                    <div className="w-avatar-dropdown-label">
                      <span>Quick Navigation</span>
                      <Settings size={13} />
                    </div>

                    <div className="w-avatar-dropdown-menu">
                      <button
                        type="button"
                        className="w-avatar-dropdown-item"
                        onClick={() => {
                          setAvatarMenuOpen(false);
                          nav('/crm/kyc');
                        }}
                      >
                        <span className="w-avatar-dropdown-item-icon">
                          <ShieldCheck size={15} />
                        </span>
                        <span className="w-avatar-dropdown-item-text">
                          <b>KYC Verification</b>
                          <small>Identity & business compliance</small>
                        </span>
                        <ChevronRight size={14} className="w-dropdown-item-arrow" />
                      </button>
                    </div>

                    <div className="w-avatar-dropdown-footer">
                      <button
                        type="button"
                        className="w-avatar-dropdown-footer-item"
                        onClick={() => {
                          setAvatarMenuOpen(false);
                          nav('/crm/settings');
                        }}
                      >
                        <Settings size={15} />
                        <span>All Workspace Settings</span>
                      </button>
                      <button
                        type="button"
                        className="w-avatar-dropdown-footer-item logout"
                        onClick={() => {
                          setAvatarMenuOpen(false);
                          M('logout');
                        }}
                      >
                        <LogOut size={15} />
                        <span>Log out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="w-content">
            <div className="w-page-heading">
              <div>
                <span>BUK REMITTANCE</span>
                <h1>{title}</h1>
                {page !== 'dashboard' && subtitle && <p className="w-page-desc">{subtitle}</p>}
              </div>
              {(headerAction || (page === 'cards' ? (
                <div className="vc-header-badges">
                  <span className={`w-badge ${cards?.[0]?.status === 'Frozen' ? 'muted' : 'positive'}`}>
                    {cards?.[0]?.status === 'Frozen' ? 'Card Frozen' : 'Card Active'}
                  </span>
                </div>
              ) : null)) && (
                <div className="w-page-heading-action">
                  {headerAction || (
                    <div className="vc-header-badges">
                      <span className={`w-badge ${cards?.[0]?.status === 'Frozen' ? 'muted' : 'positive'}`}>
                        {cards?.[0]?.status === 'Frozen' ? 'Card Frozen' : 'Card Active'}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {content}
          </main>
        </div>

        {/* Mobile Bottom Navigation Bar - Native App View */}
        <nav className="w-mobile-tab-bar" aria-label="Mobile app navigation">
          <NavLink
            to="/crm/dashboard"
            className={({ isActive }) => `w-mobile-tab-item ${isActive ? 'active' : ''}`}
            onClick={() => SB(false)}
          >
            <div className="w-mobile-tab-icon">
              <LayoutDashboard size={20} strokeWidth={page === 'dashboard' ? 2.3 : 1.8} />
            </div>
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/crm/add-funds"
            className={({ isActive }) =>
              `w-mobile-tab-item ${isActive || page === 'add-funds' || page === 'transfer-in' || page === 'add-fund' ? 'active' : ''}`
            }
            onClick={() => SB(false)}
          >
            <div className="w-mobile-tab-icon">
              <PlusCircle size={20} strokeWidth={page === 'add-funds' || page === 'transfer-in' || page === 'add-fund' ? 2.3 : 1.8} />
            </div>
            <span>Add Funds</span>
          </NavLink>

          <button
            type="button"
            className={`w-mobile-tab-item ${
              page === 'transfer-bank' ||
              page === 'transfer-crypto' ||
              page === 'transfer-out' ||
              page === 'transfer-to-bank' ||
              showTransferSheet
                ? 'active'
                : ''
            }`}
            onClick={() => {
              SB(false);
              setShowTransferSheet(s => !s);
            }}
            aria-label="Transfer options"
          >
            <div className="w-mobile-tab-icon">
              <Send
                size={20}
                strokeWidth={
                  page === 'transfer-bank' ||
                  page === 'transfer-crypto' ||
                  page === 'transfer-out' ||
                  page === 'transfer-to-bank' ||
                  showTransferSheet
                    ? 2.3
                    : 1.8
                }
              />
            </div>
            <span>Transfer</span>
          </button>

          <NavLink
            to="/crm/cards"
            className={({ isActive }) => `w-mobile-tab-item ${isActive ? 'active' : ''}`}
            onClick={() => {
              SB(false);
              setShowTransferSheet(false);
            }}
          >
            <div className="w-mobile-tab-icon">
              <CreditCard size={20} strokeWidth={page === 'cards' ? 2.3 : 1.8} />
            </div>
            <span>Cards</span>
          </NavLink>

          <button
            type="button"
            className={`w-mobile-tab-item ${sidebar ? 'active' : ''}`}
            onClick={() => {
              setShowTransferSheet(false);
              SB(s => !s);
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={sidebar}
          >
            <div className="w-mobile-tab-icon">
              {sidebar ? <X size={20} strokeWidth={2.2} /> : <Menu size={20} strokeWidth={1.8} />}
            </div>
            <span>Menu</span>
          </button>
        </nav>

        {/* Mobile Transfer Selection Bottom Sheet */}
        {showTransferSheet && (
          <div
            className="w-mobile-transfer-backdrop"
            onClick={() => setShowTransferSheet(false)}
          >
            <div
              className="w-mobile-transfer-sheet"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-mobile-transfer-drag-pill" />

              <div className="w-mobile-transfer-head">
                <div>
                  <h3>Transfer Funds</h3>
                  <p>Choose payout destination</p>
                </div>
                <button
                  type="button"
                  className="w-mobile-transfer-close"
                  onClick={() => setShowTransferSheet(false)}
                  aria-label="Close transfer selection"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="w-mobile-transfer-grid">
                <button
                  type="button"
                  className={`w-mobile-transfer-tile bank ${page === 'transfer-bank' || page === 'transfer-out' || page === 'transfer-to-bank' ? 'selected' : ''}`}
                  onClick={() => {
                    setShowTransferSheet(false);
                    nav('/crm/transfer-bank');
                  }}
                >
                  <span className="w-mobile-transfer-tile-badge bank">FIAT · USD</span>
                  <div className="w-mobile-transfer-tile-icon bank">
                    <Landmark size={22} strokeWidth={2.2} />
                  </div>
                  <b className="w-mobile-transfer-tile-name">Bank Transfer</b>
                  <span className="w-mobile-transfer-tile-desc">Wire, ACH & SWIFT</span>
                </button>

                <button
                  type="button"
                  className={`w-mobile-transfer-tile crypto ${page === 'transfer-crypto' ? 'selected' : ''}`}
                  onClick={() => {
                    setShowTransferSheet(false);
                    nav('/crm/transfer-crypto');
                  }}
                >
                  <span className="w-mobile-transfer-tile-badge crypto">CRYPTO · USDT</span>
                  <div className="w-mobile-transfer-tile-icon crypto">
                    <Send size={22} strokeWidth={2.2} />
                  </div>
                  <b className="w-mobile-transfer-tile-name">Crypto Wallet</b>
                  <span className="w-mobile-transfer-tile-desc">TRC20, ERC20 & BSC</span>
                </button>
              </div>

              <button
                type="button"
                className="w-mobile-transfer-cancel"
                onClick={() => setShowTransferSheet(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Mobile App Grid Navigation Sheet Modal */}
        <MobileMenuSheet
          isOpen={sidebar}
          onClose={() => SB(false)}
          userName={userName}
          companyName={companyName}
          userRole={companyName}
          userEmail={userEmail}
          currentPage={page}
          onOpenModal={(m) => {
            SB(false);
            M(m);
          }}
          onNotify={S}
        />

        {/* Global Toast */}
        {toast && (
          <div className="w-toast" role="status">
            <CheckCircle2 size={19} />
            {toast}
            <button aria-label="Dismiss notification" onClick={() => S('')}>
              <X size={15} />
            </button>
          </div>
        )}

        {/* Global Modals */}
        {modal === 'logout' && (
          <Modal title="Log out of this workspace?" desc="Local preview records will be cleared." onClose={() => M('')} size="sm">
            <div className="w-actions w-form-end" style={{ marginTop: 0 }}>
              <Button secondary onClick={() => M('')}>
                Stay here
              </Button>
              <Button
                icon={LogOut}
                onClick={() => {
                  if (auth?.logout) {
                    auth.logout();
                  } else {
                    auth.setPerson({ firstName: '', lastName: '', email: '' });
                    auth.setProfiles([]);
                    auth.setSelected('');
                    auth.setVerified(false);
                  }
                  nav('/login', { replace: true });
                }}
              >
                Log out
              </Button>
            </div>
          </Modal>
        )}

        {modal === 'support' && (
          <Modal
            title="Here to help"
            desc="How would you like to get assistance today?"
            onClose={() => M('')}
            size="md"
            footer={
              <Button secondary onClick={() => M('')}>
                Close
              </Button>
            }
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Option 1: Support Tickets */}
              <div
                role="button"
                tabIndex={0}
                className="w-support-choice-card"
                onClick={() => {
                  M('');
                  nav('/crm/tickets');
                }}
              >
                <div className="w-support-choice-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                  <LifeBuoy size={24} />
                </div>
                <div className="w-support-choice-content">
                  <div className="w-support-choice-header">
                    <b className="w-support-choice-title">Support Tickets</b>
                    {openTicketsCount > 0 ? (
                      <span className="w-badge warn">
                        {openTicketsCount} active
                      </span>
                    ) : (
                      <span className="w-badge positive">
                        All resolved
                      </span>
                    )}
                  </div>
                  <p className="w-support-choice-desc">
                    Open, track, and reply to your ticket inquiries and review resolution timelines.
                  </p>
                </div>
                <ChevronRight size={18} className="w-support-choice-arrow" />
              </div>

              {/* Option 2: Contact Support */}
              <div
                role="button"
                tabIndex={0}
                className="w-support-choice-card"
                onClick={() => {
                  M('');
                  nav('/crm/contact');
                }}
              >
                <div className="w-support-choice-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>
                  <Headphones size={24} />
                </div>
                <div className="w-support-choice-content">
                  <div className="w-support-choice-header">
                    <b className="w-support-choice-title">Contact Support</b>
                    <span className="w-badge positive">
                      24/7 Available
                    </span>
                  </div>
                  <p className="w-support-choice-desc">
                    Connect with our treasury desk via email.
                  </p>
                </div>
                <ChevronRight size={18} className="w-support-choice-arrow" />
              </div>
            </div>
          </Modal>
        )}

        {modal === 'notifications' && (
          <Modal title="Workspace notifications" onClose={() => M('')}>
            {records.length ? (
              records.slice(0, 5).map(r => (
                <button
                  className="w-notification-row"
                  key={r.id}
                  onClick={() => {
                    M('');
                    nav('/crm/payments');
                  }}
                >
                  <Icon icon={r.kind === 'Deposit' ? ArrowDownLeft : Send} />
                  <span>
                    <b>
                      {r.kind} · {r.status}
                    </b>
                    <small>
                      {r.reference} · {money(r.amount, r.currency)}
                    </small>
                  </span>
                  <ChevronRight size={15} />
                </button>
              ))
            ) : (
              <Empty
                icon={Bell}
                title="You're all caught up"
                text="Updates from your preview activity will appear here."
              />
            )}
          </Modal>
        )}

        {modal === 'search' && (
          <Modal title="Find your next step" onClose={() => M('')}>
            <Field
              label="Search pages"
              placeholder="Try add funds, crypto, cards, or payments"
              value={query}
              onChange={e => Q(e.target.value)}
            />
            <div className="w-search-results">
              {[
                ['dashboard', 'Dashboard', LayoutDashboard],
                ['add-funds', 'Add Funds', Plus],
                ['transfer-bank', 'Transfer to Bank', Landmark],
                ['transfer-crypto', 'Transfer to Crypto Address', Send],
                ['beneficiaries', 'Beneficiaries', Users],
                ['cards', 'Cards', CreditCard],
                ['payments', 'Payment History', History],
                ['kyc', 'KYC Verification', ShieldCheck],
                ['billing', 'Billing Statements', FileText],
                ['integrations', 'Integrations', Plug],
                ['settings', 'Settings', Settings],
                ['tickets', 'Support Tickets', Headphones],
                ['contact', 'Contact Support', PhoneCall]
              ]
                .filter(x => x[1].toLowerCase().includes(query.toLowerCase()))
                .map(([p, l, I]) => (
                  <button
                    key={p}
                    onClick={() => {
                      M('');
                      Q('');
                      nav('/crm/' + p);
                    }}
                  >
                    <I size={19} />
                    {l}
                    <ChevronRight size={16} />
                  </button>
                ))}
            </div>
          </Modal>
        )}
      </div>
    </WorkspaceContext.Provider>
  );
}
