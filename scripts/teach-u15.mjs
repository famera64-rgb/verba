export function teachU15({part,say,read,ask}){
  part("安排别人处理一件事");
  say("bike","周一，我把自行车推到维修店。师傅换好了链条。我怎么跟朋友说这件事呢？",["周一 · 自行车维修店"],1.14);
  read("repair","I had my bike repaired.",["I had my bike repaired."],0.85);
  say("repairZh","我请人把自行车修好了。这个句子里，先看车和修的关系。车是被修的，真正动手的是维修师傅。",["I had *my bike repaired*."],1.53);
  read("self","I repaired my bike.",["I repaired my bike."],0.85);
  say("selfZh","这回是我自己修了车。前一句我安排别人修，这一句我亲自动手。描述同一辆车，分工变了。",["I *had my bike repaired*.","I *repaired* my bike."],1.52);
  ask("check1","请人还是自己","selfZh","店员帮我换了车胎。哪一句能表达我请别人换的？",{
    "sentence":"At the bike shop","pieces":["I changed the tyre.","I had the tyre changed."],"answer":"I had the tyre changed.","hint":"想一想哪句把车胎放在过去分词前，让它成为被处理的对象。","gloss":"tyre 轮胎 · change 更换"
  });
  read("tyre","I had the tyre changed.",["I had the tyre changed."],0.85);
  say("tyreZh","我请人换了车胎。先说安排这件事的人，再说被处理的东西和发生在它上面的变化。",["I had *the tyre changed*."],1.54);

  part("同样的结构也能表示遭遇");
  say("bad","没想到周三我报警了。我把车锁在车站外，回来时车没了。",["周三 · 车站外"],1.14);
  read("loss","I had my bike stolen.",["I had my bike stolen."],0.85);
  say("lossZh","我的自行车被偷了。车是被偷的，我是蒙受损失的人。显然，我没有安排别人偷车。",["I had *my bike stolen*."],1.57);
  ask("check2","读留言","lossZh","同事在拥挤的地铁上丢了东西，还联系了警察。留言说的是什么？",{
    "sentence":"I had my wallet stolen on the subway.","pieces":["遭遇钱包失窃","请人保管钱包","捡到了钱包"],"answer":"遭遇钱包失窃","hint":"先看钱包发生了什么，再把报警的背景放回来。","gloss":"wallet 钱包 · stolen 被偷 · subway 地铁"
  });
  read("wallet","I had my wallet stolen on the subway.",["I had my wallet stolen on the subway."],0.85);
  say("walletZh","我的钱包在地铁上被偷了。同样是宾语加过去分词，这次表达的是遭遇。要分清这两种意思，需要上下文。",["I had *my wallet stolen* on the subway."],1.6);

  part("口语中的另一种说法");
  say("get","说到送修，日常聊天中也常换一个动词，来说明事情已经办妥。",["维修店 · 取车"],1.14);
  read("got","I got my bike repaired.",["I got my bike repaired."],0.85);
  say("gotZh","我找人修好了车。和前面的送修一样，车仍是被修的对象。这里换了前面的动词，口气更随意。",["~I had my bike repaired.~","I *got* my bike repaired."],1.58);
  read("acc","I got my phone stolen at the festival.",["I got my phone stolen at the festival."],0.85);
  say("accZh","我在节庆活动上手机被偷了。这种口语说法也能表达不幸遭遇。别单凭前面的一个动词，就认定是自己安排的。",["I got *my phone stolen* at the festival."],1.58);
}
