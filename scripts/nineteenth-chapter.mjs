import {guidedCollection} from "./guided-script.mjs";
import {nineteenthTasks} from "../src/lib/grammar/nineteenth-tasks.ts";
import {teachV01} from "./teach-v01.mjs";
import {teachV02} from "./teach-v02.mjs";
import {teachV03} from "./teach-v03.mjs";
import {teachV04} from "./teach-v04.mjs";

export const {units,script}=guidedCollection(nineteenthTasks,{
  V01:teachV01,
  V02:teachV02,
  V03:teachV03,
  V04:teachV04
},{
  "V01": {
    "Mia says she'll meet me at the library today.": {
      "spoken": "“Mia says she'll meet me at the library today.”"
    }
  },
  "V02": {
    "Ben said he worked at a bank.": {
      "spoken": "“Ben said he worked at a bank.”",
      "filter": "atrim=start=0.78,asetpts=PTS-STARTPTS"
    },
    "Jo said the shop opens at nine.": {
      "spoken": "“Jo said the shop opens at nine.”"
    }
  },
  "V03": {
    "Where is the ticket office?": {
      "spoken": "Where IS the ticket office?"
    },
    "He asked where the ticket office was.": {
      "spoken": "“He asked where the ticket office was.”"
    },
    "Jo asked whether the lift was working.": {
      "spoken": "“Jo asked whether the lift was working.”"
    }
  },
  "V04": {
    "The doctor asked if I could open the door by myself.": {
      "spoken": "“The doctor asked if I could open the door by myself.”"
    },
    "Close the side door.": {
      "spoken": "“Close the side door.”"
    },
    "The manager told Mia to call the driver.": {
      "spoken": "The manager told Mia to call the driver"
    },
    "She asked if he could drive.": {
      "spoken": "“She asked if he could drive.”"
    },
    "The teacher told us not to be late.": {
      "spoken": "“The teacher told us not to be late.”"
    }
  }
});
