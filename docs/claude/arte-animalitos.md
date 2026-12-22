# Gauchito — Animalitos: todo el arte

Dec 9, 2026
Este documento pide a ChatGPT (o a otra AI de imágenes que edite sobre una imagen) los ocho animalitos del doc 03 «Animalitos para juntar»: 9 imágenes por bicho, 73 en total, más el ícono de la galleta. Se hacen en el mismo molde que el perro (doc «Gauchito — Llega el perro»): una base por tanda y variantes que cambian una sola parte, para poder animarlos como un flipbook.

## Cómo usarlo

1. **Una conversación por animalito.** Así la AI mantiene al bicho igual de una imagen a la otra. Empezá por los de la V1: carpincho y hornero.
2. **Mensaje 1 de cada conversación:** el bloque «Estilo, para pegar primero» de la sección siguiente, con las 7 imágenes de `kit_animalitos/` adjuntas.
3. **Después, la ficha del animalito:** primero su base (`_quieto_a`), después las ediciones sobre esa base, de a una, y al final las imágenes nuevas del mismo lienzo y el plano de cerca.
4. **Guardá cada imagen** en `escena_animalitos/<id>/` con el nombre exacto de la tabla (por ejemplo `escena_animalitos/carpincho/carpincho_siesta.png`). Esa carpeta queda local, como `escena_perro/`.
5. **Si una sale corrida o cambiada,** pedí: «Volvé a hacerla partiendo de \[la base\]; la posición y el tamaño no se pueden mover.»

Las siluetas del elenco no se piden: el importador las saca rellenando de negro cada `_quieto_a`. La sombra en el piso tampoco: la pone la app (`GroundShadow`), igual que al perro y a las gallinas.

## Estilo común

Los ocho son del mismo fieltro que Paucho, el perro y Michi, con la luz arriba a la izquierda y sin contorno negro (guía visual, P5 y MA-01 a MA-09). Los ojos copian a los del perro y Michi, que ya están aprobados: grandes, marrón casi negro, con un brillo blanco arriba a la izquierda.

- **Material:** fieltro suave y mullido, como un peluche hecho a mano; sombra propia suave, sin brillo metálico ni plástico.
- **Forma:** chibi, cabeza grande, cuerpo redondeado, patas cortas. Tierno, nunca peligroso: garras chicas, picos redondeados, el yacaré sin dientes a la vista.
- **Ropa:** ninguna, salvo el accesorio del nivel 4 (un pañuelito o un moño de lana atado al cuello). Nada de sombreros, anteojos ni gorras.
- **Lienzo de campo:** 1024×1024, fondo transparente. El bicho de cuerpo entero, de tres cuartos mirando hacia la izquierda, con las patas sobre una línea de piso a 960 px y ocupando unos 800 px de ancho o de alto, lo que llegue primero. Sin sombra en el piso, sin halo ni borde blanco.
- **Lienzo de cerca:** 1254×1254, fondo transparente, como `perro_b1_mira`: de frente, del pecho para arriba, llenando el cuadro y mirando a cámara.
- **Tamaño en la escena:** no lo decide la AI. Todos se dibujan llenando el lienzo y la app los escala con la tabla de abajo (MA-02).

### Kit para adjuntar

Está en `kit_animalitos/` (local, en la Mac):

| Archivo | Qué muestra |
| --- | --- |
| `01_paucho_cuerpo_entero.png` | Paucho, el modelo de material y luz |
| `02_paucho_de_cerca.png` | El plano de cerca de los diálogos |
| `03_perro_y_michi.png` | Los dos animales aprobados: ojos, fieltro, proporciones |
| `04_gallinas.png` | Animales chicos del campo, como se ven en el Área 2 |
| `05_donde_viven_area2.png` | La escena donde van a vivir |
| `06_variantes_alineadas.png` | Misma imagen con una sola parte cambiada (el parpadeo) |
| `07_objetos_estilo.png` | Paucho, el perro y objetos del mundo, para la escala |

### Estilo, para pegar primero

