import {guidedCollection} from "./guided-script.mjs";
import {twelfthTasks} from "../src/lib/grammar/twelfth-tasks.ts";
import {teachL01} from "./teach-l01.mjs";
import {teachU01} from "./teach-u01.mjs";
import {teachU02} from "./teach-u02.mjs";
import {teachL02} from "./teach-l02.mjs";
import {teachK07} from "./teach-k07.mjs";
import {teachL03} from "./teach-l03.mjs";
import {teachL04} from "./teach-l04.mjs";
import {teachD07} from "./teach-d07.mjs";
import {teachD08} from "./teach-d08.mjs";
import {teachU03} from "./teach-u03.mjs";
import {teachU04} from "./teach-u04.mjs";
import {teachK08} from "./teach-k08.mjs";
import {teachK09} from "./teach-k09.mjs";
import {teachK10} from "./teach-k10.mjs";

export const {units,script}=guidedCollection(twelfthTasks,{
  L01:teachL01,
  U01:teachU01,
  U02:teachU02,
  L02:teachL02,
  K07:teachK07,
  L03:teachL03,
  L04:teachL04,
  D07:teachD07,
  D08:teachD08,
  U03:teachU03,
  U04:teachU04,
  K08:teachK08,
  K09:teachK09,
  K10:teachK10
},{
  "L01": {
    "Ben can fix cameras.": {
      "spoken": "Ben CAN fix cameras."
    },
    "Ben might fix the projector.": {
      "spoken": "“BEN might fix the projector.”"
    },
    "Ben fixes cameras.": {
      "spoken": "Ben fixes cameras"
    },
    "Everyone must wear a badge.": {
      "spoken": "“Everyone must wear a badge.”"
    }
  },
  "U01": {
    "Could you check the address?": {
      "spoken": "Could you check the address？"
    }
  },
  "K10": {
    "Ben rarely eats out.": {
      "spoken": "“Ben rarely eats out.”"
    },
    "I hardly ever eat breakfast here.": {
      "spoken": "“I hardly ever eat breakfast here.”"
    },
    "We have little time. Let’s go now.": {
      "spoken": "We have LITTLE time. Let’s go now."
    },
    "A little bird landed on the table.": {
      "spoken": "“A little bird landed on the table.”"
    }
  },
  "U02": {
    "Yesterday, we had to leave at six.": {
      "spoken": "“Yesterday, we had to leave at six.”"
    }
  },
  "L02": {
    "The audience must love the show.": {
      "spoken": "“The audience must love the show.”"
    },
    "The staff must be inside.": {
      "spoken": "“The staff must be inside.”"
    }
  },
  "K07": {
    "I work on Friday, not on Thursday.": {
      "spoken": "I work on Friday, NOT on Thursday."
    },
    "Meet me at the gate, not in the hall.": {
      "spoken": "Meet me at the gate, NOT in the hall."
    },
    "I didn’t promise to go out.": {
      "spoken": "I DIDN’T promise to go out."
    }
  },
  "L04": {
    "The train should have arrived by now.": {
      "spoken": "“The train should have arrived by now.”"
    }
  },
  "D07": {
    "Ben sent the parcel.": {
      "spoken": "“Ben sent the parcel.”"
    },
    "The mail is collected every morning.": {
      "spoken": "“The mail is collected every morning.”"
    },
    "The invitation was sent to Anna on Friday.": {
      "spoken": "“The invitation was sent to Anna on Friday.”"
    }
  },
  "D08": {
    "The microphone has been checked.": {
      "spoken": "The microphone has been CHECKED.",
      "filter": "atrim=start=1.22,asetpts=PTS-STARTPTS"
    },
    "The screen has been cleaned.": {
      "spoken": "“The screen HAS been cleaned.”"
    },
    "The lights have been installed upstairs.": {
      "spoken": "“The lights have been installed upstairs.”"
    }
  },
  "U03": {
    "The cats were taken care of while we were away.": {
      "spoken": "The cats were taken care of while we were away"
    }
  },
  "U04": {
    "The windows stayed closed all morning.": {
      "spoken": "“The windows stayed closed all morning.”"
    }
  },
  "K09": {
    "Such requests are not unusual.": {
      "spoken": "“Such requests are not unusual.”"
    }
  }
});
