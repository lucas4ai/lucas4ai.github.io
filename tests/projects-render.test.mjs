import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(import.meta.dirname, "..");
const html = fs.readFileSync(path.join(root, "projects.html"), "utf8");
const css = fs.readFileSync(path.join(root, "assets/style.css"), "utf8");
const data = JSON.parse(fs.readFileSync(path.join(root, "projects.json"), "utf8"));
const projectSchema = fs.readFileSync(path.join(root, "project.schema.json"), "utf8");
const projectsSchema = fs.readFileSync(path.join(root, "projects.schema.json"), "utf8");

function pageScript() {
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const script = scripts.find((s) => s.includes("projectGrid"));
  assert.ok(script, "projects.html 必须包含项目页渲染脚本");
  return script;
}

async function render(manifest = { sources: [], local: data.local }) {
  const listeners = {};
  const grid = {
    innerHTML: "", hidden: true,
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
    fire(type, event) { (listeners[type] || []).forEach((fn) => fn(event)); },
  };
  const empty = { hidden: true };
  const warnings = [];
  const img = { src: "" };
  const lightboxListeners = {};
  const lightbox = {
    hidden: true,
    querySelector: (sel) => (sel === ".pc-lightbox-img" ? img : null),
    addEventListener(type, fn) { (lightboxListeners[type] ||= []).push(fn); },
    fire(type, event) { (lightboxListeners[type] || []).forEach((fn) => fn(event)); },
  };
  const docListeners = {};
  const document = {
    documentElement: { dataset: { lang: "en" } },
    getElementById: (id) => (id === "projectGrid" ? grid : id === "projectLightbox" ? lightbox : null),
    querySelector: (sel) => (sel === ".empty" ? empty : null),
    addEventListener(type, fn) { (docListeners[type] ||= []).push(fn); },
    fire(type, event) { (docListeners[type] || []).forEach((fn) => fn(event)); },
  };
  const fetch = async (url) => {
    if (String(url).includes("projects.json")) {
      return { ok: true, status: 200, json: async () => manifest };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };
  const ctx = {
    document,
    fetch,
    console: { warn: (...args) => warnings.push(args.join(" ")) },
    window: { console: { warn: (...args) => warnings.push(args.join(" ")) } },
  };
  vm.createContext(ctx);
  vm.runInContext(pageScript(), ctx);
  await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
  return { grid, empty, warnings, lightbox, img, document };
}

const fixtures = [
  { id: "academic-skill-nav", name: { en: "academic-skill-nav", zh: "学术技能导航站" }, tagline: { en: "Directory", zh: "导航站" }, description: { en: "For **research**", zh: "面向**科研**" }, status: "released", category: { en: "Website", zh: "网站" }, tags: [{ en: "Static", zh: "纯静态" }], links: { site: "https://example.com/a", github: "https://github.com/lucas4ai/a" }, launched: "2026-11" },
  { id: "xhs-trends", name: { en: "xhs-trends", zh: "小红书趋势" }, tagline: { en: "Radar", zh: "数据雷达" }, status: "released", category: { en: "Data App", zh: "数据应用" }, links: { site: "https://example.com/b" }, launched: "2026-11" },
  { id: "lusca-skill", name: { en: "lusca-skill", zh: "Skill 工作区" }, tagline: { en: "Skills", zh: "技能库" }, status: "released", category: { en: "Skill Library", zh: "Skill 库" }, links: { site: "https://example.com/c" }, launched: "2026-07" },
  { id: "csdn-anno", name: { en: "csdn-anno", zh: "专家标注助手" }, tagline: { en: "Annotation", zh: "标注" }, status: "released", category: { en: "Browser Extension", zh: "浏览器扩展" }, links: { site: "https://example.com/d" }, launched: "2026-07" },
  { id: "tech-digest", name: { en: "tech-digest", zh: "技术周报" }, tagline: { en: "Digest", zh: "周报" }, status: "released", category: { en: "Website", zh: "网站" }, links: { site: "https://example.com/e" }, launched: "2026-04" },
  { id: "mediasync", name: { en: "MediaSync", zh: "同步派" }, tagline: { en: "Sync", zh: "同步" }, status: "released", category: { en: "Browser Extension", zh: "浏览器扩展" }, links: { site: "https://example.com/f" }, launched: "2021-05" },
];

const fullProject = {
  id: "fixture",
  name: { en: "Fixture", zh: "样例" },
  tagline: { en: "Tagline", zh: "一句话" },
  description: { en: "A **key** detail", zh: "一个**关键**细节" },
  status: "released",
  category: { en: "Website", zh: "网站" },
  tags: [{ en: "Static", zh: "静态" }],
  links: { site: "https://example.com", github: "https://github.com/x/y", demo: "https://example.com/demo" },
  launched: "2026-11",
  updated: "2026-11-30",
  image: "https://example.com/shot.png",
  logo: "https://example.com/logo.png",
  highlights: [{ en: "Fast", zh: "快" }],
  featured: true,
};

test("完整 schema 字段全部有呈现规则：强调/亮点/重点/更新时间/开放键链接", async () => {
  const { grid } = await render({ sources: [], local: [fullProject] });
  const h = grid.innerHTML;
  for (const marker of ['class="hl"', "⭐", "is-featured", "🔄", "🐙", "🔗", 'class="pc-cover-btn"', 'class="pc-logo"']) {
    assert.ok(h.includes(marker), `缺少完整 schema 字段的呈现：${marker}`);
  }
});

test("可选字段缺失时不渲染空框，封面走占位", async () => {
  const bare = { id: "bare", name: { en: "Bare", zh: "裸条目" }, status: "brewing", links: { site: "https://example.com" } };
  const { grid } = await render({ sources: [], local: [bare] });
  const h = grid.innerHTML;
  assert.doesNotMatch(h, /data-image/);
  assert.doesNotMatch(h, /class="pc-cover-btn"/);
  assert.doesNotMatch(h, /class="pc-tags"/);
  assert.doesNotMatch(h, /class="pc-highlights"/);
  assert.doesNotMatch(h, /class="pc-meta"/);
  assert.doesNotMatch(h, /class="pc-desc"/);
});

test("标签只画一个框：外层 pc-tag 带 🏷️，内层语言 span 不嵌套成第二个框", async () => {
  const { grid } = await render({ sources: [], local: [fullProject] });
  const h = grid.innerHTML;
  assert.match(h, /class="pc-tag"/);
  assert.match(h, /<span aria-hidden="true">🏷️<\/span>/);
  assert.doesNotMatch(h, /class="pc-tags"><span><span class="en">/);
  assert.match(css, /\.pc-tags\s*>\s*\.pc-tag/);
  assert.doesNotMatch(css, /\.pc-tags span\s*\{/);
});

test("schema 字段按语义带 emoji：状态/简介/说明/链接/meta", async () => {
  const { grid } = await render({ sources: [], local: fixtures });
  const h = grid.innerHTML;
  for (const emoji of ["✅", "💬", "📝", "🏷️", "🌐", "🐙", "🗂️", "🚀"]) {
    assert.ok(h.includes(emoji), `卡片缺少字段 emoji：${emoji}`);
  }
});

test("按 category 分组，组间按各组最新 launched 降序，组内按 launched 降序", async () => {
  const { grid } = await render({ sources: [], local: fixtures });
  const h = grid.innerHTML;
  const groups = [...h.matchAll(/data-category="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(groups, ["Website", "Data App", "Skill Library", "Browser Extension"]);
  const website = h.slice(h.indexOf('data-category="Website"'), h.indexOf('data-category="Data App"'));
  assert.ok(website.indexOf("academic-skill-nav") < website.indexOf("tech-digest"));
  assert.match(h, /class="pg-count">2</);
});

test("缺少 category 的项目进入最后的 Other 分组", async () => {
  const one = { ...fixtures[0] };
  delete one.category;
  const { grid } = await render({ sources: [], local: [fixtures[0], one] });
  const groups = [...grid.innerHTML.matchAll(/data-category="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(groups.at(-1), "Other");
  assert.match(grid.innerHTML, /🗂️/);
});

test("远端数据源拉取失败时降级卡片不阻塞其他项目，也不产生空框", async () => {
  const { grid } = await render({
    sources: [{ id: "offline", src: "https://example.com/offline/project.json", homepage: "https://example.com/offline/" }],
    local: [fixtures[0]],
  });
  assert.match(grid.innerHTML, /offline/);
  assert.match(grid.innerHTML, /⚠️/);
  assert.doesNotMatch(grid.innerHTML, /class="pc-cover-btn"/);
});

test("projects 为空时显示空状态且不渲染分组", async () => {
  const { grid, empty } = await render({ sources: [], local: [] });
  assert.equal(grid.hidden, true);
  assert.equal(empty.hidden, false);
});

test("两个 schema 都定义可选 logo(uri) 字段", () => {
  for (const s of [projectSchema, projectsSchema]) {
    assert.match(s, /"logo"\s*:\s*\{/);
    assert.match(s, /"logo"\s*:\s*\{[^}]*"format"\s*:\s*"uri"/);
  }
  assert.match(css, /\.pc-logo\s*\{[^}]*width:\s*22px[^}]*object-fit:\s*cover[^}]*\}/);
});

test("封面改为点击弹窗大图，不再有 hover 缩放层", () => {
  assert.match(css, /\.pc-lightbox\s*\{[^}]*position:\s*fixed[^}]*\}/);
  assert.match(css, /\.pc-lightbox-img\s*\{[^}]*object-fit:\s*contain[^}]*\}/);
  assert.match(css, /\[hidden\]\s*\{[^}]*display:\s*none/);
  assert.doesNotMatch(css, /\.pc-preview/);
  assert.doesNotMatch(css, /\.pc-cover-chip/);
});