```
Te adjunto referencias de una app de hábitos con un gauchito chibi, Paucho, y su mundo de fieltro: 01 y 02 son Paucho; 03 son su perro y su gato; 04 son las gallinas; 05 es el campo donde viven; 06 muestra cómo quiero las variantes (la misma imagen con una sola parte cambiada); 07 muestra objetos del mismo mundo.

Vamos a dibujar un animalito autóctono de Argentina que se suma a la familia de Paucho. Reglas para todas las imágenes de esta conversación:
- Mismo estilo que el perro y el gato de la referencia 03: fieltro suave y mullido como un peluche hecho a mano, chibi (cabeza grande, cuerpo redondeado, patas cortas), luz arriba a la izquierda, sombra propia suave, sin contorno negro, sin brillo plástico.
- Ojos como los del perro y el gato: grandes, marrón casi negro, con un brillo blanco arriba a la izquierda.
- Tierno, nunca peligroso: garras chicas, pico o boca redondeados, nada de dientes a la vista.
- Sin ropa: nada de sombreros, anteojos ni gorras.
- Fondo transparente (PNG). Sin sombra en el piso, sin halo ni borde blanco alrededor, sin texto.
- Voy a animarlo cambiando imágenes rápido, como un flipbook. Cuando te pida editar una imagen, cambiá SOLO lo que te diga: el resto queda igual píxel por píxel, en el mismo lugar y del mismo tamaño.

No dibujes nada todavía. En el próximo mensaje te digo qué animal es.
```

## Las 9 imágenes de cada animalito

Cada bicho tiene dos tandas: 6 imágenes de campo (1024×1024) y 3 de cerca (1254×1254). En cada tanda, la primera es la base y las ediciones cambian una sola parte. `<id>` es el nombre del bicho en minúsculas y sin tilde: `carpincho`, `hornero`, `mulita`, `lechucita`, `carancho`, `nandu`, `yacare`, `vizcacha`.

| # | Archivo | Cómo se pide | Qué se ve | Para qué |
| --- | --- | --- | --- | --- |
| 1 | `<id>_quieto_a.png` | Imagen nueva | La base: cuerpo entero, tranquilo, mirando a cámara | Vive en la estancia; silueta del elenco |
| 2 | `<id>_quieto_b.png` | Edición de 1 | Un movimiento chico que dice su ficha | Segundo cuadro del reposo, como las gallinas |
| 3 | `<id>_parpadeo.png` | Edición de 1 | Solo los ojos, cerrados | Parpadea cada 3 a 6 s (MA-05) |
| 4 | `<id>_accesorio.png` | Edición de 1 | Solo el accesorio atado al cuello | Cariño nivel 4 |
| 5 | `<id>_gesto.png` | Nueva, mismo lienzo | Su gesto propio | Lo que hace en la estancia y al tocarlo |
| 6 | `<id>_siesta.png` | Nueva, mismo lienzo | Dormido, ojos cerrados | Su siesta; nivel 5, al lado de Paucho en el cuarto |
| 7 | `<id>_cerca.png` | Imagen nueva | De cerca, mirando a cámara, boca cerrada | La llegada: Paucho lo presenta |
| 8 | `<id>_cerca_parpadeo.png` | Edición de 7 | Solo los ojos, cerrados | Parpadear en la llegada |
| 9 | `<id>_cerca_feliz.png` | Edición de 7 | Ojos cerrados de felicidad, sonrisa grande | Le gustó el nombre (los corazones los pone la app) |

El ñandú suma una décima, `nandu_frena.png`, porque su gesto son dos cuadros.

### Los cuatro mensajes que se repiten

En cada ficha, los textos entre comillas van en lugar de `[…]`.

**Edición de la base de campo (imágenes 2, 3 y 4):**

```
Editá la imagen <id>_quieto_a. Cambiá SOLO [la parte]. Todo lo demás tiene que quedar exactamente igual, en el mismo lugar y del mismo tamaño: mismo lienzo 1024x1024, misma pose, mismas patas sobre la misma línea de piso, mismos colores. Fondo transparente, sin sombra en el piso. Llamala <id>_[nombre].
```

**Imagen nueva en el mismo lienzo (imágenes 5 y 6):**

```
Imagen nueva, <id>_[nombre]: el mismo animal de <id>_quieto_a, del mismo tamaño y con las patas sobre la misma línea de piso, en el mismo lienzo 1024x1024, ahora [la pose]. Mismos colores, mismas manchas, mismo fieltro. Fondo transparente, sin sombra en el piso, sin halo ni borde blanco.
```

**Base de cerca (imagen 7):**

```
Imagen nueva, <id>_cerca: el mismo animal de <id>_quieto_a, de cerca, de frente, del pecho para arriba, llenando el cuadro como Paucho en la referencia 02 y el perro en la referencia 06. Mira a cámara con la boca cerrada, cara de curioso y contento. [Lo propio de su cara]. Lienzo 1254x1254, cuadrado. Fondo transparente (PNG), sin sombra, sin halo ni borde blanco.
```

