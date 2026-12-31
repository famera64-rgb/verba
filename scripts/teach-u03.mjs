export function teachU03({part,say,read,ask}){
  part("一个动作，两种被动主语");
  say("open","朋友要出门几天，请米娅帮忙照看小狗。他把家门钥匙交给了她。",["出发前 · 交钥匙"],1.1);
  read("base","Ben gave Mia a key.",["Ben gave Mia a key."],0.85);
  say("baseZh","本给了米娅一把钥匙。这个动作后面有两项，拿到钥匙的人，和交出去的东西。",["Ben gave ~Mia~ *a key*."],1.36);
  read("person","Mia was given a key.",["Mia was given a key."],0.85);
  say("personZh","米娅收到了一把钥匙。从收到的人说起，钥匙放在后面。给这个词的过去分词要单独认。",["give → gave → *given*","Mia was *given* a key."],1.5);
  read("item","A key was given to Mia.",["A key was given to Mia."],0.85);
  say("itemZh","一把钥匙交给了米娅。改从钥匙说起，后面要把表示给谁的小词也带上。",["A key was given *to Mia*."],1.38);
  say("limit","两种说法都没有改变收东西的人。我们刚才学的是赠送东西时的两种常见说法。遇到别的动词，要另外核对搭配。",["*Mia* was given a key.","A key was given ~to Mia~."],1.5);
  ask("check1","分辨接收者","item","同事告诉你礼物的去向。谁收到了礼物？请点出人名。",{
    "sentence":"A gift was given to Ben by Mia.","selection":{},"answer":"@5","hint":"回想刚才交钥匙的例子。哪个小词后面跟着接收的人？","gloss":"gift 礼物"
  });
  say("gift","礼物是米娅交给本的。表示给谁的部分指向本，末尾才交代送礼的人。",["A gift was given *to Ben* by Mia."],1.37);

  part("保留动词搭配");
  say("pet","回到小狗。这次我们想从小狗说起，先听米娅做了什么。",["主人离开期间"],0.98);
  read("dog","Mia looked after the dog.",["Mia looked after the dog."],0.85);
  say("means","米娅照看了这只狗。这里两个词合起来才表示照看。",["Mia *looked after* the dog."],1.31);
  read("watched","The dog was looked after by Mia.",["The dog was looked after by Mia."],0.85);
  say("hold","这只狗由米娅照看。动词变成被动，搭配里的小词不能被甩掉。",["The dog was looked *after* by Mia."],1.38);
  say("other","另一种表示照看的说法有三个词。朋友照看这些猫，先把这一组一起记下来。",["Our friends *take care of* the cats."],1.5);
  ask("check2","核对照看记录","other","救助站想从猫说起。用刚才三个词的搭配，补全过去的被动记录。",{
    "sentence":"The cats were ___ while we were away.","pieces":["taken care","taken care of","took care of"],"answer":"taken care of","hint":"第一步检查过去分词，第二步看看搭配里的小词是不是都在。","gloss":"take → took → taken · away 不在"
  });
  read("cats","The cats were taken care of while we were away.",["The cats were taken care of while we were away."],0.85);
  say("catsZh","我们不在的时候，有人照看了这些猫。先认出原来的搭配，再找被动形式，意思就接上了。",["The cats were *taken care of* while we were away."],1.42);
}
