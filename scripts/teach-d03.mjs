export function teachD03({part,say,read,ask}){
  part("现在完成时与眼前的结果");
  say("camera","校刊的摄影师来了。相机昨天借给了本，现在能不能拿去拍照？先听同事怎么说。",["校刊编辑部","相机在哪儿？"],1.0);
  read("returned","Ben has returned the camera.",["Ben has returned the camera."],0.85);
  say("back","本已经把相机还回来了。还相机这个动作发生在之前，我们关心的是现在可以拿它拍照了。",["Ben has *returned* the camera."],1.2);
  say("present","这就是现在完成时的一种用法。把过去发生的事，和现在的情况联系起来。",["Ben *has returned* the camera.::现在完成时"],1.15);
  say("charge","偏偏电池没电了。听听这两条消息，哪一条能让你放心出发？",["拍照还需要电池"],0.6);
  read("askBen","I’ve asked Ben to charge the battery.",["I’ve asked Ben to charge the battery."],0.85);
  read("charged","Ben has charged the battery.",["I’ve asked Ben to charge the battery.","Ben has charged the battery."],0.85);
  ask("check1","确认结果","askBen","只看这两条消息，哪条确认电池已经充好？",{
    "sentence":"I’ve asked Ben to charge the battery.\nBen has charged the battery.","pieces":["第一条","第二条"],"answer":"第二条","hint":"请别人充电，和充电这件事已经办好，意思一样吗？","gloss":"ask 请 · charge 充电 · battery 电池"
  });
  say("battery","第二条才确认本已经充好了电。第一条只是说，我已经请他去充电。两句都用现在完成时，完成的事可不一样。",["I’ve *asked* Ben to charge the battery.","Ben has *charged* the battery."],1.38);

  part("have、has 和过去分词");
  say("form","回到第一条好消息。要表达现在完成时，先看主语。本是一个人，可以换成他，前面用这个词。",["Ben *has* returned the camera.::第三人称单数"],1.2);
  say("others","换成我们。主语是我、你，或者好几个人，就换成下面这一种。",["Ben ~has~ returned the camera.","We *have* returned the camera."],1.12);
  say("participle","再看后面。接的是动词的过去分词。像归还这个词，按规则在原形后面加上两个字母。",["We have *returned* the camera.","return → return*ed*"],1.14);
  say("photo","有些词得另外记。比如拍照用的这个动词。中间是过去式，最右边才是过去分词。",["take → took → *taken*::过去分词"],1.25);
  read("taken","We have taken ten photos.",["We have taken ten photos."],0.85);
  say("ten","我们已经拍了十张照片。留意，放在这里的是第三种形式。",["We have *taken* ten photos."],1.0);
  ask("check2","选择动词组","photo","换成米娅一个人。她已经拍了三张照片，怎么补全？",{
    "sentence":"Mia ___ three photos.","pieces":["has taken","have taken","has took"],"answer":"has taken","hint":"先看米娅能换成哪个代词，再找拍照这个动词的过去分词。","gloss":"take photos 拍照"
  });
  read("mia","Mia has taken three photos.",["Mia has taken three photos."],0.85);
  say("miaZh","米娅已经拍了三张。她是第三人称单数，前面换了，后面的过去分词不变。",["Mia *has* ~taken~ three photos."],1.3);

  part("截至现在的经历");
  say("join","现在要找人帮新同学拍照。你想问对方有没有用过这种相机。",["选一位摄影助手"],0.7);
  read("used","Have you ever used this camera?",["Have you ever used this camera?"],0.85);
  say("usedZh","你用过这台相机吗？这是问到现在为止，有没有过这样的经历。提问时，把助动词放到主语前面。",["*Have* you ever used this camera?"],1.3);
  read("never","I’ve never used it.",["I’ve never used it."],0.85);
  say("neverZh","我从来没用过。开头的缩写展开，就是我和助动词连在一起。中间这个词表示一次也没有。",["I’ve *never* used it.","I’ve → I have"],1.3);
  ask("check3","看懂经历","used","只凭这句话，能在采访记录里写下哪一项？",{
    "sentence":"I’ve used this camera twice.","pieces":["上周用过两次","现在还在用","到现在用过两次"],"answer":"到现在用过两次","hint":"句子交代了次数。有没有说具体是哪一周？","gloss":"twice 两次"
  });
  read("twice","I’ve used this camera twice.",["I’ve used this camera twice."],0.85);
  say("twiceZh","我用过这台相机两次。知道次数就够了，具体是哪两天，话里没有说。",["I’ve used this camera *twice*."],1.3);

  part("从过去持续到现在的状态");
  say("stay","还有一种情况，很容易被“完成”两个字骗到。听摄影师怎么介绍自己。",["摄影师的自我介绍"],0.76);
  read("since","I’ve been on the team since May.",["I’ve been on the team since May."],0.85);
  say("sinceZh","我从五月起就是队员了。这里说的是一种身份。从五月一直延续到现在，我还是队员。",["I’ve been on the team *since May*.::从五月起"],1.22);
  read("duration","I’ve been on the team for six months.",["I’ve been on the team for six months."],0.85);
  say("months","我加入这个团队已经六个月了。刚才说从哪天开始，这次说持续了多久。",["I’ve been on the team ~since May~.","I’ve been on the team *for six months*."],1.35);
  say("been","两句都用了表示身份的动词。它的过去分词是这个形式。",["I have *been* on the team for six months.","be → was / were → *been*"],1.2);
  ask("check4","判断现在的状态","since","换一位同事。按她的介绍，哪项记录符合她现在的情况？",{
    "sentence":"I’ve been the editor for two years.","pieces":["仍是编辑","两年前离职","准备两年后入职"],"answer":"仍是编辑","hint":"这两年说的是她当编辑的时长，还是离开后过了多久？","gloss":"editor 编辑"
  });
  say("still","她当编辑已经两年了，这个身份还在继续。所以，完成时里的事，不一定已经结束。",["I’ve been the editor *for two years*."],1.38);

  part("三种用法的共同点");
  say("recall","还相机、用过几次、当了多久的编辑。先想想，三个说法都跟哪个时间点有关系？",["相机已经还了","到现在用过两次","当编辑已有两年"],3.2);
  say("now","都联系着现在。可以说眼前的结果，也能谈到现在的经历，或者一直持续的状态。",["has returned · 眼前的结果","have used · 此前的经历","have been · 持续的状态"],1.4);
  say("sum","自己说的时候，先根据主语选助动词，再接过去分词。接下来，换几条新消息试一试。",["have / has + 过去分词"],1.32);
}
