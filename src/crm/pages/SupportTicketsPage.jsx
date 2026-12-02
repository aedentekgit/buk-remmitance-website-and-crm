import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Headphones,
  MessageSquare,
  LifeBuoy,
  Send,
  Plus,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  FileText,
  Paperclip,
  ChevronRight,
  ArrowLeft,
  Download,
  ExternalLink,
  PhoneCall,
  Check,
  Sparkles,
  RefreshCw,
  X,
  ChevronDown,
  User,
  CheckCheck,
  Building2,
  CreditCard,
  Landmark,
  HelpCircle,
  SendHorizontal,
  Mail,
  Info
} from 'lucide-react';
import { useW, date, download } from '../WorkspaceContext';
import {
  SUPPORT_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  SUPPORT_AGENTS,
  initialSupportTickets
} from '../support-data';
import { Modal, Field, Select, Button, Empty, Pagination } from '../components/WorkspaceUI';
import '../support.css';

export default function SupportTicketsPage() {
  const w = useW();
  const location = useLocation();
  const navigate = useNavigate();

  // Tickets state from context (scoped to the currently logged-in client)
  const rawTickets = w?.clientTickets || w?.tickets || initialSupportTickets;
  const tickets = useMemo(() => {
    return w?.isTicketForCurrentClient ? rawTickets.filter(w.isTicketForCurrentClient) : rawTickets;
  }, [rawTickets, w?.isTicketForCurrentClient]);
  const updateTicket = w?.updateTicket;
  const addTicketMessage = w?.addTicketMessage;
  const createTicket = w?.createTicket;
  const notify = w?.notify || (() => {});

  // URL query params (e.g. ?id=TKT-84920 or ?new=1)
  const searchParams = new URLSearchParams(location.search);
  const initialTicketParam = searchParams.get('id');
  const openNewParam = searchParams.get('new') === '1';

  const [selectedTicketId, setSelectedTicketId] = useState(initialTicketParam || null);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Modals & form state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(openNewParam);
  const [replyText, setReplyText] = useState('');
  const [replyAttachments, setReplyAttachments] = useState([]);
  const [isTypingSim, setIsTypingSim] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);

  // New ticket form data
  const [newTicket, setNewTicket] = useState({
    subject: '',
    category: SUPPORT_CATEGORIES[0],
    priority: 'High',
    relatedRef: '',
    description: '',
    attachments: []
  });

  const threadStreamRef = useRef(null);
  const prevMsgCountRef = useRef(0);

  // Sync selected ticket with URL when param changes
  useEffect(() => {
    if (initialTicketParam) {
      setSelectedTicketId(initialTicketParam);
    }
  }, [initialTicketParam]);

  const activeTicket = tickets.find(t => t.id === selectedTicketId);
  const currentMsgCount = activeTicket?.messages?.length || 0;

  // On ticket selection, reset window scroll to top of ticket and scroll desktop container to end
  useEffect(() => {
    if (selectedTicketId) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (threadStreamRef.current && threadStreamRef.current.scrollHeight > threadStreamRef.current.clientHeight) {
        threadStreamRef.current.scrollTop = threadStreamRef.current.scrollHeight;
      }
      prevMsgCountRef.current = currentMsgCount;
    }
  }, [selectedTicketId]);

  // When a new message arrives, only scroll inside desktop thread container if it overflows
  useEffect(() => {
    if (selectedTicketId && currentMsgCount > prevMsgCountRef.current) {
      if (threadStreamRef.current && threadStreamRef.current.scrollHeight > threadStreamRef.current.clientHeight) {
        threadStreamRef.current.scrollTo({
          top: threadStreamRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }
    }
    prevMsgCountRef.current = currentMsgCount;
  }, [currentMsgCount, selectedTicketId]);

  // Filtered tickets
  const filteredTickets = tickets.filter(t => {
    // Status tab filter
    if (activeTab !== 'all' && t.status !== activeTab) {
      return false;
    }
    // Category filter
    if (categoryFilter !== 'all' && t.category !== categoryFilter) {
      return false;
    }
    // Priority filter
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) {
      return false;
    }
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = t.id.toLowerCase().includes(q);
      const matchSubject = t.subject.toLowerCase().includes(q);
      const matchRef = t.relatedRef?.toLowerCase().includes(q);
      const matchCategory = t.category.toLowerCase().includes(q);
      const matchMessage = t.messages?.some(m => m.text?.toLowerCase().includes(q));
      if (!matchId && !matchSubject && !matchRef && !matchCategory && !matchMessage) {
        return false;
      }
    }
    return true;
  });

  // Reset pagination to page 1 whenever filters or status tab change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter, priorityFilter, activeTab]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / pageSize));

  // Auto-clamp currentPage if it exceeds totalPages
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTickets.slice(start, start + pageSize);
  }, [filteredTickets, currentPage, pageSize]);

  // KPI Calculations
  const totalCount = tickets.length;
  const openCount = tickets.filter(t => t.status === 'Open').length;
  const inProgressCount = tickets.filter(t => t.status === 'In Progress').length;
  const waitingCustCount = tickets.filter(t => t.status === 'Waiting on Customer').length;
  const resolvedCount = tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length;
  const urgentCount = tickets.filter(t => t.priority === 'Urgent' && t.status !== 'Resolved' && t.status !== 'Closed').length;

  // Handle sending customer reply
  const handleSendReply = (e) => {
    if (e) e.preventDefault();
    if (!replyText.trim() && replyAttachments.length === 0) return;
    if (!activeTicket) return;

    const userMsg = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      authorName: w?.userName || 'Alex Adam',
      authorRole: 'Treasury User',
      timestamp: new Date().toISOString(),
      text: replyText.trim(),
      attachments: [...replyAttachments]
    };

    if (addTicketMessage) {
      addTicketMessage(activeTicket.id, userMsg);
    }

    setReplyText('');
    setReplyAttachments([]);
    notify('Reply posted to ticket.');

    // Realistic Support Specialist Simulation:
    // If ticket is not closed, agent acknowledges within 2.5 seconds
    if (activeTicket.status !== 'Closed') {
      setIsTypingSim(true);
      setTimeout(() => {
        setIsTypingSim(false);
        const agentName = activeTicket.assignedAgent?.name || 'Sarah Chen';
        const agentRole = activeTicket.assignedAgent?.role || 'Senior Treasury Specialist';
        const simulatedAgentMsg = {
          id: 'msg-' + (Date.now() + 1),
          sender: 'agent',
          authorName: agentName,
          authorRole: agentRole,
          timestamp: new Date().toISOString(),
          text: `Thank you for the update. I have reviewed your submission and our treasury operations desk is validating this against the internal settlement ledger. We will provide full confirmation shortly.`
        };
        if (addTicketMessage) {
          addTicketMessage(activeTicket.id, simulatedAgentMsg);
        }
      }, 2500);
    }
  };

  // Quick Action: Add simulated attachment
  const handleAddAttachment = (isNewTicket = false) => {
    const sampleFiles = [
      { name: 'tronscan_hash_tx849.png', size: '1.2 MB', type: 'image/png' },
      { name: 'bank_wire_swift_receipt.pdf', size: '320 KB', type: 'application/pdf' },
      { name: 'corporate_invoice_statement.pdf', size: '512 KB', type: 'application/pdf' },
      { name: 'api_request_payload.json', size: '14 KB', type: 'application/json' }
    ];
    const picked = sampleFiles[Math.floor(Math.random() * sampleFiles.length)];

    if (isNewTicket) {
      setNewTicket(prev => ({
        ...prev,
        attachments: [...prev.attachments, picked]
      }));
    } else {
      setReplyAttachments(prev => [...prev, picked]);
    }
    notify(`Attached: ${picked.name}`);
  };

  // Handle status update
  const handleStatusChange = (ticketId, nextStatus) => {
    if (updateTicket) {
      updateTicket(ticketId, { status: nextStatus, updated: new Date().toISOString() });
      notify(`Ticket status updated to "${nextStatus}".`);
    }
  };

  // Handle priority escalation
  const handleEscalateTicket = (ticketId) => {
    if (updateTicket) {
      updateTicket(ticketId, {
        priority: 'Urgent',
        updated: new Date().toISOString(),
        messages: [
          ...(activeTicket?.messages || []),
          {
            id: 'sys-esc-' + Date.now(),
            sender: 'system',
            authorName: 'BUK Escalation Protocol',
            timestamp: new Date().toISOString(),
            text: 'Customer escalated priority to URGENT. Treasury duty lead notified for < 15 min resolution SLA.'
          }
        ]
      });
      notify('Ticket escalated to URGENT priority.');
    }
  };

  // Handle Create New Ticket submission
  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!newTicket.subject.trim() || !newTicket.description.trim()) {
      notify('Please enter both subject and description.');
      return;
    }

    const newId = 'TKT-' + Math.floor(10000 + Math.random() * 90000);
    const assignedAgentKey = newTicket.category.includes('Card')
      ? 'card-support'
      : newTicket.category.includes('API')
      ? 'dev-support'
      : newTicket.category.includes('KYC')
      ? 'marcus-vance'
      : 'sarah-chen';

    const createdTicketObj = {
      id: newId,
      subject: newTicket.subject.trim(),
      category: newTicket.category,
      priority: newTicket.priority,
      status: 'Open',
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      relatedRef: newTicket.relatedRef.trim() || 'BUK-TX-' + String(Date.now()).slice(-6),
      assignedAgent: SUPPORT_AGENTS[assignedAgentKey] || SUPPORT_AGENTS['sarah-chen'],
      unreadByCustomer: false,
      clientEmail: w?.userEmail || 'workspace@bukremittance.com',
      clientName: w?.userName || 'Alex Adam',
      clientProfileId: w?.selected?.id || 'default',
      messages: [
        {
          id: 'msg-init-' + Date.now(),
          sender: 'user',
          authorName: w?.userName || 'Alex Adam',
          authorRole: w?.selected?.accountType === 'business' ? 'Corporate Client' : 'Client Account',
          timestamp: new Date().toISOString(),
          text: newTicket.description.trim(),
          attachments: [...newTicket.attachments]
        }
      ]
    };

    if (createTicket) {
      createTicket(createdTicketObj);
    }

    // Reset and close
    setNewTicket({
      subject: '',
      category: SUPPORT_CATEGORIES[0],
      priority: 'High',
      relatedRef: '',
      description: '',
      attachments: []
    });
    setIsCreateModalOpen(false);
    setSelectedTicketId(newId);
    notify(`Ticket #${newId} created successfully!`);
  };

  // Export ticket transcript
  const handleExportTicket = (ticket) => {
    const transcript = [
      `=============================================================`,
      `BUK REMITTANCE - SUPPORT TICKET TRANSCRIPT`,
      `=============================================================`,
      `Ticket ID:      ${ticket.id}`,
      `Subject:        ${ticket.subject}`,
      `Category:       ${ticket.category}`,
      `Priority:       ${ticket.priority}`,
      `Status:         ${ticket.status}`,
      `Created:        ${date(ticket.created)} (${ticket.created})`,
      `Last Updated:   ${date(ticket.updated)} (${ticket.updated})`,
      `Assigned Agent: ${ticket.assignedAgent?.name || 'Treasury Support'} (${ticket.assignedAgent?.role || 'Specialist'})`,
      `Related Ref:    ${ticket.relatedRef || 'N/A'}`,
      `=============================================================`,
      ``,
      `CONVERSATION THREAD:`,
      ...ticket.messages.map((m, idx) => {
        return `[${idx + 1}] ${m.timestamp} - ${m.authorName} (${m.sender.toUpperCase()}):\n${m.text}\n${m.attachments?.length ? 'Attachments: ' + m.attachments.map(a => a.name).join(', ') : ''}\n-------------------------------------------------------------`;
      })
    ].join('\n');

    download(`${ticket.id}-transcript.txt`, transcript);
    notify('Ticket transcript downloaded.');
  };

  return (
    <div className="st-container">
      {/* Top KPI Cards */}
      <div className="st-kpi-grid">
        <div className="st-kpi-card">
          <div className="st-kpi-head">
            <span className="st-kpi-title">TOTAL TICKETS</span>
            <div className="st-kpi-icon-wrap" style={{ background: '#eff6ff', color: '#1d4ed8' }}>
              <LifeBuoy size={20} />
            </div>
          </div>
          <div className="st-kpi-value-row">
            <span className="st-kpi-value">{totalCount}</span>
          </div>
        </div>

        <div className="st-kpi-card">
          <div className="st-kpi-head">
            <span className="st-kpi-title">ACTIVE & IN PROGRESS</span>
            <div className="st-kpi-icon-wrap" style={{ background: '#fffbeb', color: '#d97706' }}>
              <Clock size={20} />
            </div>
          </div>
          <div className="st-kpi-value-row">
            <span className="st-kpi-value" style={{ color: '#d97706' }}>{openCount + inProgressCount}</span>
            {urgentCount > 0 && (
              <span className="st-badge" style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
                {urgentCount} URGENT
              </span>
            )}
          </div>
        </div>

        <div className="st-kpi-card">
          <div className="st-kpi-head">
            <span className="st-kpi-title">WAITING ON YOU</span>
            <div className="st-kpi-icon-wrap" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
              <MessageSquare size={20} />
            </div>
          </div>
          <div className="st-kpi-value-row">
            <span className="st-kpi-value" style={{ color: '#7c3aed' }}>{waitingCustCount}</span>
          </div>
        </div>

        <div className="st-kpi-card">
          <div className="st-kpi-head">
            <span className="st-kpi-title">RESOLVED</span>
            <div className="st-kpi-icon-wrap" style={{ background: '#f0fdf4', color: '#16a34a' }}>
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div className="st-kpi-value-row">
            <span className="st-kpi-value" style={{ color: '#16a34a' }}>{resolvedCount}</span>
          </div>
        </div>
      </div>

      {/* 3. Main View: Detail View vs. List View */}
      {selectedTicketId && activeTicket ? (
        /* DETAIL & CHAT THREAD VIEW */
        <div className="st-detail-layout">
          {/* Detail Topbar */}
          <div className="st-detail-topbar">
            {/* Top Navigation & Action Row */}
            <div className="st-detail-topbar-nav">
              <button
                type="button"
                className="st-btn-back"
                onClick={() => setSelectedTicketId(null)}
              >
                <ArrowLeft size={15} />
                <span className="st-back-text-full">All Tickets</span>
                <span className="st-back-text-short">Tickets</span>
              </button>

              <div className="st-detail-topbar-actions">
                {/* Status Switcher */}
                <select
                  aria-label="Ticket Status"
                  className="st-select-filter st-status-select"
                  value={activeTicket.status}
                  onChange={e => handleStatusChange(activeTicket.id, e.target.value)}
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Waiting on Customer">Waiting on Customer</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>

                {/* Priority Escalate Option */}
                {activeTicket.priority !== 'Urgent' && activeTicket.status !== 'Resolved' && activeTicket.status !== 'Closed' && (
                  <button
                    type="button"
                    className="st-tool-btn st-btn-escalate"
                    onClick={() => handleEscalateTicket(activeTicket.id)}
                    title="Escalate ticket to Urgent priority (< 15m response SLA)"
                  >
                    <AlertTriangle size={14} />
                    <span className="st-escalate-text-full">Escalate to Urgent</span>
                    <span className="st-escalate-text-short">Escalate</span>
                  </button>
                )}

                {/* Export Button */}
                <button
                  type="button"
                  className="st-tool-btn st-btn-export"
                  onClick={() => handleExportTicket(activeTicket)}
                  title="Download transcript as text"
                >
                  <Download size={14} />
                  <span className="st-btn-export-text">Export</span>
                </button>
              </div>
            </div>

            {/* Ticket Subject Heading & Metadata */}
            <div className="st-detail-header-info">
              <div className="st-detail-title-line">
                <span className="st-ticket-id-tag">#{activeTicket.id}</span>
                <h2>{activeTicket.subject}</h2>
              </div>
              <div className="st-detail-meta-line">
                <span className="st-meta-item">Created on {date(activeTicket.created)}</span>
                <span className="st-meta-item">Category: <b>{activeTicket.category}</b></span>
                {activeTicket.relatedRef && (
                  <span className="st-meta-item st-meta-ref-item">
                    <span>Linked Ref:</span>
                    <span className="st-ref-pill">{activeTicket.relatedRef}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Grid: Left is Conversation Thread, Right is Meta & Contact */}
          <div className="st-detail-grid">
            {/* Conversation Timeline Card */}
            <div className="st-conversation-card">
              <div className="st-conversation-head">
                <h3>
                  <MessageSquare size={16} />
                  <span>Ticket Messages</span>
                </h3>
                <span className="st-msg-count-badge">
                  {activeTicket.messages?.filter(m => m.sender !== 'system').length || 0} messages
                </span>
              </div>

              {/* Message Thread Stream */}
              <div className="st-thread-stream" ref={threadStreamRef}>
                {activeTicket.messages?.map(msg => {
                  if (msg.sender === 'system') {
                    return null;
                  }

                  const isAgent = msg.sender === 'agent';
                  return (
                    <div
                      key={msg.id}
                      className={`st-message-row ${isAgent ? 'agent' : 'user'}`}
                    >
                      <div
                        className="st-msg-avatar"
                        style={{
                          background: isAgent ? (activeTicket.assignedAgent?.avatarBg || '#0284c7') : '#0b1f3a'
                        }}
                      >
                        {isAgent ? (activeTicket.assignedAgent?.initials || 'ST') : (w?.userName ? w.userName.charAt(0) : 'U')}
                      </div>

                      <div className="st-message-body">
                        <div className="st-msg-header">
                          <span className="st-msg-author">{msg.authorName}</span>
                          <span className={`st-msg-tag ${isAgent ? 'agent' : 'user'}`}>
                            {isAgent ? 'Support' : 'Corporate Client'}
                          </span>
                          <span className="st-msg-time">{date(msg.timestamp)}</span>
                        </div>

                        <div className="st-bubble">
                          {msg.text}

                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="st-attachments-list">
                              {msg.attachments.map((att, i) => (
                                <a
                                  key={i}
                                  href="#download"
                                  onClick={e => {
                                    e.preventDefault();
                                    notify(`Downloaded ${att.name}`);
                                  }}
                                  className="st-attachment-pill"
                                >
                                  <FileText size={14} />
                                  <span>{att.name}</span>
                                  <small style={{ opacity: 0.7 }}>({att.size})</small>
                                  <Download size={12} style={{ marginLeft: 'auto' }} />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Simulated Agent Typing Indicator */}
                {isTypingSim && (
                  <div className="st-message-row agent">
                    <div
                      className="st-msg-avatar"
                      style={{ background: activeTicket.assignedAgent?.avatarBg || '#0284c7' }}
                    >
                      {activeTicket.assignedAgent?.initials || 'ST'}
                    </div>
                    <div className="st-message-body">
                      <div className="st-bubble" style={{ background: '#f8fafc', color: '#64748b', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <RefreshCw size={14} className="spin" />
                        <span>{activeTicket.assignedAgent?.name || 'Support Specialist'} is reviewing and typing a response...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Reply Composer */}
              {activeTicket.status === 'Closed' ? (
                <div style={{ padding: '18px 20px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <p style={{ margin: '0 0 10px 0', fontSize: 13, color: '#64748b' }}>
                    This ticket has been marked as <b>Closed</b>.
                  </p>
                  <Button
                    secondary
                    onClick={() => handleStatusChange(activeTicket.id, 'Open')}
                  >
                    Re-open Ticket
                  </Button>
                </div>
              ) : (
                <form className="st-composer" onSubmit={handleSendReply}>
                  <textarea
                    rows={3}
                    className="st-composer-textarea"
                    placeholder="Type your reply to BUK Treasury Support... (Press Send when ready)"
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                        handleSendReply();
                      }
                    }}
                  />

                  {/* Attachment chips preview */}
                  {replyAttachments.length > 0 && (
                    <div className="st-attached-chips">
                      {replyAttachments.map((att, i) => (
                        <div key={i} className="st-chip">
                          <Paperclip size={12} />
                          <span>{att.name}</span>
                          <button
                            type="button"
                            onClick={() => setReplyAttachments(prev => prev.filter((_, idx) => idx !== i))}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="st-composer-toolbar">
                    <div className="st-composer-tools-left">
                      <button
                        type="button"
                        className={`st-tool-btn ${replyAttachments.length > 0 ? 'attached' : ''}`}
                        onClick={() => handleAddAttachment(false)}
                      >
                        <Paperclip size={14} />
                        <span className="st-btn-attach-full">Attach File / Proof</span>
                        <span className="st-btn-attach-short">Attach File</span>
                      </button>

                      {activeTicket.status !== 'Resolved' && (
                        <button
                          type="button"
                          className="st-tool-btn"
                          style={{ color: '#16a34a' }}
                          onClick={() => handleStatusChange(activeTicket.id, 'Resolved')}
                        >
                          <CheckCircle2 size={14} />
                          <span>Mark Resolved</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="st-btn-send"
                      disabled={!replyText.trim() && replyAttachments.length === 0}
                    >
                      <SendHorizontal size={15} />
                      <span>Send Reply</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Sidebar Meta Cards */}
            <div className="st-meta-sidebar">
              {/* Specialist Info */}
              <div className="st-side-card">
                <div className="st-side-card-head">
                  <h4>ASSIGNED SPECIALIST</h4>
                  <span className="st-spec-online-tag">
                    <span className="st-spec-online-dot" />
                    Online
                  </span>
                </div>

                <div className="st-specialist-info">
                  <div
                    className="st-spec-avatar"
                    style={{ background: activeTicket.assignedAgent?.avatarBg || '#0284c7' }}
                  >
                    {activeTicket.assignedAgent?.initials || 'SC'}
                  </div>
                  <div className="st-spec-text">
                    <h4>{activeTicket.assignedAgent?.name || 'Sarah Chen'}</h4>
                  </div>
                </div>
              </div>

              {/* Ticket Details & Metadata */}
              <div className="st-side-card">
                <div className="st-side-card-head">
                  <h4>TICKET ATTRIBUTES</h4>
                </div>

                <div className="st-meta-table">
                  <div className="st-meta-row">
                    <span className="st-meta-label">Ticket ID:</span>
                    <span className="st-meta-value font-mono">#{activeTicket.id}</span>
                  </div>
                  <div className="st-meta-row">
                    <span className="st-meta-label">Status:</span>
                    <span className="st-meta-value">
                      <span className="st-badge" style={{
                        background: activeTicket.status === 'Resolved' ? '#f0fdf4' : activeTicket.status === 'In Progress' ? '#fffbeb' : '#eff6ff',
                        color: activeTicket.status === 'Resolved' ? '#16a34a' : activeTicket.status === 'In Progress' ? '#d97706' : '#2563eb'
                      }}>
                        {activeTicket.status}
                      </span>
                    </span>
                  </div>
                  <div className="st-meta-row">
                    <span className="st-meta-label">Priority:</span>
                    <span className="st-meta-value">
                      <span className="st-priority-badge" style={{
                        background: activeTicket.priority === 'Urgent' ? '#fef2f2' : activeTicket.priority === 'High' ? '#fff7ed' : '#f0f9ff',
                        color: activeTicket.priority === 'Urgent' ? '#dc2626' : activeTicket.priority === 'High' ? '#ea580c' : '#0284c7'
                      }}>
                        {activeTicket.priority}
                      </span>
                    </span>
                  </div>
                  <div className="st-meta-row">
                    <span className="st-meta-label">Category:</span>
                    <span className="st-meta-value">{activeTicket.category}</span>
                  </div>
                  <div className="st-meta-row">
                    <span className="st-meta-label">Created:</span>
                    <span className="st-meta-value">{date(activeTicket.created)}</span>
                  </div>
                  <div className="st-meta-row">
                    <span className="st-meta-label">Last Updated:</span>
                    <span className="st-meta-value">{date(activeTicket.updated)}</span>
                  </div>
                  {activeTicket.relatedRef && (
                    <div className="st-meta-row">
                      <span className="st-meta-label">Related Record:</span>
                      <span className="st-meta-value font-mono text-blue-600">
                        {activeTicket.relatedRef}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* MAIN TICKETS LIST & OVERVIEW VIEW */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Controls & Filter Toolbar */}
          <div className="st-toolbar">
            {/* Status Tabs */}
            <div className="st-tabs-wrap">
              {TICKET_STATUSES.map(tab => {
                const count = tab.key === 'all'
                  ? tickets.length
                  : tickets.filter(t => t.status === tab.key).length;

                return (
                  <button
                    key={tab.key}
                    type="button"
                    className={`st-tab-btn ${activeTab === tab.key ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    <span>{tab.label}</span>
                    <span className="st-tab-count">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Actions: Search, Filters, + New Ticket */}
            <div className="st-toolbar-actions">
              <div className="st-search-box">
                <Search size={16} style={{ color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Search by ID, subject, ref..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                    onClick={() => setSearchQuery('')}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Filter Dropdowns Grid */}
              <div className="st-toolbar-filters">
                {/* Category Filter */}
                <select
                  aria-label="Filter by Category"
                  className="st-select-filter"
                  value={categoryFilter}
                  onChange={e => setCategoryFilter(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  {SUPPORT_CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                {/* Priority Filter */}
                <select
                  aria-label="Filter by Priority"
                  className="st-select-filter"
                  value={priorityFilter}
                  onChange={e => setPriorityFilter(e.target.value)}
                >
                  <option value="all">All Priorities</option>
                  <option value="Urgent">Urgent Priority</option>
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low Priority</option>
                </select>
              </div>

              {/* "+ Create New Ticket" Button */}
              <button
                type="button"
                className="st-btn-create"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus size={16} strokeWidth={2.4} />
                <span>Create New Ticket</span>
              </button>
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="st-card-table">
            {filteredTickets.length > 0 ? (
              <>
                <div className="st-table-wrap">
                  <table className="st-table">
                  <thead>
                    <tr>
                      <th style={{ width: 115 }}>Ticket ID</th>
                      <th style={{ minWidth: 320, width: 380 }}>Subject & Issue Details</th>
                      <th style={{ width: 165 }}>Category</th>
                      <th style={{ width: 105 }}>Priority</th>
                      <th style={{ width: 165 }}>Status</th>
                      <th style={{ width: 175 }}>Assigned Agent</th>
                      <th style={{ width: 80, textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedTickets.map(ticket => {
                      const isUrgent = ticket.priority === 'Urgent';
                      const isWaiting = ticket.status === 'Waiting on Customer';
                      const isOpen = ticket.status === 'Open';
                      const isInProgress = ticket.status === 'In Progress';
                      const isResolved = ticket.status === 'Resolved' || ticket.status === 'Closed';

                      return (
                        <tr
                          key={ticket.id}
                          onClick={() => setSelectedTicketId(ticket.id)}
                        >
                          {/* Ticket ID Cell - Flush Left Alignment */}
                          <td>
                            <div className="st-row-id-cell">
                              <span className="st-ticket-id-tag">#{ticket.id}</span>
                            </div>
                          </td>

                          {/* Subject Cell - Never Cramped or Awkwardly Wrapped */}
                          <td>
                            <div className="st-subject-cell">
                              <div className="st-subject-title">
                                <span>{ticket.subject}</span>
                                {ticket.messages && ticket.messages.length > 1 && (
                                  <span className="st-msg-count-pill" title={`${ticket.messages.length} messages`}>
                                    <MessageSquare size={11} />
                                    <span>{ticket.messages.length}</span>
                                  </span>
                                )}
                              </div>
                              <div className="st-subject-meta">
                                <span className="st-subject-date">Updated {date(ticket.updated)}</span>
                                {ticket.relatedRef && (
                                  <>
                                    <span className="st-meta-bullet">•</span>
                                    <span className="st-ref-pill">Ref: {ticket.relatedRef}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Category Cell */}
                          <td>
                            <span className="st-category-text">
                              {ticket.category}
                            </span>
                          </td>

                          {/* Priority Cell */}
                          <td>
                            <span
                              className="st-priority-badge"
                              style={{
                                background: isUrgent ? '#fef2f2' : ticket.priority === 'High' ? '#fff7ed' : '#f0f9ff',
                                color: isUrgent ? '#dc2626' : ticket.priority === 'High' ? '#ea580c' : '#0284c7',
                                border: isUrgent ? '1px solid #fecaca' : 'none'
                              }}
                            >
                              {isUrgent && <AlertTriangle size={11} />}
                              {ticket.priority}
                            </span>
                          </td>

                          {/* Status Cell - Wide and Never Overlapping */}
                          <td>
                            <span
                              className="st-badge"
                              style={{
                                background: isResolved ? '#f0fdf4' : isInProgress ? '#fffbeb' : isWaiting ? '#f5f3ff' : '#eff6ff',
                                color: isResolved ? '#16a34a' : isInProgress ? '#d97706' : isWaiting ? '#7c3aed' : '#2563eb',
                                border: `1px solid ${isResolved ? '#bbf7d0' : isInProgress ? '#fde68a' : isWaiting ? '#ddd6fe' : '#bfdbfe'}`
                              }}
                            >
                              <span
                                className="st-badge-dot"
                                style={{
                                  background: isResolved ? '#16a34a' : isInProgress ? '#d97706' : isWaiting ? '#7c3aed' : '#2563eb'
                                }}
                              />
                              {ticket.status}
                            </span>
                          </td>

                          {/* Assigned Specialist */}
                          <td>
                            <div className="st-assignee-cell">
                              <div
                                className="st-avatar-mini"
                                style={{ background: ticket.assignedAgent?.avatarBg || '#0284c7' }}
                              >
                                {ticket.assignedAgent?.initials || 'ST'}
                              </div>
                              <span className="st-assignee-name">{ticket.assignedAgent?.name || 'Customer Support'}</span>
                            </div>
                          </td>

                          {/* Action Button */}
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="st-btn-view"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTicketId(ticket.id);
                              }}
                            >
                              <span>View</span>
                              <ChevronRight size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredTickets.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={newSize => {
                  setPageSize(newSize);
                  setCurrentPage(1);
                }}
                pageSizeOptions={[5, 10, 20]}
                itemLabel="tickets"
              />
            </>
          ) : (
              <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                <Empty
                  icon={LifeBuoy}
                  title="No support tickets found"
                  text={
                    searchQuery || categoryFilter !== 'all' || priorityFilter !== 'all'
                      ? 'No tickets match the selected filters. Try clearing your search.'
                      : 'You do not have any open support tickets at this time.'
                  }
                  action={
                    <Button
                      icon={Plus}
                      onClick={() => {
                        setSearchQuery('');
                        setCategoryFilter('all');
                        setPriorityFilter('all');
                        setActiveTab('all');
                        setIsCreateModalOpen(true);
                      }}
                    >
                      Open a New Ticket
                    </Button>
                  }
                />
              </div>
            )}
          </div>

          {/* Mobile Card List (Rendered cleanly on screen <= 860px) */}
          <div className="st-mobile-card-list">
            {filteredTickets.length > 0 ? (
              <>
                {paginatedTickets.map(ticket => {
                const isUrgent = ticket.priority === 'Urgent';
                const isWaiting = ticket.status === 'Waiting on Customer';
                const isInProgress = ticket.status === 'In Progress';
                const isResolved = ticket.status === 'Resolved' || ticket.status === 'Closed';

                return (
                  <div
                    key={ticket.id}
                    className="st-mobile-ticket-card"
                    onClick={() => setSelectedTicketId(ticket.id)}
                  >
                    {/* Header: ID & Category on left, Priority on right */}
                    <div className="st-mobile-card-header">
                      <div className="st-mobile-header-left">
                        <span className="st-ticket-id-tag">#{ticket.id}</span>
                        <span className="st-mobile-category-pill">{ticket.category}</span>
                      </div>
                      <span
                        className="st-priority-badge"
                        style={{
                          background: isUrgent ? '#fef2f2' : ticket.priority === 'High' ? '#fff7ed' : '#f0f9ff',
                          color: isUrgent ? '#dc2626' : ticket.priority === 'High' ? '#ea580c' : '#0284c7',
                          border: isUrgent ? '1px solid #fecaca' : 'none'
                        }}
                      >
                        {isUrgent && <AlertTriangle size={11} />}
                        {ticket.priority}
                      </span>
                    </div>

                    {/* Body: Subject */}
                    <div className="st-mobile-card-body">
                      <h4>
                        <span>{ticket.subject}</span>
                        {ticket.messages && ticket.messages.length > 1 && (
                          <span className="st-msg-count-pill" title={`${ticket.messages.length} messages`}>
                            <MessageSquare size={11} />
                            <span>{ticket.messages.length}</span>
                          </span>
                        )}
                      </h4>
                    </div>

                    {/* Meta: Status & Date & Ref */}
                    <div className="st-mobile-card-meta">
                      <span
                        className="st-badge"
                        style={{
                          background: isResolved ? '#f0fdf4' : isInProgress ? '#fffbeb' : isWaiting ? '#f5f3ff' : '#eff6ff',
                          color: isResolved ? '#16a34a' : isInProgress ? '#d97706' : isWaiting ? '#7c3aed' : '#2563eb',
                          border: `1px solid ${isResolved ? '#bbf7d0' : isInProgress ? '#fde68a' : isWaiting ? '#ddd6fe' : '#bfdbfe'}`
                        }}
                      >
                        <span
                          className="st-badge-dot"
                          style={{
                            background: isResolved ? '#16a34a' : isInProgress ? '#d97706' : isWaiting ? '#7c3aed' : '#2563eb'
                          }}
                        />
                        {ticket.status}
                      </span>
                      <span className="st-mobile-date">Updated {date(ticket.updated)}</span>
                      {ticket.relatedRef && (
                        <span className="st-ref-pill">Ref: {ticket.relatedRef}</span>
                      )}
                    </div>

                    {/* Footer: Specialist & View Button */}
                    <div className="st-mobile-card-footer">
                      <div className="st-assignee-cell">
                        <div
                          className="st-avatar-mini"
                          style={{ background: ticket.assignedAgent?.avatarBg || '#0284c7' }}
                        >
                          {ticket.assignedAgent?.initials || 'ST'}
                        </div>
                        <span className="st-assignee-name">{ticket.assignedAgent?.name || 'Customer Support'}</span>
                      </div>

                      <button
                        type="button"
                        className="st-btn-view"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTicketId(ticket.id);
                        }}
                      >
                        <span>View</span>
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
              <div className="st-mobile-pagination-wrap">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={filteredTickets.length}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={newSize => {
                    setPageSize(newSize);
                    setCurrentPage(1);
                  }}
                  pageSizeOptions={[5, 10, 20]}
                  itemLabel="tickets"
                />
              </div>
            </>
          ) : (
              <div style={{ padding: '30px 16px', textAlign: 'center', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
                <Empty
                  icon={LifeBuoy}
                  title="No support tickets found"
                  text="No tickets match the selected filters."
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. "Create New Ticket" Modal */}
      {isCreateModalOpen && (
        <Modal
          title="Create New Support Ticket"
          desc="Submit an issue or inquiry directly to our senior treasury operations team."
          onClose={() => setIsCreateModalOpen(false)}
          size="lg"
          footer={
            <>
              <Button
                secondary
                onClick={() => setIsCreateModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="create-ticket-form"
                icon={Send}
              >
                Submit Ticket
              </Button>
            </>
          }
        >
          <form id="create-ticket-form" className="st-modal-body" onSubmit={handleCreateSubmit}>
            {/* Subject */}
            <Field label="Subject / Brief Title *">
              <input
                required
                type="text"
                placeholder="e.g. USDT deposit confirmation delay on TRC20 network"
                value={newTicket.subject}
                onChange={e => setNewTicket(prev => ({ ...prev, subject: e.target.value }))}
              />
            </Field>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {/* Category */}
              <Select
                label="Issue Category *"
                value={newTicket.category}
                onChange={e => setNewTicket(prev => ({ ...prev, category: e.target.value }))}
                options={SUPPORT_CATEGORIES}
              />

              {/* Related Transaction / Record Reference */}
              <Field label="Related Reference (Optional)">
                <input
                  type="text"
                  placeholder="e.g. BUK-DEP-829104 or BUK-CARD-829105"
                  value={newTicket.relatedRef}
                  onChange={e => setNewTicket(prev => ({ ...prev, relatedRef: e.target.value }))}
                />
              </Field>
            </div>

            {/* Priority Selector */}
            <div>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 6 }}>
                Priority Level *
              </span>
              <div className="st-priority-selector">
                {TICKET_PRIORITIES.map(p => {
                  const isSelected = newTicket.priority === p.level;
                  return (
                    <button
                      key={p.level}
                      type="button"
                      className={`st-priority-btn ${isSelected ? 'selected' : ''}`}
                      style={{
                        borderColor: isSelected ? p.color : '#cbd5e1',
                        background: isSelected ? p.bg : '#ffffff'
                      }}
                      onClick={() => setNewTicket(prev => ({ ...prev, priority: p.level }))}
                    >
                      <b style={{ color: p.color }}>{p.level}</b>
                    </button>
                  );
                })}
              </div>
              <small style={{ fontSize: 11, color: '#64748b', marginTop: 4, display: 'block' }}>
                Note: <b>Urgent</b> priority triggers an instant alert on our 24/7 treasury desk with guaranteed &lt; 15 min response time.
              </small>
            </div>

            {/* Description */}
            <Field label="Detailed Description *">
              <textarea
                required
                rows={4}
                placeholder="Please describe what happened, expected outcome, transaction hashes, destination addresses, or relevant timestamps..."
                value={newTicket.description}
                onChange={e => setNewTicket(prev => ({ ...prev, description: e.target.value }))}
              />
            </Field>

            {/* Attachments Dropzone */}
            <div>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 6 }}>
                Supporting Documents / Screenshots
              </span>
              <div
                className="st-dropzone"
                onClick={() => handleAddAttachment(true)}
              >
                <Paperclip size={24} style={{ color: '#0284c7', margin: '0 auto' }} />
                <p className="st-dropzone-text">Click to attach transaction receipts, logs, or screenshots</p>
                <span className="st-dropzone-hint">Supported formats: PDF, PNG, JPG, JSON (Max 25MB)</span>
              </div>

              {/* Selected attachment chips */}
              {newTicket.attachments.length > 0 && (
                <div className="st-attached-chips">
                  {newTicket.attachments.map((att, i) => (
                    <div key={i} className="st-chip">
                      <Paperclip size={12} />
                      <span>{att.name} ({att.size})</span>
                      <button
                        type="button"
                        onClick={() => setNewTicket(prev => ({
                          ...prev,
                          attachments: prev.attachments.filter((_, idx) => idx !== i)
                        }))}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </form>
        </Modal>
      )}

      {/* 5. Support Contact Channels Modal */}
      {showEmergencyModal && (
        <Modal
          title="24/7 Customer Support & Help Desk"
          desc="Reach our support specialists directly for quick assistance."
          onClose={() => setShowEmergencyModal(false)}
          size="md"
          footer={
            <Button onClick={() => setShowEmergencyModal(false)}>Close</Button>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1e40af', fontWeight: 700, fontSize: 13.5, marginBottom: 4 }}>
                <Headphones size={18} />
                Direct Customer Support Line
              </div>
              <p style={{ margin: 0, fontSize: 12.5, color: '#1e3a8a', lineHeight: 1.5 }}>
                Our team is available 24/7 to answer your questions and assist with your account. Please have your <b>Account UID (1006767)</b> ready when contacting us.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <a
                href="tel:+18005922858"
                className="st-emergency-card"
                style={{ padding: 16 }}
              >
                <div className="st-em-icon-wrap" style={{ background: '#eff6ff', color: '#2563eb' }}>
                  <PhoneCall size={20} />
                </div>
                <div className="st-em-text">
                  <b>Toll-Free Customer Support Helpline</b>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', fontFamily: 'monospace', marginTop: 2 }}>
                    +1 (800) 592-2858
                  </span>
                  <small style={{ color: '#16a34a', fontWeight: 600 }}>Toll-Free · Available 24/7</small>
                </div>
              </a>

              <a
                href="https://t.me/bukremittance"
                target="_blank"
                rel="noreferrer"
                className="st-emergency-card"
                style={{ padding: 16 }}
              >
                <div className="st-em-icon-wrap" style={{ background: '#e0f2fe', color: '#0284c7' }}>
                  <MessageSquare size={20} />
                </div>
                <div className="st-em-text">
                  <b>Telegram Support Chat</b>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', fontFamily: 'monospace', marginTop: 2 }}>
                    @BukSupportDesk
                  </span>
                  <small style={{ color: '#0284c7', fontWeight: 600 }}>Fast response instant messaging</small>
                </div>
                <ExternalLink size={16} style={{ marginLeft: 'auto', color: '#94a3b8' }} />
              </a>

              <a
                href="mailto:support@bukremittance.com"
                className="st-emergency-card"
                style={{ padding: 16 }}
              >
                <div className="st-em-icon-wrap" style={{ background: '#f0fdf4', color: '#16a34a' }}>
                  <Mail size={20} />
                </div>
                <div className="st-em-text">
                  <b>Official Email Support</b>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', fontFamily: 'monospace', marginTop: 2 }}>
                    support@bukremittance.com
                  </span>
                  <small style={{ color: '#64748b', fontWeight: 600 }}>General inquiries and account requests</small>
                </div>
                <ExternalLink size={16} style={{ marginLeft: 'auto', color: '#94a3b8' }} />
              </a>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
