export function teachD05({part,say,read,ask}){
  part("结果、数量和过程");
  say("start","下午三点，编辑问我要进度。财务同事也发来一条消息，要我填工时。听听这两个回答。",["编辑 · 进度","财务 · 工时"],1.12);
  read("pages","I’ve written three pages.",["I’ve written three pages."],0.85);
  say("pagesZh","我已经写了三页。这里可以把三页交给编辑看。写的过去分词，是最右边这个形式。",["I’ve written *three pages*.","write → wrote → written"],1.4);
  read("hours","I’ve been writing for three hours.",["I’ve been writing for three hours."],0.85);
  say("hoursZh","我一直在写，写了三个小时。这次可以填工时了，但究竟写了几页，光听这句还不知道。",["I’ve been writing *for three hours*."],1.36);
  say("contrast","同一个下午，说成果、次数，常用现在完成时。把目光放在一直做的事上，常用现在完成进行时。",["I’ve *written* three pages.::成果","I’ve *been writing* for three hours.::过程"],1.55);
  ask("check1","按需要读进度","pages","烘焙店要确认能交货几盒。哪条消息直接回答了这个问题？",{
    "sentence":"I’ve been packing boxes for an hour.\nI’ve packed six boxes.","pieces":["第二条","两条都行","第一条"],"answer":"第二条","hint":"交货单上要填的单位是小时，还是盒？","gloss":"pack 装好 · box 盒"
  });
  read("boxed","I’ve packed six boxes.",["I’ve packed six boxes."],0.85);
  say("six","我已经装好六盒。第一条只说装了一个小时，可能多也可能少。",["I’ve been packing boxes for an hour.","I’ve packed *six boxes*."],1.32);

  part("两种形式都合适的时候");
  say("live","再听一对句子。这次，说话人现在仍然住在这里。",["市民访谈 · 仍住在这里"],0.95);
  read("lived","I’ve lived here for ten years.",["I’ve lived here for ten years."],0.85);
  read("living","I’ve been living here for ten years.",["I’ve lived here for ten years.","I’ve been living here for ten years."],0.85);
  say("both","我在这儿住了十年。两句都能这样理解。第一句陈述居住的事实，第二句更容易让人注意到这段持续的生活。",["I’ve *lived* here for ten years.","I’ve *been living* here for ten years."],1.5);
  ask("check2","不强行二选一","lived","一位仍在职的店员写履历。两句能否都表示在这儿工作了六年？",{
    "sentence":"I’ve worked here for six years.\nI’ve been working here for six years.","pieces":["只有第一句","只有第二句","两句都可以"],"answer":"两句都可以","hint":"这里在数完成了几份工作，还是在说一段经历的长度？","gloss":"work 工作"
  });
  say("overlap","两句都可以。像居住、工作这样的动词，两种形式有时非常接近。看到一段时间，别急着只选一种。",["I’ve ~worked~ here for six years.","I’ve *been working* here for six years."],1.47);

  part("把两种侧重带回过去");
  say("last","把日期往回翻一天。昨天三点开会，大家也问过这两个问题。",["昨天三点 · 开会"],0.92);
  read("written","By three, I had written two pages.",["By three, I had written two pages."],0.85);
  say("count","到三点，我已经写好了两页。昨天那一刻回看，数的是成果。",["By three, I had written *two pages*."],1.33);
  read("writing","I had been writing for an hour.",["I had been writing for an hour."],0.85);
  say("spent","当时我已经写了一个小时。过去的助动词没变，后面换成了表示过程的形式。",["I had ~written~ two pages.","I had *been writing* for an hour."],1.45);
  say("wrap","先确定是从哪一刻回看。再问自己，对方要的是成果，还是活动的过程？",["从哪一刻回看？","数成果，还是看过程？"],1.55);
}
