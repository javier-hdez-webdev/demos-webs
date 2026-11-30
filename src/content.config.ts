import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Fotos: solo Unsplash, siempre con autor y enlace a su perfil para el crédito.
const imagen = z.object({
  url: z.string().url(),
  autor: z.string(),
  enlace: z.string().url(),
  alt: z.string().optional(),
});

const servicio = z.union([
  z.string(),
  z.object({
    nombre: z.string(),
    descripcion: z.string().optional(),
  }),
]);

const demos = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/demos' }),
  schema: z.object({
    slug: z.string(),
    nombre: z.string(),
    sector: z.enum(['hosteleria', 'belleza', 'talleres', 'salud']),
    municipio: z.string(),
    // Frase propia del negocio para el hero. Si falta, se usa una genérica del sector.
    descripcion: z.string().optional(),
    direccion: z.string().optional(),
    telefono: z.string().optional(),
    whatsapp: z.string().optional(),
    horario: z
      .array(
        z.object({
          dia: z.string(),
          horas: z.string(),
        }),
      )
      .optional(),
    servicios: z.array(servicio).optional(),
    redes: z
      .object({
        instagram: z.string().url().optional(),
        facebook: z.string().url().optional(),
        tiktok: z.string().url().optional(),
        web: z.string().url().optional(),
      })
      .optional(),
    lat: z.number().optional(),
    lon: z.number().optional(),
    // La primera es la foto del hero.
    imagenes: z.array(imagen).optional(),
    // Galería opcional. Si falta, se usan las imágenes a partir de la segunda.
    galeria: z.array(imagen).optional(),
  }),
});

export const collections = { demos };
