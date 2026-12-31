export function teachV09({part,say,read,ask}){
  part("先说宾语，引出话题");
  say("start","朋友在画展上挑了两幅画，想听听你的意见。你指着左边这幅说。",["画展 · 两幅画"],1.14);
  read("normal","I like this painting.",["I like this painting."],0.85);
  say("zh","我喜欢这幅画。先说我，再说喜欢的对象，这是平常的顺序。",["I like *this painting*."],1.41);
  read("contrast","This painting I like. The other one I don't.",["This painting I like. The other one I don't."],0.85);
  say("contrastZh","这幅画我喜欢。另一幅嘛，我就不喜欢了。先把两幅画分开来说，对比的味道就出来了。",["*This painting* I like.","*The other one* I don't."],1.53);
  say("find","是谁喜欢？还是我。把提前的宾语放回喜欢的后面，事情本身没有变。",["*This painting* I like.","I like *this painting*."],1.52);
  say("subject","这里提前的是谈论的对象，后面仍然先说主语，再说动词。",["This painting *I like*."],1.4);
  ask("check1","找出真正的主语","subject","你们又谈起两幅肖像画。另一幅是谁画的？圈出指明这位画家的完整词组。",{
    "sentence":"This one I painted myself. That one my uncle painted.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@7-8","hint":"从最后一个动词往前找。另一幅画是画家，还是作品？","gloss":"paint 画 · myself 亲自 · uncle 叔叔"
  });
  read("buy","This one I painted myself. That one my uncle painted.",["This one I painted myself. That one my uncle painted."],0.85);
  say("buyZh","这幅是我自己画的，那幅是我叔叔画的。两次先说的都是画，动词前面的主语却换了人。",["This one *I* painted myself.","That one *my uncle* painted."],1.57);

  part("提前表语，突出一项评价");
  say("cost","回到最初那两幅画，朋友还是舍不得左边那幅，只是觉得有点贵。听听他怎样替自己的选择辩护。",["画展 · 价格和喜好"],1.14);
  read("price","Expensive it may be, but I love it.",["Expensive it may be, but I love it."],0.85);
  say("priceZh","这画贵是贵，可我很喜欢。贵说的是画的特点，是对价格的评价。",["*Expensive* it may be, but I love it."],1.45);
  say("back","把这个评价放回系动词后面，它就是表语。前面先承认价格高，后面再说自己有多喜欢。",["*Expensive* it may be, but I love it.","It may be *expensive*, but I love it."],1.61);
  read("read","It may be expensive, but I love it.",["It may be expensive, but I love it."],0.85);
  say("close","在有对比的语境里，提前可以让态度更鲜明。平常只想说明情况，用下面的顺序就很自然。",["Expensive it may be, but I love it.","*It may be expensive*, but I love it."],1.51);
}
