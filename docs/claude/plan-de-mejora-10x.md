# Gauchito — Análisis y plan de mejora 10×

Nov 14, 2026 
## Resumen

Gauchito tiene diez días muy buenos y después se queda sin juego, sin memoria y sin forma de llegar a más de un teléfono. La oportunidad es real: Finch está solo en inglés y cobra en dólares en Argentina. Pero el negocio no cierra en Argentina sola, y la monetización no es lo que hay que resolver primero.

El salto de diez veces sale de cinco apuestas, en este orden:

1. **Que no se termine.** Una salida diaria de Paucho con un recuerdo para coleccionar lleva el contenido de 10 días a varios meses, al costo de arte de una sola área.
2. **Que te conozca.** Un toque por día para contarle cómo venís, memoria de lo que le dijiste y cientos de frases en vez de seis.
3. **Que la primera sesión pague.** La casita se construye antes de cerrar la app, no ocho horas después.
4. **Que se comparta.** La racha de a dos por WhatsApp y las tarjetas son el único crecimiento posible sin presupuesto: una instalación vale USD 0,30 a 0,70 y comprarla cuesta más.
5. **Que se pueda medir y publicar.** Analítica, avisos en hora local, guardado en la nube y Capacitor para las tiendas, con Android primero.

En monetización recomiendo «cuidarte es gratis, mimar a Paucho se paga»: una suscripción barata (USD 2,49 a 2,99 al mes) como base, un pase chico por evento como compra de entrada, y anuncios elegidos y marcas recién con escala. Con 10 mil usuarios activos eso da USD 300 a 2.000 por mes; hacen falta 50 a 100 mil, y otros países, para vivir de esto.

Trabajaron siete agentes: seis de auditoría e investigación y uno que criticó el borrador. Nada se implementó ni se tocó en el repositorio.

## Diagnóstico: qué hay hoy

Los primeros 10 días de Gauchito 2 están bien hechos; después del día 10 no queda juego, y la base técnica todavía sirve a un solo teléfono. Lo que sigue salió de leer el código de la rama `areas`, correr la simulación (82 de 82 tests pasan) y mirar unas 60 pantallas y 110 piezas de arte. Las animaciones se juzgaron por código y cuadros, sin correr la app.

### Lo que ya es mejor que Finch (y hay que cuidar)

- **El mate de la mañana como racha.** Es táctil, propio y cultural. Es lo mejor de la app.
- **Un mundo que se ve crecer.** La obra y su revelación (el meta de Royal Match) rinden más que las aventuras abstractas de Finch.
- **Paucho habla de cerca,** no en cajas de sistema.
- **La racha es amable:** «Hoy no puedo», el termo automático y recalentar con 3 hábitos en vez de pagar.
- **El plan de cada hábito** (veces, días, momento) es sólido, y los encargos calculan su avance desde el estado, sin poder desfasarse.
- **Vida de ambiente por encima del promedio indie:** nubes, árboles, fogón, gallinas, veleta.

### Lo que frena, por impacto en retención

| # | Problema | Evidencia | Pega en |
| --- | --- | --- | --- |
| 1 | **Precipicio de contenido en el día 10.** Hay 10 trabajos (9 obras y 1 viaje). Después la barra dice «¡Todo listo!» para siempre. | `journey.ts:281-286`, `Home.tsx:163-166`, `Reveal.tsx:115`; la simulación da 44 de 46 días sin nada nuevo entre el 14 y el 59 | D14, D30 |
| 2 | **Las notificaciones sirven a un teléfono, en hora de Madrid.** El aviso de «obra lista» no está desplegado. Las 9:00 de Madrid son las 4 o 5 de la mañana en Buenos Aires. | `push.ts:76`, `reminder.yml` | D1, D7 |
| 3 | **Sin cuenta ni guardado en la nube.** Cambiar de teléfono o reinstalar borra la racha y el rancho. | `store.ts:129,203-210` | D30+ |
| 4 | **Paucho no tiene memoria ni escucha.** Lo que contás en el cuestionario no se vuelve a leer. Tocarlo da un salto sin frase. Hay 6 frases de festejo de hábito. No hay ánimo del día, reflexión ni respiración. | `store.ts:45`, `App.tsx:30,265-268` | D7, D30 |
| 5 | **La economía se inunda.** La simulación no cuenta los encargos. Con ellos el ingreso real ronda 800 herraduras por semana (estimación) y todo lo no premium se compra hacia el día 23–28. | `simulation.test.ts`, `encargos.ts`, `room.ts:38-55` | D14, D30 |
| 6 | **La primera sesión no paga.** Son 15 pantallas y la primera obra aparece 8 horas después. | `Onboarding.tsx:16`, `journey.ts:303` | D1 |
| 7 | **Arte provisorio justo en el día 7.** Área 3 son carteles de madera y 4 de 6 prendas no se ven puestas. | `journey.ts:215-233`, `shop.ts:43-46` | D7 |
| 8 | **Cero superficie social.** No hay compartir, amigos ni tarjetas. | no existe código de compartir | crecimiento |
| 9 | **La racha mide abrir la app,** no cuidarse: alcanza con cebar el mate. Sus metas pagan herraduras que no tienen en qué gastarse. | `store.ts:348-353,360` | D30 |
| 10 | **Texto de avisos pobre.** Dos saludos por franja; el de la noche dice «¡Día completo!» aunque no hayas hecho nada. Tres avisos por día para siempre. | `sw.js:77-80` | bajas de avisos |

Un punto aparte: la pantalla «Armando tus metas» muestra reseñas de 5 estrellas inventadas que elogian «aventuras» e «historias» que este build no tiene (`PlanScreens.tsx:12-19`). En una tienda es un riesgo de revisión y de confianza; hay que sacarlas antes de publicar.

### Arte y animación

