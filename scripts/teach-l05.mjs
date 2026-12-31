export function teachL05({part,say,read,ask}){
  part("与眼前事实相反的设想");
  say("home","我住在楼上，没有花园。朋友送了我一包花种，我看了看窗外，忍不住想。",["现在 · 家里没有花园"],1.14);
  read("garden","If I had a garden, I would grow roses.",["If I had a garden, I would grow roses."],0.85);
  say("gardenZh","要是我有个花园，我就种玫瑰。这里的过去式没有把我带回从前。它把眼下没有的条件，变成了一个假设。",["If I *had* a garden, I would grow roses."],1.62);
  say("rule","像这样设想现在，条件里常用过去式。接着用这个助动词加动词原形，说那样一来自己会做什么。",["If I had a garden, I *would grow* roses.::would + 动词原形"],1.54);
  read("were","If I were you, I'd keep the seeds.",["If I were you, I'd keep the seeds."],0.85);
  say("wereZh","如果我是你，我会把种子留着。说这种假设，主语就算是我，也可以用这个形式。口语里也会听到另一种说法。",["If I *were* you, I'd keep the seeds.::非正式口语中也能听到 was"],1.53);
  ask("check1","判断在说哪一刻","rule","房间里现在没有钢琴。这句话里的弹琴，指的是哪个时候？",{
    "sentence":"If we had a piano, I would play something for you now.","pieces":["此时此刻","过去某一天","明天的演出"],"answer":"此时此刻","hint":"看看句末的时间，再想想房间里现在缺了什么。","gloss":"piano 钢琴 · play 演奏"
  });
  read("play","If we had a piano, I would play something for you now.",["If we had a piano, I would play something for you now."],0.85);
  say("playZh","要是有钢琴，我现在就给你弹一曲。看句末的时间，就知道他想的是此刻。",["If we had a piano, I would play something for you *now*."],1.47);

  part("将来的可能性与说话人的态度");
  say("visit","再听两位朋友谈明天的行程。先听第一位。",["明天 · 一位朋友来访"],1.14);
  read("likely","If Jo comes tomorrow, we'll go hiking.",["If Jo comes tomorrow, we'll go hiking."],0.85);
  say("likelyZh","乔明天要是来，我们就去徒步。说话人把她来访当作一个现实的可能。",["If Jo *comes* tomorrow, we'll go hiking."],1.34);
  read("remote","If Jo came tomorrow, we'd go hiking.",["If Jo came tomorrow, we'd go hiking."],0.85);
  say("remoteZh","要是乔明天能来，我们就去徒步了。这一次，说话人觉得她来的希望不大。两句话说的都是明天。",["If Jo *came* tomorrow, we'd go hiking."],1.58);
  say("contrast","第一位在作安排，第二位把它说得更像一种设想。只是把握不同，谁也没有预知明天。",["If Jo *comes* tomorrow, we'll go hiking.","If Jo *came* tomorrow, we'd go hiking."],1.5);
  ask("check2","按态度选表达","contrast","朋友很难请到假。你想把下周一起旅行说成一个希望渺茫的设想，怎么说？",{
    "sentence":"If you ___ next week, we could travel together.","pieces":["are free","were free"],"answer":"were free","hint":"下周还没到。想表达的距离，是对这件事有多大把握。","gloss":"free 有空的 · travel together 一起旅行"
  });
  read("together","If you were free next week, we could travel together.",["If you were free next week, we could travel together."],0.85);
  say("end","你下周要是有空，我们就可以一起旅行了。结果里用表示能够的词，强调有了条件，才有这个机会。",["If you were free next week, we *could travel* together."],1.59);
}
