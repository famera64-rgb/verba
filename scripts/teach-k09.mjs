export function teachK09({part,say,read,ask}){
  part("先读懂里面的否定");
  say("start","有人问编辑，投稿时写错日期这种事到底多不多。听听她怎样挑词。",["核稿时 · 日期写错"],1.1);
  read("rare","It’s uncommon.",["It’s uncommon."],0.85);
  say("inside","这种情况不常见。常见这个词前面多了一小段，意思就变成了不常见。",["common → *un*common"],1.5);
  read("reserved","It’s not uncommon.",["It’s not uncommon."],0.85);
  say("outside","这事并不少见。外面又加了一层否定。现在说话人不接受它很罕见这个判断。",["It’s *not* uncommon."],1.46);
  read("strong","It’s very common.",["It’s very common."],0.85);
  say("difference","这句才直接说非常常见。前面那种说法有时也在强调，可没有足够背景，别自动替人加上非常。",["It’s ~not uncommon~.","It’s *very common*."],1.53);
  ask("check1","避免写过头","reserved","审稿人谨慎地说了这句。哪条标题最能保留他的分寸？",{
    "sentence":"Delays are not uncommon.","pieces":["延误极其普遍","延误并不少见","从来不会延误"],"answer":"延误并不少见","hint":"先读最后一个词，再看看前面的否定排除了什么。","gloss":"delay 延误 · uncommon 不常见"
  });
  read("delays","Delays are not uncommon.",["Delays are not uncommon."],0.85);
  say("careful","延误并不少见。保留原话的分寸，没有擅自加上极其，也没有补具体次数。",["Delays are *not uncommon*."],1.38);

  part("有可能和必然");
  say("plan","再看看明天的计划。场地很难订，朋友这样回答。",["明天还有机会吗？"],1.05);
  read("possible","It’s not impossible.",["It’s not impossible."],0.85);
  say("scope","并不是不可能。先读出不可能，再看看外面怎么否定它。我们知道还有可能，可没有人保证一定能订到。",["impossible::不可能","*not* impossible::并非不可能"],1.53);
  ask("check2","决定是否下结论","possible","同事留下这条评语。只凭这句能把任务登记为轻而易举吗？",{
    "sentence":"The task isn’t impossible.","pieces":["能，肯定很轻松","能，已经完成了","不能，只知道有可能做到"],"answer":"不能，只知道有可能做到","hint":"一件事能完成，就一定容易完成吗？","gloss":"task 任务 · isn’t 是 is not 的缩写"
  });
  say("answer","能做到和做起来轻松是两回事。遇到两层否定，先把每一层读清，再看语气留了多少余地。",["The task *isn’t impossible*."],1.52);
}
