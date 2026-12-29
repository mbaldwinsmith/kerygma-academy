import { chromium } from "playwright-core";
import binary from "@sparticuz/chromium";
import { spawn } from "node:child_process";
const server = spawn(
  "python",
  ["-m", "http.server", "8947", "--bind", "127.0.0.1", "--directory", "dist"],
  { stdio: "ignore" },
);
try {
  await new Promise((r) => setTimeout(r, 600));
  const b = await chromium.launch({
    executablePath: await binary.executablePath(),
    args: ["--no-sandbox"],
  });
  const t = await b.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  await t.goto("http://127.0.0.1:8947/");
  await t.addStyleTag({
    content:
      "nav,.base,.actions,.intro small{display:none}header{border:0;position:absolute;z-index:2;top:36px;left:6.5%}.bar{width:100%}.lead{min-height:630px;padding:0}.intro{padding-top:110px}.intro h1{font-size:74px}.intro p{font-size:21px}.brand{font-size:30px}",
  });
  await t.evaluate(() => document.fonts.ready);
  await t.screenshot({ path: "public/share.jpg", quality: 91 });
  await b.close();
} finally {
  server.kill();
}
