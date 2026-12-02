import React, { useState } from 'react';
import PageBanner from '../../components/PageBanner';
import PageStats from '../../components/PageStats';
import PaymentMotion from '../../components/PaymentMotion';
import ServiceEmblem from '../../components/ServiceEmblem';
import { Headphones, Check, ArrowRight, Zap } from 'lucide-react';

export default function ContactSales() {
  const [state, setState] = useState('idle');
  const [errors, setErrors] = useState({});

  const stats = [{number:'Remittance',label:'Forex Brokerages',sub:'USDT funding → USD settlement'},{number:'Gateway',label:'Business Payments',sub:'USD funding → USDT delivery'},{number:'Review',label:'Business Requirements',sub:'Eligibility and service scope'},{number:'Connect',label:'Technical Enquiries',sub:'Integration reviewed individually'}];

  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const err = {};

    ['first', 'last', 'email', 'website', 'company', 'help'].forEach(k => {
      if (!data[k]) err[k] = 'This field is required.';
    });

    if (!data.consent) err.consent = 'Please agree to be contacted.';
    if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) {
      err.email = 'Please provide a valid work email address.';
    }

    if (data.website && !/^https?:\/\//i.test(data.website)) {
      err.website = 'Include https:// in your URL.';
    }

    setErrors(err);
    if (Object.keys(err).length) return;

    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;
    if (!endpoint) {
      setState('fallback');
      return;
    }

    setState('loading');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Submission failed');
      setState('success');
      e.currentTarget.reset();
    } catch {
      setState('failure');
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
        {opts.map(x => <option key={x} value={x}>{x}</option>)}
      </select>
      {errors[name] && <small className="field-error">{errors[name]}</small>}
    </div>
  );

  return (
    <div className="page-wrapper">
      <PageBanner
        category="Company"
        title={"Let’s talk payments.\nYour business comes first."}
        kicker="CONTACT US"
        desc="Discuss brokerage remittance, the global payment gateway or a technical requirement. Tell us what your business needs and we will explain the next steps."
        primaryCtaText="Submit Inquiry Below"
        primaryCtaHref="#contact-form-section"
        secondaryCtaText="Contact Us"
        secondaryCtaHref="#contact-form-section"
        
        visual={<ServiceEmblem page="contact"/>}
        badgeText="GLOBAL PAYMENT SOLUTIONS"
        badgeSub="Business enquiries"
        trustPoints={[
          'Business verification',
          'USD funding verification',
          'Approved wallet delivery'
        ]}
      />

      <PageStats stats={stats} />
      <section className="section-pad contact-section" id="contact-form-section">
        <div className="container contact-layout">
          <div className="contact-intro">
            <span className="section-kicker">START THE CONVERSATION</span>
            <h2>Find the Right Payment Pathway</h2>
            <p>Tell us about your business, the service you need and the direction your funds should move. Confirm all instructions before sending funds.</p>

            <div className="contact-trust-points">
              <span><span className="trust-check-icon"><Check size={13} strokeWidth={2.5} /></span> Business onboarding guidance</span>
              <span><span className="trust-check-icon"><Check size={13} strokeWidth={2.5} /></span> A clear service pathway</span>
              <span><span className="trust-check-icon"><Check size={13} strokeWidth={2.5} /></span> Funding and receiving details explained</span>
            </div>

            <div className="contact-support-card">
              <div className="support-card-head">
                <span className="support-badge-icon"><Headphones size={22} /></span>
                <div>
                  <span className="support-tag">DIRECT ASSISTANCE</span>
                  <h4>Questions About Your Request?</h4>
                </div>
              </div>
              <p className="support-card-desc">Ask about onboarding, USDT-to-USD brokerage remittance, USD-to-USDT gateway payments or related technical requirements.</p>
              <div className="support-card-action">
                <a href="mailto:support@bukremittance.com" className="support-email-link">
                  support@bukremittance.com <ArrowRight size={15} />
                </a>
                <span className="support-sla"><Zap size={13} strokeWidth={2.4} /> Contact our business support team</span>
              </div>
            </div>
          </div>

          <div className="form-wrap">
            <form className="contact-form" onSubmit={submit} noValidate>
              <div className="form-heading">
                <span className="section-kicker">APPLICATION FORM</span>
                <h3>Tell us about your business</h3>
                <p>Share your business details and select the remittance, gateway or technical requirement you would like us to review.</p>
              </div>

              <div className="form-row">
                {field('first', 'First name', 'Jane')}
                {field('last', 'Last name', 'Smith')}
              </div>
              {field('email', 'Work email', 'jane@company.com', 'email')}
              {field('website', 'Website', 'https://company.com', 'url')}
              <div className="form-row">
                {select('company', 'Describe your company', ['Forex & CFD Broker', 'E-commerce', 'Gaming', 'Other'])}
                {select('help', 'How can we help?', ['Brokerage remittance — USDT to USD', 'Payment gateway — USD to USDT', 'Business onboarding', 'Forex dedicated servers', 'Forex CRM', 'Plugin development', 'API & integration', 'Card solution enquiry', 'Other'])}
              </div>


      <div className="form-row">{field('usdAmount', 'Indicative funding amount', 'Amount and currency, if known', 'text', false)}{field('network', 'Preferred network', 'If relevant to your request', 'text', false)}</div>
      <div className="form-field"><label className="field-label" htmlFor="purpose-page">Business purpose</label><textarea id="purpose-page" name="purpose" rows="3" placeholder="Tell us about your remittance, payment or technical requirements." /><small className="purpose-hint">Do not include bank credentials or wallet private keys.</small></div>
              <label className="consent" htmlFor="consent-checkbox-page">
                <input id="consent-checkbox-page" type="checkbox" name="consent" />
                <span className="consent-text">I agree to be contacted regarding this inquiry.</span>
              </label>

              {errors.consent && <small className="field-error" role="alert">{errors.consent}</small>}
              {state === 'fallback' && (
                <div className="form-alert" role="status">
                  No enquiry has been submitted through this form. Please email: <a href="mailto:support@bukremittance.com">support@bukremittance.com</a>.
                </div>
              )}
              {state === 'success' && (
                <div className="form-alert success-alert" role="status">
                  Thank you! Your inquiry has been submitted.
                </div>
              )}
              {state === 'failure' && (
                <div className="form-alert error-alert" role="alert">
                  Failed to submit. Please contact us directly at support@bukremittance.com.
                </div>
              )}

              <button className="btn submit-btn" disabled={state === 'loading'}>
                {state === 'loading' ? 'Sending…' : 'Submit inquiry'} <ArrowRight size={16} />
              </button>
              <small className="privacy-note">Your data is confidential and strictly handled under privacy governance.</small>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
