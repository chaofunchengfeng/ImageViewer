# 扩展商店发布资料 · Store listings

**商店页面 · Store pages**　[Chrome Web Store](https://chromewebstore.google.com/detail/odjlmhfelhkmicanbifammbdhdimhkam) · [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/noapnpoahahemcmojhiimbppglfdbdnm)

[项目仓库](https://github.com/chaofunchengfeng/ImageViewer) · [问题反馈](https://github.com/chaofunchengfeng/ImageViewer/issues) · [隐私政策公开地址](https://github.com/chaofunchengfeng/ImageViewer/blob/main/docs/PRIVACY.md)

## 简体中文

**名称**　图片查看器

**简短描述**　在当前标签页缩放、拖动、翻转和旋转图片，使用缩略图快速浏览长截图。

**Edge 商店搜索词（每行一项）**

~~~text
图片查看器
图片放大
长图浏览
图片翻转
图片旋转
全屏看图
缩略图导航
~~~

**详细介绍**

打开图片直链，或在网页图片上右键选择“在图片查看器中查看”。按 Esc 关闭网页上的查看器，即可继续阅读原网页。

- 双击在原始大小与适应窗口之间切换，滚轮围绕鼠标缩放，按住左键拖动。
- 长截图从顶部开始，全景图从左侧开始。点击右下角缩略图跳转，拖动高亮框定位细节。
- H 左右翻转，V 上下翻转，方括号键旋转，Enter 切换全屏，B 查看透明背景。
- 点击扩展图标调整背景颜色、缩放步长、双击行为、长图显示和工具栏。按 ? 查看快捷键。
- 支持简体中文和英文。使用本地图片时，请先在扩展详情开启文件网址访问权限。

图片在浏览器本地处理，无广告和统计跟踪。原图加载可能访问原网站。浏览器受限页面及超长 Data 地址可能无法使用。

## 开发者后台填写说明

**单一用途**　在当前标签页查看图片，提供缩放、定位和方向调整。

| 权限 | 用途 |
| --- | --- |
| HTTP 和 HTTPS 内容脚本 | 识别任意网站的顶层图片文档，包括无后缀地址，并接收右键查看指令。 |
| 本地文件内容脚本 | 用户开启文件网址访问后，可用同一查看器浏览本地图片。 |
| contextMenus | 在图片右键菜单添加当前页面查看入口。 |
| storage | 保存本地偏好，并在内存中临时保存每个标签页最近打开的独立 Data 图片，供刷新使用。 |
| webNavigation | 按协议过滤导航事件，将普通内容脚本无法接管的顶层 Data 图片转到扩展查看页。 |

全部代码随扩展打包，无远程代码、统计分析或开发者端数据收集。请根据实际版本和隐私政策核对后台披露项。

## 上传前检查

1. 在 GitHub 公开仓库和[隐私政策](PRIVACY.md)，将真实可公开访问的政策页面网址填入商店后台。核对发布账号联系信息。
2. 执行测试和 `./scripts/package.ps1`。脚本会从包内清单移除开发用的 `key`。将同一份 `dist/ImageViewer-1.0.0.zip` 分别上传至 Chrome 和 Edge 的已有商店条目，避免直接压缩源码目录。
3. 按语言选择 1280 × 800 的[查看器](../assets/screenshots/viewer.png)、[缩略图](../assets/screenshots/minimap.png)、[快捷键](../assets/screenshots/shortcuts.png)、[设置](../assets/screenshots/settings.png)截图。英文对应文件名带 `-en` 后缀。
4. [图标](../extension/icons/icon128.png)、[小宣传图](../assets/store/promo-440.png)和[横幅](../assets/store/promo-1400.png)已备好。发布前核对 [Chrome 商店图片指南](https://developer.chrome.com/docs/webstore/images) 和[隐私政策要求](https://developer.chrome.com/docs/webstore/program-policies/privacy)。
5. 用已解压的发布包测试真实右键菜单、Data URL 和本地文件开关。确认说明后，由发布者提交审核。

## Chrome 商店公钥

Chrome 应用商店的扩展 ID 为 `odjlmhfelhkmicanbifammbdhdimhkam`。以下公钥与 [manifest.json](../extension/manifest.json) 中的 `key` 一致，用于固定 Chrome 和 Edge 的本地开发 ID。打包脚本会移除发布包中的 `key` 字段。

```pem
-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAt7l9slf4sYXM4rEQXlIL
BR403+TtUDICi9qj8/vme+qO0GdyvJ3lkX0Fz0w3sEejuBXsJpJKBhzQatiDzx6B
mlKua875uTENlh62b0a0bn1zXtuVFdcIBigHAYM7jhCrhCyr+ZTqMDSf9KGnB/E5
iNaIcpUNEZLsjxgF/TjxMpRMqQRgyMNPsmCeErUsbC0fguK8oD4N9mW/zLbH+MyT
MUSMIYg4V0A3qywjh/lGM5JbnRsE5ahhkkeQelHxQO6UsbC2TPh+NYgjclsdAv5F
cZLv3trgW69Ux7BTtN1bX/HelF3Zzv7WSYiDtwN8X+e2+ptUmI64JYRHrM6oO38D
VwIDAQAB
-----END PUBLIC KEY-----
```

## Edge 商店公钥

Microsoft Edge 加载项商店的扩展 ID 为 `noapnpoahahemcmojhiimbppglfdbdnm`。以下公钥仅用于核对商店身份。本地开发仍统一使用 Chrome 公钥，发布包不包含 `key` 字段。

```pem
-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuXQMVXv7MiBV2DeNXRCK
zzywhGV3HocUShhcbLxfmanxfgdx7gojpmAIrA+g4FeYYD6yzmUBOmXWAXK49Fu9
uDmaun4/7fxVumwrbtzJiavSf2abrMZQGOhyWnfcmCnqlu67q+XSUWyi3vM6mfs+
934XoBopGgf7Hh2qzZCILifJRxLsQqIsNyTEQBIlu0+DShu1mw5vPfaDJhtJ/qkd
RtGLvIDrHKJgZARRQDA+cDri/6VHGSJ7pYpuSEpM7SOa2J92kK97lPT0HdFkCltx
870S2r0eWF49XHvJYiJdGz41ISbmstIOE18yMMtZkT+yAA3d7ucAnTI+oiy2n5ik
IwIDAQAB
-----END PUBLIC KEY-----
```

## English

**Name**　ImageViewer

**Summary**　Zoom, pan, flip and rotate images in your tab. Jump through long screenshots with an interactive minimap.

**Edge Add-ons search terms (one per line)**

~~~text
image viewer
image zoom
long screenshot viewer
flip image
rotate image
fullscreen viewer
thumbnail navigation
~~~

**Description**

Open an image link or right-click a picture and choose “View in ImageViewer”. Press Esc to close the overlay and continue reading where you left off.

- Double-click to switch between actual size and fit. Zoom around the pointer with the wheel and drag to pan.
- Read tall screenshots from the top and panoramas from the left. Click the minimap or drag the highlighted area to jump to a detail.
- Flip with H and V, rotate with the bracket keys, enter full screen with Enter and inspect transparency with B.
- Click the extension icon to customize the background, zoom step, double-click behavior, reading mode and toolbar. Press ? for shortcuts.
- Available in English and Simplified Chinese. Enable file URL access in extension details for local images.

Image processing stays in your browser. No ads or analytics. Your browser may contact the original image host. Restricted pages and very large data URLs may be unavailable.

## Dashboard notes for the publisher

The [Edge store public key](#edge-商店公钥) is for verifying the Edge listing ID only. Local development uses the [Chrome store public key](#chrome-商店公钥), and the release ZIP omits `key`.

**Single purpose**　Display images in the current browser tab with interactive zoom, navigation and orientation controls.

| Access | Justification |
| --- | --- |
| HTTP and HTTPS content scripts | An image can appear at any URL, including extensionless addresses. A top-level script recognizes image documents and accepts the menu command. |
| File URL content script | Provides the same viewer for local image files when the user enables file access. |
| contextMenus | Adds one command to open a selected image in the current page. |
| storage | Saves local display preferences and temporarily holds the latest standalone data image per tab in memory for reloads. |
| webNavigation | A data-scheme filter detects standalone data image navigations, where normal content scripts cannot run. Only top-level image data is routed to the extension viewer. |

All executable code ships in the extension. No remote code, analytics or developer-operated data collection. Review the dashboard's current disclosures against [the privacy policy](PRIVACY.md) and the actual build.

## Before submission

Publish the [repository](https://github.com/chaofunchengfeng/ImageViewer) and verify the [privacy policy URL](https://github.com/chaofunchengfeng/ImageViewer/blob/main/docs/PRIVACY.md). Test the unpacked ZIP, including the native context menu and file access. Upload the release ZIP, the English screenshots ending in `-en.png` and the store graphics. Verify contact details and disclosures before submitting.
