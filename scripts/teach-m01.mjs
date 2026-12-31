export function teachM01({part,say,read,ask}){
  part("一般疑问句里的 be");
  say("start","演出结束了。明天大家一起去郊外，群里还有几条消息要核实。先看第一条。",["出发前　·　确认同行的人"],1.15);
  read("mia","Mia is ready.");
  say("miaZh","米娅准备好了。这是一句肯定的话。要是你还不确定，想请同伴确认呢？",["Mia is ready."],1.35);
  say("turn","先留着原句。把表示状态的这个动词，移到米娅前面。",["Mia is ready.","Is Mia ready?"],1.03);
  read("ask","Is Mia ready?",["Mia is ready.","Is Mia ready?"]);
  say("confirm","米娅准备好了吗？这种先确认是或不是的问题，叫一般疑问句。",["Mia is ready.","*Is* Mia ready?"],1.18);
  ask("two","确认其他人","turn","你又看到这条消息。要问其他人也准备好了吗，点出要移到前面的词。",{
    sentence:"The others are ready.",
    answer:"are",hint:"说的是其他人。找出现在和他们搭配的动词。",gloss:"the others 其他人",kind:"word"
  });
  read("others","Are the others ready?");
  say("othersZh","其他人准备好了吗？主语换成复数，就把原句里的复数形式移到前面。",["*Are* the others ready?"]);

  part("已有助动词的位置");
  say("start","同伴说，米娅正在等车。句子里这次有两个动词，听听提问时哪个动了。",["等车　·　正在发生的动作"],1.05);
  read("wait","Mia is waiting.");
  read("waiting","Is Mia waiting?",["Mia is waiting.","Is Mia waiting?"]);
  say("waitZh","米娅在等吗？表示正在做的助动词提到主语前面，后面表示等的词留在原处。",["Mia is waiting.","*Is* Mia waiting?"],1.26);
  read("drive","Ben can drive.");
  say("driveZh","本会开车。这里表示会的情态动词，也能直接放到主语前面。",["Ben *can* drive."]);
  read("can","Can Ben drive?",["Ben can drive.","Can Ben drive?"]);
  say("keep","本会开车吗？如果前面有好几个助动词，通常只提第一个。",["Ben can drive.","*Can* Ben drive?"],1.13);
  ask("long","保留后面的动词","waitZh","米娅到时候会在这儿等。要确认这一点，点出要提到主语前面的词。",{
    sentence:"Mia will be waiting here.",
    answer:"will",hint:"先找出表示将来的那个词，后面的两个词还要一起表示正在等。",gloss:"will 将会 · wait 等候 · here 在这里",wordHints:{"be":"它后面还跟着等待这个动作。再看看它前面还有没有助动词。","waiting":"这个词说的是做什么。要找排在最前面的助动词。"},kind:"word"
  });
  read("still","Will Mia be waiting here?");
  say("stillZh","到时候米娅会在这儿等吗？后面两个词还是连在一起的。",["*Will* Mia be waiting here?"],1.3);

  part("普通动词和 do 的配合");
  say("start","还有一条消息，说的是本平常怎么出门。",["出行习惯"]);
  read("habit","Ben drives to work.");
  say("habitZh","本开车上班。这里只有一个普通动词。要问是不是这样，就得请助动词来帮忙。",["Ben *drives* to work."]);
  say("does","一般现在时，主语是第三人称单数，用这一种。后面开车这个动词就回到原形。",["Ben drives to work.","Does Ben drive to work?"],1.4);
  read("check","Does Ben drive to work?",["Ben drives to work.","Does Ben drive to work?"]);
  say("pair","本开车上班吗？换成他们，就用另一种。说我、你、我们也一样。",["*Does* Ben drive to work?","*Do* they drive to work?"],1.13);
  read("they","Do they drive to work?");
  say("time","他们开车上班吗？要问昨天的事，就用过去式的助动词，后面照样用原形。",["Do they drive to work?","*Did* they drive to work yesterday?"],1.24);
  read("past","Did they drive to work yesterday?");
  say("pastZh","他们昨天开车上班了吗？表示过去的任务，已经交给了句首的词。",["*Did* they drive to work yesterday?"]);
  ask("yesterday","核实昨天的安排","time","昨天本乘公交车了吗？把这个问题补完整。",{
    sentence:"Did Ben ___ the bus yesterday?",pieces:["takes","took","take"],
    answer:"take",hint:"过去只需要标一次。看看提问用的词有没有把时间说清楚。",gloss:"take the bus 乘公交车 · took 是 take 的过去式",wordHints:{"took":"句首已经表示过去。现在只要把乘车这个动词换回原形。","takes":"本是第三人称单数，但句首已经有了助动词。"}
  });
  read("bus","Did Ben take the bus yesterday?");
  say("busZh","本昨天乘公交车了吗？把这句话还原成肯定陈述时，过去的意思又回到乘车这个词上。",["Did Ben take the bus yesterday?","Ben took the bus yesterday."],1.25);
  read("back","Ben took the bus yesterday.");
  say("backZh","本昨天乘了公交车。这个过去式不规则，整个词都要换。",["Ben *took* the bus yesterday."],1.26);

  part("从问句还原陈述");
  say("start","现在倒过来试试。听两个问题，假设消息属实，想想各自的陈述句。",["听完问题　·　默想肯定的消息"]);
  read("one","Can Ben drive?");
  say("oneZh","本会开车吗？",["Can Ben drive?"],2.33);
  read("two","Does Ben drive to work?",["Can Ben drive?","Does Ben drive to work?"]);
  say("twoZh","本开车上班吗？",["Can Ben drive?","Does Ben drive to work?"],2.55);
  say("sum","说他会开车，把表示会的词放回主语后。说他开车上班，撤掉助动词，动词要跟主语配好。",["Ben can drive.","Ben drives to work."],1.5);
}
