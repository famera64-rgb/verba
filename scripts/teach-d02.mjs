export function teachD02({part,say,read,ask}){
  const result="Leo ran five kilometres.",picture="Leo was running when I saw him.";
  const writing="Anna was writing a letter when I came in.",letter="Anna wrote a letter.";
  part("完整记录与途中画面");
  say("report","运动会结束了。你准备给利奥写一段报道。手里有一张跑步记录，还有一张途中拍的照片。它们能告诉你同样的事吗？",["运动会 · 利奥"],1.12);
  say("total","先把跑步记录读出来。",["5 km"],.45);
  read("record",result);
  say("whole","利奥跑了五公里。这句话把这次跑步当成一件完整的事，明确说出了距离。",[result],.96);
  say("photo","现在回到途中。你在路边看见利奥的那一刻，他还在跑。",["途中"],.69);
  read("picture",picture,[result,picture]);
  say("inside","我看见他的时候，利奥正在跑步。镜头落在动作里面。这样的看法，语法里叫进行体。这里说过去，所以用过去进行时。",[result,picture],1.16);
  ask("both","比较两种讲法","whole","同一次跑步，上面这两句话，有可能都是真的吗？",{
    sentence:result+"\n"+picture,pieces:["可以同时成立","只能有一句是真的"],answer:"可以同时成立",hint:"你在途中看见他，计时员后来拿到记录。这两句话说的是同一个细节吗？"
  });
  say("why","可以。你看到了其中一刻，记录交代了跑过的距离。说的是同一次跑步，给的信息不同。",[result,picture],1.21);

  part("过程能不能说明结果");
  say("hide","现在收起记录。只留下你在路边看到的这一幕。利奥原本想跑五公里。",[picture],1.07);
  ask("goal","分清目标和已知结果","hide","只凭这句话，他最后跑够五公里了吗？",{
    sentence:picture,pieces:["跑够了","没跑够","信息不够"],answer:"信息不够",hint:"这句只说你看到他的时候。目标和最后跑过的距离一样吗？",
    wordHints:{"跑够了":"五公里是目标。现在手里还有那张成绩记录吗？","没跑够":"当时还在跑，能说明后来没跑够吗？"}
  });
  say("paths","信息还不够。他可能跑完了五公里，也可能只跑了三公里就离开了。只看途中这一幕，两种结果都有可能。",["可能跑完","也可能提前停下"],1.26);
  say("minutes","那换成一般过去时，就一定能知道他跑了多远吗？听这一句。",["训练记录"],.48);
  read("time","Leo ran for half an hour.");
  say("howFar","利奥跑了半个小时。我们知道跑了多久，却还是不知道跑了多远。能不能判断结果，得看整句话究竟交代了什么。",["Leo ran for half an hour."],1.37);

  part("根据问题选择说法");
  say("letter","换到另一个场景。你进门时，安娜在写一封信。晚饭前，她把信写好了。",["进门 · 正在写信","晚饭前 · 写好了"],1.05);
  say("moment","有人问，你进门的时候，安娜在干什么？先自己说一说。",["Anna · write a letter"],4.57);
  read("writing",writing);
  say("translate","我进门的时候，安娜正在写信。后来信写完了，刚才这句话依然成立。",[writing],1.1);
  ask("finished","为晚间记录挑一句话","letter","现在要给晚间记录补一句。哪句明确说她写成了一封信？",{
    sentence:"Anna was writing a letter.\n"+letter,pieces:["Anna was writing a letter.",letter],answer:letter,hint:"在写的时候，还不知道最后能不能写好。哪一句把一封信作为成果交代出来了？"
  });
  read("letterDone",letter);
  say("sum","安娜写了一封信。问当时的画面，可以从过程里讲。要交代做成了什么，把事情和结果说完整。看到进行时，别替故事补上结局。",[writing,letter],2.11);
}
