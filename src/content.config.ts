import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const demos = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/demos' }),
  schema: z.object({
    slug: z.string(),
    nombre: z.string(),
    sector: z.enum(['hosteleria', 'belleza', 'talleres', 'salud']),
    municipio: z.string(),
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
    servicios: z.array(z.string()).optional(),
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
    imagenes: z
      .array(
        z.object({
          url: z.string().url(),
          autor: z.string(),
          enlace: z.string().url(),
        }),
      )
      .optional(),
  }),
});

export const collections = { demos };
