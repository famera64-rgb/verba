export function teachH10({part,say,read,ask}){
  part("检查句首动作的主语");
  say("notice","我在读通知，注意到了上面的日期。草稿写成这样。先别学着用，我们来给它挑个毛病。",["作者想说 · 我读通知时注意到了日期"],1.14);
  read("draft","Reading the notice, the date caught my eye.",["Reading the notice, the date caught my eye.::待修改"],0.85);
  say("draftZh","按原意，是我读通知，日期引起了我的注意。可按平常的读法，句首分词会往后找主句的主语。这里找到的却是日期。",["Reading the notice, *the date* caught my eye.::待修改"],1.62);
  say("odd","日期能读通知吗？读的人明明是我，可主语的位置上没有我。这就叫悬垂修饰。",["Reading the notice, the date caught my eye.::待修改"],1.56);
  say("fix","可以让真正读通知的人来做主语。",["原意 · 我读通知时注意到了日期"],1.14);
  read("right","Reading the notice, I noticed the date.",["Reading the notice, I noticed the date."],0.85);
  say("rightZh","读通知时，我注意到了日期。现在，我既读了通知，也注意到了日期。句子就顺了。",["Reading the notice, *I* noticed the date."],1.6);
  ask("check1","修订草稿","rightZh","作者想说，走回家时我看见了一座塔。哪一版让走路的人也做了主句主语？",{
    "sentence":"Walking home, the tower came into view.","pieces":["Walking home, the tower looked tall.","Walking home, I saw the tower.","Walking home, I passed the station."],"answer":"Walking home, I saw the tower.","hint":"先问自己，是谁在走路？再核对有没有保留看见塔这件事。","gloss":"tower 塔 · come into view 进入视野"
  });
  read("path","Walking home, I saw the tower.",["Walking home, I saw the tower."],0.85);
  say("pathZh","走回家时，我看见了那座塔。保留原来的意思，让我在主语的位置上出现。",["Walking home, *I* saw the tower."],1.47);

  part("保留主句，把背景说完整");
  say("second","也有另一种改法。假如我们很想保留日期引起我注意这个说法，可以让前面的背景有自己的主语和谓语。",["Reading the notice, the date caught my eye.::待修改"],1.14);
  read("while","While I was reading the notice, the date caught my eye.",["While I was reading the notice, the date caught my eye."],0.85);
  say("whileZh","我读通知的时候，日期引起了我的注意。前面有了完整的时间从句，读的人已经说清楚了。",["*While I was reading the notice*, the date caught my eye."],1.65);
  ask("check2","选择修订方法","whileZh","我在车站等车，天开始下雨了。保留下雨这个主句，选合适的开头。",{
    "sentence":"___, it started to rain.","pieces":["Waiting at the station","While I was waiting at the station"],"answer":"While I was waiting at the station","hint":"主句是在说天气，不是说谁在等。怎么让开头明确出现等车的人？","gloss":"station 车站 · rain 下雨"
  });
  read("rain","While I was waiting at the station, it started to rain.",["While I was waiting at the station, it started to rain."],0.85);
  say("rainZh","我在车站等车时，天开始下雨了。前半句说明我在等，后半句说天气，两个主语各自清楚。",["*While I was waiting at the station*, it started to rain."],1.59);

  part("独立结构和说话人的评注");
  say("safe","最后当一回编辑。有两种开头，看上去和主句主语对不上，其实不用改。",["校对 · 先看有没有自己的主语"],1.14);
  read("night","The sun setting, we headed home.",["The sun setting, we headed home."],0.85);
  say("nightZh","太阳落山时，我们往家走。落山的动作前面已经写着太阳。这是有自己主语的独立结构。",["*The sun setting*, we headed home."],1.52);
  read("speaking","Generally speaking, the trains are reliable.",["Generally speaking, the trains are reliable."],0.85);
  say("speakingZh","一般来说，这些列车挺可靠。开头这组词是说话人在评述整句话，相当于一般来说。它不要求列车真的开口讲话。",["*Generally speaking*, the trains are reliable."],1.58);
  ask("check3","决定要不要改","speakingZh","编辑想核对这个开头。应当把它理解成谁的哪种行为？",{
    "sentence":"Strictly speaking, the forecast was wrong.","pieces":["预报员当时在讲话","说话人在限定判断","提醒读者要严肃发言"],"answer":"说话人在限定判断","hint":"严格说来，是在说某人当时的动作，还是在限定作者的判断？","gloss":"strictly 严格地 · forecast 预报"
  });
  read("forecast","Strictly speaking, the forecast was wrong.",["Strictly speaking, the forecast was wrong."],0.85);
  say("forecastZh","严格说来，预报错了。这个开头说明作者怎样评价整句话。先确定它的作用，再决定有没有人放错了位置。",["*Strictly speaking*, the forecast was wrong."],1.56);
}
