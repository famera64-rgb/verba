const fs=require('fs')
const src=fs.readFileSync('Verba-Fine.html','utf8')
const test=`
<script>
function check(x){if(!x){document.body.innerHTML='Failed test';throw Error()}}
setTimeout(()=>{
check(document.querySelectorAll('#art').length===1)
clock=1.4;last=0;cancelAnimationFrame(raf);animate(performance.now())
check(document.querySelectorAll('#art circle').length>5)
document.querySelector('#mark').click();check(click===clock)
const input=document.querySelector('input[autocomplete]')
input.value='test';input.oninput()
check(!document.querySelector('#art circle'))
document.querySelector('.input button').click()
setTimeout(()=>{
check(document.querySelector('.line svg'))
document.querySelector('[data-mode="2"]').click()
document.querySelector('#talk').click()
check(document.querySelector('.live.talk'))
document.querySelector('[data-icon="1"]').click()
check(document.querySelector('#fav').href===document.querySelectorAll('.row')[1].children[2].src)
document.querySelector('[data-icon="0"]').click()
draft='';show(0)
reduce.checked=true;restart()
check(!document.querySelector('#art circle'))
reduce.checked=false;restart()
cancelAnimationFrame(raf);clock=1.51;last=0;animate(performance.now());cancelAnimationFrame(raf)
document.title='Verified'
},300)
},400)
</script>`
fs.writeFileSync('verify-fine.html',src.replace('</html>',test+'</html>'))

