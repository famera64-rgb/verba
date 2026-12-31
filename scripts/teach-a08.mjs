// Keep the action fixed before changing the speaker's point in time.
export function teachA08({part,say,read,ask}){
  const mia="Mia is running.",now="They are running.",then="They were running.";
  const people=[mia,now],time=[now,then];
  part("主语变化与动词形式");
  say("track","去操场看看吧。米娅正在跑步。先听一句，留意她名字后面的两个词。",["在操场上"],.75);
  read("mia",mia);
  say("friend","米娅正在跑步。现在，她的朋友也跟上来了。两个人都在跑，怎么说呢？",[mia],1.4);
  ask("changePick","主语变了，哪里跟着变","mia","把米娅换成他们。原句里，哪个词也得跟着变？点一下。",{
    sentence:mia,selection:{scope:[1,2]},answer:"@1",
    hint:"两个人还是在跑步。想想哪个词要和主语搭配。",
    wordHints:{"@2":"跑步这个动作没有变。想想前面学过的 be，主语换成他们时，该用哪一种形式？"}});
  read("together",now,people);
  say("people","他们正在跑步。两句都在说眼前发生的事。",people,1);
  say("peopleWhy","一个人换成了两个人，主语变了，紧跟着的这个词也跟着变了。说跑步的那个词呢？两行写得一样。",people,1.55);

  part("时态与限定动词");
  say("keep","刚才换的是人。这一回，还是他们俩在跑。先听听怎么说现在。",[now],.75);
  read("now",now);
  say("turn","他们现在正跑着。我们把时间拨回到昨天，那时候他们也在跑。",[now],1);
  read("then",then,time);
  say("listen","他们当时正跑着。先不用点，在心里想一想。哪个词让你听出了时间的变化？",time,3.6);
  say("past","看中间。上面说现在，下面说过去。下面这个词，就是上面那个词的过去式。",time,1.1);
  say("finite","动词用不同的形式，能告诉我们说的是现在还是过去。这就是时态。在这两句里，承担时态的这个词，叫限定动词。",time,1.6);
  say("action","再看最后的词。它告诉我们，他们在跑步。可光看它，能知道他们是现在跑，还是当时跑吗？",time,2.4);
  say("nonfinite","不能。它在这两句里都没有自己承担时态。这样的动词形式，就叫非限定形式。",time,1.65);
  say("join","读的时候，还是要把两个词放在一起。再听一遍昨天的情景。",time,.6);
  read("again",then,time,1.4);

  const books="The children are reading.",wait="We were waiting.";
  part("动词组合中的分工");
  say("library","离开操场，咱们到图书馆看看。",["在图书馆"],.5);
  read("reading",books);
  say("readingZh","孩子们正在看书。要是说他们当时正在看书，你会换掉哪个词呢？",[books],1.25);
  ask("bookPick","找承担时态的词","reading","请点出这句话里的限定动词。",{
    sentence:books,selection:{},answer:"@2",hint:"从现在回到过去，读书这个动作没变。哪个词会换成 were？",
    wordHints:{"@3":"reading 说明孩子们在做什么。看看谁能告诉你这是现在还是过去。"}});
  say("bookWhy","是这个词。它帮着后面的动词表示正在读书，所以是助动词。它还承担了时态，所以也是限定动词。",[books],1.35);
  say("bookPair","后面这个词说出了读书的动作。两个词连起来，才是正在读书。",[books],.65);
  read("bookAgain",books,[books],1.15);
  say("outside","那时候，我们在图书馆外等他们。听听我怎么说。",["在图书馆外"],.55);
  read("waiting",wait);
  say("waitingZh","我们当时正在等。换个角度，这一次找非限定形式。",[wait],.9);
  ask("waitPick","找非限定形式","waiting","哪个词表示动作，自己又不承担时态？请点一下。",{
    sentence:wait,selection:{},answer:"@2",hint:"想想如果改成现在正在等，哪一个动词还能保持原样？",
    wordHints:{"@1":"were 让我们听出了过去。再找找是哪个词说出了等这个动作。"}});
  say("waitWhy","等这个动作，是最后的词说出来的。它在这里是非限定形式。前面的词，才告诉我们说的是过去。",[wait],1.5);

  const sam="Sam runs every day.",they="They run every day.",i="I run every day.",ran="They ran every day.";
  const habits=[sam,they],same=[i,they],changed=[they,ran];
  part("单个动词与时态");
  say("habit","如果说的是平时的习惯，句子里只有一个动词呢？听听萨姆的习惯。",["平时的习惯"],.65);
  read("sam",sam);
  say("samZh","萨姆每天都跑步。这里没有帮手了。说跑步的这个词，自己就承担了一般现在时。",[sam],1.25);
  say("team","换成整个跑步小组呢？",[sam],.8);
  read("they",they,habits);
  say("theyZh","他们每天都跑步。主语换成了他们，表示跑步的词，末尾就少了一个字母。",habits,1.05);
  say("me","我也有同样的习惯。把上面那句换成我来说。",habits,.5);
  read("i",i,same);
  say("same","我每天都跑步。这次换了主语，两行里表示跑步的词，写法却一样。",same,1.55);
  ask("samePick","判断相同的词形","sam","下面这句里的动词还承担时态吗？请选一下。",{
    sentence:same.join("\n"),pieces:["仍然承担时态","不承担时态"],answer:"仍然承担时态",
    hint:"先别换人。如果讲的是他们去年每天都跑步，动词还会这样写吗？",
    wordHints:{"不承担时态":"换了主语，写法可能一样。再试着把这句话放到过去，看动词还需不需要变化。"}});
  say("test","仍然承担。咱们验证一下。这次保留他们作主语，把这句话放到去年。",[they],1.1);
  read("ran",ran,changed,1.1);
  say("ranZh","他们那时每天都跑步。下面这个词，是跑步这个动词的过去式。换了时间，动词的形式就变了。",changed,1.3);
  say("limit","回头看上面这句。这个词虽然没有加词尾，仍然表示现在的习惯，是限定动词。",changed,1.55);

  const daily="Mia runs every morning.",recap=[daily,mia];
  part("限定动词的判断方法");
  say("recall","回到米娅身边。先听两句，一句说平时的习惯，一句说眼前的动作。",["米娅的晨跑"],.6);
  read("daily",daily);
  say("dailyZh","米娅每天早上都跑步。",[daily],.75);
  read("rightNow",mia,recap);
  say("think","米娅正在跑步。两句里的限定动词，分别是哪一个？给自己几秒钟，在心里找一找。",recap,4.2);
  say("single","第一句，只有一个动词。它说出了跑步的动作，也承担了时态。",recap,1.25);
  say("two","第二句，表示跑步的词有个帮手。这次，是这个帮手在承担时态。",recap,1.35);
  say("method","下次遇到这样的短句，先找到动词，看看哪些词要一起读。拿不准时，保持主语不变，试着换个时间，看哪个动词跟着变。",recap,1.65);
}