**Edición de la base de cerca (imágenes 8 y 9):**

```
Editá la imagen <id>_cerca. Cambiá SOLO [la parte]. Todo lo demás tiene que quedar exactamente igual, en el mismo lugar: mismo lienzo 1254x1254, misma posición de la cabeza y del cuerpo, mismos colores. Fondo transparente. Llamala <id>_[nombre].
```

Los dos textos de cerca son iguales para todos: `cerca_parpadeo` = «los ojos: cerrados, como en un parpadeo»; `cerca_feliz` = «los ojos: cerrados de felicidad, como dos arquitos, y la boca: una sonrisa grande y contenta».

### Tamaño en la escena

Lo aplica la app, no la AI. Es el alto del bicho en reposo dividido por el alto de Paucho (MA-02; los que la guía no fija son propuesta).

| Animalito | Alto / Paucho | Fase |
| --- | --- | --- |
| Carpincho (echado) | 0,45 | V1 |
| Hornero | 0,18 | V1 |
| Mulita | 0,28 | V2 |
| Lechucita | 0,30 | V2 |
| Carancho | 0,45 | V2 |
| Ñandú | 1,10 | Más adelante |
| Yacaré (echado; largo ≈ 0,9) | 0,25 | Más adelante |
| Vizcacha | 0,38 | Más adelante |

## Los ocho animalitos

Van en el orden en que entran al juego: V1, V2 y más adelante. Cada ficha trae la base lista para pegar y, para el resto, la frase que va en el mensaje que se repite.

### Carpincho · V1 · `carpincho`

Llega en el casillero 20 del primer evento. Duerme la siesta al sol; es el más deseado.

```
Imagen nueva, carpincho_quieto_a: un carpincho (capibara) chibi de fieltro. Pelaje marrón dorado tupido, hocico grande y cuadrado un poco más oscuro, orejitas chicas y redondas, patas cortas. Echado sobre la panza con las patas delanteras adelante, de tres cuartos mirando hacia la izquierda, la cabeza levantada mirando a cámara, con cara de pura calma y los párpados un poco caídos.
Lienzo 1024x1024, cuadrado. Cuerpo entero, unos 800 px de ancho, la panza apoyada sobre una línea de piso a 960 px. Fondo transparente (PNG), sin sombra en el piso, sin halo ni borde blanco.
```

**Ediciones de `carpincho_quieto_a`:**

- `carpincho_quieto_b`: «la cabeza: apenas más baja, como si respirara hondo y se acomodara»
- `carpincho_parpadeo`: «los ojos: cerrados, como en un parpadeo»
- `carpincho_accesorio`: «el cuello: atale un pañuelito verde con un nudo chico al costado»

**Nuevas en el mismo lienzo:**

- `carpincho_gesto`: «bostezando con la boca bien abierta y los ojos cerrados, sin dientes a la vista»
- `carpincho_siesta`: «durmiendo al sol, ojos cerrados, el mentón apoyado en el piso, con un benteveo chiquito (pajarito amarillo y marrón) dormido sobre su cabeza»

**De cerca** (`carpincho_cerca`): «Hocico grande y cuadrado, orejitas chicas, cara de pura calma.»

### Hornero · V1 · `hornero`

Llega asegurado en la salida 5, la segunda semana. Lleva barro a su nido.

```
Imagen nueva, hornero_quieto_a: un hornero chibi de fieltro, pajarito redondo. Lomo y alas marrón rojizo, pecho y panza crema, una cejita clara sobre cada ojo, cola corta rojiza, pico corto y fino con la punta redondeada, patitas finas. Parado sobre las dos patitas, de tres cuartos mirando hacia la izquierda, con la cabeza girada hacia cámara, contento y curioso.
Lienzo 1024x1024, cuadrado. Cuerpo entero, unos 800 px de alto, las patitas sobre una línea de piso a 960 px. Fondo transparente (PNG), sin sombra en el piso, sin halo ni borde blanco.
```

**Ediciones de `hornero_quieto_a`:**

- `hornero_quieto_b`: «la cabeza: girada un poco hacia arriba, mirando de costado, curioso»
- `hornero_parpadeo`: «los ojos: cerrados, como en un parpadeo»
- `hornero_accesorio`: «el cuello: atale un moño de lana rojo»

**Nuevas en el mismo lienzo:**

