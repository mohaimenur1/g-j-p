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
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await send("Page.navigate", { url: "http://localhost:3456/attempt/" + A });
await sleep(3000);
fs.writeFileSync("bar.png", Buffer.from((await send("Page.captureScreenshot", { format: "png" })).result.data, "base64"));
await send("Runtime.evaluate", { expression: "[...document.querySelectorAll('button')].find(b=>b.textContent.includes('/'+'২০০')||b.textContent.includes('/200')).click()" });
await sleep(700);
fs.writeFileSync("sheet.png", Buffer.from((await send("Page.captureScreenshot", { format: "png" })).result.data, "base64"));
ws.close(); chrome.kill();
