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
};

export type Demo = {
  slug: string;
  nombre: string;
  sector: Sector;
  municipio: string;
  direccion?: string;
  telefono?: string;
  whatsapp?: string;
  horario?: HorarioItem[];
  servicios?: string[];
  redes?: Redes;
  lat?: number;
  lon?: number;
  imagenes?: Imagen[];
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
