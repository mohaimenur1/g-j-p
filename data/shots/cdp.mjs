import { spawn } from "child_process";
import fs from "fs";
const [A, B] = fs.readFileSync("ids.txt", "utf8").trim().split(" ");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",
  ["--headless=new", "--disable-gpu", "--remote-debugging-port=9333", "--user-data-dir=" + process.env.TEMP + "/cdp-prof", "about:blank"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 3000));
const targets = await (await fetch("http://127.0.0.1:9333/json")).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const pages = ["/", "/exam/bcs", "/practice", "/practice/science", "/practice/science/science-physics", "/dashboard", "/saved", "/import", `/attempt/${A}`, `/result/${B}`];
const sizes = [["phone-360", 360, 740], ["phone-390", 390, 844], ["tablet-768", 768, 1024]];
const out = [];
for (const [name, w, h] of sizes) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: true });
  for (const p of pages) {
    await send("Page.navigate", { url: "http://localhost:3456" + p });
    await sleep(2500);
    const r = await send("Runtime.evaluate", { returnByValue: true, expression: `(()=>{const de=document.documentElement;const bad=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1&&r.width>0&&getComputedStyle(e).position!=='fixed'}).slice(0,3).map(e=>e.tagName+'.'+(e.className+'').slice(0,50));const small=[...document.querySelectorAll('button,a')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.height<32}).length;return {sw:de.scrollWidth,iw:innerWidth,bad,small}})()` });
    const v = r.result.result.value;
    out.push(`${name} ${p.replace(/cmx\w+/, ":id")} overflow=${v.sw > v.iw ? "YES(" + v.sw + ">" + v.iw + ") " + v.bad.join(",") : "no"} smallTapTargets=${v.small}`);
    if (["/", `/attempt/${A}`, "/practice/science/science-physics"].some((x) => p === x) || p.startsWith("/result")) {
      const s = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(`${name}-${p.replace(/[^a-z]/gi, "_").slice(0, 20)}.png`, Buffer.from(s.result.data, "base64"));
    }
  }
}
console.log(out.join("\n"));
ws.close(); chrome.kill();
