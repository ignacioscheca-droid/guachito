# Barra de progreso: propuesta

22 de diciembre de 2026. Parte 1 para decidir; parte 2 para construir el mockup.

## Parte 1. Para vos

### Por qué hoy parece una app

- **No tiene contraste.** Naranja sobre crema da 1,8:1: la energía no brilla, parece un formulario a medio cargar.
- **Manda el número.** Lo más oscuro del centro es "10 / 30". El progreso se lee, no se siente.
- **El rayo cae en el lugar equivocado.** Vuela al ícono de la izquierda y la barra crece por su cuenta.
- **El premio está encerrado,** chiquito, adentro de dos aros.
- **Llena se parece a cargando.** Sin el texto, nada dice "tocame".

(Comparo con lo que conozco de Royal Match; no hice capturas nuevas del juego.)

### La idea

**Cada hábito enciende su propio rayo en una canaleta de madera oscura, y la energía corre brillante hasta ahí.** Cuando están todos, pasa una ola dorada, la obra salta y la barra entera se vuelve un botón de oro.

### Qué se ve en cada estado

| Estado | Sin texto se entiende porque… |
|---|---|
| Cargando | Hay un rayo por hábito: los encendidos son lo hecho, los apagados lo que falta. El próximo respira. |
| Recién llena | Se aprieta un instante, los rayos saltan de a uno, cada uno con su nota, y la obra explota en estrellas. |
| Lista | Marco dorado con relieve, como nuestros botones, y un martillo que golpea sobre la obra. |
| Trabajando | Ya no hay energía: hay **8 tablas, una por hora**. El martillo está en la que sigue. La obra empieza en crema tostada, sin pintar, y se va pintando. En el viaje, Paucho galopa entre 8 huellas. |
| Terminada | Las 8 tablas puestas, la obra grande saliéndose del aro, rayos de luz y un tilde verde. |

**¿Y el dato exacto?** Tocás la barra y Paucho te lo dice en su globo: "Con 2 hábitos más arranco con la casa." o "A las 21:40 te muestro la casa."

El cartelito "Área 1" de abajo también pierde el texto: quedan los puntos.

### Cuánto dura

Un hábito: 1 s desde que lo tocás. La barra llena: 2,3 s, y ahí entra Paucho. Desde que entra el último rayo (0,46 s), un toque la adelanta.

### Lo que descarté

- **La misma barra, sin números:** queda más vacía, no mejor.
- **Un mate que se llena:** es lindo, pero compite con el mate de la racha.
- **Paucho corriendo por la barra:** ya está en el campo; queda solo para el viaje.
- **Monedas o gemas:** suena a casino, y ya lo rechazaste en los sonidos.
- **Que la obra se pinte con la energía:** así ya estaría pintada antes de que Paucho empiece a construirla.

### Lo que necesito de vos

Que apruebes la dirección con el mockup, que usa dibujos provisorios. Para que quede de primera hacen falta 11 piezas de arte: dos marcos, dos aros, martillo, tabla, alforja, destello de sol, destello de oro y un ícono compacto de la casa y otro de la hamaca. El pedido para pegar está en el punto 11.

---

## Parte 2. Especificación para el mockup

Todo está decidido. Si algo no está acá, elegí lo más simple y anotalo al entregar.

### 1. Entrega

- Un archivo: `design/mockups/barra_progreso/index.html`, HTML + CSS + JS sin librerías. Se abre desde el disco.
- Arte del repo: `../../../app/public/a/…` (abreviado `A/`). Letra: `../racha_de_a_dos/fonts/nunito-latin-{800,900}-normal-*.woff2`.
- **Teléfono** de 390×844 con `--safe-top: 47px`, `overflow: hidden`, `position: relative`. Contenido:
  - Fondo: `A/estancia/llegada1.webp` (1024×1536), `width: 390px; top: 0; left: 0`. Detrás, `#baa266` (es el `ground` del área).
  - Paucho: `A/g_idle.webp`, alto 130, centro x 214, pies en y 480. Al festejar cambia a `A/g_celebrate.webp` por 900 ms.
  - Globo sobre su cabeza (`bottom` a 356 px del borde superior del teléfono): `--bubble`, radio 20, padding 9/14, 16px/900 `--ink`, ancho máximo 242, colita de 8 px. Entra con `scale .6→1`, opacidad 0→1, 450 ms, `--ease-pop`.
  - Arriba, a `safe-top + 10`: píldora de herraduras (`A/ui_herradura.webp` 26 px + número) y engranaje de 38 px. `z-index: 13`.
  - Tarjetas de hábito desde y 520, alto 70, separación 8, margen lateral 14, radio 20, blancas. Ícono (`A/habit_agua.webp`, `habit_leer`, `habit_ejercicio`, `habit_plantas`, `habit_fruta`, `habit_mate`, `habit_dormir`), nombre 17px/900, "+10" con `ui_energia`, y tilde de 46×46. La lista tiene scroll y siempre hay N tarjetas.
  - Barra de pestañas: una franja `--nav-top → --nav-bottom` de 98 px abajo, sin íconos.
- **Controles afuera del teléfono** (ahí sí hay texto): hábitos por barra (3 a 7); estado (cargando, llena, trabajando, terminada, todo hecho); «Cumplir un hábito»; «3 seguidos» (a 150 ms uno del otro); «Deshacer»; «Llenar de una»; hora trabajada (0 a 8, paso 0,1); obra (casa, hamaca, camioneta, molino, viaje); velocidad 1× y 0,25×; sonido; movimiento reducido. La velocidad multiplica todas las duraciones y demoras por 4, con una sola función `ms(n)`.

Textos accesibles y globos: punto 9.

### 2. Medidas

El botón `.pbar` conserva su lugar: `left: 14px; right: 14px; top: calc(var(--safe-top) + 62px); height: 62px; z-index: 12`. A 390 px mide **362×62**. Las coordenadas de abajo son desde su esquina superior izquierda.

