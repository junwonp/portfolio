import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, resolve } from 'node:path';
import { run } from '@mermaid-js/mermaid-cli';

// The renderer version is part of the cache key, so an upgrade re-renders every
// diagram instead of mixing two versions' output.
const { version: rendererVersion } = JSON.parse(
  await readFile(resolve('node_modules/@mermaid-js/mermaid-cli/package.json'), 'utf8'),
);
const root = resolve('src/content/projects');
const output = resolve('public/diagrams');
const manifestPath = resolve('src/generated/diagrams.json');
const previous = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, 'utf8')) : {};
const manifest = {};
const themes = ['default', 'dark'];
const executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
await mkdir(output, { recursive: true });
await mkdir(resolve('src/generated'), { recursive: true });

for (const file of (await readdir(root, { recursive: true })).sort()) {
  if (!file.endsWith('.mdx')) continue;
  const source = await readFile(resolve(root, file), 'utf8');
  for (const match of source.matchAll(/export const \w+Chart = `([^`]+)`;/g)) {
    const chart = match[1];
    if (chart.includes('${')) throw new Error(`Dynamic diagram source is unsupported: ${file}`);
    const hash = createHash('sha256')
      .update(`v3:${rendererVersion}:${chart}`)
      .digest('hex')
      .slice(0, 16);
    const light = `/diagrams/${hash}-default.svg`;
    const dark = `/diagrams/${hash}-dark.svg`;
    if (
      previous[chart]?.light === light &&
      [light, dark].every((asset) => existsSync(resolve('public', asset.slice(1))))
    ) {
      manifest[chart] = previous[chart];
      continue;
    }
    const temporary = await mkdtemp(resolve(tmpdir(), 'portfolio-diagram-'));
    const input = resolve(temporary, `${hash}.mmd`);
    await writeFile(input, chart);
    let dimensions;
    for (const theme of themes) {
      const svgPath = resolve(output, `${hash}-${theme}.svg`);
      await run(input, svgPath, {
        // `run()` drops mermaid-cli's `headless: 'shell'` default (only its CLI
        // path sets it), which otherwise boots full Chrome. The shell binary is
        // faster and ships as a bare Mach-O, so macOS never registers the
        // transient render processes in the Dock.
        puppeteerConfig: {
          headless: 'shell',
          ...(executablePath ? { executablePath } : {}),
        },
        parseMMDOptions: {
          backgroundColor: 'transparent',
          mermaidConfig: {
            theme,
            securityLevel: 'strict',
            deterministicIds: true,
            deterministicIDSeed: hash,
            fontFamily: 'sans-serif',
            htmlLabels: false,
            // Mermaid 12 wraps SVG text labels at 200px by default, which
            // breaks short two-line node labels mid-phrase.
            flowchart: {
              htmlLabels: false,
              curve: 'basis',
              useMaxWidth: true,
              wrappingWidth: 260,
            },
          },
        },
      });
      const svg = (await readFile(svgPath, 'utf8')).replace(
        / role="graphics-document document"/g,
        '',
      );
      await writeFile(svgPath, svg);
      const viewBox = /viewBox="[^"]*?([\d.]+) ([\d.]+)"/.exec(svg);
      if (!viewBox || /<script|<foreignObject/i.test(svg))
        throw new Error(`Invalid SVG: ${svgPath}`);
      dimensions = { width: Math.ceil(Number(viewBox[1])), height: Math.ceil(Number(viewBox[2])) };
    }
    await rm(temporary, { recursive: true });
    manifest[chart] = { light, dark, ...dimensions };
  }
}
// Drop renders no chart points at any more (edited source or renderer upgrade).
const referenced = new Set(
  Object.values(manifest).flatMap(({ light, dark }) =>
    [light, dark].map((asset) => basename(asset)),
  ),
);
for (const file of await readdir(output)) {
  if (file.endsWith('.svg') && !referenced.has(file)) await rm(resolve(output, file));
}
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
