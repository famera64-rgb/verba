// Source for both the studio and the player. Marks belong to the board, never to speech.
// ~...~ marks a single changing phrase. ~~ reserves its insertion point.
import {teachA08} from "./teach-a08.mjs";
import {teachQ07} from "./teach-q07.mjs";
import {teachQ08} from "./teach-q08.mjs";
import assert from "node:assert/strict";
import {exercises} from "../src/lib/grammar/second-tasks.ts";
import {guidedScript} from "./guided-script.mjs";

export const units=Object.keys(exercises);
export function script(unit){
  assert(units.includes(unit));
  const {chapters,part,say,read,ask,finish}=guidedScript(unit,exercises[unit]);

  if(unit==="A02"){
    part("形容词的作用和位置");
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
    say("roomCheck","两种说法，安静的都是房间。上面，形容词放在名词前。下面，形容词跟在系动词后面，说明房间的状态。",
      ["A *quiet* room.::形容词 + 名词","The room is *quiet*.::主语 + be + 形容词"],1.6);
    const dog="Mia has a quiet dog.";
    read("dog",dog);
    ask("dogPick","谁很安静","room","这句话里，安静的是谁呢？请点一下。",{
      sentence:dog,answer:"@4",selection:{linkFrom:3},gloss:"has 有 · dog 狗",hint:"把安静的和它描述的对象一起读一读。",
      wordHints:{"@0":"米娅有一只什么样的狗？想想安静是在描述谁。","@3":"找到了表示安静的词。它在描述谁？"}});
    say("dogCheck","米娅有一只很安静的狗。安静说的是狗，所以这两个词要连起来读。",["Mia has a [quiet] {dog}."],1.3);

    part("方式副词的作用和位置");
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

    part("程度副词与 -ly 词尾");
    const state="The baby is quiet.",degree="The baby sleeps very quietly.";
    say("degree","还是刚才的宝宝。上面说宝宝很安静，下面说宝宝睡得安静。要说睡得非常安静，听听下面这句多了什么。",
      [state,"The baby sleeps ~~quietly."],1.15);
    read("very",degree,[state,"The baby sleeps ~very ~quietly."],1.2);
    say("veryZh","宝宝睡得非常安静。多了一个词，表示非常。", [state,"The baby sleeps ~*very* ~quietly."],1);
    ask("veryPick","非常安静地睡","degree","这里的 very 直接修饰哪个词？请点一下。",{
      sentence:degree,answer:"@4",selection:{linkFrom:3},hint:"想一想，睡得非常怎么样？",
      wordHints:{"@2":"睡觉是动作。这里的“非常”在加强哪一种睡觉的方式？","@1":"试着把“非常”后面的意思补全。"}});
    say("veryCheck","睡得怎么样？睡得安静。“非常”说的是有多安静，所以它修饰的是后面那个副词。",
      ["The baby sleeps [very] {quietly}.::程度 · 有多安静"],1.15);
    say("roomDegree","再回到刚才的房间。要说房间非常安静，也可以用这个词。",["The room is ~~quiet."]);
    read("veryRoom","The room is very quiet.",["The room is ~very ~quiet."]);
    say("roomDegreeZh","房间非常安静。",["The room is ~[very] ~{quiet}."],.9);
    say("both","表示程度的词也是副词。上面这个非常，修饰的是形容词。下面这个非常，修饰的是另一个副词。",["*very* quiet::程度副词 + 形容词","*very* quietly::程度副词 + 方式副词"],1.8);

    say("form","知道了词的用法，再看看词尾。很多表示方式的副词，都是在形容词后面加上这两个字母变来的。",
      ["careful → careful*ly*","quiet → quiet*ly*"],1.85);
    say("slowBuild","比如，慢。要说一列火车开得慢，就在这个形容词后面，加上 L、Y。",["slow","The train moves ___."],1.35);
    read("train","The train moves slowly.");
    say("trainZh","火车开得慢。现在换个说法，说这是一趟慢车。",["The train moves *slowly*.::怎么行驶","It’s a ___ train."]);
    ask("chooseForm","换句选词","train","第二句该用哪个词？请选一选。",{
      sentence:"The train moves slowly.\nIt’s a ___ train.",pieces:["slowly","slow"],answer:"slow",hint:"第二句说的是怎样的火车。空格后面是名词还是动作？"});
    read("slowTrain","It’s a slow train.",["The train moves slowly.","It’s a slow train."]);
    say("trainCheck","一趟慢车。描述火车本身，用形容词。说火车开得慢，才用上面那个副词。",
      ["The train moves *slowly*.::副词 · 怎么行驶","It’s a *slow* train.::形容词 · 什么样的车"],1.55);
    const happy="The girl is happy.",wave="She waves happily.";
    say("station","火车到站了。一个小女孩看到了来接她的爷爷。",["在车站"],.55);
    read("happy",happy);
    say("happyZh","小女孩很开心。这里说的是她的心情。要说她开心地挥手，得说清楚她是怎么挥手的。",[happy,"She waves ___."],.85);
    say("happyBuild","看这个词的结尾。最后是 Y，前面是辅音字母。像这样有两个音节的形容词，变成方式副词时，通常先把 Y 换成 I，再加 L、Y。",[happy,"She waves ___."],1.55);
    read("wave",wave,[happy,wave]);
    say("waveZh","她开心地挥手。上面说人怎么样，下面说动作是怎么做的。",[happy,wave],1.2);
    say("lift","爷爷想帮她提包。她说，提起来很容易。听听她怎么说。",["提包"],.5);
    read("easy","It’s easy.");
    say("easyZh","很容易。这个词也有两个音节，看看 Y 前面，也有一个辅音字母。",["It’s *easy*."],.85);
    ask("easyPick","换一个词试试","happy","她轻轻松松就提起了包。这里该填哪个词？",{
      sentence:"She lifts the bag ___.",pieces:["easy","easily","easyly"],answer:"easily",
      hint:"先想这里说的是包的特点，还是提包时有多轻松。再看 easy 的结尾。",
      wordHints:{easy:"这里说的是她怎么提起包。想一想，怎样把形容词 easy 变成方式副词？",
        easyly:"你已经想到加 -ly 了。和 happy 一样，先看看 y 前面的 s，再想想 y 要不要换。"}});
    say("easyBuild","这里说的是怎么提起包。先换掉最后的字母，再接上词尾。放回句子听一听。",["easy","She lifts the bag ___."],.75);
    read("easily","She lifts the bag easily.");
    say("easilyZh","她很轻松地提起了包。",["She lifts the bag *easily*."],1.15);

    part("根据修饰对象选词");
    say("ending","有些副词的词尾很像。只看最后几个字母，真的可靠吗？",["carefully","quietly"]);
    read("friendly","He’s friendly.");
    say("friendlyZh","他很友好。这个词说的是人的特点，是形容词。",["He’s *friendly*.::形容词 · 友好的"]);
    read("fast","He runs fast.",["He’s friendly.","He runs fast."]);
    say("fastZh","他跑得快。这里说怎么跑，用的是副词。看来，光看词尾不够。",["He’s friendly.","He runs *fast*.::副词 · 跑得快"],1.25);
    read("runner","He’s a fast runner.",["He’s a fast runner.","He runs fast."]);
    say("runnerZh","他是个跑得快的人。看，同一个词，描述跑步的人时是形容词，说怎么跑的时候是副词。词形没变，用法变了。",
      ["He’s a *fast* runner.::形容词 · 什么样的人","He runs *fast*.::副词 · 怎么跑"],1.7);
    const song="The song is beautiful.",sings="She sings beautifully.";
    say("recall","听完朋友唱歌，你想夸一句。这首歌很美。她唱得很美。试着用下面两个词，把这两句话说出来。",
      ["The song is ~…~","She sings ~…~","beautifully　·　beautiful"],6);
    read("recall1",song,["The song is ~beautiful.~","She sings ~…~","beautifully　·　beautiful"],1.1);
    say("songZh","歌很美。描述这首歌，用形容词。",["The song is ~*beautiful*.~","She sings ~…~","beautifully　·　beautiful"],1);
    read("recall2",sings,["The song is ~beautiful.~","She sings ~beautifully.~"],1.1);
    say("songCheck","她唱得很美。说的是唱得怎么样，所以用方式副词。", ["The song is ~beautiful.~","She {sings} ~[beautifully].~"],1.4);
    say("recallAdj","描述人或事物的特点，用形容词。它可以放在名词前面，也可以像下面这样，放在 is 后面说明房间的状态。",
      ["a *careful* driver::形容词 + 名词","The room is *quiet*.::主语 + be + 形容词"],1.5);
    say("recallAdv","说动作怎么做，用方式副词。要说程度有多深，也可以用副词。比如第二句里的非常，说的就是有多安静。",
      ["She drives *carefully*.::方式 · 怎么开车","The room is *very* quiet.::程度 · 有多安静"],1.6);
    say("end","自己写句子时，先想清楚要说明什么，再选词。换几句话，试试看。",["什么样的人或事物？ → 形容词","怎么做？到了什么程度？ → 副词"],1.85);
  }else if(unit==="A03"){
    teachPronouns({part,say,read,ask});
  }else if(unit==="A04"){
    teachPrepositions({part,say,read,ask});
  }else if(unit==="A05"){
    teachNounHeads({part,say,read,ask});
  }else if(unit==="A06"){
    teachVerbForms({part,say,read,ask});
  }else if(unit==="A07"){
    teachVerbRoles({part,say,read,ask});
  }else if(unit==="A08"){
    teachA08({part,say,read,ask});
  }else if(unit==="Q07"){
    teachQ07({part,say,read,ask});
  }else if(unit==="Q08"){
    teachQ08({part,say,read,ask});
  }
  // Edits apply to these takes only. Keep any previously mastered PCM untouched.
  for(const row of chapters.flatMap(ch=>ch.rows)){
    if(row.text==="Can you bring it to me?")row.filter="atempo=0.85";
    if(unit==="A07"&&row.voice==="Jennifer"){
      const spoken={recipe:"Ben HAS a recipe.",soup:"Ben HAS made soup.",camera:"I HAVE a camera.",taken:"I HAVE taken a photo.",sheOwn:"She HAS a camera.",
        chess:"DOES he play chess?",double:"DO you do your homework after dinner?",again:"DO you do your homework after dinner?"};
      row.spoken=spoken[row.id];
      if(row.spoken)row.filter=["double","again","chess"].includes(row.id)?"atempo=0.84":"atempo=0.91";
    }
    if(unit==="A08"&&row.voice==="Jennifer"){
      if(row.text==="They are running.")row.spoken="They ARE running.";
      if(row.text==="They were running.")row.spoken="They WERE running.";
      if(["now","together","they"].includes(row.id))row.filter="atempo=0.85";
      if(["then","again","ran"].includes(row.id))row.filter="atempo=0.9";
    }
    if(unit==="Q07"&&["boy","book","cat","nap"].includes(row.id))row.filter="atempo=0.86";
    if(unit==="Q08"&&["keep","noticeRead","door","second"].includes(row.id))row.filter="atempo=0.86";
    if(unit==="A02"&&["easy","easily","dog"].includes(row.id))row.filter="atempo=0.85";
    if(unit==="A06"&&["chunk","finished"].includes(row.id))row.filter="atempo=0.87";
    if(unit==="A05"&&row.voice==="Jennifer"){
      if(["small","city","photo","keyPhrase","books","ball","bag"].includes(row.id))row.filter="atempo=0.89";
    }
    if(unit==="A04"&&row.voice==="Jennifer"){
      // Keep weak forms clear during the initial contrast; leave the full reread natural.
      if(["on","under","bag","friday","phone"].includes(row.id))row.filter="atempo=0.88";
      if(["him","ben"].includes(row.id))row.filter="atempo=0.84";
      if(["heWalks","sheWalks","herWalk"].includes(row.id))row.filter="atempo=0.87";
    }
    if(row.text==="Lily met May.")row.filter="atrim=start=0.43";
  }
  const reference=unit==="A06"?["Be.","Am.","Is.","Are.","Was.","Were.","Been.","Being."].map(text=>({voice:"Jennifer",text,gap:.5})):[];
  return finish(reference);
}

