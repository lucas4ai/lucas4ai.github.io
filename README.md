# lucas4ai.github.io

Lucas（独立开发者）的个人主页，GitHub Pages 部署后访问：<https://lucas4ai.github.io/>

本站是 Lucas 所有项目共用的「关于作者」页面。**纯静态网站**：手写 HTML + CSS，无框架、无构建、无后端。

## 结构

```
├── index.html        # 首页：个人简介、我的一些认识、联系与赞赏
├── projects.html     # 项目标签页：项目卡片网格（数据源 projects.json）
├── 404.html          # GitHub Pages 自定义 404
├── robots.txt        # 爬虫规则 + sitemap 声明
├── sitemap.xml       # 站点地图
├── .nojekyll         # 跳过 GitHub Pages 的 Jekyll 构建
└── assets/
    ├── style.css     # 共享样式（含深色模式自适应）
    ├── avatar.webp   # 头像 WebP 版（34KB，页面实际加载这份）
    ├── avatar.png    # 头像 PNG 兜底（旧浏览器 fallback）
    ├── wechat-qr.png # 微信加好友二维码
    └── reward-qr.png # 赞赏收款码（微信支付）
```

## 静态站点注意事项

- **全站相对路径**：站内链接一律用 `./`、`projects.html`、`assets/...`，不要用 `/` 开头的绝对路径，这样无论挂在用户域名根路径还是项目子路径都能正常工作。
- **不要加 Service Worker 做缓存**：GitHub Pages 本身有 CDN 缓存，前端再缓存一层容易出现「改了代码访客看不到」的问题。
- **图片**：头像用 `<picture>` 优先加载 WebP；二维码必须保持原始尺寸，不要缩放裁剪，否则影响扫码。
- **没有后端**：所有交互（联系、赞赏）都通过二维码跳转微信完成，不要添加需要服务端的表单。

## 维护

- **改文案**：直接编辑 `index.html` / `projects.html` 里的文字。
- **加项目**：在自己项目仓库 Pages 产物根放 `project.json`（契约 `project.schema.json`），再向主页 `projects.json` 的 `sources` 登记一行 `{id, src, homepage}`；archived/无公开 Pages 的项目走 `local` 代管。详见下方「项目如何接入」；若引用了 `embed-projects.js`，同步更新其内置快照 `SNAPSHOT`。
- **换图**：替换 `assets/` 下的同名文件；换头像后记得同步更新 `avatar.webp`。
- **发布**：合并到 `main` 分支并推送，GitHub Pages 自动更新（约 1–2 分钟生效）。本地推送到 GitHub 需要走代理：

```bash
git -c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897 push origin main
```

## 本地预览

```bash
python -m http.server 4173 --bind 127.0.0.1 --directory .
# 访问 http://127.0.0.1:4173/
```


---

## 个人信息开放数据接口（供其他项目引用）

个人资料统一维护在 **`https://lucas4ai.github.io/profile.json`**，作为唯一数据源（Single Source of Truth）。其他项目、网站、小程序引用这份数据自行设计样式；信息变更只需修改主页仓库这一处，所有引用方自动同步。

### 接口地址

| 端点 | 说明 |
| --- | --- |
| `GET https://lucas4ai.github.io/profile.json` | **个人信息**（身份/理念/技能/想法/联系方式） |
| `GET https://lucas4ai.github.io/projects.json` | **项目数据**（卡片字段齐全，可直接渲染卡片） |
| `GET https://lucas4ai.github.io/profile.schema.json` | 个人信息结构定义（JSON Schema） |
| `GET https://lucas4ai.github.io/projects.schema.json` | 项目数据聚合清单结构定义（v3：sources + local + wip；status 为固定枚举，对应固定样式） |
| `GET https://lucas4ai.github.io/project.schema.json` | 单个项目条目契约（各项目仓库在自己 Pages 产物根放的 `project.json` 引用它，主页运行时聚合） |

