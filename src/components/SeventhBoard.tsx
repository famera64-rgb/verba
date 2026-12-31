"use client";

import recordings from "@/lib/grammar/seventh-guided.json";
import {seventhLessons,seventhPractice,type SeventhUnit} from "@/lib/grammar/seventh";
import {exampleClass,type LessonLayout} from "./ExampleBoard";
import {AdjectiveOrder,DescriptionSummary,FeelingEnd,FeelingWords,Frequency,Identify,Manner,MannerEnd,
  MannerForms,MidPosition,PlaceTime,Reaction} from "./DescriptionScenes";
import {EnoughRoom,EqualBags,PriceTags,RopeLength,Lengths,Meter,Routes,SeatCount,WeightLesson} from "./ComparisonScenes";
import {EnoughEnd,EnoughSide,EnoughSlot,EqualityEnd,FinalY,FrequencyEnd,LongerWords,ShortWords,TwoViews} from "./ComparisonForms";

const layouts:Record<SeventhUnit,LessonLayout>={
  S01:{
    stages:{0:Identify,1:AdjectiveOrder,2:DescriptionSummary},
    beats:{"1:order":[2.06,3.26],"2:sum":[3.42]},captions:{"2:sum":[[1,1]]}
  },
  S02:{
    stages:{0:Reaction,1:Reaction,2:FeelingWords,3:FeelingEnd},
    entries:{3:["interest","使感兴趣"]},
    beats:{"0:rule":[2.66,4.5],"1:switch":[1.28],"2:e":[4.18],"3:sum":[3.62,5.59]},
    captions:{"2:e":[[1,2]],"3:sum":[[2,1]]}
  },
  S03:{
    stages:{0:Frequency,1:MidPosition,2:FrequencyEnd},
    beats:{"0:rate":[3.1],"0:end":[1.64,4.38],"2:sum":[1.73,4.51]},captions:{"0:end":[[2,2]],"2:sum":[[2,2]]}
  },
  S04:{
    stages:{0:Manner,1:MannerForms,2:PlaceTime,3:MannerEnd},
    entries:{2:["happy","开心的"]},
    beats:{"2:where":[3.93,5.11],"2:ex":[2.68,3.49,4.24],"2:shift":[2.24,4.2],"3:sum":[1.72,3.58]},
    captions:{"2:ex":[[1,1]],"3:sum":[[1,1]]}
  },
  S05:{
    stages:{0:EnoughRoom,1:EnoughSide,3:EnoughEnd},
    frame:(phase,input)=>phase===0?<><SeatCount seats={20} guests={22}/>{input}</>:input,
    question:(_,step,value,choose,locked)=>step===2?<EnoughSlot value={value} choose={choose} locked={locked}/>:null,
    beats:{"1:n":[1.92],"1:side":[2.93],"1:warmZh":[2.35],"3:sum":[2.3,4.92]},
    captions:{"1:n":[[1,1]],"1:warmZh":[[1,1]],"3:sum":[[2,2]]}
  },
  K01:{
    stages:{0:WeightLesson,1:ShortWords,2:FinalY,3:LongerWords,4:Routes},
    entries:{2:["hot","热的"],3:["easy","容易的"]},
    question:(_,step,value,choose,locked)=>step===1?
      <Meter unit="kg" amounts={[2,4,5]} limit={5} pick={{value,choose,locked}}/>:null,
    beats:{"0:the":[.82],"1:zh":[3.5,5.84],"1:contrast":[6.12],"3:odd":[3.04,5.15],"3:bestZh":[3.32],"4:sum":[1.34,2.85]},
    captions:{"1:contrast":[[1,2]],"3:odd":[[1,1]],"4:sum":[[2,1]]}
  },
  K02:{
    stages:{0:EqualBags,1:EqualBags,2:EqualityEnd},
    frame:(phase,input)=>phase===0?<><PriceTags/>{input}</>:input,
    beats:{"0:confirm":[4.18,6.56],"2:bikeZh":[1.92,6.78],"2:sum":[2.6,4.32,5.87]},
    captions:{"0:confirm":[[2,2]],"2:bikeZh":[[2,2]],"2:sum":[[1,1]]}
  },
  K04:{
    stages:{0:Lengths,1:Lengths,2:Lengths},
    frame:(phase,input)=>phase===1?<><RopeLength/>{input}</>:input,
    beats:{"1:solve":[2.13,4.71,6.88],"2:sum":[3.03,5.88]},
    captions:{"1:solve":[[1,1],[3,2]],"2:sum":[[2,2]]}
  },
  K06:{
    stages:{0:TwoViews,1:TwoViews},
    beats:{"1:sum":[2.72,4.46]},captions:{"1:sum":[[2,2]]}
  }
};

export const seventhClassrooms=(Object.keys(layouts) as SeventhUnit[]).map(id=>
  exampleClass(7,id,`seventh/${id}`,seventhLessons[id],seventhPractice[id],recordings[id],layouts[id])
);
