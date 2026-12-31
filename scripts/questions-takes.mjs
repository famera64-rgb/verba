// One speech cue per row. English models are unmarked. *...* is the focus of a board line.
const say=(id,text,lines,gap=.65)=>({id,text,lines,gap,voice:"Cherry"});
const en=(id,text,lines=[text],gap=1)=>({id,text,lines,gap,voice:"Jennifer"});
const mia="Mia is a student.",music="Mia likes music.",askMia="Is Mia a student?",askMusic="Does Mia like music?";
const friends="They are friends.",askFriends="Are they friends?",ready="Are you ready?";
const they="They like music.",askThey="Do they like music?",play="Leo plays football.",askPlay="Does Leo play football?";
const free="Lily is free after school.",askFree="Is Lily free after school?";
const tennis="Lily likes tennis.",askTennis="Does Lily like tennis?";
const moveBe=["Mia *is* a student.","*Is* Mia a student?"];
const compare=["*Do* they like music?","*Does* Mia like music?"];
const change=["Mia like*s* music.","*Does* Mia *like* music?"];
const pair=[play,askPlay];
const direct="Do you like music?",full="Yes, I like music.",short="Yes, I do.";
const baseSteps=[change[0],"*Does* Mia ___ music?"];
const board=["有 be 动词 → 把 am、is、are 放到主语前",
  "普通动词 → 第三人称单数用 Does，其他用 Do，动词用原形",
  "简短回答 → Yes 或 No，再用代词和对应的动词回答"];
