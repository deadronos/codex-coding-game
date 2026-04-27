import { describe, expect, it } from "vitest";
import {
  createInitialGameState,
  purchaseUpgrade,
  runTick,
  type GameState
} from "./economy";

describe("Codex SaaS Factory economy", () => {
  it("turns terminal prompt work into shipped apps and recurring revenue", () => {
    let state = createInitialGameState();

    state = runTick(state, 60);

    expect(state.appsShipped).toBeGreaterThan(0);
    expect(state.customers).toBeGreaterThan(0);
    expect(state.cash).toBeGreaterThan(0);
    expect(state.terminals[0]?.projectProgress).toBeGreaterThanOrEqual(0);
  });

  it("buying a terminal adds another Codex process and increases total prompt throughput", () => {
    let state = withCash(createInitialGameState(), 1000);
    const before = state.stats.tokensPerSecond;

    state = purchaseUpgrade(state, "terminal");

    expect(state.terminals).toHaveLength(2);
    expect(state.stats.tokensPerSecond).toBeGreaterThan(before);
    expect(state.cash).toBeLessThan(1000);
  });

  it("model upgrades raise quality and average revenue per customer", () => {
    let state = withCash(createInitialGameState(), 5000);
    const beforeQuality = state.stats.qualityMultiplier;
    const beforeArpu = state.stats.revenuePerCustomer;

    state = purchaseUpgrade(state, "model");

    expect(state.upgrades.model).toBe(1);
    expect(state.stats.qualityMultiplier).toBeGreaterThan(beforeQuality);
    expect(state.stats.revenuePerCustomer).toBeGreaterThan(beforeArpu);
  });

  it("framework upgrades unlock higher value SaaS archetypes", () => {
    let state = withCash(createInitialGameState(), 20000);

    state = purchaseUpgrade(state, "framework");
    state = purchaseUpgrade(state, "framework");

    expect(state.unlockedArchetypes.map((app) => app.name)).toContain("AI CRM");
    expect(state.stats.projectValue).toBeGreaterThan(createInitialGameState().stats.projectValue);
  });
});

function withCash(state: GameState, cash: number): GameState {
  return { ...state, cash };
}
