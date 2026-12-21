# Gauchito — Encargos

Nov 1, 2026
## Qué cambia y por qué

Los encargos son muchos y chicos, en dos tandas: **4 diarios** que se renuevan cada noche y **6 semanales en escalones** que se renuevan cada lunes. Viven en su propio tab, «Encargos», y por ahora pagan solo herraduras, más cuanto más cuestan.

El problema que resuelven: cuando la barra se llena y Paucho se va a trabajar, cada hábito extra da 5 herraduras y nada más. El día pierde la sensación de avanzar justo cuando el jugador sigue haciendo cosas. Finch tiene el mismo hueco y lo llena con sus Daily Quests y Special Quests: siempre hay una barrita a punto de completarse.

Por eso, a diferencia de la versión anterior de este doc (3 encargos por semana):

- Cada hábito, también después de la barra llena, mueve al menos una barrita.
- Al menos 2 de los 4 diarios solo avanzan con Paucho trabajando.
- Los semanales son escalones (5 → 12 → 20 → 30 hábitos): al cumplir uno aparece el siguiente, así siempre hay algo cerca.

## Cómo funciona

|  | Diarios | Semanales |
| --- | --- | --- |
| Cuántos | 4 | 6 líneas, cada una con 2 a 4 escalones |
| Se renuevan | A medianoche (Madrid) | El lunes a medianoche |
| Qué piden | Cosas de hoy: el mate, la barra, hábitos después de la barra | Sumas de la semana: hábitos, mates, obras, compras |
| Cuenta regresiva | «Se renuevan en 7 h» | «Quedan 4 días» |
| Herraduras | 5 a 15 cada uno | 10 a 25 por escalón, más en los altos |

1. **El progreso cuenta solo.** Sale de lo que el juego ya guarda (hábitos por día, `mates`, obras vistas, compras). No hay que aceptar nada.
2. **Cobrar es el momento lindo.** Un encargo cumplido muestra «¡Cobrar!» en el tab; al tocarlo, las herraduras vuelan al contador. Paucho avisa en el campo («¡Encargo cumplido! Pasá a cobrar») y el tab muestra un globito con cuántos hay para cobrar, como el «1» de Finch.
3. **Nada se pierde.** Lo cumplido y no cobrado se cobra solo al renovarse la tanda, con un «Te guardé esto» de Paucho. Lo no cumplido se va sin castigo.
4. **Escalones.** Al cobrar un escalón semanal, la misma línea pasa al siguiente (5 → 12 hábitos), con la barrita ya llena hasta donde ibas.
5. **El día 0 no tiene encargos.** El tab se abre el día 1, con la primera tanda, después de ver la casa terminada.

## Encargos diarios

Cada día tiene 4 lugares fijos, para que haya uno al abrir la app, uno en el medio y dos después de la barra llena:

| Lugar | Para qué | Herraduras | Ejemplos |
| --- | --- | --- | --- |
| 1. Arranque | Se cumple con lo primero que hacés | 5 | Cebar el mate · Hacer tu primer hábito |
| 2. La barra | El centro del día | 10 | Llenar la barra · Ver la obra terminada |
| 3. Con Paucho trabajando | Que los hábitos extra sigan contando | 10 o 15 | Hacer 1 hábito con Paucho trabajando (10) · Hacer 2 (15) |
| 4. Variado | Momentos, descubrir, la casita | 5 a 15 | Ver abajo |

El lugar 3 cuenta también mientras una obra terminada espera que la veas: lo que importa es que la barra del día ya se llenó. Pide como máximo los hábitos que te quedan en el plan de hoy; si no te queda ninguno, ese lugar toma un encargo del 4.

**Banco del lugar 4**

| Encargo | Familia | Herraduras | Solo si |
| --- | --- | --- | --- |
| Hacer un hábito «Al arrancar» antes del mediodía | Momento | 5 | Tiene hábitos al arrancar |
| Hacer un hábito «A la noche» | Momento | 10 | Tiene hábitos a la noche |
| Hacer un hábito de cada momento | Momento | 15 | Tiene en los 3 |
| Hacer todos los hábitos del plan de hoy | Volumen | 15 | El plan pide más que la barra |
| Hacer un hábito 2 veces | Volumen | 10 | Tiene uno de varias veces por día |
| Comprar algo en la casita | Casita | 10 | Le alcanzan las herraduras |
| Poner algo nuevo en el cuarto | Casita | 5 | Tiene algo sin poner |
| Probarle ropa a Paucho | Paucho | 5 | Tab Paucho abierto |
| Agregar un hábito para hoy | Descubrir | 10 | Una vez por semana como máximo |
| Ajustar el plan de un hábito (✏️) | Descubrir | 5 | Una vez en la vida |
| Pasar por la pestaña de Paucho | Descubrir | 5 | El día que se abre |

