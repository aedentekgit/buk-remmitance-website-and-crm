import Workspace from './crm/Workspace';
import './public-sans.css';
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, ArrowUpRight, ArrowUp, ArrowDown, ArrowDownLeft, ArrowLeftRight, Check,
  ChevronDown, ChevronRight, Menu, X, CreditCard, Landmark, Globe2, Building2, Wallet,
  ShieldCheck, BarChart3, ShoppingBag, Gamepad2, Network, Smartphone, Headphones,
  FileText, LockKeyhole, RefreshCw, Sparkles, MoveUpRight, Layers3, Zap, Send, Code,
  LayoutGrid, Terminal, PhoneCall, Puzzle, Bitcoin
} from 'lucide-react';
import './style.css';
import './menu-only.css';
import './alignment-fixes.css';
import GlobalHome from './components/GlobalHome';
import FocusedContent from './components/FocusedContent';
import {CrmProvider,LoginPage,RegisterPage,VerifyEmailPage,AccountSetupPage,SelectAccountPage,NextStepPage,ForgotPasswordPage,CrmFooterCta,ProtectedRoute,useCrmAuth} from './crm/AuthPages';
import { MonitorUp, ShoppingCart, Server, PanelsTopLeft, Plug, Orbit, Mail } from 'lucide-react';
import { CardSolution, DedicatedServers, ForexCrm } from './pages/Solutions/MenuSolutions';

// Subpage Components
import UsdtUsdSettlement from './pages/Products/UsdtUsdSettlement';
import CorporateUsdAccount from './pages/Products/CorporateUsdAccount';
import PaymentGatewayPage from './pages/Products/PaymentGateway';
import ForexBrokers from './pages/Solutions/ForexBrokers';
import PluginDevelopment from './pages/Solutions/PluginDevelopment';
import Ecommerce from './pages/Solutions/Ecommerce';
import Gaming from './pages/Solutions/Gaming';
import DeveloperHub from './pages/Developers/DeveloperHub';
import Integrations from './pages/Developers/Integrations';
import InteractiveSandbox from './pages/Developers/InteractiveSandbox';
import AboutUs from './pages/Company/AboutUs';
import ContactSalesPage from './pages/Company/ContactSales';
import HeroOrchestrationVisual from './components/HeroOrchestrationVisual';
import worldData from './world-path.json';

