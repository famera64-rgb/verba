export function teachG01({part,say,read,ask}){
  part("不定式标记后接原形");
  say("open","乐队要去外地演出。我们听两个人谈这趟旅行。先听负责人说的计划。",["乐队出行 · 计划"],1.14);
  read("plan","We plan to travel in June.",["We plan to travel in June."],0.85);
  say("planZh","我们计划六月去旅行。计划做什么？这里用不定式来回答。旅行这个动词，放在标记后面，用原形。",["We plan *to travel* in June."],1.51);
  say("mark","先把计划和旅行连起来记。这个小词在这里给动词带路，叫不定式标记。",["We *plan to travel* in June."],1.49);

  part("介词后面可以放一项活动");
  say("next","再听乐手本人。他已经开始期待这趟旅程。",["乐队出行 · 期待"],1.14);
  read("trip","I look forward to the trip.",["I look forward to the trip."],0.85);
  say("tripZh","我很期待这趟旅行。看最后两部分。前面表示期待的搭配，末尾已经带了一个介词。后面直接接这趟旅行这个名词短语。",["I *look forward to* the trip."],1.53);
  read("travelling","I look forward to travelling with you.",["I look forward to travelling with you."],0.85);
  say("travellingZh","我期待和你一起旅行。把旅行这项活动放到介词后面，就用动名词。和前一句对比，期待这个搭配没有变。",["I look forward to ~the trip~.","I look forward to *travelling with you*."],1.6);
  say("spell","这里用英式拼写，词尾的字母要再写一次。美式拼写通常只写一个，两种写法都可以。",["travelling · 英式　　traveling · 美式"],1.6);
  ask("check1","挑一条回复","travellingZh","你想说期待见到新队员。怎么补全这封回信？",{
    "sentence":"I look forward to ___ the new members.","pieces":["meet","meeting","to meet"],"answer":"meeting","hint":"试试后面能不能换成这次见面这个名词短语。期待这个搭配里的小词是介词。","gloss":"member 成员 · meet 见面"
  });
  read("meet","I look forward to meeting the new members.",["I look forward to meeting the new members."],0.85);
  say("meetZh","我期待见到新队员。见面是一项活动，保留前面的介词，再接动名词。",["I look forward to *meeting* the new members."],1.53);

  part("用前面的搭配判断");
  say("compare","现在谈行程调整。有人同意提前出发，有人反对。先学会这两种说法，再看新留言。",["行程讨论 · 同意和反对"],1.14);
  read("agree","We agreed to leave early.",["We agreed to leave early."],0.85);
  say("agreeZh","我们同意早走。这里是同意去做，后面用不定式。先认同意这个动词，再找要做的事。",["We *agreed to leave* early."],1.52);
  read("object","We objected to leaving early.",["We objected to leaving early."],0.85);
  say("objectZh","我们反对早走。反对这件事的搭配里，最后这个词是介词。后面说活动，用动名词，先去掉不发音的词尾，再加新的结尾。",["We *objected to* leaving early."],1.6);
  ask("check2","比较两条留言","objectZh","同一个改期要求，一方反对，一方同意。两个空按顺序怎么填？",{
    "sentence":"Jo objected to ___ the date.\nBen agreed to ___ the date.","pieces":["change · changing","changing · changing","changing · change"],"answer":"changing · change","hint":"先认前面的反对和同意。哪个搭配里的小词是介词？","gloss":"object 反对 · agree 同意 · change 改变 · date 日期"
  });
  read("jo","Jo objected to changing the date.",["Jo objected to changing the date."],0.85);
  read("ben","Ben agreed to change the date.",["Jo objected to changing the date.","Ben agreed to change the date."],0.85);
  say("pair","乔反对改日期，本同意改。前面搭配不同，即便后面说同一个动作，形式也会变。遇到新动词，可以连同搭配一起查。",["Jo objected to *changing* the date.","Ben agreed to *change* the date."],1.62);
}
