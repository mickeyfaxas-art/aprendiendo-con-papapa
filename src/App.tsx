import React, { useEffect, useState } from 'react';
import { CapsuleView } from './components/CapsuleView';
import { CircuitSandbox } from './components/CircuitSandbox';
import { HeaderBar } from './components/HeaderBar';
import { LearnerHub } from './components/LearnerHub';
import { PapapaCorner } from './components/PapapaCorner';
import { ParentDashboard } from './components/ParentDashboard';
import { ProfileSelector } from './components/ProfileSelector';
import { FAMILY_PROFILES } from './data/family';
import { stopSpeaking } from './lib/audio';
import { FamilyPortalProvider } from './lib/store';
import type { ViewRoute } from './types';

function PortalShell() {
  const [route, setRoute] = useState<ViewRoute>({ name: 'selector' });
  const [audioEnabled, setAudioEnabled] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    stopSpeaking();

    switch (route.name) {
      case 'selector':
        document.title = 'Aprendiendo con Papapa | Taller Familiar';
        break;
      case 'learner-hub':
        document.title = `Taller de ${FAMILY_PROFILES[route.learnerId].name} | Aprendiendo con Papapa`;
        break;
      case 'capsule':
        document.title = `Cápsula de Electricidad · ${FAMILY_PROFILES[route.learnerId].name} | Aprendiendo con Papapa`;
        break;
      case 'sandbox':
        document.title = `Taller de Circuitos · ${FAMILY_PROFILES[route.learnerId].name} | Aprendiendo con Papapa`;
        break;
      case 'parent-dashboard':
        document.title = `${FAMILY_PROFILES[route.parentId].name} | Aprendiendo con Papapa`;
        break;
      case 'papapa-corner':
        document.title = 'Rincón de Papapa | Aprendiendo con Papapa';
        break;
    }
  }, [route]);

  const handleToggleAudio = () => {
    setAudioEnabled((prev) => {
      if (prev) stopSpeaking();
      return !prev;
    });
  };

  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="visually-hidden fixed left-3 top-3 z-50 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white"
      >
        Ir al contenido principal
      </a>

      <HeaderBar
        route={route}
        onNavigate={setRoute}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
      />

      {route.name === 'selector' && (
        <ProfileSelector onNavigate={setRoute} audioEnabled={audioEnabled} />
      )}

      {route.name === 'learner-hub' && (
        <LearnerHub
          learnerId={route.learnerId}
          onNavigate={setRoute}
          audioEnabled={audioEnabled}
        />
      )}

      {route.name === 'capsule' && (
        <CapsuleView
          learnerId={route.learnerId}
          stationId={route.stationId}
          onNavigate={setRoute}
          audioEnabled={audioEnabled}
        />
      )}

      {route.name === 'sandbox' && (
        <CircuitSandbox
          learnerId={route.learnerId}
          initialPreset={route.preset}
          onNavigate={setRoute}
          audioEnabled={audioEnabled}
        />
      )}

      {route.name === 'parent-dashboard' && (
        <ParentDashboard parentId={route.parentId} onNavigate={setRoute} />
      )}

      {route.name === 'papapa-corner' && <PapapaCorner onNavigate={setRoute} />}
    </div>
  );
}

export default function App() {
  return (
    <FamilyPortalProvider>
      <PortalShell />
    </FamilyPortalProvider>
  );
}
