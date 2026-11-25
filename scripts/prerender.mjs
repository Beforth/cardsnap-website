// Fills each page's HTML with its content, so crawlers and Play reviewers see the text
// without running JavaScript. Run by `npm run build` after the client and server builds.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dist = path.resolve('dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const { render } = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href);

const pages = ['/', '/privacy', '/delete-account', '/support'];
for (const url of pages) {
  const { html, title } = render(url);
  const page = template
    .replace('<!--app-->', html)
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
  const file = url === '/' ? 'index.html' : path.join(url.slice(1), 'index.html');
  fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true });
  fs.writeFileSync(path.join(dist, file), page);
}
fs.writeFileSync(path.join(dist, '404.html'), template.replace('<!--app-->', render('/').html));
fs.rmSync(path.resolve('dist-ssr'), { recursive: true, force: true });
console.log('Prerendered', pages.join(', '));