function teachPronouns({part,say,read,ask}){
  part("对话中 I 和 you 的指代");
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
    sentence:a+"\n"+b,speakers:[anna,ben],pieces:["Anna","Ben"],answer:"Anna",hint:"看看第二条消息是发给谁的。",wordHints:{Ben:"是 Ben 发的消息。这里的 you 指收到消息的人，看看箭头指向谁。"}});
  say("you","本在跟安娜说话。所以他说的你，就是安娜。",[message(anna,a),message(ben,"Can *you* bring it to me?")]);
  say("keyLink","那要带过来的是什么？就是安娜刚才说的那把钥匙。",[message(anna,"I have your {key}."),message(ben,"Can you bring [it] to me?")],1.2);
  say("handover","过了一会儿，安娜把钥匙送到了门口。再听本的回答。",[message(anna,a),message(ben,"…")]);
  read("thanks",c,[message(anna,a),message(ben,c)]);
  say("thanksZh","谢谢，现在钥匙在我这儿了。");
  ask("iPick","换了说话人","handover","最后这句话里的我，指谁呢？点一下名字。",{
    sentence:a+"\n"+c,speakers:[anna,ben],pieces:["Anna","Ben"],answer:"Ben",hint:"现在是谁在道谢？",wordHints:{Anna:"第一条里的 I 是 Anna。最后一条消息还是她发的吗？"}});
  say("iCheck","这次是本。两个人都说我，指的却是各自说话的人。",[message(anna,a),message(ben,"Thanks! *I* have it now.")],1.15);
  say("terms","像我、你、它这样，能代替人或事物的词，叫代词。",["I · you · it::我　你　它"],1.2);

  part("从上下文找指代对象");
  say("bikeIntro","读故事的时候，没有了发消息的人名，怎么知道代词指谁呢？",["米娅怎么去上学？"]);
  const bike="Mia has a bike.",ride="She rides it to school.";
  read("bike",bike);
  say("bikeZh","米娅有一辆自行车。");
  read("ride",ride,[bike,"She rides ~it~ to school."]);
  say("rideZh","第二句说的是谁？前面只有米娅一个人。这里的她，指的就是米娅。",["{Mia} has a bike.","[She] rides ~it~ to school."],1);
  say("tryBike","再看这个“它”。顺着“骑”这个动作想一想，她骑的是什么？",[bike,"She rides ~*it*~ to school."],2.6);
  say("bikeCheck","是那辆自行车。我们把这个意思放回去，看看通不通。",["Mia has a {bike}.","She rides ~[it]~ to school."],.9);
  read("substitute","She rides the bike to school.",[bike,"She rides ~*the bike*~ to school."],1.1);
  say("bikeMeaning","她骑着那辆自行车去上学。说得通。用代词，就不用再说一遍那辆自行车了。",[bike,"She rides ~*it*~ to school."],1.4);
  const pencil="Mia puts a pencil on the desk.",draw="She draws with it.";
  say("deskScene","放学回家，米娅准备画画。这回，换你来找。",["米娅用什么画画？"]);
  read("desk",pencil);
  say("deskZh","米娅把一支铅笔放在桌上。");
  read("draw",draw,[pencil,draw]);
  say("drawZh","她用它画画。",[pencil,"She draws with it.::draw · 画画"],.9);
  ask("itPick","她用什么画画","bike","她用什么画画？请在第一句里点出它指的名词。",{
    sentence:pencil+" "+draw,selection:{scope:[0,6],linkFrom:10,breakBefore:7},answer:"@3",
    hint:"把你选的东西放回第二句，试着说，米娅用它画画。听起来合理吗？",
    wordHints:{"@0":"米娅是画画的人。她手里用的是什么？","@6":"桌子是放东西的地方。米娅拿什么来画？","@5":"连着后面的名词读一读。这里说的是放在哪里，还是画画的工具？"}});
  say("pencilCheck","她用铅笔画画。桌子虽然离得更近，说的却是铅笔放在哪里。",["Mia puts a {pencil} on the desk.","She draws with [it]."],1.8);
  const boys="Two boys find a box.",open="They open it.";
  read("boys",boys);
  say("boysZh","两个男孩发现一个盒子。听听接下来发生了什么。");
  read("open",open,[boys,open]);
  ask("theyPick","谁打开了盒子","boys","是谁打开了盒子？请在下面选一组词。",{
    sentence:boys+"\n"+open,pieces:["Two boys","a box"],answer:"Two boys",hint:"谁能动手打开盒子？",wordHints:{"a box":"盒子是被打开的东西。前面说了哪两个人？"}});
  say("theyCheck","打开盒子的是两个男孩。这里说的是他们，能和前面那两个人对上。",["{Two boys} find a box.","[They] open it."]);
  say("box","被打开的，才是盒子。",["Two boys find a {box}.","They open [it]."],1.3);

  part("判断指代是否明确");
  say("phone","安娜打了一通电话。听完，想一想谁心情不好。",["谁心情不好？"]);
  const called="Anna called Mia.",upset="She was upset.",dad="Anna called her dad.";
  const callLine="Anna called ~Mia~.",dadLine="Anna called ~her dad~.",feeling="~She~ was upset.";
  read("mia",called,[callLine]);
  read("upset",upset,[callLine,feeling],1.25);
  say("unclear","安娜给米娅打了电话。有个人心情不好。是安娜，还是米娅呢？",[callLine,feeling],2.25);
  say("tryAnna","先把安娜的名字放回去。安娜心情不好，说得通。",[callLine,"~*Anna*~ was upset.::试着换回名字"],1.2);
  say("tryMia","换成米娅呢？米娅心情不好，也说得通。",[callLine,"~*Mia*~ was upset.::试着换回名字"],1.25);
  say("maybe","两个人都有可能。只凭这两句，还不能确定。现在换一个接电话的人。",[callLine,feeling+"::两种理解都说得通"],1.1);
  read("dad",dad,[dadLine,feeling]);
  read("dad2",upset,[dadLine,feeling]);
  ask("dadPick","谁心情不好","mia","安娜给爸爸打了电话。这回，心情不好的是谁？请选一个人。",{
    sentence:dad+"\n"+upset,pieces:["Anna","Dad"],answer:"Anna",hint:"别急着选离得最近的人。第二句的她和谁对应？"});
  say("dadCheck","这回说的是安娜。第二句用的是 she，在安娜和爸爸之间，只有安娜符合。",["{Anna} called ~her dad~.","~[She]~ was upset."],1.2);
  const met="Lily met May.",smile="She smiled.";
  read("met",met);
  read("smile",smile,[met,smile]);
  ask("smilePick","能确定是谁吗","met","莉莉遇到了梅。有人笑了。能看出是谁吗？请选一个人，或者选还不能确定。",{
    sentence:met+"\n"+smile,pieces:["Lily","May","还不能确定"],answer:"还不能确定",hint:"换另一个人来笑，这两句也说得通吗？",wordHints:{Lily:"莉莉笑了，说得通。如果是梅笑了，原文中有哪句话能排除这种可能吗？",May:"梅离 She 最近。把莉莉放回第二句，也能读通吗？"}});
  say("two","可以是莉莉笑了，也可以是梅笑了。没有更多线索，先别猜。",[met,smile+"::两个人都有可能"],1.5);

  part("在新消息中辨认指代");
  const book="I have your book.",request="Can you bring it to class?";
  const messages=[message(ben,book),message(anna,request)];
  say("return","再看两条新消息。这次，请你留意，谁要把什么带到课堂上？",[message(ben,"…")],1);
  read("first",book,[messages[0]]);
  read("last",request,messages,1);
  say("think","请在心里回答。谁来带？带什么？",messages,5);
  say("who","第二条是安娜发给本的。她说的你，就是本。",[messages[0],message(anna,"Can *you* bring it to class?")],1.2);
  say("what","本说，书在他那儿。所以，安娜是请本把书带到课堂上。",[message(ben,"I have your {book}."),message(anna,"Can you bring [it] to class?")],1.55);
  say("end","读对话，先看谁在跟谁说话。读故事，试着把前面的人或物放回句子里。要是两种理解都说得通，就再找找线索，别急着猜。",["对话 · 谁在对谁说？","故事 · 放回原句，意思通吗？","都说得通 · 还需要线索"],1.7);
}

