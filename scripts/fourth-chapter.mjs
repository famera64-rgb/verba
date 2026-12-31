import assert from "node:assert/strict";
import {exercisesT01,exercisesT02,exercisesT03,exercisesT04,exercisesD01,exercisesT05,exercisesD02,exercisesT06,exercisesD06} from "../src/lib/grammar/fourth-tasks.ts";
import {bridge} from "./grammar-mix.mjs";
import {guidedScript} from "./guided-script.mjs";
import {teachT01} from "./teach-t01.mjs";
import {teachT02} from "./teach-t02.mjs";
import {teachT03} from "./teach-t03.mjs";
import {teachT04} from "./teach-t04.mjs";
import {teachD01} from "./teach-d01.mjs";
import {teachT05} from "./teach-t05.mjs";
import {teachD02} from "./teach-d02.mjs";
import {teachT06} from "./teach-t06.mjs";
import {teachD06} from "./teach-d06.mjs";

const courses={
  T01:[exercisesT01,teachT01],
  T02:[exercisesT02,teachT02],
  T03:[exercisesT03,teachT03],
  T04:[exercisesT04,teachT04],
  D01:[exercisesD01,teachD01],
  T05:[exercisesT05,teachT05],
  D02:[exercisesD02,teachD02],
  T06:[exercisesT06,teachT06],
  D06:[exercisesD06,teachD06]
};
export const units=Object.keys(courses);
export function script(unit){
  assert(units.includes(unit));
  const [exercises,teach]=courses[unit];
  const lesson=guidedScript(unit,exercises);
  teach(lesson);
  return lesson.finish([],readings[unit]);
}

