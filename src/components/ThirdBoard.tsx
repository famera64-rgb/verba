"use client";

import recordings from "@/lib/grammar/third-guided.json";
import {aidsB02,lessonB02,practiceB02} from "@/lib/grammar/b02";
import {aidsB03,lessonB03,practiceB03} from "@/lib/grammar/b03";
import {aidsB04,lessonB04,practiceB04} from "@/lib/grammar/b04";
import {aidsB05,lessonB05,practiceB05} from "@/lib/grammar/b05";
import {aidsB06,lessonB06,practiceB06} from "@/lib/grammar/b06";
import {aidsB07,lessonB07,practiceB07} from "@/lib/grammar/b07";
import {aidsB08,lessonB08,practiceB08} from "@/lib/grammar/b08";
import {aidsB10,lessonB10,practiceB10} from "@/lib/grammar/b10";
import type {Classroom} from "./grammarClassrooms";
import {narratedBoard} from "./LessonBoard";
import PredicateBoard,{timing as predicateTiming} from "./PredicateBoard";
import EventBoard,{timing as eventTiming} from "./EventBoard";
import ObjectBoard,{timing as objectTiming} from "./ObjectBoard";
import LinkingBoard,{timing as linkingTiming} from "./LinkingBoard";
import DoubleObjectBoard,{timing as doubleObjectTiming} from "./DoubleObjectBoard";
import ComplementBoard,{timing as complementTiming} from "./ComplementBoard";
import PlaceBoard,{timing as placeTiming} from "./PlaceBoard";
import ExistenceBoard,{timing as existenceTiming} from "./ExistenceBoard";

// Keep graded exercises in third-tasks on the server. Only the board, guidance and temporary checks belong here.
const units=[
  {id:"B02",lesson:lessonB02,selection:practiceB02,aids:aidsB02,Board:PredicateBoard,timing:predicateTiming},
  {id:"B03",lesson:lessonB03,selection:practiceB03,aids:aidsB03,Board:EventBoard,timing:eventTiming},
  {id:"B04",lesson:lessonB04,selection:practiceB04,aids:aidsB04,Board:ObjectBoard,timing:objectTiming},
  {id:"B05",lesson:lessonB05,selection:practiceB05,aids:aidsB05,Board:LinkingBoard,timing:linkingTiming},
  {id:"B06",lesson:lessonB06,selection:practiceB06,aids:aidsB06,Board:DoubleObjectBoard,timing:doubleObjectTiming},
  {id:"B07",lesson:lessonB07,selection:practiceB07,aids:aidsB07,Board:ComplementBoard,timing:complementTiming},
  {id:"B08",lesson:lessonB08,selection:practiceB08,aids:aidsB08,Board:PlaceBoard,timing:placeTiming},
  {id:"B10",lesson:lessonB10,selection:practiceB10,aids:aidsB10,Board:ExistenceBoard,timing:existenceTiming}
] as const;
export type ThirdUnit=typeof units[number]["id"];

export const thirdClassrooms:Classroom[]=units.map(({id,lesson,selection,aids,Board,timing})=>{
  return {
    id,point:id,chapter:3,...narratedBoard(lesson,recordings[id],timing,Board),
    practice:{markRange:true,selection,aids,recording:`third/${id}`}
  };
});