| Pieza | x | y | Tamaño |
|---|---|---|---|
| Marco | 0 → 332 | 8 → 54 | 332×46, radio 23, más 5 px de canto |
| Canaleta (hueco) | 5 → 327 | 13 → 49 | 322×36, radio 18 |
| Pista (donde se reparten los hábitos) | 5 → 294 | 13 → 49 | 289×36 |
| Medallón | 294 → 366 | −5 → 67 | 72×72, centro (330, 31) |
| Medallón terminado | 285 → 368 | −10 → 72 | escala 1,14 = 82, con pivote `85% 50%` |
| Rayos de luz | 274 → 386 | −25 → 87 | 112×112, con el círculo del engranaje recortado |
| Insignia (martillo o tilde) | 340 → 370 | 41 → 71 | 30×30 |

**Entra en 390:** el medallón terminado llega a x = 382 de la pantalla (14 + 368). El pivote a la derecha hace que los saltos crezcan hacia adentro: en el más grande (1,36) la obra más ancha llega a x = 388. Los rayos de luz se pasan 10 px y los corta el teléfono. Arriba, el medallón terminado empieza en `safe-top + 52` y el engranaje termina en `safe-top + 48`: quedan 4 px libres. Abajo, la barra llega a `safe-top + 134`, contra 131 de hoy. No tapa nada nuevo de la escena.

**Reparto por cantidad de hábitos** (289 / N):

| N | Ancho por hábito | Zócalo | Aire entre zócalos |
|---|---|---|---|
| 3 | 96,3 | 28 | 68,3 |
| 4 | 72,3 | 28 | 44,3 |
| 5 | 57,8 | 28 | 29,8 |
| 6 | 48,2 | 20 | 28,2 |
| 7 | 41,3 | 20 | 21,3 |

Cada zócalo va en el centro de su tramo. No hay divisiones: los rayos ya cuentan. En otros anchos se resuelve solo, porque la pista es fluida (`right: 33px` dentro de la canaleta) y los tramos son `flex: 1`.

### 3. Capas

```html
<button class="pbar" data-state="charging" style="--n:3" aria-label="…">
  <span class="pbar__press">            <!-- se hunde al tocar -->
    <span class="pbar__body">           <!-- sacudón y apretón -->
      <span class="pbar__rays"><i></i></span> <!-- z0  degradé cónico (stand-in) -->
      <span class="pbar__frame"></span> <!-- z1  madera -->
      <span class="pbar__frame pbar__frame--gold"></span> <!-- z2 oro, por opacidad -->
      <span class="pbar__well">         <!-- z3  overflow hidden -->
        <span class="pbar__track">      <!-- 289 px, overflow visible -->
          <span class="pbar__run"><i class="pbar__liquid"></i></span>
          <span class="pbar__run pbar__run--gold"><i class="pbar__liquid pbar__liquid--gold"></i><i class="pbar__front"></i></span>
          <i class="pbar__seg"></i>      <!-- destello del tramo nuevo -->
          <span class="pbar__hours">8 × <span class="pbar__cell"><i class="pbar__plank"></i></span></span>
        </span>
        <i class="pbar__sweep"></i>
      </span>
      <span class="pbar__slots">N × <span class="pbar__slot"><span class="pbar__socket"><i class="off"></i><img class="on"></span></span></span> <!-- z3, fuera de la canaleta: el salto no se corta -->
      <span class="pbar__flash"></span>  <!-- z4  fogonazo blanco del golpe -->
      <span class="pbar__tool"></span>  <!-- z4  martillo o jinete -->
      <span class="pbar__medal">        <!-- z5  -->
        <i class="disc"></i><i class="disc disc--gold"></i>
        <span class="obra"><img class="obra__sepia"><span class="obra__clip"><img class="obra__color"></span></span>
      </span>
      <span class="pbar__badge"></span> <!-- z6 -->
      <span class="pbar__fx"></span>    <!-- z7  estrellas y anillos -->
    </span>
  </span>
</button>
```

Cada capa tiene **una sola** razón para moverse. No pongas dos animaciones de `transform` en el mismo elemento.

### 4. Tokens nuevos

Van en `:root` del mockup, junto a los que ya existen en `app/src/index.css` (copiá esos con su valor).

```css
--wood-light: #b57c4c;      /* luz de arriba del marco */
--well-top: #3d2413;        /* canaleta, arriba (en sombra) */
--well-bottom: #5f3a20;     /* canaleta, abajo */
--well-mark: #b98a5c;       /* rayo apagado: 3,7:1 sobre la canaleta */
--energy-deep: #b3540e;     /* fondo del rayo encendido: 3,6:1 con --gold-light */
--full-top: #ffe07a;        /* hoy suelto en .pbar--full */
--full: #f7b733;            /* ídem */
--full-bottom: #eb9a1c;     /* ídem */
--plank-top: #e0ab6a;
--plank-bottom: #c4854a;
--plank-line: #8f5a2f;
--bar-shadow: rgba(40, 24, 10, 0.32);   /* hoy suelto en .pbar__track */
--gloss: rgba(255, 255, 255, 0.55);     /* hoy suelto en .pbar__fill */
--ease-pop: cubic-bezier(0.3, 1.6, 0.5, 1);
--ease-flow: cubic-bezier(0.3, 1.35, 0.5, 1);
--ease-out: cubic-bezier(0.22, 1, 0.36, 1);

/* brillos y sombras de la barra */
--flash: #fffdf2;                          /* fogonazo, frente de la ola, destello del tramo */
--flash-none: rgba(255, 253, 242, 0);
--frame-shine: rgba(255, 235, 205, 0.35);
--frame-shine-gold: rgba(255, 255, 255, 0.7);
--well-shade: rgba(30, 14, 4, 0.55);
--well-rim: rgba(255, 220, 170, 0.25);
--energy-shade: rgba(160, 70, 10, 0.35);
--energy-glow: rgba(255, 190, 80, 0.6);
--socket-bg: rgba(30, 14, 4, 0.3);
--socket-shade: rgba(30, 14, 4, 0.5);
--socket-rim: rgba(255, 220, 170, 0.2);
--socket-on-shade: rgba(80, 30, 0, 0.4);
--sweep-none: rgba(255, 255, 255, 0);
--sweep-low: rgba(255, 255, 255, 0.06);
--sweep-mid: rgba(255, 255, 255, 0.22);
--sweep-peak: rgba(255, 255, 255, 0.42);
--obra-shadow: rgba(70, 38, 14, 0.4);
--cell-bg: rgba(224, 171, 106, 0.2);       /* hora sin hacer */
--cell-rim: rgba(224, 171, 106, 0.55);
--plank-light: rgba(255, 240, 210, 0.75);
--plank-side: rgba(90, 45, 15, 0.45);
--plank-side-light: rgba(255, 230, 190, 0.35);
--tool-shadow: rgba(30, 14, 4, 0.6);
--badge-shadow: rgba(40, 24, 10, 0.45);
--ray: #ffbe2e;                            /* luz de la obra */
--ray-soft: rgba(255, 190, 46, 0.3);
```

