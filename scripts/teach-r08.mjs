export function teachR08({part,say,read,ask}){

  part("some 和 any 与说话意图");
  say("tea","搬完盒子，大家想歇一会儿。你走进茶水间，还不知道有没有茶。",["茶水间"],.7);
  read("askTea","Do we have any tea?");
  say("check","我们有茶吗？你只想确认有没有。这种问法里，常用这个词。",["Do we have any tea?"],1.2);
  read("yes","We have some tea.");
  say("amount","我们有些茶。有一些，没说具体多少。要是茶刚好喝完了呢？",["We have some tea."],1.3);
  read("no","We don’t have any tea.");
  say("none","我们一点茶也没有。这个词跟前面的否定搭配，才说出了连一点都没有。",["We don’t have any tea."],1.1);
  read("serve","Would you like some tea?");
  say("offer","要喝点茶吗？这也是问句。可现在茶就在手里，你正招待客人。说话的用意不同，选词就可能不同。",["Do we have any tea?","Would you like some tea?"],1.26);
  ask("intent","从问话听出用意","serve","朋友这样问，是准备做什么？",{
    sentence:"Would you like some juice?",pieces:["查还有没有果汁","请你喝点果汁"],answer:"请你喝点果汁",gloss:"juice 果汁",
    hint:"他在问你想不想喝，还是在问柜子里有没有？"
  });
  read("juice","Would you like some juice?");
  say("juiceZh","想喝点果汁吗？这里说一些，是主动问你要不要来点儿。",["Would you like some juice?"],.98);

  part("指人和指物的不定代词");
  say("phone","你刚才不在。朋友指了指你的手机。",["谁来过电话？"],.62);
  read("someone","Someone called.");
  say("who","有人打过电话。知道有人，还不知道具体是谁。把这两部分合起来，就可以代指某个人。",["some + one","Someone called."],1.12);
  read("something","I brought something.");
  say("what","我带了点东西。后半截换成表示东西的词，就从指人变成了指物。像这样的词，叫不定代词。",["someone","something"],1.22);
  read("anyone","Did anyone call?");
  say("question","有人来过电话吗？不确定有没有人打来，就可以这样问。再看看同一排里，哪个词指东西。",["Did anyone call?","anyone","anything"],1.35);
  ask("room","分清人和物","anyone","你到教室了。桌椅都在，却没见到一个同学。给朋友发消息，空格里填哪个词？",{
    sentence:"I can’t see ___ in the room.",pieces:["anyone","anything"],answer:"anyone",gloss:"see 看见 · room 房间",
    hint:"桌椅是看得见的。你想告诉朋友，没看见的是什么？",
    wordHints:{anything:"这样说，连桌椅也看不见了。你原本在找谁？"}
  });
  read("empty","I can’t see anyone in the room.");
  say("emptyZh","我在房间里一个人也没看见。换成下面这个词，意思就成了什么也看不见，连桌椅也看不见了。",["I can’t see anyone in the room.","I can’t see anything in the room."],1.37);

  part("肯定句里 any 的含义");
  say("cups","桌上摆着三个杯子。主人让你自己挑，听听看。",["挑杯子"],.6);
  read("choose","You can choose any cup.");
  ask("freedom","听清允许的范围","choose","刚才的话允许你怎么挑？",{
    sentence:"You can choose any cup.",pieces:["指定了一个杯子","三个里随便挑一个","必须把三个都拿走"],answer:"三个里随便挑一个",
    gloss:"choose 选择 · cup 杯子",hint:"前面说可以挑。看看后面有没有指定哪一只。"
  });
  say("free","你随便挑一个杯子就行。这里没有提问，也没有否定。这个词说的是，不管选哪一个都可以。",["You can choose any cup."],1.46);
  read("join","Anyone can join.");
  say("joinZh","谁都能参加。把任选的范围换成人，就是不管谁来都行。",["Anyone can join."],1.07);

  part("按用意理解范围");
  say("sum","先听用意。说有一些，或者主动招待，常用第一组。问有没有，或在否定里说一点也没有，常用第二组。说可以任选，也用第二组。再看后半截，分清指人还是指物。",["some","any"],2.2);
}
