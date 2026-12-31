import {useReducedMotion} from "framer-motion";
import type {ExpressionArt} from "@/lib/grammar/lesson-illustrations";
import {useBoardTime,type StructureProps} from "./StructureBoard";
import s from "./ExpressionBoard.module.css";

type Moment={step:string;offset:number;reduced:boolean;at:(start:number,duration:number)=>number};
const percent=(v:number)=>v*100+"%";
const slide=(v:number,rise:number)=>({
  left:percent(v),transform:"translate("+percent(-v)+", "+rise+"em)"
});
const arrive=(t:number)=>({opacity:t,transform:"translateY("+(.32*(1-t))+"em)"});

// The written record keeps its own lane when the imagined version arrives.
// Later we can point to the condition and the result without moving either.
function Past({step,offset,at}:Moment){
  const forming=step==="build";
  const condition=step==="record"?0:forming?at(0,.42):1;
  const result=forming?at(offset,.53):condition;
  const actual=step==="recorded";
  const left=step==="condition",had=step==="had",right=step==="result";
  return <div className={s.past} data-step={step}>
    <div data-mark={actual} data-faint={condition===1&&!actual}>
      <small>实际经过</small>
      <span lang="en">We left at nine.</span>
      <span lang="en">We missed the train.</span>
    </div>
    <div aria-hidden={!condition} data-faint={actual}>
      <small style={{opacity:condition}}>事后设想</small>
      <span lang="en" style={arrive(condition)}>If we <span data-mark={left}><span data-mark={had}>had</span> left</span> earlier,</span>
      <span lang="en" style={arrive(result)} aria-hidden={!result}>we <span data-mark={right}>would have caught</span> the train.</span>
    </div>
  </div>;
}

// Reserve both sentence widths. Lift before travelling, then lower the time phrase.
// The tense marker changes hands while the subject remains fully legible.
function Front({step,offset,reduced,at}:Moment){
  const moving=step==="move",carrying=step==="carry",settling=step==="settle";
  const done=step==="done";
  const travel=moving?at(offset+.44,1.36):Number(step!=="plain"&&step!=="time");
  const lift=moving&&!reduced?at(offset,.52)-at(offset+1.68,.59):0;
  const did=carrying?at(offset,.72):Number(settling||done);
  const land=settling?at(.16,1.02):Number(done);
  const drop=reduced?land:settling?at(.88,.5):Number(done);
  // A paused, unfinished inversion must still look unfinished. Keep the slot
  // between cues until the tense marker reaches it.
  const reveal=moving&&!reduced?at(offset+1.46,.4):travel;
  const spoken=travel<.5?"Mia noticed the error only after lunch.":
    land===1?"Only after lunch did Mia notice the error.":
    did>0?"Only after lunch. Insert did before Mia and change noticed to notice.":
    "Only after lunch. Leave a space before Mia. Mia noticed the error.";
  return <div className={s.front} lang="en" data-step={step} role="img" aria-label={spoken}>
    <span className={s.measure} aria-hidden>
      {travel>=.5?"Only":"only"} after lunch{" "}
      <span className={s.ending} style={{gridTemplateColumns:travel+"fr"}}><span>did{"\u00a0"}</span></span>
      Mia notice<span className={s.ending} style={{gridTemplateColumns:1-drop+"fr"}}><span>d</span></span> the error.
    </span>
    <span className={s.time} style={slide(1-travel,-1.72*lift)} data-mark={step==="time"||moving}>
      {travel>=.5?"Only":"only"} after lunch{travel===0&&"."}
    </span>
    <span className={s.main} style={slide(travel,0)}>
      <span className={s.auxiliary}>
        <i style={{opacity:reveal*(1-land)}} aria-hidden/>
        <span data-mark={carrying||settling&&land<1} aria-hidden={!did}
          style={{opacity:did,transform:"translateY("+(1.68*(1-land))+"em)"}}>did</span>
      </span>
      <span data-mark={step==="gap"}>Mia</span>{" "}
      <span data-mark={settling&&land===1}>notice</span>
      <span className={s.ending} data-mark={carrying&&!did} aria-hidden={drop===1}
        style={{gridTemplateColumns:1-drop+"fr",opacity:1-drop}}>
        <span data-struck={did>0}>d<i style={{transform:"scaleX("+did+")"}}/></span>
      </span>{" "}the error{travel>0&&"."}
    </span>
  </div>;
}