function teachPrepositions({part,say,read,ask}){
  part("介词表示的位置关系");
  const top="The keys are on the table.",below="The keys are under the table.";
  say("intro","出门前，你找不到钥匙了。朋友提醒你，去桌子那儿看看。可是，桌子那么大，到底该往哪儿看呢？",["the table"],1);
  read("on",top);
  say("onZh","钥匙在桌子上。听听看，换一个词，钥匙的位置会怎么变？",[top],1.2);
  read("under",below);
  say("underZh","这回，钥匙在桌子下面。",[below],.95);
  say("relation","桌子没变，钥匙也没变。刚才说的是在上面，现在说的是在下面。告诉我们这种关系的词，就叫介词。",[below],1.35);
  say("object","我们把后半句拆开看。在什么下面？在那张桌子下面。指那张桌子的这两个词，要一起读。",[below],1);
  say("name","这一整组，是介词带着的对象。语法上，我们叫它介词的宾语。",[below],1.25);
  say("group","再把前面的介词加进来，就说清了钥匙在哪里。合起来的这一组，叫介词短语。",[below],1.3);
  read("reread",below,[below],1.35);

  part("介词的宾语与介词短语");
  const bag="The keys are in the blue bag.";
  say("move","出门的时候，我把钥匙收进了包里。听听看，是哪个包？",["钥匙收进了哪个包？"]);
  read("bag",bag);
  say("bagZh","钥匙在那个蓝色的包里。先找出介词带着的对象，也就是它的宾语。",[bag],.9);
  ask("pickBag","圈出那个蓝色的包","bag","只圈出表示那个蓝色的包的部分。点一下开头，再点一下结尾。",{
    kind:"span",sentence:bag,selection:{},rangeFeedback:"bounds",answer:"@4-6",hint:"找齐说明是哪个包的词，先不带上表示位置的词。",
    wordHints:{"@5-6":"蓝色的包找对了。前面还有哪个小词和它一起表示「那个蓝色的包」？","@3-6":"这已经说出了位置。先只找包，把表示「在里面」的词留在外面。","@6":"是哪个包？指明是哪一个、什么颜色的词也要带上。"}});
  say("bagCheck","对，这三个词合起来，才是那个蓝色的包。",["The keys are in *the blue bag*.::介词的宾语"],1.2);
  ask("addIn","加上表示位置的词","bagCheck","要说在那个蓝色的包里，还得加上哪个词？点一下就好。",{
    sentence:bag,selection:{extend:[4,6]},answer:"@3",hint:"包已经圈好了。哪个词说明钥匙在包里面？",
    wordHints:{"@2":"想一想，哪一个词把钥匙和包的位置关系说清楚了？"}});
  say("whole","刚才我们找到的是包。加上这个介词，就说清了钥匙在包里面。连起来听一遍。",["The keys are *in the blue bag*.::介词短语"],1.05);
  read("bagRead",bag,[bag],1.35);

  part("代词作介词宾语");
  const ben="I walk with ~Ben~.",him="I walk with ~him~.";
  say("company","介词还能说清楚和谁一起做事。比如，放学回家，我和本一起走。",["和谁一起走？"]);
  read("ben","I walk with Ben.",[ben]);
  say("benZh","跟谁一起走呢？跟本一起。这里，介词后面是一个人名。已经知道说的是本，就可以把名字换成代词。",["I walk *with* ~Ben~."],1.1);
  read("him","I walk with him.",[him]);
  say("himZh","我和他一起走。这里的他，就是刚才的本。代词也能作介词的宾语。",[him],1.15);
  ask("withPick","圈出和他一起","ben","请圈出和他一起。想一想，这次要不要带上介词？",{
    kind:"span",sentence:"I walk with him.",selection:{},answer:"@2-3",rangeFeedback:"bounds",
    hint:"只圈出表示和谁一起的那一组。",wordHints:{"@3":"你找到了「他」。哪个词表示「和」？","@1-3":"走路是做的事。只圈出和谁一起。"}});
  say("withCheck","只看最后一个词，说的是他。带上前面的介词，才是和他一起。",["I walk *with him*.::和他一起"],1.4);
  const together="I walk with him.",otherView="He walks with me.";
  say("turn","还是我和本一起走。刚才从我说起。要是从本说起呢？",[together],.65);
  read("heWalks",otherView,[together,otherView]);
  say("heRole","他和我一起走。这两句里的他，都是本。下面这句从他讲起，他作主语，用的是主格。",[together,"*He* walks with me.::主语 · 主格"],1);
  say("himRole","上面这句呢？跟谁一起走？跟他。这里的他，作介词的宾语，得换成宾格。",["I walk with *him*.::介词的宾语 · 宾格",otherView],1.15);
  say("meRole","再看我。作主语时是上面这个词，放到介词后面，也换成了宾格。",["*I* walk with him.","He walks with *me*."],1.1);
  say("miaRole","今天换成米娅和我一起走。先从她说起。",["Mia::米娅"],.55);
  read("sheWalks","She walks with me.");
  say("sheRole","她和我一起走。这里从她说起，她是主语。",["She walks with me."],1.1);
  ask("chooseHer","主格还是宾格","meRole","现在从我说起。我和她一起走。空格里该用哪个词？",{
    sentence:"I walk with ___.",pieces:["she","her"],answer:"her",hint:"看空格在句子里做什么。是主语，还是介词的宾语？",
    wordHints:{she:"从她说起时可以用 she。这次主语是 I，空格在 with 后面，要用宾格。"}});
  read("herWalk","I walk with her.",["She walks with me.","I walk with her."]);
  say("herCheck","我和她一起走。这里的她是介词的宾语，所以用宾格。把最后两个词合在一起读，就是和她一起。",["She walks with me.","I walk with *her*."],1.25);

  part("时间介词短语的范围");
  const lunch="After lunch, we play outside.",friday="We meet after class every Friday.";
  say("time","刚才，我们用介词说了位置，还说了和谁一起。它也能表示时间。听听这句话，什么时候出去玩？",["什么时候出去玩？"]);
  read("lunch",lunch);
  say("lunchZh","午饭后，我们在外面玩。这里的介词表示在什么之后。",["*After* lunch, we play outside."],.9);
  say("boundary","在什么之后呢？午饭之后。读到这里，时间就说清楚了。后面才是我们做的事。",["*After lunch*, we play outside.::午饭后"],1.35);
  say("withoutComma","有时候，后面没有逗号。那该读到哪里停呢？",["没有逗号时呢？"]);
  read("friday",friday);
  say("fridayZh","我们每周五下课后见面。这里有两个时间信息。",[friday]);
  ask("afterPick","圈出下课后","lunch","这次，只圈出下课后。",{
    kind:"span",sentence:friday,answer:"@2-3",selection:{},rangeFeedback:"bounds",hint:"问一问，在什么之后？说完这件事就可以停了。",
    wordHints:{"@2-5":"每周五说的是哪天见面。只保留「下课后」。","@3":"你找到了「课」。哪个词表示「之后」？","@4-5":"这部分是每周五。再找找表示「在……之后」的词。"}});
  say("afterCheck","下课后，说清了在什么之后。",["We meet *after class* every Friday.::在什么之后？"],1.05);
  say("fridayCheck","每周五，说的是每周哪一天见面。所以，这两组要分开看。",["We meet after class *every Friday*.::每周哪一天？"],1.5);

  part("识别完整的介词短语");
  const phone="My phone is on the desk.";
  say("recall","最后，换你来找手机。先听一句话。",["手机在哪里？"]);
  read("phone",phone);
  say("think","在心里想一想，哪个词表示位置关系？哪几个词指桌子？要说清手机在哪儿，又该把哪几个词连起来读？",[phone],6);
  say("prep","手机在书桌上。表示在上面的这个词，是介词。",["My phone is *on* the desk.::介词 · 表示关系"],1.15);
  say("desk","这两个词一起指那张书桌，是介词的宾语。",["My phone is on *the desk*.::介词的宾语 · 那张书桌"],1.2);
  say("phrase","加上介词，就是在那张书桌上。这一整组，是介词短语。",["My phone is *on the desk*.::介词短语 · 在那张书桌上"],1.3);
  say("end","下次碰到介词，先看看它表示什么关系，再找它带着谁，或者什么。把这两部分连起来读，意思就清楚了。",["on::介词 · 表示关系","the desk::介词的宾语 · 指出对象","on the desk::介词短语 · 说清位置"],2);
}

