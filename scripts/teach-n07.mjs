export function teachN07({part,say,read,ask}){
  part("从意愿读出动作的发出者");
  say("start","米娅周末在音乐学校做两件事。上午，她想开一堂钢琴体验课。听听校长说她怎么样。",["上午 · 钢琴课"],1.14);
  read("teacher","Mia is eager to teach.",["Mia is eager to teach."],0.85);
  say("teachZh","米娅很想教课。谁想？米娅。谁来教？还是米娅。这个形容词说的是她的意愿。",["Mia is *eager* to teach."],1.48);
  say("add","不定式里只说教这个动作。要说她教谁，可以再补上初学者。",["Mia is eager *to teach beginners*."],1.43);
  read("beginners","Mia is eager to teach beginners.",["Mia is eager to teach beginners."],0.85);
  say("beginZh","米娅很想教初学者。把后面的动作单独拿出来，米娅站在动作前面。",["Mia is eager to teach beginners."],1.56);

  part("难易评价里的动作对象");
  say("afternoon","下午，米娅去学架子鼓。鼓老师也提到了教这个动作，这回和上午的第一句只差一个形容词。",["下午 · 架子鼓课"],1.14);
  read("student","Mia is easy to teach.",["Mia is easy to teach."],0.85);
  say("learnZh","米娅很好教。这次说的是教米娅这件事很容易。米娅成了被教的人。",["Mia is *easy* to teach."],1.42);
  say("direct","让老师把这件事完整说出来，听听她的名字放在哪里。",["老师说"],1.14);
  read("it","It's easy to teach Mia.",["It's easy to teach Mia."],0.85);
  say("itZh","教米娅很容易。放回动作后面，米娅正好补上了教谁这个位置。",["It's easy to teach *Mia*."],1.56);
  say("contrast","上午，她想教别人。下午，别人觉得她好教。开头都是同一个名字，换个形容词，她的角色就换了。",["Mia is *eager* to teach.","Mia is *easy* to teach."],1.6);
  ask("check1","换个动作再判断","contrast","记者记下了这句话。哪一种理解更贴近原意？",{
    "sentence":"The singer is difficult to interview.","pieces":["歌手觉得采访别人很难","别人采访这位歌手很难","歌手非常希望采访别人"],"answer":"别人采访这位歌手很难","hint":"困难的是采访这位歌手，还是这位歌手有一个愿望？","gloss":"singer 歌手 · difficult 困难的 · interview 采访"
  });
  read("new","It's difficult to interview the singer.",["It's difficult to interview the singer."],0.85);
  say("newZh","采访这位歌手很难。把歌手放回采访后面，角色就看清楚了。",["It's difficult to interview *the singer*."],1.54);

  part("核对动词后的位置");
  say("final","有位同学想把刚才的话改回去。他把歌手放到了开头，却在结尾又加了一个代词。",["The singer is difficult to interview ~her~.::同学的草稿 · 待修改"],1.38);
  say("correct","采访的对象已经放在了句首。如果结尾这个代词还指同一位歌手，就重复了。",["The singer is difficult to interview.::动作对象已在句首"],1.6);
  ask("check2","改好一句推荐语","correct","要说「这本书很容易读」。请选择能直接接在后面的部分。",{
    "sentence":"This book is easy ___.","pieces":["to read it","to read","to reading"],"answer":"to read","hint":"先把书放回读的后面，再看它已经在句首时，那个位置还需要代词吗？","gloss":"book 书 · read 阅读"
  });
  read("book","This book is easy to read.",["This book is easy to read."],0.85);
  say("bookZh","这本书很容易读。读的对象就是这本书，不需要再补一个指它的代词。",["This book is easy *to read*."],1.6);
}
