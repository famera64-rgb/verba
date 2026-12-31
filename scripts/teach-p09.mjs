export function teachP09({part,say,read,ask}){
  part("分句前先找完整的意思");
  say("intro","帮朋友读一则交通消息。英文只有一句，中文一口气念完有点累。咱们试试分开说。",["河口 · 交通简讯"],1.14);
  read("report","After the storm passed, the port said that ferries could sail again.",["After the storm passed,","the port said that ferries could sail again."],1.28);
  say("sense","风暴过后，港口方面说，渡轮可以复航了。前面说发生了什么。后面是谁说了什么。",["*After the storm passed,*","the port said that ferries could sail again."],1.34);
  say("split","先把风暴这件事说完。风暴过去了。港口方面说，渡轮可以复航了。听，中文分成了两句。",["After the storm passed,::风暴过去了。","the port said that ferries could sail again.::港口方面说，渡轮可以复航了。"],1.26);
  say("risk","有个地方却不适合直接画句号。只说「港口方面说」，听的人还得等它说了什么。",["After the storm passed,","*the port said* that ferries could sail again."],1.28);
  say("mode","再留心这个词。可以复航，跟已经有船开出去了，差得可不小。",["After the storm passed,","the port said that ferries *could* sail again."],1.39);
  say("practice","再看一条。先把发生的事情说完，后面的一整条消息留给发言人。",["交通简讯 · 隧道"],1.14);
  ask("check1","试一个停顿","split","先把背景单独译成一句。请点出这部分最后一个词。",{
    "sentence":"When the tunnel reopened, officials said that traffic might increase.","selection":{},"answer":"@3","hint":"先交代发生了什么，发言人的身份留在后半句。","gloss":"tunnel 隧道 · reopen 重新开放 · official 官员"
  });
  read("tunnel","When the tunnel reopened, officials said that traffic might increase.",["When the tunnel reopened,","officials said that traffic might increase."],1.04);
  say("zh","隧道重新开放了。官员们说，车流量可能会增加。这样一断，既没拆散后面的消息，也没把预测说成事实。",["When the tunnel reopened,::隧道重新开放了。","officials said that traffic *might* increase.::官员们说，车流量可能会增加。"],1.35);

  part("两种断法里的同一个说话人");
  say("news","接下来，听听司机们对新桥的看法。你可以先说背景，也可以在转折那儿停。先试一种就行。",["桥头 · 司机的看法"],1.14);
  say("work","说完以后，试着换一种断法。看看说话的人还清不清楚。",["读一遍 · 译成两句"],1.14);
  ask("check2","比较两种断法","news","请把这条消息分成两句中文，保留原来的说话人。",{
    "sentence":"After the new bridge opened, drivers said that trips were shorter but that tolls were higher.","kind":"retell","listen":true,"action":"对照两种断法","translation":"新桥通车了。司机们说，路程短了，过桥费却涨了。","divisions":[{"label":"先交代背景","after":"bridge opened,"},{"label":"在转折处停","after":"were shorter","translation":"新桥通车后，司机们说路程短了。不过他们也说，过桥费涨了。","targets":["新桥通车后","司机们说","过桥费涨了"]}],"points":[{"label":"背景","source":"After the new bridge opened","target":"新桥通车了","why":"单独说成一句，或在句首带过，时间顺序都保留了。"},{"label":"来源","source":"drivers said","target":"司机们说","why":"两件事都是司机们说的。分开译也要保留这个意思。"},{"label":"第二项评价","source":"that tolls were higher","target":"过桥费却涨了","why":"第二个连接词仍接着前面的「说」，后一项也属于司机们的评价。"}],"alternative":"短线标出这一种断法。换个位置，试读一下中文是否还连贯。","hint":"试着先说清什么时候，再说谁觉得有了哪些变化。","gloss":"trip 路程 · toll 通行费"
  });
  say("show","要是先说新桥通车了，下一句开头交代司机们说，后面的两点就都有了出处。",["After the new bridge opened,","*drivers said* that trips were shorter","but that tolls were higher."],1.28);
  say("twice","要是在转折这儿停，第二句话可以补上「他们也说」。这样就不会让人误会，涨价是记者自己的判断。",["After the new bridge opened,","drivers said that trips were shorter","*but that* tolls were higher.::不过他们也说，过桥费涨了。"],1.43);
  say("clue","看看这两个词。说的内容有两项，转折后又引出一项，仍在司机们说的话里面。",["After the new bridge opened,","drivers said *that* trips were shorter","but *that* tolls were higher."],1.37);

  part("换个句式独立分译");
  say("swap","这回没有时间开头了。要发给同事的是一则搬迁消息。先自己定在哪儿停。",["新办公室 · 一则消息"],1.14);
  ask("check3","分译新消息","swap","请把整句转给同事，再看换一种说法行不行。",{
    "sentence":"The company, which moved in May, says that the new office could cut costs.","kind":"retell","listen":true,"translation":"公司五月搬了家。公司表示，新办公室有望降低成本。","points":[{"label":"事实","source":"which moved in May","target":"五月搬了家","why":"可以先交代已经发生的事。"},{"label":"归属","source":"says","target":"表示","why":"把是谁作的判断带回来。"},{"label":"程度","source":"could","target":"有望","why":"可能省钱，还没有说已经省了。"}],"alternative":"也可以说「公司五月搬了家。据公司介绍，换了新办公室，成本也许能降下来」。","hint":"搬迁是已经发生的事。省下费用是谁的预测？","gloss":"move 搬迁 · cut costs 降低成本"
  });
  say("may","公司五月搬了家。这是已经发生的事，可以先讲。",["The company, *which moved in May*,","says that the new office could cut costs."],1.17);
  say("might","公司表示，新办公室有望降低成本。先把意思读完整，再决定中文怎么断。断开了，谁在说、说得多肯定，都要留住。",["The company, ~which moved in May~,","*says that the new office could cut costs.*"],1.48);
}
