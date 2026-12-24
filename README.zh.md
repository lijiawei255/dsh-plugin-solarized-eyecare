# 面向 DeepSeek Harness 的 Solarized 护眼主题

[English](README.md) | **中文**

一款面向整个应用的 Solarized 护眼主题：把 DeepSeek Harness 的每个界面都换成 [Solarized](https://ethanschoonover.com/solarized/) 配色，修正 Solarized 出了名的低对比度文字与强调色，并跟随你的外观设置自动切换。一次安装即可覆盖 **桌面版与 Web GUI**。

| 浅色 | 深色 |
| --- | --- |
| ![DeepSeek Harness Solarized 浅色界面：奶油色画布、深青色文字与 Solarized 蓝色发送按钮](docs/screenshot-light.png) | ![DeepSeek Harness Solarized 深色界面：深青色画布、柔和的浅色文字与 Solarized 蓝色发送按钮](docs/screenshot-dark.png) |

> 截图来自运行中的桌面版；Web GUI 渲染的是同一个客户端。调色板示意图见 [`docs/preview.svg`](docs/preview.svg)。

## 特性

- **全应用覆盖** —— 180 个语义色 token：画布与层级、文字分级、边框、按钮与输入框、菜单、提示与工具提示、代码块与语法高亮、diff、JSON 树、图表、悬浮卡片、外观卡片、轮次触发提示、上传进度轨道以及文件类型图标。
- **浅色 / 深色 / 跟随系统** —— 每个 token 都同时提供浅色与深色两个值，模式仍由 **设置 → 通用设置 → 外观** 决定；选「跟随系统」时随系统切换，切换后立即重绘。插件不会写入你保存的外观偏好。
- **更高对比度，仍是 Solarized** —— 采用 “Solarized High Contrast” 强调色修正，并刻意把正文字面对比度调到 5–7.5:1 区间；88 项 WCAG 对比度检查（浅色与深色）在 CI 中持续校验。
- **无网络、无数据、无模型请求** —— 整个插件只是一个客户端配色 token 覆盖层：不发送任何内容、不存储任何数据、不发起模型调用，也不改动 DOM 或你的设置。
- **关掉即恢复** —— 停用插件（或卸载它的 client 行）后，内置配色会原样恢复。

## 兼容性

**DeepSeek Harness 桌面版（Desktop app）与 Web GUI 通用**：桌面版是 Electron 外壳，内部复用 Web GUI 所服务的同一个 Web 客户端，因此两者渲染的是同一份客户端，一次安装即可覆盖两种形态。headless / CLI 运行没有界面可供换肤，不在适用范围内。

`package.json` 里的 `dsh.client.platform: "web"` 指的是这个共享的浏览器客户端，是共享客户端的必填清单字段，**不是**「仅 Web 版」的限制。

- 基于 DeepSeek Harness **0.4.0-alpha.1** 构建并验证；`engines.dsh` 为 `^0.4.0-alpha.1`。
- 已补齐 DSH 0.4 新增配色：外观卡片选中填充/边框、文字扫光 `label-shimmer`、轮次触发提示及其悬停底色、插画内嵌/投影层、文件上传进度轨道。演示舞台底色按设计保持纯黑；阴影、层级立体光、模糊、字体与布局不覆盖，继续沿用内置值。
- 若未来 DSH 版本重命名或移除某个 token，该 token 会静默回退到内置值：只影响外观，不会破坏渲染。
- 覆盖了 7 个私有 `--dsw-static-*` 色值，因为外壳的文件类型小图标直接读取它们；它们只影响这些图标。
- 如果卸载后已打开的页面仍保留配色，刷新一次页面即可（客户端模块在刷新时卸载）。

## 改动内容

| 区域 | Solarized 处理方式 |
| --- | --- |
| 画布 | 浅色 base3 `#fdf6e3` / 深色 base03 `#002b36`；抬升层与侧栏向 base2 / base02 过渡 |
| 文字 | 主文字 `#3b555d` ≈7.4:1、正文 `#526f76` ≈5.0:1（基于 base3）；深色模式使用 base1 系墨色 ≈7:1，避免刺眼纯白 |
| 链接 / 焦点 | 浅色 `#005ca3`（base3 上 6.4:1），深色 `#62b3fa`（base03 上 6.7:1） |
| 按钮 | 浅色模式用 base02 填充 / 深色模式用 base2 填充，与其文字对比度均 ≈12:1 |
| 状态色 | Solarized 红 / 橙 / 黄 / 绿 / 紫经过修正，在其画布上通过 AA |
| 代码 | base2 / base02 代码块，配 Solarized 语法配色（shiki token 变量） |
| 提示 / 工具提示 | 浅色模式用浅色 Solarized 表面，深色模式用深色表面，保证状态图标与按键提示可读 |
| 菜单 | 半透明的 Solarized 色调表面（浅色为奶油色，深色为青绿色） |
| 悬浮卡片 | 两种模式下都保持深色（原本的界面设计就是深色），文字重新调校 |
| diff、JSON 树、图表、文件类型图标 | 重新映射到 Solarized 强调色 |

180 个 token 覆盖与 88 项 WCAG 对比度检查（浅色与深色）全部达到项目设定的目标。少数目标刻意低于 AA，因为其表面是图标（≥3:1）或次级提示（≥4:1）；所有主要阅读表面均达到 AA 或更好，多数在 5–7.5:1。除颜色 token 外不做任何改动：字体、字号、圆角、阴影、动效与布局全部保持内置值。

## 安装

### A. 通过插件索引（Discover）

仓库通过 GitHub Pages 发布静态插件索引：

```
https://lijiawei255.github.io/dsh-plugin-solarized-eyecare/index.json
```

1. 在 DSH 中打开 **插件** 页。
2. 如果你的版本把用户自定义索引放在实验特性后面，请先在实验性插件设置中启用 **Custom plugin indexes**（自定义插件索引）——该功能在 DSH 中仍标注为实验性。
3. 打开 **Discover**，选择 **Add index source**。
4. 粘贴上面的 URL。
5. 在列表中找到 **Solarized 护眼主题**，安装并启用。

### B. 通过本地目录

1. 克隆仓库（或下载 Release tarball 后解压）：

   ```sh
   git clone https://github.com/lijiawei255/dsh-plugin-solarized-eyecare.git
   ```

2. 在 **插件** 页选择 **Add plugin**，选中克隆/解压出来的目录。
3. 启用插件。

### C. 通过 awesome 列表 / dsh-market

本插件正在提交到 DSH 生态列表 [`awesome-dsh-plugin/awesome-dsh-plugin`](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)，分类为 `category: theme`。合并后会出现在该列表中，且主题分类条目会进入 [`dsh-market`](https://github.com/dsh-market/dsh-market) 插件市场的 **主题（Themes）** Tab。在合并之前，请先用方式 A 或 B 安装。

## 卸载与回退

- 在 **插件** 页停用或卸载插件；若是以本地目录方式添加的，移除对应条目即可。
- 插件不会写入设置或 profile，因此没有其他需要清理的内容。
- 如果已打开的页面仍显示这套配色，刷新一次页面即可。

## 隐私

插件**不发起任何网络请求、不发送遥测或使用数据、不读取凭据、不存储任何内容**。它只在启用期间提供一张静态颜色值表（写在 `client.js` 中）并注册一个主题 token 覆盖层；没有后台进程，也没有模型交互。

## 非官方声明

本项目是非官方社区插件，与 DeepSeek 没有隶属关系，也未获得其背书或赞助。“DeepSeek” 与 “DeepSeek Harness” 商标归其各自所有者。

## 致谢

- **Solarized** —— 调色板 © Ethan Schoonover，MIT 许可证。<https://ethanschoonover.com/solarized/>
- **Selenized** —— 调校本配色时参考的对比度目标来自其公开的 WCAG 分析，© Jan Warchoł，MIT 许可证。<https://github.com/jan-warchol/selenized>
- **Solarized 高对比度移植** —— 更高对比度的强调色值对照过公开移植项目，包括 [bbatsov/solarized-emacs](https://github.com/bbatsov/solarized-emacs)（GPL-3.0-or-later）。本插件**不包含**这些项目的任何代码，仅参考了数值型颜色值；本仓库所有实现代码均为原创。

完整署名与商标声明见 [NOTICE](NOTICE)。NOTICE 不修改 LICENSE。

## 文件说明

- `client.js` —— 客户端模块（桌面版与 Web GUI 共享的界面）；注册一个 `ctx.theme.overrideTokens` 覆盖层。除此之外不执行任何逻辑，卸载插件即移除该覆盖层。
- `index.js` —— 空的 Host 半部，让 Loader 行可以被启用或停用。
- `cordis.patch.yml` —— 插入唯一的 `solarized-eyecare` 行。
- `locale/en.json`、`locale/zh.json` —— 插件管理器中显示的名称与描述。
- `icon.svg` —— 插件图标。
- `docs/` —— 浅色/深色截图、调色板插图、详情页 markdown，以及 `.nojekyll` 与生成的插件索引。
- `screenshots.json` —— 声明浅色/深色截图，供商店（dsh-market 与 awesome 列表）展示。
- `design/` —— 调色板定义、WCAG 检查，以及生成 `client.js` 与 `design/tokens.json` 的生成器（开发用源码，不随包发布）。
- `scripts/update-index.mjs` —— 重新生成 `docs/index.json` 与索引图标。

## 开发

```sh
node design/generate.mjs   # 输出 88/88 对比度报告，写入 client.js 与 token 快照
npm run check              # 重新生成；若任何生成文件有差异则失败
npm run build              # 等价于 node design/generate.mjs
node scripts/update-index.mjs --commit <sha>   # 重新生成 docs/index.json（默认使用 HEAD）
```

`design/` 是配色的唯一真源：`design/palette.json` 保存 Solarized 与修正色值，`design/generate.mjs` 定义每个 token 对及其对比度目标，生成的 `client.js` 会提交进仓库，因此插件可以直接从仓库安装。

GitHub Actions 工作流只做只读校验：重新生成主题并在有差异时失败，存在 `docs/index.json` 时校验其结构，不发布任何内容。

## 许可证

[MIT](LICENSE) © 2026 Jiawei Li。
