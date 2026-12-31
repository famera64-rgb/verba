export function teachO10({part,say,read,ask}){
  part("整条规定里的例外");
  say("lead","周六想带朋友去游泳。你只读了门口大字那一行，就准备叫他过来。先等等。",["市民泳池 · 周六安排"],1.14);
  read("top","Visitors can use the pool on Saturdays.",["Visitors can use the pool on Saturdays.","This does not apply during team practice."],1.09);
  say("rule","周六，访客也可以用泳池。可下面还有一行小字。",["*Visitors* can use the pool on Saturdays.","This does not apply during team practice."],1.14);
  read("except","This does not apply during team practice.",["Visitors can use the pool on Saturdays.","This does not apply during team practice."],1.05);
  say("what","队里训练的时候，这条规定不适用。「这条规定」指的就是，上面提到的访客可以进泳池。",["~Visitors can use the pool on Saturdays.~","*This* does not apply during team practice."],1.29);
  say("how","所以，先从周六去掉队里训练的这段时间。其他时间，访客仍然可以进。",["Visitors can use the pool on Saturdays.","This does not apply *during team practice*."],1.38);
  say("change","去图书馆借书也会遇到这种写法。这次，例外从时间换成了一类书。",["图书馆 · 借阅通知"],1.14);
  ask("check1","排除例外","change","哪些书不能外借？把书的类别圈出来。",{
    "sentence":"You may borrow any book except reference books.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@6-7","hint":"只圈被排除的书名类别，表示「除外」的词留在外面。","gloss":"borrow 借阅 · reference book 工具书"
  });
  say("books","除了工具书，其他书都可以借。把例外拿掉，原来的许可对剩下的书仍然有效。",["You may borrow any book ~except~ *reference books*."],1.26);

  part("必要条件与许可");
  say("back","再回到泳池。今天队里没有训练，可你还得看看谁有资格买票。",["泳池售票处 · 新的一条规定"],1.14);
  read("only","Only members can buy tickets online.",["Only members can buy tickets online."],0.85);
  say("onlyZh","只有会员才能上网买票。这个条件卡住的是谁能在网上买，别把最后一个词丢了。",["~Only members~ can buy tickets *online*."],1.41);
  say("reason","如果不是会员，就不能上网买。但这条规定有没有告诉你，现场也不能买？",["Only members can buy tickets *online*."],1.45);
  say("unknown","没有。窗口的办法没写出来。读条件，要把它管的事说完整。",["Only members can *buy tickets online*.::限制网上购票，没说现场购票"],1.36);
  say("other","最后，替朋友核对一张展览入场券。别把一个必要的条件，当成了全部条件。",["入场券 · 查验要求"],1.14);
  ask("check2","核对必要条件","other","朋友有票，没带证件。按这两行要求，能进场吗？",{
    "sentence":"You need a ticket to enter.\nYou must also show a photo ID.","pieces":["可以，有票就够了","不行，还得出示带照片的证件","不行，今天取消了展览"],"answer":"不行，还得出示带照片的证件","hint":"第二句增加了另一项要求。看前面的条件能不能代替它。","gloss":"enter 进入 · photo ID 带照片的身份证件"
  });
  say("both","进场要有票，还得出示带照片的证件。两个条件缺一不可。看到补充说明，再带着具体的人和时间，把整条规定读一遍。",["You need *a ticket* to enter.","You must also show *a photo ID*."],1.39);
}
