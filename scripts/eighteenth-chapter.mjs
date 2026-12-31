import {guidedCollection} from "./guided-script.mjs";
import {eighteenthTasks} from "../src/lib/grammar/eighteenth-tasks.ts";
import {teachH01} from "./teach-h01.mjs";
import {teachH02} from "./teach-h02.mjs";
import {teachH03} from "./teach-h03.mjs";
import {teachH04} from "./teach-h04.mjs";
import {teachH05} from "./teach-h05.mjs";
import {teachH06} from "./teach-h06.mjs";
import {teachH07} from "./teach-h07.mjs";
import {teachH08} from "./teach-h08.mjs";
import {teachH09} from "./teach-h09.mjs";
import {teachH10} from "./teach-h10.mjs";
import {teachJ10} from "./teach-j10.mjs";
import {teachU15} from "./teach-u15.mjs";

export const {units,script}=guidedCollection(eighteenthTasks,{
  H01:teachH01,
  H02:teachH02,
  H03:teachH03,
  H04:teachH04,
  H05:teachH05,
  H06:teachH06,
  H07:teachH07,
  H08:teachH08,
  H09:teachH09,
  H10:teachH10,
  J10:teachJ10,
  U15:teachU15
},{
  "H01": {
    "The woman taking photos is my aunt.": {
      "spoken": "The woman taking photos is my aunt"
    },
    "Passengers waiting by the ticket office should stay here.": {
      "spoken": "“Passengers waiting by the ticket office should stay here.”"
    },
    "The visitors waiting for a guide looked cold.": {
      "spoken": "The visitors waiting for a GUIDE looked cold."
    }
  },
  "H02": {
    "The files sent on Monday arrived today.": {
      "spoken": "“The files sent on Monday arrived today.”"
    },
    "The screen shows the time that has elapsed since the start.": {
      "spoken": "“The screen shows the time that has elapsed since the start.”"
    }
  },
  "H03": {
    "I have a letter to write.": {
      "spoken": "“I have a letter to write.”"
    },
    "Their decision to leave surprised me.": {
      "spoken": "“Their decision to leave surprised me.”"
    },
    "Their plan to open a cafe sounds exciting.": {
      "spoken": "“Their plan to open a cafe sounds exciting.”"
    }
  },
  "H04": {
    "I called Ben to ask for help, but he didn't answer.": {
      "spoken": "I called Ben TO ask for help, but he didn't answer."
    },
    "Mia went to the shop to buy bread.": {
      "spoken": "Mia went to the shop to buy bread"
    }
  },
  "H05": {
    "We reached the station, only to find that the train had left.": {
      "spoken": "“We reached the station, only to find that the train had left.”"
    },
    "I called only to ask a question.": {
      "spoken": "“I called only to ask a question.”"
    }
  },
  "H06": {
    "Walking into the room took courage.": {
      "spoken": "“Walking into the room took courage.”"
    },
    "The doors opened late, leaving us outside for an hour.": {
      "spoken": "“The doors opened late, leaving us outside for an hour.”"
    },
    "While Mia was cooking dinner, she heard a knock.": {
      "spoken": "While Mia was cooking dinner, she heard a knock"
    }
  },
  "H07": {
    "Encouraged by the applause, the dancers returned to the stage.": {
      "spoken": "“Encouraged by the applause, the dancers returned to the stage.”"
    },
    "Frightened by the thunder, Ben hurried inside.": {
      "spoken": "“Frightened by the thunder, Ben hurried inside.”"
    }
  },
  "H08": {
    "Weather permitting, the players will train outside.": {
      "spoken": "“Weather permitting, the players will train outside.”"
    },
    "The wind rising, we turned back.": {
      "spoken": "“The wind rising, we turned back.”"
    }
  },
  "H09": {
    "I left with the door closed and the light on.": {
      "spoken": "“I left with the door closed and the light on.”"
    },
    "I sat down with the keys in my pocket.": {
      "spoken": "“I sat down with the keys in my pocket.”"
    }
  },
  "J10": {
    "While you are using the machine, you must wear gloves.": {
      "spoken": "While you ARE using the machine, you must wear gloves."
    },
    "If they are used incorrectly, these batteries may overheat.": {
      "spoken": "“If they are used incorrectly, these batteries may overheat.”"
    },
    "While you are setting the timer, hold this button down.": {
      "spoken": "While you ARE setting the timer, hold this button down."
    },
    "If they are stored properly, the seeds can last for years.": {
      "spoken": "“If they are stored properly, the seeds can last for years.”"
    }
  },
  "U15": {
    "I repaired my bike.": {
      "spoken": "“I repaired my bike.”",
      "filter": "atrim=end=1.42"
    },
    "Mia had her piano tuned.": {
      "spoken": "Mia had her piano TUNED."
    }
  }
});