Los `rgba` de la sección 5 son los valores de estos tokens; en el CSS van por nombre. `black` en las máscaras no es un color: es la forma.

Contraste energía / canaleta: 5,1:1 (hoy, 1,8:1).

### 5. CSS de cada pieza

Es el punto de partida. Donde difiera, manda `index.html`.

```css
.pbar__press, .pbar__body { position: absolute; inset: 0; }
.pbar__press { transition: transform 90ms var(--ease-out); }

/* MARCO. stand-in: pedir arte pbar_marco_madera / pbar_marco_oro */
.pbar__frame { position: absolute; left: 0; right: 30px; top: 8px; height: 46px; border-radius: 23px;
  background: linear-gradient(var(--wood-light), var(--wood) 45%, var(--wood));
  box-shadow: 0 5px 0 var(--wood-deep), 0 10px 14px var(--bar-shadow), inset 0 2px 0 rgba(255,235,205,.35); }
.pbar__frame--gold { opacity: 0; transition: opacity .3s;
  background: linear-gradient(var(--gold-light), var(--gold-top) 45%, var(--gold-bottom));
  box-shadow: 0 5px 0 var(--gold-deep), 0 10px 14px var(--bar-shadow), inset 0 2px 0 rgba(255,255,255,.7); }

/* CANALETA */
.pbar__well { position: absolute; left: 5px; right: 35px; top: 13px; height: 36px; border-radius: 18px;
  overflow: hidden; isolation: isolate; background: linear-gradient(var(--well-top), var(--well-bottom)); }
.pbar__well::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  box-shadow: inset 0 4px 5px rgba(30,14,4,.55), inset 0 -1px 0 rgba(255,220,170,.25); }
.pbar__track { position: absolute; left: 0; right: 33px; top: 0; bottom: 0; }

/* ENERGÍA: no se anima el ancho, se corre. --p va de 0 a 1 */
.pbar__run { position: absolute; inset: 0; will-change: transform;
  transform: translateX(calc((max(var(--p), .04) - 1) * 100%));
  transition: transform 420ms var(--ease-flow); }
.pbar--brim .pbar__run { transform: translateX(33px); }   /* llena: se mete debajo del medallón */
.pbar__liquid { position: absolute; left: -60px; right: 0; top: 2px; bottom: 2px; border-radius: 16px;
  background: linear-gradient(var(--energy-top), var(--energy) 55%, var(--energy-bottom));
  box-shadow: inset 0 -4px 0 rgba(160,70,10,.35), 0 0 10px rgba(255,190,80,.6); }
.pbar__liquid::before { content: ''; position: absolute; left: 60px; right: 12px; top: 4px; height: 7px;
  border-radius: 999px; background: var(--gloss); }
.pbar__liquid::after  { content: ''; position: absolute; right: 2px; top: 5px; width: 9px; bottom: 5px;
  border-radius: 999px; background: var(--spark); opacity: .55; }      /* frente encendido */
.pbar__liquid--gold { background: linear-gradient(var(--full-top), var(--full) 55%, var(--full-bottom)); }
.pbar__run--gold { transform: translateX(-120%); }   /* escondida; la trae la ola */
.pbar--gold .pbar__run--gold { transform: translateX(33px); }   /* lista y todo hecho */

/* RAYOS */
.pbar__hours { position: absolute; inset: 0; display: flex; }
.pbar__slots { position: absolute; z-index: 3; left: 5px; right: 68px; top: 13px; height: 36px; display: flex; }
.pbar__slot { flex: 1; display: grid; place-items: center; }
.pbar__socket { position: relative; width: 28px; height: 28px; border-radius: 50%;
  background: rgba(30,14,4,.3); box-shadow: inset 0 2px 3px rgba(30,14,4,.5), 0 1px 0 rgba(255,220,170,.2); }
.pbar[data-dense] .pbar__socket { width: 20px; height: 20px; }        /* N = 6 o 7 */
.pbar__socket .off { position: absolute; inset: 4px; background: var(--well-mark);
  -webkit-mask: url(A/ui_energia.webp) center/contain no-repeat; mask: url(A/ui_energia.webp) center/contain no-repeat; }
.pbar__socket .on { position: absolute; inset: 0; width: 100%; height: 100%; padding: 1px; opacity: 0; }
.pbar__socket.is-on { background: var(--energy-deep); box-shadow: 0 0 0 2px var(--spark), inset 0 2px 3px rgba(80,30,0,.4); }
.pbar__socket.is-on .on { opacity: 1; }  .pbar__socket.is-on .off { opacity: 0; }

/* BRILLO que pasa */
.pbar__sweep { position: absolute; top: 0; bottom: 0; left: -60px; width: 50px; opacity: 0;
  background: linear-gradient(100deg, transparent, rgba(255,255,255,.65), transparent); }

/* MEDALLÓN. stand-in: pedir arte pbar_aro_madera / pbar_aro_oro */
.pbar__medal { position: absolute; left: calc(100% - 68px); top: -5px; width: 72px; height: 72px;
  transform-origin: 85% 50%; }
.disc { position: absolute; inset: 0; border-radius: 50%; border: 5px solid var(--wood);
  background: radial-gradient(circle at 50% 35%, var(--surface), var(--sand-soft) 60%, var(--sand));
  box-shadow: 0 4px 0 var(--wood-deep), 0 9px 12px var(--bar-shadow), inset 0 0 0 2px var(--gold-top); }
.disc--gold { opacity: 0; transition: opacity .3s; border-color: var(--gold-bottom);
  background: radial-gradient(circle at 50% 40%, var(--spark), var(--full-top) 65%, var(--full));
  box-shadow: 0 4px 0 var(--gold-deep), 0 9px 12px var(--bar-shadow), inset 0 0 0 2px var(--surface); }
/* la obra NO se recorta en el círculo: asoma del aro */
.obra { position: absolute; left: -3px; top: 6px; width: 78px; height: 56px; filter: drop-shadow(0 3px 2px rgba(70,38,14,.4)); }
.obra img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.obra__sepia { filter: sepia(1) saturate(1.8) brightness(1.12) contrast(.68); opacity: 0; }
/* pintar de abajo hacia arriba: dos movimientos opuestos. --w va de 0 a 1 */
.obra__clip { position: absolute; inset: 0; overflow: hidden; transform: translateY(calc((1 - var(--w)) * 100%)); }
.obra__clip img { transform: translateY(calc((var(--w) - 1) * 100%)); }
/* misma duración y curva en los dos, o la imagen baila */
.obra__clip, .obra__clip img { transition: transform 600ms var(--ease-out); }

/* TABLAS. stand-in: pedir arte pbar_tabla */
.pbar__hours { opacity: 0; gap: 2px; padding: 4px 0 4px 3px; }
.pbar__cell { flex: 1; position: relative; overflow: hidden; border-radius: 5px; background: rgba(30,14,4,.28); }
.pbar__plank { position: absolute; inset: 0; border-radius: 5px;
  background: linear-gradient(var(--plank-top), var(--plank-bottom));
  box-shadow: inset 0 2px 0 rgba(255,240,210,.5), inset 0 -2px 0 var(--plank-line);
  transform: translateX(calc((var(--c) - 1) * 100%)); transition: transform 600ms var(--ease-out); }

/* INSIGNIA Y HERRAMIENTA */
.pbar__badge { position: absolute; left: calc(100% - 22px); top: 41px; width: 30px; height: 30px; transform: scale(0); }
.pbar__tool  { position: absolute; opacity: 0; }
.pbar__rays  { position: absolute; left: calc(100% - 88px); top: -25px; width: 112px; height: 112px; opacity: 0;
  mask: radial-gradient(circle 23px at 69px -8px, transparent 97%, black 100%); }   /* el engranaje queda limpio */
.pbar__rays i { /* stand-in */ display: block; width: 112px; height: 112px; border-radius: 50%;
  background: repeating-conic-gradient(var(--ray) 0deg 13deg, var(--ray-soft) 17deg 26deg, var(--ray) 30deg);
  mask: radial-gradient(closest-side, black 86%, transparent 100%); }
.pbar__fx    { position: absolute; inset: 0; pointer-events: none; }
```

