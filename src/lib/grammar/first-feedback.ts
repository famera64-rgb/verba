import type { FirstUnit } from "./first";
import type { Scene } from "./relative";

// Only show a diagnosis after this specific choice. An unsolicited hint
// (or an unfamiliar selection) must not presume what the learner got wrong.
const feedback: Partial<Record<FirstUnit, Record<number, Record<string,string>>>> = {
  A01: {
    1: { fly:"fly 说的是飞这个动作。哪一个词告诉你是谁在飞？" },
    2: { We:"We 说的是谁在做。哪个词告诉你做了什么？", boxes:"boxes 是被打开的东西。哪个词表示打开？" },
    3: { We:"We 是我们。哪个词说出了我们的感受？", cats:"cats 是我们喜欢的动物。哪个词表示喜欢？" },
    4: { 名词:"这里说的是一次散步，还是我们怎么回家？" },
  },
  Q01: {
    1: {is:"is 可以跟在 she 后面。这次是米娅自己在说话。",are:"当面说你会用 are。换成 I，想想米娅怎样介绍自己。"},
    2: {am:"am 和 I 搭配。现在是当面跟对方说话。",is:"即使只对一个人说话，也用 you。想想 You are tired."},
    3: {am:"am 跟 I 搭配。这里说的是她。",are:"把 She is ready. 里的 ready 换成 a teacher，说的还是她吗？"},
    4: {am:"说自己才用 am。这里说的是他们，开头用的是 they。",is:"一个人可以说 She is a teacher. 现在说的是他们。"},
    5: {am:"am 和 I 搭配。谁很开心？",are:"这里只有一个男孩。用 he 代替他，再选一次。"},
    6: {am:"am 和 I 搭配。想想这几个男孩可以换成哪个词。",is:"再看 boys 结尾的 s。现在说的是一个男孩，还是几个？"},
  },
  Q02: {
    1: { dogs:"找到了小狗。往前看看，哪个词和 dogs 一起指这些小狗？" },
    2: { "The dogs":"这是刚才圈出的主语。小狗做了什么？只圈一个词时，在它上面点两次。" },
    3: { "plays tennis":"这两个词说的是做了什么。谁在打网球？" },
    4: {plays:"找到了动作。打什么？把动作和它的内容一起圈起来。",tennis:"tennis 是打的东西。把表示打的动词也圈进来。"},
    5: {is:"找到了动词。猫怎么样？把描述它的词也圈进来。",small:"找到了描述猫的词。它前面的动词呢？"},
    6: {is:"动词找对了。本是什么身份？把这部分也圈进来。","a student":"身份找对了。再往前看，哪个词把它和 Ben 连起来？"},
    7: {swim:"swim 说的是做什么。谁在游泳？"},
  },
  Q03: {
    1: {boy:"boy 是做动作的人。哪个词表示他做的动作？",ball:"ball 是被踢的东西。哪个词表示踢？"},
    2: {ball:"物品找对了。球前面还有一个词，和它一起圈起来。"},
    3: {Leo:"Leo 是伸出援手的人。谁得到了帮助？"},
    4: {We:"We 是读的人。读的是什么？",没有宾语:"读的内容写出来了吗？看看 read 后面的词。"},
    5: {read:"read 是动作。剩下的词有说读什么吗？"},
    6: {open:"open 是打开这个动作。是谁在开门？",door:"door 是被打开的东西。谁在开门？"},
    7: {door:"找到了门。别漏掉和 door 一起的那个小词。"},
  },
  Q04: {
    1: {plays:"这里是直接对你说。想想 you walk 里的 walk 有没有变。"},
    2: {play:"现在说的是 Leo，可以用 he 代替。动词还用原形吗？"},
    3: {plays:"别漏掉 Mia。两个人一起打球，可以用哪个代词代替？"},
    4: {wash:"wash 是原形。Mia 可以换成 she，这里要不要变三单？",washs:"你已经加了 s。看看 wash 末尾的 sh，还缺哪个字母？"},
    5: {try:"Leo 可以换成 he。确定动词要变，再看 y 前面的字母。",trys:"已经注意到要变三单了。r 是辅音字母，能直接加 s 吗？"},
    6: {tries:"拼法没错，但这次主语换成了 they。还需要三单形式吗？"},
    7: {have:"my 是说他和我的关系。真正有车的是谁，能用 he 指他吗？"},
    8: {has:"has 用在三单主语后。这里的女孩们可以换成 she 还是 they？"},
  },
  Q05: {
    1: {"Leo not is at home.":"保留 is 是对的。not 要放在它前面还是后面？","Leo does not at home.":"原句已经有 is。变否定时先把它留下。"},
    2: {"are not":"drink 已经表示喝了。回想一下，like 前面用的是哪一组词？","does not":"找对了动词类型。直接对你说时，you 和哪个帮手搭配？"},
    3: {"do not":"Leo 是一个人，能用 he 代替。回想一下，刚才说 Mia 不喜欢茶时，用的是哪个帮手？"},
    4: {walks:"前面已经有 does 了。走路这个词的原形是什么？"},
    5: {"do not":"Mia 可以换成 she。先选和她搭配的帮手，下一步再看 studies。"},
    6: {studies:"does 已经表示了三单。查词时，studies 要还原成什么？"},
    7: {"do not":"这次动词换成了 has，主语还是 Mia。刚才选的帮手需要换吗？"},
    8: {has:"已经选对 does not。想想说“我有”时，I 后面的动词是什么。"},
    9: {"do not":"tired 说的是状态。看原句，哪一个词把 The boys 和 tired 连了起来？"},
    10: {"are not":"这次说的是打网球。原句的动词是 play，前面还有 are 吗？"},
  },
};

export function firstCheck(unit:FirstUnit,step:number,scene:Scene){
  const wordHints=feedback[unit]?.[step];
  if(scene.kind!=="span")return {...scene,wordHints};
  // A range can contain the right answer as well as unwanted material.
  const hint=unit==="Q02"&&step===5?"把说明猫怎么样的这一整块圈出来。":scene.hint;
  return {...scene,hint,wordHints,rangeFeedback:"bounds" as const};
}
