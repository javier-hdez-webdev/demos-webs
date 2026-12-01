# demos-webs

Sitio estático de demos para negocios locales, publicado en [GitHub Pages](https://javier-hdez-webdev.github.io/demos-webs/). Cada demo usa una plantilla según el sector: hostelería, belleza y estética, talleres y oficios, o salud y servicios.

Las páginas llevan `noindex` y no se enlazan desde la portada.

## Cómo añadir una demo

1. Crea un fichero `src/content/demos/<slug>.json`. El `slug` del fichero y el campo `slug` deben coincidir (por ejemplo, `bar-lucia.json` con `"slug": "bar-lucia"`).
2. Rellena al menos estos campos: `slug`, `nombre`, `sector` (`hosteleria`, `belleza`, `talleres` o `salud`) y `municipio`.
3. El resto es opcional: `descripcion` (frase del hero; si falta se usa una genérica del sector), `direccion`, `telefono`, `whatsapp`, `horario` (lista de `dia` y `horas`; el día de hoy se resalta solo), `servicios` (textos o `{ "nombre", "descripcion" }`; el icono se elige por palabras clave), `redes` (`instagram`, `facebook`, `tiktok`, `web`), `lat`, `lon`, `imagenes` (la primera es la foto del hero) y `galeria`. Cada foto lleva `url` de `images.unsplash.com`, `autor`, `enlace` al perfil del autor y, si quieres, `alt`. Si falta `galeria`, se usan las `imagenes` a partir de la segunda.
4. Las secciones sin datos no se pintan. No hace falta rellenar lo que no exista.
5. Haz commit y push a `main` y publica con `npm run publish:pages`. La demo queda en `https://javier-hdez-webdev.github.io/demos-webs/<slug>/`.

Puedes mirar los `src/content/demos/ejemplo-*.json` como referencia (uno por sector: `ejemplo-bar`, `ejemplo-peluqueria`, `ejemplo-taller` y `ejemplo-clinica`). Son ficticios, solo sirven de ejemplo.

En local: `npm install` y `npm run dev`.

## Cómo publicar

El sitio se publica desde la rama `gh-pages`, no con GitHub Actions. En el repositorio, en Settings → Pages, la fuente debe ser «Deploy from a branch», rama `gh-pages` y carpeta `/` (raíz).

1. `npm install`
2. Deja el token en el entorno, por ejemplo `export GITHUB_DEMOS_TOKEN=...`. Tiene que ser un fine-grained token con acceso a este repo. No lo escribas en ficheros del repo, ni en `.git/config`, ni en la URL del remoto.
3. `npm run publish:pages`

El script construye el sitio, copia `dist/` a la rama `gh-pages` (con un `.nojekyll` para que Pages sirva las carpetas que empiezan por `_`) y hace push. El remoto se queda en `https://github.com/javier-hdez-webdev/demos-webs.git`, sin credenciales. `gh-pages` es solo de despliegue; no hagas force-push a `main`.

## Diseño

Cada sector tiene su propia plantilla en `src/templates/`, con estilos en `src/styles/themes/` y fuentes autoalojadas con @fontsource:

- Hostelería: Instrument Serif + Inter Tight. Una carta tipo menú impreso, sin precios inventados.
- Belleza: Bodoni Moda + Hanken Grotesk. Un índice de servicios y preguntas en acordeón.
- Talleres: Archivo (ancho expandido) + IBM Plex Mono. Estética de ficha técnica.
- Salud: Newsreader + Geist. Los tratamientos van en acordeón.

Las primitivas de `src/components/ui/` (Button, Badge, Separator, Accordion, Sheet) siguen la API y los tokens de shadcn/ui, pero son HTML estático: no hay React y el JS es mínimo.

## Secciones opcionales (v3)

Todas son opcionales. Si falta un campo, su sección no se pinta.

- `sobre`: `{ titulo?, texto, imagen? }`. Es el bloque de presentación.
- `destacados`: 3 o 4 puntos de «Por qué venir». Pueden ir como texto suelto o como `{ titulo, texto? }`. Tienen que ser datos reales y comprobables: aparcamiento, accesibilidad, cita por WhatsApp…
- `faq`: `[{ pregunta, respuesta }]`.
- `llegar`: lista de indicaciones para llegar (aparcamiento, transporte).
- `cierre`: `{ titulo?, texto? }`. Es la llamada final. Si falta, se usa una frase del sector.
- Los servicios pueden llevar `descripcion`.

El horario marca el día de hoy y calcula «Abierto ahora / Cerrado» con la hora de Madrid. Lo hace en el navegador, en `TodayScript.astro`.

## Fotos

`npm run build` ejecuta antes `scripts/fetch-images.mjs`. Este script:

1. Descarga cada foto de Unsplash de las demos a `src/assets/demos/<slug>/`.
2. Guarda en `manifest.json` el color dominante y una miniatura borrosa de cada foto.

Después, `src/lib/images.ts` genera AVIF y WebP en varios anchos, con el recorte de cada hueco, `width` y `height` explícitos y `loading="lazy"` en todo lo que queda por debajo del hero. El hero va con `fetchpriority="high"` y precarga. Los créditos salen en el pie y en el visor de la galería.
