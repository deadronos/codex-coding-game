export type UpgradeKind =
  | "terminal"
  | "model"
  | "tokens"
  | "framework"
  | "deploy"
  | "growth";

export interface TerminalState {
  id: number;
  name: string;
  projectProgress: number;
}

export interface AppArchetype {
  name: string;
  promptTokens: number;
  baseCustomers: number;
  baseRevenuePerCustomer: number;
  theme: string;
}

export interface GameStats {
  tokensPerSecond: number;
  qualityMultiplier: number;
  projectValue: number;
  revenuePerCustomer: number;
  deploymentMultiplier: number;
  customerGrowthMultiplier: number;
  cashPerSecond: number;
}

export interface GameState {
  cash: number;
  totalRevenue: number;
  appsShipped: number;
  customers: number;
  terminals: TerminalState[];
  upgrades: Record<UpgradeKind, number>;
  unlockedArchetypes: AppArchetype[];
  currentArchetypeIndex: number;
  stats: GameStats;
  log: string[];
}

export interface UpgradeDefinition {
  id: UpgradeKind;
  name: string;
  description: string;
  baseCost: number;
  costScale: number;
}

export const APP_ARCHETYPES: AppArchetype[] = [
  {
    name: "Landing Page Kit",
    promptTokens: 650,
    baseCustomers: 12,
    baseRevenuePerCustomer: 4,
    theme: "Fast funnels for small creators"
  },
  {
    name: "Booking SaaS",
    promptTokens: 1250,
    baseCustomers: 28,
    baseRevenuePerCustomer: 7,
    theme: "Calendars, reminders, and paid slots"
  },
  {
    name: "AI CRM",
    promptTokens: 2400,
    baseCustomers: 54,
    baseRevenuePerCustomer: 13,
    theme: "Sales pipelines with generated follow-ups"
  },
  {
    name: "Analytics Cockpit",
    promptTokens: 4200,
    baseCustomers: 86,
    baseRevenuePerCustomer: 22,
    theme: "Charts, cohorts, and executive dashboards"
  },
  {
    name: "Vertical Ops Platform",
    promptTokens: 7600,
    baseCustomers: 140,
    baseRevenuePerCustomer: 38,
    theme: "Niche workflow automation with premium seats"
  }
];

export const UPGRADES: UpgradeDefinition[] = [
  {
    id: "terminal",
    name: "Spin Up Terminal",
    description: "Run another Codex session in parallel.",
    baseCost: 180,
    costScale: 1.72
  },
  {
    id: "model",
    name: "Better GPT Model",
    description: "Raise quality, retention, and price per user.",
    baseCost: 420,
    costScale: 2.05
  },
  {
    id: "tokens",
    name: "Token Throughput",
    description: "Increase tokens per second across every terminal.",
    baseCost: 260,
    costScale: 1.86
  },
  {
    id: "framework",
    name: "Framework Mastery",
    description: "Unlock richer SaaS categories with higher contract value.",
    baseCost: 900,
    costScale: 2.28
  },
  {
    id: "deploy",
    name: "One-Click Deploys",
    description: "Ship faster with CI, previews, domains, and billing wired in.",
    baseCost: 650,
    costScale: 1.9
  },
  {
    id: "growth",
    name: "Growth Loops",
    description: "Improve acquisition with SEO pages, referrals, and onboarding.",
    baseCost: 1100,
    costScale: 2.08
  }
];

export function createInitialGameState(): GameState {
  return recalculate({
    cash: 0,
    totalRevenue: 0,
    appsShipped: 0,
    customers: 0,
    terminals: [{ id: 1, name: "terminal-01", projectProgress: 0 }],
    upgrades: {
      terminal: 0,
      model: 0,
      tokens: 0,
      framework: 0,
      deploy: 0,
      growth: 0
    },
    unlockedArchetypes: APP_ARCHETYPES.slice(0, 1),
    currentArchetypeIndex: 0,
    stats: emptyStats(),
    log: ["terminal-01 booted: codex ready for prompt queue"]
  });
}

export function runTick(state: GameState, seconds: number): GameState {
  if (seconds <= 0) return state;

  let next = cloneState(state);
  const tokensPerTerminal = next.stats.tokensPerSecond / next.terminals.length;
  const archetype = getCurrentArchetype(next);
  let shipped = 0;
  let newCustomers = 0;
  let newRevenue = 0;

  next.terminals = next.terminals.map((terminal) => {
    let projectProgress = terminal.projectProgress + tokensPerTerminal * seconds;

    while (projectProgress >= archetype.promptTokens) {
      projectProgress -= archetype.promptTokens;
      shipped += 1;
      const customers = Math.max(
        1,
        Math.round(
          archetype.baseCustomers *
            next.stats.qualityMultiplier *
            next.stats.customerGrowthMultiplier *
            next.stats.deploymentMultiplier
        )
      );
      const revenue = customers * next.stats.revenuePerCustomer;
      newCustomers += customers;
      newRevenue += revenue;
    }

    return { ...terminal, projectProgress };
  });

  if (shipped > 0) {
    next.appsShipped += shipped;
    next.customers += newCustomers;
    next.cash += newRevenue;
    next.totalRevenue += newRevenue;
    next.log = [
      `shipped ${shipped} ${archetype.name}${shipped === 1 ? "" : "s"}: +${formatMoney(
        newRevenue
      )} MRR`,
      ...next.log
    ].slice(0, 8);
  }

  const idleRevenue = next.stats.cashPerSecond * seconds;
  next.cash += idleRevenue;
  next.totalRevenue += idleRevenue;

  return recalculate(next);
}

