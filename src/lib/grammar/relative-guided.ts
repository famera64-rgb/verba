import tracks from "./relative-guided.json";
import {teacherTakes} from "./relative-lesson";
import type {CheckpointId} from "./relative";

const {opening:a,book:b,tickets:d,roles:e,challenge:h}=tracks;
const starts={...a.starts,...b.starts,...d.starts,...e.starts,...h.starts};
type Narration=Exclude<keyof typeof teacherTakes,"recapLesson">;
// An omitted start keeps the current caption. null leaves a reading beat without a caption.
type Mark<F>=[offset:number,frame:F,start?:string|null];
// A frame can change mid-sentence without resetting the caption or interrupting speech.
function say<F extends string>(id:Narration,...marks:Mark<F>[]){
  const script:string=teacherTakes[id];
  let offset=0;
  const positions=marks.map(([,,phrase])=>{
    if(phrase)offset=script.indexOf(phrase,offset);
    if(offset<0)throw Error("Missing caption in "+id);
    return offset;
  });
  return marks.map(([at,frame],i)=>({
    at:Math.round((starts[id]+at)*1000)/1000,frame,
    text:marks[i][2]===null?"":script.slice(positions[i],positions.find(next=>next>positions[i]))
  }));
}
function show<F extends string>(at:number,frame:F){return {at,frame,text:""};}
// The diamond, direct jump and natural pause all use at. The question can open
// earlier so the student can already respond while the instruction plays.
function stop(step:CheckpointId,resume:number,review:number,label:string,open?:number){
  const at=Math.round((resume-.55)*1000)/1000;
  const openAt=open===undefined?at:Math.round(open*1000)/1000;
  if(openAt>at||openAt<review)throw Error("Invalid checkpoint timing: "+label);
  return {step,at,openAt,resume,review,label};
}
const instruction={place:7.28,price:11.14,receiver:9.94,shelf:5.76,repeat:10.24,policy:11.95,reduced:6.44,restore:5.42};