- **Conviven dos Pauchos.** El del artista (`g_*`, sombrero chico, sombreado plano) y el de ChatGPT (`mate_*`, ala ancha, textura de fieltro) aparecen en la misma ceremonia.
- **La primera pantalla tiene cicatrices de recorte.** En `area1_scene_0.webp` quedaron placas verdes sobre los troncos y un hueco gris en las sierras.
- **Cuatro dialectos de íconos** (dorado metálico, mate suave, pintado, recortes del cuarto con pared y piso) y piezas fuera de modelo: `nav_rancho.webp` es un granero rojo norteamericano.
- **La escena desperdicia pantalla.** Paucho ocupa cerca del 19 % del ancho en Inicio y la mitad inferior es tierra naranja lisa. Sus expresiones no se leen.
- **Paucho es un títere de diapositivas.** Martilla con 3 poses, respira escalando el bitmap, habla alternando 2 imágenes cada 130 ms sin relación con el texto, y nunca camina: se teletransporta. El archivo Rive quedó prácticamente sin uso.
- **Siempre está contento.** En el estilo actual hay 5 emociones; faltan sueño, preocupación, orgullo, cansancio, «te extrañé».
- **Todo rebota igual** (una misma curva usada 22 veces) y el dorado se usa para todo, así que ni el festejo ni el premio se sienten especiales.
- **El sonido sintetizado es lo que más barato suena** de la app.
- **La barra llena cobra peaje.** Cinco tiempos con texto y dos toques, todos los días.

### Técnica

- **Peso bien, memoria a medir.** 313 imágenes en 12,5 MB y 397 KB de JS. Pero las escenas de 1024×1536 ocupan unos 6 MB cada una ya decodificadas, y hay 163 reglas de animación: hay que medir en un Android barato.
- **El reloj es el del teléfono.** Adelantarlo saltea las 8 horas y fabrica racha. Importa cuando la economía valga plata.
- **No hay analítica.** Hoy no se puede saber dónde se va la gente; todo este plan es a ciegas hasta que la haya.

## Qué hacen los mejores

