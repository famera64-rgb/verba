import type {Lesson,Question} from "./content";
import {selections} from "./relative";
import {positionOptions} from "./selection";
import {practiceSelection,second,secondUnits,secondPairs} from "./second";
import {exercises,type SecondUnit} from "./second-tasks";

function lessonFor(id:SecondUnit,previous=false):Lesson{
  const {title,goal,topics}=second[id];
  const rows=exercises[id].slice();
  if(previous&&id==="A02")rows[0]={prompt:"他读书比较慢。选词补全这句话。",sentence:"He is a ___ reader.",options:["slow","slowly"],answer:"slow",
    hint:"空格后面说的是哪种人？",why:"他读书比较慢。这里说他是怎样的读者，用形容词 slow。"};
  const questions=rows.map((q,i):Question=>{
    const selection=practiceSelection[id]?.[i];
    const pair=previous?undefined:secondPairs[id]?.[i];
    const options=q.options??(selection?positionOptions(q.sentence,"word",selection):selections("word",q.sentence));
    const choices=pair?pair.choices.flatMap(first=>options.map(last=>first+" / "+last)):options;
    const answer=choices.indexOf(q.answer);
    if(answer<0||new Set(choices).size!==choices.length||pair&&(!q.answer.startsWith(pair.correct+" / ")||q.sentence.split("___").length!==3))throw Error("请检查题目 "+q.prompt);
    return [q.prompt,q.sentence,choices,answer,q.hint,q.why,q.options?"choice":"word"];
  });
  if(topics.length!==questions.length)throw Error("请核对课后回看 "+id);
  return {id,title,goal,version:id==="A02"&&!previous?2:1,unit:"互动课堂",questions,intro:4,practice:questions.length,rule:"",examples:[]};
}
export const secondLessons=secondUnits.map(id=>lessonFor(id));
export const priorSecond=[{lesson:lessonFor("A02",true),changed:0}];
