export function teachH05({part,say,read,ask}){
  part("不定式带出意料之外的结果");
  say("station","上一条消息说，他们早早出发去赶火车。能确定赶上了吗？现在，新消息来了。",["We left early to catch the train."],1.14);
  read("new","We reached the station, only to find that the train had left.",["We reached the station, only to find that the train had left."],0.85);
  say("newZh","我们到了车站，结果却发现火车已经开了。发现车走了，当然不是来车站的目的。它是到了以后，没想到会碰上的结果。",["We reached the station, *only to find* that the train had left."],1.55);
  say("expect","前面是实际做过的事，后面来了个转折。这种结构里的不定式常用来补充意外的结果，可以试着读成，结果却。",["We reached the station, only to find that the train had left."],1.67);
  say("plus","这个结果也可能是惊喜。想象一下，去柜台准备付钱。",["售票处 · 补票"],1.14);
  read("lucky","I went to pay, only to learn that the ticket was free.",["I went to pay, only to learn that the ticket was free."],0.85);
  say("luckyZh","我去付款，没想到票是免费的。去付款是我的用意，后来才得知免费，这一点出乎意料。",["I went ~to pay~, *only to learn that the ticket was free*."],1.58);
  ask("check1","更新进展","newZh","同事要更新进度。哪一件是已经发现的意外情况？",{
    "sentence":"We opened the box, only to find it empty.","pieces":["打算打开箱子","箱子里是空的","计划把箱子清空"],"answer":"箱子里是空的","hint":"先读实际做了什么，再读打开后发现了什么。","gloss":"open 打开 · empty 空的"
  });
  read("box","We opened the box, only to find it empty.",["We opened the box, only to find it empty."],0.85);
  say("boxZh","我们打开箱子，结果发现里面是空的。箱子空，是已经发现的情况，和想把它清空是两回事。",["We opened the box, *only to find it empty*."],1.56);

  part("只为一件事和结果却");
  say("shift","还有个容易误会的地方。只盯着这两个挨在一起的词，有时会读反。听听一个人的来意。",["他来这儿，还有别的事吗"],1.14);
  read("switch","I came here only to say goodbye.",["I came here only to say goodbye."],0.85);
  say("switchZh","我来这儿只是为了道别。这里强调目的只有一个，后面没有出现让人意外的情况。",["I came here *only to say goodbye*."],1.54);
  ask("check2","核对语境","switchZh","前台问她来做什么。怎样理解她这句回答？",{
    "sentence":"I stopped by only to return your keys.","pieces":["结果却拿走了钥匙","意外发现钥匙不见了","只是顺路来还钥匙"],"answer":"只是顺路来还钥匙","hint":"她在说明来意，后面是否出现了和原先预期不一样的新情况？","gloss":"stop by 顺路来 · return 归还"
  });
  read("drop","I stopped by only to return your keys.",["I stopped by only to return your keys."],0.85);
  say("dropZh","我顺路过来，只是为了还你的钥匙。可以把两种意思放回上下文试读。只为了，说来意。结果却，带出后来的转折。",["I stopped by *only to return your keys*."],1.58);
}
