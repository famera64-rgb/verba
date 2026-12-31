import type {Exercise} from "./recorded-lesson";

// Only the server and the build-time audio tools need the graded answers.
export const exercisesT01:Exercise[]=[
  {prompt:"圈出表示「正在做饭」的完整动词组合。",sentence:"My dad is cooking dinner.",kind:"span",answer:"@2-3",
    hint:"找到表示做饭的词，再看看前面哪个词也在帮它表达「正在」。",
    why:"爸爸正在做晚饭。说做饭的那个词前面，还有一个帮忙的动词。两个词一起圈，晚饭留在外面。"},
  {prompt:"朋友问你在做什么。用现在进行时说「我正在等车」。",sentence:"I ___ waiting for the bus.",options:["are","am","is"],answer:"am",
    hint:"这次你在说自己。想想介绍自己时，跟在大写的 I 后面的是哪个词。",
    why:"我正在等公交车。说我自己，开头两个词连起来，跟介绍自己时一样。后面再接上表示等待的动作。"},
  {prompt:"窗前有两个孩子正在画画。分两步把话补完整。",sentence:"The children ___ ___ by the window.",options:["draws","drawing","draw"],answer:"are / drawing",
    hint:"前面已经选好了。说正在画，表示画画的动词还要加什么词尾？",
    why:"孩子们正在窗边画画。说的是几个孩子，前面用复数对应的形式。画画这个词后面，直接接上表示进行的词尾。"},
  {prompt:"她正在给朋友写信。把 write 变成合适的形式。",sentence:"She is ___ a letter.",options:["writing","writeing","writting"],answer:"writing",
    hint:"想想表示「来」的那个词。先看最后一个不发音的字母怎么处理。",
    why:"她正在写信。写这个词末尾的字母不发音，把它去掉，再接上新词尾。这里不用双写。"},
  {prompt:"把眼前的动作说成一句完整的英语。",sentence:"两只狗正在跑。",kind:"order",pieces:["running.","Two dogs","are"],answer:"Two dogs are running.",reading:"Two dogs are running.",
    hint:"先说谁在跑，再放和两只狗搭配的词，最后说动作。",
    why:"两只狗正在跑。先说两只狗，再把后面两个词连起来读。注意，跑这个词的末尾要双写，再加词尾。"},
  {prompt:"莉莉在说最近参加的课程。只凭这句话，能确定什么？",sentence:"I’m learning Spanish.",options:["她说话时一定正在上课","她这段时间在学西班牙语","她已经学完了这门课"],answer:"她这段时间在学西班牙语",
    hint:"回想一下，那本读到一半的小说。聊天的时候，书一定拿在手里吗？",
    why:"我在学西班牙语。这件事最近在进行。她可能正坐在教室里，也可能正在和你散步。这句话没说她此刻在上课。"}
];

const walk=["Leo is walking home.","Leo walks home."];
const stay=["We stay with our grandparents.","We are staying with our grandparents."];
export const exercisesT02:Exercise[]=[
  {prompt:"同学想了解利奥平常怎么回家。哪句直接介绍他的习惯？",sentence:walk.join("\n"),options:walk,answer:walk[1],reading:walk[1],
    hint:"听的人要了解他一贯的回家方式。把描述眼前这一次的回答留给另一个问题。",
    why:"利奥平常走路回家。问的是他通常怎么回去。就算句子里没有写每天，也可以用一般现在时来介绍习惯。"},
  {prompt:"你正从窗户往球场看。朋友问孩子们在干什么，选出描述眼前动作的说法。",sentence:"The children ___ toward the goal.",options:["run","are running","is running"],answer:"are running",
    hint:"要把眼前这一幕讲给朋友听。选好动词组合后，再看看跑来的是几个人。",
    why:"孩子们正朝球门跑去。你在描述眼前这一刻的动作。主语是几个孩子，前面帮忙的动词也要跟着选对。"},
  {prompt:"家里装修，你们暂住在爷爷奶奶家。哪句更突出这只是过渡安排？",sentence:stay.join("\n"),options:stay,answer:stay[1],reading:stay[1],
    hint:"两句都能说明住在哪儿。你想让对方听出，装修结束就会搬回去。",
    why:"我们正暂住在爷爷奶奶家。装修结束还会搬回去。用进行时，可以让人听出这段生活安排是暂时的。"},
  {prompt:"用同一个动词说两件事。米娅有个弟弟。她正在吃早饭。",sentence:"Mia ___ a little brother.\nShe ___ breakfast.",options:["is having","have","has"],answer:"has / is having",
    hint:"第一个空已经说清了亲属关系。第二句要把此刻吃早饭的动作说出来。",
    why:"米娅有个弟弟。她正在吃早饭。同一个动词，前面说的是亲属关系，用一般现在时。后面说的是眼下正在做的事，用现在进行时。"},
  {prompt:"题目讲明白了。告诉老师，你现在知道答案了。",sentence:"I ___ the answer now.",options:["am knowing","know","knows"],answer:"know",
    hint:"先别管句子末尾的时间词。知道答案，说的是一种状态，还是一个正在展开的动作？",
    why:"我现在知道答案了。知道表示状态。即使说的是现在，通常也用一般现在时。说自己知道，用动词原形。"}
];

