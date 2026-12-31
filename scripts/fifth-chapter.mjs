import assert from "node:assert/strict";
import {guidedScript} from "./guided-script.mjs";
import {exercisesC01,exercisesR01,exercisesR02,exercisesC02,exercisesC03,exercisesC04,exercisesC05,exercisesC06,exercisesR03,exercisesR04} from "../src/lib/grammar/fifth-tasks.ts";
import {teachC01} from "./teach-c01.mjs";
import {teachR01} from "./teach-r01.mjs";
import {teachR02} from "./teach-r02.mjs";
import {teachC02} from "./teach-c02.mjs";
import {teachC03} from "./teach-c03.mjs";
import {teachC04} from "./teach-c04.mjs";
import {teachC05} from "./teach-c05.mjs";
import {teachC06} from "./teach-c06.mjs";
import {teachR03} from "./teach-r03.mjs";
import {teachR04} from "./teach-r04.mjs";

const courses={
  C01:[exercisesC01,teachC01],
  R01:[exercisesR01,teachR01],
  R02:[exercisesR02,teachR02],
  C02:[exercisesC02,teachC02],
  C03:[exercisesC03,teachC03],
  C04:[exercisesC04,teachC04],
  C05:[exercisesC05,teachC05],
  C06:[exercisesC06,teachC06],
  R03:[exercisesR03,teachR03],
  R04:[exercisesR04,teachR04]
};
export const units=Object.keys(courses);
export function script(unit){
  assert(units.includes(unit));
  const [exercises,teach]=courses[unit];
  const lesson=guidedScript(unit,exercises);
  teach(lesson);
  return lesson.finish([],readings[unit]);
}

// Only override pronunciation or trim after listening to the corresponding take.
const readings={
  C01:{
    "I packed two pears.":{spoken:"I PACKED two pears."},
    "The teacher is marking two papers.":{spoken:"The teacher is marking two PAPERS."}
  },
  R01:{
    "Two babies are asleep.":{spoken:"Two babies are ASLEEP.",filter:"atempo=1.06"},
    "Three children are here.":{filter:"atempo=0.9"},
    "Three sheep.":{spoken:"Three sheep!"}
  },
  R02:{
    "I need two glasses of water.":{filter:"atempo=0.89"},
    "I need two slices of bread.":{spoken:"I need two SLICES of bread."},
    "Can I have one more?":{spoken:"Can I have one MORE?"},
    "We need three glasses of milk.":{spoken:"We need THREE glasses of milk."},
    "We have two cups of tea.":{spoken:"We have TWO cups of tea."}
  },
  C02:{
    "I’d like an apple.":{filter:"atempo=0.86"},
    "Bag.":{filter:"atempo=1.16"},
    "He is an honest boy.":{spoken:"He is an honest boy."}
  },
  C03:{
    "A child is waiting outside.":{spoken:"A CHILD is waiting outside."},
    "The bag was heavy.":{spoken:"The BAG was heavy.",filter:"atempo=0.92"},
    "Please open the window.":{filter:"atempo=0.86"},
    "Please open a window.":{filter:"atempo=0.86"}
  },
  C04:{
    "How many bottles of milk do we need?":{spoken:"How many BOTTLES of milk do we need?"},
    "How many apples do we have?":{spoken:"How many APPLES do we have?"}
  },
  C05:{
    "We have few cups left.":{spoken:"We have few cups left!"},
    "We have a little time left.":{filter:"atempo=0.9"},
    "We have a few pencils left.":{filter:"atempo=0.91"},
    "Few students came to the meeting.":{spoken:"Few students came to the MEETING."},
    "We have a little milk left.":{spoken:"We have a LITTLE milk left."}
  },
  C06:{
    "Man. Men.":{filter:"atempo=0.92"},
    "These are the men’s coats.":{filter:"atempo=0.9"},
    "The boys’ tent.":{spoken:"The boys’ TENT."},
    "The top of the box is wet.":{spoken:"The TOP of the box is wet."}
  },
  R03:{
    "Third.":{filter:"atempo=0.87"},
    "Fifth.":{spoken:"Fifth!",filter:"atempo=0.9"},
    "Our picnic is on May third.":{spoken:"Our PICNIC is on May third."},
    "We have three days left.":{spoken:"We have THREE days left."},
    "Let’s meet on May second.":{spoken:"Let’s meet on May SECOND."},
    "Three bags.":{spoken:"Three bags!"},
    "Open the second door from the left.":{filter:"atempo=0.88"},
    "This is Mia’s twenty-third race.":{filter:"atempo=0.9"}
  },
  R04:{
    "We sold fifty percent of the drinks and twenty percent of the cakes.":{filter:"atempo=0.86"},
    "One quarter of the cake is left.":{spoken:"One QUARTER of the cake is left."},
    "We ate three quarters of the cake.":{spoken:"We ate three QUARTERS of the cake."},
    "One third.":{filter:"atempo=0.9"},
    "We packed sixty percent of the boxes and thirty percent of the books.":{filter:"atempo=0.9"},
    "Sixty percent.":{filter:"atempo=0.9"}
  }
};
