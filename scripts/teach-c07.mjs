export function teachC07({part,say,read,ask}){
  part("从中心名词往前分组");
  say("start","有时好几个词挤在名词前面。别急着从左往右翻译，先听这是个人，还是一辆车。",["放学时间"],1.12);
  read("bus","I met a school bus driver.");
  say("busZh","我遇到了一位校车司机。整组说的是司机，这就是中心名词。",["I met a school bus *driver*."],1.2);
  say("group","开什么车呢？把前面这两个词放在一起，先读出校车，再跟司机连起来。",["I met a *school bus* driver."],1.32);
  read("red","I saw a red school bus.");
  say("redZh","我看到一辆红色校车。现在整组说的是车。先认出校车，再补上颜色。",["I saw a red *school bus*."],1.23);
  ask("head","辨别整组说的事物","group","看看这组词。哪一个名词是整组的中心？点一下。",{
    sentence:"a new tennis court",
    answer:"court",hint:"拿掉新旧和运动种类，留下的是什么？",wordHints:{tennis:"网球说明运动的种类。再找说出场地的那个名词。",new:"这个词只说新旧。什么东西是新的？"},gloss:"new 新的 · tennis 网球 · court 球场",kind:"word"
  });
  say("headZh","一座新的网球场。前面是运动的种类，最后这个名词才说明它是一块场地。",["a new tennis *court*"],1.27);

  part("同一串词里的两种分组");
  read("cars","It’s a small car factory.");
  say("first","假设你在参观工厂。厂区只占一小块地，可里面什么车型都做。这时小的是谁？",["a small car factory"],2.72);
  say("place","是一家规模小的汽车工厂。先把汽车和工厂读成一组，小修饰这整组。",["a small *car factory*"],1.32);
  say("other","现在换个情况。厂区非常大，专门生产小型汽车。还是刚才那几个词。",["a small car factory"],1.26);
  say("product","这次小和汽车先合在一起，说的是一家生产小型汽车的工厂。",["a *small car* factory"],1.29);
  say("limit","两次的中心都是工厂。只给这一组词，可能有比较自然的读法，却未必能排除另一种。",["a small car factory"],1.45);
  ask("context","用背景确定分组","other","工厂很大，玩具都能装进口袋。按这个背景，小和哪个词先组成一组？",{
    sentence:"a small toy factory",
    answer:"toy",hint:"厂区很大。先想想它生产的东西有什么特点。",gloss:"toy 玩具 · factory 工厂",wordHints:{"factory":"如果小的是工厂，厂区很大的背景就说不通了。"},kind:"word"
  });
  say("toy","小型玩具先组成一组。整个短语仍然指一座工厂。",["a *small toy* factory"],1.28);

  part("确定信息与保留歧义");
  say("hold","换成一家卖旧家具的店。店昨天才开张，旧这个词更适合跟谁放在一起？",["an old furniture shop"],3.34);
  read("shop","It’s an old furniture shop.");
  say("sum","这里卖的是旧家具。先找到中心，再按意思把修饰词分组。上下文不够时，可以保留两种理解。",["an *old furniture* shop"],1.68);
}
