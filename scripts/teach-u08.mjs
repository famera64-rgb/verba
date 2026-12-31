export function teachU08({part,say,read,ask}){
  part("用条件指明一类人");
  say("open","排练室只有一把钥匙。每天谁先到，谁就来前台领。今天还不知道是谁，规则却能先写下来。",["排练室 · 钥匙领取规则"],1.14);
  read("key","Whoever arrives first gets the key.",["Whoever arrives first gets the key."],0.85);
  say("meaning","谁先到谁就拿钥匙。前面这一整段，指符合先到这个条件的人。放到大句子里，正好回答谁拿钥匙。",["*Whoever arrives first* gets the key.::整个主语"],1.55);
  say("name","如果今天是米娅最先到，把这段换成她的名字，后面就能接着读。",["Mia gets the key."],1.4);
  say("inside","再回头看，在前面这小句里，第一个词自己作到达的主语。连同后面的词，才把是哪一类人说清楚。",["*Whoever* arrives first gets the key."],1.47);
  ask("check1","领取资格","meaning","请圈出能领到奖品的那一整段主语，别漏掉领取条件。",{
    "sentence":"Whoever solves the puzzle gets a prize.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@0-3","hint":"先找到领到奖品这个动作。再往前找，谁符合条件？","gloss":"solve 解开 · puzzle 谜题 · prize 奖品"
  });
  read("prize","Whoever solves the puzzle gets a prize.",["Whoever solves the puzzle gets a prize."],0.85);
  say("prizeZh","谁解开谜题，谁就能得奖。光有开头的词，还没说清要解开什么。",["*Whoever solves the puzzle* gets a prize."],1.42);

  part("指物时也能作宾语");
  say("floor","排练结束，大家收拾桌上的材料。我们换个说法，把选择交给对方。",["排练室 · 手工材料"],1.14);
  read("take","Take whatever you need.",["Take whatever you need."],0.85);
  say("takeZh","你需要什么就拿什么。拿的对象是东西，后面一整段作拿的宾语。里面那个词又代表你需要的东西。",["Take *whatever you need*.::拿的对象"],1.52);
  say("free","可以换成任何你需要的东西。现在这段话已经包含了东西的意思。",["whatever you need","anything you need"],1.5);
  ask("check2","归还范围","takeZh","你借了三样东西，只有一样贴着标签。按这条规定，你该怎么做？",{
    "sentence":"Please return whatever you borrow.","pieces":["只还贴着标签的那件","把借的东西都归还","任选一件归还就行"],"answer":"把借的东西都归还","hint":"把借来的物品放在归还后面。原句有没有把范围缩小到其中一件？","gloss":"borrow 借入 · return 归还"
  });
  read("return","Please return whatever you borrow.",["Please return whatever you borrow."],0.85);
  say("end","借了什么都请还回来。先读大句子要一个什么位置，再看整段说的是人还是东西。",["Please return *whatever you borrow*.::归还的对象"],1.5);
}