function teachNounHeads({part,say,read,ask}){
  part("认识名词短语的中心词");
  const map="a map",small="a small map",city="a small map of the city";
  say("invite","我想向你借样东西。听听看，我每次多说一点，想借的东西还是同一种吗？",["我想借什么？"],.9);
  read("map",map);
  say("mapZh","一张地图。要是我想把它装进口袋呢？",[map],.95);
  read("small",small);
  say("smallZh","一张小地图。现在你知道要找多大的了。再听。",[small],1.05);
  read("city",city);
  say("cityZh","一张小小的城市地图。后面这几个词，告诉你地图上画的是什么。",[city],1.15);
  say("strip","先把大小和画的内容放到一边。我要借的，还是一张地图。",[city],1.35);
  say("noun","英语里，表示人或事物名称的词，比如这里的地图，叫名词。围绕一个名词，加上其他词，一起说一个人或一样东西，就组成了名词短语。",[city],1.1);
  say("head","这组词说的是什么，主要由地图这个词决定。我们把这样的词叫作中心词。",[city],1.45);
  read("whole",city,[city],1.3);

  part("多个名词中找中心词");
  const photo="a photo of the school",school="the school in the photo";
  say("album","来看一张照片。照片里有一所学校。接下来，两次都会提到照片和学校。留意每一次，整组词说的是什么。",["照片和学校"],1);
  read("photo",photo,[photo],1.15);
  ask("photoPick","第一组说的是什么","photo","第一组，点一下你认为的中心词。",{
    sentence:photo,answer:"photo",hint:"如果要把它放进相册，放进去的是什么？",
    wordHints:{school:"学校是拍摄的内容。拍完以后，你能把什么发给朋友？"}});
  say("photoZh","学校的照片。我们可以把这张照片发给朋友。拍的是学校，可整组说的是照片。",[photo],1.5);
  say("switch","还是这张照片。换一种说法，听听看。",[photo],1);
  read("school",school,[school],1.15);
  ask("schoolPick","换个说法再判断","school","这次呢？请点出这一组的中心词。",{
    sentence:school,selection:{},answer:"@1",hint:"后面说的是在照片里。出现在照片里的是什么？",
    wordHints:{"@4":"照片告诉你往哪里看。照片里的什么，才是这次说的对象？"}});
  say("schoolZh","照片里的那所学校。这回说的是学校。照片呢，只是帮我们认出是哪一所。",[school],1.35);
  say("pairFirst","把两组放在一起。上面说的是一张照片，后面补充拍了什么。",[photo,school],1.1);
  say("pairNext","下面说的是一所学校，后面补充在哪里能看到它。判断时，先问整组在说什么。",[photo,school],1.5);

  part("中心词与补充信息");
  const office="I need the key to the office.";
  say("enter","到了办公室，你发现门锁着。这时候，你会需要什么？",["门锁上了"],.85);
  read("office",office);
  say("need","前面说，我需要。后面这组词才是需要的东西。我们把它连起来读。",[office],1.1);
  read("keyPhrase","the key to the office",[office],1.35);
  ask("keyPick","找出需要的东西","office","请在刚才读的这一组里，点出中心词。",{
    sentence:office,selection:{scope:[2,6]},answer:"@3",hint:"要开门，你手里得有什么？",
    wordHints:{"@6":"办公室是你要进去的地方。开门要用什么？"}});
  say("keyZh","我需要办公室的钥匙。先把后面那部分轻轻遮住，听听剩下的话。",[office],.8);
  read("keyShort","I need the key.",[office],1.25);
  say("restore","我需要钥匙。加回刚才的细节，就知道是哪一把了。",[office],1.15);
  read("officeAgain",office,[office],1.35);

  part("中心词和修饰语的位置");
  const boxes="two small boxes",books="the books on the desk",cup="a coffee cup",ball="a tennis ball";
  say("place","中心词里的中心，指的是作用。它在一组词里，可不一定站在中间。",["中心词一定在中间吗？"],.8);
  read("boxes",boxes);
  say("boxesZh","两个小盒子。两个说数量，小，说大小。整组说的是盒子。这次，中心词在最后。",["two small *boxes*::两个小盒子"],1.3);
  read("books",books,[boxes,books],1.12);
  say("booksZh","桌上的那些书。这里说的是书，后面还跟着一组词，告诉我们书在哪儿。",[boxes,"the *books* on the desk::桌上的那些书"],1.05);
  say("positions","对照一下。说盒子的时候，中心词在最后。说书的时候，中心词就靠前了。",
    ["two small *boxes*::两个小盒子","the *books* on the desk::桌上的那些书"],1.4);
  say("together","要是两个名词紧挨着呢？听听这个。",["两个名词挨在一起"],.8);
  read("cup",cup);
  say("cupZh","咖啡杯。它是一种杯子。咖啡这个词放在前面，说的是杯子的用途。",["a coffee *cup*::咖啡杯"],1.25);
  read("ball",ball);
  ask("ballPick","两个名词挨在一起","cup","这是打网球时用的东西。哪个词是中心词？请点一下。",{
    sentence:ball,answer:"ball",hint:"这是运动的名字，还是一种球？",wordHints:{tennis:"这个词告诉你是哪项运动。手里拿的东西呢？"}});
  say("ballZh","网球，是一种球。前一个词说的是运动项目，告诉你这是哪一种球。判断中心词，不能只看哪个名词排在前面。",["a tennis *ball*::网球"],1.4);

  part("拆读较长的名词短语");
  const bag="the red bag on the chair";
  say("recall","最后，听一组新的词。先在心里想想，整组说的是什么？",["整组说的是什么？"]);
  read("bag",bag);
  say("think","哪个词是中心词？它前后又分别补充了什么？",[bag],5.5);
  say("bagZh","放在椅子上的那个红色的包。整组说的是包，所以它是中心词。",[bag],1.1);
  say("color","前面告诉你，包是红色的。",[bag],1.05);
  say("where","后面告诉你，包在椅子上。这些细节合起来，就能认出是哪一个包。",[bag],1.4);
  say("end","再遇到一长串词，可以先问，整组说的是谁，或者什么？找到中心词，再看其他词补充了哪些信息。",[bag],2);
}

