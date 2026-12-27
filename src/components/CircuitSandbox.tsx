import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  Flame,
  Gauge,
  RotateCcw,
  Trash2,
  Volume2,
  Zap,
} from 'lucide-react';
import { FAMILY_PROFILES } from '../data/family';
import {
  CIRCUIT_PRESETS,
  COMPONENT_CATALOG,
  EDGE_SLOTS,
  GRID_COLS,
  GRID_ROWS,
  solveCircuit,
  WORKSHOP_MISSIONS,
  type ComponentKind,
  type PlacedComponent,
} from '../engine/circuitSolver';
import {
  playShortCircuitBuzz,
  playSuccessChime,
  setContinuousBuzzer,
  speakAsPapapa,
} from '../lib/audio';
import type { LearnerId, ViewRoute } from '../types';
import { NotebookDialog } from './NotebookDialog';

interface CircuitSandboxProps {
  learnerId: LearnerId;
  initialPreset?: string;
  onNavigate: (route: ViewRoute) => void;
  audioEnabled: boolean;
}

const NODE_X = [75, 225, 375, 525];
const NODE_Y = [70, 210, 350];

export const CircuitSandbox: React.FC<CircuitSandboxProps> = ({
  learnerId,
  initialPreset,
  onNavigate,
  audioEnabled,
}) => {
  const profile = FAMILY_PROFILES[learnerId];

  const startingPreset =
    CIRCUIT_PRESETS.find((p) => p.id === initialPreset) || CIRCUIT_PRESETS[0];

  const [placed, setPlaced] = useState<Record<string, PlacedComponent>>(() =>
    structuredClone(startingPreset.components)
  );
  const [selectedTool, setSelectedTool] = useState<ComponentKind | 'erase'>('wire');
  const [xrayMode, setXrayMode] = useState(true);
  const [showMultimeter, setShowMultimeter] = useState(learnerId === 'gonzalo');
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'all' | 'power' | 'control' | 'loads' | 'materials'>('all');
  const [completedMissions, setCompletedMissions] = useState<string[]>([]);

  // Solve circuit
  const solution = useMemo(() => solveCircuit(placed, 0.08), [placed]);

  // Transient capacitor loop (smooth charging & discharging animation)
  const hasCapacitor = useMemo(
    () => Object.values(placed).some((c) => c.kind === 'capacitor'),
    [placed]
  );

  useEffect(() => {
    if (!hasCapacitor) return;
    const interval = window.setInterval(() => {
      setPlaced((prev) => {
        const sol = solveCircuit(prev, 0.08);
        let changed = false;
        const next: Record<string, PlacedComponent> = { ...prev };
        for (const [edgeId, nextV] of Object.entries(sol.nextCapVoltages)) {
          const cur = prev[edgeId];
          if (cur && cur.kind === 'capacitor' && Math.abs((cur.capVoltage ?? 0) - nextV) > 0.005) {
            next[edgeId] = { ...cur, capVoltage: nextV };
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 85);
    return () => window.clearInterval(interval);
  }, [hasCapacitor]);

  // Live Web Audio buzzer feedback
  useEffect(() => {
    setContinuousBuzzer(solution.buzzerSounding && audioEnabled, 0.85);
    return () => setContinuousBuzzer(false);
  }, [solution.buzzerSounding, audioEnabled]);

  // Short circuit audio cue
  useEffect(() => {
    if (solution.hasShortCircuit && audioEnabled) {
      playShortCircuitBuzz();
    }
  }, [solution.hasShortCircuit, audioEnabled]);

  // Auto-check Workshop Missions
  useEffect(() => {
    for (const m of WORKSHOP_MISSIONS) {
      if (!completedMissions.includes(m.id) && m.check(placed, solution)) {
        setCompletedMissions((prev) => [...prev, m.id]);
        playSuccessChime();
      }
    }
  }, [placed, solution, completedMissions]);

  const handleEdgeClick = (edgeId: string) => {
    setPlaced((prev) => {
      const existing = prev[edgeId];
      if (selectedTool === 'erase') {
        if (!existing) return prev;
        const copy = { ...prev };
        delete copy[edgeId];
        return copy;
      }

      // Clicking an existing switch toggles it unless replacing with a different tool
      if (existing && existing.kind === 'switch' && selectedTool === 'switch') {
        return { ...prev, [edgeId]: { ...existing, closed: !existing.closed } };
      }

      // Clicking an existing reversible component with the same tool flips polarity!
      const toolMeta = COMPONENT_CATALOG.find((c) => c.kind === selectedTool);
      if (existing && existing.kind === selectedTool && toolMeta?.reversible) {
        return { ...prev, [edgeId]: { ...existing, dir: existing.dir === 1 ? -1 : 1 } };
      }

      // Otherwise place selected tool (or toggle switch directly if already switch and user tapped same)
      if (existing && existing.kind === 'switch' && selectedTool === 'wire') {
        return { ...prev, [edgeId]: { ...existing, closed: !existing.closed } };
      }

      return {
        ...prev,
        [edgeId]: {
          kind: selectedTool,
          dir: 1,
          closed: selectedTool === 'switch' ? true : undefined,
          capVoltage: selectedTool === 'capacitor' ? 0 : undefined,
        },
      };
    });
  };

  const quickToggleOrFlip = (edgeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPlaced((prev) => {
      const existing = prev[edgeId];
      if (!existing) return prev;
      if (existing.kind === 'switch') {
        return { ...prev, [edgeId]: { ...existing, closed: !existing.closed } };
      }
      const meta = COMPONENT_CATALOG.find((c) => c.kind === existing.kind);
      if (meta?.reversible) {
        return { ...prev, [edgeId]: { ...existing, dir: existing.dir === 1 ? -1 : 1 } };
      }
      return prev;
    });
  };

  const loadPreset = (presetId: string) => {
    const found = CIRCUIT_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setPlaced(structuredClone(found.components));
    if (audioEnabled) {
      speakAsPapapa(`${found.label}. ${found.description}`);
    }
  };

  const filteredTools =
    activeCategory === 'all'
      ? COMPONENT_CATALOG
      : COMPONENT_CATALOG.filter((c) => c.category === activeCategory);

  const circuitSummaryText = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.values(placed).forEach((c) => {
      const label = COMPONENT_CATALOG.find((x) => x.kind === c.kind)?.shortLabel || c.kind;
      counts[label] = (counts[label] || 0) + 1;
    });
    const list = Object.entries(counts)
      .map(([k, v]) => `${v}× ${k}`)
      .join(', ');
    return list
      ? `${list} · ${solution.maxVoltage}V, ${solution.totalCurrentMa} mA${
          solution.hasShortCircuit ? ' (Cortocircuito)' : ''
        }`
      : 'Tablero vacío';
  }, [placed, solution]);

  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 pb-16 pt-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'learner-hub', learnerId })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver al Mapa</span>
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              ⚡ El Taller de Circuitos de Papapa
            </h1>
            <p className="text-xs font-semibold text-slate-600">
              Elige una pieza abajo y toca cualquier línea punteada del tablero para colocarla.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setXrayMode((v) => !v)}
            aria-pressed={xrayMode}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold shadow-sm ring-1 ${
              xrayMode
                ? 'bg-sky-600 text-white ring-sky-600'
                : 'bg-white text-slate-700 ring-slate-200'
            }`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Modo Rayos X</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMultimeter((v) => !v)}
            aria-pressed={showMultimeter}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold shadow-sm ring-1 ${
              showMultimeter
                ? 'bg-indigo-600 text-white ring-indigo-600'
                : 'bg-white text-slate-700 ring-slate-200'
            }`}
          >
            <Gauge className="h-4 w-4" aria-hidden="true" />
            <span>Multímetro</span>
          </button>

          <button
            type="button"
            onClick={() => setNotebookOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-amber-600"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Guardar en Cuaderno</span>
          </button>

          <button
            type="button"
            onClick={() => setPlaced({})}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Limpiar</span>
          </button>
        </div>
      </div>

      {/* Quick Presets Row */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Plantillas rápidas:
        </span>
        {CIRCUIT_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => loadPreset(preset.id)}
            className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 shadow-sm ring-1 ring-amber-200 hover:bg-amber-50"
          >
            <span>{preset.emoji}</span>
            <span>{preset.label}</span>
          </button>
        ))}
      </div>

      {/* Main Workbench Grid */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
        {/* Left: Interactive Circuit Board */}
        <div className="space-y-4">
          {/* Status / Safety Banner */}
          {solution.hasShortCircuit && (
            <div
              role="alert"
              className="flex items-center gap-3 rounded-2xl border-2 border-rose-400 bg-rose-50 p-3.5 text-sm font-bold text-rose-900"
            >
              <Flame className="h-6 w-6 shrink-0 text-rose-600" aria-hidden="true" />
              <span>
                ¡Alerta de Cortocircuito! La batería está conectada directo sin carga ni resistencia.
                Agrega un bombillo, motor o resistencia para proteger tu batería.
              </span>
            </div>
          )}

          {!solution.hasShortCircuit && solution.hasOverload && (
            <div
              role="alert"
              className="flex items-center gap-3 rounded-2xl border-2 border-orange-400 bg-orange-50 p-3.5 text-sm font-bold text-orange-950"
            >
              <Flame className="h-6 w-6 shrink-0 text-orange-600" aria-hidden="true" />
              <span>
                ¡Cuidado con el LED! Está recibiendo demasiada corriente sin freno. Coloca una{' '}
                <strong>Resistencia 330Ω</strong> en el camino para cuidarlo.
              </span>
            </div>
          )}

          {/* SVG Circuit Canvas */}
          <div className="overflow-hidden rounded-3xl border-4 border-slate-800 bg-slate-900 p-3 shadow-xl">
            <svg
              viewBox="0 0 600 420"
              className="w-full select-none"
              role="img"
              aria-label="Mesa de circuitos interactiva de Aprendiendo con Papapa"
            >
              {/* Subtle Blueprint Grid Dots */}
              <defs>
                <pattern id="gridDots" width="30" height="30" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1.2" fill="rgba(148,163,184,0.18)" />
                </pattern>
              </defs>
              <rect width="600" height="420" fill="url(#gridDots)" rx="16" />

              {/* Edges / Component Slots */}
              {EDGE_SLOTS.map((slot) => {
                const r1 = Math.floor(slot.n1 / GRID_COLS);
                const c1 = slot.n1 % GRID_COLS;
                const r2 = Math.floor(slot.n2 / GRID_COLS);
                const c2 = slot.n2 % GRID_COLS;
                const x1 = NODE_X[c1];
                const y1 = NODE_Y[r1];
                const x2 = NODE_X[c2];
                const y2 = NODE_Y[r2];
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2;

                const comp = placed[slot.id];
                const edgeSol = solution.edges[slot.id];
                const hasFlow = xrayMode && edgeSol && Math.abs(edgeSol.current) > 0.005;
                // Electron flow is opposite to conventional current (+ -> -)
                const electronReverse = (edgeSol?.current ?? 0) > 0;
                const animSpeed = edgeSol
                  ? Math.max(0.22, Math.min(2.2, 0.35 / Math.max(0.05, Math.abs(edgeSol.current))))
                  : 1;

                return (
                  <g
                    key={slot.id}
                    onClick={() => handleEdgeClick(slot.id)}
                    className="cursor-pointer"
                  >
                    {/* Generous invisible hit area for tablet fingers */}
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="transparent"
                      strokeWidth="36"
                    />

                    {!comp ? (
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="rgba(148,163,184,0.3)"
                        strokeWidth="4"
                        strokeDasharray="6 8"
                        strokeLinecap="round"
                      />
                    ) : (
                      <>
                        {/* Base conductor line */}
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={
                            edgeSol?.shortCircuit
                              ? '#ef4444'
                              : comp.kind === 'mat-wood' || comp.kind === 'mat-rubber'
                                ? '#78716c'
                                : '#38bdf8'
                          }
                          strokeWidth="6"
                          strokeLinecap="round"
                        />

                        {/* X-Ray electron particles */}
                        {hasFlow && (
                          <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={edgeSol.shortCircuit ? '#fb923c' : '#fde047'}
                            strokeWidth="4.5"
                            strokeLinecap="round"
                            className={electronReverse ? 'animate-electron-reverse' : 'animate-electron'}
                            style={{ animationDuration: `${animSpeed}s` }}
                          />
                        )}

                        {/* Component Visual Badge at Midpoint */}
                        <g transform={`translate(${mx}, ${my})`}>
                          {comp.kind === 'wire' && (
                            <circle r="7" fill="#0284c7" stroke="#bae6fd" strokeWidth="2" />
                          )}

                          {comp.kind.startsWith('battery') && (
                            <g
                              onClick={(e) => quickToggleOrFlip(slot.id, e)}
                              className={edgeSol?.shortCircuit ? 'animate-shake' : ''}
                            >
                              <rect
                                x="-34"
                                y="-20"
                                width="68"
                                height="40"
                                rx="10"
                                fill={
                                  comp.kind === 'battery-9'
                                    ? '#dc2626'
                                    : comp.kind === 'battery-4.5'
                                      ? '#f59e0b'
                                      : '#eab308'
                                }
                                stroke="#fef08a"
                                strokeWidth="2.5"
                              />
                              <text
                                x="0"
                                y="4"
                                textAnchor="middle"
                                fill="#fff"
                                fontWeight="bold"
                                fontSize="13"
                              >
                                {comp.kind === 'battery-9'
                                  ? '9V'
                                  : comp.kind === 'battery-4.5'
                                    ? '4.5V'
                                    : '1.5V'}
                              </text>
                              <text
                                x={slot.orientation === 'h' ? (comp.dir === 1 ? 22 : -22) : 0}
                                y={slot.orientation === 'v' ? (comp.dir === 1 ? 16 : -9) : -6}
                                textAnchor="middle"
                                fill="#fef08a"
                                fontWeight="bold"
                                fontSize="12"
                              >
                                +
                              </text>
                              <text
                                x={slot.orientation === 'h' ? (comp.dir === 1 ? -22 : 22) : 0}
                                y={slot.orientation === 'v' ? (comp.dir === 1 ? -9 : 16) : -6}
                                textAnchor="middle"
                                fill="#1e293b"
                                fontWeight="bold"
                                fontSize="13"
                              >
                                −
                              </text>
                            </g>
                          )}

                          {comp.kind === 'switch' && (
                            <g onClick={(e) => quickToggleOrFlip(slot.id, e)}>
                              <rect
                                x="-30"
                                y="-18"
                                width="60"
                                height="36"
                                rx="10"
                                fill="#1e293b"
                                stroke={comp.closed ? '#4ade80' : '#f87171'}
                                strokeWidth="2.5"
                              />
                              <circle cx="-16" cy="2" r="4" fill="#cbd5e1" />
                              <circle cx="16" cy="2" r="4" fill="#cbd5e1" />
                              <line
                                x1="-16"
                                y1="2"
                                x2="15"
                                y2={comp.closed ? '2' : '-13'}
                                stroke={comp.closed ? '#4ade80' : '#f87171'}
                                strokeWidth="4"
                                strokeLinecap="round"
                              />
                              <text y="14" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontWeight="bold">
                                {comp.closed ? 'ON' : 'OFF'}
                              </text>
                            </g>
                          )}

                          {comp.kind.startsWith('resistor') && (
                            <g>
                              <rect
                                x="-30"
                                y="-15"
                                width="60"
                                height="30"
                                rx="8"
                                fill="#fde68a"
                                stroke="#d97706"
                                strokeWidth="2"
                              />
                              {/* Color bands */}
                              <rect x="-18" y="-15" width="5" height="30" fill={comp.kind === 'resistor-med' ? '#ea580c' : '#78350f'} />
                              <rect x="-8" y="-15" width="5" height="30" fill={comp.kind === 'resistor-med' ? '#ea580c' : '#1e293b'} />
                              <rect x="2" y="-15" width="5" height="30" fill={comp.kind === 'resistor-high' ? '#dc2626' : '#92400e'} />
                              <text y="26" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="bold">
                                {comp.kind === 'resistor-low'
                                  ? '100Ω'
                                  : comp.kind === 'resistor-med'
                                    ? '330Ω'
                                    : '1kΩ'}
                              </text>
                            </g>
                          )}

                          {comp.kind === 'capacitor' && (
                            <g>
                              <rect
                                x="-20"
                                y="-24"
                                width="40"
                                height="48"
                                rx="8"
                                fill="#1e293b"
                                stroke="#38bdf8"
                                strokeWidth="2.5"
                              />
                              <rect
                                x="-17"
                                y={21 - ((edgeSol?.capChargePct ?? 0) / 100) * 42}
                                width="34"
                                height={((edgeSol?.capChargePct ?? 0) / 100) * 42}
                                rx="4"
                                fill="#38bdf8"
                              />
                              <text y="4" textAnchor="middle" fill="#fff" fontWeight="bold" fontSize="10">
                                {edgeSol?.capChargePct ?? 0}%
                              </text>
                            </g>
                          )}

                          {comp.kind === 'bulb' && (
                            <g>
                              {(edgeSol?.brightness ?? 0) > 0.08 && (
                                <circle
                                  r={24 + (edgeSol?.brightness ?? 0) * 18}
                                  fill={`rgba(250, 204, 21, ${(edgeSol?.brightness ?? 0) * 0.45})`}
                                />
                              )}
                              <circle
                                r="21"
                                fill={(edgeSol?.brightness ?? 0) > 0.08 ? '#fef08a' : '#334155'}
                                stroke={(edgeSol?.brightness ?? 0) > 0.08 ? '#facc15' : '#94a3b8'}
                                strokeWidth="3"
                              />
                              <text y="7" textAnchor="middle" fontSize="18">
                                💡
                              </text>
                            </g>
                          )}

                          {comp.kind === 'led' && (
                            <g onClick={(e) => quickToggleOrFlip(slot.id, e)}>
                              {(edgeSol?.brightness ?? 0) > 0.08 && (
                                <circle
                                  r={20 + (edgeSol?.brightness ?? 0) * 16}
                                  fill={
                                    edgeSol?.overloaded
                                      ? 'rgba(249,115,22,0.55)'
                                      : `rgba(244,63,94,${(edgeSol?.brightness ?? 0) * 0.5})`
                                  }
                                />
                              )}
                              <circle
                                r="19"
                                fill={
                                  edgeSol?.overloaded
                                    ? '#fb923c'
                                    : (edgeSol?.brightness ?? 0) > 0.08
                                      ? '#f43f5e'
                                      : '#334155'
                                }
                                stroke={edgeSol?.reverseBlocked ? '#f59e0b' : '#fda4af'}
                                strokeWidth="3"
                              />
                              <text y="5" textAnchor="middle" fill="#fff" fontWeight="bold" fontSize="11">
                                {edgeSol?.overloaded ? '🔥' : 'LED'}
                              </text>
                              {edgeSol?.reverseBlocked && (
                                <text y="30" textAnchor="middle" fill="#fcd34d" fontSize="9" fontWeight="bold">
                                  Al revés ↻
                                </text>
                              )}
                            </g>
                          )}

                          {comp.kind === 'motor' && (
                            <g>
                              <circle r="22" fill="#0f172a" stroke="#38bdf8" strokeWidth="3" />
                              <g
                                className={
                                  (edgeSol?.motorSpeed ?? 0) > 0.05
                                    ? 'animate-spin-cw'
                                    : (edgeSol?.motorSpeed ?? 0) < -0.05
                                      ? 'animate-spin-ccw'
                                      : ''
                                }
                                style={{
                                  animationDuration: `${Math.max(
                                    0.25,
                                    1.2 - Math.abs(edgeSol?.motorSpeed ?? 0) * 0.9
                                  )}s`,
                                }}
                              >
                                <rect x="-3" y="-17" width="6" height="34" rx="3" fill="#facc15" />
                                <polygon points="3,-17 15,-11 3,-5" fill="#ef4444" />
                              </g>
                              <circle r="4.5" fill="#e2e8f0" />
                            </g>
                          )}

                          {comp.kind === 'buzzer' && (
                            <g onClick={(e) => quickToggleOrFlip(slot.id, e)}>
                              <circle
                                r="21"
                                fill={edgeSol?.active ? '#16a34a' : '#334155'}
                                stroke={edgeSol?.active ? '#86efac' : '#94a3b8'}
                                strokeWidth="3"
                              />
                              <text y="6" textAnchor="middle" fontSize="17">
                                {edgeSol?.active ? '🔊' : '🔇'}
                              </text>
                              {edgeSol?.reverseBlocked && (
                                <text y="31" textAnchor="middle" fill="#fcd34d" fontSize="9" fontWeight="bold">
                                  Voltear ↻
                                </text>
                              )}
                            </g>
                          )}

                          {comp.kind.startsWith('mat-') && (
                            <g>
                              <rect
                                x="-32"
                                y="-16"
                                width="64"
                                height="32"
                                rx="9"
                                fill="#1e293b"
                                stroke="#cbd5e1"
                                strokeWidth="2"
                              />
                              <text y="5" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">
                                {COMPONENT_CATALOG.find((x) => x.kind === comp.kind)?.emoji}{' '}
                                {COMPONENT_CATALOG.find((x) => x.kind === comp.kind)?.shortLabel}
                              </text>
                            </g>
                          )}
                        </g>
                      </>
                    )}
                  </g>
                );
              })}

              {/* 12 Connection Nodes */}
              {Array.from({ length: GRID_ROWS }).map((_, r) =>
                Array.from({ length: GRID_COLS }).map((__, c) => (
                  <circle
                    key={`n-${r}-${c}`}
                    cx={NODE_X[c]}
                    cy={NODE_Y[r]}
                    r="9"
                    fill="#f8fafc"
                    stroke="#0284c7"
                    strokeWidth="3"
                  />
                ))
              )}
            </svg>

            {/* Multimeter Strip */}
            {showMultimeter && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-800 px-4 py-2.5 text-xs font-extrabold text-slate-200">
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <Gauge className="h-4 w-4" aria-hidden="true" />
                  Multímetro de Papapa:
                </span>
                <span>Voltaje máximo: {solution.maxVoltage.toFixed(1)} V</span>
                <span>Corriente pico: {solution.totalCurrentMa} mA</span>
                <span
                  className={
                    solution.hasShortCircuit
                      ? 'text-rose-400'
                      : solution.hasOverload
                        ? 'text-orange-300'
                        : solution.totalCurrentMa > 4
                          ? 'text-emerald-400'
                          : 'text-slate-400'
                  }
                >
                  Estado:{' '}
                  {solution.hasShortCircuit
                    ? 'CORTOCIRCUITO'
                    : solution.hasOverload
                      ? 'LED SOBRECARGADO'
                      : solution.totalCurrentMa > 4
                        ? 'CIRCUITO ACTIVO'
                        : 'CIRCUITO ABIERTO'}
                </span>
              </div>
            )}
          </div>

          {/* Toolbox */}
          <div className="rounded-3xl border border-amber-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'Todas'],
                    ['power', '🔋 Pilas'],
                    ['control', '🧱 Control y Tanque'],
                    ['loads', '💡 Luces y Motores'],
                    ['materials', '🔍 Materiales'],
                  ] as const
                ).map(([cat, label]) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                      activeCategory === cat
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSelectedTool('erase')}
                className={`inline-flex items-center gap-1 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold ${
                  selectedTool === 'erase'
                    ? 'border-rose-500 bg-rose-100 text-rose-900'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quitar pieza</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {filteredTools.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  onClick={() => setSelectedTool(item.kind)}
                  className={`flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition ${
                    selectedTool === item.kind
                      ? 'border-sky-500 bg-sky-50 shadow-sm'
                      : 'border-slate-200 bg-slate-50/70 hover:bg-white'
                  }`}
                >
                  <span className="text-xl" aria-hidden="true">
                    {item.emoji}
                  </span>
                  <span className="mt-1 text-xs font-extrabold text-slate-800">
                    {item.shortLabel}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-950">
              <span>
                {selectedTool === 'erase'
                  ? '🧽 Modo Quitar: toca cualquier pieza del tablero para retirarla.'
                  : `${
                      COMPONENT_CATALOG.find((c) => c.kind === selectedTool)?.label
                    }: ${COMPONENT_CATALOG.find((c) => c.kind === selectedTool)?.description}`}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800">
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Toca una pila, LED, pito o switch para voltearlo / abrirlo
              </span>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Workshop Missions & Papapa Helper */}
        <aside className="space-y-4">
          <div className="rounded-3xl border-2 border-amber-200 bg-gradient-to-b from-amber-50 to-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={FAMILY_PROFILES.papapa.avatar}
                  alt="Papapa"
                  className="h-11 w-11 rounded-full object-cover ring-2 ring-amber-300"
                />
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Retos del Taller ({completedMissions.length}/{WORKSHOP_MISSIONS.length})
                  </h2>
                  <p className="text-xs font-semibold text-slate-600">
                    Para {profile.name} ({profile.roleTitle})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  speakAsPapapa(
                    `¡Vamos ${profile.name}! Selecciona una pieza en la caja de herramientas y toca las líneas punteadas del tablero para armar tu circuito.`
                  )
                }
                aria-label="Escuchar instrucciones del taller"
                className="rounded-xl bg-amber-500 p-2 text-white hover:bg-amber-600"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="mt-4 space-y-2.5">
              {WORKSHOP_MISSIONS.map((m) => {
                const done = completedMissions.includes(m.id);
                return (
                  <li
                    key={m.id}
                    className={`rounded-2xl border p-3 text-xs transition ${
                      done
                        ? 'border-emerald-300 bg-emerald-50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-extrabold text-slate-900">
                        {m.emoji} {m.title}
                      </span>
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                          {m.level === 'tomas' ? '4+' : m.level === 'manuel' ? '5+' : '7+'}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-slate-600">{m.prompt}</p>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-950">
            <p className="flex items-center gap-1.5 font-extrabold">
              <Zap className="h-4 w-4 text-sky-600" aria-hidden="true" />
              Truco del Capacitor:
            </p>
            <p className="mt-1">
              Carga la plantilla <strong>“Tanque Capacitor”</strong>, espera 2 segundos a que el tanque
              llegue a ~90% y luego toca el interruptor verde para abrirlo. ¡Verás el LED seguir encendido
              usando la energía guardada!
            </p>
          </div>
        </aside>
      </div>

      <NotebookDialog
        open={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        learnerId={learnerId}
        defaultStationId="sandbox"
        defaultCircuitSummary={circuitSummaryText}
      />
    </main>
  );
};
