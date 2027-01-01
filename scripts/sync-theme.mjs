import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const themePath = resolve(rootDir, 'src/config/theme.json');
const outputPath = resolve(rootDir, 'src/styles/theme-tokens.css');
const faviconPath = resolve(rootDir, 'src/assets/favicon.svg');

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

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="8" fill="${colors.primary}" />
  <g transform="translate(6 6) scale(0.833)" fill="none" stroke="${colors.primaryForeground}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="8" cy="21" r="1" fill="${colors.primaryForeground}" />
    <circle cx="19" cy="21" r="1" fill="${colors.primaryForeground}" />
    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
  </g>
</svg>
`;

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, css, 'utf8');
mkdirSync(dirname(faviconPath), { recursive: true });
writeFileSync(faviconPath, faviconSvg, 'utf8');
console.log(`Synced theme tokens to ${outputPath} and favicon to ${faviconPath}`);
