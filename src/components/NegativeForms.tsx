import {Focus,formTiming,Line} from "./FormBoard";
import s from "./VerbForms.module.css";

// Seconds within the Q05 narration. Keep intact examples visible during listening.
const changes=formTiming({
  "0:c4":[1.6,3.15], "0:c11":[3.6],
  "1:c2":[1.4], "1:c6":[1.9], "1:c7":[8.34],
  "2:c2":[1.35,3.2], "2:c4":[2.7], "2:c6":[7.9,10.3],
  "3:c4":[1.45], "3:c9":[1.6], "3:c10":[1.06], "3:c13":[1.55],
  "3:c16":[1.25], "3:c17":[1.55], "3:c18":[2.5],
  "4:c7":[3.2,4.45,6.15],
  "5:c6":[1.9,5.6,8.5,10.25,12.2],
});
// Clear both the spoken rule and its table as the new source sentence appears.
export const negativeBoard={
  beats:changes.beats,
  frame:negativeFrame,
  caption:(phase:number,id:string,elapsed:number,text:string)=>
    phase===1&&id==="c7"&&changes.beat(phase,id,elapsed)>0?"":text
};

function BePair({who,be,rest,show,focus}:{who:string;be:string;rest:string;show:boolean;focus?:"be"|"not"}){
  return <>
    <Line>{who} <Focus on={focus==="be"}>{be}</Focus> {rest}</Line>
    <Line hidden={!show}>{who} <Focus on={focus==="be"}>{be}</Focus> <Focus on={focus==="not"}>not</Focus> {rest}</Line>
  </>;
}

// The ellipsis represents speech still to come, never an interactive blank.
function Reveal({word,show,focus}:{word:string;show:boolean;focus:boolean}){
  return <span className={s.reveal}>
    {!show&&<span className={s.pending}>…</span>}
    <span data-hidden={!show} aria-hidden={!show}><Focus on={show&&focus}>{word}</Focus></span>
  </span>;
}

function ShortForms({n}:{n:number}){
  const be=n<=12;
  const first=be?"aren’t":"don’t",second=be?"isn’t":"doesn’t";
  const explainFirst=n>=(be?10:15),listenSecond=n>=(be?11:14),explainSecond=n>=(be?12:16);
  return <>
    <Line>{be?"They":"We"} <Focus on={explainFirst&&!explainSecond}>{first}</Focus> {be?"busy.":"like tea."}
      <span className={s.reading} data-hidden={!explainFirst} aria-hidden={!explainFirst}>{first} → {be?"are":"do"} not</span>
    </Line>
    <Line hidden={!listenSecond}>Mia <Focus on={explainSecond&&n!==17}>{second}</Focus> {be?"tired.":"like tea."}
      <span className={s.reading} data-hidden={!explainSecond} aria-hidden={!explainSecond}>{second} → {be?"is":"does"} not</span>
    </Line>
  </>;
}

function Recall({n,beat}:{n:number;beat:number}){
  if(n<6)return <>
    <Line>Mia is tired.</Line>
    <Line hidden={n<2}>Mia is <Focus on={n===2}>not</Focus> tired.</Line>
    <Line hidden={n<3}>Mia likes tea.</Line>
    <Line hidden={n<5}>Mia <Focus on={n===5}>does not like</Focus> tea.</Line>
  </>;
  return <>
    <Line note="am、is、are 后面加 not">Mia is <Focus on={beat===1||beat===5}>not</Focus> tired.</Line>
    <Line note="实义动词 · 三单主语用 does not + 原形">Mia <Focus on={beat===3||beat===5}>does not</Focus> <Focus on={beat===4}>like</Focus> tea.</Line>
    <Line hidden={beat<2} note="实义动词 · 其他主语用 do not + 原形">We <Focus on={beat===2||beat===5}>do not</Focus> <Focus on={beat===4}>like</Focus> tea.</Line>
  </>;
}

