export function teachJ07({part,say,read,ask}){
  part("同时发生和逐渐变化");
  say("open","傍晚的露天音乐会开始了。我们先当摄影师，看镜头里哪两件事一起变化。",["音乐会 · 傍晚"],1.14);
  read("sky","As it got darker, the lights grew brighter.",["As it got darker, the lights grew brighter."],0.85);
  say("skyZh","天色越来越暗，灯光越来越亮。这里可以读成随着。两件事在同一段时间里逐渐变化。",["*As* it got darker, the lights grew brighter."],1.57);
  read("play","As the band played, I took a photo.",["As the band played, I took a photo."],0.85);
  say("playZh","乐队演奏的时候，我拍了张照片。一个动作也可以落在一段时间里面，不必两个动作都逐渐变化。",["*As the band played*, I took a photo."],1.56);

  part("解释原因和说明做法");
  say("why","有人问我们为什么挪到了后排。",["音乐会 · 换座位"],1.14);
  read("loud","As the music was too loud, we moved back.",["As the music was too loud, we moved back."],0.85);
  say("loudZh","因为音乐太响，我们往后挪了。上句问为什么，前半句在解释换位置的理由。",["*As the music was too loud*, we moved back."],1.45);
  say("how","再看拍照。老师先示范了怎么拿相机，然后把相机递给我。",["摄影课 · 模仿动作"],1.14);
  read("hold","Hold the camera as I showed you.",["Hold the camera as I showed you."],0.85);
  say("holdZh","像我示范的那样拿着相机。现在后半句回答的是怎么做，可以理解成照着某种方式。",["Hold the camera *as I showed you*."],1.54);
  ask("check1","理解指令","holdZh","学员刚问这张纸要怎么折。老师的回答要求他做什么？",{
    "sentence":"Fold the paper as I did.","pieces":["按照老师的折法","在老师折的同时折","因为老师折了才折"],"answer":"按照老师的折法","hint":"注意学员问的是操作步骤。老师已经示范过了。","gloss":"fold 折叠 · paper 纸"
  });
  read("fold","Fold the paper as I did.",["Fold the paper as I did."],0.85);
  say("foldZh","照我的样子把纸折起来。句末的动词替我们省去了重复说折纸的麻烦。",["Fold the paper *as I did*."],1.5);
  ask("check2","判断原因","loudZh","志愿者在解释临时闭馆的原因。这句话里的哪一整段回答了为什么？",{
    "sentence":"As the roof was unsafe, we closed the hall.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-4","hint":"先分清闭馆这个决定，和屋顶的情况。圈出引出原因的整个部分。","gloss":"roof 屋顶 · unsafe 不安全"
  });
  read("close","As the roof was unsafe, we closed the hall.",["As the roof was unsafe, we closed the hall."],0.85);
  say("closeZh","由于屋顶不安全，我们关闭了礼堂。前面给的是理由。",["*As the roof was unsafe*, we closed the hall."],1.42);
  read("many","As the crowd grew, we opened another gate.",["As the crowd grew, we opened another gate."],0.85);
  say("manyZh","人越来越多时，我们又开了一道门。也可能正因为人多才开门。没有更多上下文，两层关系都讲得通。",["As the crowd grew, we opened another gate."],1.6);
}
