export function teachR03({part,say,read,ask}){
  const total="We have three bags.",position="Take the third bag.",date="Our picnic is on May third.";
  part("基数词和序数词");
  say("arrive","桌上有一排包。同学打来电话，先问咱们一共有几个包。你数一数。",["一共有几个包"],1.42);
  read("three",total);
  say("count","我们有三个包。这里的三说的是数量。英语里，用来回答有几个的，叫基数词。",["three bags"],1.18);
  say("one","同学接着请你帮忙拿包。你们约好从左往右数。听的时候，留意他说的包，是单数还是复数。",["从左往右数"],.65);
  read("third",position,[position],1.28);
  ask("choose","分清个数和位置","one","按他的话，你会怎么拿？",{
    sentence:position,pieces:["拿走三个包","只拿第三个包"],answer:"只拿第三个包",gloss:"take 拿 · bag 包",
    hint:"看看最后一个词。对方要的是一个包，还是好几个？",
    wordHints:{"拿走三个包":"如果要三个包，末尾会用复数 bags。再看他实际说了什么。"}
  });
  say("place","拿第三个包。刚才数的是整排，现在说的是其中一个的位置。表示排第几的，叫序数词。",["three bags","the third bag"],1.3);
  say("single","两种说法里都有三。说三个，包用复数。说从左数的第三个，就只拿一个包。这里加上定冠词，指出我们说的是哪一个。",["three bags","the third bag"],1.35);
  read("right",position,[position],1.25);

  part("序数词的构成和缩写");
  say("line","把包放回去。这次我们用英语，从左到右，给每个位置起个名字。",["从左往右数"],.56);
  read("first","First.",["first"],.65);
  read("second","Second.",["first","second"],.65);
  read("third","Third.",["first","second","third"],.84);
  say("three","第一，第二，第三。这三个词的写法得单独记。写成缩写时，在数字右边加上对应单词的最后两个字母。",["first · 1st","second · 2nd","third · 3rd"],1.54);
  say("more","第四个包也到了。大多数基数词变成序数词，可以在词尾加这两个字母。听听四和第四。",["four","fourth"],.78);
  read("four","Four.",["four"],.72);
  read("fourth","Fourth.",["four","fourth"],1.02);
  say("notice","你看，第四的缩写也用了最后两个字母。有些词加上这个结尾时，前面的拼写还要变，比如第五。",["four → fourth · 4th","five → fifth · 5th"],1.46);
  say("fifth","把五最后的两个字母换成一个 f，再加刚才的词尾。",["five → fifth"],1.36);
  read("fifthWord","Fifth.",["fifth · 5th"]);
  say("ticket","号码到了二十一，读成第二十一时，只把最后的一变成第一。缩写也跟第一用同样的结尾。",["twenty-one","twenty-first · 21st"],.75);
  read("twenty","Twenty-first.",["twenty-first · 21st"]);
  say("teens","不过，不能只看个位。末两位从十一到十三，缩写的结尾都和第四一样。看看十一和十三，再和下面一行比一比。",["11th · 12… · 13th","21st · 22nd · 23rd"],1.75);
  ask("row","选对序号的结尾","teens","票上写着第十二排。哪一种缩写合适？",{
   sentence:"the ___ row",gloss:"row 排",pieces:["12nd","12th","12st"],answer:"12th",
   hint:"先读整个数。十二和二十二，属于刚才表里的同一行吗？",wordHints:{"12nd":"2nd 和 22nd 都用 nd。12 要和 11、13 放在一起看。"}
  });
  read("twelfth","The twelfth row.");
  say("rowZh","第十二排。十二和十一、十三一样，用这个结尾。二十二才跟第二用一样的结尾。",["twelfth · 12th"],1.32);

  part("日期里的序数词");
  say("plan","朋友在日历上圈了一天。月份写在前面，后面的三，是说三天，还是说三号？听一遍。",["May 3"],.7);
  read("picnic",date,["May 3",date]);
  say("day","我们五月三号去野餐。三号就是这个月的第三天。日期上可以只写数字，读的时候，这里用序数词。",["May 3","May third"],1.32);
  say("howLong","要是说野餐前还有三天呢？这次我们数的是一共还有几天。",["three days"],.62);
  read("left","We have three days left.");
  say("days","还剩三天。说天数用基数词，指日历上那一天用序数词。这是月份在前的一种常见读法。",["three days","May third"],1.32);
  ask("date","读出日历上的日期","day","改到五月二号见面。沿用刚才的读法，二号用哪个序数词？",{
   sentence:"Let’s meet on May ___.",gloss:"May 2",pieces:["second","two","two days"],answer:"second",
   hint:"这是五月里的第几天？想一想刚才给三个包排的位置。",wordHints:{two:"这个词回答有几个。这里要说在五月排第几天。","two days":"这个说法表示两天。这里要说见面的日子。"}
  });
  read("meet","Let’s meet on May second.");
  say("meetZh","五月二号见。日历上的数字没加字母，也能读出第二的意思。",["May 2","May second"],1.35);

  part("数量、位置和日期的区别");
  say("prompt","最后自己说三个短语。三个包，第三个包，五月三号。先想一想，哪一个说的是数量？",["三个包","第三个包","五月三号"],5.56);
  read("count","Three bags.",["three bags"],.94);
  read("place","The third bag.",["three bags","the third bag"],1.05);
  read("date","May third.",["three bags","the third bag","May third"],1.15);
  say("sum","只有第一个说的是数量，用基数词。后两个都点出了一个位置，用序数词。下次读日期，想想那是这个月的第几天。",["three bags","the third bag","May third"],2.34);
}