// A06 keeps the original sentence visible while the student consults the table.
function teachVerbForms({part,say,read,ask}){
  const takes="Mia takes photos.",took="Mia took photos yesterday.";
  const taking="Mia is taking a photo.",taken="Mia has taken ten photos.";
  part("动词的五种基本形式","family");
  say("welcome","米娅喜欢拍照。听听下面两句话，同样是拍照，哪个词变了？",["同样是拍照，哪个词变了？"],1);
  read("takes",takes);
  say("habit","米娅平时拍照。",[takes]);
  read("took",took,[takes,took]);
  say("yesterday","米娅昨天拍了照。先在心里找一找，哪两个词都在说拍照？",[takes,took],3.2);
  say("family","上面是平时的习惯，下面是昨天做的事。这两个词长得不太像，却来自同一个动词。",[takes,took],1.2);
  say("base","我们把它们整理到同一行。先写下这个动词最基本的形式，叫原形。",[takes,took],.65);
  read("take","take",[takes,took],1);
  say("third","先看第一句。说米娅平时拍照，用的是第三人称单数形式。",[takes,took],1.25);
  say("past","再看第二句。说的是昨天做的事，用的是过去式。",[takes,took],1.25);
  say("more","这一行还有两个位置。我们再听两句。",[takes,took],.65);
  read("taken",taken);
  say("participle","米娅已经拍了十张照片。注意连在一起的这两个词。后面这个，叫过去分词。",[taken],1.3);
  read("taking",taking);
  say("ing","米娅正在拍照。看看这个词的结尾。最后这三个字母，就是这一栏的名字。",[taking],1.2);
  say("row","这一行，都是同一个动词的不同形式。是不是每个词都要背五遍呢？其实，很多变化是有规律的。",[taking],1.45);

  part("直接加词尾与去 e","endings");
  const play="Mia plays tennis.",played="Mia played tennis yesterday.",playing="Mia is playing tennis.";
  say("build","换成米娅的另一个爱好，打网球。我们先看句子，选好要用的形式。接下来，怎么把这个词拼出来呢？",["play"],.9);
  say("habitS","说她平时打网球，动词用第三人称单数。这个词很规整，直接在末尾加 S。",[play],.85);
  read("playsNow",play);
  say("played","米娅昨天也打了网球。说昨天做的事，这里用过去式。很多动词直接加 E、D。",[played],.95);
  read("playedNow",played);
  say("regular","这样的动词叫规则动词。它的过去分词和过去式，拼法一样。",[played],1.35);
  say("playing","要是米娅现在正打着呢？这次，换成表示正在打球的组合。注意看，原来的四个字母都留下了。",[playing],.9);
  read("playingNow",playing);
  say("silent","再看刚才学的拍照。读一遍，听听最后的字母发不发音。",["take"],.4);
  read("listenTake","take",["take"],.85);
  say("drop","听出来了吗？末尾的 E 不发音。像这样的词，加上这三个字母之前，通常先去掉末尾的 E。",[taking],.9);
  read("takeAgain",taking);
  say("like","换一种词尾试试。比如，喜欢这个词，变规则过去式，结尾已经有了 E，保留它，再加 D 就够了。",["like","liked"],1.1);
  const make="Mia is ___ a cake.";
  say("cake","现在，米娅正在做蛋糕。表示做的这个动词，末尾也有一个不发音的字母。",[make],.65);
  read("listenMake","Make.",[make]);
  ask("makePick","给 make 加词尾","silent","请你动手拼一拼。加上这组字母之前，最后一个字母怎么处理？",{
    sentence:make,pieces:["保留 e","去掉 e"],answer:"去掉 e",hint:"跟拍照那个词比一比，它们末尾都有一个不发音的 e。",
    wordHints:{"保留 e":"听听 make 的结尾。和 take 一样，这里的 e 不单独发音。再试一次。"}});
  say("makeJoin","去掉末尾的字母，再接上新的词尾。把拼好的词放回来，听听整句。",["Mia is making a cake."],.75);
  read("cakeNow","Mia is making a cake.");
  say("cakeEnd","米娅正在做蛋糕。要是说昨天做了蛋糕，情况就不同了。它的过去式，咱们待会儿再听。",["Mia is making a cake."],.95);

  part("改 y、双写与不规则变化","spelling");
  say("study","还有些词，换词尾时要看它前面的字母。比如，学英语的学。先看看最后两个字母。",["study"],.55);
  read("listenStudy","Study.",["study"]);
  say("studied","最后是字母 Y，前面是辅音字母。变规则过去式时，先把 Y 换成 I，再加词尾。",["studied"],1.1);
  say("keepY","换成下面这一组词尾呢？这一次，原来的 Y 要保留。",["studied","studying"],1.25);
  say("playY","那打球的这个词，过去式为什么也保留了 Y？往前看一位。这里是元音字母，所以直接加词尾。",["studied","played"],1.2);
  say("stop","还有一种变化，听完这个词再看。",["stop"],.45);
  read("listenStop","Stop.",["stop"]);
  say("doubleP","这个词只有一个音节。看最后两个字母。一个元音字母，后面紧跟一个辅音字母。这里的元音读短音。",["stop"],.65);
  say("doubleRule","像这样的单音节词，接这两种词尾时，通常要把最后一个辅音字母再写一次。",["stopped","stopping"],1.35);
  say("rain","再看下雨这个词。结尾的辅音字母前面，有两个元音字母。这里就不用双写。",["stop","rain"],1.15);
  ask("doublePick","判断是否双写","stop","表示购物的这个词，也只有一个音节，元音读短音。要说正在购物，怎么拼？",{
    sentence:"shop",pieces:["shopping","shoping"],answer:"shopping",hint:"只看结尾的 op，和 stop 对比一下。",
    wordHints:{shoping:"末尾的 p 前只有一个元音字母 o。像 stop 那样，再写一次 p。"}});
  say("shopJoin","结尾和刚才表示停下的词一样。再写一次末尾的辅音字母，然后加上词尾。",["They are shopping."],.65);
  read("shopNow","They are shopping.");
  say("shopEnd","他们正在购物。",["They are shopping."],.9);
  say("exceptions","回到做蛋糕这件事。听听看，米娅昨天做了什么？",["make"],.65);
  read("made","Mia made a cake yesterday.");
  say("madeZh","米娅昨天做了一个蛋糕。这里没有加规则的词尾。像这样的变化，要把它和原形放在一起记。",["make","made"],1);
  say("irregular","拍照也是这样。它的过去式和过去分词，还是两个不同的写法。这些叫不规则动词。拿不准时，就去查表。",["make","take"],1.6);

  part("查表找动词原形","2");
  const plays="Mia plays tennis.";
  say("lookup","回到米娅平时拍照的那句话。假如我想查拍照这个动词的原形，该从哪儿入手呢？",[takes],.95);
  say("match","我先看句子里用的是哪个词，再到表里找到写法相同的那一格。",[takes],1.2);
  say("across","手指顺着这一行往左走，找到写着原形的那一栏。",[takes],.95);
  read("answer","take",[takes],.9);
  say("verify","找到了。查出原形，是为了认出这是哪个动词。放在这句话里，还是要用原来的形式。听一遍。",[takes],.8);
  read("again",takes,[takes],1.2);
  say("turn","米娅还有一个爱好。这次，换你来查。",["这次换你查"],.9);
  read("plays",plays);
  say("tennis","米娅打网球。",[plays],.85);
  ask("find","查出原形","lookup","打网球的这个动词，原形是什么？请在表里点一下。",{
    sentence:plays,pieces:["take:0","take:1","take:2","take:3","take:4","play:0","play:1","play:2","play:3","play:4"],
    answer:"play:0",hint:"先在表里找到和句中写法一样的词，再顺着同一行找原形。",
    wordHints:{"take:0":"原形这一栏找对了。再看看，哪一行里有句中的 plays？","play:1":"已经找到句子里的词了。沿这一行找一找，哪一格是原形？","play:2":"这一行对了。这里是过去式，往左找原形。","play:3":"这一行对了。这里是过去分词，往左找原形。","play:4":"动词找对了。看看这一行的原形在哪一栏。"}});
  say("link","先找到句中这个词，沿着同一行，就能查到它的原形。",[plays],.9);
  read("play","play",[plays],1);
  say("return","再回到原句。说米娅平时打网球，注意听词尾。",[plays],.6);
  read("listen",plays,[plays],1.4);

  part("同形的过去式与过去分词","3");
  const a="We played tennis yesterday.",b="We have played tennis before.",f="We have finished lunch.";
  say("compare","看看刚才查过的两行。上面这一行，过去式和过去分词，写法不同。",["take"],1);
  say("twins","再看下面这一行。这两格，写法居然一模一样。",["play"],1.4);
  read("alone","played");
  ask("enough","只看一个词","compare","只看这个词，能确定它是过去式，还是过去分词吗？",{
    sentence:"played",pieces:["还不能确定","能确定"],answer:"还不能确定",hint:"看看同一行里，有几个格子能放下这个词？",
    wordHints:{"能确定":"过去式和过去分词两栏都有这个写法。只看它，能排除其中一格吗？"}});
  say("context","两格都对得上。要分清这次用的是哪一种，得把它放回句子里。",["played"],1.1);
  read("pastLine",a);
  say("pastClue","我们昨天打了网球。这里说的是过去的事。打球这个动词自己就能说明发生了什么。",[a],.95);
  say("pastCell","这句话里，用的是过去式。",[a],1.3);
  read("perfectLine",b,[a,b]);
  say("helper","我们以前打过网球。两句都说到了过去，怎么分呢？留意下面这个词前面，多了什么？",[a,b],2.4);
  say("together","这里要把这两个词连起来读。",[a,b],.65);
  read("chunk","Have played.",[a,b],1);
  say("partCell","在这组表示打过网球的说法里，后面这个词用的是过去分词。",[a,b],1.5);
  say("challenge","换一句试试。先听整句，再看看动词是怎么搭在一起的。",["换一句试试"],.85);
  read("finish",f);
  say("finishZh","我们已经吃完午饭了。",[f],1);
  ask("which","放回句子判断","pastLine","这里的 finished 用的是哪种形式？请选一下。",{
    sentence:f,pieces:["过去式","过去分词"],answer:"过去分词",hint:"把表示吃完的词和前面那个词连起来读。更像刚才的哪一句？",
    wordHints:{"过去式":"事情已经做完，并不代表一定用过去式。看看 finished 和前面的 have 是怎样组合的。"}});
  say("finishPair","这里也有两个词一起表达已经做完的意思。听听这个组合。",[f],.6);
  read("finished","Have finished.",[f],.95);
  say("finishCheck","所以在这句话里，后面这个词用的是过去分词。",[f],1.3);
  say("wrap","查表时，先找到句子里的词，再沿着同一行找你需要的形式。要是两格写得一样，就回到原句，看看它和哪些词一起用。",[a,b],2);

  part("be 的不同形式","4");
  const ready=["I am ready.","She is ready.","They are ready."];
  say("group","拍合照的时候，大家都准备好了吗？先听米娅怎么说。",["准备好了吗？"],.85);
  read("i",ready[0]);
  say("me","我准备好了。再看看她旁边的女孩。",ready.slice(0,1));
  read("she",ready[1],ready.slice(0,2));
  say("her","她也准备好了。那后面那两个同学呢？",ready.slice(0,2));
  read("they",ready[2],ready);
  say("them","他们也准备好了。三句话的结尾都一样。换了人，中间那个词也跟着变了。",ready,1.35);
  say("one","这三个词看起来很不一样。要查原形，得分三行找吗？",ready,2.35);
  read("be","Be.",ready);
  say("present","原来，它们有同一个原形。说现在的情况时，这个动词有三种常用的写法。",ready,1.2);
  say("extra","所以，查这个动词时，要把这三个词放在一起看。其他形式，用到的时候再查就好。",ready,1.25);

  part("在句中辨认动词形式","recap");
  say("camera","米娅发来了三条消息。我们试试看，同样是拍照，她每次是怎么说的？",["米娅的三条消息"],.9);
  say("recallPast","第一条，说的是昨天。米娅昨天拍了照。你可以看看表，在心里找一找。",["昨天拍了照"],3.3);
  read("pastPhoto",took);
  say("whyPast","说昨天做的事，这里用的是过去式。",[took],1.05);
  say("recallCount","第二条，她已经拍了十张照片。这次，留意哪两个词要一起读。",["已经拍了十张"],2.9);
  read("ten",taken);
  say("whyCount","听到了吗？这两个词一起表示已经拍了。后面这个，正是表里的过去分词。",[taken],1.05);
  say("recallNow","最后一条，她现在正拍着呢。还记得怎么说吗？",["现在正在拍照"],2.85);
  read("now",taking);
  say("whyNow","说正在做的事，这里也要把两个词放在一起读。看看后面这个词的结尾。",[taking],1.2);
  say("close","自己写的时候，先看句子需要哪种形式，再看词尾怎么变。拿不准就查表。要是两格写得一样，别忘了放回句子里判断。",[took,taken,taking],1.6);
}

