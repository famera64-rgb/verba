export function teachG02({part,say,read,ask}){
  part("用不定式说清决定");
  say("trip","乐队排练结束，两个人在商量怎么回家。你只听到同事说，我们决定了。你大概还想听下去。",["We decided.::作了决定"],1.14);
  read("full","We decided to leave early.",["We decided to leave early."],0.85);
  say("fullZh","我们决定早点走。前面说作了决定，后面补上决定做什么。合起来，你才知道这项决定的内容。",["We decided *to leave early*."],1.56);
  say("tense","这里有两个动作。要知道决定是什么时候作的，先看前一个动词。它用过去式，后面的不定式里还是原形。",["We decide*d* to leave early."],1.57);
  read("now","We plan to leave early.",["We plan to leave early."],0.85);
  say("nowZh","我们打算早点走。前面换成现在的计划，后面准备做的事没变。这类跟在动词后补充内容的结构，叫动词补足语。",["We *plan* to leave early."],1.58);
  ask("check1","读行程","fullZh","负责订票的同伴说了这句话。圈出决定的具体内容，包括出发时间。",{
    "sentence":"We decided to take the first train tomorrow.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@2-7","hint":"先留下我们作了决定。后面从小词开始，把乘什么车、哪天乘都带上。","gloss":"take the first train 乘首班车 · tomorrow 明天"
  });
  read("train","We decided to take the first train tomorrow.",["We decided to take the first train tomorrow."],0.85);
  say("trainZh","我们决定明天坐首班车。明天说的是乘车时间，作决定却已经发生了。",["We *decided* to take the first train tomorrow."],1.5);

  part("主语同时负责后面的动作");
  say("plans","再看看分工表。不要急着把两个动作都算给写表的人。",["演出前 · 两份计划"],1.14);
  read("jo","Jo plans to print the tickets.",["Jo plans to print the tickets."],0.85);
  say("joZh","乔打算把票打印出来。谁打算？乔。谁准备打印？还是乔。这里只写了一次人名。",["*Jo* plans to print the tickets."],1.55);
  read("ben","Ben hopes to help Jo.",["Ben hopes to help Jo."],0.85);
  say("benZh","本希望能帮乔。这次做出帮助动作的人是本，乔是接受帮助的人。这两类说法里，先看谁有计划或愿望。",["*Ben* hopes to help Jo."],1.55);
  ask("check2","认领任务","benZh","两位同学把计划写在一起。谁准备在门口接待来宾？",{
    "sentence":"Sam hopes to meet the guests. Mia plans to call Sam.","pieces":["米娅","来宾","萨姆"],"answer":"萨姆","hint":"把见面和打电话分成两行。米娅计划做的是哪一个动作？","gloss":"meet 迎接 · guest 来宾 · call 打电话"
  });
  read("sam","Sam hopes to meet the guests. Mia plans to call Sam.",["Sam hopes to meet the guests. Mia plans to call Sam."],0.85);
  say("samZh","萨姆希望去迎接来宾。米娅打算给萨姆打电话。接待是萨姆的愿望，这里还看不出最后是否由他接待。",["*Sam* hopes to meet the guests. Mia plans to call Sam."],1.48);

  part("决定和实现要分开");
  say("did","还有一条出行记录，后半句听起来会不会和开头矛盾呢？",["出行记录 · 清晨"],1.14);
  read("miss","We decided to take the first train, but we missed it.",["We decided to take the first train, but we missed it."],0.85);
  say("missZh","我们决定坐首班车，可是没赶上。前面的决定确实作了，坐车这个打算却没实现。",["We decided to take the first train, but *we missed it*."],1.56);
  say("rule","看计划、决定和愿望时，把打算做的事读清楚。要想标成已完成，还得有行动的证据。",["decide to do　　plan to do　　hope to do"],1.6);
}
