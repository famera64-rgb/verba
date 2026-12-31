import {guidedCollection} from "./guided-script.mjs";
import {ninthTasks} from "../src/lib/grammar/ninth-tasks.ts";
import {teachS10} from "./teach-s10.mjs";
import {teachS11} from "./teach-s11.mjs";
import {teachS12} from "./teach-s12.mjs";
import {teachD09} from "./teach-d09.mjs";
import {teachD10} from "./teach-d10.mjs";
import {teachS13} from "./teach-s13.mjs";

export const {units,script}=guidedCollection(ninthTasks,{
  S10:teachS10,
  S11:teachS11,
  S12:teachS12,
  D09:teachD09,
  D10:teachD10,
  S13:teachS13
},{
  S10:{
    "We arrived at the station.":{filter:"atempo=0.87"},
    "The teacher rang the bell.":{spoken:"The TEACHER rang the bell."},
    "The game started.":{filter:"atempo=0.92"}
  },
  S11:{
    "Please look after the cats.":{spoken:"Please look AFTER the cats."},
    "Turn on the radio.":{spoken:"Turn ON the radio."},
    "Pick them up.":{filter:"atempo=0.92"},
    "Look after them.":{spoken:"Look AFTER them."}
  },
  S12:{
    "Mia sounds nervous.":{spoken:"Mia SOUNDS nervous."},
    "Mia looks nervous.":{spoken:"Mia LOOKS nervous."},
    "Mia looks at the audience.":{spoken:"Mia looks at the AUDIENCE."},
    "Mia sang confidently.":{spoken:"Mia sang confidently!"},
    "She looked sadly at the photo.":{spoken:"She looked SADLY at the photo."},
    "The blanket feels soft.":{filter:"atempo=0.95"}
  },
  D09:{
    "Mia is ready.":{spoken:"Mia IS ready.",filter:"atempo=1.14"},
    "The lights worked yesterday.":{spoken:"The lights WORKED yesterday."},
    "The lights were on.":{spoken:"The lights were ON."},
    "You are next.":{spoken:"You ARE next.",filter:"atempo=1.16"},
    "Both machines worked yesterday.":{spoken:"Both machines WORKED yesterday."}
  },
  D10:{
    "Half of the paper is gone.":{spoken:"Half of the paper, is gone."},
    "Seventy-five percent of the floor is wet.":{spoken:"Seventy-five percent of the floor is WET."},
    "Eighty percent of the tickets are free.":{spoken:"Eighty percent of the TICKETS are free."},
    "The number of volunteers is twelve.":{spoken:"THE number of volunteers is twelve."},
    "Half of the boxes are open.":{spoken:"Half of the boxes are open!"},
    "Half of the eggs are gone.":{spoken:"Half OF the eggs are gone."},
    "Three quarters of the map is blue.":{spoken:"Three quarters of the MAP is blue."},
    "The number of chairs is forty.":{spoken:"The number of chairs is FORTY."}
  },
  S13:{
    "Everyone is ready.":{spoken:"Everyone IS ready."},
    "Nothing is missing.":{spoken:"Nothing is MISSING."},
    "Everyone has their ticket.":{filter:"atempo=0.94"},
    "Everyone has their own seat.":{spoken:"Everyone has their OWN seat."}
  }
});
