# Codex SaaS Factory

An incremental/clicker game where you run AI coding agents (Codex) to build SaaS websites, deploy them, and scale your empire.

**Live:** https://deadronos.github.io/codex-coding-game/

## Gameplay

You start with a single Codex terminal. Click **Prompt Codex** to manually inject tokens and ship your first app. Use revenue to buy upgrades that let your terminals run faster, in parallel, with better models.

The goal: scale from a solo terminal to a full SaaS factory — then see how high your MRR climbs.

## Upgrades

| Upgrade | Effect |
|---|---|
| **Spin Up Terminal** | Add another Codex session running in parallel |
| **Better GPT Model** | Increase quality, retention, and price per user |
| **Token Throughput** | More tokens/second across all terminals |
| **Framework Mastery** | Unlock advanced SaaS archetypes |
| **One-Click Deploys** | Faster shipping with CI, previews, and billing |
| **Growth Loops** | SEO, referrals, and onboarding for more customers |

## App Archetypes

Start with Landing Page Kits, work your way up to Vertical Ops Platforms. Each tier costs more tokens to build but serves higher-value customers at higher price points.

## Tech Stack

- React 19 + TypeScript
- React Three Fiber (3D terminal floor)
- Vite (build tool)
- Vitest (tests)

## Run Locally

```bash
git clone https://github.com/deadronos/codex-coding-game.git
cd codex-coding-game
npm install
npm run dev
```

## Release Workflow

Push a `v*` tag to trigger the GitHub Actions release workflow:

```bash
git tag v0.2.0
git push origin v0.2.0
```

This will:
1. Build the app
2. Deploy to GitHub Pages
3. Create a GitHub Release

## Architecture

- `src/game/economy.ts` — core idle loop math: ticks, upgrades, archetype progression
- `src/game/economy.test.ts` — vitest tests pinning down the economy
- `src/ui/App.tsx` — React UI shell: HUD, build queue, upgrade panels, ship log
- `src/ui/OpsFloor.tsx` — React Three Fiber scene
