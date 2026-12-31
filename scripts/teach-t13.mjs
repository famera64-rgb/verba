export function teachT13({part,say,read,ask}){
  part("过去视角下的将来");
  say("begin","周三收拾收件箱，我翻到米娅周一的一条语音。注意，她录音的时候是周一。",["周一 · 米娅的留言","周三 · 重听留言"],1.2);
  read("original","I’ll call you tomorrow.",["I’ll call you tomorrow."],0.85);
  say("then","我明天给你打电话。她说的明天，是从周一往后一天，也就是周二。",["周一 · I’ll call you *tomorrow*."],1.35);
  read("retell","On Monday, Mia said she would call me on Tuesday.",["On Monday, Mia said she would call me on Tuesday."],0.85);
  say("retellZh","周一米娅说，她周二会给我打电话。今天虽然已经是周三，但这件事对说话时的她来说还在将来。",["On Monday, Mia said she *would call* me on Tuesday."],1.56);
  say("would","这种从过去看将来的说法，常用这个词加动词原形。时间线上的两天没有变，变的是讲述的角度。",["I ~will call~ …","She *would call* …"],1.52);
  ask("check1","确定当时的将来","retell","周五读到这条记录。按原来的说法，包裹预计哪天到？",{
    "sentence":"On Tuesday, Ben said the parcel would arrive on Thursday.","pieces":["周二","周四","周五"],"answer":"周四","hint":"分清本说话的日期、包裹预计到的日期和你读记录的日期。","gloss":"parcel 包裹 · arrive 到达"
  });
  read("parcel","On Tuesday, Ben said the parcel would arrive on Thursday.",["On Tuesday, Ben said the parcel would arrive on Thursday."],0.85);
  say("when","周二本说，包裹周四会到。周五是你读到记录的日子，不能拿来替换当时的预计。",["On ~Tuesday~, Ben said the parcel would arrive on *Thursday*."],1.5);

  part("过去已有的打算");
  say("plan","也可以直接回忆自己原本的安排，不一定是谁说过一句话。",["回忆周末的安排"],1.0);
  read("visit","I was going to visit my aunt.",["I was going to visit my aunt."],0.85);
  say("visitZh","我那时打算去看望姑妈。这种说法把当时已有的打算带了出来。把表示现在的助动词换到过去，后面接动作原形。",["I ~am~ going to visit …","I *was* going to visit …"],1.5);
  read("parents","We were going to take the train.",["We were going to take the train."],0.85);
  say("parentsZh","我们那时打算坐火车去。主语换成我们，前面的过去式也跟着变。",["We *were* going to take the train."],1.35);
  ask("check2","计划与结果","visit","只读到同事这条旧留言，哪一项适合记入档案？",{
    "sentence":"We were going to open a new store.","pieces":["新店确定开张","计划确定取消","当时有开店的打算"],"answer":"当时有开店的打算","hint":"留言里有没有提到后来到底怎么样？","gloss":"open a store 开店"
  });
  say("store","他们当时计划开新店。这个说法有时让人猜测计划有变，但不能只凭它就断言取消了。",["We *were going to open* a new store."],1.4);

  part("找补充事实");
  say("truth","再回到第一条语音。米娅后来到底打没打？看看后面的通话记录。",["周一 · 说好周二来电"],1.08);
  read("called","She called me on Tuesday morning.",["She called me on Tuesday morning."],0.85);
  say("calledZh","她周二上午打来了。这句才是实际发生的事。读旧消息，先找到当时的打算，再找有没有后续证据。",["She ~would call~ me.::原来的说法","She *called* me.::后来的事实"],1.55);
}
