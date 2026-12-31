export function teachE04({part,say,read,ask}){
  part("同一个动作带出两件物品");
  say("order","同事要为开放日订货。刚才是一个人做两件事，这次，只有买这一个动作。",["活动室 · 订货单"],1.14);
  read("buy","We need two lamps and three chairs.",["We need two lamps and three chairs."],0.85);
  say("how","我们需要两盏灯和三把椅子。需要什么？第一项到灯就结束了。",["We need *two lamps* and three chairs."],1.35);
  say("two","第二项从三开始，到椅子结束。它们共同回答需要什么，都是动词带出的宾语。",["We need two lamps and *three chairs*."],1.4);
  ask("check1","登记第二项","two","换一张有颜色的订单。请圈出第二项完整的货物。",{
    "sentence":"We ordered four white cups and two blue plates.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@6-8","hint":"记录一件货物要写清数量、颜色和东西的名称。","gloss":"order 订购 · cup 杯子 · plate 盘子"
  });
  read("plate","We ordered four white cups and two blue plates.",["We ordered four white cups and two blue plates."],0.85);
  say("full","我们订了四只白杯子和两只蓝盘子。两只、蓝色、盘子，三个信息一起交给仓库。",["We ordered four white cups and *two blue plates*."],1.48);

  part("一个物品有两种特点");
  say("more","下一项只订一张桌子。为什么这里也能用刚才的连词？",["新增 · 一张桌子"],1.14);
  read("table","We need a small and sturdy table.",["We need a small and sturdy table."],0.85);
  say("quality","我们需要一张小而结实的桌子。小和结实都回答这张桌子怎么样，它们是并列的修饰语。",["We need a *small and sturdy* table."],1.42);
  say("only","判断有几种物品，先找说的东西是什么。这里只说了一张桌子。",["We need a small and sturdy *table*."],1.35);
  ask("check2","独立核对","quality","家具师傅要备料。这里说的是哪一种情况？",{
    "sentence":"Please bring a long and narrow shelf.","pieces":["两块不同的搁板","一块搁板有两种特点","搁板或柜子任选"],"answer":"一块搁板有两种特点","hint":"长和窄能不能同时形容同一块板？找找有几个物品名称。","gloss":"long 长的 · narrow 窄的 · shelf 搁板"
  });
  read("shelf","Please bring a long and narrow shelf.",["Please bring a long and narrow shelf."],0.85);
  say("both","请拿一块又长又窄的搁板。两种特点都落在后面这一个名词上。",["Please bring a *long and narrow* shelf."],1.52);

  part("修饰语的范围");
  say("which","最后看看，属性是不是两件东西都有。",["包装区 · 复核材质"],1.14);
  read("finish","We packed a glass jar and a paper bag.",["We packed a glass jar and a paper bag."],0.85);
  say("materials","我们装了一个玻璃罐和一个纸袋。第二项重新从一个开始，纸是袋子的材料。",["We packed a glass jar and *a paper bag*."],1.5);
  say("last","如果后面没写袋子的材料，就不能为了填满表格而猜。确定的先记下来，缺的信息留着问。",["a glass jar and a bag::袋子的材料没有写明"],1.54);
}
