// Run from the project root: node tools/check/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';

// Use the parser shipped with Node without installing packages or executing game code.
if (!process.execArgv.includes('--expose-internals')) {
  const child = spawnSync(process.execPath, ['--expose-internals', process.argv[1]], { stdio: 'inherit' });
  if (child.error) throw child.error;
  process.exit(child.status ?? 1);
}
const require = createRequire(import.meta.url);
const { parse } = require('internal/deps/acorn/acorn/dist/acorn');
const { recursive, base } = require('internal/deps/acorn/acorn-walk/dist/walk');
const files = new Set();
const errors = new Set();
const counts = { pages: 0, modules: 0, imports: 0, assets: 0, json: 0, glb: 0 };
const asset = /\.(?:glb|json|webp|png|jpg|ogg|mp3|wav|hdr)(?:[?#].*)?$/i;
const origin = 'https://game.invalid/';
const pageURL = file => origin + (file.startsWith('game/vista/') ? 'vista/' : '');
const fileURL = file => origin + file.slice('game/'.length);
const problem = (where, message) => errors.add(where + ': ' + message);

function collect(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = dir + '/' + entry.name;
    if (entry.isDirectory()) collect(path);
    if (entry.isFile()) files.add(path);
  }
}

// Compare URL paths against directory entries so case errors also fail on Windows.
function checkPath(where, kind, value, relativeTo) {
  if (typeof value !== 'string' || value.startsWith('//')) return;
  try {
    const url = new URL(value, relativeTo);
    if (url.origin + '/' !== origin) return;
    const target = 'game' + decodeURIComponent(url.pathname);
    if (kind === 'asset') counts.assets++;
    if (kind === 'import') counts.imports++;
    if (!files.has(target)) problem(where, 'missing ' + kind + ' ' + target);
  } catch {
    problem(where, 'invalid ' + kind + ' URL ' + value);
  }
}

function javascript(file, source, sourceType = 'module', offset = 0) {
  let tree;
  try {
    tree = parse(source, { ecmaVersion: 'latest', sourceType, locations: true });
  } catch (e) {
    problem(file + ':' + (offset + e.loc.line) + ':' + (e.loc.column + 1), e.message);
    return;
  }
  const where = node => file + ':' + (offset + node.loc.start.line);
  const page = pageURL(file);
  const moduleURL = fileURL(file);
  const text = node => source.slice(node.start, node.end);

  // Fold only simple strings, local constants and known URL bases. Never treat
  // the suffix of a runtime concatenation as a standalone filename.
  function value(n, scope) {
    if (!n) return;
    if (n.type === 'Literal' && typeof n.value === 'string') return n.value;
    if (n.type === 'TemplateLiteral' && !n.expressions.length) return n.quasis[0].value.cooked;
    if (n.type === 'Identifier') return scope.get(n.name);
    if (n.type === 'BinaryExpression' && n.operator === '+') {
      const left = value(n.left, scope), right = value(n.right, scope);
      if (typeof left === 'string' && typeof right === 'string') return left + right;
    }
    if (n.type === 'MemberExpression') {
      if (text(n) === 'import.meta.url') return moduleURL;
      if (['document.baseURI', 'location.href'].includes(text(n))) return page;
      if (n.property.name === 'href') return value(n.object, scope);
    }
    if (n.type === 'NewExpression' && n.callee.name === 'URL') {
      const path = value(n.arguments[0], scope), root = value(n.arguments[1], scope);
      if (path != null && root != null) {
        try { return new URL(path, root).href; } catch { return; }
      }
    }
  }

  function dependency(n, scope) {
    const path = value(n.source, scope);
    if (path && /^(?:\.{1,2}\/|\/)/.test(path)) checkPath(where(n), 'import', path, moduleURL);
  }
  function reference(n, scope, prefix = '') {
    const path = value(n, scope);
    if (path && asset.test(path)) checkPath(where(n), 'asset', prefix + path, page);
  }
  // Still visit nested calls (including import()) inside computed strings.
  function parts(n, scope, visit) {
    if (n.type === 'BinaryExpression' && n.operator === '+') {
      parts(n.left, scope, visit);
      parts(n.right, scope, visit);
    } else if (n.type !== 'Literal') visit(n, scope);
  }
  recursive(tree, new Map(), {
    ImportDeclaration: dependency, ImportExpression: dependency,
    ExportAllDeclaration: dependency,
    ExportNamedDeclaration(n, scope, visit) {
      if (n.source) dependency(n, scope);
      if (n.declaration) visit(n.declaration, scope);
    },
    BlockStatement(n, scope, visit) { base.BlockStatement(n, new Map(scope), visit); },
    Function(n, outer, visit) {
      const scope = new Map(outer);
      for (const p of n.params) {
        if (p.type === 'Identifier') scope.delete(p.name);
        if (p.type === 'AssignmentPattern') {
          if (p.left.name) scope.set(p.left.name, value(p.right, scope));
          for (const prop of p.left.properties ?? []) {
            if (prop.value?.type === 'AssignmentPattern') scope.set(prop.key.name, value(prop.value.right, scope));
          }
        }
      }
      base.Function(n, scope, visit);
    },
    VariableDeclaration(n, scope, visit) {
      for (const d of n.declarations) {
        visit(d, scope);
        if (d.id.name) scope.set(d.id.name, n.kind === 'const' ? value(d.init, scope) : undefined);
      }
    },
    NewExpression(n, scope, visit) {
      if (n.callee.name === 'URL') {
        const url = value(n, scope);
        if (url && /\.m?js(?:[?#].*)?$/.test(url)) checkPath(where(n), 'module', url, page);
        else reference(n, scope);
      } else if (n.callee.name !== 'Error') base.NewExpression(n, scope, visit);
    },
    CallExpression(n, scope, visit) {
      const name = n.callee.name ?? n.callee.property?.name;
      if (name === 'Error') return;
      // These loaders prepend their own directories.
      if (file === 'game/js/audio.js' && ['take', 'get'].includes(name)) {
        reference(n.arguments[name === 'take' ? 0 : 1], scope, 'snd/');
      } else if (name === 'sky' && file.startsWith('game/vista/')) {
        reference(n.arguments[0], scope, 'sky/');
      } else base.CallExpression(n, scope, visit);
    },
    BinaryExpression(n, scope, visit) {
      if (n.operator === '+') {
        reference(n, scope);
        parts(n, scope, visit);
      }
      else base.BinaryExpression(n, scope, visit);
    },
    Literal: (n, scope) => reference(n, scope),
    TemplateLiteral(n, scope, visit) {
      reference(n, scope);
      for (const expr of n.expressions) visit(expr, scope);
    }
  });
}

function attribute(attrs, name) {
  for (const [, key, double, single, plain] of attrs.matchAll(/\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    if (key.toLowerCase() === name) return double ?? single ?? plain;
  }
}

function html(file, source) {
  counts.pages++;
  const clean = source.replace(/<!--[\s\S]*?-->/g, s => s.replace(/[^\n]/g, ' '));
  for (const match of clean.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const [, attrs, body] = match;
    const line = clean.slice(0, match.index).split('\n').length;
    const where = file + ':' + line;
    const src = attribute(attrs, 'src'), type = attribute(attrs, 'type')?.toLowerCase();
    if (src !== undefined) checkPath(where, 'script', src, fileURL(file));
    else if (type === 'importmap') {
      try {
        const map = JSON.parse(body);
        for (const table of [map.imports, ...Object.values(map.scopes ?? {})]) {
          for (const path of Object.values(table ?? {})) {
            if (typeof path === 'string' && !path.endsWith('/')) checkPath(where, 'import map target', path, fileURL(file));
          }
        }
      } catch (e) { problem(where, 'invalid import map: ' + e.message); }
    } else if (!type || type === 'module' || /javascript|ecmascript/.test(type)) {
      javascript(file, body, type === 'module' ? 'module' : 'script', line - 1);
    }
  }
  for (const [, attrs] of clean.matchAll(/<(?:link|img|audio|video|source)\b([^>]*)>/gi)) {
    const href = attribute(attrs, 'href');
    if (attribute(attrs, 'rel') === 'modulepreload' || attribute(attrs, 'as') === 'script') {
      checkPath(file, 'module', href, fileURL(file));
    }
    for (const path of [href, attribute(attrs, 'src'), attribute(attrs, 'poster')]) {
      if (asset.test(path)) checkPath(file, 'asset', path, fileURL(file));
    }
  }
}

function checkFile(file) {
  const data = readFileSync(file);
  for (const marker of ['<<<<<<<', '|||||||', '=======', '>>>>>>>']) {
    if (!data.includes(marker)) continue;
    const lines = data.toString('latin1').split('\n');
    const i = lines.findIndex(line => line.startsWith(marker) && /^(?:<{7,}|\|{7,}|>{7,}|={7,})(?:\s|$)/.test(line));
    if (i >= 0) problem(file + ':' + (i + 1), 'git conflict marker ' + marker);
  }
  if (/\.glb$/i.test(file)) {
    counts.glb++;
    if (data.length < 12) return problem(file, 'truncated GLB header (' + data.length + ' bytes)');
    if (data.toString('latin1', 0, 4) !== 'glTF' || data.readUInt32LE(4) !== 2) problem(file, 'invalid GLB magic or version (expected glTF 2)');
    const length = data.readUInt32LE(8);
    if (length !== data.length) problem(file, 'GLB declares ' + length + ' bytes, found ' + data.length);
  } else if (file.startsWith('game/vista/') && /\.json$/i.test(file)) {
    counts.json++;
    try { JSON.parse(data.toString()); } catch (e) { problem(file, 'invalid JSON: ' + e.message); }
  } else if (/^game\/(?:js|vista\/(?:js|gpu))\/.*\.m?js$/i.test(file)) {
    counts.modules++;
    javascript(file, data.toString());
  } else if (/^game\/(?:index|vista\/(?:index|fight|hero|gpu))\.html$/.test(file)) html(file, data.toString());
}

// Shaders are linked by gpu/gfx.js (source): a //#use line pulls in another file, and each place puts files of its
// own under shared names (g.alias). Two linked files that declare the same top-level name fail only in the browser,
// and only in that place. So link every shader with the names of every place and compare.
const apart = new Set(['bottle ringers-thru']); // only the bottled hand draws bottle.wgsl, and it lives in the glassworks
function shaders() {
  const dir = 'game/vista/gpu/wgsl/', source = {}, names = {}, places = { '': {} };
  for (const file of files) {
    if (file.startsWith(dir) && file.endsWith('.wgsl')) {
      const n = file.slice(dir.length, -5), text = source[n] = readFileSync(file, 'utf8');
      let flat = text.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, ' ');
      while (flat !== (flat = flat.replace(/\{[^{}]*\}/g, ';')));
      names[n] = [...flat.matchAll(/\b(?:const|override|var(?:<[^>]*>)?|fn|struct|alias)\s+(\w+)/g)].map(m => m[1]);
    } else if (/^game\/vista\/(?:gpu|js)\/(?!lib\/).*\.js$/.test(file)) {
      for (const [, was, body] of readFileSync(file, 'utf8').matchAll(/\.alias=\{(\.\.\.was,)?([^}]*)\}/g)) {
        const own = Object.fromEntries([...body.matchAll(/([\w-]+)'?:'([\w-]+)'/g)].map(m => [m[1], m[2]]));
        places[was ? file + ' ' + body : file] = own;
      }
    }
  }
  if (Object.keys(places).length < 7 || !names.common) problem(dir, 'the shader check no longer finds the shaders or the places (g.alias): mend it');
  const told = new Set();
  for (const [place, alias] of Object.entries(places)) for (const root in source) {
    const seen = new Set(), at = new Map();
    const link = name => {
      const n = alias[name] ?? name;
      if (seen.has(n) || !(n in source)) return;
      seen.add(n);
      for (const id of names[n]) {
        const pair = [at.get(id), n].sort().join(' '), message = id + ' is also declared in ' + at.get(id) + '.wgsl';
        if (at.has(id) && !apart.has(pair) && !told.has(id + pair)) {
          told.add(id + pair);
          problem(dir + n + '.wgsl', message + ', and both are linked into ' + root + (place && ' in ' + place));
        }
        at.set(id, n);
      }
      for (const [, uses] of source[n].matchAll(/^\/\/#use (.+)$/gm)) uses.trim().split(/\s+/).forEach(link);
    };
    link(root);
  }
}

collect('game');
for (const page of ['game/index.html', 'game/vista/index.html', 'game/vista/hero.html', 'game/vista/fight.html']) {
  if (!files.has(page)) problem(page, 'missing entry page');
}
for (const file of files) checkFile(file);
shaders();
for (const message of errors) console.error(message);
console.log(errors.size ? 'FAIL (' + errors.size + ')' : 'PASS', files.size + ' files', counts);
process.exitCode = errors.size ? 1 : 0;
