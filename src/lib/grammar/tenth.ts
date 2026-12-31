import type {PracticeGuide} from "./lesson-guide";

export const tenthLessons={
  M01:{
    title:"一般疑问句",steps:4,cover:["Before the trip","消息还没确认，","该把哪个词放到前面？"],
    goal:"能从陈述句里找出提问要用的动词，把一句话改成问句，也能从问句还原原来的事。",
    topics:[["be 和整个主语",0,"turn"],["多个动词一起出现",1,"waitZh"],["一般现在时的提问",2,"pair"],["提问时保留过去的意思",2,"time"],["还原过去的陈述",2,"busZh"],["还原能力的表达",1,"driveZh"]],
    summary:[
      {heading:"确认一件事",rule:"一般疑问句通常用来确认一件事是否属实。be 作主要动词时，放到整个主语前。还原陈述时把它放回主语后。",
        examples:[["Mia is ready. → *Is* Mia ready?","米娅准备好了。→ 米娅准备好了吗？"]]},
      {heading:"先看能不能直接提问",rule:"有助动词或情态动词时，通常把第一个移到主语前。保留其他动词的形式和原来的顺序。",
        examples:[["*Will* Mia be waiting here?","米娅到时候会在这里等吗？"],["*Can* Ben drive?","本会开车吗？"]]},
      {heading:"需要另加助动词时",rule:"普通动词的一般现在时用 do，第三人称单数用 does。一般过去时用 did。主语后的普通动词都用原形。",
        examples:[["*Does* Ben drive to work?","本开车上班吗？"],["*Do* they drive to work?","他们开车上班吗？"]]},
      {heading:"把问题还原为普通肯定句",rule:"去掉为提问加的 do、does 或 did，根据主语、时间恢复动词形式。留意不规则的过去式。",
        examples:[["Did Ben take the bus? → Ben *took* the bus.","本乘公交车了吗？→ 本乘了公交车。"]]}
    ]
  },
  M02:{
    title:"特殊疑问句",steps:4,cover:["A missed call","同一通电话，","两种「谁」"],
    goal:"能先找出要问的成分。问谁做了这件事、问动作指向谁，语序各不相同。",
    topics:[["谁做了这件事",0,"gap"],["谁是动作的对象",1,"did"],["两个问题的答案",1,"contrast"],["地点和助动词",2,"whereZh"],["事物也能作主语",2,"whatZh"]],
    summary:[
      {heading:"要问什么，先找缺口",rule:"特殊疑问句询问具体的信息。问人常用 who，问事物用 what，问时间用 when，问地点用 where。",
        examples:[["*When* does the bus leave?","班车什么时候开？"]]},
      {heading:"疑问词本身就是主语",rule:"普通肯定式的主语问句通常保留陈述句的谓语顺序，不另外加 do、does 或 did。强调和否定问句另有用法。",
        examples:[["*Who* called Ben?","谁给本打了电话？"],["*What* happened?","发生了什么？"]]},
      {heading:"问宾语、时间或地点",rule:"原来的主语还在。一般的直接问句用疑问词起头，后面接一般疑问句的语序。口语里 who 也常用来问宾语。",
        examples:[["Who *did Mia call*?","米娅给谁打了电话？"],["Where *are they*?","他们在哪儿？"]]}
    ]
  },
  Q09:{
    title:"选择疑问句",steps:4,cover:["Making a choice","同伴给了两个时间，","光说「可以」够吗？"],
    goal:"能听出对方是要你选一个，还是只想确认有没有可能，并给出足够的信息。",
    topics:[["找出完整的选项",0,"busZh"],["选定一项",0,"lateZh"],["确认是否可行",1,"shift"],["把决定留给对方",2,"eitherZh"],["提出新选择",2,"neitherZh"]],
    summary:[
      {heading:"选择疑问句给出选项",rule:"or 常连接两个或更多选择。先找并列的是人、事物、动作还是时间。口语里有时会只说选项。",
        examples:[["Do you want *the early bus or the late bus*?","你要早班车还是晚班车？"],["*Eight or nine*?","八点还是九点？"]]},
      {heading:"按对方需要的信息回答",rule:"让你选时，通常直接说选择。若只确认至少有一项可行，也可以回答是否。要结合前后文判断。",
        examples:[["*Saturday* works for me.","我周六可以。"],["*Yes, I am.*","是的，我有空。"]]},
      {heading:"两项都行或都不行",rule:"两种选择任一种都可以，说 either。两种都不合适，说 neither，还可以提出新选项。",
        examples:[["*Either* is fine.","哪一个都行。"],["*Neither*. How about ten?","都不行。十点怎么样？"]]}
    ]
  },
  Q10:{
    title:"附加疑问句",steps:4,cover:["Just checking","你已经有个判断，","怎么请人确认一下？"],
    goal:"能从一句判断里找到肯否、动词和主语，接上常用的反意疑问句。",
    topics:[["事物和代词",0,"pronoun"],["普通动词的现在时",1,"rebuild"],["否定和过去时",2,"missZh"],["句中的否定意思",2,"neverZh"],["确认能力",1,"mapZh"]],
    summary:[
      {heading:"反意疑问句",rule:"先给出判断，再用短问句求证。常见反意问法前肯后否、前否后肯。never 等含否定意义的词也算否定。其他语气还有不同问法。",
        examples:[["You never drive, *do you*?","你从不开车，对吧？"]]},
      {heading:"与前面的动词呼应",rule:"有 be、助动词或情态动词时，短问句通常沿用相应的词。普通动词的一般现在时、一般过去时用 do、does、did 的相应形式。",
        examples:[["Ben knows the way, *doesn’t* he?","本知道路，对吧？"],["They left yesterday, *didn’t* they?","他们昨天走了，对吧？"]]},
      {heading:"动词在前，代词在后",rule:"主语通常换成对应的人称代词。动词的人称、数、时态要配得上。否定的短问句通常用缩略形式。",
        examples:[["The station isn’t far, *is it*?","车站不远，对吧？"],["Mia can drive, *can’t she*?","米娅会开车，对吧？"]]}
    ]
  },
  Q11:{
    title:"祈使句",steps:4,cover:["At the gate","只说「在这里等」，","谁要等？"],
    goal:"能看懂标牌里的指令，也能用动词原形说出请求、提醒和禁止。",
    topics:[["找出被提醒的人",0,"listener"],["祈使句的动词",0,"form"],["请求保持一种状态",1,"careZh"],["禁止一个动作",2,"runZh"],["提醒同伴放松",2,"lateZh"]],
    summary:[
      {heading:"指令通常省去主语",rule:"用祈使句请人做事、给建议或发指令，通常省去主语 you，动词用原形。听话人可以是一个人或一群人。",
        examples:[["*Enter* here.","从这里进入。"]]},
      {heading:"状态和语气",rule:"提醒对方保持某种状态，常用 be 加形容词。please 放在句首或句末可以让口气缓和些，是否得体也要看语境。",
        examples:[["*Be* careful!","小心！"],["*Please* open the door.","请开门。"]]},
      {heading:"不要做某事",rule:"常用 Don’t 加动词原形，正式标牌也可以写 Do not。表示状态时别漏掉 be。",
        examples:[["*Do not* run.","请勿奔跑。"],["*Don’t be* late.","别迟到。"]]}
    ]
  },
  Q12:{
    title:"感叹句",steps:4,cover:["A first look","看到眼前的湖，","怎么说「真美」？"],
    goal:"能给同一幅景色换两种说法。先看想突出整个事物，还是它的特点或动作的程度。",
    topics:[["形容词和冠词",0,"one"],["不可数名词",1,"skyZh"],["名词短语和特点",2,"beautyZh"],["动作的程度",2,"flyZh"],["保留陈述语序",2,"beautyZh"]],
    summary:[
      {heading:"用 what 带出名词短语",rule:"常用 What 加名词短语感叹。单数可数名词通常要加 a 或 an，按冠词后面紧接的发音选择。",
        examples:[["What *an amazing island*!","多美妙的一座岛啊！"]]},
      {heading:"复数或不可数名词",rule:"名词是复数，或这里表示不可数的事物时，不加 a 或 an。",
        examples:[["What tall *trees*!","树好高啊！"],["What lovely *weather*!","天气真好！"]]},
      {heading:"用 how 突出程度",rule:"常用 How 加形容词或副词。后面可以跟主语和动词，通常用陈述语序。意思明确时可以只说感叹的部分。",
        examples:[["How *beautiful* the lake is! / How *beautiful*!","这湖真美！真美！"],["How *high* they fly!","它们飞得真高！"]]}
    ]
  },
  Q13:{
    title:"口语缩略与简答",steps:5,cover:["A quick reply","说得这么短，","怎么知道省掉了什么？"],
    goal:"能把常见缩略形式展开，听懂答话里省去的内容，也能按照自己的身份自然简答。",
    topics:[["看清缩掉的部分",0,"same"],["从内容还原 ’s",1,"compare"],["肯定简答的结尾",2,"keep"],["否定简答与时态",3,"aZh"],["回答有关能力的问题",2,"canZh"],["找出没重复的内容",3,"restore"]],
    summary:[
      {heading:"缩略和省略不同",rule:"缩略把常一起说的词合写，撇号标出省去的字母。简答则省去对方已经知道的内容，要从前文找回。",
        examples:[["We’re here. → We *are* here.","我们到了。"],["We *aren’t* late. / *We’re* not late.","我们没迟到。"]]},
      {heading:"从后面的词还原 ’s",rule:"’s 可以是 is 或 has。后面直接说位置时常是 is。表示已经做了某事，和过去分词组成完成时的是 has。要结合句意。",
        examples:[["She’s at the gate. → She *is* at the gate.","她在大门口。"],["She’s left her bag here. → She *has* left her bag here.","她把包落在了这儿。"]]},
      {heading:"简答先换视角，再配动词",rule:"问到自己时换成 I 或 we。保留与原问题呼应的 be、助动词或情态动词。肯定简答句末的动词通常不能和主语缩写。否定简答可以保留否定缩写。",
        examples:[["Are you here? — Yes, I *am*. / No, I’m *not*.","你到了吗？——到了。／还没到。"],["Did Mia get the tickets? — No, she *didn’t*.","米娅拿到票了吗？——没有。"]]}
    ]
  }
} as const;
export type TenthUnit=keyof typeof tenthLessons;

