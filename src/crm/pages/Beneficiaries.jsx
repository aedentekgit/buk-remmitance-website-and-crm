import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Users, ArrowUpRight, Pencil, Trash2, Landmark, Wallet, Check } from 'lucide-react';
import { useW, uid } from '../WorkspaceContext';
import { Card, Table, Button, Empty, Modal, Field, Select, Icon } from '../components/WorkspaceUI';
import { countries } from '../registration-data';

export function BeneficiaryEditor({ item, onClose, defaultPayoutType = 'bank' }) {
  const w = useW();
  const [payoutType, setPayoutType] = useState(
    item?.payoutType || (item?.currency === 'USDT' ? 'crypto' : 'bank') || defaultPayoutType
  );
  const [d, D] = useState(
    item
      ? {
          ...item,
          destination: item.accountNumber || item.destination || ''
        }
      : {
          name: '',
          email: '',
          relationship: 'Business partner',
          type: 'Business',
          currency: defaultPayoutType === 'bank' ? 'USD' : 'USDT',
          country: defaultPayoutType === 'bank' ? 'US' : 'SG',
          bankName: '',
          bankAddress: '',
          routingNumber: '',
          destination: '',
          beneficiaryAddress: '',
          network: 'TRC20'
        }
  );

  const set = (k, v) => D(x => ({ ...x, [k]: v }));
  const handleTypeChange = t => {
    setPayoutType(t);
    D(x => ({ ...x, payoutType: t, currency: t === 'bank' ? 'USD' : 'USDT' }));
  };

  return (
    <Modal
      title={item ? 'Edit beneficiary' : 'Add beneficiary'}
      desc="Save bank account or crypto wallet receiving details."
      onClose={onClose}
    >
      <div className="w-service-choice" style={{ marginBottom: 18 }}>
        <button
          type="button"
          className={payoutType === 'bank' ? 'selected' : ''}
          onClick={() => handleTypeChange('bank')}
        >
          <Icon icon={Landmark} />
          <span>
            <b>Bank Account</b>
            <small>USD Wire / ACH / SWIFT</small>
          </span>
          <span className="w-radio">{payoutType === 'bank' && <Check size={13} />}</span>
        </button>
        <button
          type="button"
          className={payoutType === 'crypto' ? 'selected' : ''}
          onClick={() => handleTypeChange('crypto')}
        >
          <Icon icon={Wallet} />
          <span>
            <b>Crypto Wallet</b>
            <small>USDT (TRC20 / ERC20 / BEP20)</small>
          </span>
          <span className="w-radio">{payoutType === 'crypto' && <Check size={13} />}</span>
        </button>
      </div>

      <form
        className="w-form"
        onSubmit={e => {
          e.preventDefault();
          const b = {
            ...d,
            id: item?.id || uid(),
            payoutType,
            currency: payoutType === 'bank' ? 'USD' : 'USDT',
            destination:
              payoutType === 'bank'
                ? (d.bankName ? d.bankName + ' · ' : '') + d.destination
                : d.destination,
            bankName: d.bankName,
            bankAddress: d.bankAddress,
            routingNumber: d.routingNumber,
            accountNumber: d.destination,
            beneficiaryAddress: d.beneficiaryAddress
          };
          w.B(bs => (item ? bs.map(x => (x.id === item.id ? b : x)) : [b, ...bs]));
          w.notify('Beneficiary saved.');
          onClose();
        }}
      >
        {payoutType === 'bank' ? (
          <div className="w-form-grid">
            <Field
              label="Bank Name"
              required
              value={d.bankName || ''}
              onChange={e => set('bankName', e.target.value)}
              placeholder="e.g. JPMorgan Chase Bank, N.A."
            />
            <Field
              label="Bank address"
              required
              value={d.bankAddress || ''}
              onChange={e => set('bankAddress', e.target.value)}
              placeholder="e.g. 270 Park Avenue, New York, NY 10017"
            />
            <Field
              label="Bank SWIFT"
              required
              value={d.routingNumber || ''}
              onChange={e => set('routingNumber', e.target.value)}
              placeholder="e.g. CHASUS33XXX"
            />
            <Field
              label="Beneficiary account"
              required
              value={d.destination}
              onChange={e => set('destination', e.target.value)}
              placeholder="e.g. 849201849201"
            />
            <Field
              label="Beneficiary Name"
              required
              value={d.name}
              onChange={e => set('name', e.target.value)}
              placeholder="e.g. Apex Global Technologies Ltd"
            />
            <Field
              label="Beneficiary address"
              required
              value={d.beneficiaryAddress || ''}
              onChange={e => set('beneficiaryAddress', e.target.value)}
              placeholder="e.g. 450 Lexington Avenue, Suite 1400, New York, NY 10017"
            />
          </div>
        ) : (
          <div className="w-form-grid">
            <Field
              label="Wallet label or recipient name"
              required
              value={d.name}
              onChange={e => set('name', e.target.value)}
              placeholder="e.g. Apex Global Corp"
            />
            <Select
              label="Network"
              options={['TRC20', 'ERC20', 'BEP20']}
              value={d.network}
              onChange={e => set('network', e.target.value)}
            />
            <div style={{ gridColumn: '1 / -1' }}>
              <Field
                label="USDT Wallet receiving address"
                required
                value={d.destination}
                onChange={e => set('destination', e.target.value)}
                placeholder="e.g. TXnK9872XqM9821aZ... or 0x71C9..."
              />
            </div>
          </div>
        )}

        <div className="w-actions w-form-end" style={{ marginTop: 20 }}>
          <Button secondary onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" icon={Check}>
            Save beneficiary
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Beneficiaries() {
  const w = useW();
  const [q, Q] = useState('');
  const [filterType, F] = useState('all');
  const [edit, E] = useState(null);
  const [remove, R] = useState(null);

  const rows = w.beneficiaries.filter(b => {
    const matchText = `${b.name} ${b.email} ${b.destination}`.toLowerCase().includes(q.toLowerCase());
    const isCrypto = b.payoutType === 'crypto' || b.currency === 'USDT';
    const matchType =
      filterType === 'all' ||
      (filterType === 'bank' && !isCrypto) ||
      (filterType === 'crypto' && isCrypto);
    return matchText && matchType;
  });

  return (
    <>
      <Card>
        <div
          style={{
            display: 'flex',
            gap: 12,
            padding: '16px 20px',
            borderBottom: '1px solid #edf2f8',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', flex: 1, minWidth: 260 }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <input
                className="w-field"
                style={{ width: '100%', padding: '9px 12px', border: '1px solid #dce5f2', borderRadius: 8 }}
                placeholder="Search by name, email, or account / address..."
                value={q}
                onChange={e => Q(e.target.value)}
              />
            </div>

            <div className="w-filter-chips">
              <button
                type="button"
                className={'w-chip-btn ' + (filterType === 'all' ? 'active' : '')}
                onClick={() => F('all')}
              >
                All
              </button>
              <button
                type="button"
                className={'w-chip-btn ' + (filterType === 'bank' ? 'active' : '')}
                onClick={() => F('bank')}
              >
                Bank Accounts
              </button>
              <button
                type="button"
                className={'w-chip-btn ' + (filterType === 'crypto' ? 'active' : '')}
                onClick={() => F('crypto')}
              >
                Crypto Wallets
              </button>
            </div>
          </div>

          <Button icon={Plus} onClick={() => E({})}>
            Add beneficiary
          </Button>
        </div>

        {rows.length ? (
          <Table heads={['Beneficiary', 'Destination details', 'Type', 'Country / Network', 'Actions']}>
            {rows.map(b => {
              const isCrypto = b.payoutType === 'crypto' || b.currency === 'USDT';
              return (
                <tr key={b.id}>
                  <td>
                    <b>{b.name}</b>
                    <small>
                      {[b.email, b.relationship].filter(Boolean).join(' · ') ||
                        (isCrypto ? b.network || 'TRC20' : b.bankName || 'Bank Account')}
                    </small>
                  </td>
                  <td>
                    <b style={isCrypto ? { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace', fontSize: 13, wordBreak: 'break-all' } : {}}>
                      {b.destination}
                    </b>
                    <small>{isCrypto ? `Network: ${b.network || 'TRC20'}` : b.bankName || 'Bank Wire'}</small>
                  </td>
                  <td>
                    <span className={'w-type-pill ' + (isCrypto ? 'crypto' : 'bank')}>
                      {isCrypto ? 'Crypto Wallet' : 'Bank Account'}
                    </span>
                  </td>
                  <td style={{ color: '#334155', fontWeight: 500 }}>
                    {isCrypto
                      ? b.network || 'TRC20'
                      : b.bankName || countries.find(c => c.value === b.country)?.label || b.country || 'Global Bank'}
                  </td>
                  <td>
                    <div className="w-actions">
                      <Link
                        className="w-text-link"
                        to={isCrypto ? '/crm/transfer-crypto' : '/crm/transfer-bank'}
                        state={{ beneficiary: b.id }}
                      >
                        Send <ArrowUpRight size={14} />
                      </Link>
                      <button className="w-icon-btn" aria-label={'Edit ' + b.name} onClick={() => E(b)}>
                        <Pencil size={15} />
                      </button>
                      <button className="w-icon-btn" aria-label={'Remove ' + b.name} onClick={() => R(b)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </Table>
        ) : (
          <Empty
            icon={Users}
            title={q ? 'No matching beneficiaries' : 'No beneficiaries added yet'}
            text="Add a bank account or crypto wallet to use when transferring funds."
            action={
              <Button secondary icon={Plus} onClick={() => E({})}>
                Add beneficiary
              </Button>
            }
          />
        )}
      </Card>

      {edit && <BeneficiaryEditor item={edit.id ? edit : null} onClose={() => E(null)} />}

      {remove && (
        <Modal title="Remove this beneficiary?" desc={remove.name} onClose={() => R(null)} size="sm">
          <p>Existing transaction records will remain in your payments history.</p>
          <div className="w-actions w-form-end" style={{ marginTop: 20 }}>
            <Button secondary onClick={() => R(null)}>
              Cancel
            </Button>
            <Button
              icon={Trash2}
              onClick={() => {
                w.B(bs => bs.filter(b => b.id !== remove.id));
                R(null);
                w.notify('Beneficiary removed.');
              }}
            >
              Remove
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
