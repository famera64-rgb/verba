// Source for both the studio and the player. Marks belong to the board, never to speech.
import assert from "node:assert/strict";
import {exercises} from "../src/lib/grammar/second-tasks.ts";
import {recordingText} from "./first-chapter.mjs";

export const units=["A02","A03"];
export function script(unit){
  assert(units.includes(unit));
  const chapters=[],checks={};
  let step=0;
  function part(title){chapters.push({title,rows:[]});}
  function say(id,text,lines,gap=.8,voice="Cherry"){
    const rows=chapters.at(-1).rows;
    assert(!rows.some(r=>r.id===id)&&text&&gap>0,id);
    rows.push({id,text,lines:lines??rows.at(-1).lines,gap,voice});
  }
  function read(id,text,lines=[text],gap=.92){say(id,text,lines,gap,"Jennifer");}
  function ask(id,label,reviewId,prompt,scene){
    const rows=chapters.at(-1).rows;
    const review=rows.findIndex(r=>r.id===reviewId);
    assert(review>=0&&scene.answer&&scene.hint&&scene.sentence,label);
    checks[++step]={kind:scene.pieces?"choice":"word",prompt,...scene};
    say(id,prompt,scene.sentence.split("\n"),1.65);
    rows.at(-1).stop={step,label,review};
  }

  if(unit==="A02"){
    part("形容词 · 描述人和事物");
    const driver="She’s a careful driver.",drive="She drives carefully.";
    say("invite","朋友第一次开车送你回家。想夸她开车小心，听听这两种说法。",["夸夸开车的朋友"]);
    read("driver",driver);
    say("driverZh","她是个细心的司机。");
    read("drive",drive,[driver,drive]);
    say("driveZh","她开车很小心。");
    say("person","第一句，什么样的司机？细心的。这里用形容词，说明司机的特点。",["She’s a [careful] {driver}.::形容词 · 什么样的司机",drive],1.1);
    say("action","第二句，车开得怎么样？开得很小心。这里用副词，说明动作是怎么做的。",[driver,"She {drives} [carefully].::副词 · 怎么开车"],1.25);
    say("compare","你看，中文都能说小心。换成英语，先问自己，我要描述的是人，还是她开车的方式？",
      ["a *careful* driver::形容词 · 什么样的司机","drive *carefully*::副词 · 怎么开车"],1.8);
    say("adjective","我们先看形容词。它能描述人或事物的特点和状态。比如，想说什么样的司机，就把形容词放在司机这个名词前面。",
      ["a *careful* driver::形容词 + 名词"],1.2);
    read("room","A quiet room.");
    say("roomZh","一间安静的房间。刚才是个短语。现在把它说成一句完整的话，听听安静这个词放在哪儿。",["A *quiet* room.::形容词 + 名词"]);
    const quiet="The room is quiet.";
    read("room2",quiet,["A quiet room.",quiet]);
    say("room2Zh","房间很安静。");
    ask("roomPick","谁很安静","room","第二句里，安静的是什么？请点出那个词。",{
      sentence:"A quiet room. "+quiet,answer:"@4",selection:{scope:[3,6],linkFrom:6,breakBefore:3},hint:"试着说，什么很安静？",wordHints:{"@5":"is 把两边连起来。安静的是哪样东西？"}});
    say("roomCheck","还是房间。形容词可以放在名词前面，也可以像第二句这样，跟在 is 后面说明房间的状态。",["A *quiet* room.::形容词 + 名词","The room is *quiet*.::主语 + be + 形容词"],1.75);

    part("副词 · 说明动作怎么做");
    say("adverb","再来看副词。想说明一个动作是怎么做的，就可以用方式副词。比如，开得很小心。这里的副词就放在动词后面。",
      ["She {drives} [carefully].::怎么开车？小心地开"],1.3);
    say("scene","想象一下，你刚进门，屋里的人小声提醒你。",["到了家门口"]);
    read("asleep","The baby is asleep.");
    say("asleepZh","宝宝睡着了。");
    const close="Please close the door quietly.";
    read("close",close);
    say("closeZh","请轻轻关门。");
    ask("closePick","轻轻地做什么","asleep","轻轻地做什么？请点出那个动作。",{
      sentence:close,answer:"@1",selection:{linkFrom:4},hint:"想想怎么做才不会吵醒宝宝。",wordHints:{"@3":"门本身安静，还是关门时别出声？"}});
    say("closeCheck","轻轻地关门。门就在这个副词旁边，可它说明的是前面关门的动作。",["Please {close} the door [quietly].::轻轻地关"],1.1);
    say("position","关什么？关门。有了宾语，通常先把关门说完整，再补上怎么关。别只看离得最近的那个词。",
      ["Please *close the door* quietly.::动词 + 宾语 + 方式副词"],1.45);
    say("sleep","轮到你来说说宝宝了。这句话想说，宝宝睡得很安静。",["The baby sleeps ___."]);
    ask("fill","选词补句","sleep","想想看，这里说的是宝宝的特点，还是怎么睡？选一个词填进去。",{
      sentence:"The baby sleeps ___.",pieces:["quiet","quietly"],answer:"quietly",hint:"找找表示睡觉的动作。说睡得怎样，需要哪一个词？"});
    read("sleeps","The baby sleeps quietly.");
    say("sleepsZh","宝宝睡得很安静。说怎么睡，用副词。再听另一句。",["The baby {sleeps} [quietly]."]);
    read("baby","The baby is quiet.",["The baby sleeps quietly.","The baby is quiet."]);
    say("babyZh","宝宝很安静。这次说的是宝宝的状态，用形容词。",["The baby sleeps quietly.","The {baby} is [quiet]."],1.45);

    part("选词、词尾与程度");
    say("form","从左往右看，你发现哪里变了吗？很多表示方式的副词，都是在形容词后面加上这两个字母变来的。",
      ["careful → careful*ly*","quiet → quiet*ly*"],1.85);
    read("train","The train moves slowly.");
    say("trainZh","火车开得慢。现在换个说法，说这是一趟慢车。",["The train moves *slowly*.::怎么行驶","It’s a ___ train."]);
    ask("chooseForm","换句选词","train","第二句该用哪个词？请选一选。",{
      sentence:"The train moves slowly.\nIt’s a ___ train.",pieces:["slowly","slow"],answer:"slow",hint:"第二句说的是怎样的火车。空格后面是名词还是动作？"});
    read("slowTrain","It’s a slow train.",["The train moves slowly.","It’s a slow train."]);
    say("trainCheck","一趟慢车。描述火车本身，用形容词。说火车开得慢，才用上面那个副词。",
      ["The train moves *slowly*.::副词 · 怎么行驶","It’s a *slow* train.::形容词 · 什么样的车"],1.55);
    say("degree","还记得刚才的房间吗？要说非常安静，听听多了哪个词。",["The room is quiet."]);
    read("very","The room is very quiet.");
    say("veryZh","房间非常安静。多了一个 very，告诉我们房间有多安静。",["The room is [very] {quiet}."],1.1);
    const speaks="She speaks very quietly.";
    read("speaks",speaks);
    say("speaksZh","她说话的声音很轻。");
    ask("veryPick","程度落在哪个词","very","这句话里，very 说的是哪个词的程度？请点一下。",{
      sentence:speaks,answer:"@3",selection:{linkFrom:2},hint:"把“非常”后面的意思补全。",wordHints:{"@1":"是非常轻，还是非常说？"}});
    say("veryCheck","她说得很轻。这里是说有多轻。",["She speaks [very] {quietly}."],1);
    say("both","表示程度的词也是副词。上面这个非常，修饰的是形容词。下面这个非常，修饰的是另一个副词。",["*very* quiet::程度副词 + 形容词","*very* quietly::程度副词 + 方式副词"],1.8);

    part("词尾的例外与用词方法");
    say("ending","有些副词的词尾很像。只看最后几个字母，真的可靠吗？",["carefully","quietly"]);
    read("friendly","He’s friendly.");
    say("friendlyZh","他很友好。这个词说的是人的特点，是形容词。",["He’s *friendly*.::形容词 · 友好的"]);
    read("fast","He runs fast.",["He’s friendly.","He runs fast."]);
    say("fastZh","他跑得快。这里说怎么跑，用的是副词。看来，光看词尾不够。",["He’s friendly.","He runs *fast*.::副词 · 跑得快"],1.25);
    read("runner","He’s a fast runner.",["He’s a fast runner.","He runs fast."]);
    say("runnerZh","他是个跑得快的人。看，同一个词，描述跑步的人时是形容词，说怎么跑的时候是副词。词形没变，用法变了。",
      ["He’s a *fast* runner.::形容词 · 什么样的人","He runs *fast*.::副词 · 怎么跑"],1.7);
    say("recall","回到送你回家的朋友。说她是个怎样的司机，用哪个词？说她怎么开车呢？在心里试一试。",["She’s a … driver.","She drives …"],3.4);
    read("recall1",driver,[driver,"She drives …"]);
    read("recall2",drive,[driver,drive]);
    say("recallAdj","描述人或事物的特点，用形容词。它可以放在名词前面，也可以像下面这样，放在 is 后面说明房间的状态。",
      ["a *careful* driver::形容词 + 名词","The room is *quiet*.::主语 + be + 形容词"],1.5);
    say("recallAdv","说动作怎么做，用方式副词。要说程度有多深，也可以用副词。比如第二句里的非常，说的就是有多安静。",
      ["She drives *carefully*.::方式 · 怎么开车","The room is *very* quiet.::程度 · 有多安静"],1.6);
    say("end","自己写句子时，先想清楚要说明什么，再选词。换几句话，试试看。",["什么样的人或事物？ → 形容词","怎么做？到了什么程度？ → 副词"],1.85);
  }else{
    teachPronouns({part,say,read,ask});
  }
  // Edits apply to these takes only. Keep any previously mastered PCM untouched.
  for(const row of chapters.flatMap(ch=>ch.rows)){
    if(row.text==="Can you bring it to me?")row.filter="atempo=0.85";
    if(row.text==="Lily met May.")row.filter="atrim=start=0.43";
  }
  const solutions=exercises[unit].map(q=>[
    {voice:"Jennifer",text:q.answer.split(" / ").reduce((line,word)=>line.replace("___",word),q.sentence).replaceAll("\n"," "),gap:.75},
    {voice:"Cherry",text:q.why,gap:.8}
  ]);
  const takes=[...chapters.flatMap(c=>c.rows),...solutions.flat()].map((row,i)=>{
    const id=unit+"-"+i;
    return {id,file:id+".mp3",text:recordingText(row),voice:row.voice};
  });
  return {chapters,checks,solutions,takes};
}

