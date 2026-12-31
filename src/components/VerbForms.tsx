import type { ReactNode } from "react";
import {pagedTiming,Line} from "./FormBoard";
import s from "./VerbForms.module.css";

// Offsets within the existing spoken lines, in seconds. These are also stops
// for manual reading. No independent timers: pause and seek reconstruct a frame.
const changes=pagedTiming({
  "0:c4":[2.2], "0:c5":[2,4.6], "0:c6":[1.8], "0:c9":[3.2], "0:c11":[1.8,8.6], "0:c13":[2.1,3.2],
  "1:c7":[1.8,4.6], "1:c9":[5.9], "1:c10":[4.7,7.1], "1:c24":[3.2],
  "2:c1":[3.6,6.1], "2:c4":[3.2,5.5], "2:c6":[1.45,3.83,5.1], "2:c8":[1.5,2.3],
  "2:c9":[4.35,6.85,8.05,9.05], "2:c11":[1.9,4.1], "2:c14":[5.1,6.85], "2:c18":[2.75,4.2,6.7,9.15],
  "2:c22":[3.7], "2:c24":[2.9,4.4,5.4,7], "2:c26":[1.3,3.8,5.5], "2:c27":[2.1,3.7,5.9],
  "2:c32":[4.2,9.4],
  "3:c2":[2], "3:c6":[3], "3:c12":[3.2],
  "4:c1":[2.6], "4:c4":[1.4], "4:c5":[1.2,2.3,4.3,5,5.9,7.5], "4:c8":[5,7.8,9.1],
},{"2:c6":[[2,1]]});
export const verbBoard={...changes,frame:verbFrame};

function Change({from,to,note,show=true,paired=false}:{from:ReactNode;to:ReactNode;note?:string;show?:boolean;paired?:boolean}){
  return <Line note={note}><span className={s.equation} data-single={!show&&!paired}>
    <span>{from}</span><span className={s.arrow} data-hidden={!show}>→</span>
    <span data-hidden={!show}>{to}</span>
  </span></Line>;
}

// The word below the gap and the one in the sentence share the same DOM node.
// Keep an ellipsis in the sentence until the complete form is ready to move up.
// -1 prompt, 0 base, 1 preceding letter, 2 y, 3 replace y, 4 finish, 5 insert.
function VerbSlot({play=false,stage,preview=false}:{play?:boolean;stage:number;preview?:boolean}){
  const complete=stage>=4;
  return <span className={s.slot} data-inserted={stage===5} data-preview={preview}>
    <span className={s.pending} aria-hidden={preview||stage===5}>…</span>
    <span className={s.movingWord} aria-hidden={stage<0}>
      {play?<>pl<span data-letter={stage===1}>a</span><span data-letter={stage===2}>y</span></>:
        <>stu<span data-letter={stage===1}>d</span></>}
      <span className={s.suffix}>
        {!play&&<span data-letter={stage===2} aria-hidden={stage>=3}>y</span>}
        <span aria-hidden={!complete&&stage!==3} data-ending={stage>=3&&stage<5}>
          {!play&&"i"}<span aria-hidden={!complete}>{play?"s":"es"}</span>
        </span>
      </span>
    </span>
  </span>;
}

// A regular -es example, a transfer to x, then two frequent forms learnt as a pair.
function CommonEndings({n,beat}:{n:number;beat:number}){
  if(n===9||n===10){
    const placed=n===10||beat===4;
    return <div className={s.pass}>
      <Line>Mia <span className={s.slot} data-inserted={placed}>
        <span className={s.pending} aria-hidden={placed}>…</span>
        <span className={s.movingWord} aria-hidden={false}>
          pa<span data-letter={!placed&&beat===1}>ss</span><span className={s.addition}
            data-ready={placed||beat>=2} data-joined={placed||beat>=3} data-ending={!placed&&beat>=2}>es</span>
        </span>
      </span> the ball.</Line>
      <small className={s.meaning} aria-hidden={!placed}>米娅传球。</small>
    </div>;
  }
  if(n===11)return <>
    <Change from="pass" to="passes"/>
    <Line note="修理">fi<span data-letter={beat===1}>x</span><span data-hidden={beat<2}> + es</span></Line>
  </>;
  if(n===12)return null;
  if(n===13||n===14)return <>
    <Line>Mia fix<span data-ending={n===13}>es</span> bikes.</Line>
    <Line hidden={n===13} note="修自行车">fi<span data-letter={beat===1}>x</span><span
      className={s.addition} data-ready={beat>0} data-joined={beat===2} data-ending={beat===2}>es</span></Line>
  </>;
  const explain=n===18;
  return <>
    <div>
      <Change from="go" show={n>=16} to={<>go<span data-ending={explain&&beat===3}>es</span></>}/>
      <Line hidden={n<16}>She <span data-ending={explain&&beat===0}>goes</span> home at four.</Line>
    </div>
    <div>
      <Change from="do" show={n>=17} to={<>do<span data-ending={explain&&beat===3}>es</span></>}/>
      <Line hidden={n<17}>She <span data-ending={n===19||explain&&(beat===1||beat===4)}>does</span> her homework at five.</Line>
    </div>
  </>;
}

