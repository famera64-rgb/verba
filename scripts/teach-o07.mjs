export function teachO07({part,say,read,ask}){
  part("引述者与报道者");
  say("lead","夜市延长了营业时间。有人读完新闻说，记者不喜欢夜市。我们来听听记者到底写了什么。",["社区新闻 · 夜市延时"],1.14);
  read("fact","The market now closes at eleven.",["The market now closes at eleven.","Some residents say it is too noisy.","Vendors say the extra hour helps them."],0.98);
  read("residents","Some residents say it is too noisy.",["The market now closes at eleven.","Some residents say it is too noisy.","Vendors say the extra hour helps them."],0.94);
  read("vendors","Vendors say the extra hour helps them.",["The market now closes at eleven.","Some residents say it is too noisy.","Vendors say the extra hour helps them."],1.08);
  say("when","夜市现在十一点收摊。第一句只交代时间。后面两句，记者让两拨人开口了。",["The market now closes *at eleven*.","Some residents say it is too noisy.","Vendors say the extra hour helps them."],1.12);
  say("complain","有人嫌吵。谁呢？顺着「说」这个动作往前找，是一些居民。",["The market now closes at eleven.","*Some residents* say ~it is too noisy~.","Vendors say the extra hour helps them."],1.2);
  say("plus","摊主说，多开这一个钟头，对他们有帮助。这是另一拨人的看法。",["The market now closes at eleven.","Some residents say it is too noisy.","*Vendors* say ~the extra hour helps them~."],1.14);
  say("voice","记者把两种声音都写进来了。单凭这三句，还看不出记者自己站在哪一边。",["The market now closes at eleven.","~Some residents say~ it is too noisy.","~Vendors say~ the extra hour helps them."],1.3);

  part("句中插入的消息来源");
  say("lead2","有些报道会把说话人塞进句子中间。先把这句话读顺。",["交通专栏 · 新车道"],1.14);
  read("lane","The new lane, according to cyclists, is safer.",["The new lane, according to cyclists, is safer."],0.98);
  say("apart","略过中间这一小段，读到的是，新车道更安全。",["The new lane is safer.::暂放 · according to cyclists"],1.07);
  say("restore","把刚才那段放回去。据骑车的人说，新车道更安全。少了来源，就容易把别人的评价读成作者的断言。",["The new lane, *according to cyclists*, is safer."],1.2);
  say("mark","还有一种写法，作者也会亲自表态。听听后半句。",["一篇署名评论"],1.14);
  read("writer","Drivers say the road is too narrow.",["Drivers say the road is too narrow.","I agree with them."],0.94);
  read("agree","I agree with them.",["Drivers say the road is too narrow.","I agree with them."],1.03);
  ask("check1","辨认作者的态度","writer","作者在哪一句明确表了态？请圈出那一整句。",{
    "sentence":"Drivers say the road is too narrow. I agree with them.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@7-10","hint":"先把司机的话放在一边，看看作者为自己的态度用了什么词。","gloss":"narrow 狭窄 · agree 赞同"
  });
  say("my","司机觉得路太窄。我赞同他们。到第二句，咱们才有依据说，作者也持这个看法。",["Drivers say the road is too narrow.","*I agree with them.*"],1.33);

  part("转述时保留分歧");
  say("switch","请你接手这条校园消息。两边意见不同，你怎样转述，才不会把话安错人？",["午休时间 · 两种声音"],1.14);
  ask("check2","转述双方观点","switch","试着用一句中文把两边的意思都说清楚。",{
    "sentence":"Parents want a longer lunch break.\nTeachers worry that afternoon classes would end later.","kind":"retell","listen":true,"action":"对照转述","translation":"家长希望午休能长一点，老师则担心下午放学会更晚。","points":[{"label":"家长的愿望","source":"Parents want","target":"家长希望","why":"希望延长午休，不等于已经延长。"},{"label":"教师的顾虑","source":"Teachers worry","target":"老师则担心","why":"教师担心一种可能的后果，文中没说教师反对延长午休。"}],"alternative":"也可以从「老师担心」说起，保留双方的态度就好。","hint":"两边各自在意什么？哪一件事还只是担心？","gloss":"lunch break 午休 · worry 担心"
  });
  say("long","家长希望午休长些。老师呢，担心下午会更晚放学。",["*Parents* want a longer lunch break.","*Teachers* worry that afternoon classes would end later."],1.36);
  say("scope","这里的担心，还不能写成学校已经决定推迟放学。分清是谁说的，接着就得问，他说得有多肯定。",["Parents want a longer lunch break.","Teachers *worry* that afternoon classes would end later."],1.42);
}
