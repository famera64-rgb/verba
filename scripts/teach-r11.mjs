export function teachR11({part,say,read,ask}){

  part("再来一个与剩下的那一个");
  say("shop","海报印好了。老师在分装信封，你手里已经有一枚贴纸，想再要一枚。",["再要一枚"],.7);
  read("another","Can I have another sticker?");
  say("extra","能再给我一枚贴纸吗？没指定哪一枚，再来一个就行。后面直接跟单数可数名词。",["Can I have another sticker?"],1.16);
  say("pair","换一个条件。桌上总共两枚贴纸。你已经拿了一枚，现在只剩下哪一枚，大家都看得见。",["桌上原来有两枚"],1.17);
  read("other","Take the other sticker.");
  say("lastOne","把另一枚贴纸拿走。说的就是两枚里剩下的那一枚。前面多了一个表示特指的词。",["Take the other sticker."],1.24);
  ask("bag","确认剩下哪一个","other","一共两个袋子，我拿了一个。请你明确说出剩下的那个。",{
    sentence:"Take ___ bag.",pieces:["another","the other","others"],answer:"the other",gloss:"bag 袋子",hint:"袋子一共几个？哪一个还没拿，是不是已经确定了？",
    wordHints:{another:"这能说再拿一个。这里要明确点出两者中剩下的那一个。",others:"这个形式能单独代替多个东西。这里后面还说出了袋子。"}
  });
  read("take","Take the other bag.");
  say("takeZh","拿另一个袋子。两者里剩哪一个已经确定，这就是这句话的用意。",["Take the other bag."],1.1);

  part("the others 的指代范围");
  say("four","换到另一张桌子。这一组有四枚贴纸。我拿走第一枚，留下来的就不止一枚了。",["四枚贴纸"],.72);
  read("rest","Take the other stickers.");
  say("restZh","把其余的贴纸拿走。现在名词要用复数。大家都知道是贴纸，后面这个名词可以省下来。",["Take the other stickers."],1.25);
  read("short","Take the others.");
  say("shortZh","把其余的都拿走。听，替代这一组的词，末尾带上了复数的标记。前面表示特指的词保留着。",["Take the other stickers.","Take the others."],1.3);
  say("next","还是这四枚贴纸。刚才拿走一枚，现在我又拿走了第三枚。",["四枚贴纸"],1.06);
  ask("pick","按指令挑贴纸","next","轮到你了。照这句指令选好贴纸，再确认。",{
    sentence:"Take the others.",pieces:["只选一枚","其余两枚"],answer:"其余两枚",gloss:"take 拿走",
    hint:"先找已经拿走的。剩下的里面，有哪一枚可以漏掉吗？",
    wordHints:{"只选一枚":"这枚选对了。还有贴纸留在桌上吗？"}
  });
  say("clear","你拿的是第二枚和第四枚。拿走的变了，剩下的也跟着变。这句话始终指的是这一组里剩下的全部。",["Take the others."],1.31);

  part("other 和 others 的用法");
  say("books","你逛到书摊，只想问问有没有别的书。这里没有列出一个固定的总数。",["还有别的书吗？"],.66);
  read("more","Do you have other books?");
  say("moreZh","还有别的书吗？后面跟着书这个复数名词，前面表示别的那个词，不要再加复数词尾。",["Do you have other books?"],1.23);
  read("some","Some books are new.",["Some books are new."],.48);
  read("others","Others are old.",["Some books are new.","Others are old."],1.11);
  say("few","有些书是新的，另一些是旧的。第二句没重复书，就用带复数词尾的形式。这里只说另一些，没有明确说剩下的全部。",["Some books are new.","Others are old."],1.37);
  ask("people","看名词是否保留","more","图书馆里，有人在读书，另一些人在画画。把第二句补完整。",{
    sentence:"Some people read.\n___ people draw.",pieces:["Others","Another","Other"],answer:"Other",gloss:"read 阅读 · draw 画画",
    hint:"看看空格后面，表示人的名词还在吗？",
    wordHints:{Others:"这个词自己就能代表另一些人。再看空格后面还写了什么。",Another:"这里要说的是另一些人。看看后面的名词是单数还是复数。"}
  });
  read("draw","Other people draw.",["Some people read.","Other people draw."]);
  say("drawZh","另一些人在画画。这里还保留着人这个名词，前面就不用加复数词尾。省掉名词，才用刚才那个能独立表示另一些人的词。",["Other people draw.","Others draw."],1.48);

  part("从范围和数量判断所指");
  say("sum","再要一个，和指定剩下的那一个，要分开。说别的几个，先看后面还接不接名词。不接名词，代指多个，词尾要有复数标记。明确指一组中剩下的全部，再把前面表示特指的词加回来。",["another","the other","other books","others","the others"],2.27);
}
