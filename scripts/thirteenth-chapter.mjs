import {guidedCollection} from "./guided-script.mjs";
import {thirteenthTasks} from "../src/lib/grammar/thirteenth-tasks.ts";
import {teachA09} from "./teach-a09.mjs";
import {teachA10} from "./teach-a10.mjs";
import {teachE01} from "./teach-e01.mjs";
import {teachE02} from "./teach-e02.mjs";
import {teachE03} from "./teach-e03.mjs";
import {teachE04} from "./teach-e04.mjs";
import {teachE05} from "./teach-e05.mjs";
import {teachE06} from "./teach-e06.mjs";
import {teachE07} from "./teach-e07.mjs";
import {teachE08} from "./teach-e08.mjs";
import {teachE09} from "./teach-e09.mjs";
import {teachE10} from "./teach-e10.mjs";
import {teachK03} from "./teach-k03.mjs";
import {teachK05} from "./teach-k05.mjs";
import {teachU05} from "./teach-u05.mjs";
import {teachU06} from "./teach-u06.mjs";

export const {units,script}=guidedCollection(thirteenthTasks,{
  A09:teachA09,
  A10:teachA10,
  E01:teachE01,
  E02:teachE02,
  E03:teachE03,
  E04:teachE04,
  E05:teachE05,
  E06:teachE06,
  E07:teachE07,
  E08:teachE08,
  E09:teachE09,
  E10:teachE10,
  K03:teachK03,
  K05:teachK05,
  U05:teachU05,
  U06:teachU06
},{
  "E01": {
    "We left early because the roads were icy.": {
      "filter": "asplit=2[a][b];[a]atrim=end=2.047,apad=pad_dur=0.05[v];[b]atrim=start=2.292,asetpts=PTS-STARTPTS[w];[v][w]concat=n=2:v=0:a=1,atempo=1"
    },
    "I was reading when Dad called.": {
      "spoken": "“I was reading when Dad called.”"
    }
  },
  "A09": {
    "Choose the garden or the tower.": {
      "spoken": "“Choose the garden or the tower.”"
    },
    "The garden is open, but the tower is closed.": {
      "spoken": "“The garden is open, but the tower is closed.”"
    },
    "Would you like to walk or take a bus?": {
      "spoken": "Would you like to walk OR take a bus?"
    }
  },
  "A10": {
    "After dinner, we lock the gate.": {
      "spoken": "After dinner, we lock the gate"
    }
  },
  "E02": {
    "Mia tests the screen.": {
      "spoken": "Mia tests the screen"
    },
    "The doors opened, and the guests walked in.": {
      "spoken": "“The doors opened, and the guests walked in.”"
    }
  },
  "E03": {
    "Nina thanked Leo and cleared the tables.": {
      "spoken": "Nina thanked Leo AND cleared the tables."
    },
    "Sara waved to Kim and called a taxi.": {
      "spoken": "Sara waved to Kim AND called a taxi."
    }
  },
  "E04": {
    "We need two lamps and three chairs.": {
      "spoken": "“We need two lamps and three chairs.”"
    },
    "Please bring a long and narrow shelf.": {
      "spoken": "“Please bring a long and narrow shelf.”"
    }
  },
  "E05": {
    "Please either book online or pay at the door.": {
      "spoken": "“Please either book online or pay at the door.”"
    }
  },
  "E06": {
    "We’ll meet not on Friday but on Monday.": {
      "spoken": "“We’ll meet not on Friday but on Monday.”"
    }
  },
  "E08": {
    "Mia brought bread, and Ben fruit.": {
      "spoken": "“Mia brought bread, and Ben fruit.”"
    },
    "I work downstairs, and Jo upstairs.": {
      "spoken": "“I work downstairs, and Jo upstairs.”"
    }
  },
  "E09": {
    "Old photos and letters.": {
      "spoken": "“Old photos and letters.”"
    },
    "Used chairs and tables for sale.": {
      "spoken": "“Used chairs and tables for sale.”"
    },
    "Red bags and hats. Every hat is white.": {
      "spoken": "“Red bags and hats. Every hat is white.”"
    }
  },
  "E10": {
    "You can print forms, scan cards and take photos.": {
      "spoken": "You can print forms, SCAN cards and take photos."
    }
  },
  "K03": {
    "I call Jo more often than Ben does.": {
      "spoken": "I CALL Jo more often than Ben does."
    }
  },
  "K05": {
    "The more tickets we buy, the more money we spend.": {
      "spoken": "The MORE tickets we buy, the MORE money we spend."
    },
    "The fewer bags we carry, the faster we walk.": {
      "spoken": "“The fewer bags we carry, the faster we walk.”"
    }
  },
  "U05": {
    "Either Jack or Jill has the key.": {
      "spoken": "“Either Jack or Jill has the key.”"
    }
  },
  "U06": {
    "Because the pool is closed, please use the other pool.": {
      "spoken": "“Because the pool is closed, please use the other pool.”"
    },
    "The bus is full. Wait here.": {
      "spoken": "The bus is full. WAIT here."
    }
  }
});