export const exercisesT03:Exercise[]=[
  {prompt:"对一位朋友说「你昨天来得很早」。",sentence:"You ___ early yesterday.",options:["was","are","were"],answer:"were",
    hint:"先想和 you 搭配的现在式，再换成它的过去式。",why:"你昨天到得很早。把你换成你们，后面的词也一样。要说昨天，记得把表示现在的形式换成过去式。"},
  {prompt:"昨晚只有安娜在办公室。补上表示过去状态的词。",sentence:"Only Anna ___ in the office last night.",options:["was","is","were"],answer:"was",
    hint:"只说安娜一个人。把她换成 she，再把时间放回昨晚。",why:"昨晚只有安娜在办公室。只说安娜一个人，把平常跟她搭配的那个词换成过去式就可以了。"},
  {prompt:"有人问昨天的行程。把 wait 变成过去式，说我们等了十分钟。",sentence:"We ___ for ten minutes.",options:["wait","waitted","waited"],answer:"waited",
    hint:"看 wait 中间的两个元音字母。这是需要双写的那种词尾吗？",why:"我们等了十分钟。表示等待的动词直接加规则词尾。听到最后多读了一拍，拼写上可没有再加一个辅音字母。"},
  {prompt:"昨天搬了家。move 和 carry 各怎么变？",sentence:"We ___ yesterday. I ___ two boxes.",options:["carryed","carried","carryd"],answer:"moved / carried",
    hint:"看 carry 最后一个字母前面，元音还是辅音？",why:"我们昨天搬家了。我搬了两个箱子。表示搬家的词，跟到达一样，末尾只添了一个字母。表示搬东西的词，和尝试一样，要先换掉最后一个字母，再加词尾。"},
  {prompt:"这辆车昨晚在这里停了一次。选出 stop 的过去式。",sentence:"The bus ___ here last night.",options:["stoped","stopped","stopping"],answer:"stopped",
    hint:"读一读 stop。末尾是一个元音字母读短音，再跟一个辅音字母。",why:"公交车昨晚在这里停过一次。这个词只有一个音节，末尾的辅音字母要再写一次，然后加过去式词尾。"},
  {prompt:"朋友刚问起昨晚的事。用 leave 的合适形式告诉他火车八点开走了。",sentence:"The train ___ at eight.",options:["left","leaves","leaved"],answer:"left",
    hint:"这是不规则变化。回想离开这个词在表里的过去式。",why:"火车八点开走了。问题已经把时间放在了昨晚。这儿用离开的不规则过去式，句子里不用再说一遍昨晚。"}
];

