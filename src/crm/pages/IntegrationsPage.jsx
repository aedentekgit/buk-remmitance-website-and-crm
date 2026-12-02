import React, { useState } from 'react';
import { Code2, Webhook, Plus, Download, Copy, Trash2, Play, Check } from 'lucide-react';
import { useW, uid, download } from '../WorkspaceContext';
import { Card, Table, Empty, Button, Modal, Field, Select, Icon, Badge } from '../components/WorkspaceUI';

export default function IntegrationsPage() {
  const w = useW();
  const [tab, T] = useState('API clients');
  const [modal, M] = useState('');
  const [d, D] = useState({ name: '', url: '', event: 'Payment request created' });
  const set = (k, v) => D(x => ({ ...x, [k]: v }));

  return (
    <>
      <div className="w-developer-banner">
        <Icon icon={Code2} large />
        <div>
          <h2>Build the connection your business needs.</h2>
          <p>Configure client and webhook previews for your multi-chain payment workflows.</p>
        </div>
        <Button
          secondary
          icon={Download}
          onClick={() =>
            download(
              'buk-integration-preview.json',
              JSON.stringify({ environment: 'design-only', clients: w.clients, webhooks: w.hooks }, null, 2)
            )
          }
        >
          Export configuration
        </Button>
      </div>

      <div className="w-tabs" role="tablist">
        {[
          { id: 'API clients', label: 'API clients', icon: Code2 },
          { id: 'Webhooks', label: 'Webhooks', icon: Webhook }
        ].map(({ id, label, icon: Icon }) => (
          <button role="tab" aria-selected={tab === id} key={id} onClick={() => T(id)}>
            <Icon size={16} className="w-tab-icon" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <Card
        title={tab}
        icon={tab === 'Webhooks' ? Webhook : Code2}
        action={
          <Button icon={Plus} onClick={() => M(tab === 'Webhooks' ? 'hook' : 'client')}>
            Add {tab === 'Webhooks' ? 'webhook' : 'client'}
          </Button>
        }
      >
        {tab === 'API clients' ? (
          w.clients.length ? (
            <Table heads={['Client name', 'Preview reference', 'Permission', 'Actions']}>
              {w.clients.map(c => (
                <tr key={c.id}>
                  <td>
                    <b>{c.name}</b>
                    <small>Design only · not an API credential</small>
                  </td>
                  <td>
                    <code>{c.reference}</code>
                  </td>
                  <td>Payment workflow preview</td>
                  <td>
                    <div className="w-actions">
                      <button className="w-icon-btn" aria-label={'Copy ' + c.name} onClick={() => w.copy(c.reference)}>
                        <Copy size={17} />
                      </button>
                      <button
                        className="w-icon-btn"
                        aria-label={'Delete ' + c.name}
                        onClick={() => w.CL(cs => cs.filter(x => x.id !== c.id))}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty
              icon={Code2}
              title="Start with an API client"
              text="Create a client configuration preview. Real API credentials are not generated."
            />
          )
        ) : w.hooks.length ? (
          <Table heads={['Name / URL', 'Event', 'Last test', 'Actions']}>
            {w.hooks.map(h => (
              <tr key={h.id}>
                <td>
                  <b>{h.name}</b>
                  <small>{h.url}</small>
                </td>
                <td>{h.event}</td>
                <td>
                  <Badge>{h.tested ? 'Completed simulation' : 'Not tested'}</Badge>
                </td>
                <td>
                  <div className="w-actions">
                    <button
                      className="w-text-link"
                      onClick={() => {
                        w.H(hs => hs.map(x => (x.id === h.id ? { ...x, tested: true } : x)));
                        w.notify('Webhook simulated.');
                      }}
                    >
                      <Play size={15} />
                      Test
                    </button>
                    <button
                      className="w-icon-btn"
                      aria-label={'Remove ' + h.name}
                      onClick={() => w.H(hs => hs.filter(x => x.id !== h.id))}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty
            icon={Webhook}
            title="Let events guide the next step"
            text="Add a destination and event, then test the local delivery state."
          />
        )}
      </Card>

      {modal && (
        <Modal title={modal === 'hook' ? 'Add webhook preview' : 'Create API client preview'} onClose={() => M('')}>
          <form
            className="w-form"
            onSubmit={e => {
              e.preventDefault();
              if (modal === 'hook') {
                w.H(hs => [{ ...d, id: uid(), tested: false }, ...hs]);
              } else {
                w.CL(cs => [{ name: d.name, id: uid(), reference: 'preview_client_' + uid().slice(0, 8) }, ...cs]);
              }
              M('');
              D({ name: '', url: '', event: 'Payment request created' });
              w.notify('Configuration saved in this session.');
            }}
          >
            <Field label="Name" required value={d.name} onChange={e => set('name', e.target.value)} />
            {modal === 'hook' && (
              <>
                <Field
                  label="HTTPS destination URL"
                  type="url"
                  required
                  placeholder="https://api.example.com/webhook"
                  value={d.url}
                  onChange={e => set('url', e.target.value)}
                />
                <Select
                  label="Event type"
                  options={[
                    'Payment request created',
                    'Transfer completed',
                    'Balance adjusted',
                    'Card transaction'
                  ]}
                  value={d.event}
                  onChange={e => set('event', e.target.value)}
                />
              </>
            )}
            <Button type="submit" icon={Check}>
              Save configuration
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}
