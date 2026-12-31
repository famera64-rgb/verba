export function teachB04({chapters,part,say,read,ask}){
  const door="The door opens.",mia="Mia opens the door.",doors=[door,mia];
  const starts=["The lesson starts.","Mr. Lee starts the lesson."];
  const game=["The game ends.","A goal ends the game."];
  const box="Mia is carrying a small box.",long="Mia is carrying a small box upstairs.";
  const apple="Ben buys a red apple every morning.";
  const music=["I hear music.","I listen to music."],bus="They wait for the bus.";

  part("主语、动词和直接宾语");
  say("close","这回，咱们看一扇能用手推开的门。先听一句熟悉的解说。",[door],.7);
  read("opens",door);
  say("pull","门开了。把镜头拉远一点，原来，是米娅推开的。",[door],1);
  read("mia",mia,doors);
  say("translate","米娅打开了门。这次，句子先说的是谁？",doors,1.5);
  say("who","米娅。她是这句话的主语。",doors,.7);
  say("action","她做了什么？打开。",doors,.7);
  say("what","打开什么？这扇门。动词直接带出了打开的对象，这一整组就是直接宾语。",doors,1.15);
  say("switch","同一扇门。上面说门开了，门是主语。下面说米娅开门，门就成了宾语。",doors,1.35);
  say("name","像下面这样，主语、动词，再加上直接宾语，就构成了主谓宾结构。",doors,1.55);

  part("同一个动词的两种用法");
  say("start","换个场景，听两句话。注意，这次开始的是什么？",["上课了"],.5);
  read("lesson",starts[0]);
  say("lessonZh","课开始了。");
  read("lee",starts[1],starts);
  say("leeZh","李老师开始上课了。",starts,.9);
  say("compare","两句都说开始。第一句，课是主语。第二句，李老师开始了什么？这堂课。它成了直接宾语。",starts,1);
  say("transitive","同一个动词，可以有不同的用法。像第二句这样，直接带宾语，叫及物用法。",starts,1.15);
  say("feel","有的动词不表示看得见的动作，也能直接带宾语。比如这句。",["说说自己的喜好"],.55);
  read("tea","I like tea.");
  say("like","我喜欢茶。喜欢什么？茶。这里表示喜欢的动词，直接带出了喜欢的对象。",["I like tea."],1.05);
  say("match","再听两句。这场比赛一有进球就结束。",["一球定胜负"],.5);
  read("end",game[0]);
  read("goal",game[1],game);
  ask("pick","辨认直接宾语","end","哪一句里，比赛是动词直接带出的对象？请选出整句。",{
    sentence:game.join("\n"),pieces:game,answer:game[1],gloss:"goal 进球 · end 结束",
    hint:"比赛本身结束了，还是有一件事让比赛结束了？",wordHints:{[game[0]]:"这句一开始就在说比赛，比赛是主语。再找找什么事结束了比赛。"}});
  say("why","第一句，比赛结束了。第二句，一个进球结束了比赛。结束了什么？这场比赛。所以第二句里的比赛才是直接宾语。",game,1.1);

  part("完整直接宾语的边界");
  say("carry","知道哪个东西是宾语了，动手圈的时候，从哪儿开始，圈到哪里呢？",["从哪儿开始，圈到哪里？"],.65);
  read("box",box);
  say("boxZh","米娅正抱着一个小盒子。",[box],.9);
  say("verb","先找到动词组，正在抱。抱着什么？",[box],1.35);
  say("whole","一个小盒子。盒子是中心词，可要把东西说完整，前面的词也得一起带上。",[box],1.25);
  say("add","听听，句尾再加一个词，宾语会跟着变长吗？",[box],.55);
  read("up",long);
  say("upZh","米娅正抱着一个小盒子上楼。上楼说的是她往哪儿去。",[long],.9);
  say("stop","她抱的还是一个小盒子。所以这条线，画到盒子这里就停。",[long],1.2);
  say("turn","现在，听听本买了什么。",["本买了什么？"],.5);
  read("apple",apple);
  ask("range","圈出完整直接宾语","apple","请圈出本买的东西，把说明它的词也带上。",{
    kind:"span",selection:{},rangeFeedback:"bounds",sentence:apple,answer:"@2-4",gloss:"buy 买 · apple 苹果",
    hint:"买的是什么？从表示一个的小词开始，圈到东西说完为止。",
    wordHints:{"@4":"是什么样的苹果？把前面说明它的词也带上。","@3-4":"红苹果找到了，再看看左边表示数量的小词。",
      "@2-6":"买什么和什么时候买，分开来看。早晨是时间。","@2-5":"every 和后面的 morning 要放在一起读。","@1-4":"你把买这个动作也带上了。只留下买的东西。"}});
  say("appleWhy","本每天早上买一个红苹果。一个红苹果是买的东西，每天早上是时间。",[apple],1.4);

  part("直接宾语和介词的宾语");
  say("listen","下面两句话都和音乐有关。听听看，说到音乐之前，你听到了哪个词？",["留意音乐前面的词"],.6);
  read("hear",music[0]);
  say("hearZh","我听见音乐了。");
  read("listenTo",music[1],music);
  say("listenZh","我听音乐。",music,1.05);
  say("direct","第一句，表示听见的动词后面，直接就是音乐。音乐是动词的直接宾语。",music,1.1);
  say("through","第二句，音乐前面多了一个很轻的词。再听一遍。",music,.4);
  read("repeat",music[1],music);
  say("preposition","看这里。这个小词是介词。音乐跟它放在一起，作介词的宾语。",music,1.15);
  say("difference","所以，光看中文都提到了音乐，还不够。要看英文里，是动词直接带出这个词，还是中间有介词。",music,1.1);
  say("new","再听一句。试试用刚才的方法，看看这个动作和它的对象是怎么连起来的。",["等公交车"],.65);
  read("bus",bus);
  ask("link","动词的宾语还是介词的宾语","hear","他们在等公交车。表示公交车的这组词，作什么成分？",{
    sentence:bus,answer:"介词的宾语",pieces:["动词的直接宾语","介词的宾语"],gloss:"wait 等待 · bus 公交车",
    hint:"看看等待这个动作和公交车之间，还有没有别的词。",
    wordHints:{"动词的直接宾语":"中文说等公交车，英文里，wait 和 the bus 是紧挨着的吗？"}});
  say("busWhy","看，表示等待的动词后面，先接了一个介词。表示公交车的这组词跟在介词后面，作介词的宾语。",[bus],1.3);

  part("判断和圈出直接宾语");
  say("recall","再看开门这句。谁在开门，开的又是什么？在心里答一答。",[mia],2.25);
  say("verify","米娅开门。门是打开的对象。圈直接宾语的时候，别忘了把那扇门这一整组圈起来。",[mia],1.1);
  say("which","最后看这两句。哪一句里的音乐，是动词直接带出来的？",music,2.45);
  say("check","第一句。第二句里，带出音乐的是介词。",music,1.15);
  say("rule","下次找直接宾语，先读懂动词，再看它怎样带出对象。确定是直接带出来的，别忘了把整个名词短语找全。",music,1.65);
  // These adjustments are local to the teacher's first listen, not the account voice.
  for(const row of chapters.flatMap(c=>c.rows)){
    if(row.id==="box")row.filter="atrim=start=2.085,asetpts=PTS-STARTPTS";
    if(row.id==="hear")row.spoken="I hear MUSIC.";
    if(["listenTo","repeat"].includes(row.id)){
      row.spoken="I listen TO music.";
      row.filter="atrim=start=0.82,asetpts=PTS-STARTPTS,atempo="+(row.id==="repeat"?"0.82":"0.91");
    }
    if(row.id==="mia"||row.id==="apple")row.filter="atempo=0.91";
  }
}
