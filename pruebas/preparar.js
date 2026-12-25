import { readFileSync } from 'node:fs';

// los módulos esperan encontrar la página armada
const html = readFileSync('index.html', 'utf8');
document.body.innerHTML = html.slice(html.indexOf('>', html.indexOf('<body')) + 1, html.indexOf('</body>'));
globalThis.matchMedia ??= () => ({ matches: false });
