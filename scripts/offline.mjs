// Package the same production build for opening directly from disk.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve, relative, isAbsolute, dirname } from 'node:path';
const root = resolve('dist');
const read = async path => {
  const target = resolve(root, path);
  if (relative(root, target).startsWith('..') || isAbsolute(path)) throw new Error('Unexpected asset path');
  return readFile(target, 'utf8');
};
let html = await read('index.html');
const script = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
const style = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
if (!script || !style) throw new Error('Missing production JS or CSS asset');
let js = (await read(script[1])).replace(/<\/script/gi, '<\\/script');
// Vite resolves imported images relative to the production JS file. Replace
// its content-hashed names only in the portable copy, leaving the web build lazy.
const assetDir = resolve(root, dirname(script[1]));
for (const name of await readdir(assetDir)) {
  if (!name.endsWith('.webp') || !js.includes(name)) continue;
  const bytes = await readFile(resolve(assetDir, name));
  js = js.replaceAll(name, 'data:image/webp;base64,' + bytes.toString('base64'));
}
const css = await read(style[1]);
const favicon = Buffer.from(await read('mark.svg')).toString('base64');
html = html.replace(script[0], () => '<script type="module">'+js+'</script>')
  .replace(style[0], () => '<style>'+css+'</style>')
  .replace(/href="(?:\.\/|\/)mark\.svg"/, 'href="data:image/svg+xml;base64,'+favicon+'"');
await writeFile(resolve(root, 'offline.html'), html);
