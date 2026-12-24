import {motion, useReducedMotion} from "framer-motion";
import {useLayoutEffect, useRef, type RefObject} from "react";
import type {TicketFrame} from "@/lib/grammar/relative-guided";
import s from "./TicketBoard.module.css";

const glide={duration:.8,ease:[.22,.72,.2,1] as const};

// Only the copy travels. Keep the original sentence readable throughout.
function useCopy(source:RefObject<HTMLSpanElement|null>,visible:boolean){
  const copy=useRef<HTMLSpanElement>(null);
  const reduced=useReducedMotion();
  useLayoutEffect(()=>{
    if(!visible||reduced||!source.current||!copy.current)return;
    const from=source.current.getBoundingClientRect();
    const to=copy.current.getBoundingClientRect();
    const dx=from.left-to.left,dy=Math.max(from.top+from.height*.74-to.top,-to.height*1.4);
    const flight=copy.current.animate([
      {opacity:0,transform:`translate(${dx}px,${dy}px)`},
      {opacity:.75,transform:`translate(0,${dy*.76}px)`,offset:.48},
      {opacity:1,transform:"none"}
    ],{duration:720,easing:"cubic-bezier(.25,.6,.24,1)"});
    return ()=>flight.cancel();
  },[source,visible,reduced]);
  return copy;
}

const notes:Partial<Record<TicketFrame,string>>={
  ticketZh:"我们买的那些票涨价了。",priceHead:"中心词",subjectGroup:"完整主语",
  core:"票价上涨了。",relationOnly:"只拿掉关系词，也可以吗？"
};

export default function TicketBoard({frame}:{frame:TicketFrame}){
  const comparing=frame==="nouns";
  const filled=frame==="ticketNoun";
  const example=frame==="blank"||filled;
  const linking=frame==="ticketClause";
  const head=frame==="answer"||frame==="priceHead"||frame==="core";
  const aside=frame==="splitPrice"||frame==="priceOnly"||head||frame==="subjectGroup";
  const verb=useRef<HTMLSpanElement>(null);
  const object=useRef<HTMLSpanElement>(null);
  const lowerVerb=useCopy(verb,example);
  const lowerObject=useCopy(object,filled);
  const subject=useRef<HTMLSpanElement>(null);
  const noun=useRef<HTMLSpanElement>(null);
  const tickets=useRef<HTMLSpanElement>(null);
  const clause=useRef<HTMLSpanElement>(null);
  const arc=useRef<SVGPathElement>(null);

  // Measure untransformed text so neither zoom nor layout motion shifts the anchors.
  useLayoutEffect(()=>{
    const group=subject.current!,price=noun.current!,target=tickets.current!;
    const phrase=clause.current!,path=arc.current!;
    const measure=()=>{
      group.style.setProperty("--left",price.offsetLeft+"px");
      group.style.setProperty("--right",group.offsetWidth-price.offsetLeft-price.offsetWidth+"px");
      if(!linking)return;
      const x=group.offsetLeft+object.current!.offsetLeft+target.offsetLeft+target.offsetWidth/2;
      const start=phrase.offsetLeft+phrase.offsetWidth*.38;
      const h=group.offsetHeight;
      const wrapped=phrase.offsetTop>group.offsetTop+h/2;
      const y=group.offsetTop+(wrapped ? .86 : .12)*h;
      const fromY=phrase.offsetTop+.12*h;
      const bend=wrapped?(y+fromY)/2:y-.68*h;
      const tip=h*.105;
      const direction=wrapped?1:-1;
      path.setAttribute("d",`M${start} ${fromY} C${start} ${bend} ${x} ${bend} ${x} ${y} l${-tip} ${direction*tip} l${tip} ${-direction*tip} ${tip} ${direction*tip}`);
    };
    measure();
    const observer=new ResizeObserver(measure);
    for(const item of [group,price,target,phrase,group.parentElement!])observer.observe(item);
    return ()=>observer.disconnect();
  },[linking]);

  const quiet=example||frame==="think";
  return <div className={s.board}>
    <div className={s.sentence} lang="en" data-frame={frame}>
      <motion.span ref={subject} layout="position" transition={glide} className={s.subject}
        data-scope={head?"head":frame==="subjectGroup"?"whole":"none"} data-muted={quiet}>
        The <span ref={noun} className={s.mark} data-line={comparing}>price</span>{" "}
        <span className={s.modifier} data-muted={frame==="core"}>of <span ref={object} className={s.mark}>
          the <span ref={tickets} className={s.second} data-line={comparing}>tickets</span>
        </span></span>
      </motion.span>
      <motion.span ref={clause} layout="position" transition={glide} className={s.clause} data-aside={aside}
        data-muted={example} data-ink={frame==="think"||linking} data-visible={!aside||frame==="splitPrice"}
        aria-hidden={aside&&frame!=="splitPrice"}>
        <span className={s.mark} data-ink={frame==="relationOnly"}>that</span>{" "}<span ref={verb}>we bought</span>
      </motion.span>
      <motion.span layout="position" transition={glide} data-muted={quiet} data-ink={frame==="core"}>went up.</motion.span>
      <svg className={s.arc} aria-hidden="true"><path ref={arc} pathLength="1"/></svg>
      <div className={s.example} data-visible={example} aria-hidden={!example}>
        <span ref={lowerVerb}>We bought</span>{" "}
        <span className={s.slot} data-line={frame==="blank"}>
          <span ref={lowerObject} className={s.mark} data-ink={filled} data-visible={filled} aria-hidden={!filled}>the tickets.</span>
        </span>
      </div>
      <div className={s.note} lang="zh">{notes[frame]&&<span key={frame}>{notes[frame]}</span>}</div>
    </div>
  </div>;
}
