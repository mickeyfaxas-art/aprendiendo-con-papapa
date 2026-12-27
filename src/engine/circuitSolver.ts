export type ComponentKind =
  | 'wire'
  | 'battery-1.5'
  | 'battery-4.5'
  | 'battery-9'
  | 'switch'
  | 'bulb'
  | 'led'
  | 'resistor-low'
  | 'resistor-med'
  | 'resistor-high'
  | 'capacitor'
  | 'motor'
  | 'buzzer'
  | 'mat-aluminum'
  | 'mat-graphite'
  | 'mat-wood'
  | 'mat-rubber';

export interface EdgeSlot {
  id: string;
  n1: number; // node index 0..11
  n2: number; // node index 0..11
  orientation: 'h' | 'v';
  row: number;
  col: number;
}

export interface PlacedComponent {
  kind: ComponentKind;
  dir: 1 | -1; // 1 = from n1 to n2 (+ at n2 for battery, anode->cathode for LED/buzzer)
  closed?: boolean; // for switch
  capVoltage?: number; // stored capacitor voltage (V_n1 - V_n2)
}

export interface ComponentCatalogItem {
  kind: ComponentKind;
  label: string;
  shortLabel: string;
  emoji: string;
  category: 'power' | 'control' | 'loads' | 'materials';
  description: string;
  reversible?: boolean;
}

export const COMPONENT_CATALOG: ComponentCatalogItem[] = [
  {
    kind: 'battery-1.5',
    label: 'Pila 1.5V',
    shortLabel: '1.5V',
    emoji: '🔋',
    category: 'power',
    description: 'Empujón suave de Corriente Directa (1.5 Voltios).',
    reversible: true,
  },
  {
    kind: 'battery-4.5',
    label: 'Batería 4.5V',
    shortLabel: '4.5V',
    emoji: '⚡',
    category: 'power',
    description: 'Batería de taller segura de 4.5V (como la cartilla).',
    reversible: true,
  },
  {
    kind: 'battery-9',
    label: 'Batería 9V',
    shortLabel: '9V',
    emoji: '🟥',
    category: 'power',
    description: 'Empujón fuerte (9V). ¡Recuerda proteger los LED con resistencia!',
    reversible: true,
  },
  {
    kind: 'wire',
    label: 'Cable Cobre',
    shortLabel: 'Cable',
    emoji: '🔌',
    category: 'control',
    description: 'Excelente conductor que une los componentes.',
  },
  {
    kind: 'switch',
    label: 'Interruptor',
    shortLabel: 'Switch',
    emoji: '🎚️',
    category: 'control',
    description: 'Abre o cierra el camino sin desconectar la pila.',
  },
  {
    kind: 'resistor-low',
    label: 'Resistencia 100Ω',
    shortLabel: '100Ω',
    emoji: '🧱',
    category: 'control',
    description: 'Freno suave que regula la corriente.',
  },
  {
    kind: 'resistor-med',
    label: 'Resistencia 330Ω',
    shortLabel: '330Ω',
    emoji: '🟧',
    category: 'control',
    description: 'Freno protector ideal para LED con 4.5V o 9V.',
  },
  {
    kind: 'resistor-high',
    label: 'Resistencia 1kΩ',
    shortLabel: '1kΩ',
    emoji: '🟫',
    category: 'control',
    description: 'Freno fuerte: deja pasar una corriente pequeña.',
  },
  {
    kind: 'capacitor',
    label: 'Capacitor',
    shortLabel: 'Tanque',
    emoji: '🛢️',
    category: 'control',
    description: 'Tanque rápido de energía: se carga y libera corriente al abrir la pila.',
  },
  {
    kind: 'bulb',
    label: 'Bombillo',
    shortLabel: 'Bombillo',
    emoji: '💡',
    category: 'loads',
    description: 'Enciende en cualquier dirección; brilla según la corriente.',
  },
  {
    kind: 'led',
    label: 'LED Rojo',
    shortLabel: 'LED',
    emoji: '🔴',
    category: 'loads',
    description: 'Solo enciende en una dirección y necesita resistencia si hay mucho voltaje.',
    reversible: true,
  },
  {
    kind: 'motor',
    label: 'Motor DC',
    shortLabel: 'Motor',
    emoji: '🌀',
    category: 'loads',
    description: 'Gira a la derecha o a la izquierda según la polaridad.',
  },
  {
    kind: 'buzzer',
    label: 'Zumbador (Pito)',
    shortLabel: 'Pito',
    emoji: '🔊',
    category: 'loads',
    description: 'Solo suena cuando la corriente entra en la dirección correcta (+ → -).',
    reversible: true,
  },
  {
    kind: 'mat-aluminum',
    label: 'Aluminio',
    shortLabel: 'Aluminio',
    emoji: '🪙',
    category: 'materials',
    description: 'Metal conductor: deja pasar muy bien la electricidad.',
  },
  {
    kind: 'mat-graphite',
    label: 'Grafito (Lápiz)',
    shortLabel: 'Grafito',
    emoji: '✏️',
    category: 'materials',
    description: 'Conduce con resistencia: produce una luz más tenue.',
  },
  {
    kind: 'mat-wood',
    label: 'Madera',
    shortLabel: 'Madera',
    emoji: '🪵',
    category: 'materials',
    description: 'Aislante: bloquea el paso de la electricidad.',
  },
  {
    kind: 'mat-rubber',
    label: 'Goma / Borrador',
    shortLabel: 'Goma',
    emoji: '🧽',
    category: 'materials',
    description: 'Aislante protector: igual que el forro de los cables.',
  },
];

