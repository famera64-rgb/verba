export function teachJ04({part,say,read,ask}){
  part("承认一件事，主张仍然成立");
  say("open","周末比赛结束，编辑要选一张照片登在校报上。有一张拍得特别精彩，就是有点暗。",["校报 · 选照片"],1.14);
  read("photo","Although the photo is dark, I want to use it.",["Although the photo is dark, I want to use it."],0.85);
  say("photoZh","虽然照片有点暗，我还是想用它。照片暗，通常可能让人放弃这张照片。",["Although *the photo is dark*, I want to use it."],1.48);
  say("still","可编辑真正想说的是，我想用它。前面承认一个不利情况，后面给出和预期不同的主张。这就叫让步。",["Although the photo is dark, *I want to use it*."],1.53);
  read("tail","I want to use it although the photo is dark.",["I want to use it although the photo is dark."],0.85);
  say("tailZh","顺序换了，编辑的主张依然是想用。找出虽然领着的那一段，看看剩下的主句在说什么。",["*I want to use it* although the photo is dark."],1.51);
  ask("check1","听出主张","tailZh","编辑评议一篇报道。按她的意见，下一步怎么办？",{
    "sentence":"We should publish the story although it's long.","pieces":["不发表","只知道报道长","发表这篇报道"],"answer":"发表这篇报道","hint":"虽然带出来的是顾虑。前面表达建议的动词后面说了什么？","gloss":"publish 发表 · story 报道"
  });
  read("publish","We should publish the story although it's long.",["We should publish the story although it's long."],0.85);
  say("publishZh","这篇报道虽然长，我们还是应该发表。这里有明确的建议，还没有说已经发表了。",["*We should publish the story* although it's long."],1.46);

  part("让步也可以是假设");
  say("next","再看第二天的采访。天气预报还不准，记者先把自己的决定告诉大家。",["采访前夜 · 天气未知"],1.14);
  read("rain","Even if it rains, I'll go.",["Even if it rains, I'll go."],0.85);
  say("rainZh","即使下雨，我也去。他把下雨当作一种可能，提前说明它不会改变决定。",["*Even if* it rains, I'll go."],1.56);
  say("wet","现在到了现场，雨真的下起来了。记者在电话里说。",["采访当天 · 正在下雨"],1.14);
  read("though","Although it's raining, I'm here.",["Although it's raining, I'm here."],0.85);
  say("thoughZh","虽然在下雨，我还是来到了现场。这次，下雨是他承认的事实。",["*Although* it's raining, I'm here."],1.5);
  ask("check2","判断已知事实","rainZh","设计师还在等报价。根据这句话，能确认价格上涨了吗？",{
    "sentence":"Even if the price goes up, we'll buy it.","pieces":["还不能确认","已经涨了","不会涨"],"answer":"还不能确认","hint":"把可能发生的事和说话人的决定分开。哪件还只是假设？","gloss":"price 价格 · go up 上涨 · buy 买"
  });
  read("price","Even if the price goes up, we'll buy it.",["Even if the price goes up, we'll buy it."],0.85);
  say("priceZh","就算价格上涨，我们也会买。确定的是购买意愿，价格到底涨不涨，还没有答案。",["*Even if* the price goes up, we'll buy it."],1.5);

  part("让步句里的连接选择");
  say("writing","写稿的时候，中文常说虽然，可是。英语里直接接主句就够了。也可以换一种连接方式。",["Although it's late, we'll continue."],1.54);
  read("continue","It's late, but we'll continue.",["It's late, but we'll continue."],0.85);
  say("continueZh","天晚了，不过我们还会继续。两种写法选一种就好。用虽然领出背景，主句前就不再叠加但是。",["*Although* it's late, we'll continue.","It's late, *but* we'll continue."],1.6);
}