export const exercisesT04:Exercise[]=[
  {prompt:"问几位同学昨晚在不在家。",sentence:"___ you at home last night?",options:["Did","Were","Was"],answer:"Were",
    hint:"先把它说成「你们昨晚在家」。主语后面哪个词可以移到最前面？",why:"你们昨晚在家吗？原来说明人在哪儿的词就能提到前面。主语是你们，提问时搭配不变。"},
  {prompt:"询问本昨天是否提前离开。先选开头，再补动作。",sentence:"___ Ben ___ early yesterday?",options:["leaves","left","leave"],answer:"Did / leave",
    hint:"句首已经交代了过去。表示离开的动词要回到哪一列？",why:"本昨天提前走了吗？提问时，开头的助动词已经表示过去，后面用离开的原形。"},
  {prompt:"昨天他没有打电话。把这件事说完整。",sentence:"He ___ yesterday.",options:["didn’t call","didn’t called","wasn’t call"],answer:"didn’t call",
    hint:"打电话是普通动词。想想否定时谁来承担过去，谁要还原。",why:"他昨天没打电话。表示过去的助动词和否定词缩在一起，后面直接跟打电话的原形。"},
  {prompt:"上周五两家店都没开门。用 be 的否定形式描述当时的状态。",sentence:"The shops ___ open last Friday.",options:["wasn’t","didn’t","weren’t"],answer:"weren’t",
    hint:"主语是好几家店，open 在这里说它们处于什么状态。",why:"上周五这些店没开门。开着说的是状态。先选和几家店搭配的过去式，再把它变成否定。"},
  {prompt:"你昨天确实看了比赛。选一个与问句对应的肯定简答。",sentence:"Did you watch the game?",options:["Yes, I was.","Yes, I did.","Yes, I do."],answer:"Yes, I did.",reading:"Did you watch the game? Yes, I did.",
    hint:"听听问句以哪个词开头。回答时把对方问的 you 换成自己。",why:"你看比赛了吗？看了。对方用过去的助动词提问，你也用它来回答，后面的动作可以省掉。"},
  {prompt:"问「他们昨天忙吗」。按一般疑问句的常用语序组句。",kind:"order",sentence:"他们昨天忙吗？",pieces:["busy yesterday?","they","Were"],answer:"Were they busy yesterday?",reading:"Were they busy yesterday?",
    hint:"先还原成他们昨天很忙，再把可以提问的那个词移到最前面。",why:"他们昨天忙吗？把原来跟在他们后面的那个词放到句首，其余部分按原来的顺序读。"}
];

export const exercisesD01:Exercise[]=[
  {prompt:"你在写本学期仍然有效的就餐指南，选出介绍日常安排的说法。",sentence:"The café ___ at eight every day.",options:["opened","opens","open"],answer:"opens",
    hint:"读者想知道现在几点能去。再看说的是几家咖啡馆。",why:"这家咖啡馆每天八点开门。要介绍现在的安排，用一般现在时。说的是一家店，动词也要跟着变。"},
  {prompt:"翻到去年的校刊。下面这句说的是什么？",sentence:"Last year, the café opened at seven every day.",options:["去年的日常安排","去年某一天的例外","今年的日常安排"],answer:"去年的日常安排",
    hint:"每天告诉你是否重复。再找找，这些天在哪一年。",why:"去年，这家咖啡馆每天七点开门。重复发生的事也可以放在过去。这里的每天，只说去年那段时间。"},
  {prompt:"问题是「上周二那天发生了什么？」补完回答。",sentence:"The first bus ___ late.",options:["arrives","arrive","arrived"],answer:"arrived",
    hint:"回答里省去了日期。把它接在问题后面读一遍。",why:"头班车晚点了。上周二这个时间在问题里。回答说那天的事，动词照样用过去式。"},
  {prompt:"只读这条记录，能确定今天的开放安排吗？",sentence:"The pool closed at six every day last summer.",options:["现在每天六点关","现在一定改时间了","这句话没有说"],answer:"这句话没有说",
    hint:"圈出这份记录覆盖的时间。有没有把今天也包括进去？",why:"去年夏天泳池每天六点关闭。可能沿用，也可能改了。只凭过去的记录，判断不了现在。"},
  {prompt:"编辑班车公告。先写上学期的常规路线，再补现在的路线。",sentence:"Last term, the bus ___ here. Now it ___ at the library.",options:["stop","stopped","stops"],answer:"stopped / stops",
    hint:"现在说的是现行停靠地点。it 代替一辆车。",why:"上学期，班车停在这里。现在停在图书馆。前一句回顾上学期，后一句介绍现行路线。讲到现在，动词也要跟着换回来。"}
];

