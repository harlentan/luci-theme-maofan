'use strict';
'require baseclass';
'require rpc';
'require ui';
'require uci';

const read = rpc.declare({
	object: 'uci', method: 'get', params: ['config', 'section'],
	expect: { values: {} }, reject: true
});
const write = rpc.declare({
	object: 'uci', method: 'set', params: ['config', 'section', 'values'],
	reject: true
});

function t(en, zh) {
	return document.documentElement.lang.toLowerCase().startsWith('zh') ? zh : en;
}

function field(title, input) {
	input.className = 'mf-set-input';
	return E('label', { class: 'mf-set-field' }, [E('span', { class: 'mf-set-label' }, title), input]);
}

function select(name, options) {
	return E('select', { name }, options.map(([value, text]) => E('option', { value }, text)));
}

function action(title, style = 'mf-set-link-btn') {
	return E('button', { type: 'button', class: style }, title);
}

const defaultColor = '#2563eb';
function validColor(value) {
	return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

async function panel(dialog) {
	const values = await read('neko', 'main');
	const nav = select('nav_layout', [
		['side', t('Sidebar', '左侧导航栏（默认）')],
		['top', t('Top bar · full width', '顶部导航栏（桌面端横排菜单，正文全宽展示）')]
	]);
	const brand = E('input', { type: 'text', name: 'brand_title', placeholder: 'OpenWrt', maxlength: 48 });
	const accent = E('input', { type: 'color', name: 'accent_color', 'aria-label': t('Custom color', '自定义颜色') });
	const code = E('span', { class: 'neko-color-code' });
	const palette = [
		[defaultColor, t('Blue (default)', '蓝色（默认）')],
		['#7c3aed', t('Violet', '紫色')],
		['#be185d', t('Rose', '玫红')],
		['#c2410c', t('Orange', '橙色')],
		['#047857', t('Green', '绿色')],
		['#18a3ba', t('Original teal', '原青色')],
		['#475569', t('Slate', '石板灰')]
	];
	const swatches = palette.map(([color, label]) => {
		const button = E('button', { type: 'button', title: label, 'aria-label': label, class: 'neko-swatch' });
		button.style.backgroundColor = color;
		button.onclick = () => { accent.value = color; preview(); };
		return button;
	});
	const page = document.documentElement.style;
	const initial = page.getPropertyValue('--neko-color');
	function preview() {
		code.textContent = accent.value.toUpperCase();
		swatches.forEach((button, i) => button.setAttribute('aria-pressed', String(palette[i][0] === accent.value)));
		page.setProperty('--neko-color', accent.value);
	}
	accent.oninput = preview;
	if (dialog) dialog.addEventListener('close', () => page.setProperty('--neko-color', initial), { once: true });
	const background = select('wallpaper_mode', [
		['bing', t('Bing daily · 4K scenery', '必应每日 4K 风景')],
		['local', t('Local image rotation', '本地目录轮播')],
		['gradient', t('Built-in gradients · offline', '内置流体渐变（零网络请求）')],
		['custom', t('Custom image URL', '自定义图片地址')]
	]);
	const url = E('input', { type: 'url', name: 'wallpaper_url', placeholder: 'https://…' });
	const updates = E('input', { type: 'checkbox', class: 'mf-set-checkbox' });
	const hint = E('small', { class: 'mf-set-hint', 'aria-live': 'polite' });
	const error = E('div', { role: 'alert' });
	const close = action('×', 'mf-dismiss');
	close.setAttribute('aria-label', _('Close'));
	const cancel = action(dialog ? _('Cancel') : _('Reset'), 'mf-btn mf-btn-sm');
	const save = E('button', { type: 'submit', class: 'mf-btn mf-btn-sm mf-primary' }, _('Save & Apply'));
	const download = action(t('Download backup', '下载备份'));
	const restore = action(t('Restore', '从备份恢复'));
	const file = E('input', { type: 'file', accept: '.json', hidden: true });
	const check = action(t('Check for updates', '检查更新'));
	const form = E('form', { class: 'mf-appearance' }, [
		E('div', { class: 'mf-modal-head' }, [
			E('div', { class: 'mf-modal-title-wrap' }, [
				E('h3', { id: 'mf-appearance-title' }, t('Neko theme settings', 'Neko 主题设置'))
			]),
			...(dialog ? [close] : [])
		]),
		E('div', { class: 'mf-upd-body mf-set-body' }, [
			field(t('Navigation', '导航栏位置'), nav),
			field(t('Display name', '自定义品牌标题'), brand),
			E('div', { class: 'mf-set-field' }, [
				E('span', { class: 'mf-set-label' }, t('Accent color', '主题色')),
				E('div', { class: 'neko-palette' }, [
					...swatches, E('label', { class: 'neko-custom' }, [accent, code])
				])
			]),
			field(t('Login wallpaper', '登录页壁纸模式'), background),
			field(t('Image URL', '图片地址'), url), hint,
			E('label', { class: 'mf-set-check-row' }, [
				updates, t('Check GitHub for updates every 24 hours', '开启静默版本更新提醒（每 24 小时检查一次 GitHub）')
			]),
			E('div', { class: 'mf-set-backup-row' }, [
				E('span', { class: 'mf-set-backup-title' }, t('Theme backup', '配置备份与恢复')),
				download, ' · ', restore, file
			]), error
		]),
		E('div', { class: 'mf-upd-foot mf-set-foot' }, [
			E('div', { class: 'mf-set-foot-meta' }, [E('span', { class: 'mf-set-ver' }, 'v1.0.1'), ' · ', check]),
			E('div', { class: 'mf-set-foot-actions' }, [cancel, save])
		])
	]);
	function populate(data) {
		accent.value = validColor(data.accent_color) ? data.accent_color : defaultColor;
		preview();
		nav.value = data.nav_layout === 'top' ? 'top' : 'side';
		brand.value = data.brand_title || '';
		background.value = data.wallpaper_mode || 'gradient';
		if (!background.value) background.value = 'gradient';
		url.value = data.wallpaper_url || '';
		updates.checked = String(data.update_check) === '1' || data.update_check === true;
		sync();
	}
	function collect() {
		const data = Object.fromEntries(new FormData(form));
		data.update_check = updates.checked ? '1' : '0';
		return data;
	}
	download.onclick = () => {
		const blob = new Blob([JSON.stringify({ settings: collect() }, null, 2)], { type: 'application/json' });
		const link = E('a', { href: URL.createObjectURL(blob), download: 'neko-theme.json' });
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	};
	restore.onclick = () => file.click();
	file.onchange = async () => {
		const backup = file.files[0];
		if (!backup) return;
		try {
			if (backup.size > 65536) throw Error();
			const data = JSON.parse(await backup.text()).settings;
			if (!data || (data.accent_color != null && !validColor(data.accent_color)) ||
				!['side', 'top'].includes(data.nav_layout) ||
				!Array.from(background.options).some(option => option.value === data.wallpaper_mode) ||
				typeof data.brand_title !== 'string' || data.brand_title.length > 48)
				throw Error();
			populate(data);
			hint.textContent = t('Review these settings before applying.', '请确认导入的设置后再应用。');
		} catch (e) {
			error.textContent = t('Invalid theme backup.', '主题备份无效。');
		}
		file.value = '';
	};
	check.onclick = () => {
		const trigger = document.getElementById('mf-check-release');
		if (!trigger) return;
		const status = document.getElementById('mf-release-status');
		const observer = new MutationObserver(() => {
			hint.textContent = status.textContent;
			if (!trigger.disabled) observer.disconnect();
		});
		observer.observe(status, { childList: true });
		trigger.click();
	};
	function sync() {
		const mode = form.elements.wallpaper_mode.value;
		url.disabled = url.parentElement.hidden = mode !== 'custom';
		url.required = !url.disabled;
		hint.textContent = ({
			bing: t('Loads daily scenery from Bing at sign-in. Uses a gradient when offline.',
				'登录时从必应获取每日风景，离线时使用渐变。'),
			local: '/www/luci-static/neko/background/ · JPG, PNG, WebP',
			custom: t('Your browser loads this image at sign-in.', '登录时浏览器将请求此图片。')
		})[mode] || '';
		error.textContent = '';
	}
	background.addEventListener('change', sync);
	populate(values);
	close.onclick = cancel.onclick = function() {
		if (dialog) dialog.close();
		else {
			populate(values);
		}
	};
	form.onsubmit = async function(event) {
		event.preventDefault();
		const next = collect();
		next.brand_title = next.brand_title.trim();
		if (/[<>\x00-\x1f\x7f]/.test(next.brand_title)) {
			error.textContent = t('Remove angle brackets or control characters.', '名称不能包含尖括号或控制字符。');
			return;
		}
		if (!url.disabled) {
			try {
				const parsed = new URL(url.value);
				if (!/^https?:$/.test(parsed.protocol) || parsed.username || parsed.password)
					throw new Error();
				next.wallpaper_url = parsed.href;
			} catch (e) {
				error.textContent = t('Enter an HTTP or HTTPS URL without credentials.', '请输入不含凭据的 HTTP 或 HTTPS 地址。');
				return;
			}
		}
		save.disabled = true;
		try {
			await write('neko', 'main', next);
			Object.assign(values, next);
			await ui.changes.init();
			const pending = await uci.changes();
			if (dialog) dialog.close();
			if (Object.keys(pending).some(name => name !== 'neko'))
				ui.changes.displayChanges();
			else if (pending.neko)
				ui.changes.apply(false);
		} catch (e) {
			error.textContent = e.message || _('Save failed');
		} finally {
			save.disabled = false;
		}
	};
	return form;
}

return baseclass.extend({
	render: () => panel(null),
	async open() {
		const dialog = E('dialog', { class: 'mf-appearance-dialog', 'aria-labelledby': 'mf-appearance-title' });
		dialog.appendChild(await panel(dialog));
		dialog.addEventListener('close', () => dialog.remove());
		dialog.addEventListener('click', event => {
			if (event.target === dialog) dialog.close();
		});
		document.body.appendChild(dialog);
		dialog.showModal();
	}
});
