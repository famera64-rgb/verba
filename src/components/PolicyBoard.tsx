import {motion} from "framer-motion";
import {useRef} from "react";
import type {PolicyFrame} from "@/lib/grammar/relative-guided";
import {policyParts} from "@/lib/grammar/relative";
import {useCopy} from "./useClauseCopy";
import {NounOption,type NounSelection} from "./NounOption";
import o from "./ClauseOpening.module.css";
import s from "./ClauseGuided.module.css";
import c from "./ClauseClass.module.css";

const [subject,detail,result]=policyParts;
const [determiner,measures]=subject.split(" ");
const [that,article,noun,verb,...time]=detail.split(" ");
const [auxiliary,adverb,action,object]=result.split(" ");
const glide={duration:.86,ease:[.4,0,.24,1] as const};
const meaning="政府去年推出的那些措施，已经显著减少了污染。";

// All transformations follow the recording, including after a seek or a replay.
// Keep the same words on the board while the clause becomes a sentence and back.
export function PolicySentence({frame,selection}:{frame:PolicyFrame;selection?:NounSelection}){
  const is=(...frames:PolicyFrame[])=>frames.includes(frame);
  const complete=!!selection?.locked||is("introduced","asObject","readMain","asSubject","returnObject");
  const standalone=complete||frame==="objectGap";
  const split=standalone||is("detail","relinked","split");
  const quietMain=is("detail","introduced","asObject","relinked")||!!selection?.locked;
  const quietDetail=is("split","reduced","has","readMain","asSubject","mainFocus");
  const source=useRef<HTMLSpanElement>(null);
  // The successful choice has already flown into place by the time audio resumes.
  const copy=useCopy(source,!!selection?.locked||frame==="returnObject",frame==="returnObject");
  const note=is("policyZh","restored","thatInPlace","referentInPlace")?meaning:frame==="has"?"have · 助动词　significantly · 副词":
    frame==="reduced"?"reduced · 减少了":"";
  return <div className={s.sheet}>
        <div className={s.policy} data-split={split} data-joining={frame==="restored"} lang="en">
          <motion.span layout="position" transition={{...glide,duration:.55,delay:split ? .31 : 0}} data-muted={quietMain}>
            <span ref={source} className={is("asSubject","referentInPlace","headline")?c.ink:undefined}>{determiner} <NounOption selection={selection} word={measures}/></span>
          </motion.span>
          <motion.span layout="position" transition={glide} className={s.detail}>
            <span className={frame==="selected"?s.phraseInk:undefined} data-muted={quietDetail}>
              <span className={s.linkWord} aria-hidden={standalone}><span className={frame==="thatInPlace"?c.ink:undefined}>{that}</span></span>
              <span className={o.exchange}><span aria-hidden={standalone}>{article}</span><span aria-hidden={!standalone}>The</span></span> {noun} {verb}
              <span className={s.objectSlot} data-open={standalone} data-returning={frame==="returnObject"} aria-hidden={!standalone}>
                <span><span ref={copy} className={s.copy} data-plain={quietDetail} aria-hidden={!complete||frame==="returnObject"}>
                  <span className={frame==="asObject"?c.ink:undefined}>{subject.toLowerCase()}</span></span>
                  {(!complete||frame==="returnObject")&&<span aria-hidden="true" className={s.pending} data-input={!!selection}>{selection?"":"…"}</span>}</span>
              </span>{" "}{time.join(" ")}{standalone&&"."}
            </span>
          </motion.span>
          <motion.span layout="position" transition={glide} data-muted={quietMain}>
            <span data-line={frame==="has"}>{auxiliary} {adverb}</span>{" "}
            <span className={frame==="reduced"?c.ink:undefined}>{action}</span>{" "}
            <NounOption selection={selection} word={object.replace(/\.$/,"")}/>.
          </motion.span>
        </div>
        {note&&<p key={note} className={s.translation}>{note}</p>}
      </div>;
}

export default function PolicyBoard({frame,text}:{frame:PolicyFrame;text:string}){
  return <>
    <div className={o.board}><PolicySentence frame={frame}/></div>
    <div className={o.subtitle} aria-live="polite">{text&&text!==meaning&&<p key={text}>{text}</p>}</div>
  </>;
}