La tesis se sostiene: Finch dejó Latinoamérica casi sin tocar. En las tiendas de Argentina, México y Brasil está solo en inglés; en Argentina cobra en dólares (USD 1,99 a 69,99, el mismo tope que en Estados Unidos) y tiene 436 calificaciones contra 776 mil en Estados Unidos ([App Store AR](https://apps.apple.com/ar/app/finch-self-care-pet/id1528595748), [App Store US](https://apps.apple.com/us/app/id1528595748)). Las cifras marcadas «est.» son estimaciones de terceros.

### Finch

- **Tamaño (est.):** unos 10 millones de usuarios activos al mes; retención D1 54 % y D7 37 %, por encima de Duolingo (51 / 35) y Royal Match (40 / 25) ([Deconstructor of Fun, 2026](https://www.deconstructoroffun.com/blog/x0hd2ssr80y5n7gv0w967pg7hwd7tl)).
- **Público (est.):** 75,8 % mujeres, sobre todo de 25 a 35 años; 61,8 % de las descargas en Estados Unidos y ningún país latinoamericano entre los cinco primeros ([FoxData, 2025](https://foxdata.com/en/blogs/finch-as-app-store-editors-choice-a-self-care-companion/)).
- **Eventos de temporada mensuales:** cada día jugado avanza un calendario que da muebles, ropa y una micromascota exclusiva. Cuenta días jugados, no días del calendario, y lo perdido se puede reclamar después ([ayuda de Finch](https://help.finchcare.com/hc/en-us/articles/37780438941965-Seasonal-Event-Overview)).
- **Generosidad a propósito:** los «Guardianes» pagan y con eso se sortea Plus gratis para quien no puede pagarlo ([ayuda de Finch](https://help.finchcare.com/hc/en-us/articles/38108014451725-Entering-the-Guardians-Raffle)).
- **Widget vivo:** muestra a la mascota de aventura o durmiendo.
- **La categoría promedio** retiene D1 27 %, D7 13–18 % y D30 3–9 % (est., [Adjust](https://www.adjust.com/blog/what-makes-a-good-retention-rate/)). Finch juega en otra liga porque apila sistemas, no por uno solo.

### Duolingo

| Palanca | Resultado medido | Fuente |
| --- | --- | --- |
| Poner el foco en retener a los usuarios actuales (CURR) | 5 veces más impacto en usuarios diarios que la siguiente métrica; usuarios diarios × 4,5 en cuatro años | [Jorge Mazal en Lenny's](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth) |
| Apuesta de racha (comprometerse a N días) | +14 % de retención al día 7 | [Duolingo](https://making.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals) |
| Animación al extender la racha | +1,7 % de retención al día 7 en usuarios nuevos | [Duolingo](https://blog.duolingo.com/how-duolingo-streak-builds-habit) |
| Separar la meta diaria de la racha | +3,3 % de retención al día 14 | [Duolingo](https://blog.duolingo.com/improving-the-streak) |
| Racha con un amigo | 22 % más probable completar el día (correlación) | [Duolingo](https://blog.duolingo.com/product-lessons-friend-streak/) |
| Widget de racha | La mitad de quienes lo usan tienen rachas de 6 meses o más (sin causalidad medida) | [Duolingo](https://blog.duolingo.com/widget-feature) |
| Evento «revivir la racha» | Volvieron 15,4 millones de personas | [carta Q2 2026](https://www.sec.gov/Archives/edgar/data/0001562088/000162828026053299/q2fy26duolingo6-30x26share.htm) |
| Personajes en Rive con bocas sincronizadas | 10 personajes en más de 40 idiomas | [Duolingo](https://blog.duolingo.com/world-character-visemes) |

Su ingreso del tercer trimestre de 2026 fue 87 % suscripción, 6,7 % anuncios y 2,2 % compras sueltas; pagan cerca del 8,6 % de los usuarios mensuales ([8-K Q3 2026](https://www.sec.gov/Archives/edgar/data/0001562088/000162828026069474/q3fy26duolingo9-30x26share.htm)).

### Otros casos que enseñan algo

| App | Dato | Lección |
| --- | --- | --- |
| [Focus Friend](https://www.revenuecat.com/blog/growth/bria-sullivan-focus-friend-launched-podcast-2026.md) | 1,4 millones de descargas en su primera semana (est.) | Sus usuarios rechazaron la suscripción y pidieron un pago único de por vida |
| [Preguntados (Etermax)](https://blog.google/products/admob/admob-helps-etermax-crack-global-games/) | Los anuncios fueron cerca de la mitad del ingreso | El éxito nacido en Argentina vivió de anuncios, no de suscripción |
| [Yana (México)](https://forbes.com.mx/la-tecnologia-va-al-rescate-de-la-salud-mental/) | Gratis unos cuatro años; entró a MXN 49 al mes | Primero un precio de entrada bajo |
| [Gossip Harbor](https://naavik.co/digest/gossip-harbors-meteoric-rise-in-merge/) | Superó a Travel Town en 2025 | La cadencia de eventos le gana al bucle central |
| [Pokémon Sleep](https://www.pocketgamer.biz/pokmon-sleep-surpasses-230m-in-three-years/) | USD 234,9 millones acumulados (est.) | El gasto llega con los eventos |
| [Betterfly (Chile)](https://yespress.io/betterfly) | Salió de Argentina y otros cuatro países en marzo de 2025 | El bienestar pagado por empresas no funciona en todos los mercados |
| Calm y Headspace | Ambas achicándose desde 2023 (est.) | La suscripción de meditación sola se estancó |

Sin datos confiables: la estrategia de adquisición de Finch (el mismo informe que le atribuye crecimiento orgánico estima más de USD 20 por instalación), y cifras por país de Duolingo en Latinoamérica.

## Las mejoras

Son 16 mejoras en seis frentes. Ninguna sola multiplica por diez: el salto sale de pasar de 10 días de contenido a un año, de un teléfono a las tiendas, y de un personaje que festeja a uno que te conoce. Cada una dice qué hay hoy, qué propongo, a quién se lo copiamos y por qué es superior.

### A. Un juego que no se termina

**1. La salida del día.**

- **Hoy:** tras la obra 10 la barra queda en «¡Todo listo!» y llenarla no hace nada.
- **Propuesta:** cuando no hay obra, o entre obras, la barra llena manda a Paucho a una salida corta (la pulpería, la laguna, el monte). Vuelve con un cuento de tres líneas y un recuerdo para un álbum: un bicho visto, una piedra, una receta. Las obras quedan como hitos grandes, más espaciados.
- **Referencia:** la aventura diaria de Finch, que trae un descubrimiento nuevo cada día.
- **Por qué es superior:** una obra necesita una escena ilustrada por etapa; una salida necesita un texto y un ícono. Con 150 recuerdos hay cinco meses de novedad diaria al costo de una sola área, y la barra vuelve a tener sentido todos los días.

**2. Eventos de temporada: cuatro al año primero, mensuales cuando rindan.**

- **Hoy:** no hay nada con fecha; el día 40 es igual al 20.
- **Propuesta:** un calendario de 20 casilleros que avanza con cada día jugado y da un animalito exclusivo, dos prendas y tres cosas para el cuarto, sobre el calendario argentino (ver Cultura). Lo no reclamado se puede buscar después.
- **Referencia:** los eventos mensuales de Finch; Gossip Harbor le ganó a Travel Town por cadencia de eventos.
- **Por qué es superior:** da un motivo para volver este mes y no el que viene, es el contenido más barato por día de retención (6 piezas de arte al mes) y es donde después se apoya la monetización.

**3. Animalitos para juntar.**

- **Hoy:** hay un perro y un gato; nada se colecciona.
- **Propuesta:** el carpincho, el hornero, el ñandú, la mulita y demás llegan por eventos, salidas y amistad; viven en el área y uno acompaña a Paucho.
- **Referencia:** las micromascotas de Finch; el carpincho como meme nacional.
- **Por qué es superior:** es la colección con más carga afectiva y la más compartible, y cada animal es un sprite chico, no una escena.

**4. Economía con algo que desear.**

- **Hoy:** la simulación ignora los encargos; con ellos sobran unas 4.000 herraduras al día 60 (estimación) y el termo cuesta medio día de ingreso.
- **Propuesta:** sumar los encargos a la simulación y volver a poner precios; agregar gastos que se repiten: elegir entre tres estilos de cada obra, cosas de evento, mimos para los animalitos.
- **Referencia:** las tres opciones por tarea de Homescapes.
- **Por qué es superior:** una moneda que sobra deja de premiar. Y sin escasez medida no se puede vender nada después.

### B. Un Paucho que te conoce

**5. «¿Cómo viene el día?»**

- **Hoy:** el jugador solo escribe dos nombres en toda la app.
- **Propuesta:** un toque por día sobre cinco mates (de «helado» a «espumoso») y, a la noche, una línea opcional: «lo mejor de hoy». Paucho responde según lo elegido. Siempre en lenguaje de bienestar, sin síntomas ni diagnósticos.
- **Referencia:** el registro de ánimo y las reflexiones de Finch.
- **Por qué es superior:** convierte un contador de hábitos en una relación, y genera lo que alimenta la mejora 6.

**6. Memoria y más voz.**

- **Hoy:** lo que contás en el cuestionario no se vuelve a usar; hay 6 frases de festejo y tocarlo no dice nada.
- **Propuesta:** Paucho nombra tus hábitos, recuerda tu meta y te devuelve lo que anotaste («hace una semana me dijiste que lo mejor fue la merienda con tu vieja»). Entre 300 y 500 líneas escritas en tanda, por situación, y estados bajos: con sueño, con frío, cansado de la obra. Los estados bajos hablan de su día, nunca de tu ausencia.
- **Referencia:** Duo cambia de ánimo según lo que hacés; el pajarito de Finch se duerme.
- **Por qué es superior:** si siempre está contento, su alegría no vale. Y es texto: no pide arte nuevo salvo cuatro o cinco poses.

**7. Un minuto de calma con el mate.**

- **Hoy:** quien elige «quiero sentirme más tranquilo» recibe dos hábitos y nada más.
- **Propuesta:** respirar al ritmo del vapor del mate, y dos o tres ejercicios de un minuto dentro de la app, que cuentan como hábito.
- **Referencia:** las respiraciones y los primeros auxilios de Finch.
- **Por qué es superior:** hoy la app solo anota lo que hacés afuera; esto le da valor en el momento, para un público donde el 49 % dice vivir con estrés.

### C. La racha, más lejos

**8. Dejar la racha fácil y sumarle capas.** La auditoría criticó que alcance con cebar el mate. No lo cambiaría: Duolingo ganó 3,3 % de retención al día 14 justamente por separar la racha de la meta diaria.

- **Hoy:** las metas de racha pagan herraduras y un termo; no hay widget ni aviso de «se te enfría».
- **Propuesta:** widget con Paucho y el mate (humeante si ya lo cebaste, frío si falta), un aviso a la noche solo si falta, las recompensas de 14, 30, 50 y 100 días que ya están pensadas, y una «semana redonda» aparte para quien hizo hábitos los siete días.
- **Referencia:** el widget y el aviso de racha en riesgo de Duolingo.
- **Por qué es superior:** el widget es el único recordatorio que no se puede silenciar y, además, es la función nativa que pide Apple.

**9. Racha de a dos por WhatsApp.**

- **Hoy:** nada se comparte.
- **Propuesta:** «cebame un mate»: un enlace que arranca una racha con otra persona; cada uno ve si el otro ya cebó y puede mandarle uno.
- **Referencia:** las rachas con amigos de Duolingo (22 % más de días completos, correlación) y las «buenas vibras» de Finch.
- **Por qué es superior:** es el único canal de crecimiento que cuesta cero y mejora la retención a la vez. Compartir un mate ya es el gesto social argentino.

**10. Tarjetas para compartir.**

- **Hoy:** el área terminada y la meta de racha se festejan y desaparecen.
- **Propuesta:** una imagen lista para estados e historias en cada meta de racha, área terminada y animalito nuevo.
- **Referencia:** las tarjetas de hitos de Duolingo.
- **Por qué es superior:** Finch creció con videos de sus usuarios; hoy Gauchito no les da nada que mostrar.

### D. La primera sesión

**11. Que la casa se construya antes de cerrar la app.**

- **Hoy:** 15 pantallas, y la primera obra aparece 8 horas después.
- **Propuesta:** el mate, tu nombre y tres hábitos; con el primero hecho, Paucho levanta la casita ahí mismo. El cuestionario pasa al día 2, como charla con Paucho. Los tiempos de obra suben de a poco (inmediata, 2 horas, 4 horas, 8 horas). Fuera las reseñas inventadas y el cargador de 4,5 segundos.
- **Referencia:** Royal Match y Homescapes hacen la primera renovación en los primeros dos minutos.
- **Por qué es superior:** la retención del día 1 se decide por lo que viste en la sesión 1, y hoy lo mejor de la app (la revelación) no entra en ella. Una obra de 2 horas da además una segunda visita el mismo día.

### E. Arte y animación

**12. Un solo Paucho, un solo estilo.**

- **Hoy:** dos Pauchos, cuatro familias de íconos, cicatrices en la primera escena, un granero norteamericano.
- **Propuesta:** fijar el estilo de fieltro, rehacer en él las poses `g_*`, volver a pintar el plano limpio del Área 1 y generar todos los íconos en una sola hoja con la misma luz.
- **Referencia:** Duo es idéntico en cada superficie.
- **Por qué es superior:** al lado de Finch en la tienda, lo que delata no es la calidad de cada pieza sino la mezcla.

**13. La cámara más cerca.**

- **Hoy:** Paucho ocupa el 19 % del ancho y media escena es tierra lisa.
- **Propuesta:** escalar la escena cerca de 1,4 veces centrada en él y moverla hacia la obra cuando hace falta.
- **Referencia:** el Inicio de Finch.
- **Por qué es superior:** las expresiones pasan a leerse sin una sola pieza de arte nueva.

**14. Paucho se mueve de verdad.**

- **Hoy:** cambio de poses por temporizador; no camina.
- **Propuesta:** generar video corto entre dos poses existentes (imagen a video con primer y último cuadro), recortarlo y empaquetarlo en hojas de sprites a 12 cuadros por segundo con los importadores de Python. Cuatro ciclos primero: sorbo, martillo, salto, caminar. Probar antes con uno solo.
- **Referencia:** el rey de Royal Match actúa con todo el cuerpo; el pajarito de Finch camina.
- **Por qué es superior:** da peso y tela en movimiento, que el cambio de poses no puede dar, sin aprender a armar esqueletos. Rive y Spine piden partes en capas que el arte generado no tiene. Riesgos: que cambie la cara entre cuadros, bordes sucios, y que la ropa de la tienda no se pueda superponer.

**15. Ceremonias cortas, festejo con jerarquía y sonido de verdad.**

- **Hoy:** la barra llena dura cinco tiempos todos los días; todo rebota igual; el dorado está en todos los botones; los efectos son osciladores.
- **Propuesta:** ceremonia completa solo el primer día y después un tiempo de 3 segundos; en la revelación, la obra cae con rebote y un brillo la recorre; botón principal verde y dorado solo para premios; títulos en cartel de madera; sonidos grabados (moneda, mate, ladrido, guitarra) y voz de Paucho en sílabas.
- **Referencia:** el fin de nivel de Royal Match, la renovación de Homescapes, las voces de Animal Crossing.
- **Por qué es superior:** lo que se repite a diario tiene que durar poco, y lo raro tiene que sentirse raro. El sonido es la señal de calidad más barata que hay.

### F. Avisos

**16. Avisos locales, con la voz de Paucho.**

- **Hoy:** tres por día en hora de Madrid, para un solo teléfono, con dos textos por franja.
- **Propuesta:** avisos locales en la hora que elige cada persona; por defecto uno a la mañana y «obra lista», más el de racha solo si falta; 30 o más textos por tipo y una escalera para quien se fue.
- **Referencia:** Duolingo elige el texto de cada aviso con un algoritmo que descansa los que ya se gastaron ([KDD 2020](https://research.duolingo.com/papers/yancey.kdd20.pdf)).
- **Por qué es superior:** hoy el aviso más importante («terminé la obra») no existe, y los otros llegan a las 4 de la mañana.

## Monetización

Con 10 mil usuarios activos al mes en Argentina, el ingreso realista es de USD 300 a 2.000 por mes. Por eso la monetización no es la palanca de hoy: lo son la retención y la escala. Lo que sí hay que decidir ahora es el modelo, para construir la economía y los eventos en esa dirección.

### Los números de la región

| Dato | Latinoamérica | Referencia | Fuente |
| --- | --- | --- | --- |
| Descarga a pago al día 35 | 1,5 % | 2,6–2,8 % en Norteamérica | [RevenueCat 2026](https://www.revenuecat.com/state-of-subscription-apps-2026/) |
| Prueba gratis a pago | 20–23 % | 34,2 % en Norteamérica | RevenueCat 2026 |
| Planes semanales en la mezcla | 29 %, el más alto del mundo |  | RevenueCat 2026 |
| Valor de un pagador en un año, Argentina | USD 17,9 | 35 % menos que Europa | [Adapty 2026](https://adapty.io/state-of-in-app-subscriptions/) |
| Pruebas de 17 a 32 días | convierten 42,5 % | 25,5 % las de menos de 4 días | RevenueCat 2026 |
| Anuncio con recompensa, por mil vistas | USD 1,8 en Android, 3,4 en iOS (est.) | 4 a 5 veces menos que Norteamérica | [Appodeal vía Playio](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026) |
| Primera compra suelta en juegos | 6,51 % (sin verificar) | 11,14 % en Norteamérica | [recap de la industria](https://gamedevreports.substack.com/p/weekly-gaming-reports-recap-june-e95) |

Tres particularidades argentinas:

- **Quien paga en pesos paga cerca de 1,5 veces el precio de lista:** 21 % de IVA más 30 % de percepción de Ganancias, según lo vigente a noviembre de 2026 ([iProfesional](https://www.iprofesional.com/finanzas/468686-dolar-tarjeta-caro-recargo-extra-golpea-consumos-noviembre-2026)). Confirmarlo con un contador.
- **Google Play en Argentina acepta solo tarjetas:** ni facturación del operador ni tarjetas de regalo ([Google](https://support.google.com/googleplay/answer/2651410)). Mercado Pago lo usa cerca del 80 % de los adultos, pero no es medio de pago dentro de las tiendas.
- **Cobrar por fuera de la tienda no está permitido** en Argentina. En iOS solo existe en Estados Unidos, la Unión Europea y Brasil ([Apple](https://www.apple.com/pt/newsroom/2026/06/apple-announces-changes-to-ios-in-brazil/)); en Android llegaría a la región hacia el 30 de septiembre de 2027 ([Google](https://support.google.com/googleplay/android-developer/answer/16954621)).

### Cuánto deja cada camino (estimación, 10 mil usuarios activos al mes)

| Camino | Caso bajo | Caso medio | Caso alto |
| --- | --- | --- | --- |
| Solo suscripción (1,5 / 3 / 5 % paga) | USD 255 | USD 630 | USD 1.300 |
| Solo anuncios con recompensa | USD 27 | USD 113 | USD 365 |
| Mezcla: suscripción, anuncios y compras chicas | USD 320 | USD 845 | USD 2.000 |

Dos conclusiones:

- **Una instalación vale USD 0,30 a 0,70 y cuesta USD 0,50 a 1,50 o más.** Comprar usuarios pierde plata; el crecimiento tiene que ser orgánico. Por eso las mejoras 9 y 10 son parte del modelo de negocio.
- **Los anuncios solos no pagan nada.** Sirven para que quien nunca va a pagar aporte algo, no como base.

### El modelo que recomiendo: «cuidarte es gratis, mimar a Paucho se paga»

Todo lo que te hace bien queda gratis para siempre: hábitos, racha, obras, salidas, calma. Se paga por lo que embellece y acompaña. Es la regla de Finch, y es la que sostiene la confianza en una app de bienestar.

| Orden | Pieza | Qué es | Precio orientativo | Por qué |
| --- | --- | --- | --- | --- |
| 1 | **Gauchito Premium** | Suscripción anual y mensual: cosas premium del cuarto, el camino dorado de cada evento, más lugares para animalitos, sin anuncios. Prueba larga, de 14 a 30 días. | USD 2,49–2,99 al mes; USD 14,99–19,99 al año | Sigue siendo la mayor parte del ingreso en todas las apps comparables (87 % en Duolingo) |
| 2 | **Pase del evento del mes** | Compra chica que abre el camino dorado de ese evento. Incluido en Premium. | USD 1,99–2,99 | La región prefiere compromisos cortos (29 % semanal). Un pase mensual es la versión honesta de eso para bienestar |
| 3 | **Plan de a dos** | Premium para vos y tu compañero de racha. | cerca de 1,5 veces el individual | Se apoya en la racha de a dos; Platzi ya vende un plan Dúo en la región |
| 4 | **Paquete de bienvenida** | Una sola vez: un animalito, una prenda y herraduras. | USD 0,99–1,99 | La primera compra es la más difícil; hay que hacerla chica |
| 5 | **«Amigo de Paucho para siempre»** | Pago único de por vida. | USD 29,99–39,99 | Los usuarios de Focus Friend lo pidieron en vez de suscripción |
| 6 | **El mate pendiente** | Quien paga puede dejar un mes de Premium para otra persona que no puede pagarlo. | igual a un mes | Es el café pendiente, y la versión local de los Guardianes de Finch. Rinde más en imagen que en plata |
| 7 | **Anuncios con recompensa** | Solo si los elegís: «Paucho escucha la radio» y te da un termo o herraduras. Tres por día como máximo, nunca para quien paga, con apuestas, citas y alcohol bloqueados. | sin precio | Preguntados vivió de anuncios; acá son el aporte de quien no paga |
| 8 | **Marcas dentro del mundo** | Una yerba o una fintech auspicia el evento del mes con un objeto propio (un termo, un mate). | canje al principio; USD 300–2.000 por mes desde 50 mil usuarios (est.) | Un solo acuerdo iguala lo que dan los anuncios de 30 a 180 mil usuarios activos |

### En qué orden

1. **En el lanzamiento suave:** solo Premium, mensual y anual, sobre las seis cosas premium del cuarto que ya existen. Sirve para saber temprano si alguien paga; el corte es 1 % de las instalaciones.
2. **Con el primer evento:** pase del evento y paquete de bienvenida.
3. **Si Premium convierte:** plan de a dos, pago único y mate pendiente.
4. **Con escala (el revisor pone la vara en 100 mil usuarios activos):** anuncios con recompensa, que antes de eso dan pocos dólares por día y cuestan un SDK y un flujo de consentimiento.
5. **Desde 50 mil usuarios activos:** marcas, y postularse como app socia de Wellhub ([planes en Argentina](https://wellhub.com/es-ar/plans-pricing/)).
6. **Desde fines de 2027:** cobro por Mercado Pago en Android, si Google cumple su calendario.

### Lo que no haría

- **Planes semanales.** Dominan la región por las apps de utilidad; en bienestar se leen como trampa.
- **Cobrar por salvar la racha con plata.** El termo se gana, se compra con herraduras o se consigue mirando un anuncio.
- **Anuncios que interrumpen** o carteles fijos: bajan la confianza y pagan centavos.
- **Bienestar para empresas vendido a mano.** Betterfly se fue de Argentina en 2025 y es inviable para una sola persona.

### La cuenta que hay que mirar de frente

Para vivir de esto hacen falta entre 50 y 100 mil usuarios activos, y probablemente México: Argentina es el laboratorio, no el mercado final. A 100 mil usuarios la mezcla daría entre USD 3.000 y 20.000 por mes (estimación lineal sobre la tabla).

## Cultura, público y adquisición

Lo local es la puerta de entrada, no el negocio: gana cuando va montado sobre un formato que funciona en cualquier lado. Preguntados triunfó con un formato universal y preguntas latinoamericanas ([PocketGamer](https://www.pocketgamer.biz/trivia-crack-global-sensation-buenos-aires)); en India las apps locales ganan descargas y las globales se llevan el ingreso ([Pulse](https://www.pulse.bot/consumer-tech/news/indias-app-market-is-booming-but-global-platforms-are-capturing-most-of-the-gains-d53b81be-6a72-4dbb-8f72-75c35919d5ab/)).

### El público: Argentina, 18 a 35

- **Estrés alto y terapia normalizada.** El 49 % dice vivir con estrés o ansiedad frecuentes, el valor más alto de los países medidos en 2025 ([Economía Sustentable](https://economiasustentable.com/noticias/alerta-por-la-salud-mental-el-49-de-los-argentinos-dice-vivir-con-estres-y-ansiedad/amp/)). El insomnio reportado pasó de 10,5 % en 2020 a 38,2 % en 2025 ([Chequeado](https://chequeado.com/nota/salud-mental-en-argentina-un-estudio-de-la-uba-vincula-el-uso-de-ia-con-mayor-ansiedad-y-advierte-por-el-aumento-de-los-problemas-de-sueno)).
- **Android manda:** 81 a 87 % de los teléfonos ([StatCounter](https://gs.statcounter.com/os-market-share/mobile/argentina)). Hoy la app se prueba solo en iPhone.
- **WhatsApp es la capa social:** 93,3 % de los usuarios de internet; Instagram 86,7 % y TikTok 58,4 % ([Statista](https://www.statista.com/statistics/1313074/social-networks-penetration-argentina), [iProUP](https://www.iproup.com/coffee-break/58251-redes-sociales-9-de-cada-10-argentinos-las-usa-y-estas-son-las-mas-utilizadas)).
- **Ninguna app de compañía «cozy» está arriba** en Salud y Bienestar de Android en Argentina ([Sensor Tower, Q1 2025](https://sensortower.com/blog/2025-q1-android-top-5-health%20and%20fitness-units-ar-600af518241bc16eb8dce802)).

### El gaucho: sí, pero de otra manera (opinión)

El riesgo es que suene a acto escolar del Día de la Tradición. La salida es que Paucho sea un pibe de campo dormilón y tierno, no un prócer.

- **De qué vive:** el mate, su perro, la siesta, una radio con cumbia.
- **Qué evitar:** facón, boleadoras, bandera, discursos patrios, todo lo que parezca disfraz.
- **Toques de hoy:** un termo con calcomanías, auriculares colgados del sombrero.
- **Elenco para coleccionar:** el carpincho que duerme la siesta en la laguna (es un meme nacional probado desde Nordelta, [BAE Negocios](https://www.baenegocios.com/negocios/Las-increibles-historias-detras-del-boom-capibara-y-su-conquista-del-mundo-20250521-0054.html)), el hornero que construye su casa como Paucho las obras, un ñandú cómico, un carancho que roba cosas, y mulita, vizcacha, lechucita y yacaré con tereré.

### Hábitos pensados para acá (opinión)

«Acostarme antes de las 23:30» y «Apagar pantallas a las 23» no encajan en un país que cena tarde. Sumar: «Un vaso de agua entre termo y termo», «Merienda sin pantalla», «Cenar antes de las 22», «Bajarme una parada antes», «Preparar el táper», «Llamar a la abuela», «Sacar al perro», «Un mate con alguien», «Silenciar un grupo de WhatsApp», «Anotar los gastos del día», «Sobremesa sin celular».

### El nombre

«Gauchito» tiene dos cargas: el Gauchito Gil, el santo popular más conocido del país, que va a dominar las búsquedas ([La Capital](https://www.lacapital.com.ar/informacion-general/la-celebracion-del-gauchito-gil-reunio-200-mil-devotos-n1537093.html/amp)), y la mascota del Mundial 78 ([Billiken](https://billiken.lat/interesante/mascota-del-mundial-1978-como-fue-gauchito/)). Fuera de Argentina la palabra dice poco. Una opción es que la marca sea Paucho y «gauchito» quede como descripción. No apareció otra app con ese nombre, pero falta revisar el registro de marcas (INPI).

### Adquisición sin presupuesto

1. **Que la app fabrique contenido para compartir:** una tarjeta o un clip corto al terminar cada obra, cada área y cada meta de racha.
2. **Racha de a dos por WhatsApp:** un enlace «cebame un mate» que arranca una racha compartida con una amiga, la pareja o la vieja. Lanzarla para el Día del Amigo (20 de julio).
3. **Paucho como personaje en TikTok e Instagram,** en voseo y con humor seco, al estilo de Duolingo, cuyos fans rinden más que la marca ([HubSpot](https://blog.hubspot.com/marketing/duolingo-unhinged-content)).
4. **Creadores chicos:** psicólogas que publican, cuentas de «estudiá conmigo», vida de campo, ilustradoras, cuentas de mate y de carpinchos. Un creador nano cobra ARS 30 a 80 mil por publicación ([Coderhouse](https://www.coderhouse.com/pe/coderlibrary/marketing-influencers-ia-argentina)).
5. **Prensa:** «el Finch argentino» para iProUP, Infobae y La Nación.
6. **USD 300 a 500 en anuncios** compran entre 300 y 1.000 instalaciones (opinión): sirven para probar ganchos, no para crecer.

### Calendario de eventos (opinión)

| Mes | Evento |
| --- | --- |
| Enero | Vacaciones en la costa |
| Febrero | Carnaval |
| Marzo | Vuelta a clases, empieza el otoño |
| Abril | Pascuas: rosca y huevo |
| Mayo | 25 de Mayo: locro y pastelitos |
| Junio | Aguinaldo, primeros fríos |
| Julio | Vacaciones de invierno, Día del Amigo |
| Agosto | Caña con ruda, Día del Niño |
| Septiembre | Primavera y Día del Estudiante |
| Octubre | Día de la Madre |
| Noviembre | Día de la Tradición, el día de Paucho |
| Diciembre | Pan dulce, brindis y el resumen del año |

Evitar: 24 de marzo, Malvinas, 8 de enero (día del Gauchito Gil), política y alcohol como hábito.

### Expansión (opinión)

Un solo Paucho que viaja y hace amigos locales, en vez de un personaje por país: cinco personajes son cinco veces el arte. Orden sugerido: Uruguay (voseo y mate, casi sin cambios), Paraguay y el nordeste (tereré), Chile, México y Colombia con textos en tú; Brasil más adelante, entrando por Rio Grande do Sul.

Sin datos: disposición a pagar por apps en Argentina y costo real por instalación por plataforma. Solo una prueba chica y los datos propios lo responden.

## Camino a las tiendas

Conviene envolver la app actual con Capacitor en iOS y Android, sin reescribirla. Son unas 10 mil líneas de React y CSS con su sistema de diseño y animaciones ya afinadas; pasarlas a React Native, Flutter o Unity las tira sin que el jugador gane nada.

**El riesgo de revisión de Apple** (regla 4.2, «funcionalidad mínima») se baja con funciones nativas reales: avisos locales, vibración nativa, compras, un widget, todo el arte dentro del binario y sin textos de «Agregar a inicio» ni menú de pruebas ([guía de RevenueCat](https://www.revenuecat.com/blog/growth/the-ultimate-guide-to-app-store-rejections)).

| Orden | Qué falta | Opción más simple | Costo a 10 mil / 100 mil usuarios al mes (estimado) |
| --- | --- | --- | --- |
| 1 | Envoltorio, íconos, márgenes seguros | Capacitor | USD 0 |
| 2 | Avisos por usuario en su hora local, incluido «obra lista» | `@capacitor/local-notifications`, sin servidor | USD 0 |
| 3 | Reporte de errores | Sentry o Crashlytics | USD 0 / 26–80 |
| 4 | Analítica, embudos, pruebas A/B y ajustes remotos | PostHog ([precios](https://posthog.com/pricing)) | USD 0 / cientos bajos |
| 5 | Cuenta y guardado en la nube (anónima primero, después Google o Apple) | Supabase | USD 0 / 25 + uso |
| 6 | Suscripción y compras | RevenueCat | gratis hasta cierto ingreso, después 1 % (confirmar en su página de planes) |
| 7 | Anuncios con recompensa | AdMob con `@capacitor-community/admob` | sin costo fijo |
| 8 | Widget de racha | WidgetKit (Swift) y App Widget (Android), con un puente de datos | USD 0 |
| 9 | Eventos de temporada sin actualizar la app | JSON y arte servidos desde Cloudflare R2 o Supabase | USD 0–5 |

Tres cosas que condicionan el calendario:

- **Google exige una prueba cerrada** con 12 testers durante 14 días seguidos a las cuentas personales nuevas antes de publicar ([Google](https://support.google.com/googleplay/android-developer/answer/14151465)). Hay que empezarla el primer día.
- **Con cuentas, la app debe permitir borrarlas** ([Apple 5.1.1(v)](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion)), y Google pide la declaración de apps de salud, también en pruebas ([Google](https://support.google.com/googleplay/android-developer/answer/13996367)). La regla de no decir «ansiedad», «tratar» ni «curar» sigue valiendo.
- **Comisión del 15 %** en ambas tiendas por debajo de USD 1 millón al año, anotándose en el programa de pequeños negocios de Apple.

Sin verificar: la compatibilidad del plugin de AdMob con la versión actual de Capacitor y el umbral exacto de RevenueCat. Los widgets no se pueden hacer en la capa web; ese es el único código nativo propio del plan.

## Plan por etapas

Son cinco etapas en unas 24 semanas, pensadas para una persona con IA, y ninguna se abre si la anterior no pasa su corte. El borrador pasó por un revisor aparte, que obligó a tres cambios: aprender en la web antes de envolver, sumar la distribución desde la primera semana y recortar el alcance a la mitad.

*Diagram: Cinco etapas; cada una se abre solo si la anterior pasa su corte (plan por etapas · 5 etapas, 4 cortes)*

Los rombos son los cortes: si el número no llega, se vuelve a trabajar esa etapa en vez de avanzar.

### Por qué este orden

- **Primero la web, después las tiendas.** La app ya se instala en Android desde el navegador, que es más del 80 % del mercado. La analítica y la primera sesión nueva se prueban ahí; el envoltorio avanza en paralelo solo para que corra el reloj de 14 días de Google. iPhone espera a que la etapa 2 pase su corte.
- **El juego sin fin entra antes del primer corte numérico.** Con obras más rápidas al principio, los 10 trabajos se agotan en una semana. La salida del día sale primero en versión de solo texto, sin álbum ilustrado.
- **La distribución es un frente desde la semana 1,** no una mejora más: videos cortos de Paucho, una lista de espera y una meta semanal de instalaciones orgánicas. Sin gente nueva, ningún corte se puede medir.
- **Se cobra antes de lo que proponía el borrador.** Premium entra en el lanzamiento suave, con solo dos planes, para saber temprano si alguien paga.
- **Recortes de economía y sus gastos van juntos,** antes del lanzamiento suave, para que nadie acumule miles de herraduras sin nada que comprar.

### Sobre los cortes

Con 40 testers, un D1 medido de 40 % puede ser en realidad cualquier cosa entre 25 y 55 %, y los amigos retienen mucho más que los desconocidos. Por eso el primer corte es cualitativo y los numéricos piden 300 instalaciones de desconocidos por tanda para D1 y D7, y 500 para D30. Los valores son una primera propuesta: están por encima del promedio de la categoría (D1 27 %, D7 13–18 %, D30 3–9 %) y lejos todavía de Finch.

### Lo que queda afuera de las 24 semanas

- Plan de a dos, pago único, mate pendiente, anuncios y marcas: después de ver si Premium convierte.
- Eventos mensuales: se empieza con cuatro al año, reutilizables y con cosas para el cuarto, porque cada prenda nueva pide una capa por pose.
- Rehacer todo el arte en un estilo: solo las poses del estilo viejo que todavía se ven.
- Animación por sprites más allá de la prueba de dos días.
- México y Brasil.

## Riesgos, lo no verificado y tus decisiones

La forma más probable de fallar es lanzar a una tienda vacía: un producto mejor sin nadie que lo instale. El resto de los riesgos se puede manejar; ese no se arregla con código.

### Riesgos

| Riesgo | Qué hacer |
| --- | --- |
| Sin presupuesto y con una instalación que vale menos de lo que cuesta, no llega gente | Distribución desde la semana 1; la racha de a dos y las tarjetas son el único motor propio, y hay que medir invitaciones por usuario |
| Argentina sola no paga un sueldo | Tratarla como laboratorio de retención. Buscar pagadores con el mismo voseo en Uruguay, España y la diáspora antes de México (idea del revisor, sin probar) |
| El texto neutro para México borra lo que hace distinto al producto | No decidirlo ahora; primero ver si el mate y el voseo viajan |
| Lo que anota la persona (ánimo, reflexión) es dato sensible | Guardarlo solo en el teléfono, fuera de la analítica y de la nube |
| Un personaje chibi puede hacer que Google lo trate como app para chicos | Declarar público de 18 años o más |
| Los estados bajos de Paucho y el aviso de racha pueden sentirse como culpa | Los estados bajos hablan del día de Paucho, nunca de tu ausencia; el aviso de racha se puede apagar |
| La animación por video cambia la cara entre cuadros y rompe la ropa de la tienda | Prueba de dos días con un solo ciclo; si no sirve, se sigue con poses y se evalúa pagar un esqueleto una sola vez |
| Teléfonos Android de 3 a 4 GB | Medir en uno barato antes del lanzamiento suave; cargar solo el área activa |
| Un evento mensual es un impuesto de arte para siempre | Cuatro al año, reutilizables, definidos por un archivo remoto |
| Reglas de impuestos y de cobro en Argentina cambian rápido | Precio de lista bajo y anual primero; revisar cada trimestre con un contador |

### Lo que no pude verificar

- Las animaciones se evaluaron por código y cuadros, sin correr la app. Encargos y Mapa no tenían capturas.
- La calidad real de la generación de video entre dos poses con las herramientas de fines de 2026: es juicio del revisor de arte, no una prueba.
- La licencia comercial de «At Peace With the Plains»: hay que confirmarla antes de publicar.
- Si la exención del 30 % para plataformas de juegos alcanza a las tiendas de apps, y la norma que permitiría conservar los dólares cobrados.
- Cifras de Finch (usuarios, retención, ingresos) y los valores de anuncios por país: son estimaciones de terceros.
- El registro de la marca «Gauchito» en el INPI.
- El ingreso real de herraduras con encargos: es una cuenta a mano hasta que entren en la simulación.

### Decisiones que te tocan

- [ ] **El nombre para las tiendas:** Gauchito, Paucho, o los dos («Paucho: tu gauchito»).
- [ ] **Android primero** e iPhone después del corte de la etapa 2, o los dos a la vez.
- [ ] **Cobrar en el lanzamiento suave** con dos planes, o esperar a tener retención estable.
- [ ] **La primera sesión:** aceptar que la casa se construya en el momento y que el cuestionario pase al día 2.
- [ ] **El gaucho «pibe de campo»:** cuánto modernizarlo (termo con calcos, auriculares) sin perder lo que te gusta de él.
- [ ] **Anuncios:** si entran alguna vez, o si el mate pendiente y las marcas alcanzan para quien no paga.
