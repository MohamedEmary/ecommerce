import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const themePath = resolve(rootDir, 'src/config/theme.json');
const outputPath = resolve(rootDir, 'src/styles/theme-tokens.css');

const theme = JSON.parse(readFileSync(themePath, 'utf8'));
const { colors, fonts } = theme;

const css = `/* Generated from src/config/theme.json by pnpm theme:sync */
:root {
  --font-display-family: '${fonts.display}', ui-sans-serif, system-ui, sans-serif;
  --font-sans-family: '${fonts.sans}', ui-sans-serif, system-ui, sans-serif;
  --font-mono-family: '${fonts.mono}', ui-monospace, monospace;
  --primary: ${colors.primary};
  --primary-hover: ${colors.primaryHover};
  --primary-soft: ${colors.primarySoft};
  --primary-soft-border: ${colors.primarySoftBorder};
  --primary-on-dark: ${colors.primaryOnDark};
  --primary-foreground: ${colors.primaryForeground};
  --background: ${colors.background};
  --card: ${colors.card};
  --card-foreground: ${colors.foreground};
  --muted: ${colors.muted};
  --border: ${colors.border};
  --foreground: ${colors.foreground};
  --secondary-foreground: ${colors.secondaryForeground};
  --muted-foreground: ${colors.mutedForeground};
  --destructive: ${colors.destructive};
  --destructive-soft: ${colors.destructiveSoft};
  --destructive-foreground: ${colors.primaryForeground};
  --rating: ${colors.rating};
  --ring: var(--primary);
  --input: var(--border);
  --popover: var(--card);
  --popover-foreground: var(--foreground);
  --secondary: var(--muted);
  --accent: var(--muted);
  --accent-foreground: var(--foreground);
  --radius: 0.5rem;
}
`;

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, css, 'utf8');
console.log(`Synced theme tokens to ${outputPath}`);
