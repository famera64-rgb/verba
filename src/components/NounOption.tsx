import s from "./ClauseGuided.module.css";

export type NounSelection={value:string;choose:(word:string)=>void;locked:boolean};

export function NounOption({word,selection}:{word:string;selection?:NounSelection}){
  if(!selection)return word;
  return <button className={s.option} disabled={selection.locked} aria-pressed={word===selection.value}
    onClick={()=>selection.choose(word)}>{word}</button>;
}
