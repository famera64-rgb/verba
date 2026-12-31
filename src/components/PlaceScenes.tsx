import {Mia,Room} from "./LessonDoor";
import {type StructureProps,useBoardMotion} from "./StructureBoard";
import s from "./RoleScenes.module.css";

export function Waiting(props:StructureProps){
  const {id}=props;
  const lift=id==="bag",drop=id==="where",placed=id==="need"||id==="two";
  const t=useBoardMotion(props,lift||drop,lift ? .16 : .49,lift?1.16:1.49);
  const up=lift?t:["put","putZh","action"].includes(id)||drop||placed?1:0;
  const down=drop?t:placed?1:0;
  const release=Math.max(0,(down-.66)/.34);
  const extension=up-release;
  const hand=103+31*extension;
  const y=110-26*extension+Math.min(1,down/.66)*16*(1-release);
  return <svg className={s.scene} viewBox="13 3 260 157" role="img"
    aria-label={down>=.66?"书包放在门边":up===0?"米娅在门边等候":"米娅拿着书包"}>
    <path d="M42 147H264" stroke="#99b7a9" strokeWidth="1.4"/>
    <ellipse cx="106" cy="148" rx="62" ry="4" fill="#284537" opacity=".1"/>
    <g transform="translate(64 0)"><Room open={0} wide={0}/></g>
    <Mia hand={hand} wristY={y} open={0}/>
    <g opacity={Math.min(1,up*2)} transform={"translate("+(103+31*up)+" "+(110-26*up+16*Math.min(1,down/.66))+")"}>
      <path d="M-6 8V4Q-6 -3 0 -1Q7 -2 7 6V8" stroke="#90562c" strokeWidth="3" fill="none"/>
      <path d="M-18 25Q-18 6 -6 6H6Q17 6 17 25V43Q17 47 12 47H-13Q-18 47 -18 43Z" fill="#ca7936"/>
      <path d="M-12 27Q-12 9 2 8Q17 8 17 25V42Q17 46 13 46H-8Q-12 46 -12 42Z" fill="#f2a84c"/>
      <rect x="-8" y="27" rx="4" width="21" height="15" fill="#ffdb86"/>
      <path d="M-6 31H11M-5 32V35" fill="none" stroke="#ae6c33" strokeWidth="1.4"/>
    </g>
    <circle cx={hand} cy={y-1} r="4.5" fill="#ffc58e"/>
  </svg>;
}

export function Kitchen(props:StructureProps){
  const {id}=props;
  const scene=id==="scene",landing=id==="shelf";
  const t=useBoardMotion(props,landing,.73,1.42);
  return <svg className={s.scene} viewBox="0 0 260 165" role="img" aria-label={t===1?"杯子放在厨房的架子上":"厨房和杯子"}>
    <rect x="21" y="8" width="218" height="148" rx="10" fill="#eff4ee" stroke={scene?"#53a37a":"#d7e6dc"} strokeWidth="2"/>
    <path d="M22 84H238M22 102H238M44 66V117M65 66V117M86 66V117M107 66V117M128 66V117M149 66V117M170 66V117M191 66V117M212 66V117" stroke="#dbe9dd"/>
    <rect x="41" y="30" width="61" height="47" rx="3" fill="#a4cbb7"/>
    <path d="M71 31V76M65 52V58M78 52V58" fill="none" stroke="#4b836a" strokeLinecap="round" strokeWidth="2"/>
    <path d="M22 116H238V145Q238 155 228 155H32Q22 155 22 145Z" fill="#9abfa9"/>
    <path d="M22 116H238M91 120V154M163 120V154M52 129H66M116 129H133M188 129H202" stroke="#528568" strokeWidth="3" strokeLinecap="round"/>
    <path d="M45 116V99Q45 89 53 89Q61 89 61 98" stroke="#6f9685" fill="none" strokeWidth="4"/>
    <rect x="126" y="58" width="96" height="7" rx="2" fill="#ae7950"/>
    <path d="M137 65V71M211 65V71" stroke="#b6865f" strokeWidth="5" strokeLinecap="round"/>
    <rect x="194" y="34" width="16" height="24" rx="3" fill="#fece76"/>
    <path d="M194 34H210" stroke="#865c38" strokeWidth="4" strokeLinecap="round"/>
    <g transform={"translate("+(87+t*59)+" "+(114-56*t-35*4*t*(1-t))+" )"}>
      <path d="M23 -19H29C40 -19 36 -5 24 -5" stroke="#c47635" strokeWidth="4" fill="none"/>
      <path d="M0 -24H26L24 -5Q23 0 17 0H8Q3 0 2 -5Z" fill="#dd8745"/>
      <path d="M0 -22H26" stroke="#f9b976" strokeWidth="3.5"/>
      <circle cx="13" cy="-12" r="4" fill="#fff1cf"/>
    </g>
  </svg>;
}

