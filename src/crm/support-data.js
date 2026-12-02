export const SUPPORT_CATEGORIES = [
  'Funding & Deposits',
  'Bank Remittance & Payouts',
  'Corporate Cards',
  'KYC & Compliance',
  'API & Developer Webhooks',
  'Billing & Treasury Accounts',
  'Account Security & Access',
  'Other / General Inquiry'
];

export const TICKET_PRIORITIES = [
  { level: 'Urgent', sla: '< 15 mins (24/7 Priority)', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  { level: 'High', sla: '< 1 hour', color: '#ea580c', bg: '#fff7ed', border: '#ffedd5' },
  { level: 'Medium', sla: '< 4 hours', color: '#0284c7', bg: '#f0f9ff', border: '#e0f2fe' },
  { level: 'Low', sla: '< 24 hours', color: '#4b5563', bg: '#f9fafb', border: '#f3f4f6' }
];

export const TICKET_STATUSES = [
  { key: 'all', label: 'All Tickets' },
  { key: 'Open', label: 'Open', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  { key: 'In Progress', label: 'In Progress', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  { key: 'Waiting on Customer', label: 'Waiting on Customer', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  { key: 'Resolved', label: 'Resolved', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  { key: 'Closed', label: 'Closed', color: '#64748b', bg: '#f1f5f9', border: '#e2e8f0' }
];

export const SUPPORT_AGENTS = {
  'sarah-chen': {
    name: 'Sarah Chen',
    role: 'Senior Customer Support Specialist',
    initials: 'SC',
    avatarBg: '#143d7c',
    badge: 'Customer Support',
    online: true
  },
  'marcus-vance': {
    name: 'Marcus Vance',
    role: 'Verification & Compliance Officer',
    initials: 'MV',
    avatarBg: '#143d7c',
    badge: 'Verification & KYC',
    online: true
  },
  'dev-support': {
    name: 'Elena Rostova',
    role: 'Technical Integration Lead',
    initials: 'ER',
    avatarBg: '#143d7c',
    badge: 'Technical Support',
    online: true
  },
  'card-support': {
    name: 'David Kim',
    role: 'Card & Payment Operations',
    initials: 'DK',
    avatarBg: '#143d7c',
    badge: 'Payment Operations',
    online: false
  }
};

export const initialSupportTickets = [
  {
    id: 'TKT-84920',
    subject: 'USDT deposit confirmation delay on TRC20 network',
    category: 'Funding & Deposits',
    priority: 'Urgent',
    status: 'In Progress',
    created: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    updated: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    relatedRef: 'BUK-DEP-829104',
    assignedAgent: SUPPORT_AGENTS['sarah-chen'],
    unreadByCustomer: true,
    clientEmail: 'workspace@bukremittance.com',
    clientName: 'Alex Adam',
    clientProfileId: 'default-alex',
    messages: [
      {
        id: 'msg-1',
        sender: 'user',
        authorName: 'Alex Adam',
        authorRole: 'Treasury Manager',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        text: 'Hello, I initiated a deposit of 1,000 USDT on TRC20 network approximately 45 minutes ago. The blockchain explorer shows 19 confirmations on TronScan, but our corporate dashboard still shows the status as "Pending". Could you please expedite the internal verification?',
        attachments: [
          { name: 'tronscan_tx_confirmation.pdf', size: '245 KB', type: 'application/pdf' }
        ]
      },
      {
        id: 'msg-3',
        sender: 'agent',
        authorName: 'Sarah Chen',
        authorRole: 'Senior Treasury Specialist',
        timestamp: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
        text: 'Hello Alex, thanks for reaching out. I have located your on-chain transaction hash on TRC20 for 1,000 USDT. Our automated deposit indexer experienced a temporary sync latency with Tron RPC node #3. I am currently running a manual validation sync directly with your Corporate Vault address.',
        attachments: []
      },
      {
        id: 'msg-4',
        sender: 'agent',
        authorName: 'Sarah Chen',
        authorRole: 'Senior Treasury Specialist',
        timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
        text: 'Quick update: The manual block re-index is 90% completed. Your vault balance will reflect the credited 1,000 USDT within the next 3-5 minutes. I will leave this ticket open until you confirm receipt on your dashboard.',
        attachments: []
      }
    ]
  },
  {
    id: 'TKT-84915',
    subject: 'Request to increase corporate daily card spend limit to $25,000',
    category: 'Corporate Cards',
    priority: 'High',
    status: 'Waiting on Customer',
    created: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    updated: new Date(Date.now() - 1000 * 60 * 60 * 1.5).toISOString(),
    relatedRef: 'BUK-CARD-829105',
    assignedAgent: SUPPORT_AGENTS['card-support'],
    unreadByCustomer: false,
    clientEmail: 'workspace@bukremittance.com',
    clientName: 'Alex Adam',
    clientProfileId: 'default-alex',
    messages: [
      {
        id: 'msg-101',
        sender: 'user',
        authorName: 'Alex Adam',
        authorRole: 'Treasury Manager',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
        text: 'Our team is preparing for end-of-month cloud computing server renewals with AWS and Google Cloud. Our current card limit is $5,000 daily. We would like to request an upgrade of the daily card spending limit to $25,000 on our Visa Platinum corporate card (•••• 4892).'
      },
      {
        id: 'msg-102',
        sender: 'agent',
        authorName: 'David Kim',
        authorRole: 'Card Operations Manager',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 1.5).toISOString(),
        text: 'Hello Alex, we can gladly process this limit increase. Because your corporate account already has verified KYB status, we only require a brief confirmation: please confirm whether you require this as a permanent limit or a 30-day temporary boost. If permanent, please upload an estimated monthly cloud expense invoice or projected budget.',
        attachments: [
          { name: 'card_limit_request_guidelines.pdf', size: '110 KB', type: 'application/pdf' }
        ]
      }
    ]
  },
  {
    id: 'TKT-84892',
    subject: 'Webhook HMAC-SHA256 signature verification in Sandbox',
    category: 'API & Developer Webhooks',
    priority: 'Medium',
    status: 'Open',
    created: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    updated: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    relatedRef: 'API-KEY-89420',
    assignedAgent: SUPPORT_AGENTS['dev-support'],
    unreadByCustomer: false,
    clientEmail: 'workspace@bukremittance.com',
    clientName: 'Alex Adam',
    clientProfileId: 'default-alex',
    messages: [
      {
        id: 'msg-201',
        sender: 'user',
        authorName: 'Alex Adam',
        authorRole: 'Treasury Manager',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
        text: 'We are testing webhook events in the Interactive Sandbox for payment.received. The `x-buk-signature` header header seems to compute differently on our Node.js crypto handler compared to the documentation example. Could your developer team provide a sample snippet using Node.js crypto.createHmac?'
      }
    ]
  },
  {
    id: 'TKT-84840',
    subject: 'Tier 2 Corporate KYB Verification approved for multi-currency payouts',
    category: 'KYC & Compliance',
    priority: 'Medium',
    status: 'Resolved',
    created: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated: new Date(Date.now() - 86400000 * 1).toISOString(),
    relatedRef: 'KYB-DOC-7729',
    assignedAgent: SUPPORT_AGENTS['marcus-vance'],
    unreadByCustomer: false,
    clientEmail: 'workspace@bukremittance.com',
    clientName: 'Alex Adam',
    clientProfileId: 'default-alex',
    messages: [
      {
        id: 'msg-301',
        sender: 'user',
        authorName: 'Alex Adam',
        authorRole: 'Treasury Manager',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
        text: 'We submitted the certified certificate of incorporation and beneficial ownership registry documents for Tech Market Solutions LLC. When can we expect verification review?'
      },
      {
        id: 'msg-302',
        sender: 'agent',
        authorName: 'Marcus Vance',
        authorRole: 'Corporate Compliance Officer',
        timestamp: new Date(Date.now() - 86400000 * 1.5).toISOString(),
        text: 'Greetings Alex. I have completed the legal audit of your submitted documents. Everything meets the international AML and FinCEN standards for Tier 2 corporate accounts.'
      },
      {
        id: 'msg-303',
        sender: 'agent',
        authorName: 'Marcus Vance',
        authorRole: 'Corporate Compliance Officer',
        timestamp: new Date(Date.now() - 86400000 * 1).toISOString(),
        text: 'Your corporate profile has been upgraded to Tier 2 Approved! You can now execute unlimited USDT transfers and USD bank wire remittances up to $500,000 per transaction.',
        attachments: [
          { name: 'Tier2_KYB_Certificate_Approved.pdf', size: '380 KB', type: 'application/pdf' }
        ]
      }
    ]
  },
  {
    id: 'TKT-84721',
    subject: 'SWIFT wire transfer fee inquiry for EUR & GBP destination accounts',
    category: 'Bank Remittance & Payouts',
    priority: 'Low',
    status: 'Closed',
    created: new Date(Date.now() - 86400000 * 6).toISOString(),
    updated: new Date(Date.now() - 86400000 * 5).toISOString(),
    relatedRef: 'BUK-PAY-829101',
    assignedAgent: SUPPORT_AGENTS['sarah-chen'],
    unreadByCustomer: false,
    clientEmail: 'workspace@bukremittance.com',
    clientName: 'Alex Adam',
    clientProfileId: 'default-alex',
    messages: [
      {
        id: 'msg-401',
        sender: 'user',
        authorName: 'Alex Adam',
        authorRole: 'Treasury Manager',
        timestamp: new Date(Date.now() - 86400000 * 6).toISOString(),
        text: 'What are the outbound SWIFT intermediary bank charges when sending USD to our European partner accounts in Frankfurt?'
      },
      {
        id: 'msg-402',
        sender: 'agent',
        authorName: 'Sarah Chen',
        authorRole: 'Senior Treasury Specialist',
        timestamp: new Date(Date.now() - 86400000 * 5.8).toISOString(),
        text: 'Hello Alex, all BUK corporate accounts benefit from fixed $15 flat SWIFT charges with OUR instruction code (sender pays fees). The beneficiary receives the exact net amount without intermediary deductions.'
      },
      {
        id: 'msg-403',
        sender: 'user',
        authorName: 'Alex Adam',
        authorRole: 'Treasury Manager',
        timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
        text: 'Excellent, thank you Sarah! That answers my question completely.'
      }
    ]
  },
  {
    id: 'TKT-84680',
    subject: '3D Secure OTP verification timeout on corporate merchant portal',
    category: 'Corporate Cards',
    priority: 'High',
    status: 'Resolved',
    created: new Date(Date.now() - 86400000 * 8).toISOString(),
    updated: new Date(Date.now() - 86400000 * 7.5).toISOString(),
    relatedRef: 'BUK-CARD-791024',
    assignedAgent: SUPPORT_AGENTS['card-support'],
    unreadByCustomer: false,
    clientEmail: 'workspace@bukremittance.com',
    clientName: 'Alex Adam',
    clientProfileId: 'default-alex',
    messages: [
      {
        id: 'msg-501',
        sender: 'user',
        authorName: 'Alex Adam',
        authorRole: 'Treasury Manager',
        timestamp: new Date(Date.now() - 86400000 * 8).toISOString(),
        text: 'When authorizing an equipment purchase on Dell Technologies, the 3DS OTP modal timed out after 30 seconds. Could you check the transaction status?'
      },
      {
        id: 'msg-502',
        sender: 'agent',
        authorName: 'David Kim',
        authorRole: 'Card & Payment Operations',
        timestamp: new Date(Date.now() - 86400000 * 7.5).toISOString(),
        text: 'We reviewed the authorization log with our Visa network gateway. The issuer auth token has been reset and biometric push approval was enabled for your device.'
      }
    ]
  },
  {
    id: 'TKT-84612',
    subject: 'Rate limit expansion request for batch payout endpoints in production',
    category: 'API & Developer Webhooks',
    priority: 'Medium',
    status: 'Closed',
    created: new Date(Date.now() - 86400000 * 12).toISOString(),
    updated: new Date(Date.now() - 86400000 * 11).toISOString(),
    relatedRef: 'API-KEY-89420',
    assignedAgent: SUPPORT_AGENTS['dev-support'],
    unreadByCustomer: false,
    clientEmail: 'workspace@bukremittance.com',
    clientName: 'Alex Adam',
    clientProfileId: 'default-alex',
    messages: [
      {
        id: 'msg-601',
        sender: 'user',
        authorName: 'Alex Adam',
        authorRole: 'Treasury Manager',
        timestamp: new Date(Date.now() - 86400000 * 12).toISOString(),
        text: 'Our monthly payroll disbursement script submits ~200 requests/minute. Current limit is 60 req/min. Can our tier rate limit be increased?'
      },
      {
        id: 'msg-602',
        sender: 'agent',
        authorName: 'Elena Rostova',
        authorRole: 'Technical Integration Lead',
        timestamp: new Date(Date.now() - 86400000 * 11).toISOString(),
        text: 'Rate limit on your production API key has been elevated to 300 requests/minute with a burst tolerance of 50 req/sec.'
      }
    ]
  },
  {
    id: 'TKT-84550',
    subject: 'SEPA Instant payout clearing confirmation for German beneficiary IBAN',
    category: 'Bank Remittance & Payouts',
    priority: 'Low',
    status: 'Resolved',
    created: new Date(Date.now() - 86400000 * 15).toISOString(),
    updated: new Date(Date.now() - 86400000 * 14.8).toISOString(),
    relatedRef: 'BUK-PAY-771920',
    assignedAgent: SUPPORT_AGENTS['sarah-chen'],
    unreadByCustomer: false,
    clientEmail: 'workspace@bukremittance.com',
    clientName: 'Alex Adam',
    clientProfileId: 'default-alex',
    messages: [
      {
        id: 'msg-701',
        sender: 'user',
        authorName: 'Alex Adam',
        authorRole: 'Treasury Manager',
        timestamp: new Date(Date.now() - 86400000 * 15).toISOString(),
        text: 'Can we get an official bank execution statement with the EPC SEPA End-to-End Reference ID for payment BUK-PAY-771920?'
      },
      {
        id: 'msg-702',
        sender: 'agent',
        authorName: 'Sarah Chen',
        authorRole: 'Senior Customer Support Specialist',
        timestamp: new Date(Date.now() - 86400000 * 14.8).toISOString(),
        text: 'The payment successfully cleared via Bundesbank SCT Inst within 4 seconds. The proof of payment receipt has been generated and linked to your records.'
      }
    ]
  },
  {
    id: 'TKT-84490',
    subject: 'Corporate wire trace request (Fedwire IMAD / OMAD lookup)',
    category: 'Funding & Deposits',
    priority: 'High',
    status: 'Closed',
    created: new Date(Date.now() - 86400000 * 18).toISOString(),
    updated: new Date(Date.now() - 86400000 * 17.5).toISOString(),
    relatedRef: 'BUK-DEP-761204',
    assignedAgent: SUPPORT_AGENTS['sarah-chen'],
    unreadByCustomer: false,
    clientEmail: 'workspace@bukremittance.com',
    clientName: 'Alex Adam',
    clientProfileId: 'default-alex',
    messages: [
      {
        id: 'msg-801',
        sender: 'user',
        authorName: 'Alex Adam',
        authorRole: 'Treasury Manager',
        timestamp: new Date(Date.now() - 86400000 * 18).toISOString(),
        text: 'Our remitting bank in New York is asking for the Fedwire IMAD/OMAD confirmation for inward wire $120,000.'
      },
      {
        id: 'msg-802',
        sender: 'agent',
        authorName: 'Sarah Chen',
        authorRole: 'Senior Customer Support Specialist',
        timestamp: new Date(Date.now() - 86400000 * 17.5).toISOString(),
        text: 'IMAD reference 20261106MMQF0001004123 and OMAD reference 20261106B1Q802C000123 have been verified with JPMorgan Chase settlement desk.'
      }
    ]
  },
  {
    id: 'TKT-84410',
    subject: 'Additional corporate virtual cards provisioning for engineering contractor team',
    category: 'Corporate Cards',
    priority: 'Medium',
    status: 'Open',
    created: new Date(Date.now() - 86400000 * 22).toISOString(),
    updated: new Date(Date.now() - 86400000 * 22).toISOString(),
    relatedRef: 'BUK-CARD-751009',
    assignedAgent: SUPPORT_AGENTS['card-support'],
    unreadByCustomer: false,
    clientEmail: 'workspace@bukremittance.com',
    clientName: 'Alex Adam',
    clientProfileId: 'default-alex',
    messages: [
      {
        id: 'msg-901',
        sender: 'user',
        authorName: 'Alex Adam',
        authorRole: 'Treasury Manager',
        timestamp: new Date(Date.now() - 86400000 * 22).toISOString(),
        text: 'We would like to provision 4 virtual Visa debit cards with custom monthly spend allocations for our remote contractors.'
      }
    ]
  }
];
