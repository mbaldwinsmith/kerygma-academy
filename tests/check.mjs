import { chromium } from "playwright-core";
import binary from "@sparticuz/chromium";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { paths, works } from "../src/data.js";
import fs from "node:fs";
const server = spawn(
  "python",
  ["-m", "http.server", "8945", "--bind", "127.0.0.1", "--directory", "dist"],
  { stdio: "ignore" },
);
const host = "http://127.0.0.1:8945";
const problems = [];
let b;
try {
  await new Promise((r) => setTimeout(r, 600));
  b = await chromium.launch({
    executablePath: process.env.CHROME || (await binary.executablePath()),
    args: ["--no-sandbox"],
  });
  for (const width of [1440, 412, 320, 768, 1024]) {
    const t = await b.newPage({
      viewport: { width, height: 915 },
      isMobile: width < 500,
      hasTouch: width < 500,
    });
    t.on("pageerror", (e) => problems.push(e.message));
    t.on("response", (r) => {
      if (r.status() >= 400) problems.push(r.url());
    });
    for (const path of paths) {
      await t.goto(host + path);
      const result = await t.evaluate(async () => {
        await document.fonts.ready;
        return {
          overflow: document.body.scrollWidth - innerWidth,
          title: document.title,
          h: document.querySelectorAll("h1").length,
          canonical: document.querySelector("[rel=canonical]").href,
          links: [...document.links].map((a) => a.getAttribute("href")),
          meta: JSON.parse(
            document.querySelector('[type="application/ld+json"]').textContent,
          ),
          bytes: performance
            .getEntriesByType("resource")
            .reduce(
              (a, r) => a + r.encodedBodySize,
              performance.getEntriesByType("navigation")[0].encodedBodySize,
            ),
        };
      });
      if (
        result.overflow > 1 ||
        result.h !== 1 ||
        result.canonical !== "https://kerygma.academy" + path
      )
        problems.push([
          width,
          path,
          result.overflow,
          result.h,
          result.canonical,
        ]);
      for (const link of result.links)
        if (
          link.startsWith("/") &&
          !paths.includes(link.split("?")[0]) &&
          link !== "/rss.xml"
        )
          problems.push(link);
      if (!fs.existsSync("dist" + new URL(result.meta.image).pathname))
        problems.push(result.meta.image);
      if (path === "/") {
        console.log(width, "initial bytes", result.bytes);
        await t.locator(".pause").click();
        assert(await t.locator(".paused").count());
        const samples = await t.locator(".orbit").evaluate((ring) => {
          const [animation] = ring.getAnimations();
          const duration = animation.effect.getTiming().duration;
          const centre = new DOMPoint(0, 0);
          const fixed = centre.matrixTransform(ring.ownerSVGElement.getScreenCTM());
          return Array.from({ length: 25 }, (_, i) => {
            animation.currentTime = (duration * i) / 24;
            const matrix = ring.getScreenCTM();
            const point = centre.matrixTransform(matrix);
            return {
              drift: Math.hypot(point.x - fixed.x, point.y - fixed.y),
              angle: Math.atan2(matrix.b, matrix.a),
            };
          });
        });
        const drift = Math.max(...samples.map((s) => s.drift));
        console.log(width, "maximum halo drift (px)", drift);
        assert(drift < 0.5, "The halo must stay centred on the fixed emblem");
        assert(Math.abs(samples[6].angle - Math.PI / 2) < 0.001);
        await t.locator(".pause").click();
        await t.emulateMedia({ reducedMotion: "reduce" });
        assert(await t.locator(".pause").isHidden());
        assert.equal(
          await t
            .locator(".orbit")
            .evaluate((e) => getComputedStyle(e).animationName),
          "none",
        );
      }
      if (path === "/work/") {
        const last = t.locator("article:visible").last().locator("a").first();
        await last.focus();
        assert(
          await last.evaluate(
            (x) => x === document.activeElement && x.offsetWidth > 0,
          ),
        );
        for (const tag of [
          "Read",
          "Explore",
          "Pray",
          "Reflect",
          "Learn",
          "All",
        ]) {
          await t.getByRole("button", { name: tag, exact: true }).click();
          assert.equal(
            await t.locator("article:visible").count(),
            works.filter((w) => tag === "All" || w.tags.includes(tag)).length,
          );
        }
        for (let i = 0; i < 4; i++) {
          await t.locator("select").selectOption("" + i);
          assert(await t.locator("article:visible").count());
        }
        await t.goBack();
        assert.equal(await t.locator("select").inputValue(), "2");
        await t.getByRole("button", { name: "Read", exact: true }).click();
        assert.equal(await t.locator("article:visible").count(), 1);
        await t.locator("article:visible .text").click();
        await t.locator("#return").click();
        assert.equal(await t.locator("article:visible").count(), 1);
        await t.getByRole("button", { name: "Learn", exact: true }).click();
        assert.equal(await t.locator("article:visible").count(), 0);
        await t.locator("#clear").click();
        assert.equal(await t.locator("article:visible").count(), works.length);
      }
      if (width === 412 || width === 1440) {
        await t.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
        const issues = await t.evaluate(async () =>
          (
            await window.axe.run(document, {
              runOnly: {
                type: "tag",
                values: [
                  "wcag2a",
                  "wcag2aa",
                  "wcag21a",
                  "wcag21aa",
                  "wcag22aa",
                ],
              },
            })
          ).violations.map((v) => [
            v.id,
            v.nodes[0].target,
            v.nodes[0].failureSummary,
          ]),
        );
        if (issues.length) {
          console.log(path, issues);
          problems.push([width, path, issues]);
        }
      }
    }
    console.log(width, paths.length, "routes checked");
    await t.close();
  }
  const nojs = await b.newPage({ javaScriptEnabled: false });
  await nojs.goto(host + "/work/");
  assert.equal(await nojs.locator("article:visible").count(), works.length);
  assert.deepEqual(problems, []);
  console.log("Passed");
} finally {
  await b?.close();
  server.kill();
}
