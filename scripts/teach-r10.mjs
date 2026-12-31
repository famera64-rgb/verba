export function teachR10({part,say,read,ask}){

  part("指令中的 both");
  say("pair","在工作坊里，你要挑笔画海报。桌上只有两支笔，一支蓝的，一支橙的。",["画海报"],.8);
  read("both","Take both pens.");
  say("bothZh","把两支笔都拿上。看，蓝的和橙的一起放进了笔袋。这里说的是两支，后面跟复数名词。",["Take both pens."],1.44);
  ask("pack","按指令装笔袋","both","现在笔放回了桌上。照这句指令，选好要装的笔，再确认。",{
    sentence:"Take both pens.",pieces:["一支","两支","一支也不拿"],answer:"两支",gloss:"take 拿 · pen 笔",hint:"想想笔袋里刚才装了几支。",wordHints:{"一支":"已经选了一支。指令里有没有把另一支也算上？","一支也不拿":"Take 是让你拿笔。再看 both，哪些笔要一起装进去？"}
  });
  say("packed","这样两种颜色都带上了。",["Take both pens."],1.31);

  part("either 与选择范围");
  read("either","Either is fine.",["两个笔袋，你想用哪个？","Either is fine."],1.15);
  say("eitherZh","这个词说的是，不管选哪一个都可以。",["两个笔袋，你想用哪个？","Either is fine."],1.5);
  ask("take","按新指令选笔","either","这次照新的指令装笔袋。你来挑。",{
    sentence:"Take either pen.",pieces:["两支","一支也不拿","一支"],answer:"一支",gloss:"take 拿 · pen 笔",
    hint:"拿笔和挑笔袋一样，有几种选法？最后要放进去几支？",
    wordHints:{"两支":"两支都装是 both。再想想，随你挑和全带上，意思一样吗？","一支也不拿":"Take 让你拿笔。两种颜色你都可以挑。"}
  });
  read("pen","Take either pen.");
  say("choice","任选一支笔。选蓝的可以，选橙的也可以。你只需要拿一支，所以这里的名词用单数。",["Take either pen."],1.38);
  read("fine","Either pen is fine.",["Either is fine.","Either pen is fine."]);
  say("fineZh","哪一支都行。",["Either is fine.","Either pen is fine."],1.63);

  part("neither 的作用范围");
  read("keys","Neither key fits.",["哪把钥匙能打开柜子？","Neither key fits."],1.05);
  say("neitherZh","两把钥匙都不合适。注意，这个词后面直接跟名词时，也用单数。",["Neither key fits."],1.45);
  ask("works","选出能用的笔","keys","照这句话，把能用的笔选出来。",{
    sentence:"Neither pen works.",pieces:["一支","两支","都不能用"],answer:"都不能用",gloss:"work 能用",
    hint:"想想刚才的两把钥匙。换成笔，句首的词管哪几支？",
    wordHints:{"一支":"你只排除了一支。Neither 有没有给另一支留例外？","两支":"你选了两支能用的。再看看句首，这句话有没有否定的意思？"}
  });
  read("neither","Neither pen works.");
  say("test","你先在纸上试了试。蓝笔没写出字，再试橙笔，也没写出来。",["Neither pen works."],.61);
  say("zero","能用的一支也没有。英文里，否定的意思已经在开头了，后面的动词不用再加否定。",["Neither pen works."],1.25);

  part("两者之间的三种范围");
  say("sum","范围是两个，先想清楚要表达什么。两个都包括，后面直接接复数名词。任选其一，或者两者都不，这两个词后面直接接可数名词，都用单数。",["both pens","either pen","neither pen"],2.3);
}