// Keep the headline above the rewrite. The affected object changes position
// before the missing action is supplied. No agent is introduced by the board.
function Unpack({step,offset,reduced,at}:Moment){
  const patient=step==="patient",verb=step==="verb",manner=step==="manner",done=step==="done";
  const object=step==="object"&&at(offset,.1)>.5;
  const move=patient?at(.63,1.65):Number(verb||manner||done);
  const travel=patient&&!reduced?at(1.05,1.17):move;
  const place=verb?at(1.05,1.1):Number(manner||done);
  const change=manner?at(2.03,.79):Number(done);
  const space=manner&&!reduced?at(1.23,.82):change;
  const active=patient||verb||manner||done;
  return <div className={s.rewrite} data-step={step} lang="en">
    <div>the <span data-mark={manner&&change<.5}>sudden</span>{" "}
      <span data-mark={step==="head"||step==="object"&&!object||verb&&place<.5}>cancellation</span>{" "}
      <span data-mark={object}>of <span style={{opacity:1-.52*move}}>the concert</span></span>
    </div>
    <span className={s.patient} data-mark={patient}
      aria-hidden={!active} style={{...slide(1-travel,move*2.98),opacity:Number(active)}}>
      {move>.27?"The":"the"} concert
    </span>
    <div className={s.action} aria-hidden={!place}>
      <span aria-hidden className={s.measure}>The concert</span>{" "}
      <span className={s.predicate} data-mark={verb&&place>=.5} style={{opacity:place,transform:"translateY("+(-1.08*(1-place))+"em)"}}>
        was{" "}<span className={s.adverb} style={{gridTemplateColumns:space+"fr"}} aria-hidden={!change}>
          <span data-mark={manner&&change>=.5} style={arrive(change)}>suddenly{"\u00a0"}</span>
        </span>cancelled.
      </span>
    </div>
  </div>;
}

// Commas, dashes and brackets belong to the inserted material. Temporarily
// lift it as a unit and let the two ends meet, without hiding the wording.
function Aside({items,moment}:{items:string[];moment:Moment}){
  const [,,left,insert,right]=items;
  const {step,offset,reduced,at}=moment;
  const moving=step==="lift"||step==="back";
  const raised=step==="apart"||step==="back";
  const turn=step==="back";
  const rise=moving?(turn?1-at(offset+1.08,.67):at(offset,.68)):Number(raised);
  const close=reduced?rise:moving?(turn?1-at(offset,1.05):at(offset+.66,1.09)):Number(raised);
  const spoken=rise>.5?left+" "+right+" Set aside: "+insert.replace(/^[, —]+|[, —]+$/g,""):left+insert+" "+right;
  return <div className={s.aside} lang="en" data-step={step} role="img" aria-label={spoken}>
    <div className={s.measure} aria-hidden>{left}{insert} {right}</div>
    <div className={s.outer} data-mark={close===1}>
      {left}<span className={s.space} style={{gridTemplateColumns:1-close+"fr"}} aria-hidden>
        <span>{insert}</span>
      </span>{" "}{right}
    </div>
    <div className={s.insert} style={{...slide(.5*close,-2.12*rise),opacity:1-.38*close}}>
      <span className={s.space} style={{gridTemplateColumns:1-close+"fr"}} aria-hidden>
        <span>{left}</span>
      </span>
      <span data-mark={step==="mark"||turn&&rise===0}>{insert}</span>
    </div>
  </div>;
}

export function ExpressionBoard({p,art}:{p:StructureProps;art:ExpressionArt}){
  const [step,cue]=art.items;
  const offset=Number(cue??0);
  const reduced=!!useReducedMotion();
  const moving=["build","move","carry","settle","patient","verb","manner","lift","back"].includes(step);
  const time=useBoardTime(p,moving&&!reduced,0,Math.max(3,offset+2.4));
  const at=(start:number,duration:number)=>{
    if(!p.playing&&p.elapsed<=.01)return 1;
    if(reduced)return Number(time>=start);
    const t=Math.min(1,Math.max(0,(time-start)/duration));
    return t*t*(3-2*t);
  };
  const moment={step,offset,reduced,at};
  return <div className={s.board}>
    {art.kind==="fork"?<Past {...moment}/>:art.kind==="front"?<Front {...moment}/>:art.kind==="unpack"?
      <Unpack {...moment}/>:<Aside moment={moment} items={art.items}/>}
  </div>;
}
