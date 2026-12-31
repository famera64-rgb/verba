import {guidedCollection} from "./guided-script.mjs";
import {eighthTasks} from "../src/lib/grammar/eighth-tasks.ts";
import {teachS06} from "./teach-s06.mjs";
import {teachS07} from "./teach-s07.mjs";
import {teachS08} from "./teach-s08.mjs";
import {teachS09} from "./teach-s09.mjs";
import {teachC07} from "./teach-c07.mjs";
import {teachC08} from "./teach-c08.mjs";
import {teachB09} from "./teach-b09.mjs";

export const {units,script}=guidedCollection(eighthTasks,{
  S06:teachS06,
  S07:teachS07,
  S08:teachS08,
  S09:teachS09,
  C07:teachC07,
  C08:teachC08,
  B09:teachB09
},{
  S06:{
    "It’s open for two hours.":{spoken:"It's open for TWO hours."},
    "The shop is open until seven.":{spoken:"The shop is open until SEVEN."},
    "I usually read in the morning.":{spoken:"I usually read in the MORNING."}
  },
  S07:{
    "I’m at the library.":{spoken:"I'm at the library."},
    "I’m in the library.":{spoken:"I'm in the library."},
    "Walk across the square.":{spoken:"Walk ACROSS the square."},
    "Walk through the tunnel.":{spoken:"Walk THROUGH the tunnel."}
  },
  S08:{
    "This photo of Mia was taken by Ben.":{filter:"atempo=0.91"},
    "Here’s a poster by Mia.":{spoken:"Here’s a poster by MIA."},
    "We went there by bus.":{spoken:"We went THERE by bus."}
  },
  S09:{
    "This is the reason for the change.":{spoken:"This is the REASON for the change."},
    "We’re waiting for the train.":{spoken:"We're waiting for the train."},
    "I’m interested in photography.":{spoken:"I’m interested in photography!"},
    "Look at the date.":{spoken:"Look at the DATE."}
  },
  C07:{
    "It’s a small car factory.":{spoken:"It's a small car factory."}
  },
  C08:{
    "I saw the man with binoculars.":{spoken:"I saw the man WITH binoculars."},
    "We practiced in the gym.":{spoken:"We PRACTICED in the gym."},
    "I photographed the runner with a camera.":{spoken:"I photographed the runner WITH a camera."}
  },
  B09:{
    "The woman behind the two boys waved.":{filter:"atempo=0.9"},
    "The maps near the door are new.":{filter:"atempo=0.84"},
    "The list looks familiar.":{spoken:"The LIST looks familiar."}
  }
});
