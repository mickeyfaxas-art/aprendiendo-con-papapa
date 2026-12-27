import React from 'react';
import { Award, BookOpen, ShieldCheck, Sparkles, Star, Users, Volume2, Zap } from 'lucide-react';
import { FAMILY_PROFILES, LEARNER_IDS } from '../data/family';
import { ELECTRICITY_STATIONS } from '../data/electricityCurriculum';
import { speakAsPapapa } from '../lib/audio';
import { useFamilyPortal } from '../lib/store';
import type { ViewRoute } from '../types';

interface ProfileSelectorProps {
  onNavigate: (route: ViewRoute) => void;
  audioEnabled: boolean;
}

export const ProfileSelector: React.FC<ProfileSelectorProps> = ({ onNavigate, audioEnabled }) => {
  const { progressByLearner, user } = useFamilyPortal();
  const totalStations = ELECTRICITY_STATIONS.length;

  const playWelcome = () => {
    speakAsPapapa(
      '¡Bienvenidos a Aprendiendo con Papapa! Toca tu foto para entrar al taller de electricidad y experimentos.'
    );
  };

  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:pt-8">
      {/* Warm Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-200/90 bg-gradient-to-br from-amber-50 via-white to-sky-50 p-6 shadow-md sm:p-8">
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-center gap-5 text-center md:flex-row md:text-left">
            <img
              src={FAMILY_PROFILES.papapa.avatar}
              alt="Avatar de Papapa saludando con un libro y un bombillo"
              className="h-28 w-28 shrink-0 rounded-full object-cover shadow-lg ring-4 ring-amber-300 sm:h-32 sm:w-32"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-800">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                Módulo 1 Activo · Energía y Electricidad (DC)
              </span>
              <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
                ¡Hola! ¿Quién entra hoy al taller?
              </h1>
              <p className="mt-2 max-w-2xl text-base text-slate-600 sm:text-lg">
                Un espacio creado por <strong>Papapa</strong> para aprender fundamentos sólidos,
                experimentar con circuitos reales de bajo voltaje y construir habilidades para toda la vida.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={playWelcome}
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-amber-500 px-5 py-3.5 text-base font-extrabold text-white shadow-md transition hover:bg-amber-600 active:scale-95"
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            <span>Escuchar a Papapa</span>
          </button>
        </div>

        {!user && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-sky-50/80 px-4 py-2.5 text-sm text-sky-900">
            <span className="flex items-center gap-2 font-semibold">
              <Sparkles className="h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
              Puedes explorar todas las actividades ahora mismo. Al guardar logros o misiones se sincronizará con Google.
            </span>
          </div>
        )}
      </section>

      {/* Section 1: The Three Grandchildren */}
      <section className="mt-8" aria-labelledby="learners-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="learners-heading" className="font-display text-2xl font-bold text-slate-900">
            Los Aprendices del Taller
          </h2>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-200">
            Toca tu avatar para empezar
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          {LEARNER_IDS.map((id) => {
            const p = FAMILY_PROFILES[id];
            const prog = progressByLearner[id];
            const pct = Math.round((prog.completedStations.length / totalStations) * 100);
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (audioEnabled) {
                    speakAsPapapa(`¡Hola ${p.name}! Vamos a tu taller de electricidad.`);
                  }
                  onNavigate({ name: 'learner-hub', learnerId: id });
                }}
                className={`group flex flex-col items-center rounded-3xl border-2 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-xl active:scale-[0.98] ${p.accentBorder}`}
              >
                <div className="relative">
                  <img
                    src={p.avatar}
                    alt={`Avatar de ${p.name}`}
                    className="h-32 w-32 rounded-full object-cover shadow-md transition group-hover:scale-105 sm:h-36 sm:w-36"
                  />
                  <span
                    className={`absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-0.5 text-xs font-extrabold shadow-sm ${p.accentPill}`}
                  >
                    {p.age} años
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold text-slate-900">{p.name}</h3>
                <p className={`text-sm font-extrabold ${p.accentText}`}>{p.roleTitle}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{p.subtitle}</p>

                <div className="mt-4 w-full rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                    <span>Progreso DC</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: p.badgeColor }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs font-bold text-slate-600">
                    <span className="inline-flex items-center gap-1 text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400" aria-hidden="true" />
                      {prog.totalStars} estrellas
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      {prog.badges.length} insignias
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: Parents & Papapa */}
      <section className="mt-10" aria-labelledby="family-heading">
        <h2 id="family-heading" className="mb-4 font-display text-2xl font-bold text-slate-900">
          Acompañamiento Familiar y Mentor
        </h2>

        <div className="grid gap-5 md:grid-cols-3">
          {(['mikey', 'maria-virginia'] as const).map((pid) => {
            const p = FAMILY_PROFILES[pid];
            return (
              <button
                key={pid}
                type="button"
                onClick={() => onNavigate({ name: 'parent-dashboard', parentId: pid })}
                className={`group flex items-center gap-4 rounded-3xl border-2 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.99] ${p.accentBorder}`}
              >
                <img
                  src={p.avatar}
                  alt={`Avatar de ${p.name}`}
                  className="h-20 w-20 shrink-0 rounded-full object-cover shadow transition group-hover:scale-105"
                />
                <div className="min-w-0">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${p.accentPill}`}>
                    <Users className="h-3 w-3" aria-hidden="true" />
                    Perfil Papás
                  </span>
                  <h3 className="mt-1 font-display text-xl font-bold text-slate-900">{p.name}</h3>
                  <p className={`text-sm font-bold ${p.accentText}`}>{p.roleTitle}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Progreso, fichas de Misión en Casa y guía segura.
                  </p>
                </div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onNavigate({ name: 'papapa-corner' })}
            className="group flex items-center gap-4 rounded-3xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 to-orange-50 p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.99]"
          >
            <img
              src={FAMILY_PROFILES.papapa.avatar}
              alt="Avatar de Papapa"
              className="h-20 w-20 shrink-0 rounded-full object-cover shadow ring-2 ring-amber-400 transition group-hover:scale-105"
            />
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-extrabold text-amber-950">
                <BookOpen className="h-3 w-3" aria-hidden="true" />
                Mentor
              </span>
              <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                Rincón de Papapa
              </h3>
              <p className="text-sm font-bold text-amber-800">Tablero de los 3 nietos</p>
              <p className="mt-1 text-xs text-slate-600">
                Seguimiento remoto, Misiones Semanales y familia.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Safety Promise Footer */}
      <section className="mt-10 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <p>
            <strong>Regla de Oro del Taller de Papapa:</strong> En los proyectos físicos de casa solo
            experimentamos con <strong>pilas seguras de bajo voltaje (1.5V a 9V)</strong> y supervisión
            adulta. Los enchufes de la pared usan 120V de Corriente Alterna y nunca se tocan para jugar.
          </p>
        </div>
      </section>
    </main>
  );
};
