// Headless check of site/index.html: drives Chrome over the DevTools protocol (no extra packages).
import {spawn} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
const chrome = homedir() + '/Library/Caches/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-mac-arm64/chrome-headless-shell'
const page = 'file://' + new URL('../site/index.html', import.meta.url).pathname + '?still'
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
const shot = async name => writeFileSync(new URL('../work/' + name, import.meta.url), Buffer.from((await send('Page.captureScreenshot', {format: 'png'})).data, 'base64'))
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
const spots = {diploma: [210, 228], maryland: [268, 212], scope: [350, 275], solder: [425, 265], seat: [500, 232], rocker: [530, 285], car: [640, 420]}
out.shopHover = {}
for (const [k, [x, y]] of Object.entries(spots)) out.shopHover[k] = await hover(x, y)
const camPos = () => js(`document.querySelector('canvas').dataset.cam||''`)
for (const [k, how] of [['diploma', '#closeDetail'], ['scope', '#inspectItem'], ['seat', 'Escape'], ['maryland', '#closeDetail']]) {
  await home(); const [x, y] = spots[k]
  await hover(x, y); await click(x, y); await sleep(1500)
  await shot('claude-section-' + k + '.png')
  await sleep(1800)
  const opened = await dialog()
  await shot('claude-modal-' + k + '.png')
  if (how === 'Escape') { await send('Input.dispatchKeyEvent', {type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27}); await send('Input.dispatchKeyEvent', {type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27}) }
  else await js(`document.querySelector('${how}').click()`)
  await sleep(2400)
  await shot('claude-closed-' + k + '.png')
  out['click ' + k] = {opened, closedWith: how, dialogAfter: await dialog(), pressedAfter: await js(`[...document.querySelectorAll('#topics button')].filter(b=>b.getAttribute('aria-pressed')=='true').map(b=>b.innerText).join()`), backShown: await js(`!document.querySelector('#backShop').hidden`), backHides: (await js(`document.querySelector('#backShop').click()`), await sleep(2600), await js(`document.querySelector('#backShop').hidden`)), hoverCarAfter: await hover(...spots.car)}
}
await home(); await hover(...spots.car); await click(...spots.car); await sleep(2500)
out.cabinHover = await hover(600, 400)
out.errors = errors
console.log(JSON.stringify(out, null, 1))
ws.close(); proc.kill()
