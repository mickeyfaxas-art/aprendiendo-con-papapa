import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Mail,
  Send,
  Sparkles,
  Star,
  UserPlus,
  Users,
} from 'lucide-react';
import { ELECTRICITY_STATIONS } from '../data/electricityCurriculum';
import { FAMILY_PROFILES, HOME_MISSION_GUIDES, LEARNER_IDS } from '../data/family';
import { playSuccessChime } from '../lib/audio';
import { useFamilyPortal } from '../lib/store';
import type { TargetLearner, ViewRoute } from '../types';

interface PapapaCornerProps {
  onNavigate: (route: ViewRoute) => void;
}

export const PapapaCorner: React.FC<PapapaCornerProps> = ({ onNavigate }) => {
  const {
    user,
    progressByLearner,
    notebookEntries,
    homeMissions,
    weeklyMissions,
    sharedFamilyEmails,
    assignWeeklyMission,
    toggleWeeklyMissionStatus,
    addFamilyEmail,
  } = useFamilyPortal();

  const [targetLearner, setTargetLearner] = useState<TargetLearner>('duo-gm');
  const [missionTitle, setMissionTitle] = useState('');
  const [missionInstructions, setMissionInstructions] = useState('');
  const [missionStationId, setMissionStationId] = useState('s2');
  const [savingMission, setSavingMission] = useState(false);

  const [inviteEmail, setInviteEmail] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null);

  const totalStations = ELECTRICITY_STATIONS.length;

  const handleCreateMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!missionTitle.trim() || !missionInstructions.trim()) return;
    setSavingMission(true);
    try {
      const ok = await assignWeeklyMission({
        targetLearner,
        title: missionTitle.trim(),
        instructions: missionInstructions.trim(),
        stationId: missionStationId,
      });
      if (ok) {
        playSuccessChime();
        setMissionTitle('');
        setMissionInstructions('');
      }
    } finally {
      setSavingMission(false);
    }
  };

  const handleInviteFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setSavingEmail(true);
    setInviteSuccess(null);
    try {
      const ok = await addFamilyEmail(inviteEmail);
      if (ok) {
        playSuccessChime();
        setInviteSuccess(`¡Listo! ${inviteEmail.trim().toLowerCase()} ahora comparte el progreso familiar.`);
        setInviteEmail('');
      }
    } finally {
      setSavingEmail(false);
    }
  };

  const targetLabels: Record<TargetLearner, string> = {
    tomas: 'Tomás (4)',
    manuel: 'Manuel (5)',
    gonzalo: 'Gonzalo (7)',
    'duo-gm': 'Dúo Gonzalo + Manuel',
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

      {/* Papapa Hero */}
      <section className="rounded-3xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={FAMILY_PROFILES.papapa.avatar}
              alt="Papapa"
              className="h-24 w-24 shrink-0 rounded-full object-cover shadow-md ring-4 ring-amber-300"
            />
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-3 py-0.5 text-xs font-extrabold text-amber-950">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Panel de Mentor Familiar
              </span>
              <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
                Rincón de Papapa
              </h1>
              <p className="mt-1 max-w-xl text-sm font-semibold text-slate-700">
                Sigue a distancia el progreso de Tomás, Manuel y Gonzalo, revisa sus descubrimientos científicos y asigna misiones semanales para cada uno o en dúo.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 text-xs shadow-sm ring-1 ring-amber-200">
            <p className="font-extrabold text-slate-900">Estado de Sincronización</p>
            <p className="mt-1 font-semibold text-slate-600">
              {user
                ? `Conectado como ${user.email}`
                : 'Inicia sesión con Google arriba para sincronizar con las tabletas de la familia.'}
            </p>
          </div>
        </div>
      </section>

      {/* Panoramic 3-Grandchildren Board */}
      <section className="mt-7" aria-labelledby="all-learners-heading">
        <h2 id="all-learners-heading" className="mb-4 font-display text-2xl font-bold text-slate-900">
          Tablero de Progreso de los 3 Nietos
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {LEARNER_IDS.map((lid) => {
            const p = FAMILY_PROFILES[lid];
            const prog = progressByLearner[lid];
            const pct = Math.round((prog.completedStations.length / totalStations) * 100);
            const entriesCount = notebookEntries.filter((e) => e.learnerId === lid).length;
            return (
              <div key={lid} className={`rounded-3xl border-2 bg-white p-5 shadow-sm ${p.accentBorder}`}>
                <div className="flex items-center gap-3">
                  <img src={p.avatar} alt={p.name} className="h-16 w-16 rounded-full object-cover shadow" />
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      {p.name} ({p.age})
                    </h3>
                    <p className={`text-xs font-extrabold ${p.accentText}`}>{p.roleTitle}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs font-bold text-slate-600">
                    <span>Módulo Electricidad DC</span>
                    <span>
                      {prog.completedStations.length}/{totalStations} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.max(pct, 4)}%`, backgroundColor: p.badgeColor }}
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-bold">
                  <div className="rounded-xl bg-amber-50 p-2 text-amber-900">
                    <Star className="mx-auto h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
                    <span className="mt-0.5 block">{prog.totalStars} ★</span>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-2 text-emerald-900">
                    <Award className="mx-auto h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span className="mt-0.5 block">{prog.badges.length} insig.</span>
                  </div>
                  <div className="rounded-xl bg-sky-50 p-2 text-sky-900">
                    <BookOpen className="mx-auto h-4 w-4 text-sky-600" aria-hidden="true" />
                    <span className="mt-0.5 block">{entriesCount} notas</span>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700">
                  <strong>Conceptos desmontados:</strong>{' '}
                  {prog.misconceptionsCleared.length > 0
                    ? `${prog.misconceptionsCleared.length} de 6 ideas ingenuas superadas`
                    : 'Aún iniciando su recorrido'}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'learner-hub', learnerId: lid })}
                  className="mt-3 w-full rounded-xl bg-slate-100 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-200"
                >
                  Ver Taller de {p.name} →
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two Columns: Assign Weekly Mission + Family Email Sync */}
      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Assign Weekly Mission */}
        <div className="rounded-3xl border border-amber-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
            <Send className="h-5 w-5 text-amber-600" aria-hidden="true" />
            Asignar Misión de la Semana
          </h2>
          <p className="mt-1 text-xs font-semibold text-slate-600">
            Aparecerá destacada al entrar al perfil del nieto elegido (o de ambos hermanos si eliges Misión Dúo).
          </p>

          <form onSubmit={handleCreateMission} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="wm-target" className="block text-xs font-bold text-slate-700">
                ¿Para quién es esta misión?
              </label>
              <select
                id="wm-target"
                value={targetLearner}
                onChange={(e) => setTargetLearner(e.target.value as TargetLearner)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold"
              >
                <option value="tomas">Tomás (4 años · Individual)</option>
                <option value="manuel">Manuel (5 años · Individual)</option>
                <option value="gonzalo">Gonzalo (7 años · Individual)</option>
                <option value="duo-gm">🤝 Misión Dúo: Gonzalo (7) + Manuel (5)</option>
              </select>
            </div>

            <div>
              <label htmlFor="wm-station" className="block text-xs font-bold text-slate-700">
                Estación o Laboratorio destino
              </label>
              <select
                id="wm-station"
                value={missionStationId}
                onChange={(e) => setMissionStationId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold"
              >
                <option value="sandbox">⚡ Taller Libre de Circuitos (Sandbox)</option>
                {ELECTRICITY_STATIONS.map((s) => (
                  <option key={s.id} value={s.id}>
                    Estación {s.number}: {s.shortTitle}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="wm-title" className="block text-xs font-bold text-slate-700">
                Título de la misión
              </label>
              <input
                id="wm-title"
                type="text"
                required
                maxLength={100}
                value={missionTitle}
                onChange={(e) => setMissionTitle(e.target.value)}
                placeholder="Ej: ¡Hagan girar el motor al revés y anoten qué pasó!"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="wm-inst" className="block text-xs font-bold text-slate-700">
                Mensaje de Papapa
              </label>
              <textarea
                id="wm-inst"
                required
                rows={3}
                maxLength={320}
                value={missionInstructions}
                onChange={(e) => setMissionInstructions(e.target.value)}
                placeholder="Ej: Manuel conecta los cables y Gonzalo verifica el sentido del giro. Luego me cuentan en videollamada."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingMission}
              className="w-full rounded-2xl bg-amber-500 py-3 text-sm font-extrabold text-white shadow hover:bg-amber-600 disabled:opacity-60"
            >
              {savingMission ? 'Publicando misión...' : 'Publicar Misión de la Semana'}
            </button>
          </form>

          {weeklyMissions.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Misiones asignadas ({weeklyMissions.length})
              </h3>
              <ul className="mt-2.5 space-y-2">
                {weeklyMissions.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs ring-1 ring-slate-200"
                  >
                    <div>
                      <span className="font-extrabold text-slate-900">
                        [{targetLabels[m.targetLearner]}] {m.title}
                      </span>
                      <p className="text-slate-600">{m.instructions}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleWeeklyMissionStatus(m)}
                      className={`shrink-0 rounded-lg px-2.5 py-1.5 font-extrabold ${
                        m.status === 'done'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {m.status === 'done' ? '✅ Lograda' : 'Activa'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Family Cross-Household Sync */}
        <div className="space-y-6">
          <div className="rounded-3xl border border-sky-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
              <UserPlus className="h-5 w-5 text-sky-600" aria-hidden="true" />
              Compartir Progreso con Mikey y María Virginia
            </h2>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              Agrega los correos de Google que usan Mikey y María Virginia en sus tabletas para que todos vean y actualicen el mismo tablero familiar en vivo.
            </p>

            <form onSubmit={handleInviteFamily} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <label htmlFor="family-email" className="visually-hidden">
                Correo de Google familiar
              </label>
              <input
                id="family-email"
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="correo.familiar@gmail.com"
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={savingEmail}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-sky-700 disabled:opacity-60"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{savingEmail ? 'Agregando...' : 'Autorizar correo'}</span>
              </button>
            </form>

            {inviteSuccess && (
              <p className="mt-2.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                {inviteSuccess}
              </p>
            )}

            <div className="mt-4">
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Correos sincronizados ({sharedFamilyEmails.length})
              </p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {sharedFamilyEmails.length === 0 ? (
                  <li className="text-xs text-slate-500">
                    Inicia sesión con Google para activar el espacio familiar.
                  </li>
                ) : (
                  sharedFamilyEmails.map((em) => (
                    <li
                      key={em}
                      className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-900 ring-1 ring-sky-200"
                    >
                      {em}
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          {/* Home Missions Logged by Parents */}
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              Reportes de Misiones en Casa ({homeMissions.length})
            </h2>
            {homeMissions.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                Cuando Mikey o María Virginia marquen una misión física hecha en casa, verás aquí sus notas.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {homeMissions.slice(0, 6).map((hm) => {
                  const guide = HOME_MISSION_GUIDES.find((g) => g.key === hm.missionKey);
                  return (
                    <li key={hm.id} className="rounded-xl bg-emerald-50/50 p-3 text-xs ring-1 ring-emerald-200">
                      <p className="font-extrabold text-slate-900">
                        {guide?.title || hm.missionKey} · {targetLabels[hm.learnerId]}
                      </p>
                      <p className="mt-0.5 text-slate-700">{hm.notes}</p>
                      <p className="mt-1 text-[11px] font-bold text-emerald-800">
                        Registrado por: {FAMILY_PROFILES[hm.completedBy]?.name || hm.completedBy}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};
