import type {Exercise} from "./recorded-lesson";

export const exercisesB02:Exercise[]=[
  {prompt:"圈出完整的谓语动词组。",sentence:"Sam is washing a cup.",kind:"span",answer:"@1-2",
    hint:"怎样说「正在洗」？看看有没有漏掉帮忙的词，或多圈了洗的东西。",
    why:"萨姆正在洗一个杯子。要说正在洗，两个动词得一起读。后面说洗的是什么，杯子是宾语。"},
  {prompt:"哪一项是完整的谓语动词组？",sentence:"My parents cook dinner at home.",
    options:["cook dinner","cook dinner at home","cook"],answer:"cook",
    hint:"分开想一想，做什么动作，做的是什么，在哪儿做。",
    why:"我父母在家做晚饭。动词自己就能表示做饭。晚饭是做的东西，在家是说地点，这两部分都留在动词组外面。"},
  {prompt:"先找限定动词，再找完整的谓语动词组。哪一项都找对了？",sentence:"The children are building a tower.",
    options:["are 与 building","are 与 are building","building 与 are building"],answer:"are 与 are building",
    hint:"把事情放到过去，哪个词会变？要说全「正在搭」，又需要哪几个词？",
    why:"孩子们正在搭一座塔。换到过去，前面的助动词要变，它是限定动词。找完整的谓语动词组，还要把表示搭建的动词带上。"},
  {prompt:"圈出主句的谓语动词组。",sentence:"The man who drives the bus is talking to Mia.",
    kind:"span",answer:"@6-7",
    hint:"标出的几个词用来认人。这位男士现在正在做什么？",
    why:"开公交车的那位男士正在和米娅说话。开车是为了说明是哪位男士。主句说他正在说话，圈到这里就够了。后面说的是他在跟谁说话。"},
  {prompt:"哪一项是主句的谓语动词组？",sentence:"The children love the stories that Mia tells.",
    options:["love","tells","love the stories"],answer:"love",
    hint:"先把说明是哪几个故事的部分读轻一点。主句说的是孩子们，还是米娅？",
    why:"孩子们喜欢米娅讲的故事。讲故事的是米娅，这是从句里的动作。主句说孩子们喜欢，动词只有一个。故事是他们喜欢的对象。"}
];

export const exercisesB03:Exercise[]=[
  {prompt:"点出说明火车发生了什么的词。",sentence:"The train arrives.",answer:"@2",
    hint:"火车是这句话在说的事物。哪个词说它怎么了？",
    why:"火车到站了。火车是主语。说它到了，这件事就交代清楚了。"},
  {prompt:"every morning 补充了什么？",sentence:"The birds sing every morning.",
    options:["时间","动作的对象","方式"],answer:"时间",hint:"这几个词回答的是「唱什么」「什么时候唱」，还是「怎么唱」？",
    why:"鸟儿每天早晨唱歌。每天早晨说的是什么时候唱。这里没有说唱的是哪一首歌。"},
  {prompt:"从句首圈出完整主语和谓语动词组。",sentence:"The dog runs outside.",kind:"span",answer:"@0-2",
    hint:"找一找谁在跑。最后一个词表示「在外面」，要把地点也圈进去吗？",
    why:"狗在外面跑。说到狗在跑，主干就完整了。最后一个词补充的是地点。"},
  {prompt:"哪句话没有直接宾语？",sentence:"The baby drops a toy.\nThe baby smiles.",
    options:["The baby drops a toy.","The baby smiles."],answer:"The baby smiles.",
    hint:"哪句话里还提到了动作直接涉及的一件东西？",
    why:"第一句说宝宝把一个玩具弄掉了。掉的是一个玩具，这就是直接宾语。第二句说宝宝笑了，主语和动词就把这件事说完整了。"},
  {prompt:"从句首圈出完整主语和谓语动词组。",sentence:"The man in black is sleeping on the sofa.",kind:"span",answer:"@0-5",
    hint:"先分清穿黑衣服的是谁，再把「正在睡觉」的两个词找全。在哪儿睡，另外看。",
    why:"穿黑衣服的男子正在沙发上睡觉。穿黑衣服的，帮我们认人，要跟男子一起留下。正在睡觉，两个动词要一起圈。沙发上说的是地点。"}
];

