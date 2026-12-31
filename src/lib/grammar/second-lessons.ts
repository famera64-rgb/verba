import type {Lesson} from "./content";
import {recordedLesson} from "./recorded-lesson";
import {practiceSelection,second,secondUnits,secondPairs} from "./second";
import {exercises,type SecondUnit} from "./second-tasks";

function lessonFor(id:SecondUnit,previous=false):Lesson{
  const lesson=second[id];
  // A06 v2 inserts two demonstrations and appends two tasks. The original six
  // answer keys and option order are unchanged.
  const oldForms=previous&&id==="A06";
  const rows=exercises[id].slice(0,oldForms?6:undefined);
  if(previous&&id==="A02")rows[0]={prompt:"他读书比较慢。选词补全这句话。",sentence:"He is a ___ reader.",options:["slow","slowly"],answer:"slow",
    hint:"空格后面说的是哪种人？",why:"他读书比较慢。这里说他是怎样的读者，用形容词 slow。"};
  if(!previous&&lesson.topics.length!==rows.length)throw Error("请核对课后回看 "+id);
  const version=(id==="A02"||id==="A06")&&!previous?2:1;
  return recordedLesson(id,version,oldForms?{...lesson,steps:5}:lesson,rows,practiceSelection[id],previous?undefined:secondPairs[id]);
}
export const secondLessons=secondUnits.map(id=>lessonFor(id));
export const priorVerbForms=lessonFor("A06",true);
export const priorSecond=[{lesson:lessonFor("A02",true),changed:0}];
