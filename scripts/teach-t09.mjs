export function teachT09({part,say,read,ask}){
  part("把观察点移回过去");
  say("intro","昨晚剧场突然停电了。今天我们来听听演员当时排了多久。",["昨晚 · 剧场"],1.0);
  read("power","The lights went out at eight.",["The lights went out at eight."],0.85);
  say("powerZh","八点灯灭了。先把时间定在昨天晚上八点。接着听听他们是从几点开始排练的。",["The lights went out *at eight*."],1.35);
  read("practice","We had been practicing for two hours.",["We had been practicing for two hours."],0.85);
  say("practiceZh","那时我们已经连续排练了两个小时。从八点往前推，六点左右就开始了。",["We had been practicing *for two hours*."],1.42);
  say("structure","把持续的活动放在过去的参照点前面，可以用过去完成进行时。开头换成过去的助动词，后面两部分保留。",["We ~have~ been practicing.","We *had* been practicing."],1.38);
  ask("check1","找到时长的终点","power","换到昨晚的球场。这里的三小时算到什么时候？",{
    "sentence":"The rain stopped at nine.\nIt had been raining for three hours.","pieces":["今天早上","昨晚六点","昨晚九点"],"answer":"昨晚九点","hint":"先找到说话人回忆的那件事，再从那个时刻往前看。","gloss":"rain 下雨 · stop 停"
  });
  read("rain","It had been raining for three hours.",["It had been raining for three hours."],0.85);
  say("rainZh","到昨晚九点雨停时，已经连下了三个小时。六点左右是起点，九点才是我们回看的时刻。",["The rain stopped ~at nine~.","It had been raining *for three hours*."],1.47);

  part("过去留下的痕迹");
  say("earlier","还有一种读法。昨晚九点半，雨早就停了，可球场是什么样呢？",["昨晚九点半 · 球场"],1.15);
  read("wet","The field was wet. It had been raining.",["The field was wet. It had been raining."],0.85);
  say("wetZh","球场是湿的，先前一直在下雨。下雨可以提前结束，我们用它来解释那时的情形。",["The field was ~wet~. It *had been raining*."],1.4);
  ask("check2","解释当时的情况","wet","日记里，说话人用哪件事解释昨晚手上有油？",{
    "sentence":"My hands were oily.\nI had been fixing my bike.","pieces":["修自行车","洗过手","打算骑车"],"answer":"修自行车","hint":"油是看到的痕迹。看看前面一直做的事情是什么。","gloss":"oily 沾油的 · fix 修理"
  });
  say("bike","我当时手上都是油，因为之前一直在修车。先抓住过去的情景，再回看那之前持续的事。",["My hands were ~oily~.","I *had been fixing* my bike."],1.42);
}