function Spelling({n,beat}:{n:number;beat:number}){
  const play=n>6||n===6&&beat>=1;
  const studyStage=n<2?-1:n===2?beat:n===3?1:n===4?beat+1:5;
  const playStage=n<7?Number(beat>=2):n===7?[1,2,4,5][beat]:5;
  const showVowels=n===2||n===3||n===6&&beat>=1;
  return <>
    <div className={s.spelling} data-play={play}>
      <Line hidden={play}>I study English.</Line>
      <Line><span data-hidden={n<4}>She </span><VerbSlot stage={studyStage} preview={n<4}/><span data-hidden={n<4}> English.</span></Line>
      <Line hidden={!play}>She <VerbSlot play stage={playStage}/> tennis.</Line>
    </div>
    <div className={s.reference}>
      {showVowels?<span lang="en" className={s.vowels}>
        {["a","e","i","o","u"].map(v=><span key={v} data-letter={v==="a"&&play&&beat===3}>{v}</span>)}
      </span>:<span>{n===4&&beat>=3?"辅音字母 + y，换 y 为 i，再加 es":n===7&&beat>=2?"元音字母 + y，保留 y，再加 s":""}</span>}
      <small>{n===3?"d 是辅音字母":play&&n===6&&beat===3?"a 是元音字母":""}</small>
    </div>
  </>;
}

function Recall({n,beat}:{n:number;beat:number}){
  const stage=n<5?-1:n===5?[-1,0,1,2,3,4,5][beat]:5;
  return <>
    <p lang="zh">莉莉<span data-ending={n===2} className={s.habit}>每天</span>放学后都学英语。</p>
    {n<3?<Line hidden={n===0} note={n===2?"平时的习惯 · 一般现在时":undefined}>
      after school　<span data-hidden={n===1&&beat===0}>every day</span>
    </Line>:<Line>
      <span className={s.clause} data-open={stage<5}>
        <span data-ending={n===3||n===4&&beat===0||n===8&&beat===2}>Lily</span>{" "}
        <span data-ending={n===8&&beat===3}><VerbSlot stage={stage}/></span> English
      </span>{" "}<span className={s.when}>after school every day.</span>
    </Line>}
    <div className={s.reference}>
      {n===4&&<span>Lily → she{beat>0?" · 第三人称单数":""}</span>}
      {n===8&&<span>{beat===0?"平时的习惯或现在的情况":"先看主语，再决定动词要不要变，最后看拼写"}</span>}
    </div>
  </>;
}

