const fs=require('node:fs')
const read=f=>fs.readFileSync(f,'utf8')
fs.writeFileSync('index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Tractor · 双升</title>
<style>${read('style.css')}</style></head>
<body><main id="app"></main><dialog id="modal"></dialog><div id="message" role="status"></div>
<script>${['engine.js','art.js','copy.js','ui.js'].map(read).join('\n;\n')}</script></body></html>`)
