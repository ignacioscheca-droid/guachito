# Gauchito — Llega el perro

Oct 29, 2026
## Qué falta

Hoy, cuando terminás la cucha (Área 2), sale un recuadro: «¡Llegó un perro! ¿Cómo le ponemos?», con un ícono chiquito del cachorro y un dado. Es el único animal que se suma a la familia de Paucho y llega en una caja de sistema. Lo queremos con la regla de siempre: que lo cuente Paucho, de cerca, y que el cachorro tenga su entrada.

Ya tenemos al cachorro de cuerpo entero (sentado, contento, saludando, corriendo en 4 cuadros, durmiendo). Faltan dos cosas: **verlo salir de la cucha** y **verlo de cerca**, con la misma cámara del mate (plano medio), tanto solo como en brazos de Paucho.

## La escena, en pasos

| Paso | Qué se ve | Arte |
| --- | --- | --- |
| 1. Un ruido | La obra recién construida; la cucha se sacude sola. Paucho en el campo: «¿Escuchaste eso?» | cucha\_vacia (la sacudo yo) |
| 2. Asoma | Primero la nariz y los ojos, tímido, con las orejas gachas. Después saca la cabeza, levanta las orejas y te mira | cucha\_asoma, cucha\_asoma\_mira |
| 3. Corre | Cruza el campo corriendo hasta Paucho | dog\_run\_1..4 (ya está) |
| 4. De cerca | El cachorro en primer plano: te mira, parpadea, ladea la cabeza y ladra «¡Guau!» | perro\_b1..b4 |
| 5. Paucho lo alza | Paucho de cerca con el cachorro en brazos: «¡Se quiere quedar con nosotros! ¿Cómo le ponemos?». El nombre y el dado van debajo, como cuando le ponés nombre a Paucho | paucho\_perro\_\* |
| 6. Le gusta | El cachorro de cerca, feliz, con corazones: «¡A Pampa le encantó!». Vuelve a la cucha y se sienta | perro\_b4\_feliz, dog\_sit (ya está) |

Un toque saltea al paso 5, como en el festejo del área.

## Las imágenes

Son 11, en tres tandas. Cada tanda tiene una base y variantes que cambian una sola parte.

### Tanda A: la cucha (lienzo 1024×1024)

La cucha de frente, igual a la del Área 2 (techo de tejas, madera, almohadón escocés y el plato azul).

| Archivo | Qué cambia respecto de la base | Para qué |
| --- | --- | --- |
| `cucha_vacia.png` | Es la base: la cucha sola, la puerta oscura | Paso 1, el ruido |
| `cucha_asoma.png` | Sólo la puerta: asoman la nariz y los ojos del cachorro, orejas gachas, tímido | Paso 2 |
| `cucha_asoma_mira.png` | Sólo la puerta: saca la cabeza entera, orejas arriba, mira a cámara contento | Paso 2 |

### Tanda B: el cachorro de cerca (lienzo 1254×1254)

Plano medio como los del mate: el cachorro sentado, de frente, de las patas delanteras para arriba, llenando el cuadro.

| Archivo | Qué cambia respecto de la base | Para qué |
| --- | --- | --- |
| `perro_b1_mira.png` | Es la base: mira a cámara, boca cerrada, orejas arriba | Te conoce |
| `perro_b1_parpadeo.png` | Sólo los ojos, cerrados | Parpadear |
| `perro_b2_ladea.png` | Sólo la cabeza: ladeada, una oreja levantada, curioso | Escucha un nombre |
| `perro_b3_ladra.png` | Sólo la boca: bien abierta, ladrando | «¡Guau!» |
| `perro_b4_feliz.png` | Ojos cerrados de felicidad, lengua afuera, la cola levantada | Le gustó el nombre |

### Tanda C: Paucho con el cachorro en brazos (lienzo 1254×1254)

El mismo encuadre que los planos medios del mate (`mate_b2_habla_*`): Paucho de la cintura para arriba, mirando a cámara, con el cachorro en brazos, apoyado contra el pecho y también mirando a cámara.

| Archivo | Qué cambia respecto de la base | Para qué |
| --- | --- | --- |
| `paucho_perro_cerrada.png` | Es la base: Paucho sonríe con la boca cerrada | Mientras escucha |
| `paucho_perro_abierta.png` | Sólo la boca de Paucho: abierta, hablando | Mientras escribe la línea |
| `paucho_perro_parpadeo.png` | Sólo los ojos de Paucho, cerrados | Parpadear |

## Reglas para que se pueda animar

- **Mismo lienzo y mismo encuadre en cada tanda:** si algo se corre aunque sea un poco, al cambiar de imagen salta.
- **Una parte por vez:** cada variante es la base con sólo lo que dice la tabla cambiado. Lo demás, igual píxel por píxel.
- **Fondo transparente,** sin sombra en el piso y sin halo blanco alrededor.
- **El mismo cachorro de siempre:** crema con manchas marrones, orejas caídas marrones, una mancha alrededor de un ojo, cara de bebé. Mismo estilo de arcilla suave que Paucho.
- **El mismo Paucho:** sombrero marrón con guarda, bigote, pañuelo rojo, camisa crema, poncho al hombro.

El kit para adjuntar está en `kit_perro/` (local): el cachorro en sus poses, el cachorro grande, la cucha recortada, el Área 2 con la cucha, Paucho de cerca hablando, y un ejemplo de variantes alineadas (misma imagen, sólo cambia la boca).