En tablas, `--c` de la celda `i` (0 a 7) = `clamp(0, horas - i, 1)`.

**Imágenes de la obra** (`A/estancia/`): `a1_casa1`, `a1_hamaca1`, `a2_camioneta1`, `a3_molino1`. Viaje: `A/ui_viaje.webp`. Todo hecho: `A/nav_rancho.webp`.

**Provisorios:** los rayos de luz son un degradé cónico, los destellos se recortan con `clip-path`, el martillo es el emoji 🔨 (28 px en la insignia, 34 px como herramienta) y la alforja es 🐴. Marcalos `<!-- stand-in: pedir arte -->`. Son los únicos emoji de la barra.

### 6. Los estados

| | Cargando | Recién llena | Lista | Trabajando | Terminada | Todo hecho |
|---|---|---|---|---|---|---|
| `data-state` | `charging` | `filling` | `ready` | `working` | `done` | `all` |
| Marco | madera | madera → oro | oro | madera | oro | madera |
| Canaleta | energía naranja, `--p = k/N` | ola dorada | dorada, llena | tablas, `--c` | 8 tablas | oro a media fuerza (.5), quieta |
| Rayos | k encendidos | todos | todos | opacidad 0 | opacidad 0 | opacidad 0 |
| Medallón | madera, obra a color | → oro | oro | madera, crema tostada + color `--w = horas/8` | oro, escala 1,14 | oro a media fuerza (.5) |
| Luz (rayos) | 0 | 0 → 1 → .9 | .9 | 0 | 1 | 0 |
| Insignia | no | aparece | martillo (viaje: alforja) | no | `A/ui_puesto.webp` | no |
| Herramienta | no | no | no | martillo o jinete | no | no |
| Al tocar | Paucho dice cuánto falta | adelanta | sale a trabajar | Paucho dice la hora (viaje: abre el viaje) | muestra la obra | nada (`disabled`) |

- **k = 0:** los N rayos apagados y un hilo de energía de 12 px a la izquierda.
- `--w = 1` y `obra__sepia` en 0 en todos los estados menos `working`; ahí va en opacidad .78. La parte sin pintar es crema tostada (`filter: sepia(1) saturate(1.8) brightness(1.12) contrast(.68)`), no gris: se reconoce y no parece bloqueada.
- **Todo hecho** está en calma: marco de madera y energía dorada a .5, para que no parezca un botón.
- **Recién llena con otra obra esperando:** en la app se puede llenar la barra siguiente mientras hay una terminada. `fullPending` manda: se ve la energía hasta que Paucho cierra, y después vuelve a `done`. En `done`, si se cumple un hábito sin llenar, el rayo vuela al medallón y este da el saltito de 300 ms; las tablas no cambian.
- **Deshacer:** el último rayo se apaga (`scale 1→.8→1`, 240 ms, `--ease-out`) y la energía retrocede en 420 ms. Sonido `uncheck`, háptica `tap`.