export const tenthPractice:Record<TenthUnit,PracticeGuide>={
  M01:{
    aids:{"0":{"gloss":"new shop 新店 · open 开着的"},
      "1":{"gloss":"outside 在外面"},
      "2":{"gloss":"cook 做饭"},
      "3":{"gloss":"come 来 · came 是 come 的过去式"},
      "4":{"gloss":"leave 离开 · left 是 leave 的过去式"},
      "5":{"gloss":"swim 游泳"}},
    special:{"0":"neutralOrder",
      "5":"neutralOrder"},
    pairs:{"2":{"choices":["Do","Does"],"correct":"Does","label":"哥哥","nextLabel":"两位妹妹","hint":"哥哥是第三人称单数。"}}
  },
  M02:{
    aids:{"0":{"gloss":"found 找到了 · key 钥匙"},
      "1":{"gloss":"invite 邀请"},
      "2":{"gloss":"Ann 安 · Ben 本 · help 帮助"},
      "3":{"gloss":"practice 练习"},
      "4":{"gloss":"broke 弄坏了 · window 窗户"}},
    special:{"1":"neutralOrder"},
    pairs:{"2":{"choices":["Ann","Ben"],"correct":"Ann","label":"第一问","nextLabel":"第二问","hint":"第一个问题问谁做了这件事。"}}
  },
  Q09:{
    aids:{"0":{"gloss":"gate 大门 · by 在旁边 · lake 湖"},
      "1":{"gloss":"walk 步行 · take the bus 乘公交车"},
      "2":{"gloss":"pen 钢笔 · pencil 铅笔"},
      "3":{"gloss":"park 公园 · café 咖啡馆"},
      "4":{"gloss":"water 水"}},
    selection:{"0":{}}
  },
  Q10:{
    aids:{"0":{"gloss":"bag 包 · heavy 沉的"},
      "1":{"gloss":"work from home 在家工作"},
      "2":{"gloss":"call 打电话"},
      "3":{"gloss":"cook 做饭"},
      "4":{"gloss":"children 孩子们 · swim 游泳"}}
  },
  Q11:{
    aids:{"0":{"gloss":"show 出示 · tickets 票"},
      "1":{"gloss":"close 关上"},
      "2":{"gloss":"patient 有耐心的"},
      "3":{"gloss":"feed 喂 · birds 鸟"},
      "4":{"gloss":"nervous 紧张的"}},
    special:{"3":"neutralOrder"}
  },
  Q12:{
    aids:{"0":{"gloss":"wonderful 精彩的 · game 比赛"},
      "1":{"gloss":"music 音乐"},
      "2":{"gloss":"lovely 可爱的 · flowers 花"},
      "3":{"gloss":"sing 唱 · well 好"},
      "4":{"gloss":"tree 树 · tall 高的"}},
    special:{"4":"neutralOrder"},
    pairs:{"2":{"choices":["How","What"],"correct":"What","label":"第一句","nextLabel":"第二句","hint":"这里形容词后面紧跟名词，整个名词短语一起出现。"}}
  },
  Q13:{
    aids:{"0":{"gloss":"tired 累的"},
      "1":{"gloss":"at home 在家 · eaten 是 eat（吃）的过去分词 · lunch 午饭"},
      "2":{"gloss":"at home 在家"},
      "3":{"gloss":"Tom 汤姆 · run 跑步"},
      "4":{"gloss":"help 帮忙"},
      "5":{"gloss":"call 打电话 · sister 姐妹"}},
    pairs:{"1":{"choices":["has","is"],"correct":"is","label":"第一句的 ’s","nextLabel":"第二句的 ’s","hint":"家是一个地点，后面只说她在哪儿。"}}
  }
};