// 3 rows x 4 cols = 12 nodes (index = row * 4 + col)
export const GRID_ROWS = 3;
export const GRID_COLS = 4;

export const EDGE_SLOTS: EdgeSlot[] = (() => {
  const slots: EdgeSlot[] = [];
  // Horizontal edges: 3 rows * 3 cols = 9
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS - 1; c++) {
      slots.push({
        id: `h-${r}-${c}`,
        n1: r * GRID_COLS + c,
        n2: r * GRID_COLS + c + 1,
        orientation: 'h',
        row: r,
        col: c,
      });
    }
  }
  // Vertical edges: 2 rows * 4 cols = 8
  for (let r = 0; r < GRID_ROWS - 1; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      slots.push({
        id: `v-${r}-${c}`,
        n1: r * GRID_COLS + c,
        n2: (r + 1) * GRID_COLS + c,
        orientation: 'v',
        row: r,
        col: c,
      });
    }
  }
  return slots;
})();

export interface EdgeSolution {
  current: number; // Amps from n1 to n2 (conventional + -> -)
  voltageDrop: number; // V(n1) - V(n2)
  power: number;
  brightness: number; // 0..1 for bulbs/LEDs
  overloaded: boolean;
  shortCircuit: boolean;
  active: boolean;
  reverseBlocked: boolean;
  motorSpeed: number; // signed -1..1
  capChargePct: number; // 0..100
}

export interface CircuitSolution {
  nodeVoltages: number[];
  edges: Record<string, EdgeSolution>;
  hasShortCircuit: boolean;
  hasOverload: boolean;
  totalCurrentMa: number;
  maxVoltage: number;
  buzzerSounding: boolean;
  nextCapVoltages: Record<string, number>;
}

const R_OPEN = 1e7;
const CAP_ESR = 8; // Ohms series resistance for smooth visual charge/discharge
const CAP_VISUAL_FARADS = 0.09; // ~0.7s–3s visual time constant with bulbs/LEDs

function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > maxVal) {
        maxVal = v;
        pivotRow = r;
      }
    }
    if (maxVal < 1e-12) continue;
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const pivot = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / pivot;
      if (Math.abs(factor) < 1e-15) continue;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    if (Math.abs(M[i][i]) < 1e-12) {
      x[i] = 0;
      continue;
    }
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * x[j];
    }
    x[i] = sum / M[i][i];
  }
  return x;
}

function getBatterySpec(kind: ComponentKind): { v: number; r: number } | null {
  if (kind === 'battery-1.5') return { v: 1.5, r: 0.4 };
  if (kind === 'battery-4.5') return { v: 4.5, r: 0.6 };
  if (kind === 'battery-9') return { v: 9.0, r: 1.0 };
  return null;
}

