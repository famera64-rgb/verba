import {useId,useState} from "react";
import {formTiming} from "./FormBoard";
import {Line,Part,type StructureProps} from "./StructureBoard";
import {BusStop,Novel} from "./TimeScenes";
import {TimeLens} from "./TimeLens";
import common from "./PredicateBoard.module.css";
import s from "./TimeLesson.module.css";

// Offsets within a single uninterrupted sentence. The same stops are used by
// the audio player, sentence navigation and the non-animated board.
export const timing=formTiming({
  "0:near":[3.8],"0:now":[1.38],"0:across":[1.62],"0:join":[.6,3.23,6.31],"0:joined":[1.04,3.19,6.12],
  "1:one":[1.33,4.86],"1:several":[4.73],"1:expand":[4.47],"1:map":[.83,4.2,7.8],"1:youZh":[.64],
  "2:stem":[2.26],"2:add":[1.54,5.4,7.7],"2:look":[2.18],"2:drop":[3.42,4.65,5.76],
  "2:short":[2.29,5.01],"2:twice":[3.14,4.95,6.05],"2:double":[3.95,4.86],
  "3:novel":[4.7],"3:window":[4.92,6.32],"3:break":[2.92],"3:range":[1.08],"4:why":[2.72,4.71],"4:sum":[4.25,6.33,7.95]
});
type Frame={p:StructureProps;b:number};

function Approach({p,b}:Frame){
  const {id}=p;
  if(id==="pick"||id==="ben")return <Line>Ben is waiting outside.</Line>;
  if(id==="joined")return <div className={s.stack}>
    {[["The bus","coming"],["Ben","waiting"]].map(([who,action])=><Line key={who}>{who}{" "}
      <Part tone={b===1?"focus":b===2&&"reference"}>is</Part>{" "}
      <Part tone={b===2&&"focus"}>{action}</Part>{who==="Ben"&&<>{" "}<Part tone={b===3&&"focus"} note="地点">outside</Part></>}.</Line>)}
  </div>;
  if(id==="listen")return <Line>Ben</Line>;
  const question=id==="call"||id==="near";
  const focus=id==="join"?b:0;
  const showTime=id==="across"||id==="now"&&b>0;
  return <div className={s.scene}>
    <BusStop clock={p} mode={id==="call"?"waiting":id==="near"?"coming":"road"}/>
    <div className={s.slot}>
      {question?<span className={s.ask}>车来了吗？</span>:
        <Line>The bus {focus===3?<Part tone="focus" note="现在进行时">is coming</Part>:
          <><Part tone={focus===2&&"focus"} note="帮忙">is</Part>{" "}
            <Part tone={focus===1?"focus":focus===2&&"reference"} note="来">coming</Part></>}.</Line>}
    </div>
    <div className={s.trackSlot} aria-hidden={!showTime}>
      {showTime&&<TimeLens clock={p} mode={id==="now"?"point":"motion"}/>}
    </div>
  </div>;
}

function Person({p:{id},b}:Frame){
  if(["you","answer","youZh"].includes(id))return <Line>
    <Part tone={!!b&&"reference"}>You</Part>{" "}<Part tone={!!b&&"focus"}>{id==="you"?"___":"are"}</Part> waiting too.
  </Line>;
  const showBoth=!(["person","mia"].includes(id)||id==="one"&&b<2);
  const showSelf=["me","expand","map"].includes(id);
  const joined=id==="me"||id==="expand"&&b===0;
  const active=id==="expand"&&b?2:id==="one"&&b===1?0:id==="several"&&b?1:id==="map"?[-1,2,0,1][b]:-1;
  const forms=[["Mia","is","he · she · it"],["Mia and Ben","are","we · they"],["I","am","I’m = I am"]];
  return <div className={s.forms}>
    {forms.map(([who,verb,other],i)=>{
      const visible=i===0||(i===1?showBoth:showSelf);
      const note=id==="map"&&b>=(i===2?1:i+2);
      const short=i===2&&joined;
      return <div key={who} lang="en" className={s.form} aria-hidden={!visible}>
        <span className={s.person}>{who}{!short&&" "}
          <span className={s.verb} data-current={i===active} data-joined={short}>{short?"’m":verb}
            <small aria-hidden={!note}>{other}</small>
          </span>
        </span>{" "}<span>waiting.</span>
      </div>;
    })}
  </div>;
}

