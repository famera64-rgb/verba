export function teachP10({part,say,ask}){
  part("两句话里的预测与事实");
  say("lead","报社准备发一条消息。编辑写的是，博物馆延长开放时间，观众增多了。咱们对照原文，看这条消息能发吗？",["延长开放时间，博物馆观众增多::编辑的初稿"],1.14);
  say("step","先自己读一遍。可以试着说出来，也可以在心里组织一句中文。等你想好了，再看一种译法。",["先读原文 · 试着转述"],1.14);
  ask("check1","试译博物馆简讯","lead","你会怎么把这段消息讲给朋友听？",{
    "sentence":"The museum says that longer opening hours could attract more visitors.\nSo far, however, it has tested the change at only one branch.","kind":"retell","listen":true,"translation":"馆方认为，延长开放时间可能吸引更多观众。不过，到目前为止，馆方只在一家分馆试行了这一做法。","points":[{"label":"来源","source":"The museum says","target":"馆方认为","why":"这是馆方的判断。译成「据馆方介绍」也能保留来源。"},{"label":"可能性","source":"could","target":"可能","why":"「有望」也可以。「观众增加了」会把预测变成结果。"},{"label":"转折","source":"however","target":"不过","why":"后面说的是实际试行情况。中文可以把这个转折放在句首。"},{"label":"范围","source":"only one branch","target":"只在一家分馆","why":"有过试行，不代表所有分馆都试过。"}],"alternative":"也可以先说「按馆方的说法，延时开放有望吸引更多观众」。","hint":"先找谁作了判断。后一句说已经试了，还是已经见效了？","gloss":"opening hours 开放时间 · branch 分馆 · test 试行"
  });
  say("owner","馆方认为，延长开放时间，可能吸引更多观众。先把判断还给说这话的人。",["*The museum says* that longer opening hours could attract more visitors.","So far, however, it has tested the change at only one branch."],1.34);
  say("could","再看这个词。说「有望吸引」，也讲得通。可是说「观众已经增多」，就把预测写成了结果。",["The museum says that longer opening hours *could* attract more visitors.","So far, however, it has tested the change at only one branch."],1.35);
  say("turn","后面话锋一转。不过，到目前为止，馆方只在一家分馆试行了这项调整。",["The museum says that longer opening hours could attract more visitors.","So far, *however*, it has tested the change at only one branch."],1.16);
  say("it","第二句里的「它」，指的还是博物馆。中文顺着说「馆方」，意思就连上了。",["~The museum~ says that longer opening hours could attract more visitors.","So far, however, *it* has tested the change at only one branch."],1.12);
  say("limit","能当作事实写进消息的，是一家分馆试过了。试得怎么样？还不知道。",["The museum says that longer opening hours could attract more visitors.","So far, however, it *has tested the change at only one branch*."],1.56);
  say("edit","所以，标题可以改成「一家分馆试行延时开放」。只写有把握的事，读者就不会误解了。",["~延长开放时间，博物馆观众增多~::初稿","一家分馆试行延时开放::改稿 · 保留已知事实"],1.42);

  part("换个顺序连起来译");
  say("next","再来一段。这回先说发生了什么，再说有人怎么评价它。留意，最后一句是谁补充的。",["河岸步道 · 一则报道"],1.14);
  ask("check2","独立转达报道","next","请你先把这段话连起来译一遍，再对照细节。",{
    "sentence":"The city opened a riverside path in May.\nShopkeepers say it has brought them more customers.\nThe city has yet to publish any figures.","kind":"retell","listen":true,"translation":"五月，市里开放了一条河边步道。店主们说，这条步道给他们带来了更多顾客。不过，市里尚未公布任何数据。","points":[{"label":"说话人","source":"Shopkeepers say","target":"店主们说","why":"客流增加是店主的说法，没有说市里也证实了。"},{"label":"指代","source":"it has brought them","target":"这条步道给他们带来了","why":"用「步道」点明代词指向，前后就接上了。"},{"label":"已知情况","source":"has yet to publish","target":"尚未公布","why":"没有公布数据，和没有收集数据是两件事。"}],"alternative":"也可以把后两句合成「据店主说，步道招来了更多顾客，但市里还没公布数据」。","hint":"第二句是谁的感受？最后一句有没有提供数据？","gloss":"riverside path 河边步道 · shopkeeper 店主 · figures 数据"
  });
  say("path","五月，市里开放了一条河边步道。第二句的主角换了，是店主们在说话。",["The city opened a riverside path in May.","*Shopkeepers say* it has brought them more customers.","The city has yet to publish any figures."],1.19);
  say("refer","他们说，步道给店里带来了更多顾客。这里直接把代词译成「步道」，比用「它」更清楚。",["The city opened ~a riverside path~ in May.","Shopkeepers say *it* has brought them more customers.","The city has yet to publish any figures."],1.2);
  say("yet","最后这句说，市里还没有公布任何数据。注意，是尚未公布。不能再往前推一步，说他们连数据都没收集。",["The city opened a riverside path in May.","Shopkeepers say it has brought them more customers.","The city *has yet to publish* any figures."],1.48);
  say("read","把这两层意思放在一起，中文加个「不过」，也很顺。",["店主说，步道给店里带来了更多顾客。","不过，市里尚未公布任何数据。"],1.54);
  say("check","译完了，像读者一样再想一遍。谁说的？已经证实了吗？换了个说法，这两个答案还该和原文一样。",["对照原文::谁说的？有多确定？后面补了什么？"],1.62);
}
