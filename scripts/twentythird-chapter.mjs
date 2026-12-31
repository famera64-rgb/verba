import {guidedCollection} from "./guided-script.mjs";
import {twentythirdTasks} from "../src/lib/grammar/twentythird-tasks.ts";
import {teachO01} from "./teach-o01.mjs";
import {teachO02} from "./teach-o02.mjs";
import {teachO05} from "./teach-o05.mjs";
import {teachO06} from "./teach-o06.mjs";
import {teachO07} from "./teach-o07.mjs";
import {teachO08} from "./teach-o08.mjs";
import {teachO03} from "./teach-o03.mjs";
import {teachO04} from "./teach-o04.mjs";
import {teachO09} from "./teach-o09.mjs";
import {teachO10} from "./teach-o10.mjs";

export const {units,script}=guidedCollection(twentythirdTasks,{
  O01:teachO01,
  O02:teachO02,
  O05:teachO05,
  O06:teachO06,
  O07:teachO07,
  O08:teachO08,
  O03:teachO03,
  O04:teachO04,
  O09:teachO09,
  O10:teachO10
},{
  "O04": {
    "Please lock the side door.": {
      "spoken": "Please, lock the side door."
    }
  },
  "O06": {
    "The train left at ten.": {
      "spoken": "The train left at TEN."
    }
  }
});
