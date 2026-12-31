import {guidedCollection} from "./guided-script.mjs";
import {twentyfirstTasks} from "../src/lib/grammar/twentyfirst-tasks.ts";
import {teachM09} from "./teach-m09.mjs";
import {teachM03} from "./teach-m03.mjs";
import {teachM04} from "./teach-m04.mjs";
import {teachM06} from "./teach-m06.mjs";
import {teachM07} from "./teach-m07.mjs";
import {teachM05} from "./teach-m05.mjs";
import {teachM08} from "./teach-m08.mjs";
import {teachM10} from "./teach-m10.mjs";
import {teachV08} from "./teach-v08.mjs";
import {teachV09} from "./teach-v09.mjs";

export const {units,script}=guidedCollection(twentyfirstTasks,{
  M09:teachM09,
  M03:teachM03,
  M04:teachM04,
  M06:teachM06,
  M07:teachM07,
  M05:teachM05,
  M08:teachM08,
  M10:teachM10,
  V08:teachV08,
  V09:teachV09
},{
  "M04": {
    "Only when the road is open can we leave.": {
      "filter": "atrim=end=2.55"
    }
  }
});
