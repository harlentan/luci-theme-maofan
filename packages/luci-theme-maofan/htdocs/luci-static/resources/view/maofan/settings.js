'use strict';
'require view';
'require form';
'require uci';

function label(en, zh) {
	return document.documentElement.lang.toLowerCase().startsWith('zh') ? zh : en;
}

return view.extend({
	load: function() {
		return uci.load('maofan');
	},

	render: function() {
		const map = new form.Map('maofan', label('MaoFan appearance', 'MaoFan 外观'));
		const section = map.section(form.NamedSection, 'main', 'main');
		section.addremove = false;

		const title = section.option(form.Value, 'brand_title', label('Display name', '显示名称'),
			label('Leave blank to use the system name on the login page and navigation bar.',
				'留空时，登录页和导航栏显示系统默认名称。'));
		title.placeholder = 'OpenWrt';
		title.validate = function(sid, value) {
			return Array.from(value).length <= 48 && !/[<>\x00-\x1f\x7f]/.test(value)
				? true : label('Use up to 48 characters without angle brackets or control characters.',
					'最多 48 个字符，不能包含尖括号或控制字符。');
		};

		const nav = section.option(form.ListValue, 'nav_layout', label('Navigation', '导航位置'));
		nav.value('side', label('Sidebar', '侧边栏'));
		nav.value('top', label('Top bar', '顶部导航'));
		nav.default = 'side';
		nav.rmempty = false;

		const background = section.option(form.ListValue, 'wallpaper_mode', label('Login background', '登录背景'));
		background.value('gradient', label('Gradient', '渐变'));
		background.value('local', label('Local images', '本地图片'));
		background.value('custom', label('Custom image URL', '自定义图片地址'));
		if (uci.get('maofan', 'main', 'wallpaper_mode') === 'bing')
			background.value('bing', label('Existing Bing cache', '现有必应缓存'));
		background.default = 'gradient';
		background.rmempty = false;

		const local = section.option(form.DummyValue, '_directory', label('Image directory', '图片目录'));
		local.depends('wallpaper_mode', 'local');
		local.default = '/www/luci-static/maofan/background/ (JPG, PNG, WebP)';

		const url = section.option(form.Value, 'wallpaper_url', label('Image URL', '图片地址'),
			label('The browser loads this address when you open the login page.',
				'打开登录页时，浏览器会请求此地址。'));
		url.depends('wallpaper_mode', 'custom');
		url.retain = true;
		url.rmempty = false;
		url.validate = function(sid, value) {
			try {
				const parsed = new URL(value);
				if (/^https?:\/\//.test(value) && !parsed.username && !parsed.password && !/[<>\s]/.test(value))
					return true;
			} catch (e) {
				// Show the same validation message for malformed URLs.
			}
			return label('Enter an HTTP or HTTPS image URL without credentials.',
				'请输入不含凭据的 HTTP 或 HTTPS 图片地址。');
		};
		return map.render();
	}
});
