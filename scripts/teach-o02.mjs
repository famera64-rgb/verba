export function teachO02({part,say,read,ask}){
  part("代词指向一个对象");
  say("lead","你六点下班，想去剧院买票。朋友给你发来一条消息，先听前两句。",["下班后，还能买到票吗？"],1.14);
  read("past","The box office used to close at six.",["The box office used to close at six.","It now stays open until nine.","This gives people more time to buy tickets after work."],1.02);
  read("now","It now stays open until nine.",["The box office used to close at six.","It now stays open until nine.","This gives people more time to buy tickets after work."],1.18);
  say("who","售票处以前六点关门。现在呢，开到晚上九点。是谁开到九点？",["The box office used to close at six.","*It* now stays open until nine.","This gives people more time to buy tickets after work."],1.54);
  say("box","把售票处放回去，读得通。这里的代词，指的是一个具体的地方。",["*The box office* used to close at six.","~It~ now stays open until nine.","This gives people more time to buy tickets after work."],1.32);
  say("next","再听朋友补的这一句。留意，什么给大家多留了时间？",["The box office used to close at six.","It now stays open until nine.","This gives people more time to buy tickets after work."],0.79);
  read("end","This gives people more time to buy tickets after work.",["The box office used to close at six.","It now stays open until nine.","This gives people more time to buy tickets after work."],1.36);
  ask("check1","找到变化","now","下班后买票更从容了。朋友把这归功于什么？",{
    "sentence":"The box office used to close at six.\nIt now stays open until nine.\nThis gives people more time to buy tickets after work.","pieces":["剧院有个售票处","售票处推迟了关门时间","大家更早下班了"],"answer":"售票处推迟了关门时间","hint":"试着补全「因为……，所以现在下班后也来得及」。前后两句有什么变化？","gloss":"box office 售票处 · until 直到"
  });
  say("this","朋友说，这样一来，大家下班后就有更多时间买票了。「这样一来」往回接的是一件事。",["The box office used to close at six.","It now stays open until nine.","*This* gives people more time to buy tickets after work."],1.2);
  say("shift","原来六点就关门，现在，延长到了九点。哪怕只说「晚关门了」，你也抓住了关键。",["The box office used to close at ~six~.","It *now stays open until nine*.","~This~ gives people more time to buy tickets after work."],1.41);
  say("term","用一个词，把前面的变化、做法，甚至一个观点整个接过来，这就叫概括性指代。",["*This*   →   ~It now stays open until nine.~::概括变化 · 延长营业时间"],1.38);

  part("用后文检验指代");
  say("test","换到诊所。看到最后这一句，先别急着把开头的词翻成「这」。看看它解决了谁的难题。",["诊所的一则通知"],1.14);
  read("clinic","The clinic now offers evening appointments.",["The clinic now offers evening appointments.","This helps patients who work during the day."],0.94);
  read("help","This helps patients who work during the day.",["The clinic now offers evening appointments.","This helps patients who work during the day."],1.1);
  ask("check2","把事情说清楚","clinic","用自己的话说说，什么帮到了白天上班的病人？",{
    "sentence":"The clinic now offers evening appointments.\nThis helps patients who work during the day.","kind":"retell","action":"对照说法","translation":"诊所现在可以预约晚间就诊，白天上班的病人方便多了。","points":[{"label":"新安排","source":"now offers evening appointments","target":"现在可以预约晚间就诊","why":"点出晚上也能约，就交代了变化。"},{"label":"受益的人","source":"patients who work during the day","target":"白天上班的病人","why":"后一句告诉我们，刚才那项安排方便了谁。"}],"alternative":"也可以说「诊所开了夜间门诊，白天上班的人看病就方便了」。","hint":"如果只说「诊所」，就没说清楚白天上班的人为什么受益。","gloss":"appointment 预约"
  });
  say("explain","诊所现在可以约晚上的号了。说「能在下班后看病了」也行。只要你说出了新增的安排。",["The clinic *now offers evening appointments*.","~This~ helps patients who work during the day."],1.36);
  say("other","假如，后面换成这样一句呢？",["The clinic now offers evening appointments.","This is the only clinic in town."],0.94);
  read("place","This is the only clinic in town.",["The clinic now offers evening appointments.","This is the only clinic in town."],1.15);
  say("check","这是镇上唯一的诊所。能说一个安排，是镇上唯一的诊所吗？当然不能。这里就指这家诊所。",["*The clinic* now offers evening appointments.","~This~ is the only clinic in town."],1.3);
  say("wrap","同一个词，也能指不同的东西。把你想到的意思代进去，看后半句还能不能讲得通。",["This *helps patients* …::一项安排，能帮到病人","This *is the only clinic* …::一家诊所，是镇上唯一的一家"],1.52);
}
