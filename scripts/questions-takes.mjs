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
const forms=["likes → *like*","plays → *play*","goes → *go*"];
const baseSteps=[change[0],"*Does* Mia ___ music?","likes → *like*"];
const board=["Leo *is* tired. → *Is* Leo tired?","They like music. → *Do* they like music?",
  "Mia like*s* music. → *Does* Mia *like* music?",ready+" → Yes, *I am*.","Does Leo like tennis? → No, *he doesn’t*."];
const recall=[they,music];
export const chapters=[
 [
  say("meet","今天来认识一个新朋友，她叫米娅。",["Mia"]),
  en("student",mia),
  en("music",music,[mia,music]),
  say("wonder","如果你想向朋友打听，米娅是学生吗？她喜欢音乐吗？用英语怎么问呢？",[mia,music],2),
  en("askMia",askMia,[mia,askMia],1.5),
  en("askMusic",askMusic,[music,askMusic],1.5),
  say("notice","同样是提问，第一句用 is 开头，第二句却用 does。",["*Is* Mia a student?",compare[1]]),
  say("noticeVerb","再看，刚才的 likes 也变成了 like。",["Mia like*s* music.","Does Mia *like* music?"],1.5),
  say("term","这类能用 yes 或 no 回答的问题，叫一般疑问句。今天先学一般现在时里两种常见的问法。",[askMia,askMusic]),
 ],
 [
  say("subject","米娅是一名学生。这句话说的是谁？",[mia],1.5),
  say("who","说的是米娅。这里的米娅，就是这句话的主语。",["*Mia* is a student."]),
  say("find","想向朋友确认米娅是不是学生，先找到中间的 is。",[moveBe[0]],1),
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
  say("moved","对，把 are 放到他们前面。",["They *are* friends.","*Are* they friends?"],1),
  en("friendsAsk",askFriends),
  en("friendsYes","Yes, they are.",[askFriends,"Yes, they are."]),
  say("friendsThink","假如他们不是朋友，试着用英语说一句否定回答。",[askFriends],2.2),
  en("friendsNo","No, they aren't.",[askFriends,"Yes, they are.","No, they aren’t."]),
  say("arent","这里的 aren't，就是 are not 的缩写。",[askFriends,"Yes, they *are*.","No, they *aren’t*.","are not → aren’t"],2),
  en("ready","You are ready."),
  say("moveYou","你准备好了。把 are 放到前面，就能问，你准备好了吗？",["You *are* ready.","*Are* you ready?"]),
  en("askReady",ready),
  say("you","老师问的是你。如果准备好了，你怎么回答？",[ready],2),
  en("iam","Yes, I am.",[ready,"Yes, I am."]),
  say("switch","问的是你，回答时说的是我。所以，you 换成 I。",["Are *you* ready?","Yes, *I* am."]),
  say("am","和 I 搭配的是 am。还没准备好，就这样说。",[ready,"Yes, *I am*."]),
  en("notReady","No, I'm not.",[ready,"Yes, I am.","No, I’m not."],1.5),
  en("studentAsk","Are you a student?"),
  say("studentThink","假如你是一名学生，试着回答。说自己，该用哪个词？",["Are you a student?"],2),
  en("studentAnswer","Yes, I am.",["Are you a student?","Yes, I am."],1.5),
  say("late","如果想问，我迟到了吗？同样把 am 放到前面。",["I *am* late.","*Am* I late?"]),
  en("askLate","Am I late?"),
  en("lateNo","No, you aren't.",["Am I late?","No, you aren’t."]),
  say("other","对方说，你没迟到。轮到对方回答，说的就是你了。",["Am *I* late?","No, *you* aren’t."],1.5),
  say("be","这三个词都是 be 动词的形式。像刚才这样，把它们放到主语前面，就能提问。",["am   ·   is   ·   are","*Am* I late?",moveBe[1],"*Are* they friends?"],2.5)
 ],
 [
  say("contrastVerbs","第一句用 is 介绍米娅的身份。第二句用 likes 说她喜欢什么。提问的方式也不同。",[moveBe[0],"Mia *likes* music."],1.5),
  en("like",they),
  say("look","他们喜欢音乐。这里有 am、is 或 are 吗？",[they],1.7),
  say("meaning","没有。这里的 like 表示喜欢。像这样，本身有具体意思的动词，叫实义动词。",["They *like* music.","like · 喜欢"],1),
  say("helper","想知道他们喜不喜欢音乐，请一个小帮手放到句首。",[they,"*Do* they like music?"]),
  en("doThey",askThey),
  say("do","这里的 do 帮忙提问，叫助动词。不用把它翻译成做。",[compare[0],"Do · 帮助提问"]),
  say("subjects","在这样的句子里，主语是我、你、我们或他们，提问都用 do。",["Do *I* like music?","Do *you* like music?","Do *we* like music?","Do *they* like music?"],3),
  en("two","Do Mia and Leo like music?",[askThey,"Do Mia and Leo like music?"]),
  say("plural","米娅和利奥是两个人，可以用 they 来代替，所以也用 do。",["Do *they* like music?","Do *Mia and Leo* like music?"],2),
  en("askYou","Do you like music?"),
  say("likeYou","如果你喜欢音乐，可以完整地回答。",[direct]),
  en("fullYes",full,[direct,full]),
  say("shorter","双方都知道在聊音乐，也可以说得简短些。",[direct,full]),
  en("likeYes",short,[direct,full,short],2),
  say("likeNo","不喜欢，就在 do 后面加 not。两个词也可以缩写成 don't。",["No, I *do not*.","No, I *don’t*."]),
  en("dont","No, I don't.",["Do you like music?","Yes, I do.","No, I don’t."]),
  say("short","这里也是问你，答我。用 do 或者 don't，后面喜欢音乐的部分就不用重复了。",["Do *you* like music?","Yes, *I do*.","No, *I don’t*."],2),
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
  say("thirdPerson","说自己是第一人称，称呼对方是第二人称，谈到另外的人或事物，就是第三人称。",["I　我","you　你","she　她"],1.4),
  say("third","第三人称里，只说一个人或一个事物，叫第三人称单数。比如米娅，可以用 she 来代替。",["he · she · it","Mia → *she*"],1.4),
  say("does","再看原句。这里的 likes 表示喜欢。主语米娅是第三人称单数，用 does 提问。",[change[0],baseSteps[1]]),
  say("guess","想一想，后面继续用 likes，还是换回 like 呢？",[change[0],baseSteps[1],"likes　 /　 like"],2),
  say("why","前面的 does 已经体现了第三人称单数，后面的动词就用原形。",baseSteps,1.5),
  en("answer",askMusic,[music,askMusic],2),
  say("forms","原形就是动词最基本的形式。比如 likes 的原形是 like。",forms.slice(0,1),1),
  say("playsBase","再看，plays 换回 play。",forms.slice(0,2),1),
  say("goesBase","而 goes 的原形是 go。要找动词原来的形式，不能每次都只去掉最后一个字母。",forms,2.5),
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
  say("made","对，前面用 does，后面的动词就换回原形。",["Leo play*s* football.","*Does* Leo *play* football?"],1),
  en("footballAsk",askPlay,pair),
  say("he","从原句知道，利奥踢足球。用 he 代替利奥，可以这样回答。",pair),
  en("heDoes","Yes, he does.",[askPlay,"Yes, he does."],1.4),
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
  say("contrast","同样说的是利奥。刚才有 is，直接提前。再看踢足球这句，先找动词。",["Leo *is* tired.","*Is* Leo tired?",play],2),
  say("findPlay","是 plays，表示踢球。这里要请 do 或 does 帮忙。",["Leo *plays* football.","___ Leo ___ football?"],1),
  say("chooseDoes","再看主语。利奥可以用 he 代替，所以选 does。",["*Leo* plays football.","*Does* Leo ___ football?"],1),
  say("finishPlay","最后，把动词换回原形。",["Leo play*s* football.","Does Leo *play* football?"],2),
  say("recallBe","我们一起回想一下。接下来不用点击，在心里想一想就好。要把这句话变成问题，先找哪个词呢？",[tired],3.6),
  say("verifyBe","先看动词。这里有 is，把它放到主语前面。",["Leo *is* tired.","*Is* Leo tired?"],2),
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
const spoken={student:"Mia IS a student.",ready:"You ARE ready.",studentAsk:"Are YOU a student?",tired:"Leo IS tired.",
  askMusic:"DOES Mia like music?",aboutMia:"DOES Mia like music?",answer:"DOES Mia like music?",doesYes:"Yes, she DOES.",football:"Leo PLAYS football."};
export const questionTakes=[...chapters,...solutions].flat().map(t=>({...t,text:spoken[t.id]??t.text,file:"Q06-"+t.id+".mp3"}));
