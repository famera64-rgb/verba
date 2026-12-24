import {type CSSProperties} from "react";
import s from "./ClauseGuided.module.css";

export const successMs=1700;

export default function ClauseSuccess(){
  return <span className={s.success} style={{"--confirmation":successMs+"ms"} as CSSProperties}>
    <svg viewBox="0 0 28 24" width="27" height="24" aria-hidden="true">
      <path d="M3 12.5 Q6.5 15 10 20 Q16 11 25 4" pathLength="1" fill="none"
        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
    <span>答对了</span>
  </span>;
}
