# Gauchito — Racha diaria: brief para Nano Banana 3

Dec 12, 2026
## Qué buscamos: los primeros 3½ segundos de Duolingo

Lo que hace «cool» al inicio de Duolingo es que **el ícono es el protagonista**: está dormido, explota en luz, se arma solo delante tuyo, cae con peso y recién ahí llega el personaje. Todo pasa en 3,5 s y cada golpe tiene su eco (número, confeti, check).

Lo que se ve en el video (grabación del 24/10, cuadro a cuadro):

1. **Dormido (en espera).** Fondo oscuro liso. La llama es una silueta oscura con un núcleo que brilla y respira; chispitas sueltas flotan alrededor. Texto: «Swipe up to ignite your streak!».
2. **Encendido (0–0,4 s).** Al deslizar, el núcleo se vuelve una chispa que sube y estalla: un halo de luz cálida crece hasta tapar la pantalla, con destellos blancos y trazos que salen disparados. El fondo pasa de oscuro a crema y a blanco.
3. **Se arma (0,4–1,0 s).** Pedazos naranjas giran en remolino y se juntan en la llama, que cae, se aplasta contra su sombra (squash) y rebota. En ese golpe el «0» gris cae y aparece el «1» naranja.
4. **Llega Duo (1,4–1,8 s).** Una nube de humo blanca estalla al costado de la llama y de ahí sale Duo, abrazado a ella. El globo de diálogo se escribe letra por letra y aparece «day streak».
5. **La semana (2,5–3,5 s).** Entra la fila de días. El círculo de hoy gira como una moneda naranja, se vuelve un check y suelta confeti.
6. **Quieto pero vivo.** Duo parpadea, cierra los ojos, mira; la llama se mece. Entra el botón.

Tres cosas que copiamos de la receta, no del dibujo: **un solo objeto grande en el centro**, **fondo limpio** (nada compite) y **el golpe sincronizado** (aterriza el objeto → cambia el número → suena).

## Qué ya tenemos

La racha de hoy (`StreakDay` en DayOne.tsx) ya tiene la estructura de Duolingo, pero el mate es chico y comparte la pantalla con el campo, el cielo y Paucho tomando mate de lejos. **No hay un objeto que explote y se arme: hay una escena que se aclara.** Ahí está la diferencia.

| Momento | Hoy | Le falta |
| --- | --- | --- |
| En espera | Noche con luna y estrellas, mate vacío con brillo, flechas | El mate «dormido» con brasa adentro; la noche compite con él |
| Al deslizar | La yerba cae, el cielo amanece, flash y hojitas | El estallido de luz que tapa todo; el mate no se arma, ya está |
| Número | El 0 rueda al 1 | Que caiga justo con el golpe del mate |
| Paucho | Aparece con humo, toma mate a lo lejos (poses `mate_a*`) | Estar pegado al mate, grande, abrazándolo |
| Semana | Entra la fila; el día de hoy pone el mate y el check | Bien; solo pulir el giro de moneda |

**El mate por capas que llegó** (`mate_capas.zip`): cuatro PNG de 1024×1024, fondo transparente, alineados al píxel: `mate_vacio` (calabaza con virola), `mate_yerba` (la yerba sola, en la boca), `mate_bombilla` (sola) y `mate_lleno` (las tres juntas). Es la pieza que hacía falta para que el mate **se arme en cámara**: calabaza que cae, yerba que se llena, bombilla que entra con un «clinc». Reemplaza a los recortes que hacía `design/tools/make_mate_parts.py`, y es la referencia de estilo y forma para todo lo que se pide abajo.

## La secuencia nueva: «El primer mate del día»

El mate pasa a ser la llama: grande, solo en el centro, y es él el que se enciende. El cielo nocturno y el campo salen; quedan un fondo azul noche liso y, después del estallido, un crema cálido de amanecer. Las letras (P1…P5) son los pedidos de la sección de abajo.

| Tiempo | Lo que ves | Arte | Lo hace el código |
| --- | --- | --- | --- |
| En espera | Fondo azul noche liso. El mate vacío, grande, en penumbra; en la boca, una brasa que respira y tira chispitas. «Deslizá para arriba para cebar el mate de hoy» | P1 mate dormido | Respiración del brillo, chispas, flechas |
| Arrastrando | El mate sube con el dedo y la brasa crece | P1 | `--pull` (ya existe) |
| 0–0,35 s | La brasa sale disparada para arriba y estalla en un sol de amanecer que tapa la pantalla; hojitas y destellos vuelan | P2 sol, P3 hojas | Escala del sol, fondo noche → crema |
| 0,35–0,8 s | Las hojas giran en remolino y se juntan: cae `mate_vacio`, se aplasta contra su sombra y rebota | `mate_vacio` | Squash & stretch, sombra |
| 0,8–1,1 s | La yerba sube en la boca (`mate_yerba`) y la bombilla entra de arriba con un «clinc» y un destello. **En ese golpe el 0 cae y aparece el 1** | `mate_yerba`, `mate_bombilla` | Sincronía número + sonido + háptica |
| 1,1–1,4 s | Sale el vapor; el mate se mece una vez | — | Vapor (ya existe) |
| 1,4–1,8 s | Nube de polvo al costado y sale Paucho, abrazado al mate gigante, ojos cerrados de felicidad | P4 Paucho + mate | Puff (ya existe), cambio de capa |
| 1,8–3,0 s | El globo se escribe; Paucho mira, parpadea; aparece «día de racha» | P4 | Tipeo (ya existe) |
| 2,6–3,5 s | Entra la semana; el día de hoy gira como moneda: sello del mate → check, con confeti | P5 sello | Giro 3D en CSS |
| 3,5 s → | Paucho toma un sorbo, guiña; entra «¡Dale!» | P4 | Loop de poses |

