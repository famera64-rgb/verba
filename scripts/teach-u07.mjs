export function teachU07({part,say,read,ask}){
  part("从句缺主语还是缺宾语");
  say("opening","活动快开始了。两封邮件都说起同一位作家。先别背词表，看看她在每句话里做什么。",["邀请函 · 一位作家"],1.14);
  read("first","The writer who called us is here.",["The writer who called us is here."],0.85);
  say("caller","给我们打电话的作家到了。还原一下，作家打电话给我们。后面缺打电话的人，关系词自己当主语。",["The writer *who* called us is here."],1.48);
  say("must","这种限定用法里，指人作主语，可以选板书上的两种说法。选哪一个都不能直接省掉。",["the writer *who* called us","the writer *that* called us"],1.5);
  read("opposite","The writer we called is here.",["The writer we called is here."],0.85);
  say("we","我们打过电话的那位作家到了。现在，做动作的是我们，作家是被联系的人。",["The writer *we* called is here."],1.48);
  say("can","作宾语时，在这种限定用法里可以不写关系词。也可以按语气选一个合适的，正式一些还有宾格形式。",["the writer we called","the writer *who* we called","the writer that we called::正式写法还可用 whom"],1.62);
  ask("check1","核对联系人","we","接待名单上有两种描述。哪一处可以省去关系词，仍然表达原来的意思？",{
    "sentence":"A  the guest who sent the email\nB  the guest who we invited","pieces":["A","B"],"answer":"B","hint":"一个是发邮件的人，一个是我们邀请的对象。哪一边另有做动作的人？","gloss":"guest 客人 · send 发送 · invite 邀请"
  });
  read("invited","The guest we invited has arrived.",["The guest we invited has arrived."],0.85);
  say("arrival","我们邀请的客人到了。我们这个主语已经在了，后面缺的是被邀请的对象。另一句缺发邮件的人，不能直接省。",["the guest *we invited*","the guest *who sent* the email"],1.57);

  part("补充说明中的宾语");
  say("name","现在知道作家叫安娜。只想顺便提一句，我们昨天见过她。",["Anna · 昨天见过"],1.14);
  read("anna","Anna, who we met yesterday, is here.",["Anna, who we met yesterday, is here."],0.85);
  say("met","安娜来了，我们昨天见过她。这里人已经确定，逗号里的内容只是补充。虽然是宾语，关系词也得保留。",["Anna, *who* we met yesterday, is here."],1.56);
  say("formal","更正式一点，可以换成宾格形式。这两个都行。别把前面限定用法里能省的办法，直接搬过来。",["Anna, *who* we met yesterday, …","Anna, *whom* we met yesterday, …"],1.55);
  ask("check2","修改邀请函","met","已明确是哪本书，逗号内补充购买时间。空里怎样写？",{
    "sentence":"This book, ___ I bought last week, is hers.","pieces":["which","that","不填"],"answer":"which","hint":"先看人还是物。再想想，这一段的作用是挑出一本书，还是补充它的来历？","gloss":"bought 买了 · hers 她的"
  });
  read("thisbook","This book, which I bought last week, is hers.",["This book, which I bought last week, is hers."],0.85);
  say("answer","这本书是她的，是我上周买的。这里指物，又是补充说明，要保留这个关系代词。",["This book, *which* I bought last week, is hers."],1.56);

  part("把前面的词放回去");
  say("last","再看两种常见的空位。都在描述剧场，可不能只凭剧场是个地方来选。",["the theater … we visited","the theater … we met"],1.3);
  say("place","第一个，我们参观剧场，剧场是对象。第二个，我们在剧场见面，剧场交代地点。",["We visited *the theater*.","We met *in the theater*."],1.52);
  say("try","所以，要先看描述的作用，再把名词放回去。除了动作和地点，也别忘了，空位有时还表示谁的。",["the theater *which* we visited","the theater *where* we met"],1.56);
  ask("check3","核对所指","try","门卫带你来到一个校门前。按门锁损坏这条信息，把描述接完整。",{
    "sentence":"This is the gate ___ lock was broken.","pieces":["which","whose","where"],"answer":"whose","hint":"还原成这扇门的锁坏了。空位后面紧跟一个名词，它和门是什么关系？","gloss":"gate 大门 · lock 锁 · broken 坏的"
  });
  read("gate","This is the gate whose lock was broken.",["This is the gate whose lock was broken."],0.85);
  say("final","这就是门锁坏了的那扇大门。门可以是个地点，可这次说的是它的锁。把意思还原，才能看出这里缺的是所属关系。",["This is the gate *whose lock* was broken."],1.65);
}
