# Gauchito — El cuarto de Paucho: todo el arte

Oct 14, 2026
Un solo mensaje para ChatGPT con todo el arte del cuarto de Paucho: 10 imágenes. Con eso alcanza para implementarlo completo en la app: 16 lugares con 3 opciones cada uno, las animaciones, las poses de Paucho, los animales y los íconos de la tienda.

## Qué adjuntar

Adjuntá estas seis imágenes de kit\_build/, en este orden, y pegá el mensaje de abajo. Guardá cada resultado en arte\_build/cuarto/ con el nombre que indica.

1. **16\_cuarto\_referencia.png**: el cuarto que te gustó. Es la referencia de estilo y de cámara.
2. **17\_cuarto\_mapa.png**: el mismo cuarto en greybox, con los 16 lugares numerados, el lugar libre de Paucho y el del perro.
3. **13\_area\_casa\_v2.png**: el rancho, que es lo que se ve por la ventana.
4. **03\_paucho\_parado.png**
5. **05\_paucho\_vistas.png**
6. **08\_perro.png**

El mapa lo genera design/tools/room\_map.py, y esas mismas cajas son las que va a usar la app para recortar cada pieza.

## El mensaje

> Te adjunto seis imágenes, en este orden:
>
> - el cuarto de un gaucho, que es la referencia de estilo y de cámara;
> - un mapa de ese mismo cuarto, con lugares numerados;
> - un rancho de campo, que es lo que se ve por la ventana;
> - un gaucho parado;
> - el mismo gaucho en varias vistas;
> - un perro.
>
> Necesito 10 imágenes para una app donde el jugador decora este cuarto, eligiendo entre tres opciones para cada lugar. Generalas de a una, en este orden, y nombrá cada una como indico.
>
> **Reglas para todas:**
>
> - El mismo estilo de la referencia: 3D tipo juguete, luz cálida y colores de campo.
> - Tamaño vertical de 1024 × 1536.
> - Sin texto, letras ni números en ningún objeto.
>
> **Reglas para las cuatro primeras (los cuartos):**
>
> - Son ediciones exactas, con la misma cámara, la misma luz y el mismo encuadre que el cuarto vacío. No muevas las paredes, las vigas, la ventana, el estante ni el piso.
> - Cada cosa va en su lugar del mapa y no toca a ninguna otra: entre dos cosas se tiene que ver un poco de piso o de pared.
> - Cada cosa lleva su sombrita en el piso o en la pared, justo debajo o detrás de ella.
> - La luz entra solo por la ventana. Los faroles, las velas y los veladores van apagados, o con una llamita chica que no ilumine la pared.
> - Sin personas ni animales.
> - El lugar marcado "Lugar libre" (el centro del piso) queda vacío, salvo la alfombra del lugar 8.
> - El mapa es solo para ubicar las cosas: no copies sus colores, cajas, números ni textos.
> - De la mitad para abajo, el piso queda vacío.
>
> 1. **cuarto\_vacio** (editá la imagen del cuarto):
>    - **Sacá todo lo que se puede mover:**
>      - la cama, el baúl, la guitarra y las botas;
>      - el aparador, la mesa con todo lo de arriba y la mecedora;
>      - el reloj, los dos cuadros, los sombreros, el lazo y el pañuelo;
>      - los postigos y la maceta de la ventana;
>      - todo lo que hay en los estantes, y el estante de abajo entero.
>    - **Quedan:**
>      - las vigas del techo y las paredes;
>      - la ventana, con su marco de madera y su alféizar;
>      - el estante de arriba, vacío;
>      - el piso liso color terracota, como en la referencia;
>      - el sol que entra por la ventana y se dibuja en el piso.
>    - **Por la ventana** se ve el rancho de la imagen del rancho, chiquito y lejos, con el campo, las sierras y un cielo celeste.
> 2. **cuarto\_1** (editá cuarto\_vacio): agregá una cosa en cada lugar del mapa. Son las opciones simples, de un rancho recién armado:
>    1. Un catre de madera simple, con una frazada gris y una almohada.
>    2. Dos cajones de madera apilados, con una vela apagada encima.
>    3. Una mesa de tablones con patas en X, con la tapa vacía.
>    4. *(no va nada)*
>    5. Un banquito de madera de tres patas.
>    6. Un cajón de fruta con una manta doblada encima.
>    7. Un par de alpargatas.
>    8. Un cuero de vaca blanco y negro, en el piso.
>    9. Un plato de lata con agua.
>    10. Una cortina de arpillera, recogida a un costado de la ventana.
>    11. Un malvón rojo en una maceta de barro, sobre el alféizar.
>    12. Un potus en maceta, con las hojas colgando del estante.
>    13. Una guitarra criolla colgada de un clavo, acostada.
>    14. Un almanaque de almacén con un paisaje.
>    15. Un cuadro chico de un molino.
>    16. Un clavo con un sombrero.
> 3. **cuarto\_2** (editá cuarto\_vacio, no la anterior): lo mismo, con las opciones intermedias:
>    1. La cama de madera con matra pampa a rayas y almohadones, como la de la referencia.
>    2. El aparador de madera con puertas de vidrio, como el de la referencia.
>    3. Una mesa redonda de madera con mantel a cuadros rojo y blanco, con la tapa vacía.
>    4. *(no va nada)*
>    5. Una silla de madera con asiento de paja.
>    6. El baúl de madera con herrajes, como el de la referencia.
>    7. Las botas de cuero, como las de la referencia.
>    8. Una alfombra tejida pampa, rectangular.
>    9. Un bowl de barro pintado, con un hueso al lado.
>    10. Los postigos verdes de madera, abiertos, como los de la referencia.
>    11. Un cactus en una lata, sobre el alféizar.
>    12. Un caballito de madera y unos libros.
>    13. Un bombo legüero colgado, con sus palillos.
>    14. Un reloj de pared redondo, de madera.
>    15. Un tejido pampa enmarcado.
>    16. El perchero de madera con sombrero, lazo y pañuelo, como el de la referencia.
> 4. **cuarto\_3** (editá cuarto\_vacio): lo mismo, con las opciones más lujosas, de estancia:
>    1. Una cama de estancia de hierro forjado, con un cuero de vaca y almohadones bordados.
>    2. Una cómoda pintada con fileteado porteño, con flores y volutas de colores.
>    3. La mesa de truco octogonal con paño verde, como la de la referencia, con la tapa vacía.
>    4. *(no va nada)*
>    5. La mecedora tejida con una manta, como la de la referencia.
>    6. Un baúl de cuero con tachas de bronce.
>    7. Unas botas de potro con espuelas.
>    8. Una alfombra de lana de oveja, mullida y color crudo.
>    9. Dos bowls, uno de agua y uno de comida, en una base de madera.
>    10. Cortinas tejidas a telar con flecos, recogidas con lazos.
>    11. El alféizar vacío: ahí se va a sentar un gato que agregamos aparte.
>    12. El gramófono con bocina de bronce, como el de la referencia.
>    13. Un acordeón de botones colgado de un clavo.
>    14. El reloj de péndulo de madera tallada, como el de la referencia, pero sin péndulo: la caja de vidrio vacía, porque el péndulo lo agregamos aparte para que se mueva.
>    15. Tres postales de viaje clavadas con chinches: un lago con montañas nevadas, un bosque y un faro.
>    16. Un perchero tallado con un rebenque, unas boleadoras y un poncho.
> 5. **cuarto\_sueltos**: una imagen nueva, con fondo transparente, con cada cosa bien separada de las otras. Todo va al mismo tamaño que tendría en cuarto\_3 y visto con la misma cámara:
>    - Para arriba de la mesa, vistos un poco desde arriba como en la referencia:
>      - un mate de calabaza con bombilla y un termo;
>      - cartas de truco españolas desparramadas, con el ancho de espadas boca arriba;
>      - una libreta abierta con un lápiz.
>    - El péndulo del reloj de cuarto\_3 solo, con su varilla y su disco de bronce, colgando derecho.
>    - Tres notas musicales doradas sueltas, de distintos tamaños.
> 6. **paucho\_cuarto**: una imagen nueva, con fondo transparente. El gaucho de las referencias, con el mismo estilo, la misma ropa y las mismas proporciones, en tres poses de cuerpo entero. Las tres van del mismo tamaño, paradas sobre la misma línea, bien separadas y sin sombra:
>    - parado de frente, contento, con los brazos sueltos;
>    - festejando, con los dos brazos arriba y la boca abierta de alegría;
>    - señalando con una mano hacia su derecha, sonriendo.
> 7. **paucho\_cuarto\_ojos** (editá paucho\_cuarto): cerrales los ojos a las tres poses, con los párpados relajados como en un parpadeo. No cambies nada más y dejá el fondo transparente.
> 8. **animales\_cuarto**: una imagen nueva, con fondo transparente y cada uno bien separado:
>    - **Michi**, un gatito atigrado naranja del mismo estilo:
>      - sentado de frente, con la cola alrededor de las patas;
>      - durmiendo enroscado.
>    - **El perro de la referencia:**
>      - echado en el piso, despierto, con la cola hacia un lado;
>      - igual, con la cola hacia el otro lado;
>      - durmiendo.
>
>    El gato tiene que caber en el alféizar de la ventana. El perro va del tamaño que tendría echado adelante, en el piso del cuarto.
> 9. **animales\_cuarto\_ojos** (editá animales\_cuarto): cerrale los ojos al gato sentado y a los dos perros despiertos. No cambies nada más y dejá el fondo transparente.
> 10. **iconos\_cuarto**: una imagen nueva, con fondo transparente. Doce íconos 3D tipo juguete, del mismo estilo, en una grilla de 3 columnas por 4 filas. Cada ícono es del mismo tamaño y va bien separado de los otros:
>     1. una herradura dorada (la moneda);
>     2. una estrella dorada con brillo;
>     3. un candado;
>     4. un tilde blanco en un círculo verde;
>     5. una cama;
>     6. una mesa con un mate;
>     7. un cuadro con marco;
>     8. una ventana con cortinas;
>     9. una alfombra;
>     10. una postal con montañas nevadas;
>     11. un corazón rojo;
>     12. una bolsita de cuero llena de herraduras doradas.

