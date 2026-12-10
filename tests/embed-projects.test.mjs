import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(import.meta.dirname, "..");
const source = fs.readFileSync(path.join(root, "embed-projects.js"), "utf8");

const fixtures = [
  { id: "a", name: { en: "A", zh: "甲" }, tagline: { en: "T", zh: " tag" }, description: { en: "D", zh: "描述" }, status: "released", category: { en: "Website", zh: "网站" }, tags: [{ en: "Static", zh: "静态" }], links: { site: "https://example.com/a", github: "https://github.com/x/a" }, launched: "2026-11", image: "https://example.com/a.png", logo: "https://example.com/a-logo.png" },
  { id: "b", name: { en: "B", zh: "乙" }, tagline: { en: "T", zh: " tag" }, status: "released", category: { en: "Data App", zh: "数据应用" }, links: { site: "https://example.com/b" }, launched: "2026-10" },
  { id: "c", name: { en: "C", zh: "丙" }, tagline: { en: "T", zh: " tag" }, status: "released", category: { en: "Website", zh: "网站" }, links: { site: "https://example.com/c" }, launched: "2026-04" },
];

async function renderWidget(payload = { sources: [], local: fixtures }) {
  const listeners = {};
  const lbImg = { src: "" };
  const lb = { hidden: true, querySelector: (s) => (s === ".ep-lightbox-img" ? lbImg : null) };
  const shadow = {
    innerHTML: "",
    querySelector: (s) => (s === ".ep-lightbox" ? lb : null),
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
    fire(type, event) { (listeners[type] || []).forEach((fn) => fn(event)); },
  };
  const host = { attachShadow: () => shadow, setAttribute() {} };
  const script = {
    src: "https://lucas4ai.github.io/embed-projects.js",
    getAttribute: () => null,
    parentNode: { insertBefore() {} },
    nextSibling: null,
  };
  const docListeners = {};
  const document = {
    currentScript: script,
    readyState: "complete",
    querySelectorAll: () => [],
    createElement: () => host,
    addEventListener(type, fn) { (docListeners[type] ||= []).push(fn); },
  };
  const fetch = async (url) => {
    if (String(url).includes("projects.json")) return { ok: true, status: 200, json: async () => payload };
    return { ok: false, status: 404, json: async () => ({}) };
  };
  const ctx = {
    document,
    fetch,
    console,
    navigator: { language: "en" },
    matchMedia: () => ({ matches: false }),
    window: { matchMedia: () => ({ matches: false }), console },
  };
  vm.createContext(ctx);
  vm.runInContext(source, ctx);
  await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
  shadow.__docFire = (type, event) => (docListeners[type] || []).forEach((fn) => fn(event));
  shadow.__lb = lb;
  shadow.__lbImg = lbImg;
  return shadow;
}

test("嵌入组件按 category 分组并保持 launched 降序", async () => {
  const shadow = await renderWidget();
  const groups = [...shadow.innerHTML.matchAll(/data-category="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(groups, ["Website", "Data App"]);
});

test("嵌入组件标签带 🏷️，状态字段带 emoji，封面点击展示", async () => {
  const shadow = await renderWidget();
  for (const marker of ['class="ep-tag"', "🏷️", 'class="ep-cover-btn"', 'class="ep-lightbox"', 'class="ep-logo"', "✅", "🌐", "🐙"]) {
    assert.ok(shadow.innerHTML.includes(marker), `嵌入组件缺少：${marker}`);
  }
  assert.doesNotMatch(shadow.innerHTML, /class="ep-img/);
});

test("嵌入组件点击卡片打开大图，Esc 关闭", async () => {
  const shadow = await renderWidget();
  const card = { getAttribute: (k) => (k === "data-image" ? "https://example.com/shot.png" : null) };
  shadow.fire("click", { target: { closest: (s) => (s === ".ep-card" ? card : null) }, preventDefault() {} });
  assert.equal(shadow.__lb.hidden, false);
  assert.equal(shadow.__lbImg.src, "https://example.com/shot.png");
  shadow.__docFire("keydown", { key: "Escape" });
  assert.equal(shadow.__lb.hidden, true);
  assert.equal(shadow.__lbImg.src, "");
});
