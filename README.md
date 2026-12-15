# MaoFan（猫点饭 OpenWrt 主题与家庭网络仪表盘）

专为 **OpenWrt / ImmortalWrt / iStoreOS（23.05 / 24.10 / 25.12+ ucode LuCI）** 打造的现代极简主题与家庭网络仪表盘。  
设计目标：**克制、清晰、数据诚实、低闪存写入、全端自适应**，在不修改原有网络、防火墙、无线与加速配置的前提下，为 OpenWrt 带来接近商业旗舰路由器的日常管理体验。

---

## 界面预览

### 极简随机壁纸登录页（全屏必应 4K 超清风景 + 居中毛玻璃卡片）
![MaoFan 登录页](docs/images/login.jpg)

### 家庭网络仪表盘（浅色模式）
![MaoFan 仪表盘浅色模式](docs/images/dashboard-light.jpg)

### 家庭网络仪表盘（深色模式 + 桌面 68px 折叠图标栏）
![MaoFan 仪表盘深色模式与折叠侧边栏](docs/images/dashboard-dark.jpg)

### 零依赖 SVG 实时连接流向关系图（内嵌方向流光、点击节点聚焦钻取）
![MaoFan SVG 实时连接流向关系图](docs/images/connections-graph.jpg)

### 实时连接数明细弹窗（按终端聚合、协议与状态筛选）
![MaoFan 实时连接监控](docs/images/connections-modal.jpg)

### 终端详情抽屉 & 原地静态 IP 分配 / 手机端适配
| 终端详情 & 静态 IP 原地分配（自动联动指定网关） | 手机端自适应布局 |
| :---: | :---: |
| <img src="docs/images/drawer-static-ip.jpg" alt="终端详情与静态IP分配" width="580"> | <img src="docs/images/mobile.jpg" alt="手机端适配" width="240"> |

---

## 安装与更新

在 OpenWrt 25.12 的 LuCI 软件包页面上传本仓库 Release 中的原生 APK。只使用主题时，下载 `luci-theme-maofan`。需要仪表盘时再依次安装 `maofan-data` 和 `luci-app-maofan`。可在「系统 → 系统 → 语言和界面」选择 MaoFan。

