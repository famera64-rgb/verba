import assert from "node:assert/strict";
import {guidedScript} from "./guided-script.mjs";
import * as practice from "../src/lib/grammar/sixth-tasks.ts";
import {teachR05} from "./teach-r05.mjs";
import {teachR06} from "./teach-r06.mjs";
import {teachR07} from "./teach-r07.mjs";
import {teachR08} from "./teach-r08.mjs";
import {teachR09} from "./teach-r09.mjs";
import {teachR10} from "./teach-r10.mjs";
import {teachR11} from "./teach-r11.mjs";
import {teachC09} from "./teach-c09.mjs";
import {teachC10} from "./teach-c10.mjs";
import {teachR12} from "./teach-r12.mjs";
import {teachR13} from "./teach-r13.mjs";

const scripts={
  R05:teachR05,
  R06:teachR06,
  R07:teachR07,
  R08:teachR08,
  R09:teachR09,
  R10:teachR10,
  R11:teachR11,
  C09:teachC09,
  C10:teachC10,
  R12:teachR12,
  R13:teachR13,
};
export const units=Object.keys(scripts);
export function script(unit){
  assert(Object.hasOwn(scripts,unit));
  const lesson=guidedScript(unit,practice["exercises"+unit]);
  scripts[unit](lesson);
  return lesson.finish([],readings[unit]);
}

// Only change the synthesis input or trim a take after listening.
const readings={
  R06:{
    "It’s her coat.":{filter:"atempo=0.87"},
    "These books are yours.":{filter:"atempo=1.08"}},
  R08:{
    "I can’t see anyone in the room.":{spoken:"I CAN’T see anyone in the room.",filter:"atempo=0.92"},
    "Would you like some tea?":{filter:"atempo=1.12"},
    "Someone called.":{spoken:"Someone CALLED."}
  },
  R09:{
    "All the teams sent photos.":{filter:"atempo=0.88"},
    "All three students have a card.":{spoken:"ALL three students have a card."},
    "Every team has a name.":{spoken:"Every team has a NAME."}
  },
  R10:{"Neither key fits.":{spoken:"Neither KEY fits."}},
  R11:{
    "Take the other sticker.":{spoken:"Take the other STICKER."},
    "Take the other stickers.":{spoken:"Take the other STICKERS."},
    "I borrowed two books.":{spoken:"I borrowed TWO books."},
    "Some people like tea.":{spoken:"Some PEOPLE like tea."},
    "Others are old.":{filter:"atempo=1.08"}
  },
  C09:{
    "Can you lend me one?":{filter:"atempo=0.84"},
    "I like the green ones.":{spoken:"I like the GREEN ones."}
  },
  C10:{
    "Anna looked at her.":{filter:"atempo=0.86"},
    "Mia made the poster herself.":{spoken:"Mia made the poster herself!",filter:"atempo=0.91"},
    "I saw myself in the photo.":{spoken:"I saw MYSELF in the photo."}
  },
  R12:{
    "They drew each other.":{spoken:"They DREW each other."},
    "They called each other.":{spoken:"They CALLED each other."}
  },
  R13:{
    "It’s nine o’clock.":{spoken:"It's nine o’clock."},
    "It is three kilometers to the school.":{spoken:"It is three kilometers to the SCHOOL."}
  },
};