Si ChatGPT hace una sola imagen por respuesta, contestá: "Seguí con la siguiente". Si en un cuarto cambia algo que no pediste, contestá: "Volvé a cuarto\_vacio y hacé de nuevo \[nombre\], agregando solo lo que te pedí".

## El reparto

Son 16 lugares, con 3 opciones cada uno. 6 opciones son premium ★: solo las pueden comprar los suscriptores de Gauchito Premium, y también cuestan herraduras. Otras 6 no se compran: 3 llegan con el viaje al sur y 3 con la amistad. El resto se paga con herraduras, y los precios son un primer tiro para ajustar jugando.

| # | Lugar | Opción 1 (cuarto\_1) | Opción 2 (cuarto\_2) | Opción 3 (cuarto\_3) |
| --- | --- | --- | --- | --- |
| 1 | Cama | Catre · 30 (la primera compra) | Cama con matra · 140 | ★ Cama de estancia · 260 |
| 2 | Bajo la ventana | Cajones con vela · 30 | Aparador con vidrios · 120 | Cómoda fileteada · 200 |
| 3 | Mesa | Mesa de tablones · 50 | Mesa con mantel a cuadros · 120 | ★ Mesa de truco · 250 |
| 4 | Sobre la mesa | Mate y termo · 30 | Cartas de truco · 50 | La libreta · amistad (Compañeros) |
| 5 | Asiento | Banquito · 30 | Silla de paja · 90 | ★ Mecedora · 220 |
| 6 | Pie de la cama | Cajón con manta · 40 | Baúl de madera · 100 | Baúl de cuero · viaje al sur |
| 7 | Calzado | Alpargatas · 20 | Botas de cuero · 60 | Botas de potro · amistad (Amigos) |
| 8 | Alfombra | Cuero de vaca · 60 | Alfombra pampa · 120 | Lana de oveja · viaje al sur |
| 9 | Plato del perro | Plato de lata · 20 | Bowl de barro · 50 | Bowls con base · 90 |
| 10 | Cortinas | Arpillera · 30 | Postigos verdes · 100 | Cortinas de telar · 160 |
| 11 | Alféizar | Malvón · 30 | Cactus en lata · 40 | ★ Michi, el gatito · 300 |
| 12 | Estante | Potus · 40 | Caballito y libros · 60 | ★ Gramófono · 240 |
| 13 | Pared sobre la cama | Guitarra · 80 | Bombo legüero · 120 | Acordeón · 180 |
| 14 | Reloj | Almanaque · 30 | Reloj redondo · 100 | ★ Reloj de péndulo · 240 |
| 15 | Cuadro | Molino · 50 | Tejido pampa · 80 | Postales del sur · viaje al sur |
| 16 | Perchero | Clavo con sombrero · 20 | Perchero completo · 80 | Perchero con boleadoras · amistad (Compadres) |