- `hornero_gesto`: «llevando en el pico una bolita de barro marrón, con las alas un poco abiertas, contento y apurado»
- `hornero_siesta`: «dormido parado sobre las dos patitas, esponjado como una bolita, la cabeza hundida entre las plumas, ojos cerrados»

**De cerca** (`hornero_cerca`): «Pecho crema esponjado, cejita clara sobre cada ojo, pico corto con la punta redondeada.»

### Mulita · V2 · `mulita`

Llega al juntar el recuerdo raro «Mulita cruzando» (Monte). Se hace bolita cuando la tocás.

```
Imagen nueva, mulita_quieto_a: una mulita (armadillo de la pampa) chibi de fieltro. Caparazón redondeado de bandas color arena rosado, cabeza chica con hocico largo y fino, orejas paradas, cola fina con anillitos, patitas cortas con garritas chicas. Parada en las cuatro patas, de tres cuartos mirando hacia la izquierda, la cabeza girada hacia cámara, tímida y simpática.
Lienzo 1024x1024, cuadrado. Cuerpo entero, unos 800 px de ancho, las patas sobre una línea de piso a 960 px. Fondo transparente (PNG), sin sombra en el piso, sin halo ni borde blanco.
```

**Ediciones de `mulita_quieto_a`:**

- `mulita_quieto_b`: «las orejas un poco hacia atrás y el hocico apenas levantado, olfateando»
- `mulita_parpadeo`: «los ojos: cerrados, como en un parpadeo»
- `mulita_accesorio`: «el cuello: atale un pañuelito celeste con un nudo chico al costado»

**Nuevas en el mismo lienzo:**

- `mulita_gesto`: «hecha bolita: el caparazón cerrado como una pelota, solo asoman la punta del hocico, las orejitas y los ojos»
- `mulita_siesta`: «echada durmiendo, el hocico apoyado entre las patas delanteras, ojos cerrados»

**De cerca** (`mulita_cerca`): «Hocico largo y fino, orejas paradas, la primera banda del caparazón asomando sobre los hombros.»

### Lechucita · V2 · `lechucita`

Llega con la amistad «Amigos del alma» (30 días juntos). Gira la cabeza y te mira.

```
Imagen nueva, lechucita_quieto_a: una lechucita vizcachera chibi de fieltro. Cuerpo redondo marrón con pintitas blancas, pecho claro con rayitas marrones, cara redonda con cejas blancas grandes, pico chiquito y curvo, patas largas y finas color beige. Los ojos como los del perro de la referencia 03, no amarillos. Parada sobre las dos patas, de frente con el cuerpo un poco girado hacia la izquierda, mirando a cámara.
Lienzo 1024x1024, cuadrado. Cuerpo entero, unos 800 px de alto, las patas sobre una línea de piso a 960 px. Fondo transparente (PNG), sin sombra en el piso, sin halo ni borde blanco.
```

**Ediciones de `lechucita_quieto_a`:**

- `lechucita_quieto_b`: «la cabeza: inclinada hacia un costado, curiosa»
- `lechucita_parpadeo`: «los ojos: cerrados, como en un parpadeo»
- `lechucita_accesorio`: «el cuello: atale un moño de lana amarillo»

**Nuevas en el mismo lienzo:**

- `lechucita_gesto`: «de espaldas, con la cabeza girada casi para atrás, mirando a cámara por encima del hombro»
- `lechucita_siesta`: «dormida parada sobre una pata, la otra recogida, esponjada, ojos cerrados como dos rayitas»

**De cerca** (`lechucita_cerca`): «Cara redonda, cejas blancas grandes, pico chiquito y curvo, pintitas blancas en la cabeza.»

### Carancho · V2 · `carancho`

Llega con la primera semana completa de racha de a dos. Le roba la boina a Paucho y se la devuelve.

```
Imagen nueva, carancho_quieto_a: un carancho chibi de fieltro, pájaro pícaro y simpático. Gorrita negra plana en la cabeza, cara naranja, pico grande celeste grisáceo con la punta redondeada, cuello y pecho crema con rayitas finas, cuerpo y alas marrón oscuro, patas amarillas con garritas chicas. Parado sobre las dos patas con el pecho inflado, de tres cuartos mirando hacia la izquierda, cara de travieso mirando a cámara.
Lienzo 1024x1024, cuadrado. Cuerpo entero, unos 800 px de alto, las patas sobre una línea de piso a 960 px. Fondo transparente (PNG), sin sombra en el piso, sin halo ni borde blanco.
```

**Ediciones de `carancho_quieto_a`:**

