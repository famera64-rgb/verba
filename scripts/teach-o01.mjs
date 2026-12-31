export function teachO01({part,say,read,ask}){
  part("跨句回指的线索");
  say("lead","今晚剧院首演，你来接班。同事留下两句话，听完要知道去找谁拿钥匙。",["剧院交接 · 找钥匙"],1.14);
  read("a","Mia gave Zoe the keys.",["Mia gave Zoe the keys.","She put them in her pocket."],1.0);
  read("b","She put them in her pocket.",["Mia gave Zoe the keys.","She put them in her pocket."],1.2);
  say("meaning","米娅把钥匙交给了佐伊。接着，她把它们放进了口袋。咱们从比较好认的「它们」开始。",["Mia gave Zoe the keys.","She put *them* in her pocket."],1.1);
  say("many","前面提到了两个人，还有一串钥匙。什么东西既能用复数来指，又能装进口袋？",["Mia gave Zoe the keys.","She put ~them~ *in her pocket*."],1.43);
  say("keys","是这些钥匙。代词把我们带回前面提到的东西，这叫回指。",["Mia gave Zoe *the keys*.","She put ~them~ in her pocket."],1.14);
  say("she","再看「她」。两个名字都有可能，单看代词还分不出来。想想看，钥匙已经交到谁手里了？",["Mia gave Zoe the keys.","*She* put them in her pocket."],1.6);
  say("give","按事情发生的顺序，接到钥匙的佐伊，最可能是把钥匙装进口袋的人。",["Mia gave *Zoe* the keys.","~She~ put them in her pocket."],1.24);
  say("direction","现在，第一句只改个说法。",["两个人不变 · 钥匙换了方向"],1.14);
  read("take","Mia took the keys from Zoe.",["Mia took the keys from Zoe.","She put them in her pocket."],1.09);
  read("again","She put them in her pocket.",["Mia took the keys from Zoe.","She put them in her pocket."],0.96);
  ask("check1","认出拿钥匙的人","direction","按现在的交接顺序，最可能是谁把钥匙收了起来？点她的名字。",{
    "sentence":"Mia took the keys from Zoe.\nShe put them in her pocket.","selection":{},"answer":"@0","hint":"这回谁从谁手里接过了钥匙？把那个人的名字代回第二句。","gloss":"take ... from 从……手里接过 · pocket 口袋"
  });
  say("rev","这回是米娅从佐伊手里接过钥匙。最近的名字还是佐伊，事情却反过来了。",["*Mia* took the keys from Zoe.","~She~ put them in her pocket."],1.45);

  part("语境不足时的歧义");
  say("amb","如果事情的经过帮不上忙呢？试着替我看一眼这条排练消息。",["排练临时调整"],1.14);
  read("meet","Eva met Nora after rehearsal.",["Eva met Nora after rehearsal.","She needs a ride home."],0.98);
  read("ride","She needs a ride home.",["Eva met Nora after rehearsal.","She needs a ride home."],1.22);
  ask("check2","确认接谁","meet","你要开车去接人。凭这两句，能直接出发去接谁？",{
    "sentence":"Eva met Nora after rehearsal.\nShe needs a ride home.","pieces":["只能是伊娃","只能是诺拉","两个人都有可能，得再问一句"],"answer":"两个人都有可能，得再问一句","hint":"见面这件事能说明谁搭不上车吗？","gloss":"rehearsal 排练 · need a ride 需要搭车"
  });
  say("ambZh","伊娃排练后遇见了诺拉。她需要搭车回家。两个人，谁需要搭车都说得通。",["Eva met Nora after rehearsal.","*She* needs a ride home."],1.26);
  say("ask","这时候最有用的一步，是请对方说出名字。",["Eva met Nora after rehearsal.","~She~ needs a ride home."],0.95);
  read("name","Nora needs a ride home.",["Eva met Nora after rehearsal.","*Nora* needs a ride home."],1.16);
  say("close","诺拉需要搭车。读到代词，先看数量，再顺着事情的经过想。线索不够，别急着替作者选一个人。",["Eva met Nora after rehearsal.","*Nora* needs a ride home."],1.43);
}
