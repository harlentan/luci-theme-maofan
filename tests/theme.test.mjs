import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../packages/', import.meta.url);
const read = path => readFileSync(new URL('luci-theme-maofan/' + path, root), 'utf8');
const makefile = read('Makefile');
const assets = 'htdocs/luci-static/';
const templates = 'ucode/template/themes/maofan/';

test('only the standalone LuCI theme is packaged', () => {
  assert.deepEqual(readdirSync(root).filter(name => !name.startsWith('.')), ['luci-theme-maofan']);
  assert.match(makefile, /^\s*DEPENDS:=\+luci-base$/m);
  assert.deepEqual(readdirSync(new URL('luci-theme-maofan/root/etc/', root)), ['uci-defaults']);
  const defaults = read('root/etc/uci-defaults/30-luci-theme-maofan');
  assert.match(defaults, /maofan.main.wallpaper_mode=gradient/);
  assert.doesNotMatch(defaults, /update_check=1/);
});

test('settings view, permissions and appearance module ship together', () => {
  const menu = JSON.parse(read('root/usr/share/luci/menu.d/luci-theme-maofan.json'));
  const acl = JSON.parse(read('root/usr/share/rpcd/acl.d/luci-theme-maofan.json'));
  const entry = menu['admin/system/maofan'];
  const permissions = acl[entry.depends.acl[0]];
  for (const access of ['read', 'write'])
    assert.deepEqual(permissions[access], { uci: ['maofan'] });
  const view = read(assets + 'resources/view/' + entry.action.path + '.js');
  assert.match(view, /require maofan\.appearance/);
  assert.match(read(assets + 'resources/maofan/appearance.js'), /read\('maofan', 'main'\)/);
});

test('release checks and template cache keys match the package', () => {
  const version = makefile.match(/^PKG_VERSION:=(.+)$/m)[1];
  const release = makefile.match(/^PKG_RELEASE:=(.+)$/m)[1];
  assert.ok(read(assets + 'maofan/theme.js').includes("THEME_VER = '" + version + "'"));
  for (const name of ['header', 'footer', 'sysauth']) {
    const refs = [...read(templates + name + '.ut').matchAll(/\{\{ media \}\}\/([^"?]+)\?v=([^"]+)/g)];
    assert.ok(refs.length > 0);
    for (const [, file, key] of refs) {
      assert.equal(key, version + '-' + release);
      assert.ok(read(assets + 'maofan/' + file).length);
    }
  }
});
