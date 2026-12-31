import {Part,useBoardMotion} from "./StructureBoard";
import {Lines,ScriptLines,TextLine,timeBoard,type TimeFrame} from "./TimeBoard";
import {Scene} from "./PronounScenes";
import {Students} from "./PronounRange";
import s from "./SixthBoard.module.css";

const all=[1,1,1];
function Each({p,b}:TimeFrame){
  const {id}=p;
  const mia=useBoardMotion(p,id==="one",1.88,.87);
  const ben=useBoardMotion(p,id==="one",3.02,.87);
  const leo=useBoardMotion(p,id==="one",4.18,.87);
  if(id==="noun")return <ScriptLines p={p}/>;
  if(id==="ticket"||id==="ticketZh")return <Lines><TextLine text="Every child gets a ticket."
    focus={id==="ticketZh"&&b>0&&"child"} note="单数"/></Lines>;
  const compare=id==="cover";
  const second=id==="every"||compare||id==="single";
  const group=id==="every"||compare&&b!==1||id==="single"&&b===1;
  const focus=id==="one"&&b>=1&&b<=3?b-1:compare&&b===1?0:-1;
  return <Scene>
    <Students focus={focus} group={group} progress={second?all:[mia,ben,leo]}/>
    {["Each","Every"].map((word,i)=><div key={word} lang="en" data-show={id!=="desk"&&(!i||second)}>
      <Part tone={compare&&b===i+1&&"focus"}>{word}</Part>{" "}
      <Part tone={id==="single"&&b===2&&"focus"}>student</Part>{" "}
      <Part tone={id==="single"&&b===3&&"focus"}>gets</Part> a card.
    </div>)}
  </Scene>;
}

function Members({p,b}:TimeFrame){
  const {id}=p;
  if(id==="ofThem")return <ScriptLines p={p}/>;
  if(id==="us"||id==="usZh")return <Lines>
    <TextLine text="Each of us has a ticket." focus={id==="usZh"&&b>0&&"Each of us"}/>
  </Lines>;
  const whole=id==="group";
  const compare=id==="everyOne"||id==="oneWord";
  return <Scene>
    <Students group={whole||id==="inside"&&b===1} focus={id==="inside"&&b===2?1:-1} progress={all}/>
    <div lang="en">{whole?<>the students <span data-show={b>0}>→ them</span></>:
      <><Part tone={id==="inside"&&b===2&&"focus"}>Each</Part> of <Part tone={id==="inside"&&b===1&&"focus"}>them</Part> gets a card.</>}</div>
    <div lang="en" data-show={compare}>Every <Part tone={id==="oneWord"&&b>0&&"focus"}>one</Part> of them gets a card.</div>
  </Scene>;
}

function Group({p,b}:TimeFrame){
  const {id}=p;
  const leave=useBoardMotion(p,id==="mapZh",3.48,1.8);
  const both=id==="both"||id==="bothZh";
  const map=id==="map"||id==="mapZh"||both||id==="send";
  return <Scene>
    <Students group={id!=="send"&&(id!=="look"||b>0)} map={map} leaving={both?1:leave} progress={id==="send"?undefined:all}/>
    <div lang="en" data-show={id!=="look"}>
      {both?<><Part tone={id==="bothZh"&&b>0&&"focus"}>Both</Part> students have a map.</>:<>
        <Part tone={id==="allZh"&&b===1&&"focus"}>All</Part> three <Part tone={id==="allZh"&&b===2&&"focus"}>students</Part>{" "}
        {map?"need a map.":<><Part tone={id==="allZh"&&b===3&&"focus"}>have</Part> a card.</>}
      </>}
    </div>
  </Scene>;
}

function Count({b}:TimeFrame){
  return <Scene>
    <div lang="en" data-lit={b===0}>each student · every student</div>
    <div lang="en" data-show={b>0}>each of us · every <span data-lit={b===1}>one</span> of us</div>
    <div lang="en" data-show={b>=2}><span data-lit={b===2}>all three students</span><span data-show={b>=3}> · <span data-lit>both students</span></span></div>
    <span className={s.note}>{["直接接单数可数名词","指定一组里的每一位","三位全都包括","两位都包括"][b]}</span>
  </Scene>;
}

export const eachBoard=timeBoard({
  "0:one":[1.9,3.15,4.46,5.51],"0:cover":[4.66,7.87],"0:single":[1.76,4.97,6.88],"0:ticketZh":[2.94],
  "1:group":[1.98],"1:inside":[1.83,5.04],"1:oneWord":[2,5.8],"1:usZh":[1.81],
  "2:look":[4.3],"2:allZh":[1.93,4.82,7.7],"2:mapZh":[3.24],"2:bothZh":[1.66],
  "3:sum":[4.73,8.65,12.5]
},[Each,Members,Group,Count],{
  "0:one":[[4,2]],"0:cover":[[1,2]],"0:single":[[1,1]],"1:inside":[[2,2]],"1:oneWord":[[1,1],[2,2]],
  "2:allZh":[[2,2]],"2:mapZh":[[1,2]],"3:sum":[[1,1],[2,2],[3,3]]
});
