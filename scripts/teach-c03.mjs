export function teachC03({part,say,read,ask}){
  const bag="I picked up a bag.",heavy="The bag was heavy.",door="Could you close the door?";
  const dogs="Dogs need exercise.",park="The dogs in our garden are asleep.";
  part("再次提到同一对象");
  say("counter","还记得结账时要的袋子吗？现在，店员把几个袋子放在你面前。你拿起了一个。",["收银台上"],.56);
  read("bag",bag);
  say("one","我拿起了一个袋子。刚开始讲这件事，听的人还不知道我拿的是哪一个。接着往下听。",[bag],.74);
  read("heavy",heavy,[bag,heavy]);
  say("identify","那个袋子很重。你一下就明白，我接着说的是刚拿起来的那一个。英语里，袋子前面的小词也跟着变了。",[bag,heavy],1.15);
  say("the","后一句用的是定冠词。它提醒听的人，你可以认出我说的是哪一个。",[bag,heavy],1.23);
  ask("ticket","接着说刚买到的东西","heavy","朋友买了一张车票。接着说，刚买的那张票很贵。用哪个词？",{
    sentence:"I bought a ticket.\n___ ticket was expensive.",pieces:["A","The"],answer:"The",gloss:"ticket 票 · expensive 贵的",
    hint:"听的人能不能从上一句知道，你说的是刚买的哪张票？"
  });
  read("ticketLine","I bought a ticket. The ticket was expensive.",["I bought a ticket.","The ticket was expensive."]);
  say("ticketZh","我买了张票。那张票很贵。前一句引出一张票，后一句接着说它。",["I bought a ticket.","The ticket was expensive."],1.28);

  part("共同情境里的定冠词");
  say("room","换个地方。你和朋友都在一个只有一扇门的小房间里。风有点大，你们还没说过那扇门。",["有点冷"],.68);
  read("door",door);
  say("shared","能把门关上吗？明明是第一次说到门，为什么也能用定冠词？", [door],1.75);
  say("answer","因为你们都看得见，房间里就这一扇。能不能认出来，比这是第几次提到更重要。",[door],1.19);
  ask("window","第一次提到也能认出吗","door","教室里只有一扇窗。你和同学都在里面，请他把窗户打开。选哪一句？",{
    sentence:"Please open a window.\nPlease open the window.",pieces:["Please open a window.","Please open the window."],answer:"Please open the window.",
    hint:"你们面对的是同一扇窗。需要让他从好几扇里随便选一扇吗？"
  });
  read("windowLine","Please open the window.");
  say("windowZh","请打开窗户。只要对方知道是哪一扇，就可以这样说。如果有好几扇，随便开一扇也行，就可以换个说法。",["Please open the window."],.63);
  read("any","Please open a window.",["Please open the window.","Please open a window."]);
  say("anyZh","请随便开一扇窗。房间里的情况不一样，想表达的意思也就变了。",["Please open the window.","Please open a window."],1.35);

  part("泛指和特指的区别");
  say("garden","说到院子里那几只狗，和说狗这种动物，也有这样的区别。先听一句。",["院子里的狗"],.58);
  read("park",park);
  say("group","我们院子里的那几只狗睡着了。朋友知道你在说哪一群，所以复数名词前也能用定冠词。",[park],1.1);
  say("all","把地点拿走。现在我们谈的是养狗的一般常识。",["狗这种动物"],.64);
  read("dogs",dogs);
  say("zero","狗需要运动。说狗这一类，可以直接用复数。这里名词前没有冠词，也叫零冠词。",[dogs],1.27);
  say("water","再看水。说水这种东西，通常也不用加冠词。",["Water is important."],.54);
  read("general","Water is important.");
  say("waterZh","水很重要。要是只说你我面前这杯里的水呢？",["Water is important."],1.12);
  ask("cup","说眼前的这一份","water","你要说这杯里的水很凉。把句子开头补完整。",{
    sentence:"___ in this glass is cold.",pieces:["A water","The water","Waters"],answer:"The water",
    gloss:"glass 杯子 · cold 凉的",hint:"这次不是点一份饮料。说的是哪一杯里的水，对方能确定吗？"
  });
  read("cupLine","The water in this glass is cold.");
  say("specific","这杯里的水很凉。水这个词没有变成可数名词。加上定冠词，是因为我们都知道在说哪一份水。",["Water is important.","The water in this glass is cold."],1.32);
  part("用单数代表一类");
  say("single","回到狗需要运动这件事。英语里，还可以拿一只普通的狗来代表这一类。", [dogs],.86);
  read("typical","A dog needs exercise.",[dogs,"A dog needs exercise."]);
  say("generic","一只狗需要运动。这也是在说一般规律。单数前有不定冠词，一样能说一类。",[dogs,"A dog needs exercise."],1.22);

  const sleep="A child needs sleep.",wait="A child is waiting outside.",children=[sleep,wait];
  say("pair","再听两句。开头一样，可说的是同一种情况吗？",["同样的开头"],.72);
  read("child",sleep);
  read("waiting",wait,children,1.18);
  ask("class","说一类还是说一个","pair","哪一句说的是孩子们普遍的需要？",{
    sentence:children.join("\n"),pieces:["第一句","第二句"],answer:"第一句",gloss:"sleep 睡眠 · wait 等候 · outside 在外面",
    hint:"想一想，哪一句像是在讲常识？",wordHints:{"第二句":"外面等着的，是眼前的一个孩子，还是所有孩子？"}
  });
  say("contrast","外面有个孩子在等。第二句说的是眼前的一个孩子。",children,1.12);
  say("classZh","第一句，孩子需要睡眠。这里用一个孩子代表这一类。换成复数，意思也一样。",[sleep,"Children need sleep."],1.26);

  part("从听者的角度选冠词");
  say("prompt","回想一下。先说你拿起了一个袋子，再说那个袋子很重。把两句话连起来说说看。",["I picked up ___ bag.","___ bag was heavy."],5.64);
  read("pick",bag);
  read("weight",heavy,[bag,heavy]);
  say("sum","我拿起了一个袋子。那个袋子很重。先想，听的人能认出是哪一个吗？能认出来，就可以用定冠词。要说一类，常用复数或者不可数名词，前面不加冠词。",[bag,heavy,dogs],2.28);
}