- 返回 `Content-Type: application/json; charset=utf-8`
- 已开启跨域：`Access-Control-Allow-Origin: *`，任何网站均可直接 fetch
- GitHub Pages CDN 缓存约 10 分钟，数据更新后最多延迟几分钟生效
- 建议引用方做本地缓存/降级处理，勿高频请求

### 快速调用

```bash
curl https://lucas4ai.github.io/profile.json
```

```js
const profile = await fetch("https://lucas4ai.github.io/profile.json").then(r => r.json());
console.log(profile.name, profile.role.zh, profile.links.github);
```

```python
import requests
profile = requests.get("https://lucas4ai.github.io/profile.json", timeout=10).json()
```

```bash
curl https://lucas4ai.github.io/projects.json
```

```js
// v3 聚合清单：sources 逐个拉取，local 主页代管
const m = await fetch("https://lucas4ai.github.io/projects.json").then(r => r.json());
for (const s of m.sources) {
  const p = await fetch(s.src).then(r => r.json()).catch(() => null); // 失败降级：用 s.id + s.homepage
  console.log(p ? p.name.zh : s.id, s.homepage);
}
console.log(m.local[0].name.zh, m.local[0].status); // csdn-anno released
```

```bash
curl https://lucas4ai.github.io/academic-skill-nav/project.json  # 某个项目自持的数据文件
```

### 字段说明

**profile.json 字段**：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `name` / `handle` | string | 名字 / GitHub 用户名 |
| `role` | `{en, zh}` | 身份（中英双语） |
| `avatar` | uri | 头像图片绝对地址 |
| `website` | uri | 个人主页 |
| `slogan` | `{en, zh}` | 一句话理念 |
| `expertise` | `[{en, zh}]` | 擅长领域（大类） |
| `skills` | `[{category, items}]` | 分方向的详细技能标签 |
| `thoughts` | `[{en, zh}]` | 个人想法；支持 `**关键词**` 加粗强调语法 |

**projects.json 字段**（v3 聚合清单，主页只维护清单与代管条目，项目内容归各项目仓库）：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `version` | number | 数据结构版本号（当前：3） |
| `updated` | `YYYY-MM-DD` | 清单最后更新日期 |
| `wip` | array | 首页「在搞的项目」轻量条目，与项目页互不影响 |
| `sources` | `[{id, src, homepage}]` | **联邦数据源清单**（按 launched 降序登记）：`src` 指向各项目仓库 Pages 产物根的 `project.json`，页面运行时逐个拉取渲染完整卡片；拉取失败时该卡**降级**——名称显示 `id`、链接指向 `homepage`、副标题显示「数据源暂不可用」，单卡失败不阻塞其他卡片 |
| `local` | array | **主页代管条目**（完整 project.schema.json 契约字段，行为与 v2 卡片一致）：仅用于仓库 archived / 私有 / 无公开 Pages 产物、无法自持 `project.json` 的项目 |

> **v3 变更（2026-11-30）**：删除旧 `projects` 数组（内容已迁至各项目仓库的 `project.json`），改为 `sources` 联邦清单 + `local` 代管，主页从「数据维护方」转为「聚合展示方」；新增 `project.schema.json` 单条目契约。项目接入方式见下方「项目如何接入」。旧引用方若依赖 `projects` 字段请改为聚合 `sources`。

> **v2 变更（2026-11-27）**：`stack` → `tags`；`links.homepage` → `links.site`；`links` 改为开放键（未知键键名兜底展示）；新增 `category` / `launched` / `updated` / `highlights`，`description` 支持 `**强调**`；卡片新增 meta 行（`category · launched`），按 `launched` 降序排列。

> `projects.json` 里 `wip` 与 `sources` / `local` **相互独立**：
> - **`wip`** —— 首页「在搞的项目」轻量条目（name + tagline + status），正在折腾的事；
> - **`sources` + `local`** —— 项目页正式卡片数据：`sources` 运行时联邦拉取 5 个站点仓库（academic-skill-nav、xhs-trends、lusca-skill、tech-digest、MediaSync），`local` 内联代管 1 个（csdn-anno，仓库 archived 只读）。

