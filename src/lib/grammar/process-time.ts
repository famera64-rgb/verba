import type {PairStep} from "./practice";

export const pairsT05:Record<number,PairStep>={
  1:{choices:["was","are","were"],correct:"were",label:"先把两个孩子放回昨天",nextLabel:"再补上跑步的动作",
    hint:"两个孩子可以换成 they。想想跟它搭配的词，再回到昨天。"}
};
export const selectionT05={2:{}};
export const aidsT05={
  0:{gloss:"wait for 等候",wordHints:{"were waiting":"时间对了。再想想，说自己一个人时，前面用哪个词？"}},
  1:{gloss:"children 孩子们 · run 跑步",wordHints:{"were / ran":"前面已经说了是过去，后面还要表示动作在进行。"}},
  2:{gloss:"announcement 广播通知 · begin 开始",wordHints:{"@6":"找到了等的动作。把它前面帮忙的词也圈进来。","@4-6":"they 告诉我们谁在等车，留在动词组合外。"}},
  3:{gloss:"walk home 走回家 · start to rain 开始下雨"},
  4:{gloss:"pack 收拾行李 · make lunch 做午饭"}
};
export const lessonT05={
  title:"过去进行时",steps:4,cover:["Past continuous","电话响的时候，","你在做什么？"],
  goal:"从过去的一刻看正在做的事，把背景动作和新发生的事说在一起。",
  topics:[["回到过去的一刻",0,"change"],["让过去式跟主语搭配",0,"match"],["找到完整的背景动作",3,"sum"],
    ["背景里发生了一件事",1,"scene"],["两个过程的交集",2,"overlap"]],
  summary:[
    {heading:"在过去的某一刻，动作正在进行",rule:"用 was 或 were 加现在分词。I、he、she、it 和单数名词用 was，you、we、they 和复数名词用 were。时间由前面的 was 或 were 表示。",
      examples:[["I *was reading* at eight last night.","昨晚八点我正在看书。"],["We *were waiting* for the bus.","当时我们正在等公交车。"]]},
    {heading:"把背景和新情况接起来",rule:"when 可以引出某件事发生的时间。用一般过去时说那件事，用过去进行时说当时正在做什么。仅凭这两点，还不知道后来有没有继续。",
      examples:[["I *was reading* when the phone *rang*.","电话响的时候，我正在看书。"],["When the lights *went out*, we *were waiting* for the bus.","灯灭的时候，我们正在等公交车。"]]},
    {heading:"两个过程都在进行",rule:"用 while 连接两个有一段时间同时进行的动作。哪一部分放在前面，不能告诉我们谁先开始、谁先结束。",
      examples:[["I *was cooking* while Leo *was washing* the dishes.","我在做饭，利奥同时在洗碗。"]]}
  ]
} as const;

export const aidsD02={
  0:{gloss:"cross the bridge 过桥",wordHints:{"后来一定没过去":"你看到的是过桥的途中。再往后的事，有人告诉你吗？"}},
  1:{gloss:"make a poster 做一张海报"},
  2:{gloss:"finish dinner 吃完晚饭 · come in 进来"},
  3:{gloss:"for ten minutes 持续十分钟"}
};
export const lessonD02={
  title:"进行体",steps:3,cover:["Event or scene","跑了五公里，","还是正在跑？"],
  goal:"围绕同一件事，选择交代一段经历或还原其中一刻，分清哪些结论有依据。",
  topics:[["只看得到过程",1,"hide"],["明确交代成果",2,"sum"],["回到进门时的画面",2,"translate"],["时长和距离",1,"howFar"]],
  summary:[
    {heading:"同一件事，可以从不同的位置看",rule:"一般过去时可以把一次活动当成整体来讲。过去进行时把视线放在活动当中。后来完成了某件事，仍然可以回头描述当时正在做的过程。",
      examples:[["Anna *was writing* a letter when I came in.","我进门时，安娜正在写信。"],["Anna *wrote* a letter.","安娜写了一封信。这句话交代了成果。"]]},
    {heading:"结果要从整句话里找",rule:"过去进行时本身不说明最后有没有完成。即使用一般过去时，也要看句子给出了距离、时长，还是别的信息。",
      examples:[["Leo *ran five kilometres*.","利奥跑了五公里。明确了距离。"],["Leo *ran for half an hour*.","利奥跑了半小时。没有交代距离。"]]}
  ]
} as const;