### 7. Movimiento

Tiempos en ms **desde que el dedo toca el tilde**. Usá `element.animate()` para golpes y transiciones CSS para energía y opacidades. Nada anima `width`, `left`, `filter` ni `box-shadow`.

#### (a) Un hábito: 1.000 ms

| ms | Qué | Propiedad, de → a | Curva | Sonido y háptica |
|---|---|---|---|---|
| 0 | Tilde verde, 8 papelitos en la tarjeta | como hoy | | `check` · `success` |
| 0–460 | El rayo de 36 px vuela de la tarjeta a **su zócalo**, con 3 estelas (opacidad .35, .2, .1; escala .8, .65, .5; demora 35, 70, 105) | tres elementos anidados: `translateX 0→dx`; `translateY 0→dy`; imagen `scale .6→1.25 (18 %)→1` | X `cubic-bezier(.3,0,.7,1)`; Y `cubic-bezier(.5,0,.3,1)`: al ser distintas, la trayectoria se curva | |
| 400–460 | El zócalo se abre | `scale 1→1.18` | `--ease-out` | |
| **460** | **Golpe.** El rayo volador se borra y el zócalo pasa a `is-on` | `.on`: `scale 1.7→.85→1.08→1`, 320 ms | `--ease-out` por tramo | `charge` · `heavy` |
| 460–680 | La barra acusa el golpe | `.pbar__body` `translateY 0→2→−1→0 px` | `ease-out` | |
| 460–820 | Un anillo de 28 px, borde 3 px `--spark` | `scale 1→2.4`, opacidad `.9→0` | `--ease-out` | |
| 460–880 | 7 destellos de oro (13–16 px) desde el zócalo, a 30–44 px, ángulos −165° a −15° cada 25° | `translate`, `scale .4→1→0`, opacidad `1→0` al final | `--ease-out` | |
| 460–880 | La energía corre, se pasa un 4 % de la pista y se asienta | `.pbar__run`: de donde esté a `k/N + 4 %` (60 %) y a `k/N` | `cubic-bezier(.3,0,.3,1)`, después `ease-in-out` | (incluido en `charge`) |
| 640–900 | El tramo nuevo destella | `.pbar__seg` opacidad `.7→0` | `ease-out` | |
| 680–980 | La obra se alegra | `.obra` `scale 1→1.12→1`, `rotate 0→−4→0°` | `--ease-pop` | `tick` |

La tarjeta se marca de 0 a 200 y se pliega de 200 a 460. El dato se guarda a los **460**, no a los 650.

**Varios seguidos.** Cada toque reserva zócalo en el momento: `índice = encendidos + en vuelo`. Nadie espera a nadie. Cada llegada mueve `--p`, y la transición retoma desde donde esté. Máximo 3 vuelos con estelas a la vez; del cuarto en adelante, sin estelas. Si `encendidos + en vuelo = N`, los tildes se bloquean hasta terminar la ceremonia (b).

#### (b) El último hábito: 2.300 ms

| ms | Qué | Propiedad, de → a | Curva | Sonido y háptica |
|---|---|---|---|---|
| 0–460 | Igual que (a); en el golpe la energía sigue hasta abajo del medallón (`is-brim`). Sin el saltito de la obra | | | `charge` · `heavy` |
| 640–860 | **Anticipación:** aprieta en 130 ms y aguanta 90 | `.pbar__body` `scale(1,1)→(.98,.86)`; `.pbar__medal` `scale 1→.84` | `cubic-bezier(.4,0,.2,1)` | `hush` · `tick` |
| 860–1060 | La barra se suelta | `.pbar__body` `(.98,.86)→(1.01,1.04)→(1,1)` | `ease-out` | |
| 860–1280 | **Ola dorada,** con una banda casi blanca de 40 px al frente | `.pbar__run--gold` entra desde la izquierda, 420 ms; `.pbar__front` visible solo durante la ola | `cubic-bezier(.5,0,.2,1)`, nunca lineal | |
| 995–1140 | Cada rayo salta cuando el frente pasa por su centro (el momento sale de invertir la curva; con N = 3, a los ~995, 1.040 y 1.100) | zócalo `translateY 0→−4→0`, `scale 1→1.22→1`, 260 ms | `--ease-pop` | `wave(i)` en cada uno · `tick` (con N ≥ 6, uno sí y uno no) |
| 980–1280 | El marco y el aro se vuelven de oro | opacidad 0→1 | `ease-out` | |
| **1280** | **Golpe.** Fogonazo blanco sobre marco y canaleta | `.pbar__flash` opacidad `0→.75→0`, 220 ms | | `burst` + `full` · `celebrate` |
| 1280–1800 | El medallón salta | `.pbar__medal` `scale .84→1.32→.97→1` | `--ease-out` por tramo | |
| 1280–1500 | La barra rebota | `.pbar__body` `(1,1)→(1.01,1.06)→(1,1)` | `--ease-pop` | |
| 1280–1700 | Anillo de 72 px, borde 5 px `--spark`, en el medallón | `scale 1→2.2`, opacidad `.9→0` | `--ease-out` | |
| 1280–1780 | Rayos de luz | `scale .4→.86→1`, opacidad `0→1→.9` | `--ease-out` | |
| 1280–2060 | 20 destellos de oro macizos, 18–30 px, viajan 70–150 px (sobre todo arriba y a la izquierda) y caen 46 px al final. La barra pasa por delante del engranaje 800 ms | `translate`, `rotate ±90°`, `scale .5→1→.2` | salida rápida, caída `ease-in` | |
| 1280 | Paucho festeja y dice «¡Yujuuu!» en el campo | globo | | |
| 1900–2200 | Aparece la insignia | `scale 0→1.25→1`, `rotate −30→0°` | `--ease-pop` | `knock` · `tick` |
| **2300** | Queda en `ready`. En la app, acá entra `FullTalk` | | | |

