export function teachE09({part,say,read,ask}){
  part("两种可能的修饰范围");
  say("open","你在整理档案，箱子上只有几个字。读完以后，先别急着把所有东西归入旧档案。",["档案箱 · 只看标签"],1.14);
  read("label","Old photos and letters.",["Old photos and letters."],0.85);
  say("meaning","旧照片和信件。照片是旧的，我们可以确定。那信呢？试着把表示旧的词，先和照片放在一起。",["*Old photos* and letters."],1.48);
  say("one","第一种读法，只交代了照片的新旧。信是新是旧，没说。",["Old photos and letters."],1.54);
  say("two","还有一种读法，旧这个特点由两样东西共用。这样一来，照片和信件都是旧的。",["Old photos and letters."],1.54);
  say("care","两种范围都说得通，就叫有歧义。不能把自己先想到的那一种，直接当成事实。",["old photos + letters","old photos + old letters::单凭标签不能排除其中一种"],1.75);
  ask("check1","证据够不够","care","宣传单只有这一行。能确定地图也是免费的吗？",{
    "sentence":"Free tours and maps.","pieces":["一定免费","一定收费","还不能确定"],"answer":"还不能确定","hint":"把免费分别放在参观活动前、两样东西前，各读一遍。","gloss":"free 免费的 · tour 导览 · map 地图"
  });
  say("info","单凭这一行，免费可能只说导览，也可能连地图一起说。还缺一条能确认地图价格的消息。",["Free tours and maps.::地图价格待确认"],1.52);

  part("上下文怎样缩小范围");
  say("extra","现在，工作人员递过来一张价目表。看完再决定要不要准备零钱。",["Free tours and maps."],1.14);
  read("fee","Maps cost two dollars each.",["Free tours and maps.","Maps cost two dollars each."],0.85);
  say("next","每张地图两美元。有了这个价格，就可以排除两样都免费了。原来的标语没变，判断却有了依据。",["Free tours and maps.","Maps cost *two dollars each*."],1.55);
  ask("check2","新证据","next","再看咖啡摊的两行字。现在能确定什么？",{
    "sentence":"Hot drinks and snacks.\nAll snacks are served cold.","pieces":["只有饮料是热的","两样都是热的","仍然不能确定"],"answer":"只有饮料是热的","hint":"第二行交代所有点心上桌时的温度。","gloss":"drink 饮料 · snack 点心 · serve 供应 · cold 冷的"
  });
  read("cold","All snacks are served cold.",["All snacks are served cold."],0.85);
  say("clear","所有点心都是冷食。第二行把范围缩小了，热只能说饮料。",["*Hot drinks* and snacks.","All snacks are served cold."],1.55);

  part("把范围写清楚");
  say("ready","回到档案箱。现在我们已经逐封核实，信也全是旧的。怎样给下一位同事留个清楚的标签？",["原标签 · Old photos and letters."],1.14);
  read("clearer","Old photos and old letters.",["Old photos and old letters."],0.85);
  say("repeat","旧照片和旧信。把关键的形容词再说一遍，两项的情况就都清楚了。",["Old photos and *old letters*."],1.52);
  say("not","如果核对后发现信是新收到的，也把这个区别写出来。没核对过，就先问，别擅自改标签。",["old photos and *new letters*::核实之后再改"],1.38);
}
