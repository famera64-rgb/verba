import {guidedCollection} from "./guided-script.mjs";
import {seventeenthTasks} from "../src/lib/grammar/seventeenth-tasks.ts";
import {teachG01} from "./teach-g01.mjs";
import {teachG02} from "./teach-g02.mjs";
import {teachG03} from "./teach-g03.mjs";
import {teachG04} from "./teach-g04.mjs";
import {teachG05} from "./teach-g05.mjs";
import {teachG06} from "./teach-g06.mjs";
import {teachG07} from "./teach-g07.mjs";
import {teachG08} from "./teach-g08.mjs";
import {teachU16} from "./teach-u16.mjs";
import {teachG09} from "./teach-g09.mjs";
import {teachG10} from "./teach-g10.mjs";
import {teachU12} from "./teach-u12.mjs";
import {teachU13} from "./teach-u13.mjs";
import {teachU14} from "./teach-u14.mjs";

export const {units,script}=guidedCollection(seventeenthTasks,{
  G01:teachG01,
  G02:teachG02,
  G03:teachG03,
  G04:teachG04,
  G05:teachG05,
  G06:teachG06,
  G07:teachG07,
  G08:teachG08,
  U16:teachU16,
  G09:teachG09,
  G10:teachG10,
  U12:teachU12,
  U13:teachU13,
  U14:teachU14
},{
  "G01": {
    "We plan to travel in June.": {
      "spoken": "We plan to travel in June"
    }
  },
  "G02": {
    "Mia plans to meet Tom at noon.": {
      "spoken": "Mia plans to meet Tom at noon"
    }
  },
  "G04": {
    "We stopped to talk.": {
      "spoken": "We stopped to talk"
    },
    "Remember to lock the door.": {
      "spoken": "Remember to lock the door"
    },
    "I remembered to lock the door.": {
      "spoken": "I remembered to lock the door"
    }
  },
  "G05": {
    "I want Mia to be met at the airport.": {
      "spoken": "I want Mia to be met at the airport"
    },
    "The coach wants the room to be cleaned.": {
      "spoken": "“The coach wants the room to be cleaned.”"
    }
  },
  "G06": {
    "Waiting for the bus, Jo called her dad.": {
      "spoken": "Waiting for the bus, Jo called her dad"
    }
  },
  "G07": {
    "It would be dangerous to drive in this fog.": {
      "spoken": "It would be dangerous to drive in this fog"
    }
  },
  "G08": {
    "I saw Jo crossing the street.": {
      "spoken": "I saw Jo crossing the street"
    },
    "I heard Mia singing the song.": {
      "spoken": "I heard Mia singing the song"
    }
  },
  "U16": {
    "We were made to run.": {
      "spoken": "“We were made to run.”"
    },
    "We were allowed to rest.": {
      "spoken": "We were allowed to rest"
    },
    "They let me use this computer.": {
      "spoken": "They let me use this computer"
    }
  },
  "G09": {
    "Jo wants the report to be checked today.": {
      "spoken": "Jo wants the report to be checked today"
    },
    "Ben enjoys photographing people.": {
      "spoken": "“Ben enjoys photographing people.”"
    },
    "Jo wants the report to be checked by Mia.": {
      "spoken": "Jo wants the report to be checked by Mia"
    }
  },
  "G10": {
    "Ben seems to have won the race.": {
      "spoken": "“Ben seems to have won the race.”"
    }
  },
  "U12": {
    "The guide told us where to meet.": {
      "spoken": "The guide told us where to meet"
    }
  },
  "U13": {
    "Mia used to cycle to work.": {
      "spoken": "Mia used to cycle to work"
    },
    "Ben is used to cycling to work.": {
      "spoken": "“Ben is used to cycling to work.”"
    }
  },
  "U14": {
    "I haven't decided to sign up.": {
      "spoken": "“I haven't decided to sign up.”"
    }
  }
});
