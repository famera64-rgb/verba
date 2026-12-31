export function teachF10({part,say,read,ask}){
  part("跨过地点找合适的名词");
  say("story","你在门口等人，工作人员刚看见几名学生。听一听，哪一组词能帮你认出他们？",["入口 · 等参加比赛的人"],1.14);
  read("door","I saw two students near the gate who were wearing red hats.",["I saw two students near the gate who were wearing red hats."],0.85);
  say("tell","我看见两个戴红帽子的学生，他们在门口附近。紧贴着关系词的是门，可门不会戴帽子。",["I saw two students ~near the gate~ who were wearing red hats."],1.58);
  say("agree","再看从句里表示过去的动词，它用的是复数。意思和形式，都把我们带回那两名学生。",["I saw two students near the gate who *were* wearing red hats."],1.52);
  say("fix","阅读时可以先放轻中间的地点，回到被描述的人。写作时，也可以把描述放近一些。",["Near the gate, I saw two students *who were wearing red hats*."],1.55);

  part("两个候选都指人");
  say("people","如果前后都是人呢？这时不能只靠人和物来判断了。",["球场旁 · 教练和队员"],1.14);
  read("group","I saw two players beside a coach who was holding a flag.",["I saw two players beside a coach who was holding a flag."],0.85);
  say("one","我看见两名队员站在一位拿旗的教练身旁。拿旗用的是单数，所以说的是教练。",["I saw two players beside a coach who *was* holding a flag."],1.52);
  ask("check1","核对人物","one","核对下一张照片。这次拿旗的是谁？请点出原文中对应的名词。",{
    "sentence":"I saw two players beside a coach who were holding flags.","selection":{},"answer":"@3","hint":"看关系词后面的动词形式。前面哪一组人能和它配合？","gloss":"player 队员 · coach 教练 · hold 拿 · flag 旗子"
  });
  read("flags","I saw two players beside a coach who were holding flags.",["I saw two players beside a coach who were holding flags."],0.85);
  say("compare","这回，拿着旗子的是两名队员，他们在教练身边。最近的名词没换，动词形式却让指向变了。",["I saw two players beside a coach who *were* holding flags."],1.58);
  say("unclear","两边如果都是一个人，都能拿旗，单复数就帮不上忙了。还得找别的线索，或者直接追问。",["a player beside a coach who was holding a flag::还要结合语境"],1.5);
}
