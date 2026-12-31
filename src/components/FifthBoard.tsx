"use client";

import recordings from "@/lib/grammar/fifth-guided.json";
import {fifthLessons,fifthPractice,type FifthUnit} from "@/lib/grammar/fifth";
import {narratedBoard} from "./LessonBoard";
import {WordEntry} from "./ContinuousBoard";
import type {Classroom} from "./grammarClassrooms";
import {countBoard} from "./CountBoard";
import {pluralBoard} from "./PluralBoard";
import {unitBoard} from "./UnitBoard";
import {indefiniteBoard} from "./IndefiniteBoard";
import {definiteBoard} from "./DefiniteBoard";
import {quantityBoard} from "./QuantityBoard";
import {smallAmountBoard} from "./SmallAmountBoard";
import {possessionBoard} from "./PossessionBoard";
import {ordinalBoard} from "./OrdinalBoard";
import {fractionBoard} from "./FractionBoard";

const boards={
  C01:countBoard,R01:pluralBoard,R02:unitBoard,C02:indefiniteBoard,C03:definiteBoard,
  C04:quantityBoard,C05:smallAmountBoard,C06:possessionBoard,R03:ordinalBoard,R04:fractionBoard
} satisfies Record<FifthUnit,typeof countBoard>;
type Input=NonNullable<Parameters<typeof narratedBoard>[4]>;
const inputs:Partial<Record<FifthUnit,Input>>={
  R01:(_,step,value,choose,locked)=>{
    const word=step===2?{base:"baby",meaning:"婴儿"}:step===4?{base:"child",meaning:"孩子"}:null;
    if(!word)return null;
    const sentence=step===2?recordings.R01.checks[2].sentence:recordings.R01.checks[4].sentence;
    return <WordEntry {...word} sentence={sentence} value={value} choose={choose} locked={locked}/>;
  }
};
export const fifthClassrooms:Classroom[]=(Object.keys(boards) as FifthUnit[]).map(id=>{
  const {Board,timing}=boards[id];
  return {id,point:id,chapter:5,
    ...narratedBoard(fifthLessons[id],recordings[id],timing,Board,inputs[id]),
    practice:{...fifthPractice[id],recording:`fifth/${id}` as const}};
});
