# 图片查看器隐私政策 · ImageViewer privacy policy

版本 1.0.1 · chaofunchengfeng · [GitHub](https://github.com/chaofunchengfeng/ImageViewer)

## 简体中文

图片查看器在浏览器中显示和变换图片，无账号系统、统计分析、广告、开发者服务器或远程代码。开发者不会接收、出售或分享你的图片、网址或偏好设置。

### 处理的数据

- 在已授权的 HTTP、HTTPS 和本地文件页面，顶层脚本检查文档类型并等待右键查看指令。打开图片时，查看器使用图片网址、尺寸和内容进行显示，不建立浏览历史记录或网页内容索引。
- 图片右键菜单提供所选图片地址。浏览器可能向原图来源请求图片或缩略图，并遵循正常的网络、来源信息、登录凭据和缓存规则。扩展不会把图片发送至其他处理服务。
- 导航监听器只接收 `data:` 协议事件，检查顶层 `data:image/` 地址，忽略其他数据类型和子框架。浏览器可能将该权限描述为读取浏览历史，扩展不会调用历史记录 API。

### 保留期限和用户控制

- 背景、缩放步长等偏好保存在当前设备的 `chrome.storage.local` 中。可以在设置中恢复默认值，卸载扩展会清除本地存储。
- 使用图片右键菜单且无法启动页内查看器时，扩展在会话内存中暂存该标签页最近选择的图片地址和随机标识，用于在当前标签页查看图片。关闭标签页时清除。
- 每个标签页最近一次独立打开的 Data 图片及随机标识暂存在 `chrome.storage.session` 内存中，以便刷新查看页。新图片会替换旧数据。关闭标签页、重新加载或停用扩展、重启浏览器都会清除对应的会话数据。扩展不保存图库。浏览器自己的历史记录和缓存由浏览器单独管理。
- 可在扩展详情中限制网站及本地文件访问，相应页面的自动查看或右键菜单功能可能因此停用。

如有问题，可在[GitHub 仓库提交问题](https://github.com/chaofunchengfeng/ImageViewer/issues)。请勿在公开反馈中包含私人图片、敏感网址或令牌。

## English

ImageViewer displays and transforms images in your browser. It has no account, analytics, advertising, developer server or remote code. The developer does not receive, sell or share your images, URLs or preferences.

### What the extension processes

- On permitted HTTP, HTTPS and local file pages, a top-level script checks the document type and listens for the image menu command. Opening an image uses its URL, dimensions and image content to render it. The extension does not build a browsing history or index page contents.
- The image context menu supplies the selected image address. The browser may request that image or its thumbnail from the original host. Normal browser network, referrer, authentication and cache behavior can apply. No image is sent to a separate processing service.
- A navigation listener filtered to the `data:` scheme checks for top-level `data:image/` addresses. It ignores other data types and subframes. The browser may describe this permission as access to browsing history. ImageViewer does not call the history API.

### Retention and control

- Preferences such as background and zoom step live in `chrome.storage.local` on this device. Restore defaults in Settings or remove the extension to clear its local storage.
- When you select an image via the menu and the in-page viewer cannot start, the latest selected image URL and a random identifier are stored in session memory for that tab until it closes.
- The latest standalone data image per tab and a random identifier are kept in `chrome.storage.session` in memory so the viewer can reload. A new data image replaces it. Closing the tab, reloading or disabling the extension, or restarting the browser clears the corresponding session data. The extension does not save an image library. Browser history and cache are managed separately by the browser.
- You may restrict site and file access from your browser's extension settings. This can disable automatic viewing or the image menu on those pages.

For questions, [open an issue on GitHub](https://github.com/chaofunchengfeng/ImageViewer/issues). Please omit private images, addresses and tokens from public reports.
