# Gauchito — Estándares de calidad (borrador)

Oct 30, 2026
## Para qué sirve

Esta es la vara contra la que se mide cada pantalla, ceremonia y cambio de Gauchito antes de que llegue a tu iPhone. Junta en un lugar las reglas que ya decidiste (hoy repartidas en CLAUDE.md y en notas) y las separa en lo que se mide solo y lo que necesita criterio.

Se usa en tres niveles:

1. **Chequeos automáticos:** corren en `npm run verify` y frenan el deploy si algo no pasa.
2. **Juez:** un agente que no construyó la pantalla mira capturas y videos, los compara con estos estándares y con la biblioteca de referencias, y devuelve lo que no llega.
3. **Vos:** aprobás o rechazás en la galería de revisión. Cada rechazo con su motivo se convierte en una regla nueva acá.

Cada regla lleva un ID (por ejemplo V-3) para que el juez y los chequeos la citen.

## Principios

Gauchito tiene que sentirse como un juego top de las tiendas, no como una app de hábitos con un dibujito. Estos cinco principios ordenan todo lo demás; ante una duda, gana el de arriba.

1. **Paucho es un compañero, no un sistema.** El jugador se cuida para que a Paucho le vaya bien, y Paucho se lo agradece. Nunca hay culpa, reto ni número frío.
2. **Todo logro tiene ceremonia.** Cada cosa buena (un hábito, la barra llena, una obra, un área) se celebra con anticipación, golpe y recompensa, a la altura de lo que vale.
3. **El mundo se ve y se mueve.** Un ambiente ilustrado y vivo (nubes, humo, gallinas) que llena la pantalla. Nada de pantallas de formulario.
4. **Corto y claro.** Una idea por pantalla, un botón principal, sesiones de 1 a 3 minutos.
5. **Calidad de referencia.** La vara es Royal Match en el meta y las ceremonias, y Finch en el cuidado diario y el vínculo. Si una pantalla no aguantaría estar al lado de ellos, no está lista.

## Paucho y la voz

Todo lo que el jugador lee lo dice Paucho, en voseo rioplatense, cálido y corto.

| ID | Regla | Cómo se mide |
| --- | --- | --- |
| V-1 | Paucho habla en primer plano (`PauchoTalk`, poses `mate_b*`) o en un globo sobre su cabeza en el campo. Nunca toasts, cajas de sistema ni texto flotando sobre la escena. Cuando habla de cerca, el Paucho del campo sale de escena. | Juez |
| V-2 | Voseo siempre: "tenés", "hacé", "dale". Nunca "tú", "puedes", "haz". | Automático (lista de formas de tuteo) |
| V-3 | Palabras de bienestar solamente. Prohibidas: ansiedad, tratar, curar, diagnóstico, síntoma, terapia. Ninguna pregunta sobre salud. Es una decisión legal. | Automático (lista negra) |
| V-4 | Cada línea de un momento repetido tiene al menos tres variantes. | Automático (conteo en el contenido) |
| V-5 | Una línea es una idea: hasta unas 90 letras por globo. | Automático |
| V-6 | Nunca culpa ni reto. Un día perdido se cuenta como "te extrañé", no como "perdiste". | Juez |
| V-7 | Paucho nombra al jugador por su nombre en los momentos importantes. | Juez |
| V-8 | Los botones dicen lo que el jugador responde ("¡Dale, Paucho!", "¡A ver!"), no comandos de sistema ("Continuar", "OK"). | Automático (lista de textos genéricos) + Juez |

## Arte y animación

Lo que se ve es ilustrado y del mismo estilo; lo que no tiene arte todavía se marca como provisorio y se pide. El juez debe actuar como experimentado director de arte, y además usar nuestra biblioteca para ayudar a la toma de decisiones. El juez puede pedir todo lo que necesite y lo crearemos con AI, debe incluir el/los prompt para compartir y las referencias.

