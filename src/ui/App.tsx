import { useEffect, useMemo, useState } from "react";
import {
  Bot,
  Boxes,
  BrainCircuit,
  CloudUpload,
  Code2,
  Cpu,
  Gauge,
  MousePointerClick,
  Rocket,
  TrendingUp,
  Users
} from "lucide-react";
import {
  APP_ARCHETYPES,
  UPGRADES,
  clickPrompt,
  createInitialGameState,
  getBuildProgress,
  getCurrentArchetype,
  getUpgradeCost,
  purchaseUpgrade,
  runTick,
  selectArchetype,
  type GameState,
  type UpgradeKind
} from "../game/economy";
import { OpsFloor } from "./OpsFloor";

const SAVE_KEY = "codex-saas-factory-save-v1";
const iconByUpgrade: Record<UpgradeKind, typeof Bot> = {
  terminal: Bot,
  model: BrainCircuit,
  tokens: Gauge,
  framework: Boxes,
  deploy: CloudUpload,
  growth: TrendingUp
};

export function App() {
  const [state, setState] = useState<GameState>(() => loadGame());
  const archetype = getCurrentArchetype(state);
  const progress = getBuildProgress(state);
  const upgradeCards = useMemo(
    () =>
      UPGRADES.map((upgrade) => ({
        ...upgrade,
        cost: getUpgradeCost(state, upgrade.id),
        Icon: iconByUpgrade[upgrade.id]
      })),
    [state]
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setState((current) => runTick(current, 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  }, [state]);

  return (
    <main className="app-shell">
      <section className="scene-region" aria-label="Codex terminal operations floor">
        <OpsFloor state={state} />
        <div className="top-status">
          <div>
            <span className="eyebrow">Codex SaaS Factory</span>
            <h1>{archetype.name}</h1>
          </div>
          <button className="reset-button" onClick={() => setState(createInitialGameState())}>
            Reset
          </button>
        </div>
        <button className="prompt-button" onClick={() => setState((current) => clickPrompt(current))}>
          <MousePointerClick size={20} />
          Prompt Codex
        </button>
      </section>

      <aside className="control-deck" aria-label="Factory controls">
        <section className="metrics-grid">
          <Metric icon={Rocket} label="MRR" value={formatMoney(state.stats.cashPerSecond * 90)} />
          <Metric icon={Users} label="Users" value={formatNumber(state.customers)} />
          <Metric icon={Code2} label="Apps" value={formatNumber(state.appsShipped)} />
          <Metric icon={Cpu} label="TPS" value={state.stats.tokensPerSecond.toFixed(0)} />
        </section>

        <section className="build-panel">
          <div className="section-heading">
            <h2>Build Queue</h2>
            <span>{Math.round(progress * 100)}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress * 100}%` }} />
          </div>
          <p>{archetype.theme}</p>
          <div className="archetype-list">
            {APP_ARCHETYPES.map((app, index) => {
              const unlocked = index < state.unlockedArchetypes.length;
              const active = index === state.currentArchetypeIndex;
              return (
                <button
                  key={app.name}
                  disabled={!unlocked}
                  className={active ? "active" : ""}
                  onClick={() => setState((current) => selectArchetype(current, index))}
                >
                  {app.name}
                  {!unlocked && <span>locked</span>}
                </button>
              );
            })}
          </div>
        </section>

        <section className="upgrade-panel">
          <div className="section-heading">
            <h2>Upgrades</h2>
            <span>{formatMoney(state.cash)}</span>
          </div>
          <div className="upgrade-list">
            {upgradeCards.map(({ Icon, ...upgrade }) => (
              <button
                key={upgrade.id}
                className="upgrade-card"
                disabled={state.cash < upgrade.cost}
                onClick={() => setState((current) => purchaseUpgrade(current, upgrade.id))}
              >
                <Icon size={22} />
                <span>
                  <strong>{upgrade.name}</strong>
                  <small>{upgrade.description}</small>
                </span>
                <em>
                  L{state.upgrades[upgrade.id]} · {formatMoney(upgrade.cost)}
                </em>
              </button>
            ))}
          </div>
        </section>

        <section className="log-panel">
          <div className="section-heading">
            <h2>Ship Log</h2>
            <span>{state.terminals.length} terminals</span>
          </div>
          <ol>
            {state.log.map((entry, index) => (
              <li key={`${entry}-${index}`}>{entry}</li>
            ))}
          </ol>
        </section>
      </aside>
    </main>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Rocket; label: string; value: string }) {
  return (
    <div className="metric">
      <Icon size={18} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function loadGame(): GameState {
  const fallback = createInitialGameState();
  const raw = window.localStorage.getItem(SAVE_KEY);
  if (!raw) return fallback;

  try {
    const parsed = JSON.parse(raw) as GameState;
    if (!Array.isArray(parsed.terminals) || !parsed.upgrades) return fallback;
    return runTick(parsed, 0);
  } catch {
    return fallback;
  }
}

function formatMoney(value: number): string {
  return `$${Math.round(value).toLocaleString()}`;
}

function formatNumber(value: number): string {
  return Math.round(value).toLocaleString();
}
