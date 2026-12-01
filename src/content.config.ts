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
    // Bloque «sobre nosotros»: un párrafo corto y, si hay, una foto.
    sobre: z
      .object({
        titulo: z.string().optional(),
        texto: z.string(),
        imagen: imagen.optional(),
      })
      .optional(),
    // «Por qué venir»: 3 o 4 puntos cortos y comprobables (aparcamiento, accesible, cita por WhatsApp…).
    destacados: z
      .array(
        z.union([
          z.string(),
          z.object({ titulo: z.string(), texto: z.string().optional() }),
        ]),
      )
      .max(6)
      .optional(),
    // Preguntas frecuentes reales del negocio.
    faq: z.array(z.object({ pregunta: z.string(), respuesta: z.string() })).optional(),
    // Cómo llegar: aparcamiento, transporte, accesos.
    llegar: z.array(z.string()).optional(),
    // Texto propio para la llamada final. Si falta, se usa una frase del sector.
    cierre: z
      .object({
        titulo: z.string().optional(),
        texto: z.string().optional(),
      })
      .optional(),
  }),
});

export const collections = { demos };
