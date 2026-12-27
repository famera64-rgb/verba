// [complete subject], *head noun*, ~temporary focus~, {temporarily folded detail}.
const say=(id,text,lines,gap=.8)=>({id,text,lines,gap,voice:"Cherry"});
const en=(id,text,translation,lines=[text],gap=1.6)=>({id,text,translation,lines,gap,voice:"Jennifer"});
const boy="The boy is reading.",windowBoy="The boy by the window is reading.";
const framed="[The boy by the window] is reading.",core="[The *boy* by the window] is reading.";
const cat="The cat under the chair is sleeping.",catFrame="[The cat under the chair] is sleeping.";
const catCore="[The *cat* under the chair] is sleeping.";
const dog="The dog by the door is sleeping.",dogFrame="[The dog by the door] is sleeping.";
const books=["The book on the desk is blue.","The book is on the desk."];
const contrast=["[The book ~on the desk~] is blue.","[The book] is ~on the desk~."];
const bag="The bag is under the chair.",key="The key to these rooms is missing.";
const keyCore="[The *key* to these rooms] is missing.";
const walls="The color of the walls is white.",wallFrame="[The color of the walls] is white.";
const summary=[catCore,keyCore,"[The *book*] is on the desk."];
export const chapters=[
 [
  say("start","今天，我们从一个男孩说起。听听他在做什么。",["boy · 男孩"]),
  en("boy",boy,"那个男孩正在看书。"),
  say("who","谁在看书？是那个男孩。",[boy],1),
  say("subject","这句话说的是这个男孩。这里的这两个词，合起来就是句子的主语。",["[The boy] is reading.","The boy · 主语"],2),
  say("add","现在，多说一点。看看句子里多了什么。",[boy]),
  en("window",windowBoy,"靠窗的那个男孩正在看书。",[boy,windowBoy]),
  say("place","多出来的这几个词，意思是在窗边。",[boy,"The boy ~by the window~ is reading.","by the window · 在窗边"],2),
  say("wonder","男孩还是那个男孩。句子变长了，主语也跟着变长了吗？我们一起来看看。",[boy,windowBoy],2)
 ],
 [
  say("room","想象一下，教室里有几个男孩。一个在门口，一个在窗边。",["男孩　·　门口","男孩　·　窗边"]),
  say("which","我只说那个男孩，你可能不知道我指的是哪一个。",["The boy","那个男孩"]),
  say("detail","加上这一部分，就知道我指的是靠窗的那个男孩。",["The boy ~by the window~","靠窗的那个男孩"],1.5),
  say("whole","所以在这句话里，从开头一直到 window，这一整组词一起作主语。我们把它叫作完整主语。",[framed,"完整主语 · 靠窗的那个男孩"],2),
  say("article","注意看开头的第一个词。这里，the boy 两个词合起来，表示那个男孩。圈完整主语的时候，开头这个词也要一起圈进去。",["[~The~ boy by the window] is reading.","The boy · 那个男孩"],2),
  say("nouns","再看这组词。表示人或事物名称的词，叫名词。这里就有两个名词。",["[The ~boy~ by the ~window~] is reading."]),
  say("names","boy 是男孩，window 是窗户。",["[The ~boy~ by the ~window~] is reading.","boy · 男孩　　 window · 窗户"],1),
  say("head","正在看书的当然是男孩。窗户只是在帮我们认出，是哪一个男孩。",[core]),
  say("headName","这一整组词指的是男孩，所以核心的名词是 boy。我们叫它中心词。",[core,"中心词 · boy"],2),
  say("fold","我们暂时把说明位置的部分收起来，看看还剩下什么。",["The boy ~by the window~ is reading."],1),
  say("short","仍然是男孩在看书。可是，光看这句，就不知道他在窗边了。",["The boy {by the window} is reading."],2),
  say("restore","把它放回去。刚才收起来的词，在原句里仍然属于主语。",[framed],1.5),
  say("both","找完整主语，找的是这一整组词。找中心词，只找里面最核心的名词。",[core,"完整主语 · The boy by the window","中心词 · boy"],3),
  en("small","The small boy by the window is reading.","靠窗的那个小男孩正在看书。"),
  say("smallHead","small 表示小。加了这个词，想一想，中心词会跟着变吗？",["The small boy by the window is reading.","small · 小的"],3.5),
  say("still","还是 boy。前面的 small 说明男孩的个头，后面的几个词说明他的位置。它们都在完整主语里。",["[The small *boy* by the window] is reading."],2.5)
 ],
 [
  en("cat",cat,"椅子下面的那只猫正在睡觉。"),
  say("model","椅子下面的那只猫正在睡觉。来，跟着老师一步一步找。",[cat,"under the chair · 在椅子下面"]),
  say("catWho","我先想，什么正在睡觉？是一只猫。",["The *cat* under the chair is sleeping."],1),
  say("catWhich","是哪一只呢？是椅子下面的那只。这里还在说明是哪只猫。",["The cat ~under the chair~ is sleeping."],1.5),
  say("catAction","接着往后读。这两个词合起来，表示正在睡觉。到这里，才开始讲它正在做什么。",["The cat under the chair ~is sleeping~.","is sleeping · 正在睡觉"],1.6),
  say("catEnd","所以，完整主语从第一个词开始，到 chair 结束。",[catFrame],2),
  say("catHead","再从里面找中心词。说的是猫，中心词就是 cat。",[catCore],2),
  say("noBe","如果句子里没有 is 呢？再听一句，还是刚才靠窗的男孩。",[windowBoy],1),
  en("music","The boy by the window likes music.","靠窗的那个男孩喜欢音乐。"),
  say("likes","谁喜欢音乐？是男孩。哪一个男孩？是靠窗的那个男孩。",["The boy ~by the window~ likes music."],1.4),
  say("musicEnd","读到 likes music，才开始说他喜欢什么。所以，主语到 window 结束。",["[The boy by the window] ~likes music~.","likes music · 喜欢音乐"],2),
  say("sameHead","你看，没有 is 也能找到完整主语。说的是男孩，中心词还是 boy。",["[The *boy* by the window] likes music."],2),
  say("operate","再看小猫这句。看老师怎么圈出完整主语。我先点主语的第一个词。",["~The~ cat under the chair is sleeping."],1),
  say("endpoint","再点这组词的末尾，chair。",["~The~ cat under the ~chair~ is sleeping."],1),
  say("select","两个词之间的部分，也会一起选中。",[catFrame],1.5),
  en("dog",dog,"门边的那只狗正在睡觉。"),
  say("door","门边的那只狗正在睡觉。",[dog,"by the door · 在门边"]),
  say("pickDog","请圈出完整主语。先点第一个词，再点最后一个词。",[dog],1.9),
  say("dogRange","从开头到 door，这一整组词都在说门边的那只狗。",[dogFrame],1.4),
  say("pickHead","现在，请在刚才圈出的范围里，点一下中心词。",[dogFrame],1.9),
  say("dogHead","中心词是 dog。门是用来说明位置的，睡觉的是狗。",["[The *dog* by the door] is sleeping."],2)
 ],
 [
  en("blue",books[0],"书桌上的那本书是蓝色的。"),
  say("desk","书桌上的那本书是蓝色的。这里的这几个词，告诉我们是哪本书。",[contrast[0],"on the desk · 在书桌上"],1),
  say("blueEnd","所以，一直到 desk 都属于主语。后面才开始说它是什么颜色。",["[The book on the desk] ~is blue~."],2),
  en("location",books[1],"那本书在书桌上。",books),
  say("compare","这两句话里，都有表示在书桌上的这几个词。想一想，第二句里，它们还属于主语吗？",books,4.5),
  say("first","第一句，书桌上的那本书。这部分帮我们认出是哪本书。",[contrast[0],books[1]],2),
  say("second","第二句，那本书在书桌上。说完那本书，就开始介绍它在哪里了。",contrast,2),
  say("difference","所以，第二句的完整主语只有开头两个词。",["[The book on the desk] is blue.","[The book] is on the desk."],2.5),
  en("bag",bag,"那个包在椅子下面。"),
  say("where","那个包在椅子下面。",[bag]),
  say("pickBag","请在句子里圈出完整主语。",[bag],1.9),
  say("bagRange","主语到 bag 结束。后面是在说这个包在哪里。",["[The bag] is under the chair."],2)
 ],
 [
  en("key",key,"这些房间的钥匙不见了。"),
  say("lost","这些房间的钥匙不见了。这里的 key 是钥匙，rooms 是房间。",[key,"key · 钥匙　 rooms · 房间","is missing · 不见了"],1.5),
  say("state","这次说的是一种情况。即使没有人做动作，我们也能找到主语。想一想，什么不见了？",[key],3.5),
  say("keyHead","不见的是钥匙。后面这几个词，告诉我们它能开哪些房间。",["The key ~to these rooms~ is missing."],1.5),
  say("nearest","所以，主语到 rooms 结束。虽然 rooms 离后面的 is 更近，中心词却是 key。",[keyCore],2.5),
  en("walls",walls,"墙壁的颜色是白色的。"),
  say("words","墙壁的颜色是白色的。color 是颜色，of the walls 表示墙壁的。合起来，就是墙壁的颜色。",[walls,"color · 颜色　 walls · 墙壁","of the walls · 墙壁的"],2),
  say("pickWalls","这次分两步。请先圈出完整主语。",[walls],1.9),
  say("wallRange","墙壁的颜色，这一整组词一起作主语。",[wallFrame],1),
  say("pickColor","请在圈出的主语里，点一下中心词。",[wallFrame],1.9),
  say("color","这里说的是墙壁的颜色，所以中心词是 color。",["[The *color* of the walls] is white."],1.5),
  say("ofDetail","如果还拿不准，试着把表示墙壁的这几个词，暂时收起来。",["The color ~of the walls~ is white."],1),
  say("ofFold","看，留下的是颜色。光看这句，就不知道是什么东西的颜色了。",["The color {of the walls} is white."],2),
  say("ofRestore","把它放回去。墙壁的颜色，整个主语到 walls 结束，里面的中心词是 color。",["[The *color* of the walls] is white."],2.5)
 ],
 [
  say("recall","最后，一起回想一下。这里不用点击，在心里想一想就好。",[cat]),
  say("end","这句话的完整主语，到哪个词结束？",[cat],4),
  say("chair","到 chair 结束。椅子下面的那只猫，这一整组词都是主语。",[catFrame],2),
  say("think","那里面的中心词是哪一个呢？",[catFrame],3),
  say("check","是 cat。睡觉的是猫，椅子下面只是说明是哪一只猫。",[catCore],2),
  say("two","再看看这两句。表示在书桌上的这几个词，在哪一句里属于主语呢？",books,5.5),
  say("whichBook","第一句。这里说明的是哪一本书。",[contrast[0],books[1]],2),
  say("whereBook","第二句里，这几个词在告诉我们书在哪里。",contrast,3),
  say("method","读这样的句子，先想，说的是谁，或者是什么。比如，正在睡觉的是椅子下面的那只猫。",summary.slice(0,1),1.5),
  say("summaryKey","再看，哪些词也属于完整主语。这里说的是这些房间的钥匙。里面有两个名词，中心词是 key。",summary.slice(0,2),1.8),
  say("last","还要看，从哪里开始介绍它的动作或情况。这一句说完那本书，就开始讲它在哪里了。",summary,3.5),
  say("practice","接下来，换几个新的句子，试试你能不能自己找出来。",summary,1)
 ]
];
export const solutions=[
 ["The girl by the window is reading.","靠窗的那个女孩正在看书。窗边这个位置说明是哪一个女孩，所以主语一直到 window 结束。"],
 ["The small dog under the table is sleeping.","桌子下面的那只小狗正在睡觉。small 说明狗的大小，under the table 说明它的位置。睡觉的是狗，中心词是 dog。"],
 ["The cat is by the window.","那只猫在窗边。这里是在说猫在哪里，所以完整主语到 cat 结束。"],
 ["The price of the apples is high.","苹果的价格很高。这里说的是苹果的价格，中心词是 price。"],
 ["The boys by the door like music.","门边的那些男孩喜欢音乐。门边说明是哪些男孩，读到 like music 才开始说他们喜欢什么。完整主语到 door 结束，中心词是 boys。"]
].map(([text,note],i)=>[say("note"+i,note,[]),en("model"+i,text,"")]);
export const subjectTakes=[...chapters,...solutions].flat().map(t=>({...t,text:t.id==="walls"?"The COLOR of the walls is white.":t.text,file:"B01-"+t.id+".mp3"}));
