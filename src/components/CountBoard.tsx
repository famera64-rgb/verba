import {Line,Part,useBoardMotion} from "./StructureBoard";
import {timeBoard,Lines,ScriptLines,TextLine,type TimeFrame} from "./TimeBoard";
import {Apple,Bottle,Served,StillLife,Tumbler} from "./NounScenes";
import s from "./FifthBoard.module.css";

function Apples({p,b}:TimeFrame){
  const {id}=p;
  const first=useBoardMotion(p,id==="lunch",4.15,.9);
  const second=useBoardMotion(p,id==="more",2.35,.86);
  if(id==="pear")return <ScriptLines p={p}/>;
  const pears=id==="pears"||id==="plural";
  const n=id==="lunch"?first:id==="one"?1:id==="more"?1+second:2;
  const compare=id==="count"||id==="name";
  const number=id==="count"&&b===1;
  return <div className={s.figure}>
    <StillLife label={pears?"两个梨":n>1?"两个苹果":"往包里放苹果"}>
      <Served count={n} spread={68}><Apple pear={pears}/></Served>
    </StillLife>
    {pears?<TextLine text="I packed two pears." focus={id==="plural"&&"two pears"}/>:<div className={s.pair}>
      <div lang="en" className={s.sentence} data-hold={id==="lunch"}>I packed <Part tone={number&&"reference"}>one apple</Part>.</div>
      <div lang="en" className={s.sentence} data-hold={!compare&&id!=="two"}>I packed <Part tone={number&&"focus"}>two apple<span data-emphasis={id==="count"&&b>=2}>s</span></Part>.</div>
    </div>}
    <span className={s.gloss} data-hold={id!=="name"||!b}>{id==="name"&&b?"可数名词 · 能直接数几个":"　"}</span>
  </div>;
}

const pour=(amount:number)=>Math.sin(Math.PI*amount);
function Water({p,b}:TimeFrame){
  const {id}=p;
  const first=useBoardMotion(p,id==="pour",1.65,1.12);
  const again=useBoardMotion(p,id==="pour",2.95,1.2);
  const more=useBoardMotion(p,id==="amount",6.55,1.26);
  if(id==="rice")return <ScriptLines p={p}/>;
  if(id==="riceLine"||id==="grains")return <Lines label={id==="grains"?"米饭的量":undefined}>
    <TextLine text="Can I have some rice?" focus={id==="grains"&&"rice"}/>
  </Lines>;
  if(id==="zh"&&b)return <Lines label="米饭"><Line>rice</Line></Lines>;
  const bottles=id==="mass"&&b>=1||id==="bottles"||id==="zh";
  const level=id==="pour"?.32*first+.34*again:id==="mass"?.9:.66+.24*more;
  return <div className={s.figure}>
    <StillLife label={bottles?"两瓶水":"同一杯里添水"}>
      {bottles?<Served count={2}><Bottle/></Served>:<Tumbler fill={level} stream={pour(first)+pour(again)+pour(more)}/>}
    </StillLife>
    <div className={s.sentence} lang="en" data-hold={id==="pour"} data-enter={id==="drink"}>
      {id==="mass"&&b>=1?<><Part tone={b===1&&"focus"}>two bottles</Part> of <Part tone={b===2&&"focus"}>water</Part></>:
      bottles?"I packed two bottles of water.":<>I need some <Part tone={(id==="amount"||id==="mass")&&"focus"}>water</Part>.</>}
    </div>
    <span className={s.gloss}>{id==="mass"?"水 · 不可数":id==="zh"?"我装了两瓶水。":"　"}</span>
  </div>;
}

function Glass({p:{id},b}:TimeFrame){
  if(id==="dictionary")return <Lines>
    <Line>paper <span className={s.gloss} lang="zh">纸</span></Line>
    <Line hidden={!b}>a paper <span className={s.gloss} lang="zh">一份试卷</span></Line>
  </Lines>;
  if(id==="tableLine"||id==="confirm"||id==="table")return <div className={s.figure}>
    {id!=="table"&&<StillLife label="两个空杯"><Served count={2} spread={66}><Tumbler/></Served></StillLife>}
    <Line>We need two {id==="table"?"___":<>glass<span data-emphasis={id==="confirm"}>es</span></>}.</Line>
  </div>;
  const material=id==="made"||id==="object"&&b===1;
  const cup=id==="object"&&b!==1;
  return <div className={s.figure}>
    <StillLife label={id==="cup"||id==="object"?"一只玻璃杯":"待回收的玻璃"}>
      {id==="cup"||id==="object"?<Tumbler/>:<g>
        <path d="M-42-5L-23-62L-11-18L-4-4ZM-9-6L8-68L21-45L9-3ZM15-4L29-41L42-22L39-5Z" fill="#a5d6bf" stroke="#5b9c88" strokeWidth="1.5"/>
        <path d="M-33-13L-23-43M1-25L10-54M26-19L30-29" stroke="#e4f5df" strokeWidth="3"/>
      </g>}
    </StillLife>
    <div className={s.sentence} lang="en" data-notes="" data-hold={id==="recycle"}>We recycle <Part tone={material&&"focus"} note={material?"材料":undefined}>glass</Part>.</div>
    <div className={s.sentence} lang="en" data-notes="" data-hold={id!=="cup"&&id!=="object"}>I need <Part tone={cup&&"focus"} note={cup?"一只杯子":undefined}>a glass</Part>.</div>
  </div>;
}

function Pack({p:{id},b}:TimeFrame){
  const sum=id==="sum";
  return <Lines>
    <TextLine text={id==="prompt"?"I packed two ___.":"I packed two apples."} focus={sum&&b===1&&"two apples"}/>
    <TextLine text={id==="water"||sum?"I need some water.":"I need some ___."} focus={sum&&b>=2&&"water"}/>
  </Lines>;
}

export const countBoard=timeBoard({
  "0:count":[4.04,7.85],"0:name":[4.69],
  "1:amount":[6.55],"1:mass":[3.72,7.18],"1:zh":[2.27],
  "2:object":[3.35,5.3],"2:dictionary":[4.25,7.12],"3:sum":[3.84,8.54]
},[Apples,Water,Glass,Pack],{
  "0:count":[[1,2],[2,3]],"1:amount":[[1,2]],"1:mass":[[1,1],[2,2]],"1:zh":[[1,1]],
  "2:object":[[1,1]],"2:dictionary":[[1,2],[2,3]],"3:sum":[[1,1],[2,3]]
});
