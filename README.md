# Portfolio 3D

Portfolio que se juega: se mezcla un color, la pintura cae sobre un escritorio en 3D y cada pantalla es un minijuego sobre un proyecto. También tiene una versión profesional, rápida de leer.

- Versión interactiva: `/`
- Versión profesional: `/profesional/` (página propia, sin JavaScript; ideal para mandar a reclutadores)

## Usarlo

```bash
npm install
npm run dev      # abre el proyecto con recarga automática
npm test         # pruebas de la lógica de los juegos y del color
npm run build    # deja la página lista en dist/
```

Está hecho con JavaScript, [Three.js](https://threejs.org) y [Vite](https://vite.dev). Los objetos del escritorio no son modelos descargados: son geometría escrita en código.

## Dónde está cada cosa

| Carpeta | Qué hay |
| --- | --- |
| `index.html` | Todos los textos, incluida la versión profesional |
| `src/juegos/` | Reglas de cada minijuego, sin nada de 3D |
| `src/pantallas/` | Lo que se dibuja en cada pantalla (canvas 2D) |
| `src/interfaz/` | Mezclador de color, sonido, logros, consola, botones |
| `src/escena/` | El 3D. Se descarga recién al entrar a la versión interactiva |
| `src/escena/juegos/` | La parte 3D de cada juego: física, partículas, proyectiles |
| `src/app.js` | Lo poco que se comparte entre módulos |
| `src/estilos/` | Un CSS por sección |
| `herramientas/seo.js` | Al publicar, arma `/profesional/`, el mapa del sitio y los datos para buscadores |

## Cambios comunes

- **Mail, WhatsApp o LinkedIn del contacto:** `CONTACTO`, arriba de todo en `src/comun.js`. En la versión profesional, en `index.html`.
- **CV:** reemplazar los dos PDF de `public/`. El que lleva ñ mantiene andando los links viejos.
- **Dirección de la página:** `VITE_SITIO` en `.env`.

## Rendimiento

- El 3D solo dibuja cuando algo cambia.
- Las piezas quietas se funden por material, así hay menos dibujos por cuadro.
- Todo se sube a la placa mientras se mezcla el color, para que nada se trabe al aparecer.
- Si una compu no llega, baja sola la resolución y después el reflejo de la mesa.
- Escribiendo `medir` en la consola de la portada se ven los cuadros por segundo reales.
- Sin WebGL, los juegos funcionan igual en 2D. Con animaciones reducidas, no hay movimiento.

## Publicarlo

En GitHub, `Settings > Pages > Source: GitHub Actions`. El archivo `.github/workflows/publicar.yml` lo arma y lo publica en cada push a `main`.
