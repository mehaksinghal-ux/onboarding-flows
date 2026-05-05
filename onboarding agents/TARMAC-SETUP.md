# Tarmac TDS Integration — Setup Status

## ✅ Completed

### 1. Theme JSON
- `public/tarmac-theme.json` — fetched from Tarmac Storybook

### 2. MCP Servers
- `.kiro/settings/mcp.json` — workspace-level config with:
  - `tarmac-storybook` — Storybook MCP for component discovery
  - `tarmac-props` — Tarmac MCP for prop/usage lookup

## ⏳ Pending (requires React + Tailwind migration)

These steps cannot be applied to the current vanilla JS/CSS project.
When you migrate to React + Tailwind, apply these:

### 3. Install orca-18
```bash
pnpm add @delhivery/orca-18@dev
```

### 4. Tailwind config preset
```js
// tailwind.config.js (ESM)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

export default {
  // ...existing config
  presets: [require('@delhivery/orca-18/tailwind-preset')],
};
```

### 5. Import Tarmac styles in app entry
```js
import '@delhivery/orca-18/dist/style.css';
```

### 6. Wrap app root in ThemeProvider
```jsx
import { ThemeProvider } from '@delhivery/orca-18';

<ThemeProvider initialSource="./tarmac-theme.json" activeTheme="tarmac-theme">
  <App />
</ThemeProvider>
```