export function solveCircuit(
  placed: Record<string, PlacedComponent>,
  dtSeconds = 0.08
): CircuitSolution {
  const numNodes = GRID_ROWS * GRID_COLS;
  // Track diode states (LED & buzzer) across 3 fixed-point passes
  const diodeOn: Record<string, boolean> = {};
  for (const slot of EDGE_SLOTS) {
    const comp = placed[slot.id];
    if (comp && (comp.kind === 'led' || comp.kind === 'buzzer')) {
      diodeOn[slot.id] = true;
    }
  }

  let voltages = new Array<number>(numNodes).fill(0);

  for (let pass = 0; pass < 3; pass++) {
    const G: number[][] = Array.from({ length: numNodes }, () => new Array<number>(numNodes).fill(0));
    const I = new Array<number>(numNodes).fill(0);

    // Tiny bleed conductance to reference ground prevents singular islands
    for (let n = 0; n < numNodes; n++) {
      G[n][n] += 1e-7;
    }
    // Pin first battery negative terminal (or node 0) gently to 0V reference
    let refNode = 0;
    for (const slot of EDGE_SLOTS) {
      const comp = placed[slot.id];
      if (comp && getBatterySpec(comp.kind)) {
        refNode = comp.dir === 1 ? slot.n1 : slot.n2;
        break;
      }
    }
    G[refNode][refNode] += 1e3;

    const addResistor = (a: number, b: number, r: number) => {
      const g = 1 / Math.max(r, 1e-4);
      G[a][a] += g;
      G[b][b] += g;
      G[a][b] -= g;
      G[b][a] -= g;
    };

    const addThevenin = (a: number, b: number, emfAtoB: number, rSeries: number) => {
      // emfAtoB > 0 means V_b tends to be higher than V_a by emfAtoB (current pushed a -> b)
      const g = 1 / Math.max(rSeries, 1e-4);
      G[a][a] += g;
      G[b][b] += g;
      G[a][b] -= g;
      G[b][a] -= g;
      const iNorton = emfAtoB * g;
      I[b] += iNorton;
      I[a] -= iNorton;
    };

    for (const slot of EDGE_SLOTS) {
      const comp = placed[slot.id];
      if (!comp) continue;
      const { n1, n2 } = slot;
      const batt = getBatterySpec(comp.kind);
      if (batt) {
        addThevenin(n1, n2, batt.v * comp.dir, batt.r);
        continue;
      }

      switch (comp.kind) {
        case 'wire':
          addResistor(n1, n2, 0.08);
          break;
        case 'mat-aluminum':
          addResistor(n1, n2, 0.25);
          break;
        case 'mat-graphite':
          addResistor(n1, n2, 42);
          break;
        case 'mat-wood':
        case 'mat-rubber':
          addResistor(n1, n2, R_OPEN);
          break;
        case 'switch':
          addResistor(n1, n2, comp.closed ? 0.08 : R_OPEN);
          break;
        case 'resistor-low':
          addResistor(n1, n2, 100);
          break;
        case 'resistor-med':
          addResistor(n1, n2, 330);
          break;
        case 'resistor-high':
          addResistor(n1, n2, 1000);
          break;
        case 'bulb':
          addResistor(n1, n2, 16);
          break;
        case 'motor':
          addResistor(n1, n2, 14);
          break;
        case 'capacitor': {
          const vc = comp.capVoltage ?? 0; // V(n1) - V(n2)
          // Stored voltage pushes from n2 -> n1 if vc > 0, so emf n1->n2 = -vc
          addThevenin(n1, n2, -vc, CAP_ESR);
          break;
        }
        case 'led': {
          if (diodeOn[slot.id]) {
            // Forward drop 1.8V opposing forward current (n1->n2 when dir=1)
            addThevenin(n1, n2, -1.8 * comp.dir, 22);
          } else {
            addResistor(n1, n2, R_OPEN);
          }
          break;
        }
        case 'buzzer': {
          if (diodeOn[slot.id]) {
            addThevenin(n1, n2, -1.0 * comp.dir, 28);
          } else {
            addResistor(n1, n2, R_OPEN);
          }
          break;
        }
      }
    }

    voltages = solveLinearSystem(G, I);

    // Update diode conduction states for next pass
    let changed = false;
    for (const slot of EDGE_SLOTS) {
      const comp = placed[slot.id];
      if (!comp || (comp.kind !== 'led' && comp.kind !== 'buzzer')) continue;
      const vForward = (voltages[slot.n1] - voltages[slot.n2]) * comp.dir;
      const threshold = comp.kind === 'led' ? 1.75 : 1.0;
      const shouldBeOn = vForward > threshold;
      if (shouldBeOn !== diodeOn[slot.id]) {
        diodeOn[slot.id] = shouldBeOn;
        changed = true;
      }
    }
    if (!changed) break;
  }

  const edges: Record<string, EdgeSolution> = {};
  const nextCapVoltages: Record<string, number> = {};
  let hasShortCircuit = false;
  let hasOverload = false;
  let maxCurrent = 0;
  let buzzerSounding = false;

  const vMin = Math.min(...voltages);
  const vMax = Math.max(...voltages);

  for (const slot of EDGE_SLOTS) {
    const comp = placed[slot.id];
    if (!comp) continue;
    const vDrop = voltages[slot.n1] - voltages[slot.n2]; // V(n1) - V(n2)
    let current = 0; // Amps flowing n1 -> n2
    let brightness = 0;
    let overloaded = false;
    let shortCircuit = false;
    let active = false;
    let reverseBlocked = false;
    let motorSpeed = 0;
    let capChargePct = 0;

    const batt = getBatterySpec(comp.kind);
    if (batt) {
      // Current flowing from n1 -> n2 through battery: (V(n1) + emf - V(n2)) / r
      current = (vDrop + batt.v * comp.dir) / batt.r;
      if (Math.abs(current) > 2.0) {
        shortCircuit = true;
        hasShortCircuit = true;
      }
      active = Math.abs(current) > 0.004;
    } else if (comp.kind === 'capacitor') {
      const vc = comp.capVoltage ?? 0;
      current = (vDrop - vc) / CAP_ESR;
      const nextVc = Math.max(-9.5, Math.min(9.5, vc + (current * dtSeconds) / CAP_VISUAL_FARADS));
      nextCapVoltages[slot.id] = Math.abs(nextVc) < 0.02 && Math.abs(current) < 0.002 ? 0 : nextVc;
      capChargePct = Math.min(100, Math.round((Math.abs(nextVc) / 4.5) * 100));
      active = Math.abs(current) > 0.004 || Math.abs(nextVc) > 0.25;
    } else if (comp.kind === 'led') {
      const vForward = vDrop * comp.dir;
      if (diodeOn[slot.id] && vForward > 1.75) {
        current = ((vForward - 1.8) / 22) * comp.dir;
        const absI = Math.abs(current);
        if (absI > 0.085) {
          overloaded = true;
          hasOverload = true;
          brightness = 1;
        } else {
          brightness = Math.min(1, absI / 0.03);
        }
        active = absI > 0.002;
      } else {
        current = 0;
        if (vForward < -0.5) reverseBlocked = true;
      }
    } else if (comp.kind === 'buzzer') {
      const vForward = vDrop * comp.dir;
      if (diodeOn[slot.id] && vForward > 1.0) {
        current = ((vForward - 1.0) / 28) * comp.dir;
        if (Math.abs(current) > 0.015) {
          active = true;
          buzzerSounding = true;
        }
      } else {
        current = 0;
        if (vForward < -0.5) reverseBlocked = true;
      }
    } else {
      const rMap: Partial<Record<ComponentKind, number>> = {
        wire: 0.08,
        'mat-aluminum': 0.25,
        'mat-graphite': 42,
        'mat-wood': R_OPEN,
        'mat-rubber': R_OPEN,
        switch: comp.closed ? 0.08 : R_OPEN,
        'resistor-low': 100,
        'resistor-med': 330,
        'resistor-high': 1000,
        bulb: 16,
        motor: 14,
      };
      const r = rMap[comp.kind] ?? R_OPEN;
      current = vDrop / r;
      const absI = Math.abs(current);
      if (comp.kind === 'bulb') {
        brightness = Math.min(1, absI / 0.24);
        active = brightness > 0.06;
      } else if (comp.kind === 'motor') {
        if (absI > 0.025) {
          motorSpeed = Math.max(-1, Math.min(1, current / 0.3));
          active = true;
        }
      } else {
        active = absI > 0.004;
      }
    }

    if (Math.abs(current) > maxCurrent) maxCurrent = Math.abs(current);

    edges[slot.id] = {
      current,
      voltageDrop: vDrop,
      power: Math.abs(vDrop * current),
      brightness,
      overloaded,
      shortCircuit,
      active,
      reverseBlocked,
      motorSpeed,
      capChargePct,
    };
  }

  return {
    nodeVoltages: voltages,
    edges,
    hasShortCircuit,
    hasOverload,
    totalCurrentMa: Math.round(maxCurrent * 1000),
    maxVoltage: Number((vMax - vMin).toFixed(2)),
    buzzerSounding,
    nextCapVoltages,
  };
}