function Endings({p:{id},b}:Frame){
  if(id==="seat"||id==="spell")return <div className={s.stack}>
    <span lang="en" className={s.word}>sit</span><Line>Ben is ___ by the window.</Line>
  </div>;
  if(id==="sitting"||id==="double")return <Line>Ben is <span className={common.phrase}>sit<span data-current={!!b}>t</span><span data-current={b===2}>ing</span></span> by the window.</Line>;
  if(id==="stem")return <Line>Ben is <Part tone={!!b&&"focus"} note="动作词">waiting</Part>.</Line>;
  const wait=id==="add",come=id==="look"||id==="drop",rule=id==="short";
  const stem=wait?"wait":come?"com":"run";
  const drop=id==="drop"&&b>0;
  const extra=id==="running"||id==="twice"&&b>=1;
  const inflect=wait?b>=1:come?id==="drop"&&b>=2:id==="running"||id==="twice"&&b>=2;
  const done=id==="running"||b===3&&!rule;
  const first=come?"The bus":"Ben";
  return <div className={s.stack}>
    <div className={s.morph} lang="en" data-joined={done}>
      <span className={s.prefix} aria-hidden={!done}>{first} is </span>
      <span className={s.word}>
        {stem==="run"?<>r<span data-current={rule&&b===1}>u</span><span data-current={rule&&b===2}>n</span></>:stem}
        {come&&<span className={s.last} data-cut={drop} data-hidden={inflect} aria-hidden={inflect}>e</span>}
        {stem==="run"&&<span className={s.extra} aria-hidden={!extra}>n</span>}
        <span className={s.suffix} data-visible={inflect} aria-hidden={!inflect}>ing</span>
      </span><span className={s.period} aria-hidden={!done}>.</span>
    </div>
    <div className={s.labelRow}>
      {wait&&b===2&&"现在分词"}
      {id==="look"&&b>0&&"原形末尾有 e"}
      {rule&&b>0&&(b===1?"一个元音字母，读短音":"后面只有一个辅音字母")}
      {drop&&b===1&&"去掉不发音的 e"}
      {extra&&b===1&&"双写末尾的 n"}
    </div>
  </div>;
}

function Recent({p,b}:Frame){
  const {id}=p;
  if(["lesson","french","moment","range"].includes(id))return <div className={s.stack}>
    <Line>Mia <Part tone={id==="range"&&b>0&&"focus"} note="这段时间在学">is learning</Part> French.</Line>
  </div>;
  return <div className={s.scene}>
    <Novel clock={p} mode={id==="novel"?"closing":"closed"}/>
    <div className={s.slot}>
      {id==="novel"||id==="week"?<span className={s.ask}>{id==="novel"?"一本还没读完的小说":"最近在读什么？"}</span>:
        <Line>Ben <Part tone={id==="break"&&b>0&&"focus"} note="最近在读">is reading</Part> a novel.</Line>}
    </div>
    <div className={s.trackSlot}>{(id==="window"||id==="break")&&<TimeLens clock={p} mode={id==="window"?"reading":"days"}/>}</div>
  </div>;
}

function Speak({p,b}:Frame){
  const {id}=p;
  const second=["switch","reading","sum"].includes(id);
  const recall=id==="recall"||id==="switch";
  if(id==="sum")return <div className={s.stack}>
    <Line>Two buses <Part tone={b===2?"focus":b===3&&"reference"}>are</Part>{" "}<Part tone={b===3&&"focus"}>coming</Part>.</Line>
    <Line>I <Part tone={b===2?"focus":b===3&&"reference"}>am</Part>{" "}<Part tone={b===3&&"focus"}>reading</Part>.</Line>
    <div className={s.rule} aria-hidden={b===0}>am / is / are <span>+</span> <span lang="zh">动词的</span> -ing <span lang="zh">形式</span></div>
  </div>;
  return <div className={s.scene}>
    {!second&&<BusStop clock={p} mode="two"/>}
    <div className={s.slot}>{recall?<span className={s.word} lang="en">{second?"I · read":"two buses · come"}</span>:
      second?<Line>I’m reading.</Line>:<Line>Two buses <Part tone={b===1&&"focus"}>are</Part>{" "}<Part tone={b===2&&"focus"}>coming</Part>.</Line>}</div>
  </div>;
}

export default function ContinuousBoard(p:StructureProps){
  const b=timing.beat(p.phase,p.id,p.elapsed);
  const Stage=[Approach,Person,Endings,Recent,Speak][p.phase];
  return <div className={common.board+" "+s.lesson} data-playing={p.playing}><Stage p={p} b={b}/></div>;
}

// No keystroke or attempted spelling leaves this exercise. A submitted word
// receives the same hint, retry, example and playback logic as other checks.
export function WordEntry({value,choose,locked,base,meaning,sentence,recall}:{
  value:string;choose:(s:string)=>void;locked:boolean;base:string;meaning:string;sentence:string;recall?:boolean
}){
  const [before,after]=sentence.split("___");
  const [draft,edit]=useState("");
  const [revealed,reveal]=useState(false);
  const ready=/^[a-z]+$/i.test(draft.trim());
  const invalid=!locked&&!!draft.trim()&&!ready;
  const message=useId();
  return <form className={s.entry} onSubmit={e=>{
    e.preventDefault();
    if(!locked&&ready)choose(draft.trim().toLowerCase());
  }}>
    {recall?<div className={s.recall}>
      <span>{meaning}</span>
      <button type="button" disabled={locked} aria-pressed={revealed} onClick={()=>reveal(!revealed)}>
        {revealed?<span lang="en">{base}</span>:"看原形"}
      </button>
    </div>:<span className={s.lemma} lang="en">{base} <span lang="zh">{meaning}</span></span>}
    <label className={s.write} lang="en">{before}
      <input autoComplete="off" spellCheck={false} autoCapitalize="none" aria-label={recall?"写出表示“"+meaning+"”的动词":"写出 "+base+" 的正确形式"}
        value={locked?value:draft} data-success={locked} maxLength={18} readOnly={locked}
        aria-invalid={invalid||!!value&&!locked} aria-describedby={invalid?message:undefined} onChange={e=>{edit(e.target.value);if(value)choose("");}}/>{after}
    </label>
    <div className={s.submit}>
      <button type="submit" disabled={!ready||locked}>确认拼写</button>
      <span id={message} role="status">{invalid&&"只填一个英文单词，不用加标点。"}</span>
    </div>
  </form>;
}