**Adelantar:** un toque en cualquier lado desde los 460 cancela todo, aplica el estado `ready`, y si `burst` no sonó, suena una vez con `celebrate`. La recompensa ya estaba guardada a los 460.

#### (c) Lista, en espera (vuelta de 2.800 ms, sin sonido)

- **Insignia (martillo)**, pivote `80% 85%`: `rotate` 0 → −28° (0–320) → 12° (410) → −20° (600) → 12° (690) → 0 (900) y quieta hasta 2.800. `ease-out` al subir, `cubic-bezier(.6,0,1,.6)` al bajar. La alforja: `rotate` 0 → 8° → −8° → 0 en 900.
- **Medallón:** a los 410 y a los 690, `translateY 0→2→0 px` en 140 ms, con 1 estrella en el segundo golpe.
- **Brillo:** de 1.200 a 2.000, `translateX 0→400px`, opacidad `0→1→0`, `cubic-bezier(.4,0,.2,1)`.
- **Luz:** `rotate −12°↔12°`, 6 s, `ease-in-out`, `alternate`.
- **Al apretar:** `.pbar__press` `translateY(4px)` en 90 ms y el canto del marco dorado queda en 1 px (cambio directo, sin animar). Sonido `tap`, háptica `tap`.

**Cargando, en espera:** el próximo zócalo vacío respira, `scale 1→1.07→1` y opacidad `.8→1→.8`, 2.400 ms, `ease-in-out`. Pasa un brillo cada 5 s, solo si k ≥ 1. Nada más se mueve.

#### (d) Trabajando

**Sale a trabajar (1.200 ms desde «¡Dale, Paucho!»):**

| ms | Qué | Sonido y háptica |
|---|---|---|
| 0–420 | La obra **chupa** la energía: las dos `.pbar__run` van a `scaleX 1→0` con el origen a la derecha, `cubic-bezier(.6,0,.8,.4)`. Los rayos vuelan al medallón y se achican, de derecha a izquierda cada 30 ms. La insignia se va a `scale 0` | `start` · `heavy` |
| 300–660 | Aparecen las 8 celdas, cada 40 ms (opacidad 0→1, `scaleY .6→1`): nunca se ve una barra vaciada. Marco y aro vuelven a madera; la luz baja a 0 | |
| 400–740 | El medallón traga: `scale 1→1.22→.96→1` | `knock` · `tick` |
| 460–900 | La obra queda sin pintar: la capa crema a opacidad .78 y `--w` de 1 a 0 en 440 ms, `--ease-out` | |
| 940–1200 | El martillo cae sobre la primera: `translateY −20→0`, opacidad 0→1, y pega una vez | `knock` · `heavy` |

**En espera:**

- **Martillo** de 34 px, `top: -6px`, `left = 5 + (i + 0.5) × 36,1 − 17`, con `i = min(7, floor(horas))`. En la última celda termina en x = 292,8, justo antes del medallón. Cada 3.200 ms pega dos veces con la rotación de (c). Al cambiar de hora se corre con `translateX`, 500 ms, `--ease-pop`.
- **Tabla en curso:** entra desde la izquierda según los minutos. Se recalcula una vez por minuto.
- **Obra:** `--w = horas/8`, transición de 600 ms.
- Sin sonido ni háptica en espera.

Las horas sin hacer son huecos con borde claro (`--cell-bg`, `--cell-rim`).

**Viaje:** celdas sin tablas, fondo `--sand` con `--c`, y en el centro una huella: máscara de `A/ui_herradura.webp`, 16 px, `--brown`, `opacity: .35` y `.9` si la hora ya pasó. En lugar del martillo va Paucho a caballo: `A/ride_1…8.webp` apiladas, 60×59 px, `top: -13px`, centrado igual que el martillo, 8 cuadros en 720 ms con `step-end`. La postal del medallón sigue la misma regla de sin pintar y color.

#### (e) Terminada

**Al llegar (1.200 ms):**

| ms | Qué | Sonido y háptica |
|---|---|---|
| 0–300 | Entra la última tabla. El martillo pega y se va (opacidad 0) | `knock` · `tick` |
| 300–620 | Las 8 tablas saltan de izquierda a derecha, cada 25 ms: `translateY 0→−4→0`, 145 ms | |
| **620** | **Golpe.** Oro (300 ms), luz a 1 con `scale .4→1`, medallón `scale 1→1.36→1.08→1.14` en 520 ms, y 12 destellos como en (b) | `ready` · `success` |
| 850–1150 | El tilde: `scale 0→1.25→1`, `--ease-pop` | `tick` |

**En espera:** la obra sube y baja 3 px (2.400 ms, `ease-in-out`), la luz se hamaca como en (c) y pasa un brillo cada 3 s. Es botón, con el mismo hundido.

Si la app se abre con la obra ya terminada, arranca en espera: la ceremonia es de Paucho.

### 8. Sonidos

Copiá `tone`, `bell`, `noise` y `NOTE` de `app/src/game/sound.ts`, con ganancia general 0,8. Copiá también `check`, `uncheck`, `tap`, `start`, `ready` y `full`. Nuevos:

```js
const ESCALA = [57, 60, 62, 64, 67, 69, 72]            // pentatónica, siempre termina en do (72)
const nota = (i, n) => NOTE(ESCALA[7 - n + i])          // rayo i (0…n−1) de n

// un rayo entra: golpecito de madera, su nota, y la energía que corre
charge: (c, o, i, n) => {
  tone(c, o, { f: 190, to: 120, dur: 0.12, gain: 0.14, attack: 0.005 })
  bell(c, o, nota(i, n), 0.02, 0.6, 0.15)
  noise(c, o, { at: 0.03, dur: 0.4, freq: 280, to: 720, q: 0.7, gain: 0.03, type: 'lowpass' })
},
// el apretón: aire que entra
hush: (c, o) => noise(c, o, { dur: 0.22, freq: 250, to: 900, q: 0.7, gain: 0.03, type: 'lowpass' }),
// la ola pasa por el rayo i
wave: (c, o, i, n) => bell(c, o, nota(i, n), 0, 0.5, 0.09),
// el golpe: grave y tibio; encima suena `full`, que ya existe
burst: (c, o) => {
  tone(c, o, { f: 130, to: 62, dur: 0.34, gain: 0.18, attack: 0.008 })
  noise(c, o, { dur: 0.25, freq: 380, q: 0.6, gain: 0.05, type: 'lowpass' })
},
// martillo sobre madera, bien apagado
knock: (c, o) => {
  tone(c, o, { f: 240, to: 160, dur: 0.09, gain: 0.12, attack: 0.004 })
  noise(c, o, { dur: 0.04, freq: 800, q: 1.2, gain: 0.03, type: 'lowpass' })
},
```