function teachPronouns({part,say,read,ask}){
  part("钥匙在谁手里");
  const a="I have your key.",b="Can you bring it to me?",c="Thanks! I have it now.";
  const anna="Anna → Ben",ben="Ben → Anna";
  const message=(name,line)=>name+"|"+line;
  say("lost","本出门时把钥匙落下了。来看安娜给他发的消息。",["安娜捡到了钥匙"]);
  say("anna","先听安娜怎么说。",[message(anna,"…")],.5);
  read("key",a,[message(anna,a)]);
  say("keyZh","你的钥匙在我这儿。说话的是安娜，所以这里的我，指安娜自己。",[message(anna,"*I* have your key.")],1.1);
  say("ben","本回了一句。",[message(anna,a),message(ben,"…")],.55);
  read("bring",b,[message(anna,a),message(ben,b)]);
  say("bringZh","你能把它给我带过来吗？");
  ask("youPick","本在请谁帮忙","key","本在请谁帮忙？点一下名字。",{
    sentence:a+"\n"+b,speakers:[anna,ben],pieces:["Anna","Ben"],answer:"Anna",hint:"看看第二条消息是发给谁的。"});
  say("you","本在跟安娜说话。所以他说的你，就是安娜。",[message(anna,a),message(ben,"Can *you* bring it to me?")]);
  say("keyLink","那要带过来的是什么？就是安娜刚才说的那把钥匙。",[message(anna,"I have your {key}."),message(ben,"Can you bring [it] to me?")],1.2);
  say("handover","过了一会儿，安娜把钥匙送到了门口。再听本的回答。",[message(anna,a),message(ben,"…")]);
  read("thanks",c,[message(anna,a),message(ben,c)]);
  say("thanksZh","谢谢，现在钥匙在我这儿了。");
  ask("iPick","换了说话人","handover","最后这句话里的我，指谁呢？点一下名字。",{
    sentence:a+"\n"+c,speakers:[anna,ben],pieces:["Anna","Ben"],answer:"Ben",hint:"现在是谁在道谢？"});
  say("iCheck","这次是本。两个人都说我，指的却是各自说话的人。",[message(anna,a),message(ben,"Thanks! *I* have it now.")],1.15);
  say("terms","像我、你、它这样，能代替人或事物的词，叫代词。",["I · you · it::我　你　它"],1.2);

  part("跟着事情走");
  say("bikeIntro","读故事的时候，没有了发消息的人名，怎么知道代词指谁呢？",["米娅怎么去上学？"]);
  const bike="Mia has a bike.",ride="She rides it to school.";
  read("bike",bike);
  say("bikeZh","米娅有一辆自行车。");
  read("ride",ride,[bike,ride]);
  say("rideZh","她骑车上学。第二句开头的她，指的就是刚才的米娅。",["{Mia} has a bike.","[She] rides it to school."],1.1);
  ask("itPick","她骑的是什么","bike","那她骑的是什么？请在第一句里，点出 it 指的那个名词。",{
    sentence:bike+" "+ride,selection:{scope:[0,3],linkFrom:6,breakBefore:4},answer:"@3",
    hint:"想想米娅有什么。",wordHints:{"@0":"米娅在骑车。她骑的又是什么？"}});
  say("bikeCheck","她骑的是自行车。这里的它，指的就是第一句里的那辆车。",["Mia has a {bike}.","She rides [it] to school."],1.1);
  const boys="Two boys find a box.",open="They open it.";
  read("boys",boys);
  say("boysZh","两个男孩发现一个盒子。听听接下来发生了什么。");
  read("open",open,[boys,open]);
  ask("theyPick","谁打开了盒子","boys","是谁打开了盒子？请在下面选一组词。",{
    sentence:boys+"\n"+open,pieces:["Two boys","a box"],answer:"Two boys",hint:"谁能动手打开盒子？"});
  say("theyCheck","两个男孩打开了它。第二句里，他们指的是两个男孩。",["{Two boys} find a box.","[They] open it."]);
  say("box","被打开的，才是盒子。",["Two boys find a {box}.","They open [it]."],1.3);

  part("线索够不够");
  say("phone","安娜打了一通电话。听完，想一想谁心情不好。",["谁心情不好？"]);
  const called="Anna called Mia.",upset="She was upset.",dad="Anna called her dad.";
  read("mia",called);
  read("upset",upset,[called,upset],1.25);
  say("unclear","安娜给米娅打了电话。有个人心情不好。是安娜，还是米娅呢？",[called,upset],2.25);
  say("maybe","两个人都有可能。只凭这两句，还不能确定。现在换一个接电话的人。",[called,upset+"::两种理解都说得通"]);
  read("dad",dad,[dad]);
  read("dad2",upset,[dad,upset]);
  ask("dadPick","谁心情不好","mia","安娜给爸爸打了电话。这回，心情不好的是谁？请选一个人。",{
    sentence:dad+"\n"+upset,pieces:["Anna","Dad"],answer:"Anna",hint:"别急着选离得最近的人。第二句的她和谁对应？"});
  say("dadCheck","这回说的是安娜。第二句用的是 she，在安娜和爸爸之间，只有安娜符合。",["{Anna} called her dad.","[She] was upset."],1.2);
  const met="Lily met May.",smile="She smiled.";
  read("met",met);
  read("smile",smile,[met,smile]);
  ask("smilePick","能确定是谁吗","met","莉莉遇到了梅。有人笑了。能看出是谁吗？请选一个人，或者选还不能确定。",{
    sentence:met+"\n"+smile,pieces:["Lily","May","还不能确定"],answer:"还不能确定",hint:"换另一个人来笑，这两句也说得通吗？"});
  say("two","可以是莉莉笑了，也可以是梅笑了。没有更多线索，先别猜。",[met,smile+"::两个人都有可能"],1.5);

  part("再听一次留言");
  say("return","还记得那把钥匙吗？再听两条消息，在心里说说，最后谁拿到了什么。",[message(anna,"…")]);
  read("first",a,[message(anna,a)]);
  read("last",c,[message(anna,a),message(ben,c)],3.3);
  say("who","说谢谢的是本。",[message(anna,a),message(ben,"Thanks! *I* have it now.")]);
  say("what","他拿到了安娜送来的钥匙。",[message(anna,"I have your {key}."),message(ben,"Thanks! I have [it] now.")],1.15);
  say("end","对话里，先看谁在跟谁说话。读故事，跟着事情的经过找线索。线索不够，就先留个问号。",["谁在对谁说？","前面发生了什么？","线索够了吗？"],1.7);
}