## Para pegar en ChatGPT

Todo en la misma conversación, así mantiene a los personajes. Cada tanda empieza por su base; las variantes se piden editando esa base, de a una.

**Mensaje 1 (con las 6 imágenes del kit adjuntas):**

```
Te adjunto referencias de una app con un gauchito chibi, Paucho, y su cachorro (01 y 02 son el cachorro; 03 es su cucha; 04 es el campo donde está la cucha; 05 es Paucho de cerca; 06 muestra cómo quiero las variantes: la misma imagen con una sola parte cambiada).

Voy a animar la llegada del cachorro cambiando imágenes rápido, como un flipbook. Por eso, dentro de cada tanda, todas las imágenes tienen que ser idénticas salvo la parte que te diga.

Imagen 1, cucha_vacia: la cucha de la referencia 03, de frente, igual (techo de tejas rojas, madera clara, almohadón escocés rojo, plato azul al costado). La puerta, oscura y vacía.
Lienzo 1024x1024, cuadrado. La cucha centrada, apoyada cerca del borde inferior. Fondo transparente (PNG), sin sombra en el piso, sin halo ni borde blanco.
```

**Mensajes 2 y 3, de a uno, sobre cucha\_vacia:**

```
Editá la imagen cucha_vacia. Cambiá SOLO la puerta. Todo lo demás tiene que quedar exactamente igual, en el mismo lugar: mismo lienzo 1024x1024, misma cucha, techo, almohadón y plato. Fondo transparente.
```

1. **cucha\_asoma:** «en la puerta asoman sólo la nariz y los ojos del cachorro de la referencia 01, tímido, con las orejas gachas»
2. **cucha\_asoma\_mira:** «el cachorro saca la cabeza entera por la puerta, con las orejas arriba, y mira a cámara contento»

**Mensaje 4, la base del cachorro de cerca:**

```
Imagen nueva, perro_b1_mira: el cachorro de las referencias 01 y 02, de cerca, sentado de frente, encuadrado de las patas delanteras para arriba, llenando el cuadro como Paucho en la referencia 05. Mira a cámara con la boca cerrada y las orejas arriba, cara de bebé curioso. Mismo cachorro: crema, manchas marrones, orejas caídas marrones, mancha alrededor de un ojo.
Lienzo 1254x1254, cuadrado. Fondo transparente (PNG), sin sombra, sin halo ni borde blanco.
```

**Mensajes 5 a 8, de a uno, sobre perro\_b1\_mira:**

```
Editá la imagen perro_b1_mira. Cambiá SOLO [la parte]. Todo lo demás tiene que quedar exactamente igual, en el mismo lugar: mismo lienzo 1254x1254, misma posición del cachorro, manchas y orejas. Fondo transparente.
```

1. **perro\_b1\_parpadeo:** «los ojos: cerrados, como en un parpadeo»
2. **perro\_b2\_ladea:** «la cabeza: ladeada hacia un costado, con una oreja un poco levantada, curioso, como cuando un perro escucha algo nuevo»
3. **perro\_b3\_ladra:** «la boca: bien abierta, ladrando contento»
4. **perro\_b4\_feliz:** «los ojos cerrados de felicidad, la lengua afuera y la cola levantada detrás»

**Mensaje 9, la base de Paucho con el cachorro:**

```
Imagen nueva, paucho_perro_cerrada: Paucho exactamente como en la referencia 05 (mismo encuadre, tamaño y posición de la cabeza, mismo sombrero, bigote, pañuelo rojo, camisa y poncho), pero ahora tiene al cachorro de la referencia 01 en brazos, apoyado contra el pecho; los dos miran a cámara. Paucho sonríe con la boca cerrada.
Lienzo 1254x1254, cuadrado. Fondo transparente (PNG), sin sombra, sin halo ni borde blanco.
```

**Mensajes 10 y 11, de a uno, sobre paucho\_perro\_cerrada:**

```
Editá la imagen paucho_perro_cerrada. Cambiá SOLO [la parte]. Todo lo demás tiene que quedar exactamente igual, en el mismo lugar: mismo lienzo 1254x1254, misma posición de Paucho y del cachorro. Fondo transparente.
```

1. **paucho\_perro\_abierta:** «la boca de Paucho: abierta, hablando contento»
2. **paucho\_perro\_parpadeo:** «los ojos de Paucho: cerrados, como en un parpadeo»

Si una sale corrida o con algo distinto, pedí: «Volvé a hacerla partiendo de \[la base\]; la posición no se puede mover.» Guardá las 11 en `escena_perro/` con esos nombres.

## Nombres para el dado

El dado tira nombres bien criollos. Ya están en la app: Pampa, Facón, Tero, Ñandú, Chimichurri, Chamamé, Malambo, Baqueano, Locro, Alfajor, Mate, Chispa, Canela, Tango, Bandido y Ombú. Si querés sumar o sacar alguno, decime.

## Cuando llegue el arte

1. Un importador (`design/tools/import_perro.py`, como el del mate) limpia los halos, recorta cada tanda con una misma caja y las pasa a `app/public/a/`.
2. La escena reemplaza el recuadro de hoy (`DogName` en Welcomes.tsx), en Home, en el lugar de la ceremonia de desbloqueo.
3. Paucho de cerca con el cachorro usa el mismo `PauchoTalk` (boca que se mueve mientras escribe).
4. Lo pruebo a 390×844 y te lo muestro.