export const exercisesT05:Exercise[]=[
  {prompt:"朋友问，昨晚八点你在做什么？你当时正在等车。",sentence:"I ___ for the bus.",options:["am waiting","was waiting","were waiting"],answer:"was waiting",
    hint:"把自己放回昨晚八点。先跟 I 搭配，再看等车的动作正在进行。",why:"我那时正在等公交车。时间在昨晚，说的是那一刻正在做的事。前面用跟自己搭配的过去式，后面保留表示等待的进行形式。"},
  {prompt:"看昨天的录像。两个孩子当时正在跑步。先选帮忙的词，再补动作。",sentence:"Two children ___ ___.",options:["ran","run","running"],answer:"were / running",
    hint:"前面已经交代了过去。要让人看到当时正在跑，后面的词怎么变？",why:"两个孩子当时正在跑步。前面要跟两个人搭配。后面表示跑，别忘了双写最后的辅音字母。"},
  {prompt:"站台广播响起时，他们正在等车。圈出完整的动词组合，表示「当时正在等」。",sentence:"When the announcement began, they were waiting for the bus.",kind:"span",answer:"@5-6",
    hint:"找到表示等待的词。把它前面帮忙的词一起圈上，把等的东西留在外面。",why:"广播开始时，他们正在等车。前半句说广播开始，后半句里连着的两个词，才是我们要找的背景动作。"},
  {prompt:"用一个短动作交代雨开始下的那一刻。",sentence:"We were walking home when it ___ to rain.",options:["starts","start","started"],answer:"started",
    hint:"走在回家的路上已经是背景。雨开始下的那一刻也在过去。",why:"我们走在回家的路上，天开始下雨了。走路是当时的背景。开始下雨这件新发生的事，用一般过去时交代。"},
  {prompt:"根据这句话，能确定两件事有什么时间关系？",sentence:"Ben was packing while Anna was making lunch.",options:["两件事有一段时间同时在做","两个人一定同时开始","安娜做完午饭，本才开始收拾"],answer:"两件事有一段时间同时在做",
    hint:"想想两条时间线。只知道有一段重合，还是连起点也给出来了？",why:"本在收拾行李的时候，安娜在做午饭。两件事有一段时间同时进行，谁先开始，谁先做完，句子都没有说。"}
];

export const exercisesD02:Exercise[]=[
  {prompt:"只根据这句话，能确定她过了桥吗？",sentence:"She was crossing the bridge when I saw her.",options:["已经到了对岸","后来一定没过去","不能确定"],answer:"不能确定",
    hint:"你看见她的那一刻，和后来的结果，是同一件事吗？",why:"我看到她时，她正在过桥。她可能继续往前走，也可能中途折返。这句话只告诉我们当时的情景。"},
  {prompt:"记录里明确写着昨天画完了一张海报。哪一句把这个结果也说出来了？",sentence:"We made a poster.\nWe were making a poster.",options:["We made a poster.","We were making a poster."],answer:"We made a poster.",reading:"We made a poster.",
    hint:"一张海报是个看得见的成果。哪句话把做出这张海报当成一件完整的事来讲？",why:"我们做了一张海报。这个说法交代了做出来的成果。只说当时正在做，听的人还不知道后来做完了没有。"},
  {prompt:"你进门时他正在做晚饭。如果后来晚饭做好了，哪句仍然能准确还原你进门时的画面？",sentence:"He finished dinner before I came in.\nHe was cooking when I came in.",options:["He finished dinner before I came in.","He was cooking when I came in."],answer:"He was cooking when I came in.",reading:"He was cooking when I came in.",
    hint:"先把时间停在进门那一刻。另一句说的是你进门之前已经吃完了。",why:"我进门时，他正在做饭。后来做好了，也不妨碍我们把镜头停在做饭的过程中。"},
  {prompt:"他的目标是跑五公里。只听下面这句，能确定什么？",sentence:"He ran for ten minutes.",options:["他跑了十分钟","他完成了五公里","他一定没跑够五公里"],answer:"他跑了十分钟",
    hint:"句子给你的是时间还是距离？做一次记录，也只能记录它说出来的内容。",why:"他跑了十分钟。一般过去时可以交代一段活动。这里明确的是跑了多久，至于跑了多远，得另找证据。"}
];

