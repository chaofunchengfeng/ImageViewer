<img src="assets/logo.svg" alt="ImageViewer" width="80" height="80">

# 图片查看器 ImageViewer

[English](README.en.md) · [隐私政策](docs/PRIVACY.md) · [MIT 协议](LICENSE)

在 Chromium 内核浏览器里直接查看图片。滚轮围绕鼠标指针缩放，长截图从顶部开始阅读，拖动缩略图上的高亮框就能快速定位。所有操作只改变显示效果，原文件保持不变。

![图片查看器与悬浮工具栏](assets/screenshots/viewer.png)

## 安装

### 从商店安装（推荐）

- **Google Chrome**　[从 Chrome 应用商店安装图片查看器](https://chromewebstore.google.com/detail/odjlmhfelhkmicanbifammbdhdimhkam)
- **Microsoft Edge**　[从 Microsoft Edge 加载项商店安装图片查看器](https://microsoftedge.microsoft.com/addons/detail/noapnpoahahemcmojhiimbppglfdbdnm)

### 手动安装

1. 克隆[项目仓库](https://github.com/chaofunchengfeng/ImageViewer)，或下载并解压源码。
2. 打开 `chrome://extensions` 或 `edge://extensions`，开启**开发者模式**。
3. 点击**加载已解压的扩展程序**，选择包含 `manifest.json` 的 **extension** 目录。如果下载的是打包好的发布 ZIP，解压后直接选择解压根目录。

### 安装后

刷新已打开的网页。需要查看本地图片时，在扩展详情里开启**允许访问文件网址**。

面向支持 Manifest V3 的 Chromium 120 及以上桌面浏览器。无需安装运行时依赖或编译，界面随浏览器语言切换，提供简体中文和英文。

## 查看图片

- **图片直链**　打开[示例 PNG](https://xiexukun.com/img/logo.69eeb3d3.png) 即可使用。扩展根据文档类型识别图片，也支持没有图片后缀的地址。HTTP、HTTPS 和已授权的本地文件保留原网址。
- **网页图片**　右键点击图片，选择**在图片查看器中查看**。按 Esc 返回原网页，保留滚动位置和表单内容。在已经打开的图片直链上再次选择此菜单会重置视图。
- **Data URL**　直接打开以 `data:image/` 开头的地址，当前标签页会跳转至扩展临时查看页。图片仍在会话中时可刷新。后退到原始图片时不会循环跳转。在同一标签页打开新的 Data 图片会替换先前的临时数据。
- **透明图片**　按 B 切换棋盘格背景。左上角仅显示图片原始尺寸（宽 × 高），移动鼠标可显示工具栏。

### 长截图和全景图

![右下角缩略图与当前视区](assets/screenshots/minimap.png)

长边达到短边的 2.5 倍时自动识别为长图。竖长图从顶部开始，横向全景图从左侧开始。短边默认不超过窗口尺寸和图片原始尺寸。图片超出窗口时，点击右下角缩略图可跳转，拖动高亮框可连续浏览。整张图片都能看见时，缩略图自动隐藏。

## 操作与快捷键

| 操作 | 功能 |
| --- | --- |
| 双击 | 默认在 100% 与适应窗口之间切换，手动缩放后双击恢复适应窗口 |
| 滚轮 / 按住左键拖动 | 以鼠标为中心缩放 / 移动图片 |
| Ctrl + 滚轮 | 浏览器原生页面缩放 |
| H / V | 左右翻转 / 上下翻转 |
| [ / ] | 逆时针 / 顺时针旋转 90° |
| 0 / 1 / F | 完整适应窗口 / 原始大小 / 等比填满窗口，允许局部超出视区 |
| + 或 = / − | 放大 / 缩小 |
| 方向键 | 平移 |
| Home / End | 沿长边跳到开头 / 末尾 |
| M / B | 切换缩略图 / 棋盘格背景 |
| Enter / R | 切换全屏 / 重置图片 |
| ? / Esc | 显示快捷键 / 关闭帮助、退出全屏或关闭网页覆盖层 |

点击扩展图标或查看器右上角的滑杆按钮打开[设置](assets/screenshots/settings.png)，可以调整背景色、缩放步长、双击行为、长图模式、缩略图和工具栏。设置自动保存在当前设备，默认工具栏静止两秒后隐藏。

## 权限与限制

- HTTP、HTTPS 和可选的本地文件访问权限用于识别顶层图片文档和接收右键查看指令。普通页面按需加载查看器。
- `contextMenus` 提供右键菜单，`storage` 保存偏好及临时图片，`webNavigation` 通过协议过滤识别独立打开的 Data 图片。浏览器可能提示读取浏览历史，具体用途见[隐私政策](docs/PRIVACY.md)。
- Chrome 应用商店、Edge 加载项商店及其他无法启动页内查看器的网页，只要能通过右键菜单取得 HTTP、HTTPS 或 Data 图片地址，就会尝试在当前标签页打开独立查看器。按 Esc 返回原页面。离开页面时，未保存的输入可能丢失。
- 浏览器内部页面、屏蔽系统菜单的网站、Canvas、CSS 背景图、已失效的 Blob 或限制访问的图片可能无法查看。扩展出现感叹号时，请检查网站权限并刷新页面。
- 图片格式取决于浏览器解码能力。动图使用原生播放，SVG 按图片显示。超长 Data URL 可能超过浏览器导航或会话存储限制，建议保存为本地文件后打开。关闭标签页或重启浏览器会释放临时数据。
- 扩展无服务端、统计分析或远程脚本。显示图片或缩略图时，浏览器可能向原图来源请求资源。

## 开发与打包

直接加载 `extension/` 时，Chrome 和 Edge 都使用源码清单中的 Chrome 公钥，开发 ID 固定为 `odjlmhfelhkmicanbifammbdhdimhkam`。建议使用独立的开发配置，避免与已安装的同 ID 商店版冲突。

发布时使用打包脚本生成两个商店通用的 ZIP。脚本仅移除包内清单的 `key`，源码保持不变。解压 ZIP 进行本地测试时，开发 ID 不再固定。

可选测试使用 Node.js 22 及以上版本。Playwright 仅用于开发测试。

```sh
npm ci
npm test
npx playwright install chromium --no-shell
npm run test:browser
npm run test:browser -- --en
```

允许文件网址访问后，在本地打开[测试页面](tests/fixtures/index.html)可手动体验右键菜单。自动化测试检查浏览器菜单注册，并模拟菜单发送的消息，覆盖图片直链、本地图片、导航、图像变换及设置保存。

运行 `node scripts/artwork.js` 可生成图标和商店宣传图。给浏览器测试加上 `--screenshots` 可重新生成截图。在 Windows PowerShell 中运行 `./scripts/package.ps1`，即可在 `dist/` 目录生成仅包含扩展本体的 ZIP 文件。

[商店发布资料](docs/STORE.md) · [图像素材](docs/ARTWORK.md) · [更新日志](CHANGELOG.md)

Copyright © 2026 chaofunchengfeng，采用 [MIT 协议](LICENSE)。
