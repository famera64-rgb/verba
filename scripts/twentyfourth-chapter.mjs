import {guidedCollection} from "./guided-script.mjs";
import {twentyfourthTasks} from "../src/lib/grammar/twentyfourth-tasks.ts";
import {teachP01} from "./teach-p01.mjs";
import {teachP02} from "./teach-p02.mjs";
import {teachP03} from "./teach-p03.mjs";
import {teachP04} from "./teach-p04.mjs";
import {teachP05} from "./teach-p05.mjs";
import {teachP06} from "./teach-p06.mjs";
import {teachP09} from "./teach-p09.mjs";
import {teachP10} from "./teach-p10.mjs";
import {teachP07} from "./teach-p07.mjs";
import {teachP08} from "./teach-p08.mjs";

export const {units,script}=guidedCollection(twentyfourthTasks,{
  P01:teachP01,
  P02:teachP02,
  P03:teachP03,
  P04:teachP04,
  P05:teachP05,
  P06:teachP06,
  P09:teachP09,
  P10:teachP10,
  P07:teachP07,
  P08:teachP08
},{
  "P01": {
    "The tickets that we sent on Friday arrived today.": {
      "filter": "asplit=2[a][b];[a]atrim=end=1.305[v];[b]atrim=start=1.67,asetpts=PTS-STARTPTS[w];[v][w]concat=n=2:v=0:a=1"
    }
  }
});
