import React from 'react';
import { FileText, ShieldCheck, Download, History } from 'lucide-react';
import { useW, download } from '../WorkspaceContext';
import { Card, Table, Badge, Button } from '../components/WorkspaceUI';

export default function BillingPage() {
  const w = useW();

  const invoices = [
    {
      id: 'INV-2026-11-001',
      currency: 'USDT',
      amount: 42.5,
      month: 'November 2026',
      status: 'Paid',
      created: '01 Nov 2026',
      due: '15 Nov 2026'
    },
    {
      id: 'INV-2026-10-001',
      currency: 'USDT',
      amount: 118.2,
      month: 'October 2026',
      status: 'Paid',
      created: '01 Oct 2026',
      due: '15 Oct 2026'
    }
  ];

  return (
    <>
      <Card
        title="Fee Schedule"
        desc="Transparent corporate pricing for settlement and remittance"
        icon={FileText}
      >
        <div className="w-card-body">
          <div
            style={{
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: 10,
              padding: '12px 16px',
              display: 'flex',
              gap: 10,
              alignItems: 'center',
              marginBottom: 16
            }}
          >
            <ShieldCheck size={20} style={{ color: '#2563eb', flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: '#1e40af', lineHeight: 1.5 }}>
              Illustrative fee schedule for the demo. Final institutional fees are defined in your corporate service
              agreement.
            </span>
          </div>

          <div className="w-fee-grid">
            <div className="w-fee-card">
              <small>USDT Deposit</small>
              <b>0%</b>
              <span>Network fee by sender</span>
            </div>

            <div className="w-fee-card">
              <small>Crypto Address Transfer</small>
              <b>Network Fee</b>
              <span>TRC20: 1.0 · ERC20: 4.8 · BEP20: 0.3</span>
            </div>

            <div className="w-fee-card">
              <small>Bank Transfer</small>
              <b>0.5%</b>
              <span>Min. 5 USDT</span>
            </div>

            <div className="w-fee-card">
              <small>Debit Card Issue</small>
              <b>5 USDT</b>
              <span>Per corporate card</span>
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <Button
              secondary
              icon={Download}
              onClick={() => {
                download(
                  'buk-fee-schedule.json',
                  JSON.stringify(
                    { deposit: '0%', crypto: 'network_only', bank: '0.5%', debit_card: '5 USDT' },
                    null,
                    2
                  )
                );
                w.notify('Fee schedule downloaded.');
              }}
            >
              Download fee schedule
            </Button>
          </div>
        </div>
      </Card>

      <Card title="Fee Invoices" desc="Monthly corporate statement records" icon={History}>
        <Table heads={['Invoice number', 'Currency', 'Amount', 'Month', 'Status', 'Created', 'Due', 'Action']}>
          {invoices.map(inv => (
            <tr key={inv.id}>
              <td>
                <b>{inv.id}</b>
              </td>
              <td>{inv.currency}</td>
              <td style={{ fontWeight: 700 }}>${Number(inv.amount).toFixed(2)}</td>
              <td>{inv.month}</td>
              <td>
                <Badge>{inv.status}</Badge>
              </td>
              <td>{inv.created}</td>
              <td>{inv.due}</td>
              <td>
                <button
                  type="button"
                  className="w-text-link"
                  onClick={() => w.notify(`Invoice ${inv.id} downloaded.`)}
                >
                  <Download size={14} /> Download
                </button>
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
