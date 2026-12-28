// One speech cue per row. English models are unmarked. *...* is the focus of a board line.
const say=(id,text,lines,gap=.65)=>({id,text,lines,gap,voice:"Cherry"});
const en=(id,text,lines=[text],gap=1)=>({id,text,lines,gap,voice:"Jennifer"});
const mia="Mia is a student.",music="Mia likes music.",askMia="Is Mia a student?",askMusic="Does Mia like music?";
const friends="They are friends.",askFriends="Are they friends?",ready="Are you ready?";
const they="They like music.",askThey="Do they like music?",play="Leo plays football.",askPlay="Does Leo play football?";
const tired="Leo is tired.",askTired="Is Leo tired?";
const moveBe=["Mia *is* a student.","*Is* Mia a student?"];
const compare=["*Do* they like music?","*Does* Mia like music?"];
const change=["Mia like*s* music.","*Does* Mia *like* music?"];
const pair=[play,askPlay];
const direct="Do you like music?",full="Yes, I like music.",short="Yes, I do.";
const baseSteps=[change[0],"*Does* Mia ___ music?"];
const board=["Leo *is* tired. → *Is* Leo tired?","They like music. → *Do* they like music?",
  "Mia like*s* music. → *Does* Mia *like* music?",ready+" → Yes, *I am*.","Does Leo like tennis? → No, *he doesn’t*."];