Se va el repiqueteo de `tick` mientras sube la barra: eran muchos sonidos chiquitos seguidos. Ahora es una nota por hábito, y cada barra termina en do.

Háptica: `tap [8]`, `tick [5]`, `heavy [30]`, `success [12,70,18]`, `celebrate [14,70,14,70,28]`. En el mockup, con `navigator.vibrate` si existe.

### 9. Sin texto: qué dice Paucho y qué lee VoiceOver

Al tocar la barra. Hasta 60 letras, 3 variantes o más, sin reproche. En la app van en `game/lines/ui.ts`:

- **`barra_falta`, 2 o más** (`min: 2`): «Con {n} hábitos más arranco con {obra}.» · «{n} rayitos más y agarro el martillo.» · «Vamos bien: {n} hábitos y salgo a trabajar.»
- **`barra_falta`, 1** (`max: 1`): «Uno más y arranco con {obra}.» · «Con el próximo se llena.» · «Estamos a un hábito. Ya caliento las manos.»
- **`barra_hora`:** «A las {hora} te muestro {obra}.» · «Termino a las {hora}. Vos tranqui.» · «Le doy hasta las {hora} y te aviso.»

El globo dura 3.000 ms y otro toque lo renueva. En el viaje, la barra abre la pantalla del viaje, que ya muestra la hora. Para el viaje cargando, evitá la variante del martillo.

`aria-label`, según el estado:

- «Energía: 1 de 3 hábitos. Lo próximo: la casa.»
- «Barra llena. Tocá para que Paucho construya la casa.»
- «Paucho está construyendo la casa. Termina a las 21:40.»
- «La casa está terminada. Tocá para verla.»
- «No quedan obras por hacer.»

Todo lo de adentro del botón va con `aria-hidden="true"`. El área táctil es el botón entero, 362×62.

### 10. Movimiento reducido y rendimiento

**`prefers-reduced-motion`** (y el control del mockup): sin vuelo, estelas, estrellas, anillos ni esperas en bucle.

- **Hábito:** a los 120 ms el zócalo se enciende por opacidad (150 ms) y la energía llega en 200 ms con `ease-out`.
- **Barra llena:** a los 400, fundido a oro (250 ms). Insignia y luz quietas. Pasa a `ready` a los 900.
- **Sonido y háptica:** quedan `charge`, y `burst` + `full` + `celebrate`.
- **En la app:** la regla global ya anula las animaciones CSS, pero no las de `element.animate()`. Hay que consultarlo en JS.

**Rendimiento (iPhone 12, 60 fps):**

- Solo `transform` y `opacity`. `will-change: transform` únicamente en las dos `.pbar__run`, el medallón y los rayos de luz.
- Tope: 20 destellos + 1 anillo a la vez, y 12 imágenes de vuelo. Borralas en `onfinish`.
- Los `filter` de la obra son fijos. Hoy `pbar-glow` anima un `filter` y `.pbar__fill` anima el ancho: los dos se van.
- Pausá las esperas con `document.hidden` y cuando Paucho está de cerca.

**Riesgos:**

- Safari a veces no recorta un hijo que se mueve dentro de `overflow: hidden` con radio. Por eso `isolation: isolate`; si igual se sale, sumá `transform: translateZ(0)` a `.pbar__well`.
- Con N = 7 las estrellas de un rayo pisan a los vecinos. Está bien: duran 420 ms.
- La casa es muy ancha y en el medallón mide 78×42. Si se ve chica en el teléfono, el arreglo es un ícono propio de la casa, no un aro más grande.
- Los colores de las 8 tablas hay que mirarlos junto al marco: si se confunden, aclará `--plank-top`, no el marco.
- Que cada tabla sea una hora se aprende al tocar. Si no se entiende en la prueba, Paucho lo dice la primera vez.

### 11. Pedido de arte

Todo es PNG con fondo transparente. **Referencias para adjuntar:** `app/public/a/ui_candado.webp`, `ui_herradura.webp`, `ui_energia.webp`, `estancia/a3_tranquera.webp`, `estancia/a1_casa1.webp` y `trabaja_golpe.webp` (de ahí sale el martillo de Paucho).

| Archivo | Uso | Tamaño final |
|---|---|---|
| `pbar_marco_madera`, `pbar_marco_oro` | marco | 996×168; se corta en 3: puntas de 150 px y centro que se estira |
| `pbar_aro_madera`, `pbar_aro_oro` | aro del medallón | 256×256, centro vacío |
| `pbar_martillo` | insignia y herramienta | 256×256 |
| `pbar_tabla` | una hora de trabajo | 120×96 |
| `pbar_alforja` | insignia del viaje | 256×256 |
| `pbar_obra_casa`, `pbar_obra_hamaca` (después, una por obra) | la obra dentro del círculo de 60 px | 256×256 |
| `pbar_destello_sol` | luz detrás de la obra lista o terminada | 512×512 |
| `pbar_destello` | destello macizo del golpe y de cada rayo | 128×128 |

**Prompt 1: marcos** (ChatGPT, 1536×1024, transparente)

