const fs=require('fs')
const test=`<script>
const verify=()=>{
 function check(b){if(!b){document.body.innerHTML="Failed";throw Error()}}
 check(mode===2&&document.querySelector('#sound path'))
 for(let i of [0,1,2,3]){document.querySelector('[data-v="'+i+'"]').click();check(document.querySelector('#status').textContent===titles[i])}
 reduce.checked=true;restart();check(document.querySelector('#sound'))
 reduce.checked=false;show(0);check(document.querySelector('#art'));show(2)
 document.querySelector('[data-v="2"]').click()
 cancelAnimationFrame(raf);last=0;clock=5.8;soundTick(performance.now());cancelAnimationFrame(raf)
}
setTimeout(verify,400)
</script>`
fs.writeFileSync('live-test.html',fs.readFileSync('Verba-Live.html','utf8').replace('</html>',test+'</html>'))
