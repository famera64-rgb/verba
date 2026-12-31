import {Focus,Line,formTiming,pagedTiming} from "./FormBoard";
import s from "./VerbForms.module.css";

// Reserve space for the second reading without giving away the answer.
function note(text:string,show:boolean){
  return <span data-hidden={!show} aria-hidden={!show}>{text}</span>;
}

function Pair({walk,second,stage}:{walk:boolean;second:boolean;stage:number}){
  const word=walk?"walk":"watch";
  return <>
    <Line note={note(walk?"一次散步 · 名词":"手表 · 名词",stage>=1)}>
      {walk?"We take":"I have"} a <Focus on={stage===1||stage===3}>{word}</Focus>.
    </Line>
    <Line hidden={!second} note={note(walk?"步行 · 动词":"观察 · 动词",stage>=3)}>
      {walk?"We":"I"} <Focus on={stage>=2}>{word}</Focus> {walk?"home":"birds"}.
    </Line>
  </>;
}

const roles=formTiming({
  "0:c2":[3.7],"0:c3":[2.6],"2:c2":[3.4],"2:c4":[4.7],
  "2:c16":[2.9,5.9],"3:c5":[2.7,5.6],
});
function nounFrame(phase:number,id:string,elapsed:number){
  const n=Number(id.slice(1)),beat=roles.beat(phase,id,elapsed);
  if(phase===0&&n<=3)return <Line note={note(n===2?"小狗 · 名词":"跑 · 动词",beat>0)}>
    <Focus on={n===2}>Dogs</Focus> <Focus on={n===3}>run</Focus>.
  </Line>;
  if(phase===2&&n<=4)return <Pair walk={false} second={n>=3}
    stage={n<2?0:n===2?beat:n===3?1:2+beat}/>;
  if(phase===2&&n>=13)return <Pair walk second={n>=14} stage={n===16?1+beat:0}/>;
  if(phase===3&&n>=3)return <Pair walk={false} second={n>=4} stage={n===5?1+beat:0}/>;
  return null;
}
export const nounBoard={beats:roles.beats,frame:nounFrame};

const forms=pagedTiming({
  "0:c0":[1.2,3.6],"0:c2":[1.2],"0:c6":[1.4],"0:c8":[1.4],"0:c10":[1.1,2.8],
  "1:c11":[1.4],"2:c4":[1.25,2.46],"2:c6":[1.48,3,4.34,5.88],
  "2:c10":[1.4,3.1],"2:c12":[2.3,4.2],
  "3:c13":[2.6,4.6,6],
},{"2:c6":[[1,1],[3,2]]});
const speakers=[
  ["I","am","米娅说自己"],["You","are","当面跟米娅说"],["She","is","向别人说起米娅"],
];
function Tired({n,beat}:{n:number;beat:number}){
  const row=n<9?1:2;
  const compare=n===10&&beat===2;
  return speakers.map(([who,verb,label],i)=>{
    const shown=i<row||i===row&&(n!==6||beat>0);
    const active=i===row&&shown;
    const verbFocus=(n===8||n===10)&&beat>0;
    return <Line key={who} hidden={!shown} note={label}>
      <Focus on={active&&!verbFocus}>{who}</Focus>{" "}
      <Focus on={compare||active&&verbFocus}>{verb}</Focus> tired.
    </Line>;
  });
}

