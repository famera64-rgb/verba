export function teachI02({part,say,read,ask}){
  part("省去引导内容的词");
  say("opening","编辑发来一句很短的回复。先听完整一点的说法。",["校报编辑 · 等待稿件"],1.14);
  read("full","I think that Ben took the photo.",["I think that Ben took the photo."],0.85);
  say("translate","我想这张照片是本拍的。认为后面的内容有自己的主语，还有拍照这个动作。",["I think *that* Ben took the photo."],1.5);
  read("fewer","I think Ben took the photo.",["I think Ben took the photo."],0.85);
  say("same","意思没变。日常说话里，认为后面引出内容的这个词常常省去。它没写出来，从句还在。",["I think ~that~ Ben took the photo.","I think Ben took the photo."],1.52);
  say("short","试着在心里补回来。本拍了照片这句话已经完整，把这一整段放在认为后面，就知道说话人怎么想。",["I think *Ben took the photo*."],1.52);
  ask("check1","补回连接词","short","想把省去的连接词补回来。它应该紧跟在哪个词后面？请点那个词。",{
    "sentence":"I know the shop closes at six.","selection":{},"answer":"@1","hint":"先找表示知道的动作。商店是关门这个动作的主语，要留在后面的小句里。","gloss":"shop 商店 · close 关门"
  });
  read("shop","I know the shop closes at six.",["I know the shop closes at six."],0.85);
  say("known","我知道店六点关门。把连接词补在知道后面，商店和关门时间就都在后面这件事里了。",["I know the shop closes at six."],1.55);

  part("名词后也可能省去关系词");
  say("switch","再来读一个开头很像的片段。这次，从报道本身说起。",["The story …"],1.14);
  read("other","The story Mia wrote was short.",["The story Mia wrote was short."],0.85);
  say("report","米娅写的那篇报道很短。先轻读中间几个词，你会听到，报道很短。",["The story ~Mia wrote~ was short."],1.52);
  say("restore","中间说米娅写，写了什么呢？把报道放回去，刚好作写的宾语。这里省掉的是描述报道的关系词。",["The story *Mia wrote* was short."],1.65);
  say("two","上一句，我们问认为的内容是什么。这一句，我们问是哪一篇报道。即使两边都能补同一个词，它们担任的工作也不同。",["I think *that* Ben took the photo.","The story *that* Mia wrote was short."],1.7);
  ask("check2","比较两句","restore","同事写下两句话。哪一句里，米娅写的这部分用来说明是哪张便条？",{
    "sentence":"A  I think Mia wrote the note.\nB  The note Mia wrote was short.","pieces":["A","B"],"answer":"B","hint":"试着先单独读两个句子的主干。剩下的那一段，放回去能不能回答是哪张便条？","gloss":"note 便条 · short 短的"
  });
  read("note","The note Mia wrote was short.",["The note Mia wrote was short."],0.85);
  say("which","米娅写的便条很短。米娅写的是便条，整段修饰便条。另一句则是我认为，这张便条是米娅写的。",["The note *Mia wrote* was short."],1.56);

  part("读到第二个主语时");
  say("last","再听一句稍长的。同一个句子里，前面是报道这件事，后面还有另一组主谓。",["校报 · 设备情况"],1.14);
  read("room","The editor says the camera still works.",["The editor says the camera still works."],0.85);
  say("finish","编辑说相机还能用。相机自己作后面那句话的主语。意思容易误读，或者句子更复杂时，把连接词写出来会更清楚。",["The editor says *the camera still works*."],1.53);
}