// Keep the full auxiliary audible when it is the object of comparison.
// Local pacing applies to the recording only, never to the written sentence.
// A few Jennifer takes have a click or a breath between clauses. Both
// trim points lie in silence on the cached source. Recheck if re-recorded.
const readings={
  T06:{
    "Ben is going to leave.":{spoken:"Ben is GOING to leave.",filter:"atempo=0.91"},
    "I’ll help you.":{spoken:"I'll help you.",filter:"atempo=0.84"},
    "I’ll carry them.":{filter:"atempo=0.88"},
    "I’m going to pack tonight.":{spoken:"I'm GOING to pack tonight.",filter:"atempo=0.88"},
    "I’m going to call the hotel.":{spoken:"I'm GOING to call the hotel."},
    "We are going to call the hotel.":{spoken:"We are going to call the hotel."},
    "Mia is going to call the hotel.":{spoken:"Mia is GOING to call the hotel."},
    "I think it’ll rain.":{filter:"atempo=0.84"},
    "It’s going to rain.":{filter:"atempo=0.88"},
    "I’ll open the door.":{filter:"atempo=0.86"},
    "I’m going to buy the tickets tonight.":{spoken:"I'm going to buy the tickets tonight."},
    "I’ll answer it.":{filter:"atempo=0.84"},
    "He is going to learn to drive.":{spoken:"He is GOING to learn to drive.",filter:"atempo=0.90"},
    "We are going to cook together.":{spoken:"We are GOING to cook together.",filter:"atempo=0.84"},
    "Look! That glass is wobbling. It’s going to fall.":{spoken:"Look, that glass is wobbling. It's going to fall.",filter:bridge(1.98,2.32,.15,.91)},
    "We decided yesterday. We’re going to buy the tickets tonight.":{filter:bridge(1.46,1.94,.10,.95)}
  },
  D06:{
    "We’re meeting at eight.":{filter:"atempo=0.86"},
    "I’m going to visit the museum.":{spoken:"I'm going to visit the museum.",filter:"atempo=0.89"},
    "We need a map.":{filter:"atempo=0.90"},
    "I’ll bring one.":{spoken:"I’ll bring ONE.",filter:"atempo=0.84"},
    "I’m going to meet Sam tomorrow.":{spoken:"I'm going to meet Sam tomorrow."},
    "I’ll get you some water.":{filter:"atempo=0.86"}
  },
  D02:{
    "Leo was running when I saw him.":{spoken:"Leo was running when I SAW him.",filter:"atempo=0.89"},
    "Anna was writing a letter when I came in.":{filter:"atempo=0.90"},
    "Anna wrote a letter.":{filter:"atempo=0.90"},
    "He was cooking when I came in.":{filter:"atempo=0.90"}
  },
  T05:{
    "I was reading.":{filter:"atempo=0.84"},
    "We were reading.":{filter:"atempo=0.84"},
    "The phone rang.":{filter:"atempo=0.87"},
    "I was reading when the phone rang.":{filter:"atempo=0.88"},
    "I was cooking.":{spoken:"I was COOKING."},
    "I was cooking while Leo was washing the dishes.":{filter:"atempo=0.88"},
    "While Leo was washing the dishes, I was cooking.":{filter:bridge(1.67,2.16,.08,.88)},
    "When the announcement began, they were waiting for the bus.":{filter:bridge(1.67,2.06,.11,.94)},
    "The lights went out.":{filter:"atempo=0.87"},
    "We were waiting for the bus.":{filter:"atempo=0.86"},
    "When the lights went out, we were waiting for the bus.":{filter:"atempo=0.86"},
    "We were walking home when it started to rain.":{filter:"atempo=0.89"},
    "I’m reading.":{spoken:"I am reading.",filter:"atempo=0.88"}
  },
  T03:{
    "We waited.":{spoken:"We WAITED.",filter:"atempo=0.86"},
    "We arrived late.":{filter:"atempo=0.87"},
    "We planned a trip.":{filter:"atempo=0.84"},
    "We went home.":{filter:"atempo=0.90"}
  },
  T04:{
    "Was she late?":{spoken:"Was she LATE?"},
    "No, she wasn’t.":{filter:"atrim=end=1.84,afade=t=out:st=1.68:d=0.12"},
    "She was late.":{filter:"atempo=0.9"},
    "They didn’t leave early.":{filter:"atempo=0.84"},
    "Did she go to the park?":{filter:"atempo=0.87"}
  },
  D01:{
    "Last year, the bus stopped here.":{spoken:"Last year the bus stopped here.",filter:"atempo=0.90"},
    "It opened at ten every day last winter.":{filter:"atempo=0.85"},
    "What happened on Friday?":{filter:"atempo=0.85"},
    "Now it stops at the gate.":{filter:"atempo=0.86"}
  },
  T01:{
    "Ben is waiting outside.":{spoken:"Ben is waiting OUTSIDE.",filter:"atempo=0.9"},
    "Mia is waiting.":{spoken:"Mia IS waiting."},
    "I’m learning Spanish.":{spoken:"I AM learning Spanish."},
    "I’m waiting.":{spoken:"I am waiting.",filter:"atempo=0.90"},
    "I’m reading.":{spoken:"I am reading.",filter:"atempo=0.88"},
    "Ben is running.":{filter:"atempo=0.87"},
    "Ben is sitting by the window.":{filter:"atempo=0.89"},
    "Two buses are coming.":{filter:"atempo=0.88"},
    "The bus is coming.":{filter:"atempo=0.90"}
  },
  T02:{
    "Mia takes the bus to school.":{filter:"atempo=0.86"},
    "Mia is taking the bus to school.":{spoken:"Mia IS taking the bus to school."},
    "He has a dog.":{spoken:"He HAS a dog."},
    "I ride my bike to school.":{filter:"atempo=0.86"},
    "Sam walks to school.":{filter:"atempo=0.9"},
    "I’m taking the bus every day this week.":{spoken:"I am taking the bus every day this week.",filter:"atempo=0.84"},
    "I’m studying at home.":{spoken:"I am studying at home."},
    "I walk to school.":{spoken:"I WALK to school.",filter:"atempo=0.92"},
    "I’m walking to school.":{spoken:"I am walking to school."},
    // Keep the original falling intonation. On this take the pause after
    // "brother" is only 80 ms. Recheck the split if the master is replaced.
    "Mia has a little brother. She is having breakfast.":{
      filter:"asplit=2[a][b];[a]atrim=end=1.76,apad=pad_dur=0.29[v];[b]atrim=start=1.76,asetpts=PTS-STARTPTS[w];[v][w]concat=n=2:v=0:a=1,atempo=0.94"
    },
    "The children are running toward the goal.":{spoken:"The children ARE running toward the goal.",filter:"atempo=0.92"}
  }
};
