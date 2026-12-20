# PLAN — El Tocador de Barbie

Regalo de Navidad: 4 minijuegos difíciles de maquillaje → cada victoria = 1 giro en la ruleta de premios (maquillaje real).

## Estructura
```
index.html            shell + capas (fondo, fx, pantallas)
config.js             TODO el balance, textos y premios (editable)
css/style.css         diseño "rose champagne" de lujo
js/main.js            arranque, router de pantallas, modo dev (?dev=1)
js/state.js           estado en localStorage con firma (anti-recarga)
js/audio.js           WebAudio: sfx + música de caja musical (sin archivos)
js/fx.js              fondo de destellos + partículas + brillos que siguen el dedo + giroscopio
js/art.js             ilustraciones vectoriales de respaldo + carga de fotos
js/ui.js              helpers (pantallas, toasts, modales, fichas)
js/intro.js           intro cinemática: moño → caja → tocador → tocador con luces
js/hub.js             tocador / menú de minijuegos
js/shell.js           marco común de minijuego (instrucciones, 3-2-1, pausa, fichas, ayuda)
js/games/*.js         memory, rain, simon, puzzle
js/wheel.js           ruleta (física, pegs, pointer flexible, suspenso)
js/bag.js             "Mi tocador" + captura
js/final.js           "Resultado de la noche"
sw.js, manifest       PWA offline
```

## Decisiones
- Sin build, ES modules, sin CDNs (GSAP, fuentes y fotos viven en el repo).
- Estado firmado (hash) en localStorage; la ficha se cobra al EMPEZAR el intento y el giro se decide con
  `crypto.getRandomValues` y se guarda ANTES de animar → recargar no regala nada.
- Fotos reales en WebP (assets/prizes); si falta una se usa una ilustración vectorial cuidada.
- `?dev=1`: panel para saltar juegos, resetear y forzar giros. Sin eso no hay atajos.

## Efectos wow
Intro (destello, moño que se desata, caja, tocador que se abre con cierre dorado, espejo con bombillas),
polvo de maquillaje que explota con cada acierto, destellos que siguen el dedo, nieve de oro con parallax
+ giroscopio, ruleta con pegs y puntero flexible, rebote final, zoom al segmento, confeti dorado,
tarjeta de regalo, 7 easter eggs, carta final de Ricardo, vibración y sonido en todo.
