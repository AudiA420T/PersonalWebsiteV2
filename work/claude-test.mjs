// Headless check of RS6.html: drives Chrome over the DevTools protocol (no extra packages).
import {spawn} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
const chrome = homedir() + '/Library/Caches/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-mac-arm64/chrome-headless-shell'
const page = 'file://' + new URL('../outputs/RS6.html', import.meta.url).pathname
const port = 9377
const proc = spawn(chrome, ['--remote-debugging-port=' + port, '--window-size=1280,720', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--enable-webgl', 'about:blank'], {stdio: 'ignore'})
const sleep = ms => new Promise(r => setTimeout(r, ms))
let target
for (let i = 0; i < 40 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page') } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise(r => ws.onopen = r)
let id = 0; const waiting = new Map(), errors = []
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) waiting.get(d.id)?.(d); else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text) }
const send = (method, params = {}) => new Promise(r => { waiting.set(++id, d => r(d.result)); ws.send(JSON.stringify({id, method, params})) })
const js = async expr => (await send('Runtime.evaluate', {expression: expr, returnByValue: true, awaitPromise: true})).result?.value
const shot = async name => writeFileSync(new URL(name, import.meta.url), Buffer.from((await send('Page.captureScreenshot', {format: 'png'})).data, 'base64'))
const mouse = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', {type, x, y, button: 'none', ...extra})
const click = async (x, y) => { await mouse('mousePressed', x, y, {button: 'left', clickCount: 1}); await mouse('mouseReleased', x, y, {button: 'left', clickCount: 1}) }
const cam = () => js(`(()=>{const h=document.querySelector('#hint');return {hint:h.hidden?null:h.innerText.replace(/\\n/g,' | '),nav:!!document.querySelector('nav'),title:document.querySelector('header h1').innerText,h1px:parseFloat(getComputedStyle(document.querySelector('header h1')).fontSize)}})()`)
await send('Runtime.enable'); await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', {width: 1280, height: 720, deviceScaleFactor: 1, mobile: false})
await send('Page.navigate', {url: page})
for (let i = 0; i < 240; i++) { await sleep(500); if (await js(`!document.querySelector('#fuel')`)) break }
await sleep(1500)
const out = {}
out.loaded = await js(`!document.querySelector('#fuel')`)
out.start = await cam(); await shot('claude-1-shop.png')
// hover the car (centre of the screen in the shop view)
await mouse('mouseMoved', 600, 400); await sleep(300); await mouse('mouseMoved', 640, 420); await sleep(900)
out.hoverCar = await cam(); await shot('claude-2-hover.png')
// hover the floor far from the car
await mouse('mouseMoved', 1180, 660); await sleep(900)
out.hoverFloor = await cam()
// click the car -> cabin
await mouse('mouseMoved', 640, 420); await sleep(300); await click(640, 420); await sleep(2500)
await shot('claude-3-cabin.png')
await mouse('mouseMoved', 600, 400); await sleep(900)
out.hoverInCabin = await cam()
// click the title -> shop
const r = await js(`(()=>{const b=document.querySelector('#home').getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]})()`)
await mouse('mouseMoved', r[0], r[1]); await click(r[0], r[1]); await sleep(2500)
await shot('claude-4-back.png')
// an exhibit still works: hover the diplomas via the Work experience topic
await js(`document.querySelector('#topics button').click()`); await sleep(2500)
await mouse('mouseMoved', 420, 340); await sleep(300); await mouse('mouseMoved', 430, 345); await sleep(900)
out.hoverDiploma = await cam(); await shot('claude-5-topic.png')
out.errors = errors
console.log(JSON.stringify(out, null, 1))
ws.close(); proc.kill()
