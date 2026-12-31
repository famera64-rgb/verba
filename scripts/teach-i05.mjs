export function teachI05({part,say,read,ask}){
  part("先分清动作和评价");
  say("ask","刚才看地图时，你说这张图很有用。还记得怎样给一个东西加上评价吗？",["复习 · 怎样评价一个东西"],1.14);
  read("map","I find this map helpful.",["I find this map helpful."],0.85);
  say("meaning","我觉得这张地图有用。觉得什么有用？这张地图是宾语，后面那个有用，补充对地图的评价。",["I find *this map* helpful."],1.53);
  read("reading","I find it helpful to read aloud.",["I find it helpful to read aloud."],0.85);
  say("say","我觉得朗读很有帮助。这次觉得有用的，是朗读这件事。先听到评价，具体说什么活动，留在了后面。",["I find it helpful *to read aloud*."],1.54);
  say("position","留意动词后面。本来放地图的位置，现在用一个小词先占着，叫形式宾语。后面那一组才交代具体内容。",["I find *it* helpful to read aloud.::形式宾语"],1.55);
  ask("check1","找出做法","say","换一种学习建议。圈出对方觉得容易的具体活动，带上动作前的小词。",{
    "sentence":"I find it easy to remember names.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@4-6","hint":"先放轻评价容易，再找具体做什么、记住什么。","gloss":"easy 容易的 · remember 记住 · name 名字"
  });
  read("names","I find it easy to remember names.",["I find it easy to remember names."],0.85);
  say("correct","我觉得记名字很容易。容易是评价，后面的记名字才是被评价的活动。",["I find it easy *to remember names*."],1.54);

  part("后面也可以是一整句");
  say("notice","校长要把一条规定讲清楚。这里也能用同样的办法，先说讲清楚，再给出规定的内容。",["校规 · 说明要求"],1.14);
  read("clear","The principal made it clear that we needed a pass.",["The principal made it clear that we needed a pass."],0.85);
  say("tell","校长明确说，我们需要通行证。把什么讲清楚了呢？连接词后面的一整件事。",["The principal made it clear *that we needed a pass*."],1.53);
  say("role","这里的小词跟在动作后面，先占宾语位置。清楚说明结果，后面的句子才是被说清楚的内容。",["The principal made *it* clear that we needed a pass."],1.58);
  ask("check2","核实规定","tell","前台只想记下她明确说的规定。哪条记录准确？",{
    "sentence":"She made it clear that guests could not enter.","pieces":["Guests cannot enter.","Guests can enter.","She cannot enter."],"answer":"Guests cannot enter.","hint":"进入的动作是谁做的？把后面那一小句里的否定一起读进去。","gloss":"guest 访客 · enter 进入"
  });
  read("entry","She made it clear that guests could not enter.",["She made it clear that guests could not enter."],0.85);
  say("finish","她明确表示访客不能入内。内容里还有自己的主语访客。回到前头，这个小词仍跟在动词后面，和上一节的句首占位不同。",["She made it clear *that guests could not enter*."],1.52);
}
