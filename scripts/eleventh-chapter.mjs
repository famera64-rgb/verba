import {guidedCollection} from "./guided-script.mjs";
import {eleventhTasks} from "../src/lib/grammar/eleventh-tasks.ts";
import {teachD03} from "./teach-d03.mjs";
import {teachD04} from "./teach-d04.mjs";
import {teachT08} from "./teach-t08.mjs";
import {teachT09} from "./teach-t09.mjs";
import {teachD05} from "./teach-d05.mjs";
import {teachT10} from "./teach-t10.mjs";
import {teachT11} from "./teach-t11.mjs";
import {teachT12} from "./teach-t12.mjs";
import {teachT13} from "./teach-t13.mjs";
import {teachT14} from "./teach-t14.mjs";
import {teachT15} from "./teach-t15.mjs";
import {teachT16} from "./teach-t16.mjs";
import {teachT17} from "./teach-t17.mjs";

export const {units,script}=guidedCollection(eleventhTasks,{
  D03:teachD03,
  D04:teachD04,
  T08:teachT08,
  T09:teachT09,
  D05:teachD05,
  T10:teachT10,
  T11:teachT11,
  T12:teachT12,
  T13:teachT13,
  T14:teachT14,
  T15:teachT15,
  T16:teachT16,
  T17:teachT17
},{
  "D03": {
    "Ben has charged the battery.": {
      "spoken": "Ben HAS charged the battery."
    },
    "We’ve been here since last June.": {
      "spoken": "“We’ve been here since last June.”"
    },
    "She has been our captain for three years.": {
      "spoken": "She has been our captain for THREE years."
    }
  },
  "D04": {
    "I got to the station at eight.": {
      "spoken": "“I got to the station at eight.”"
    },
    "The film had already started.": {
      "spoken": "“The film had already started.”"
    },
    "The train had already left.": {
      "spoken": "The train HAD already left."
    }
  },
  "T08": {
    "She has been our coach for two years.": {
      "spoken": "She HAS been our coach for two years."
    }
  },
  "T09": {
    "We had been practicing for two hours.": {
      "spoken": "We HAD been practicing for two hours."
    },
    "Ben arrived at noon. I had been waiting for four hours.": {
      "spoken": "“Ben arrived at noon. I had been waiting for four hours.”"
    },
    "We stopped at five. We had been working for two hours.": {
      "spoken": "We stopped at five. We HAD been working for two hours."
    }
  },
  "D05": {
    "I’ve written three pages.": {
      "spoken": "“I’ve written three pages.”"
    },
    "I’ve packed six boxes.": {
      "spoken": "“I’ve packed six boxes.”"
    },
    "I had been writing for an hour.": {
      "spoken": "I had been writing for an hour"
    },
    "By then, we had sold twenty tickets.": {
      "spoken": "By then, WE had sold twenty tickets."
    }
  },
  "T10": {
    "The show will start at nine.": {
      "spoken": "The show will start AT nine."
    }
  },
  "T11": {
    "By Friday, I’ll have finished two interviews.": {
      "spoken": "By Friday, I’ll have finished two interviews"
    },
    "We’ll have moved out by next Monday.": {
      "spoken": "“We’ll have moved out by next Monday.”"
    },
    "I’ll have fixed the bike by Saturday.": {
      "spoken": "“I’ll have fixed the bike by Saturday.”"
    },
    "She will have finished the book by next week.": {
      "spoken": "“She will have finished the book by next week.”"
    }
  },
  "T12": {
    "By ten, we’ll have covered two hundred kilometers.": {
      "spoken": "By TEN, we'll have covered two hundred kilometers."
    }
  },
  "T13": {
    "She was going to buy a ticket, but the show was sold out.": {
      "spoken": "She was GOING to buy a ticket, but the show was sold out."
    }
  },
  "T16": {
    "She thought she would have been training for six months by then.": {
      "spoken": "“She thought she would have been training for six months by then.”"
    },
    "He said he would have been coaching the team for a year by May.": {
      "spoken": "He said he would have been coaching the TEAM for a year by May."
    }
  },
  "T17": {
    "There used to be a pond here.": {
      "spoken": "There USED to be a pond here."
    },
    "One Friday, I lost my keys there.": {
      "spoken": "“One Friday, I lost my keys there.”"
    }
  }
});