const roles=["动词的直接宾语","介词的宾语"];
export const exercisesB04:Exercise[]=[
  {prompt:"圈出完整的直接宾语。",sentence:"Sam closes the window.",kind:"span",answer:"@2-3",
    hint:"萨姆关上了什么？说出整个名词短语。",
    why:"萨姆关上了窗户。关的是什么？那扇窗户。整个名词短语作直接宾语，别漏掉窗户前面的小词。"},
  {prompt:"our teacher 在这里作什么？",sentence:"We talk to our teacher.",options:roles,answer:roles[1],
    hint:"先看看表示交谈的动词和老师之间，还有没有别的词。",
    why:"我们和老师交谈。表示交谈的动词后面先接了介词，再带出我们的老师。所以这组词是介词的宾语。"},
  {prompt:"哪句里的 the bus 是直接宾语？",sentence:"The bus stops.\nThe driver stops the bus.",
    options:["The bus stops.","The driver stops the bus."],answer:"The driver stops the bus.",
    hint:"一件事是车停了，另一件事是有人让车停下。哪一句里，车是动作的对象？",
    why:"第一句，公交车停了。车是主语。第二句，司机把公交车停了下来。司机停的是什么？公交车。这时它才是直接宾语。"},
  {prompt:"our teacher 在这里作什么？",sentence:"We visit our teacher.",options:roles,answer:roles[0],
    hint:"表示看望的动词，是怎样带出看望的人的？",
    why:"我们去看望老师。看望谁？我们的老师。这个动词直接带出了看望的对象，中间没有介词。"},
  {prompt:"圈出完整的直接宾语。",sentence:"The girl by the door is reading a long story at home.",kind:"span",answer:"@7-9",
    hint:"读的是一个怎样的故事？在什么地方读，也属于故事的一部分吗？",
    why:"门边的女孩正在家里读一个长故事。读的是什么？一个长故事。这一整组才是直接宾语。门边说明是哪个女孩，在家说明她在哪儿读。"}
];

const doctorRoles=["表语","直接宾语"];
const dog=["The dog smells the food.","The dog smells bad."];
export const exercisesB05:Exercise[]=[
  {prompt:"点出句中的系动词。",sentence:"The soup tastes salty.",answer:"@2",
    hint:"哪个词把汤和它的味道连了起来？",
    why:"汤尝起来是咸的。咸，说的是汤的味道。把汤和这个特点连起来的，是表示尝起来的那个词。它就是系动词。"},
  {prompt:"圈出完整的表语。",sentence:"The room is very bright.",kind:"span",answer:"@3-4",
    hint:"房间有多明亮？把表示程度的词也带上。",
    why:"房间很明亮。明亮说的是房间的特点，前面还加了一个表示程度的词。很明亮，这两个词合起来作表语。"},
  {prompt:"a doctor 在这句话里作什么？",sentence:"My sister knows a doctor.",options:doctorRoles,answer:doctorRoles[1],
    hint:"这句话介绍了姐姐的职业吗？",
    why:"我姐姐认识一位医生。认识，虽然看不出什么动作，也能直接带出对象。医生是姐姐认识的人，所以这里是直接宾语。"},
  {prompt:"哪一句在描述狗身上的气味？",sentence:dog.join("\n"),options:dog,answer:dog[1],
    hint:"先想一想，是狗闻到了什么，还是狗自己闻起来怎么样？",
    why:"第一句，狗闻到了食物的气味。第二句，狗身上的气味很难闻。只有第二句在说狗本身闻起来怎么样。"},
  {prompt:"a doctor 在这句话里作什么？",sentence:"Our neighbor is a doctor.",options:doctorRoles,answer:doctorRoles[0],
    hint:"谁是医生？这个身份说的是谁？",
    why:"我们的邻居是医生。医生就是这位邻居本人。这组词说出了主语的身份，作表语。"}
];

