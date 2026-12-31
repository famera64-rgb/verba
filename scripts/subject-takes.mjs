// [complete subject], *head noun*, ~temporary focus~, {temporarily dimmed detail}.
const say=(id,text,lines,gap=.8)=>({id,text,lines,gap,voice:"Cherry"});
const en=(id,text,translation,lines=[text],gap=1.6)=>({id,text,translation,lines,gap,voice:"Jennifer"});
const boy="The boy is reading.",windowBoy="The boy by the window is reading.";
const framed="[The boy by the window] is reading.",core="[The *boy* by the window] is reading.";
const cat="The cat under the chair is sleeping.",catFrame="[The cat under the chair] is sleeping.";
const catCore="[The *cat* under the chair] is sleeping.";
const dog="The dog by the door is sleeping.",dogFrame="[The dog by the door] is sleeping.";
const books=["The book on the desk is blue.","The book is on the desk."];
const contrast=["[The book ~on the desk~] is blue.","[The book] is ~on the desk~."];
const bookFrame="[The book on the desk] is blue.";
const pair=[boy,windowBoy];
const bag="The blue bag is under the chair.",key="The key to these rooms is missing.";
const keyCore="[The *key* to these rooms] is missing.";
const walls="The color of the walls is white.",wallFrame="[The color of the walls] is white.";
export const chapters=[
 [
  say("start","今天，我们从一个男孩说起。听听他在做什么。",["boy · 男孩"]),
  en("boy",boy,"那个男孩正在看书。"),
  say("who","谁在看书？是那个男孩。",[boy],1),
  say("subject","这句话说的是这个男孩。这里的这两个词，合起来就是句子的主语。",["[The boy] is reading.","The boy · 主语"],2),
  say("add","要是窗边和门口各有一个男孩呢？听听这次说的是哪一个。",[boy]),
  en("window",windowBoy,"靠窗的那个男孩正在看书。",pair),
  say("place","多出来的这几个词，意思是在窗边。",[boy,"The boy ~by the window~ is reading."],1),
  say("wonder","那这几个词，该跟男孩一起读，还是跟看书一起读呢？",pair,3.5)
 ],
 [
  say("detail","要说清是哪一个男孩，得把窗边这层意思也读进去。",["The boy ~by the window~ is reading."],1),
  say("whole","所以在这句话里，从开头一直到 window，这一整组词一起作主语。我们把它叫作完整主语。",[framed,"完整主语 · 靠窗的那个男孩"],2),
  say("article","这里，the boy 两个词合起来，表示那个男孩。圈完整主语的时候，开头这个词也要一起圈进去。",["[~The~ boy by the window] is reading.","The boy · 那个男孩"],1),
  say("headName","这一整组词指的是男孩，所以核心的名词是 boy。我们叫它中心词。",[core,"中心词 · boy"],2),
  say("both","找完整主语，找的是这一整组词。找中心词，只找里面最核心的名词。",[core,"完整主语 · The boy by the window","中心词 · boy"],2),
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
  say("operate","看老师怎么圈出完整主语。我先点主语的第一个词。",["~The~ cat under the chair is sleeping."],1),
  say("endpoint","再点这组词的末尾，chair。",["~The~ cat under the ~chair~ is sleeping."],1),
  say("select","两个词之间的部分，也会一起选中。",[catFrame,"完整主语 · The 到 chair"],1.5),
  say("catHead","再从里面找中心词。说的是猫，中心词就是 cat。",[catCore,"中心词 · cat"],2),
  en("dog",dog,""),
  say("pickDog","请圈出完整主语。先点第一个词，再点最后一个词。",[dog],1.9),
  say("pickHead","现在，请在刚才圈出的范围里，点一下中心词。",[dogFrame],1.9),
  say("dogHead","中心词是 dog。门是用来说明位置的，睡觉的是狗。",["[The *dog* by the door] is sleeping."],1),
  say("door","门边的那只狗正在睡觉。",[dogFrame],1.5),
  say("noBe","如果句子里没有 is 呢？再听一句，还是刚才靠窗的男孩。",[windowBoy],1),
  en("music","The boy by the window likes music.","靠窗的那个男孩喜欢音乐。",[windowBoy,"The boy by the window likes music."]),
  say("musicEnd","读到 likes music，才开始说他喜欢什么。所以，主语到 window 结束。",[framed,"[The boy by the window] ~likes music~."],2),
  say("sameHead","你看，没有 is 也能找到完整主语。说的是男孩，中心词还是 boy。",[framed,"[The *boy* by the window] likes music."],2)
 ],
 [
  en("blue",books[0],"书桌上的那本书是蓝色的。"),
  say("desk","书桌上的那本书是蓝色的。这里的这几个词，告诉我们是哪本书。",[contrast[0],"on the desk · 在书桌上"],1),
  say("blueEnd","所以，一直到 desk 都属于主语。后面才开始说它是什么颜色。",["[The book on the desk] ~is blue~."],2),
  en("location",books[1],"",books),
  say("compare","这两句话里，都有表示在书桌上的这几个词。想一想，第二句里，它们还属于主语吗？",books,4.5),
  say("first","第一句，书桌上的那本书。这部分帮我们认出是哪本书。",[contrast[0],books[1]],2),
  say("second","第二句，那本书在书桌上。说完那本书，就开始介绍它在哪里了。",[bookFrame,contrast[1]],2),
  say("difference","所以，第二句里，说完那本书，主语就结束了。",[bookFrame,"[The book] is on the desk."],2.5),
  en("bag",bag,""),
  say("pickBag","请在句子里圈出完整主语。",[bag],1.9),
  say("where","那个蓝色的包在椅子下面。",["[The blue bag] is under the chair."]),
  say("bagRange","蓝色帮我们认出是哪个包，也要圈进来。后面才开始说包在哪里。",["[The blue bag] is under the chair."],2)
 ],
 [
  en("key",key,"这些房间的钥匙不见了。"),
  say("lost","这些房间的钥匙不见了。这里的 key 是钥匙，rooms 是房间。",[key,"key · 钥匙　 rooms · 房间","is missing · 不见了"],1.5),
  say("state","这次说的是一种情况。即使没有人做动作，我们也能找到主语。想一想，什么不见了？",[key],3.5),
  say("keyHead","不见的是钥匙。后面这几个词，告诉我们它能开哪些房间。",["[The key ~to these rooms~] is missing."],1.5),
  say("keyCheck","试着把说明房间的几个词遮一下。看，还是钥匙不见了。",["[The key {to these rooms}] is missing."],1.5),
  say("keyRestore","把它放回去。刚才收起来的词，在原句里仍然属于主语。",["[The key {to these rooms}] is missing."],1),
  say("nearest","所以，主语到 rooms 结束。虽然 rooms 离后面的 is 更近，中心词却是 key。",[keyCore],2.5),
  en("walls",walls,""),
  say("pickWalls","这次分两步。请先圈出完整主语。",[walls],1.9),
  say("pickColor","请在圈出的主语里，点一下中心词。",[wallFrame],1.9),
  say("color","墙的颜色是白色的。这一整组说的是颜色，所以中心词是 color。",["[The *color* of the walls] is white."],2.5)
 ],
 [
  say("recall","最后，一起回想一下。这里不用点击，在心里想一想就好。",[cat]),
  say("end","这句话的完整主语，到哪个词结束？",[cat],4),
  say("chair","到 chair 结束。椅子下面的那只猫，这一整组词都是主语。",[catFrame],2),
  say("think","那里面的中心词是哪一个呢？",[catFrame],3),
  say("check","是 cat。睡觉的是猫，椅子下面只是说明是哪一只猫。",[catCore],2),
  say("two","再看看这两句。表示在书桌上的这几个词，在哪一句里属于主语呢？",books,5.5),
  say("whichBook","第一句。这里说明的是哪一本书。",[contrast[0],books[1]],2),
  say("whereBook","第二句里，这几个词在告诉我们书在哪里。",[bookFrame,contrast[1]],2),
  say("method","回到钥匙这句。找完整主语，别忘了把说明是哪把钥匙的词也读进去。",["[The key to these rooms] is missing.","完整主语 · 说的是谁或什么"],1.5),
  say("summaryKey","找中心词，再看这一整组说的是什么。说的是钥匙，中心词就是 key。",[keyCore,"中心词 · 这组词里最核心的名词"],2),
  say("last","知道了这句话在说谁，或是在说什么，就可以接着往下读，看看后面是怎么介绍它的。",["[The key to these rooms] ~is missing~."],2),
  say("practice","接下来，换几个新的句子，试试你能不能自己找出来。",[keyCore,"完整主语 · The key to these rooms","中心词 · key"],1)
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
