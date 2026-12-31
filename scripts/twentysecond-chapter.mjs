import {guidedCollection} from "./guided-script.mjs";
import {twentysecondTasks} from "../src/lib/grammar/twentysecond-tasks.ts";
import {teachN01} from "./teach-n01.mjs";
import {teachN02} from "./teach-n02.mjs";
import {teachN03} from "./teach-n03.mjs";
import {teachN04} from "./teach-n04.mjs";
import {teachN05} from "./teach-n05.mjs";
import {teachN10} from "./teach-n10.mjs";
import {teachN06} from "./teach-n06.mjs";
import {teachN07} from "./teach-n07.mjs";
import {teachN08} from "./teach-n08.mjs";
import {teachN09} from "./teach-n09.mjs";

export const {units,script}=guidedCollection(twentysecondTasks,{
  N01:teachN01,
  N02:teachN02,
  N03:teachN03,
  N04:teachN04,
  N05:teachN05,
  N10:teachN10,
  N06:teachN06,
  N07:teachN07,
  N08:teachN08,
  N09:teachN09
},{
  "N01": {
    "The concert hall, a former cinema, seats five hundred.": {
      "filter": "atrim=end=3.46"
    }
  },
  "N07": {
    "This book is easy to read.": {
      "filter": "atrim=start=0.25,asetpts=PTS-STARTPTS"
    }
  }
});
