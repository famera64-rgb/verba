export function teachU01({part,say,read,ask}){
  part("能力和许可");
  say("start","来到摄影展，我想找人拍照，先确认朋友会不会用这台相机。",["找摄影帮手"],1.0);
  read("able","Can you use this camera?",["Can you use this camera?"],0.85);
  say("ability","你会用这台相机吗？现在是在了解对方的本领。",["Can *you* use this camera?::会用吗"],1.4);
  say("borrow","换个位置。相机在朋友手里，我想借来拍照，怎么开口？",["我想借用朋友的相机"],1.0);
  read("permission","Can I use your camera?",["Can I use your camera?"],0.85);
  say("allow","我能用一下你的相机吗？动作是我来做，决定借不借的人是你。这次是在征求许可。",["Can *I* use your camera?::能借用吗"],1.45);
  read("formal","May I use your camera?",["May I use your camera?"],0.85);
  say("formalZh","这样问，也是征求许可。跟不太熟的人说话时，这个说法听起来更正式一些。",["*May* I use your camera?"],1.4);
  ask("check1","看谁要行动","permission","在展厅门口，参观者手里举着手机问志愿者。他想知道什么？",{
    "sentence":"Can I take photos here?","pieces":["志愿者会不会拍照","这里是否允许拍照","请对方帮他拍照"],"answer":"这里是否允许拍照","hint":"谁举着手机？谁在问这里的规定？","gloss":"take photos 拍照"
  });
  say("visitors","他问的是这里能不能拍照。自己要做这件事，先听场馆允不允许。",["Can *I* take photos here?"],1.3);

  part("问能力还是请人行动");
  say("next","如果我已经站到了展板旁边，摆好了姿势，又把相机递给你呢？",["展板旁 · 我递给你相机"],1.2);
  read("picture","Can you take a picture of me?",["Can you take a picture of me?"],0.85);
  say("request","能帮我拍张照吗？虽然字面上问你能不能做，可在这个场合，我希望你接过相机帮我拍。",["Can *you* take a picture of me?"],1.42);
  read("polite","Could you take a picture of me?",["Could you take a picture of me?"],0.85);
  say("softer","换这个词，通常更委婉。请求仍然是现在的请求，别一听就翻成过去会不会。",["*Could* you take a picture of me?"],1.35);
  ask("check2","同一句换个背景","picture","门口的人抱着两个大箱子，对身边的你说了这句。怎样回应最有帮助？",{
    "sentence":"Can you open the door?","pieces":["帮他开门","介绍开门技巧","告诉他门的颜色"],"answer":"帮他开门","hint":"想想对方的两只手正在做什么。","gloss":"open 打开"
  });
  read("sure","Sure. Let me get it.",["Sure. Let me get it."],0.85);
  say("sureZh","当然，我来开。这时说一声，再去做对方需要的事，才接住了这句话。",["Sure. *Let me get it.*"],1.34);

  part("换一个人问同一句");
  say("test","再换个场合。复诊时，医生先让你转了转受伤的手腕，又请你握了握拳。",["复诊 · 手腕受伤后"],1.2);
  ask("check3","转移情境","test","医生指着旁边的门，也用了这句问话。她最可能想知道什么？",{
    "sentence":"Can you open the door?","pieces":["你愿不愿意帮她开门","她现在能不能开门","你的手腕能否完成动作"],"answer":"你的手腕能否完成动作","hint":"想想刚才转手腕、握拳，医生在检查什么？","gloss":"open the door 开门"
  });
  read("same","Can you open the door?",["Can you open the door?"],0.85);
  say("difference","同一句话，这一次问的是能不能做到。先看谁做动作，再看对方为什么现在开口。",["Can you open the door?","搬箱子 · 请你帮忙","复诊 · 了解能力"],1.52);
}
