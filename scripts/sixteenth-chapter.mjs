import {guidedCollection} from "./guided-script.mjs";
import {sixteenthTasks} from "../src/lib/grammar/sixteenth-tasks.ts";
import {teachJ01} from "./teach-j01.mjs";
import {teachJ02} from "./teach-j02.mjs";
import {teachJ03} from "./teach-j03.mjs";
import {teachJ04} from "./teach-j04.mjs";
import {teachJ05} from "./teach-j05.mjs";
import {teachJ06} from "./teach-j06.mjs";
import {teachJ07} from "./teach-j07.mjs";
import {teachJ08} from "./teach-j08.mjs";
import {teachJ09} from "./teach-j09.mjs";
import {teachU09} from "./teach-u09.mjs";
import {teachU10} from "./teach-u10.mjs";
import {teachU11} from "./teach-u11.mjs";

export const {units,script}=guidedCollection(sixteenthTasks,{
  J01:teachJ01,
  J02:teachJ02,
  J03:teachJ03,
  J04:teachJ04,
  J05:teachJ05,
  J06:teachJ06,
  J07:teachJ07,
  J08:teachJ08,
  J09:teachJ09,
  U09:teachU09,
  U10:teachU10,
  U11:teachU11
},{
  "J01": {
    "We ate after we took a walk.": {
      "filter": "asplit=2[a][b];[a]atrim=end=0.51,apad=pad_dur=0.04[v];[b]atrim=start=0.8,asetpts=PTS-STARTPTS[w];[v][w]concat=n=2:v=0:a=1,atempo=1"
    }
  },
  "J03": {
    "We'll play outside if it doesn't rain.": {
      "filter": "asplit=2[a][b];[a]atrim=end=1.24,apad=pad_dur=0.04[v];[b]atrim=start=1.46,asetpts=PTS-STARTPTS[w];[v][w]concat=n=2:v=0:a=1,atempo=1"
    },
    "I'll ride my bike unless it snows.": {
      "spoken": "I'll ride my bike unless it snows"
    },
    "The game starts at ten unless there is a power cut.": {
      "spoken": "The game starts at ten unless there is a power cut"
    }
  },
  "J04": {
    "They kept playing although it was cold.": {
      "filter": "atrim=end=1.74"
    }
  },
  "J08": {
    "You can vote only if you are a member.": {
      "filter": "asplit=2[a][b];[a]atrim=end=0.71,apad=pad_dur=0.04[v];[b]atrim=start=0.97,asetpts=PTS-STARTPTS[w];[v][w]concat=n=2:v=0:a=1,atempo=1"
    },
    "We'll let you in only if you have a ticket.": {
      "spoken": "We'll let you in only if you have a ticket",
      "filter": "atempo=0.905"
    },
    "We'll reply tomorrow if you send the form today.": {
      "spoken": "We'll reply tomorrow if you send the form today"
    }
  },
  "J09": {
    "Whatever happens, we'll stay together.": {
      "filter": "atrim=end=2.09"
    }
  },
  "U09": {
    "Wait where the path ends.": {
      "filter": "atrim=start=0.835,asetpts=PTS-STARTPTS"
    },
    "Leave the bag where I can see it.": {
      "filter": "atrim=end=1.74"
    },
    "Stop where the two paths meet.": {
      "spoken": "Stop where the two paths meet"
    }
  },
  "U11": {
    "We'll get off when the bus stops.": {
      "filter": "asplit=2[a][b];[a]atrim=end=0.95,apad=pad_dur=0.05[v];[b]atrim=start=1.29,asetpts=PTS-STARTPTS[w];[v][w]concat=n=2:v=0:a=1,atempo=1"
    },
    "I don't know if the flight will be late.": {
      "spoken": "I don't know if the flight will be late"
    }
  },
  "J05": {
    "It snowed all night, so that the road was blocked.": {
      "spoken": "It snowed all night, so that the road was blocked"
    },
    "I sent Jo a copy so that she could check the dates.": {
      "filter": "asplit=2[a][b];[a]atrim=end=2.5,apad=pad_dur=0.04[v];[b]atrim=start=2.89,asetpts=PTS-STARTPTS[w];[v][w]concat=n=2:v=0:a=1,atempo=1"
    }
  },
  "J07": {
    "As the music was too loud, we moved back.": {
      "spoken": "As the music was too loud, we moved back"
    },
    "Hold the camera as I showed you.": {
      "spoken": "Hold the camera as I showed you",
      "filter": "atrim=end=1.615,afade=t=out:st=1.58:d=0.035"
    }
  }
});
