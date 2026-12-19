include $(TOPDIR)/rules.mk
PKG_NAME:=luci-theme-neko
PKG_VERSION:=1.0.2
PKG_RELEASE:=1
PKG_LICENSE:=Apache-2.0
PKGARCH:=all
include $(INCLUDE_DIR)/package.mk

define Package/luci-theme-neko
  SECTION:=luci
  CATEGORY:=LuCI
  TITLE:=Neko theme
  DEPENDS:=+luci-base
endef

define Build/Compile
endef

define Package/luci-theme-neko/install
	$(CP) ./root/. $(1)/
	$(INSTALL_DIR) $(1)/www
	$(CP) ./htdocs/. $(1)/www/
	$(INSTALL_DIR) $(1)/usr/share/ucode/luci/template
	$(CP) ./ucode/template/. $(1)/usr/share/ucode/luci/template/
endef

define Package/luci-theme-neko/postinst
#!/bin/sh
[ -n "$$IPKG_INSTROOT" ] && exit 0
rm -f /tmp/luci-indexcache.*
/etc/init.d/rpcd reload >/dev/null 2>&1 || true
exit 0
endef

define Package/luci-theme-neko/postrm
#!/bin/sh
[ -n "$$IPKG_INSTROOT" ] && exit 0
[ "$$1" = upgrade ] && exit 0
uci -q delete luci.themes.Neko
[ "$$(uci -q get luci.main.mediaurlbase)" != /luci-static/neko ] || {
	if [ -d /www/luci-static/bootstrap ]; then
		uci set luci.main.mediaurlbase=/luci-static/bootstrap
	elif [ -d /www/luci-static/argon ]; then
		uci set luci.main.mediaurlbase=/luci-static/argon
	fi
}
uci commit luci
exit 0
endef

$(eval $(call BuildPackage,luci-theme-neko))
