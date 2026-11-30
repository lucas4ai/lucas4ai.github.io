/*!
 * Lucas Projects Widget — 项目卡片嵌入组件
 * 用法（在任意网站的 HTML 中）：
 *   <div data-lucas-projects></div>
 *   <script src="https://yjmm10.github.io/embed-projects.js"></script>
 * 可选参数（写在 script 标签上）：
 *   data-target="#css选择器"      渲染容器（默认依次取未使用的 [data-lucas-projects]）
 *   data-lang="en|zh|auto"       显示语言（默认 auto：跟随浏览器语言）
 *   data-theme="light|dark|auto" 配色（默认 auto：跟随系统）
 *   data-count="4"               最多显示几条（默认全部）
 * 数据源：https://yjmm10.github.io/projects.json（v3 聚合清单：sources 逐个运行时拉取各项目仓库的 project.json，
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
          site: "https://yjmm10.github.io/academic-skill-nav/",
          github: "https://github.com/yjmm10/academic-skill-nav"
        },
        launched: "2026-11",
        image: "https://yjmm10.github.io/academic-skill-nav/assets/cover.png"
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
          site: "https://yjmm10.github.io/xhs-trends/",
          github: "https://github.com/yjmm10/xhs-trends"
        },
        launched: "2026-11",
        image: "https://raw.githubusercontent.com/yjmm10/xhs-trends/main/assets/cover.png"
      },
      {
        id: "lusca-skill",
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
          site: "https://yjmm10.github.io/lusca-skill/",
          github: "https://github.com/yjmm10/lusca-skill"
        },
        launched: "2026-07",
        image: "https://yjmm10.github.io/lusca-skill/assets/cover.png"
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
          site: "https://yjmm10.github.io/csdn-anno/",
          github: "https://github.com/yjmm10/csdn-anno"
        },
        launched: "2026-07",
        image: "https://raw.githubusercontent.com/yjmm10/csdn-anno/main/site/assets/logo-440x280.png"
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
          site: "https://yjmm10.github.io/tech-digest/",
          github: "https://github.com/yjmm10/tech-digest",
          rss: "https://yjmm10.github.io/tech-digest/feed.xml"
        },
        launched: "2026-04",
        image: "https://yjmm10.github.io/tech-digest/assets/cover.png"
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
          site: "https://yjmm10.github.io/MediaSync/",
          github: "https://github.com/yjmm10/MediaSync",
          download: "https://github.com/yjmm10/MediaSync/releases"
        },
        launched: "2021-05",
        image: "https://yjmm10.github.io/MediaSync/assets/cover.png"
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

  /* links 已知键：语义化标签（[en, zh]）+ 固定顺序；未知键接受、键名兜底展示（schema v2 开放键） */
  var LINK_LABELS = {
    site: ["Site", "线上站点"],
    github: ["GitHub", "GitHub"],
    docs: ["Docs", "文档"],
    rss: ["RSS", "RSS"],
    download: ["Download", "下载"],
    blog: ["Blog", "博客"]
  };
  var LINK_ORDER = ["site", "github", "docs", "rss", "download", "blog"];
  /* 排序：launched 降序（新→旧）；缺 launched 的排最后、保持原有顺序 */
  function byLaunched(a, b) {
    var la = a.launched || "", lb = b.launched || "";
    if (la && lb) return lb < la ? -1 : lb > la ? 1 : 0;
    return la ? -1 : (lb ? 1 : 0);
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
    var list = (data.projects || []).slice().sort(byLaunched);
    var shown = maxCount > 0 ? list.slice(0, maxCount) : list;

    var cards = shown.map(function (p) {
      var st = STATUS[p.status] || { en: p.status, zh: p.status, color: "#6f675c" };
      var c = st.color;
      var off = !p.status; /* v3 联邦降级卡片：无 status，副标题显示「数据源暂不可用」 */
      var em = d ? "#d97b4f" : "#b0543c";
      /* description 支持 **关键词** 强调语法（与站内 projects 页一致） */
      var rich = function (s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b style="color:' + em + ';font-weight:600">$1</b>'); };
      var tags = (p.tags || []).map(function (s) {
        return '<span style="font-size:11px;padding:2px 9px;border-radius:999px;border:1px solid ' + line + ';color:' + sub + ';line-height:18px">' + esc(t(s)) + "</span>";
      }).join("");
      var Lo = p.links || {};
      var keys = Object.keys(Lo).filter(function (k) { return Lo[k]; }).sort(function (a, b) {
        var ia = LINK_ORDER.indexOf(a), ib = LINK_ORDER.indexOf(b);
        return (ia < 0 ? LINK_ORDER.length : ia) - (ib < 0 ? LINK_ORDER.length : ib);
      });
      var links = keys.map(function (k) {
        var lbl = LINK_LABELS[k] ? (L === "zh" ? LINK_LABELS[k][1] : LINK_LABELS[k][0]) : k;
        return '<a href="' + esc(Lo[k]) + '" target="_blank" rel="noopener" style="color:' + c + ';font-weight:600;text-decoration:none">' + esc(lbl) + "</a>";
      }).join("");
      var metaBits = [];
      if (p.category) metaBits.push(esc(t(p.category)));
      if (p.launched) metaBits.push(esc(p.launched));
      var meta = metaBits.length ? '<div style="margin-top:auto;padding-top:10px;font-size:11px;color:' + sub + ';opacity:.85">' + metaBits.join(" · ") + "</div>" : "";
      return '<div style="display:flex;flex-direction:column;padding:18px 20px;border:1px solid ' + line + ';border-radius:14px;background:' + bg + ';color:' + ink + ';box-shadow:0 8px 24px rgba(0,0,0,.07);max-width:420px">' +
        (p.image ? '<img src="' + esc(p.image) + '" loading="lazy" alt="" style="display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;margin-bottom:12px">' : "") +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px">' +
        '<b style="font-size:16px">' + esc(t(p.name)) + "</b>" +
        (p.status ? '<span style="flex:none;font-size:11px;font-weight:600;padding:3px 10px;border-radius:999px;border:1px solid ' + c + '55;background:' + c + '14;color:' + c + ';white-space:nowrap">' + esc(t(st)) + "</span>" : "") +
        "</div>" +
        '<p style="margin:8px 0 0;font-size:13px;line-height:1.6;color:' + (off ? (d ? "#e3b25e" : "#a07d1f") : sub) + '">' + esc(t(p.tagline)) + "</p>" +
        (p.description ? '<p style="margin:8px 0 0;font-size:12.5px;line-height:1.65;color:' + sub + '">' + rich(t(p.description)) + "</p>" : "") +
        (tags ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">' + tags + "</div>" : "") +
        (links ? '<div style="display:flex;gap:14px;margin-top:12px;font-size:12.5px">' + links + "</div>" : "") +
        meta +
        "</div>";
    }).join("");

    shadow.innerHTML =
      '<style>:host{all:initial;display:block;max-width:100%}*,*::before,*::after{box-sizing:border-box}.wrap{display:flex;flex-direction:column;gap:12px}</style>' +
      '<div class="wrap">' + cards + "</div>";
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
        /* 远端数据源在前、local 殿后：稳定排序下并列 launched 时保持清单登记顺序（与 v2 一致，如 lusca-skill > csdn-anno） */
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
