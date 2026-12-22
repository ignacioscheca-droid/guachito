import type { Line } from '../lines'

// Ceremonies and screens: what Paucho says when the bar fills, he sets off, an obra is ready,
// an area is done, and in the Encargos tab and the Casita (doc 06, situations 8, 9 and 16).
export const LINES_UI: Line[] = [
  // ── barra_llena: field, the instant the bar fills
  { id: 'bll-01', s: 'barra_llena', t: '¡Yujuuu! ⚡' },
  { id: 'bll-02', s: 'barra_llena', t: 'Se llenó. Siento las pilas hasta en las botas.' },
  { id: 'bll-03', s: 'barra_llena', t: 'Ahí está, hasta el tope. Qué lindo se siente.' },
  { id: 'bll-04', s: 'barra_llena', t: 'Barra llena. Hoy me sobra cuerda.' },
  { id: 'bll-05', s: 'barra_llena', t: 'Zumbo como un alambrado en tormenta.' },
  { id: 'bll-06', s: 'barra_llena', t: 'Llegamos arriba. Se me paran los pelos del poncho.' },

  // ── gracias_barra: up close, he thanks you for the energy
  { id: 'gra-01', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: 'Ahora sí tengo energía para rato. Gracias, {nombre}.' },
  { id: 'gra-02', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: 'Con esto levanto lo que me pongan delante. Gracias por cuidarte.' },
  { id: 'gra-03', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: 'Qué pila me diste. Se nota que hoy te ocupaste de lo tuyo.' },
  { id: 'gra-04', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: '{nombre}, me llenaste el tanque. Vos hiciste lo tuyo y a mí me sobra cuerda.' },
  { id: 'gra-05', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: 'Cada cosa que hacés me llega a mí también. Gracias.' },
  { id: 'gra-06', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: 'Esto me alimenta más que un asado. Gracias.' },
  { id: 'gra-07', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: 'Siento la energía hasta en las espuelas. Gracias, {nombre}.' },
  { id: 'gra-08', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: 'Buena carga esa. Lo tuyo rinde el doble por acá.' },
  { id: 'gra-09', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: 'Mirá cómo estoy: parado y con ganas. Gracias a vos.' },
  { id: 'gra-10', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: '¡Me llegó toda la energía! Gracias, che.' },
  { id: 'gra-11', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: 'Ya me siento con cuerda para trabajar. Gracias, {nombre}.' },
  { id: 'gra-12', s: 'gracias_barra', sup: 'cerca', pose: 'b4_contento', t: 'Gracias por la pila. Con esto me alcanza para una obra entera.' },

  // ── regalo_barra: up close, he hands you herraduras for the casita
  { id: 'reg-01', s: 'regalo_barra', sup: 'cerca', pose: 'b5_ofrece', t: 'Tomá, te junté unas herraduras para la casita.' },
  { id: 'reg-02', s: 'regalo_barra', sup: 'cerca', pose: 'b5_ofrece', t: 'Esto es para vos: herraduras para la casita. Gastalas con gusto.' },
  { id: 'reg-03', s: 'regalo_barra', sup: 'cerca', pose: 'b5_ofrece', t: 'Mirá lo que encontré cerca del fogón. Herraduras, para la casita.' },
  { id: 'reg-04', s: 'regalo_barra', sup: 'cerca', pose: 'b5_ofrece', t: 'Unas herraduras para la casita. Cuidalas, que pesan más de lo que parece.' },
  { id: 'reg-05', s: 'regalo_barra', sup: 'cerca', pose: 'b5_ofrece', t: 'Y como yo no las necesito, son tuyas. Para la casita.' },
  { id: 'reg-06', s: 'regalo_barra', sup: 'cerca', pose: 'b5_ofrece', t: 'Salió de tu energía, así que es tuyo. Herraduras para la casita.' },
  { id: 'reg-07', s: 'regalo_barra', sup: 'cerca', pose: 'b5_ofrece', t: 'Aceptá esto, que es chiquito pero suma. Herraduras para la casita.' },
  { id: 'reg-08', s: 'regalo_barra', sup: 'cerca', pose: 'b5_ofrece', t: 'Para la casita, de mi parte. Gastalas en algo lindo.' },
  { id: 'reg-09', s: 'regalo_barra', sup: 'cerca', pose: 'b5_ofrece', t: 'Ah, me olvidaba: herraduras para que la casita tenga algo más.' },

  // ── sale_trabajar: up close, what he'll build and when ({obra} with its article, {hora} like 17:40)
  { id: 'sal-01', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Me diste cuerda. A las {hora} te muestro {obra}.' },
  { id: 'sal-02', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Con esto me alcanza. Me voy a martillar {obra} hasta las {hora}.' },
  { id: 'sal-03', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Listo, hoy hay obra: {obra}. Sale a las {hora}, vos seguí con lo tuyo.' },
  { id: 'sal-04', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Voy con {obra}. A las {hora} te aviso, y no me apures.' },
  { id: 'sal-05', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Dame hasta las {hora} y {obra} está en pie. Derecho es otro tema.' },
  { id: 'sal-06', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Esto va para {obra}. Calculo que a las {hora} ya se puede ver.' },
  { id: 'sal-07', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Arranco con {obra}. Pasá a las {hora}, antes está en pañales.' },
  { id: 'sal-08', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Si todo sale bien, a las {hora} hay novedad. Y es {obra}.' },
  { id: 'sal-09', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Martillo desde ya. A las {hora} te espera {obra}.' },
  { id: 'sal-10', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Calculo que {obra} queda en pie para las {hora}. No prometo nada.' },
  { id: 'sal-11', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Herramientas listas. Para las {hora} tenés {obra}, con suerte.' },
  { id: 'sal-12', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Hoy me toca {obra}. A las {hora} paramos a mirar cómo quedó.' },
  { id: 'sal-13', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Cualquier cosa, estoy con {obra} hasta las {hora}.' },
  { id: 'sal-14', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Nos vemos a las {hora}. Yo, con {obra}; vos, con lo tuyo.' },
  { id: 'sal-15', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Mientras vos seguís, yo me ocupo de {obra}. A las {hora} hay novedades.' },
  { id: 'sal-16', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Gracias a tu energía, {obra} sale para las {hora}.' },
  // only {obra}
  { id: 'sal-17', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Ahora voy con {obra}. Vos seguí, que yo te aviso.' },
  { id: 'sal-18', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Toca {obra}. Prometo no martillarme un dedo.' },
  { id: 'sal-19', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Tengo {obra} por delante. Cuando esté, te cuento.' },
  { id: 'sal-20', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Encaro {obra} con calma. Total, no se va a ningún lado.' },
  { id: 'sal-21', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Hay que levantar {obra}. Me arremango.' },
  { id: 'sal-22', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Buen momento para {obra}. Yo me encargo.' },
  { id: 'sal-23', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Vos hacé tu día, que yo me ocupo de {obra}.' },
  { id: 'sal-24', s: 'sale_trabajar', sup: 'cerca', pose: 'b2_habla', t: 'Empiezo con {obra}. Te aviso apenas esté.' },

  // ── sale_campo: field, right after he leaves to work
  { id: 'scam-01', s: 'sale_campo', t: '¡Toc, toc! Te aviso cuando esté 🔨' },
  { id: 'scam-02', s: 'sale_campo', t: 'Voy a lo mío. Vos a lo tuyo.' },
  { id: 'scam-03', s: 'sale_campo', t: 'Me arremango y arranco.' },
  { id: 'scam-04', s: 'sale_campo', t: 'Ahí voy, con el martillo y las ganas.' },
  { id: 'scam-05', s: 'sale_campo', t: 'Un rato de martillo y te muestro.' },
  { id: 'scam-06', s: 'sale_campo', t: 'Dame un rato y te cuento cómo va.' },
  { id: 'scam-07', s: 'sale_campo', t: 'Al caballete, que el martillo me llama.' },
  { id: 'scam-08', s: 'sale_campo', t: 'Sigo yo. Con calma, pero sigo.' },

  // ── obra_lista: up close, the obra is finished but still under its pile; the button says «¡A ver!»
  { id: 'obr-01', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: 'Hola, {nombre}. Terminé {obra}, está ahí atrás esperando tu mirada.' },
  { id: 'obr-02', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: 'Quedó en pie, que ya es bastante. Vení a ver {obra}.' },
  { id: 'obr-03', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: 'Vení que te muestro {obra}. No toques, que la pintura está fresca.' },
  { id: 'obr-04', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: 'Terminé {obra}. Con tu energía, pero la obra la hice yo.' },
  { id: 'obr-05', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: 'Ey, {nombre}, terminé {obra}. Tenés que ver cómo quedó.' },
  { id: 'obr-06', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: 'Ahí atrás, debajo de esa pila, espera {obra}. Vení a ver.' },
  { id: 'obr-07', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: 'Se terminó {obra}. Ahora viene la parte linda: mirar.' },
  { id: 'obr-08', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: '{nombre}, tengo algo para mostrarte: {obra}. Salió de tu energía.' },
  { id: 'obr-09', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: 'Listo con {obra}. Falta el aplauso, que va por tu cuenta.' },
  { id: 'obr-10', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: 'Mirá quién terminó {obra}. Pista: tengo el martillo en la mano.' },
  { id: 'obr-11', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: 'Terminado y en pie: {obra}. Vení, que te hago el recorrido.' },
  { id: 'obr-12', s: 'obra_lista', sup: 'cerca', pose: 'b1_saluda', t: 'Ya está {obra}. Me muero de ganas de mostrarte cómo quedó, {nombre}.' },

  // ── area_lista: up close, the whole area is finished ({area} with its article)
  { id: 'area-01', s: 'area_lista', sup: 'cerca', pose: 'b4_contento', t: 'Terminamos {area}. Gracias a vos, che.' },
  { id: 'area-02', s: 'area_lista', sup: 'cerca', pose: 'b4_contento', t: 'Listo, terminamos {area}, como lo soñé. Gracias, {nombre}.' },
  { id: 'area-03', s: 'area_lista', sup: 'cerca', pose: 'b4_contento', t: 'Mirá todo lo que armamos: {area}. Y salió de lo que hiciste cada día.' },
  { id: 'area-04', s: 'area_lista', sup: 'cerca', pose: 'b4_contento', t: 'Terminamos {area} y no se cayó nada. Eso ya es un logro.' },
  { id: 'area-05', s: 'area_lista', sup: 'cerca', pose: 'b4_contento', t: '{nombre}, lo logramos: {area}. No lo hubiera hecho solo.' },
  { id: 'area-06', s: 'area_lista', sup: 'cerca', pose: 'b4_contento', t: 'Me quedo mirando {area} un rato. Gracias por cada hábito.' },
  { id: 'area-07', s: 'area_lista', sup: 'cerca', pose: 'b4_contento', t: 'Esto es tuyo tanto como mío: {area}. Gracias por cuidarte.' },
  { id: 'area-08', s: 'area_lista', sup: 'cerca', pose: 'b4_contento', t: 'Mirá {area} de punta a punta. Qué lindo es mirar.' },
  { id: 'area-09', s: 'area_lista', sup: 'cerca', pose: 'b4_contento', t: 'Un día vas a contar cómo se hizo {area}, {nombre}. Yo ya tengo mi versión.' },

  // ── recalentado: field, the habit recalentó the mate, back to {dias} days
  { id: 'rec-01', s: 'recalentado', t: 'Mate recalentado. Volvemos a {dias} días de racha 🔥' },
  { id: 'rec-02', s: 'recalentado', t: 'Ese mate estaba frío, pero lo calenté. Van {dias} días.' },
  { id: 'rec-03', s: 'recalentado', t: 'Lo salvamos. {dias} días de racha, como si nada.' },
  { id: 'rec-04', s: 'recalentado', t: 'Recalenté el mate y la racha sigue: {dias} días.' },

  // ── encargo_cumplido: field, that habit also cumplió an encargo
  { id: 'enc-01', s: 'encargo_cumplido', t: 'Ese estaba anotado. Pasá a cobrar.' },
  { id: 'enc-02', s: 'encargo_cumplido', t: 'Anotado y cumplido. La libreta te espera.' },
  { id: 'enc-03', s: 'encargo_cumplido', t: 'Eso cumplió un encargo. Cobralo en la libreta.' },
  { id: 'enc-04', s: 'encargo_cumplido', t: 'Tachado de la libreta. Pasá por tu premio.' },
  { id: 'enc-05', s: 'encargo_cumplido', t: 'Ojo, que eso valía un encargo. Hay herraduras.' },
  { id: 'enc-06', s: 'encargo_cumplido', t: 'Uno menos en la libreta, y con premio.' },
  { id: 'enc-07', s: 'encargo_cumplido', t: 'Dos pájaros de un tiro: hábito y encargo.' },
  { id: 'enc-08', s: 'encargo_cumplido', t: 'La libreta se anotó un tanto. Andá a cobrar.' },
  { id: 'enc-09', s: 'encargo_cumplido', t: '¡Encargo cumplido! Te espera la libreta.' },

  // ── libreta_*: over the libreta in the Encargos tab
  // nothing to cobrar yet
  { id: 'lhoy-01', s: 'libreta_hoy', t: 'Esto anoté para hoy. Elegí por dónde arrancar.' },
  { id: 'lhoy-02', s: 'libreta_hoy', t: 'Mirá lo que anoté para hoy, {nombre}. No hay apuro.' },
  { id: 'lhoy-03', s: 'libreta_hoy', t: 'Cuatro encargos, ninguno difícil. Bueno, uno un poquito.' },
  { id: 'lhoy-04', s: 'libreta_hoy', t: 'Lo que queda en la libreta, sin apuro. Vamos viendo.' },
  { id: 'lhoy-05', s: 'libreta_hoy', t: 'Anoté lo de hoy con letra prolija. Es un decir, {nombre}.' },
  { id: 'lhoy-06', s: 'libreta_hoy', t: 'Esto es lo de hoy. Lo que sobre, lo anoto mañana.' },
  // one to cobrar
  { id: 'luno-01', s: 'libreta_uno', t: 'Tenés uno para cobrar. Está ahí, brillando.' },
  { id: 'luno-02', s: 'libreta_uno', t: 'Uno cumplido, {nombre}. Cobralo antes de que me lo gaste yo.' },
  { id: 'luno-03', s: 'libreta_uno', t: 'Ese ya está. Pasá a cobrar.' },
  { id: 'luno-04', s: 'libreta_uno', t: 'Hay un encargo listo. La bolsa lo espera.' },
  { id: 'luno-05', s: 'libreta_uno', t: 'Tachado uno, {nombre}. Falta cobrarlo nomás.' },
  { id: 'luno-06', s: 'libreta_uno', t: '¡Cumplido! Cobralo, que las herraduras se enfrían.' },
  // {n} to cobrar
  { id: 'lvar-01', s: 'libreta_varios', t: 'Tenés {n} para cobrar. La bolsa está abierta.' },
  { id: 'lvar-02', s: 'libreta_varios', t: 'Hay {n} encargos cumplidos, {nombre}. A cobrar.' },
  { id: 'lvar-03', s: 'libreta_varios', t: '{n} listos, y valen herraduras. Cuando quieras, cobrá.' },
  { id: 'lvar-04', s: 'libreta_varios', t: 'Se juntaron {n} para cobrar. Qué día.' },
  { id: 'lvar-05', s: 'libreta_varios', t: 'Mirá, {nombre}: {n} encargos esperando que los cobres.' },
  { id: 'lvar-06', s: 'libreta_varios', t: 'Con {n} cumplidos la bolsa se pone pesada. Cobrá.' },
  // all of today's cobrados
  { id: 'lcom-01', s: 'libreta_completa', t: 'Todo lo de hoy cobrado. Mañana te anoto más.' },
  { id: 'lcom-02', s: 'libreta_completa', t: 'Libreta del día completa, {nombre}. Hasta la tinta se cansó.' },
  { id: 'lcom-03', s: 'libreta_completa', t: 'No queda nada por tachar. Qué día.' },
  { id: 'lcom-04', s: 'libreta_completa', t: 'Cuatro de cuatro. Esto lo guardo con cariño.' },
  { id: 'lcom-05', s: 'libreta_completa', t: 'Cerré la libreta por hoy. Mañana, otras cositas.' },
  { id: 'lcom-06', s: 'libreta_completa', t: 'Tachaste todo, {nombre}. Yo con la lista del almacén no llego a tanto.' },

  // ── cobrado: just cobró
  { id: 'cob-01', s: 'cobrado', t: '{coins} herraduras a la bolsa. Bien ahí.' },
  { id: 'cob-02', s: 'cobrado', t: 'Cobrado. Eso va derecho al bolsillo.' },
  { id: 'cob-03', s: 'cobrado', t: 'Eso, a la bolsa. {coins} más para la casita.' },
  { id: 'cob-04', s: 'cobrado', t: 'Sumaste {coins} herraduras. Las conté dos veces, por las dudas.' },
  { id: 'cob-05', s: 'cobrado', t: 'Listo el cobro. Que se gasten con gusto.' },
  { id: 'cob-06', s: 'cobrado', t: 'Ya está en la bolsa. No hay mejor ruido que ese.' },

  // ── casita: he loves what you just placed in his room
  { id: 'cas-01', s: 'casita', t: 'Ahora sí parece casa de alguien.' },
  { id: 'cas-02', s: 'casita', t: '{nombre}, me encanta. No sabía que me faltaba eso.' },
  { id: 'cas-03', s: 'casita', t: 'Justo ahí le faltaba algo. Voy a pasar más tiempo acá.' },
  { id: 'cas-04', s: 'casita', t: 'Ya le estoy buscando el defecto y no lo encuentro.' },
  { id: 'cas-05', s: 'casita', t: 'Esto le cambia la cara a todo el cuarto.' },
  { id: 'cas-06', s: 'casita', t: 'Gracias por pensar en mi casita, {nombre}.' },
  { id: 'cas-07', s: 'casita', t: 'Quedó de revista. De revista rural, pero revista.' },
  { id: 'cas-08', s: 'casita', t: 'Ahí queda perfecto. Que nadie lo mueva.' },
  { id: 'cas-09', s: 'casita', t: 'Me siento de estreno en mi propia casa.' },
  { id: 'cas-10', s: 'casita', t: 'Lo miro y me dan ganas de quedarme. Mate de por medio, claro.' },
  { id: 'cas-11', s: 'casita', t: 'Mirá cómo quedó, {nombre}. Ya tengo dónde presumir.' },
  { id: 'cas-12', s: 'casita', t: 'Cada cosa suma. Esta, bastante.' },

  // ── ropa: he just put on new clothes
  { id: 'ropa-01', s: 'ropa', t: '¿Me queda bien o me estás cargando?' },
  { id: 'ropa-02', s: 'ropa', t: 'Siento que soy otro. El mismo, pero con mejor facha.' },
  { id: 'ropa-03', s: 'ropa', t: 'Mirame, parezco de otro pueblo. Del pueblo elegante.' },
  { id: 'ropa-04', s: 'ropa', t: 'Qué suave es esto. Capaz no me lo saco más.' },
  { id: 'ropa-05', s: 'ropa', t: 'Con esto salgo a cebar y me saludan hasta las vacas.' },
  { id: 'ropa-06', s: 'ropa', t: 'Dale que me queda, ¿no? Decime que sí.' },
  { id: 'ropa-07', s: 'ropa', t: 'Mejor me veo que ayer, y ayer ya andaba bien.' },
  { id: 'ropa-08', s: 'ropa', t: 'Ahora sí, listo para la foto del almanaque.' },

  // ── casita_tip: informational, where herraduras come from ({extra} per habit, {area_coins} per area)
  { id: 'tip-01', s: 'casita_tip', t: 'Las herraduras salen de la libreta, de cada hábito tras la barra llena (+{extra}) y de cada área ({area_coins}).' },
  { id: 'tip-02', s: 'casita_tip', t: '¿Herraduras? Cobrá los encargos de la libreta. Y pasada la barra llena, cada hábito suma +{extra}.' },
  { id: 'tip-03', s: 'casita_tip', t: 'Cada área que terminamos trae {area_coins} herraduras. Y la libreta siempre tiene algún encargo para cobrar.' },
]
