export function teachK06({part,say,read,ask}){
  part("同一个特点，两个对象");
  say("start","连续两个周末去徒步。朋友问你，这两趟走下来，哪一趟更累？",["上次的徒步　·　这次的徒步"]);
  read("two","This hike was more tiring than the last one.");
  say("twoZh","这次徒步比上次更累。上次那一趟，就是句末这个短语代替的内容。",["This hike was more tiring than *the last one*.::上次徒步"],1.14);
  say("axis","摆在两边的是两次徒步。两次都用同一个标准来比，看哪次更累人。",["This hike was *more tiring* than the last one."],1.33);
  say("turn","可是朋友接着问，这条路是不是特别难走？现在我们只说今天这一次。",["今天这一次"],1.2);
  read("one","This hike was more tiring than difficult.");
  say("oneZh","这次徒步，与其说难，不如说累。路倒不难走，只是走得腿都酸了。",["This hike was more *tiring* than difficult."],1.36);
  say("explain","末尾变成了另一个评价。我们在给同一次经历挑一个更贴切的词。",["This hike was more tiring than *difficult*.::另一个评价"],1.3);
  ask("match","从语境选评价","one","散会后，同事这样评价刚才的会议。他更想表达什么？",{
    sentence:"The meeting was more tiring than useful.",pieces:["比上一次开会更累","说它累人更贴切","说它有用更贴切"],
    answer:"说它累人更贴切",hint:"先看句末有没有提到另一场会，再找说话人更强调的评价。",wordHints:{"比上一次开会更累":"末尾是另一场会，还是对同一场会的另一种评价？","说它有用更贴切":"两个评价都在句子里。看看哪一个跟在 more 后面。"},gloss:"tiring 累人的 · useful 有用的"
  });
  say("correct","与其说这场会有用，不如说它累人。说话人觉得累人这个评价更贴切。",["The meeting was more *tiring* than useful."],1.4);

  part("从后半句判断侧重点");
  say("start","朋友推荐了一本书，说完前半句，你能确定他在比较哪两样东西吗？",["The book was more amusing than …"],1.35);
  read("fun","The book was more amusing than scary.");
  say("funZh","这本书与其说吓人，不如说好笑。这里刻意把两种评价放在一起。",["The book was more *amusing* than scary."],1.35);
  say("caution","这不表示书里一点吓人的地方也没有。只说好笑更能概括他的感受。",["amusing　·　scary"],1.14);
  ask("swap","找出比较对象","fun","现在换一句话。读完后半句，他在比什么？",{
    sentence:"The film was more exciting than the book.",pieces:["电影和书","刺激和吓人"],
    answer:"电影和书",hint:"最后提到的是另一个东西，还是另一种感受？",gloss:"film 电影 · exciting 令人兴奋的"
  });
  read("film","The film was more exciting than the book.");
  say("filmZh","电影比书更精彩。这次，后面是另一个对象。",["The film was more exciting than *the book*."],1.19);
  say("hold","再看这两句，只读后半截。哪一句在描述同一件事的两个方面？",["The trip was more relaxing than the last one.","The trip was more relaxing than exciting."],3.34);
  say("sum","第二句。与其说这趟旅行刺激，不如说很放松。读到比较词，别急着翻译，先读完后半句。",["The trip was more relaxing than the last one.","The trip was more relaxing than *exciting*."],1.78);
}
