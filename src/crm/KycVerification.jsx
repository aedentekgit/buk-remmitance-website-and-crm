import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck, ShieldAlert, Building2, UserRound, FileText, CheckCircle2,
  ArrowRight, ArrowLeft, Upload, Check, RefreshCw, Camera, Clock, CheckCircle,
  FileCheck2, Trash2, Calendar, Globe, AlertCircle, FilePlus, Files, FolderUp, Plus, X
} from 'lucide-react';
import { Modal, Button } from './components/WorkspaceUI';
import { countries } from './registration-data';

const sampleDirectorsPool = [
  {
    id: 'd1',
    name: 'Elena Sophia Rossi',
    role: 'Executive Director / COO',
    own: '40',
    dob: '1991-11-03',
    nationality: 'Italy',
    email: 'elena.rossi@bukremit.com',
    phone: '+39 02 8123 4567',
    address: 'Via Montenapoleone 8',
    city: 'Milano 20121',
    passNum: 'YA4820195',
    passCountry: 'Italy',
    passExp: '2030-03-18',
    passFile: 'director1_passport_bio.pdf',
    poaFile: 'director1_proof_of_address.pdf',
    selfieDone: true
  },
  {
    id: 'd2',
    name: 'Marcus Alexander Vance',
    role: 'Managing Director / CEO',
    own: '30',
    dob: '1988-06-21',
    nationality: 'United Kingdom',
    email: 'marcus.vance@bukremit.com',
    phone: '+44 20 7946 0912',
    address: '45 Berkeley Square',
    city: 'London W1J 5AS',
    passNum: 'GB94820182',
    passCountry: 'United Kingdom',
    passExp: '2031-08-14',
    passFile: 'director2_passport_bio.pdf',
    poaFile: 'director2_proof_of_address.pdf',
    selfieDone: true
  },
  {
    id: 'd3',
    name: 'David Liam Chen',
    role: 'Non-Executive Director',
    own: '20',
    dob: '1985-04-12',
    nationality: 'Singapore',
    email: 'david.chen@bukremit.com',
    phone: '+65 6789 0123',
    address: '10 Marina Boulevard',
    city: 'Singapore 018983',
    passNum: 'SG10293847',
    passCountry: 'Singapore',
    passExp: '2029-11-05',
    passFile: 'director3_passport_bio.pdf',
    poaFile: 'director3_proof_of_address.pdf',
    selfieDone: true
  },
  {
    id: 'd4',
    name: 'Sophia Claire Martin',
    role: 'Finance Director / CFO',
    own: '10',
    dob: '1993-09-28',
    nationality: 'France',
    email: 'sophia.martin@bukremit.com',
    phone: '+33 1 42 68 55 00',
    address: '18 Rue de la Paix',
    city: 'Paris 75002',
    passNum: 'FR58201948',
    passCountry: 'France',
    passExp: '2032-05-20',
    passFile: 'director4_passport_bio.pdf',
    poaFile: 'director4_proof_of_address.pdf',
    selfieDone: true
  }
];

function createDefaultDirectors(count = 1, defaultCountry = 'Singapore') {
  const n = Math.max(1, parseInt(count, 10) || 1);
  if (n === 1) {
    return [{ ...sampleDirectorsPool[0], own: '50' }];
  }
  const dirs = [];
  for (let i = 0; i < n; i++) {
    if (sampleDirectorsPool[i]) {
      dirs.push({ ...sampleDirectorsPool[i] });
    } else {
      dirs.push({
        id: `d${i + 1}`,
        name: `Director ${i + 1}`,
        role: 'Corporate Director',
        own: '0',
        dob: '1990-01-01',
        nationality: defaultCountry || 'Singapore',
        email: `director${i + 1}@company.com`,
        phone: '',
        address: '',
        city: '',
        passNum: '',
        passCountry: defaultCountry || 'Singapore',
        passExp: '2030-01-01',
        passFile: `director${i + 1}_passport_bio.pdf`,
        poaFile: `director${i + 1}_proof_of_address.pdf`,
        selfieDone: true
      });
    }
  }
  return dirs;
}

