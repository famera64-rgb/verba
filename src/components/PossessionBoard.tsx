import {Line,Part,useBoardMotion} from "./StructureBoard";
import {timeBoard,Lines,ScriptLines,TextLine,type TimeFrame} from "./TimeBoard";
import {StillLife,Served,Bag} from "./NounScenes";
import s from "./FifthBoard.module.css";

function Owners({people=1,bags=1}:{people?:number;bags?:number}){
  return <StillLife label={(people>1?"两个女孩":"一个女孩")+"，"+(bags>1?"两个包":"一个包")}>
    <g transform="translate(-65 -8) scale(.82)">
      <Served count={people} spread={49}>
        <path d="M-21-3v-9c0-24 42-24 42 0v9Z" fill="#51aa83"/>
        <circle fill="#18684e" cy="-49" r="15"/>
        <path d="M8-59q16-5 17 18-12 0-17-18" fill="#18684e"/>
      </Served>
    </g>
    <path d="M-13-33H13" stroke="var(--muted)" strokeDasharray="1 5" strokeWidth="2"/>
    <g transform="translate(66 -3) scale(.78)"><Served count={bags} spread={64}><Bag tone="sand"/></Served></g>
  </StillLife>;
}

function Name({p,b}:TimeFrame){
  const {id}=p;
  if(id==="boy")return <ScriptLines p={p}/>;
  if(id==="hat"||id==="hatZh")return <Lines><TextLine text="This is the boy’s hat." focus={id==="hatZh"&&"’s"}/></Lines>;
  const girl=id==="one"||id==="girl"||id==="girlZh";
  const build=id==="belong";
  return <div className={s.figure}>
    {girl?<Owners/>:<StillLife label="长椅上米娅的包">
      <Bag tone="sand"/><rect x="-21" y="-38" width="33" height="21" rx="3" fill="#fff9ed"/>
      <text fill="#66401b" x="-4" y="-23" textAnchor="middle" fontSize="14" fontFamily="var(--font-reading)">Mia</text>
    </StillLife>}
    <div className={s.sentence} lang="en" data-hold={id==="lost"||id==="one"}>
      {girl?"the ":id==="possessive"?"":"This is "}
      <Part tone={id==="possessive"?"focus":false}>
        <span data-emphasis={build&&b===1||id==="girlZh"&&b===0}>{girl?"girl":"Mia"}</span><span className={s.change}
          data-mark={build&&(b===2||b===3)||id==="girlZh"&&b===1}>’<span data-light={build&&b===2}>s</span></span>
      </Part>{" "}<span data-emphasis={build&&b===4}>bag</span>{!girl&&id!=="possessive"?"." :""}
    </div>
    <div className={s.gloss}>{id==="lost"?"这是谁的包？":id==="possessive"?"名词所有格":girl?"一个女孩 · 一个包":"　"}</div>
  </div>;
}

function NumberOfOwners({p,b}:TimeFrame){
  const {id}=p;
  const owner=useBoardMotion(p,id==="change",3.71,.83);
  const extra=useBoardMotion(p,id==="bags",3.24,.86);
  if(id==="boys")return <ScriptLines p={p}/>;
  if(id==="tent"||id==="tentZh")return <Lines>
    <TextLine text="The boys’ tent." focus={id==="tentZh"&&(b===2?"tent":b===1?"’":"boys")}/>
  </Lines>;
  const several=id==="bags"||id==="two"||id==="owned";
  const before=id==="change"||id==="bags";
  const compare=id==="same"||id==="owned";
  const people=several?1:id==="change"?1+owner:2;
  const bags=several?id==="bags"?1+extra:2:1;
  const writing=id==="plural";
  return <div className={s.figure}>
    <Owners people={people} bags={bags}/>
    <div className={s.gloss}>{id==="same"&&b===1?"听起来一样":id==="same"&&b===2?"写时先数主人":people>1?"几个女孩共用一个包":bags>1?"一个女孩带了两个包":"一个女孩的一个包"}</div>
    <div lang="en" className={s.sentence} data-hold={!compare}>the girl<span data-emphasis={id==="same"&&b>0}>’s</span> bag</div>
    <div lang="en" className={s.sentence} data-hold={before}>
      <span data-hold={writing&&b<2}>the </span>girl{several?<span data-emphasis={id==="owned"&&b>=1}>’s</span>:
        <><span className={s.change} data-mark={writing&&b===1||id==="same"&&b>0}>s</span><span className={s.change}
          data-visible={!writing||b>=2} data-mark={writing&&b>=2||id==="same"&&b>0}>’</span></>}<span data-hold={writing&&b<2}> bag</span>{several&&<span className={s.change}
          data-mark={id==="owned"&&b===0}>s</span>}
    </div>
  </div>;
}

