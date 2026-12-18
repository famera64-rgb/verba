// Run with node docs/brand-home/build.cjs. No network or account data.
const fs = require("node:fs")
const path = require("node:path")
const icons = require("lucide-react")
const {createElement} = require("react")
const {renderToStaticMarkup} = require("react-dom/server")
const read = file => fs.readFileSync(path.join(__dirname,file),"utf8")
const image = file => "data:image/svg+xml;base64,"+Buffer.from(read(file)).toString("base64")
const symbols = new Set()
const html = read("home.template.html")
  .replaceAll("@wordmark",image("../brand-flat/Verba-Balanced.svg"))
  .replaceAll("@glass",image("../brand-folio/V.svg"))
  .replaceAll("@mark",image("../brand-logo/V.svg"))
  .replace(/@i\((\w+)\)/g,(_,name)=>{
    if(!icons[name]) throw Error(name)
    symbols.add(name)
    return '<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>'
  })
const sprite = [...symbols].map(name=> {
  const shape=renderToStaticMarkup(createElement(icons[name])).replace(/^<svg[^>]+>|<\/svg>$/g,"")
  return '<symbol id="i-'+name+'" viewBox="0 0 24 24">'+shape+'</symbol>'
}).join("")
fs.writeFileSync(path.join(__dirname,"Verba-Home.html"),html.replace("<!--sprite-->",sprite))