export interface CircuitPreset {
  id: string;
  label: string;
  emoji: string;
  description: string;
  components: Record<string, PlacedComponent>;
}

export const CIRCUIT_PRESETS: CircuitPreset[] = [
  {
    id: 'simple',
    label: 'Circuito Simple',
    emoji: '💡',
    description: 'Batería de 4.5V, interruptor y bombillo en un camino cerrado.',
    components: {
      'v-0-0': { kind: 'battery-4.5', dir: -1 },
      'h-0-0': { kind: 'switch', dir: 1, closed: true },
      'h-0-1': { kind: 'wire', dir: 1 },
      'v-0-2': { kind: 'bulb', dir: 1 },
      'h-1-0': { kind: 'wire', dir: 1 },
      'h-1-1': { kind: 'wire', dir: 1 },
    },
  },
  {
    id: 'motor',
    label: 'Motor Reversible',
    emoji: '🌀',
    description: 'Toca la batería para voltear su polaridad y ver girar el motor al revés.',
    components: {
      'v-0-0': { kind: 'battery-4.5', dir: -1 },
      'h-0-0': { kind: 'switch', dir: 1, closed: true },
      'h-0-1': { kind: 'wire', dir: 1 },
      'v-0-2': { kind: 'motor', dir: 1 },
      'h-1-0': { kind: 'wire', dir: 1 },
      'h-1-1': { kind: 'wire', dir: 1 },
    },
  },
  {
    id: 'led-resistor',
    label: 'LED Protegido (9V)',
    emoji: '🛡️',
    description: 'Batería de 9V + Resistencia 330Ω protegiendo al LED rojo.',
    components: {
      'v-0-0': { kind: 'battery-9', dir: -1 },
      'h-0-0': { kind: 'resistor-med', dir: 1 },
      'h-0-1': { kind: 'wire', dir: 1 },
      'v-0-2': { kind: 'led', dir: 1 },
      'h-1-0': { kind: 'wire', dir: 1 },
      'h-1-1': { kind: 'wire', dir: 1 },
    },
  },
  {
    id: 'capacitor',
    label: 'Tanque Capacitor',
    emoji: '🛢️',
    description: 'Carga el capacitor y luego ABRE el interruptor: ¡el LED sigue prendido unos segundos!',
    components: {
      'v-0-0': { kind: 'battery-4.5', dir: -1 },
      'h-0-0': { kind: 'switch', dir: 1, closed: true },
      'v-0-1': { kind: 'capacitor', dir: 1, capVoltage: 0 },
      'h-0-1': { kind: 'resistor-low', dir: 1 },
      'v-0-2': { kind: 'led', dir: 1 },
      'h-1-0': { kind: 'wire', dir: 1 },
      'h-1-1': { kind: 'wire', dir: 1 },
    },
  },
  {
    id: 'series',
    label: '2 Bombillos en Serie',
    emoji: '🚂',
    description: 'Un solo camino: ambos brillan suave; si quitas uno se apaga el otro.',
    components: {
      'v-0-0': { kind: 'battery-4.5', dir: -1 },
      'h-0-0': { kind: 'bulb', dir: 1 },
      'h-0-1': { kind: 'bulb', dir: 1 },
      'v-0-2': { kind: 'wire', dir: 1 },
      'h-1-0': { kind: 'wire', dir: 1 },
      'h-1-1': { kind: 'wire', dir: 1 },
    },
  },
  {
    id: 'parallel',
    label: '2 Bombillos en Paralelo',
    emoji: '🏙️',
    description: 'Dos caminos independientes: ¡brillan al máximo como en nuestra casa!',
    components: {
      'v-0-0': { kind: 'battery-4.5', dir: -1 },
      'h-0-0': { kind: 'wire', dir: 1 },
      'v-0-1': { kind: 'bulb', dir: 1 },
      'h-0-1': { kind: 'wire', dir: 1 },
      'v-0-2': { kind: 'bulb', dir: 1 },
      'h-1-0': { kind: 'wire', dir: 1 },
      'h-1-1': { kind: 'wire', dir: 1 },
    },
  },
  {
    id: 'buzzer',
    label: 'Alarma con Pito',
    emoji: '🔊',
    description: 'Prueba voltear el zumbador: solo suena cuando la polaridad es la correcta.',
    components: {
      'v-0-0': { kind: 'battery-4.5', dir: -1 },
      'h-0-0': { kind: 'switch', dir: 1, closed: true },
      'h-0-1': { kind: 'wire', dir: 1 },
      'v-0-2': { kind: 'buzzer', dir: 1 },
      'h-1-0': { kind: 'wire', dir: 1 },
      'h-1-1': { kind: 'wire', dir: 1 },
    },
  },
];