// Keep "They are ready." between the two comparisons. A change of speaker
// becomes a change of description without asking for the same verb twice.
function Plurals({n,beat}:{n:number;beat:number}){
  const people=n===4&&beat===1;
  const sameVerb=n===4&&beat===2,they=n===6&&beat===3,identity=n===6&&beat===4;
  return <div className={s.plurals} data-pair={n<3?"one":n<5?"people":"description"}>
    <Line hidden={n>=5} note={note("说我们",n>=2)}>
      <Focus on={people}>We</Focus> <Focus on={sameVerb}>are</Focus> ready.
    </Line>
    <Line hidden={n<3} note={note(n<5?"说他们":"说状态",n===4||n===6&&beat>=1)}>
      <Focus on={people||they}>They</Focus> <Focus on={sameVerb||identity}>are</Focus> ready.
    </Line>
    <Line hidden={n<5} note={note("说身份",n===6&&beat>=2)}>
      <Focus on={they}>They</Focus> <Focus on={identity}>are</Focus> teachers.
    </Line>
  </div>;
}
function Names({n,beat}:{n:number;beat:number}){
  const plural=n>=11;
  return [["Mia","she","is"],["Mia and Leo","they","are"]].map(([who,pronoun,verb],i)=>{
    const current=i===Number(plural);
    const replace=i===0&&plural||current&&beat>=1;
    const match=n===9||beat===2;
    return <Line key={who} hidden={i===1&&!plural} note={note(who+" → "+pronoun,replace)}>
      <Focus on={current&&!match&&n!==7}>{who}</Focus>{" "}
      <Focus on={current&&match}>{verb}</Focus> ready.
    </Line>;
  });
}

function Recall({n,beat}:{n:number;beat:number}){
  if(n<8)return [...speakers,["Mia and Leo","are"]].map(([who,verb],i)=>{
    const answered=n>2*i;
    return <Line key={who} hidden={n<2*i}>
      {who} <span className={s.reveal}>
        <span className={s.pending} data-hidden={answered} aria-hidden={answered}>…</span>
        <span data-hidden={!answered} aria-hidden={!answered}><Focus on={n===2*i+1}>{verb}</Focus></span>
      </span> ready.
    </Line>;
  });
  return <>
    {[["I","am"],["he · she · it","is"],["you · we · they","are"]].map(([group,verb],i)=>{
      const answer=8+2*i;
      return <Line key={group} hidden={n<answer-1}>
        <Focus on={n===answer-1}>{group}</Focus>
        <span data-hidden={n<answer} aria-hidden={n<answer}> → <Focus on={n===answer}>{verb}</Focus></span>
      </Line>;
    })}
    <Line hidden={n<13||beat<1}>Mia and Leo
      <span data-hidden={beat<2} aria-hidden={beat<2}> → they</span>
      <span data-hidden={beat<3} aria-hidden={beat<3}> → <Focus on={beat===3}>are</Focus></span>
    </Line>
  </>;
}
function beFrame(phase:number,id:string,elapsed:number){
  const n=Number(id.slice(1)),beat=forms.beat(phase,id,elapsed);
  // Keep the sentence in its original slot throughout the read-along pause.
  if(phase===0&&n<=5)return <>
    <Line hidden={n>=3}>I <Focus on={n===0&&beat===1}>like</Focus> tea.</Line>
    <Line hidden={n===0}>I <Focus on={n===2&&beat>0||n===4}>am</Focus> Mia.</Line>
    <Line hidden={n<3}>I <Focus on={n>=4}>am</Focus> tired.</Line>
  </>;
  if(phase===0)return <Tired n={n} beat={beat}/>;
  if(phase===1&&n>=8&&n<=13){
    const group=n===11&&beat>0||n>=12;
    return ["He","She","It"].map(who=><Line key={who} hidden={who==="She"?!group:who==="It"&&n<10}>
      <Focus on={group&&n<13}>{who}</Focus> <Focus on={n===13||n===9}>is</Focus> ready.
    </Line>);
  }
  if(phase===2&&n<7)return <Plurals n={n} beat={beat}/>;
  if(phase===2&&n<=12)return <Names n={n} beat={beat}/>;
  if(phase===2&&n>=18)return <>
    <Line>The boy <Focus on={n===19}>is</Focus> happy.</Line>
    <Line>The boys <Focus on>are</Focus> happy.</Line>
  </>;
  if(phase===3)return <Recall n={n} beat={beat}/>;
  return null;
}
export const beBoard={...forms,frame:beFrame};