export default function KycVerification({ workspace }) {
  const navigate = useNavigate();
  const kycType = 'Business';
  const isAwaitingSubmission = workspace?.selectedProfile?.status === 'Awaiting KYB submission' || workspace?.selectedProfile?.status === 'Awaiting KYC submission';
  const [activeStep, setActiveStep] = useState(() => {
    if (isAwaitingSubmission && (!workspace?.kycState?.status || workspace.kycState.status === 'none')) {
      return 0;
    }
    return typeof workspace?.kycState?.activeStep === 'number' ? workspace.kycState.activeStep : 0;
  });
  const [status, setStatus] = useState(() => workspace?.kycState?.status || 'none'); // 'none' | 'in_progress' | 'review' | 'verified'
  const [showResetModal, setShowResetModal] = useState(false);
  const [completedSteps, setCompletedSteps] = useState(() => {
    if (isAwaitingSubmission && (!workspace?.kycState?.status || workspace.kycState.status === 'none')) {
      return { Business: [] };
    }
    return workspace?.kycState?.completedSteps || {
      Business: []
    };
  });

  const stepItemRefs = useRef([]);

  // Auto-scroll active step pill into view on mobile/tablet
  useEffect(() => {
    if (stepItemRefs.current && stepItemRefs.current[activeStep]) {
      stepItemRefs.current[activeStep].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [activeStep]);

  const syncToWorkspace = patch => {
    if (workspace?.setKycState) {
      workspace.setKycState({ ...patch, kycType: 'Business' });
    }
  };

  // Migrate any previous Individual KYC state to Business
  useEffect(() => {
    if (workspace?.kycState?.kycType === 'Individual') {
      syncToWorkspace({ kycType: 'Business', activeStep: 0 });
    }
  }, []);

  // Ensure newly registered profile starts fresh from Step 1
  useEffect(() => {
    const isNew = workspace?.selectedProfile?.status === 'Awaiting KYB submission';
    if (isNew && (!workspace?.kycState?.status || workspace.kycState.status === 'none')) {
      const curProfileId = workspace?.selectedProfile?.id;
      if (workspace?.kycState?.profileId !== curProfileId || (completedSteps.Business && completedSteps.Business.length > 0)) {
        const freshSteps = { Business: [] };
        setCompletedSteps(freshSteps);
        setActiveStep(0);
        setStatus('none');
        syncToWorkspace({
          status: 'none',
          activeStep: 0,
          completedSteps: freshSteps,
          profileId: curProfileId
        });
      }
    }
  }, [workspace?.selectedProfile?.id, workspace?.selectedProfile?.status]);

  // Set header action button side-by-side with page heading
  useEffect(() => {
    if (workspace?.setHeaderAction) {
      workspace.setHeaderAction(
        <button
          type="button"
          className="w-btn w-secondary"
          onClick={() => setShowResetModal(true)}
          style={{ minHeight: 32, padding: '5px 12px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <RefreshCw size={13} />
          <span>Restart KYC</span>
        </button>
      );
      return () => workspace.setHeaderAction(null);
    }
  }, [workspace?.setHeaderAction]);

  // Sync if workspace.kycState changes externally
  useEffect(() => {
    if (workspace?.kycState) {
      if (workspace.kycState.status && workspace.kycState.status !== status) {
        setStatus(workspace.kycState.status);
      }
      if (typeof workspace.kycState.activeStep === 'number' && workspace.kycState.activeStep !== activeStep) {
        setActiveStep(workspace.kycState.activeStep);
      }
      if (workspace.kycState.completedSteps) {
        setCompletedSteps(workspace.kycState.completedSteps);
      }
    }
  }, [workspace?.kycState]);

  // Extract logged-in user profile details from workspace
  const fullName = (workspace?.name || 'Alex Morgan').trim();
  const nameParts = fullName.split(/\s+/);
  const defaultFirstName = workspace?.auth?.person?.firstName || nameParts[0] || 'Alex';
  const defaultLastName = workspace?.auth?.person?.lastName || (nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'Morgan');
  const defaultEmail = workspace?.auth?.person?.email || workspace?.email || 'alex.morgan@bukremit.com';

  // Individual Form State (with prefilled profile defaults for the logged in user)
  const [indivData, setIndivData] = useState({
    firstName: defaultFirstName,
    lastName: defaultLastName,
    dob: '1990-08-24',
    nationality: 'Singapore',
    countryResidence: 'Singapore',
    taxId: 'S8492018J',
    phone: '+65 8492 0184',
    occupation: 'Financial Services / Fintech',
    sourceOfFunds: 'Business income',
    remittanceVolume: '$50k – $250k',
    // Step 2
    docType: 'International Passport',
    passportNumber: 'E8492018A',
    issuingCountry: 'Singapore',
    passportExpiry: '2032-08-24',
    passportFile1: 'passport_bio_data.pdf',
    passportFile2: 'passport_signature_page.pdf',
    // Step 3
    selfieDone: true,
    // Step 4
    poaType: 'Bank account statement',
    poaDate: '2026-10-15',
    address1: '12 Marina Boulevard',
    address2: '#28-01 Marina Bay Tower',
    city: 'Singapore',
    zip: '018982',
    country: 'Singapore',
    poaFile: 'proof_of_address.pdf',
    // Step 5
    declaration: true
  });

  // Keep fields synchronized with logged-in user if changed
  useEffect(() => {
    if (workspace?.name) {
      const parts = workspace.name.trim().split(/\s+/);
      const fn = workspace?.auth?.person?.firstName || parts[0] || 'Alex';
      const ln = workspace?.auth?.person?.lastName || (parts.length > 1 ? parts.slice(1).join(' ') : 'Morgan');
      setIndivData(prev => ({
        ...prev,
        firstName: prev.firstName === 'Aeden' || !prev.firstName ? fn : prev.firstName,
        lastName: prev.lastName === 'Aeden' || !prev.lastName ? ln : prev.lastName
      }));
    }
  }, [workspace?.name, workspace?.auth]);

  const syncedProfileRef = useRef(null);

  // Business Form State (customized by user's profile and requested number of directors)
  const [bizData, setBizData] = useState(() => {
    let initialCount = 1;
    let initialComp = 'Buk Global Remittance Pte. Ltd.';
    let initialSector = 'Payment & Remittance';
    let initialCountry = 'Singapore';
    try {
      const prof = workspace?.selectedProfile || (typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('buk.selected_profile') || 'null') : null);
      const userProf = workspace?.userProfile || (typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('buk.user_profile') || 'null') : null);
      initialCount = parseInt(prof?.numberOfDirectors || userProf?.numberOfDirectors || workspace?.numberOfDirectors, 10) || 1;
      if (prof?.companyName || userProf?.companyName || workspace?.companyName) {
        initialComp = prof?.companyName || userProf?.companyName || workspace?.companyName;
      }
      if (prof?.businessType || userProf?.businessType) {
        initialSector = prof?.businessType || userProf?.businessType;
      }
      if (prof?.country || userProf?.country) {
        initialCountry = prof?.country || userProf?.country;
      }
    } catch {}

    return {
      companyName: initialComp,
      uenNumber: '202418920K',
      incorpDate: '2024-02-15',
      entityType: 'Private Limited Company (Ltd / Pte Ltd)',
      sector: initialSector,
      countryIncorp: initialCountry,
      taxId: 'UEN-202418920K',
      website: 'https://bukremit.com',
      monthlyVolume: '$250k - $1M',
      address: '80 Robinson Road, #14-02',
      city: 'Singapore',
      zip: '068898',
      country: initialCountry,
      // Step 2
      uploadedDocs: [
        { id: 'doc-1', name: 'certificate_of_incorporation.pdf', size: '1.8 MB', date: '2024-02-15', validated: true },
        { id: 'doc-2', name: 'memorandum_articles_association.pdf', size: '2.4 MB', date: '2024-02-15', validated: true },
        { id: 'doc-3', name: 'business_registry_extract.pdf', size: '920 KB', date: '2024-02-15', validated: true },
        { id: 'doc-4', name: 'register_of_directors_cap_table.pdf', size: '1.1 MB', date: '2024-02-15', validated: true }
      ],
      // Dynamic Directors List initialized to the selected count of directors
      directors: createDefaultDirectors(initialCount, initialCountry),
      // Step 5
      declaration: true
    };
  });

  // Keep business info & directors synchronized with selected profile
  useEffect(() => {
    try {
      const prof = workspace?.selectedProfile || (typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('buk.selected_profile') || 'null') : null);
      const userProf = workspace?.userProfile || (typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('buk.user_profile') || 'null') : null);
      const targetCount = parseInt(prof?.numberOfDirectors || userProf?.numberOfDirectors || workspace?.numberOfDirectors, 10);
      const compName = prof?.companyName || userProf?.companyName || workspace?.companyName;
      const sector = prof?.businessType || userProf?.businessType;
      const country = prof?.country || userProf?.country;
      const syncKey = `${compName}_${targetCount}_${country}`;

      if (syncKey !== syncedProfileRef.current) {
        syncedProfileRef.current = syncKey;
        setBizData(prev => {
          let newDirs = prev.directors;
          if (targetCount && targetCount > 0 && prev.directors?.length !== targetCount) {
            newDirs = createDefaultDirectors(targetCount, country || prev.country);
          }
          return {
            ...prev,
            companyName: compName || prev.companyName,
            sector: sector || prev.sector,
            countryIncorp: country || prev.countryIncorp,
            country: country || prev.country,
            directors: newDirs
          };
        });
      }
    } catch {}
  }, [workspace?.selectedProfile, workspace?.numberOfDirectors, workspace?.companyName, workspace?.userProfile]);

  const currentSteps = [
    ['Company info', 'Corporate details & registered office'],
    ['Corporate files', 'Incorporation, M&A & registry extract'],
    ...(bizData.directors || []).map((d, i) => [
      `Director ${i + 1} KYC`,
      d.name ? `${d.name} · Identity verification` : 'Passport & identity verification'
    ]),
    ['Review & submit', 'Final review and corporate declaration']
  ];
  const totalSteps = currentSteps.length;

  const currentProgress = (status === 'review' || status === 'verified')
    ? 100
    : Math.round(((completedSteps.Business?.length || 0) / totalSteps) * 100);

  const validateStep = (stepIdx) => {
    if (stepIdx === 0) {
      if (!bizData.companyName?.trim()) {
        if (workspace?.notify) workspace.notify('Please enter your Company legal name.');
        return false;
      }
      if (!bizData.uenNumber?.trim()) {
        if (workspace?.notify) workspace.notify('Please enter your Company registration / UEN number.');
        return false;
      }
      if (!bizData.incorpDate?.trim()) {
        if (workspace?.notify) workspace.notify('Please enter your Date of incorporation.');
        return false;
      }
      if (!bizData.entityType?.trim()) {
        if (workspace?.notify) workspace.notify('Please select your Legal entity type.');
        return false;
      }
      if (!bizData.sector?.trim()) {
        if (workspace?.notify) workspace.notify('Please select your Industry / Sector.');
        return false;
      }
      if (!bizData.countryIncorp?.trim()) {
        if (workspace?.notify) workspace.notify('Please select your Country of incorporation.');
        return false;
      }
      if (!bizData.taxId?.trim()) {
        if (workspace?.notify) workspace.notify('Please enter your Tax ID / VAT number.');
        return false;
      }
      if (!bizData.address?.trim()) {
        if (workspace?.notify) workspace.notify('Please enter your Registered office address.');
        return false;
      }
      if (!bizData.city?.trim()) {
        if (workspace?.notify) workspace.notify('Please enter your City.');
        return false;
      }
      return true;
    }

    if (stepIdx === 1) {
      if (!bizData.uploadedDocs || bizData.uploadedDocs.length === 0) {
        if (workspace?.notify) workspace.notify('Please upload at least one corporate document before proceeding.');
        return false;
      }
      return true;
    }

    const dirs = bizData.directors || [];
    if (stepIdx >= 2 && stepIdx < 2 + dirs.length) {
      const dirIdx = stepIdx - 2;
      const d = dirs[dirIdx];
      if (!d?.name?.trim()) {
        if (workspace?.notify) workspace.notify(`Please enter the legal name for Director ${dirIdx + 1}.`);
        return false;
      }
      return true;
    }

    return true;
  };

  const handleNext = () => {
    // Only proceed after completing the current step!
    if (!validateStep(activeStep)) {
      return;
    }

    // Mark current step as completed
    const nextList = Array.from(new Set([...(completedSteps.Business || []), activeStep]));
    const nextCompleted = {
      ...completedSteps,
      Business: nextList
    };
    setCompletedSteps(nextCompleted);

    if (activeStep < totalSteps - 1) {
      const nextStep = activeStep + 1;
      setActiveStep(nextStep);
      syncToWorkspace({
        kycType: 'Business',
        activeStep: nextStep,
        completedSteps: nextCompleted,
        status: status === 'verified' ? 'verified' : 'in_progress',
        dismissed: false
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Final submission
      setStatus('review');
      syncToWorkspace({
        kycType: 'Business',
        activeStep,
        completedSteps: nextCompleted,
        status: 'review',
        dismissed: false
      });
      if (workspace?.notify) {
        workspace.notify('KYC Verification submitted for compliance review.');
      }
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      const nextStep = activeStep - 1;
      setActiveStep(nextStep);
      syncToWorkspace({ activeStep: nextStep });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleReset = () => {
    setStatus('none');
    setActiveStep(0);
    const emptySteps = { Business: [] };
    setCompletedSteps(emptySteps);
    syncToWorkspace({
      status: 'none',
      kycType: 'Business',
      activeStep: 0,
      completedSteps: emptySteps,
      dismissed: false
    });
    if (workspace?.notify) workspace.notify('KYC progress reset.');
  };

  const handleStepClick = idx => {
    if (idx === activeStep) return;

    // Moving back to an earlier step is always allowed
    if (idx < activeStep) {
      setActiveStep(idx);
      syncToWorkspace({ activeStep: idx, kycType: 'Business' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // If moving forward, require all previous steps up to idx to be completed!
    for (let i = 0; i < idx; i++) {
      if (!completedSteps.Business?.includes(i)) {
        if (workspace?.notify) {
          workspace.notify(`Please complete Step ${i + 1} (${currentSteps[i][0]}) first before moving forward.`);
        }
        return;
      }
    }

    setActiveStep(idx);
    syncToWorkspace({ activeStep: idx, kycType: 'Business' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddDirector = () => {
    const curDirs = bizData.directors || [];
    const newNum = curDirs.length + 1;
    const newDir = {
      id: `d-${Date.now()}`,
      name: '',
      role: 'Executive Director',
      own: '0',
      dob: '',
      nationality: 'Singapore',
      email: '',
      phone: '',
      address: '',
      city: '',
      passNum: '',
      passCountry: 'Singapore',
      passExp: '',
      passFile: '',
      poaFile: '',
      selfieDone: false
    };
    const updated = [...curDirs, newDir];
    setBizData(p => ({ ...p, directors: updated }));
    // Step index for new director: 0=Company info, 1=Corporate files, 2..1+length
    const newStepIdx = 1 + updated.length;
    setActiveStep(newStepIdx);
    syncToWorkspace({ activeStep: newStepIdx });
    if (workspace?.notify) {
      workspace.notify(`Director ${newNum} added to KYC verification.`);
    }
  };

  const handleRemoveDirector = (indexToRemove) => {
    const curDirs = bizData.directors || [];
    if (curDirs.length <= 1) {
      if (workspace?.notify) workspace.notify('At least one director is required.');
      return;
    }
    const updated = curDirs.filter((_, i) => i !== indexToRemove);
    setBizData(p => ({ ...p, directors: updated }));
    // If active step was pointing at or past the removed director
    const maxSteps = 3 + updated.length; // Company info (1) + Corporate files (1) + Directors + Review (1)
    if (activeStep >= maxSteps - 1) {
      const nextStep = maxSteps - 1;
      setActiveStep(nextStep);
      syncToWorkspace({ activeStep: nextStep });
    }
    if (workspace?.notify) {
      workspace.notify('Director removed.');
    }
  };

  return (
    <div className="w-kyc-container">
      {/* Verification Status Box (from Screenshot 1 & 2) */}
      <div className="w-kyc-status-box">
        <div className="w-kyc-status-left">
          <div className="w-kyc-status-icon">
            {status === 'verified' ? <CheckCircle2 size={24} /> : status === 'review' ? <Clock size={24} /> : <ShieldAlert size={24} />}
          </div>
          <div className="w-kyc-status-info">
            <b>Verification status</b>
            <p>
              {status === 'verified'
                ? 'Identity fully verified · Corporate compliance cleared. All bank transfers and card issuing active.'
                : status === 'review'
                ? 'Under review · Compliance team is reviewing your documents. Typically completes within 7 business days.'
                : 'Not verified · Complete the steps below to unlock bank transfers and cards.'}
            </p>
          </div>
        </div>

        <div className="w-kyc-status-right">
          <div className="w-kyc-prog-labels">
            <span>Progress</span>
            <b>{currentProgress}%</b>
          </div>
          <div className="w-kyc-prog-bar">
            <i style={{ width: `${currentProgress}%` }} />
          </div>
        </div>
      </div>

      {/* Verification Type Header (for verified/review states) */}
      {(status === 'verified' || status === 'review') && (
        <div className="w-kyc-tabs">
          <button
            type="button"
            className="w-kyc-tab-btn active"
            style={{ cursor: 'default' }}
          >
            Business verification
          </button>
        </div>
      )}

      {/* Verified or Under Review Screen */}
      {status === 'verified' ? (
        <div className="w-kyc-panel" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#dcfce7', color: '#15803d', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
            <CheckCircle2 size={36} />
          </div>
          <h3 style={{ fontSize: 22, color: '#0f172a', margin: '0 0 8px' }}>Identity Fully Verified</h3>
          <p style={{ fontSize: 13.5, color: '#64748b', maxWidth: 460, margin: '0 auto 20px', lineHeight: 1.6 }}>
            Your <b>Business KYC dossier</b> has been officially approved by Buk Remittance Compliance. Bank transfers, multi-chain settlement, and debit card issuance are enabled.
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 16px', background: '#f1f5f9', borderRadius: 8, fontSize: 13, color: '#334155', marginBottom: 24 }}>
            <span>Certificate ID: <b>BUK-KYC-2026-9842</b></span>
            <span>·</span>
            <span style={{ color: '#16a34a', fontWeight: 600 }}>Active</span>
          </div>
          <div className="w-actions" style={{ justifyContent: 'center', gap: 12 }}>
            <Link to="/crm/dashboard" className="w-btn">
              Return to Dashboard
            </Link>
            <button type="button" className="w-btn w-secondary" onClick={() => setShowResetModal(true)}>
              Reset Verification
            </button>
          </div>
        </div>
      ) : status === 'review' ? (
        <div className="w-kyc-panel" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#fef3c7', color: '#d97706', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
            <Clock size={36} />
          </div>
          <h3 style={{ fontSize: 22, color: '#0f172a', margin: '0 0 8px' }}>Verification Submitted</h3>
          <p style={{ fontSize: 13.5, color: '#64748b', maxWidth: 460, margin: '0 auto 24px', lineHeight: 1.6 }}>
            Thank you! Your verification dossier for <b>{bizData.companyName}</b> has been received and is currently being audited by compliance.
          </p>
          <div className="w-actions" style={{ justifyContent: 'center', gap: 12 }}>
            <Link to="/crm/dashboard" className="w-btn">
              Return to Dashboard
            </Link>
            <button
              type="button"
              className="w-btn"
              style={{ background: '#16a34a', borderColor: '#16a34a', color: '#ffffff' }}
              onClick={() => {
                setStatus('verified');
                syncToWorkspace({ status: 'verified', dismissed: false });
                if (workspace?.notify) workspace.notify('KYC Approved! Verification is now active.');
              }}
            >
              Approve Instantly (Demo)
            </button>
            <button type="button" className="w-btn w-secondary" onClick={() => setShowResetModal(true)}>
              Reset Demo Status
            </button>
          </div>
        </div>
      ) : (
        /* 2-Column KYC Stepper & Form Layout */
        <div className="w-kyc-layout">
          {/* Left Column: Sticky Side Menu */}
          <aside className="w-kyc-sidebar">
            <div className="w-kyc-tabs">
              <button
                type="button"
                className="w-kyc-tab-btn active"
                style={{ cursor: 'default' }}
              >
                Business verification
              </button>
            </div>

            <div className="w-kyc-stepper">
              {currentSteps.map((s, idx) => {
                const isDone = completedSteps.Business?.includes(idx);
                const isActive = activeStep === idx;
                const isAccessible = idx === 0 || isDone || idx <= activeStep || (idx > 0 && completedSteps.Business?.includes(idx - 1));
                return (
                  <button
                    key={idx}
                    ref={el => (stepItemRefs.current[idx] = el)}
                    type="button"
                    className={'w-kyc-step-item ' + (isActive ? 'active ' : '') + (isDone ? 'done ' : '') + (!isAccessible ? 'locked' : '')}
                    disabled={!isAccessible}
                    onClick={() => handleStepClick(idx)}
                    title={!isAccessible ? `Complete previous steps to unlock ${s[0]}` : s[0]}
                  >
                    <span className="w-kyc-step-num">
                      {isDone ? <Check size={14} strokeWidth={2.5} /> : idx + 1}
                    </span>
                    <div className="w-kyc-step-text">
                      <b>{s[0]}</b>
                      <small>{s[1]}</small>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                className="w-kyc-step-add-dir-btn"
                onClick={handleAddDirector}
              >
                <Plus size={14} />
                <span>Add Director</span>
              </button>
            </div>
          </aside>

          {/* Right Column: Step Form Panel */}
          <div className="w-kyc-panel">
            <div className="w-kyc-panel-header">
              <div>
                <span className="w-kyc-step-badge">Step {activeStep + 1} of {totalSteps}</span>
                <h3 className="w-kyc-panel-title">{currentSteps[activeStep]?.[0] || 'Verification Step'}</h3>
              </div>
              <span className="w-kyc-account-pill">
                <Check size={12} />
                Corporate account
              </span>
            </div>

            {/* Business Form Content */}
            <BusinessStepContent
              step={activeStep}
              data={bizData}
              setData={setBizData}
              onAddDirector={handleAddDirector}
              onRemoveDirector={handleRemoveDirector}
            />

            {/* Step Navigation Actions */}
            <div className="w-kyc-nav-actions" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, paddingTop: 18, borderTop: '1px solid #f1f5f9' }}>
              <button
                type="button"
                className="w-btn w-secondary"
                disabled={activeStep === 0}
                onClick={handleBack}
              >
                <ArrowLeft size={16} />
                Back
              </button>

              <button
                type="button"
                className="w-btn"
                onClick={handleNext}
              >
                <span>{activeStep === totalSteps - 1 ? 'Acknowledge and submit' : 'Save and continue'}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Restart KYC */}
      {showResetModal && (
        <Modal
          title="Restart KYC Verification?"
          desc="Are you sure you want to restart your verification? All progress will be reset back to Step 1."
          onClose={() => setShowResetModal(false)}
          size="sm"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ margin: 0, fontSize: 13.5, color: '#64748b', lineHeight: 1.5 }}>
              This will clear your verification progress and reset all completed steps. You will need to start again from Step 1.
            </p>
            <div className="w-actions w-form-end" style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button secondary onClick={() => setShowResetModal(false)}>
                Cancel
              </Button>
              <Button
                icon={RefreshCw}
                onClick={() => {
                  handleReset();
                  setShowResetModal(false);
                }}
                style={{ background: '#ef4444', borderColor: '#dc2626', color: '#ffffff' }}
              >
                Restart KYC
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ============================================================
   INDIVIDUAL KYC STEPS (Screenshot 1 Match)
   ============================================================ */
function IndividualStepContent({ step, data, setData }) {
  const set = (k, v) => setData(p => ({ ...p, [k]: v }));

  if (step === 0) {
    // Step 1: Personal info (Exact Match to Screenshot 1)
    return (
      <div>
        <div className="w-kyc-f2">
          <label className="w-field">
            <span>First name (as per passport) *</span>
            <input value={data.firstName} onChange={e => set('firstName', e.target.value)} required />
          </label>
          <label className="w-field">
            <span>Last name *</span>
            <input value={data.lastName} onChange={e => set('lastName', e.target.value)} required />
          </label>
        </div>

        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Date of birth *</span>
            <input type="date" value={data.dob} onChange={e => set('dob', e.target.value)} required />
          </label>
          <label className="w-field">
            <span>Nationality *</span>
            <select value={data.nationality} onChange={e => set('nationality', e.target.value)}>
              <option value="Singapore">Singapore</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="United States">United States</option>
              <option value="Germany">Germany</option>
              <option value="United Arab Emirates">United Arab Emirates</option>
              <option value="India">India</option>
              <option value="Canada">Canada</option>
              <option value="Australia">Australia</option>
            </select>
          </label>
        </div>

        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Country of residence *</span>
            <select value={data.countryResidence} onChange={e => set('countryResidence', e.target.value)}>
              <option value="Singapore">Singapore</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="United States">United States</option>
              <option value="Germany">Germany</option>
              <option value="United Arab Emirates">United Arab Emirates</option>
              <option value="India">India</option>
              <option value="Canada">Canada</option>
              <option value="Australia">Australia</option>
            </select>
          </label>
          <label className="w-field">
            <span>Tax ID / National ID Number *</span>
            <input value={data.taxId} onChange={e => set('taxId', e.target.value)} required />
          </label>
        </div>

        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Phone number *</span>
            <input type="tel" value={data.phone} onChange={e => set('phone', e.target.value)} required />
          </label>
          <label className="w-field">
            <span>Occupation / Industry *</span>
            <select value={data.occupation} onChange={e => set('occupation', e.target.value)}>
              <option value="Financial Services / Fintech">Financial Services / Fintech</option>
              <option value="Technology / IT">Technology / IT</option>
              <option value="Management / Executive">Management / Executive</option>
              <option value="Legal / Consulting">Legal / Consulting</option>
              <option value="E-Commerce">E-Commerce</option>
              <option value="Healthcare">Healthcare</option>
            </select>
          </label>
        </div>

        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Source of funds *</span>
            <select value={data.sourceOfFunds} onChange={e => set('sourceOfFunds', e.target.value)}>
              <option value="Business income">Business income</option>
              <option value="Salary / Employment">Salary / Employment</option>
              <option value="Investment profits">Investment profits</option>
              <option value="Savings">Savings</option>
            </select>
          </label>
          <label className="w-field">
            <span>Expected monthly remittance volume *</span>
            <select value={data.remittanceVolume} onChange={e => set('remittanceVolume', e.target.value)}>
              <option value="$0 – $10k">$0 – $10k</option>
              <option value="$10k – $50k">$10k – $50k</option>
              <option value="$50k – $250k">$50k – $250k</option>
              <option value="$250k+">$250k+</option>
            </select>
          </label>
        </div>
      </div>
    );
  }

  if (step === 1) {
    // Step 2: ID document
    return (
      <div>
        <label className="w-field" style={{ marginBottom: 12 }}>
          <span>Select document type *</span>
        </label>
        <div className="w-filter-chips" style={{ marginBottom: 16 }}>
          {['International Passport', 'National ID Card', 'Driving Licence'].map(t => (
            <button
              key={t}
              type="button"
              className={'w-chip-btn ' + (data.docType === t ? 'active' : '')}
              onClick={() => set('docType', t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="w-kyc-passport-box">
          <div className="w-kyc-passport-head">
            <span className="w-kyc-passport-badge">
              <Globe size={13} /> {data.docType} Verification
            </span>
            <span className="w-badge positive" style={{ fontSize: 10 }}>Machine-Readable (MRZ)</span>
          </div>

          <div className="w-kyc-f3">
            <label className="w-field">
              <span>Passport number *</span>
              <input value={data.passportNumber} onChange={e => set('passportNumber', e.target.value)} required />
            </label>
            <label className="w-field">
              <span>Issuing country *</span>
              <select value={data.issuingCountry} onChange={e => set('issuingCountry', e.target.value)}>
                <option value="Singapore">Singapore</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="United States">United States</option>
                <option value="Germany">Germany</option>
              </select>
            </label>
            <label className="w-field">
              <span>Date of expiry *</span>
              <input type="date" value={data.passportExpiry} onChange={e => set('passportExpiry', e.target.value)} required />
            </label>
          </div>
        </div>

        <div className="w-kyc-doc-grid">
          <KycDocDropzone
            title="Passport Photo Bio-Data Page"
            desc="Full color page showing photo & MRZ · PDF, JPG"
            file={data.passportFile1}
            onUpload={fileName => set('passportFile1', fileName)}
            onDelete={() => set('passportFile1', '')}
          />

          <KycDocDropzone
            title="Passport Signature / Second Page"
            desc="Optional inner cover page · max 10MB"
            file={data.passportFile2}
            onUpload={fileName => set('passportFile2', fileName)}
            onDelete={() => set('passportFile2', '')}
          />
        </div>

        <small style={{ color: '#64748b', fontSize: 11.5, display: 'block', marginTop: 8 }}>
          Make sure all four corners of the passport are visible, glare-free, and text is readable.
        </small>
      </div>
    );
  }

  if (step === 2) {
    // Step 3: Selfie check
    return (
      <div className="w-kyc-selfie-box">
        <div className="w-kyc-selfie-circle" />
        <h4 style={{ margin: '8px 0 4px', fontSize: 16, color: '#0f172a' }}>Face Liveness Verification</h4>
        <p style={{ fontSize: 12.5, color: '#64748b', maxWidth: 380, margin: '0 auto 16px', lineHeight: 1.5 }}>
          Center your face in the oval frame in good light. Ensure hats, masks, or tinted glasses are removed.
        </p>

        <button
          type="button"
          className="w-btn"
          style={{ background: data.selfieDone ? '#16a34a' : '#2563eb', margin: '0 auto' }}
          onClick={() => set('selfieDone', true)}
        >
          {data.selfieDone ? <Check size={16} /> : <Camera size={16} />}
          <span>{data.selfieDone ? 'Biometric Check Completed' : 'Start selfie & liveness check'}</span>
        </button>

        {data.selfieDone && (
          <div style={{ marginTop: 12, color: '#16a34a', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <CheckCircle size={15} /> Liveness matched with Passport Bio-Data photo (99.4% confidence)
          </div>
        )}
      </div>
    );
  }

  if (step === 3) {
    // Step 4: Proof of address
    return (
      <div>
        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Address proof type *</span>
            <select value={data.poaType} onChange={e => set('poaType', e.target.value)}>
              <option value="Bank account statement">Bank account statement</option>
              <option value="Utility bill (Water, Gas, Electricity)">Utility bill (Water, Gas, Electricity)</option>
              <option value="Government tax assessment">Government tax assessment</option>
            </select>
          </label>
          <label className="w-field">
            <span>Document issue date (within 90 days) *</span>
            <input type="date" value={data.poaDate} onChange={e => set('poaDate', e.target.value)} required />
          </label>
        </div>

        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Residential address line 1 *</span>
            <input value={data.address1} onChange={e => set('address1', e.target.value)} required />
          </label>
          <label className="w-field">
            <span>Address line 2 / Suite</span>
            <input value={data.address2} onChange={e => set('address2', e.target.value)} />
          </label>
        </div>

        <div className="w-kyc-f3">
          <label className="w-field">
            <span>City *</span>
            <input value={data.city} onChange={e => set('city', e.target.value)} required />
          </label>
          <label className="w-field">
            <span>Postal / ZIP code *</span>
            <input value={data.zip} onChange={e => set('zip', e.target.value)} required />
          </label>
          <label className="w-field">
            <span>Country *</span>
            <select value={data.country} onChange={e => set('country', e.target.value)}>
              <option value="Singapore">Singapore</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="United States">United States</option>
              <option value="Germany">Germany</option>
            </select>
          </label>
        </div>

        <KycDocDropzone
          title="Upload proof of address document"
          desc="Recent bank statement or utility bill · PDF, JPG, PNG"
          file={data.poaFile}
          onUpload={fileName => set('poaFile', fileName)}
          onDelete={() => set('poaFile', '')}
          style={{ marginTop: 14 }}
        />
      </div>
    );
  }

  // Step 4: Review & submit
  return (
    <div>
      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '12px 16px', display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16 }}>
        <CheckCircle2 size={20} style={{ color: '#16a34a', flexShrink: 0 }} />
        <span style={{ fontSize: 12.5, color: '#15803d' }}>
          All required individual documents verified. Review your dossier before final compliance submission.
        </span>
      </div>

      <dl className="w-details" style={{ margin: 0 }}>
        <div><dt>Full legal name</dt><dd>{data.firstName} {data.lastName}</dd></div>
        <div><dt>Date of birth</dt><dd>{data.dob}</dd></div>
        <div><dt>Nationality & Residence</dt><dd>{data.nationality} / {data.countryResidence}</dd></div>
        <div><dt>Tax / ID number</dt><dd>{data.taxId}</dd></div>
        <div><dt>Passport</dt><dd>#{data.passportNumber} (Exp: {data.passportExpiry}) · <i>{data.passportFile1}</i></dd></div>
        <div><dt>Residential Address</dt><dd>{data.address1}, {data.address2}, {data.city} {data.zip}</dd></div>
        <div><dt>Liveness check</dt><dd>Verified (Biometric matched)</dd></div>
      </dl>

      <div style={{ marginTop: 20, padding: '14px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10 }}>
        <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer', fontSize: 12, color: '#334155', lineHeight: 1.5 }}>
          <input type="checkbox" checked={data.declaration} onChange={e => set('declaration', e.target.checked)} style={{ marginTop: 2 }} />
          <span>
            I declare under penalty of perjury that the personal details and identity records provided are true, authentic, and complete. I authorize Buk Remittance to conduct standard regulatory compliance checks.
          </span>
        </label>
      </div>
    </div>
  );
}

/* ============================================================
   BUSINESS KYC STEPS (Screenshot 2 Match)
   ============================================================ */
function BusinessStepContent({ step, data, setData, onAddDirector, onRemoveDirector }) {
  const set = (k, v) => setData(p => ({ ...p, [k]: v }));
  const directors = data.directors || [];

  if (step === 0) {
    // Step 1: Company info (Exact Match to Screenshot 2)
    return (
      <div>
        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Company legal name *</span>
            <input value={data.companyName} onChange={e => set('companyName', e.target.value)} required />
          </label>
          <label className="w-field">
            <span>Company registration / UEN number *</span>
            <input value={data.uenNumber} onChange={e => set('uenNumber', e.target.value)} required />
          </label>
        </div>

        <div className="w-kyc-f3">
          <label className="w-field">
            <span>Date of incorporation *</span>
            <input type="date" value={data.incorpDate} onChange={e => set('incorpDate', e.target.value)} required />
          </label>
          <label className="w-field">
            <span>Legal entity type *</span>
            <select value={data.entityType} onChange={e => set('entityType', e.target.value)}>
              <option value="Private Limited Company (Ltd / Pte Ltd)">Private Limited Company (Ltd / Pte Ltd)</option>
              <option value="Public Limited Company">Public Limited Company</option>
              <option value="Limited Liability Partnership (LLP)">Limited Liability Partnership (LLP)</option>
              <option value="Branch Office">Branch Office</option>
            </select>
          </label>
          <label className="w-field">
            <span>Industry / Sector *</span>
            <select value={data.sector} onChange={e => set('sector', e.target.value)}>
              {data.sector && !['Payment & Remittance', 'Financial Services / Fintech', 'Software & IT Services', 'E-Commerce & Retail'].includes(data.sector) && (
                <option value={data.sector}>{data.sector}</option>
              )}
              <option value="Payment & Remittance">Payment & Remittance</option>
              <option value="Financial Services / Fintech">Financial Services / Fintech</option>
              <option value="Software & IT Services">Software & IT Services</option>
              <option value="E-Commerce & Retail">E-Commerce & Retail</option>
            </select>
          </label>
        </div>

        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Country of incorporation *</span>
            <select value={data.countryIncorp} onChange={e => set('countryIncorp', e.target.value)}>
              {data.countryIncorp && !['Singapore', 'United Kingdom', 'United States', 'United Arab Emirates', 'Hong Kong'].includes(data.countryIncorp) && (
                <option value={data.countryIncorp}>{data.countryIncorp}</option>
              )}
              <option value="Singapore">Singapore</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="United States">United States</option>
              <option value="United Arab Emirates">United Arab Emirates</option>
              <option value="Hong Kong">Hong Kong</option>
            </select>
          </label>
          <label className="w-field">
            <span>Tax ID / VAT / GST number *</span>
            <input value={data.taxId} onChange={e => set('taxId', e.target.value)} required />
          </label>
        </div>

        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Company website</span>
            <input type="url" value={data.website} onChange={e => set('website', e.target.value)} />
          </label>
          <label className="w-field">
            <span>Expected monthly volume *</span>
            <select value={data.monthlyVolume} onChange={e => set('monthlyVolume', e.target.value)}>
              <option value="$0 – $50k">$0 – $50k</option>
              <option value="$50k – $250k">$50k – $250k</option>
              <option value="$250k - $1M">$250k - $1M</option>
              <option value="$1M+">$1M+</option>
            </select>
          </label>
        </div>

        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Registered office address *</span>
            <input value={data.address} onChange={e => set('address', e.target.value)} required />
          </label>
          <label className="w-field">
            <span>City *</span>
            <input value={data.city} onChange={e => set('city', e.target.value)} required />
          </label>
        </div>
      </div>
    );
  }

  if (step === 1) {
    // Step 2: Corporate files - Unified Multi-Document Upload
    const addUploadedDocs = (newItems) => {
      setData(prev => ({
        ...prev,
        uploadedDocs: [...(prev.uploadedDocs || []), ...newItems]
      }));
    };

    const removeUploadedDoc = (id) => {
      setData(prev => ({
        ...prev,
        uploadedDocs: (prev.uploadedDocs || []).filter(d => d.id !== id)
      }));
    };

    return (
      <div>
        <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '12px 16px', display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16 }}>
          <FileText size={20} style={{ color: '#2563eb', flexShrink: 0 }} />
          <span style={{ fontSize: 12.5, color: '#1e40af' }}>
            Upload official government-certified company filings (Certificate of Incorporation, M&A, Registry Extract, Cap Table, etc.). Files must be valid and clearly legible. You can select and upload multiple documents at once.
          </span>
        </div>

        {/* Unified Multi-Document Upload Option */}
        <MultiDocumentUploader
          documents={data.uploadedDocs || []}
          onAddDocuments={addUploadedDocs}
          onRemoveDocument={removeUploadedDoc}
        />
      </div>
    );
  }

  // Dynamic Director Steps (step 2 up to 1 + directors.length)
  if (step >= 2 && step < 2 + directors.length) {
    const dirIdx = step - 2;
    const dir = directors[dirIdx] || {};
    const updateDir = (k, val) => {
      setData(prev => {
        const nextDirs = [...(prev.directors || [])];
        nextDirs[dirIdx] = { ...nextDirs[dirIdx], [k]: val };
        return { ...prev, directors: nextDirs };
      });
    };

    return (
      <div>
        <div className="w-kyc-dir-header">
          <div>
            <b style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5 }}>
              <UserRound size={17} /> Director {dirIdx + 1}: {dir.name || 'Director KYC'}
            </b>
            <small>{dir.role || 'Corporate Director'} · {dir.own || 0}% Significant Beneficial Owner</small>
          </div>

          <div className="w-kyc-dir-actions">
            <span className="w-badge positive" style={{ fontSize: 11 }}>
              Director {dirIdx + 1} of {directors.length}
            </span>
            {directors.length > 1 && (
              <button
                type="button"
                className="w-btn w-secondary"
                style={{ padding: '4px 10px', fontSize: 11.5, color: '#dc2626', borderColor: '#fca5a5' }}
                title="Remove this director"
                onClick={() => onRemoveDirector(dirIdx)}
              >
                <Trash2 size={13} />
                <span>Remove</span>
              </button>
            )}
            <button
              type="button"
              className="w-btn"
              style={{ padding: '4px 12px', fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 5 }}
              onClick={onAddDirector}
            >
              <Plus size={13} />
              <span>Add Director</span>
            </button>
          </div>
        </div>

        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Full legal name (as per Passport) *</span>
            <input
              value={dir.name || ''}
              onChange={e => updateDir('name', e.target.value)}
              required
              placeholder="e.g. Johnathan Davis"
            />
          </label>
          <label className="w-field">
            <span>Corporate title / Role *</span>
            <input
              value={dir.role || ''}
              onChange={e => updateDir('role', e.target.value)}
              required
              placeholder="e.g. Managing Director / Board Member"
            />
          </label>
        </div>

        <div className="w-kyc-f3">
          <label className="w-field">
            <span>Ownership / Equity % *</span>
            <input
              type="number"
              value={dir.own || ''}
              onChange={e => updateDir('own', e.target.value)}
              required
              placeholder="e.g. 50"
            />
          </label>
          <label className="w-field">
            <span>Date of birth *</span>
            <input
              type="date"
              value={dir.dob || ''}
              onChange={e => updateDir('dob', e.target.value)}
              required
            />
          </label>
          <label className="w-field">
            <span>Nationality *</span>
            <select
              value={dir.nationality || 'Singapore'}
              onChange={e => updateDir('nationality', e.target.value)}
            >
              <option value="Singapore">Singapore</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="United States">United States</option>
              <option value="Italy">Italy</option>
              <option value="Germany">Germany</option>
              <option value="India">India</option>
              <option value="Australia">Australia</option>
              <option value="Canada">Canada</option>
              <option value="United Arab Emirates">United Arab Emirates</option>
            </select>
          </label>
        </div>

        <div className="w-kyc-f2">
          <label className="w-field">
            <span>Corporate / Personal email</span>
            <input
              type="email"
              value={dir.email || ''}
              onChange={e => updateDir('email', e.target.value)}
              placeholder="director@bukremit.com"
            />
          </label>
          <label className="w-field">
            <span>Phone number</span>
            <input
              type="tel"
              value={dir.phone || ''}
              onChange={e => updateDir('phone', e.target.value)}
              placeholder="+65 8492 0000"
            />
          </label>
        </div>

        <div className="w-kyc-passport-box">
          <div className="w-kyc-passport-head">
            <span className="w-kyc-passport-badge">Director {dirIdx + 1} Passport & Identity Verification</span>
            <span className="w-badge positive">Required for Corporate KYC</span>
          </div>

          <div className="w-kyc-f3">
            <label className="w-field">
              <span>Director Passport number *</span>
              <input
                value={dir.passNum || ''}
                onChange={e => updateDir('passNum', e.target.value)}
                required
                placeholder="Passport number"
              />
            </label>
            <label className="w-field">
              <span>Issuing country *</span>
              <select
                value={dir.passCountry || 'Singapore'}
                onChange={e => updateDir('passCountry', e.target.value)}
              >
                <option value="Singapore">Singapore</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="United States">United States</option>
                <option value="Italy">Italy</option>
                <option value="Germany">Germany</option>
              </select>
            </label>
            <label className="w-field">
              <span>Passport expiry date *</span>
              <input
                type="date"
                value={dir.passExp || ''}
                onChange={e => updateDir('passExp', e.target.value)}
                required
              />
            </label>
          </div>

          <div className="w-kyc-doc-grid">
            <KycDocDropzone
              title={`Director ${dirIdx + 1} Passport (Photo Bio-Data Page)`}
              desc="Color scan of page · max 10MB"
              file={dir.passFile}
              onUpload={fileName => updateDir('passFile', fileName)}
              onDelete={() => updateDir('passFile', '')}
            />

            <KycDocDropzone
              title={`Director ${dirIdx + 1} Proof of Address`}
              desc="Personal utility bill within 90 days"
              file={dir.poaFile}
              onUpload={fileName => updateDir('poaFile', fileName)}
              onDelete={() => updateDir('poaFile', '')}
            />
          </div>
        </div>

        {/* Quick Add Director banner at bottom of director step */}
        <div className="w-kyc-add-dir-banner">
          <div>
            <b style={{ fontSize: 13, color: '#1e293b' }}>Need to add another Director or UBO?</b>
            <p style={{ margin: '2px 0 0', fontSize: 11.5, color: '#64748b' }}>
              You currently have {directors.length} director{directors.length === 1 ? '' : 's'} in this verification.
            </p>
          </div>
          <button
            type="button"
            className="w-btn w-secondary"
            style={{ fontSize: 12, padding: '6px 14px', flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={onAddDirector}
          >
            <Plus size={14} />
            <span>Add Director</span>
          </button>
        </div>
      </div>
    );
  }

  // Review & submit (Last Step)
  return (
    <div>
      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '12px 16px', display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16 }}>
        <CheckCircle2 size={20} style={{ color: '#16a34a', flexShrink: 0 }} />
        <span style={{ fontSize: 12.5, color: '#15803d' }}>
          Corporate verification dossier is complete. {directors.length === 1 ? 'Director identity' : `All ${directors.length} directors`} and company registration certificates verified.
        </span>
      </div>

      <dl className="w-details" style={{ margin: 0 }}>
        <div><dt>Company name</dt><dd>{data.companyName}</dd></div>
        <div><dt>Registration / UEN</dt><dd>{data.uenNumber}</dd></div>
        <div><dt>Date & Country of Incorp</dt><dd>{data.incorpDate} ({data.countryIncorp})</dd></div>
        <div><dt>Entity & Sector</dt><dd>{data.entityType} · {data.sector}</dd></div>
        {directors.map((dir, idx) => (
          <div key={idx}>
            <dt>Director {idx + 1}</dt>
            <dd>
              {dir.name || 'Unnamed Director'} ({dir.role || 'Director'}, {dir.own || 0}% Equity) · #{dir.passNum || 'N/A'} ({dir.nationality || 'Singapore'})
            </dd>
          </div>
        ))}
        <div>
          <dt>Corporate Files</dt>
          <dd>
            {data.uploadedDocs && data.uploadedDocs.length > 0 ? (
              <div className="w-kyc-review-files">
                {data.uploadedDocs.map(d => (
                  <span key={d.id} className="w-kyc-review-file-tag">
                    <FileText size={12} />
                    <span>{d.name}</span>
                  </span>
                ))}
              </div>
            ) : (
              'No documents uploaded'
            )}
          </dd>
        </div>
      </dl>

      <div style={{ marginTop: 20, padding: '14px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10 }}>
        <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer', fontSize: 12, color: '#334155', lineHeight: 1.5 }}>
          <input type="checkbox" checked={data.declaration} onChange={e => set('declaration', e.target.checked)} style={{ marginTop: 2 }} />
          <span>
            We certify that the company information, certified corporate documents, and directorship details are authentic, current, and legally binding. We authorize Buk Remittance to conduct institutional KYB checks.
          </span>
        </label>
      </div>
    </div>
  );
}

/* ============================================================
   DOCUMENT DROPZONE WITH DELETE OPTION
   ============================================================ */

function KycDocDropzone({ title, desc, file, onUpload, onDelete, accept = ".pdf,.jpg,.jpeg,.png", style }) {
  const fileInputRef = React.useRef(null);
  const [isDrag, setIsDrag] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDrag(false);
    if (e.dataTransfer.files?.[0]) {
      onUpload(e.dataTransfer.files[0].name);
    }
  };

  return (
    <div
      className={'w-kyc-dz ' + (file ? 'uploaded ' : '') + (isDrag ? 'drag-active' : '')}
      style={{ position: 'relative', cursor: file ? 'default' : 'pointer', ...style }}
      onDragOver={(e) => { e.preventDefault(); setIsDrag(true); }}
      onDragLeave={() => setIsDrag(false)}
      onDrop={handleDrop}
      onClick={() => {
        if (!file) fileInputRef.current?.click();
      }}
    >
      <div className="w-kyc-dz-icon">
        {file ? <CheckCircle2 size={24} /> : <Upload size={24} />}
      </div>
      <b>{title}</b>
      <small>
        {file ? `${file} · Validated` : desc}
      </small>

      {file ? (
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} onClick={e => e.stopPropagation()}>
          <button
            type="button"
            className="w-kyc-card-del-btn"
            title="Delete this uploaded document"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 size={12} />
            <span>Delete</span>
          </button>
          <button
            type="button"
            className="w-kyc-card-reup-btn"
            title="Change or replace file"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
          >
            <Upload size={12} />
            <span>Change</span>
          </button>
        </div>
      ) : (
        <div style={{ marginTop: 8 }}>
          <span style={{ fontSize: 11, color: '#2563eb', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Upload size={12} /> Click or drop to upload
          </span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={e => {
          if (e.target.files?.[0]) {
            onUpload(e.target.files[0].name);
            e.target.value = '';
          }
        }}
      />
    </div>
  );
}

/* ============================================================
   MULTI-DOCUMENT UPLOAD COMPONENT
   ============================================================ */

function MultiDocumentUploader({ documents, onAddDocuments, onRemoveDocument }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = React.useRef(null);

  const processFiles = (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const newItems = Array.from(fileList).map(file => {
      const sizeStr = file.size
        ? file.size > 1024 * 1024
          ? (file.size / (1024 * 1024)).toFixed(1) + ' MB'
          : Math.round(file.size / 1024) + ' KB'
        : '1.2 MB';
      return {
        id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        name: file.name,
        size: sizeStr,
        type: file.type || 'application/pdf',
        date: 'Just now',
        validated: true
      };
    });
    onAddDocuments(newItems);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="w-kyc-multi-section">
      <div className="w-kyc-multi-header">
        <div className="w-kyc-multi-title-area">
          <b>
            <FolderUp size={18} style={{ color: '#2563eb' }} />
            Upload Corporate Documents
          </b>
          <p>
            Upload your company filings (Certificate of Incorporation, Articles of Association, Business Registry Extract, Cap Table, etc.). You can select and upload multiple documents at once in this option.
          </p>
        </div>
        <span className="w-badge positive" style={{ whiteSpace: 'nowrap', fontSize: 11 }}>
          <CheckCircle2 size={12} />
          {documents.length} document{documents.length === 1 ? '' : 's'} uploaded
        </span>
      </div>

      {/* Dropzone & Direct Upload Button */}
      <div
        className={'w-kyc-dropzone ' + (isDragOver ? 'drag-active' : '')}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="w-kyc-dropzone-icon">
          <Upload size={22} />
        </div>
        <div className="w-kyc-dropzone-title">
          {isDragOver ? 'Drop documents here to upload' : 'Upload Corporate Documents'}
        </div>
        <div className="w-kyc-dropzone-hint">
          Click the button below or drag & drop documents here. Supports <b>multiple files</b> at once (PDF, JPG, PNG, DOCX up to 25MB each).
        </div>
        <button
          type="button"
          className="w-btn w-kyc-upload-trigger-btn"
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
        >
          <Upload size={16} style={{ strokeWidth: 2.2, flexShrink: 0 }} />
          <span>Upload Document(s)</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.csv,.xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
          style={{ display: 'none' }}
          onChange={(e) => {
            if (e.target.files) {
              processFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />
      </div>

      {/* List of uploaded documents in this option */}
      {documents.length > 0 && (
        <div className="w-kyc-files-list">
          <div className="w-kyc-files-list-head" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 2px 2px' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>
              Uploaded Documents ({documents.length})
            </span>
            <button
              type="button"
              className="w-btn w-secondary"
              style={{ fontSize: 11, padding: '3px 10px', height: 26 }}
              onClick={() => fileInputRef.current?.click()}
            >
              <Plus size={12} />
              <span>Add more documents</span>
            </button>
          </div>

          {documents.map((doc) => (
            <div key={doc.id} className="w-kyc-file-row">
              <div className="w-kyc-file-left">
                <div className="w-kyc-file-icon">
                  <FileText size={18} />
                </div>
                <div className="w-kyc-file-meta">
                  <span className="w-kyc-file-name" title={doc.name}>{doc.name}</span>
                  <div className="w-kyc-file-sub">
                    <span>{doc.size}</span>
                    <span>·</span>
                    <span style={{ color: '#16a34a', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <CheckCircle2 size={11} /> Validated
                    </span>
                    {doc.date && doc.date !== 'Validated' && (
                      <>
                        <span>·</span>
                        <span>{doc.date}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="w-kyc-file-actions">
                <button
                  type="button"
                  className="w-kyc-card-del-btn"
                  title="Delete document"
                  onClick={() => onRemoveDocument(doc.id)}
                >
                  <Trash2 size={12} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