export interface WorkshopMission {
  id: string;
  title: string;
  emoji: string;
  level: 'tomas' | 'manuel' | 'gonzalo';
  prompt: string;
  check: (placed: Record<string, PlacedComponent>, sol: CircuitSolution) => boolean;
}

export const WORKSHOP_MISSIONS: WorkshopMission[] = [
  {
    id: 'm-light',
    title: '¡Enciende el Bombillo!',
    emoji: '💡',
    level: 'tomas',
    prompt: 'Arma un circuito cerrado con una batería y un bombillo encendido sin cortocircuito.',
    check: (placed, sol) =>
      !sol.hasShortCircuit &&
      Object.entries(placed).some(
        ([id, c]) => c.kind === 'bulb' && (sol.edges[id]?.brightness ?? 0) > 0.25
      ),
  },
  {
    id: 'm-motor',
    title: 'Ventilador en Marcha',
    emoji: '🌀',
    level: 'tomas',
    prompt: 'Haz girar un Motor DC con una batería y un interruptor cerrado.',
    check: (placed, sol) =>
      !sol.hasShortCircuit &&
      Object.values(placed).some((c) => c.kind === 'switch') &&
      Object.entries(placed).some(
        ([id, c]) => c.kind === 'motor' && Math.abs(sol.edges[id]?.motorSpeed ?? 0) > 0.2
      ),
  },
  {
    id: 'm-led-safe',
    title: 'Protege el LED de 9V',
    emoji: '🛡️',
    level: 'manuel',
    prompt: 'Usa una batería de 9V y una Resistencia para encender un LED rojo SIN sobrecarga.',
    check: (placed, sol) =>
      !sol.hasShortCircuit &&
      !sol.hasOverload &&
      Object.values(placed).some((c) => c.kind === 'battery-9') &&
      Object.values(placed).some((c) => c.kind.startsWith('resistor')) &&
      Object.entries(placed).some(
        ([id, c]) => c.kind === 'led' && (sol.edges[id]?.brightness ?? 0) > 0.15
      ),
  },
  {
    id: 'm-cap',
    title: 'Carga el Tanque Capacitor',
    emoji: '🛢️',
    level: 'manuel',
    prompt: 'Coloca un Capacitor en tu circuito y cárgalo por encima del 50%.',
    check: (placed, sol) =>
      !sol.hasShortCircuit &&
      Object.entries(placed).some(
        ([id, c]) => c.kind === 'capacitor' && (sol.edges[id]?.capChargePct ?? 0) >= 50
      ),
  },
  {
    id: 'm-parallel',
    title: 'Dos Luces Brillando al Máximo',
    emoji: '🏙️',
    level: 'gonzalo',
    prompt: 'Enciende 2 bombillos al mismo tiempo con brillo alto (circuito en paralelo).',
    check: (placed, sol) => {
      if (sol.hasShortCircuit) return false;
      const brightBulbs = Object.entries(placed).filter(
        ([id, c]) => c.kind === 'bulb' && (sol.edges[id]?.brightness ?? 0) >= 0.85
      );
      return brightBulbs.length >= 2;
    },
  },
  {
    id: 'm-buzzer-combo',
    title: 'Alarma con Luz y Sonido',
    emoji: '🚨',
    level: 'gonzalo',
    prompt: 'Haz funcionar un Zumbador (con polaridad correcta) y un Bombillo o LED al mismo tiempo.',
    check: (placed, sol) =>
      !sol.hasShortCircuit &&
      !sol.hasOverload &&
      sol.buzzerSounding &&
      Object.entries(placed).some(
        ([id, c]) => (c.kind === 'bulb' || c.kind === 'led') && (sol.edges[id]?.brightness ?? 0) > 0.15
      ),
  },
];
