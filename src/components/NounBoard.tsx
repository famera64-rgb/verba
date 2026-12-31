import {useId,type ReactNode} from "react";
import s from "./NounBoard.module.css";
import sheet from "./SubjectBoard.module.css";

function CityMap({compact,detail}:{compact:boolean;detail:boolean}){
  const id=useId();
  const edge="M54 37 126 18 194 37 266 18V156L194 175 126 156 54 175Z";
  return <svg className={s.art} viewBox="0 0 320 200" role="img" aria-label={detail?"一张标出城市街区的小地图":compact?"小地图":"一张地图"}>
    <defs><clipPath id={id}><path d={edge}/></clipPath></defs>
    <g className={s.fold} data-small={compact}>
      <path d={edge} transform="translate(0 4)" fill="#266248"/>
      <g clipPath={"url(#"+id+")"}>
        <path d={edge} fill="#fcf7e7"/>
        <path fill="#b8e3c4" d="M50 23H119L103 68 57 86ZM268 97 222 85 194 124 190 180 268 162Z"/>
        <path fill="none" stroke="#89cfda" strokeWidth="18" d="M40 152C110 132 80 76 158 95S195 55 280 40"/>
        <g className={s.streets} data-visible={detail}>
          <path stroke="#e6d4a6" strokeWidth="8" d="M48 97 128 71 194 89 276 68M65 142 130 123 194 141 272 118M85 20V177M156 20V172M229 17V168" fill="none"/>
          <path fill="none" stroke="#fffdf7" strokeWidth="5" d="M48 97 128 71 194 89 276 68M65 142 130 123 194 141 272 118M85 20V177M156 20V172M229 17V168"/>
        </g>
        <path fill="#206649" opacity=".13" d="M126 14H194V178H126Z"/>
        <path d="M126 14v150M194 26v150" stroke="#266248" opacity=".22" strokeWidth="1.5"/>
        <path d={edge} stroke="#27644e" strokeWidth="4" fill="none"/>
      </g>
      <path d="M69 116Q110 70 136 114T211 93" stroke="#197751" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="4 8" fill="none"/>
      <circle cx="69" cy="116" r="6" fill="#198858" stroke="white" strokeWidth="2"/>
      <g transform="translate(211 92)">
        <ellipse rx="11" ry="3.5" fill="#165b46" opacity=".18"/>
        <path d="M0 0Q-21-21-21-35a21 21 0 1 1 42 0Q21-21 0 0Z" fill="#168152" stroke="#13573d" strokeWidth="1.5"/>
        <circle cy="-35" r="8" fill="#fffcef"/>
      </g>
    </g>
  </svg>;
}

function SchoolPhoto({focus="none"}:{focus?:"photo"|"school"|"none"}){
  return <svg className={s.art} data-focus={focus} viewBox="0 0 320 200" role="img" aria-label="照片和画面中的学校">
    <g className={s.print}>
      <rect className={s.frame} x="43" y="9" width="234" height="181" rx="6" fill="#fffefb" stroke="#c6d6ce" strokeWidth="1.5"/>
      <g className={s.campus}>
        <g className={s.surroundings}>
          <rect x="56" y="22" width="208" height="141" rx="2" fill="#d8eee9"/>
          <circle cx="222" cy="49" r="15" fill="#ffda83"/>
          <path d="M70 60q-1-9 12-10 10-19 25 0 12-2 15 10Z" fill="white"/>
          <path d="M56 126Q94 109 164 122T264 118V163H56" fill="#8cc997"/>
          <path d="M150 129h20l21 34h-62Z" fill="#f5e3bc"/>
          {[79,241].map(x=><g key={x} transform={"translate("+x+" 0)"}>
            <ellipse cy="111" rx="15" ry="26" fill="#399666"/>
            <path d="M0 109v35m0-20 7-9" stroke="#236346" strokeWidth="3" strokeLinecap="round"/>
          </g>)}
        </g>
        <g className={s.building}>
          <rect x="95" y="89" width="130" height="48" fill="#ffecbf"/>
          <path d="M88 91l12-20h120l12 20Z" fill="#327a5b"/>
          <path d="M95 92h130v5H95Z" fill="#ead09a"/>
          {[103,120,190,207].map(x=><path key={x} d={"M"+x+" 101v11m0 6v11"} stroke="#497465" strokeWidth="9"/>)}
          <path d="M135 75l25-19 25 19v63h-50Z" fill="#fff7dc" stroke="#ddb871" strokeWidth="1.5"/>
          <path d="M160 57V32" stroke="#356249" strokeWidth="2.5"/>
          <path d="M161 32l20 6-20 6Z" fill="#dc8950"/>
          <path d="M129 78l31-24 31 24" fill="none" stroke="#15563e" strokeWidth="7" strokeLinejoin="round"/>
          <circle cx="160" cy="86" r="11" fill="white" stroke="#39705a" strokeWidth="2"/>
          <path d="M160 79v7l5 2" fill="none" stroke="#39705a" strokeWidth="2" strokeLinecap="round"/>
          <path d="M149 137v-20a11 11 0 0 1 22 0v20Z" fill="#225d45"/>
          <path d="M142 137h36" stroke="#c69255" strokeWidth="3"/>
        </g>
      </g>
    </g>
  </svg>;
}

