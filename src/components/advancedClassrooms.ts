import {advancedChapters,type AdvancedName} from "@/lib/grammar/advanced-index";
import {classrooms,validateClassroom,type Classroom} from "./grammarClassrooms";
import {makeChapter} from "./AdvancedBoard";

// Explicit chapter boundaries keep other recordings and their cue sheets out of the directory.
const loaders:Record<AdvancedName,()=>Promise<Classroom[]>>={
  eleventh:async()=>{
    const [unit,tracks]=await Promise.all([import("@/lib/grammar/eleventh"),import("@/lib/grammar/eleventh-guided.json")]);
    return makeChapter(11,"eleventh",unit.eleventhLessons,unit.eleventhPractice,tracks.default,unit.eleventhArt);
  },
  twelfth:async()=>{
    const [unit,tracks]=await Promise.all([import("@/lib/grammar/twelfth"),import("@/lib/grammar/twelfth-guided.json")]);
    return makeChapter(12,"twelfth",unit.twelfthLessons,unit.twelfthPractice,tracks.default,unit.twelfthArt);
  },
  thirteenth:async()=>{
    const [unit,tracks]=await Promise.all([import("@/lib/grammar/thirteenth"),import("@/lib/grammar/thirteenth-guided.json")]);
    return makeChapter(13,"thirteenth",unit.thirteenthLessons,unit.thirteenthPractice,tracks.default,unit.thirteenthArt);
  },
  fourteenth:async()=>{
    const [unit,tracks]=await Promise.all([import("@/lib/grammar/fourteenth"),import("@/lib/grammar/fourteenth-guided.json")]);
    return makeChapter(14,"fourteenth",unit.fourteenthLessons,unit.fourteenthPractice,tracks.default,unit.fourteenthArt);
  },
  fifteenth:async()=>{
    const [unit,tracks]=await Promise.all([import("@/lib/grammar/fifteenth"),import("@/lib/grammar/fifteenth-guided.json")]);
    return makeChapter(15,"fifteenth",unit.fifteenthLessons,unit.fifteenthPractice,tracks.default,unit.fifteenthArt);
  },
  sixteenth:async()=>{
    const [unit,tracks]=await Promise.all([import("@/lib/grammar/sixteenth"),import("@/lib/grammar/sixteenth-guided.json")]);
    return makeChapter(16,"sixteenth",unit.sixteenthLessons,unit.sixteenthPractice,tracks.default,unit.sixteenthArt);
  },
  seventeenth:async()=>{
    const [unit,tracks]=await Promise.all([import("@/lib/grammar/seventeenth"),import("@/lib/grammar/seventeenth-guided.json")]);
    return makeChapter(17,"seventeenth",unit.seventeenthLessons,unit.seventeenthPractice,tracks.default,unit.seventeenthArt);
  },
  eighteenth:async()=>{
    const [unit,tracks]=await Promise.all([import("@/lib/grammar/eighteenth"),import("@/lib/grammar/eighteenth-guided.json")]);
    return makeChapter(18,"eighteenth",unit.eighteenthLessons,unit.eighteenthPractice,tracks.default,unit.eighteenthArt);
  },
  nineteenth:async()=>{
    const [unit,tracks]=await Promise.all([import("@/lib/grammar/nineteenth"),import("@/lib/grammar/nineteenth-guided.json")]);
    return makeChapter(19,"nineteenth",unit.nineteenthLessons,unit.nineteenthPractice,tracks.default,unit.nineteenthArt);
  },
  twentieth:async()=>{
    const [unit,tracks,{ExpressionBoard}]=await Promise.all([import("@/lib/grammar/twentieth"),import("@/lib/grammar/twentieth-guided.json"),import("./ExpressionBoard")]);
    return makeChapter(20,"twentieth",unit.twentiethLessons,unit.twentiethPractice,tracks.default,unit.twentiethArt,ExpressionBoard);
  },
  twentyfirst:async()=>{
    const [unit,tracks,{ExpressionBoard}]=await Promise.all([import("@/lib/grammar/twentyfirst"),import("@/lib/grammar/twentyfirst-guided.json"),import("./ExpressionBoard")]);
    return makeChapter(21,"twentyfirst",unit.twentyfirstLessons,unit.twentyfirstPractice,tracks.default,unit.twentyfirstArt,ExpressionBoard);
  },
  twentysecond:async()=>{
    const [unit,tracks,{ExpressionBoard}]=await Promise.all([import("@/lib/grammar/twentysecond"),import("@/lib/grammar/twentysecond-guided.json"),import("./ExpressionBoard")]);
    return makeChapter(22,"twentysecond",unit.twentysecondLessons,unit.twentysecondPractice,tracks.default,unit.twentysecondArt,ExpressionBoard);
  },
  twentythird:async()=>{
    const [unit,tracks,{ReadingBoard,ReadingWorkshop}]=await Promise.all([import("@/lib/grammar/twentythird"),import("@/lib/grammar/twentythird-guided.json"),import("./ReadingWorkshop")]);
    return makeChapter(23,"twentythird",unit.twentythirdLessons,unit.twentythirdPractice,tracks.default,unit.twentythirdArt,ReadingBoard,ReadingWorkshop);
  },
  twentyfourth:async()=>{
    const [unit,tracks,{ReadingBoard,ReadingWorkshop}]=await Promise.all([import("@/lib/grammar/twentyfourth"),import("@/lib/grammar/twentyfourth-guided.json"),import("./ReadingWorkshop")]);
    return makeChapter(24,"twentyfourth",unit.twentyfourthLessons,unit.twentyfourthPractice,tracks.default,unit.twentyfourthArt,ReadingBoard,ReadingWorkshop);
  }
};

const requests=new Map<AdvancedName,Promise<void>>();
export async function prepareClassroom(target?:string|number){
  const entry=advancedChapters.find(c=>typeof target==="string"?c.units.some(id=>id===target):c.chapter===target);
  if(!entry)return;
  const {name,chapter,units}=entry;
  const current=requests.get(name);
  if(current)return current;
  const pending=loaders[name]().then(courses=>{
    if(courses.length!==units.length)throw Error("课堂数量不符");
    // Publish only after the entire chapter is ready. A failed download can be retried.
    courses.forEach((course,i)=>{
      if(course.id!==units[i]||course.chapter!==chapter||classrooms.has(course.id))throw Error("课堂登记不符 "+course.id);
      validateClassroom(course,course.skills.reduce((n,s)=>n+s.topics.length,0),course.starts.at(-1)!);
    });
    for(const c of courses)classrooms.set(c.id,c);
  }).catch(error=>{requests.delete(name);throw error;});
  requests.set(name,pending);
  return pending;
}