function teachVerbRoles({part,say,read,ask}){
  const job="Ben is a cook.",action="Ben is cooking.",kitchen=[job,action];
  const state="Mia is tired.",run="Mia is running.",mia=[state,run];
  const statement="I do my homework after dinner.",question="Do you do your homework after dinner?";
  const chess="Does he play chess?";
  const own="I have a camera.",photo="I have taken a photo.",camera=[own,photo];
  const she=["She has a camera.","She has taken a photo."];

  part("系动词、实义动词与助动词");
  say("intro","厨房里这位是本。有人想知道本的职业，也有人想知道他这会儿在忙什么。听听这两个回答。",["厨房里的本"],.85);
  read("cook",job);
  say("job","本是一名厨师。",[job]);
  read("cooking",action,kitchen);
  say("now","本正在做饭。两句话里都有同一个小词。它做的事，也一样吗？",kitchen,2.6);
  say("identity","先看第一句。厨师，说的是本的身份。中间这个词，把本和他的身份连了起来。",kitchen,1);
  say("link","像这样，把人或事物跟它的身份、状态等连起来的动词，叫系动词。",kitchen,1.15);
  say("activity","再看第二句。哪个词让你知道，他是在做饭？",kitchen,2);
  read("verb","Cooking.",kitchen,.85);
  say("meaning","做饭这个动作，是这个词说出来的。像这样，表达主要意思的动词，叫实义动词。",kitchen,1);
  say("pair","前面那个小词呢？我们把两个词连起来听。",kitchen,.5);
  read("together","Is cooking.",kitchen,.95);
  say("help","两个词合起来，表示正在做饭。这里，前面的词在帮助后面的动词，起这种作用的就叫助动词。",kitchen,1.25);
  say("difference","同一个词，在上面连接身份，在下面帮忙表达正在做的事。要看它在这句话里跟谁一起用。",kitchen,1.7);

  part("辨别 be 的两种作用");
  say("change","换成米娅。听完这两句，试着自己分一分。",["米娅怎么了？"]);
  read("tired",state);
  say("state","米娅累了。",[state]);
  read("running",run,mia);
  say("motion","米娅正在跑步。",mia,1.1);
  ask("choose","判断两句的分工","tired","哪一句里，中间那个词在帮助另一个动词？请选出整句。",{
    sentence:mia.join("\n"),pieces:mia,answer:run,hint:"一句说她是什么状态，另一句说她正在做什么。",
    wordHints:{[state]:"累，说的是她的状态。哪一句能找到她正在做的动作？"}});
  say("whyRun","看第二句。跑步是她做的事，前面的助动词和它一起，告诉我们她正在跑。",mia,1);
  say("whyState","上面这句呢？累，是她的状态。这里用的就是系动词。",mia,1.35);

  part("两个 do 的分工");
  say("dinner","朋友问你，平时吃完晚饭都做些什么。先听一句回答。",["晚饭以后"]);
  read("homework",statement);
  say("doMeaning","我晚饭后做作业。这里的动词就是做的意思。它自己表达动作，是实义动词。",[statement],1);
  say("askBack","现在你也想问问朋友，晚饭后做不做作业。听听这句话里，哪个词出现了两次。",[statement],.8);
  read("double",question,[question],1.05);
  say("translation","你晚饭后做作业吗？这两个词看着一样，分工却不同。",[question],1.25);
  ask("whichDo","找到动作","homework","先点一下，哪一个词表示做作业里的做？",{
    sentence:question,selection:{},answer:"@2",hint:"试着把「做作业」连起来读。哪个词紧挨着你的作业？",
    wordHints:{"@0":"句首这个词在帮你提问。再找找和作业连在一起的那个词。","@4":"你找到了作业。我们要找的是做这个动作。"}},true);
  ask("otherDo","找到帮手","double","保留刚才的动作。再点一下，哪个词在帮我们提问？",{
    sentence:question,selection:{},answer:"@0",hint:"把问句读一遍，开头哪个词让你听出这是在问对方？",
    wordHints:{"@2":"做作业的动作已经找到了。现在找帮忙提问的词。","@1":"这是在问谁。再找找，哪个词让这句话问了起来？"}});
  say("both","句子中间这个，和后面的作业搭在一起，表示做。句首这个，帮我们把问题问出来。",[question],1.2);
  say("switch","我们再听一次。先听开头，再听做作业的那个词。",[question],.55);
  read("again",question,[question],1.25);
  say("transfer","换个问题，这次问的是他。",["换个问题"]);
  read("chess",chess);
  say("chessZh","他下棋吗？听听下棋怎么说。",[chess],.65);
  read("play","Play chess.",[chess]);
  say("whyChess","下棋，是我们想问的事。表示下这个动作的是实义动词，句首的助动词负责提问。",[chess],1.35);

  part("have 的两种用法");
  say("photos","还记得米娅拍的照片吗？先听米娅自己怎么说。",["米娅的相机"]);
  read("camera",own);
  say("own","我有一台相机。",[own]);
  read("taken",photo,camera);
  say("shot","我已经拍了一张照片。",camera,.95);
  ask("possession","分清两种意思","camera","哪一句里的动词表示拥有？请选出整句。",{
    sentence:camera.join("\n"),pieces:camera,answer:own,hint:"如果有人想借相机，哪一句能直接告诉他，你手上有一台？",
    wordHints:{[photo]:"这里说的是拍照这件事。哪一句明确说我有相机？"}});
  say("possess","第一句说我有什么。拥有也是一种意思，实义动词并不一定表示看得见的动作。",camera,1.1);
  say("hasPhoto","第二句里，表示拍照的动词用了过去分词。它和前面的助动词合起来，在这里表示已经拍了。",camera,1.3);
  say("person","换成我们来说米娅。听听看，主语换成她，这两句话怎么说？",camera,.9);
  read("sheOwn",she[0],[she[0],photo]);
  say("herCamera","她有一台相机。",[she[0],photo],.7);
  read("sheShot",she[1],she);
  say("herPhoto","她已经拍了一张照片。两句里，动词的写法都跟着变了。分工呢？",she,2.25);
  say("same","分工没变。上面仍然表示拥有，下面仍然在帮另一个动词。",she,1.35);

  part("在句中判断动词的作用");
  const before=[action,"Ben has a recipe."],after=["Ben has made soup.","Ben is happy."];
  say("back","还记得厨房里的本吗？他今天照着菜谱做汤。听两句话，找找哪个词在帮另一个动词。",["厨房里的本"],.65);
  read("actionAgain",action);
  say("recallAction","本正在做饭。",[action],.65);
  read("recipe",before[1],before);
  say("recipeZh","本有一份菜谱。你觉得，哪句里有帮手呢？",before,2.7);
  say("cookingRole","第一句。做饭这个动作，已经有一个词在说了。前面这个词帮它表达正在做。",before,1);
  say("recipeRole","再看第二句。有一份菜谱。这里的有，自己就说出了拥有的意思。",before,1.15);
  say("later","过了一会儿，汤做好了。再听两句，留意刚才那两个词。",["汤做好了"],.5);
  read("soup",after[0]);
  say("soupZh","本已经做好了汤。",[after[0]],.65);
  read("pleased",after[1],after);
  say("pleasedZh","本很开心。",after,.9);
  ask("soupPick","判断新的分工","soup","这一次，哪句话里有助动词？请选出整句。",{
    sentence:after.join("\n"),pieces:after,answer:after[0],
    hint:"先找表示做汤的动作，再看看哪个词在帮它。",
    wordHints:{[after[1]]:"happy 说的是本的心情。这里的 is 在连接状态。再找找说做汤的那一句。"}});
  say("soupWhy","第一句里，表示做的这个词，用的是过去分词。前面的助动词和它一起，告诉我们汤已经做好了。",after,1.1);
  say("happyWhy","第二句说本很开心。开心是他的状态。把本和这个状态连起来的，是系动词。",after,1.1);
  say("method","下次读到一个动词，先读懂整句话。再看看，这个词是在连接身份或状态，自己表达主要意思，还是在帮助另一个动词。",[after[1],before[1],after[0]],1.6);
}
