import { spawn } from 'node:child_process';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { strict as assert } from 'node:assert';
import { once } from 'node:events';

// Chrome čte místní soubor. Komunikace probíhá přes rouru bez síťového portu.
const chrome = process.env.CHROME_BIN || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const dir = mkdtempSync(resolve('.test-chrome-'));
const browser = spawn(chrome, ['--headless','--disable-background-networking','--no-first-run',
  '--no-default-browser-check','--disable-extensions','--disable-sync','--disable-gpu',
  '--user-data-dir='+dir,'--remote-debugging-pipe','about:blank'],
  {stdio:['ignore','ignore','ignore','pipe','pipe']});
const closed = once(browser,'close');
let id = 0, buffer = '';
const pending = new Map();
browser.stdio[4].setEncoding('utf8').on('data', chunk => {
  const parts = (buffer+chunk).split('\0');
  buffer = parts.pop();
  for (const part of parts) {
    const reply = JSON.parse(part);
    pending.get(reply.id)?.(reply);
    pending.delete(reply.id);
  }
});
function send(method,params={},sessionId) {
  return new Promise((resolve,reject) => {
    const message = {id:++id,method,params,sessionId};
    pending.set(id, r => r.error ? reject(Error(r.error.message)) : resolve(r.result));
    browser.stdio[3].write(JSON.stringify(message)+'\0');
  });
}
const timer = setTimeout(()=>browser.kill(),45000);
try {
  const {targetId} = await send('Target.createTarget',{url:'about:blank'});
  const {sessionId} = await send('Target.attachToTarget',{targetId,flatten:true});
  const tab = (method,params)=>send(method,params,sessionId);
  const test = readFileSync('_tools/prohlizec.js','utf8');
  for (const width of [375,768,1440]) {
    await tab('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<700});
    const url = pathToFileURL(resolve('index.html')).href+'?test='+width;
    await tab('Page.navigate',{url});
    for (;;) {
      const loaded = await tab('Runtime.evaluate',{expression:'document.readyState==="complete" && location.href==='+JSON.stringify(url)});
      if (loaded.result.value) break;
      await new Promise(resolve=>setTimeout(resolve,30));
    }
    const {result,exceptionDetails} = await tab('Runtime.evaluate',{expression:test,awaitPromise:true,returnByValue:true});
    assert.equal(result.value,'OK-'+width,'Zobrazení při '+width+' px: '+(result.value || exceptionDetails?.text));
    console.log('Zobrazení, menu, program a obrázky v pořádku při '+width+' px.');
  }
} finally {
  clearTimeout(timer);
  browser.kill();
  await closed;
  rmSync(dir,{recursive:true,force:true,maxRetries:3});
}
