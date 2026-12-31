import type {Exercise} from "./recorded-lesson";
import type {NineteenthUnit} from "./nineteenth";

// The order of options is part of the saved lesson version.
export const nineteenthTasks:Record<NineteenthUnit,Exercise[]>={
  V01:[
    {"prompt":"乔的原话是“我会留下”。哪句保留了她的原话？","sentence":"Jo   “I'll stay.”","options":["Jo said, “I'll stay.”","Jo said she would stay.","Jo asked me to stay."],"answer":"Jo said, “I'll stay.”","reading":"Jo said, “I'll stay.”",
      "hint":"辨认直接引用时，看是谁在引号里说我。","why":"乔说，我会留下。引号里的我仍然是乔自己。"},
    {"prompt":"米娅对我说会帮我。我立即转达，两个代词依次怎么用？","sentence":"Mia → me   “I can help you.”\nMia says ___ can help ___.","options":["you","me"],"answer":"she / me","reading":"I can help you.","echo":"Mia says she can help me.",
      "hint":"谁提供帮助？原来听话的人现在负责转述。","why":"米娅说她可以帮我。她提供帮助，我接受帮助。"},
    {"prompt":"乔在车站说会在这里见我。几分钟后，我仍在原地转述。这里还能指车站吗？","sentence":"Jo says she'll meet me here.","options":["不能，一律得换成别处","能，听话人也知道这里指车站"],"answer":"能，听话人也知道这里指车站",
      "hint":"转述者和原话所指的地点是否仍然一致？","why":"乔说她会在这儿见我。在同一地点，意思也清楚，可以保留这里。"},
    {"prompt":"周二的留言提到明天。周三早上转达，预约仍有效。怎么填？","sentence":"Tuesday   “The clinic opens tomorrow.”\nWednesday   Jo says the clinic opens ___.","options":["tomorrow","yesterday","today"],"answer":"today","reading":"Jo says the clinic opens today.",
      "hint":"周二的下一天是周几？","why":"乔说诊所今天开门。周二说的明天就是周三。"},
    {"prompt":"周三米娅在学校说周四会在这里见我。周四早上我在家转达。约定没变，哪条准确？","sentence":"Wednesday at school   “I'll meet you here tomorrow.”","options":["Mia says she'll meet me here today.","Mia says she'll meet me at school today.","Mia says she'll meet me at school tomorrow."],"answer":"Mia says she'll meet me at school today.","reading":"Mia says she'll meet me at school today.",
      "hint":"把地点定在学校，时间定在周四，再换成今天的说法。","why":"米娅说她今天会在学校见我。换了地方，要把学校说清。换了日期，明天也变成了今天。"}
  ],
  V02:[
    {"prompt":"说话人有没有明确交代本今天的住址？","sentence":"Ben said he lived in York.","options":["没有，过去式也可能是回移","有，他肯定已经搬走","有，他肯定还住在那里"],"answer":"没有，过去式也可能是回移",
      "hint":"问自己，句子有没有交代说话之后发生了什么。","why":"本说他住在约克。回移只交代当时的情况，今天的住址还要核实。"},
    {"prompt":"实地确认博物馆今天仍然免费。想明确保留现在的视角，怎么说？","sentence":"Mia said entry ___ free.","options":["was","is","would be"],"answer":"is",
      "hint":"题目要突出当下仍然成立，不是只复述当时的情况。","why":"米娅说入场免费。现在时明确表达这件事现在依然适用。"},
    {"prompt":"原话表示将会帮忙。请选常规回移的形式。","sentence":"“I will help.”\nJo said she ___ help.","options":["has","would","had"],"answer":"would","reading":"Jo said she would help.",
      "hint":"要表达从说话时往后看，而不是说之前已经帮过。","why":"乔说她会帮忙。过去将来时保留了当时往后的方向。"},
    {"prompt":"先购票，再告诉同伴。圈出突出先买好票的完整动词部分。","sentence":"Ben said he had bought the tickets.","kind":"span","answer":"@3-4",
      "hint":"连同表示完成的助动词一起圈，不包括票。","why":"本说他已经买了票。过去完成时把购票放在说话之前。"},
    {"prompt":"哪件事发生在说话之前，哪件事是他当时的计划？","sentence":"Ben said he had packed and would leave soon.","options":["先离开，准备收拾","两件事都已办完","已收拾好，准备离开"],"answer":"已收拾好，准备离开",
      "hint":"先找完成的动作，再看从那时往后看的部分。","why":"本说他已经收拾好了，很快就走。收拾在先，离开仍是当时的计划。"}
  ],
  V03:[
    {"prompt":"原话问月台是否拥挤，哪个词能引出这个问题？","sentence":"“Is the platform busy?”\nMia asked ___ the platform was busy.","options":["where","whether","when"],"answer":"whether","reading":"Mia asked whether the platform was busy.",
      "hint":"原话可以直接回答是或不是，并没有问时间或地点。","why":"米娅问月台是不是很拥挤。保留是否，后面用陈述语序。"},
    {"prompt":"把昨天的询问写成一句转述。","sentence":"“Where are the lockers?”","kind":"order","pieces":["the lockers","where","were.","Jo asked"],"answer":"Jo asked where the lockers were.","reading":"Jo asked where the lockers were.",
      "hint":"先放提问的人和动作。原来的疑问词后面先放主语。","why":"乔问储物柜在哪里。表示地点的词仍在，主语放在动词前。"},
    {"prompt":"他在确认商店是否开着。请点出连接询问动作和询问内容的那个词。","sentence":"He asked if the shop was open.","answer":"@2",
      "hint":"找出表示是否的词，别把询问的动作选进来。","why":"他问商店当时是否开门。中间这个词引出一般疑问句的内容。"},
    {"prompt":"有人想知道展览几点开始。请转述他刚才的问题。","sentence":"“When does the show start?”\nHe wants to know ___.","options":["when the show starts","when does the show start","when the show start"],"answer":"when the show starts","reading":"He wants to know when the show starts.",
      "hint":"撤去提问用的助动词后，主语和动词仍然要搭配。","why":"他想知道展览何时开始。单数主语在前，动词带相应的单数变化。"},
    {"prompt":"圈出转述里完整的提问内容，包含连接词。","sentence":"Jo asked whether the lift was working.","kind":"span","answer":"@2-6",
      "hint":"从是否这个意思开始，把电梯的情况保留下来。","why":"乔问电梯能不能正常使用。她询问的部分从是否开始，到句尾结束。"}
  ],
  V04:[
    {"prompt":"面试官只想了解应聘者是否会开车，没有让他现在开。哪一条合适？","sentence":"“Can you drive?”","options":["She asked him to drive.","She asked if he could drive.","She told him not to drive."],"answer":"She asked if he could drive.","reading":"She asked if he could drive.",
      "hint":"这里要回答能不能，还是要立刻去做？","why":"她问他会不会开车。这次是了解能力，所以用是否来转述。"},
    {"prompt":"同事出门前提醒我别忘了带票。选择突出提醒的动词。","sentence":"Jo ___ me to bring my ticket.","options":["reminded","asked","allowed"],"answer":"reminded",
      "hint":"原来就应该记住，现在有人特意叮嘱。","why":"乔提醒我带票。转达叮嘱时，提醒这个动词最直接。"},
    {"prompt":"谁要去接客人？点出这个人。","sentence":"Mia asked Ben to meet the guests.","answer":"@2",
      "hint":"提出请求的和需要去接客人的分开看。","why":"米娅请本去接客人。动作的执行人是本。"},
    {"prompt":"把老师让我们不要迟到的意思排成一句话。","sentence":"“Don't be late.”","kind":"order","pieces":["not to","be late.","The teacher","told us"],"answer":"The teacher told us not to be late.","reading":"The teacher told us not to be late.",
      "hint":"指令确实下了。把不要放在迟到这个动作前面。","why":"老师叫我们别迟到。否定词放在不定式标记前面。"},
    {"prompt":"以下哪一项可以填进交班表？","sentence":"Jo asked me to check the lights.","options":["我已修好了灯","乔确认灯坏了","我接到检查灯光的请求，结果未说"],"answer":"我接到检查灯光的请求，结果未说",
      "hint":"提出请求的人没有报告检查的结果。","why":"乔请我检查灯光。可以记录这件任务，还不能替它填写结果。"}
  ]
};
