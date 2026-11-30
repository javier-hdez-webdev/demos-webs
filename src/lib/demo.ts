export type Sector = 'hosteleria' | 'belleza' | 'talleres' | 'salud';

export type HorarioItem = {
  dia: string;
  horas: string;
};

export type Redes = {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  web?: string;
};

export type Imagen = {
  url: string;
  autor: string;
  enlace: string;
  alt?: string;
};

export type Servicio = string | { nombre: string; descripcion?: string };

export type Demo = {
  slug: string;
  nombre: string;
  sector: Sector;
  municipio: string;
  descripcion?: string;
  direccion?: string;
  telefono?: string;
  whatsapp?: string;
  horario?: HorarioItem[];
  servicios?: Servicio[];
  redes?: Redes;
  lat?: number;
  lon?: number;
  imagenes?: Imagen[];
  galeria?: Imagen[];
};

export function hasItems<T>(items?: T[] | null): items is T[] {
  return Array.isArray(items) && items.length > 0;
}

export function hasRedes(redes?: Redes): boolean {
  return Boolean(redes?.instagram || redes?.facebook || redes?.tiktok || redes?.web);
}

export function hasMap(demo: Demo): boolean {
  return (
    (typeof demo.lat === 'number' && typeof demo.lon === 'number') ||
    Boolean(demo.direccion)
  );
}

function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

function withSpainCode(digits: string): string {
  if (digits.length === 9) return `34${digits}`;
  return digits;
}

export function telHref(telefono: string): string {
  const digits = onlyDigits(telefono);
  if (!digits) return `tel:${telefono}`;
  return `tel:+${withSpainCode(digits)}`;
}

export function waHref(whatsapp: string): string {
  return `https://wa.me/${withSpainCode(onlyDigits(whatsapp))}`;
}

export function formatPhone(telefono: string): string {
  const digits = onlyDigits(telefono);
  const local = digits.length === 11 && digits.startsWith('34') ? digits.slice(2) : digits;
  if (local.length === 9) {
    return `${local.slice(0, 3)} ${local.slice(3, 5)} ${local.slice(5, 7)} ${local.slice(7)}`;
  }
  return telefono;
}

function osmEmbed(lat: number, lon: number): string {
  const delta = 0.004;
  const bbox = `${lon - delta},${lat - delta},${lon + delta},${lat + delta}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${encodeURIComponent(`${lat},${lon}`)}`;
}

function osmBrowse(lat: number, lon: number): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;
}

export async function resolveMap(demo: Demo): Promise<{ embed: string; browse: string } | null> {
  if (typeof demo.lat === 'number' && typeof demo.lon === 'number') {
    return { embed: osmEmbed(demo.lat, demo.lon), browse: osmBrowse(demo.lat, demo.lon) };
  }

  if (!demo.direccion) return null;

  const query = [demo.direccion, demo.municipio].filter(Boolean).join(', ');
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`;

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'demos-webs/1.0 (https://github.com/javier-hdez-webdev/demos-webs)',
        Accept: 'application/json',
      },
    });
    if (!response.ok) return null;
    const results = (await response.json()) as Array<{ lat: string; lon: string }>;
    const first = results[0];
    if (!first) return null;
    const lat = Number(first.lat);
    const lon = Number(first.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return { embed: osmEmbed(lat, lon), browse: osmBrowse(lat, lon) };
  } catch {
    return null;
  }
}

export function heroImage(demo: Demo): Imagen | undefined {
  return hasItems(demo.imagenes) ? demo.imagenes[0] : undefined;
}

export function galleryImages(demo: Demo): Imagen[] {
  if (hasItems(demo.galeria)) return demo.galeria;
  return hasItems(demo.imagenes) ? demo.imagenes.slice(1) : [];
}

// Todas las fotos usadas en la página, sin repetir, para los créditos.
export function allImages(demo: Demo): Imagen[] {
  const seen = new Set<string>();
  return [...(demo.imagenes ?? []), ...(demo.galeria ?? [])].filter((imagen) => {
    if (seen.has(imagen.url)) return false;
    seen.add(imagen.url);
    return true;
  });
}

// Cambia el ancho pedido a Unsplash para servir tamaños razonables.
export function sized(url: string, width: number): string {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.endsWith('unsplash.com')) return url;
    parsed.searchParams.set('w', String(width));
    parsed.searchParams.set('auto', 'format');
    parsed.searchParams.set('fit', 'crop');
    if (!parsed.searchParams.has('q')) parsed.searchParams.set('q', '80');
    return parsed.toString();
  } catch {
    return url;
  }
}

export function srcset(url: string, widths = [480, 800, 1200, 1600]): string {
  return widths.map((width) => `${sized(url, width)} ${width}w`).join(', ');
}

export type ServicioNormalizado = { nombre: string; descripcion?: string };

export function normalizeServicios(servicios?: Servicio[]): ServicioNormalizado[] {
  return (servicios ?? []).map((servicio) =>
    typeof servicio === 'string' ? { nombre: servicio } : servicio,
  );
}

function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const DIAS: Array<[RegExp, number]> = [
  [/\blun(es)?\b|\blu\b|\bl\b/, 0],
  [/\bmar(tes)?\b|\bma\b|\bm\b/, 1],
  [/\bmie(rcoles)?\b|\bmi\b|\bx\b/, 2],
  [/\bjue(ves)?\b|\bju\b|\bj\b/, 3],
  [/\bvie(rnes)?\b|\bvi\b|\bv\b/, 4],
  [/\bsab(ados?)?\b|\bsa\b|\bs\b/, 5],
  [/\bdom(ingos?)?\b|\bdo\b|\bd\b/, 6],
];

// Convierte «Lunes a jueves», «Viernes y sábado», «L-V»… en índices 0 (lunes) a 6 (domingo).
export function parseDias(dia: string): number[] {
  const text = fold(dia);
  if (/todos los dias|diario|cada dia|lunes a domingo/.test(text)) return [0, 1, 2, 3, 4, 5, 6];

  const tokens = text.split(/(\s+a\s+|\s*[-–—]\s*|\s*,\s*|\s+y\s+|\s+)/);
  const days: number[] = [];
  let pendingRange = false;
  for (const token of tokens) {
    if (/^(\s+a\s+|\s*[-–—]\s*)$/.test(token)) {
      pendingRange = days.length > 0;
      continue;
    }
    const match = DIAS.find(([pattern]) => pattern.test(token.trim()));
    if (!match) continue;
    const index = match[1];
    if (pendingRange) {
      const start = days[days.length - 1];
      for (let d = start + 1; d <= index; d++) days.push(d);
      pendingRange = false;
    } else {
      days.push(index);
    }
  }
  return [...new Set(days)];
}

export function mapsDirections(demo: Demo): string | undefined {
  if (typeof demo.lat === 'number' && typeof demo.lon === 'number') {
    return `https://www.google.com/maps/dir/?api=1&destination=${demo.lat},${demo.lon}`;
  }
  if (demo.direccion) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${demo.direccion}, ${demo.municipio}`)}`;
  }
  return undefined;
}
