import { chromium } from '@playwright/test'
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage()
p.on('console', m => console.log('C', m.type(), m.text())); p.on('pageerror', e => console.log('E', e.message))
await p.goto('http://127.0.0.1:5273/'); await p.waitForTimeout(2500)
console.log((await p.locator('body').innerText()).slice(0,300)); await p.screenshot({path:'shot.png', fullPage:true}); await b.close()
