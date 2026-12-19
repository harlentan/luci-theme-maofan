import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../packages/', import.meta.url);
const read = path => readFileSync(new URL('luci-theme-neko/' + path, root), 'utf8');
const makefile = read('Makefile');
const assets = 'htdocs/luci-static/';
const templates = 'ucode/template/themes/neko/';

test('only the standalone LuCI theme is packaged', () => {
  assert.deepEqual(readdirSync(root).filter(name => !name.startsWith('.')), ['luci-theme-neko']);
  assert.match(makefile, /^\s*DEPENDS:=\+luci-base$/m);
  assert.deepEqual(readdirSync(new URL('luci-theme-neko/root/etc/', root)), ['uci-defaults']);
  const defaults = read('root/etc/uci-defaults/30-luci-theme-neko');
  assert.match(defaults, /neko.main.wallpaper_mode=gradient/);
  assert.doesNotMatch(defaults, /update_check=1/);
});

test('settings view, permissions and appearance module ship together', () => {
  const menu = JSON.parse(read('root/usr/share/luci/menu.d/luci-theme-neko.json'));
  const acl = JSON.parse(read('root/usr/share/rpcd/acl.d/luci-theme-neko.json'));
  const entry = menu['admin/system/neko'];
  const permissions = acl[entry.depends.acl[0]];
  for (const access of ['read', 'write'])
    assert.deepEqual(permissions[access], { uci: ['neko'] });
  const view = read(assets + 'resources/view/' + entry.action.path + '.js');
  assert.match(view, /require neko\.appearance/);
  assert.match(read(assets + 'resources/neko/appearance.js'), /read\('neko', 'main'\)/);
});

test('release checks and template cache keys match the package', () => {
  const version = makefile.match(/^PKG_VERSION:=(.+)$/m)[1];
  const release = makefile.match(/^PKG_RELEASE:=(.+)$/m)[1];
  assert.ok(read(assets + 'neko/theme.js').includes("THEME_VER = '" + version + "'"));
  for (const name of ['header', 'footer', 'sysauth']) {
    const refs = [...read(templates + name + '.ut').matchAll(/\{\{ media \}\}\/([^"?]+)\?v=([^"]+)/g)];
    assert.ok(refs.length > 0);
    for (const [, file, key] of refs) {
      assert.equal(key, version + '-' + release);
      assert.ok(read(assets + 'neko/' + file).length);
    }
  }
});

test('Neko uses independent LuCI registration and update assets', () => {
  assert.match(makefile, /^PKG_NAME:=luci-theme-neko$/m);
  const defaults = read('root/etc/uci-defaults/30-luci-theme-neko');
  assert.ok(defaults.includes('luci.themes.Neko=/luci-static/neko'));
  assert.ok(defaults.includes('/etc/config/neko'));
  assert.ok(read(templates + 'footer.ut').includes("L.require('menu-neko')"));
  assert.ok(read(assets + 'resources/menu-neko.js').length);
  assert.ok(read(assets + 'neko/theme.js').includes('luci-theme-neko-'));
});

test('admin wordmark and accent color are independent of the login logo', () => {
  const header = read(templates + 'header.ut');
  assert.doesNotMatch(header, /mf-brand-(cat|pill)/);
  assert.match(header, /type\(accent\) == 'string' && match\(accent,/);
  const css = read(assets + 'neko/cascade.css');
  assert.match(css, /\.cbi-progressbar > div\s*\{[^}]*background: var\(--mf-accent\)/);
  assert.match(css, /\.mf-current > a\s*\{[^}]*color: var\(--mf-accent\)/);
  const source = read(assets + 'resources/neko/appearance.js');
  assert.ok(source.includes("name: 'accent_color'"));
  assert.ok(source.includes('!validColor(data.accent_color)'));
});
