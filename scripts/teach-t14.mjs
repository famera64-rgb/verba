export function teachT14({part,say,read,ask}){
  part("预想中的进行时刻");
  say("monday","周一，节目组说周二傍晚没空接电话。先听他们当时怎么安排。",["周一 · 商量周二的安排"],1.13);
  read("news","They said they would be filming at six on Tuesday.",["They said they would be filming at six on Tuesday."],0.85);
  say("newsZh","他们说，周二六点会在拍摄。从周一往后看，先找到周二六点。",["They said they would be filming *at six on Tuesday*."],1.38);
  say("inside","再拉近一点。六点落在预计的拍摄过程中。跟将来进行时比，只换最前面表示视角的词。",["will be filming","*would* be filming"],1.45);
  ask("check1","定位预想时刻","news","周二排节目。要避开预想中的直播，哪通电话应该改时间？",{
    "sentence":"On Tuesday, Ben said they would be airing the news at seven on Friday.","pieces":["周二七点","周五七点","周四七点"],"answer":"周五七点","hint":"找出排节目那天，然后看新闻播出放在哪一天的几点。","gloss":"air the news 播新闻"
  });
  say("friday","本周二说，周五七点他们会在播新闻。周二是他说话的日子，周五七点才是预计播出的时刻。",["On Tuesday, Ben said they would be airing the news","*at seven on Friday*."],1.54);

  part("节目期间与开播时刻");
  say("exact","这能不能用来填写准确的开播时间？听另一条通知。",["要填的是开播时间"],1.0);
  read("start","Ben said the news would start at seven.",["Ben said the news would start at seven."],0.85);
  say("startZh","本说新闻会在七点开始。要确定预计的起点，得有开始这样的信息。光说到时正在播，还不够。",["would be airing the news::预计正在播","would *start* at seven::预计七点开播"],1.6);
}
