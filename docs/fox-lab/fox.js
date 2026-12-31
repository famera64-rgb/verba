const $=id=>document.getElementById(id);
const attr=(id,key,value)=>$(id).setAttribute(key,value);
const move=(id,value)=>attr(id,"transform",value);
const path=(id,value)=>attr(id,"d",value);
const turn=(id,deg,x,y)=>move(id,"rotate("+deg+" "+x+" "+y+")");
const shift=(id,x,y)=>move(id,"translate("+x+" "+y+")");
const opacity=(id,k)=>attr(id,"opacity",Math.max(0,Math.min(1,k)));
const sin=Math.sin, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const pulse=(x,center,width)=>Math.exp(-(((x-center)/width)**2));
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let running=!reduced.matches, auto=running, time=0, start=0, index=0, blinkAt=1.58, targetX=0,targetY=0, gx=0,gy=0;
const poses=[
  // lean, head, upper arm, forearm, wrist offset, chin contact, smile, looking up, open hand, relaxed hand
  [0,0,-17,-51,12,0,0,0,0,0],
  [-2,-5,-7,-66,-20,0,.34,0,1,0],
  [2.5,7,82,169,3,1,0,1,0,0],
  [-3,-6,-21,-56,-24,0,1,0,1,0],
  [1,2,55,105,-15,0,0,0,0,1]
];
const names=["教学指引","挥手欢迎","认真思考","答对庆祝","自然待机"];
const notes=["请看这里","很高兴见到你","让我想一想","做得好！","我在听"];
const durations=[4.1,3.3,4.3,3.1,4.1];
let origin=poses[0], now=origin.slice(), compare=false;
const buttons=Array.from(document.querySelectorAll("[data-pose]"));
function choose(i,manual=false,replay=false){
  if(manual){auto=false;if(!reduced.matches)running=true;}
  if(!replay)origin=now.slice();
  index=i;start=time;reference(false);
  if(reduced.matches||!running)now=poses[i].slice();
  buttons.forEach((b,k)=>b.setAttribute("aria-pressed",k===i));
  $("label").textContent=names[i];$("line").textContent=notes[i];
  sync();draw(0);
}
function sync(){
 $("play").setAttribute("aria-label",running?"暂停动画":"播放动画");
 $("play").dataset.playing=running;
 $("cycle").setAttribute("aria-pressed",auto);
}
function eye(side,x,y,w,h,close,joy,lookX,lookY){
 const r=h*(1-close),mid=y-joy*2,top=mid-r*.82-joy*h*.8,low=mid+r*1.25-joy*h*.8;
 const a=x-w,b=x+w,u=x-w*.58,v=x+w*.68;
 const arc="M"+a+" "+(mid+3)+" C"+u+" "+top+" "+v+" "+(top-6)+" "+b+" "+(mid-2);
 path(side==="L"?"leftEye":"rightEye",arc+" C"+(b-2)+" "+(low-2)+" "+(a+4)+" "+(low+3)+" "+a+" "+(mid+3)+"Z");
 path("lid"+side,arc+" C"+v+" "+(top-12)+" "+u+" "+(top-9)+" "+a+" "+(mid+3)+"Z");
 shift("iris"+side,lookX*w*.32,lookY*h*.33);
}
// All three poses share matching cubic segments: thumb, index, middle, outer digit.
// Coordinates are relative to the wrist. Interpolate contours, never fade hands.
const pointShape="M-8 4 C-9 -4 -11 -8 -10 -15 C-10 -19 -9 -22 -8 -25 C-7 -27 -7 -28 -7 -30 C-6 -38 -5 -49 -3 -52 C-1 -56 5 -55 6 -51 C7 -45 4 -31 5 -25 C11 -27 16 -24 15 -18 C18 -17 19 -13 16 -10 C18 -6 15 -3 13 -2 C11 1 9 3 8 4 C6 5 6 6 6 6 Q0 7 -8 4Z";
const waveShape="M-9 3 C-12 -4 -24 -12 -24 -20 C-23 -25 -18 -24 -12 -16 C-12 -19 -18 -33 -16 -37 C-15 -41 -10 -42 -8 -37 C-6 -32 -5 -26 -4 -24 C-4 -30 -6 -46 0 -46 C7 -47 4 -29 5 -24 C8 -31 9 -41 15 -39 C20 -37 14 -22 14 -18 C14 -6 10 -3 9 1 C8 4 8 5 7 6 Q-2 8 -9 3Z";
const curlShape="M-9 3 C-10 -3 -17 -12 -14 -18 C-13 -21 -11 -22 -9 -22 C-8 -25 -6 -27 -4 -28 C0 -30 5 -29 7 -26 C11 -26 14 -24 14 -20 C16 -18 17 -14 15 -11 C15 -10 14 -9 14 -8 C14 -7 13 -6 12 -5 C12 -3 11 -2 10 -1 C10 0 9 1 9 2 C8 4 8 5 7 6 Q-2 8 -9 3Z";
const hipShape="M-8 2 C-7 -7 -2 -13 4 -17 C11 -23 18 -22 17 -16 C24 -16 26 -12 22 -7 C25 -3 22 2 18 4 C19 9 12 13 6 12 C1 12 -4 9 -5 7 Q-8 5 -8 2Z";
const chinShape="M-9 -1 C-10 -11 -11 -16 -6 -21 C-3 -26 6 -28 13 -31 C23 -35 28 -28 21 -24 C17 -21 10 -20 8 -17 C16 -17 18 -10 14 -7 C14 -2 10 2 7 5 Q-1 6 -9 -1Z";
const nearMix=Motion.mix(hipShape,chinShape);
// Blend all three hand shapes so even interrupted gestures retain their silhouettes.
const handValues=shape=>shape.match(/-?\d+/g).map(Number);
const point=handValues(pointShape), palm=handValues(waveShape), fist=handValues(curlShape);
function blendDigits(open,curl){
 let i=0;
 return pointShape.replace(/-?\d+/g,()=>{const k=i++;return point[k]*(1-open-curl)+palm[k]*open+fist[k]*curl});
}
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const rad=Math.PI/180;