Dos reglas para que se sienta como Duolingo: **nada se mueve a la vez que otra cosa importante** (cada golpe tiene su momento) y **todo aterriza con peso** (sube rápido, baja con rebote, nunca lineal).

## Contexto para la IA

Pegalo como primer mensaje de la conversación con Nano Banana 3, con estas imágenes adjuntas: los cuatro PNG de `mate_capas.zip`, un primer plano de Paucho (`mate_b1_cerrada` de `escena_mate/`) y su cuerpo entero (`mate_a1_base`). Los prompts van en inglés porque los modelos de imagen lo siguen mejor.

**Dos cosas propias de Nano Banana** (es un modelo que edita, no solo genera):

- **Fondo:** no siempre da transparencia real. Pedí fondo **magenta liso #FF00FF** y lo recortamos nosotros. Nunca verde: la yerba es verde.
- **Variantes alineadas:** para cada pose o cuadro nuevo, adjuntá la imagen anterior y pedí «editala», cambiando solo lo que se dice. Así quedan alineadas al píxel, que es su punto fuerte.

```
You are making game art for Gauchito, a warm habit app for phones. Each day the player keeps a streak by "cebando" (preparing) a morning mate with Paucho, a chibi Argentine gaucho. We are building the daily streak animation: the mate is the hero object, big and alone in the center of a phone screen. It wakes up glowing at night, bursts into a sunrise, assembles itself (gourd, yerba, bombilla), and Paucho pops in to hug it.

How the images are used: they become layers of a web animation on a 390 px wide phone screen. Every piece must be a separate image on a flat, solid magenta background (#FF00FF, no gradient, no shadow on the background, no magenta inside the art) so we can cut it out. Variants of the same piece must be pixel-aligned: same canvas size, same position, same scale, same camera; change only what is asked.

Style: match the attached mate exactly (same gourd shape, same leather-brown calabaza with soft painted texture, same silver virola and bombilla, same yerba). 3D toy mobile-game look, soft rounded forms, warm light from the top-left, clean readable silhouette at small size, gentle rim light. Paucho must match the attached Paucho exactly: face, hat, poncho, neckerchief, proportions, colors.

Fixed rules: no text, no letters, no numbers, no UI, no frame, no extra characters or animals unless asked. Do not redesign the mate or Paucho. One image per answer. Square 1024×1024 unless the request says otherwise.
```

## Pedidos para Nano Banana 3

Son 5 pedidos y 13 imágenes. El que más pesa es **P4** (Paucho abrazado al mate): si sale bien, lo demás se puede resolver en código. Guardá todo en `escena_racha/` con estos nombres.

| Pedido | Archivos | Para qué |
| --- | --- | --- |
| P1 Mate dormido | `p1_mate_noche`, `p1_brasa` | La espera, de noche |
| P2 Sol de amanecer | `p2_sol` | El estallido |
| P3 Hojas y chispas | `p3_particulas` | Lo que vuela y se junta |
| P4 Paucho y el mate | `p4_abrazo_cerrados`, `p4_mira`, `p4_mira_habla`, `p4_parpadeo`, `p4_sorbo`, `p4_guino` | El personaje, del golpe al loop |
| P5 Sello del día | `p5_sello` | La moneda del día de hoy |

### P1 · Mate dormido

Adjuntá `mate_vacio`. Primero la calabaza de noche; después, en otro mensaje, la brasa sola. El halo de luz lo hacemos en código, por eso la brasa va sin brillo alrededor.

```
Edit the attached empty mate. Keep the exact same shape, size and position on the 1024×1024 canvas. Change only the lighting: it is night, so the gourd is lit by cool blue moonlight from the top-left, darker and calmer, almost a silhouette, with a thin cool rim light. Inside the mouth, a small warm orange glow, as if there were a sleeping ember in the gourd. Solid magenta #FF00FF background.
```

```
Using the same canvas and position as the mate's mouth, draw ONLY a small pile of glowing yerba embers that sits exactly inside the mouth of the gourd: warm orange and yellow, glowing from within, hard clean edges, no halo, no glow around it, no gourd. Solid magenta #FF00FF background.
```

### P2 · Sol de amanecer

Va sobre **negro**, no magenta: la luz se mezcla con el fondo en modo «screen», y los bordes suaves no se pueden recortar del magenta.

