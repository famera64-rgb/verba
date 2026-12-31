import type {Exercise} from "./recorded-lesson";
import type {EighthUnit} from "./eighth";

// Scored answers stay on the server. Keep choice indices stable within a lesson version.
export const eighthTasks:Record<EighthUnit,Exercise[]>={
  S06:[
    {prompt:"电影在周五七点开场。依次补全两处时间。",sentence:"The film is ___ Friday.\nIt starts ___ seven.",options:["in","at","on"],answer:"on / at",reading:"The film is on Friday.",echo:"It starts at seven.",
      hint:"先定位到具体的一天，再定位到时刻。",why:"电影在周五，七点开场。星期几指哪一天，七点指时刻。"},
    {prompt:"假期在八月。补全通知。",sentence:"The break is ___ August.",options:["in","at","on"],answer:"in",
      hint:"这里只说月份，没有给出哪一天。",why:"假期在八月。范围只到月份，跟五月一样。"},
    {prompt:"见面时间是周一下午。",sentence:"We’ll meet ___ Monday afternoon.",options:["in","at","on"],answer:"on",
      hint:"哪一天的下午已经说清了。",why:"我们周一下午见。这里的下午属于特定的一天。"},
    {prompt:"电影持续两个小时。",sentence:"The film lasts ___ two hours.",options:["until","for","by"],answer:"for",
      hint:"两小时是一段时长。",why:"电影持续两小时。后面量的是时长，没说几点结束。"},
    {prompt:"商店一直营业到七点。补全营业时间。",sentence:"The shop is open ___ seven.",options:["for","by","until"],answer:"until",
      hint:"七点是状态持续到的时刻。",why:"商店一直开到七点。这里要说的是营业持续到几点。"},
    {prompt:"老师周五发来这条通知。你周日发出报告，符合要求吗？",sentence:"Please send the report by Monday.",options:["可以","只能周一发","要等周一过了才发"],answer:"可以",
      hint:"周日在周一之前。这里的周一是最迟交稿的时间，还是唯一能交稿的日子？",why:"请最迟周一发报告。周日提前完成也可以。"}
  ],
  S07:[
    {prompt:"说孩子们正在博物馆里面，哪个词明确表示在内部？",sentence:"The children are ___ the museum.",options:["at","in","on"],answer:"in",
      hint:"题目要求比说出地点更具体。",why:"孩子们在博物馆里。这里只说在博物馆那儿还不够明确。"},
    {prompt:"照片贴在墙上。",sentence:"The photo is ___ the wall.",options:["in","at","on"],answer:"on",
      hint:"照片和墙的表面接触。",why:"照片在墙上。表面可以是竖着的。"},
    {prompt:"点出说明小狗从外面跑进去的那个词。",sentence:"The dog ran into the kitchen.",answer:"into",
      hint:"找一个既说方向又说明跨过边界的词。",why:"狗跑进了厨房。这个词同时告诉我们狗从外面到了里面。"},
    {prompt:"小林说她走到了学校。这句话能证明她进了校门吗？",sentence:"I walked to the school.",options:["不能确定","一定进了","一定没进"],answer:"不能确定",
      hint:"句子交代了目的地，有没有明确说跨进校门？",why:"我走到了学校。里面和外面的信息还不够。"},
    {prompt:"先横过一条街，再穿过隧道。依次补全。",sentence:"Go ___ the street.\nWalk ___ the tunnel.",options:["across","at","through"],answer:"across / through",reading:"Go across the street.",echo:"Walk through the tunnel.",
      hint:"留意第二段路是从内部经过，还是只说到了那里。",why:"先过街，再穿过隧道。前面从一侧到另一侧，后面从内部穿行。"}
  ],
  S08:[
    {prompt:"他用钥匙开了门。",sentence:"He opened the door ___ a key.",options:["with","by","to"],answer:"with",
      hint:"钥匙是拿来开门的东西。",why:"他用钥匙打开门。这里引出手里的工具。"},
    {prompt:"先说乘火车出行，再说书包在火车上。",sentence:"We traveled ___ train.\nMy bag is ___ the train.",options:["by","on","with"],answer:"by / on",reading:"We traveled by train.",echo:"My bag is on the train.",
      hint:"先补通用交通方式，再补物品所在的位置。",why:"我们乘火车旅行。我的包在火车上。一个说出行方式，一个说东西在哪里。"},
    {prompt:"先说我们去哪儿，最后说是步行。",sentence:"我们步行去学校。",kind:"order",pieces:["on foot.","go","to school","We"],answer:"We go to school on foot.",reading:"We go to school on foot.",
      hint:"步行有自己的固定搭配。把地点放在走这个动作之后。",why:"我们步行去学校。说步行，用这一整组固定表达。"},
    {prompt:"海报上有几个名字。谁制作了海报？",sentence:"This poster was made by Anna for Tom.",answer:"Anna",
      hint:"想一想，哪个词后面是实际动手的人。",why:"这张海报是安娜为汤姆做的。安娜是制作人，汤姆是她替谁做的。"},
    {prompt:"下面这组词表示什么？",sentence:"a song by Leo",options:["和利奥一起听歌","利奥创作或演唱的歌","用一首歌传消息"],answer:"利奥创作或演唱的歌",
      hint:"前面是一件作品，后面是人名。",why:"这是一首利奥的歌。作品后的这个介词可以引出创作者或表演者。"},
    {prompt:"这里的 with 表示什么关系？",sentence:"I walked home with my sister.",options:["使用工具","完成动作的方式","有人同行"],answer:"有人同行",
      hint:"看走路时和谁在一起。",why:"我和姐姐一起走回家。后面是一起走的人。"}
  ],
  S09:[
    {prompt:"说我们在等火车。",sentence:"We’re waiting ___ the train.",options:["at","for","to"],answer:"for",
      hint:"把等你时的搭配放到这里。",why:"我们在等火车。换成火车，前面表示等待的搭配不变。"},
    {prompt:"车票丢了，先找车票。找到以后，再看票面日期。",sentence:"Look ___ the ticket.\nLook ___ the date.",options:["at","for","in"],answer:"for / at",reading:"Look for the ticket.",echo:"Look at the date.",
      hint:"先找不见的东西，再看已经能看到的日期。",why:"先找车票，再看日期。一个搭配表示寻找，另一个表示把注意力放到眼前的东西上。"},
    {prompt:"她擅长滑冰。用 skate 补出合适的形式。",sentence:"She’s good at ___.",options:["skateing","to skate","skating"],answer:"skating",
      hint:"留意擅长这个搭配的最后一个词。它是介词。",why:"她擅长滑冰。跟跳舞一样，滑冰这个词也要先去掉不发音的字母，再加上新的词尾。"},
    {prompt:"我对摄影感兴趣。",sentence:"I’m interested ___ photography.",options:["in","at","for"],answer:"in",
      hint:"回想对画画感兴趣时用的介词。",why:"我对摄影感兴趣。说对什么感兴趣，别套用擅长的搭配。"},
    {prompt:"点出把“答案”和“问题”连起来的介词。",sentence:"Do you know the answer to this question?",answer:"to",
      hint:"先找到表示答案的名词，再往后看。",why:"你知道这个问题的答案吗？这里的介词和前面的名词是常见搭配。"}
  ],
  C07:[
    {prompt:"下面说的是一名足球教练。点出中心词。",sentence:"He’s a young football coach.",answer:"coach",
      hint:"这一组最终说的是人，哪一个词说的是这个人？",why:"一名年轻的足球教练。运动的名称说明他教什么，中心还是教练。"},
    {prompt:"点首尾两个词，圈出表示“公交车站”的组合。",sentence:"It’s a busy bus stop.",kind:"span",answer:"bus stop",
      hint:"先去掉表示繁忙的词。",why:"一个繁忙的公交车站。先读出公交车站，再说明它很繁忙。"},
    {prompt:"这家厂只占一间小屋，却专门制作大型桌子。什么东西小？",sentence:"It’s a small table factory.",options:["桌子","工厂","两者一定都小"],answer:"工厂",
      hint:"产品很大，厂房只有一间。",why:"这里说的是一家小型桌子厂。先把桌子和工厂合起来，再说整个厂很小。"},
    {prompt:"只有这几个词。能断定规模小的一定是工厂吗？",sentence:"It’s a small bike factory.",options:["一定是","一定不是","还不能断定"],answer:"还不能断定",
      hint:"想一想，小能不能说的是自行车。",why:"可能是规模小的自行车厂，也可能是制造小型自行车的工厂。需要更多背景。"}
  ],
  C08:[
    {prompt:"点出“靠门的”描述的是哪件东西。",sentence:"The bag by the door is heavy.",answer:"bag",
      hint:"问问看，什么东西很重？",why:"门边的包很重。门边这个位置帮人认出说的是哪个包。"},
    {prompt:"点首尾两个词，圈出“在那棵大树下”这一整段。",sentence:"The dog under the big tree is sleeping.",kind:"span",answer:"under the big tree",
      hint:"从表示在下面的词开始，读到树为止。",why:"大树下的狗正在睡觉。大是树的特点，也要放在整段描述里。"},
    {prompt:"最后的短语回答什么问题？",sentence:"We practiced in the gym.",options:["哪座体育馆","哪一组人","在哪儿练习"],answer:"在哪儿练习",
      hint:"先读出我们练习，再看地点说明了谁。",why:"我们在体育馆练习。这里是在交代练习的地点。"},
    {prompt:"几把椅子分放在不同的房间。in the kitchen 帮你分清什么？",sentence:"The chair in the kitchen is broken.",options:["哪把椅子","谁在厨房做事","什么时候坏的"],answer:"哪把椅子",
      hint:"想想看，句子说的是什么东西坏了。",why:"厨房里的椅子坏了。中间的短语说明是哪一把椅子。"},
    {prompt:"我手里正举着相机，运动员两手空空。最后的短语说明什么？",sentence:"I photographed the runner with a camera.",options:["运动员拿着什么","我用什么拍的","谁给我相机"],answer:"我用什么拍的",
      hint:"相机在谁手里？把背景和动作连起来读。",why:"我用相机拍下运动员。背景告诉我们这里说的是拍摄工具。"}
  ],
  B09:[
    {prompt:"点首尾两个词，圈出整个主语，包括说明袋子里装了什么的部分。",sentence:"The bag of apples is heavy.",kind:"span",answer:"The bag of apples",
      hint:"从开头到系动词前，把袋子和里面装的东西都带上。",why:"这袋苹果很重。整个主语包括说明装了什么的那一段。"},
    {prompt:"这回只点主语的中心名词。",sentence:"The price of these tickets is high.",answer:"price",
      hint:"是票本身很高，还是票的价格很高？",why:"这些票的价格很高。票说明是哪一项价格，中心词是价格。"},
    {prompt:"选出和主句系动词配对的中心名词。",sentence:"The pictures on the wall are beautiful.",answer:"pictures",
      hint:"墙只是交代位置。句子实际在夸什么？",why:"墙上的画很美。系动词连起的是画和美这个特点。"},
    {prompt:"谁挥了手？点出主语里的中心名词。",sentence:"The woman behind the two boys waved.",answer:"@1",
      hint:"先把从 behind 开始的位置说明放到一边。谁和 waved 连在一起？",why:"两个男孩身后的那位女士挥了挥手。跨过中间的位置说明，就能把女士和挥手连起来。两个男孩，是用来说明她站在哪儿的。"},
    {prompt:"拿掉地点说明，哪一句保留了原来的主干？",sentence:"The students near the library helped us.",options:["The library helped us.","The students helped us.","We helped the students."],answer:"The students helped us.",
      hint:"谁帮了谁？把说明学生位置的部分暂时放轻。",why:"图书馆附近的学生帮了我们。暂时拿掉地点说明，做事的仍然是学生。"}
  ]
};
