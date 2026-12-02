import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  UserRound,
  LockKeyhole,
  Users,
  Code2,
  Bell,
  Check,
  Plus,
  Trash2,
  ArrowRight,
  Mail,
  ShieldCheck
} from 'lucide-react';
import { useW, uid } from '../WorkspaceContext';
import { Card, Field, Button, Select, Table, Badge, Empty, Modal } from '../components/WorkspaceUI';
import KycVerification from '../KycVerification';

export default function SettingsPage() {
  const w = useW();
  const loc = useLocation();
  const searchTab = new URLSearchParams(loc.search).get('tab');
  const [tab, T] = useState(searchTab || 'Profile');
  const [modal, M] = useState('');
  const [profile, P] = useState({
    name: w.userProfile?.name || w.name,
    companyName: w.userProfile?.companyName || w.companyName || '',
    email: w.userProfile?.email || w.userEmail || 'workspace@bukremittance.com',
    phone: w.userProfile?.phone || w.userPhone || ''
  });
  const [security, S] = useState(() => {
    try {
      const saved = localStorage.getItem('buk.security_prefs');
      if (saved) return JSON.parse(saved);
    } catch { }
    return { twofa: true, passkey: false };
  });
  const [invite, I] = useState({ name: '', email: '', role: 'Viewer' });

  // Sync with workspace userProfile when updated
  useEffect(() => {
    if (w.userProfile) {
      P({
        name: w.userProfile.name || w.name,
        companyName: w.userProfile.companyName || w.companyName || '',
        email: w.userProfile.email || w.userEmail || 'workspace@bukremittance.com',
        phone: w.userProfile.phone || w.userPhone || ''
      });
    }
  }, [w.userProfile, w.name, w.companyName, w.userEmail, w.userPhone]);

  useEffect(() => {
    if (searchTab) T(searchTab);
  }, [searchTab]);

  const set = (k, v) => P(x => ({ ...x, [k]: v }));

  const updateSecurity = (key, val) => {
    S(prev => {
      const next = { ...prev, [key]: val !== undefined ? val : !prev[key] };
      try {
        localStorage.setItem('buk.security_prefs', JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  return (
    <>
      <div className="w-tabs" role="tablist">
        {[
          { id: 'Profile', label: 'Profile', icon: UserRound },
          { id: 'Security', label: 'Security', icon: LockKeyhole },
          { id: 'Verification', label: 'Verification', icon: ShieldCheck },
          { id: 'Team', label: 'Team', icon: Users },
          { id: 'API', label: 'API', icon: Code2 },
          { id: 'Notifications', label: 'Notifications', icon: Bell }
        ].map(({ id, label, icon: Icon }) => (
          <button role="tab" aria-selected={tab === id} key={id} onClick={() => T(id)}>
            <Icon size={16} className="w-tab-icon" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === 'Profile' && (
        <Card title="Workspace profile" desc="Personal and business identity in this preview" icon={UserRound}>
          <form
            className="w-form w-settings-form"
            onSubmit={e => {
              e.preventDefault();
              const trimmedName = profile.name.trim();
              if (!trimmedName) {
                w.notify('Please enter a display name.');
                return;
              }
              if (w.updateUserProfile) {
                w.updateUserProfile({
                  name: trimmedName,
                  companyName: (profile.companyName || '').trim(),
                  email: profile.email.trim(),
                  phone: profile.phone.trim()
                });
              }
              w.notify('Profile changes saved.');
            }}
          >
            <div className="w-profile-avatar">
              <span className="w-avatar">{(profile.name || 'A').trim().charAt(0).toUpperCase()}</span>
              <span>{profile.name || 'Alex'}</span>
            </div>
            <div className="w-form-grid">
              <Field
                label="Display name"
                required
                value={profile.name}
                onChange={e => set('name', e.target.value)}
              />
              <Field
                label="Company name"
                value={profile.companyName || ''}
                placeholder="e.g. Acme Corporation or leave blank"
                onChange={e => set('companyName', e.target.value)}
              />
              <Field
                label="Contact email"
                type="email"
                required
                value={profile.email}
                onChange={e => set('email', e.target.value)}
              />
              <Field
                label="Phone (optional)"
                type="tel"
                value={profile.phone}
                onChange={e => set('phone', e.target.value)}
              />
            </div>
            <Button type="submit" icon={Check}>
              Save changes
            </Button>
          </form>
        </Card>
      )}

      {tab === 'Security' && (
        <Card title="Security preferences" desc="Review security and authentication status" icon={LockKeyhole}>
          {[
            ['Password', 'Password changes are a simulated flow', 'password'],
            ['Two-factor authentication', security.twofa ? 'Enabled in preview' : 'Not enabled', 'twofa'],
            ['Passkey', security.passkey ? 'Enabled in preview' : 'Not enabled', 'passkey']
          ].map(([a, b, k]) => (
            <div className="w-setting-row w-setting-row-action" key={a}>
              <div className="w-setting-info">
                <b>{a}</b>
                <p>{b}</p>
              </div>
              <Button secondary onClick={() => M(k)} className="w-setting-btn">
                {k === 'password' ? 'Change' : security[k] ? 'Manage' : 'Set up'}
              </Button>
            </div>
          ))}
        </Card>
      )}

      {tab === 'Verification' && <KycVerification workspace={w} />}

      {tab === 'Team' && (
        <Card
          title="Team access"
          icon={Users}
          desc="Manage roles for your organization"
          action={
            <Button icon={Plus} onClick={() => M('invite')}>
              Invite member
            </Button>
          }
        >
          {w.team.length ? (
            <Table heads={['Team member', 'Role', 'Status', 'Actions']}>
              {w.team.map(t => (
                <tr key={t.id}>
                  <td>
                    <b>{t.name}</b>
                    <small>{t.email}</small>
                  </td>
                  <td>{t.role}</td>
                  <td>
                    <Badge>Active</Badge>
                  </td>
                  <td>
                    <button
                      className="w-icon-btn"
                      aria-label={'Remove ' + t.name}
                      onClick={() => w.T(ts => ts.filter(x => x.id !== t.id))}
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty
              icon={Users}
              title="Good teamwork starts with clear roles"
              text="Invite members to collaborate in this workspace."
            />
          )}
        </Card>
      )}

      {tab === 'API' && (
        <Card title="API configuration" icon={Code2}>
          <Empty
            icon={Code2}
            title="Developer integrations"
            text="API keys and webhooks are managed in Integrations."
            action={
              <Link className="w-btn" to="/crm/integrations">
                Open integrations <ArrowRight size={16} />
              </Link>
            }
          />
        </Card>
      )}

      {tab === 'Notifications' && (
        <Card title="Notification preferences" desc="Choose your notification channels" icon={Bell}>
          {['Transfer received', 'Payment submitted', 'Payment completed', 'Daily summary', 'Profile verification'].map(
            event => (
              <div className="w-setting-row w-setting-row-toggle" key={event}>
                <div className="w-setting-toggle-header">
                  <b>{event}</b>
                </div>
                <div className="w-toggle-group">
                  {['Email', 'Workspace'].map(channel => {
                    const checked = w.prefs[event + channel] ?? true;
                    return (
                      <label key={channel} className={`w-toggle-pill ${checked ? 'is-active' : ''}`}>
                        <input
                          type="checkbox"
                          role="switch"
                          checked={checked}
                          onChange={e => {
                            w.P(p => ({ ...p, [event + channel]: e.target.checked }));
                            w.notify('Preference saved.');
                          }}
                        />
                        <span className="w-toggle-track" />
                        <span className="w-toggle-name">{channel}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </Card>
      )}

      {modal === 'password' && (
        <Modal title="Change password" onClose={() => M('')}>
          <form
            className="w-form"
            onSubmit={e => {
              e.preventDefault();
              M('');
              w.notify('Password updated.');
            }}
          >
            <Field label="Current password" required type="password" />
            <Field label="New password" required type="password" minLength={8} />
            <Button type="submit">Update password</Button>
          </form>
        </Modal>
      )}

      {modal === 'twofa' && (
        <Modal title="Two-factor authentication (2FA)" onClose={() => M('')} size="sm">
          <div style={{ fontSize: 13, color: '#475569', marginBottom: 18, lineHeight: 1.5 }}>
            {security.twofa
              ? 'Two-factor authentication is currently enabled for this workspace. You can disable it or reconfigure your authenticator app.'
              : 'Add an extra layer of security to your account with time-based one-time passcodes (TOTP).'}
          </div>
          <div className="w-actions w-form-end" style={{ marginTop: 0 }}>
            <Button secondary onClick={() => M('')}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const next = !security.twofa;
                updateSecurity('twofa', next);
                M('');
                w.notify(next ? 'Two-factor authentication enabled.' : 'Two-factor authentication disabled.');
              }}
            >
              {security.twofa ? 'Disable 2FA' : 'Enable 2FA'}
            </Button>
          </div>
        </Modal>
      )}

      {modal === 'passkey' && (
        <Modal title="Passkey authentication" onClose={() => M('')} size="sm">
          <div style={{ fontSize: 13, color: '#475569', marginBottom: 18, lineHeight: 1.5 }}>
            {security.passkey
              ? 'Passkey login via biometric or hardware security key is currently active.'
              : 'Sign in quickly and securely with Windows Hello, Touch ID, Face ID, or a FIDO2 hardware key.'}
          </div>
          <div className="w-actions w-form-end" style={{ marginTop: 0 }}>
            <Button secondary onClick={() => M('')}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const next = !security.passkey;
                updateSecurity('passkey', next);
                M('');
                w.notify(next ? 'Passkey registered successfully.' : 'Passkey removed.');
              }}
            >
              {security.passkey ? 'Remove passkey' : 'Register passkey'}
            </Button>
          </div>
        </Modal>
      )}

      {modal === 'invite' && (
        <Modal title="Invite a team member" onClose={() => M('')}>
          <form
            className="w-form"
            onSubmit={e => {
              e.preventDefault();
              w.T(ts => [{ ...invite, id: uid() }, ...ts]);
              M('');
              I({ name: '', email: '', role: 'Viewer' });
              w.notify('Invitation sent.');
            }}
          >
            <Field
              label="Full name"
              required
              value={invite.name}
              onChange={e => I(x => ({ ...x, name: e.target.value }))}
            />
            <Field
              label="Work email"
              type="email"
              required
              value={invite.email}
              onChange={e => I(x => ({ ...x, email: e.target.value }))}
            />
            <Select
              label="Role"
              options={['Viewer', 'Payments operator', 'Administrator']}
              value={invite.role}
              onChange={e => I(x => ({ ...x, role: e.target.value }))}
            />
            <Button type="submit" icon={Mail}>
              Send invitation
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}
