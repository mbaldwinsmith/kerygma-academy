import { chromium } from "playwright-core";
import binary from "@sparticuz/chromium";
import { spawn } from "node:child_process";
const server = spawn(
  "python",
  ["-m", "http.server", "8941", "--bind", "127.0.0.1", "--directory", "dist"],
  { stdio: "ignore" },
);
try {
  await new Promise((r) => setTimeout(r, 600));
  const b = await chromium.launch({
    executablePath: await binary.executablePath(),
    args: ["--no-sandbox"],
  });
  for (const width of [1440, 412, 320, 768]) {
    const t = await b.newPage({
      viewport: { width, height: width === 412 ? 915 : 900 },
      reducedMotion: "reduce",
    });
    for (const path of width === 320 || width === 768
      ? [""]
      : [
          "",
          "work/",
          "work/empyreum/",
          "journal/",
          "studio/",
          "contact/",
          "journal/mapping-scripture/",
        ]) {
      const response = await t.goto("http://127.0.0.1:8941/" + path);
      if (!response.ok()) continue;
      await t.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((i) => {
            i.loading = "eager";
            return i.decode();
          }),
        );
      });
      const name =
        "../evidence/" + width + (path.replaceAll("/", "-") || "home");
      if (!path) await t.screenshot({ path: name + "-top.png" });
      await t.screenshot({ path: name + ".jpg", quality: 84, fullPage: true });
    }
    await t.close();
  }
  await b.close();
} finally {
  server.kill();
}