从 [GitHub Releases](https://github.com/harlentan/luci-theme-maofan/releases/latest) 下载所需 APK 和 SHA256SUMS。核对对应文件的 SHA-256，再安装。独立构建的包使用 SDK 构建密钥；若本机尚未信任该密钥，可在核对来源和摘要后对本次本地安装使用 `apk add --allow-untrusted ./包名.apk`。

主题页脚和仪表盘中的「检查更新」查询本仓库最新 GitHub Release；升级时下载新版 APK，通过包管理器安装。构建流程使用校验过的 OpenWrt 25.12.6 x86/64 SDK。

## 核心特性一览

- **极简主题外壳（`luci-theme-maofan`）**
  - **默认跟随系统深浅色** + 极简双按钮手动切换（切回与系统同侧自动恢复跟随系统）；支持**桌面 68px 极简图标栏折叠**，全面统一 LuCI 原生二级页面（胶囊标签页、圆角卡片、无竖线表格、iOS 风格滑动开关与移动端响应式堆叠）。
  - 全屏随机壁纸 + 居中毛玻璃登录页：本地自定义目录 → 内存缓存官方必应每日 4K 超清风景池（1080P 自动回退）→ 4 套内置零体积流体渐变兜底，断网秒开不白屏。
  - 纯矢量字标与猫咪角标，自动读取系统发行版名称，也支持 UCI 自定义 `brand_title`。

- **家庭网络仪表盘（`luci-app-maofan`）**
  - **实时 KPI**：下载（暖橙）/ 上传（青蓝）实时速率、连接数进度条（点击打开**实时连接监控弹窗**，支持**零依赖 SVG 实时连接流向关系图**与**连接列表**双模式切换、内嵌方向流光、点击聚焦钻取、按终端聚合及协议/状态筛选）。
  - **流量趋势与上网信息**：支持 **15 分钟实时曲线 / 今日 24 小时 / 近 7 天平滑曲线** 原地切换；上网信息展示 PPPoE/DHCP 分色状态、WAN IPv4、默认网关、ICMP 网关延迟胶囊、独立 DNS 胶囊与 **WAN 公网 IPv6 地址/PD 前缀（点击一键复制）**，自动隐藏未插入硬件的热插拔备份 USB WAN。
  - **旁路由自动适配**：设备没有 WAN 连接（单臂/旁路由）时自动回退到 `lan` 上联，实时速率、连接数、上网信息、网关延迟全部按 LAN 口展示，不再误报「WAN 未连接」。
  - **客户端与终端详情抽屉**：精准区分 **在线 / 离线** 客户端（支持 3 秒级单设备实时速率、排序下拉防抖与 Wi-Fi 频段筛选；有 `nlbwmon` 用 `nlbwmon`，无 `nlbwmon` 自动切换内核 `conntrack` 零依赖统计）；点击任意设备打开右侧抽屉，查看实时速率与近 7 天柱状图、Wi-Fi 4/5/6/7 协商速率与信号评分、自定义设备名/图标/接入方式，并支持**抽屉内原地分配/解绑静态 IP**（已安装 [luci-app-device-gateway](https://github.com/huladabang/luci-app-device-gateway) 时自动联动网关预设与自定义 DNS，未安装时自动读写原生 `dhcp`）。
  - **路由器硬件与物理接口**：CPU / 内存 / 存储 / CPU+Wi-Fi 双温度渐变健康条（兼容 ARM / Intel / AMD `k10temp`）、流量加速（兼容软件/硬件流卸载、MediaTek HNAT、SFE、TurboACC）/ 拥塞控制 / FullCone 状态格、无线网络概览与底部全宽 RJ45 / SFP+ / USB 物理接口面板（支持 DSA、swconfig、`br-lan` 自定义改口与多网口软路由）。
  - **备份与版本检查**：可以导出或恢复主题与设备设置，并从 GitHub Releases 查看新版本。

- **低开销后台采集（`maofan-data`）**
  - 纯 `ucode` 编写的 `procd` 守护进程 `maofan-collector`，实时曲线与壁纸缓存全驻留 `/tmp` 内存盘，每日统计按低频（6 小时 / 跨天 / 退出）原子落盘，保护路由器 Flash 寿命。

---

## 可选配置（`/etc/config/maofan`）

```uci
config main 'main'
	option brand_title ''                                       # 留空自动读取固件名，可自定义如 'MaoWrt'
	option nav_layout 'side'                                    # 导航栏位置：side（左侧边栏） / top（顶部导航栏）
	option temp_layout 'grid'                                   # 温度显示方式：grid（双列并排） / stack（纵向对齐）
	option wan 'auto'                                           # 上联接口：auto（自动识别单/多 WAN，旁路由无 WAN 时自动回退到 lan）、单接口名或逗号列表如 'wan1,wan2'
	option wifi_query 'auto'                                    # 无线信息查询方式：auto（遇到 Wi-Fi 7 mld-* 自动切 CLI） / ubus / cli
	option collector '1'                                        # 启用后台内存采集器
	option interval '3'                                         # 采样间隔（秒）
	option history_minutes '15'                                 # 实时曲线缓存时长（分钟）
	option wallpaper_mode 'bing'                                # 登录页壁纸：bing / local / gradient / custom
	option wallpaper_url ''                                     # wallpaper_mode='custom' 时的图片 API 地址
	option update_check '0'                                     # 浏览器端 24h 更新检查（设为 0 关闭）
```

- **本地自定义登录页壁纸**：直接将 `.jpg` / `.jpeg` / `.png` / `.webp` 图片放入路由器 `/www/luci-static/maofan/background/`，登录页会自动优先随机轮播。

---

## 常见问题（FAQ）

- **开启硬件流卸载（`flow_offloading_hw`）或 SFE / TurboACC 加速后，WAN 速率偏低或单设备流量异常？**
  - 这是内核硬件流卸载（如 MT7986 PPE/WED）或 SFE 快速路径绕过 `pppoe-wan` / 回写 `nf_conntrack` 计数失真导致的底层现象，并非仪表盘统计错误。如需精准实时速率与单设备流量统计，可关闭硬件流卸载（仅保留软件卸载或关闭加速）并安装 `nlbwmon`。
- **GL.iNet 等 Wi-Fi 7 MLO 设备上出现 LuCI 频繁掉线？**
  - 部分旧版 `rpcd-mod-iwinfo` 查询 `mld-*` 接口会触发段错误。`v1.2.0` 起 `wifi_query='auto'` 会自动检测并切换为独立的 `/usr/bin/iwinfo` CLI 模式；若固件接口命名特殊，也可手动执行 `uci set maofan.main.wifi_query='cli' && uci commit maofan && /etc/init.d/maofan-collector restart`。
- **旁路由使用 eBPF / tproxy 代理内核（如 dae / honk-core）时，客户端下载速率为 0？**
  - 部分 eBPF 数据面代理的回程流量直接交回客户端，不经过内核 `conntrack` 与 `netfilter` 计数路径，因此基于内核统计的单设备下载速率可能恒为 0（顶部实时流量波形读取物理网卡计数器仍保持正常）。

---

## 许可证与致谢

- 本项目代码采用 [Apache-2.0](LICENSE) 许可证开源。
- 保留了 OpenWrt 官方 `luci-theme-bootstrap` 底层兼容样式与署名（来源 `openwrt/luci` `openwrt-24.10` 分支），详情见 [NOTICE](NOTICE)。

---

## 贡献者

感谢每一位为 MaoFan 主题提交 PR、实机测试与反馈建议的朋友！

<a href="https://github.com/harlentan/luci-theme-maofan/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=harlentan/luci-theme-maofan" alt="Contributors" />
</a>

---

## Star History

<a href="https://www.star-history.com/#harlentan/luci-theme-maofan&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=harlentan/luci-theme-maofan&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=harlentan/luci-theme-maofan&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=harlentan/luci-theme-maofan&type=Date" />
  </picture>
</a>
