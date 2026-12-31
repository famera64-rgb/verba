import {guidedCollection} from "./guided-script.mjs";
import {fourteenthTasks} from "../src/lib/grammar/fourteenth-tasks.ts";
import {teachF05} from "./teach-f05.mjs";
import {teachF06} from "./teach-f06.mjs";
import {teachF07} from "./teach-f07.mjs";
import {teachF08} from "./teach-f08.mjs";
import {teachF09} from "./teach-f09.mjs";
import {teachF10} from "./teach-f10.mjs";
import {teachU07} from "./teach-u07.mjs";

export const {units,script}=guidedCollection(fourteenthTasks,{
  F05:teachF05,
  F06:teachF06,
  F07:teachF07,
  F08:teachF08,
  F09:teachF09,
  F10:teachF10,
  U07:teachU07
},{
  "F09": {
    "We left home late, which made us miss the bus.": {
      "spoken": "We left home late, which MADE us miss the bus."
    }
  },
  "F05": {
    "His bag was missing.": {
      "spoken": "His bag was missing"
    },
    "We entered a room whose windows faced south.": {
      "spoken": "We entered a room whose windows faced south"
    },
    "I met the artist whose work you bought.": {
      "spoken": "“I met the artist whose work you bought.”"
    },
    "You bought the artist’s work.": {
      "spoken": "You bought the artist’s work!"
    }
  },
  "F06": {
    "The day when we arrived.": {
      "spoken": "“The day when we arrived.”"
    },
    "Is this the date that you picked?": {
      "spoken": "“Is this the date that you picked?”"
    }
  },
  "F07": {
    "I spoke to a librarian.": {
      "spoken": "“I spoke to a librarian.”"
    },
    "The librarian who I spoke to was helpful.": {
      "spoken": "“The librarian who I spoke to was helpful.”"
    },
    "The librarian to whom I spoke was helpful.": {
      "spoken": "The librarian to whom I spoke was helpful"
    },
    "The chair on which I sat was broken.": {
      "spoken": "“The chair on which I sat was broken.”"
    },
    "The artist I worked with.": {
      "spoken": "“The artist I worked with.”"
    }
  },
  "F08": {
    "Our four members, who booked seats, will get tickets.": {
      "spoken": "Our four members, ... who booked seats, ... will get tickets."
    },
    "Our readers, who signed up, must come.": {
      "spoken": "Our readers — who signed up — must come."
    },
    "The students who live nearby came.": {
      "spoken": "“The students who live nearby came.”"
    },
    "The three guards, who arrived early, got the keys.": {
      "spoken": "The three guards — who arrived early — got the keys."
    }
  },
  "F10": {
    "I saw two children with a man who was holding a camera.": {
      "spoken": "“I saw two children with a man who was holding a camera.”"
    },
    "I saw a man by a musician who was singing.": {
      "spoken": "“I saw a man by a musician who was singing.”"
    }
  },
  "U07": {
    "Anna, who we met yesterday, is here.": {
      "spoken": "“Anna, who we met yesterday, is here.”"
    },
    "This book, which I bought last week, is hers.": {
      "spoken": "“This book, which I bought last week, is hers.”"
    }
  }
});
