const fs=require('fs')
process.chdir(__dirname)
const source=fs.readFileSync('Verba-Fine.html','utf8')
const frame=source.split('<script>')[1].split('// browser')[0]
const live=fs.readFileSync('live-art.js','utf8')
const logo=fs.readFileSync('../brand-flat/Verba-Balanced.svg','utf8')
const html=fs.readFileSync('studio.template.html','utf8').replace('FAV','data:image/png;base64,'+fs.readFileSync('flat-32.png').toString('base64')).replace('WORD',logo).replace('ENGINE',()=>frame+live)
new Function(html.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('Verba-Studio.html',html)
