/*!
 * Lucas Projects Widget — 项目卡片嵌入组件
 * 用法（在任意网站的 HTML 中）：
 *   <div data-lucas-projects></div>
 *   <script src="https://lucas4ai.github.io/embed-projects.js"></script>
 * 可选参数（写在 script 标签上）：
 *   data-target="#css选择器"      渲染容器（默认依次取未使用的 [data-lucas-projects]）
 *   data-lang="en|zh|auto"       显示语言（默认 auto：跟随浏览器语言）
 *   data-theme="light|dark|auto" 配色（默认 auto：跟随系统）
 *   data-count="4"               最多显示几条（默认全部）
 * 数据源：https://lucas4ai.github.io/projects.json（v3 聚合清单：sources 逐个运行时拉取各项目仓库的 project.json，
 *   local 内联直出；单个数据源失败时降级为 id+homepage 卡片，不阻塞其他卡片）
 * 组件先用内置快照同步渲染（无加载跳动），随后拉取聚合结果（全部数据源就绪后），有更新才重绘一次。
 */
(function () {
  "use strict";
  var script = document.currentScript;
  if (!script) return;
  var base = (script.src || "").replace(/embed-projects\.js.*$/, "");
  var optLang = (script.getAttribute("data-lang") || "auto").toLowerCase();
  var optTheme = (script.getAttribute("data-theme") || "auto").toLowerCase();
  var maxCount = parseInt(script.getAttribute("data-count") || "0", 10);
  var targetSel = script.getAttribute("data-target");

  /* 与 projects.json 聚合结果（local + sources 拉取结果，launched 降序）同步的内置快照（同步首绘，避免跳动）；
     主页清单或各项目仓库 project.json 变更后同步更新此处；首绘与远端不一致时组件会拉新重绘 */
  var SNAPSHOT = {
    projects: [
      {
        id: "academic-skill-nav",
        name: { en: "academic-skill-nav", zh: "academic-skill-nav" },
        tagline: { en: "Academic skills directory: a catalog of AI-assisted research tools and skills", zh: "学术技能导航站：AI 辅助科研工具与技能目录" },
        description: { en: "A catalog and directory of AI tools and skills for **research workflows**, spanning paper search, deep reading, writing and more; **purely static with zero build**, deployed on GitHub Pages.", zh: "面向**科研场景**的 AI 工具与技能目录导航，汇总论文检索、精读、写作等环节的辅助技能；**纯静态、零构建**，部署于 GitHub Pages。" },
        status: "released",
        category: { en: "Website", zh: "网站" },
        tags: [
          { en: "Directory", zh: "导航站" },
          { en: "AI research", zh: "AI 科研" },
          { en: "Pure static", zh: "纯静态" }
        ],
        links: {
          site: "https://lucas4ai.github.io/academic-skill-nav/",
          github: "https://github.com/lucas4ai/academic-skill-nav"
        },
        launched: "2026-11",
        logo: "https://img.liferecords.cc/lucas-home/projects/academic-skill-nav-logo.svg",
        image: "https://img.liferecords.cc/lucas-home/projects/academic-skill-nav-image.webp"
      },
      {
        id: "xhs-trends",
        name: { en: "xhs-trends", zh: "xhs-trends" },
        tagline: { en: "Xiaohongshu ecosystem data radar: daily automated tracking of official chart trends", zh: "小红书生态数据雷达：每日自动追踪官方榜单趋势" },
        description: { en: "**Crawls daily and archives full snapshots**, visualizing inclusion trends across the REDSKILL skill chart × Vibe mini-tool chart; three sections — Overview / SKILL / Mini-tools — plus **one-click shareable data cards**.", zh: "每日**自动抓取并全量快照存档**，将 REDSKILL 技能榜 × Vibe 小工具榜的收录趋势可视化；设总览 / SKILL / 小工具三大板块，支持**一键生成数据分享卡片**。" },
        status: "released",
        category: { en: "Data App", zh: "数据应用" },
        tags: [
          { en: "Data visualization", zh: "数据可视化" },
          { en: "Xiaohongshu", zh: "小红书" },
          { en: "Automated collection", zh: "自动化采集" }
        ],
        links: {
          site: "https://lucas4ai.github.io/xhs-trends/",
          github: "https://github.com/lucas4ai/xhs-trends"
        },
        launched: "2026-11",
        logo: "https://raw.githubusercontent.com/lucas4ai/xhs-trends/main/assets/logo.svg",
        image: "https://raw.githubusercontent.com/lucas4ai/xhs-trends/main/assets/cover.png"
      },
      {
        id: "lucas-skill",
        name: { en: "lucas-skill", zh: "lucas-skill" },
        tagline: { en: "A multi-skill workspace for Claude Code: single source + symlinks, edit once and every copy stays fresh", zh: "Claude Code 多 Skill 工作区：单一源 + symlink，改一处处处最新" },
        description: { en: "Maintains a suite of Claude Code skills through a **single-source + symlink** discovery layer, covering five categories from paper search & deep reading and PDF parsing to tech writing and report-to-blog conversion; ships with its own product website (landing + data + about pages).", zh: "以**单一源 + symlink** 发现层维护多个 Claude Code skill，覆盖论文检索精读、PDF 解析、科技写作、报告博客化等五类；并为其配套产品官网（落地页 + 数据页 + 关于页）。" },
        status: "released",
        category: { en: "Skill Library", zh: "Skill 库" },
        tags: [
          { en: "Claude Code", zh: "Claude Code" },
          { en: "Agent Skills", zh: "Agent Skills" },
          { en: "Docs site", zh: "文档站" }
        ],
        links: {
          site: "https://lucas4ai.github.io/lucas-skill/",
          github: "https://github.com/lucas4ai/lucas-skill"
        },
        launched: "2026-07",
        logo: "https://img.liferecords.cc/lucas-home/projects/lucas-skill-logo.svg",
        image: "https://img.liferecords.cc/lucas-home/projects/lucas-skill-image.webp"
      },
      {
        id: "csdn-anno",
        name: { en: "csdn-anno", zh: "CSDN 专家标注助手" },
        tagline: { en: "AI-assisted selection & full-text expert annotation, with filtered queueing and scheduled auto-annotation", zh: "AI 辅助划词/全文专家标注，管理页筛选入队与定时自动标注" },
        description: { en: "A browser extension that assists CSDN expert annotation on **Chrome / Edge / Firefox** (Manifest V3); **AI-assisted** selection and full-text annotation, with a management page for filtered queueing and scheduled auto-annotation to boost labeling efficiency.", zh: "CSDN 专家标注助手浏览器扩展，支持 **Chrome / Edge / Firefox** 三端（Manifest V3）；**AI 辅助**划词与全文标注，管理页支持筛选入队与定时自动标注，显著提升标注效率。" },
        status: "released",
        category: { en: "Browser Extension", zh: "浏览器扩展" },
        tags: [
          { en: "Browser extension", zh: "浏览器扩展" },
          { en: "AI annotation", zh: "AI 标注" },
          { en: "CSDN", zh: "CSDN" }
        ],
        links: {
          site: "https://lucas4ai.github.io/csdn-anno/",
          github: "https://github.com/lucas4ai/csdn-anno"
        },
        launched: "2026-07",
        logo: "https://img.liferecords.cc/lucas-home/projects/csdn-anno-logo.png",
        image: "https://img.liferecords.cc/lucas-home/projects/csdn-anno-image.png"
      },
      {
        id: "tech-digest",
        name: { en: "tech-digest", zh: "tech-digest" },
        tagline: { en: "Multi-source tech intel scraping + AI summaries: weekly reports on GitHub Pages with RSS", zh: "多源技术情报抓取 + AI 汇总，GitHub Pages 周报站与 RSS" },
        description: { en: "Automatically aggregates tech intel from **Hacker News, arXiv, QbitAI** and other sources, distills it into weekly reports with AI, and publishes them as a static site with **RSS support**. It works in tandem with the Glean auto-distribution system, which delivers these weekly reports.", zh: "自动聚合 **Hacker News、arXiv、量子位** 等多源技术情报，由 AI 汇总为周报并以静态站形式发布，支持 **RSS 订阅**；与 Glean 自动分发系统协同，站内周报即发布于此。" },
        status: "released",
        category: { en: "Website", zh: "网站" },
        tags: [
          { en: "Python", zh: "Python" },
          { en: "GitHub Pages", zh: "GitHub Pages" },
          { en: "RSS", zh: "RSS" },
          { en: "AI summaries", zh: "AI 汇总" }
        ],
        links: {
          site: "https://lucas4ai.github.io/tech-digest/",
          github: "https://github.com/lucas4ai/tech-digest",
          rss: "https://lucas4ai.github.io/tech-digest/feed.xml"
        },
        launched: "2026-04",
        logo: "https://img.liferecords.cc/lucas-home/projects/tech-digest-logo.svg",
        image: "https://img.liferecords.cc/lucas-home/projects/tech-digest-image.webp"
      },
      {
        id: "mediasync",
        name: { en: "MediaSync", zh: "同步派 MediaSync" },
        tagline: { en: "Sync your article to multiple content platforms in one click — publish once, everywhere at once", zh: "一键同步文章到多个内容平台，一次发布多平台同步" },
        description: { en: "A **free, open-source** Chrome extension that syncs articles across content platforms — Toutiao, WordPress, Zhihu, Jianshu, Juejin, CSDN, Typecho and more; the product site includes a **platform support matrix**, a changelog and a users wall.", zh: "**开源免费**的跨平台文章同步 Chrome 扩展，支持今日头条、WordPress、知乎、简书、掘金、CSDN、Typecho 等平台；产品站提供**平台支持表**、更新日志与官网留名区。" },
        status: "released",
        category: { en: "Browser Extension", zh: "浏览器扩展" },
        tags: [
          { en: "Chrome extension", zh: "Chrome 扩展" },
          { en: "Content distribution", zh: "内容分发" },
          { en: "Cross-platform", zh: "跨平台" }
        ],
        links: {
          site: "https://lucas4ai.github.io/MediaSync/",
          github: "https://github.com/lucas4ai/MediaSync",
          download: "https://github.com/lucas4ai/MediaSync/releases"
        },
        launched: "2021-05",
        logo: "https://img.liferecords.cc/lucas-home/projects/mediasync-logo.png",
        image: "https://img.liferecords.cc/lucas-home/projects/mediasync-image.webp"
      }
    ],
    updated: "2026-11-30"
  };
  var STATUS = {
    "in-progress": { en: "In progress", zh: "进行中", color: "#b0543c" },
    "tinkering":   { en: "Tinkering",   zh: "折腾中", color: "#a07d1f" },
    "polishing":   { en: "Polishing",   zh: "打磨中", color: "#4a6fa5" },
    "brewing":     { en: "Brewing",     zh: "构思中", color: "#6f675c" },
    "released":    { en: "Released",    zh: "已上线", color: "#2f8a68" },
    "archived":    { en: "Archived",    zh: "已归档", color: "#8a8578" }
  };

  function lang() {
    if (optLang === "en" || optLang === "zh") return optLang;
    return (navigator.language || "en").toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
  }
  function dark() {
    if (optTheme === "light") return false;
    if (optTheme === "dark") return true;
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* 全字段呈现规则：link 开放键含 emoji，未知键键名兜底 🔗 */
  var LINK_META = {
    site: ["Site", "线上站点", "🌐"],
    github: ["GitHub", "GitHub", "🐙"],
    docs: ["Docs", "文档", "📚"],
    rss: ["RSS", "RSS", "📡"],
    download: ["Download", "下载", "⬇️"],
    blog: ["Blog", "博客", "✍️"]
  };
  var LINK_ORDER = ["site", "github", "docs", "rss", "download", "blog"];
  var STATUS_EMOJI = { "in-progress": "🚧", tinkering: "🛠️", polishing: "💎", brewing: "☕", released: "✅", archived: "📦" };
  var CAT_EMOJI = { Website: "🌐", "Data App": "📊", "Skill Library": "🧠", "Browser Extension": "🧩" };
  function ic(e) { return '<span aria-hidden="true">' + e + "</span>"; }
  function catOf(p) {
    var c = p.category || {};
    var en = c.en || c.zh || "Other", zh = c.zh || c.en || "其他";
    return { key: en, en: en, zh: zh, emoji: CAT_EMOJI[en] || "🗂️" };
  }
  /* 排序：launched 降序（新→旧）；缺 launched 的排最后、保持原有顺序 */
  function byLaunched(a, b) {
    var la = a.launched || "", lb = b.launched || "";
    if (la && lb) return lb < la ? -1 : lb > la ? 1 : 0;
    return la ? -1 : (lb ? 1 : 0);
  }
  function groupList(list) {
    var groups = [], map = {};
    list.forEach(function (p) {
      var c = catOf(p);
      if (!map[c.key]) { map[c.key] = { key: c.key, en: c.en, zh: c.zh, emoji: c.emoji, items: [] }; groups.push(map[c.key]); }
      map[c.key].items.push(p);
    });
    groups.forEach(function (g) { g.items.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); }); });
    return groups;
  }

  /* 点击卡片 / 🖼️ 按钮弹出大图；× / Esc / 点背景关闭，无需缩放拖拽 */
  function bindLightbox(shadow) {
    if (shadow.__lightboxBound) return;
    shadow.__lightboxBound = true;
    var lb = shadow.querySelector(".ep-lightbox"); if (!lb) return;
    var img = lb.querySelector(".ep-lightbox-img");
    function open(src) { if (!img || !src) return; img.src = src; lb.hidden = false; }
    function close() { lb.hidden = true; if (img) img.src = ""; }
    shadow.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest(".ep-cover-btn");
      if (btn) { e.preventDefault(); open(btn.getAttribute("data-image")); return; }
      if (e.target === lb || (e.target.closest && e.target.closest(".ep-lightbox-close"))) { close(); return; }
      if (e.target.closest && e.target.closest("a")) return;
      var card = e.target.closest && e.target.closest(".ep-card");
      if (card) open(card.getAttribute("data-image"));
    });
    if (document.addEventListener) document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  function render(host, data) {
    var L = lang();
    var t = function (o) { return (o && (o[L] || o.en || o.zh)) || ""; };
    var shadow = host.shadowRoot || host.attachShadow({ mode: "open" });
    var d = dark();
    var bg = d ? "#211c17" : "#fffdf8";
    var ink = d ? "#ede6da" : "#2b2620";
    var sub = d ? "#a89f90" : "#6f675c";
    var line = d ? "#3a332b" : "#e7ded0";
    var em = d ? "#d97b4f" : "#b0543c";
    var list = (data.projects || []).slice().sort(byLaunched);
    var shown = maxCount > 0 ? list.slice(0, maxCount) : list;

    function card(p) {
      var st = STATUS[p.status] || { en: p.status, zh: p.status, color: "#6f675c" };
      var c = st.color;
      var rich = function (s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b style="color:' + em + ';font-weight:600">$1</b>'); };
      var tags = (p.tags || []).map(function (s) { return '<span class="ep-tag">' + ic("🏷️") + esc(t(s)) + "</span>"; }).join("");
      var Lo = p.links || {};
      var keys = Object.keys(Lo).filter(function (k) { return Lo[k]; }).sort(function (a, b) {
        var ia = LINK_ORDER.indexOf(a), ib = LINK_ORDER.indexOf(b);
        return (ia < 0 ? LINK_ORDER.length : ia) - (ib < 0 ? LINK_ORDER.length : ib);
      });
      var links = keys.map(function (k) {
        var m = LINK_META[k] || [k, k, "🔗"];
        return '<a href="' + esc(Lo[k]) + '" target="_blank" rel="noopener" style="color:' + c + '">' + ic(m[2]) + esc(L === "zh" ? m[1] : m[0]) + "</a>";
      }).join("");
      var metaBits = [];
      if (p.category) metaBits.push(ic("🗂️") + esc(t(p.category)));
      if (p.launched) metaBits.push(ic("🚀") + esc(p.launched));
      if (p.updated) metaBits.push(ic("🔄") + esc(p.updated));
      var highlights = (p.highlights || []).map(function (h) { return "<li>" + ic("⭐") + esc(t(h)) + "</li>"; }).join("");
      var coverBtn = p.image ? '<button class="ep-cover-btn" type="button" data-image="' + esc(p.image) + '" aria-label="查看项目截图">🖼️</button>' : "";
      var dataImg = p.image ? ' data-image="' + esc(p.image) + '"' : "";
      var logo = p.logo ? '<img class="ep-logo" src="' + esc(p.logo) + '" loading="lazy" alt="">' : ic(catOf(p).emoji);
      var cls = "ep-card" + (p.featured ? " ep-featured" : "");
      return '<div class="' + cls + '"' + dataImg + '>' +
        '<div class="ep-body"><div class="ep-head"><b>' + logo + esc(t(p.name)) + "</b>" +
        coverBtn + (p.featured ? ic("⭐") : "") + (p.degraded ? ic("⚠️") : "") +
        (p.status ? '<span class="ep-status" style="color:' + c + ';border-color:' + c + '55;background:' + c + '14">' + ic(STATUS_EMOJI[p.status] || "📌") + esc(t(st)) + "</span>" : "") +
        "</div>" +
        (p.tagline ? '<p class="ep-tagline">' + ic("💬") + esc(t(p.tagline)) + "</p>" : "") +
        (p.description ? '<p class="ep-desc">' + ic("📝") + rich(t(p.description)) + "</p>" : "") +
        (highlights ? '<ul class="ep-highlights">' + highlights + "</ul>" : "") +
        (tags ? '<div class="ep-tags">' + tags + "</div>" : "") +
        (links ? '<div class="ep-links">' + links + "</div>" : "") +
        (metaBits.length ? '<div class="ep-meta">' + metaBits.join(" · ") + "</div>" : "") +
        "</div></div>";
    }

    var groups = groupList(shown).map(function (g) {
      return '<section class="ep-group" data-category="' + esc(g.key) + '"><div class="ep-gtitle">' +
        ic(g.emoji) + esc(L === "zh" ? g.zh : g.en) + '<span class="ep-count">' + g.items.length + "</span></div>" +
        '<div class="ep-cards">' + g.items.map(card).join("") + "</div></section>";
    }).join("");

    shadow.innerHTML =
      '<style>:host{all:initial;display:block;max-width:100%}*,*::before,*::after{box-sizing:border-box}' +
      '.wrap{display:flex;flex-direction:column;gap:20px}.ep-group{display:flex;flex-direction:column;gap:10px}' +
      '.ep-gtitle{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:' + ink + ';border-bottom:1px solid ' + line + ';padding-bottom:6px}.ep-count{font-size:11px;color:' + sub + ';border:1px solid ' + line + ';border-radius:999px;padding:0 7px}' +
      '.ep-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px}' +
      '.ep-card{position:relative;display:flex;flex-direction:column;overflow:visible;border:1px solid ' + line + ';border-radius:14px;background:' + bg + ';color:' + ink + ';box-shadow:0 8px 24px rgba(0,0,0,.07)}.ep-featured{border-color:' + em + '55}' +
      '.ep-cover-btn{flex:none;appearance:none;border:1px solid ' + line + ';background:transparent;color:' + sub + ';border-radius:7px;padding:1px 5px;font-size:12px;cursor:pointer}.ep-cover-btn:hover{color:' + em + ';border-color:' + em + '55}' +
      '.ep-lightbox[hidden]{display:none}.ep-lightbox{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:28px;background:rgba(18,14,10,.85)}.ep-lightbox-img{display:block;max-width:100%;max-height:calc(100vh - 90px);object-fit:contain;border-radius:10px;background:' + bg + ';box-shadow:0 20px 70px rgba(0,0,0,.5)}.ep-lightbox-close{position:absolute;top:18px;right:22px;width:36px;height:36px;border:1px solid rgba(255,255,255,.4);border-radius:50%;background:rgba(18,14,10,.5);color:#fff;font-size:21px;cursor:pointer}' +
      '.ep-body{display:flex;flex:1;min-width:0;flex-direction:column;gap:8px;padding:16px 18px}.ep-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.ep-head b{display:flex;align-items:center;gap:6px;font-size:16px}.ep-logo{display:block;flex:none;width:22px;height:22px;object-fit:cover;border-radius:6px}' +
      '.ep-status{flex:none;font-size:11px;font-weight:600;padding:3px 9px;border-radius:999px;border:1px solid;white-space:nowrap}' +
      '.ep-tagline,.ep-desc{margin:0;font-size:12.5px;line-height:1.6;color:' + sub + '}.ep-highlights{margin:0;padding-left:0;list-style:none;font-size:12px;color:' + sub + '}' +
      '.ep-tags{display:flex;flex-wrap:wrap;gap:6px}.ep-tag{font-size:11px;padding:2px 9px;border-radius:999px;border:1px solid ' + line + ';color:' + sub + ';line-height:18px}' +
      '.ep-links{display:flex;flex-wrap:wrap;gap:12px;font-size:12px}.ep-links a{font-weight:600;text-decoration:none}.ep-links a:hover{text-decoration:underline}.ep-meta{margin-top:auto;padding-top:8px;font-size:11px;color:' + sub + ';opacity:.85}</style>' +
      '<div class="wrap">' + groups + '</div>' +
      '<div class="ep-lightbox" hidden><img class="ep-lightbox-img" src="" alt="项目截图"><button class="ep-lightbox-close" type="button" aria-label="关闭截图预览">×</button></div>';
    bindLightbox(shadow);
  }

  function pickHost() {
    var el = null;
    var list = document.querySelectorAll(targetSel || "[data-lucas-projects]");
    for (var i = 0; i < list.length; i++) { if (!list[i].__lucasProjectsDone) { el = list[i]; break; } }
    if (!el) {
      el = document.createElement("div");
      el.setAttribute("data-lucas-projects", "");
      script.parentNode.insertBefore(el, script.nextSibling);
    }
    el.__lucasProjectsDone = true;
    return el;
  }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  /* v3 联邦：sources 逐个拉取，失败降级为 id+homepage 卡片、单卡失败不阻塞其他卡片；local 内联直出 */
  function degraded(s) {
    return {
      id: s.id,
      name: { en: s.id, zh: s.id },
      tagline: { en: "Data source temporarily unavailable.", zh: "数据源暂不可用。" },
      links: { site: s.homepage || s.src }
    };
  }
  function fetchSource(s) {
    return fetch(s.src, { credentials: "omit" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (p) {
        if (p && typeof p === "object" && !Array.isArray(p)) delete p.$schema; /* 契约元数据不参与渲染与快照比对 */
        return p;
      })
      .catch(function (e) {
        if (window.console) console.warn("[lucas-projects] 数据源拉取失败，已降级：", s.id, e);
        return degraded(s);
      });
  }
  function boot() {
    var host = pickHost();
    render(host, SNAPSHOT);                        /* 同步首绘：无加载跳动 */
    fetch(base + "projects.json", { credentials: "omit" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (m) {
        var sources = m.sources || [], local = m.local || [];
        /* 全部数据源就绪（含失败降级）后统一聚合排序，有更新才重绘一次 */
        /* 远端数据源在前、local 殿后：稳定排序下并列 launched 时保持清单登记顺序（与 v2 一致，如 lucas-skill > csdn-anno） */
        return Promise.all(sources.map(fetchSource)).then(function (fetched) {
          var data = { projects: fetched.concat(local).slice().sort(byLaunched) };
          if (!same({ projects: data.projects }, { projects: SNAPSHOT.projects })) render(host, data);
        });
      })
      .catch(function (e) {
        if (window.console) console.warn("[lucas-projects] projects.json 拉取失败，已使用内置快照：", e);
      });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
