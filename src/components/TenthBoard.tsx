"use client";

import recordings from "@/lib/grammar/tenth-guided.json";
import {tenthLessons,tenthPractice,type TenthUnit} from "@/lib/grammar/tenth";
import {exampleClass,type LessonLayout} from "./ExampleBoard";
import {AskAboutTravel,AskObject,AskSubject,CallsEnd,Confirmation,HelpingVerb,Restore,WhereAndWhen} from "./QuestionScenes";
import {AtWeekend,Borrow,ChooseEnd,Negative,Options,Tags,Tickets} from "./Conversation";
import {Listeners,PlaceNegative,RequestEnd,Requests,Warnings} from "./InstructionsBoard";
import {LakeEnd,Scenery,Wonderful} from "./LakeScenes";
import {MyReply,RecoverReply,ReplyEnd,SameLetter,ShortForms} from "./ShortAnswers";

const layouts:Record<TenthUnit,LessonLayout>={
  M01:{stages:{0:Confirmation,1:HelpingVerb,2:AskAboutTravel,3:Restore},
    beats:{"0:turn":[4.39],"1:driveZh":[5.06],"2:does":[5.53],"2:pair":[2.29],"2:time":[2.13],"2:busZh":[5.16],"3:sum":[4.36]},
    captions:{"2:does":[[1,1]],"2:time":[[1,1]],"3:sum":[[1,1]]}},
  M02:{stages:{0:AskSubject,1:AskObject,2:WhereAndWhen,3:CallsEnd},
    beats:{"0:gap":[5.19],"1:lead":[2.67],"1:did":[5.76],"1:contrast":[1.93,4.38],"3:sum":[3.14]},
    captions:{"1:lead":[[1,1]],"3:sum":[[1,1]]}},
  Q09:{stages:{0:Tickets,1:AtWeekend,2:Options,3:ChooseEnd},
    beats:{"1:clarify":[2.55],"3:sum":[1.41,4.57]},captions:{"3:sum":[[2,2]]}},
  Q10:{stages:{0:Tags,1:Borrow,2:Negative,3:Tags},
    beats:{"0:polarity":[5.68],"1:rebuild":[3.08],"2:neverZh":[6.02],"3:sum":[1.86,5.18]},
    captions:{"0:polarity":[[1,2]],"1:rebuild":[[1,1]],"2:neverZh":[[1,2]],"3:sum":[[2,2]]}},
  Q11:{stages:{0:Listeners,1:Requests,2:Warnings,3:RequestEnd},
    question:(_,step,value,choose,locked)=>step===2?<PlaceNegative value={value} choose={choose} locked={locked}/>:null,
    beats:{"0:form":[3.32],"0:signZh":[1.12,4.42],"1:polite":[1.65],"2:runZh":[6.37],"3:sum":[1.66,3.17]},
    captions:{"0:form":[[1,2]],"3:sum":[[2,2]]}},
  Q12:{stages:{0:Scenery,1:Scenery,2:Wonderful,3:LakeEnd},
    beats:{"0:bridgeZh":[2.17,3.95],"0:soundRule":[1.25,2.85],"2:short":[5.18],"3:sum":[3.04,6]},
    captions:{"0:bridgeZh":[[1,1]],"3:sum":[[1,2]]}},
  Q13:{stages:{0:ShortForms,1:SameLetter,2:MyReply,3:RecoverReply,4:ReplyEnd},
    beats:{"0:here":[5.8],"0:same":[4.26],"1:gateZh":[5.15],"1:compare":[3.64],"2:omit":[5.25],"3:restore":[2.67],"4:sum":[1.87,5.48]},
    captions:{"0:here":[[1,2]],"0:same":[[1,1]],"1:compare":[[1,1]],"4:sum":[[2,2]]}}
};

export const tenthClassrooms=(Object.keys(layouts) as TenthUnit[]).map(id=>
  exampleClass(10,id,`tenth/${id}`,tenthLessons[id],tenthPractice[id],recordings[id],layouts[id])
);
