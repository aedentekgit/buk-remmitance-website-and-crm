import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Mail,
  Search,
  X,
  ChevronDown,
  Sliders,
  FileText,
  PlusCircle,
  LayoutGrid,
  ArrowLeftRight
} from 'lucide-react';
import './MobileMenuSheet.css';

export default function MobileMenuSheet({
  isOpen,
  onClose,
  userName = 'Alex Morgan',
  userRole = '',
  companyName = '',
  userEmail = '',
  currentPage = 'dashboard',
  onOpenModal,
  onNotify
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState({});

  const searchInputRef = useRef(null);

  // Clean up any residual dark theme class or storage
  useEffect(() => {
    document.body.classList.remove('crm-dark-theme');
    try {
      localStorage.removeItem('buk.theme');
    } catch {}
  }, []);

  // Derive user initials (e.g. "Khalid Al-Mansouri" -> "KA", "Alex Morgan" -> "AM")
  const initials = useMemo(() => {
    if (!userName) return 'AM';
    const parts = userName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return userName.slice(0, 2).toUpperCase();
  }, [userName]);

  // Lock body scroll when sheet is open
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('crm-mobile-menu-open');
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.classList.remove('crm-mobile-menu-open');
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.classList.remove('crm-mobile-menu-open');
    }
  }, [isOpen, onClose]);

  // Toggle category accordion
  const toggleCategory = (id) => {
    setCollapsed(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Menu Categories and Items configuration using Buk Remittance CRM routes
  const menuCategories = [
    {
      id: 'workspace',
      title: 'WORKSPACE',
      icon: LayoutGrid,
      items: [
        {
          id: 'dashboard',
          title: 'Dashboard',
          path: '/crm/dashboard',
          icon: LayoutDashboard,
          isPage: (p) => p === 'dashboard'
        }
      ]
    },
    {
      id: 'transfers',
      title: 'FUNDING & TRANSFERS',
      icon: ArrowLeftRight,
      items: [
        {
          id: 'add-funds',
          title: 'Add Funds',
          path: '/crm/add-funds',
          icon: PlusCircle,
          isPage: (p) => p === 'add-funds' || p === 'transfer-in' || p === 'add-fund'
        },
        {
          id: 'transfer-bank',
          title: 'Bank Transfer',
          path: '/crm/transfer-bank',
          icon: Landmark,
          isPage: (p) => p === 'transfer-bank' || p === 'transfer-out' || p === 'transfer-to-bank'
        },
        {
          id: 'transfer-crypto',
          title: 'Crypto Transfer',
          path: '/crm/transfer-crypto',
          icon: Send,
          isPage: (p) => p === 'transfer-crypto'
        },
        {
          id: 'beneficiaries',
          title: 'Beneficiaries',
          path: '/crm/beneficiaries',
          icon: Users,
          isPage: (p) => p === 'beneficiaries'
        }
      ]
    },
    {
      id: 'cards',
      title: 'Cards',
      icon: CreditCard,
      items: [
        {
          id: 'cards',
          title: 'Debit Card',
          path: '/crm/cards',
          icon: CreditCard,
          isPage: (p) => p === 'cards'
        }
      ]
    },
    {
      id: 'payments',
      title: 'Payment History',
      icon: History,
      items: [
        {
          id: 'payments',
          title: 'Payment History',
          path: '/crm/payments',
          icon: History,
          isPage: (p) => p === 'payments' || p === 'payment-history'
        }
      ]
    },
    {
      id: 'compliance',
      title: 'VERIFICATION',
      icon: ShieldCheck,
      items: [
        {
          id: 'kyc',
          title: 'KYC Verification',
          path: '/crm/kyc',
          icon: ShieldCheck,
          isPage: (p) => p === 'kyc'
        }
      ]
    },
    {
      id: 'manage',
      title: 'MANAGE & TOOLS',
      icon: Sliders,
      items: [
        {
          id: 'integrations',
          title: 'Integrations',
          path: '/crm/integrations',
          icon: Plug,
          isPage: (p) => p === 'integrations'
        },
        {
          id: 'settings',
          title: 'Settings',
          path: '/crm/settings',
          icon: Settings,
          isPage: (p) => p === 'settings'
        },
        {
          id: 'tickets',
          title: 'Support Tickets',
          path: '/crm/tickets',
          icon: Headphones,
          isPage: (p) => p === 'tickets' || p === 'support'
        },
        {
          id: 'contact',
          title: 'Contact Support',
          path: '/crm/contact',
          icon: Mail,
          isPage: (p) => p === 'contact'
        }
      ]
    }
  ];

  // Search filter
  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return menuCategories;
    return menuCategories
      .map(cat => ({
        ...cat,
        items: cat.items.filter(
          item =>
            item.title.toLowerCase().includes(q) ||
            cat.title.toLowerCase().includes(q) ||
            item.id.toLowerCase().includes(q)
        )
      }))
      .filter(cat => cat.items.length > 0);
  }, [query]);

  const handleItemClick = (item) => {
    onClose();
    if (item.action) {
      item.action();
    } else if (item.path) {
      navigate(item.path);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="crm-mobile-menu-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Mobile Navigation Menu">
      <div className="crm-mobile-menu-sheet" onClick={(e) => e.stopPropagation()}>
        {/* Top Centered Drag Handle Pill */}
        <div className="crm-menu-drag-pill" />

        {/* Top Header: Avatar + User Info + Close Button */}
        <div className="crm-menu-header">
          <div className="crm-menu-user-row">
            <div className="crm-menu-avatar" aria-label={`Avatar for ${userName}`}>
              {initials}
            </div>
            <div className="crm-menu-user-meta">
              <h2 className="crm-menu-user-name">{userName}</h2>
              <span className="crm-menu-user-role">{companyName || (userRole && userRole !== 'admin' ? userRole : '') || 'Verified Account'}</span>
            </div>
          </div>
          <button
            type="button"
            className="crm-menu-close-btn"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="crm-menu-search-wrap">
          <div className="crm-menu-search-box">
            <Search size={18} className="crm-menu-search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search pages..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="crm-menu-search-input"
            />
            {query && (
              <button
                type="button"
                className="crm-menu-search-clear"
                onClick={() => {
                  setQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Categories & App Grid */}
        <div className="crm-menu-scrollable">
          {filteredCategories.length > 0 ? (
            filteredCategories.map((category) => {
              const isCollapsed = !query && collapsed[category.id];
              const CategoryIcon = category.icon;

              return (
                <section key={category.id} className="crm-menu-category-section">
                  {/* Category Header with Icon + Accordion Chevron */}
                  <button
                    type="button"
                    className="crm-menu-category-head"
                    onClick={() => toggleCategory(category.id)}
                    aria-expanded={!isCollapsed}
                  >
                    <div className="crm-menu-category-title-wrap">
                      <CategoryIcon size={16} className="crm-menu-category-icon" />
                      <span className="crm-menu-category-title">{category.title}</span>
                    </div>
                    <ChevronDown size={17} className={`crm-menu-category-chevron ${!isCollapsed ? 'open' : ''}`} />
                  </button>

                  {/* App Grid */}
                  {!isCollapsed && (
                    <div className="crm-menu-app-grid">
                      {category.items.map((item) => {
                        const active = item.isPage(currentPage);
                        const ItemIcon = item.icon;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`crm-menu-app-card ${active ? 'active' : ''}`}
                            onClick={() => handleItemClick(item)}
                          >
                            <div className="crm-menu-app-icon-wrap">
                              <ItemIcon size={24} strokeWidth={active ? 2.2 : 1.8} />
                            </div>
                            <span className="crm-menu-app-label">{item.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })
          ) : (
            <div className="crm-menu-empty-state">
              <Search size={28} className="crm-menu-empty-icon" />
              <p>No pages found matching "<b>{query}</b>"</p>
              <button
                type="button"
                className="crm-menu-reset-search-btn"
                onClick={() => setQuery('')}
              >
                Clear Search
              </button>
            </div>
          )}
        </div>

        {/* Bottom Pinned Footer Actions */}
        <div className="crm-menu-footer">
          <button
            type="button"
            className="crm-menu-footer-btn"
            onClick={() => {
              onClose();
              navigate('/crm/settings');
            }}
          >
            <Sliders size={17} />
            <span>Settings</span>
          </button>

          <button
            type="button"
            className="crm-menu-footer-btn crm-menu-signout-btn"
            onClick={() => {
              onClose();
              if (onOpenModal) onOpenModal('logout');
            }}
          >
            <LogOut size={17} />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
