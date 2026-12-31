export function teachT11({part,say,read,ask}){
  part("将来完成时的界点");
  say("start","今天才周一，编辑已经在排周五的版面了。他想知道，到周五能收到几篇采访稿。",["今天 · 周一","周五 · 排版"],1.18);
  read("two","By Friday, I’ll have finished two interviews.",["By Friday, I’ll have finished two interviews."],0.85);
  say("twoZh","到周五，我预计会做完两次采访。先把自己放到周五，再回头数一数，预计到那时有两次。",["*By Friday*, I’ll have finished two interviews."],1.55);
  say("limit","这个表示期限的词，给了我们一个界点。可以提前做好，并没有约定两次采访都在周五。",["*By Friday*::到周五时","I’ll have finished two interviews."],1.44);
  say("slots","这里画的是一种可能的安排。下周的实际记录，还得等采访做完再看。",["预计完成两次","具体日期待定"],1.2);
  ask("check1","核对交付信息","two","明天客人抵达前要装好座椅。看到回复，现在能确认哪一点？",{
    "sentence":"We’ll have installed the seats by noon.","pieces":["现在已装好","必须中午才装","预计到中午已装好"],"answer":"预计到中午已装好","hint":"先看说话人站在哪个时间点。今天能查到明天的实际结果吗？","gloss":"install 安装 · seat 座椅 · noon 中午"
  });
  read("seats","We’ll have installed the seats by noon.",["We’ll have installed the seats by noon."],0.85);
  say("seatsZh","我们预计到中午就把座椅装好了。今天只能记为预计，别急着把任务打上完成的勾。",["We’ll have installed the seats *by noon*."],1.48);

  part("will have 和过去分词");
  say("chain","刚才是将来完成时。展开缩写，最前面说将来，接着用原形，最后是过去分词。",["We’ll have installed → We *will have installed*","will + have + 过去分词"],1.52);
  say("one","换成她一个人，前面两部分都保留。最后试试写这个动词。",["She will have …","write → wrote → *written*"],1.38);
  read("written","She’ll have written the report by then.",["She’ll have written the report by then."],0.85);
  say("writtenZh","到那时，她预计会写好报告。前面有表示将来的助动词，所以中间不用换成第三人称单数。",["She *will have* written the report by then."],1.42);
  ask("check2","检查动词链","one","本预计到周三会寄出所有邀请。补出将来完成时。",{
    "sentence":"Ben ___ all the invitations by Wednesday.","pieces":["will have sent","will has sent","will have send"],"answer":"will have sent","hint":"中间需要原形，最后要用寄出的过去分词。","gloss":"send → sent → sent 寄出 · invitation 邀请"
  });
  read("sent","Ben will have sent all the invitations by Wednesday.",["Ben will have sent all the invitations by Wednesday."],0.85);
  say("sentZh","预计到周三，本就会寄出所有邀请。中间是原形，最后这个词才是过去分词。",["Ben will have *sent* all the invitations by Wednesday."],1.48);

  part("某时正在做与已经做完");
  say("end","再听听同一个时间点，两种进度的差别。",["明天下午四点"],0.9);
  read("during","At four, we’ll be editing the report.",["At four, we’ll be editing the report."],0.85);
  say("duringZh","四点时，我们会在编辑报告。这时你看到的是工作中的人。",["At four, we’ll *be editing* the report."],1.38);
  read("after","By four, we’ll have edited the report.",["By four, we’ll have edited the report."],0.85);
  say("afterZh","到四点，我们会把报告编辑好。现在要看的，是预计那时就有的成果。",["By four, we’ll *have edited* the report."],1.46);
}
