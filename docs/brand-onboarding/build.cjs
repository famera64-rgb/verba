// Build a self-contained, offline walkthrough using the approved home preview.
const fs = require('node:fs')
const path = require('node:path')
const icons = require('lucide-react')
const { createElement } = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const { catalog } = require('../../src/lib/wordbook-catalog.ts')
const { levelOptions } = require('../../src/lib/learning-profile.ts')
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8')
const base = read('../brand-home/home.template.html')
function between(start,end) {
  const a=base.indexOf(start), b=base.indexOf(end,a+1)
  if(a<0 || b<0) throw Error('Missing preview fragment '+start)
  return base.slice(a,b)
}
// Share the approved SVG renderers with the standalone motion study.
const renderer=read('../../src/components/ui/brandMotion.js').split('export {')[0]
const entry=process.argv.includes('--entry')
const flow=[
 'const realEntry='+entry,
 read('questionnaire.js'),
 entry?read('entry.js'):read('studio.js').replace('/*renderers*/',()=>renderer)+'\n'+read('guide.js')
].join('\n')
const symbols=new Set()
const html=read('index.template.html')
  .replace('<button class="quiet" data-do="studio">体验 V 动效</button>',entry?'':'<button class="quiet" data-do="studio">体验 V 动效</button>')
  .replace("form-action 'none'",entry?"connect-src 'self'; form-action 'none'":"form-action 'none'")
  .replace('完整体验预览',entry?'学习计划':'完整体验预览')
  .replace('/*home-styles*/',between('<style>','</style>').slice(7))
  .replace('<!--home-->',entry?'':between('<aside','<dialog').replace('切换预览状态','重新体验引导').replaceAll('预览状态','重新体验').replace('练习词汇 · 6 词','示例词 · 1 词').replace('36</b> / 40','0</b> 词').replace('12</b> / 20','0</b><span id="quota"></span>'))
  .replace('/*home-art*/',entry?'':between('const wave=',"let state='active'"))
  .replace('/*catalog*/',JSON.stringify(catalog))
  .replace('/*levels*/',JSON.stringify(levelOptions.slice(1)))
  .replace('/*guide-styles*/',read('guide.css'))
  .replace('/*guide-script*/',()=>flow)
  .replace(/@(wordmark|mark|glass)\b/g,(_,key)=>'data:image/svg+xml;base64,'+Buffer.from(read('../'+({wordmark:'brand-flat/Verba-Balanced.svg',glass:'brand-folio/V.svg',mark:'brand-logo/V.svg'})[key])).toString('base64'))
  .replace(/@i\((\w+)\)/g,(_,name)=>{
    if(!icons[name])throw Error(name)
    symbols.add(name)
    return '<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>'
  })
const sprite=[...symbols].map(name=>{
  const shape=renderToStaticMarkup(createElement(icons[name])).replace(/^<svg[^>]+>|<\/svg>$/g,'')
  return '<symbol id="i-'+name+'" viewBox="0 0 24 24">'+shape+'</symbol>'
}).join('')
const page=html.replace('<!--sprite-->',sprite)
const code=page.split('<script>')[1].split('</script>')[0]
new Function(code) // Reject malformed output before publishing either file.
const hash=require('node:crypto').createHash('sha256').update(code).digest('base64')
fs.writeFileSync(path.join(__dirname,entry?'Entry.html':'Verba-Start.html'),
  page.replace("script-src 'unsafe-inline'", "script-src 'sha256-"+hash+"'"))
