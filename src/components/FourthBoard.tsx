"use client";

import recordings from "@/lib/grammar/fourth-guided.json";
import {busLesson,busPairs,busSelection,busAids,viewpointLesson,viewpointPairs,viewpointAids} from "@/lib/grammar/fourth";
import {lessonT03,pairsT03,aidsT03,lessonT04,pairsT04,aidsT04,lessonD01,pairsD01,aidsD01} from "@/lib/grammar/past-time";
import {lessonT05,pairsT05,selectionT05,aidsT05,lessonD02,aidsD02} from "@/lib/grammar/process-time";
import {lessonT06,pairsT06,aidsT06,lessonD06,aidsD06} from "@/lib/grammar/future-time";
import {past,PastChoice} from "./PastBoard";
import {pastQuestions} from "./PastQuestionBoard";
import {calendar} from "./CalendarBoard";
import {pastContinuous} from "./PastContinuousBoard";
import {aspect} from "./AspectBoard";
import {future} from "./FutureBoard";
import {itinerary} from "./ItineraryBoard";
import type {Classroom} from "./grammarClassrooms";
import {narratedBoard} from "./LessonBoard";
import ContinuousBoard,{timing as continuousTiming,WordEntry} from "./ContinuousBoard";
import ViewpointBoard,{timing as viewpointTiming} from "./ViewpointBoard";

export type FourthUnit=keyof typeof recordings;
export const fourthClassrooms:Classroom[]=[
  {id:"T01",point:"T01",chapter:4,
    ...narratedBoard(busLesson,recordings.T01,continuousTiming,ContinuousBoard,
      (_,step,value,choose,locked)=>step===3?<WordEntry base="sit" meaning="坐" sentence="Ben is ___ by the window." value={value} choose={choose} locked={locked}/>:null),
    practice:{markRange:true,selection:busSelection,pairs:busPairs,aids:busAids,special:{4:"neutralOrder"},recording:"fourth/T01"}},
  {id:"T02",point:"T02",chapter:4,
    ...narratedBoard(viewpointLesson,recordings.T02,viewpointTiming,ViewpointBoard),
    practice:{pairs:viewpointPairs,aids:viewpointAids,recording:"fourth/T02"}},
  {id:"T03",point:"T03",chapter:4,
    ...narratedBoard(lessonT03,recordings.T03,past.timing,past.Board,(_,step,value,choose,locked)=>{
      if(step===3)return <WordEntry base="plan" meaning="计划" sentence="We ___ a trip." value={value} choose={choose} locked={locked}/>;
      return step===4?<PastChoice value={value} choose={choose} locked={locked}/>:null;
    }),
    practice:{pairs:pairsT03,aids:aidsT03,recording:"fourth/T03"}},
  {id:"T04",point:"T04",chapter:4,
    ...narratedBoard(lessonT04,recordings.T04,pastQuestions.timing,pastQuestions.Board),
    practice:{pairs:pairsT04,aids:aidsT04,special:{5:"neutralOrder"},recording:"fourth/T04"}},
  {id:"D01",point:"D01",chapter:4,
    ...narratedBoard(lessonD01,recordings.D01,calendar.timing,calendar.Board),
    practice:{pairs:pairsD01,aids:aidsD01,recording:"fourth/D01"}},
  {id:"T05",point:"T05",chapter:4,
    ...narratedBoard(lessonT05,recordings.T05,pastContinuous.timing,pastContinuous.Board),
    practice:{pairs:pairsT05,markRange:true,selection:selectionT05,aids:aidsT05,recording:"fourth/T05"}},
  {id:"D02",point:"D02",chapter:4,
    ...narratedBoard(lessonD02,recordings.D02,aspect.timing,aspect.Board),
    practice:{aids:aidsD02,recording:"fourth/D02"}},
  {id:"T06",point:"T06",chapter:4,
    ...narratedBoard(lessonT06,recordings.T06,future.timing,future.Board),
    practice:{pairs:pairsT06,aids:aidsT06,special:{2:"neutralOrder"},recording:"fourth/T06"}},
  {id:"D06",point:"D06",chapter:4,
    ...narratedBoard(lessonD06,recordings.D06,itinerary.timing,itinerary.Board),
    practice:{aids:aidsD06,recording:"fourth/D06"}}
];