**project.json 字段**（project.schema.json 契约，各项目仓库自持；`local` 代管条目同构。必填：`id` / `name` / `tagline` / `description` / `status` / `image` / `links` / `logo`，其余可选；双语字段 en/zh 双全）：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | string | 项目唯一标识（小写字母/数字/连字符） |
| `name` / `tagline` | `{en, zh}` | 项目名 / 一句话简介（卡片标题/副标题）；必填，en/zh 双全 |
| `description` | `{en, zh}` | 正式说明（**必填**，卡片正文）；支持 `**关键词**` 加粗强调语法 |
| `status` | enum | `in-progress` 进行中 / `tinkering` 折腾中 / `polishing` 打磨中 / `brewing` 构思中 / `released` 已上线 / `archived` 已归档。**枚举即样式**：砖红 / 金 / 蓝 / 灰 / 绿 / 浅灰 |
| `category` | `{en, zh}` | 项目分组（网站/数据应用/浏览器扩展/Skill 库…，可选）：既是卡片 meta 行，也是项目页的分组标题 |
| `tags` | `[{en, zh}]` | 关键词标签行（可选，v2 替代旧 `stack` 字段） |
| `links` | object | **开放键**（**必填**，至少 1 个键）：已知键 `site` / `github` / `docs` / `rss` / `download` / `blog` 语义化渲染（线上站点/GitHub/文档/RSS/下载/博客），未知键也接受、键名兜底展示，值须为 uri |
| `launched` | `YYYY-MM` | 上线时间（可选，卡片 meta 行展示；渲染端按 launched 降序排列） |
| `updated` | `YYYY-MM-DD` | 项目最近更新（可选） |
| `image` | uri | **必填**。项目 Web 界面截图（web UI screenshot），须公网可直连（浏览器无登录可打开）；优先使用仓库地址（GitHub Pages 路径或 raw.githubusercontent.com）；仓库只读/私有时引用公网可直连的仓库现存素材或图床；点击卡片弹出大图 |
| `logo` | uri | **必填**。项目 logo / 图标（正方形优先，公网可直连，优先仓库地址，建议方形位图或 SVG）；渲染在项目名前的 22px 圆角小图，缺失时回退分类 emoji |
| `highlights` | `[{en, zh}]` | 亮点列表（可选，渲染为 ⭐ 列表） |
| `featured` | boolean | 重点展示标记（可选）：卡片加重点描边 + ⭐，组内优先排序 |

**渲染约定（全 schema 驱动）**：卡片按 `name/status → tagline → description → highlights → tags → links → meta` 顺序渲染，每个字段带语义 emoji（🚧🛠️💎☕✅📦 / 💬 / 📝 / ⭐ / 🏷️ / 🌐🐙📚📡⬇️✍️🔗 / 🗂️🚀🔄），emoji 用 `aria-hidden` 不干扰读屏；`logo` 以 22px 小图替代名称前的分类 emoji。**字段无值整块不渲染**，不输出空框；`image` 默认不占布局空间，卡片保持紧凑（说明最多 2 行），点击卡片或 🖼️ 按钮弹出**大图浮层**完整查看截图（`object-fit: contain`），× / Esc / 点背景关闭，无缩放拖拽手势；没有 `image` 的项目不显示 🖼️ 入口。项目页按 `category` 分组，组内 `featured` 优先、`launched` 降序，组间按各组最新 `launched` 降序，无分类归入最后的 `Other` 组；项目页刻意收紧间距（分组 20px / 网格 12px / 卡片内部 6px），避免大段留白；嵌入组件 `embed-projects.js` 同样分组，`data-count` 先取前 N 条再分组。

**图片也走 JSON 引用**：头像 `avatar` / 备用头像 `avatar_alt` / 微信码 `links.wechat_qr` / 赞赏码 `links.reward_qr` 均在 `profile.json` 中维护，页面加载时自动同步这些图片地址；项目封面用 `project.json`（project.schema.json 契约）的 `image` 字段。