- `carancho_quieto_b`: «la cabeza: ladeada, con una mirada pícara de costado»
- `carancho_parpadeo`: «los ojos: cerrados, como en un parpadeo»
- `carancho_accesorio`: «el cuello: atale un pañuelito azul con un nudo chico al costado»

**Nuevas en el mismo lienzo:**

- `carancho_gesto`: «con una boina negra de gaucho agarrada en el pico, las alas un poco abiertas, a punto de salir corriendo, cara de travieso»
- `carancho_siesta`: «dormido parado, la cabeza metida entre los hombros, plumas esponjadas, ojos cerrados»

**De cerca** (`carancho_cerca`): «Gorrita negra, cara naranja, pico grande celeste con la punta redondeada, mirada pícara.»

### Ñandú · Más adelante · `nandu`

Llega con el evento de noviembre, el mes de Paucho. Corre sin motivo y frena de golpe: es el cómico.

```
Imagen nueva, nandu_quieto_a: un ñandú chibi de fieltro. Plumaje gris amarronado muy esponjoso, alas cortas con plumas sueltas, cuello largo y fino gris claro, cabeza chica, pico corto y ancho, patas largas y fuertes color gris rosado. Parado, con el cuello en forma de S, de tres cuartos mirando hacia la izquierda, la cabeza girada hacia cámara, cara de despistado feliz.
Lienzo 1024x1024, cuadrado. Cuerpo entero, unos 850 px de alto, las patas sobre una línea de piso a 960 px. Fondo transparente (PNG), sin sombra en el piso, sin halo ni borde blanco.
```

**Ediciones de `nandu_quieto_a`:**

- `nandu_quieto_b`: «el cuello: un poco más bajo y hacia adelante, como si mirara algo en el pasto»
- `nandu_parpadeo`: «los ojos: cerrados, como en un parpadeo»
- `nandu_accesorio`: «el cuello: atale un moño de lana naranja»

**Nuevas en el mismo lienzo:**

- `nandu_gesto`: «corriendo a toda velocidad hacia la izquierda, una pata adelante y otra atrás, el cuello estirado hacia adelante, las plumas al viento, cara de felicidad»
- `nandu_frena`: «frenando de golpe: el cuerpo tirado hacia atrás, las dos patas clavadas adelante, el cuello doblado hacia atrás y las plumas volando hacia adelante, cara de sorpresa»
- `nandu_siesta`: «echado con las patas recogidas debajo del cuerpo, el cuello doblado y la cabeza apoyada sobre el lomo, ojos cerrados»

**De cerca** (`nandu_cerca`): «Cuello largo y fino, cabeza chica, pico corto y ancho, plumas esponjosas en el pecho.»

### Yacaré · Más adelante · `yacare`

Llega con el evento de enero. Toma tereré a la sombra.

```
Imagen nueva, yacare_quieto_a: un yacaré overo chibi de fieltro, tierno y nada peligroso. Verde oliva con manchitas amarillas y negras, panza amarillo claro, escamitas del lomo redondeadas y suaves (nada puntiagudo), hocico ancho, corto y redondeado, boca cerrada en una sonrisa sin dientes a la vista, patas cortas, cola gruesa. Echado de tres cuartos mirando hacia la izquierda, con la cabeza levantada mirando a cámara.
Lienzo 1024x1024, cuadrado. Cuerpo entero, unos 850 px de ancho, la panza sobre una línea de piso a 960 px. Fondo transparente (PNG), sin sombra en el piso, sin halo ni borde blanco.
```

**Ediciones de `yacare_quieto_a`:**

- `yacare_quieto_b`: «la punta de la cola: levantada y doblada hacia arriba»
- `yacare_parpadeo`: «los ojos: cerrados, como en un parpadeo»
- `yacare_accesorio`: «el cuello: atale un pañuelito rosa con un nudo chico al costado»

**Nuevas en el mismo lienzo:**

- `yacare_gesto`: «sentado tranquilo, sosteniendo con una pata delantera una guampa de tereré con bombilla de metal y sorbiendo con los ojos entrecerrados de placer; a su lado, en el piso, una jarra térmica de tereré»
- `yacare_siesta`: «panza arriba, las patitas al aire, ojos cerrados y sonrisa tranquila»

**De cerca** (`yacare_cerca`): «Hocico ancho y redondeado, boca cerrada en una sonrisa sin dientes, ojos arriba de la cabeza.»

### Vizcacha · Más adelante · `vizcacha`

