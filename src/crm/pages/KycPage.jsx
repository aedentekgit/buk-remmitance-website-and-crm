import React from 'react';
import { useW } from '../WorkspaceContext';
import KycVerification from '../KycVerification';

export default function KycPage() {
  const w = useW();
  return <KycVerification workspace={w} />;
}
