export function teachM05({part,say,read,ask}){
  part("从地点读到主语");
  say("intro","想象你在跟着镜头散步。镜头先停在街道尽头，随后才看清那里有什么。",["散步 · 街道尽头"],1.14);
  read("place","At the end of the street stood a small theater.",["At the end of the street stood a small theater."],0.85);
  say("placeZh","街道尽头，坐落着一家小剧院。开头这组词先把目光带到一个地方。",["*At the end of the street* stood a small theater."],1.42);
  say("subject","什么坐落在那里？是小剧院。主语在整个动词的后面，这种语序叫完全倒装。",["At the end of the street stood *a small theater*."],1.53);
  read("regular","A small theater stood at the end of the street.",["A small theater stood at the end of the street."],0.85);
  say("regularZh","一家小剧院坐落在街道尽头。这样说也对。两句的景物没变，带你看过去的顺序换了。",["*A small theater* stood at the end of the street."],1.47);
  ask("check1","找出出现的事物","subject","现在走过一座桥。请圈出完整的主语，看迎面来的是谁。",{
    "sentence":"Across the bridge came two young musicians.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@4-6","hint":"先拿开表示路线的词。什么人从那里走来？保留人数和修饰语。","gloss":"across 穿过 · bridge 桥 · musician 乐手"
  });
  read("players","Across the bridge came two young musicians.",["Across the bridge came two young musicians."],0.85);
  say("playersZh","两位年轻乐手从桥那头走来。这回提前的是方向。真正走过来的，是动词后面的两位乐手。",["Across the bridge came *two young musicians*."],1.54);

  part("名词和人称代词的位置");
  say("bus","你们在等公交车，车来了。朋友提醒你。",["站台上 · 车来了"],1.14);
  read("name","Here comes the bus!",["Here comes the bus!"],0.85);
  say("nameZh","公交车来了！直接用名词说出什么来了，可以把名词主语放在动词后面。",["Here comes *the bus*!"],1.34);
  read("it","Here it comes!",["Here it comes!"],0.85);
  say("itZh","它来了！我们都知道说的是那辆车，换成人称代词时，通常把代词放在动词前面。",["Here *it* comes!"],1.48);
  say("contrast","对照着读。先看名词在动词后面，再看代词回到了动词前面。",["Here comes *the bus*!","Here *it* comes!"],1.54);
  ask("check2","换成代词","contrast","等的人已经出现在门口。你用「她」提醒同伴，该怎么说？",{
    "sentence":"Here ___!","pieces":["comes she","she comes"],"answer":"she comes","hint":"听话人知道你说的是谁。想想人称代词通常在哪一边。","gloss":"here 这里 · she 她"
  });
  read("she","Here she comes!",["Here she comes!"],0.85);
  say("close","她来了！这类说法常用来让人留意某个事物的出现。一般的地点放在句首，也完全可以保留正常语序。",["Here *she comes*!","At the station, we waited.::在车站，我们等了一会儿。"],1.59);
}
