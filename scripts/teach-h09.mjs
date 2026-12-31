export function teachH09({part,say,read,ask}){
  part("对象和它的状态");
  say("light","夜里，值班室里还有人工作。请先看看门的状态。",["值班室 · 夜班"],1.34);
  read("one","Ben worked with the door closed.",["Ben worked with the door closed."],0.85);
  say("oneZh","本关着门工作。先读出本在工作。接下来有两部分，门，是我们要看的对象。关着，说的是门的状态。",["Ben worked with *the door closed*."],1.55);
  read("two","Ben worked with the door open.",["Ben worked with the door open."],0.85);
  say("twoZh","现在，本开着门工作。工作的人没换，门的状态换了。介词后带一个对象，再补充它的状态，就是这里的复合结构。",["Ben worked with the door *open*."],1.64);

  part("同时看清两个对象");
  say("dark","下班了。走之前要检查两件事，门和灯。",["值班室 · 离开前"],1.14);
  read("demo","I left with the door closed and the light on.",["I left with the door closed and the light on."],0.85);
  say("demoZh","我离开时门关着，灯还亮着。前面一组说门，后面一组说灯。读完一组再看下一组，就不容易串在一起。",["I left with ~the door closed~ and *the light on*."],1.57);
  ask("check1","对照房间","demoZh","隔壁同事也下班了。对照门和灯，选出符合她这句话的房间。",{
    "sentence":"I left with the door open and the light off.","pieces":["A","B","C"],"answer":"C","hint":"分两步检查。先排除门关着的房间，再确认灯是否亮着。","gloss":"door 门 · light 灯 · on 亮着 · off 关着"
  });
  read("other","I left with the door open and the light off.",["I left with the door open and the light off."],0.85);
  say("otherZh","我走时门开着，灯关了。两处都符合的，才是她离开时的样子。",["I left with *the door open and the light off*."],1.6);

  part("动作、位置和完成的状态");
  say("walk","除了状态，我们也能补上一幅正在发生的画面。",["下班路上"],1.14);
  read("music","Jo walked home with music playing in her headphones.",["Jo walked home with music playing in her headphones."],0.85);
  say("musicZh","乔戴着耳机，听着音乐走回家。走路的是乔，在播放的是音乐。音乐后面跟现在分词，补充同时发生的事情。",["Jo walked home with *music playing in her headphones*."],1.57);
  read("bag","Jo stood there with a bag on her shoulder.",["Jo stood there with a bag on her shoulder."],0.85);
  say("bagZh","乔站在那儿，肩上背着个包。包在肩上，这回跟在对象后面的，是一段表示位置的短语。",["Jo stood there with *a bag on her shoulder*."],1.56);
  ask("check2","状态属于谁","musicZh","包已经装好，人正等出租车。补完整句话。",{
    "sentence":"With her bag ___, Jo waited for a taxi.","pieces":["packed","packing"],"answer":"packed","hint":"装行李的人是乔，包本身处在什么状态呢？","gloss":"pack 收拾行李 · wait 等候 · taxi 出租车"
  });
  read("taxi","With her bag packed, Jo waited for a taxi.",["With her bag packed, Jo waited for a taxi."],0.85);
  say("taxiZh","包收拾好了，乔等着出租车。过去分词说明包已经装好。即使整组放到开头，也先看紧挨在介词后面的对象。",["With *her bag packed*, Jo waited for a taxi."],1.6);
}