Llega al completar la página de la Loma en la libreta. Junta cosas brillantes en la puerta de su cueva.

```
Imagen nueva, vizcacha_quieto_a: una vizcacha chibi de fieltro, gordita. Pelaje gris con la panza blanca, una franja negra y otra blanca cruzando la cara como un antifaz, bigotes largos y negros, orejas cortas y redondas, cola con la punta oscura. Sentada sobre las patas traseras con las manitos juntas sobre la panza, de tres cuartos mirando hacia la izquierda, la cabeza girada hacia cámara, cara de pícara.
Lienzo 1024x1024, cuadrado. Cuerpo entero, unos 800 px de alto, las patas sobre una línea de piso a 960 px. Fondo transparente (PNG), sin sombra en el piso, sin halo ni borde blanco.
```

**Ediciones de `vizcacha_quieto_a`:**

- `vizcacha_quieto_b`: «la nariz y los bigotes: un poco movidos, olfateando»
- `vizcacha_parpadeo`: «los ojos: cerrados, como en un parpadeo»
- `vizcacha_accesorio`: «el cuello: atale un moño de lana violeta»

**Nuevas en el mismo lienzo:**

- `vizcacha_gesto`: «sentada, abrazando con las dos manitos contra el pecho una tapita de gaseosa dorada que brilla, orgullosa»
- `vizcacha_siesta`: «acurrucada como una bolita, la cola alrededor del cuerpo, ojos cerrados»

**De cerca** (`vizcacha_cerca`): «Antifaz negro y blanco sobre el hocico, bigotes largos, orejas cortas y redondas.»

## La galleta

Es el ícono del mimo gratis que llega con los eventos. Va en su propia conversación, con el mismo mensaje de estilo y `07_objetos_estilo.png` como referencia principal. Se guarda en `escena_animalitos/galleta.png`.

```
Imagen nueva, galleta: un ícono de una galletita para mascotas, de fieltro como los objetos de la referencia 07. Redonda y gordita, color masa dorada con el borde un poco más tostado, con un corazón marcado en el centro y tres pintitas de azúcar. Vista de frente, apenas inclinada, luz arriba a la izquierda, sombra propia suave, sin brillo metálico.
Lienzo 512x512, cuadrado. La galleta centrada, ocupando unos 400 px. Fondo transparente (PNG), sin sombra en el piso, sin halo ni borde blanco.
```

## Antes de entregar

Cada imagen se mira contra esta lista; la que falla se vuelve a pedir.

- [ ] Fondo transparente de verdad: sin cuadriculado pintado, sin halo blanco, sin sombra en el piso.
- [ ] Las ediciones (`quieto_b`, `parpadeo`, `accesorio`, `cerca_parpadeo`, `cerca_feliz`) no se corren: puestas encima de su base, solo cambia la parte pedida.
- [ ] `gesto` y `siesta` tienen el mismo tamaño y la misma línea de piso que `quieto_a`.
- [ ] Mismo fieltro y la misma luz que el perro y Michi; ojos como los de ellos (MA-01, MA-03).
- [ ] Sin ropa humana; solo el accesorio en su imagen (MA-07). El yacaré sin dientes (MA-09).
- [ ] Rellena de negro, `quieto_a` se reconoce a 64 px de alto (PJ-03): es la silueta del elenco.
- [ ] Nombre de archivo exacto, en `escena_animalitos/<id>/`.

## Cuando llegue el arte

1. Un importador nuevo, `design/tools/import_animalitos.py` (como `import_perro.py`), limpia halos, recorta cada tanda con una sola caja, saca las siluetas y pasa todo a `app/public/a/`.
2. Pruebo los tres bichos más el perro y Paucho a 390×844 en las tres áreas, sin que se tapen, y te lo muestro.

## Para decidir

- **Ojos:** la guía visual (MA-03) pide dos puntos negros, pero el perro y Michi ya aprobados tienen ojos grandes con brillo. Este pedido copia al perro y a Michi; si eso queda, hay que corregir MA-03.
- **Tamaño:** el doc 03 dice entre un tercio y la mitad del alto de Paucho; la guía fija el hornero en 0,18 y el ñandú en 1,10. La tabla usa los de la guía.
- **Cantidad:** el doc 03 cuenta 5 imágenes por bicho (40). Acá son 9 por bicho (73), porque el parpadeo y la llegada de cerca siguen el molde del perro. Si hay que recortar, se pueden sacar `quieto_b` y `cerca_parpadeo`.
