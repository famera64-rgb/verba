import {useBoardMotion,type StructureProps} from "./StructureBoard";
import s from "./TimeBoard.module.css";

export function Bag({p}:{p:StructureProps}){
  const lift=useBoardMotion(p,p.id==="station",1.56,1.1);
  const arrive=p.id==="station"?lift:1;
  return <svg className={s.scene} viewBox="0 0 360 99" role="img" aria-label="旅行前，朋友拎来了一只大包">
    <ellipse cx={226-46*arrive} cy="89" rx="70" ry="5" fill="#315c4c" opacity={arrive*.15}/>
    <g transform={"translate("+(46-46*arrive)+" "+(-14+14*arrive)+") rotate("+(1-arrive)*7+" 180 48)"} opacity={arrive}>
      <path d="M162 35q0-29 15-29h8q14 0 14 29" fill="none" stroke="#214c3d" strokeWidth="6"/>
      <path d="M135 29q-9 0-12 13l-6 34q-1 11 12 11h102q13 0 12-11l-7-34q-2-12-16-13Z" fill="#387b60"/>
      <path d="M134 29q-6 0-9 13l-8 33q-2 12 11 12h93l-4-41q-2-17-15-17Z" fill="#51a177"/>
      <path d="M125 42h88" stroke="#255941" strokeWidth="2.3"/>
      <path d="M147 30l-4 55m49-55 4 55" stroke="#235541" strokeWidth="9"/>
      <path d="M144 42v7m56-28 11 24" stroke="#f0d299" strokeWidth="2"/>
      <g transform="rotate(-18 211 45)">
        <rect x="201" y="40" width="20" height="27" fill="#f9d484" rx="3"/>
        <path d="M206 52h10m-10 4h7" stroke="#9f6838" strokeLinecap="round" strokeWidth="1.8"/>
        <circle cx="211" cy="44" r="1.7" fill="#886439"/>
      </g>
    </g>
  </svg>;
}

export function Forecast({p}:{p:StructureProps}){
  const near=useBoardMotion(p,p.id==="look",.83,2.48);
  const clouds=["cloud","sign","both"].includes(p.id)?1:near;
  return <svg className={s.scene} viewBox="0 0 360 110" role="img" aria-label={clouds>.5?"乌云正飘来，雨还没有落下来":"出门前看看天空"}>
    <circle cx="190" cy="43" r="22" fill="#f0be55" opacity={1-.81*clouds}/>
    <path d="M49 91q62-42 116-4 55-29 133 5Z" fill="#cce7d4"/>
    <path d="M44 91h265" stroke="#6d9a85" strokeLinecap="round" strokeWidth="2"/>
    <path d="M183 90V71h24v19" fill="#f8d999"/>
    <path d="M178 73l17-16 18 16Z" fill="#32755b"/>
    <path d="M166 90V69m-8-2q7-39 16 0q0 8-8 8t-8-8" fill="#438862" stroke="#317251" strokeWidth="2"/>
    <g transform={"translate("+(127*clouds-126)+" 0)"} opacity={clouds}>
      <path d="M131 39c-19-2-11-28 8-23 8-19 35-18 41 1 16-2 23 21 6 22Z" fill="#789797"/>
      <path d="M178 58c-23 0-22-32 4-32 8-23 42-22 49 1 24-3 31 29 8 31Z" fill="#395b60"/>
    </g>
  </svg>;
}