Los 4 se eligen al abrir el día (`actions.openDay`), sin repetir el lugar 4 del día anterior.

## Encargos semanales

Cada semana tiene 6 líneas. Tres van siempre (hábitos, mates, barras), dos rotan y la sexta es un especial cuando hay uno. Cada línea es una escalera: se ve un escalón a la vez, con puntitos que muestran cuántos quedan (●●○○).

| Línea | Escalones (jugador nuevo) | Herraduras por escalón | Va |
| --- | --- | --- | --- |
| Hábitos de la semana | 5 · 12 · 20 · 30 | 10 · 15 · 20 · 25 | Siempre |
| Mates con Paucho | 2 · 4 · 6 | 10 · 15 · 20 | Siempre |
| Barras llenas | 2 · 4 · 6 | 10 · 15 · 25 | Siempre (si quedan obras) |
| Hábitos con Paucho trabajando | 2 · 5 · 10 | 10 · 15 · 20 | Rota |
| Días con todo el plan hecho | 1 · 3 · 5 | 10 · 15 · 25 | Rota |
| Hábitos «A la noche» | 2 · 4 · 7 | 10 · 15 · 20 | Rota, si tiene |
| Días con un hábito de cada momento | 1 · 3 | 10 · 20 | Rota, si tiene en los 3 |
| Cosas para la casita | 1 · 3 · 5 | 10 · 15 · 20 | Rota |
| Obras vistas | 1 · 2 · 3 | 10 · 15 · 20 | Rota, si quedan obras |
| Especial: terminar {área} | 1 | 25 | Si le faltan 2 obras o menos |
| Especial: conocer al perro | 1 | 25 | Una vez, con la cucha en camino |

**Los números se ajustan.** Desde la semana 2, el escalón más alto de cada línea es un 110 % de lo que hiciste la semana anterior, y los demás se reparten por debajo. Con «Hoy no puedo», los días salteados no cuentan en contra.

**Topes:** ningún escalón pide 7 de 7 días (mates y barras llegan a 6), porque los días seguidos ya los cuenta la racha.

## Herraduras según la complejidad

Cinco niveles. El nivel lo pone lo que el encargo te pide hacer de más, no lo que tarda:

| Nivel | Qué pide | Herraduras | Ejemplos |
| --- | --- | --- | --- |
| Toque | Algo que ya ibas a hacer | 5 | Cebar el mate · Pasar por la pestaña de Paucho |
| Chico | Un hábito o una acción de más | 10 | Llenar la barra · Un hábito con Paucho trabajando |
| Medio | Un esfuerzo de más ese día | 15 | Dos hábitos con Paucho trabajando · Todo el plan de hoy |
| Grande | Un escalón alto de la semana | 20 | 20 hábitos en la semana · 6 mates |
| Especial | Algo que pasa una vez | 25 | Terminar un área · Conocer al perro |

**Las cuentas de una semana**, para un jugador que llena la barra 5 de 7 días y hace 1 o 2 hábitos extra:

| Fuente | Hoy | Con encargos |
| --- | --- | --- |
| Barras llenas (5 × 30) | 150 | 150 |
| Hábitos extra (8 × 5) | 40 | 40 |
| Área terminada | 50 | 50 |
| Encargos diarios | — | \~175 |
| Encargos semanales | — | \~190 |
| Total por semana | \~240 | \~605 |

Con estos números se gana unas 2,5 veces más. Hoy la casita y la ropa suman unas 4.600 herraduras: sin encargos se compra todo en \~19 semanas; con encargos, en \~8.

Decidido (8/11): los números quedan así para tu prueba y que el simulador de 60 días mida la economía antes de un release. Si hace falta bajar, un solo multiplicador (`ENCARGO_SCALE`) baja todos los encargos juntos, sin tocar los precios ni la barra.

## El tab Encargos

