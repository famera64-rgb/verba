export function teachB06({part,say,read,ask}){
  const map="Mia gives Ben a map.",boy="Mia gives the new boy a city map.";
  const photo="Ben shows Mia a photo.",visitors="Ben shows the visitors a photo of the school.";
  const cake="They make Mia a cake.",sandwich="Dad makes me a sandwich.";
  const to="Mia gives a map to Ben.",forMia="They make a cake for Mia.";
  const pens=["I give a pen to Leo.","I give Leo a pen."];

  part("直接宾语与间接宾语");
  say("welcome","学校开放日，米娅在门口发地图。听听看，这张地图到了谁手上？",["一张地图，交给谁？"],.68);
  read("map",map);
  say("translate","米娅给了本一张地图。我们先看，她递出去的是什么？",[map],1.45);
  say("what","一张地图。表示给什么的这两个词，作直接宾语。",[map],1.15);
  say("who","再看，是谁接过了地图？是本。这个名字告诉我们给谁，作间接宾语。",[map],1.25);
  say("two","原来，一个动词可以直接带两个宾语。先说给谁，再说给什么。这就是双宾语。",[map],1.4);
  say("longer","把人和东西都说得再具体一点。",["两个宾语，都可以有好几个词"],.58);
  read("boy",boy);
  say("boyZh","米娅给新来的男孩一张城市地图。",[boy],.9);
  say("person","给谁？新来的男孩。这三个词要一起读。",[boy],.93);
  say("thing","给什么？一张城市地图。后面这三个词，也是一整组。",[boy],1.6);

  part("两个宾语的完整范围");
  say("gallery","到了展厅，本拿出一张照片。",["一张照片"],.58);
  read("photo",photo);
  say("photoZh","本给米娅看一张照片。米娅看到了照片，可照片也许还在本的手里。",[photo],.88);
  say("show","这里还是两个宾语。先说给谁看，再说看的是什么。",[photo],1.28);
  say("try","这回，来了一群参观者。请你把两个宾语分别找出来。",["来了一群参观者"],.63);
  read("visitors",visitors);
  ask("people","圈出给谁看","visitors","先圈出表示给谁看的那一组词。点开头，再点末尾。",{
    kind:"span",sentence:visitors,selection:{},answer:"@2-3",rangeFeedback:"bounds",gloss:"show 展示 · visitor 参观者 · photo 照片",
    hint:"本是展示照片的人。谁能看到这张照片？",
    wordHints:{"@3":"找对人了。把前面限定这个名词的词也带上。","@0":"本在展示照片。再想想，他给谁看？","@4-8":"这是展示的内容。先找看照片的人。"}},true);
  ask("picture","圈出展示的内容","visitors","看照片的人找到了。接着，圈出他给大家看的全部内容。",{
    kind:"span",sentence:visitors,selection:{retain:[2,3]},answer:"@4-8",rangeFeedback:"bounds",
    gloss:"show 展示 · visitor 参观者 · photo 照片",
    hint:"把展示的东西读完整，还要说清照片上拍的是什么。",
    wordHints:{"@4-5":"哪儿的照片？把后面说明照片内容的词也带上。","@5":"照片前面有个词，后面还交代了拍的是什么。","@6-8":"你找到了照片的内容。往前看，是一张什么？","@8":"学校是照片里的内容。本展示的是什么东西？"}});
  say("whole","本给参观者看了一张学校的照片。照片后面这几个词，说明拍的是哪儿，也要算在直接宾语里。",[visitors],1.55);

  part("间接宾语表示受益人");
  say("birthday","米娅过生日，朋友们在厨房里忙了半天。",["米娅的生日"],.6);
  read("cake",cake);
  say("cakeZh","他们给米娅做了个蛋糕。做出来的是蛋糕，这是直接宾语。",[cake],1.02);
  say("benefit","蛋糕还在厨房里。就算米娅还没拿到，我们也知道，朋友们是为她做的。",[cake],.84);
  say("beneficiary","这里，米娅是间接宾语，说的是谁从这件事里受益。",[cake],1.18);
  say("dad","换到我家，听听爸爸在做什么。",["在我家"],.62);
  read("sandwich",sandwich);
  ask("pick","找出受益人","sandwich","请点出表示为谁做的那个词。",{
    sentence:sandwich,selection:{},answer:"@2",gloss:"make 做 · sandwich 三明治",
    hint:"三明治是做给谁吃的？",wordHints:{"@0":"爸爸是动手做的人。三明治是为谁做的？","@4":"这是做出来的东西。找找谁会吃到它。"}});
  say("dadZh","爸爸给我做了个三明治。先说为我做，再说做了个三明治。",[sandwich],1.45);

  part("双宾语与介词短语");
  say("return","还记得米娅给本的那张地图吗？换个顺序，也能说同一件事。",[map],.8);
  say("move","先说一张地图。再说给谁，这时，人名前面要多一个介词。",[map,to],1);
  read("to",to,[map,to]);
  say("toZh","米娅给本一张地图。下面这句里，地图还是直接宾语。本跟前面的介词连起来，组成介词短语，说明给谁。",[map,to],1.23);
  say("bake","再看做蛋糕。先说做了什么，后面怎么说为谁做呢？",[cake],1.15);
  read("for",forMia,[cake,forMia]);
  say("forZh","他们给米娅做了个蛋糕。看，换到这个动词，表示为谁做，用的介词也换了。",[cake,forMia],1.22);
  say("limit","这两种顺序，刚才的例子都能用。碰到新动词，要看它自己的搭配。",[cake,forMia],1.06);
  say("compare","听两种说法，意思一样。",["我给利奥一支笔"],.61);
  read("penTo",pens[0]);
  read("pen",pens[1],pens);
  ask("choose","辨认双宾语","penTo","请选出用了双宾语的那一句。",{
    sentence:pens.join("\n"),pieces:pens,answer:pens[1],hint:"看看哪一句在动词后面直接说了给谁、给什么。",
    wordHints:{[pens[0]]:"这句话也说得通。看一下，利奥前面是不是还有介词？"}});
  say("explain","第二句，先说给利奥，再说给一支笔。两个宾语都直接跟着动词。第一句也对，给谁用的是介词短语。",pens,1.65);

  part("双宾语的判断方法");
  say("recall","再看两句，先在心里想。动词后面的第一组，分别说的是谁？",[photo,cake],3.3);
  say("people","第一句，米娅是看照片的人。第二句，蛋糕是为米娅做的。两句话里的米娅，都作间接宾语。",[photo,cake],1.05);
  say("things","再往后，看的照片、做的蛋糕，是直接宾语。",[photo,cake],1.13);
  say("rule","以后读到这样的句子，试着问，给谁，或者为谁？给的、做的又是什么？如果人名前面有介词，就把它们放在一起读。",[photo,cake],1.85);

  return {
    [map]:{filter:"atempo=0.89"},
    [boy]:{filter:"atempo=0.85"},
    [cake]:{filter:"atempo=0.92"},
    [pens[0]]:{filter:"atempo=0.90"},
    [pens[1]]:{filter:"atempo=0.90"},
    "Lily gives her friend a ticket.":{filter:"atempo=0.86"},
    "We show the children a picture of the moon.":{spoken:"We show the children a picture of the moon"},
    "They make Leo a hat. They make a hat for Leo.":{filter:"atempo=0.89"},
    "Anna gives Ben the key.":{filter:"atempo=0.91"}
  };
}