test("点击卡片打开大图，× / Esc / 点背景都能关闭", async () => {
  const { grid, lightbox, img, document: doc } = await render();
  const card = { getAttribute: (k) => (k === "data-image" ? "https://example.com/shot.png" : null) };
  const cardClick = { target: { closest: (s) => (s === ".project-card" ? card : null) }, preventDefault() {} };
  grid.fire("click", cardClick);
  assert.equal(lightbox.hidden, false);
  assert.equal(img.src, "https://example.com/shot.png");
  lightbox.fire("click", { target: { closest: (s) => (s === ".pc-lightbox-close" ? {} : null) } });
  assert.equal(lightbox.hidden, true);
  assert.equal(img.src, "");
  grid.fire("click", cardClick);
  doc.fire("keydown", { key: "Escape" });
  assert.equal(lightbox.hidden, true);
  grid.fire("click", cardClick);
  lightbox.fire("click", { target: lightbox });
  assert.equal(lightbox.hidden, true);
});

test("点击卡片里的链接不会触发弹窗", async () => {
  const { grid, lightbox } = await render();
  grid.fire("click", { target: { closest: (s) => (s === "a" ? {} : null) }, preventDefault() {} });
  assert.equal(lightbox.hidden, true);
});

test("项目页间距收紧：分组/网格/卡片内部不留大空档", () => {
  assert.match(css, /\.page-head\s*\{[^}]*margin-top:\s*0[^}]*padding:\s*18px 0 4px/);
  assert.match(css, /\.project-group\s*\{[^}]*margin-top:\s*0[^}]*\}/);
  assert.match(css, /\.project-groups\s*\{[^}]*gap:\s*20px[^}]*margin-top:\s*18px/);
  assert.match(css, /\.project-grid\s*\{[^}]*gap:\s*12px/);
  assert.match(css, /\.pc-body\s*\{[^}]*gap:\s*6px[^}]*padding:\s*14px 18px/);
  assert.match(css, /\.pc-meta\s*\{[^}]*margin-top:\s*0[^}]*\}/);
  assert.match(css, /\.pc-links\s*\{[^}]*margin-top:\s*2px[^}]*gap:\s*10px/);
});
