export function teachS10({part,say,read,ask}){
  part("动词直接带的宾语");
  say("start","彩排的时候，音乐突然停了。只知道这件事，你会怎么告诉同伴？先听一句。",["彩排现场"]);
  read("auto","The music stopped.");
  say("self","音乐停了。这句话说的是音乐。读到停了，意思就完整了。",["*The music* stopped."]);
  say("alone","这里，动词不带宾语。我们叫它不及物用法。",["The music *stopped*.::不及物用法"],1.21);
  say("more","再看清楚一点。原来是本按了暂停键。这回先说是谁按的。",["The music stopped."]);
  read("ben","Ben stopped the music.",["The music stopped.","Ben stopped the music."]);
  say("what","本把音乐停了。停了什么？刚才在句首的音乐，现在直接跟在动词后面。",["The music stopped.","Ben stopped *the music*."]);
  say("direct","音乐成了宾语。同一个动词，这次直接带宾语，叫及物用法。",["The music stopped.","Ben *stopped* the music.::及物用法"],1.34);
  ask("change","判断排练的角色","more","米娅开始了排练。动词直接带的对象是什么？点出那个名词。",{
    sentence:"Mia started the rehearsal.",
    answer:"rehearsal",hint:"谁发起了这件事？再看她开始的是哪件事。",gloss:"rehearsal 排练 · start 开始",wordHints:{"Mia":"米娅是发起人。她开始了什么？","started":"这是动作。再找动作直接带的对象。"},kind:"word"
  });
  read("show","The rehearsal started.");
  say("reverse","排练开始了。要是只报告这件事，排练又回到主语的位置。",["*The rehearsal* started."]);

  part("动词怎样带出对象");
  say("look","听到动词后面有名词，先别急着叫它宾语。看看中间有没有别的词。",["候场区"]);
  read("wait","We waited for Mia.");
  say("waitZh","我们等了米娅。听出来了吗？动词和人名之间还有个介词。",["We waited *for* Mia.::介词"]);
  say("obj","米娅是这个介词的宾语。动词本身在这儿用作不及物动词。",["We waited *for Mia*.::介词短语"],1.21);
  read("call","We called Mia.",["We waited for Mia.","We called Mia."]);
  say("callZh","我们给米娅打了电话。这回人名直接跟在动词后面，才是动词的宾语。",["We waited for Mia.","We called *Mia*.::动词的宾语"],1.27);
  ask("hear","分辨两种宾语","wait","大家都在听老师讲。表示老师的这组词，在这里作谁的宾语？",{
    sentence:"We listened to the teacher.",pieces:["动词 listened 的宾语","介词 to 的宾语"],answer:"介词 to 的宾语",
    hint:"试着把表示老师的词和前面的词分成一组。中间哪个词不能丢？",gloss:"listen 听 · teacher 老师",
    wordHints:{"动词 listened 的宾语":"中文可以直接说听老师讲。英文这里，老师跟动词之间还隔着什么？"}
  });
  say("group","老师是介词的宾语。中文说听老师讲就行，英文这里要保留介词。",["We listened *to the teacher*."]);

  part("近义动词的不同接法");
  say("start","那怎么知道中间要不要加词呢？说到达同一个地方，听两个动词的用法。",["到达剧场"]);
  read("get","We reached the theater.");
  say("getZh","我们到了剧场。这个表示到达的动词直接带地点，后面不用再加介词。",["We *reached the theater*."]);
  read("arrive","We arrived at the theater.",["We reached the theater.","We arrived at the theater."]);
  say("arrZh","意思差不多。换了动词，说到剧场这个地点，通常要用介词连起来。",["We reached the theater.","We arrived *at* the theater."]);
  say("dict","碰到生词，查你要用的那个意思。看词典的用法标记，再读它后面的例句。",["reach　vt.　→　reach the theater","arrive　vi.　→　arrive at the theater"],1.37);
  ask("stage","帮同伴改一句话","get","同伴想发消息说，我们到车站了。他多写了一个词，点一下，把它去掉。",{
    sentence:"We reached at the station.",kind:"word",selection:{},remove:true,answer:"@2",
    hint:"想想刚才说到达剧场时，哪个动词可以直接带地点？",gloss:"reach 到达 · station 车站",
    wordHints:{"@3":"说的是大家都知道的那个车站，先保留 the。看看它前面。","@1":"到达这个意思要保留。看看动词后面需要直接接什么。"}
  });
  read("station","We reached the station.");
  say("explain","我们到车站了。这个动词可以直接接地点。要保留刚才去掉的介词，就换一个动词。",["We reached the station.","We arrived at the station."],.86);
  read("arrival","We arrived at the station.",["We reached the station.","We arrived at the station."]);
  say("pair","两句都能给同伴报个平安。学动词时，把后面怎么接也一起记下来。",["We *reached* the station.","We *arrived at* the station."],1.23);

  part("在新句里判断用法");
  say("hold","最后听两句。想一想，哪一句明确说出了是谁摇的铃？",["The bell rang.","The teacher rang the bell."],1.67);
  read("bell","The bell rang.",["The bell rang.","The teacher rang the bell."]);
  read("teacher","The teacher rang the bell.",["The bell rang.","The teacher rang the bell."],1.5);
  say("sum","第一句说铃响了。第二句说老师摇了铃。辨别用法，就看这个动词有没有直接带宾语。",["The bell rang.","The teacher rang *the bell*."],1.41);
}
