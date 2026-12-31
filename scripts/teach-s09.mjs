export function teachS09({part,say,read,ask}){
  part("把动词和介词一起记");
  say("start","同学还没来，你想说，我在等你。先听这句话，留意等和你之间多了什么。",["我在等你。"],1.18);
  read("wait","I’m waiting for you.");
  say("waitZh","我在等你。说等某个人或某样东西，英语里常把等和后面这个介词一起用。",["I’m *waiting for* you."],1.23);
  read("bus","I’m waiting for the bus.");
  say("busZh","我在等公交车。换掉等的对象，前面的这一组照样用。",["I’m *waiting for* the bus."],1.18);
  read("listen","Listen to this song.");
  say("listenZh","听听这首歌。中文接着说一首歌，英语里听某个内容时，这个动词后面要有连接。",["*Listen to* this song."],1.23);
  say("music","歌放完了，该听老师讲了。留意刚才那两个词是怎么连着读的。",["Listen to this song."],.68);
  read("teacher","Please listen to the teacher.");
  say("teacherZh","请听老师讲。把动词、介词和听的对象连起来练，下次就不用临时猜。",["Please *listen to* the teacher."],1.32);

  part("同一个动词，不同的意思");
  read("at","Look at the map.");
  say("atZh","看看地图。地图就在手里，把目光放在它上面。",["Look *at* the map."],1.12);
  read("for","Look for the map.",["Look at the map.","Look for the map."]);
  say("forZh","找找地图。这回地图还没找到。动词没变，介词一换，意思就变了。",["Look at the map.","Look *for* the map."],1.23);
  ask("look","按情境补搭配","for","钥匙不见了，你正在找。怎么说？",{
    sentence:"I’m looking ___ my keys.",pieces:["at","to","for"],
    answer:"for",hint:"想想地图已经在眼前，和还没找到，有什么不同。",gloss:"keys 钥匙",wordHints:{"at":"这样表示你正在看钥匙，可钥匙还没有找到。"}
  });
  read("keys","I’m looking for my keys.");
  say("keysZh","我在找钥匙。记一个搭配的时候，也要记清它表达哪个意思。",["I’m *looking for* my keys."],1.32);

  part("形容词和名词后面的介词");
  read("good","Leo is good at drawing.");
  say("goodZh","利奥擅长画画。说擅长，形容词和后面的介词要连起来记。",["Leo is *good at* drawing."],1.29);
  read("into","I’m interested in drawing.");
  say("intoZh","我对画画感兴趣。还记得上一章说自己的感受吗？同样是画画，两种搭配不一样。",["Leo is good at drawing.","I’m *interested in* drawing."],1.3);
  say("form","介词后可以接名词。如果要说画画这件事，就给画这个动词加上屏幕上的三个字母。",["good at art　·　good at draw*ing*","interested in music"],1.35);
  say("drop","拿跳舞来说。这个词结尾有一个不发音的字母，把它去掉，再接刚才的词尾。",["dance　→　dancing"],1.26);
  read("reason","What’s the reason for the delay?");
  say("reasonZh","延误的原因是什么？说到某件事的原因，把原因和后面这个介词一起记。",["What’s the *reason for* the delay?"],1.4);
  read("answer","I know the answer to the question.");
  say("answerZh","我知道这个问题的答案。这次换成答案，后面接问题，搭配的介词也变了。",["I know the *answer to* the question."],1.29);
  ask("reasonTry","提取完整搭配","reason","这是做出改变的原因。请补上介词。",{
    sentence:"This is the reason ___ the change.",pieces:["for","to","at"],
    answer:"for",hint:"先认出空格前的名词。想想刚才怎么问延误的原因。",wordHints:{to:"这个介词可以跟在 answer 后面。现在说的是原因。"},gloss:"change 改变"
  });
  read("change","This is the reason for the change.");
  say("changeZh","这是改变的原因。把整个搭配带到下一句，会比孤立地背介词容易。",["This is the *reason for* the change."],1.26);

  part("先辨意思，再补对象");
  say("hold","最后想一想。想说很擅长游泳，又想说对游泳感兴趣。同一项活动，分别怎么接？",["She’s good ___ swimming.","She’s interested ___ swimming."],3.47);
  read("swim","She’s good at swimming.",["She’s good at swimming.","She’s interested ___ swimming."]);
  read("likes","She’s interested in swimming.",["She’s good at swimming.","She’s interested in swimming."],1.24);
  say("sum","她擅长游泳。她对游泳感兴趣。先想要说的意思，再连着前面的词一起找搭配。",["She’s good at swimming.","She’s interested in swimming."],1.57);
}
