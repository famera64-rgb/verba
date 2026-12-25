import {useReducedMotion} from "framer-motion";
import {useLayoutEffect, useRef, type RefObject} from "react";

// Only the copy travels. Keep the original sentence readable throughout.
export function useCopy(source:RefObject<HTMLSpanElement|null>,visible:boolean,returning=false){
  const copy=useRef<HTMLSpanElement>(null);
  const reduced=useReducedMotion();
  useLayoutEffect(()=>{
    if(!visible||reduced||!source.current||!copy.current)return;
    const from=source.current.getBoundingClientRect();
    const to=copy.current.getBoundingClientRect();
    const dx=from.left+from.width/2-to.left-to.width/2;
    // Shorten the path on wrapped lines so it never crosses intervening text.
    const distance=from.bottom-to.top-to.height*.22;
    const wrapped=distance < -to.height*2.5;
    const dy=wrapped?-to.height*.35:Math.max(distance,-to.height*1.65);
    const travel=wrapped?0:dx;
    const flight=copy.current.animate([
      {opacity:0,transform:`translate(${travel}px,${dy}px)`},
      {opacity:.8,transform:`translate(${travel*.38}px,${dy*.88}px)`,offset:.36},
      {opacity:1,transform:`translate(${travel*.07}px,${dy*.72}px)`,offset:.55},
      {opacity:1,transform:`translate(0,${dy*.51}px)`,offset:.68},
      {opacity:1,transform:"none"}
    ],{direction:returning?"reverse":"normal",fill:"both",duration:returning?900:1200,easing:"cubic-bezier(.38,0,.45,1)"});
    return ()=>flight.cancel();
  },[source,visible,reduced,returning]);
  return copy;
}