function PhotoStage({focus,children}:{focus?:"photo"|"school";children:ReactNode}){
  return <div className={s.scene}>
    <SchoolPhoto focus={focus}/>
    <div className={s.comparison}>{children}</div>
  </div>;
}

// Keep the picture neutral and in the same position during both independent choices.
export function nounQuestionFrame(phase:number,input:ReactNode){
  if(phase!==1)return input;
  return <div className={sheet.sheet}>
    <PhotoStage>{input}</PhotoStage>
  </div>;
}

function MapStage({cue}:{cue:string}){
  const intro=cue==="invite",small=!intro&&cue!=="map"&&cue!=="mapZh";
  const city=small&&cue!=="small"&&cue!=="smallZh";
  const note=({mapZh:"一张地图",smallZh:"一张小地图",cityZh:"一张小小的城市地图",strip:"要借的还是地图",noun:"名词短语",head:"中心词 · 整组在说什么？"} as Record<string,string>)[cue];
  return <div className={s.scene}>
    {intro?<p lang="zh">每次多说一点，借的东西变了吗？</p>:<>
    <div className={s.reserve}><CityMap compact={small} detail={city}/></div>
    <p lang="en" className={s.mapLine} data-cue={cue}>
      a <span className={s.add} data-open={small} aria-hidden={!small}><span>small </span></span>
      <span className={s.core}>map</span>
      <span className={s.add} data-open={city} aria-hidden={!city}><span> of the city</span></span>
    </p>
    <div className={s.note}><span key={note}>{note}</span></div>
    </>}
  </div>;
}

function PhotoLesson({cue,lines}:{cue:string;lines:string[]}){
  const first=cue==="photoZh"||cue==="pairFirst",next=cue==="schoolZh"||cue==="pairNext";
  const paired=lines.length===2;
  return <PhotoStage focus={first?"photo":next?"school":undefined}>
    {lines.map((line,i)=>{
      if(cue==="album")return <p key={line} lang="zh">{line}</p>;
      const active=paired?(i===0?first:next):first||next;
      const [article,noun,...rest]=line.split(" ");
      return <p key={line} lang="en" className={s.photoLine} data-active={active} data-muted={paired&&!active}>
        {article} <span className={s.core}>{noun}</span> <span className={s.extra}>{rest.join(" ")}</span>
      </p>;
    })}
  </PhotoStage>;
}

export function NounBoard({phase,cue,lines}:{phase:number;cue:string;lines:string[]}){
  if(phase===0)return <MapStage cue={cue}/>;
  if(phase===1)return <PhotoLesson cue={cue} lines={lines}/>;
  if(cue==="enter"||cue==="recall")return <p lang="zh">{lines[0]}</p>;
  if(phase===2)return <div className={s.example} data-cue={cue}>
    <p lang="en"><span className={s.prefix}>I need </span>the <span className={s.core}>key</span><span className={s.tail} aria-hidden={cue==="keyShort"}><span> to the office</span></span>.</p>
    <div className={s.note}>{cue==="keyZh"?"先看需要的东西":cue==="keyShort"?"我需要钥匙。":cue==="restore"?"哪一把？办公室的钥匙。":""}</div>
  </div>;
  const note=({bagZh:"中心词 · 包",color:"什么颜色？红色",where:"在哪里？椅子上",end:"先找整组说的对象，再读前后补充的细节。"} as Record<string,string>)[cue];
  return <div className={s.example} data-cue={cue}>
    <p lang="en">the <span className={s.color}>red</span> <span className={s.core}>bag</span> <span className={s.extra}>on the chair</span></p>
    <div className={s.note}><span key={note}>{note}</span></div>
  </div>;
}