```
A bright sunrise light burst, centered on a 1024×1024 canvas: a warm white-yellow core, soft golden glow, and 12 broad soft sun rays of different lengths, a few small four-pointed sparkles. Warm cream and gold colors, cartoon game style, no sun face, no landscape. Pure black #000000 background.
```

### P3 · Hojas y chispas

```
A sprite sheet on a 1024×512 canvas, a 4×2 grid of cells, one object centered in each cell, nothing touching the cell edges: 1-4) four different single yerba mate leaves, olive and yellow-green, slightly curled, seen from different angles; 5-6) two tiny yerba stick pieces; 7) a small glowing orange ember with hard edges; 8) a small chunky four-pointed golden star sparkle. Same painted 3D toy style as the attached mate. Solid magenta #FF00FF background.
```

### P4 · Paucho y el mate gigante

Es el momento de Duo abrazando la llama. Adjuntá `mate_lleno` y las dos referencias de Paucho. Primero `p4_abrazo_cerrados`; después, cada variante **editando la anterior** (adjuntala y pegá solo la línea que cambia).

```
Canvas 1536×1024. Place the attached full mate (gourd, yerba, bombilla) left of center, at EXACTLY the same scale as the attached image, unchanged. The mate is giant next to Paucho: it reaches his chest. Paucho stands to its right, three-quarter view, hugging the gourd with both arms, cheek resting on it, eyes closed in a big happy smile, feet on the ground. His arms overlap the front of the gourd; his body is partly behind it. Soft round ground shadow under both. Paucho exactly as in the references. Solid magenta #FF00FF background.
```

Variantes (adjuntá la anterior y empezá con: *Edit the attached image. Keep everything identical — canvas, mate, Paucho's body, arms, hat and position — and change only:*)

- `p4_mira`: «his eyes: open, looking straight at the viewer, warm smile, mouth closed.»
- `p4_mira_habla`: «his mouth: open in a friendly mid-word shape, as if talking.» (sale de `p4_mira`)
- `p4_parpadeo`: «his eyes: closed in a relaxed blink, not a smile squint.» (sale de `p4_mira`)
- `p4_sorbo`: «his head: leaning in to sip from the tip of the bombilla, eyes closed, cheeks slightly puffed. Arms stay hugging the gourd.»
- `p4_guino`: «his face: a playful wink with his left eye and a big grin; his free right hand gives a thumbs up beside the gourd.»

### P5 · Sello del día

```
A round coin-like badge, 512×512, seen straight on: a thick warm orange-gold disc with a lighter embossed rim and soft bevel, and in the center a small version of the attached mate (same design), slightly raised like a stamp. Toy game style, top-left light. Solid magenta #FF00FF background.
```

### P6 · El mate de P4 por capas (agregado el 14/12)

La primera tanda llegó completa el 14/12, pero el mate de P4 salió redibujado: más redondo y alto que el del zip. Para que el mate que se arma sea el mismo que abraza Paucho, se arma con capas de ese mate. Cada una sale editando `p4_mira` (o la anterior), con la frase de siempre: *Edit the attached image. Keep everything identical…*

```
p4_mate_solo — Remove Paucho completely. Keep the mate (gourd, yerba, bombilla) exactly as it is, same canvas, same position, and the ground shadow under the mate only. Fill where Paucho was with the same solid magenta #FF00FF.
```

```
p4_mate_vacio — From p4_mate_solo: remove the yerba and the bombilla. The mouth of the gourd is empty and dark inside. Everything else identical.
```

```
p4_bombilla — From p4_mate_solo: keep ONLY the bombilla, exactly where it is. Everything else becomes solid magenta #FF00FF.
```

La yerba sola sale restando `p4_mate_vacio` de `p4_mate_solo` en el importador.

**Si algo sale mal:** si redibuja el mate, repetí «use the attached mate exactly, do not redraw it»; si Paucho cambia de cara entre variantes, volvé a adjuntar `mate_b1_cerrada` junto con la imagen a editar.

## Cómo lo armamos y qué revisar

Cuando llegue `escena_racha/`, un importador nuevo (`design/tools/import_racha.py`, como los de las áreas) recorta el magenta, ubica el mate de P4 contra `mate_lleno` para que el cambio de capa no salte, y exporta webp a `app/public/a/`. Después se rehace la coreografía de `StreakDay` con los tiempos de la tabla y la revisa el Juez a 390×844, con una grabación corta.

Al recibir cada imagen, revisá:

- [ ] El mate es **el mismo** que el del zip: forma, virola, color de la calabaza, bombilla.
- [ ] Paucho es el mismo en las seis poses de P4: cara, sombrero, pañuelo, proporciones.
- [ ] Las variantes de P4 no se movieron: superponelas y solo cambian ojos, boca o cabeza.
- [ ] El fondo es magenta parejo (negro en P2), sin sombras ni degradé.
- [ ] No hay texto, letras ni números en ninguna imagen.

Queda abierto: si la escena vuelve al campo al final (como hoy) o se queda en el crema limpio de Duolingo. Propongo el crema, con el campo apenas como franja abajo; lo decidimos viendo la primera versión.