function Irregular({p,b}:TimeFrame){
  const {id}=p;
  if(["owners","children","coats"].includes(id))return <ScriptLines p={p}/>;
  if(id==="men"||id==="menRead")return <Lines>
    <Line>m<Part tone={id==="menRead"&&!b&&"focus"}>a</Part>n</Line>
    <Line>m<Part tone={id==="menRead"&&!!b&&"focus"}>e</Part>n</Line>
  </Lines>;
  if(id==="coatsLine"||id==="coatsZh")return <Line>These are the <Part tone={id==="coatsZh"&&b===1&&"focus"}>men</Part><Part tone={b===2&&"focus"}>’s</Part> coats.</Line>;
  if(id==="irregular")return <Lines>
    <Line>child　→　childre<span data-emphasis={b>0}>n</span></Line>
    <Line hidden={!b}>girl　→　girl<span data-emphasis>s</span></Line>
  </Lines>;
  if(id==="add")return <Lines label={b?"先保留复数，再表示所属":"复数不以 s 结尾"}>
    <Line>childre<span data-emphasis={!b}>n</span><span className={s.change} data-visible={b>=2}>’s</span><span data-hold={b<2}> toys</span></Line>
  </Lines>;
  return <Lines><TextLine text="These are the children’s toys." focus={id==="toysZh"&&(b?"’s":"children")}/></Lines>;
}

function Whole({p:{id},b}:TimeFrame){
  if(id==="pocket"||id==="bottom"||id==="part")return <div className={s.figure}>
    <StillLife label="包的底部"><Bag/>
      <path data-hold={id==="part"&&b===2} d="M-30-2H20L30-8" stroke="var(--green)" strokeWidth="3.7"/>
    </StillLife>
    <div className={s.sentence} lang="en">
      {id==="pocket"?<span lang="zh">包的底部</span>:id==="bottom"?"The key is at the bottom of the bag.":
        <>the <Part tone={b===0&&"focus"}>bottom</Part>{" "}<Part tone={b===1&&"focus"}>of</Part> the <Part tone={b===2&&"focus"}>bag</Part></>}
    </div>
  </div>;
  const both=id==="also"||id==="boundary"||id==="link"&&b>0;
  return <Lines label={id==="boundary"&&b?"两句都在问校名":"　"}>
    <TextLine text={id==="relation"?"the name of the school":"What’s the name of the school?"}
      focus={id==="link"&&!b?"of":id==="boundary"&&b>0&&"the name of the school"}/>
    <TextLine text="What’s the school’s name?" hidden={!both}
      focus={id==="link"&&b>0?"’s":id==="boundary"&&b>0&&"the school’s name"}/>
  </Lines>;
}

function Check({p:{id},b}:TimeFrame){
  if(id==="sum")return <Lines compact label={["看名词的结尾","复数已用 s 结尾","复数末尾没有 s","部分和整体"][b]}>
    <TextLine text="the girls’ bag" focus={b===1&&"girls’"}/>
    <TextLine text="the children’s toys" focus={b===2&&"children’s"}/>
    <TextLine text="the bottom of the bag" hidden={b<3} focus={b===3&&"of"}/>
  </Lines>;
  const showing=id==="compare";
  return <Lines compact label={!showing&&b?"想一想撇号的位置":"　"}>
    <Line>{showing?<>the girl<span data-emphasis={!b}>’s</span> bag</>:<span className={s.gloss}>一个女孩 · 一个包</span>}</Line>
    <Line hidden={showing&&!b}>{showing?<>the girls<span data-emphasis>’</span> bag</>:<span className={s.gloss}>几个女孩 · 一个包</span>}</Line>
  </Lines>;
}

export const possessionBoard=timeBoard({
  "0:belong":[1.45,3.34,5.28,6.78],"0:girlZh":[3.8],
  "1:plural":[2.01,5.98],"1:same":[2.28,9.54],"1:owned":[4.38],"1:tentZh":[4.23,6.65],
  "2:irregular":[2.36],"2:add":[3.22,6.09],"2:toysZh":[4.31],"2:menRead":[1.04],"2:coatsZh":[2.25,6.54],
  "3:part":[6.84,8.48],"3:link":[4.95],"3:boundary":[4.52],
  "4:prompt":[5.36],"4:compare":[3.7],"4:sum":[3.42,6.67,10.18]
},[Name,NumberOfOwners,Irregular,Whole,Check],{
  "0:belong":[[1,1],[4,2]],"1:same":[[1,1],[2,3]],"2:coatsZh":[[1,1],[2,2]],"3:part":[[1,2]],"3:boundary":[[1,2]],
  "4:prompt":[[1,2]],"4:sum":[[1,1],[2,2],[3,3]]
});
