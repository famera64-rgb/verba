export function teachO04({part,say,read,ask}){
  part("用 do so 接回动作");
  say("intro","演出散场了。经理发来两句提醒。第二句里没有再提关门，听听它是怎样接上的。",["剧院打烊 · 交班"],1.14);
  read("lock","Please lock the side door.",["Please lock the side door.","Do so before you leave."],0.97);
  read("do","Do so before you leave.",["Please lock the side door.","Do so before you leave."],1.04);
  say("zh","请锁上侧门。离开之前，记得这么做。「这么做」究竟包括什么？",["Please lock the side door.","*Do so* before you leave."],1.39);
  say("all","得把锁门的动作，连同锁哪扇门，一起接回来。",["Please *lock the side door*.","~Do so~ before you leave."],1.28);
  read("full","Lock the side door before you leave.",["*Lock the side door* before you leave."],0.98);
  say("time","离开前把侧门锁上。这么做，替掉了锁上侧门这一整组意思。什么时候锁，是后面新加的要求。",["~Lock the side door~ *before you leave*."],1.39);
  say("try","现在把提醒换成一封邀请函。",["读邀请函 · 找动作"],1.14);
  ask("check1","还原动作范围","try","第二句里说的「这么做」，指前面哪个动作？从动词开始圈。",{
    "sentence":"Please confirm your address. You can do so online.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@1-3","hint":"要确认什么？把动作的对象带上，不用圈表示客气的词。","gloss":"confirm 确认 · address 地址 · online 在线"
  });
  say("online","请确认你的地址。你可以在网上确认。原来要做的事没变，新增的是在网上办。",["Please *confirm your address*.","You can ~do so~ online."],1.33);

  part("助动词后的省略");
  say("change","看两个人分头收拾东西。这次后面只留了一个助动词。",["散场之后 · 分头收拾"],1.14);
  read("leo","Leo packed his bag.",["Leo packed his bag.","I did too."],0.95);
  read("me","I did too.",["Leo packed his bag.","I did too."],1.05);
  say("one","利奥收好了自己的包。我也收了。我们各自收自己的包，后面说到我的时候，要怎么补？",["Leo packed ~his~ bag.","I *did* too."],1.36);
  read("my","I packed my bag too.",["Leo packed his bag.","I packed *my* bag too."],1.22);
  say("person","我也收了自己的包。动作保留，包是谁的，得跟着场景走。如果我帮他收拾，那说的也可能是他的包。",["Leo packed ~his~ bag.","I packed *my* bag too."],1.53);
  say("every","再跨过一天。听完以后，帮我把后面那句话补完整。",["值班表 · 两天的安排"],1.14);
  read("sweep","I cleaned the stage yesterday. Mia will tomorrow.",["I cleaned the stage yesterday. Mia will tomorrow."],0.85);
  ask("check2","给动作换时间","every","请排出第二句补全后的说法。",{
    "sentence":"I cleaned the stage yesterday. Mia will tomorrow.","kind":"order","pieces":["tomorrow.","clean","Mia will","the stage"],"answer":"Mia will clean the stage tomorrow.","hint":"表示将来的助动词已经在了，后面接动词原形。","gloss":"stage 舞台 · clean 打扫"
  });
  read("restore","Mia will clean the stage tomorrow.",["Mia will *clean the stage* tomorrow."],1.1);
  say("why","昨天是我打扫的，明天米娅会扫舞台。动作补回来，时间却跟着第二句走，所以这里用动词原形。",["I ~cleaned~ the stage yesterday.","Mia *will clean* the stage tomorrow."],1.41);
  say("end","碰到省略，先补回动作。再看看，这次谁来做，什么时候做，东西又是谁的？",["先还原动作::再核对做事的人、时间和物品的归属"],1.37);
}
