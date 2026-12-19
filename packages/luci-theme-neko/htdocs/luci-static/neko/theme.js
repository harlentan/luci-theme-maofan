(function() {
	'use strict';

	// Clear stale LuCI sessionStorage menu cache when theme version changes
	var THEME_VER = '1.0.0';
	var checkRelease = document.getElementById('mf-check-release');
	if (checkRelease) {
		checkRelease.addEventListener('click', async function() {
			var status = document.getElementById('mf-release-status');
			checkRelease.disabled = true;
			status.textContent = '检查中…';
			try { localStorage.setItem('neko-release-at', String(Date.now())); } catch (e) {}
			try {
				var response = await fetch('https://api.github.com/repos/harlentan/luci-theme-neko/releases/latest', {
					credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store'
				});
				if (!response.ok) throw Error(response.status);
				var release = await response.json();
				if (!release.assets?.some(asset => /^luci-theme-neko-.*\.apk$/.test(asset.name))) {
					status.textContent = '暂无 Neko 正式版';
					return;
				}
				var match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(release.tag_name);
				if (!match) throw Error('Invalid version');
				var installed = THEME_VER.split('.').map(Number);
				var diff = match.slice(1).map(function(n, i) { return Number(n) - installed[i]; });
				var newer = diff.find(function(n) { return n !== 0; }) > 0;
				status.textContent = newer ? '发现 ' + release.tag_name + '，可在发布页下载。' : '当前已是最新版本';
			} catch (err) {
				status.textContent = '无法获取 GitHub Release';
			} finally {
				checkRelease.disabled = false;
			}
		});
		if (checkRelease.dataset.auto === '1') {
			try {
				if (Date.now() - Number(localStorage.getItem('neko-release-at')) >= 86400000)
					checkRelease.click();
			} catch (e) {}
		}
	}
	try {
		if (localStorage.getItem('neko-menu-ver') !== THEME_VER) {
			sessionStorage.removeItem('luci-session-store');
			localStorage.setItem('neko-menu-ver', THEME_VER);
		}
	} catch (e) {}

	var root = document.documentElement;
	var modeWrap = document.getElementById('mf-theme-toggle');
	var collapseBtn = document.getElementById('mf-sidebar-toggle');
	var nav = document.getElementById('topmenu');
	var mobile = document.getElementById('mf-menu-toggle');
	var sysDarkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

	function getSysDark() {
		return !!(sysDarkQuery && sysDarkQuery.matches);
	}

	function normalizeMode(m) {
		return (m === 'light' || m === 'dark') ? m : 'auto';
	}

	var curMode = 'auto';
	try {
		curMode = normalizeMode(localStorage.getItem('neko-mode'));
	} catch (e) {}

	function applyMode(mode) {
		curMode = normalizeMode(mode);
		var isDark = curMode === 'dark' ? true : (curMode === 'light' ? false : getSysDark());
		root.setAttribute('data-darkmode', String(isDark));
		root.setAttribute('data-theme-mode', curMode);
		if (!modeWrap)
			return;
		var lightBtn = modeWrap.querySelector('[data-mode="light"]');
		var darkBtn = modeWrap.querySelector('[data-mode="dark"]');
		if (lightBtn && darkBtn) {
			lightBtn.classList.toggle('is-active', !isDark);
			darkBtn.classList.toggle('is-active', isDark);
			lightBtn.setAttribute('aria-pressed', String(!isDark));
			darkBtn.setAttribute('aria-pressed', String(isDark));
		}
		var sysIsDark = getSysDark();
		if (curMode === 'auto') {
			modeWrap.title = (isDark ? '深色模式' : '浅色模式') + '（跟随系统）';
		} else {
			modeWrap.title = (isDark ? '深色模式' : '浅色模式') + '（手动，点' + (sysIsDark ? '深色' : '浅色') + '恢复跟随系统）';
		}
	}

	applyMode(curMode);

	if (sysDarkQuery) {
		var onSysChange = function() {
			if (curMode === 'auto')
				applyMode('auto');
		};
		if (sysDarkQuery.addEventListener)
			sysDarkQuery.addEventListener('change', onSysChange);
		else if (sysDarkQuery.addListener)
			sysDarkQuery.addListener(onSysChange);
	}

	function isTopNav() {
		return root.getAttribute('data-nav') === 'top' && window.innerWidth > 800;
	}

	function isCollapsed() {
		return !isTopNav() && root.getAttribute('data-sidebar') === 'collapsed';
	}

	function applySidebar(collapsed) {
		if (collapsed)
			root.setAttribute('data-sidebar', 'collapsed');
		else
			root.removeAttribute('data-sidebar');
		if (collapseBtn) {
			collapseBtn.setAttribute('aria-expanded', String(!collapsed));
			collapseBtn.title = collapsed ? '展开侧边栏' : '折叠侧边栏';
			collapseBtn.setAttribute('aria-label', collapseBtn.title);
		}
	}

	var initCollapsed = false;
	try {
		initCollapsed = localStorage.getItem('neko-sidebar') === 'collapsed';
	} catch (e) {}
	applySidebar(initCollapsed);

	if (collapseBtn) {
		collapseBtn.addEventListener('click', function() {
			var next = !isCollapsed();
			applySidebar(next);
			try {
				localStorage.setItem('neko-sidebar', next ? 'collapsed' : 'expanded');
			} catch (e) {}
		});
	}

	if (modeWrap) {
		modeWrap.addEventListener('click', function(ev) {
			var wantDark;
			if (isCollapsed() && window.innerWidth > 800) {
				wantDark = root.getAttribute('data-darkmode') !== 'true';
			} else {
				var btn = ev.target.closest('[data-mode]');
				wantDark = btn
					? btn.getAttribute('data-mode') === 'dark'
					: root.getAttribute('data-darkmode') !== 'true';
			}
			// Smart auto-follow: choosing the opposite of system overrides manually;
			// switching back to match the system automatically restores system-following.
			var sysIsDark = getSysDark();
			var nextMode = (wantDark === sysIsDark) ? 'auto' : (wantDark ? 'dark' : 'light');
			applyMode(nextMode);
			try {
				if (nextMode === 'auto')
					localStorage.removeItem('neko-mode');
				else
					localStorage.setItem('neko-mode', nextMode);
			} catch (e) {}
		});
	}

	// Preserve Ctrl/Cmd-click and the standalone settings URL as a fallback.
	document.addEventListener('click', async function(event) {
		var link = event.target.closest('a[href]');
		if (!link || !link.pathname.endsWith('/admin/system/neko') ||
			event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
			return;
		if (location.pathname === link.pathname)
			return;
		event.preventDefault();
		try {
			var appearance = await L.require('neko.appearance');
			await appearance.open();
		} catch (error) {
			console.error(error);
			location.assign(link.href);
		}
	});

	if (!nav)
		return;

	var icons = {
		home: 'M3 10l9-7 9 7M5 9v12h14V9M9 21v-7h6v7',
		status: 'M3 12h4l3-7 4 14 3-7h4',
		system: 'M5 4h14v5H5zM5 15h14v5H5zM8 6.5h.1M8 17.5h.1',
		services: 'M12 3l3 5 6 1-4 5 1 7-6-3-6 3 1-7-4-5 6-1z',
		network: 'M9 3h6v6H9zM3 15h6v6H3zM15 15h6v6h-6zM12 9v3M6 15v-3h12v3',
		nas: 'M4 3h16v18H4zM4 9h16M4 15h16M8 6h.1M8 12h.1M8 18h.1',
		vpn: 'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM9 12l2 2 4-4',
		store: 'M3 8h18l-2 5H5zM5 13v8h14v-8M7 3h10l4 5',
		logout: 'M9 4H4v16h5M10 12h11M17 8l4 4-4 4',
		generic: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'
	};

	function direct(li, tag) {
		return Array.from(li.children).find(function(n) { return n.tagName === tag; });
	}

	function createIcon(path) {
		var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		svg.setAttribute('viewBox', '0 0 24 24');
		svg.setAttribute('aria-hidden', 'true');
		svg.setAttribute('class', 'mf-nav-icon');
		var p = document.createElementNS(svg.namespaceURI, 'path');
		p.setAttribute('d', path);
		svg.appendChild(p);
		return svg;
	}

	function identifyLabel(a, label) {
		// Expandable LuCI groups use href="#". Their node names survive translation.
		var name = a.dataset.mfMenu;
		if (Object.prototype.hasOwnProperty.call(icons, name))
			return name;

		// Older menu renderers only provide the translated title and URL.
		var href = a.getAttribute('href') || '';
		var labels = {
			总览: 'home',
			主页: 'home',
			状态: 'status',
			系统: 'system',
			服务: 'services',
			网络: 'network',
			iStore: 'store',
			退出: 'logout'
		};
		if (Object.prototype.hasOwnProperty.call(labels, label))
			return labels[label];
		var english = label.toLowerCase();
		return ['status', 'system', 'services', 'network', 'nas', 'vpn', 'store', 'logout'].find(function(key) {
			return english === key || href.indexOf('/' + key) !== -1;
		}) || 'generic';
	}

	function decorate() {
		Array.from(nav.querySelectorAll('li')).forEach(function(li, index) {
			var a = direct(li, 'A');
			var list = direct(li, 'UL');
			if (!a || a.dataset.mfNav)
				return;
			a.dataset.mfNav = '1';
			var label = a.textContent.replace(/&darr;|↓/g, '').trim();
			a.textContent = '';
			if (li.parentElement === nav) {
				a.appendChild(createIcon(icons[identifyLabel(a, label)] || icons.generic));
				if (label)
					a.setAttribute('title', label);
			}
			var text = document.createElement('span');
			text.className = 'mf-nav-label';
			text.textContent = label;
			a.appendChild(text);
			if (list) {
				li.classList.add('mf-branch');
				list.id = list.id || ('mf-submenu-' + index);
				a.setAttribute('role', 'button');
				a.setAttribute('aria-controls', list.id);
				var arrow = document.createElement('span');
				arrow.className = 'mf-nav-chevron';
				arrow.textContent = '›';
				arrow.setAttribute('aria-hidden', 'true');
				a.appendChild(arrow);
				var current = Array.from(list.querySelectorAll('a[href]')).some(function(child) {
					try {
						return new URL(child.href).pathname === location.pathname;
					} catch (e) {
						return false;
					}
				});
				li.classList.toggle('mf-current-branch', current);
				var autoOpen = current && !isTopNav();
				li.classList.toggle('mf-open', autoOpen);
				a.setAttribute('aria-expanded', String(autoOpen));
			} else {
				try {
					var targetPath = new URL(a.href).pathname.replace(/\/+$/, '');
					var curPath = location.pathname.replace(/\/+$/, '');
					var isHomeRoot = /\/status\/overview$/.test(targetPath) && (curPath === '' || /\/cgi-bin\/luci(\/admin)?$/.test(curPath));
					if (targetPath === curPath || isHomeRoot) {
						li.classList.add('mf-current');
						a.setAttribute('aria-current', 'page');
					}
				} catch (e) {}
			}
		});
	}

	nav.addEventListener('click', function(event) {
		var a = event.target.closest('a');
		if (!a || !nav.contains(a))
			return;
		var li = a.parentElement;
		if (!li.classList.contains('mf-branch'))
			return;
		event.preventDefault();
		event.stopImmediatePropagation();
		if (isCollapsed() && window.innerWidth > 800) {
			applySidebar(false);
			try { localStorage.setItem('neko-sidebar', 'expanded'); } catch (e) {}
			Array.from(li.parentElement.children).forEach(function(sibling) {
				if (sibling !== li) {
					sibling.classList.remove('mf-open');
					var link = direct(sibling, 'A');
					if (link && sibling.classList.contains('mf-branch'))
						link.setAttribute('aria-expanded', 'false');
				}
			});
			li.classList.add('mf-open');
			a.setAttribute('aria-expanded', 'true');
			return;
		}
		var open = !li.classList.contains('mf-open');
		Array.from(li.parentElement.children).forEach(function(sibling) {
			if (sibling !== li) {
				sibling.classList.remove('mf-open');
				var link = direct(sibling, 'A');
				if (link && sibling.classList.contains('mf-branch'))
					link.setAttribute('aria-expanded', 'false');
			}
		});
		li.classList.toggle('mf-open', open);
		a.setAttribute('aria-expanded', String(open));
	}, true);

	// Close open top-nav dropdown menus when clicking outside the nav bar
	document.addEventListener('click', function(event) {
		if (!isTopNav() || nav.contains(event.target))
			return;
		Array.from(nav.querySelectorAll('li.mf-branch.mf-open')).forEach(function(branch) {
			branch.classList.remove('mf-open');
			var link = direct(branch, 'A');
			if (link)
				link.setAttribute('aria-expanded', 'false');
		});
	});

	nav.addEventListener('keydown', function(event) {
		if (event.key === ' ' && event.target.getAttribute('role') === 'button') {
			event.preventDefault();
			event.target.click();
		}
		if (event.key === 'Escape') {
			var li = event.target.closest('.mf-branch');
			if (li) {
				li.classList.remove('mf-open');
				var trigger = direct(li, 'A');
				if (trigger) {
					trigger.setAttribute('aria-expanded', 'false');
					trigger.focus();
				}
			}
		}
	});

	if (mobile) {
		mobile.onclick = function() {
			var open = nav.classList.toggle('mf-mobile-open');
			mobile.setAttribute('aria-expanded', String(open));
		};
	}

	decorate();
	new MutationObserver(decorate).observe(nav, { childList: true, subtree: true });
})();
