import {Line,Part} from "./StructureBoard";
import {timeBoard,Lines,ScriptLines,TextLine,type TimeFrame} from "./TimeBoard";
import s from "./FifthBoard.module.css";

function Forms({word,suffix,show=true}:{word:string;suffix:string;show?:boolean}){
  return <div className={s.forms} lang="en">
    <span>{word}</span><span aria-hidden="true">→</span><span>{word}<span className={s.change} data-visible={show}>{suffix}</span></span>
  </div>;
}
function Regular({p,b}:TimeFrame){
  const {id}=p;
  if(id==="dish")return <ScriptLines p={p}/>;
  if(id==="dishes"||id==="dishZh")return <Lines>
    <TextLine text="We need two dishes." focus={id==="dishZh"&&"dishes"}/>
    {id==="dishZh"&&<Forms word="dish" suffix="es"/>}
  </Lines>;
  if(id==="like"||id==="match")return <Lines>
    <Line>s · x · sh · ch　<span data-hold={id==="like"&&!b} className={s.change}>+ es</span></Line>
    <div className={s.forms} lang="en">
      {["box","glass"].map((word,i)=><ChangeRow key={word} start={word} stem={word} end="es" mark={id==="like"||i===1}
        show={id==="like"?b>0&&i===0:i===0||b>0}/>)}
    </div>
  </Lines>;
  if(id==="box"||id==="boxes"||id==="extra")return <Lines>
    <Line>{id==="box"?"box":<>We need two box<span data-emphasis={id==="extra"&&b>=1}>es</span>.</>}</Line>
    <span data-hold={id!=="extra"||b<2}><Forms word="box" suffix="es"/></span>
  </Lines>;
  return <Lines>
    <Line>{id==="start"?"bag":"one bag"}</Line>
    <Line hidden={id!=="bags"&&id!=="normal"}>two bag<span data-emphasis={id==="normal"&&b>0}>s</span></Line>
  </Lines>;
}

function ChangeRow({start,stem,end,show=true,mark=true}:{start:string;stem:string;end:string;show?:boolean;mark?:boolean}){
  return <><span>{start}</span><span data-hold={!show} aria-hidden="true">→</span>
    <span data-hold={!show}>{stem}<span className={s.change} data-mark={mark}>{end}</span></span></>;
}
function Endings({p,b}:TimeFrame){
  const {id}=p;
  if(id==="baby"||id==="babyLine")return <ScriptLines p={p}/>;
  if(id==="answer")return <Lines label="y 前是辅音字母 b"><div className={s.forms} lang="en"><ChangeRow start="baby" stem="bab" end="ies"/></div></Lines>;
  if(id==="berries")return <ScriptLines p={p}/>;
  const compare=id==="vowel"||id==="fruitZh";
  const first=id==="consonant";
  const previous=id==="fruit"&&b>=2||first&&b===0;
  const change=first&&b>=1;
  const keep=id==="vowel"&&b>=1;
  return <Lines>
    <div className={s.forms} lang="en">
      <span>ber<Part tone={previous&&"focus"}>r</Part><Part tone={(id==="fruit"&&b===1||change)&&"focus"}>y</Part></span>
      <span data-hold={!change&&!compare} aria-hidden="true">→</span>
      <span data-hold={!change&&!compare}>berr<span data-emphasis={change}>i</span><span data-visible={compare||b>1} data-mark={change} className={s.change}>es</span></span>
      <span data-hold={!compare||id==="fruitZh"&&!b}>t<Part tone={(id==="vowel"&&!keep)&&"focus"}>o</Part><span data-emphasis={keep}>y</span></span>
      <span data-hold={!keep} aria-hidden="true">→</span>
      <span data-hold={!keep}>toy<span className={s.change} data-visible={b>1}>s</span></span>
    </div>
    <span className={s.gloss}>{first&&b===1?"y 换成 i，还要加 es":previous||first?"辅音字母 + y":id==="vowel"?"元音字母 + y":"　"}</span>
  </Lines>;
}

function Irregular({p,b}:TimeFrame){
  const {id}=p;
  if(id==="are"||id==="areLine")return <ScriptLines p={p}/>;
  if(id==="why")return <Lines><TextLine text="The sheep are eating." focus="are" note="不止一只"/></Lines>;
  const sheep=["sheep","flock","flockMore","same"].includes(id);
  if(sheep)return <Lines label={id==="same"&&b?"单复数同形":"　"}>
    <Line>one <span data-emphasis={id==="same"}>sheep</span></Line>
    <Line hidden={id==="sheep"||id==="flock"}>three <span data-emphasis={id==="same"}>sheep</span></Line>
  </Lines>;
  const note=id==="irregular"&&b>0;
  return <Lines label={note?"不规则复数 · 一起记":"　"}>
    <Line>one <span data-emphasis={note}>child</span></Line>
    <Line hidden={id==="arrivals"||id==="one"}>Three <span data-emphasis={id==="irregular"}>children</span> are here.</Line>
  </Lines>;
}

function Spell({p,b}:TimeFrame){
  if(["recallStart","recall","play"].includes(p.id))return <ScriptLines p={p}/>;
  if(p.id==="recallZh")return <Lines><TextLine text="Two children are playing." focus="children"/></Lines>;
  const prompt=p.id==="prompt",sum=p.id==="sum";
  return <div className={s.forms} lang="en">
    <ChangeRow start="box" stem="two box" end="es" show={!prompt} mark={sum&&b===0}/>
    <ChangeRow start="toy" stem="two toy" end="s" show={!prompt} mark={sum&&b===1}/>
    <ChangeRow start="sheep" stem="two " end="sheep" show={!prompt} mark={sum&&b>=2}/>
  </div>;
}
export const pluralBoard=timeBoard({
  "0:normal":[4.45],"0:extra":[3.05,6.36],"0:like":[4.16],"0:match":[6.65],
  "1:fruit":[2.37,4.33],"1:consonant":[6.06,7.64],"1:fruitZh":[4.7],"1:vowel":[4.81,6.15],
  "2:irregular":[5.32],"2:same":[2.59],"3:sum":[1.95,5.58,8.16]
},[Regular,Endings,Irregular,Spell],{
  "0:extra":[[1,1],[2,2]],"0:match":[[1,2]],"1:consonant":[[1,1]],"2:irregular":[[1,2]],"3:sum":[[1,1],[2,2],[3,3]]
});