// Local x runs down the bone. Overlapping rounded caps hide the hinge throughout its range.
function limb(id,x,y,tx,ty,upper){
 const d=Math.hypot(tx-x,ty-y);
 const angle=Math.atan2(ty-y,tx-x)/rad;
 move(id,`translate(${x} ${y}) rotate(${angle})`);
 path(id,upper
   ?`M0 -13 C${.35*d} -15 ${.78*d} -11 ${d} -10 Q${d+9} -9 ${d+9} 0 Q${d+9} 10 ${d} 10 C${.65*d} 10 ${.34*d} 14 0 13 C-15 12 -16 -11 0 -13Z`
   :`M0 -10 C${.36*d} -12 ${.72*d} -9 ${d+2} -7 L${d+2} 7 Q${.6*d} 10 0 10 C-13 10 -13 -10 0 -10Z`);
}
function arms(a,b,w,open,fold,tilt,wave,breath,idle,rest,joy){
 const f=clamp(fold,0,1), arc=4*f*(1-f);
 const support=smooth((f-.46)/.49);
 // Far elbow first drops, then the forearm rotates in front of the chest.
 a+=1.1*breath+wave*2;
 b+=wave*10+idle*1.2;
 const ex=311+53*Math.cos(a*rad),ey=216+64*Math.sin(a*rad);
 const length=47+18*f-11*arc;
 const wx=ex+length*Math.cos(b*rad),wy=ey+length*Math.sin(b*rad);
 limb("arm",311,217,ex,ey,true);
 limb("sleeveR",ex,ey,wx,wy,false);
 opacity("support",support);
 shift("cradle",wx,wy);
 opacity("cradle",smooth((f-.9)/.1));
 move("hand",`translate(${wx} ${wy}) rotate(${b+90+w+wave*14})`);
 const curl=clamp(f+rest,0,1), spread=clamp(open,0,1);
 const blend=spread+curl;
 path("fingers",blendDigits(spread,curl));
 opacity("knuckles",1-clamp(blend*2,0,1));
 opacity("palmCrease",spread);
 // Follow the chin in head space, including the slight head turn when tracking the cursor.
 const chinX=273+17*Math.cos(tilt*rad)+6*Math.sin(tilt*rad);
 const chinY=193+17*Math.sin(tilt*rad)-6*Math.cos(tilt*rad);
 const elbowX=201+28*f-5*arc,elbowY=263+20*f+14*arc;
 const pawX=241+(chinX-16-241)*f+16*arc,pawY=302+(chinY+26-302)*f;
 // The upper silhouette grows directly from the chest, with a foreshortened deltoid.
 const sx=elbowX,sy=elbowY;
 path("leftArm",`M272 206 C${245-27*f} ${211-7*f} ${sx+10-25*f} ${sy-26} ${sx-7-3*f} ${sy-7}
   Q${sx-14} ${sy+3} ${sx-4} ${sy+9} Q${sx+5} ${sy+13} ${sx+10} ${sy+1}
   C${sx+26-27*f} ${sy-10} ${244-17*f} ${236-7*f} 272 232Z`);
 opacity("armShade",f);
 limb("forearm",elbowX,elbowY,pawX,pawY,false);
 move("paw",`translate(${pawX} ${pawY}) rotate(${5-5*f-joy*6})`);
 path("nearDigits",nearMix(f));
 path("pawDetail",f>.58?"M7 -17 Q1 -16 -1 -14 M5 -10 Q10 -11 13 -7":"M17 -16 Q11 -14 8 -10 M22 -7 Q17 -7 14 -3 M18 4 Q14 4 12 7");
 opacity("pawDetail",.68*(1-arc));
}

