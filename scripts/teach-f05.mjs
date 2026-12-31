export function teachF05({part,say,read,ask}){
  part("从物品找到对应的人");
  say("desk","失物招领处来了一位男孩。你不记得他的名字，只知道他丢了包。怎么告诉同事你说的是谁？",["失物招领处 · 两条信息"],1.14);
  read("boy","I spoke to a boy.",["I spoke to a boy."],0.85);
  read("lost","His bag was missing.",["I spoke to a boy.","His bag was missing."],0.85);
  say("start","我和一个男孩说过话。他的包不见了。第二句说的是包，可这个包属于前面的男孩。",["I spoke to a boy.","*His bag* was missing."],1.46);
  read("two","I spoke to a boy whose bag was missing.",["I spoke to a boy whose bag was missing."],0.85);
  say("which","我和一个丢了包的男孩说过话。看第二行，原来说包属于他的那个词，换成了表示所属的关系词。",["I spoke to a boy whose bag was missing."],1.58);
  say("name","这个关系词要带上后面的名词一起读，相当于这个男孩的包。整段描述的对象仍然是男孩。",["I spoke to a boy *whose bag* was missing."],1.5);
  say("inside","再问一句，到底什么不见了？是包。这里从句里的主语是他的包这一整组。",["I spoke to a boy whose *bag* was missing."],1.49);
  ask("check1","找回物品","name","失物招领处又多了一部手机。谁捡到了它？",{
    "sentence":"I helped a woman whose son found a phone.","pieces":["女士本人","她的儿子","我"],"answer":"她的儿子","hint":"谁是谁的儿子？看找到手机这个动作前，哪一组才是它的主语。","gloss":"son 儿子 · found 找到了 · phone 手机"
  });
  read("woman","I helped a woman whose son found a phone.",["I helped a woman whose son found a phone."],0.85);
  say("womanZh","我帮了一位女士，她儿子捡到了一部手机。我帮的是这位女士，捡到手机的是她儿子。",["I helped a woman *whose son* found a phone."],1.55);

  part("事物也有所属关系");
  say("roof","找东西时，我们也会用一个部分去说明整个事物。比如，在一排房子里找屋顶破了的那一栋。",["街边 · 一排房子"],1.14);
  read("base","We saw a house. Its roof was damaged.",["We saw a house. Its roof was damaged."],0.85);
  say("part","我们看见一栋房子。它的屋顶坏了。这次，把表示所属的那个词也换成同一个关系词。",["We saw a house. Its roof was damaged."],1.48);
  read("home","We saw a house whose roof was damaged.",["We saw a house whose roof was damaged."],0.85);
  say("word","我们看见一栋屋顶破损的房子。这个关系词也能把房子和它的一部分联系起来。",["We saw a house *whose roof* was damaged."],1.55);
  ask("check2","辨明所属","word","隔壁的房子刚换过门。圈出从句里表示这栋房子某个部分的完整主语。",{
    "sentence":"We passed a house whose front door was red.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@4-6","hint":"先找红色说的是什么，再带上表示所属的词。","gloss":"pass 经过 · front door 前门 · red 红色的"
  });
  read("red","We passed a house whose front door was red.",["We passed a house whose front door was red."],0.85);
  say("color","我们经过一栋前门是红色的房子。从句说的是它的前门是什么颜色，整段又帮我们认出是哪栋房子。",["We passed a house *whose front door* was red."],1.52);

  part("关系词和名词一起进从句");
  say("check","刚才，表示所属的这一组在从句里当主语。如果东西是被找到的对象呢？",["回到失物招领处"],1.14);
  read("found","This is the boy whose bag we found.",["This is the boy whose bag we found."],0.85);
  say("foundZh","就是这个男孩，我们找到了他的包。谁找到了东西？我们。找到的是他的包，所以这一组在从句里作宾语。",["This is the boy *whose bag* we found."],1.6);
  say("end","把从句还原成普通短句。看名词前面能不能补出他的、她的，或者它的，再看这一组在句里做什么。",["whose bag we found","We found *his bag*."],1.5);
}
