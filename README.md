# Neko · OpenWrt LuCI 独立主题

本仓库基于 [huladabang 的 MaoFan](https://github.com/huladabang/luci-theme-maofan) 维护，只构建 `luci-theme-neko`。主题依赖 `luci-base`，沿用 LuCI 原有管理页面，不安装仪表盘、数据采集服务或 NAT 探测程序。

![原版 MaoFan 登录页参考](docs/images/login.jpg)

## 安装与切换

1. 使用 OpenWrt 25.12 的 APK 包管理器时，从[本仓库发布页](https://github.com/harlentan/luci-theme-neko/releases)下载主题 APK 和 `SHA256SUMS`。若要使用尚未发布的主分支版本，从 [Actions](https://github.com/harlentan/luci-theme-neko/actions/workflows/build-release.yml) 下载并解压 `neko-theme-apk`。
2. 对照校验文件核对 APK 的 SHA-256。在 LuCI 的软件包页面上传并安装主题，保留原有主题以便切换。
3. 在「系统 → 系统 → 语言和界面」选择 Neko。要恢复原界面，在此切回原主题后再卸载 Neko。

Neko 与 MaoFan 是两个独立的软件包。请下载 `luci-theme-neko-*.apk`，历史发布中的 MaoFan APK 不适用于 Neko。Neko 使用独立配置 `/etc/config/neko`，不会迁移或删除 MaoFan 设置。

## 外观设置

在「系统 → Neko → 主题色」选择预设色或点击色值旁的色块自定义。菜单选中项、进度条和输入框焦点会实时预览，保存后对所有设备生效。深色模式会自动提亮。选择蓝色恢复默认，选择青色恢复旧版配色。

在「系统 → Neko」切换侧栏或顶部导航、自定义标题、选择壁纸，以及备份或恢复主题设置。深浅色可跟随系统或手动切换。

首次安装默认使用内置渐变。可将本地图片放在 `/www/luci-static/neko/background/`，也可选择联网获取 Bing 壁纸或指定图片地址。页脚可手动检查本仓库的 GitHub Release，自动检查默认关闭。

## 构建与维护

运行 `node --test tests/theme.test.mjs` 检查主题。GitHub Actions 使用 OpenWrt 25.12.6 x86/64 SDK 构建架构无关的 APK。推送 main 或手动运行工作流可下载构建产物，推送版本标签时发布 APK 和 SHA256SUMS。

同步上游时优先审查 [主题目录](https://github.com/huladabang/luci-theme-maofan/tree/main/packages/luci-theme-maofan) 的差异，保留独立设置和本仓库的更新地址。

本项目遵循 [Apache-2.0](LICENSE)，LuCI Bootstrap 相关署名见 [NOTICE](NOTICE)。