export const exercisesT06:Exercise[]=[
  {prompt:"电话刚响。你临时决定去接，补全主动回应。",sentence:"I’ll ___ it.",options:["answering","answer","to answer"],answer:"answer",
    hint:"把开头展开。will 后面的动词要用什么形式？",why:"我来接。听到电话才做出决定，很自然就能这样接话。把开头的缩写展开，后面跟接电话的动词原形。"},
  {prompt:"他昨晚已经决定要学开车。补出表示打算的完整结构。",sentence:"He ___ going to ___ to drive.",options:["learns","learn","learning"],answer:"is / learn",
    hint:"开头跟着主语变好了。going to 之后直接接要做的事，动词用原形。",why:"他打算学开车。说他，前面用单数对应的形式。后面说打算做的事，用学习这个动词的原形。"},
  {prompt:"你们已经商量好周末做饭。用 be going to 组句。",kind:"order",pieces:["going to","cook together.","We","are"],sentence:"我们打算一起做饭。",answer:"We are going to cook together.",reading:"We are going to cook together.",
    hint:"先放说话的人。给 we 找到搭配的词，再把打算做的事接上。",why:"我们打算一起做饭。先说我们，选好和我们搭配的词，再把表示打算的部分和做饭这个动作接起来。"},
  {prompt:"下面哪件事，最直接支持朋友关于杯子的预测？",sentence:"Look! That glass is wobbling. It’s going to fall.",options:["杯子正在摇晃","他打算买杯子","昨天打碎了另一个杯子"],answer:"杯子正在摇晃",
    hint:"开头先让你看一眼。找一个现在就能看见的危险迹象。",why:"快看，那个杯子在晃！要掉了。你看到它在晃，就有理由预料接下来会发生什么。这里没有人在制订计划。"},
  {prompt:"同学说「我想蓝队会赢」。把个人预测补完整。",sentence:"I think the blue team will ___.",options:["wins","won","win"],answer:"win",
    hint:"注意 will 的位置。前面就算是一支队伍，后面的动词要不要跟着变？",why:"我想蓝队会赢。说的是自己的判断。前面有了表示将来的词，赢这个动词就用原形。"},
  {prompt:"读这两句。哪一处最能证明买票的想法在说话前就有了？",sentence:"We decided yesterday. We’re going to buy the tickets tonight.",options:["We decided yesterday.","the tickets","tonight"],answer:"We decided yesterday.",
    hint:"买票的时间，和做决定的时间，是同一个吗？",why:"我们昨天就决定了。我们打算今晚买票。真正说明这是原有打算的，是昨天就做了决定。今晚只告诉我们什么时候买。"}
];

export const exercisesD06:Exercise[]=[
  {prompt:"看周六的演出安排。哪一句在介绍主办方公布的开场时间？",sentence:"The show starts at seven.\nWe’re meeting at six.",options:["The show starts at seven.","We’re meeting at six."],answer:"The show starts at seven.",reading:"The show starts at seven.",
    hint:"一条是节目单给全场观众的信息，一条是两个人约定的时间。",why:"演出七点开始。这是公开的日程。另一句说的是我们约好六点见面。两句都可以说周六。"},
  {prompt:"牙医已经回复确认。根据语境，这句话最自然的理解是什么？",sentence:"I’m seeing the dentist on Friday.",options:["我正在诊室里","我每周五都看牙","我约好了周五看牙"],answer:"我约好了周五看牙",
    hint:"先看星期几，再读牙医给你的回复。这次安排确认了吗？",why:"我约了周五看牙。这里的进行时，说的是已经约好的将来安排。不能只看动词的形式就把时间定在眼前。"},
  {prompt:"朋友刚说忘了带水。你愿意马上去帮他拿水，怎么接话？",sentence:"I’m bringing water tomorrow.\nI’ll get you some water.",options:["I’m bringing water tomorrow.","I’ll get you some water."],answer:"I’ll get you some water.",reading:"I’ll get you some water.",
    hint:"哪一句说了你愿意为他做的事？",why:"我去给你拿点水。听到朋友的话才作出回应。另一句说的是明天带水的安排，帮不了眼下的忙。"},
  {prompt:"读这句话。哪条补充信息最能支持「已经和对方约好」？",sentence:"I’m going to have lunch with Sam tomorrow.",options:["我很喜欢这家店","我俩已经确认了时间和地点","明天是周末"],answer:"我俩已经确认了时间和地点",
    hint:"找一条能看出双方都参与安排的线索。",why:"我打算明天和山姆一起吃午饭。说打算，也可能已经约好了。双方确认时间和地点，才让这个判断更有把握。"}
];
