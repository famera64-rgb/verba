"use client";

import {motion,useReducedMotion} from "framer-motion";
import {useEffect, useRef} from "react";
import {frame,paint} from "./brandMotion";

// SVG markup comes solely from local geometry and numeric animation inputs.
function useMark(enabled:boolean,voice:number,still:boolean,intro:boolean) {
  const element=useRef<SVGSVGElement>(null);
  const previous=useRef([0,0,0,1]);
  useEffect(()=>{
    const svg=element.current;
    if(!svg||!enabled)return;
    const qa=voice<0, start=performance.now(), origin=previous.current;
    let raf=0,last=-100,hit=-5000;
    let pointer:{x:number;y:number;a:number;time:number}|null=null;
    function wake(){
      if(!raf&&!document.hidden)raf=requestAnimationFrame(draw);
    }
    function draw(now:number){
      raf=0;
      if(!svg||document.hidden||!svg.getClientRects().length)return;
      if(now-last<33){wake();return}
      last=now;
      const t=(now-start)/1000;
      if(qa){
        if(pointer){pointer.a=Math.max(0,1-(now-pointer.time)/680);if(!pointer.a)pointer=null}
        let image=frame(still||!intro?4:Math.min(t*1.18,3.5),(now-hit)/1000,pointer,still);
        if(intro&&!still&&t<1.1){
          for(let i=0;i<6;i++){
            const p=Math.max(0,Math.min(1,(t-i*.04)/.85)),q=1-(1-p)**2;
            const x=48+(i%2?1:-1)*((68+i*3)*(1-q)+(19+i*2)*q);
            image+='<text x="'+x+'" y="'+(86-q*(48+i*3)-18*Math.sin(p*Math.PI))+'" font-family="Georgia" font-size="'+(10-5*q)+'" fill="#007953" opacity="'+(.67*Math.sin(p*Math.PI))+'">'+"əaVærE"[i]+'</text>';
          }
        }
        svg.innerHTML=image;
        if(!still&&(t<3||pointer||now-hit<1300))wake();
      }else{
        const a=Math.min(1,t/.38);
        const mix=origin.map((w,i)=>w*(1-a)+Number(i===voice)*a);
        previous.current=mix;
        const gain=Number(svg.parentElement?.style.getPropertyValue("--pulse")||0);
        svg.innerHTML=paint(now/1000,mix,still,Math.min(1,Math.max(0,gain)));
        if(!still&&(voice!==3||a<1))wake();
      }
    }
    function move(e:PointerEvent){
      const r=svg!.getBoundingClientRect();
      if(!r.width||!r.height)return;
      pointer={x:180*(e.clientX-r.left)/r.width-42,y:124*(e.clientY-r.top)/r.height-12,a:1,time:performance.now()};
      wake();
    }
    function ripple(){hit=performance.now();wake()}
    const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting)wake();else{cancelAnimationFrame(raf);raf=0}});
    observer.observe(svg);
    if(qa&&!still){
      svg.addEventListener("pointermove",move);
      svg.addEventListener("pointerdown",ripple);
    }
    document.addEventListener("visibilitychange",wake);
    wake();
    return ()=>{
      observer.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange",wake);
      svg.removeEventListener("pointermove",move);
      svg.removeEventListener("pointerdown",ripple);
    };
  },[enabled,voice,still,intro]);
  return element;
}
export function ParticleV({active,intro,typing}:{active:boolean;intro:boolean;typing:boolean}){
  const reduce=useReducedMotion();
  const ref=useMark(active,-1,typing||!!reduce,intro);
  return active?<motion.div className="qa-particles" aria-hidden layoutId={reduce?undefined:"qa-brand-mark"}>
    <svg ref={ref} viewBox="-42 -12 180 124" width="100%" height="100%"/>
  </motion.div>:null;
}
export function VoiceV({state}:{state:string}){
  const reduce=useReducedMotion();
  const voice=state==="listening"?0:state==="thinking"||state==="connecting"?1:state==="playing"?2:3;
  const ref=useMark(true,voice,!!reduce,false);
  return <svg ref={ref} className="voice-v" aria-hidden viewBox="0 0 440 226"/>;
}
