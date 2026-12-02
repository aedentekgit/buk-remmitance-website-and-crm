import React from 'react';
import { useW } from '../WorkspaceContext';
import VirtualCards from '../VirtualCards';

export default function CardsPage() {
  const w = useW();
  return <VirtualCards workspace={w} />;
}
