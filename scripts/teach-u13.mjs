export function teachU13({part,say,read,ask}){
  part("过去常做的事");
  say("old","你在看一张旧照片。照片上的米娅每天骑车去上班，可她搬家以后，已经改乘地铁了。",["搬家以前 · 自行车通勤"],1.14);
  read("cycle","Mia used to cycle to work.",["Mia used to cycle to work."],0.85);
  say("cycleZh","米娅以前常骑车上班。这里说的是过去的习惯，后面的动作直接用原形。通常也暗示现在情况变了。",["Mia *used to cycle* to work."],1.53);
  read("state","She used to live near the station.",["She used to live near the station."],0.85);
  say("stateZh","她过去住在车站附近。除了反复发生的动作，以前持续的状态也可以这样说。",["She *used to live* near the station."],1.5);

  part("已经习惯和正在适应");
  say("new","现在换到另一位每天骑车上班的人。对他来说，骑车这件事已经很平常了。",["现在 · 骑车不费劲"],1.14);
  read("ready","Ben is used to cycling to work.",["Ben is used to cycling to work."],0.85);
  say("readyZh","本已经习惯骑车上班。前面多了一个系动词，整组词表示习惯于。这里的最后一个小词是介词。",["Ben *is used to* cycling to work."],1.56);
  read("noun","Ben is used to the traffic.",["Ben is used to the traffic."],0.85);
  say("nounZh","本已经习惯了路上的车流。后面能直接接名词，换成骑车这项活动时，就接动名词。",["Ben is used to *the traffic*.","Ben is used to *cycling* to work."],1.57);
  read("change","Ben is getting used to cycling to work.",["Ben is getting used to cycling to work."],0.85);
  say("changeZh","本正在逐渐适应骑车上班。这次说的是变化的过程，不能断定他已经完全习惯。",["Ben *is getting used to* cycling to work."],1.56);
  ask("check1","辨认过去的习惯","changeZh","两位护士聊起夜班。哪一位在回忆自己以前常上夜班？",{
    "sentence":"A  I used to work nights.\nB  I am used to working nights.","pieces":["A","B"],"answer":"A","hint":"看前面有没有系动词，再比较表示工作的那个词用了什么形式。","gloss":"work 工作 · nights 在夜间"
  });
  read("night","I used to work nights.",["I used to work nights."],0.85);
  say("nightZh","第一位在回忆以前的班次。第二位多了一个系动词，说的是自己已经习惯了上夜班。",["I *used to work* nights.","I *am used to working* nights."],1.54);
  ask("check2","适应过程","changeZh","换一位刚入职的护士。她第一周上夜班很难熬，最近在慢慢适应。怎么突出这个过程？",{
    "sentence":"I ___ working nights.","pieces":["am getting used to","used to","am used to"],"answer":"am getting used to","hint":"日程没变，改变的是我的感受。是已经习惯的状态，还是逐渐习惯的过程？","gloss":"working nights 上夜班"
  });
  read("inProgress","I'm getting used to working nights.",["I'm getting used to working nights."],0.85);
  say("end","我正在适应上夜班。这里的介词后面，还是用动名词说出正在适应的那件事。",["I'm getting used to *working* nights."],1.56);
}
