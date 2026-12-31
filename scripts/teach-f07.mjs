export function teachF07({part,say,read,ask}){
  part("保留动词的搭配");
  say("intro","图书馆请你把口头留言写成邮件。先把刚才谈话的对象找回来。",["志愿者 · 给馆员回信"],1.14);
  read("base","I spoke to a librarian.",["I spoke to a librarian."],0.85);
  say("to","我和一位图书管理员说过话。表示跟谁说话，动词后面还有一个很轻的小词。",["I spoke *to* a librarian."],1.33);
  read("person","The librarian I spoke to was helpful.",["The librarian I spoke to was helpful."],0.85);
  say("short","跟我谈过话的那位管理员很热心。把管理员放到前面，后面那个介词仍留在原地。",["The librarian I spoke *to* was helpful."],1.55);
  read("who","The librarian who I spoke to was helpful.",["The librarian who I spoke to was helpful."],0.85);
  say("basic","在这种用来确定是哪位管理员的说法中，关系词是介词的宾语。介词留在后面时，口语里能加上这个关系词，也可以省去。",["the librarian *who* I spoke to","the librarian I spoke to"],1.53);

  part("介词和关系代词一起前移");
  say("letter","现在试试另一种更正式的写法。把刚才那个介词带到从句开头，紧接着把人补出来。",["the librarian I spoke *to*"],1.39);
  read("formal","The librarian to whom I spoke was helpful.",["The librarian to whom I spoke was helpful."],0.85);
  say("front","意思没变。介词放在前面，指人时，正式写法用后面这个宾格，不能让介词自己站在这里。",["the librarian *to whom* I spoke"],1.55);
  say("change","两种都能用。决定介词用哪一个的，还是原来的说法。",["the librarian I spoke *to*","the librarian *to whom* I spoke"],1.64);
  ask("check1","写成回信","front","回信里要说曾经一起工作的同事。按介词前置的写法，空里填哪一组？",{
    "sentence":"The colleague ___ I worked has retired.","pieces":["to whom","with that","with whom"],"answer":"with whom","hint":"先还原成和这位同事一起工作。看看搭配中的介词，再看后面指人。","gloss":"work with 和…共事 · colleague 同事 · retire 退休"
  });
  read("reply","The colleague with whom I worked has retired.",["The colleague with whom I worked has retired."],0.85);
  say("worked","和我共事的那位同事已经退休了。这回搭配换了，介词跟着换，后面还是指人的宾格。",["The colleague *with whom* I worked has retired."],1.56);

  part("前面指物的情况");
  say("seat","如果谈的对象是一把椅子呢？先读椅子和动作的关系。",["阅览室 · 一把椅子"],1.14);
  read("sat","I sat on the chair.",["I sat on the chair."],0.85);
  say("chair","我坐在椅子上。和刚才一样，保留表示在上面的介词。指物时，介词后面换用指物的关系代词。",["I sat *on* the chair."],1.47);
  read("thing","The chair on which I sat was broken.",["The chair on which I sat was broken."],0.85);
  say("read","我坐的那把椅子坏了。也可以把介词留到后面。两种顺序里，坐在上面的关系都还在。",["the chair *on which* I sat","the chair I sat *on*"],1.62);
}
