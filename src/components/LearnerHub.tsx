import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Cpu,
  Lock,
  Play,
  Sparkles,
  Star,
  Users,
  Volume2,
  Wrench,
} from 'lucide-react';
import { BADGE_CATALOG, FAMILY_PROFILES } from '../data/family';
import { ELECTRICITY_STATIONS, FUTURE_ROUTES } from '../data/electricityCurriculum';
import { speakAsPapapa } from '../lib/audio';
import { useFamilyPortal } from '../lib/store';
import type { LearnerId, ViewRoute } from '../types';
import { NotebookDialog } from './NotebookDialog';

interface LearnerHubProps {
  learnerId: LearnerId;
  onNavigate: (route: ViewRoute) => void;
  audioEnabled: boolean;
}

export const LearnerHub: React.FC<LearnerHubProps> = ({ learnerId, onNavigate, audioEnabled }) => {
  const { progressByLearner, notebookEntries, weeklyMissions, toggleWeeklyMissionStatus } =
    useFamilyPortal();
  const [notebookOpen, setNotebookOpen] = useState(false);

  const profile = FAMILY_PROFILES[learnerId];
  const progress = progressByLearner[learnerId];
  const totalStations = ELECTRICITY_STATIONS.length;
  const completedCount = progress.completedStations.length;
  const pct = Math.round((completedCount / totalStations) * 100);

  const myNotebook = notebookEntries.filter((e) => e.learnerId === learnerId);
  const myWeeklyMissions = weeklyMissions.filter(
    (m) =>
      m.status === 'active' &&
      (m.targetLearner === learnerId ||
        (m.targetLearner === 'duo-gm' && (learnerId === 'gonzalo' || learnerId === 'manuel')))
  );

  const nextStation =
    ELECTRICITY_STATIONS.find((s) => !progress.completedStations.includes(s.id)) ||
    ELECTRICITY_STATIONS[0];

  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 pb-16 pt-6">
      {/* Learner Hero Card */}
      <section
        className={`rounded-3xl border-2 p-6 shadow-sm sm:p-7 ${profile.accentBg} ${profile.accentBorder}`}
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={profile.avatar}
              alt={`Avatar de ${profile.name}`}
              className="h-24 w-24 shrink-0 rounded-full object-cover shadow-md ring-4 ring-white"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${profile.accentPill}`}>
                  {profile.roleTitle}
                </span>
                {learnerId === 'tomas' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    Papapa te acompaña en cada paso
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-indigo-800 ring-1 ring-indigo-200">
                    <Users className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                    Equipo Hermanos: Gonzalo + Manuel
                  </span>
                )}
              </div>
              <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
                ¡Hola, {profile.name}!
              </h1>
              <p className="mt-1 max-w-xl text-sm font-medium text-slate-700">
                {profile.companionNote}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() =>
                speakAsPapapa(
                  `¡Hola ${profile.name}! Llevas ${completedCount} de ${totalStations} estaciones completas. Hoy te recomiendo continuar con ${nextStation.title}, o entrar al Taller Libre de Circuitos.`
                )
              }
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-extrabold text-slate-800 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
            >
              <Volume2 className="h-5 w-5 text-amber-600" aria-hidden="true" />
              <span>Escuchar</span>
            </button>

            <button
              type="button"
              onClick={() => setNotebookOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-extrabold text-slate-800 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
            >
              <BookOpen className="h-5 w-5 text-sky-600" aria-hidden="true" />
              <span>Mi Cuaderno ({myNotebook.length})</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ name: 'sandbox', learnerId })}
              className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-amber-600 active:scale-95"
            >
              <Wrench className="h-5 w-5" aria-hidden="true" />
              <span>Taller Libre de Circuitos</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 rounded-2xl bg-white/90 p-4 ring-1 ring-white">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-800">
            <span>Ruta 1: Energía y Electricidad — Corriente Directa (DC)</span>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1 text-amber-600">
                <Star className="h-4 w-4 fill-amber-400" aria-hidden="true" />
                {progress.totalStars} estrellas
              </span>
              <span>
                {completedCount}/{totalStations} estaciones ({pct}%)
              </span>
            </div>
          </div>
          <div
            className="mt-2 h-3.5 w-full overflow-hidden rounded-full bg-slate-200"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progreso de ${profile.name} en el módulo de Electricidad`}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.max(pct, 4)}%`, backgroundColor: profile.badgeColor }}
            />
          </div>
        </div>
      </section>

      {/* Active Weekly Mission from Papapa */}
      {myWeeklyMissions.length > 0 && (
        <section className="mt-6" aria-labelledby="weekly-mission-heading">
          <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <img
                src={FAMILY_PROFILES.papapa.avatar}
                alt=""
                className="h-10 w-10 rounded-full object-cover ring-2 ring-amber-400"
              />
              <div>
                <h2 id="weekly-mission-heading" className="font-display text-lg font-bold text-amber-950">
                  Misión Especial de Papapa esta Semana
                </h2>
              </div>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {myWeeklyMissions.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-200"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      {m.targetLearner === 'duo-gm' && (
                        <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-extrabold text-indigo-800">
                          Misión Dúo
                        </span>
                      )}
                      <h3 className="font-display text-base font-bold text-slate-900">{m.title}</h3>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{m.instructions}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        m.stationId === 'sandbox'
                          ? onNavigate({ name: 'sandbox', learnerId })
                          : onNavigate({ name: 'capsule', learnerId, stationId: m.stationId })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-amber-600"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ir a la misión</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleWeeklyMissionStatus(m)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>¡Marcar lograda!</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick Launch Banner for Sandbox + Recommended Next Station */}
      <section className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-5 shadow-sm">
          <div>
            <span className="rounded-full bg-sky-100 px-3 py-0.5 text-xs font-extrabold text-sky-800">
              Siguiente paso recomendado
            </span>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
              {nextStation.emoji} Estación {nextStation.number}: {nextStation.shortTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{nextStation.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (audioEnabled) {
                speakAsPapapa(nextStation.papapaIntro[learnerId]);
              }
              onNavigate({ name: 'capsule', learnerId, stationId: nextStation.id });
            }}
            className="mt-4 inline-flex w-fit items-center gap-2 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-sky-700"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Comenzar Estación {nextStation.number}</span>
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm">
          <div>
            <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-900">
              App-Juego Interactiva
            </span>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
              ⚡ El Taller de Circuitos de Papapa
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Arma tus propios circuitos con pilas, cables, interruptores, resistencias, capacitores,
              motores con banderita, bombillos y zumbador. ¡Activa el Modo Rayos X!
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'sandbox', learnerId })}
            className="mt-4 inline-flex w-fit items-center gap-2 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-amber-600"
          >
            <Cpu className="h-4 w-4" aria-hidden="true" />
            <span>Abrir Laboratorio Sandbox</span>
          </button>
        </div>
      </section>

      {/* Station Map */}
      <section className="mt-8" aria-labelledby="stations-map-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="stations-map-heading" className="font-display text-2xl font-bold text-slate-900">
            Mapa de la Cápsula: Corriente Directa (DC)
          </h2>
          <span className="text-xs font-bold text-slate-500">
            Secuencia de indagación: Predice → Prueba → Descubre
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ELECTRICITY_STATIONS.map((station) => {
            const done = progress.completedStations.includes(station.id);
            const isNext = station.id === nextStation.id;
            return (
              <button
                key={station.id}
                type="button"
                onClick={() => onNavigate({ name: 'capsule', learnerId, stationId: station.id })}
                className={`flex flex-col justify-between rounded-3xl border-2 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] ${
                  done
                    ? 'border-emerald-300 bg-emerald-50/30'
                    : isNext
                      ? 'border-sky-400 ring-2 ring-sky-100'
                      : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-700">
                      <span>{station.emoji}</span>
                      <span>Estación {station.number}</span>
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ¡Lograda!
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-400" aria-hidden="true" />+
                        {station.stars}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                    {station.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{station.summary}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-extrabold text-sky-700">
                  <span>{done ? 'Repasar estación' : 'Entrar a experimentar'}</span>
                  <span aria-hidden="true">→</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Badges Shelf */}
      <section className="mt-10" aria-labelledby="badges-heading">
        <h2 id="badges-heading" className="mb-4 flex items-center gap-2 font-display text-2xl font-bold text-slate-900">
          <Award className="h-6 w-6 text-amber-500" aria-hidden="true" />
          Insignias de Oficio de {profile.name}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries(BADGE_CATALOG).map(([badgeId, badge]) => {
            const earned = progress.badges.includes(badgeId);
            return (
              <div
                key={badgeId}
                className={`rounded-2xl border p-4 text-center transition ${
                  earned
                    ? 'border-amber-300 bg-gradient-to-b from-amber-50 to-white shadow-sm'
                    : 'border-slate-200 bg-slate-50/70 opacity-65'
                }`}
              >
                <div className="text-3xl" aria-hidden="true">
                  {earned ? badge.emoji : '🔒'}
                </div>
                <p className="mt-2 font-display text-sm font-bold text-slate-900">{badge.label}</p>
                <p className="mt-1 text-xs text-slate-600">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Future Routes Roadmap */}
      <section className="mt-10" aria-labelledby="future-heading">
        <h2 id="future-heading" className="mb-3 font-display text-xl font-bold text-slate-800">
          Próximas Rutas en el Taller de Papapa
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {FUTURE_ROUTES.map((route) => (
            <div
              key={route.id}
              className={`rounded-2xl border bg-gradient-to-br p-4 ${route.color}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl" aria-hidden="true">
                  {route.emoji}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Próximamente
                </span>
              </div>
              <h3 className="mt-2 font-display text-base font-bold text-slate-900">{route.title}</h3>
              <p className="mt-1 text-xs text-slate-700">{route.subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      <NotebookDialog
        open={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        learnerId={learnerId}
      />
    </main>
  );
};
