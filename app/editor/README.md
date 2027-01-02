# Editor de Gauchito

El Editor (https://claude.ai/artifact/7rXwqykYcuKpaXBkJSfi9m, slug `378158fb-a66b-44ae-963b-76b1609daea0`)
muestra todas las pantallas de la app con sus textos editables. Se genera desde el código: nada se copia a mano.

    node app/editor/generar.mjs --previo DIR --salida DIR [--app DIR] [--solo id,id] [--foto DIR] [--sin-novedades]

- `--previo`: los `fields.json`, `screens.json`, `tabs.json` y `archivos.json` publicados. Conservan las claves de los
  textos (las ediciones del dueño están guardadas por clave) y dicen qué cambió.
- `--app`: otro checkout de `app/` (el de main), con `npm ci` hecho. Tarda un minuto y medio.
- Al lado de la salida deja `DIR.informe.json` (qué pasó) y `DIR.publicar.json` (los `files` para `publish_files`).

| Archivo | Qué es |
|---|---|
| `pagina.html` | la página del Editor (se publica como `index.html`) |
| `pantallas.json` | flujos y pantallas: título, cuándo sale, textos extra; `archivos`: a qué pantalla van los textos de cada archivo que no salen en ninguna captura |
| `recetas.mjs` | cómo llegar a cada pantalla en la app: una partida guardada y qué tocar |
| `catalogo.mjs` | lee todos los textos del código |
| `capturar.mjs` | abre la app con el reloj y el azar fijos y copia cada pantalla |
| `video_*.webp` | el cuadro fijo de cada video de `public/video/` (un video nuevo necesita el suyo, con su nombre, a 585 px de ancho). El teléfono del Editor reproduce el video de verdad, en silencio y en bucle; 🔇 le pone sonido |
| `respuestas.json` (en la salida) | la pestaña «Hábitos por respuesta»: sale sola de `AREAS` y `PROPOSED` (`game/aboutYou.ts`, `game/content.ts`) |
| `sin-pantalla.json` | textos del código que no son para la persona |

## Ponerlo al día

Lo hace la tarea programada «Editor de Gauchito: comprobar la app» cada vez que se abre el Editor (la página la
dispara con `fire_trigger`). También hay que hacerlo en la misma tarea en que se cambia una pantalla.

1. Bajar del artefacto los cuatro archivos de `--previo` (`read_file` con `paths`). Si `tabs.json` ya tiene el commit
   de `origin/main`, no hay nada que hacer.
2. Generar con el `app/` de `origin/main`.
3. Leer el informe antes de publicar:
   - **`fallas`**: una receta no llegó a su pantalla. Mirar el código: si la pantalla ya no existe, sacarla de
     `pantallas.json` y `recetas.mjs`; si cambió el camino, corregir la receta. Nunca publicar una pantalla como
     quitada solo porque falló su receta.
   - **Pantallas nuevas**: buscar en `git diff <commit publicado> origin/main -- app/src` los componentes de pantalla
     nuevos y darles su entrada en `pantallas.json` y su receta. Los textos sin lugar aparecen en «textos nuevos sin pantalla».
4. `publish_files` con `DIR.publicar.json`, `remove` con «archivos para sacar» y `base_version` la versión en vivo.
   Conserva el título. Nunca tocar `textos`, `pantallas` ni `respuestas` en su base de datos: son las ediciones del dueño.
5. Escribir `app/estado` en la base del artefacto: `{estado, commit, revisado, hora, detalle}` (fechas ISO). `estado`:
   `al-dia`, `actualizando` (mientras se genera, solo con `hora`), `actualizado` o `error`. La página lo muestra.

## Aplicar los cambios

El botón «Aplicar los cambios» (en Cambios) dispara la tarea programada «Editor de Gauchito: aplicar los cambios»
(`APLICAR` en `pagina.html`). También se siguen estos pasos cuando el dueño lo pide en una conversación.

**Qué está pendiente** (todo lo demás ya se trabajó: no volver a aplicarlo):

- `textos/<clave>` `{texto, original, archivo}`: pendiente si la `base` de esa clave en `fields.json` es igual a `original` y
  distinta de `texto`. Los `{nombre}` del texto son variables del código. Un texto vacío se quita.
- `pantallas/<id>` `{quitada, nota, antes?}`: pendiente si la pantalla sigue en `screens.json` y tiene `quitada` o una `nota`.
- `respuestas/<id>`: pendiente si `original` es igual a la fila de `respuestas.json` y el resto no.

**Al terminar**, con la app ya en main y el Editor actualizado:

- `textos` y `respuestas` no se tocan: pasan solos a «Ya trabajados» porque el original cambió.
- La nota aplicada se mueve tal cual a `antes: [{hecha: "AAAA-MM-DD", nota}]` (sumada a las que haya) y `nota` queda vacía
  (`db_write` con `ifVersion`). Si solo se pudo una parte, la parte que falta queda en `nota`.
- `app/aplicar` `{estado, hora, detalle, commit?}` es lo que muestra el Editor: `pedido` (lo escribe la página),
  `trabajando`, `listo` o `error`. En `detalle` va, en palabras simples, qué se aplicó y qué quedó sin aplicar y por qué.

## Hábitos por respuesta

El dueño cambia ahí el hábito, los días y la cantidad que propone cada respuesta. Queda en la colección `respuestas`
(`area-respuesta`, `area--extra`, `area--mas-N`, `siempre-N`): `{habito, dias, cantidad, unidad, original, donde}`; `veces`
es `times`, las demás unidades son `goal`. Cuando pida implementarlo, pasarlo a `AREAS` y `PROPOSED` (un hábito nuevo
necesita además su entrada en `STARTER_GOALS`) y regenerar: la fila vuelve sola al original cuando la app ya dice lo mismo.
