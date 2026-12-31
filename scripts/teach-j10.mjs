export function teachJ10({part,say,read,ask}){
  part("主语相同时的省略");
  say("lab","进实验室前，老师给了一个提醒。先听完整的说法，留意前后说的都是谁。",["实验室 · 使用机器"],1.14);
  read("full","While you are using the machine, you must wear gloves.",["While you are using the machine, you must wear gloves."],0.85);
  say("fullZh","使用机器时，你必须戴手套。前面是你在用机器，后面是你要戴手套。两边的主语相同。",["While you are using the machine, *you* must wear gloves."],1.54);
  say("trim","在这个时间从句里，主语和后面构成进行时的助动词可以一起省去。你看，划掉这两个词，前后仍然接得上。",["While you are using the machine, you must wear gloves."],1.68);
  read("short","While using the machine, you must wear gloves.",["While using the machine, you must wear gloves."],0.85);
  say("shortZh","使用机器时，你必须戴手套。时间关系还在，主句也说清楚了操作的人。省掉的部分，我们能从下文补回来。",["*While using the machine*, you must wear gloves."],1.48);
  ask("check1","还原指令","shortZh","工具说明书没有明写使用者。哪一种开头保留了原来的操作人和操作时间？",{
    "sentence":"When using this tool, keep both hands dry.","pieces":["When someone else is using this tool","When you are using this tool","When you have finished using this tool"],"answer":"When you are using this tool","hint":"后面的指令是说给读者听的。谁在使用工具？","gloss":"tool 工具 · keep dry 保持干燥"
  });
  read("manual","When using this tool, keep both hands dry.",["When using this tool, keep both hands dry."],0.85);
  say("manualZh","使用这件工具时，双手要保持干燥。发出指令时，主句的你常常不写。真正的使用者还是你。",["When using this tool, keep both hands dry."],1.56);

  part("过去分词前补回被动");
  say("wash","再看一张标签，主句的主语这次是衣服。",["洗护标签 · 注意缩水"],1.14);
  read("label","If washed in hot water, this shirt may shrink.",["If washed in hot water, this shirt may shrink."],0.85);
  say("labelZh","如果用热水洗，这件衬衫可能会缩水。衣服是被洗的对象。补回指衬衫的代词，还要带上构成被动的助动词。",["If washed in hot water, this shirt may shrink."],1.63);
  ask("check2","保留方向","labelZh","这回说的是几块电池。如果使用不当，可能过热。哪组词能补回去？",{
    "sentence":"If ___ used incorrectly, these batteries may overheat.","pieces":["they are","it is","you are"],"answer":"they are","hint":"后面提到复数的电池。它们是被使用的一方。","gloss":"battery 电池 · incorrectly 不正确地 · overheat 过热"
  });
  read("cells","If they are used incorrectly, these batteries may overheat.",["If they are used incorrectly, these batteries may overheat."],0.85);
  say("cellsZh","如果使用不当，这些电池可能过热。补回的是指电池的复数代词和对应的助动词。",["If *they are* used incorrectly, these batteries may overheat."],1.54);

  part("固定表达里省略的主语");
  say("need","还有个短短的提醒。它不能直接照搬前面的主语。",["技术支持"],1.14);
  read("help","If necessary, call the office.",["If necessary, call the office."],0.85);
  say("helpZh","如有必要，给办公室打电话。必要的是打电话这件事，并不是你这个人有必要。这个常见表达通常这样补。",["If necessary, call the office."],1.59);
  say("limit","还原时要找到依据。有连接词、意思对得上，再试着补全。有些开头只是分词交代背景，不必硬说原句一定删了几个词。",["While using … ","If necessary, …"],1.56);
}