const recall=[they,music];
const tea="Mia likes tea.",noTea="Mia does not like tea.",askTea="Does Mia like tea?";
export const chapters=[
 [
  say("meet","还记得米娅吗？上节课，我们说过她喜欢茶。",["Mia"]),
  en("tea",tea),
  say("instead","换成不喜欢，听听这句话。",[tea]),
  en("noTea",noTea,[tea,noTea]),
  say("wonder","要是还不知道她喜不喜欢，想问问她的朋友呢？",[tea,noTea],2),
  en("askTea",askTea,[tea,noTea,askTea],1.4),
  say("notice","听出来了吗？说不喜欢，用到了 does。现在提问，它跑到句首来了。",[tea,"Mia *does* not like tea.","*Does* Mia like tea?"],1),
  say("identity","那，想问米娅是不是学生，也用它吗？",[mia],1.4),
  en("askMia",askMia,[mia,askMia],1.5),
  say("term","这两个问题都可以用 yes 或 no 回答，叫一般疑问句。一个用 is 开头，另一个用 does。怎么选呢？",["*Is* Mia a student?","*Does* Mia like tea?"],1.3)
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
  say("switch","问的是你，回答时说的是我。所以，you 换成 I。",["Are *you* ready?","Yes, *I* am."]),
  say("am","和 I 搭配的是 am。还没准备好，就这样说。",[ready,"Yes, *I am*."]),
  en("notReady","No, I'm not.",[ready,"Yes, I am.","No, I’m not."],1.5),
  say("be","这三个词都是 be 动词的形式。像刚才这样，把它们放到主语前面，就能提问。",["am   ·   is   ·   are","*Am* I late?",moveBe[1],"*Are* they friends?"],2.5)
 ],
 [
  say("contrastVerbs","第一句用 is 介绍米娅的身份。第二句用 likes 说她喜欢什么。提问的方式也不同。",[moveBe[0],"Mia *likes* music."],1.5),
  en("like",they),
  say("look","他们喜欢音乐。这里有 am、is 或 are 吗？",[they],1.7),
  say("meaning","没有。这里的动词是 like。想想上节课，说不喜欢时，我们请了谁来帮忙？",["They *like* music.","They *do* not like music."],1.5),
  say("helper","这次来提问。选一个词，放在句首。",[they,"___ they like music?"],1.65),
  en("doThey",askThey),
  say("do","这里的 do 帮忙提问，叫助动词。不用把它翻译成做。",[compare[0],"Do · 帮助提问"]),
  say("subjects","换成我、你、我们，提问也用 do。",["Do *I* like music?","Do *you* like music?","Do *we* like music?"],1.4),
  en("two","Do Mia and Leo like music?",[askThey,"Do Mia and Leo like music?"]),
  say("plural","米娅和利奥是两个人，可以用 they 来代替，所以也用 do。",["Do *they* like music?","Do *Mia and Leo* like music?"],2),
  en("askYou","Do you like music?"),
  say("likeYou","如果你喜欢音乐，可以完整地回答。",[direct]),
  en("fullYes",full,[direct,full]),
  say("shorter","双方都知道在聊音乐，也可以说得简短些。",[direct,full]),
  en("likeYes",short,[direct,full,short],2),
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
  say("third","米娅可以换成 she。还记得吗？在这个肯定句里，动词要用三单形式。",["Mia → *she*","Mia like*s* music."],.9),
  say("does","再看原句。这里的 likes 表示喜欢。主语米娅是第三人称单数，用 does 提问。",[change[0],baseSteps[1]]),
  say("guess","句首已经有了帮手，后面的动词该选哪一个？",[change[0],baseSteps[1]],1.65),
  say("why","和上节课一样，前面有了 does，后面的动词就用原形。",[noTea,change[1]],1),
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
  say("yourTurn","试着自己说一句否定回答。",["Does Leo like tennis?"],2.5),
  en("heNo","No, he doesn't.",["Does Leo like tennis?","No, he doesn’t."]),
  say("whyNo","用 he 指利奥。他不喜欢，所以用 doesn't。",["Does *Leo* like tennis?","No, *he doesn’t*."],2)
 ],
 [
  en("tired",tired),
  say("state","还是利奥。这一次，他累了。",[tired]),
  say("pickType","想知道利奥累不累，选一句正确的问法。",[tired],1.65),
  say("is","原来就有 is，放到利奥前面就行了。",["Leo *is* tired.","*Is* Leo tired?"],1),
  en("askTired",askTired,[tired,askTired]),
  say("contrast","再看踢足球这句。主语还是利奥，动词却变了。这次要请 does 帮忙，后面的动词换回原形。",["Leo play*s* football.","*Does* Leo *play* football?"],2),
  say("recallBe","换一句试试。在心里想一想，怎么问这个房间安不安静？",["The room is quiet."],3.8),
  say("verifyBe","先看动词。这里有 is，把它放到主语前面。",["The room *is* quiet.","*Is* the room quiet?"],2),
  say("recallDo","再看看这两句。在心里想一想，哪一句用 do 提问，哪一句用 does 呢？",recall,5.5),
  say("verifyDo","第一句的主语是 they，用 do。",[...recall,compare[0]],1.7),
  say("verifyDoes","第二句的主语是米娅，用 does。别忘了，后面的动词要用原形。",[...recall,compare[0],change[1]],3),
  say("recallShort","假如你已经准备好了，试着在心里简短地回答一下。",[ready],4),
  say("verifyShort","朋友问你，回答时说的是我。",[ready,"Yes, *I am*."],2),
  say("recallNot","利奥不喜欢网球。想一想，这次该怎么回答呢？",["Does Leo like tennis?"],4.5),
  say("verifyNot","用 he 代替利奥。否定简答，用 doesn't。",["Does Leo like tennis?","No, *he doesn’t*."],2.3),
  say("method","提问时，先看原句的动词，再看主语。回答时，想想实际情况，还有现在说的是谁。",board,2),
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
const spoken={ready:"You ARE ready.",tired:"Leo IS tired.",
  aboutMia:"DOES Mia like music?",answer:"DOES Mia like music?",doesYes:"Yes, she DOES.",football:"Leo PLAYS football."};
export const questionTakes=[...chapters,...solutions].flat().map(t=>({...t,text:spoken[t.id]??t.text,file:"Q06-"+t.id+".mp3"}));