const hats=["They make Leo a hat.","They make a hat for Leo."];
const key=["Ben gives Anna the key.","Anna gives the key to Ben.","Anna gives Ben the key."];
export const exercisesB06:Exercise[]=[
  {prompt:"圈出完整的间接宾语。",sentence:"Lily gives her friend a ticket.",kind:"span",answer:"@2-3",
    hint:"谁接过票？把说明是谁的朋友的词也带上。",
    why:"莉莉给她的朋友一张票。朋友是收票的人。把她的朋友连起来读，这两个词合起来作间接宾语。"},
  {prompt:"圈出完整的直接宾语。",sentence:"We show the children a picture of the moon.",kind:"span",answer:"@4-8",
    hint:"孩子们看到的是什么？别漏掉图上的内容。",
    why:"我们给孩子们看一张月亮的图片。孩子们是看图的人。直接宾语要说全展示的东西，从一张图片一直读到图片上的月亮。"},
  {prompt:"汤姆做这件事是为了谁？",sentence:"Tom makes his mother a card.",options:["Tom","his mother","a card"],answer:"his mother",
    hint:"谁在动手？这张卡片是给谁做的？",
    why:"汤姆给妈妈做了张卡片。汤姆动手，卡片是成品，妈妈才是受益人。"},
  {prompt:"哪一句用了双宾语？",sentence:hats.join("\n"),options:hats,answer:hats[0],
    hint:"两句意思一样。看看人名跟哪个词放在一起。",
    why:"他们给利奥做了一顶帽子。第一句直接说为谁做、做什么，用了双宾语。第二句用介词短语说明为谁做。"},
  {prompt:"安娜把钥匙交给本。选出符合情境的双宾语句。",sentence:key.join("\n"),options:key,answer:key[2],reading:key[2],
    hint:"先核对谁递、谁接，再看看用了哪种说法。",
    why:"安娜把钥匙给了本。第三句先说给谁，再说给什么。第一句把递和接的人说反了。第二句意思对，用的是介词短语。"}
];

const gate=["They paint the gate red.","The gate is red."];
const leader=["We make Leo a team leader.","We make Leo a sandwich."];
export const exercisesB07:Exercise[]=[
  {prompt:"点出感到紧张的人。",sentence:"Anna makes Ben nervous.",answer:"@2",
    hint:"谁引起这种感受？谁有这种感受？",
    why:"安娜让本感到紧张。紧张是本的感受。这里，本是宾语，紧张说明他的状态，作宾补。"},
  {prompt:"哪句里的 red 作宾补？",sentence:gate.join("\n"),options:gate,answer:gate[0],
    hint:"两句都说大门的颜色。大门在哪句里作宾语？",
    why:"第一句，他们把大门刷成红色。红色说明宾语大门刷完的样子，作宾补。第二句，大门是红色的。红色描述主语，作表语。"},
  {prompt:"点出说明保持什么状态的宾补。",sentence:"The bag keeps my lunch warm.",answer:"@5",
    hint:"包给午饭保温。哪一个词说出了午饭的状态？",
    why:"这个包让我的午饭保持温热。温热说的是午饭的状态。我的午饭是宾语，温热就是宾补。"},
  {prompt:"圈出完整的宾补。",sentence:"The children call Eva a great teacher.",kind:"span",answer:"@4-6",
    hint:"孩子们怎么称呼伊娃？把这个称呼选全。",
    why:"孩子们称伊娃为一位优秀的老师。伊娃是宾语。说她是一位优秀的老师，最后三个词要一起作宾补。"},
  {prompt:"哪一句末尾的名词短语作第二个宾语？",sentence:leader.join("\n"),options:leader,answer:leader[1],
    hint:"哪一句说的是给利奥做了另一样东西？",
    why:"第二句，我们给利奥做了个三明治。这是给他做的东西，作直接宾语。第一句，我们让利奥当组长。组长是他的身份，作宾补。"}
];

