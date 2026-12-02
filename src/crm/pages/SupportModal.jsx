import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowUpRight, Headphones, FileText, Send, LifeBuoy, PlusCircle } from 'lucide-react';
import { Modal, Empty, Icon, Select, Field, Button } from '../components/WorkspaceUI';
import { useW } from '../WorkspaceContext';
import { SUPPORT_CATEGORIES, SUPPORT_AGENTS } from '../support-data';

export default function SupportModal({ onClose }) {
  const nav = useNavigate();
  const w = useW();
  const [done, setDone] = useState(false);
  const [category, setCategory] = useState(SUPPORT_CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [createdId, setCreatedId] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    const newId = 'TKT-' + Math.floor(10000 + Math.random() * 90000);
    const assignedAgentKey = category.includes('Card')
      ? 'card-support'
      : category.includes('API')
      ? 'dev-support'
      : category.includes('KYC')
      ? 'marcus-vance'
      : 'sarah-chen';

    const newTicketObj = {
      id: newId,
      subject: subject.trim(),
      category: category,
      priority: 'High',
      status: 'Open',
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      relatedRef: 'BUK-TX-' + String(Date.now()).slice(-6),
      assignedAgent: SUPPORT_AGENTS[assignedAgentKey] || SUPPORT_AGENTS['sarah-chen'],
      unreadByCustomer: false,
      clientEmail: w?.userEmail || 'workspace@bukremittance.com',
      clientName: w?.userName || 'Alex Adam',
      clientProfileId: w?.selected?.id || 'default',
      messages: [
        {
          id: 'msg-' + Date.now(),
          sender: 'user',
          authorName: w?.userName || 'Alex Adam',
          authorRole: w?.selected?.accountType === 'business' ? 'Corporate Client' : 'Client Account',
          timestamp: new Date().toISOString(),
          text: message.trim(),
          attachments: []
        }
      ]
    };

    if (w?.createTicket) {
      w.createTicket(newTicketObj);
    }
    if (w?.notify) {
      w.notify(`Ticket #${newId} created successfully!`);
    }

    setCreatedId(newId);
    setDone(true);
  };

  return (
    <Modal
      title="How can we help?"
      desc="Create a high-priority ticket or reach our 24/7 corporate desk."
      onClose={onClose}
    >
      {done ? (
        <Empty
          icon={CheckCircle2}
          title={`Ticket #${createdId} created!`}
          text="Your issue has been dispatched to the treasury operations desk with High Priority response SLA."
          action={
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 12 }}>
              <Button
                icon={LifeBuoy}
                onClick={() => {
                  onClose();
                  nav(`/crm/tickets?id=${createdId}`);
                }}
              >
                View Ticket Thread
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <button
              type="button"
              className="w-btn w-secondary"
              style={{ flex: 1, justifyContent: 'center', fontSize: 12.5 }}
              onClick={() => {
                onClose();
                nav('/crm/tickets');
              }}
            >
              <LifeBuoy size={16} />
              <span>Go to Tickets Portal</span>
            </button>
            <a
              className="w-btn w-secondary"
              href="mailto:support@bukremittance.com"
              style={{ flex: 1, justifyContent: 'center', fontSize: 12.5, textDecoration: 'none' }}
            >
              <Headphones size={16} />
              <span>Direct Email</span>
            </a>
          </div>

          <form className="w-form" onSubmit={handleSubmit}>
            <Field label="Subject / Summary *">
              <input
                required
                type="text"
                placeholder="What do you need assistance with?"
                value={subject}
                onChange={e => setSubject(e.target.value)}
              />
            </Field>

            <Select
              label="Issue Category *"
              value={category}
              onChange={e => setCategory(e.target.value)}
              options={SUPPORT_CATEGORIES}
            />

            <Field label="Your message / details *">
              <textarea
                required
                rows={4}
                placeholder="Describe your question, transaction reference, or unexpected behavior..."
                value={message}
                onChange={e => setMessage(e.target.value)}
              />
            </Field>

            <div className="w-actions w-form-end" style={{ marginTop: 12 }}>
              <Button secondary onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" icon={Send}>
                Submit Support Ticket
              </Button>
            </div>
          </form>
        </>
      )}
    </Modal>
  );
}
