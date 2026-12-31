export function teachV06({part,say,read,ask}){
  part("观察和猜测");
  say("start","你还没进屋，隔着门听到有人唱生日歌。你会怎么向身边的朋友描述？",["门外 · 听见生日歌"],1.14);
  read("party","It sounds as if they're having a party.",["It sounds as if they're having a party."],0.85);
  say("partyZh","听起来像是他们在开派对。前面说听起来怎样，后面接上你想到的解释。",["It sounds *as if* they're having a party."],1.35);
  say("fact","现在进行时让我们想到屋里可能正在发生的事。门还没开，我们听到了歌，没亲眼看见派对。",["It sounds as if *they're having a party*."],1.55);

  part("明知不是真的比拟");
  say("member","门打开了。你第一次带弟弟来，可他熟门熟路，自己拉开抽屉去找杯子。",["他是第一次来"],1.14);
  read("home","He acts as if he owned the place.",["He acts as if he owned the place."],0.85);
  say("homeZh","他那架势，简直像这里是他家。我们知道他并不拥有这套房子。这里的过去式，把比拟和现实拉开了距离。",["He acts as if he *owned* the place."],1.52);
  say("contrast","所以，读到好像，问问自己，前面已经知道什么？动词形式能给提示，还要同事实对照。",["门外听到歌声::派对仍有可能","明知房子不属于他::只是打个比方"],1.4);
  ask("check1","核对事实","homeZh","我们知道这位球迷根本不认识教练。读完这句，哪条转述更准确？",{
    "sentence":"He talks as if he knew the coach well.","pieces":["他在回忆和教练见面","他说得好像跟教练很熟","他承认认识教练很多年"],"answer":"他说得好像跟教练很熟","hint":"开口说话就在眼前，认识教练是已有事实，还是他说话给人的印象？","gloss":"know someone well 熟悉某人 · coach 教练"
  });
  read("coach","He talks as if he knew the coach well.",["He talks as if he knew the coach well."],0.85);
  say("coachZh","他说得好像很了解教练似的。熟悉教练只是听上去的印象，不能拿来证明两个人认识。",["He talks *as if he knew the coach well*."],1.45);

  part("比眼前的反应更早");
  say("before","朋友刚从楼上跑下来，脸色发白。听听接下来的两件事，哪件在前。",["刚才 · 朋友跑下楼"],1.14);
  read("ghost","She looked as if she had seen a ghost.",["She looked as if she had seen a ghost."],0.85);
  say("ghostZh","她那副神情，像是见了鬼。先想象她看到了什么，再看她当时的反应。",["She looked as if she *had seen* a ghost."],1.58);
  say("close","这里的过去完成时，把想象中的经历放得更早。至于究竟看到了什么，这句话并没交代。",["She looked as if she *had seen* a ghost.::先后能读出 · 事实仍待确认"],1.56);
}
