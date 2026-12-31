export function teachV03({part,say,read,ask}){
  part("问是不是，用连接词保留两种可能");
  say("door","一位旅客打电话问前台，西门开着吗？我在旁边听到了她的问题，没听见回答。",["车站 · 旅客的电话"],1.14);
  read("direct","Is the west gate open?",["“Is the west gate open?”::旅客的原话"],0.85);
  say("directZh","西门开着吗？这类问题可以回答是或不是。现在我把她的问题转给你。",["“Is the west gate open?”::旅客的原话"],1.14);
  read("report","She asked whether the west gate was open.",["“Is the west gate open?”","She asked whether the west gate was open."],0.85);
  say("reportZh","她问西门开没开。注意这个表示是否的连接词，它把开和没开两种可能都留下来了。",["“Is the west gate open?”","She asked *whether* the west gate was open."],1.6);
  say("order","还记得前面学过的宾语从句吗？问的内容放进句子里，主语在前，动词在后。这里转述过去的问题，也用了回移。",["“Is the west gate open?”","She asked whether *the west gate was* open."],1.53);
  read("also","She asked if the west gate was open.",["She asked if the west gate was open."],0.85);
  say("alsoZh","同一个意思，也常用这个词来表示是否。这里它跟在询问的动词后面。",["She asked *if* the west gate was open."],1.53);
  ask("check1","保留疑问","reportZh","这条购票记录能让我们确认什么？",{
    "sentence":"Ben asked if seats were still available on the last bus.","pieces":["末班车还有座位","本问了是否还有座位","末班车已经满座"],"answer":"本问了是否还有座位","hint":"看看连接询问动作和询问内容的词。后面给出答复了吗？","gloss":"seat 座位 · available 可用的 · last bus 末班车"
  });
  read("seats","Ben asked if seats were still available on the last bus.",["Ben asked if seats were still available on the last bus."],0.85);
  say("seatsZh","本问末班车是否还有座位。记录了这个问题，仍然不知道有没有座位。",["Ben asked *if* seats were still available on the last bus."],1.57);

  part("问时间地点，保留原来的疑问词");
  say("loc","换一位旅客。这次他想找售票处。听听问题的开头。",["站内问路"],1.14);
  read("where","Where is the ticket office?",["“Where is the ticket office?”::旅客的原话"],0.85);
  say("flip","售票处在哪里？这个问地点的词留下。放进转述里，先放售票处，再放动词。",["“Where is the ticket office?”"],1.64);
  read("back","He asked where the ticket office was.",["“Where is the ticket office?”","He asked where the ticket office was."],0.85);
  say("backZh","他问售票处在哪里。语序摆好了，再从过去的时点转述。句末用句号，因为我在告诉你他问了什么。",["He asked *where the ticket office was*."],1.64);
  ask("check2","转达问路","backZh","游客在问地铁入口。昨天的问路记录里，哪一项既保留问法，又用了转述语序？",{
    "sentence":"“Where is the entrance?”\nShe asked ___.","pieces":["where was the entrance","whether the entrance was open","where the entrance was"],"answer":"where the entrance was","hint":"先确定要保留问地点的词，再看入口和动词谁排在前面。","gloss":"entrance 入口 · open 开着的"
  });
  read("enter","She asked where the entrance was.",["She asked where the entrance was."],0.85);
  say("enterZh","她问入口在哪里。记录的是问路这件事，别把它改成入口开没开。",["She asked *where the entrance was*."],1.47);

  part("撤去提问用的助动词");
  say("when","最后这位想知道班车几点发车。直接提问时，多了个帮忙提问的助动词。",["车站 · 查时间"],1.14);
  read("bus","When does the bus leave?",["“When does the bus leave?”"],0.85);
  say("simpler","公交车什么时候开？恢复陈述语序，这个用来提问的助动词就用不着了。一般现在时的变化回到实义动词上。",["“When does the bus leave?”"],1.6);
  read("works","He wants to know when the bus leaves.",["He wants to know when the bus leaves."],0.85);
  say("worksZh","他想知道公交车什么时候开。这回我就在现场，说的是他现在想知道的事。主语是这一班车，所以动词末尾有单数变化。",["He wants to know when the bus *leaves*."],1.6);
  ask("check3","现场转述","worksZh","有人刚问售票处几点开门。现在向同事转述，怎么补全？",{
    "sentence":"“When does the office open?”\nShe wants to know ___.","pieces":["when the office opens","when does the office open","if the office opens"],"answer":"when the office opens","hint":"问的是时间。用陈述语序后，别忘了动词要和单数主语配合。","gloss":"office 办公室 · open 开门"
  });
  read("times","She wants to know when the office opens.",["She wants to know when the office opens."],0.85);
  say("timesZh","她想知道售票处几点开门。先保留问的内容，再把语序和动词形式放回句子里。这就足够说清楚了。",["She wants to know *when the office opens*."],1.56);
}
