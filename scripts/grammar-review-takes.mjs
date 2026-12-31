import {chapterCases} from "../src/lib/grammar/advanced-reviews.ts";
import {chapterNames} from "./guided-chapters.mjs";
import * as room from "../src/lib/grammar/room.ts";
import * as library from "../src/lib/grammar/library.ts";
import * as equipment from "../src/lib/grammar/equipment.ts";
import * as meeting from "../src/lib/grammar/meeting.ts";
import {lostMessage,lostPrompt,lostReply} from "../src/lib/grammar/lost-property.ts";
import {picnicMessage,picnicPrompt,picnicReply} from "../src/lib/grammar/picnic.ts";
import {weekendMessage,weekendPrompt,weekendReply} from "../src/lib/grammar/weekend.ts";
import {openDayReading} from "../src/lib/grammar/open-day.ts";
import {message as station} from "../src/lib/grammar/station.ts";
import {bridge} from "./grammar-mix.mjs";

// Recording estimates and offline assembly must use exactly the same text.
// Only trim the identified noise on these takes. Recheck if a master changes.
const clips={
  tenth:[
    ["meeting",meeting.message.join("\n").replace("at the lake","AT the lake"),"atempo=0.94"],
    ["meeting-prompt",meeting.request,"atempo=0.95"],
    ["meeting-reply",meeting.reply,"atempo=0.95"]
  ],
  ninth:[
    ["equipment",equipment.message.join(" "),bridge(2.004,2.004,.29,.92)],
    ["equipment-prompt",equipment.request,"atempo=0.95"],
    ["equipment-reply",equipment.reply,"atempo=0.95"]
  ],
  eighth:[
    ["library",library.message.join(" "),"atempo=0.94"],
    ["library-prompt",library.request,"atempo=0.95"],
    ["library-reply",library.reply,"atempo=0.95"]
  ],
  seventh:[
    ["room",room.message.join(" "),"atempo=0.94"],
    ["room-prompt",room.request,"atempo=0.95"],
    ["room-reply",room.reply,"atempo=0.95"]
  ],
  sixth:[
    ["lost",lostMessage.join("\n").replace("to him.","to HIM."),"atempo=0.94"],
    ["lost-prompt",lostPrompt,"atempo=0.94"],
    ["lost-reply",lostReply,"atempo=0.95"]
  ],
  fifth:[
    ["picnic",picnicMessage.join(" "),"atempo=0.92"],
    ["picnic-prompt",picnicPrompt,"atempo=0.92"],
    ["picnic-reply",picnicReply,"atempo=0.92"]
  ],
  second:[["station",station.join(" "),"atempo=0.90"]],
  third:[["open-day",openDayReading,"atempo=0.84"]],
  fourth:[
    ["weekend",weekendMessage.join(" "),bridge(4.16,4.92,.22,.89)],
    ["weekend-prompt",weekendPrompt,"atempo=1.00"],
    ["weekend-reply",weekendReply.replace("’","'"),"atrim=start=0.36,asetpts=PTS-STARTPTS,atempo=0.86"]
  ]
};
for(const key of Object.keys(chapterCases)){
  const chapter=Number(key),name=chapterNames[chapter-1];
  if(!name)continue;
  const {message,response}=chapterCases[chapter];
  // Separate the handover notes and keep “Only after the call” together.
  // Keep the pronoun "It" audible as the message switches from a reported
  // benefit to an exception. One newline ran "easier" into the next sentence.
  const reading=message.join(chapter===24?"\n\n":chapter===18||chapter===21||chapter===23?"\n":" ");
  const request=chapter===15 ? response.request.replace("? ","?\n") : response.request;
  const reply=chapter===22?response.sample.replaceAll(". ",".\n"):response.sample;
  // Monday is the end of Jo's line. Let it finish before Only starts
  // Mia's line, without splitting the time phrase "Only after the call".
  const readingFilter=chapter===21?bridge(1.852,1.852,.285,.88):
    chapter===24?bridge(8.844,8.844,.305,.94):"atempo=0.94";
  clips[name]=[["case",reading,readingFilter],
    ["case-prompt",request,"atempo=0.95"],["case-reply",reply,chapter===22?"atempo=0.9":"atempo=0.95"]];
}
export function reviewTakes(chapter){
  if(!Object.hasOwn(clips,chapter))throw Error("Unknown recorded chapter review");
  return clips[chapter].map(([id,text,filter])=>({id,file:id+".mp3",voice:"Jennifer",text,filter}));
}
