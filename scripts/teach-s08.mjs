export function teachS08({part,say,read,ask}){
  part("动作所用的工具");
  say("start","社团门口多了一张海报。你来帮忙介绍一下，先听是谁画的，用了什么。",["社团海报"],1.06);
  read("pen","Mia drew the poster with a pen.");
  say("penZh","这张海报是米娅用笔画的。笔是她拿在手里画画的工具。引出工具，常用这个介词。",["Mia drew the poster *with a pen*."],1.32);
  read("tape","We put it up with tape.");
  say("tapeZh","我们用胶带把它贴起来。除了工具，做事用的材料也可以这样引出来。",["We put it up *with tape*."],1.32);
  ask("word","找到工具","pen","哪样东西帮她把纸剪开？只点表示工具的名词。",{
    sentence:"She cut the paper with scissors.",
    answer:"scissors",hint:"纸是被剪的东西。动手剪的时候，手里拿着什么？",gloss:"cut 剪 · paper 纸 · scissors 剪刀",kind:"word"
  });
  say("done","她用剪刀剪纸。同一个动作里，纸是被剪的东西，剪刀是用来剪的。",["She cut the paper with *scissors*."],1.27);

  part("方式和交通工具");
  say("start","换个问题。朋友想要这张海报的照片。听听米娅打算怎么发给她。",["一张照片"],0.97);
  read("mail","I’ll send it by email.");
  say("mailZh","我会用电子邮件发给你。说采取哪种方式，常用这个介词。",["I’ll send it *by email*."],1.18);
  read("bus","We went there by bus.");
  say("busZh","我们坐公交去的。说交通方式时，这样的交通工具名前通常不加冠词。",["We went there *by bus*."],1.22);
  read("on","I left my phone on the bus.");
  say("onZh","我把手机落在公交车上了。这里说的是东西在哪辆车上，跟怎么去是两个问题。",["I left my phone *on the bus*."],1.34);
  say("edge","步行有自己的固定说法。记的时候，把这两个词连起来。",["on foot"],0.91);
  read("foot","We went there on foot.");
  say("footZh","我们走着去的。交通方式也有例外，别把每一种都套进同一个结构。",["We went there *on foot*."],1.36);

  part("作品的作者和动作的执行者");
  say("start","回到那张海报。署名栏里也有刚才表示方式的那个词。这次后面是一位同学。",["A poster by Mia"],1.08);
  read("name","Here’s a poster by Mia.");
  say("nameZh","这是米娅画的海报。跟在作品后面，署名告诉我们作者是谁。",["Here’s a poster *by Mia*."],1.14);
  read("both","It was drawn by Mia with a pen.");
  say("bothZh","这张海报是米娅用笔画的。句子先说海报。真正动手的人仍然是米娅。",["It was drawn *by Mia* with a pen."],1.26);
  say("tool","做事的人和她使用的工具都能说出来。语法里，把动作的执行者叫作施事。",["It was drawn by Mia *with a pen*."],1.23);
  const photo="This photo of Mia was taken by Ben.";
  ask("who","分清拍照的人和照片里的人","both","展板上有一张照片。说明里写了两个人名，点出按下快门的那个人。",{
    sentence:photo,kind:"word",selection:{},answer:"@7",gloss:"photo 照片 · was taken 被拍下",
    hint:"照片里的人和拍照的人不一样。看看两个人名前分别用了哪个介词。",
    wordHints:{"@3":"米娅是照片里的人。谁做了拍照这个动作？","@6":"这个词领出了拍照的人。再点出那个人的名字。"}
  });
  read("caption",photo);
  say("photo","这张米娅的照片，是本拍的。前一组告诉你照片里是谁，后一组才说出谁按了快门。",["This photo of Mia was taken by Ben."],1.39);

  part("根据前后文判断意思");
  say("hold","最后一个小挑战。同一个介词，前面换个动作，后面换个人。这里还表示工具吗？",["I went to the show with Mia."],3.47);
  read("friend","I went to the show with Mia.");
  say("sum","我和米娅一起去看了演出。这里说的是同伴。读到介词时，把动作和后面的对象一起看。",["I went to the show *with Mia*."],1.63);
}
