export function teachE07({part,say,read,ask}){
  part("分号连接相关分句");
  say("news","排班通知里，有两个地方用了分号。先读第一处。",["活动通知 · 看分号"],1.14);
  read("rain","The field is wet; the match is off.",["The field is wet; the match is off."],0.85);
  say("meaning","场地湿了，比赛取消。分号左边能说清场地的状况，右边能单独说比赛的安排。",["The field is wet*;* the match is off."],1.5);
  say("check","两边是有联系的完整分句。分号让我们把两件事放在一起读，具体什么关系，还得看意思。",["The field is wet; the match is off."],1.55);
  read("now","The doors are open; the lights are on.",["The doors are open; the lights are on."],0.85);
  say("more","门开着，灯也亮着。这里是两个同时观察到的情况，可不能见到分号就当成所以。",["The doors are open*;* the lights are on."],1.36);

  part("分号分隔复杂列项");
  say("list","再看通知里的名单。逗号已经用在姓名和地点之间，哪儿才算一组结束呢？",["领队名单 · 姓名和出发地"],1.14);
  read("places","Our guides are Ana, from Rome; Luis, from Lima; and Kim, from Seoul.",["Our guides are Ana, from Rome; Luis, from Lima; and Kim, from Seoul."],0.85);
  say("first","三位向导分别是来自罗马的安娜，来自利马的路易斯，还有来自首尔的金。先保留姓名和它后面的城市。",["Our guides are *Ana, from Rome*;","Luis, from Lima; and Kim, from Seoul."],1.53);
  say("group","两处分号隔开三项，每一项里面都有逗号。这里的分号并没有连接三个完整的句子。",["Ana, from Rome*;*","Luis, from Lima*;*","and Kim, from Seoul."],1.65);
  ask("check1","给领队分组","group","读读联系人名单。按分号划分，一共要联系几个地方？",{
    "sentence":"Jo, Kim, Paris; Ana, Dan, Rome; Sam, Ben, Oslo; Lee, May, Lima.","pieces":["两组","四组","八组"],"answer":"四组","hint":"每组人名和地点放在一起。别把组内的逗号也当作换组信号。","gloss":"Paris 巴黎 · Rome 罗马 · Oslo 奥斯陆 · Lima 利马"
  });
  say("groups","一共四组。每组里逗号隔开人名和地点，组和组之间才用分号。",["Jo, Kim, Paris;   Ana, Dan, Rome;","Sam, Ben, Oslo;   Lee, May, Lima."],1.52);

  part("冒号引出列举或说明");
  say("colon","换一个标点，看看冒号。它像是在提醒你，下面是具体内容。",["物资通知 · 看冒号"],1.14);
  read("things","Bring two things: a hat and a towel.",["Bring two things: a hat and a towel."],0.85);
  say("two","带两样东西，帽子和毛巾。前面已经说完带两样东西，冒号后面列出究竟是哪两样。",["Bring two things: *a hat and a towel*."],1.42);
  read("explain","There was one problem: the gate was locked.",["There was one problem: the gate was locked."],0.85);
  say("one","还有个问题，大门锁着。这里冒号后面用完整的一句，具体说明问题是什么。",["There was one problem: *the gate was locked*."],1.5);
}
