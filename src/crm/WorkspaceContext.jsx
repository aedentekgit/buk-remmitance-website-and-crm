import { createContext, useContext } from 'react';
import { initialSupportTickets } from './support-data';

export { initialSupportTickets };

export const WorkspaceContext = createContext(null);
export const useW = () => useContext(WorkspaceContext);

export const uid = () => crypto.randomUUID();
export const money = (n, c = 'USDT') =>
  `${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${c}`.trim();
export const date = s =>
  new Date(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export const defaultUsdAccount = {
  accountName: 'Multi-Chain Corporate Vault',
  accountNumber: '849201',
  routingNumber: '026009593',
  swiftBic: 'BUKRUS33XXX',
  bankName: 'Buk Partner Bank, N.A.',
  accountType: 'Corporate Treasury',
  currency: 'USDT',
  status: 'Active'
};

export const initialRecords = [
  {
    id: 'buk-rec-1',
    reference: 'BUK-DEP-829104',
    created: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    status: 'Pending',
    kind: 'Deposit',
    currency: 'USDT',
    sourceAsset: 'USDT',
    network: 'TRC20',
    amount: 1000,
    beneficiary: 'Corporate Vault',
    destination: 'TXnK9872XqM9821aZ839bK2f9901MqaP',
    purpose: 'On-chain USDT deposit',
    note: 'USDT (TRC20) deposit · Awaiting block confirmations'
  },
  {
    id: 'buk-rec-2',
    reference: 'BUK-DEP-829103',
    created: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    status: 'Transferred',
    kind: 'Deposit',
    currency: 'USDT',
    sourceAsset: 'USDT',
    network: 'ERC20',
    amount: 5000,
    beneficiary: 'Corporate Vault',
    destination: '0x71C82901aMqaP9901839bK2',
    purpose: 'Corporate Treasury deposit',
    note: 'USDT (ERC20) transferred on-chain'
  },
  {
    id: 'buk-card-1',
    reference: 'BUK-CARD-829105',
    created: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    status: 'Completed',
    kind: 'Card payment',
    currency: 'USDT',
    receiving: 'USD',
    payoutType: 'card',
    amount: 342.50,
    beneficiary: 'AWS Cloud Services',
    destination: 'Debit Card •••• 4892',
    purpose: 'Cloud server hosting & infrastructure',
    note: 'Visa Platinum corporate debit transaction',
    cardLast4: '4892',
    cardBrand: 'Visa Platinum',
    channel: 'Online / SaaS',
    authCode: 'AUTH-710294'
  },
  {
    id: 'buk-rec-3',
    reference: 'BUK-DEP-829102',
    created: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'Completed',
    kind: 'Deposit',
    currency: 'USDT',
    sourceAsset: 'USDT',
    network: 'TRC20',
    amount: 25000,
    beneficiary: 'Corporate Vault',
    destination: 'TXnK9872XqM9821aZ839bK2f9901MqaP',
    purpose: 'On-chain USDT deposit',
    note: '25,000 USDT (TRC20) deposit credited'
  },
  {
    id: 'buk-card-2',
    reference: 'BUK-CARD-829104',
    created: new Date(Date.now() - 86400000 * 2.5).toISOString(),
    status: 'Completed',
    kind: 'Card payment',
    currency: 'USDT',
    receiving: 'USD',
    payoutType: 'card',
    amount: 72.00,
    beneficiary: 'Google Workspace',
    destination: 'Debit Card •••• 4892',
    purpose: 'Enterprise productivity suite licenses',
    note: 'Recurring monthly SaaS subscription',
    cardLast4: '4892',
    cardBrand: 'Visa Platinum',
    channel: 'Subscriptions',
    authCode: 'AUTH-552190'
  },
  {
    id: 'buk-rec-4',
    reference: 'BUK-PAY-829101',
    created: new Date(Date.now() - 86400000 * 3).toISOString(),
    status: 'Completed',
    kind: 'Transfer to bank',
    currency: 'USDT',
    receiving: 'USD',
    payoutType: 'bank',
    amount: 15200,
    beneficiary: 'Apex Clearing Corp',
    destination: 'Chase Bank •••• 4912',
    purpose: 'Supplier payment',
    note: 'USD Bank Wire transfer'
  },
  {
    id: 'buk-card-3',
    reference: 'BUK-CARD-829103',
    created: new Date(Date.now() - 86400000 * 4).toISOString(),
    status: 'Completed',
    kind: 'Card payment',
    currency: 'USDT',
    receiving: 'USD',
    payoutType: 'card',
    amount: 150.00,
    beneficiary: 'Figma Enterprise',
    destination: 'Debit Card •••• 4892',
    purpose: 'Annual design software license',
    note: 'E-commerce software subscription',
    cardLast4: '4892',
    cardBrand: 'Visa Platinum',
    channel: 'Subscriptions',
    authCode: 'AUTH-492108'
  },
  {
    id: 'buk-card-4',
    reference: 'BUK-CARD-829102',
    created: new Date(Date.now() - 86400000 * 6).toISOString(),
    status: 'Completed',
    kind: 'Card payment',
    currency: 'USDT',
    receiving: 'USD',
    payoutType: 'card',
    amount: 45.80,
    beneficiary: 'Uber for Business',
    destination: 'Debit Card •••• 4892',
    purpose: 'Executive airport client transfer',
    note: 'Contactless mobile transaction',
    cardLast4: '4892',
    cardBrand: 'Visa Platinum',
    channel: 'Contactless',
    authCode: 'AUTH-330192'
  },
  {
    id: 'buk-rec-crypto',
    reference: 'BUK-CRYPTO-829102',
    created: new Date(Date.now() - 86400000 * 8).toISOString(),
    status: 'Completed',
    kind: 'Crypto transfer',
    currency: 'USDT',
    receiving: 'USDT',
    payoutType: 'crypto',
    network: 'TRC20',
    amount: 650,
    beneficiary: 'TRC Liquidity Vault',
    destination: 'TXq9821aZ839bK2f9901MqaP',
    purpose: 'Crypto settlement',
    note: 'TRC20 USDT transfer'
  },
  {
    id: 'buk-card-5',
    reference: 'BUK-CARD-829101',
    created: new Date(Date.now() - 86400000 * 12).toISOString(),
    status: 'Completed',
    kind: 'Card payment',
    currency: 'USDT',
    receiving: 'USD',
    payoutType: 'card',
    amount: 84.90,
    beneficiary: 'Online Services Ltd',
    destination: 'Debit Card •••• 4892',
    purpose: 'Software subscriptions',
    note: 'Corporate debit card transaction',
    cardLast4: '4892',
    cardBrand: 'Visa Platinum',
    channel: 'Online / SaaS',
    authCode: 'AUTH-842910'
  },
  {
    id: 'buk-card-6',
    reference: 'BUK-CARD-829100',
    created: new Date(Date.now() - 86400000 * 14).toISOString(),
    status: 'Pending',
    kind: 'Card payment',
    currency: 'USDT',
    receiving: 'USD',
    payoutType: 'card',
    amount: 500.00,
    beneficiary: 'Chase Bank ATM #401',
    destination: 'Debit Card •••• 4892',
    purpose: 'Executive travel cash withdrawal',
    note: 'ATM cash dispensing · Pending final clearance',
    cardLast4: '4892',
    cardBrand: 'Visa Platinum',
    channel: 'ATM Cash',
    authCode: 'AUTH-119402'
  },
  {
    id: 'buk-rec-5',
    reference: 'BUK-DEP-829100',
    created: new Date().toISOString(),
    status: 'Processing',
    kind: 'Deposit',
    currency: 'USDT',
    sourceAsset: 'USDT',
    network: 'ERC20',
    amount: 5000,
    beneficiary: 'Corporate Vault',
    destination: '0x71C9d300e84b80e816a7605D8481352A8e2b839F',
    purpose: 'ERC20 USDT deposit',
    note: '5,000 USDT deposit awaiting confirmation'
  }
];

export const initialBeneficiaries = [
  {
    id: 'b-1',
    name: 'Apex Clearing Corp',
    email: 'settlement@apexclearing.com',
    relationship: 'Business partner',
    type: 'Business',
    payoutType: 'bank',
    currency: 'USD',
    country: 'US',
    bankName: 'JPMorgan Chase',
    routingNumber: '021000021',
    destination: 'Chase Bank •••• 4912'
  },
  {
    id: 'b-2',
    name: 'TRC Liquidity Vault',
    email: 'ops@liquidityvault.io',
    relationship: 'Business partner',
    type: 'Business',
    payoutType: 'crypto',
    currency: 'USDT',
    country: 'SG',
    network: 'TRC20',
    destination: 'TXnK9872XqM9821aZ839bK2f9901MqaP'
  },
  {
    id: 'b-3',
    name: 'Ethereum Treasury Wallet',
    email: 'finance@web3holdings.com',
    relationship: 'Self',
    type: 'Business',
    payoutType: 'crypto',
    currency: 'USDT',
    country: 'US',
    network: 'ERC20',
    destination: '0x71C9d300e84b80e816a7605D8481352A8e2b839F'
  }
];

export const DEPOSIT_ADDRESSES = {
  TRC20: 'TXnK9872XqM9821aZ839bK2f9901MqaP',
  ERC20: '0x71C9d300e84b80e816a7605D8481352A8e2b839F',
  BEP20: '0x71C9d300e84b80e816a7605D8481352A8e2b839F'
};

export function download(name, text) {
  const u = URL.createObjectURL(
    new Blob([text], {
      type: name.endsWith('.json') ? 'application/json' : 'text/csv;charset=utf-8'
    })
  );
  const a = document.createElement('a');
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
