export function teachB09({part,say,read,ask,chapters}){
  part("主语中心与主句动词");
  say("start","图书馆的材料还没找齐。听这条消息，少的是一整箱，还是箱子里的几张图？",["清点材料"],1.14);
  read("box","The box of maps is missing.");
  say("translate","那箱地图不见了。这里把一整箱当作找不到的东西。",["The box of maps is missing."],1.2);
  say("full","先回答，什么不见了？这一整组是主语。主语有时候不止一个词。",["*The box of maps* is missing."],1.2);
  say("inside","地图说的是箱子里装了什么。暂时把这段读轻一点，看看剩下什么。",["The box *of maps* is missing."],1.28);
  read("short","The box is missing.");
  say("pair","箱子不见了。现在看得出，主语的中心是箱子。后面的系动词跟它相连。",["The *box* is missing."],1.32);
  say("back","再把地图放回来。句子说得具体了，箱子跟动词的关系没变。",["The box of maps is missing."],1.36);
  ask("head","认出一整组的中心","pair","现在把书装进袋子里。请点出作主语中心的那个名词。",{
    sentence:"The bag of books is heavy.",
    answer:"bag",hint:"先把说明里面装了什么的那一段读轻一点。什么东西很重？",gloss:"bag 袋子 · books 书 · heavy 重的",wordHints:{"books":"书说明袋子里装了什么。再往前看，称重的是整袋东西。"},kind:"word"
  });
  say("bag","这袋书很重。整组作主语，中心在袋子。",["The *bag* of books is heavy."],1.22);

  part("同一批东西，换个主语");
  read("maps","The maps in the box are old.");
  say("mapZh","箱子里的地图都很旧。这回说的是地图，箱子只交代位置。",["The *maps* in the box are old."],1.28);
  say("compare","还是箱子和地图。看句子从谁说起，别让靠近动词的名词抢走了主角。",["The box of maps is missing.","The maps in the box are old."],1.36);
  ask("verb","判断在描述什么","compare","有人在整理教室。读完这句话，哪样东西是新的？",{
    sentence:"The maps near the door are new.",pieces:["教室的门","门边的地图"],answer:"门边的地图",
    hint:"先把表示位置的短语读轻一点。谁和句末的 new 连在一起？",gloss:"maps 地图 · near 在……附近 · door 门",
    wordHints:{"教室的门":"门前面还有一个 near。把这组位置说明暂时拿开，再读一遍。"}
  });
  read("newMaps","The maps near the door are new.");
  say("door","门边的地图是新的。门只交代位置。说到新旧，还是在说前面的地图。",["The maps near the door are new."],1.33);

  part("长主语里的连续修饰");
  read("list","The list of books on my desk looks familiar.");
  say("listZh","我书桌上的那份书单看起来很眼熟。设想书都在架子上，桌上只有一张书单。",["The list of books on my desk looks familiar."],1.31);
  say("of","先认出是一份清单。列的什么？书。",["The list *of books* on my desk looks familiar."],1.02);
  say("on","清单在哪儿？在我的书桌上。两个短语都给清单补了信息。",["The list of books *on my desk* looks familiar."],1.25);
  say("read","把这两段说明一起放轻。主语中心跟后面的动词就接上了。",["The list of books on my desk looks familiar."],1.27);
  read("s","The list looks familiar.");
  say("sZh","这份清单看起来很眼熟。读懂了主干，再带上原来的细节。",["The list of books on my desk looks familiar."],1.29);
  const kids="The children in the room near the stairs laughed.";
  ask("action","圈出可以暂时收起的描述","read","换你来读。先找出谁做了什么。哪两段只交代位置？把它们一起圈起来。",{
    sentence:kids,answer:"@2-7",selection:{},kind:"span",rangeFeedback:"bounds",
    gloss:"room 房间 · stairs 楼梯 · laugh 笑",
    hint:"一段说在哪个房间里，另一段说房间在哪儿。把孩子们和他们做的动作留在外面。",
    wordHints:{"@2-4":"找到了在房间里。还有哪一段能帮你认出是哪个房间？","@5-7":"找到了楼梯旁边。前面还有一段，说孩子们在哪儿。","@2-8":"最后一个词说的是动作，主干需要它。"}
  });
  say("fold","在房间里，房间又在楼梯旁边。这两段先放到下面。听听还剩下什么。",[kids],.74);
  read("laughShort","The children laughed.");
  say("laughZh","孩子们笑了。把刚才的描述放回去，就知道是哪一群孩子了。",[kids],1.01);
  read("laugh",kids);
  say("full","楼梯旁那个房间里的孩子们笑了。",[kids],1.33);
  // Leave enough time to hear the two nested descriptions in the translation.
  chapters.at(-1).rows.at(-1).filter="atempo=0.86";

  part("留住修饰，读通主干");
  say("hold","最后自己连一次。先读整句话，找出主语的中心，再找跟它配对的动词。",["The keys to this room open both doors."],3.6);
  read("keys","The keys to this room open both doors.");
  say("sum","这间房的钥匙能开两扇门。先把钥匙和打开连起来。再加上房间的信息，意思才完整。",["The keys to this room open both doors."],1.7);
}
