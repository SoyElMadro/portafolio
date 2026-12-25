// Lo que necesitan los buscadores y las vistas previas al compartir.
// La versión profesional sale además como página propia (/profesional/), sin JavaScript,
// para que se pueda indexar y mandar sola.
import { loadEnv } from 'vite';

const PROF = {
  titulo: 'Gonzalo Madroñal | Desarrollador React y Next.js en Buenos Aires',
  texto:
    'Desarrollador full stack en Buenos Aires. Proyectos, experiencia y CV de Gonzalo Madroñal: React, Next.js, Node, TypeScript y PostgreSQL.'
};
const persona = sitio => ({
  '@type': 'Person',
  '@id': sitio + '/#gonzalo',
  name: 'Gonzalo Madroñal',
  jobTitle: 'Desarrollador full stack',
  url: sitio + '/',
  address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires', addressCountry: 'AR' },
  sameAs: ['https://github.com/SoyElMadro', 'https://www.linkedin.com/in/madro'],
  knowsAbout: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Python', 'Three.js']
});
const datos = o =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o })}</script>`;
const poner = (html, buscar, nuevo) => {
  if (!buscar.test(html)) throw new Error('seo: no encontré ' + buscar);
  return html.replace(buscar, () => nuevo);
};

export function paginaProfesional(home, sitio) {
  const cuerpo = home.match(/<div id="prof">[\s\S]*?(?=\n<canvas id="mundo")/)?.[0];
  const css = [...home.matchAll(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"/g)].map(m => m[1]);
  if (!cuerpo || !css.length) throw new Error('seo: no pude armar la página profesional');
  return `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${PROF.titulo}</title>
<meta name="description" content="${PROF.texto}">
<link rel="canonical" href="${sitio}/profesional/">
<meta property="og:title" content="${PROF.titulo}">
<meta property="og:description" content="${PROF.texto}">
<meta property="og:type" content="profile">
<meta property="og:url" content="${sitio}/profesional/">
<meta property="og:locale" content="es_AR">
<meta property="og:image" content="${sitio}/portada.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../icono.svg" type="image/svg+xml">
${css.map(c => `<link rel="stylesheet" href="../${c}">`).join('\n')}
${datos({ '@type': 'ProfilePage', url: sitio + '/profesional/', inLanguage: 'es-AR', mainEntity: persona(sitio) })}
</head>
<body class="simple">
${poner(
  cuerpo,
  /<button class="p-volver"[^>]*>([^<]*)<\/button>/,
  '<a class="p-volver" href="../">Ver la versión interactiva</a>'
)
  .replace(/href="\.\//g, 'href="../')
  .replace('<div id="prof"><div>', '<div id="prof"><div role="main">')}
</body>
</html>
`;
}

export function seo() {
  let sitio;
  return {
    name: 'seo',
    apply: 'build',
    enforce: 'post',
    configResolved(c) {
      sitio = loadEnv(c.mode, c.root).VITE_SITIO.replace(/\/$/, '');
    },
    transformIndexHtml: html =>
      html.replace(
        '</head>',
        () =>
          datos({
            '@graph': [
              { '@type': 'WebSite', url: sitio + '/', name: 'Gonzalo Madroñal', inLanguage: 'es-AR' },
              persona(sitio)
            ]
          }) + '\n</head>'
      ),
    generateBundle: {
      order: 'post',
      handler(_, archivos) {
        const emitir = (fileName, source) => this.emitFile({ type: 'asset', fileName, source });
        emitir('profesional/index.html', paginaProfesional(String(archivos['index.html'].source), sitio));
        const hoy = new Date().toISOString().slice(0, 10);
        emitir(
          'sitemap.xml',
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
            '/',
            '/profesional/'
          ]
            .map(r => `  <url><loc>${sitio}${r}</loc><lastmod>${hoy}</lastmod></url>`)
            .join('\n')}\n</urlset>\n`
        );
        emitir('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${sitio}/sitemap.xml\n`);
      }
    }
  };
}
