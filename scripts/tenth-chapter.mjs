import {bridge} from "./grammar-mix.mjs";
import {guidedCollection} from "./guided-script.mjs";
import {tenthTasks} from "../src/lib/grammar/tenth-tasks.ts";
import {teachM01} from "./teach-m01.mjs";
import {teachM02} from "./teach-m02.mjs";
import {teachQ09} from "./teach-q09.mjs";
import {teachQ10} from "./teach-q10.mjs";
import {teachQ11} from "./teach-q11.mjs";
import {teachQ12} from "./teach-q12.mjs";
import {teachQ13} from "./teach-q13.mjs";

export const {units,script}=guidedCollection(tenthTasks,{
  M01:teachM01,
  M02:teachM02,
  Q09:teachQ09,
  Q10:teachQ10,
  Q11:teachQ11,
  Q12:teachQ12,
  Q13:teachQ13
},{
  M01:{
    "Mia is ready.":{spoken:"Mia IS ready.",filter:"atempo=1.14"},
    "Mia is waiting.":{spoken:"Mia IS waiting."},
    "Ben can drive.":{spoken:"Ben can drive!"},
    "Can Ben drive?":{spoken:"Can BEN drive?",filter:"atempo=0.94"},
    "Will Mia be waiting here?":{spoken:"Will MIA be waiting here?"},
    "Ben drives to work.":{spoken:"Ben DRIVES to work."},
    "Does Ben drive to work?":{spoken:"DOES Ben drive to work?",filter:"atempo=0.92"},
    "Did they drive to work yesterday?":{spoken:"Did they drive to work YESTERDAY?"},
    "Is the new shop open?":{spoken:"Is the new shop OPEN?"},
    "Does your brother cook?":{spoken:"Does your BROTHER cook?"}
  },
  M02:{
    "Who called Ben?":{spoken:"Who called BEN?",filter:"atempo=0.95"},
    "Who opened the door?":{spoken:"Who opened the DOOR?"},
    "Who did Mia call?":{filter:"atempo=0.94"},
    "They are at the gate.":{spoken:"They are at the gate."},
    "Where are they?":{spoken:"Where ARE they?"},
    "What happened?":{filter:"atempo=0.94"},
    "Who found the key?":{spoken:"Who found the KEY?"},
    "Who did she invite yesterday?":{spoken:"Who did she invite YESTERDAY?"},
    "Where are they practicing?":{spoken:"Where ARE they practicing?"}
  },
  Q09:{
    "The late bus, please.":{spoken:"The LATE bus, please."},
    "A window seat, please.":{spoken:"A WINDOW seat, please."},
    "Yes, I am.":{spoken:"Yes, I AM."},
    "At nine, please.":{spoken:"At NINE, please."},
    "Eight or nine?":{spoken:"Eight or NINE?"},
    "Neither. How about ten?":{spoken:"NEITHER. How about ten?"},
    "Neither. How about Friday?":{spoken:"Neither, how about Friday?"},
    "Shall we meet at the gate or by the lake?":{spoken:"Shall we meet at the GATE or by the lake?"},
    "I will walk.":{filter:"atempo=0.9"}
  },
  Q10:{
    "The station is close, isn’t it?":{spoken:"The station is CLOSE, isn’t it?",filter:"atempo=0.94"},
    "They know the way, don’t they?":{filter:"atempo=0.93"},
    "You never drive, do you?":{spoken:"You NEVER drive, do you?"},
    "They left yesterday, didn’t they?":{spoken:"They LEFT yesterday, didn’t they?"},
    "The bag is heavy, isn’t it?":{spoken:"The bag is HEAVY, isn’t it?"},
    "She works from home, doesn’t she?":{spoken:"She works from HOME, doesn’t she?"},
    "They didn’t call yesterday, did they?":{spoken:"They didn’t CALL yesterday, did they?"},
    "He never cooks, does he?":{spoken:"He never COOKS, does he?"}
  },
  Q11:{
    "Be careful!":{spoken:"Be CAREFUL!"},
    "Please be quiet.":{spoken:"Please be QUIET."},
    "Don’t be late.":{filter:"atempo=0.94"},
    "Close the door, please.":{spoken:"CLOSE the door, please."}
  },
  Q12:{
    "How beautiful the lake is!":{spoken:"How BEAUTIFUL the lake is!"},
    "How beautiful!":{spoken:"How BEAUTIFUL!"},
    "How tall the tree is!":{spoken:"How tall the TREE is!"}
  },
  // Preserve the audible has in the full form. Trim only the extra pause after She.
  Q13:{
    "We’re here.":{filter:"atempo=0.92"},
    "We aren’t late.":{filter:"atempo=0.93"},
    "We’re not late.":{filter:"atempo=0.93"},
    "She has left her bag here.":{spoken:"She, has left her bag here.",filter:bridge(0.755,1.42,0.025,1.09)},
    "Yes, I am at the gate.":{spoken:"Yes, I AM at the gate."},
    "Yes, I am.":{spoken:"Yes, I AM."},
    "No, I’m not.":{spoken:"No, I’m NOT."},
    "She is at home.":{spoken:"She is at home."},
    "She has eaten lunch.":{spoken:"She, has eaten lunch.",filter:bridge(0.495,0.99,0.035,1)},
    "Did she call her sister?":{spoken:"Did she call her SISTER?"}
  }
});
