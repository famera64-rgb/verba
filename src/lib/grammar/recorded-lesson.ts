import type {Lesson,Question} from "./content";
import type {PairStep} from "./practice";
import {selections} from "./relative";
import {positionOptions,type WordTask} from "./selection";

export type Exercise={
  prompt:string;sentence:string;kind?:"span"|"order";pieces?:string[];echo?:string;reading?:string;options?:string[];answer:string;hint:string;why:string;
};

// Freeze answer order with the lesson version. Only option indices go into student records.
export function recordedLesson(id:string,version:number,lesson:{title:string;goal:string;steps:number},
  rows:Exercise[],selection?:Record<number,WordTask>,pairs?:Record<number,PairStep>):Lesson{
  const {title,goal,steps:intro}=lesson;
  const questions=rows.map((q,i):Question=>{
    const task=selection?.[i];
    const pair=pairs?.[i];
    const kind=q.kind??"word";
    // Orders are short and unambiguous. The stored choice is a permutation
    // index, so keep the source order frozen with the lesson version.
    if(kind==="order"&&(pair||task||q.options||!q.pieces||q.pieces.length<2||q.pieces.length>4||
      new Set(q.pieces).size!==q.pieces.length||q.pieces.some(piece=>!piece.trim())))
      throw Error("检查组句词块 "+q.prompt);
    const options=q.options??(kind==="order"?selections(kind,q.sentence,q.pieces):
      task?positionOptions(q.sentence,kind,task):selections(kind,q.sentence));
    const choices=pair?pair.choices.flatMap(first=>options.map(last=>first+" / "+last)):options;
    const answer=choices.indexOf(q.answer);
    if(answer<0||new Set(choices).size!==choices.length||pair&&(!q.answer.startsWith(pair.correct+" / ")||q.sentence.split("___").length!==3))throw Error("请检查题目 "+q.prompt);
    const question:Question=[q.prompt,q.sentence,choices,answer,q.hint,q.why,q.options?"choice":kind];
    if(kind==="order")question[7]=q.pieces;
    return question;
  });
  return {id,title,goal,version,unit:"互动课堂",questions,intro,practice:questions.length,rule:"",examples:[]};
}
