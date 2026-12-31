const fs=require('fs'),src=fs.readFileSync('Verba-Studio.html','utf8')
const test=`<script>
const assert=ok=>{if(!ok){document.body.innerHTML='Test failed';throw Error()}}
setTimeout(()=>{
 assert($('#art'))
 $('.prompts button').click()
 assert(draft===examples[0][1]&&!$('#art circle'))
 $('.send').click()
 setTimeout(()=>{
 assert($('.shimmer'))
 $('#next').click()
 assert($('.copy em'))
 $('#next').click()
 assert($('#sound'))
 $('[data-live="2"]').click()
 assert($('#status').textContent===titles[2])
 $('#interrupt').click()
 assert($('#status').textContent===titles[0])
 reduce.checked=true;still();assert(document.body.classList.contains('still'))
 reduce.checked=false;still();practice=null;show(0)
 cancelAnimationFrame(raf);last=0;t=1.31;tick(performance.now());cancelAnimationFrame(raf)
 document.getAnimations().forEach(a=>a.finish())
 document.title='Verified'
 },300)
},350)
</script>`
fs.writeFileSync('studio-check.html',src.replace('</html>',test+'</html>'))