export function clickPrompt(state: GameState): GameState {
  const next = cloneState(state);
  const target = next.terminals[0];
  if (!target) return next;

  const burst = 90 + next.upgrades.tokens * 28 + next.upgrades.model * 18;
  target.projectProgress += burst;
  next.log = [`manual prompt burst: +${Math.round(burst)} tokens`, ...next.log].slice(0, 8);
  return runTick(next, 0);
}

export function purchaseUpgrade(state: GameState, kind: UpgradeKind): GameState {
  const cost = getUpgradeCost(state, kind);
  if (state.cash < cost) return state;

  const next = cloneState(state);
  next.cash -= cost;
  next.upgrades[kind] += 1;

  if (kind === "terminal") {
    const id = next.terminals.length + 1;
    next.terminals.push({
      id,
      name: `terminal-${String(id).padStart(2, "0")}`,
      projectProgress: 0
    });
  }

  next.unlockedArchetypes = APP_ARCHETYPES.slice(
    0,
    Math.min(APP_ARCHETYPES.length, 1 + next.upgrades.framework)
  );
  next.currentArchetypeIndex = Math.min(
    next.currentArchetypeIndex,
    next.unlockedArchetypes.length - 1
  );
  next.log = [`upgrade purchased: ${getUpgrade(kind).name}`, ...next.log].slice(0, 8);

  return recalculate(next);
}

export function selectArchetype(state: GameState, index: number): GameState {
  if (index < 0 || index >= state.unlockedArchetypes.length) return state;
  return recalculate({ ...cloneState(state), currentArchetypeIndex: index });
}

export function getUpgradeCost(state: GameState, kind: UpgradeKind): number {
  const upgrade = getUpgrade(kind);
  return Math.round(upgrade.baseCost * Math.pow(upgrade.costScale, state.upgrades[kind]));
}

export function getCurrentArchetype(state: GameState): AppArchetype {
  return state.unlockedArchetypes[state.currentArchetypeIndex] ?? state.unlockedArchetypes[0];
}

export function getBuildProgress(state: GameState): number {
  const archetype = getCurrentArchetype(state);
  const totalProgress = state.terminals.reduce((sum, terminal) => sum + terminal.projectProgress, 0);
  return Math.min(1, totalProgress / archetype.promptTokens);
}

function recalculate(state: GameState): GameState {
  const archetype = getCurrentArchetype(state);
  const tokensPerSecond =
    state.terminals.length *
    (18 + state.upgrades.tokens * 8) *
    (1 + state.upgrades.deploy * 0.08);
  const qualityMultiplier = 1 + state.upgrades.model * 0.28;
  const projectValue = 1 + state.upgrades.framework * 0.18;
  const deploymentMultiplier = 1 + state.upgrades.deploy * 0.16;
  const customerGrowthMultiplier = 1 + state.upgrades.growth * 0.24;
  const revenuePerCustomer =
    archetype.baseRevenuePerCustomer * qualityMultiplier * projectValue * (1 + state.upgrades.growth * 0.1);
  const cashPerSecond = (state.customers * revenuePerCustomer) / 90;

  return {
    ...state,
    stats: {
      tokensPerSecond,
      qualityMultiplier,
      projectValue,
      revenuePerCustomer,
      deploymentMultiplier,
      customerGrowthMultiplier,
      cashPerSecond
    }
  };
}

function cloneState(state: GameState): GameState {
  return {
    ...state,
    terminals: state.terminals.map((terminal) => ({ ...terminal })),
    upgrades: { ...state.upgrades },
    unlockedArchetypes: [...state.unlockedArchetypes],
    log: [...state.log],
    stats: { ...state.stats }
  };
}

function getUpgrade(kind: UpgradeKind): UpgradeDefinition {
  const upgrade = UPGRADES.find((item) => item.id === kind);
  if (!upgrade) throw new Error(`Unknown upgrade: ${kind}`);
  return upgrade;
}

function emptyStats(): GameStats {
  return {
    tokensPerSecond: 0,
    qualityMultiplier: 0,
    projectValue: 0,
    revenuePerCustomer: 0,
    deploymentMultiplier: 0,
    customerGrowthMultiplier: 0,
    cashPerSecond: 0
  };
}

function formatMoney(value: number): string {
  return `$${Math.round(value).toLocaleString()}`;
}
