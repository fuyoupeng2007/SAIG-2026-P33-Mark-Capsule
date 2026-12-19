// 只打包时间胶囊。图片和程序内嵌，双击文件即可使用，不需要服务器或网络。
import { build } from "vite";
import fs from "node:fs";
import path from "node:path";
const dest = path.resolve(
  process.argv[2] ?? "deliverables/order-33/Mark33.html",
);
const result = await build({
  build: {
    write: false,
    copyPublicDir: false,
    cssCodeSplit: false,
    reportCompressedSize: false,
    rollupOptions: {
      input: path.resolve("apps/web/src/modules/m33/standalone.tsx"),
      output: { inlineDynamicImports: true },
    },
  },
});
const js = result.output.find((e) => e.type === "chunk" && e.isEntry).code;
const css = result.output.find(
  (e) => e.type === "asset" && e.fileName.endsWith(".css"),
).source;
if (!js || !css || /<\/script/i.test(js) || /<\/style/i.test(css))
  throw Error("Unexpected bundle");
const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src data: blob:;script-src 'unsafe-inline';style-src 'unsafe-inline';form-action 'none';base-uri 'none'">
<title>Mark印 · 写给十年后的自己</title><style>${css}</style></head>
<body style="margin:0"><div id="root"></div><script type="module">${js}</script></body></html>`;
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, html);
console.log("Standalone HTML", dest, Buffer.byteLength(html));
if (process.argv[3]) {
  const assets = path.resolve(process.argv[3]);
  fs.mkdirSync(assets, { recursive: true });
  fs.writeFileSync(path.join(assets, "mark33.js"), js);
  fs.writeFileSync(path.join(assets, "mark33.css"), css);
}
