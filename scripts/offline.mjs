// Package the same production build for opening directly from disk.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, relative, isAbsolute } from 'node:path';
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
const js = (await read(script[1])).replace(/<\/script/gi, '<\\/script');
const css = await read(style[1]);
const favicon = Buffer.from(await read('mark.svg')).toString('base64');
html = html.replace(script[0], () => '<script type="module">'+js+'</script>')
  .replace(style[0], () => '<style>'+css+'</style>')
  .replace(/href="(?:\.\/|\/)mark\.svg"/, 'href="data:image/svg+xml;base64,'+favicon+'"');
await writeFile(resolve(root, 'offline.html'), html);