function draw(dt){
 let elapsed=time-start;
 if(auto && elapsed>durations[index]){choose((index+1)%poses.length);return;}
 const t=time,e=elapsed;
 const immediate=reduced.matches||(!running&&dt===0&&e===0);
 now=origin.map((x,i)=>{
   const duration=[.57,.61,.55,.66,.69,.72,.47,.52,.52,.52][i];
   const u=immediate?1:smooth(e/duration);
   return x+(poses[index][i]-x)*u;
 });
 let [lean,head,a,b,w,fold,joy,think,open,rest]=now;
 joy=clamp(joy,0,1);think=clamp(think,0,1);
 const breath=sin(2.25*t), idle=sin(1.25*t+.5);
 if(t>blinkAt+.23)blinkAt=t+2.35+Math.random()*2.6;
 const blink=pulse(t,blinkAt,.067);
 const wave=index===1?sin(9*(e-.54))*smooth((e-.46)/.48)*smooth((2.65-e)/.74):0;
 const hop=index===3&&!reduced.matches?8*pulse(e,.16,.11)-20*pulse(e,.49,.19)+4*pulse(e,.82,.1):0;
 const lift=Math.min(0,hop);
 shift("body",0,lift);
 const scale=1+lift*.006;
 move("floor","translate(239 475) scale("+scale+" 1) translate(-239 -475)");
 opacity("floor",.16+lift*.003);
 const bob=breath*2.35+hop-lift;
 move("torso","translate(0 "+bob+") rotate("+lean+" 269 328)");
 const tilt=head+idle*1.75+gy*3+think*1.6*sin(e*2.3)+joy*3*sin(e*7)*Math.exp(-.65*e);
 turn("head",tilt,273,193);
 const twitch=pulse(t%5.7,2.2,.094)-.48*pulse(t%5.7,2.38,.11);
 turn("nearEar",2*idle+7*twitch-joy*6-think*9,198,145);
 turn("farEar",-1.65*idle-4*twitch+think*5+joy*4,306,112);
 const delay=1-Math.exp(-dt*10);
 gx+=(targetX-gx)*delay;gy+=(targetY-gy)*delay;
 const x=clamp(gx+.18*sin(t*1.35)-.55*think,-1,1),y=clamp(gy-.65*think,-1,1);
 const closed=Math.max(blink,clamp((joy-.45)*2,0,1));
 opacity("whites",(1-closed)*6);
 eye("L",250,145,22,15,closed,closed*joy,x,y);
 eye("R",302.5,134,11,12,closed,closed*joy,x,y);
 move("browL","translate(0 "+(-joy*6+think*5+idle)+") rotate("+(think*23)+" 240 116)");
 move("browR","translate(0 "+(-7*think-joy*5)+") rotate("+(-think*15)+" 290 105)");
 const grin=joy*19, frown=think*8;
 path("lip","M"+(279+think*7)+" "+(161+frown)+" Q297 "+(174-frown*1.3-grin*.36)+" 310 "+(157+frown*.9)+" Q296 "+(179-frown*1.6+grin*1.72)+" "+(279+think*7)+" "+(161+frown)+"Z");
 shift("tongue",0,-4*joy);
 const sway=sin(t*1.75), tx=139+14*sin(t*1.75-.65)+8*joy, ty=189+14*sin(t*1.75-.9)-16*joy;
 const edge=41-8*sway, base=296+bob;
 path("plume",`M248 ${base} C164 357 74 ${261+8*sway} ${tx} ${ty} C${edge} ${ty+17} 4 247 21 330 Q27 311 41 303 C37 355 62 391 98 412 L80 419 Q186 ${449+8*sway} 270 344Z`);
 path("tailShade",`M57 345 Q143 ${423+11*sway} 248 ${base} L270 344 Q186 ${449+8*sway} 80 419 L98 412 Q69 395 57 345`);
 path("tip",`M${tx} ${ty} C${edge} ${ty+17} 4 247 21 330 Q27 311 41 303 Q42 331 56 350 L79 300 L79 320 L98 276 L111 285 Q91 ${ty+48} ${tx} ${ty}Z`);
 const hip=324+bob;
 path("backLeg",`M269 ${hip-40} Q328 329 298 397 L323 453 L314 478 L266 401 L273 335Z`);
 path("frontLeg",`M240 ${hip-10} Q232 384 196 449 L201 482 Q229 411 262 378 Q291 350 301 ${hip-9} L267 ${hip-19}Z`);
 arms(a,b,w,open,fold,tilt,wave,breath,idle,rest,joy);
 opacity("spark",index===0?smooth(e/.5)*(.78+.22*sin(4*e)):index===3?pulse(e,.74,.63):0);
 shift("spark",index===3?-38:0,index===3?-60:-3*idle);
}
$("stage").addEventListener("pointermove",ev=>{
 const rect=$("fox").getBoundingClientRect();
 targetX=clamp(((ev.clientX-rect.left)/rect.width-.68)*3,-1,1);
 targetY=clamp(((ev.clientY-rect.top)/rect.height-.31)*3,-1,1);
});
$("stage").addEventListener("pointerleave",()=>{targetX=targetY=0});
buttons.forEach((b,i)=>b.onclick=()=>choose(i,true));
$("play").onclick=()=>{running=!running;sync()};
$("cycle").onclick=()=>{auto=!auto;if(auto){running=true;choose(0)}sync()};
$("again").onclick=()=>{running=true;choose(index,false,true)};
reduced.addEventListener("change",()=>{running=auto=!reduced.matches;choose(0)});
let speed=1;
$("slow").onclick=()=>{
 speed=speed===1?.35:1;
 $("slow").setAttribute("aria-pressed",speed<1);
};
function reference(show){
 compare=show;
 $("compare").setAttribute("aria-pressed",show);
 $("compare").textContent=show?"返回动画":"对照原稿";
 $("ref").classList.toggle("visible",show);
 document.querySelector("footer").style.visibility=show?"hidden":"visible";
}
$("compare").onclick=()=>reference(!compare);
choose(0);
Motion.frame.update(({delta})=>{
 if(!running||compare||document.hidden)return;
 const dt=Math.min(delta/1000,.045)*speed;time+=dt;draw(dt);
},true);