function negativeFrame(phase:number,id:string,elapsed:number){
  const n=Number(id.slice(1));
  const beat=changes.beat(phase,id,elapsed);
  if(phase===0){
    if(n<=4)return <BePair key="is" who="Mia" be="is" rest="tired." show={n>=3}
      focus={beat===1?"be":beat===2?"not":undefined}/>;
    if(n<=8)return <BePair key="am" who="I" be="am" rest="ready." show={n>=7} focus={n===8?"not":undefined}/>;
    if(n<=11)return <BePair key="are" who="They" be="are" rest="busy." show={n>=10} focus={beat?"be":n===11?"not":undefined}/>;
    if(n>=13)return <BePair who="Leo" be="is" rest="at home." show focus={n===14?"not":undefined}/>;
  }
  if(phase===1&&n<=6)return <>
    <Line>We <Focus on={n===2&&beat>0||n===6&&beat>0}>like</Focus> tea.</Line>
    <Line hidden={n<3}>We <Focus on={n===3||n===4}>do not</Focus> <Focus on={n===6&&beat>0}>like</Focus> tea.</Line>
  </>;
  if(phase===1&&(n>=8||n===7&&beat>0))return <>
    <Line>You drink coffee.</Line>
    <Line hidden={n===7}>You <Focus on={n===10}>{n===8?"___":"do not"}</Focus> drink coffee.</Line>
  </>;
  if(phase===2){
    if(n<=6){
      const compare=n===4&&beat>0||n===6&&beat===2;
      return <>
        <Line><Focus on={n===2&&beat===2}>Mia</Focus> <Focus on={n===2&&beat===1||compare}>likes</Focus> tea.</Line>
        <Line hidden={n<3}>Mia <Focus on={n===3||n===4&&!beat||n===6&&beat===1}>does not</Focus>{" "}
          <Reveal word="like" show={n>4||compare} focus={compare}/> tea.</Line>
      </>;
    }
    if(n>=12)return <>
      <Line>Leo walks to school.</Line>
      <Line>Leo does not <Focus on={n===13}>walk</Focus> to school.</Line>
    </>;
  }
  if(phase===3){
    if(n<=4)return <>
      <Line>She stud<Focus on={beat>0}>ies</Focus> English.</Line>
      <Line hidden={n<3}>She does not stud<Focus on={beat>0}>y</Focus> English.</Line>
    </>;
    if(n<=9)return <>
      <Line>He <Focus on={beat>0}>has</Focus> a bike.</Line>
      <Line hidden={n<8}>He does not <Focus on={beat>0}>have</Focus> a bike.</Line>
    </>;
    if(n<16){
      // The learner supplies just the verb. The teacher adds the helper while naming the change.
      const french=n<13;
      const stage=n-(french?10:13);
      const rest=french?"French.":"a ball.";
      return <>
        <Line>Mia {french?"studies":"has"} {rest}</Line>
        <Line hidden={stage===0&&!beat}>Mia <Focus on={stage===0}>does not</Focus>{" "}
          {stage===2?<Focus on>{french?"study":"have"}</Focus>:<span className={s.pending}>…</span>} {rest}</Line>
      </>;
    }
    const thinking=n===16||n===17&&!beat;
    const helper=!thinking&&(n===17||n===18&&!beat);
    const verb=n===18&&beat>0;
    return <>
      <Line>Mia <Focus on={helper}>does not</Focus> <Focus on={verb}>have</Focus> a ball.</Line>
      <Line hidden={n===16&&!beat}><Focus on={thinking}>They</Focus>{" "}
        {thinking?<span className={s.pending}>…</span>:<>
          <Focus on={helper}>do not</Focus>{" "}
          <Reveal word="have" show={verb||n===19} focus={verb}/> a ball.
        </>}</Line>
    </>;
  }
  if(phase===4){
    if(n===6||n===7)return <>
      <Line><Focus on={beat===1}>The boys</Focus> <Focus on={beat===2}>are</Focus> <Focus on={beat===3}>not</Focus> tired.</Line>
      <Line><Focus on={beat===1}>The boys</Focus> <Focus on={beat===3}>do not</Focus> <Focus on={beat===2}>play</Focus> tennis.</Line>
    </>;
    if(n>=8)return <ShortForms key={n<=12?"be":"do"} n={n}/>;
  }
  if(phase===5)return <Recall n={n} beat={beat}/>;
  return null;
}