**En la barra de abajo.** Hoy hay 5 tabs (Áreas · Aventuras · Inicio · Paucho · Casita). Decidido (8/11): va la opción A.

| Opción | Barra | A favor | En contra |
| --- | --- | --- | --- |
| A (elegida) | Mapa · Encargos · Inicio · Paucho · Casita | Sigue con 5; usa el tab Mapa (La estancia / Los viajes) que ya te gustó en los mockups M1–M2 y quedó aparcado justo para cuando hiciera falta lugar | Hay que construir el Mapa |
| B | Áreas · Aventuras · Encargos · Inicio · Paucho · Casita | No toca nada de lo que hay | 6 tabs en 390 pt: el elegido más ancho deja los otros en \~58 pt, justo arriba de los 44 mínimos, e Inicio deja de estar en el medio |

En las dos, Encargos queda al lado de Inicio, se abre el día 1 con su propia ceremonia de desbloqueo, y su ícono lleva un globito con cuántos hay para cobrar. Antes de abrirse, `LockedTab` hace que Paucho diga «Mañana te anoto unos encargos».

**La pantalla, de arriba abajo:**

1. Paucho chiquito con la libreta (poses de `Libreta.tsx`) y un globo con una línea del momento: «Hoy anoté cuatro cositas», «¡Tenés dos para cobrar!».
2. **Del día** · «Se renuevan en 7 h». Las 4 tarjetas en una línea de tiempo vertical, como Finch.
3. **De la semana** · «Quedan 4 días». Las 6 líneas, cada una con su escalón actual, los puntitos de escalones y la barrita.

**Cada tarjeta** (componente nuevo `EncargoCard`, con `Card`, `ProgressBar`, `Chip` y `Button` del design system): ícono a la izquierda, el encargo, la barrita «3 / 5» y un chip de herraduras. Cumplida, el chip se vuelve el botón «¡Cobrar!» (el único primario de la tarjeta). Cobrada, queda tildada y más clara, y baja al final de su sección.

**Los festejos:**

- **Al cumplir uno** (en Home): Paucho, en el campo, «¡Encargo cumplido!», «¡Uno menos en la libreta!» o «¡Eso estaba anotado!». El globito del tab salta. Si ese toque también llenó la barra, espera a que termine `FullTalk`.
- **Al cobrar** (en el tab): las herraduras vuelan de la tarjeta al contador, con el sonido de herraduras que ya existe.

El lunes no hay ceremonia aparte: la semana nueva ya está en el tab, y Paucho la menciona en el globo.

## Reglas

1. **Cada hábito mueve algo.** Siempre hay al menos una barrita que avanza, también con Paucho trabajando.
2. **Nunca castiga.** Lo no cumplido se va sin rojo y sin mencionarlo; lo cumplido sin cobrar se cobra solo.
3. **Nada fuera de la app.** Los encargos miden hábitos, mates, obras y la casita; nunca tu vida, tu familia ni tu salud.
4. **Bienestar, no rendimiento.** Ningún encargo pide más hábitos de los que tu plan tiene, ni 7 de 7 días.
5. **No compite con la racha.** Los días seguidos son de la racha; los encargos cuentan totales.
6. **Habla Paucho, en voseo.** Los encargos están escritos como notas suyas; lo que se repite tiene 3 variantes.
7. **No pisa ceremonias.** Un encargo cumplido espera detrás de lo que esté pasando en Home.
8. **Solo herraduras**, por ahora: ni energía ni tiempo de obra.

## La primera semana

La primera semana va del día 1 al 7 y sus encargos están escritos a mano: acompañan lo que se abre cada día (la casita, el tab Paucho, el perro) en vez de salir del banco. Desde la semana 2 se alinea con el lunes.

**Diarios, día por día** (herraduras entre paréntesis):

