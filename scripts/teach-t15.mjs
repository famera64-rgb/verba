export function teachT15({part,say,read,ask}){
  part("过去作出的完成预期");
  say("intro","现在是周六。翻到周一的会议记录，项目负责人当时说了一句话。",["周一 · 会议记录"],1.2);
  read("expected","On Monday, Ben said the team would have finished by Friday.",["On Monday, Ben said the team would have finished by Friday."],0.85);
  say("explain","周一本说，预计团队到周五就会完工。先站到周一往后看，周五是他给出的期限。",["On ~Monday~, Ben said the team would have finished *by Friday*."],1.45);
  say("split","现在，从预想中的周五回头看，他预计工作已经做完。前面表示过去的预期，后面说到那时完成。",["*would* have finished::当时预计","would *have finished*::到时已完成"],1.55);
  read("fact","The team finished on Saturday.",["The team finished on Saturday."],0.85);
  say("factZh","实际记录写的是周六完工。原来的预计和最后的事实，完全可能不一样。",["would have finished ~by Friday~","finished *on Saturday*"],1.55);

  part("只有预计时怎样记");
  say("library","这次换到图书馆。你只有施工前的一份旧简报，没有验收记录。",["图书馆 · 施工前简报"],1.0);
  ask("check1","判断证据","library","仅凭这份简报，能给工程登记什么状态？",{
    "sentence":"In April, the builder predicted they would have finished by June.","pieces":["已确认如期交付","当时预计到六月会完工","已确认延期"],"answer":"当时预计到六月会完工","hint":"四月说这句话时，六月的实际结果已经出来了吗？","gloss":"builder 建筑商 · predict 预计 · by June 到六月时"
  });
  read("june","In April, the builder predicted they would have finished by June.",["In April, the builder predicted they would have finished by June."],0.85);
  say("missing","四月，建筑商预计到六月就会完工。实际交付可能准时，也可能延期。要判断结果，得再找后来的记录。",["In April … *would have finished* by June.::当时的预计"],1.55);
}
