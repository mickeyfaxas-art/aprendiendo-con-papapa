import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { ELECTRICITY_STATIONS } from '../data/electricityCurriculum';
import { FAMILY_PROFILES, HOME_MISSION_GUIDES } from '../data/family';
import { playSuccessChime } from '../lib/audio';
import { useFamilyPortal } from '../lib/store';
import type { LearnerId, ParentId, TargetLearner, ViewRoute } from '../types';

interface ParentDashboardProps {
  parentId: ParentId;
  onNavigate: (route: ViewRoute) => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ parentId, onNavigate }) => {
  const { progressByLearner, notebookEntries, homeMissions, recordHomeMission } = useFamilyPortal();
  const parent = FAMILY_PROFILES[parentId];
  const childIds: LearnerId[] = parent.childrenIds || [];

  const [activeMissionKey, setActiveMissionKey] = useState<string | null>(null);
  const [missionNotes, setMissionNotes] = useState('');
  const [missionTarget, setMissionTarget] = useState<TargetLearner>(
    parentId === 'mikey' ? 'tomas' : 'duo-gm'
  );
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const totalStations = ELECTRICITY_STATIONS.length;

  const relevantNotebook = notebookEntries.filter((e) => childIds.includes(e.learnerId));

  const isMissionDone = (missionKey: string) =>
    homeMissions.some(
      (hm) =>
        hm.missionKey === missionKey &&
        (childIds.includes(hm.learnerId as LearnerId) ||
          (parentId === 'maria-virginia' && hm.learnerId === 'duo-gm'))
    );

  const handleSaveMission = async (missionKey: string) => {
    setSavingKey(missionKey);
    try {
      const ok = await recordHomeMission({
        missionKey,
        learnerId: missionTarget,
        completedBy: parentId,
        notes: missionNotes.trim() || 'Misión completada juntos en casa.',
      });
      if (ok) {
        playSuccessChime();
        setActiveMissionKey(null);
        setMissionNotes('');
      }
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 pb-16 pt-6">
      <div className="mb-4">
        <button
          type="button"
          onClick={() => onNavigate({ name: 'selector' })}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Volver a Perfiles</span>
        </button>
      </div>

      {/* Parent Hero */}
      <section className={`rounded-3xl border-2 p-6 shadow-sm ${parent.accentBg} ${parent.accentBorder}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={parent.avatar}
              alt={`Avatar de ${parent.name}`}
              className="h-24 w-24 shrink-0 rounded-full object-cover shadow-md ring-4 ring-white"
            />
            <div>
              <span className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-extrabold ${parent.accentPill}`}>
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Perfil de Acompañamiento Familiar
              </span>
              <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
                ¡Hola, {parent.name}!
              </h1>
              <p className="mt-1 max-w-xl text-sm font-semibold text-slate-700">
                {parent.companionNote}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 p-4 text-xs font-semibold text-slate-700 ring-1 ring-white">
            <p className="font-extrabold text-slate-900">
              {parentId === 'mikey'
                ? '💡 Tip para Tomás (4 años, hijo único):'
                : '🤝 Tip para Manuel (5) y Gonzalo (7, hermanos):'}
            </p>
            <p className="mt-1 max-w-xs">
              {parentId === 'mikey'
                ? 'Activa el botón "Escuchar a Papapa" en cada estación y deja que Tomás pruebe sin miedo al error: cada intento que no prende es una pista científica.'
                : 'En las Misiones Dúo, Manuel puede armar/conectar las piezas mientras Gonzalo lee los esquemas y hace el diagnóstico de fallas.'}
            </p>
          </div>
        </div>
      </section>

      {/* Child Progress Overview */}
      <section className="mt-7" aria-labelledby="children-progress-heading">
        <h2 id="children-progress-heading" className="mb-4 font-display text-2xl font-bold text-slate-900">
          Avance en Electricidad (Corriente Directa)
        </h2>
        <div className={`grid gap-5 ${childIds.length > 1 ? 'md:grid-cols-2' : 'max-w-xl'}`}>
          {childIds.map((cid) => {
            const child = FAMILY_PROFILES[cid];
            const prog = progressByLearner[cid];
            const pct = Math.round((prog.completedStations.length / totalStations) * 100);
            return (
              <div
                key={cid}
                className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={child.avatar}
                      alt={child.name}
                      className="h-16 w-16 rounded-full object-cover shadow"
                    />
                    <div>
                      <h3 className="font-display text-xl font-bold text-slate-900">
                        {child.name} ({child.age} años)
                      </h3>
                      <p className={`text-xs font-extrabold ${child.accentText}`}>{child.roleTitle}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'learner-hub', learnerId: cid })}
                    className="rounded-xl bg-sky-50 px-3.5 py-2 text-xs font-extrabold text-sky-800 ring-1 ring-sky-200 hover:bg-sky-100"
                  >
                    Abrir su Taller →
                  </button>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs font-bold text-slate-600">
                    <span>
                      {prog.completedStations.length} de {totalStations} estaciones completadas
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.max(pct, 4)}%`, backgroundColor: child.badgeColor }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 text-xs font-bold text-slate-700">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-amber-800 ring-1 ring-amber-200">
                    <Star className="h-3.5 w-3.5 fill-amber-400" aria-hidden="true" />
                    {prog.totalStars} estrellas
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-emerald-800 ring-1 ring-emerald-200">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    {prog.badges.length} insignias
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-sky-800 ring-1 ring-sky-200">
                    🧪 Predicción intermedia: {prog.checkpoint1Score}/4
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Safety Rules Card */}
      <section className="mt-7 rounded-3xl border-2 border-emerald-200 bg-emerald-50/70 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-bold text-emerald-950">
              Guía Rápida de Seguridad para Experimentar en Casa
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-medium text-emerald-900">
              <li>
                Trabajar únicamente con <strong>pilas AA/AAA o baterías de 4.5V</strong> (Corriente Directa de bajo voltaje).
              </li>
              <li>
                Reforzar siempre la diferencia con los enchufes de la pared (<strong>120V Corriente Alterna</strong>): nunca se tocan ni se experimenta con ellos.
              </li>
              <li>
                Si en un experimento físico dos cables hacen cortocircuito directo en una pila, desconectar pronto para que no se caliente ni se descargue.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 6 Home Exploration Missions (from Pequeños Científicos PDF) */}
      <section className="mt-8" aria-labelledby="home-missions-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="home-missions-heading" className="flex items-center gap-2 font-display text-2xl font-bold text-slate-900">
            <ClipboardList className="h-6 w-6 text-amber-600" aria-hidden="true" />
            Fichas de Misión en Casa (10–25 min sin ser experto)
          </h2>
          <span className="text-xs font-bold text-slate-500">
            Basadas en “Para explorar fuera del aula”
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {HOME_MISSION_GUIDES.map((mission) => {
            const done = isMissionDone(mission.key);
            const openForm = activeMissionKey === mission.key;
            return (
              <article
                key={mission.key}
                className={`flex flex-col justify-between rounded-3xl border-2 bg-white p-5 shadow-sm ${
                  done ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-900">
                      {mission.stationRef} · {mission.duration}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ¡Hecha en casa!
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                    {mission.title}
                  </h3>

                  <p className="mt-2 text-xs font-bold text-slate-600">
                    Materiales: <span className="font-medium">{mission.materials.join(' · ')}</span>
                  </p>

                  <ol className="mt-2.5 list-decimal space-y-1 pl-5 text-xs font-medium text-slate-700">
                    {mission.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>

                  <div className="mt-3 rounded-xl bg-sky-50 p-2.5 text-xs font-semibold text-sky-950">
                    💬 <strong>Pregunta clave para conversar:</strong> “{mission.conversationQuestion}”
                  </div>
                  <p className="mt-2 text-[11px] font-semibold text-rose-700">
                    🛡️ Seguridad: {mission.safetyTip}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  {openForm ? (
                    <div className="space-y-2.5">
                      {parentId === 'maria-virginia' && (
                        <div className="flex gap-2">
                          {(
                            [
                              ['duo-gm', 'Gonzalo + Manuel'],
                              ['manuel', 'Solo Manuel'],
                              ['gonzalo', 'Solo Gonzalo'],
                            ] as const
                          ).map(([val, lbl]) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setMissionTarget(val)}
                              className={`flex-1 rounded-xl border py-1.5 text-xs font-bold ${
                                missionTarget === val
                                  ? 'border-pink-500 bg-pink-50 text-pink-900'
                                  : 'border-slate-200 bg-white'
                              }`}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                      )}
                      <label htmlFor={`note-${mission.key}`} className="block text-xs font-bold text-slate-700">
                        ¿Cómo les fue? (Nota para Papapa):
                      </label>
                      <textarea
                        id={`note-${mission.key}`}
                        rows={2}
                        maxLength={400}
                        value={missionNotes}
                        onChange={(e) => setMissionNotes(e.target.value)}
                        placeholder="Ej: ¡Le encantó descubrir el cable de cobre adentro y dibujó el bombillo!"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={savingKey === mission.key}
                          onClick={() => void handleSaveMission(mission.key)}
                          className="flex-1 rounded-xl bg-emerald-600 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
                        >
                          {savingKey === mission.key ? 'Guardando...' : 'Guardar misión lograda'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveMissionKey(null)}
                          className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveMissionKey(mission.key)}
                      className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-amber-600"
                    >
                      {done ? 'Registrar otra práctica en casa' : '✅ Marcar Misión Completada con nota'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Child's Recent Notebook Entries */}
      <section className="mt-9" aria-labelledby="parent-notebook-heading">
        <h2 id="parent-notebook-heading" className="mb-3 flex items-center gap-2 font-display text-xl font-bold text-slate-900">
          <BookOpen className="h-5 w-5 text-sky-600" aria-hidden="true" />
          Últimas Anotaciones del Cuaderno de Científico
        </h2>
        {relevantNotebook.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
            Cuando registren sus primeros experimentos en el Cuaderno de Científico (iniciando sesión con Google), aparecerán aquí para compartirlos con Papapa.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {relevantNotebook.slice(0, 6).map((entry) => (
              <div key={entry.id} className="rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900">
                    {FAMILY_PROFILES[entry.learnerId].name} · {entry.title}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-bold ${
                      entry.outcome === 'worked'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {entry.outcome === 'worked' ? '💡 Funcionó' : '🔎 No prendió'}
                  </span>
                </div>
                <p className="mt-1.5 text-slate-700">
                  <strong>Conclusión:</strong> {entry.reflection}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