| Día | Arranque | La barra | Con Paucho trabajando | Variado |
| --- | --- | --- | --- | --- |
| 1 | Cebar el mate (5) | Ver la casa terminada (10) | 1 hábito (10) | Elegirle la cama a Paucho (5) |
| 2 | Cebar el mate (5) | Llenar la barra (10) | 1 hábito (10) | Agregar un hábito para hoy (10) |
| 3 | Hacer tu primer hábito (5) | Terminar El rancho de Paucho (10) | 1 hábito (10) | Pasar por la pestaña de Paucho (5) |
| 4 | Cebar el mate (5) | Llenar la barra (10) | 2 hábitos (15) | Ajustar el plan de un hábito con ✏️ (5) |
| 5 | Cebar el mate (5) | Ver la cucha terminada (10) | 1 hábito (10) | Hacer un hábito «A la noche» (10) |
| 6 | Hacer tu primer hábito (5) | Llenar la barra (10) | 2 hábitos (15) | Comprar algo en la casita (10) |
| 7 | Cebar el mate (5) | Llenar la barra (10) | 1 hábito (10) | Hacer todos los hábitos del plan (15) |

Si un día la obra o el tab todavía no llegó (por ejemplo, la cucha el día 5), ese lugar pasa a «Llenar la barra» o toma otro del banco.

**Semanales, días 1 a 7:**

| Línea | Escalones | Herraduras |
| --- | --- | --- |
| Hábitos de la semana | 5 · 12 · 20 · 30 | 10 · 15 · 20 · 25 |
| Mates con Paucho | 2 · 4 · 6 | 10 · 15 · 20 |
| Barras llenas | 2 · 4 · 6 | 10 · 15 · 25 |
| Hábitos con Paucho trabajando | 2 · 5 · 10 | 10 · 15 · 20 |
| Cosas para la casita (la cama cuenta) | 1 · 3 · 5 | 10 · 15 · 20 |
| Especial: conocer al perro | 1 | 25 |

**Cómo se siente un día** (día 4, plan de 5 hábitos, la barra pide 3):

- Cebás el mate: se cumple «Arranque» y sube «Mates con Paucho».
- Hábitos 1 a 3: la barra se llena, se cumple «Llenar la barra», sube «Barras llenas» y cada uno empuja «Hábitos de la semana».
- Hábitos 4 y 5, con Paucho trabajando: antes eran solo +5 cada uno. Ahora cumplen «2 hábitos con Paucho trabajando» y suben la línea semanal del mismo nombre.

Ese día deja 4 cobros diarios y 2 o 3 escalones semanales: unas 80 herraduras, casi tres barras llenas.

## Implementación

- **Contenido** en `content.ts`: `DAILY_ENCARGOS` (por lugar 1–4), `WEEKLY_LINES` (escalones y herraduras), `FIRST_WEEK` (la tabla de arriba). Niveles en `encargos.ts`: `ENCARGO_COINS = { toque: 5, chico: 10, medio: 15, grande: 20, especial: 25 }`, `ENCARGO_SCALE = 1`.
- **Guardado** en `gauchito.v2`: `encargos: { day, daily: [{ id, target }], week: { start, lines: [{ id, step }] }, paid: string[] }`. Solo qué se pidió y qué se cobró; el progreso se calcula de lo que ya existe, así nunca se desincroniza.
- **Cuándo:** `actions.openDay` arma los diarios y, el lunes, la semana; antes cobra solo lo cumplido sin cobrar. `actions.cobrar(id)` paga y sube el escalón.
- **UI:** pantalla `screens/Encargos.tsx`, componente `EncargoCard`, tab nuevo en `TabBar` con su desbloqueo del día 1. `EncargoCard` y el ícono del tab entran al design system en la misma tarea.
- **Tests:** en `rules.test.ts`, que cada hábito con la barra llena mueva al menos un encargo, que ninguno pida 7 de 7 ni más que el plan, y que lo no cobrado se cobre al renovar. En `simulation.test.ts`: herraduras por semana y semanas hasta comprar toda la casita, con rangos a acordar.
- **Menú de prueba:** «Cumplir todos los encargos» y «Pasar a mañana / al lunes».
- **Arte:** íconos para cada familia (mate, barra, martillo, luna, casita, perro…) y el del tab. Mientras no lleguen, emoji como stand-in, como el termo.

## Decidido (8/11)

- **Barra:** opción A, 5 tabs: Mapa · Encargos · Inicio · Paucho · Casita. El Mapa (Áreas + Aventuras, mockups M1–M2 en `design/mockups/ronda2/`) entra en el mismo trabajo.
- **Herraduras:** quedan como están para la prueba (\~2,5× lo de hoy); `ENCARGO_SCALE` queda en 1.
- **Cobrar:** a mano, con «¡Cobrar!», como Finch.
- **Premio por los 4 diarios:** no va.