| ID | Regla | Cómo se mide |
| --- | --- | --- |
| A-1 | Nada de ornamentos dibujados con CSS, SVG o emoji donde hace falta una ilustración (carteles, trofeos, insignias, efectos). Si falta arte, se escribe el brief y se te pide. | Juez |
| A-2 | Un provisorio está marcado en el código y tiene su pedido de arte abierto. | Automático (marca `stand-in` + lista de pedidos) |
| A-3 | Todo lo que se mueve tiene su "plano limpio" (la escena sin eso) y la pieza sola sobre fondo transparente. | Juez |
| A-4 | Las poses de un mismo personaje están alineadas al píxel: cambiar de pose no hace saltar la figura. | Automático (comparación de bordes entre poses) |
| A-5 | Sin halos ni bordes sucios en los recortes. | Automático (alfa en los bordes) + Juez |
| A-6 | Mismo estilo que el resto: trazo, paleta y luz del arte de Área 1. | Juez |
| A-7 | La escena nunca está quieta: al menos dos cosas se mueven en reposo (nubes, árboles, humo, animales). | Juez (video) |
| A-8 | Paucho siempre está haciendo algo acorde al momento (cebando, trabajando, tirando maíz) y responde si lo tocás. | Juez |
| A-9 | Imágenes en webp, cada una por debajo de un tope de peso (a definir, por ejemplo 300 KB para escenas). | Automático |
| A-10 | La acción o escena principal nunca esta cubierta por UI. (Ejemplo: El gaucho o el perro tapados por los hábitos). Elementos pequeños como el icono de settings no molesta. | Juez |

## Ceremonias y feel

Toda recompensa sigue la misma forma, en golpes separados y nunca como un cartel quieto:

1. **Anticipación:** algo se carga, tiembla o brilla (la barra cuenta hasta arriba, la pila de materiales se sacude).
2. **Golpe:** el momento con sonido, háptica y movimiento juntos (la obra aparece, el confeti sale).
3. **Recompensa:** lo ganado viaja hasta donde se guarda (las herraduras vuelan de la mano de Paucho al contador).
4. **Paucho comenta:** de cerca, con su línea.
5. **Lo que sigue:** lo que se desbloqueó y la invitación a lo próximo, sin "Más tarde".

| ID | Regla | Cómo se mide |
| --- | --- | --- |
| C-1 | Las ceremonias respetan el orden: obra, comentario de Paucho, desbloqueo, invitación a la próxima. Nunca dos ceremonias encimadas. | Automático (Playwright recorre la secuencia) |
| C-2 | El tamaño de la ceremonia va con lo que vale: un hábito dura menos de 1 s, la barra llena unos 3 s, un área terminada es la más grande. Los tiempos exactos salen de la biblioteca de referencias. | Automático (duraciones medidas) + Juez |
| C-3 | Un toque adelanta la ceremonia al próximo golpe; nunca se pierde la recompensa por saltear. | Automático |
| C-4 | Cada golpe tiene su sonido y su háptica, y respetan los ajustes de Sonido y vibración. | Automático (eventos de sonido) + vos en el iPhone |
| C-5 | Todo botón responde al toque con sonido, háptica y un cambio visual en menos de 100 ms. | Automático |
| C-6 | Las animaciones usan curvas con rebote o desaceleración, nunca lineales, y corren a 60 fps en un iPhone 12. | Automático (fps en la traza) + Juez |

## Interfaz y layout

