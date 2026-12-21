# Gauchito — contexto para ChatGPT (y cualquier otra IA)

Este archivo es para una IA que llega al proyecto sin contexto. El detalle completo de reglas y
decisiones está en `CLAUDE.md` (en inglés), que es la fuente de verdad: si algo de acá lo contradice, vale
`CLAUDE.md`.

- **Repo:** https://github.com/ignacioscheca-droid/guachito (público)
- **Rama donde se trabaja:** `areas` ("Gauchito 2"): https://github.com/ignacioscheca-droid/guachito/tree/areas
- **App publicada:** https://ignacioscheca-droid.github.io/guachito/areas/
- **Imágenes en crudo**, para usarlas de referencia:
  `https://raw.githubusercontent.com/ignacioscheca-droid/guachito/areas/app/public/a/<archivo>.webp`

## Qué es

Una app de hábitos para el celular (PWA), en español rioplatense. Cada hábito que cumplís le da energía a
**Paucho**, un gauchito chibi. Cuando la barra se llena, Paucho trabaja 8 horas en una **obra** de su estancia
(la casa, el fogón, el galpón…). Cada área tiene 3 obras y al terminarlas se pasa a la siguiente. Además hay
racha diaria con el mate de la mañana, encargos (misiones), una casita para decorar, un perro y rachas
compartidas con amigos. Las referencias de diseño son Finch (el bucle de hábitos), Royal Match (el Home y
las áreas) y Duolingo (la racha).

## Quién hace qué

- **El dueño** prueba en su iPhone y juzga mirando: el arte lo aprueba él.
- **Claude** (Claude Code) escribe y publica el código, los briefs y los importadores de arte.
- **ChatGPT** genera las imágenes. Por ahora **no toca el código**: si alguna vez lo hace, que sea en su
  propia rama y nunca a la vez que Claude.

## Paucho y el estilo

- Es un gauchito chibi, cálido y simpático, de cabeza grande. Lleva:
  - un sombrero marrón de ala ancha con una guarda pampa en zigzag;
  - bigote grande y marrón, ojos redondos y mejillas rosadas;
  - un pañuelo rojo anudado al cuello y una camisa blanca;
  - un poncho marrón con guarda y flecos sobre el hombro;
  - un cinto marrón con hebilla plateada y bombachas oscuras;
  - casi siempre, un mate con bombilla en la mano.

  Tiene que ser **el mismo personaje en cada imagen**: mismas proporciones, misma ropa y mismos colores.
- El estilo es un render suave tipo juguete o arcilla (3D cozy de juego móvil): formas redondeadas, colores
  cálidos de la pampa (ocres, terracota, verdes, sierras violetas a lo lejos) y luz de tarde. No es realista,
  ni plano, ni pixel art.
- **Referencias de Paucho**, todas en `app/public/a/`:
  - De cuerpo entero: `g_idle`, `g_wave`, `g_celebrate`, `g_mate`.
  - De cerca, hablando (760×751): `mate_b2_habla_abierta`, `mate_b4_contento_abierta`, `mate_b9_perro_abierta`.
  - Trabajando (420×530): `trabaja_base`, `trabaja_golpe`.
  - En las áreas: `paucho_maiz`, `paucho_pan`, `paucho_pesca`.
- **Referencias de áreas** (1024×1536, vertical): de `area1_scene_0` a `area1_scene_3` (El rancho), y lo mismo
  para `area2_…` (El galpón), `area4_…` (La cocina), `area5_…` (La laguna) y `area6_…` (La estación).
  Esos archivos ya vienen recortados, sin el cielo; el cielo está aparte, en `areaN_sky`. Las obras ocupan el
  tercio de arriba, y el piso de tierra que queda libre abajo es donde se paran Paucho y los animales.
- Las referencias originales (`kit_*`, `arte_build/`, `escena_*`) **no están en GitHub**: quedan en la Mac del
  dueño. Lo que está en `app/public/a/` es el arte ya aprobado y en uso.

## Cómo tiene que venir el arte

Cada entrega la procesa un script de `design/tools/` (`import_*.py`); el docstring de cada uno dice qué
archivos espera. Las reglas que valen para todos:

- **Archivos PNG**, con los nombres que pide el brief.
- **Un área** es una imagen vertical de **1024×1536** que se entrega en etapas: `areaN_etapa0`, con las 3 obras
  todavía como pilas de materiales; después una etapa por cada obra construida; y al final el área completa.
  Todas las etapas comparten el mismo encuadre exacto: solo cambia lo que se construyó.
- **Lo que se mueve** (árboles, nubes, fuego, animales, el bote, el tren) necesita dos cosas: un **"plano
  limpio"** (el área sin eso que se mueve) y el elemento **solo, sobre fondo transparente**, en una hoja de
  sprites.
