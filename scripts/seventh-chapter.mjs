import {guidedCollection} from "./guided-script.mjs";
import {seventhTasks} from "../src/lib/grammar/seventh-tasks.ts";
import {teachS01} from "./teach-s01.mjs";
import {teachS02} from "./teach-s02.mjs";
import {teachS03} from "./teach-s03.mjs";
import {teachS04} from "./teach-s04.mjs";
import {teachS05} from "./teach-s05.mjs";
import {teachK01} from "./teach-k01.mjs";
import {teachK02} from "./teach-k02.mjs";
import {teachK04} from "./teach-k04.mjs";
import {teachK06} from "./teach-k06.mjs";

export const {units,script}=guidedCollection(seventhTasks,{
  S01:teachS01,
  S02:teachS02,
  S03:teachS03,
  S04:teachS04,
  S05:teachS05,
  K01:teachK01,
  K02:teachK02,
  K04:teachK04,
  K06:teachK06
},{
  S01:{
    "It’s a small blue bag.":{spoken:"It's a SMALL blue bag."},
    "It’s a lovely small blue bag.":{spoken:"It’s a lovely small BLUE bag."},
    "She bought a beautiful blue dress.":{spoken:"She bought a beautiful blue dress!"}
  },
  S02:{
    "Mia is bored.":{spoken:"Mia is BORED."},
    "Mia is boring.":{filter:"atempo=1.13"}
  },
  S03:{
    "He always brings lunch.":{spoken:"He ALWAYS brings lunch.",filter:"atempo=0.93"},
    "Mia is usually early.":{spoken:"Mia is usually early!"},
    "I am never late.":{spoken:"I am never late!"}
  },
  S04:{
    "We waited outside yesterday.":{spoken:"We waited OUTSIDE yesterday."},
    "Yesterday, they practiced indoors.":{filter:"atempo=1.1"}
  },
  S05:{
    "The room is warm enough.":{spoken:"The room is warm ENOUGH."},
    "The case is too heavy for me to lift.":{spoken:"The case is too HEAVY for me to lift."}
  },
  K01:{
    "The orange route is the longest.":{spoken:"The orange ROUTE is the longest."}
  },
  K02:{
    "My bike is as fast as your bike.":{filter:"atempo=0.89"},
    "The orange bag is as expensive as the blue one.":{spoken:"The orange BAG is as expensive as the blue one.",filter:"atempo=0.92"},
    "The green bag is as heavy as the blue one.":{spoken:"The green BAG is as heavy as the blue one."},
    "The green bag is not as expensive as the blue one.":{spoken:"The green bag is not as expensive as the BLUE one."},
    "The coat is not as expensive as the jacket.":{spoken:"The coat is NOT as expensive as the jacket."}
  },
  K04:{
    "The red rope is two meters longer than the blue one.":{filter:"atempo=0.85"},
    "The new shelf is two meters longer than the old one.":{spoken:"The new shelf is two meters longer than the OLD one."}
  }
});