const ease = [.22, 1, .36, 1], rise = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: .65, ease } } }, stagger = { show: { transition: { staggerChildren: .1 } } };
function Reveal({ children, className = '', delay = 0, y = 30, direction = 'up', id }) {
  const reduce = useReducedMotion();
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth <= 768 : false);

  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const effectiveDir = (isMobile && (direction === 'left' || direction === 'right')) ? 'up' : direction;

  const initialOffset = reduce
    ? { opacity: 0 }
    : effectiveDir === 'left'
      ? { opacity: 0, x: -35 }
      : effectiveDir === 'right'
        ? { opacity: 0, x: 35 }
        : effectiveDir === 'down'
          ? { opacity: 0, y: -y }
          : { opacity: 0, y };

  return (
    <motion.div
      id={id}
      className={className}
      initial={initialOffset}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: false, amount: "some" }}
      transition={{ duration: 0.7, ease, delay }}
    >
      {children}
    </motion.div>
  );
}
function SectionMotion({ children, className = '', id = '' }) {
  return (
    <motion.section
      id={id}
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: "some" }}
      transition={{ duration: 0.75, ease }}
    >
      {children}
    </motion.section>
  );
}
function Logo({ className = '', onClick }) {
  const handleClick = (e) => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <Link to="/" className={`brand ${className}`} aria-label="Buk Remittance" onClick={handleClick}>
      <img src="/logo.png" alt="Buk Remittance" className="brand-logo-img" />
    </Link>
  );
}
function Button({ children, kind = 'primary', href = '/contact#contact-form-section' }) {
  const targetHref = (href === '#contact-form' || !href) ? '/contact#contact-form-section' : href;
  if (targetHref.startsWith('/')) {
    return <Link className={'btn ' + kind} to={targetHref}>{children}<ArrowRight size={15} /></Link>;
  }
  return <a className={'btn ' + kind} href={targetHref}>{children}<ArrowRight size={15} /></a>;
}
const menus = {
  Products: [
    { title: 'Business Account', icon: Building2, href: '/products/corporate-usd-account' },
    { title: 'Remittance', icon: ArrowLeftRight, href: '/products/remittance' },
    { title: 'Payment Gateway', icon: CreditCard, href: '/products/payment-gateway' }
  ],
  Solutions: [
    { title: 'FX broker', icon: MonitorUp, href: '/solutions/forex-cfd-brokers' },
    { title: 'Card solution', icon: CreditCard, href: '/solutions/card-solution' },
    { title: 'Gaming', icon: Gamepad2, href: '/solutions/gaming-igaming' },
    { title: 'Ecommerce', icon: ShoppingCart, href: '/solutions/e-commerce' },
    { title: 'Forex dedicated servers', icon: Server, href: '/solutions/forex-dedicated-servers' },
    { title: 'Forex CRM', icon: PanelsTopLeft, href: '/solutions/forex-crm' },
    { title: 'Plugin development', icon: Plug, href: '/solutions/plugin-development' }
  ],
  Developers: [
    { title: 'Integration', icon: Plug, href: '/developers/integrations' },
    { title: 'API', icon: FileText, href: '/developers/api' }
  ],
  Company: [
    { title: 'About us', icon: Orbit, href: '/company/about' },
    { title: 'Contact us', icon: Mail, href: '/company/contact' }
  ]
};
function Navbar() {
  const [open, setOpen] = useState('');
  const [mobile, setMobile] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const navRef = React.useRef(null);
  const location = useLocation();
  const auth = useCrmAuth();

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpen('');
      }
    };
    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  React.useEffect(() => { setOpen(''); setMobile(false); setMobileSubmenu(''); }, [location.pathname]);
  React.useEffect(() => { const closeOnEscape = (e) => { if (e.key === 'Escape') { setOpen(''); setMobile(false); setMobileSubmenu(''); } }; document.addEventListener('keydown', closeOnEscape); return () => document.removeEventListener('keydown', closeOnEscape); }, []);
  return (
    <header
      ref={navRef}
      className={'nav-wrap ' + (scrolled ? 'scrolled' : '')}
    >
      <motion.nav
        className="nav container"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
      >
        <Logo onClick={() => { setMobile(false); setOpen(''); }} />
        <div className="nav-links">
          {Object.keys(menus).map((key) => {
            const isSolutions = key === 'Solutions';
            const isCompany = key === 'Company';
            const isRouteActive = menus[key].some((item) => location.pathname === item.href);
            const isActive = open === key || isRouteActive;
            return (
              <div
                key={key}
                className="nav-item-wrap"
                onMouseEnter={() => setOpen(key)}
                onMouseLeave={() => setOpen((prev) => (prev === key ? '' : prev))}
              >
                <button
                  type="button"
                  className={`nav-link-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setOpen(key)}
                  aria-expanded={open === key}
                >
                  {key}
                  <ChevronDown size={14} className={`chevron-icon ${open === key ? 'open' : ''} ${isRouteActive ? 'route-active' : ''}`} />
                </button>

                <AnimatePresence>
                  {open === key && (
                    <motion.div
                      className={`nav-dropdown single-col ${isSolutions ? 'solutions-grid' : ''} ${isCompany ? 'align-right' : ''}`}
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease }}
                    >
                      <div className="nav-dropdown-inner">
                        {menus[key].map(({ title, badge, icon: Icon, href }) => {
                          const isItemActive = location.pathname === href;
                          return (
                            <Link
                              key={title}
                              to={href}
                              className={`nav-sub-item ${isItemActive ? 'active' : ''}`}
                              onClick={() => setOpen('')}
                            >
                              <span className={`nav-sub-icon ${isItemActive ? 'active' : ''}`}>
                                <Icon size={15} strokeWidth={2} />
                              </span>
                              <span className={`nav-sub-title ${isItemActive ? 'active' : ''}`}>{title}</span>
                              {badge && <span className="nav-sub-badge">{badge}</span>}
                              <ArrowRight size={12} className="nav-sub-arrow" aria-hidden="true" />
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="nav-actions">
          {auth?.isLoggedIn ? (
            <Link className="nav-login" to="/crm/dashboard">Workspace</Link>
          ) : (
            <>
              <Link className="nav-login" to="/login">Login</Link><Link className="nav-register" to="/register">Register</Link>
            </>
          )}
          <Link to="/company/contact" className="nav-btn-primary">
            Contact us <ArrowRight size={14} />
          </Link>
        </div>

        <button
          className="menu-toggle"
          onClick={() => setMobile(!mobile)}
          aria-label="Toggle menu"
          aria-expanded={mobile}
          aria-controls="buk-mobile-menu"
        >
          {mobile ? <X /> : <Menu />}
        </button>
      </motion.nav>

      <AnimatePresence>
        {mobile && (
          <motion.div
            className="mobile-menu"
            id="buk-mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            {Object.keys(menus).map((key) => {
              const isGroupRouteActive = menus[key].some((item) => location.pathname === item.href);
              const isGroupActive = mobileSubmenu === key || isGroupRouteActive;
              return (
                <div key={key} className="mobile-menu-group">
                  <button
                    type="button"
                    className={`mobile-group-header ${isGroupActive ? 'active' : ''}`}
                    onClick={() => setMobileSubmenu(mobileSubmenu === key ? '' : key)}
                  >
                    <span>{key}</span>
                    <ChevronDown size={15} className={`chevron-icon ${mobileSubmenu === key ? 'open' : ''} ${isGroupRouteActive ? 'route-active' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {mobileSubmenu === key && (
                      <motion.div
                        className="mobile-sub-list"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                      >
                        {menus[key].map(({ title, badge, icon: Icon, href }) => {
                          const isItemActive = location.pathname === href;
                          return (
                            <Link
                              key={title}
                              to={href}
                              className={`mobile-sub-item ${isItemActive ? 'active' : ''}`}
                              onClick={() => { setMobile(false); setMobileSubmenu(''); }}
                            >
                              <span className={`nav-sub-icon ${isItemActive ? 'active' : ''}`}>
                                <Icon size={15} strokeWidth={2} />
                              </span>
                              <span className="mobile-sub-text">
                                <strong className={isItemActive ? 'active-text' : ''}>{title}</strong>
                              </span>
                              {badge && <span className="nav-sub-badge">{badge}</span>}
                              <ArrowRight size={12} className="nav-sub-arrow" aria-hidden="true" />
                            </Link>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
            {auth?.isLoggedIn ? (
              <Link className="mobile-sign" to="/crm/dashboard" onClick={() => setMobile(false)}>Workspace</Link>
            ) : (
              <>
                <Link className="mobile-sign" to="/login" onClick={() => setMobile(false)}>Login</Link><Link className="nav-register" to="/register">Register</Link>
              </>
            )}
            <Link className="mobile-btn-primary" to="/company/contact" onClick={() => setMobile(false)}>
              Contact us <ArrowRight size={15} />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
/* Official Currency Vector Icons */
function UsdtIcon({ size = 28, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} style={{ borderRadius: '50%', flexShrink: 0 }}>
      <circle cx="16" cy="16" r="16" fill="#26A17B" />
      <g fill="#FFFFFF">
        <path d="M17.922 17.383c-.11.008-.68.04-1.922.04-1.044 0-1.743-.032-1.923-.04-4.218-.184-7.367-.91-7.367-1.785 0-.874 3.149-1.601 7.367-1.785.18-.008.879-.04 1.923-.04 1.242 0 1.812.032 1.922.04 4.219.184 7.367.911 7.367 1.785 0 .875-3.148 1.601-7.367 1.785zm0-4.148v-2.022h5.83V8.044H8.248v3.169h5.83v2.022c-4.757.227-8.328 1.137-8.328 2.235 0 1.099 3.571 2.008 8.328 2.235v7.251h3.844v-7.251c4.758-.227 8.328-1.136 8.328-2.235 0-1.098-3.57-2.008-8.328-2.235z" />
      </g>
    </svg>
  );
}

function UsFlag({ size = 28, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} style={{ borderRadius: '50%', flexShrink: 0 }}>
      <clipPath id="us-clip"><circle cx="16" cy="16" r="16" /></clipPath>
      <g clipPath="url(#us-clip)">
        <rect width="32" height="32" fill="#B22234" />
        <path d="M0 4.92h32v2.46H0zm0 4.92h32v2.46H0zm0 4.92h32v2.46H0zm0 4.92h32v2.46H0zm0 4.92h32v2.46H0zm0 4.92h32v2.46H0z" fill="#FFFFFF" />
        <rect width="14" height="17.2" fill="#3C3B6E" />
        {/* Crisp representation of stars */}
        <g fill="#FFFFFF" transform="scale(0.8) translate(1.5, 1.5)">
          <circle cx="3" cy="3" r="0.9" /><circle cx="7" cy="3" r="0.9" /><circle cx="11" cy="3" r="0.9" />
          <circle cx="5" cy="6" r="0.9" /><circle cx="9" cy="6" r="0.9" /><circle cx="13" cy="6" r="0.9" />
          <circle cx="3" cy="9" r="0.9" /><circle cx="7" cy="9" r="0.9" /><circle cx="11" cy="9" r="0.9" />
          <circle cx="5" cy="12" r="0.9" /><circle cx="9" cy="12" r="0.9" /><circle cx="13" cy="12" r="0.9" />
          <circle cx="3" cy="15" r="0.9" /><circle cx="7" cy="15" r="0.9" /><circle cx="11" cy="15" r="0.9" />
          <circle cx="5" cy="18" r="0.9" /><circle cx="9" cy="18" r="0.9" /><circle cx="13" cy="18" r="0.9" />
        </g>
      </g>
    </svg>
  );
}

function EuFlag({ size = 28, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} style={{ borderRadius: '50%', flexShrink: 0 }}>
      <circle cx="16" cy="16" r="16" fill="#003399" />
      <g fill="#FFCC00">
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => {
          const rad = (deg - 90) * Math.PI / 180;
          const cx = 16 + 9.5 * Math.cos(rad);
          const cy = 16 + 9.5 * Math.sin(rad);
          return <polygon key={deg} points={`${cx},${cy - 1.4} ${cx + 0.4},${cy - 0.4} ${cx + 1.4},${cy - 0.4} ${cx + 0.6},${cy + 0.3} ${cx + 0.9},${cy + 1.3} ${cx},${cy + 0.7} ${cx - 0.9},${cy + 1.3} ${cx - 0.6},${cy + 0.3} ${cx - 1.4},${cy - 0.4} ${cx - 0.4},${cy - 0.4}`} />;
        })}
      </g>
    </svg>
  );
}

function GbFlag({ size = 28, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} style={{ borderRadius: '50%', flexShrink: 0 }}>
      <clipPath id="gb-clip"><circle cx="16" cy="16" r="16" /></clipPath>
      <g clipPath="url(#gb-clip)">
        <rect width="32" height="32" fill="#012169" />
        {/* Diagonal white crosses */}
        <path d="M0 0l32 32m0-32L0 32" stroke="#FFFFFF" strokeWidth="5.5" />
        {/* Diagonal red crosses */}
        <path d="M0 0l32 32m0-32L0 32" stroke="#C8102E" strokeWidth="3.2" />
        {/* St George White cross */}
        <path d="M16 0v32M0 16h32" stroke="#FFFFFF" strokeWidth="8" />
        {/* St George Red cross */}
        <path d="M16 0v32M0 16h32" stroke="#C8102E" strokeWidth="4.8" />
      </g>
    </svg>
  );
}

function AuFlag({ size = 28, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} style={{ borderRadius: '50%', flexShrink: 0 }}>
      <clipPath id="au-clip"><circle cx="16" cy="16" r="16" /></clipPath>
      <g clipPath="url(#au-clip)">
        <rect width="32" height="32" fill="#00008B" />
        {/* Union jack in canton */}
        <g transform="scale(0.5)">
          <rect width="32" height="32" fill="#012169" />
          <path d="M0 0l32 32m0-32L0 32" stroke="#FFFFFF" strokeWidth="5.5" />
          <path d="M0 0l32 32m0-32L0 32" stroke="#C8102E" strokeWidth="3.2" />
          <path d="M16 0v32M0 16h32" stroke="#FFFFFF" strokeWidth="8" />
          <path d="M16 0v32M0 16h32" stroke="#C8102E" strokeWidth="4.8" />
        </g>
        {/* Commonwealth Star */}
        <polygon points="8,24 8.7,21.8 11,21.8 9.2,20.4 9.8,18.2 8,19.6 6.2,18.2 6.8,20.4 5,21.8 7.3,21.8" fill="#FFFFFF" />
        {/* Southern Cross stars */}
        <circle cx="24" cy="8" r="1" fill="#FFFFFF" />
        <circle cx="21" cy="13" r="1.1" fill="#FFFFFF" />
        <circle cx="27" cy="14" r="1.1" fill="#FFFFFF" />
        <circle cx="25" cy="19" r="0.8" fill="#FFFFFF" />
        <circle cx="24" cy="24" r="1.3" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

function CaFlag({ size = 28, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} style={{ borderRadius: '50%', flexShrink: 0 }}>
      <clipPath id="ca-clip"><circle cx="16" cy="16" r="16" /></clipPath>
      <g clipPath="url(#ca-clip)">
        <rect width="8" height="32" fill="#D80027" />
        <rect x="8" width="16" height="32" fill="#FFFFFF" />
        <rect x="24" width="8" height="32" fill="#D80027" />
        <path d="M16 8.5l1.1 3 2.5-.9-1.2 2.7 2.8 1.3-3.1.7.8 2.7-2.4-1.4-.5 3.4h-1l-.5-3.4-2.4 1.4.8-2.7-3.1-.7 2.8-1.3-1.2-2.7 2.5.9z" fill="#D80027" />
      </g>
    </svg>
  );
}

function SgFlag({ size = 28, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} style={{ borderRadius: '50%', flexShrink: 0 }}>
      <clipPath id="sg-clip"><circle cx="16" cy="16" r="16" /></clipPath>
      <g clipPath="url(#sg-clip)">
        <rect width="32" height="16" fill="#ED2939" />
        <rect y="16" width="32" height="16" fill="#FFFFFF" />
        <path d="M7 8a4.8 4.8 0 0 0 0 7.8 5.6 5.6 0 0 1 0-7.8z" fill="#FFFFFF" />
        <circle cx="9.2" cy="9.2" r="0.6" fill="#FFFFFF" />
        <circle cx="11" cy="10.2" r="0.6" fill="#FFFFFF" />
        <circle cx="11" cy="12.2" r="0.6" fill="#FFFFFF" />
        <circle cx="9.2" cy="13.2" r="0.6" fill="#FFFFFF" />
        <circle cx="7.8" cy="11.2" r="0.6" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

function EngineIcon({ size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id="engineBoltGrad" x1="0%" y1="0%" x2="USD" y2="USD">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="USD" stopColor="#059669" />
        </linearGradient>
      </defs>
      <path
        d="M13 2.2L4.5 12.8H11.5L9.5 21.8L19.5 10.2H12.5L14 2.2H13Z"
        fill="url(#engineBoltGrad)"
        stroke="#047857"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const currencyIcons = {
  USD: UsFlag,
  USD_WIRE: UsFlag,
  USDT: UsdtIcon,
  USDT_ERC: UsdtIcon,
  EUR: EuFlag,
  GBP: GbFlag,
  AUD: AuFlag,
  CAD: CaFlag,
  SGD: SgFlag
};

function Chart() {
  const reduce = useReducedMotion();
  const pathD1 = "M0 54C35 54 34 43 70 47s48-22 75-14 35-20 58-7 45-19 60-8 25-12 37-9";
  const pathD2 = "M0 51C35 49 34 40 70 43s48-18 75-17 35-24 58-11 45-16 60-12 25-9 37-13";
  const pathD3 = "M0 56C35 57 34 46 70 50s48-25 75-11 35-17 58-4 45-22 60-5 25-14 37-6";

  const areaD1 = pathD1 + "v61H0Z";
  const areaD2 = pathD2 + "v61H0Z";
  const areaD3 = pathD3 + "v61H0Z";

  return (
    <svg className="chart" viewBox="0 0 300 70" preserveAspectRatio="none">
      <defs>
        <linearGradient id="chartFillGrad" x2="0" y2="1">
          <stop stopColor="#2c6be4" stopOpacity=".22" />
          <stop offset="1" stopColor="#2c6be4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="chartStream" x1="0%" y1="0%" x2="USD" y2="0%">
          <stop offset="0%" stopColor="#2c6be4" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#60a5fa" stopOpacity="1" />
          <stop offset="USD" stopColor="#2c6be4" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* Fluid animated area fill */}
      <motion.path
        initial={{ d: areaD1 }}
        animate={reduce ? {} : { d: [areaD1, areaD2, areaD3, areaD1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        fill="url(#chartFillGrad)"
      />

      {/* Main smooth animated wave line */}
      <motion.path
        initial={{ d: pathD1 }}
        animate={reduce ? {} : { d: [pathD1, pathD2, pathD3, pathD1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        fill="none"
        stroke="#2c6be4"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Active traveling light beam along the line */}
      {!reduce && (
        <motion.path
          initial={{ d: pathD1 }}
          animate={{
            d: [pathD1, pathD2, pathD3, pathD1],
            strokeDashoffset: [0, -300]
          }}
          transition={{
            d: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
            strokeDashoffset: { duration: 3, repeat: Infinity, ease: 'linear' }
          }}
          fill="none"
          stroke="url(#chartStream)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray="45 255"
          style={{ filter: 'drop-shadow(0 0 5px rgba(96, 165, 250, 0.75))' }}
        />
      )}

      {/* Live beacon point at the latest position (Jun 23) */}
      {!reduce && (
        <motion.g
          animate={{ y: [0, 4, -3, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="300" cy="9" r="3.5" fill="#2c6be4" />
          <motion.circle
            cx="300"
            cy="9"
            r="3.5"
            fill="#2c6be4"
            animate={{
              scale: [1, 2.5, 1],
              opacity: [0.6, 0, 0.6]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeOut'
            }}
            style={{ transformOrigin: '300px 9px' }}
          />
        </motion.g>
      )}
    </svg>
  );
}

function Dashboard({ compact = false }) {
  const reduce = useReducedMotion();
  const dashAssets = [
    ['USD', "USD Funding Source", "Approved payer"],
    ['USDT', "USDT Receiving Wallet", "Approved network"],
    ['USD_WIRE', "Funding Reconciliation", "Funds reviewed"],
    ['USDT_ERC', "Delivery Confirmation", "Reference retained"]
  ];
  return (
    <div className={'dashboard ' + (compact ? 'compact' : '')}>
      <div className="dash-top">
        <div>
          <span className="dash-eyebrow">
            BUSINESS CONVERSION <i className="live-dot" /> PROCESS OVERVIEW
          </span>
          <h3>Your conversion workspace</h3>
        </div>
        <motion.span
          className="avatar"
          animate={reduce ? {} : { scale: [1, 1.05, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          AC
        </motion.span>
      </div>
      <div className="dash-balance">
        <span className="label">Conversion direction</span>
        <div className="balance-line">
          <strong>USD<span> → USDT</span></strong>
          <motion.span
            className="change"
            animate={reduce ? {} : {
              scale: [1, 1.04, 1],
              boxShadow: [
                '0 0 0 0 rgba(21, 150, 103, 0)',
                '0 0 8px 1px rgba(21, 150, 103, 0.25)',
                '0 0 0 0 rgba(21, 150, 103, 0)'
              ]
            }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ArrowUpRight size={13} />Review
          </motion.span>
        </div>
        <Chart />
        <div className="chart-labels">
          <span>Request</span><span>Verify</span><span>Fund</span><span>Receive</span>
        </div>
      </div>
      <div className="asset-head">
        <b>Conversion stages</b>
        <a href="#accounts">View all →</a>
      </div>
      <div className="asset-list">
        {dashAssets.map(([code, name, amount]) => {
          const IconComp = currencyIcons[code] || UsFlag;
          return (
            <div className="asset-row" key={code}>
              <span className={'currency-icon ' + code}><IconComp size={24} /></span>
              <span className="asset-name"><b>{name}</b><small>{code}</small></span>
              <b className="asset-amount">{amount}</b>
              <span className="asset-more">···</span>
            </div>
          );
        })}
      </div>
      <div className="dash-bottom">
        <span>● Process illustration</span>
        <span className="dash-updated">
          <span className="update-pulse" /> Not a live account
        </span>
      </div>
    </div>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  return (
    <section className="hero" id="top">
      <div className="hero-glow" />
      <div className="container hero-grid">
        <motion.div className="hero-copy" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: false, amount: "some" }}>
          <motion.div className="eyebrow" variants={rise}><Sparkles size={14} /> USD TO USDT FOR BUSINESS</motion.div>
          <motion.h1 variants={rise}><span>USD to USDT.</span><br />Built for business.</motion.h1>
          <motion.p className="hero-lead" variants={rise}>Fund in USD and receive USDT in your approved wallet. Our team guides your business through verification, USD funding, payment confirmation and USDT delivery.</motion.p>
          <motion.div className="hero-ctas" variants={rise}>
            <Button href="/contact#contact-form-section">Get Started</Button>
            <Button kind="secondary" href="/contact#contact-form-section">Contact Us</Button>
          </motion.div>
          <motion.div className="hero-proof" variants={rise}>
            <div className="proof-item">
              <span className="proof-avatars"><i>B</i><i>A</i><i>N</i></span>
              <span className="proof-label">USD Funding <br /><b>Approved bank instructions</b></span>
            </div>
            <span className="proof-divider" />
            <div className="proof-item">
              <span className="proof-icon-wrap"><LockKeyhole size={15} /></span>
              <span className="proof-label">Clear Transaction Terms <br /><b>USD funding verification</b></span>
            </div>
          </motion.div>
        </motion.div>
        <motion.div className="hero-visual" initial={{ opacity: 0, x: 28 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: false, amount: "some" }} transition={{ duration: .8, ease, delay: .12 }}>
          <div className="orb orb-one" />
          <div className="orb orb-two" />
          <HeroOrchestrationVisual />
        </motion.div>
      </div>
      <motion.div className="container hero-bottom" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: "some" }} transition={{ duration: .7, delay: .35, ease }}>
        <span>USD → USDT CONVERSION</span>
        <div>
          <span><ArrowLeftRight /> Business Verification</span>
          <span><ArrowLeftRight /> USD Funding Review</span>
          <span><Globe2 /> USDT Wallet Delivery</span>
          <span><ShieldCheck /> Eligibility, funding and wallet checks apply</span>
        </div>
      </motion.div>
    </section>
  );
}

function Heading({ kicker, title, desc, center = false }) { return <Reveal className={'section-heading ' + (center ? 'center' : '')}><span className="section-kicker">{kicker}</span><h2>{title}</h2>{desc && <p>{desc}</p>}</Reveal> }


const assets = [
  ['USD', "USD Funding Source", "USD", 'usd', 'Operating', "Approved USD source"],
  ['USD_WIRE', "Funding Review", "Review", 'usd', 'Settlement', "Payment reference matched"],
  ['USDT', "USDT Delivery", "USDT", 'usdt', 'Liquidity', "Agreed wallet and network"],
  ['USD_WIRE', "Transaction Record", "Reference", 'usd', 'Settlement', "Delivery reference retained"]
];

function InstitutionalSettlementVisual() {
  const [activeTxn, setActiveTxn] = useState(0);
  const txns = [{ id: 'PROCESS OVERVIEW', from: 'Approved USD funding', to: 'USDT to approved wallet', time: 'funding and checks' }];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTxn(prev => (prev + 1) % txns.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const cur = txns[activeTxn];

  return (
    <div className="settlement-engine-visual-viewport">
      {/* Top telemetry status bar */}
      <div className="engine-visual-topbar">
        <div className="engine-rate-ticker">
          <span className="rate-dot" />
          <span>USD to USDT Conversion Flow</span>
        </div>
        <span className="engine-status-tag">
          <Zap size={11} strokeWidth={2.5} /> Funding Reconciliation
        </span>
      </div>

      {/* 3-node payment pipeline */}
      <div className="engine-flow-stage">
        {/* Node 1: Collection */}
        <div className="engine-node-card">
          <div className="engine-node-icon usdt-node">
            <Globe2 size={18} color="#ffffff" />
          </div>
          <span className="engine-node-tag">FUNDING</span>
          <b className="engine-node-title">USD Funding</b>
          <span className="engine-node-desc">Approved business payer</span>
          <span className="engine-node-badge">Per issued instructions</span>
        </div>

        {/* Bridge Arrow 1 */}
        <div className="engine-bridge-arrow">
          <span className="bridge-track" />
          <span className="bridge-action"><ArrowRight size={10} /> Process</span>
        </div>

        {/* Node 2: Clearing Engine */}
        <div className="engine-node-card hub-card">
          <div className="engine-node-icon hub-node">
            <Layers3 size={18} color="#ffffff" />
          </div>
          <span className="engine-node-tag">REVIEW</span>
          <b className="engine-node-title">Funds Reconciled</b>
          <span className="engine-node-desc">Required checks complete</span>
          <span className="engine-node-badge blue"><Zap size={9} strokeWidth={2.5} /> Before delivery</span>
        </div>

        {/* Bridge Arrow 2 */}
        <div className="engine-bridge-arrow">
          <span className="bridge-track" />
          <span className="bridge-action"><Check size={10} strokeWidth={2.5} /> Settle</span>
        </div>

        {/* Node 3: Bank Settlement */}
        <div className="engine-node-card">
          <div className="engine-node-icon bank-node">
            <Landmark size={18} color="#ffffff" />
          </div>
          <span className="engine-node-tag">DELIVERY</span>
          <b className="engine-node-title">USDT Delivery</b>
          <span className="engine-node-desc">Approved wallet &amp; network</span>
          <span className="engine-node-badge settled">USDT wallet transfer</span>
        </div>
      </div>

      {/* Live settled transaction ticker */}
      <div className="engine-activity-stream">
        <div className="engine-activity-left">
          <span className="engine-activity-dot" />
          <AnimatePresence mode="wait">
            <motion.span
              key={cur.id}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.2 }}
            >
              <b>{cur.id}</b>: {cur.from} → {cur.to}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="engine-activity-right">
          <Check size={11} strokeWidth={2.5} /> Subject to {cur.time}
        </div>
      </div>

      {/* Institutional pipeline footer */}
      <div className="engine-pipeline-footer">
        <span>● Delivery follows reconciled funds and completed checks</span>
        <span>Transaction-specific terms</span>
      </div>
    </div>
  );
}

function AccountsSection() {
  const [tab, setTab] = useState('All accounts');
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  const filteredAssets = assets.filter(a => tab === 'All accounts' || (tab === 'Operating' ? a[4] === 'Operating' : a[4] === 'Settlement'));

  return (
    <SectionMotion className="section-pad wallet-section" id="accounts">
      <div className="container">
        <Reveal y={18} delay={0.05}>
          <Link to="/solutions/forex-cfd-brokers" className="forex-quote-banner" aria-label="Buk Remittance for Forex & CFD Brokers">
            <div className="forex-banner-left">
              <div className="forex-brand">
                <span className="forex-badge-icon">
                  <Zap size={18} strokeWidth={2.4} />
                </span>
                <span className="forex-brand-name">Forex &amp; CFD</span>
              </div>
              <div className="forex-divider" />
              <div className="forex-copy">
                <h4>Buk Remittance for Forex &amp; CFD Brokers</h4>
                <p>Discuss USD-to-USDT treasury requirements for your forex business, subject to eligibility review.</p>
              </div>
            </div>
            <span className="forex-action">
              <span>Discuss USD to USDT</span>
              <ArrowRight size={15} />
            </span>
          </Link>
        </Reveal>

        <Heading
          kicker="ONE CLEAR CONVERSION DIRECTION"
          title="USD funding. USDT delivery."
          desc="Start with your USD amount and business purpose. Confirm the approved funding route and receiving wallet before sending funds."
        />

        <div className="wallet-layout">
          {/* Left Panel: Redesigned Treasury Reserves & Account Balances */}
          <Reveal className="wallet-panel" delay={0.05} direction="left">
            <div className="wallet-panel-head">
              <div>
                <span className="panel-label">YOUR CONVERSION WORKSPACE</span>
                <h3>Funding &amp; delivery overview</h3>
              </div>
              <div className="wallet-head-actions">
                <div className="wallet-reserves-badge">
                  <span className="dot" />
                  <span>Process overview</span>
                </div>
                <button
                  className="icon-button"
                  aria-label="Refresh balances"
                  onClick={handleRefresh}
                  title="Refresh live balances"
                >
                  <RefreshCw size={15} className={refreshing ? 'spin-anim' : ''} />
                </button>
              </div>
            </div>

            <div className="wallet-tabs" role="tablist">
              {['All accounts', 'Operating', 'Settlement'].map(t => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  className={tab === t ? 'selected' : ''}
                  onClick={() => setTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>

            <motion.div className="wallet-assets" layout>
              <AnimatePresence mode="popLayout">
                {filteredAssets.map(a => {
                  const IconComp = currencyIcons[a[0]] || UsFlag;
                  return (
                    <motion.div
                      className="wallet-asset"
                      key={`${a[0]}-${a[1]}`}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                    >
                      <span className={'asset-coin ' + a[3]}>
                        <IconComp size={28} />
                      </span>
                      <div className="wallet-asset-name">
                        <b>{a[1]}</b>
                        <small>{a[5] || `${a[4]} account`}</small>
                      </div>
                      <div className="wallet-value-col">
                        <b className="wallet-value">{a[2]}</b>
                        <span className="wallet-asset-tag">Subject to review</span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>

            <div className="wallet-panel-footer-note">
              <span className="live-dot-green" />
              <span>Process illustration · no live balances or transactions</span>
            </div>
          </Reveal>

          {/* Right Panel: Redesigned Settlement Engine Showcase with Pure Code Visual */}
          <Reveal className="wallet-showcase-panel" delay={0.15} direction="right">
            <div className="showcase-panel-head">
              <div className="showcase-head-badge">
                <span className="live-ping green" />
                <span className="panel-label">USD TO USDT PROCESS</span>
              </div>
              <span className="showcase-status-badge">
                <Zap size={12} strokeWidth={2.5} /> Reviewed before delivery
              </span>
            </div>

            <InstitutionalSettlementVisual />

            <div className="wallet-metrics-grid">
              <div className="wallet-metric-card">
                <span className="metric-label">Funding Currency</span>
                <b className="metric-val">USD</b>
                <span className="metric-sub">Approved funding route</span>
              </div>
              <div className="wallet-metric-card">
                <span className="metric-label">Delivery Asset</span>
                <b className="metric-val">USDT</b>
                <span className="metric-sub">Agreed receiving network</span>
              </div>
              <div className="wallet-metric-card">
                <span className="metric-label">Transaction Terms</span>
                <b className="metric-val">Reviewed</b>
                <span className="metric-sub">Confirmed before funding</span>
              </div>
            </div>

            <div className="wallet-showcase-footer">
              <Link className="btn btn-showcase-settle" to="/company/contact">
                <span>Discuss USD to USDT</span>
                <ArrowRight size={15} />
              </Link>
              <div className="wallet-security-note">
                <ShieldCheck size={14} />
                <span>Business, funding and receiving-wallet checks</span>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="wallet-footnotes">
          {[[Building2, "Fund Your Request in USD", "Use only the USD funding instructions issued for your approved transaction."], [Zap, "Confirm Your Funding Details", "Check your USD funding source, payment reference and USDT receiving wallet before proceeding."], [ShieldCheck, "Prepare for Verification", "Business identity, source of funds and wallet details are reviewed before processing."]].map(([I, t, d], idx) => <Reveal key={t} delay={0.1 + idx * 0.08} className="wallet-footnote-col"><div className="wallet-footnote-item"><span className="feature-icon"><I size={20} /></span><div className="footnote-copy"><b>{t}</b><p>{d}</p></div></div></Reveal>)}
        </div>
      </div>
    </SectionMotion>
  );
}

function Gateway() {
  const Icon = Smartphone;
  return (
    <SectionMotion className="section-pad gateway-section" id="products">
      <div id="developers" style={{ position: 'relative', top: '-90px' }} />
      <div className="container gateway-grid">
        <Reveal direction="left">
          <Heading kicker="USD → USDT CONVERSION" title="A focused gateway from USD to USDT" desc="Coordinate a USD-funded USDT request through a clear sequence, from business review to wallet delivery." />
          <ul className="feature-list">
            {["Submit your business details, USD amount and intended purpose.", "Confirm the USD funding instructions, payment reference and receiving wallet.", "Send USD from the approved source and allow funds to be reconciled.", "Receive USDT on the agreed network and retain the transaction reference."].map((t, i) => <motion.li key={t} initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: false, amount: "some" }} transition={{ duration: .5, delay: i * .1, ease }}><span><Check size={14} /></span>{t}</motion.li>)}
          </ul>
          <Link className="text-link" to="/company/contact">Explore the Funding Process <ArrowRight size={16} /></Link>
        </Reveal>
        <Reveal className="gateway-art" delay={0.15} direction="right">
          <div className="gateway-header"><div><span className="panel-label">CONVERSION REQUEST</span><b>Process illustration</b></div><span className="live-indicator">● Preview</span></div>
          <div className="flow-stage">
            <div className="flow-lines"><i /><i /><i /></div>
            <div className="flow-nodes">
              <div className="flow-node">
                <span><Icon size={18} /></span>
                <b>USD funding</b>
              </div>
              <div className="orchestration">
                <span className="orch-logo"><img src="/favicon.png" alt="Buk Remittance" className="orch-logo-img" /></span>
                <b>Reviewed<br />conversion</b>
                <small>USD → USDT</small>
                <span className="orch-check">✓</span>
              </div>
              <div className="flow-node"><span className="settle-mark"><Wallet size={17} /></span><b>Approved USDT wallet</b><small>Delivery destination</small></div>
            </div>
          </div>
          <div className="checkout-preview">
            <Logo />
            <div className="checkout-merchant"><span className="merchant-dot">N</span><span><b>Business conversion request</b><small>Request reference</small></span></div>
            <div className="checkout-amount"><small>USD funding amount</small><b>Your USD amount</b></div>
            <div className="checkout-pay"><Icon size={15} /><b>Review conversion requirements</b><ArrowRight size={14} /></div>
            <button className="pay-button" onClick={() => { window.location.href = '/company/contact#contact-form-section'; }}>Discuss a USD to USDT request <LockKeyhole size={13} /></button>
            <small className="checkout-foot">Process illustration · no funds are collected here</small>
          </div>
          <div className="gateway-api"><code>USD funding → review → USDT delivery</code><span>Integration scope confirmed individually</span></div>
        </Reveal>
      </div>
    </SectionMotion>
  );
}

function FiatPayoutsVisual() {
  return (
    <div className="fiat-visual-pro">
      <div className="pipeline-header">
        <div className="pipeline-title">
          <span className="live-ping" />
          <span>USD FUNDING CHECKPOINTS</span>
        </div>
        <span className="pipeline-latency"><Zap size={12} strokeWidth={2.5} /> Reviewed before delivery</span>
      </div>

      <div className="pipeline-lanes-layout">
        <div className="pipe-node source-node">
          <div className="node-icon-box"><Building2 size={20} /></div>
          <div className="node-text">
            <span className="node-tag">SOURCE</span>
            <b>Your Business</b>
            <small>Approved USD payer</small>
          </div>
          <span className="node-status-pill active"><Check size={11} strokeWidth={2.5} /> Ready</span>
        </div>

        <div className="pipe-center-stage">
          <svg className="pipe-svg-connector" viewBox="0 0 140 180" preserveAspectRatio="none">
            <defs>
              <linearGradient id="flowGrad" x1="0%" y1="0%" x2="USD" y2="0%">
                <stop offset="0%" stopColor="#2c6be4" stopOpacity="0.3" />
                <stop offset="60%" stopColor="#2c6be4" stopOpacity="0.85" />
                <stop offset="USD" stopColor="#28b982" stopOpacity="0.9" />
              </linearGradient>
            </defs>
            <path d="M 0 90 C 60 90, 70 30, 140 30" fill="none" stroke="url(#flowGrad)" strokeWidth="2" strokeDasharray="4 4" className="pipe-stream" />
            <path d="M 0 90 L 140 90" fill="none" stroke="url(#flowGrad)" strokeWidth="2" strokeDasharray="4 4" className="pipe-stream" />
            <path d="M 0 90 C 60 90, 70 150, 140 150" fill="none" stroke="url(#flowGrad)" strokeWidth="2" strokeDasharray="4 4" className="pipe-stream" />
          </svg>

          <div className="pipe-lanes">
            <div className="lane-item sepa">
              <span className="lane-flag-icon"><UsFlag size={20} /></span>
              <div className="lane-content">
                <b>USD Funding</b>
                <small>Issued funding instructions</small>
              </div>
              <span className="lane-badge">As agreed</span>
            </div>

            <div className="lane-item ach">
              <span className="lane-flag-icon"><UsFlag size={20} /></span>
              <div className="lane-content">
                <b>Funding Review</b>
                <small>Reference and payer matched</small>
              </div>
              <span className="lane-badge">Reviewed</span>
            </div>

            <div className="lane-item swift">
              <span className="lane-flag-icon"><EuFlag size={20} /></span>
              <div className="lane-content">
                <b>Wallet Verification</b>
                <small>Agreed USDT network</small>
              </div>
              <span className="lane-badge">Connected</span>
            </div>
          </div>
        </div>

        <div className="pipe-node dest-node">
          <div className="node-icon-box dest-icon"><Landmark size={20} /></div>
          <div className="node-text">
            <span className="node-tag">SETTLEMENT</span>
            <b>USDT Wallet</b>
            <div className="dest-flags-list">
              <UsFlag size={15} />
              <EuFlag size={15} />
              <GbFlag size={15} />
            </div>
          </div>
          <span className="node-status-pill settled"><Check size={11} strokeWidth={2.5} /> Delivery reference</span>
        </div>
      </div>

      <div className="pipeline-footer">
        <span>● Use only the instructions issued for your approved transaction</span>
        <span>Transaction-specific terms</span>
      </div>
    </div>
  );
}

function FxSettlementVisual() {
  return (
    <div className="crypto-visual-pro">
      <div className="pipeline-header">
        <div className="pipeline-title">
          <span className="live-ping green" />
          <span>USD TO USDT DELIVERY FLOW</span>
        </div>
        <span className="pipeline-latency"><Zap size={12} strokeWidth={2.5} /> Funding review</span>
      </div>

      <div className="crypto-pipeline-body">
        <div className="crypto-step-card">
          <span className="crypto-step-icon"><UsdtIcon size={30} /></span>
          <div className="crypto-step-info">
            <span className="node-tag">USD FUNDING</span>
            <b>Cleared USD Funds</b>
            <small>Approved funding route</small>
          </div>
          <span className="crypto-tag-pill">Payer and reference matched</span>
        </div>

        <div className="crypto-bridge-arrow">
          <span className="bridge-track" />
          <span className="bridge-action"><ArrowLeftRight size={13} /> Review</span>
        </div>

        <div className="crypto-step-card engine-card">
          <span className="crypto-step-icon engine-icon"><EngineIcon size={22} /></span>
          <div className="crypto-step-info">
            <span className="node-tag">CONVERSION REVIEW</span>
            <b>Funding Verified</b>
            <small>USD funds reconciled</small>
          </div>
          <span className="crypto-tag-pill rate">Checks complete</span>
        </div>

        <div className="crypto-bridge-arrow">
          <span className="bridge-track" />
          <span className="bridge-action"><Check size={13} /> Settle</span>
        </div>

        <div className="crypto-step-card bank-card">
          <span className="crypto-step-icon bank-icon"><Landmark size={24} /></span>
          <div className="crypto-step-info">
            <span className="node-tag">USDT WALLET</span>
            <b>USDT Wallet Delivery</b>
            <small>Approved address and network</small>
          </div>
          <span className="crypto-tag-pill settled">USDT wallet transfer</span>
        </div>
      </div>

      <div className="pipeline-footer">
        <span>● Timing depends on funding, checks and network conditions</span>
        <span>Delivery reference</span>
      </div>
    </div>
  );
}

function NetworkMapVisual() {
  return (
    <div className="network-visual-pro">
      <div className="network-map-stage">
        <svg viewBox="0 0 800 400" className="network-svg-map" aria-label="Global payment network architecture">
          <defs>
            <linearGradient id="landGradient" x1="0%" y1="0%" x2="USD" y2="USD">
              <stop offset="0%" stopColor="#eaf2fc" />
              <stop offset="USD" stopColor="#dbe8fa" />
            </linearGradient>

            <filter id="routeGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="packetGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <linearGradient id="corridorTransatlantic" x1="0%" y1="0%" x2="USD" y2="0%">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="USD" stopColor="#2563eb" />
            </linearGradient>

            <linearGradient id="corridorEurasian" x1="0%" y1="0%" x2="USD" y2="USD">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="45%" stopColor="#0ea5e9" />
              <stop offset="USD" stopColor="#10b981" />
            </linearGradient>

            <linearGradient id="corridorTranspacific" x1="0%" y1="0%" x2="USD" y2="USD">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="45%" stopColor="#2563eb" />
              <stop offset="USD" stopColor="#10b981" />
            </linearGradient>

            <linearGradient id="corridorAmericas" x1="0%" y1="0%" x2="50%" y2="USD">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="50%" stopColor="#60a5fa" />
              <stop offset="USD" stopColor="#2563eb" />
            </linearGradient>

            <linearGradient id="corridorSouthAtlantic" x1="USD" y1="0%" x2="0%" y2="USD">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="USD" stopColor="#2563eb" />
            </linearGradient>

            <pattern id="techDotGrid" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.85" fill="#94a3b8" opacity="0.22" />
            </pattern>
          </defs>

          {/* High-tech engineering dot grid texture */}
          <rect width="800" height="400" fill="url(#techDotGrid)" />

          {/* Graticule coordinate grid lines */}
          <g className="map-grid-lines" stroke="#e2e8f0" strokeWidth="0.8" strokeDasharray="3 4" opacity="0.65">
            <line x1="20" y1="100" x2="780" y2="100" />
            <line x1="20" y1="200" x2="780" y2="200" />
            <line x1="20" y1="300" x2="780" y2="300" />
            <ellipse cx="400" cy="200" rx="370" ry="160" fill="none" strokeWidth="0.6" opacity="0.4" />
            <text x="24" y="96" fill="#94a3b8" fontSize="7" fontFamily="monospace">45°N</text>
            <text x="24" y="196" fill="#94a3b8" fontSize="7" fontFamily="monospace">EQUATOR</text>
            <text x="24" y="296" fill="#94a3b8" fontSize="7" fontFamily="monospace">30°S</text>
          </g>

          {/* Real Cartographic World Landmass from Natural Earth GIS */}
          <path d={worldData.path} className="real-world-land" fill="url(#landGradient)" stroke="#c2d8f7" strokeWidth="1.2" />

          {/* Global Financial Rail Corridors */}
          <g className="corridor-tracks">
            {/* 1. Transatlantic Corridor */}
            <path d="M 271 108 C 305 45, 375 45, 407 85" fill="none" stroke="#38bdf8" strokeWidth="3" opacity="0.18" filter="url(#routeGlow)" />
            <path d="M 271 108 C 305 45, 375 45, 407 85" fill="none" stroke="#bfdbfe" strokeWidth="1" strokeDasharray="3 4" opacity="0.5" />
            <path d="M 271 108 C 305 45, 375 45, 407 85" fill="none" stroke="url(#corridorTransatlantic)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 13" className="corridor-stream" />

            {/* 2. Eurasian Clearing Rail */}
            <path d="M 407 85 C 465 95, 540 140, 597 194" fill="none" stroke="#38bdf8" strokeWidth="3" opacity="0.18" filter="url(#routeGlow)" />
            <path d="M 407 85 C 465 95, 540 140, 597 194" fill="none" stroke="#bfdbfe" strokeWidth="1" strokeDasharray="3 4" opacity="0.5" />
            <path d="M 407 85 C 465 95, 540 140, 597 194" fill="none" stroke="url(#corridorEurasian)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 13" className="corridor-stream" />

            {/* 3. Trans-Pacific Global Backbone */}
            <path d="M 271 108 C 330 15, 520 70, 597 194" fill="none" stroke="#38bdf8" strokeWidth="2.5" opacity="0.15" filter="url(#routeGlow)" />
            <path d="M 271 108 C 330 15, 520 70, 597 194" fill="none" stroke="#bfdbfe" strokeWidth="0.9" strokeDasharray="3 4" opacity="0.45" />
            <path d="M 271 108 C 330 15, 520 70, 597 194" fill="none" stroke="url(#corridorTranspacific)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 12" className="corridor-stream" />

            {/* 4. Pan-Americas Rail */}
            <path d="M 271 108 C 280 155, 305 205, 314 249" fill="none" stroke="#38bdf8" strokeWidth="2.8" opacity="0.18" filter="url(#routeGlow)" />
            <path d="M 271 108 C 280 155, 305 205, 314 249" fill="none" stroke="#bfdbfe" strokeWidth="1" strokeDasharray="3 4" opacity="0.5" />
            <path d="M 271 108 C 280 155, 305 205, 314 249" fill="none" stroke="url(#corridorAmericas)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 13" className="corridor-stream" />

            {/* 5. Trans-South-Atlantic Rail */}
            <path d="M 407 85 C 385 150, 345 205, 314 249" fill="none" stroke="#38bdf8" strokeWidth="2.5" opacity="0.15" filter="url(#routeGlow)" />
            <path d="M 407 85 C 385 150, 345 205, 314 249" fill="none" stroke="#bfdbfe" strokeWidth="0.9" strokeDasharray="3 4" opacity="0.45" />
            <path d="M 407 85 C 385 150, 345 205, 314 249" fill="none" stroke="url(#corridorSouthAtlantic)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 12" className="corridor-stream" />

            {/* Radiant Photon Pulse Comets */}
            <g className="photon-packet">
              <circle cx="0" cy="0" r="7" fill="#38bdf8" opacity="0.4" filter="url(#packetGlow)">
                <animateMotion dur="3.6s" repeatCount="indefinite" path="M 271 108 C 305 45, 375 45, 407 85" />
              </circle>
              <circle cx="0" cy="0" r="3.2" fill="#2563eb">
                <animateMotion dur="3.6s" repeatCount="indefinite" path="M 271 108 C 305 45, 375 45, 407 85" />
              </circle>
              <circle cx="0" cy="0" r="1.5" fill="#ffffff">
                <animateMotion dur="3.6s" repeatCount="indefinite" path="M 271 108 C 305 45, 375 45, 407 85" />
              </circle>
            </g>

            <g className="photon-packet">
              <circle cx="0" cy="0" r="7" fill="#34d399" opacity="0.4" filter="url(#packetGlow)">
                <animateMotion dur="4.8s" repeatCount="indefinite" path="M 407 85 C 465 95, 540 140, 597 194" />
              </circle>
              <circle cx="0" cy="0" r="3.2" fill="#10b981">
                <animateMotion dur="4.8s" repeatCount="indefinite" path="M 407 85 C 465 95, 540 140, 597 194" />
              </circle>
              <circle cx="0" cy="0" r="1.5" fill="#ffffff">
                <animateMotion dur="4.8s" repeatCount="indefinite" path="M 407 85 C 465 95, 540 140, 597 194" />
              </circle>
            </g>

            <g className="photon-packet">
              <circle cx="0" cy="0" r="6" fill="#06b6d4" opacity="0.4" filter="url(#packetGlow)">
                <animateMotion dur="5.5s" repeatCount="indefinite" path="M 271 108 C 330 15, 520 70, 597 194" />
              </circle>
              <circle cx="0" cy="0" r="3" fill="#0284c7">
                <animateMotion dur="5.5s" repeatCount="indefinite" path="M 271 108 C 330 15, 520 70, 597 194" />
              </circle>
              <circle cx="0" cy="0" r="1.4" fill="#ffffff">
                <animateMotion dur="5.5s" repeatCount="indefinite" path="M 271 108 C 330 15, 520 70, 597 194" />
              </circle>
            </g>

            <g className="photon-packet">
              <circle cx="0" cy="0" r="6.5" fill="#38bdf8" opacity="0.4" filter="url(#packetGlow)">
                <animateMotion dur="4.2s" repeatCount="indefinite" path="M 271 108 C 280 155, 305 205, 314 249" />
              </circle>
              <circle cx="0" cy="0" r="3" fill="#2563eb">
                <animateMotion dur="4.2s" repeatCount="indefinite" path="M 271 108 C 280 155, 305 205, 314 249" />
              </circle>
              <circle cx="0" cy="0" r="1.4" fill="#ffffff">
                <animateMotion dur="4.2s" repeatCount="indefinite" path="M 271 108 C 280 155, 305 205, 314 249" />
              </circle>
            </g>
          </g>

          {/* Regional Financial Hub Pins & Radar Waves at GIS Coordinates */}
          <g className="hub-marker" transform="translate(271, 108)">
            <circle cx="0" cy="0" r="18" fill="none" stroke="#2563eb" strokeWidth="1.2" className="pulse-wave" />
            <circle cx="0" cy="0" r="9" fill="rgba(37, 99, 235, 0.18)" />
            <circle cx="0" cy="0" r="4.8" fill="#2563eb" stroke="#ffffff" strokeWidth="2" filter="url(#routeGlow)" />
            <circle cx="0" cy="0" r="1.8" fill="#ffffff" />
          </g>

          <g className="hub-marker" transform="translate(407, 85)">
            <circle cx="0" cy="0" r="18" fill="none" stroke="#2563eb" strokeWidth="1.2" className="pulse-wave" />
            <circle cx="0" cy="0" r="9" fill="rgba(37, 99, 235, 0.18)" />
            <circle cx="0" cy="0" r="4.8" fill="#2563eb" stroke="#ffffff" strokeWidth="2" filter="url(#routeGlow)" />
            <circle cx="0" cy="0" r="1.8" fill="#ffffff" />
          </g>

          <g className="hub-marker" transform="translate(597, 194)">
            <circle cx="0" cy="0" r="18" fill="none" stroke="#16a34a" strokeWidth="1.2" className="pulse-wave" />
            <circle cx="0" cy="0" r="9" fill="rgba(22, 163, 74, 0.2)" />
            <circle cx="0" cy="0" r="4.8" fill="#16a34a" stroke="#ffffff" strokeWidth="2" filter="url(#routeGlow)" />
            <circle cx="0" cy="0" r="1.8" fill="#ffffff" />
          </g>

          <g className="hub-marker" transform="translate(314, 249)">
            <circle cx="0" cy="0" r="15" fill="none" stroke="#2563eb" strokeWidth="1.2" className="pulse-wave" />
            <circle cx="0" cy="0" r="8" fill="rgba(37, 99, 235, 0.16)" />
            <circle cx="0" cy="0" r="4.2" fill="#2563eb" stroke="#ffffff" strokeWidth="1.8" filter="url(#routeGlow)" />
            <circle cx="0" cy="0" r="1.6" fill="#ffffff" />
          </g>
        </svg>

        {/* High-Fidelity Glassmorphic Floating Badges */}
        <div className="network-chips-wrapper">
          <div className="network-floating-chip chip-na">
            <Landmark size={18} />
            <div className="chip-meta">
              <b>Approved wallet &amp; network</b>
              <small>Approved USD funding route</small>
            </div>
            <span className="chip-status-dot" />
          </div>

          <div className="network-floating-chip chip-eu">
            <Globe2 size={18} />
            <div className="chip-meta">
              <b>Funding Reconciliation</b>
              <small>Funds matched to your request</small>
            </div>
            <span className="chip-status-dot" />
          </div>

          <div className="network-floating-chip chip-apac">
            <ShieldCheck size={18} />
            <div className="chip-meta">
              <b>USDT Receiving Network</b>
              <small>Network confirmed before funding</small>
            </div>
            <span className="chip-status-dot" />
          </div>

          <div className="network-floating-chip chip-uk">
            <Landmark size={18} />
            <div className="chip-meta">
              <b>Wallet Delivery</b>
              <small>Transaction reference retained</small>
            </div>
            <span className="chip-status-dot green" />
          </div>
        </div>
      </div>

      <div className="network-telemetry-hud">
        <div className="telemetry-item">
          <span className="telemetry-dot live" />
          <span><b>USD</b> Funding currency</span>
        </div>
        <div className="telemetry-divider" />
        <div className="telemetry-item">
          <span className="telemetry-dot" />
          <span><b>USDT</b> Delivery asset</span>
        </div>
        <div className="telemetry-divider" />
        <div className="telemetry-item">
          <span className="telemetry-dot" />
          <span><b>Agreed</b> Receiving network</span>
        </div>
        <div className="telemetry-divider" />
        <div className="telemetry-item">
          <span className="telemetry-dot lock" />
          <span>Wallet details verified before delivery</span>
        </div>
      </div>
    </div>
  );
}

function Settlement() {
  return (
    <SectionMotion className="section-pad settlement-section" id="settlement">
      <div className="container">
        <Heading center kicker="A CLEAR BUSINESS PROCESS" title="From your USD funding to your USDT wallet" desc="Each request follows agreed terms. Processing depends on eligibility, cleared USD funds, verification and the receiving network." />
        <div className="settlement-cards">
          <Reveal className="settle-card" delay={0.05} direction="left">
            <div className="settle-card-copy">
              <span className="section-kicker">01 / USD FUNDING</span>
              <h3>Prepare Your USD Funding</h3>
              <p>Receive transaction-specific funding instructions after review. Use the approved payer details and payment reference.</p>
              <Link className="text-link" to="/company/contact">Explore Business Onboarding <ArrowRight size={15} /></Link>
            </div>
            <FiatPayoutsVisual />
          </Reveal>
          <Reveal className="settle-card" delay={0.15} direction="right">
            <div className="settle-card-copy">
              <span className="section-kicker">02 / USDT DELIVERY</span>
              <h3>Receive USDT on the Agreed Network</h3>
              <p>After funds are reconciled and required checks are complete, USDT is delivered to the approved wallet under the accepted terms.</p>
              <Link className="text-link" to="/company/contact">Explore USD to USDT <ArrowRight size={15} /></Link>
            </div>
            <FxSettlementVisual />
          </Reveal>
        </div>
        <Reveal className="network-strip" delay={0.1}>
          <div className="network-text">
            <span className="section-kicker">FUNDING AND DELIVERY</span>
            <h3>A focused route from<br />USD funding to USDT.</h3>
            <p>Agree the funding route, receiving network and transaction terms with our team before sending funds.</p>
            <Link to="/company/contact" className="text-link">Consult our team <ArrowRight size={15} /></Link>
          </div>
          <div className="network-visual">
            <NetworkMapVisual />
          </div>
        </Reveal>
      </div>
    </SectionMotion>
  );
}

const industries = [
  {
    id: 'forex',
    title: "Forex brokerage remittance",
    desc: "Support your forex brokerage remittance requirements with USDT funding and USD settlement to the approved destination.",
    icon: BarChart3,
    badgeIcon: Zap,
    tag: "BUSINESS TREASURY",
    badge: "Reviewed use case",
    href: '/solutions/forex-cfd-brokers',
    spanClass: 'bento-span-7',
    features: ["USDT funding", "USD settlement review", "Agreed terms"]
  },
  {
    id: 'plugin',
    title: 'Plugin development',
    desc: "Connect your platform with remittance or gateway references through a scoped development enquiry.",
    icon: Puzzle,
    badgeIcon: Code,
    tag: 'CUSTOM CONNECTORS',
    badge: "Scoped development",
    href: '/solutions/plugin-development',
    spanClass: 'bento-span-5',
    features: ["Reference mapping", "Agreed requirements", "Testing before release"]
  },
  {
    id: 'ecommerce',
    title: "Ecommerce businesses",
    desc: "Discuss global payment gateway requirements for your ecommerce business, with USD funding and USDT delivery.",
    icon: ShoppingBag,
    badgeIcon: ShieldCheck,
    tag: "BUSINESS FUNDING",
    badge: "Case-by-case review",
    href: '/solutions/e-commerce',
    spanClass: 'bento-span-5',
    features: ["Business verification", "USD funding checks", "USDT delivery records"]
  },
  {
    id: 'gaming',
    title: "Gaming businesses",
    desc: "Review your gaming business payment needs, jurisdiction and eligibility for the global payment gateway.",
    icon: Gamepad2,
    badgeIcon: Zap,
    tag: "ELIGIBILITY REVIEW",
    badge: "Jurisdiction review",
    href: '/solutions/gaming-igaming',
    spanClass: 'bento-span-7',
    features: ["Corporate use case", "Funding traceability", "Wallet review"]
  },
  {
    id: 'card', title: 'Card solution',
    desc: 'Discuss card-related requirements within your wider business payment plans. Availability and scope are reviewed individually.',
    icon: CreditCard, badgeIcon: ShieldCheck, tag: 'BUSINESS REQUIREMENTS', badge: 'Scope review',
    href: '/solutions/card-solution', spanClass: 'bento-span-4',
    features: ['Business use case', 'Funding route review', 'Agreed service scope']
  },
  {
    id: 'forex-servers', title: 'Forex dedicated servers',
    desc: 'Plan dedicated server requirements for your forex platform, CRM or related systems under a separately agreed technical scope.',
    icon: Server, badgeIcon: Network, tag: 'FOREX INFRASTRUCTURE', badge: 'Technical assessment',
    href: '/solutions/forex-dedicated-servers', spanClass: 'bento-span-4',
    features: ['Platform requirements', 'Hosting environment', 'Support responsibilities']
  },
  {
    id: 'forex-crm', title: 'Forex CRM',
    desc: 'Connect remittance and gateway references with your forex CRM through an individually agreed integration.',
    icon: PanelsTopLeft, badgeIcon: Code, tag: 'CONNECTED WORKFLOWS', badge: 'Integration review',
    href: '/solutions/forex-crm', spanClass: 'bento-span-4',
    features: ['Reference mapping', 'Funding records', 'Delivery tracking']
  }
];

function Industries() {
  return (
    <SectionMotion className="section-pad industries-section" id="solutions">
      <div className="container">
        <Heading
          kicker="BUSINESS USE CASES"
          title="Payment solutions for your business world"
          desc="Explore brokerage remittance, the global payment gateway and the technical connections around your business. Eligibility and related requirements are reviewed individually."
        />
        <div className="industry-bento-grid">
          {industries.map((item, n) => {
            const Icon = item.icon;
            const BadgeIcon = item.badgeIcon || Zap;
            return (
              <Reveal key={item.title} delay={n * 0.08} y={30} className={`bento-item ${item.spanClass}`}>
                <Link className="industry-card bento-card bento-theme-card" to={item.href}>
                  {/* Decorative background watermark */}
                  <div className="bento-watermark" aria-hidden="true">
                    <Icon size={180} strokeWidth={0.8} />
                  </div>

                  <div className="bento-card-inner">
                    <div className="bento-top-row">
                      <div className="bento-top-left">
                        <span className="industry-icon">
                          <Icon size={22} strokeWidth={2.2} />
                        </span>
                        <div className="bento-tags-wrap">
                          <span className="bento-tag">{item.tag}</span>
                        </div>
                      </div>
                      <span className="industry-arrow" aria-label="Explore solution">
                        <ArrowUpRight size={18} />
                      </span>
                    </div>

                    <div className="bento-body">
                      <h3>{item.title}</h3>
                      <p>{item.desc}</p>
                    </div>

                    {/* Text and Icon Highlight (No inside box) */}
                    <div className="bento-highlight-row">
                      <span className="bento-highlight-pill">
                        <BadgeIcon size={13} className="bento-highlight-icon" />
                        <span>{item.badge}</span>
                      </span>
                    </div>

                    <div className="bento-features-row">
                      {item.features.map((f, i) => (
                        <span key={i} className="bento-pill">
                          <Check size={11} strokeWidth={3} className="bento-check" />
                          <span>{f}</span>
                        </span>
                      ))}
                    </div>

                    <div className="bento-footer">
                      <span className="industry-more">
                        Discover sector solutions <ArrowRight size={15} />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </SectionMotion>
  );
}

function Trust() {
  return (
    <SectionMotion className="section-pad trust-section" id="trust">
      <div className="container">
        <Heading center kicker="SECURITY & GOVERNANCE" title="Clarity at every stage of your request" desc="Understand what is required before funding, how funding is verified and where your USDT will be delivered." />
        <div className="trust-grid">
          <Reveal className="trust-card trust-intro" delay={0.05} direction="left">
            <span className="trust-big-icon"><ShieldCheck /></span>
            <span className="section-kicker">COMPLIANCE</span>
            <h3>Business Verification</h3>
            <p>Provide the business identity, ownership and funding information requested during onboarding.</p>
            {/* <a href="#legal-details" className="text-link">View regulatory details <ArrowRight size={15} /></a> */}
          </Reveal>
          <Reveal className="trust-card" delay={0.15}>
            <span className="trust-card-icon"><FileText /></span>
            <span className="section-kicker">TRANSACTION TERMS</span>
            <h3>Review Before Funding</h3>
            <p>Confirm your funding details, receiving wallet and expected delivery conditions before proceeding.</p>
            <small>Rates and processing conditions are confirmed per request.</small>
          </Reveal>
          <Reveal className="trust-card" delay={0.25} direction="right">
            <span className="trust-card-icon"><Landmark /></span>
            <span className="section-kicker">WALLET DELIVERY</span>
            <h3>Confirm Wallet &amp; Network</h3>
            <p>Check the receiving address and agreed network carefully. Incorrect details can result in loss of funds.</p>
            <small>Network availability is confirmed before funding.</small>
          </Reveal>
        </div>
      </div>
    </SectionMotion>
  );
}

function ContactForm() {
  const [state, S] = useState('idle'), [errors, E] = useState({});
  async function submit(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)), err = {};
    ['first', 'last', 'email', 'website', 'company', 'help'].forEach(k => { if (!d[k]) err[k] = 'Please complete this field.' });
    if (!d.consent) err.consent = 'Please agree to be contacted.';
    if (d.email && !/^\S+@\S+\.\S+$/.test(d.email)) err.email = 'Enter a valid work email.';
    if (d.website && !/^https?:\/\//i.test(d.website)) err.website = 'Include https:// in your website.';
    E(err);
    if (Object.keys(err).length) return;
    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;
    if (!endpoint) { S('fallback'); return }
    S('loading');
    try {
      let r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      if (!r.ok) throw 0;
      S('success');
      e.currentTarget.reset();
    } catch {
      S('failure');
    }
  }
  const field = (name, label, placeholder, type = 'text', required = true) => (
    <div className="form-field">
      <label htmlFor={name} className="field-label">
        {label} {required && <span className="field-req">*</span>}
      </label>
      <input id={name} name={name} type={type} placeholder={placeholder} aria-invalid={!!errors[name]} />
      {errors[name] && <small className="field-error">{errors[name]}</small>}
    </div>
  );
  const select = (name, label, opts) => (
    <div className="form-field">
      <label htmlFor={name} className="field-label">
        {label} <span className="field-req">*</span>
      </label>
      <select id={name} name={name} defaultValue="" aria-invalid={!!errors[name]}>
        <option value="" disabled>Select an option</option>
        {opts.map(x => <option key={x}>{x}</option>)}
      </select>
      {errors[name] && <small className="field-error">{errors[name]}</small>}
    </div>
  );
  return (
    <form className="contact-form" id="contact-form" onSubmit={submit} noValidate>
      <div className="form-heading"><span className="section-kicker">LET'S CONNECT</span><h3>Tell us about your payment requirements</h3><p>Tell us about your business and whether you need brokerage remittance, the payment gateway or related technical support.</p></div>
      <div className="form-row">{field('first', 'First name', 'Jane')}{field('last', 'Last name', 'Smith')}</div>
      {field('email', 'Work email', 'jane@company.com', 'email')}
      {field('website', 'Website', 'https://company.com', 'url')}
      <div className="form-row">{select('company', 'Describe your company', ['Forex Trading Business', 'Ecommerce', 'Gaming', 'Other'])}{select('help', 'How can we help?', ['Brokerage remittance — USDT to USD', 'Payment gateway — USD to USDT', 'Business onboarding', 'Forex dedicated servers', 'Forex CRM', 'Plugin development', 'API & integration', 'Card solution enquiry', 'Other'])}</div>

      <div className="form-row">{field('usdAmount', 'Indicative funding amount', 'Amount and currency, if known', 'text', false)}{field('network', 'Preferred network', 'If relevant to your request', 'text', false)}</div>
      <div className="form-field"><label className="field-label" htmlFor="purpose-home">Business purpose</label><textarea id="purpose-home" name="purpose" rows="3" placeholder="Tell us about your remittance, payment or technical requirements." /><small className="purpose-hint">Do not include bank credentials or wallet private keys.</small></div>
      <label className="consent" htmlFor="consent-checkbox">
        <input id="consent-checkbox" type="checkbox" name="consent" />
        <span className="consent-text">I agree to be contacted about my inquiry.</span>
      </label>
      {errors.consent && <small className="field-error" role="alert">{errors.consent}</small>}
      {state === 'fallback' && <div className="form-alert" role="status">Please email <a href="mailto:support@bukremittance.com">support@bukremittance.com</a> to send your enquiry. No request has been submitted through this form.</div>}
      {state === 'success' && <div className="form-alert success-alert" role="status">Thanks — your inquiry has been submitted.</div>}
      {state === 'failure' && <div className="form-alert error-alert" role="alert">We couldn't submit this. Please try again or email support@bukremittance.com.</div>}
      <button className="btn submit-btn" disabled={state === 'loading'}>{state === 'loading' ? 'Sending…' : 'Submit inquiry'}<ArrowRight size={16} /></button>
      <small className="privacy-note">Your information is confidential and will only be used to respond to your inquiry.</small>
    </form>
  );
}

function Contact() {
  const reduce = useReducedMotion();
  return (
    <SectionMotion className="section-pad contact-section" id="contact">
      <div className="container contact-layout">
        <Reveal className="contact-intro" direction="left">
          <Heading kicker="START THE CONVERSATION" title="Let’s plan your next payment solution" desc="Share your business context, preferred service and funding direction. Our team will explain the review process and the next steps." />


          <div className="contact-trust-points">
            <span><span className="trust-check-icon"><Check size={13} strokeWidth={2.5} /></span> Business onboarding guidance</span>
            <span><span className="trust-check-icon"><Check size={13} strokeWidth={2.5} /></span> A clear service pathway</span>
            <span><span className="trust-check-icon"><Check size={13} strokeWidth={2.5} /></span> Funding and receiving details explained</span>
          </div>

          <div className="contact-support-card">
            <div className="support-card-head">
              <span className="support-badge-icon"><Headphones size={22} /></span>
              <div>
                <span className="support-tag">EXPERT GUIDANCE</span>
                <h4>Questions before funding?</h4>
              </div>
            </div>
            <p className="support-card-desc">Ask about business onboarding, brokerage remittance, gateway requirements and transaction records.</p>
            <div className="support-card-action">
              <a href="mailto:support@bukremittance.com" className="support-email-link">
                support@bukremittance.com <ArrowRight size={15} />
              </a>
              <span className="support-sla"><Zap size={13} strokeWidth={2.4} /> Contact our business support team</span>
            </div>
          </div>
        </Reveal>


        <Reveal className="form-wrap" delay={0.15} direction="up">
          <ContactForm />
        </Reveal>
      </div>
    </SectionMotion>
  );
}


// function Assistance() {
//   return (
//     <SectionMotion className="section-pad assist-section">
//       <div className="container">
//         <Heading center kicker="DIRECT SUPPORT" title="How our team can assist you" desc="Connect with our payment specialists to set up your payment gateway integration." />
//         <div className="assist-grid">
//           {[[MoveUpRight, 'Sales Inquiries', 'Discuss gateway integration, volume pricing, and settlement timelines.', 'Speak with sales'], [Headphones, 'Technical Support', 'Access API documentation, webhook setup guides, and sandbox tools.', 'Browse Help Center'], [Network, 'Partnerships', 'Partner with Buk Remittance to embed crypto-fiat settlement into your platform.', 'Become a partner']].map(([I, t, d, l], n) => (
//             <Reveal className="assist-card" key={t} delay={n * 0.1} y={32}>
//               <span className="assist-icon"><I /></span>
//               <h3>{t}</h3>
//               <p>{d}</p>
//               <Link className="text-link" to="/company/contact">{l} <ArrowRight size={15} /></Link>
//             </Reveal>
//           ))}
//         </div>
//       </div>
//     </SectionMotion>
//   );
// }

function FinalCTA() {
  const reduce = useReducedMotion();
  return (
    <SectionMotion className="final-section">
      <div className="container">
        <Reveal className="final-card" y={40}>
          <div className="final-copy">
            <span className="section-kicker light-kicker">GET STARTED</span>
            <h2>Move from USD<br />to USDT with clarity</h2>
            <p>Start with a business review. Confirm the funding instructions and receiving wallet before sending USD for delivery as USDT.</p>
            <div className="final-actions">
              <Button kind="white" href="/contact#contact-form-section">Get Started</Button>
              <Button kind="ghost" href="/contact#contact-form-section">Contact Sales</Button>
            </div>
            <small>Availability and processing are subject to eligibility, verification and transaction-specific terms.</small>
          </div>
          <div className="final-mock">
            <div className="final-mock-stage">
              <motion.div
                className="dash-levitate-wrap"
                animate={reduce ? {} : { y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Dashboard compact />
              </motion.div>
              <motion.div
                className="phone-mock"
                animate={reduce ? {} : { y: [0, -8, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <span className="phone-notch" />
                <div className="phone-screen-content">
                  <span className="phone-logo">
                    <img src="/favicon.png" alt="Buk Remittance" className="phone-logo-img" />
                  </span>
                  <small className="phone-kicker">USDT DELIVERY</small>
                  <span className="phone-check">
                    <Check size={16} strokeWidth={2.8} />
                  </span>
                  <b>Wallet delivery record</b>
                  <strong>USDT</strong>
                  <small className="phone-curr">Transaction reference provided</small>

                  <div className="phone-receipt-details">
                    <div className="phone-receipt-row">
                      <span>Source</span>
                      <b>USD-funded conversion</b>
                    </div>
                    <div className="phone-receipt-row">
                      <span>Account</span>
                      <b>Approved receiving wallet</b>
                    </div>
                    <div className="phone-receipt-row">
                      <span>Fee</span>
                      <b className="fee-free">Contact our team</b>
                    </div>
                  </div>
                </div>
                <span className="phone-home-indicator" />
              </motion.div>
            </div>
          </div>
          <div className="final-glow" />
        </Reveal>
      </div>
    </SectionMotion>
  );
}

const legal = `UAB Buk Remittance is a company registered in Lithuania under company code 306661164, with its registered office at A. Goštauto g. 8-224, LT-01108 Vilnius, Lithuania. UAB Buk Remittance is registered with the National Bank of Belgium as an EMI agent and facilitates access to fiat payment account and Virtual IBAN services provided by a licensed electronic money institution. UAB Buk Remittance does not provide crypto-asset services.\n\nBuk Remittance Canada Inc. is a company incorporated in British Columbia, Canada under incorporation number BC1532946, with its registered office at 300-1095 McKenzie Avenue, Victoria, BC V8P 2L5, Canada. Buk Remittance Canada Inc. is registered with FINTRAC as a Money Services Business under registration number C100001150 for Foreign Exchange activities.\n\nServices are provided by different Buk Remittance group entities depending on the customer's location and the nature of the services. Certain services may not be available in all jurisdictions.\n\nBuk Remittance's regulated products/services are provided in partnership with Equals Money Plc. Equals Money Plc is authorised as a Payment Institution by the Financial Conduct Authority (FCA) with Firm Reference Number (FRN) 488396. Company registered in England & Wales No. 05539698. Registered Office: 3rd Floor, Vintners' Place, 68 Upper Thames St, London, EC4V 3BJ.`;
function Footer() {
  return (
    <footer className="footer" id="legal">
      <div className="container">
        <Reveal className="footer-main">
          <div className="footer-brand-col">
            <Logo />
            <p>
              Buk Remittance — Global payment solutions, with USDT-to-USD remittance for forex brokerages and a USD-to-USDT business payment gateway.
            </p>
            <a className="footer-email" href="mailto:support@bukremittance.com">
              support@bukremittance.com <ArrowUpRight size={14} />
            </a>
          </div>

          {Object.keys(menus).map((key) => (
            <div className="footer-nav-col" key={key}>
              <b>{key}</b>
              {menus[key].map(({ title, href }) =>
                href.startsWith('/') ? (
                  <Link key={title} to={href}>
                    {title}
                  </Link>
                ) : (
                  <a key={title} href={href}>
                    {title}
                  </a>
                )
              )}
              {key === 'Company' && (
                <>
                  <a href="#legal-details">Legal &amp; Privacy</a>
                  <button
                    type="button"
                    onClick={() => document.querySelector('#cookie-dialog').showModal()}
                  >
                    Cookie Preferences
                  </button>
                </>
              )}
            </div>
          ))}
        </Reveal>

        <Reveal className="legal-copy" id="legal-details" delay={0.1}>
          <span className="section-kicker">IMPORTANT LEGAL INFORMATION</span>
          {legal.split('\n\n').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </Reveal>

        <div className="footer-bottom">
          <span>Copyright © {new Date().getFullYear()} Buk Remittance. All rights reserved.</span>
          <span>
            <a href="#legal-details">Privacy</a>
            <a href="#legal-details">Terms</a>
            <button
              className="footer-cookie"
              onClick={() => document.querySelector('#cookie-dialog').showModal()}
            >
              Cookies
            </button>
          </span>
        </div>
      </div>

      <dialog id="cookie-dialog" className="cookie-dialog">
        <form method="dialog">
          <button className="cookie-close">×</button>
        </form>
        <span className="feature-icon"><LockKeyhole /></span>
        <h3>Cookie preferences</h3>
        <p>This platform does not track personal analytics or advertising cookies. Necessary settings are stored locally in your browser.</p>
        <form method="dialog">
          <button className="btn">Understood <Check size={15} /></button>
        </form>
      </dialog>
    </footer>
  );
}
function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  React.useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollHeight > 0 ? currentScroll / scrollHeight : 0;
      setScrollProgress(Math.min(Math.max(progress, 0), 1));
      setVisible(currentScroll > 240);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - scrollProgress * circumference;

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          className="scroll-to-top-btn"
          onClick={scrollToTop}
          initial={{ opacity: 0, scale: 0.6, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 16 }}
          whileHover={{ scale: 1.08, y: -3 }}
          whileTap={{ scale: 0.92 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          aria-label="Scroll back to top"
          title="Scroll back to top"
        >
          <svg className="scroll-progress-ring" viewBox="0 0 48 48" aria-hidden="true">
            <circle
              className="scroll-progress-track"
              cx="24"
              cy="24"
              r={radius}
              strokeWidth="2.5"
            />
            <circle
              className="scroll-progress-fill"
              cx="24"
              cy="24"
              r={radius}
              strokeWidth="2.5"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <span className="scroll-icon-wrap">
            <ArrowUp size={20} strokeWidth={2.4} />
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

function ScrollToTopOnRoute() {
  const { pathname, hash } = useLocation();

  React.useEffect(() => {
    if (hash) {
      const targetId = hash.replace(/^#/, '');
      const scrollToTarget = () => {
        const el = document.getElementById(targetId) || document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return true;
        }
        return false;
      };

      if (!scrollToTarget()) {
        const t1 = setTimeout(scrollToTarget, 60);
        const t2 = setTimeout(scrollToTarget, 180);
        const t3 = setTimeout(scrollToTarget, 400);
        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
          clearTimeout(t3);
        };
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function HomeFaq(){return <SectionMotion className="section-pad"><div className="container"><Heading center kicker="USD TO USDT · FREQUENT QUESTIONS" title="Understand the process before funding." desc="Confirm your transaction details with our team before sending USD."/><div className="trust-grid">{[['What does Buk Remittance focus on?','Business requests to fund in USD and receive USDT in an approved wallet. Related solution enquiries are reviewed individually.'],['How is my USDT amount determined?','The USDT amount depends on the applicable conversion rate and fees. Contact our team for the details relevant to your transaction.'],['Which wallet and network should I use?','Confirm availability with our team. Verify the receiving address and agreed network before proceeding; incorrect details can result in loss of funds.']].map(([q,a])=><article className="trust-card" key={q}><h3>{q}</h3><p>{a}</p></article>)}</div></div></SectionMotion>}
function HomePage(){return <GlobalHome solutions={<Industries/>} contact={<Contact/>}/>;}

function SiteLayout({children}){const {pathname}=useLocation();const auth=/^\/(login|register|verify-email|account-setup|forgot-password)(\/|$)|^\/crm(\/|$)/.test(pathname);return auth?<>{children}</>:<><Navbar/>{children}<CrmFooterCta/><Footer/><ScrollToTop/></>;}
function App() {
  React.useEffect(() => {
    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href) return;

      if (href.includes('#contact-form-section') || href === '#contact-form') {
        const target = document.getElementById('contact-form-section') || document.getElementById('contact-form');
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          if (window.history.pushState) {
            window.history.pushState(null, '', href.startsWith('/') ? href : `/contact#contact-form-section`);
          }
          return;
        }
      }

      if (href.startsWith('#') && href !== '#') {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          if (window.history.pushState) {
            window.history.pushState(null, '', href);
          }
        }
      }
    };

    if (window.location.hash) {
      const targetId = window.location.hash.replace(/^#/, '');
      const initialTarget = document.getElementById(targetId) || document.querySelector(window.location.hash);
      if (initialTarget) {
        setTimeout(() => {
          initialTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
      }
    }

    document.addEventListener('click', handleAnchorClick);
    return () => {
      document.removeEventListener('click', handleAnchorClick);
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTopOnRoute />
      <CrmProvider><SiteLayout><main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage/>}/><Route path="/register" element={<RegisterPage/>}/><Route path="/verify-email" element={<VerifyEmailPage/>}/><Route path="/account-setup" element={<AccountSetupPage/>}/><Route path="/forgot-password" element={<ForgotPasswordPage/>}/><Route path="/crm/select-account" element={<ProtectedRoute><SelectAccountPage/></ProtectedRoute>}/><Route path="/crm/next-step" element={<ProtectedRoute><Workspace/></ProtectedRoute>}/><Route path="/crm/*" element={<ProtectedRoute><Workspace/></ProtectedRoute>}/>
          <Route path="/products/usd-usdt-conversion" element={<FocusedContent page="gateway" />} />
          <Route path="/products/usdt-usd-settlement" element={<FocusedContent page="remittance" />} />
          <Route path="/products/corporate-usd-account" element={<CorporateUsdAccount />} />
          <Route path="/products/remittance" element={<FocusedContent page="remittance" />} />
          <Route path="/products/payment-gateway" element={<PaymentGatewayPage />} />
          <Route path="/solutions/forex-cfd-brokers" element={<ForexBrokers />} />
          <Route path="/solutions/card-solution" element={<CardSolution />} />
          <Route path="/solutions/forex-dedicated-servers" element={<DedicatedServers />} />
          <Route path="/solutions/dedicated-servers" element={<DedicatedServers />} />
          <Route path="/solutions/forex-crm" element={<ForexCrm />} />
          <Route path="/developers/api" element={<DeveloperHub />} />
          <Route path="/solutions/plugin-development" element={<PluginDevelopment />} />
          <Route path="/solutions/e-commerce" element={<Ecommerce />} />
          <Route path="/solutions/gaming-igaming" element={<Gaming />} />
          <Route path="/developers/hub" element={<DeveloperHub />} />
          <Route path="/developers/integrations" element={<Integrations />} />
          <Route path="/developers/sandbox" element={<InteractiveSandbox />} />
          <Route path="/company/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactSalesPage />} />
          <Route path="/company/contact" element={<ContactSalesPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main></SiteLayout></CrmProvider>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);


