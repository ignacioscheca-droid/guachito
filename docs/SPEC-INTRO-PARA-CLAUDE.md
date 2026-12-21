# Intro animada de Guachito — spec de integración

## Qué es
Animación de apertura de 10,2 s, vertical 9:16 (720×1280), sin diálogo ni texto (pensada para localización). El gauchito llega a caballo a su campito, mira una foto sepia con su abuelo junto al fogón prendido, baja la foto y se ve la casa abandonada con el fogón frío y la silla vacía, primer plano sonriendo, push-in y disolución a crema. La música es la de la app (`audio/musica.m4a`, primeros 10 s).

Archivo: `intro.mp4` (1,5 MB, H.264 + AAC, faststart).

## Dónde va
- Copiar a `app/public/video/intro.mp4` en la rama `areas` (la versión que usa Nacho; no tocar `main` sin su revisión).
- Se reproduce antes del onboarding, solo en la primera apertura.

## Comportamiento
1. Solo primera vez: flag en localStorage (ej. `gauchito.introSeen`). Si ya la vio, ir directo al flujo normal.
2. Salteable: tap en cualquier parte salta al onboarding. Mostrar un "Saltar" discreto tras 1 s.
3. Autoplay: en iOS el video con sonido no arranca solo. Reproducir muteado por defecto (`muted playsInline`) y, si el usuario toca, desmutear; o arrancar tras el primer toque. No bloquear la entrada si el video no puede reproducirse: fallback directo al onboarding.
4. Al terminar (o al saltar), transición al onboarding real. El último frame es crema sólido: hacer que el fondo de la pantalla de onboarding coincida con ese crema para que el corte sea invisible. La pantalla de nombre es la UI real de la app (localizable), nunca texto quemado en el video.
5. `prefers-reduced-motion`: saltar la intro.
6. Precarga: no bloquear el primer render; si el video tarda más de ~1,5 s en estar listo, entrar sin intro y marcarla como vista solo si se reprodujo.
7. Peso: 1,5 MB. Considerar cachearla en el service worker solo después de la primera visita, no en el precache inicial.

## Criterios de aceptación
- Primera apertura en iPhone (PWA instalada): se ve la intro completa o se puede saltar con un tap.
- Segunda apertura: no se ve la intro.
- Sin conexión tras la primera visita: la app abre igual, con o sin intro.
- El paso de la disolución a crema a la pantalla de nombre no muestra corte de color.
