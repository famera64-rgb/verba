export function teachR12({part,say,read,ask}){

  part("从两次动作看彼此");
  say("photo","米娅和本，一人手里拿着一部相机。看看谁在拍照，镜头又对着谁。",["Mia · Ben"],.74);
  read("first","Mia took a photo of Ben.");
  say("firstZh","米娅给本拍了张照片。箭头从拿相机的人出发，指向照片里的人。",["Mia took a photo of Ben."],1.13);
  read("second","Ben took a photo of Mia.");
  say("secondZh","本也给米娅拍了一张。这次箭头反过来了。把两个方向放在一起，听听怎么说。",["Mia took a photo of Ben.","Ben took a photo of Mia."],1.05);
  read("both","They took photos of each other.");
  say("bothZh","他们互相拍了照。句尾的两个词合起来，表示彼此。这种表示相互关系的说法，叫相互代词。",["They took photos of each other."],1.78);

  part("彼此和自己的区别");
  say("turn","现在改成自拍。米娅把镜头转向自己，本也一样。",["Mia · Ben"],.76);
  read("selves","They took photos of themselves.");
  say("selvesZh","他们各自拍了自己的照片。这里表示他们自己的词，是反身代词。注意这两支箭头，都回到了出发的人身上。",["They took photos of themselves."],1.36);
  say("compare","人没有换，拍照这个动作也没换。只看动作指向谁。给自己拍，和给对方拍，意思就分开了。",["themselves","each other"],1.38);
  ask("path","选出句子对应的方向","selves","换成画单人头像。看句子，选一幅符合意思的图。",{
    sentence:"They drew each other.",pieces:["各自画自己","两人互画对方"],answer:"两人互画对方",gloss:"drew 画了",hint:"先把最后两个词想成两个方向。画笔指向自己还是对面的人？",wordHints:{"各自画自己":"图里两支箭头都回到了原处。回忆一下拍照时，表示彼此的是哪种方向。"}
  });
  read("drew","They drew each other.");
  say("drewZh","他们给彼此画了像。米娅画本，本画米娅。说互相，动作就要指向对方。",["They drew each other."],1.5);

  part("两种相互代词的用法");
  say("pair","拍完照，他们互相道谢。下面这两句话，说的是同一件事。",["两个人互相道谢"],.68);
  read("thanks","They thanked each other.");
  read("also","They thanked one another.",["They thanked each other.","They thanked one another."]);
  say("meaning","他们彼此道谢。这两种说法在这里可以互换。别靠数人头来选，关键是有没有相互的关系。",["They thanked each other.","They thanked one another."],1.34);
  ask("team","把彼此换一种说法","meaning","几位队友互相帮助。选出能保留原意的一句。",{
    sentence:"They help one another.",pieces:["They help us.","They help each other.","They help themselves."],answer:"They help each other.",gloss:"help 帮助",hint:"帮助发生在队友之间。新句子有没有把帮忙的对象换成别的人？",
    wordHints:{"They help themselves.":"把箭头画回自己身上，就成了各自帮自己。原来是队友之间互相帮忙。"}
  });
  read("help","They help each other.");
  say("helpZh","他们互相帮助。换了说法，帮忙的人和得到帮助的人，仍然都在这个队里。",["They help one another.","They help each other."],1.19);

  part("看动作指向谁");
  say("sum","先把动作拆开，看看从谁出发，又指向谁。回到本人，用反身代词。指向彼此，用相互代词。下面两组词都能表示彼此。",["themselves","each other · one another"],2.28);
}
