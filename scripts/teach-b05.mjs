export function teachB05({chapters,part,say,read,ask}){
  const doors=["The door opens.","The door is open."],state=doors[1];
  const quiet="The classroom is quiet.",very="The classroom is very quiet.";
  const music="Mia is a music teacher.",ben="Ben is a bus driver.";
  const smell=["Mia smells the soup.","The soup smells good."];
  const taste=["The soup tastes great.","Mia tastes the soup."];
  const teacher=["Mia is a teacher.","Mia meets a teacher."];

  part("动作与状态的区别");
  say("close","还记得米娅推开那扇门吗？咱们把这一幕拍了下来。看，门怎么了？",[doors[0]],.85);
  read("opens",doors[0]);
  say("pause","门开了。好，画面就停在这儿。",[doors[0]],1.25);
  say("now","朋友正往这边赶，发来一条消息，问你门还开着吗？你可以这样回。",[doors[0]],.65);
  read("state",state,doors);
  say("stateZh","门开着。",doors,1.1);
  say("compare","上面这句，门从关着到打开，说的是发生了什么。下面这句，光看停住的画面就能说。它告诉你，门现在是什么状态。",doors,1.35);
  say("open","再看这两个词。上面这个是动词，表示打开。下面这个是形容词，意思是开着的。",doors,1.5);

  part("系动词与表语的分工");
  say("look","咱们把说状态的这句留下来。开着的，形容的是什么呢？",[state],1.75);
  say("back","是这扇门。后面的词，回过头来说明前面的主语。",[state],1.15);
  say("link","那中间这个词呢？它把门和门的状态连在一起，叫系动词。",[state],1.15);
  say("describe","后面这个形容词，说出了门的状态。它在句子里作表语。",[state],1.15);
  say("pattern","顺着读下来，主语，系动词，表语。这就是主系表结构。",[state],1.25);
  say("inside","走进教室，听听里面怎么样。",["走进教室"],.55);
  read("quiet",quiet);
  ask("pick","找出说明状态的词","quiet","请点一下，哪个词说出了教室的状态？",{
    sentence:quiet,selection:{},answer:"@3",gloss:"classroom 教室 · quiet 安静的",
    hint:"教室里是什么样的？找出表示这个特点的词。",
    wordHints:{"@2":"你找到了连接两边的词。哪个词告诉你里面声音大不大？","@1":"教室是说的地方。再看哪个词说出了它的特点。"}});
  say("quietWhy","教室里很安静。安静，说的就是教室的状态，所以这个词作表语。",[quiet],1.3);

  part("表语的形式与范围");
  say("degree","教室里静得连翻书声都听得见。想强调有多安静，可以这样说。",[quiet],.55);
  read("very",very);
  say("more","教室里非常安静。刚才加进来的这个词，表示程度。",[very],.95);
  say("range","只圈安静，就漏掉了有多安静。要找完整的表语，得把非常安静这一整组留下。",[very],1.35);
  say("who","表语还能告诉我们一个人是谁。比如，给新同学介绍一下米娅。",["介绍米娅"],.6);
  read("music",music);
  say("musicZh","米娅是一位音乐老师。这里提到的老师，就是米娅本人。",[music],1.05);
  say("identity","一位音乐老师，这一整组名词短语，说明主语的身份，也能作表语。",[music],1.15);
  say("work","换你来介绍一下本的职业。",["本的职业"],.55);
  read("ben",ben);
  ask("job","圈出完整表语","ben","请圈出说明他身份的完整表语。",{
    kind:"span",selection:{},rangeFeedback:"bounds",sentence:ben,answer:"@2-4",gloss:"bus 公交车 · driver 司机",
    hint:"他是什么人？从表示一位的小词开始，读到职业说完。",
    wordHints:{"@4":"哪种司机？把说明开什么车的词和前面的小词都带上。","@3-4":"职业找对了。左边还有个表示一位的小词。",
      "@1-4":"开头多圈了系动词。只留下说明身份的那一组。","@2-3":"说的是车，还是开车的人？还要读到职业说完。"}});
  say("jobWhy","本是一位公交车司机。这三个词一起说明本的身份，合起来作表语。",[ben],1.45);

  part("smell 和 taste 的两种用法");
  say("kitchen","吃午饭了。米娅面前有一碗刚端上来的汤。听听她做了什么。",["一碗刚端上来的汤"],.65);
  read("smell",smell[0]);
  say("smellZh","米娅闻了闻汤。闻的是什么？汤。这里的汤是动作的对象，作直接宾语。",[smell[0]],1.1);
  say("change","换个角度，说说这碗汤闻起来怎么样。",[smell[0]],.55);
  read("good",smell[1],smell);
  say("goodZh","汤闻起来很香。这里说的香，形容的是什么呢？",smell,1.65);
  say("soup","是汤的特点。这里，表示闻起来的这个词，把汤和它的特点连起来，作系动词。",smell,1.15);
  say("use","你看，同一个词，上面表示闻一闻，后面接闻的对象。下面表示闻起来，后面接的是表语。",smell,1.4);
  say("try","再尝尝看。留意下面两句里相同的那个词。它可以表示尝一尝，也可以表示尝起来。",["尝一尝，还是尝起来？"],.65);
  read("great",taste[0]);
  read("tastes",taste[1],taste);
  ask("choose","辨认系动词的用法","great","请选出有系动词的那一句。",{
    sentence:taste.join("\n"),pieces:taste,answer:taste[0],gloss:"soup 汤 · great 很棒的 · taste 尝、尝起来",
    hint:"哪句在说汤本身的味道怎么样？",
    wordHints:{[taste[1]]:"这句说米娅在尝什么。再找找哪句在介绍汤的味道。"}});
  say("why","第一句，汤尝起来味道很棒。说的是汤怎么样，这里用的是系动词。第二句，米娅尝了尝汤。汤是她尝的对象。",taste,1.5);

  part("表语与直接宾语的区别");
  say("recall","最后再听两句。两句都提到了一位老师。",["说的是同一个人吗？"],.55);
  read("is",teacher[0]);
  read("meets",teacher[1],teacher);
  say("which","哪一句说米娅自己就是老师？先在心里选一选。",teacher,2.65);
  say("same","第一句，米娅是一位老师。老师就是她本人。说明主语身份的这组词，是表语。",teacher,1.1);
  say("other","第二句，米娅遇到了一位老师。这次，老师是她遇见的人，作直接宾语。",teacher,1.25);
  say("rule","下次读到动词后面的词，先看它跟谁有关系。是回头说明主语怎么样、是什么，还是说出了动词直接带的对象？",teacher,2.2);
  // Preserve weak syllables in the model sentences without adding pauses inside them.
  for(const row of chapters.flatMap(c=>c.rows)){
    if(row.id==="music")row.spoken="Mia IS a music teacher.";
    if(row.id==="tastes"){
      row.spoken=row.text.slice(0,-1);
      row.filter="atrim=start=0.52,asetpts=PTS-STARTPTS,atempo=0.81";
    }
    if(["state","quiet","meets"].includes(row.id))row.filter="atempo=0.91";
  }
}
