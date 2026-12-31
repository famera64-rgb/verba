export function teachG06({part,say,read,ask}){
  part("从宾语到主语");
  say("start","还记得把做音乐这项活动放在喜欢后面吗？现在让活动走到句首，说说做这件事需要什么。",["I enjoy making music.::我喜欢创作音乐"],1.14);
  read("line","Making music takes time.",["Making music takes time."],0.85);
  say("translate","创作音乐需要时间。需要时间的是音乐本身，还是创作这件事？把前面两个词合起来，才说清主语。",["*Making music* takes time."],1.56);
  say("one","这整个活动可以换成一件事。说一项活动需要时间，后面的动词按单数来用。",["Making music takes time."],1.53);
  read("detail","Making short films takes time.",["Making short films takes time."],0.85);
  say("detailZh","制作短片也需要时间。短片是复数，可它只是制作的对象。整个主语仍然是一项活动。",["*Making short films* takes time."],1.5);
  say("verb","看主句的动词，表示需要的词仍然带着单数变化。",["Making short films *takes* time."],1.52);

  part("穿过长主语找谓语");
  say("ready","来读一句摄影师的心得。有两个长得很像的词。先把活动和它带着的内容放在一起，再往后找主句动词。",["摄影课 · 拍鸟的心得"],1.14);
  ask("check1","抓完整活动","ready","先不管这项活动需要什么。把摄影师说的这项活动完整圈出来。",{
    "sentence":"Taking photos of birds takes patience.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-3","hint":"照片里拍的是什么也属于这项活动。把表示需要的动词留在后面。","gloss":"take photos 拍照 · bird 鸟 · patience 耐心"
  });
  read("bird","Taking photos of birds takes patience.",["Taking photos of birds takes patience."],0.85);
  ask("check2","定位谓语","bird","现在选出主句里真正表示需要的那个动词。",{
    "sentence":"Taking photos of birds takes patience.","selection":{},"answer":"@4","hint":"前面的词和照片搭配，说拍照。找一找和耐心连用的那个动词。","gloss":"patience 耐心"
  });
  say("inside","拍鸟需要耐心。第一个词留在主语里面，说拍照。它带着拍的对象和照片内容。",["*Taking photos of birds* takes patience."],1.6);
  say("outside","第二个才是主句动词，说这项活动需要什么。换成这件事需要耐心，主干就很清楚了。",["Taking photos of birds *takes* patience."],1.56);

  part("句首的活动和背景");
  say("contrast","再听一句。开头还是拍照，可这次，后面有一个人自己在做动作。",["摄影课 · 另一段经历"],1.14);
  read("photographer","Taking photos by the river, Mia spotted a fox.",["Taking photos by the river, Mia spotted a fox."],0.85);
  say("photoZh","米娅在河边拍照时，发现了一只狐狸。谁发现的？米娅。开头的拍照说的是她当时在做什么。",["~Taking photos by the river,~ *Mia* spotted a fox."],1.6);
  say("remove","把拍照这段轻轻读过，米娅发现一只狐狸，主干还在。以后读句首的分词短语，还会用到这个办法。",["~Taking photos by the river,~ *Mia spotted a fox.*"],1.56);
  ask("check3","谁是主语","photoZh","这句话里，谁做出了听见这个动作？请点主句主语。",{
    "sentence":"Walking to school, Ben heard a bell.","selection":{},"answer":"@3","hint":"先找到听见，再问是谁听见。走路是当时的背景。","gloss":"hear 听见 · bell 铃声"
  });
  read("heard","Walking to school, Ben heard a bell.",["Walking to school, Ben heard a bell."],0.85);
  say("heardZh","本走路去学校时，听见了铃声。后面有自己的主语本，走路这段就不用抢着当主语了。",["~Walking to school,~ *Ben* heard a bell."],1.45);
}
