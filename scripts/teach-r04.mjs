export function teachR04({part,say,read,ask}){
  const quarter="One quarter of the cake is left.",three="We ate three quarters of the cake.";
  part("分数的读法");
  say("cake","还记得怎么说第四吗？现在要分蛋糕了。我们把一块蛋糕平均分成四份。大家吃掉三份，盘子里还剩多少？",["一块蛋糕"],1.3);
  read("quarter",quarter);
  say("meaning","还剩四分之一。中文先说分成几份，英语先说有几份。所以先读一，再读表示四分之一的这个词。",["1/4","one quarter"],1.44);
  read("one","One quarter.",["1/4","one quarter"]);
  say("away","再看刚才吃掉的。还是四等份，这次说其中的三份。听听后面这个词怎么变。",["3/4"],.68);
  read("three",three);
  say("plural","我们吃掉了四分之三的蛋糕。三份，超过一份，后面表示份的词就用复数。",["one quarter","three quarters"],1.3);
  say("usual","换一块蛋糕，平均分成三份。每一份就是三分之一。还记得排第三的那个词吗？",["1/3"],.7);
  read("third","One third.",["1/3","one third"]);
  say("use","许多分数都可以这样读。上面的分子，用基数词。下面的分母，用序数词。读到两份、三份，别忘了复数。",["1/3","one third"],1.38);
  ask("thirds","读出三份里的两份","use","三等份，拿走两份。英语怎么读这个分数？",{
    sentence:"2/3",pieces:["two third","three thirds","two thirds"],answer:"two thirds",hint:"先说拿走了几份，再看表示三等份的词。现在需要复数吗？",
    wordHints:{"two third":"先读二对了。两份，后面的词也要变复数。","three thirds":"先看上面那个数。要说的是两份。"}
  });
  read("two","Two thirds.",["2/3","two thirds"]);
  say("twoZh","三分之二。先说二，再把表示三分之一的词变成复数。",["2/3","two thirds"],1.18);
  say("half","还有一个很常用的说法。分成相等的两份，取其中一份，就是一半。",["1/2"],.6);
  read("halfWord","One half.",["1/2","one half"]);
  say("learn","一半和四分之一，都有自己常用的词。可以和刚才的三分之一，放在一起记。",["one half","one third","one quarter"],1.5);

  part("小数和百分数");
  say("same","回到盘子里剩的那一块。不再切了。把它占整个蛋糕的比例，写成小数，听听小数点后面怎么读。",["1/4","0.25"],.65);
  read("decimal","Zero point two five.",["0.25","zero point two five"]);
  say("digits","零点二五。先读零，再读小数点。小数点后的两个数字，要一个一个读，先二，再五。",["0.25","zero point two five"],1.28);
  say("share","假如把整块看成一百份，刚才这一块就占二十五份。现在我们说百分之二十五。",["0.25","25%"],.68);
  read("percent","Twenty-five percent.",["25%","twenty-five percent"]);
  say("read","这里要把二十五作为一个数读出来，表示百分比的词放在后面。同一块蛋糕，三种说法，说的比例一样。",["1/4","0.25","25%"],1.45);
  ask("readIt","分清小数和百分数","digits","换成这个小数。按刚才的方法，小数点后面怎么读？",{
    sentence:"0.35",pieces:["three five","thirty-five","five three"],answer:"three five",
    hint:"从小数点右边开始，按顺序读出每一位。",wordHints:{"thirty-five":"这样连起来是三十五。小数点后面，要分开读。","five three":"分开读对了。先读紧贴小数点的那一位。"}
  });
  read("new","Zero point three five.",["0.35","zero point three five"]);
  say("check","零点三五。改写成百分数，同样的两个数字，这次连起来读。",["0.35","35%"],.76);
  read("newPercent","Thirty-five percent.",["35%","thirty-five percent"]);
  say("percentZh","百分之三十五。听到末尾这个词，就知道说的是百分数。",["35%","thirty-five percent"],1.12);

  part("比例所指的整体");
  say("basket","再看两篮苹果。一篮八个，一篮十二个。每篮都拿出四分之一，拿出来的一样多吗？",["8 个","12 个"],1.5);
  read("eight","One quarter of the eight apples.",["one quarter of the eight apples"]);
  say("eightZh","八个苹果的四分之一。要知道这是谁的四分之一，顺着这个小词，往后看。这里的整体是八个苹果。",["one quarter of the eight apples"],1.32);
  say("show","八个苹果，平均分成四组，一组是两个。换到第二篮，听听哪里变了。",["8 个","12 个"],.65);
  read("twelve","One quarter of the twelve apples.",["one quarter of the twelve apples"]);
  say("diff","十二个苹果的四分之一。这次一组有三个。分数没有变，后面说的整体变了，实际个数也跟着变了。",["one quarter of the eight apples","one quarter of the twelve apples"],1.58);
  const goods="We sold 50% of the drinks and 20% of the cakes.";
  ask("whole","找出百分数指的整体","eightZh","小卖部在盘点。哪一种商品卖掉了百分之五十？点出商品名。",{
    sentence:goods,selection:{breakBefore:6,linkFrom:2},answer:"@5",gloss:"sold 卖掉 · drinks 饮料 · cakes 蛋糕",
    hint:"先找到百分之五十。顺着它后面的 of 读到第一个商品名。",
    wordHints:{"@10":"蛋糕前也有一个百分数。它是百分之几？","@2":"比例找对了。它说的是哪一种商品？","@7":"还有另一组百分数。你要找的是哪一种商品卖掉了一半。"}
  });
  read("sold","We sold fifty percent of the drinks and twenty percent of the cakes.",[goods]);
  say("soldZh","饮料卖掉了一半，蛋糕卖掉了百分之二十。每个百分数都有自己的范围。只知道比例，还不能确定卖了几瓶饮料。",[goods],1.45);

  part("同一比例的三种表达");
  say("prompt","最后，请你自己把这三个数读一遍。想想每种说法，要先读什么。",["1/4","0.25","25%"],5.26);
  read("fraction","One quarter.",["1/4","one quarter"],1.08);
  read("decimal","Zero point two five.",["0.25","zero point two five"],1.08);
  read("percent","Twenty-five percent.",["25%","twenty-five percent"],1.12);
  say("sum","分数先读分子，小数点后逐位读，百分数先读数字，再读百分号。听懂了比例，别忘了问一句，这个比例，说的是哪个整体的一部分？",["1/4","0.25","25%","25% of the drinks"],2.32);
}
