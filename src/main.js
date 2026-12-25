// Punto de entrada. El orden importa: cada módulo usa solo a los que están antes que él,
// y lo que tiene que cruzar para el otro lado pasa por app.js.
import '@fontsource/darker-grotesque/latin-900.css';
import '@fontsource/instrument-sans/latin-400.css';
import '@fontsource/instrument-sans/latin-500.css';
import '@fontsource/instrument-sans/latin-600.css';
import '@fontsource/instrument-sans/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-700.css';

import './estilos/base.css';
import './estilos/profesional.css';
import './estilos/mezclador.css';
import './estilos/encabezado.css';
import './estilos/portada.css';
import './estilos/proyectos.css';
import './estilos/listas.css';
import './estilos/contacto.css';
import './estilos/juegos.css';
import './estilos/botones.css';

import './comun.js';
import './color.js';
import './pantallas/lienzo.js';
import './interfaz/sonido.js';
import './interfaz/avisos.js';
import './juegos/backtest.js';
import './interfaz/consola.js';
import './juegos/cartuchos.js';
import './juegos/duelo.js';
import './pantallas/monitor.js';
import './juegos/turnero.js';
import './juegos/esquivar.js';
import './juegos/mercado.js';
import './juegos/contratar.js';
import './pantallas/todas.js';
import './interfaz/pintura.js';
import './interfaz/mezclador.js';
import './interfaz/navegacion.js';
import './interfaz/ordenes.js';
import './ritmo.js';
import './vista.js';
import './principal.js';
