"use client";

import recordings from "@/lib/grammar/eighth-guided.json";
import {eighthLessons,eighthPractice,type EighthUnit} from "@/lib/grammar/eighth";
import {exampleClass,type LessonLayout} from "./ExampleBoard";
import {MeetingTime,Registration,DeadlineEnd} from "./EventTime";
import {LibraryPlace,Paths,PathEnd,ChooseRoute} from "./RouteScenes";
import {Making,TravelMethod,Company,VerbPairs,MapVerbs,Activity,Swim} from "./LittleWords";
import {Driver,FactorySize,Furniture,Locate,WhichMap,Glasses,FetchItem} from "./Modifiers";
import {BoxOfMaps,MapSubject,LongSubject,KeysEnd} from "./SentenceCore";

const layouts:Record<EighthUnit,LessonLayout>={
  S06:{stages:{0:MeetingTime,2:Registration,3:DeadlineEnd},
    beats:{"0:line":[3.83,5.4],"2:sent":[2.4],"2:done":[2.56,3.95],"3:sum":[1.97,4.12]},
    captions:{"0:line":[[1,1]],"2:sent":[[1,1]],"2:done":[[1,1]],"3:sum":[[2,2]]}},
  S07:{stages:{0:LibraryPlace,1:LibraryPlace,2:Paths,3:PathEnd},
    question:(_,step,value,choose,locked)=>step===3?<ChooseRoute value={value} choose={choose} locked={locked}/>:null,
    beats:{"2:edge":[2,4.72],"3:sum":[1.46,3.71]},captions:{"2:edge":[[1,1]],"3:sum":[[2,2]]}},
  S08:{stages:{0:Making,1:TravelMethod,2:Making,3:Company},
    beats:{"2:photo":[2.91,5.27],"2:tool":[3.58],"3:sum":[4.35]},captions:{"2:tool":[[1,1]],"3:sum":[[1,2]]}},
  S09:{stages:{0:VerbPairs,1:MapVerbs,2:Activity,3:Swim},
    beats:{"3:sum":[1.46,3.65]},captions:{"3:sum":[[2,2]]}},
  C07:{stages:{0:Driver,1:FactorySize,2:Furniture},
    beats:{"2:sum":[2.12,5.8]},captions:{"2:sum":[[1,1]]}},
  C08:{stages:{0:Locate,2:WhichMap,3:Glasses},
    question:(_,step,value,choose,locked)=>step===1?<FetchItem value={value} choose={choose} locked={locked}/>:null,
    beats:{"2:guide":[2.91,5.54],"3:sum":[2.23,6.12]},captions:{"2:guide":[[1,1]],"3:sum":[[1,1]]}},
  B09:{stages:{0:BoxOfMaps,1:MapSubject,2:LongSubject,3:KeysEnd},
    beats:{"1:compare":[3],"1:door":[1.86,3.67],"2:fold":[1.05,2.78],"3:sum":[2.32,5.12]},captions:{"3:sum":[[1,1]]}}
};

export const eighthClassrooms=(Object.keys(layouts) as EighthUnit[]).map(id=>
  exampleClass(8,id,`eighth/${id}`,eighthLessons[id],eighthPractice[id],recordings[id],layouts[id])
);
