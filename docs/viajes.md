# Los viajes, guardados

El 2026-12-28 el dueño sacó de la app todo lo relacionado con viajes («Guardalo para el futuro»). No queda código a medias:
salió entero en un solo commit, el que agrega este archivo, y el último commit con los viajes andando es `d31c696`.

- **Qué era:** el viaje al sur (`TRIP` en `journey.ts`), un trabajo entre El galpón y Los corrales; la vista «Los viajes»
  del Mapa (`AventurasTab`, `MapaTab`), Paucho cabalgando (`TripRun`, `RideWorld`), la vuelta con su historia (`TripStory`),
  y lo que traía: 50 herraduras, ropa de lana y tres cosas del cuarto.
- **Qué cambió con eso:** la ropa de lana se vende desde el principio, y el baúl de cuero, las postales y la lana de oveja
  se compran con herraduras. Los dibujos siguen en `public/a/` (`ill_adventure_ready`, `ui_viaje`…).
- **Para traerlos de vuelta:** `git log --oneline -- docs/viajes.md` da el commit; `git revert <commit>` devuelve todo.
  Ojo con las partidas: `migrateTrip` (store.ts) corrió `jobsDone` un lugar hacia atrás y dejó `noTrip: true`. Al volver hay
  que hacer lo inverso: con `noTrip`, si `jobsDone` es mayor que 6, sumarle 1 y borrar la marca.
