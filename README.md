# demos-webs

Sitio estático de demos para negocios locales, publicado en [GitHub Pages](https://javier-hdez-webdev.github.io/demos-webs/). Cada demo usa una plantilla según el sector: hostelería, belleza y estética, talleres y oficios, o salud y servicios.

Las páginas llevan `noindex` y no se enlazan desde la portada.

## Cómo añadir una demo

1. Crea un fichero `src/content/demos/<slug>.json`. El `slug` del fichero y el campo `slug` deben coincidir (por ejemplo, `bar-lucia.json` con `"slug": "bar-lucia"`).
2. Rellena al menos estos campos: `slug`, `nombre`, `sector` (`hosteleria`, `belleza`, `talleres` o `salud`) y `municipio`.
3. El resto es opcional: `direccion`, `telefono`, `whatsapp`, `horario` (lista de `dia` y `horas`), `servicios`, `redes` (`instagram`, `facebook`, `tiktok`, `web`), `lat`, `lon` e `imagenes` (`url` de `images.unsplash.com`, `autor` y `enlace` al perfil del autor).
4. Las secciones sin datos no se pintan. No hace falta rellenar lo que no exista.
5. Haz push a `main`. La Action de GitHub Pages publica la demo en `https://javier-hdez-webdev.github.io/demos-webs/<slug>/`.

Puedes mirar `src/content/demos/ejemplo-bar.json` como referencia. Esa demo es ficticia, solo sirve de ejemplo.

En local: `npm install` y `npm run dev`.
