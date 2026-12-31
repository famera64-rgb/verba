export function teachI07({part,say,read,ask}){
  part("同一个名词，两种信息");
  say("intro","朋友说有个消息让大家很意外。听完这句话，你能告诉我究竟发生了什么吗？",["体育组 · 一条意外的消息"],1.14);
  read("fact","The news that the match was cancelled surprised us.",["The news that the match was cancelled surprised us."],0.85);
  say("factZh","比赛取消的消息让我们很意外。听完你能直接告诉别人，比赛取消了。",["The news that the match was cancelled surprised us."],1.57);
  say("next","再听一句。这次，开头和结尾都一样。",["The news … surprised us."],1.07);
  read("shared","The news that Mia shared surprised us.",["The news that Mia shared surprised us."],0.85);
  say("sharedZh","米娅分享的那条消息让我们很意外。我们知道了是谁分享的，消息里具体说了什么，还不知道。",["The news that Mia shared surprised us."],1.57);
  say("both","把两句放在一起看。上面这一段直接给出了消息的内容。下面这一段告诉我们，是哪一条消息。",["哪条消息？　消息说了什么？"],1.72);

  part("内容完整还是留有空位");
  say("full","先读上面那件事。比赛取消了，主语和谓语都齐全，消息这个名词不需要放进去。",["The news that the match was cancelled surprised us."],1.59);
  say("term","这样直接说明前面名词内容的从句，叫同位语从句。这里的连接词负责引出内容，自己不当句子成分。",["The news *that the match was cancelled* surprised us.::同位语从句"],1.6);
  say("object","再读下面。米娅分享了什么？试着把前面的消息放进这个空位。",["The news that Mia shared surprised us."],1.5);
  read("recover","Mia shared the news.",["The news that Mia shared surprised us.","Mia shared *the news*."],0.85);
  say("rel","米娅分享了这条消息。消息能放在分享后面当宾语。原来的关系词就占这个位置，整段是定语从句。",["The news *that Mia shared* surprised us.::定语从句"],1.62);
  say("distinct","两句都对，只是提供的信息不同。读到这类名词，试试是直接写出内容，还是能把名词放回去。",["说明内容，还是描述对象？"],1.6);
  ask("check1","核对承诺","object","你在记会议记录。从哪一句能写出学校具体答应了什么？",{
    "sentence":"A  The promise that the school made reassured us.\nB  The promise that the school would keep the pool open reassured us.","pieces":["A","B"],"answer":"B","hint":"第一句告诉你谁作了承诺。光凭这点，知道学校答应做什么了吗？","gloss":"promise 承诺 · reassure 使安心 · pool 泳池"
  });
  say("kept","学校答应让泳池继续开放。这就是能写进记录的具体内容。",["The promise *that the school would keep the pool open* reassured us."],1.47);
  read("promise","The promise that the school would keep the pool open reassured us.",["The promise that the school would keep the pool open reassured us."],0.85);
  say("meaning","学校承诺让泳池继续开放，我们听了很安心。另一句里，能还原的是学校作了承诺，还不知道承诺的细节。",["The promise that the school made reassured us."],1.58);

  part("在新句子里还原");
  say("different","再换成建议。不要只凭建议这个名词下结论，跟着后面的动作再走一遍。",["会议结束 · 一条建议"],1.14);
  read("proposal","The suggestion that we discussed came from Jo.",["The suggestion that we discussed came from Jo."],0.85);
  say("reported","我们讨论的那条建议来自乔。讨论的对象就是建议。整句话告诉你谁提的，还没说建议具体怎么做。",["The suggestion *that we discussed* came from Jo."],1.53);
  ask("check2","还原描述","reported","读下一条记录，把定语从句还原成短句。哪一项还原对了？",{
    "sentence":"The idea that the students supported came from a parent.","pieces":["The students supported the idea.","A parent supported the idea.","The students supported a parent."],"answer":"The students supported the idea.","hint":"支持建议的是谁？提出想法的人和支持它的人，分开看。","gloss":"idea 想法 · support 支持 · parent 家长"
  });
  read("support","The students supported the idea.",["The students supported the idea."],0.85);
  say("end","学生们支持这个想法。原句说想法来自一位家长，支持它的却是学生。把名词放回去，也要放对位置。",["The idea that the students supported came from a parent."],1.55);
}
