import type {ReactNode} from "react";
import {Focus,Line,formTiming,pagedTiming} from "./FormBoard";
import s from "./SentenceParts.module.css";

type Part="subject"|"verb"|"rest"|"predicate";
type Parts={
  subject:string;verb:string;rest?:string;focus?:Part;
  subjectLabel?:boolean;predicateLabel?:boolean;verbLabel?:boolean;restLabel?:string;
  hidden?:boolean;
};

// Labels sit below the words. Changing the scope never changes the sentence width.
function Label({text}:{text?:string}){
  return text?<span className={s.label} lang="zh">{text}</span>:null;
}
function Sentence({subject,verb,rest,focus,subjectLabel,predicateLabel,verbLabel,restLabel,hidden}:Parts){
  return <Line hidden={hidden}>
    <span className={s.sentence}>
      <span className={s.part}>
        <Focus on={focus==="subject"}>{subject}</Focus>
        <Label text={subjectLabel?"主语":undefined}/>
      </span>{" "}
      <span className={s.part} data-whole={focus==="predicate"}>
        <span className={s.part}>
          <Focus on={focus==="verb"}>{verb}</Focus>
          <Label text={!predicateLabel&&verbLabel?"动词":undefined}/>
        </span>
        {rest&&<>{" "}<span className={s.part}>
          <Focus on={focus==="rest"}>{rest}</Focus>
          <Label text={predicateLabel?undefined:restLabel}/>
        </span></>}
        <Label text={predicateLabel?"完整谓语":undefined}/>
      </span>.
    </span>
  </Line>;
}

const mia={subject:"Mia",verb:"reads",rest:"books"};
const leo={subject:"Leo",verb:"plays",rest:"tennis"};
const room={subject:"The room",verb:"is",rest:"quiet"};

// Keep the same type size and annotation space as the teacher's sentence.
export function partsQuestionFrame(_phase:number,input:ReactNode){
  return <div className={s.task}>{input}</div>;
}

function Marking({n,beat}:{n:number;beat:number}){
  const first=n===8||n===11,complete=n===9||n===12;
  // Show exactly the same start and finish states that a learner will click.
  const hint=first?"第一次点 · 起点":complete?(n===12?"再点原词 · 完成":"点到末词 · 完成"):null;
  return <>
    <Line>Birds sing.</Line>
    <Line note={<span data-hidden={!hint} aria-hidden={!hint}>{hint??"起点"}</span>}>
      <Focus on={n===9}><span className={s.token} data-anchor={n===8} data-new={n===7&&beat>0}>The</span> birds</Focus>{" "}
      <Focus on={n===12}><span className={s.token} data-anchor={n===11}>sing</span></Focus>.
    </Line>
  </>;
}

const subjects=pagedTiming({
  "0:c2":[5],"0:c3":[4],"0:c7":[3.5],"1:c6":[1.6],
  "1:c9":[.68],"2:c3":[1.5,3.6],"2:c14":[1.26,2.65,5.7,7.22],"3:c4":[1.5],
},{"2:c14":[[2,1],[3,2]]});
function subjectFrame(phase:number,id:string,elapsed:number){
  const n=Number(id.slice(1)),beat=subjects.beat(phase,id,elapsed);
  if(phase===0){
    if(n<=4)return <Sentence subject="Birds" verb="sing" subjectLabel={n>2||n===2&&beat>0}
      predicateLabel={n===4||n===3&&beat>0} focus={n===2?"subject":n>=3?"predicate":undefined}/>;
    if(n<=12)return <Marking n={n} beat={beat}/>;
    if(n===13||n===15||n===17)return <Sentence subject="The dogs" verb="run" subjectLabel={n>=15}
      predicateLabel={n===17} focus={n===13?undefined:n===15?"subject":"predicate"}/>;
  }
  if(phase===1){
    if(n<=6){
      const focus=([undefined,undefined,"subject","verb",undefined,"rest",beat?"predicate":"verb"] as const)[n];
      return <Sentence {...mia} focus={focus} subjectLabel={n>=2} verbLabel={n>=3}
        predicateLabel={n===6&&beat>0}/>;
    }
    if(n>=7&&n<=9)return <Sentence {...leo} subjectLabel={n===9&&beat>0}
      focus={n===9?"subject":undefined}/>;
    if(n===11)return <Sentence {...leo} subjectLabel predicateLabel focus="predicate"/>;
  }
  if(phase===2){
    if(n<=3)return <Sentence {...room} subjectLabel={n>=2}
      focus={n===2?"subject":n===3?(["verb","rest","predicate"] as const)[beat]:undefined}
      verbLabel={n===3} predicateLabel={beat===2}/>;
    if(n===5)return <Sentence subject="Anna" verb="is" rest="a teacher" subjectLabel predicateLabel focus="predicate"/>;
    if(n===6||n===8)return <Sentence subject="The cat" verb="is" rest="small"
      subjectLabel={n===8} predicateLabel={n===8} focus={n===8?"predicate":undefined}/>;
    if(n===9||n===11)return <Sentence subject="Ben" verb="is" rest="a student"
      subjectLabel={n===11} predicateLabel={n===11} focus={n===11?"predicate":undefined}/>;
    if(n>=12)return <Sentence subject="We" verb="swim" subjectLabel={beat>=1}
      predicateLabel={beat===4} focus={n<14?undefined:beat<2?"subject":"predicate"}/>;
  }
  if(phase===3)return <>
    <Sentence {...leo} subjectLabel={n>=2} predicateLabel={n>=2} focus={n===2?"predicate":undefined}/>
    <Sentence {...room} hidden={n<3} subjectLabel={n===4} predicateLabel={beat>0}
      focus={n===4?(beat?"predicate":"subject"):undefined}/>
  </>;
  return null;
}
export const subjectBoard={...subjects,frame:subjectFrame};