- **Las variantes de una misma pose** (boca abierta y cerrada, parpadeo, los golpes del martillo) tienen que
  estar **alineadas al píxel**: el mismo lienzo y el mismo encuadre, y que solo cambie lo que se anima.
- **Fondo transparente y limpio**, sin halos ni humo pegado al borde del recorte.
- Sin texto dentro de la imagen.

## Arte pendiente

1. **Área 3 "Los corrales"**: el corral, el molino y el bebedero. Hoy la app usa piezas provisorias
   (`area3_0`). Hacen falta las etapas, el plano limpio y los sprites, igual que en las áreas 4 a 6.
   Antes del Área 3 se hace un viaje al sur que trae postes de lenga para los corrales.
2. **El termo de la racha**: hoy es un emoji 🧉 en la tienda de la Casita.
3. **Los premios de la racha**: un recuerdo, el mate de plata, el poncho de la racha y un cuadro, para las
   metas de 14, 30, 50 y 100 días.
4. **Los pañuelos de la tienda en las poses `trabaja_*`**: falta su versión superpuesta para esas poses.
5. **La versión corta de la racha diaria** (C-2), para los días comunes.

## Reglas de la app que no se negocian

- **El idioma:** todo el texto de la app va en español rioplatense, con voseo ("vos", "dale", "mirá").
- **El bienestar:** es una app de bienestar, nunca de salud. No se dice "ansiedad", "tratar", "curar" ni
  "diagnóstico", y no se habla de síntomas. Nada de culpa: Paucho nunca reta.
- **Quién habla:** el que le habla al jugador es siempre Paucho, de cerca o con un globito sobre la cabeza.
  No hay cuadros de sistema.
- **El nombre:** la app y el personaje se llaman **Gauchito**. Algunos ids viejos dicen "guachito"
  (`guachito.v1`, la URL del repo) y no se cambian a propósito.
- **La interfaz:** sigue el Design System del proyecto. Los tokens son las variables de `:root` en
  `app/src/index.css`.

## Documentos de diseño

El índice completo está en [`docs/README.md`](docs/README.md). Para leer algo ahí, abrí el link
`https://github.com/ignacioscheca-droid/guachito/blob/areas/docs/<ruta>`.

- **Lo que ya está en la app:** `CLAUDE.md`, más los documentos de cada funcionalidad copiados de Claude Docs
  en `docs/claude/`:
  - `estandares-de-calidad.md`: las reglas con ID contra las que se juzga todo, el arte incluido (A-1…A-10);
  - `encargos.md`;
  - `llega-el-perro.md`;
  - `racha-diaria-arte.md`;
  - `arte-cuarto-de-paucho.md`;
  - `arte-areas-4-a-6.md`.

  Esos documentos traen los pedidos de arte que funcionaron: son el molde para pedir arte nuevo.
- **Lo que viene:** 32 propuestas en `docs/diseno/` (eventos, animalitos, economía, premium, widget…), que
  salen del plan de mejora 10× (`docs/claude/plan-de-mejora-10x.md`). En `docs/README.md`, la columna «Hoy»
  dice cuáles ya están hechos, del todo o en parte.
- **Arte pendiente con pedido ya escrito:**
  - el Área 3: `docs/claude/arte-area3.md`;
  - los animalitos: `docs/claude/arte-animalitos.md` y `docs/diseno/03-animalitos.md`.
- **Cómo se ve la app:** `docs/visual/guia-visual.md`, con ejemplos de sí y de no en `docs/visual/img/`.
- **Tiendas:** `docs/tecnico/tiendas-android-ios.md` explica cómo pasar de la PWA a Google Play y App Store.

## Mapa del repo (rama `areas`)

| Dónde | Qué hay |
|---|---|
| `CLAUDE.md` | todas las reglas y decisiones, al día |
| `docs/` | los documentos de diseño, de arte, la guía visual y la de tiendas (índice en `docs/README.md`) |
| `app/src/game/` | las reglas del juego: `store.ts` (el estado), `journey.ts` (áreas y obras), `content.ts` (hábitos y números), `encargos.ts`, `voice.ts` y `lines/` (lo que dice Paucho) |
| `app/src/screens/`, `app/src/components/` | las pantallas y los componentes en React |
| `app/public/a/` | todo el arte que usa la app (webp) |
| `design/tools/` | los importadores de arte en Python (`import_area1.py`, `import_areas456.py`, `import_perro.py`…) |
| `design/mockups/` | los mockups de pantallas |
| `push-worker/` (en `main`) | el worker de Cloudflare para las notificaciones y las rachas de a dos |
