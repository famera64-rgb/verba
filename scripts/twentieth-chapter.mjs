import {guidedCollection} from "./guided-script.mjs";
import {twentiethTasks} from "../src/lib/grammar/twentieth-tasks.ts";
import {teachV05} from "./teach-v05.mjs";
import {teachL05} from "./teach-l05.mjs";
import {teachL06} from "./teach-l06.mjs";
import {teachL09} from "./teach-l09.mjs";
import {teachL10} from "./teach-l10.mjs";
import {teachL08} from "./teach-l08.mjs";
import {teachL07} from "./teach-l07.mjs";
import {teachV06} from "./teach-v06.mjs";
import {teachV07} from "./teach-v07.mjs";

export const {units,script}=guidedCollection(twentiethTasks,{
  V05:teachV05,
  L05:teachL05,
  L06:teachL06,
  L09:teachL09,
  L10:teachL10,
  L08:teachL08,
  L07:teachL07,
  V06:teachV06,
  V07:teachV07
},{
  "L06": {
    "The alarm failed.": {
      "filter": "atrim=end=1.50"
    }
  }
});
