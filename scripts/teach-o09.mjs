export function teachO09({part,say,read,ask}){
  part("分别对应的顺序");
  say("lead","车站有两趟车。朋友把两趟车的时间压在一句话里，咱们来读读看。",["站台广播 · 两条线路"],1.14);
  read("train","The red and blue trains leave at nine and eight, respectively.",["The red and blue trains leave","at nine and eight, respectively."],1.06);
  say("word","句末这个词相当于「分别」。前面两种颜色，后面两个时间，要按提到的顺序一一对上。",["The red and blue trains leave","at nine and eight, *respectively*."],1.3);
  say("red","先提红色列车，就配先说的时间，九点。",["The *red* and blue trains leave","at *nine* and eight, respectively."],1.38);
  say("blue","第二个是蓝色列车，配第二个时间，八点。",["The red and *blue* trains leave","at nine and *eight*, respectively."],1.32);
  say("before","所以，真正先出发的是蓝色列车。先被提到，和先发车，是两回事。",["The red and blue trains leave","at nine and eight, respectively."],1.43);
  say("change","再看两项活动的报名表，先说的数字未必更大。",["报名情况 · 读出对应关系"],1.14);
  ask("check1","配对人数","change","要查摄影课的人数。点出对应的那个数字。",{
    "sentence":"The music and photography classes have twelve and twenty students, respectively.","selection":{},"answer":"@8","hint":"摄影课是第几个提到的？在后面找同一位置的数字。","gloss":"photography 摄影 · class 课程"
  });
  say("count","音乐课十二人，摄影课二十人。两边都是按原来的顺序配对。",["The music and photography classes have","twelve and twenty students, respectively."],1.42);

  part("前者与后者的回指");
  say("plans","再回到车站。这次两趟车都已经提过，后面不再说颜色了。",["换乘中心 · 去机场"],1.14);
  read("options","You can take the red train or the blue train.",["You can take the red train or the blue train.","The latter goes to the airport.","The former stops downtown."],0.86);
  read("latter","The latter goes to the airport.",["You can take the red train or the blue train.","The latter goes to the airport.","The former stops downtown."],0.95);
  say("blueZh","你可以坐红色列车，也可以坐蓝色列车。后者去机场。「后者」接的是刚才第二个提到的，蓝色列车。",["You can take the red train or ~the blue train~.","*The latter* goes to the airport.","The former stops downtown."],1.22);
  read("former","The former stops downtown.",["You can take the red train or the blue train.","The latter goes to the airport.","The former stops downtown."],1.06);
  say("redZh","前者在市中心停。把前后两个位置记在原来的顺序上，就算作者先说后者，也不会弄反。",["You can take ~the red train~ or the blue train.","The latter goes to the airport.","*The former* stops downtown."],1.35);
  say("test","现在来做个决定。你带着行李，没有车，只考虑离车站近的旅馆。",["挑一家离车站近的旅馆"],1.14);
  ask("check2","找到符合条件的旅馆","options","该选哪家？点旅馆名字里不同的那个词。",{
    "sentence":"We found the Park Hotel and the Lake Hotel. The former is next to the station.","selection":{},"answer":"@3","hint":"回到两家酒店第一次出现的顺序。","gloss":"next to 紧挨着 · station 车站"
  });
  say("close","前者就在车站旁边，也就是先提到的公园酒店。遇到前者和后者，记得回到最初那次列举。",["We found ~the Park Hotel~ and the Lake Hotel.","*The former* is next to the station."],1.4);
}
