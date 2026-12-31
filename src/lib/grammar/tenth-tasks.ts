import type {Exercise} from "./recorded-lesson";
import type {TenthUnit} from "./tenth";

// Scored answers stay on the server. Keep choice indices stable within a lesson version.
export const tenthTasks:Record<TenthUnit,Exercise[]>={
  M01:[
    {prompt:"按一般疑问句的语序排好。",sentence:"新店开着吗？",kind:"order",pieces:["open?","the new shop","Is"],answer:"Is the new shop open?",reading:"Is the new shop open?",
      hint:"问的是状态。把表示新店的几个词放在一起。",why:"新店开着吗？表示状态的动词要放到整个主语前面。"},
    {prompt:"学生们将要在外面等。点出提问时要挪动的词。",sentence:"The students will be waiting outside.",answer:"will",echo:"Will the students be waiting outside?",
      hint:"先分出主语和动词组，再找组里的第一个助动词。",why:"学生们到时会在外面等。提问时把表示将来的词提前，正在等的部分保持原样。"},
    {prompt:"两次都问平时的情况，先问哥哥，再问两位妹妹。",sentence:"___ your brother cook?\n___ your sisters cook?",options:["Does","Do"],answer:"Does / Do",reading:"Does your brother cook?",echo:"Do your sisters cook?",
      hint:"动词都是原形。再看每次说的是几个人。",why:"你哥哥做饭吗？你妹妹们做饭吗？先问一个人，再问好几个人，提问的助动词也要换。"},
    {prompt:"对这条消息还不确定。要问她昨晚来了吗，怎么说？",sentence:"She came last night.",options:["Did she came last night?","Did she come last night?","Does she come last night?"],answer:"Did she come last night?",reading:"Did she come last night?",
      hint:"这件事在过去。哪个词已经告诉我们时间了？",why:"她昨晚来了吗？前面的助动词已经是过去式，来这个动词还要用原形。"},
    {prompt:"已经确认米娅昨天确实走了。还原成肯定陈述。",sentence:"Did Mia leave yesterday?",options:["Mia left yesterday.","Mia leaves yesterday.","Mia leave yesterday."],answer:"Mia left yesterday.",reading:"Mia left yesterday.",
      hint:"时间不变。想想撤掉第一个词以后，哪个词要接手表示过去。",why:"米娅昨天走了。撤掉提问的助动词，把离开这个动词变成过去式。"},
    {prompt:"同伴确认他们会游泳。把问题还原成肯定句。",sentence:"Can they swim?",kind:"order",pieces:["can","swim.","They"],answer:"They can swim.",reading:"They can swim.",
      hint:"表示能力的词在陈述句里跟在主语后。",why:"他们会游泳。表示能力的词依然保留，游泳用原形。"}
  ],
  M02:[
    {prompt:"想问昨天谁捡到了钥匙。补全这个问题。",sentence:"Who ___ the key?",options:["found","did found","finds"],answer:"found",reading:"Who found the key?",
      hint:"缺的是做动作的人，把过去表示一次就够了。",why:"谁捡到了钥匙？疑问词就是主语，直接接表示找到的过去式。"},
    {prompt:"你知道她昨天邀请了人，想问被邀请的是谁。",sentence:"她昨天邀请了谁？",kind:"order",pieces:["she","invite yesterday?","Who","did"],answer:"Who did she invite yesterday?",reading:"Who did she invite yesterday?",
      hint:"邀请别人的人已知。把表示过去的助动词放在她前面。",why:"她昨天邀请了谁？问的是宾语。主语还在，前面加助动词，后面用原形。"},
    {prompt:"安帮了本。给两个问题各配一个人名。",sentence:"Who helped Ben?　— ___\nWho did Ann help?　— ___",options:["Ann","Ben"],answer:"Ann / Ben",reading:"Who helped Ben?",echo:"Who did Ann help?",
      hint:"帮人的和受帮助的是两个人。注意两次各保留了哪个名字。",why:"谁帮了本？安。安帮了谁？本。第一句问主语，第二句问宾语。"},
    {prompt:"问他们现在在哪儿练习。",sentence:"___ are they practicing?",options:["Who","When","Where"],answer:"Where",
      hint:"回答会是一个地方。",why:"他们在哪儿练习？问地点，用表示哪里的词，后面保留问句语序。"},
    {prompt:"句子询问什么弄坏了窗户。点出作主语的词。",sentence:"What broke the window?",answer:"What",
      hint:"这里没有另外一个词说明是谁或什么东西做了这件事。",why:"什么弄坏了窗户？要寻找的事物本身就是动作的发出者。"}
  ],
  Q09:[
    {prompt:"同伴给出两个见面地点。请连续选出第二个地点，连同它前面的介词。",sentence:"Shall we meet at the gate or by the lake?",kind:"span",answer:"@7-9",reading:"Shall we meet at the gate or by the lake?",
      hint:"听到或者以后，第二组词从表示在旁边的词开始。",why:"我们在大门口还是湖边见？第二个选项从表示在旁边的介词开始，一直到湖这个词。"},
    {prompt:"同伴要分组登记。你想步行。",sentence:"Will you walk or take the bus?",options:["Yes, I will.","I will walk.","By bus."],answer:"I will walk.",reading:"I will walk.",
      hint:"对方要登记出行方式。告诉他你打算怎么走。",why:"我步行。说清选的是哪个动作，才能把你分到对应的小组。"},
    {prompt:"先统计有笔的人数，再登记笔的种类。两次都答「Yes, I do.」，信息够吗？",sentence:"Do you have a pen or a pencil?",options:["只够第一次","两次都够","只够第二次"],answer:"只够第一次",reading:"Do you have a pen or a pencil?",echo:"Yes, I do.",
      hint:"想想哪一张表只需要打个勾，哪一张还要写工具的名字。",why:"你有钢笔或铅笔吗？回答有，够登记人数。要登记具体哪种，还得报出笔的种类。"},
    {prompt:"你两个地点都方便，想让同伴决定。",sentence:"The park or the café?",options:["The park.","Neither.","Either is fine."],answer:"Either is fine.",reading:"Either is fine.",
      hint:"两个地方都可以，和两个地方都不可以，意思正好相反。",why:"哪个都行。两个地点你都能接受，选择留给对方。"},
    {prompt:"你两种饮料都不想要，想改喝水。",sentence:"Tea or coffee?",options:["Either is fine.","Neither. Just water, please.","Coffee, please."],answer:"Neither. Just water, please.",reading:"Neither. Just water, please.",
      hint:"先排除已有选择，再点自己想要的。",why:"两种都不要。请给我水就好。先说两样都不要，再提出想喝的饮料。"}
  ],
  Q10:[
    {prompt:"用常见的反意问法，确认书包很重。",sentence:"The bag is heavy, ___?",options:["isn’t he","isn’t it","is it"],answer:"isn’t it",
      hint:"前面是肯定。想想用哪个代词指一个书包。",why:"包很沉，对吧？前面肯定，后面换成否定，用代词指回这个包。"},
    {prompt:"用反意问法确认她平时在家工作。",sentence:"She works from home, ___?",options:["doesn’t she","isn’t she","don’t they"],answer:"doesn’t she",
      hint:"普通动词的一般现在时。看看主语是不是第三人称单数。",why:"她在家工作，对吧？普通动词的一般现在时，主语是她，后面要用配套的助动词。"},
    {prompt:"确认他们昨天没有打电话。用反意问法。",sentence:"They didn’t call yesterday, ___?",options:["do they","didn’t they","did they"],answer:"did they",
      hint:"把时间保留下来，肯否换一面。",why:"他们昨天没打电话，对吧？过去式不变，前面是否定，后面接肯定。"},
    {prompt:"点出使前半句有否定意思的词。",sentence:"He never cooks, does he?",answer:"never",
      hint:"留意表示频率的那个词。",why:"他从不做饭，对吧？从不已经表示否定，后面用肯定的短问句。"},
    {prompt:"用反意问法确认孩子们会游泳。",sentence:"The children can swim, ___?",options:["can’t they","can’t it","don’t they"],answer:"can’t they",
      hint:"主语指多个孩子。看清表示能力的词。",why:"孩子们会游泳，对吧？前面表示能力，短问句就用它的否定缩略形式，代词用他们。"}
  ],
  Q11:[
    {prompt:"剧场工作人员对门口排队的人说这句话。谁要把票拿出来？",sentence:"Show your tickets, please.",options:["排队的人","说话的工作人员","站里的司机"],answer:"排队的人",
      hint:"谁正听工作人员说话？",why:"请出示你们的票。主语没有说出来，指的是正在听这句话的人。"},
    {prompt:"标牌请大家关门。选动词的正确形式。",sentence:"___ the door, please.",options:["Closes","Closing","Close"],answer:"Close",
      hint:"请大家做一个动作，用动词原形。",why:"请关门。这里请人关门，动词直接用原形。"},
    {prompt:"请孩子们耐心一点。用祈使句。",sentence:"Please ___ patient.",options:["are","be","is"],answer:"be",
      hint:"耐心是形容词。这里的动词要用原形。",why:"请耐心一点。请人保持某种状态，形容词前面还需要这个动词原形。"},
    {prompt:"排列提示牌上的词，提醒游客。",sentence:"请勿喂鸟。",kind:"order",pieces:["feed","the birds.","Do","not"],answer:"Do not feed the birds.",reading:"Do not feed the birds.",
      hint:"先用完整的两个词表示禁止，再放动作。",why:"请勿喂鸟。标牌上把表示不要的两个词分开写，后面接动词原形。"},
    {prompt:"用否定祈使句安慰同伴，别紧张。",sentence:"___ nervous.",options:["Don’t be","Don’t","Aren’t"],answer:"Don’t be",
      hint:"前面表示不要，后面还要保留表示状态的动词原形。",why:"别紧张。后面是形容词，表示不要的词后面要接动词原形。"}
  ],
  Q12:[
    {prompt:"一场精彩的比赛。wonderful 以辅音开头。",sentence:"What ___ wonderful game!",options:["an","不加冠词","a"],answer:"a",reading:"What a wonderful game!",
      hint:"单数可数名词。冠词紧后面的词以辅音开头。",why:"多精彩的一场比赛啊！比赛在这里是单数，冠词跟着后面形容词的开头发音选。"},
    {prompt:"这里的音乐不按一首一首数。选出自然的感叹句。",sentence:"music",options:["What beautiful music!","What a beautiful music!","How a beautiful music!"],answer:"What beautiful music!",reading:"What beautiful music!",
      hint:"这组词的中心是不可数的音乐。",why:"多美的音乐啊！这里用名词短语感叹，音乐不可数，前面不用单数的冠词。"},
    {prompt:"两次都称赞这些花。依次补上相应的开头。",sentence:"___ lovely flowers!\n___ lovely the flowers are!",options:["What","How"],answer:"What / How",reading:"What lovely flowers!",echo:"How lovely the flowers are!",
      hint:"第一句带出一组以花为中心的词。第二句先突出可爱，再说这些花。",why:"多可爱的花啊！这些花真可爱！第一句带名词短语，第二句先突出形容词。"},
    {prompt:"感叹她唱得真好。点出说明唱得怎么样的副词。",sentence:"How well she sings!",answer:"well",
      hint:"动作是唱，哪个词说的是唱得好不好？",why:"她唱得真好！唱这个动作的程度，用副词来突出。"},
    {prompt:"把感叹句排好，主语和动词保留陈述语序。",sentence:"这棵树真高啊！",kind:"order",pieces:["the tree","is!","How","tall"],answer:"How tall the tree is!",reading:"How tall the tree is!",
      hint:"先突出高，再说主语，最后接动词。",why:"这棵树真高啊！先说出程度，后面是这棵树，再接动词。"}
  ],
  Q13:[
    {prompt:"把 We’re 展开，后面的否定词保留。",sentence:"We’re not tired.",options:["We will","We are","We did"],answer:"We are",reading:"We are not tired.",
      hint:"否定词还在后面。主语是我们。",why:"我们不累。缩在一起的是我们和后面的动词，表示否定的词照旧保留。"},
    {prompt:"展开两处缩写。第一句说她在家，第二句说她已经吃了午饭。",sentence:"She’s at home.　→　She ___ at home.\nShe’s eaten lunch.　→　She ___ eaten lunch.",options:["is","has"],answer:"is / has",reading:"She is at home.",echo:"She has eaten lunch.",
      hint:"位置和已经发生的动作，所需要的动词不同。",why:"她在家。她已经吃过午饭了。前一句说位置，后一句用助动词和过去分词表示已经吃过。"},
    {prompt:"你一个人正在家。选出完整的肯定简答。",sentence:"Are you at home?",options:["Yes, I am.","Yes, I’m.","Yes, you are."],answer:"Yes, I am.",reading:"Yes, I am.",
      hint:"回答说的是你自己。省去地点后，要把句尾的动词说完整。",why:"是的，我在。肯定简答在动词这里就停下来了，要让它能独立站在句尾。"},
    {prompt:"朋友向你打听昨天的运动会。汤姆没跑步，怎么回答？",sentence:"Did Tom run yesterday?",options:["No, he doesn’t.","No, he isn’t.","No, he didn’t."],answer:"No, he didn’t.",reading:"No, he didn’t.",
      hint:"问句开头说的是过去。用对应的否定形式。",why:"他昨天没跑。过去的助动词要保留，否定词可以和它缩在一起。"},
    {prompt:"朋友问你们两个人能不能帮忙。你代表两人回答可以。",sentence:"Can you help?",options:["Yes, we do.","Yes, we can.","Yes, they can."],answer:"Yes, we can.",reading:"Yes, we can.",
      hint:"两个人都包括自己。问的是能不能。",why:"可以，我们能帮忙。换到两个人自己的视角，保留表示能的词。"},
    {prompt:"朋友回答「Yes, she did.」。在问句里连续选出答话省掉的动作和它的对象。",sentence:"Did she call her sister?",kind:"span",answer:"call her sister",reading:"Did she call her sister?",echo:"Yes, she did.",
      hint:"回答里保留了人称和时间。还需要从前面补回做了什么。",why:"她给姐姐打电话了吗？打了。从问题里补回打电话这个动作和对象，就知道她做了什么。"}
  ]
};