function Helping({n,beat}:{n:number;beat:number}){
  const swap=n===4&&beat>0;
  return <>
    <Line note={<span data-hidden={n<4} aria-hidden={n<4}>利奥得到帮助</span>}>
      <span className={s.swap}>
        <span><Focus on={n===2}>Mia</Focus></span><span> helps </span><span><Focus on={n===4&&!swap}>Leo</Focus></span>.
      </span>
    </Line>
    <Line hidden={n<5&&!swap} note={<span data-hidden={n!==7} aria-hidden={n!==7}>米娅得到帮助</span>}>
      <span className={s.swap} data-exchange={swap}>
        <span>Leo</span><span> helps </span><span><Focus on={n===7}>Mia</Focus></span>.
      </span>
    </Line>
  </>;
}

function Reading({n,beat}:{n:number;beat:number}){
  const compare=n>=14;
  const frequency=n===15;
  return <>
    <Line note={<span data-hidden={!compare} aria-hidden={!compare}>读什么？故事 · 宾语</span>}>
      We read<Ending show={n>=9} focus={n===11||n===14}>stories</Ending>.
    </Line>
    <Line hidden={n<12} note={<span data-hidden={!frequency} aria-hidden={!frequency}>
      多久读一次？每天{beat>0&&" · 没有宾语"}
    </span>}>
      We read <Focus on={frequency}>every day</Focus>.
    </Line>
  </>;
}

function Ending({show,focus,children}:{show:boolean;focus:boolean;children:string}){
  return <span data-hidden={!show} className={s.ending} data-visible={show} aria-hidden={!show}>
    <span>{" "}<Focus on={focus}>{children}</Focus></span>
  </span>;
}

const objects=formTiming({
  "0:c2":[2.7],"0:c6":[4],"0:c7":[3.5],"1:c4":[5.4],
  "2:c2":[6.9],"2:c5":[6.6],"2:c15":[3.7],"2:c18":[1.68],"2:c20":[1.3],
});
function objectFrame(phase:number,id:string,elapsed:number){
  const n=Number(id.slice(1)),beat=objects.beat(phase,id,elapsed);
  if(phase===0){
    if(n<=7){
      const focus=([undefined,undefined,beat?"predicate":"subject","subject","verb","predicate","rest",beat?undefined:"predicate"] as const)[n];
      return <>
        <Sentence {...mia} subjectLabel={n>=2} predicateLabel={n===2&&beat>0||n===5||n===7}
          verbLabel={n>=4} restLabel={n===6&&beat?"宾语":undefined} focus={focus}/>
        <Sentence {...mia} hidden={n!==7} subjectLabel verbLabel restLabel={n===7?"宾语":undefined} focus={n===7&&beat?"rest":undefined}/>
      </>;
    }
    if(n===8||n===10||n===12)return <Sentence subject="The boy" verb="kicks" rest="the ball"
      verbLabel={n>=10} restLabel={n===12?"宾语":undefined} focus={n===8?undefined:n===10?"verb":"rest"}/>;
  }
  if(phase===1)return <Helping n={n} beat={beat}/>;
  if(phase===2){
    if(n<=5)return <Line note={<span data-hidden={!beat} aria-hidden={!beat}>
      {n===2?"没有宾语":"每天 · 时间信息，仍然没有宾语"}
    </span>}>
      The children <Focus on={n===2}>swim</Focus><Ending show={n>=3} focus={n===5}>every day</Ending>.
    </Line>;
    if(n<=15)return <Reading n={n} beat={beat}/>;
    if(n<=18)return <Sentence subject="We" verb="open" rest="the door" subjectLabel={beat>0}
      focus={n===18?"subject":undefined}/>;
    if(n>=20)return <Sentence subject="We" verb="open" rest="the door" subjectLabel
      focus={n===20?(beat?"rest":"verb"):"predicate"}
      verbLabel={n===20} restLabel={beat?"宾语":undefined} predicateLabel={n===21}/>;
  }
  if(phase===3)return <>
    <Line note={<span data-hidden={n<2} aria-hidden={n<2}>帮助谁？Leo 是宾语</span>}>
      Mia helps <Focus on={n===2}>Leo</Focus>.
    </Line>
    <Line hidden={n<3} note={<span data-hidden={n<4} aria-hidden={n<4}>多久读一次？每天 · 没有宾语</span>}>
      We read <Focus on={n===4}>every day</Focus>.
    </Line>
  </>;
  return null;
}
export const objectBoard={beats:objects.beats,frame:objectFrame};
