export function teachH01({part,say,read,ask}){
  part("现在分词跟在名词后面");
  say("start","车站临时换了站台。先听通知，把句子读到最后，再想想谁需要换地方。",["车站广播 · 换站台"],1.14);
  read("call","Passengers waiting for the airport bus should go to gate six.",["Passengers waiting for the airport bus should go to gate six."],0.85);
  say("main","等机场大巴的乘客，请去六号门。先抓住这句提醒，乘客应该去六号门。中间等车的那段，帮我们挑出是哪一批乘客。",["Passengers ~waiting for the airport bus~ *should go* to gate six."],1.47);
  say("who","谁在等车？乘客自己在等。放在名词后面、用来限定这个名词的部分，叫后置定语。这里用的是现在分词短语。",["Passengers *waiting for the airport bus* should go to gate six."],1.52);
  say("expand","也可以用熟悉的定语从句来读。把正在等车的意思说全，通知的内容一样。",["Passengers waiting for the airport bus should go to gate six."],1.48);
  ask("check1","分清两组人","who","再听到一条通知。有人在咖啡馆旁等，有人在售票处旁等，哪组要留下？",{
    "sentence":"Passengers waiting by the ticket office should stay here.","pieces":["两组人都要留下","咖啡馆旁的乘客","售票处旁的乘客"],"answer":"售票处旁的乘客","hint":"找一找等候地点，它紧跟在等车的动作后面。","gloss":"by 在…旁 · ticket office 售票处 · stay 留下"
  });
  read("stay","Passengers waiting by the ticket office should stay here.",["Passengers waiting by the ticket office should stay here."],0.85);
  say("stayZh","在售票处旁等候的乘客请留在这里。地点也得跟着等候这个动作一起读，才知道是哪组人。",["Passengers *waiting by the ticket office* should stay here."],1.53);

  part("分词可以描述状态");
  say("state","换一条旅客须知。注意，分词描述的也可能是一个持续的情况。",["托运行李须知"],1.14);
  read("lost","Bags containing liquids need a special label.",["Bags containing liquids need a special label."],0.85);
  say("lostZh","装有液体的包需要特别的标签。包里装着什么，描述的是状态。这里的现在分词，并不表示包正在做一个动作。",["Bags *containing liquids* need a special label."],1.45);
  say("clock","同样的结构也能放进昨天的事里。时间要看整句话。",["昨天 · 在车站"],1.14);
  read("past","The man carrying a guitar got on first.",["The man carrying a guitar got on first."],0.85);
  say("pastZh","背着吉他的那位男士先上了车。背吉他和上车都发生在过去。现在分词是形式的名字，别用它给整句定时间。",["The man carrying a guitar *got on* first."],1.55);

  part("正在被做的事");
  say("pic","站里有人在拍宣传片。对比一下，拍照的人，和正在被拍的人。",["拍摄现场 · 镜头的两边"],1.14);
  read("photo","The woman taking photos is my aunt.",["The woman taking photos is my aunt."],0.85);
  say("photoZh","正在拍照的女士是我姑姑。她拿着相机，自己在拍。",["The woman *taking photos* is my aunt."],1.37);
  read("filmed","The woman being photographed is my aunt.",["The woman being photographed is my aunt."],0.85);
  say("filmedZh","这回，正在被拍照的女士才是我姑姑。多看一步，后面跟着过去分词，整个结构表达的是正在被拍。",["The woman *being photographed* is my aunt."],1.59);
  ask("check2","核对动作方向","filmedZh","车站正在采访几名运动员。句子里，谁在接受采访？点出这个名词。",{
    "sentence":"The athletes being interviewed are from Leeds.","selection":{},"answer":"@1","hint":"把两个词合起来读成正在被采访，再往前找被描述的人。","gloss":"athlete 运动员 · interview 采访 · Leeds 利兹"
  });
  read("news","The athletes being interviewed are from Leeds.",["The athletes being interviewed are from Leeds."],0.85);
  say("newsZh","正在接受采访的运动员来自利兹。运动员是被采访的一方。先圈完整的修饰语，再看它和前面名词的关系。",["The athletes *being interviewed* are from Leeds."],1.62);
}