// Return null for ordinary examples: the source script owns those frames.
export function verbFrame(phase:number,id:string,elapsed:number):ReactNode{
  const n=Number(id.slice(1));
  const beat=changes.beat(phase,id,elapsed);
  if(phase===0){
    if(n<=6)return <>
      <Line><span data-letter={n===5&&beat===1}>I</span> walk home every day.</Line>
      <Line hidden={n<3}><span data-letter={n===5&&beat===2}>Mia</span> walk<span data-ending={n===6&&beat===1}>s</span> home <span data-ending={n===4&&beat>0}>every day</span>.</Line>
    </>;
    return <>
      <Line note={<span data-hidden={n<9}>be 动词</span>}>Mia <span data-ending={n===9&&beat===0}>is</span> tired.</Line>
      <Line hidden={n<10} note={<span data-hidden={n<11||n===11&&beat<2}>实义动词</span>}>
        Mia <span data-ending={n===11&&beat>=1||n===12}>walks</span> home.
      </Line>
      <Line hidden={n<13} note={<span data-hidden={beat<2}>原形</span>}>
        walk<span className={s.removed} data-out={beat>=1}>s</span>
      </Line>
    </>;
  }
  if(phase===1){
    if(n<=7)return <>
      <Line note="米娅说自己"><span data-letter={n<=1}>I</span> walk home.</Line>
      <Line hidden={n<2} note="当面对米娅说"><span data-letter={n===2}>You</span>{" "}
        <span data-ending={n===4}>{n===2?"…":"walk"}</span> home.</Line>
      <Line hidden={n<5} note="向别人说起米娅"><span data-letter={n===5||n===7&&beat===1}>She</span>{" "}
        {n===5?"…":<>walk<span data-ending={n===7&&beat===2}>s</span></>} home.</Line>
    </>;
    if(n===8||n===9)return <>
      <Line>She walks home.</Line>
      <Line note={<span data-hidden={n===8||beat===0}>第三人称单数 · 三单</span>}>
        he <span className={s.meaning}>他</span>　she <span className={s.meaning}>她</span>　it <span className={s.meaning}>它</span>
      </Line>
    </>;
    if(n===10)return <>
      <Line><span data-letter={beat===0}>Mia</span> walks home.</Line>
      <Line><span data-letter={beat===1}>She</span> walk<span data-ending={beat===2}>s</span> home.</Line>
    </>;
    if(n>=23)return <>
      <Line>Leo play<span data-ending={n===24&&beat===0}>s</span> tennis.</Line>
      <Line>Leo and Mia <span data-letter={n===24&&beat===1}>play</span> tennis.</Line>
    </>;
  }
  if(phase===2){
    if(n===0)return <><Line>You play tennis.</Line><Line>She play<b>s</b> tennis.</Line></>;
    if(n===1)return <>
      <Change from="play" show={beat>0} to={<>play<span data-ending>s</span></>}/>
      <Line hidden={beat<2}>watch</Line>
    </>;
    if(n>=2&&n<=4)return <>
      <Line>They wat<span data-letter={n===4&&beat===1}>ch</span> TV.</Line>
      <Line hidden={n===2}>She watch<span data-ending={n===4&&beat===2}>es</span> TV.</Line>
    </>;
    if(n===5||n===6)return <>
      <Change from="watch" to={<>watch<span data-ending={beat===3}>es</span></>}/>
      <Line note="洗">wa<span data-letter={beat===1||beat===2}>sh</span></Line>
    </>;
    if(n===8)return <>
      <Line>Mia wash<span data-ending={beat===2}>es</span> her hands.</Line>
      <Line hidden={!beat}>wash<span className={s.addition} data-ready={beat>0}
        data-joined={beat===2} data-ending={beat===2}>es</span></Line>
    </>;
    if(n>=9&&n<=19)return <CommonEndings n={n} beat={beat}/>;
    if(n>=20&&n<=29)return <Spelling n={n-20} beat={beat}/>;
    if(n===32)return <>
      <Change from={<>t<span data-letter={beat===1}>r</span>y</>} to={<>tr<span data-ending={beat===2}>ies</span></>}/>
      <Change from={<>stu<span data-letter={beat===1}>d</span>y</>} to={<>stud<span data-ending={beat===2}>ies</span></>}/>
    </>;
    if(n===36)return <>
      <Line>walk → walks　·　watch → watches</Line>
      <Change from={<>stu<b>d</b>y</>} to="studies" note="辅音字母 + y，变 y 为 i 再加 es"/>
      <Change from={<>pl<b>a</b>y</>} to="plays" note="元音字母 + y，保留 y 加 s"/>
    </>;
  }
  if(phase===3){
    if(n<=4)return <>
      <Line>I <span data-ending={n===2&&beat===0}>have</span> a bike.</Line>
      <Line hidden={n<2||n===2&&beat===0}>She <span data-ending={n>=2&&beat>0||n===4}>has</span> a bike.</Line>
    </>;
    if(n<=7)return <>
      <Line note={<span data-hidden={n<6}>平时的习惯</span>}>Mia <span data-ending={n===6&&beat===0}>walks</span> home every day.</Line>
      <Line note={<span data-hidden={n<6||n===6&&beat===0}>现在的情况</span>}>She <span data-ending={n===6&&beat===1}>has</span> a bike.</Line>
    </>;
    if(n===11||n===12)return <>
      <Line>My brother <span data-ending={n===12&&beat===0}>has</span> a bike.</Line>
      <Line hidden={n===11}>The girls <span data-ending={beat===1}>have</span> a ball.</Line>
    </>;
  }
  if(phase===4)return <Recall n={n} beat={beat}/>;
  return null;
}