Toda la interfaz sale del [Gauchito Design System](https://claude.ai/artifact/AjubNPcvbjovmSoMKry4t3) y se mira primero a 390×844, en el iPhone instalado desde la pantalla de inicio. Si no podemos crear algun elemento con la calidad suficiente, el Juez puede hacer request de arte.

| ID | Regla | Cómo se mide |
| --- | --- | --- |
| U-1 | Solo tokens del sistema: ningún color, radio, sombra ni tipografía suelta fuera de `:root` en `index.css`. Un token nuevo se agrega en el código y en el sistema a la vez. | Automático (búsqueda de valores sueltos) |
| U-2 | Solo componentes del sistema (Button, HabitCard, Chip, ProgressBar, AreaDots, TabBar, PauchoTalk, FieldBubble, HabitPick, Modal, Card). Un botón armado a mano no pasa. | Automático + Juez |
| U-3 | A 390×844 nada se corta, se superpone ni se sale de pantalla, y nada queda tapado por la barra de pestañas o el notch. | Automático (Playwright mide cajas) |
| U-4 | Todo lo tocable mide al menos 44×44 pt. | Automático |
| U-5 | Un solo botón principal por pantalla. | Automático |
| U-6 | El área llena la pantalla de Inicio; arriba solo herraduras, ajustes y la barra; ningún texto flota sobre la escena. Las cartas de hábitos tienen tamaño Finch (3½ a la vista). | Captura comparada + Juez |
| U-7 | Listas y edición van en hojas que suben desde abajo (`Sheet`), no en pantallas nuevas. | Juez |
| U-8 | Contraste de texto AA como mínimo (4,5:1 en texto chico). | Automático |
| U-9 | Una pestaña bloqueada nunca es un candado mudo: Paucho dice qué falta y cuánto llevás. | Juez |

## Progresión y economía

El ritmo se mide con la simulación de jugadores de los tests: cualquier cambio de números tiene que dejar estos valores dentro de rango. Los rangos de abajo son una primera propuesta; los ajustamos cuando la simulación mida los valores actuales.

| ID | Medida (jugador constante, 3 hábitos por día) | Rango propuesto |
| --- | --- | --- |
| P-1 | Primera obra terminada y vista | día 1 o 2 |
| P-2 | Área 1 completa | días 3 a 5 |
| P-3 | Área 2 completa | días 7 a 12 |
| P-4 | Días sin nada nuevo (ni obra, ni compra posible, ni meta de racha) | 0 seguidos, como máximo 1 por semana |
| P-5 | Primera compra elegida del cuarto, después de la cama | día 2 o 3 |
| P-6 | Días de herraduras para un termo (`TERMO_PRICE`) | 2 a 4 |
| P-7 | Jugador mínimo (1 hábito por día): sigue avanzando, aunque más lento | al menos una obra por semana |
| P-8 | Jugador que vuelve después de una semana | sin castigo: Paucho lo recibe y la primera barra se llena el mismo día |

Invariantes que nunca se rompen: herraduras nunca negativas, la racha nunca salta más de un día, ninguna obra se pierde ni se cuenta dos veces, el save siempre carga.

## Técnica

La app abre rápido, no pierde progreso y avisa cuando algo falla.

| ID | Regla | Cómo se mide |
| --- | --- | --- |
| T-1 | `npm run verify` pasa (tipos, lint, tests, build) antes de cualquier publicación. | Automático (puerta del deploy) |
| T-2 | Inicio usable en menos de 2 s en un iPhone 12 con 4G. | Automático (Playwright con red y CPU limitadas) |
| T-3 | Tope de peso del bundle de JS (a definir sobre el actual, por ejemplo +10 %). | Automático |
| T-4 | Un save viejo siempre carga: los saves de prueba de versiones anteriores pasan sin perder nada. | Automático |
| T-5 | Ningún error en la consola durante los recorridos de prueba. | Automático |
| T-6 | Los errores en el iPhone quedan en el registro de Ajustes con el estado del juego. | Automático |
| T-7 | Lo que depende del teléfono (push, háptica, música, instalación) pasa la checklist manual antes de cada release. | Vos |

## Cómo se verifica

Cada cambio pasa por cuatro filtros en orden, y solo llega a vos lo que pasó los tres primeros.

1. **Construcción:** quien hace el cambio corre `npm run verify` y los recorridos de captura antes de decir "listo".
2. **Chequeos automáticos:** las reglas marcadas "Automático" (V-2 a V-5, A-2, A-4, A-9, C-1, C-3, C-5, U-1, U-3 a U-5, U-8, P-1 a P-8, T-1 a T-6). Si una falla, no se publica.
3. **Juez:** un agente aparte revisa las reglas marcadas "Juez" sobre capturas y videos, contra la biblioteca de referencias. Devuelve una nota por pantalla citando el ID de cada regla que no se cumple; lo que no pasa vuelve a construcción.
4. **Vos:** en la galería de revisión aprobás o rechazás cada pantalla con un comentario. Las aprobadas pasan a la biblioteca como "así sí"; las rechazadas, como "así no" con su motivo, y el motivo se escribe acá como regla nueva.

Los chequeos automáticos se construyen en etapas: primero los de texto y tokens (V-2, V-3, U-1), después los de layout con Playwright y por último los de rendimiento.

## Preguntas abiertas

- [ ] ¿Los cinco principios están en el orden correcto? Ante un conflicto, gana el de arriba.
- [ ] ¿Los rangos de ritmo (P-1 a P-8) se parecen a lo que querés que viva un jugador en su primera semana? Lo ajustaremos más adelante.
- [ ] ¿Qué iPhone usamos como piso para rendimiento (C-6, T-2)? iphone 12
- [ ] ¿Hay reglas tuyas que faltan? Pensalo como: "esto lo rechacé alguna vez porque…". De momento nada más.
- [ ] ¿Qué parte de esto vale para todas las apps y juegos futuros, y qué es solo de Gauchito? La parte general se separa como estándar del estudio. Todo lo que sea específico de la app y su estructura (ejemplo: si no tenemos un main character, ninguna de las reglas del gauchito en primer plano deberían aplicar.)
