"use client";

import recordings from "@/lib/grammar/ninth-guided.json";
import {ninthLessons,ninthPractice,type NinthUnit} from "@/lib/grammar/ninth";
import {exampleClass,type LessonLayout} from "./ExampleBoard";
import {Bell,FindCable,Gaze,Keys,MicPronoun,MicSwitch,OnStage,QuietRoom,Reached,Senses,Stopped,ThemSlot} from "./VerbUse";
import {Band,Cables,Everyone,GroupEnd,Half,NumberEnd,PastPair,Ready,Seats,Volunteers,WorkEnd,Working} from "./Agreement";

const layouts:Record<NinthUnit,LessonLayout>={
  S10:{stages:{0:Stopped,2:Reached,3:Bell},
    beats:{"2:dict":[5.08],"2:explain":[1.56,5.39],"3:sum":[1.66,3.94]},
    captions:{"2:dict":[[1,1]],"3:sum":[[2,2]]}},
  S11:{stages:{0:MicSwitch,1:MicPronoun,2:FindCable,3:Keys},
    question:(_,step,value,choose,locked)=>step===1?<ThemSlot value={value} choose={choose} locked={locked}/>:null,
    beats:{"2:catsZh":[1.49],"2:keepZh":[1.85],"2:contrast":[.53,2.36],"3:sum":[1.66,4.37]},
    captions:{"3:sum":[[2,2]]}},
  S12:{stages:{0:Senses,1:Gaze,2:QuietRoom,3:OnStage},
    beats:{"1:two":[2.91,4.66],"3:sum":[1.72,3.67,5.82]},
    captions:{"1:two":[[1,1]],"3:sum":[[2,2]]}},
  D09:{stages:{0:Ready,1:Cables,2:Working,3:PastPair,4:WorkEnd},entries:{3:["check","检查","recall"]},
    beats:{"0:key":[3.65],"2:cross":[1.76,4.48],"2:tryZh":[1.85],"2:singleZh":[1.8,2.55,4.33],
      "2:resultZh":[2.5,4.14,4.96,6.57],"2:watch":[4.67],"3:be":[1.7,3.59],"4:sum":[2.77,5.5]},
    captions:{"0:key":[[1,1]],"2:cross":[[1,1]],"2:tryZh":[[1,1]],"2:singleZh":[[1,1]],
      "2:resultZh":[[1,1],[3,2]],"2:watch":[[1,2]],"3:be":[[2,2]],"4:sum":[[1,1]]}},
  D10:{stages:{0:Half,1:Seats,2:Volunteers,3:NumberEnd},
    beats:{"0:compare":[1.84,4.1],"2:compare":[3.12],"3:sum":[2.34,5.42]},
    captions:{"0:compare":[[1,1]],"2:compare":[[1,1]],"3:sum":[[2,2]]}},
  S13:{stages:{0:Everyone,1:Everyone,2:Band,3:GroupEnd},entries:{2:["have","有"]},
    beats:{"3:sum":[2.15,4.01]},captions:{"3:sum":[[2,2]]}}
};

export const ninthClassrooms=(Object.keys(layouts) as NinthUnit[]).map(id=>
  exampleClass(9,id,`ninth/${id}`,ninthLessons[id],ninthPractice[id],recordings[id],layouts[id])
);