export const closing=[
  ...say("name",[0,"look"],[4.36,"define","被定语从句"],[6.44,"named"]),
  ...say("middle",[0,"end"],[2.9,"end","要是"],[5.74,"end","咱们"])
];
const book=[
  show(0,"cover"),show(b.starts["en-14"],"book"),
  ...say("book",[0,"bookZh"],[2.54,"bookZh","可书架"]),
  show(b.starts.boughtBook,"bought"),...say("bought",[0,"boughtZh"],[1.49,"boughtZh","原来"],[4.29,"same","两句话"]),
  ...say("place",[0,"same"],[1.8,"dropBook"],[3.1,"dropBook","这里"],[4.62,"ready"],[instruction.place,"ready","看，"]),
  ...say("insert",[0,"joined"],[3.74,"fullSubject","整个"],[5.81,"headWord",null],[7.87,"readThat","听一听"]),
  show(b.starts["en-7"],"readThat"),...say("which",[0,"joinedZh"],[2.22,"that","这里"],[3.5,"which"],[4.72,"which","换个"]),
  ...say("select",[0,"readWhich"],[4.94,"readWhich","点开头"]),
  ...say("back",[0,"picked"],[1.13,"splitBook"],[3.86,"mainBook","这本书"],[5.53,"splitBook","再放"],[6.58,"finalBook"],[8.69,"finalBook","下一句"])
];
export const priceCues=[
  show(0,"cover"),show(d.starts["en-2"],"tickets"),
  ...say("tickets",[0,"ticketZh"],[2.55,"nouns","开头"],[5.34,"nouns","先别"],[6.65,"tickets"],[7.15,"think","想想"]),
  ...say("price",[0,"ticketNoun"],[1.69,"ticketNoun","所以"],[3.75,"ticketClause"],[5.56,"release","把它"],[6.28,"splitPrice"],[7.23,"splitPrice","现在看"],[instruction.price,"priceOnly","点出"]),
  ...say("core",[0,"answer"],[1.59,"subjectGroup","票的价格"],[4.77,"priceHead","里面"],[6.7,"core","后面"],[8.94,"priceHead","读长句"]),
  ...say("turn",[0,"splitPrice"],[4.51,"tickets","接下来"],[5.55,"relationOnly"],[7.6,"relationOnly","这样"])
];
export type TicketFrame=Exclude<(typeof priceCues)[number]["frame"],"cover">;
export const roleCues=[
  show(0,"cover"),
  ...say("tryTicket",[0,"ticketRecall"],[1.91,"ticketThat","这次"],[3.62,"ticketStrike"],[4.82,"ticketShort","其他词"]),
  show(e.starts.ticketShort,"ticketShort"),
  ...say("ticketAnswer",[0,"ticketMeaning"],[3.4,"ticketAsk","那是不是"]),
  show(e.starts["en-5"],"caller"),
  ...say("caller",[0,"callerZh"],[2.76,"callerFocus","把描述"],[4.02,"callerFull"],[4.78,"callerFull","谁打"],[5.85,"writer","是作家"],[7.36,"callerSubject","换回"]),
  ...say("subject",[0,"missing"],[3.72,"double","再加"],[6.61,"extra","主语又"],[7.95,"callerSubject","这里"]),
  ...say("swapCaller",[0,"caller"],[2,"stageI","这次"],[3.02,"swap"]),
  show(e.starts["en-6"],"receiver"),
  ...say("receiver",[0,"receiverZh"],[2.92,"receiverI","这次"],[5.34,"receiverFull","试着"],[7.74,"receiverFull","那这次"],[instruction.receiver,"receiver"]),
  ...say("omit",[0,"receiverAnswer"],[3.67,"receiverObject","这里"],[5.82,"removeWho","拿掉"],[6.98,"omitted"]),
  ...say("rule",[0,"both"],[2.28,"both","在今天"],[5.91,"mustKeep","作主语"],[9.1,"canDrop","作动词"],[10.88,"canDrop","判断"],[13.4,"summary"]),
  show(e.starts["en-9"],"shelf"),...say("shelf",[0,"shelf"],[1.92,"shelf","想一想"],[instruction.shelf,"shelf","这里"]),
  ...say("fell",[0,"shelfZh"],[2.95,"shelfFull","掉下来的是"],[4.74,"shelfFull","这里"],[6.68,"shelfWho"]),
  show(e.starts["en-15"]-2.9,"checkRepeat"),
  show(e.starts["en-15"],"it"),...say("repeat",[0,"it"],[2.14,"itZh","单独说"],[5.67,"error","可放"],[instruction.repeat,"error","保留"]),
  ...say("once",[0,"objectThat"],[4.38,"objectThat","后面"],[6.99,"removeThat","关系词"],[8.29,"withoutThat"]),
  show(e.starts["en-3"]-2.9,"checkMissing"),
  show(e.starts["en-3"],"nurse"),...say("nurse",[0,"nurseZh"],[2.4,"nurse","没看到"],[5.6,"nurseFocus","先看"],[6.55,"nurseMain"],[8.64,"thank","那我"]),
  ...say("gap",[0,"addWho"],[2.48,"nurseWho"],[4.38,"nurseI","从句里"],[5.77,"nurseObject","护士是"],[7.66,"nurseStrike","所以"],[8.92,"hidden"]),
  ...say("order",[0,"morning"],[4.38,"nurseMain","先搭"],[6.02,"restoreNurse"]),show(e.starts.order+7.32,"timeFocus"),
  show(e.starts["en-10"],"ordered"),...say("ordered",[0,"timeZh"],[2.68,"smiled","读到最后"],[4.95,"smilingNurse","笑的是"]),
  ...say("leadVerb",[0,"nurseDetail"],[3.58,"verbQuestion","可要是"])
];
export type RoleFrame=Exclude<(typeof roleCues)[number]["frame"],"cover">;
export const policyCues=[
  show(h.starts["en-4"],"policy"),...say("policy",[0,"policy"],[1.9,"policyZh","政府去年"],[6.31,"policy","原句"],[8.06,"policy","一个"],[instruction.policy,"policy","点出"]),
  ...say("reduced",[0,"reduced"],[3.55,"has","前面"],[instruction.reduced,"policy","现在"],[11.3,"policy","别漏"]),
  ...say("restore",[0,"selected"],[.64,"split"],[1.46,"split","措施已经"],[3.98,"detail","再看"],
    [4.52,"objectGap"],[instruction.restore,"objectGap","想一想"],[7.94,"objectGap","点出"]),
  ...say("measures",[0,"introduced"],[2.5,"asObject","措施是宾语"],
    [3.87,"readMain","措施又"],[5.82,"asSubject","这回"],[8.63,"returnObject","放回"],
    [9.68,"relinked","两层"],[10.68,"restored"],[12.32,"thatInPlace","这里的"],[13.67,"referentInPlace"]),
  ...say("finish",[0,"headline"],[3.24,"mainFocus","读懂"],[4.54,"policy","再看"],[5.8,"practice","接下来"])
];
export type PolicyFrame=(typeof policyCues)[number]["frame"];
const challenge=[
  show(0,"cover"),show(h.starts["en-11"],"verb"),...say("verb",[0,"verbZh"],[1.75,"perfect","先看"],[5.53,"helper","前面"],[7.12,"mainVerb","后面"]),
  ...say("adverb",[0,"adverb"],[4.19,"verb","接下来"],[7.02,"verb","咱们"]),
  ...policyCues
];
export type Frame=(typeof book|typeof priceCues|typeof roleCues|typeof challenge)[number]["frame"];
function chapter(track:{file:string;seconds:number},cues:{at:number;frame:Frame;text:string}[],checkpoints:ReturnType<typeof stop>[]){
  return {...track,cues,beats:cues.map(c=>c.at),checkpoints};
}
export const chapters=[
  chapter(b,book,[stop(1,b.starts.insert,b.starts.boughtBook,"放入从句",b.starts.place+instruction.place),
    stop(7,b.starts.back,b.starts.which,"划出从句",b.starts.select)]),
  chapter(d,priceCues,[stop(8,d.starts.price,d.starts["en-2"],"买的是什么"),
    stop(9,d.starts.core,d.starts.price,"找主语的中心词",d.starts.price+instruction.price)]),
  chapter(e,roleCues,[stop(11,e.starts.omit,e.starts["en-6"],"判断 who 的成分",e.starts.receiver+instruction.receiver),
    stop(15,e.starts.fell,e.starts["en-9"],"判断省略",e.starts.shelf+instruction.shelf),
    stop(16,e.starts.once,e.starts["en-15"],"改重复宾语",e.starts.repeat+instruction.repeat)]),
  chapter(h,challenge,[stop(23,h.starts.reduced,h.starts["en-4"],"找实义动词",h.starts.policy+instruction.policy),
    stop(24,h.starts.restore,h.starts.reduced,"确定从句边界",h.starts.reduced+instruction.reduced),
    stop("measures",h.starts.measures,h.starts.restore,"政府推出了什么",h.starts.restore+instruction.restore)])
];
export const lessonMinutes=Math.round((a.seconds+chapters.reduce((sum,ch)=>sum+ch.seconds,0))/60);
export const interactionCount=1+chapters.reduce((sum,ch)=>sum+ch.checkpoints.length,0);
// Map all previously saved v2 steps to a coherent point in the same chapter.
export const resumeAt=[0,0,b.starts.insert,b.starts.insert,b.starts["en-7"],b.starts.which,b.starts.which,b.starts.select,
  0,d.starts.price,0,e.starts["en-6"],e.starts.omit,e.starts.rule,e.starts.rule,e.starts["en-9"],e.starts["en-15"],
  e.starts["en-3"],e.starts.gap,e.starts.order,e.starts.order,0,h.starts.verb,h.starts["en-4"],h.starts.reduced];
