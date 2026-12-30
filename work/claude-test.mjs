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
const hint = () => js(`(()=>{const h=document.querySelector('#hint');return h.hidden?null:h.innerText.replace(/\\n/g,' | ')})()`)
const hover = async (x, y) => { await mouse('mouseMoved', x - 6, y - 4); await sleep(250); await mouse('mouseMoved', x, y); await sleep(900); return hint() }
const home = async () => { await js(`document.querySelector('#home').click()`); await sleep(2200) }
const dialog = () => js(`document.querySelector('#detail').open?document.querySelector('#itemName').innerText:null`)
out.loaded = await js(`!document.querySelector('#fuel')`)
out.nav = await js(`!!document.querySelector('nav')`)
const spots = {diploma: [268, 243], maryland: [316, 232], scope: [386, 288], solder: [445, 280], seat: [520, 245], rocker: [518, 298], car: [640, 420]}
out.shopHover = {}
for (const [k, [x, y]] of Object.entries(spots)) out.shopHover[k] = await hover(x, y)
for (const k of ['diploma', 'scope', 'seat']) {
  await home(); const [x, y] = spots[k]
  await hover(x, y); await click(x, y); await sleep(2600)
  await mouse('mouseMoved', 1270, 700); await sleep(300)
  await shot('claude-section-' + k + '.png')
  out['after ' + k] = {dialog: await dialog(), pressed: await js(`[...document.querySelectorAll('#topics button')].filter(b=>b.getAttribute('aria-pressed')=='true').map(b=>b.innerText).join()`)}
}
// inside the Work experience section: hover and click a diploma -> details
await home(); await hover(...spots.diploma); await click(...spots.diploma); await sleep(2600)
out.insideHover = await hover(430, 345)
await click(430, 345); await sleep(3200)
out.insideClickDialog = await dialog()
await shot('claude-section-detail.png')
// car still opens the cabin, title returns
await js(`document.querySelector('#detail').close()`); await home()
await hover(...spots.car); await click(...spots.car); await sleep(2500)
out.cabinFov = await hover(600, 400)
out.errors = errors
console.log(JSON.stringify(out, null, 1))
ws.close(); proc.kill()
