export function teachS13({part,say,read,ask}){
  part("不定代词作主语");
  say("start","上台之前，三位歌手都到了。用不同的说法报个到，留意动词。",["演出签到"]);
  read("all","All the singers are here.");
  say("allZh","歌手们都到了。这里说的是几位歌手，名词和动词都用复数。",["All the *singers are* here."]);
  read("every","Everyone is here.");
  say("everyZh","每个人都到了。人还是这些人。可这个词把范围里的人一个个算进去，语法上用单数。",["*Everyone is* here."]);
  say("other","像这样，不直接说出具体是谁或什么的词，叫不定代词。下面两个也接单数动词。",["someone　·　有人","nothing　·　没有什么"]);
  read("someone","Someone is at the door.");
  say("someoneZh","门口有人。我们还不知道是谁。",["*Someone is* at the door."]);
  read("nothing","Nothing is missing.");
  say("nothingZh","什么也没少。没有一个东西不见了，这里也用单数。",["*Nothing is* missing."]);
  ask("one","人数和语法形式","every","有三十人在场。要说每个人都准备好了，这里怎么填？",{
    sentence:"Everyone ___ ready.",pieces:["are","is","am"],
    answer:"is",hint:"现在看谁作主语。换成三十个人到场，也没换掉这个不定代词。",gloss:"ready 准备好的"
  });
  read("ready","Everyone is ready.");
  say("ok","每个人都准备好了。别按在场的人数选动词。",["*Everyone is* ready."]);

  part("每一个和全体的谓语");
  read("have","Each of the singers has a microphone.");
  say("haveZh","每位歌手都有一支麦克风。先说每一个，再交代是哪些人里的每一个。",["*Each* of the singers has a microphone."]);
  say("has","说有，这个动词的第三人称单数形式比较特别。看后半截怎么变。",["have　→　has"]);
  read("many","All the singers have microphones.");
  say("manyZh","歌手们都有麦克风。这里是复数名词作中心，所以动词用原形。",["All the *singers have* microphones."]);
  read("their","Everyone has their ticket.");
  say("theirZh","每个人都拿着自己的票。票前面的这个词可以指各人自己的，前面的动词还是单数。",["Everyone has *their* ticket.::各自的"]);
  ask("each","看清逐个指人","have","每位舞者都有一把钥匙。写出表示有的动词。",{
    sentence:"Each of the dancers ___ a key.",pieces:["has"],
    answer:"has",hint:"逐个说每位舞者。回想刚才每位歌手都有麦克风的例子。",gloss:"dancer 舞者 · key 钥匙",wordHints:{"have":"人群是复数，主语中心却是每一个。回想麦克风的例子。","haves":"思路对了。这个词不用直接加词尾，去掉最后两个字母再加 s。"}
  });
  read("key","Each of the dancers has a key.");
  say("keyZh","每位舞者都有一把钥匙。人有好几位，我们逐个来说。",["Each of the dancers *has* a key."]);

  part("集合名词的两种视角");
  say("start","换成乐队。这个名词本身就代表一群人，叫集合名词。先把整支乐队看成一个单位。",["the band"]);
  read("unit","The band is ten years old.");
  say("unitZh","乐队成立十年了。这里说的是整个乐队的年龄，用单数很自然。",["The *band is* ten years old."]);
  say("shift","现在，吉他手在调弦，其他人也在调自己的乐器。留意英式英语里的一种说法。",["the band"]);
  read("members","The band are tuning their instruments.");
  say("membersZh","乐队成员正在给各自的乐器调音。说话的人想到的是这些成员，所以用了复数。",["The *band are* tuning their instruments."]);
  say("region","英式英语里，两种形式都能见到。美式英语说一支乐队，动词更常用单数。",["The band is …","The band are …"]);
  say("say","想明确说成员，两边都能直接把成员这个词说出来。",["the band members"]);
  read("plain","The band members are tuning their instruments.");
  say("plainZh","乐队成员们正在调音。现在主语中心明确是复数，不用再猜说话人的视角。",["The band *members are* tuning their instruments."],1.3);
  ask("group","听懂集合名词的侧重","shift","英国朋友说，队员正在系各自的鞋带。这里把队伍看成什么？",{
    sentence:"The team are tying their shoes.",pieces:["多支不同的队伍","一支队伍里的各位成员","一个比赛名次"],
    answer:"一支队伍里的各位成员",hint:"是多支队伍，还是几个人在各自做一件事？",gloss:"team 队伍 · tie 系紧 · shoes 鞋"
  });
  read("shoes","The team are tying their shoes.");
  say("shoeZh","队员们正在系鞋带。还是同一支队伍，复数动词让我们注意到一个个成员。",["The *team are* tying their shoes."]);

  part("按表达意图选主语");
  say("hold","最后换你报到。说每个人都到了，再明确说乐队成员都到了。在心里把两句补好。",["Everyone ___ here.","The band members ___ here."],2.1);
  read("one","Everyone is here.",["Everyone is here.","The band members ___ here."]);
  read("all","The band members are here.",["Everyone is here.","The band members are here."]);
  say("sum","说每个人，用单数。说成员们，用复数。遇到集合名词，还要听出说话人看的是整体还是成员。",["Everyone is here.","The band members are here."],1.5);
}
