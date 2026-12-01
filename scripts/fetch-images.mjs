// Descarga las fotos de Unsplash de cada demo a src/assets/demos/<slug>/ para que Astro
// las optimice (AVIF/WebP, varios anchos) y se sirvan desde GitHub Pages, sin depender de imgix.
// También guarda en manifest.json un color dominante y una miniatura borrosa para el placeholder.
// Es idempotente: solo descarga lo que falta.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const demosDir = path.join(root, 'src/content/demos');
const outDir = path.join(root, 'src/assets/demos');
const manifestPath = path.join(outDir, 'manifest.json');

export function photoId(url) {
  const { pathname } = new URL(url);
  return pathname.split('/').filter(Boolean).pop();
}

async function download(url, file) {
  const src = new URL(url);
  if (!src.hostname.endsWith('unsplash.com')) throw new Error(`Solo se admiten fotos de Unsplash: ${url}`);
  const big = new URL(src.origin + src.pathname);
  big.searchParams.set('w', '2000');
  big.searchParams.set('q', '82');
  big.searchParams.set('fm', 'jpg');
  for (let intento = 1; intento <= 3; intento++) {
    const res = await fetch(big);
    if (res.ok) {
      await fs.writeFile(file, Buffer.from(await res.arrayBuffer()));
      return;
    }
    if (intento === 3) throw new Error(`Unsplash devolvió ${res.status} para ${url}`);
    await new Promise((r) => setTimeout(r, 1000 * intento));
  }
}

const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8').catch(() => '{}'));
const next = {};
let descargadas = 0;

for (const name of (await fs.readdir(demosDir)).filter((f) => f.endsWith('.json'))) {
  const demo = JSON.parse(await fs.readFile(path.join(demosDir, name), 'utf8'));
  const urls = [...(demo.imagenes ?? []), demo.sobre?.imagen, ...(demo.galeria ?? [])]
    .filter(Boolean)
    .map((i) => i.url);
  if (urls.length === 0) continue;
  const dir = path.join(outDir, demo.slug);
  await fs.mkdir(dir, { recursive: true });
  for (const url of new Set(urls)) {
    const id = photoId(url);
    const file = path.join(dir, `${id}.jpg`);
    const key = `${demo.slug}/${id}`;
    const exists = await fs.stat(file).then(() => true, () => false);
    if (!exists) {
      await download(url, file);
      descargadas++;
    }
    if (manifest[key] && exists) {
      next[key] = manifest[key];
      continue;
    }
    const img = sharp(file);
    const { dominant } = await img.stats();
    const hex = `#${[dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    const tiny = await sharp(file).resize(24).blur(1.5).webp({ quality: 40 }).toBuffer();
    next[key] = { color: hex, lqip: `data:image/webp;base64,${tiny.toString('base64')}` };
  }
  // Borra fotos que ya no usa la demo.
  const usadas = new Set([...new Set(urls)].map((u) => `${photoId(u)}.jpg`));
  for (const f of await fs.readdir(dir)) {
    if (f.endsWith('.jpg') && !usadas.has(f)) await fs.rm(path.join(dir, f));
  }
}

await fs.writeFile(manifestPath, JSON.stringify(next, null, 2) + '\n');
console.log(`Fotos listas: ${Object.keys(next).length} (${descargadas} nuevas).`);