const tea="Mia likes tea.",askTea="Does Mia like tea?";
export const chapters=[
 [
  say("meet","上节课，我们聊过米娅喜欢喝什么。现在，假设你刚认识她。",["Mia"],.9),
  say("wonder","你想向她的朋友打听两件事。米娅是学生吗？她喜欢茶吗？",[mia,tea],1.4),
  en("askMia",askMia,[mia,askMia],1.2),
  en("askTea",askTea,[tea,askTea],1.4),
  say("notice","这两个问题，都可以用 yes 或 no 来回答。这样的问句，叫一般疑问句。",[askMia,askTea],.9),
  say("term","仔细看，问的都是米娅，为什么这两句话开头用的词却不一样呢？",["*Is* Mia a student?","*Does* Mia like tea?"],2)
 ],
 [
  say("subject","先看这句。米娅是学生。还记得这句话里的动词吗？",[mia],1.5),
  say("find","这里已经有 is。提问时，就用它。",[moveBe[0]],.8),
  say("move","把它放到米娅前面，句首大写，句末换成问号。",moveBe,1),
  en("hear",askMia,[mia,askMia],2),
  say("yes","她是学生吗？我们知道她是，就可以这样答。",[askMia]),
  en("she","Yes, she is.",[askMia,"Yes, she is."]),
  say("pronoun","用 she 来指米娅。双方都知道在说学生，简短回答时就不用重复后面的内容。",["Is *Mia* a student?","Yes, *she* is."],1),
  say("negative","如果她不是学生呢？",[askMia],1.6),
  say("not","否定时加上 not。这里的 is not 可以缩写成 isn't。",["No, she *is not*.","No, she *isn’t*."],1),
  en("isnt","No, she isn't.",[askMia,"Yes, she is.","No, she isn’t."],2),
  en("friends",friends),
  say("predict","他们是朋友。现在想问，他们是朋友吗？",[friends]),
  say("pickBe","点一下原句里要移到句首的词。",[friends],1.65),
  say("moved","把 are 移到他们前面。",["They *are* friends.","*Are* they friends?"],1),
  en("friendsAsk",askFriends),
  en("friendsYes","Yes, they are.",[askFriends,"Yes, they are."]),
  en("ready","You are ready."),
  say("moveYou","你准备好了。把 are 放到前面，就能问，你准备好了吗？",["You *are* ready.","*Are* you ready?"]),
  en("askReady",ready),
  say("you","老师问的是你。假如你准备好了，选一句简短的回答。",[ready],1.65),
  en("iam","Yes, I am.",[ready,"Yes, I am."]),
  say("switch","老师问的是你。轮到你回答，就要站在自己的角度，说我。",["Are *you* ready?","Yes, *I* am."],.9),
  say("am","和 I 搭配的是 am。还没准备好，就这样说。",["*Are* you ready?","Yes, I *am*."],.8),
  en("notReady","No, I'm not.",[ready,"Yes, I am.","No, I’m not."],1.5),
  say("be","这三个词都是 be 动词的形式。像刚才这样，把它们放到主语前面，就能提问。",["am   ·   is   ·   are","*Am* I late?",moveBe[1],"*Are* they friends?"],2.5)
 ],
 [
  say("contrastVerbs","刚才问他们是不是朋友，原句里有 are，把它放到前面就行。",["They *are* friends.","*Are* they friends?"],.8),
  en("like",they,[friends,askFriends,they]),
  say("look","还是他们。现在想问，他们喜欢音乐吗？先看看，原句里有 be 动词吗？",[friends,askFriends,they],1.8),
  say("meaning","没有。这里表示喜欢的词是 like。它留在原来的位置，我们得请一个帮手，放在句首。",[friends,askFriends,"They *like* music.","___ they like music?"],1),
  say("helper","上节课，说他们不喜欢，用的是哪个帮手？试着把它放到句首。",[they,"___ they like music?"],1.65),
  en("doThey",askThey,[they,askThey]),
  say("do","这个帮手就是 do。它在这里帮助提问，叫助动词，不用翻译成做。",[they,compare[0]],.9),
  say("subjects","换成我、你、我们，提问也用 do。",["Do *I* like music?","Do *you* like music?","Do *we* like music?"],1.4),
  en("two","Do Mia and Leo like music?",[askThey,"Do Mia and Leo like music?"]),
  say("plural","米娅和利奥是两个人，可以用 they 来代替，所以也用 do。",["Do *they* like music?","Do *Mia and Leo* like music?"],2),
  en("askYou","Do you like music?"),
  say("likeYou","如果你喜欢音乐，可以完整地回答。",[direct]),
  en("fullYes",full,[direct,full]),
  say("shorter","两个人都知道在聊音乐，回答的时候，就不用再重复后面这部分了。",[direct,"Yes, I *like music*."],.8),
  say("echo","再看问句开头的 do。简短回答时，就用它来代替后面这部分。",["*Do* you like music?",full,"Yes, I *do*."],.9),
  en("likeYes",short,[direct,full,short],1.6),
  say("likeNo","不喜欢，就在 do 后面加 not。两个词也可以缩写成 don't。",["No, I *do not*.","No, I *don’t*."]),
  en("dont","No, I don't.",["Do you like music?","Yes, I do.","No, I don’t."]),
  say("read","米娅和利奥都喜欢阅读。朋友问你。",["Mia and Leo","reading · 阅读"]),
  en("reading","Do they like reading?"),
  say("pickReply","选一句符合实际情况的简短回答。",["Do they like reading?"],1.65),
  en("reply","Yes, they do.",["Do they like reading?","Yes, they do."]),
  say("explain","他们确实喜欢。问题用 do 开头，回答说的还是他们，所以用这一句。",["*Do* they like reading?","Yes, they *do*."],2)
 ],
 [
  say("person","现在，米娅就在你面前。直接问她，你喜欢音乐吗？",["和米娅说话"],1),
  en("direct",direct,[direct]),
  say("about","换个场景。米娅不在，你向朋友打听，米娅喜欢音乐吗？",[direct],1),
  en("aboutMia",askMusic,[direct,askMusic],1.5),
  say("people","直接跟米娅说话，主语是 you。向朋友打听她，主语就换成了米娅。",["Do *you* like music?","Does *Mia* like music?"],1.5),
  say("third","米娅是第三人称单数。还记得吗？在这个肯定句里，动词的末尾多了一个 s。",["Mia like*s* music."],.9),
  say("does","要问米娅喜不喜欢音乐，就用 does 来提问。",baseSteps,.9),
  say("guess","句首已经有了帮手，后面的动词该选哪一个？",baseSteps,1.65),
  say("why","看，句首这个词，已经告诉我们主语是第三人称单数了。后面的动词就用原形，不用再加 s。",change,1.3),
  en("answer",askMusic,[music,askMusic],2),
  say("both","主语是 they，用 do。主语是米娅，用 does。后面的动词有什么共同点？",compare,2),
  say("same","都是 like。用 do 或 does 来帮忙提问，后面的实义动词都用原形。",["Do they *like* music?","Does Mia *like* music?"],2.4),
  say("likes","米娅确实喜欢音乐。简短回答时，可以说。",[askMusic]),
  en("doesYes","Yes, she does.",[askMusic,"Yes, she does."]),
  say("ifNo","用 she 代替米娅，用 does 来回答。如果她不喜欢呢？",["Does *Mia* like music?","Yes, *she does*."],1.8),
  say("doesnt","否定时用 does not，也可以缩写成 doesn't。",["No, she *does not*.","No, she *doesn’t*."]),
  en("doesNo","No, she doesn't.",[askMusic,"Yes, she does.","No, she doesn’t."],2),
  en("football",play),
  say("leo","利奥平时踢足球。现在换你来提问。",[play]),
  say("pickVerb","先选句首的词，再选后面动词的形式。",[play,"___ Leo ___ football?"],1.65),
  say("made","句首用 does，后面就用原形。",["Leo play*s* football.","*Does* Leo *play* football?"],1),
  en("footballAsk",askPlay,pair),
  say("tennis","换个情况，利奥不喜欢网球。听朋友怎么问。",["tennis · 网球"]),
  en("tennisAsk","Does Leo like tennis?"),
  say("yourTurn","试着自己说一句否定回答。",["Does Leo like tennis?"],4.2),
  en("heNo","No, he doesn't.",["Does Leo like tennis?","No, he doesn’t."]),
  say("whyNo","问的是利奥，回答时就用他。利奥不喜欢，所以要用否定形式。",["Does *Leo* like tennis?","No, *he* *doesn’t*."],1.6)
 ],
 [
  say("invite","放学后，你想约莉莉打网球。正好碰见她的朋友，你想先打听两件事。",["约莉莉打网球"],.9),
  en("free",free),
  say("state","这里说的是，莉莉放学后有空。",[free],.9),
  say("pickType","你想确认一下，她放学后有空吗？选一句合适的问法。",[free],1.65),
  say("is","原句里有 is，把它放到莉莉前面就行。",["Lily *is* free after school.","*Is* Lily free after school?"],1),
  en("askFree",askFree,[free,askFree],1.3),
  say("contrast","还有一件事，你想问问，莉莉喜欢网球吗？",[tennis],.8),
  en("tennisFact",tennis),
  say("recallDo","这次，试着自己用英语问问她的朋友。",[tennis],5),
  say("verifyDo","这次说的是喜好，原句里的动词是 likes。莉莉是第三人称单数，用 does 提问，后面用动词原形。",["Lily like*s* tennis.","*Does* Lily *like* tennis?"],1.1),
  en("askTennis",askTennis,[tennis,askTennis],1.2),
  say("recallShort","现在，换你来当她的朋友。莉莉有空，可她不喜欢网球。试着用两句简短的话，回答刚才的问题。",[askFree,askTennis],6),
  en("verifyShort","Yes, she is.",[askFree,"Yes, she is.",askTennis],1.1),
  en("verifyNot","No, she doesn't.",[askFree,"Yes, she is.",askTennis,"No, she doesn’t."],1.2),
  say("match","两次说的都是她。第一问里，回答用的是问句开头的那个词。再看第二问，莉莉不喜欢网球，回答就用这个助动词的否定形式。",[askFree,"Yes, she is.",askTennis,"No, she doesn’t."],1.5),
  say("method","下次要提问，先找动词。原句里有 be 动词，就把它放到主语前面。",board.slice(0,1),.8),
  say("ordinary","遇到普通动词，再看主语。第三人称单数用 does，其他主语用 do。后面的动词都用原形。",board.slice(0,2),1),
  say("respond","简短回答时，先根据实际情况选 yes 或 no。再看说的是谁，用合适的形式回应问句。",board,1.6),
  say("practice","好，换几个新场景，试试自己问，自己答。",board,1)
 ]
];
export const solutions=[
 ["Is Anna at home?","原句有 is，把它放到安娜前面，就能问她在不在家。"],
 ["Are you hungry? Yes, I am.","朋友问你饿不饿。说自己的情况，用 I，和它搭配的是 am。"],
 ["Do Ben and Lily like apples? Yes, they do.","本和莉莉是两个人，回答时可以说他们。这里提问和简答都用 do。"],
 ["Does Emma walk to school every day?","艾玛是第三人称单数，用 does 提问，后面的动词要用原形。"],
 ["Does Tom like coffee? No, he doesn't.","汤姆不喜欢咖啡。用 he 代替汤姆，否定简答用 doesn't。"]
].map(([model,note],i)=>[say("note"+i,note,[]),en("model"+i,model)]);
// Stress the full forms so beginning learners can hear the words they move.
const spoken={ready:"You ARE ready.",free:"Lily IS free after school.",
  aboutMia:"DOES Mia like music?",answer:"DOES Mia like music?",doesYes:"Yes, she DOES.",football:"Leo PLAYS football."};
export const questionTakes=[...chapters,...solutions].flat().map(t=>({...t,text:spoken[t.id]??t.text,file:"Q06-"+t.id+".mp3"}));