const places=["附加语","必需成分"];
const library=["回答时重要，动词也要求地点","回答时重要，语法上是附加语","既然是附加语，回答时可以不说"];
export const exercisesB08:Exercise[]=[
  {prompt:"对这里的 puts 来说，by the bed 属于哪一类？",sentence:"Tom puts his shoes by the bed.",options:places,answer:places[1],
    hint:"知道了他放的是鞋，放这个动作还需要交代什么？",
    why:"汤姆把鞋放在床边。只知道放什么，还缺少放到哪儿。床边交代了鞋子的去处，是这里的必需成分。"},
  {prompt:"对这里的 sleeps 来说，by the bed 属于哪一类？",sentence:"The dog sleeps by the bed.",options:places,answer:places[0],
    hint:"先想一想，只说狗在睡觉，动作说清了吗？",
    why:"狗在床边睡觉。睡觉这个动作本身已经说清了。在床边补充睡觉的地点，是附加语。"},
  {prompt:"圈出交代书包去处的完整词组。",sentence:"At school, Amy places her bag under a chair.",kind:"span",answer:"@6-8",
    hint:"学校里有许多地方。书包最后在哪儿？",
    why:"在学校，埃米把包放在一把椅子下面。学校是整个场景。只说椅子还不够，要把表示在下面的词也带上。"},
  {prompt:"哪一组交代了放置动作需要的去处？",sentence:"Sam puts the keys in a bowl every evening.",options:["every evening","the keys","in a bowl"],answer:"in a bowl",
    hint:"分开想想，放什么、放到哪儿、什么时候放。",
    why:"萨姆每天晚上把钥匙放进碗里。钥匙是被放的东西，每天晚上说的是时间。放到哪儿？碗里。"},
  {prompt:"朋友问「放学后你们通常在哪儿等？」怎样理解回答中的 outside the library？",sentence:"We wait outside the library.",options:library,answer:library[1],
    hint:"分别想想，句子够不够完整？朋友知不知道该去哪儿？",
    why:"我们在图书馆外面等。等这个动作本身不要求交代地点，所以这是附加语。可要是没说地点，就没回答朋友的问题。"}
];

const chair=["The chair is by the window.","There is a chair by the window."];
const ticket=["The ticket is in my bag.","There is a ticket in my bag."];
export const exercisesB10:Exercise[]=[
  {prompt:"圈出新介绍的人，带上描述这个人的词。",sentence:"There is a new student in our class.",kind:"span",answer:"@2-4",
    hint:"找到人以后，向左看还有哪些词跟这个名词在一起。",
    why:"我们班有一名新同学。把一名新同学作为一整组圈出来。前面两个词负责引出，后面说的是在哪个班。"},
  {prompt:"给空格选一个合适的词。",sentence:"There ___ three pictures on the wall.",options:["is","are"],answer:"are",
    hint:"要介绍的是画还是墙？",
    why:"墙上有三幅画。墙只有一面，可要介绍的是三幅画，所以用复数形式。"},
  {prompt:"给空格选一个合适的词。",sentence:"There ___ a bag of apples on the table.",options:["is","are"],answer:"is",
    hint:"我们按什么来数？看的是袋，还是袋里的东西？",
    why:"桌上有一袋苹果。苹果说明袋里装的是什么。整组的中心词是袋，只有一袋，所以用单数形式。"},
  {prompt:"第一次向朋友介绍教室。他问「窗边有什么？」怎样回答更直接？",sentence:chair.join("\n"),options:chair,answer:chair[1],
    hint:"你们已经提到过那把椅子了吗？",
    why:"第二句，窗边有一把椅子。朋友还不知道那里有什么，用存在句把椅子介绍出来。第一句说的是那把椅子在哪儿。"},
  {prompt:"你们正在找那张车票。朋友问「车票在哪儿？」怎样回答更直接？",sentence:ticket.join("\n"),options:ticket,answer:ticket[0],reading:ticket[0],echo:ticket[1],
    hint:"这次你们已经知道在找什么了吗？",
    why:"第一句，那张车票在我的包里。先提要找的车票，再说位置。第二句说包里有一张车票，没有指明就是要找的那张。"}
];
