// Fotos locales optimizadas. scripts/fetch-images.mjs descarga cada foto de Unsplash a
// src/assets/demos/<slug>/<id>.jpg y aquí Astro genera AVIF/WebP en varios anchos.
// Si una foto no está descargada, se sirve desde Unsplash con sus parámetros de imgix.
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import manifest from '../assets/demos/manifest.json';
import { cropped, type Imagen } from './demo';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/demos/*/*.jpg', { eager: true });
const meta = manifest as Record<string, { color: string; lqip: string }>;

export function photoId(url: string): string {
  try {
    return new URL(url).pathname.split('/').filter(Boolean).pop() ?? url;
  } catch {
    return url;
  }
}

function local(url: string): { src: ImageMetadata; color?: string; lqip?: string } | undefined {
  const id = photoId(url);
  const key = Object.keys(files).find((k) => k.endsWith(`/${id}.jpg`));
  if (!key) return undefined;
  const slugId = key.split('/').slice(-2).join('/').replace(/\.jpg$/, '');
  return { src: files[key].default, ...meta[slugId] };
}

export type Focus = { x: number; y: number };

// sharp recorta por gravedad: convertimos el punto de interés en la zona más cercana.
function gravity(focus?: Focus): string {
  if (!focus) return 'centre';
  const v = focus.y < 0.34 ? 'top' : focus.y > 0.66 ? 'bottom' : '';
  const h = focus.x < 0.34 ? 'left' : focus.x > 0.66 ? 'right' : '';
  return [v, h].filter(Boolean).join(' ') || 'centre';
}

export type Sources = {
  sources: Array<{ type: string; srcset: string; media?: string; sizes?: string }>;
  src: string;
  width: number;
  height: number;
  placeholder?: string;
};

const DEFAULT_WIDTHS = [360, 540, 720, 960, 1280, 1600];

export const MOBILE = '(max-width: 47.99rem)';

export async function pictureSources(
  imagen: Imagen,
  opts: { ratio?: number; focus?: Focus; widths?: number[]; mobileRatio?: number; mobileSizes?: string } = {},
): Promise<Sources> {
  const found = local(imagen.url);
  const wanted = opts.widths ?? DEFAULT_WIDTHS;

  if (!found) {
    const w = 1200;
    const h = opts.ratio ? Math.round(w / opts.ratio) : 800;
    return {
      sources: [{ type: '', srcset: wanted.map((x) => `${cropped(imagen.url, x, opts.ratio, opts.focus)} ${x}w`).join(', ') }],
      src: cropped(imagen.url, w, opts.ratio, opts.focus),
      width: w,
      height: h,
    };
  }

  const { src } = found;
  const ratio = opts.ratio ?? src.width / src.height;
  // El ancho máximo útil depende del recorte: una foto apaisada da menos ancho en vertical.
  const limit = (r: number) => Math.floor(Math.min(src.width, src.height * r));
  const fit = (r: number, list: number[]) => {
    const cap = limit(r);
    const out = list.filter((w) => w <= cap);
    if (out[out.length - 1] !== cap && cap - (out[out.length - 1] ?? 0) > 120) out.push(cap);
    return out.length ? out : [cap];
  };
  const widths = fit(ratio, wanted);
  const max = widths[widths.length - 1];
  const height = Math.round(max / ratio);
  const common = { src, width: max, height, widths, fit: 'cover' as const, position: gravity(opts.focus) };

  const [avif, webp, jpg] = await Promise.all([
    getImage({ ...common, format: 'avif', quality: 50 }),
    getImage({ ...common, format: 'webp', quality: 70 }),
    getImage({ ...common, widths: undefined, width: Math.min(960, max), height: Math.round(Math.min(960, max) / ratio), format: 'jpg', quality: 72 }),
  ]);

  // Recorte distinto en móvil (por ejemplo, un hero a pantalla completa en vertical).
  const mobile: Sources['sources'] = [];
  if (opts.mobileRatio) {
    const mw = fit(opts.mobileRatio, wanted.filter((w) => w <= 1280));
    const mmax = mw[mw.length - 1];
    const mcommon = { src, width: mmax, height: Math.round(mmax / opts.mobileRatio), widths: mw, fit: 'cover' as const, position: gravity(opts.focus) };
    const [mavif, mwebp] = await Promise.all([
      getImage({ ...mcommon, format: 'avif', quality: 50 }),
      getImage({ ...mcommon, format: 'webp', quality: 70 }),
    ]);
    mobile.push(
      { type: 'image/avif', srcset: mavif.srcSet.attribute, media: MOBILE, sizes: opts.mobileSizes },
      { type: 'image/webp', srcset: mwebp.srcSet.attribute, media: MOBILE, sizes: opts.mobileSizes },
    );
  }

  return {
    sources: [
      ...mobile,
      { type: 'image/avif', srcset: avif.srcSet.attribute },
      { type: 'image/webp', srcset: webp.srcSet.attribute },
    ],
    src: jpg.src,
    width: max,
    height,
    placeholder: found.lqip ? `background:${found.color ?? 'transparent'} url("${found.lqip}") center/cover no-repeat` : undefined,
  };
}

// Versión grande para el visor de la galería.
export async function largeSrc(imagen: Imagen): Promise<string> {
  const found = local(imagen.url);
  if (!found) return cropped(imagen.url, 1600);
  const width = Math.min(1800, found.src.width);
  const img = await getImage({ src: found.src, width, format: 'webp', quality: 72 });
  return img.src;
}

export type HeroConfig = { ratio?: number; focus?: Focus; sizes: string; mobileRatio?: number; mobileSizes?: string };

// Recorte y tamaños del hero de cada sector. Lo usan la plantilla y la precarga del <head>.
export const HERO: Record<'hosteleria' | 'belleza' | 'talleres' | 'salud', HeroConfig> = {
  hosteleria: { ratio: 4 / 5, sizes: '(min-width: 64rem) 46vw, 100vw' },
  belleza: { ratio: 3 / 4, focus: { x: 0.5, y: 0.4 }, sizes: '(min-width: 64rem) 55vw, 100vw' },
  talleres: { ratio: 16 / 9, sizes: '100vw', mobileRatio: 9 / 16, mobileSizes: '100vw' },
  salud: { ratio: 4 / 5, focus: { x: 0.45, y: 0.4 }, sizes: '(min-width: 64rem) 45vw, 100vw' },
};

// <link rel="preload"> para la foto del hero, en AVIF y con su media en móvil si la hay.
export async function heroPreloads(imagen: Imagen, cfg: HeroConfig) {
  const s = await pictureSources(imagen, cfg);
  const avif = s.sources.filter((x) => x.type === 'image/avif');
  if (avif.length === 0) return [];
  if (avif.length === 1) return [{ imagesrcset: avif[0].srcset, imagesizes: cfg.sizes, type: 'image/avif' }];
  return [
    { imagesrcset: avif[0].srcset, imagesizes: cfg.mobileSizes ?? cfg.sizes, type: 'image/avif', media: MOBILE },
    { imagesrcset: avif[1].srcset, imagesizes: cfg.sizes, type: 'image/avif', media: '(min-width: 48rem)' },
  ];
}
