import React from 'react';
import { Cloud, CloudOff, Home, LogOut, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { FAMILY_PROFILES } from '../data/family';
import { getStandaloneUrl, isEmbeddedIframe } from '../lib/firebase';
import { useFamilyPortal } from '../lib/store';
import type { ProfileId, ViewRoute } from '../types';

interface HeaderBarProps {
  route: ViewRoute;
  onNavigate: (route: ViewRoute) => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  route,
  onNavigate,
  audioEnabled,
  onToggleAudio,
}) => {
  const { user, signIn, signOut, authBanner, clearAuthBanner } = useFamilyPortal();

  let activeProfileId: ProfileId | null = null;
  if (route.name === 'learner-hub' || route.name === 'capsule' || route.name === 'sandbox') {
    activeProfileId = route.learnerId;
  } else if (route.name === 'parent-dashboard') {
    activeProfileId = route.parentId;
  } else if (route.name === 'papapa-corner') {
    activeProfileId = 'papapa';
  }

  const activeProfile = activeProfileId ? FAMILY_PROFILES[activeProfileId] : null;
  const embedded = isEmbeddedIframe();

  return (
    <header className="sticky top-0 z-30 border-b border-amber-200/80 bg-[#fffbf2]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'selector' })}
            className="flex items-center gap-2.5 rounded-2xl bg-white px-3 py-1.5 shadow-sm ring-1 ring-amber-200 transition hover:bg-amber-50 active:scale-95"
            aria-label="Volver al selector de perfiles de Aprendiendo con Papapa"
          >
            <img
              src="/avatars/papapa.jpg"
              alt=""
              className="h-9 w-9 rounded-full object-cover ring-2 ring-amber-300"
            />
            <span className="font-display text-lg font-bold tracking-tight text-slate-800">
              Aprendiendo con <span className="text-amber-600">Papapa</span>
            </span>
          </button>

          {activeProfile && (
            <div
              className={`hidden items-center gap-2 rounded-full border px-3 py-1 sm:flex ${activeProfile.accentBg} ${activeProfile.accentBorder}`}
            >
              <img
                src={activeProfile.avatar}
                alt={activeProfile.name}
                className="h-7 w-7 rounded-full object-cover"
              />
              <span className={`text-sm font-bold ${activeProfile.accentText}`}>
                {activeProfile.name}
              </span>
            </div>
          )}
        </div>

        <nav aria-label="Acciones del taller" className="flex flex-wrap items-center gap-2">
          {route.name !== 'selector' && (
            <button
              type="button"
              onClick={() => onNavigate({ name: 'selector' })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Perfiles</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAudio}
            aria-pressed={audioEnabled}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold shadow-sm ring-1 transition ${
              audioEnabled
                ? 'bg-amber-100 text-amber-900 ring-amber-300 hover:bg-amber-200'
                : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {audioEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{audioEnabled ? 'Voz activa' : 'Silencio'}</span>
          </button>

          {user ? (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 ring-1 ring-emerald-200">
              <Cloud className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span className="hidden max-w-[160px] truncate text-xs font-bold text-emerald-800 md:inline">
                {user.email}
              </span>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-bold text-slate-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                aria-label="Cerrar sesión familiar"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Salir</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void signIn()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 active:scale-95"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Guardar con Google</span>
            </button>
          )}
        </nav>
      </div>

      {authBanner && (
        <div
          role="alert"
          className="border-t border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-950"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CloudOff className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>{authBanner.message}</span>
            </div>
            <div className="flex items-center gap-2">
              {(authBanner.needsStandaloneBrowser || embedded) && (
                <a
                  href={getStandaloneUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-700"
                >
                  Open in Browser to Sign In
                </a>
              )}
              <button
                type="button"
                onClick={clearAuthBanner}
                className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-amber-900 ring-1 ring-amber-300 hover:bg-amber-100"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