function Book({color}:{color:string}){
  return <g>
    <path d="M-23 -31L-12 -46H31L20 -31Z" fill={color}/>
    <path d="M-23 -31H20L31 -46V-34L20 -19H-23Q-31 -25 -23 -31Z" fill={color}/>
    <path d="M-23 -29H20L30 -42V-35L20 -21H-23Q-28 -25 -23 -29Z" fill="#fff9e3"/>
    <path d="M20 -29L30 -42V-35L20 -21Z" fill="#e6d5b4"/>
    <path d="M-16 -27H14M-8 -24H17" stroke="#e2d5b2" strokeWidth="1"/>
    <path d="M-6 -26V-12L-1 -16 3 -12V-26Z" fill="#e4a14c"/>
    <path d="M-9 -40H19" stroke="#f9f5dc" strokeWidth="3"/>
  </g>;
}

function PencilBox(){
  return <g transform="translate(146 94)">
    {[-18,-7,7,17].map((a,i)=><g key={a} transform={"translate("+(i*11-18)+" 0) rotate("+a+")"}>
      <path d="M-4 0V-62L0 -73 4 -62V0Z" fill="#e3bb86"/>
      <path d="M-4 -62H4V0H-4Z" fill={["#d7814a","#568da7","#559170","#e7ae47"][i]}/>
      <path d="M-1.8 -68L0 -73 1.8 -68Z" fill="#2d4134"/>
    </g>)}
    <path d="M-35 -33L-25 -44H35L25 -33Z" fill="#477f62"/>
    <rect x="-35" y="-33" width="60" height="35" rx="2" fill="#85bca2"/>
    <path d="M25 -33L35 -44V-10L25 2Z" fill="#548b74"/>
    <rect x="-20" y="-22" width="30" height="11" rx="2" fill="#f4ebd6"/>
  </g>;
}

// The first book stays fixed. A second object only enters when the count changes.
export function Desk({props,kind}:{props:StructureProps;kind:"one"|"two"|"pencils"}){
  const adding=props.id==="add";
  const t=useBoardMotion(props,adding,.27,1.12);
  const second=adding?t:Number(kind==="two");
  return <svg className={s.scene} viewBox="0 0 288 162" role="img"
    aria-label={kind==="pencils"?"桌上有一盒铅笔":second>.5?"桌上有两本书":"桌上有一本书"}>
    <path d="M15 152H273" stroke="#adc6b9" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M78 82V144M240 82V144" stroke="#9d815d" strokeWidth="11"/>
    <rect x="51" y="108" width="175" height="19" fill="#d8b581"/>
    <path d="M55 109V151M222 109V151" stroke="#c9a274" strokeWidth="12"/>
    <path d="M33 110H240L259 77H52Z" fill="#f1dbb2"/>
    <path d="M33 110H240V118H33Z" fill="#e1ba83"/>
    <path d="M240 110L259 77V85L240 118Z" fill="#b8905d"/>
    {kind==="pencils"?<PencilBox/>:<g transform="translate(102 115)">
      <Book color="#398564"/>
      <g transform={"translate(80 "+(-47*(1-second))+")"} opacity={Math.min(1,second*2.1)}>
        <Book color="#527da1"/>
      </g>
    </g>}
  </svg>;
}

function Dog({coat}:{coat:string}){
  return <g>
    <path d="M22 62Q-1 53 10 36Q11 47 29 47" stroke={coat} fill={coat} strokeWidth="5" strokeLinejoin="round"/>
    <path d="M13 55Q11 42 33 43L52 41 56 18 81 22 77 58Q73 67 68 68V84H57V67H32V84H19V64Z" fill={coat}/>
    <path d="M51 29Q52 13 72 13Q89 13 90 30L100 31Q104 44 83 45H66Q52 43 51 29" fill={coat}/>
    <path d="M60 14Q58 40 45 41Q32 16 60 14" fill="#6c4b34"/>
    <path d="M89 34Q69 34 72 47L93 45Q101 42 100 32Z" fill="#fff0cd"/>
    <path d="M50 41L79 48" stroke="#3e916d" strokeWidth="6" strokeLinecap="round"/>
    <circle cx="81" cy="27" r="2.8" fill="#23372e"/>
    <ellipse cx="99" cy="32" rx="4.5" ry="3.6" fill="#23372e"/>
  </g>;
}

export function Garden(){
  return <svg className={s.scene} viewBox="0 0 292 123" role="img" aria-label="花园里的两只小狗">
    <path d="M17 96Q1 68 32 66Q32 34 63 60Q114 82 161 69Q209 68 250 45Q283 46 271 79Q293 81 269 96Z" fill="#d2e8d9"/>
    <ellipse cx="145" cy="99" rx="133" ry="7" fill="#a3c3a9"/>
    <g transform="translate(44 16)"><Dog coat="#d99e60"/></g>
    <g transform="translate(247 25) scale(-.88 .88)"><Dog coat="#977354"/></g>
  </svg>;
}