**Cómo se desbloquea**

- **Al abrir la casita,** el cuarto está vacío y la primera compra obligada es el catre.
- **El plato del perro** aparece en la tienda recién cuando llega el perro.
- **Lo que viene de un viaje o de la amistad** se ve en la tienda con lo que falta para conseguirlo, y cuando llega se pone gratis.
- **Lo premium**, sin la suscripción, se puede mirar pero no comprar. En la build de prueba, el menú oculto va a tener un interruptor para simular que sos premium.

## Qué vuelve y para qué

| Archivo | Qué es | Qué hace la app |
| --- | --- | --- |
| cuarto\_vacio.png | El cuarto sin nada | Es el fondo, y el cuarto del día que se abre la casita |
| cuarto\_1.png | Las 15 opciones simples, en su lugar | Recorta cada pieza comparándola con el cuarto vacío |
| cuarto\_2.png | Las intermedias | Lo mismo |
| cuarto\_3.png | Las de estancia | Lo mismo |
| cuarto\_sueltos.png | Lo de arriba de la mesa, el péndulo y las notas | La mesa cambia, pero lo de arriba se apoya en cualquiera. El péndulo oscila y las notas salen del gramófono |
| paucho\_cuarto.png | Paucho parado, festejando y señalando | Parado en el cuarto; festeja cada compra; señala la cama en la primera compra |
| paucho\_cuarto\_ojos.png | Las mismas tres poses, con los ojos cerrados | Paucho parpadea |
| animales\_cuarto.png | Michi y el perro | Michi se sienta y duerme la siesta en la ventana; el perro mueve la cola o duerme sobre la alfombra |
| animales\_cuarto\_ojos.png | Los mismos, con los ojos cerrados | Los animales parpadean |
| iconos\_cuarto.png | 12 íconos | Moneda, premium, candado, puesto, pestañas de la tienda, viaje, amistad y compra |

**Lo que anima la app sin pedir más arte:**

- el vapor del mate;
- el brillo de la vela y del farol;
- el balanceo de las cortinas y del potus;
- la mecedora, que se hamaca al tocarla;
- cada cosa que tocás da un saltito;
- al comprar, la pieza aparece con polvito, brillos y anillo dorado, como las obras.

Las miniaturas de la tienda salen de los mismos recortes.

**Antes de mandármelo, revisá:**

- [ ] Pasá rápido entre cuarto\_vacio y cada cuarto: las paredes, la ventana, el estante y el piso no se mueven, y solo aparecen las cosas.
- [ ] Ninguna cosa toca a la de al lado.
- [ ] Ningún farol ni vela ilumina la pared.
- [ ] El reloj de cuarto\_3 no tiene péndulo, y el alféizar de cuarto\_3 está vacío.
- [ ] Las imágenes 5 a 10 tienen el fondo transparente, no blanco ni a cuadritos.
- [ ] Las versiones con los ojos cerrados son iguales a las originales, salvo los ojos.