### 项目如何接入

想让自己的项目出现在主页项目标签页，按下面三步走——主页侧唯一维护点就是 `projects.json` 的 `sources` 里登记的那一行：

1. **放数据文件**：在自己项目仓库的 GitHub Pages 产物根放置 `project.json`，`$schema` 指向 `https://lucas4ai.github.io/project.schema.json`，字段见契约（必填 `id` / `name` / `tagline` / `description` / `status` / `image` / `links` / `logo`，其余可选；`image` 请提供项目 **Web 界面截图**、`logo` 提供正方形图标，均公网可直连、优先仓库地址）。内容以项目仓库为唯一维护方，主页不代改。
2. **登记一行清单**：向主页仓库 `projects.json` 的 `sources` 数组提一行 `{ "id", "src", "homepage" }`（`src` = 你的 `project.json` 绝对地址，`homepage` = 站点首页）。页面运行时逐个拉取渲染；单个数据源拉取失败只降级该卡（名称显示 `id`、链接指向 `homepage`、副标题「数据源暂不可用」），不影响其他卡片。
3. **例外规则（local 代管）**：仓库已 archived / 私有 / 无公开 Pages 产物、无法自持 `project.json` 的项目，由主页 `projects.json` 的 `local` 数组内联完整条目代管（当前唯一：`csdn-anno`，仓库 archived 只读；无法新增 UI 截图，`image` 用现存 logo 顶位）。若项目日后恢复自持能力，从 `local` 摘出、走 ①② 流程即可。

```bash
curl https://lucas4ai.github.io/academic-skill-nav/project.json   # 自持数据文件示例
```

| `links` | object | `github` / `email` / `wechat_qr` |
| `updated` | `YYYY-MM-DD` | 数据最后更新日期 |

所有文案字段均为 `{en, zh}` 双语对象，引用方按需取用（如 `profile.role.zh`）。

### 免样式嵌入组件（可选）

如果不想自己写样式，也可以直接嵌入现成的名片组件（内部同样读取 `profile.json`）：

```html
<div data-lucas-profile></div>
<script src="https://lucas4ai.github.io/embed.js"></script>
```

可选参数（写在 script 标签上）：`data-target="#选择器"`、`data-lang="en|zh|auto"`、`data-theme="light|dark|auto"`。

**项目卡片组件**（数据来自 `projects.json`）：

```html
<div data-lucas-projects></div>
<script src="https://lucas4ai.github.io/embed-projects.js" data-count="3"></script>
```

额外支持 `data-count` 控制显示条数。示例：`https://lucas4ai.github.io/embed-demo.html`。

### 本站自身的渲染约定

本站首页与项目页同样从这两份 JSON 渲染（`index.html` 渲染擅长领域/个人想法/在搞的项目与理念句；`projects.html` 渲染按 `category` 分组的项目卡片网格——v3 起卡片数据 = `sources` 运行时联邦拉取 + `local` 内联代管，全部数据源就绪后一次性渲染）；页面内的静态 HTML 仅作为无 JS 环境的回退。**改项目内容 = 改对应项目仓库的 `project.json`，页面自动更新。**

**回归测试**：`node --test tests/*.test.mjs`（在 Node 18+ 下运行，覆盖全字段/缺值/分组/降级卡片/封面通栏/嵌入组件）。

### 维护约定

1. 个人信息改 `profile.json`；各项目内容改**各自项目仓库**的 `project.json`（主页不代改）；联邦清单（`sources` 行）/ 代管条目（`local`）/ 首页在搞事项（`wip`）改主页 `projects.json`。
2. 改完同步更新对应 JSON 里的 `updated` 字段。
3. 若各数据源聚合结果与 `embed.js` / `embed-projects.js` 内置快照（`SNAPSHOT`）不一致，一并更新快照以保持首绘一致。