> Create a sprite sheet for a cozy mobile game UI, in exactly the same painted 3D cartoon style, warm palette and soft top-left light as the attached references. Transparent background, no text, no numbers, no letters, no characters, no cast shadow on the ground.
> Two long horizontal progress bar frames, one above the other, with plenty of empty space between them. Each is a pill shape about 6 times wider than tall, seen perfectly from the front, with fully rounded ends. The center of each frame is a long pill-shaped HOLE that must be completely transparent: only the rim is drawn. The rim is chunky, the same thickness all around, with a thicker lower edge so it looks solid and heavy.
> Top frame: warm honey-brown carved wood, softly polished, with a thin light highlight on the top edge and a small wrap of braided rawhide at the far left end only.
> Bottom frame: the same exact shape and size, made of warm polished gold with soft highlights, like a premium golden button, with the same braided wrap at the left end in lighter gold.
> The long middle section of both frames must be plain and uniform (no knots, nails or ornaments) because it will be stretched. Both frames must have identical outlines and be aligned to each other.

**Prompt 2: piezas** (ChatGPT, 1536×1024, transparente)

> Create a sprite sheet for a cozy mobile game UI, in exactly the same painted 3D cartoon style, warm palette and soft top-left light as the attached references. Transparent background, no text, no numbers, no characters. Five separate objects in a clean grid, not touching, with wide empty margins, each readable at 30 pixels: bold simple shapes, thick forms, clean dark-brown edges.
> 1) A round medallion ring of warm honey-brown carved wood with a thin gold inner rim, seen from the front; the center is a completely transparent hole.
> 2) The same ring, identical outline and size, in warm polished gold with a cream inner rim; the center is a completely transparent hole.
> 3) A chubby carpenter's hammer with a short wooden handle and a rounded dark iron head, tilted 35 degrees with the head at the upper left, matching the hammer in the reference of the gaucho.
> 4) One short thick wooden plank seen from the front, slightly taller than wide, honey-colored, softly rounded corners, one small round nail at the top center and one at the bottom center.
> 5) A small plump gaucho leather saddlebag, reddish brown, with one flap, a silver buckle and a hint of woven red-and-cream textile.

**Prompt 3: obras compactas y luces** (ChatGPT, 1536×1024, transparente). Referencias: `app/public/a/estancia/a1_casa1.webp`, `a1_hamaca1.webp`, `racha_sol.webp`, `racha_estrella.webp` y `ui_energia.webp`.

> Create a sprite sheet for a cozy mobile game UI, in exactly the same painted 3D cartoon style, warm palette and soft top-left light as the attached references. Transparent background, no text, no numbers, no characters, no cast shadow on the ground. Four separate objects in a clean grid, not touching, with wide empty margins.
> 1) A compact icon of the ranch house in the first reference: same terracotta tile roof, cream walls and wooden door, but squeezed to fit inside a circle (about as tall as wide), with a shorter facade, fewer and bigger details, no garden. It must be recognizable at 60 pixels.
> 2) A compact icon of the hammock in the second reference, redrawn to fit inside a circle: short posts, a deep red-and-cream woven curve, thick shapes. Recognizable at 60 pixels.
> 3) A golden sunburst: soft rounded rays of two alternating lengths around an empty center, warm amber and honey gold only (no green, no white halo), fading gently at the tips.
> 4) One chunky solid four-point sparkle of polished warm gold with a pale cream core and a thin darker gold edge, readable at 16 pixels over a bright blue sky.

**Prueba para aceptarlo:** achicalo a 30 px y miralo sobre el cielo celeste. Si no se reconoce, se repite. Los dos marcos y los dos aros tienen que coincidir al píxel, porque uno se funde en el otro.

### 12. Qué cambia en la app cuando se apruebe

- **`Home.tsx`**
  - `ProgressBar` se reescribe con los seis estados. Se van `label`, `pbar__plus`, `pbar__start` y el `useTween` de la barra (y `useTween`, si queda sin uso).
  - `fly` recibe el zócalo como destino y dura 460.
  - `tick` guarda a los 460 y pliega de 200 a 460. `leaving` y `counting` pasan de uno solo a un conjunto, para permitir varios seguidos.
  - `home3__area` pierde «Área N ·», queda con los puntos y baja a `safe-top + 142px`.
  - La barra siempre se puede tocar, salvo en `all`: hace falta un `onAskBar` que llame a `say(...)`.
- **`App.tsx`:** con `r.full`, «¡Yujuuu!» pasa a los 820 ms del guardado (dura 1.180) y `setTalk('thanks')` de 1.400 a 1.840, con adelanto por toque.
- **`FullTalk.tsx`:** ya no toca `full` al abrir, porque suena en el golpe. Usa `cheer`.
- **`sound.ts`:** `charge`, `hush`, `wave`, `burst`, `knock`. Los que llevan `i` y `n` necesitan un parámetro más en `sfx`. `tick` se va si nadie más lo usa.
- **`game/lines.ts` y `lines/ui.ts`:** situaciones `barra_falta` y `barra_hora`. Pasarlas por `voice.test.ts`.
- **`index.css`:** se reemplaza todo `.pbar*`, se suman los tokens del punto 4, `.home3__top` pasa a `z-index: 13` y el plegado de la tarjeta a 260 ms.
- **`JobThumb`:** no se toca; lo usan otras pantallas.
- **Sistema de diseño:** README y preview de `ProgressBar` (hoy dice riel crema, número adentro y «+10»), `bundle.css`, `tokens.json` y `tokens.css`.

### 13. Antes de entregar el mockup

- [ ] No hay ni una letra ni un número en la barra, en ningún estado ni en medio de una animación.
- [ ] Con capturas en gris se distinguen los cinco estados.
- [ ] N = 3 y N = 7 a 390 px: nada se pisa ni se corta.
- [ ] «3 seguidos» enciende tres zócalos distintos y la energía no retrocede.
- [ ] Un hábito termina a los 1.000 ms o antes; la barra llena, a los 2.300.
- [ ] Un toque durante la ola lleva a `ready` sin perder el sonido final.
- [ ] El medallón terminado no toca el engranaje.
- [ ] Movimiento reducido funciona desde el control y desde el sistema.
