export function teachB07({part,say,read,ask}){
  const cake="They make Mia a cake.",happy="They make Mia happy.",friends="Sam makes Lily happy.";
  const bench="The bench is blue.",paint="We paint the bench blue.",door="We keep the door open.";
  const captain="They make Mia captain.",hero="They call Mia a hero.",sam="We call Sam a real hero.";
  const pair=[cake,captain];

  part("宾语与宾语补足语");
  say("gift","还记得米娅的生日吗？朋友们给她准备了一个惊喜。",["生日的惊喜"],.56);
  read("cake",cake);
  say("two","他们给米娅做了个蛋糕。米娅这个名字告诉我们为谁做，后面说的是做了什么。这里有两个宾语。",[cake],1.1);
  say("listen","现在只换掉最后一部分，听听意思有什么变化。",[cake],.59);
  read("happy",happy,[cake,happy]);
  say("happyZh","他们让米娅很开心。开心的是谁呢？",[cake,happy],1.55);
  say("back","是米娅。最后这个词说的是米娅的心情。",[cake,happy],1.03);
  say("object","这时候，动词表示让谁怎么样。米娅是宾语。",[cake,happy],.95);
  say("name","后面这个词补充说明宾语的状态，叫宾语补足语。我们也常把它叫作宾补。",[cake,happy],1.24);
  say("contrast","看，上面是给她做了一样东西。下面是让她有了这样的感受。",[cake,happy],1.42);
  say("friends","聚会上还有两位朋友，山姆和莉莉。听听这句话。",["山姆和莉莉"],.82);
  read("friendsRead",friends);
  ask("feel","找到被描述的人","friends","请点出感到开心的人。",{
    sentence:friends,selection:{},answer:"@2",gloss:"make 使、让 · happy 开心的",hint:"把这句话读成，谁让谁开心？",
    wordHints:{"@0":"山姆带来了好心情。谁有了这样的感受？","@3":"你找到了心情。再找有这种心情的人。"}});
  say("why","山姆让莉莉很开心。莉莉是宾语，开心说明莉莉的感受，作宾补。",[friends],1.55);

  part("表语与宾补描述的对象");
  say("park","来看看公园里的这张长椅。",["长椅的颜色"],.65);
  read("bench",bench);
  say("subject","长椅是蓝色的。这里，长椅是主语。蓝色描述主语，作表语。",[bench],1.18);
  say("earlier","要是把时间往回拨，讲讲我们是怎么给它上色的呢？",[bench],.8);
  read("paint",paint,[bench,paint]);
  say("paintZh","我们把长椅刷成了蓝色。蓝色说的，还是这张长椅。",[bench,paint],1.08);
  say("result","可在下面这句里，动手的是我们。长椅是刷的对象，作宾语。蓝色说的是它刷完以后的样子，作宾补。",[bench,paint],1.25);
  say("test","所以，先看这个词描述谁。再回到原句里，看被描述的这一组，是主语，还是宾语。",[bench,paint],1.46);
  say("keep","有时候，我们想让一样东西保持原来的状态。",["保持原来的状态"],.56);
  read("door",door);
  ask("state","找出表示状态的宾补","door","门要保持什么状态？请点出宾补。",{
    sentence:door,selection:{},answer:"@4",gloss:"keep 保持 · open 开着的",hint:"我们想让门一直怎么样？",
    wordHints:{"@3":"这是被描述的东西。它要保持什么样？","@1":"这个词表示保持。还缺一个词说明保持什么状态。"}});
  say("doorZh","我们让门一直开着。开着，是门要保持的状态，也能用宾补来说明。",[door],1.5);

  part("名词和名词短语作宾补");
  say("team","球场上，队员们正在选队长。听听谁当上了队长。",["选队长"],.6);
  read("captain",captain);
  say("captainZh","他们让米娅当队长。想一想，米娅和队长，说的是两个人吗？",[captain],2.45);
  say("same","队长就是米娅。这个名词说出了她的新身份，也能作宾补。",[captain],1.2);
  say("game","比赛最后一分钟，米娅进了关键的一球。听听大家怎么称呼她。",["最后一分钟"],.68);
  read("hero",hero);
  say("heroZh","他们称米娅为英雄。这里的动词是称呼的意思。英雄，指的还是米娅。",[hero],1.08);
  say("group","如果称呼有好几个词，就把它们看成一整组。",[hero],1.24);
  say("turn","再看看我们怎么称呼萨姆。",["萨姆的称呼"],.53);
  read("sam",sam);
  ask("title","圈全表示称呼的宾补","sam","请圈出给萨姆的称呼，选完整的宾补。",{
    kind:"span",sentence:sam,selection:{},answer:"@3-5",rangeFeedback:"bounds",gloss:"call 称呼 · real 真正的 · hero 英雄",
    hint:"萨姆是被称呼的人。我们称他为什么？",
    wordHints:{"@5":"英雄前面还有两个词，也属于这个称呼。","@4-5":"把最前面的冠词也带上。","@2-5":"萨姆是被描述的人。从称呼开始圈。","@2":"你找到了宾语。再看看给他的称呼。"}});
  say("samZh","我们称萨姆为真正的英雄。最后三个词合在一起，说明我们眼中的萨姆是什么样的人。",[sam],1.54);

  part("宾补与第二个宾语的区别");
  say("both","把刚才的两件事放在一起。这两句的开头完全一样，最后也都有名词。",["同一个动词，两种关系"],.59);
  read("bake",cake);
  read("lead",captain,pair);
  ask("compare","分清身份和事物","bake","哪一句最后的名词指的还是米娅本人？请选择。",{
    sentence:pair.join("\n"),pieces:pair,answer:captain,gloss:"cake 蛋糕 · captain 队长",
    hint:"哪一个名词能说出米娅的身份？",wordHints:{[cake]:"蛋糕是给她做的东西。想想哪个词可以用来称呼她。"}});
  say("object","第一句，蛋糕是为她做的另一件东西。米娅和蛋糕，分别作两个宾语。",pair,1.1);
  say("role","第二句，队长就是她担任的角色。这个名词补充说明米娅的身份，作宾补。",pair,1.2);
  say("rule","以后遇到新句，先找到宾语。再往后看，是另外一样东西，还是在说这个宾语怎么样、是什么身份？",pair,2);

  return {
    [friends]:{filter:"atempo=0.91"},
    [cake]:{filter:"atempo=0.92"},
    [bench]:{spoken:"The bench is blue",filter:"atempo=0.91"},
    [captain]:{filter:"atrim=end=1.66,afade=t=out:st=1.59:d=0.06,atempo=0.93"},
    [hero]:{spoken:"They call Mia a HERO."},
    [sam]:{spoken:"We call Sam a real hero"},
    "The children call Eva a great teacher.":{spoken:"The children call Eeva a great teacher.",filter:"atrim=end=2.17,atempo=0.93"},
    "The bag keeps my lunch warm.":{filter:"atempo=0.89"}
  };
}
