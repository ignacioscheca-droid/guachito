# La música de la app

`app/public/audio/musica.m4a`: pieza original para una guitarra criolla sola, en Re mayor, 6/8 (aire de
huella/zamba, tranquilo). Reemplaza a «At Peace With the Plains» (sigue en el historial de git).

- **Partitura y sonido:** `compose.py` (acordes como posiciones por cuerda, melodía por compás). Forma: intro · A · B ·
  bordoneo · A con segunda voz · B · final. Termina apagándose, así el loop respira y vuelve a empezar.
- **Muestras:** guitarra de nylon «classicalguitar-multisampled» (11573) de **quartertone**, Freesound, tomada del paquete npm
  `tonejs-instrument-guitar-nylon-wav` 1.1.0. Su autor (tonejs-instruments) la publica como **CC-BY 3.0**: permite uso
  comercial, pide nombrar a quartertone. Antes de publicar en tiendas, sumar ese crédito en la app y confirmar la
  licencia en la página de Freesound.

## Rehacerla

```sh
sh design/music/build.sh   # necesita python3 (numpy scipy soundfile), curl y ffmpeg
```

También cambia el audio de `app/public/video/intro.mp4`: son los primeros 10,2 s de la misma música, y la app sigue
desde donde terminó el video (`holdMusic` en sound.ts). Si cambia la música, hay que rehacer los dos.
