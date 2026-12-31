export function teachJ01({part,say,read,ask}){
  part("先说的动作和先发生的动作");
  say("open","电影夜结束，我们来核对离场和还钥匙的时间。听听同事的留言。",["电影夜 · 还钥匙"],1.14);
  read("line","I left before Jo arrived.",["I left before Jo arrived."],0.85);
  say("zh","乔来之前，我就走了。以乔到达为参照，离开发生得更早。",["I left *before* Jo arrived."],1.55);
  say("flip","只换中间这个词。听听看，谁先到，谁后走。",["I left *after* Jo arrived."],1.26);
  read("after","I left after Jo arrived.",["I left after Jo arrived."],0.85);
  say("later","这次是乔到了之后我才走。说话还是先说我离开，可时间轴上的离开已经到了右边。",["I left *after* Jo arrived."],1.6);
  ask("check1","复原时间","later","要核对交还钥匙的过程。哪一条时间线排对了？",{
    "sentence":"Jo returned the key after the film ended.","pieces":["还钥匙 → 电影结束","电影结束 → 还钥匙","两件事同时"],"answer":"电影结束 → 还钥匙","hint":"把电影结束放在时间轴中间。还钥匙在它之前还是之后？","gloss":"return 归还 · end 结束"
  });
  read("key","Jo returned the key after the film ended.",["Jo returned the key after the film ended."],0.85);
  say("keyZh","电影结束后，乔归还了钥匙。虽然先听到归还，排时间却要把电影结束放在前面。",["Jo returned the key *after the film ended*."],1.6);

  part("从句换位置，先后关系不变");
  read("start","After the film ended, Jo returned the key.",["After the film ended, Jo returned the key."],0.85);
  say("again","这次把时间从句移到句首，后面加个逗号。电影依然先结束，钥匙依然是后来还的。",["*After the film ended*, Jo returned the key."],1.45);
  say("match","如果从还钥匙这个动作倒回去看，电影是在还钥匙之前结束的。",["The film ended *before* Jo returned the key."],1.54);
  ask("check2","改写记录","again","志愿者先锁门再离开。下面两条记录，哪条保留了顺序？",{
    "sentence":"A  Before she left, she locked the door.\nB  After she left, she locked the door.","pieces":["A","B"],"answer":"A","hint":"以她离开为参照。锁门这个动作必须落在左边。","gloss":"lock 锁 · leave 离开"
  });
  read("lock","Before she left, she locked the door.",["Before she left, she locked the door."],0.85);
  say("lockZh","她离开前锁了门。先读完整个时间从句，再把主句动作摆到合适的位置。",["*Before she left*, she locked the door."],1.5);

  part("发生在期间和一直持续到");
  say("new","换个镜头。放映已经开始，门口来了人。",["放映厅 · 一段时间"],1.14);
  read("during","Jo arrived while we were watching the film.",["Jo arrived while we were watching the film."],0.85);
  say("duringZh","我们在看电影时，乔来了。看电影是一段时间，到达落在这段时间里面。这里不要求同时开始或结束。",["Jo arrived *while* we were watching the film."],1.6);
  read("until","Jo stayed until the film ended.",["Jo stayed until the film ended."],0.85);
  say("untilZh","乔一直待到电影结束。这个词给持续的动作划出一个时间边界。要看动作落在期间，还是一直延续到那里。",["Jo stayed *until* the film ended."],1.55);
}
