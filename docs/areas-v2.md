# Estancia · Áreas 1 a 3

El rancho, el taller del abuelo y el hogar de Lucero usan las capas aprobadas de la segunda revisión. La rama de juego conserva la clave gauchito.v2, los índices de JOURNEY y los identificadores anteriores. En particular, aljibe identifica la hamaca, gallinero la camioneta, corral el establo y bebedero el potrero. El viaje sigue entre el sexto y el séptimo trabajo de construcción.

El manifiesto app/src/game/estancia.json está ordenado de atrás hacia adelante. Las coordenadas y hit se expresan en el lienzo de 1024 × 1536. Cada capa tiene un id estable, el nombre de archivo compartido src en public/a/estancia, las etapas visibles stages y el pivote relativo pivot. La primera etapa es 0. Las imágenes llegada se reservan para vistas estáticas. No ejecutar los importadores de áreas anteriores para regenerar este arte.

Estancia conserva los elementos comunes durante la transición. Solo salen y entran las capas que cambian de etapa. Las poses de reposo se sustituyen por Paucho cuando trabaja, celebra o lleva ropa personalizada. El cachorro aparece antes de la adopción solo en el taller. La adopción sigue dependiendo de la cucha.

Para verificar, ejecutar npm run verify en app. Probar también el mapa, el trabajo en curso y la revelación con movimiento reducido. Las áreas 4 a 6 siguen usando las escenas por etapas anteriores.
