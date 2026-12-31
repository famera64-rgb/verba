"use client";

import recordings from "@/lib/grammar/sixth-guided.json";
import {sixthLessons,sixthPractice,type SixthUnit} from "@/lib/grammar/sixth";
import {narratedBoard} from "./LessonBoard";
import {WordEntry} from "./ContinuousBoard";
import type {Classroom} from "./grammarClassrooms";
import {People} from "./PronounScenes";
import {personalBoard} from "./PersonalBoard";
import {possessivePronounBoard} from "./PossessivePronounBoard";
import {demonstrativeBoard,PointAtBox} from "./DemonstrativeBoard";

import {someAnyBoard} from "./SomeAnyBoard";
import {eachBoard} from "./EachBoard";
import {eitherBoard} from "./EitherBoard";
import {otherBoard} from "./OtherBoard";
import {substituteBoard} from "./SubstituteBoard";
import {reflexiveBoard} from "./ReflexiveBoard";
import {reciprocalBoard} from "./ReciprocalBoard";
import {DirectionPick,Directions} from "./PronounDirections";
import {dummyItBoard} from "./DummyItBoard";
import {ScopePick} from "./PronounRange";

const boards={
  R05:personalBoard,R06:possessivePronounBoard,R07:demonstrativeBoard,
  R08:someAnyBoard,R09:eachBoard,R10:eitherBoard,R11:otherBoard,
  C09:substituteBoard,C10:reflexiveBoard,R12:reciprocalBoard,R13:dummyItBoard,
} satisfies Record<SixthUnit,typeof personalBoard>;

type Input=NonNullable<Parameters<typeof narratedBoard>[4]>;
const inputs:Partial<Record<SixthUnit,Input>>={
  R05:(_,step,value,choose,locked)=>step===3?<WordEntry base="they" meaning="他们"
    sentence={recordings.R05.checks[3].sentence} value={value} choose={choose} locked={locked}/>:null,
  R06:(_,step,value,choose,locked)=>step===3?<WordEntry base="our" meaning="我们的"
    sentence={recordings.R06.checks[3].sentence} value={value} choose={choose} locked={locked}/>:null,
  R07:(_,step,value,choose,locked)=>{
    if(step===2)return <WordEntry base="this" meaning="这一个"
      sentence={recordings.R07.checks[2].sentence} value={locked?"These":value} choose={choose} locked={locked}/>;
    const {sentence,gloss}=recordings.R07.checks[step===3?3:1];
    return <PointAtBox plural={step===3} sentence={sentence} gloss={gloss} value={value} choose={choose} locked={locked}/>;
  },
  R09:(_,step,value,choose,locked)=>step===3?<ScopePick mode="maps" sentence={recordings.R09.checks[3].sentence}
    value={value} choose={choose} locked={locked}/>:null,
  R10:(_,step,value,choose,locked)=>{
    const key=step as 1|2|3;
    return <ScopePick mode={({1:"both",2:"either",3:"neither"} as const)[key]} sentence={recordings.R10.checks[key].sentence}
      value={value} choose={choose} locked={locked}/>;
  },
  R11:(_,step,value,choose,locked)=>step===2?<ScopePick mode="rest" sentence={recordings.R11.checks[2].sentence}
    value={value} choose={choose} locked={locked}/>:null,
  C09:(_,step,value,choose,locked)=>step===2?<WordEntry base="one" meaning="一个"
    sentence={recordings.C09.checks[2].sentence} value={value} choose={choose} locked={locked}/>:null,
  C10:(_,step,value,choose,locked)=>step===2?<WordEntry base="yourself" meaning="你自己"
    sentence={recordings.C10.checks[2].sentence} value={value} choose={choose} locked={locked}/>:null,
  R12:(phase,_,value,choose,locked)=>phase===1?<DirectionPick value={value} choose={choose} locked={locked}/>:null,
};

type Frame=NonNullable<Extract<Classroom["presentation"],{kind:"guided"}>["questionFrame"]>;
const frames:Partial<Record<SixthUnit,Frame>>={
  C10:(phase,input)=>phase===0?<><Directions right="Anna" path={{}} action="看"/>{input}</>:input,
  R05:(phase,input)=>phase<2?<><People direction={-1} speaker={phase===1?"left":undefined}/>{input}</>:input,
};

export const sixthClassrooms:Classroom[]=(Object.keys(boards) as SixthUnit[]).map(id=>{
  const {Board,timing}=boards[id];
  const {presentation,...lesson}=narratedBoard(sixthLessons[id],recordings[id],timing,Board,inputs[id]);
  return {id,point:id,chapter:6,...lesson,presentation:{...presentation,questionFrame:frames[id]},
    practice:{...sixthPractice[id],recording:`sixth/${id}` as const}};
});
