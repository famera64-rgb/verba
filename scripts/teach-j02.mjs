export function teachJ02({part,say,read,ask}){
  part("行动发生的原因");
  say("open","散场后，同事问起乔怎么提前走了。你刚好和她聊过，知道她的理由。",["放映厅 · 乔提前走了"],1.14);
  read("left","Jo left early because she felt ill.",["Jo left early because she felt ill."],0.85);
  say("leftZh","乔提前离开，因为她身体不舒服。先抓住她做了什么，再问这个动作为什么发生。",["Jo *left early* because she felt ill."],1.45);
  say("why","后面那个小句给出了原因。她身体不舒服，这才提前走。",["Jo left early *because she felt ill*."],1.43);
  read("front","Because she felt ill, Jo left early.",["Because she felt ill, Jo left early."],0.85);
  say("frontZh","把身体不舒服放到前面，原因还是原因。我们已经知道乔走了，现在解释的是她的行动。",["*Because she felt ill*, Jo left early."],1.5);
  ask("check1","行动原因","why","值班员在写日志。请选出使他打开窗户的整个原因从句。",{
    "sentence":"He opened the window because the room was hot.","kind":"span","selection":{},"rangeFeedback":"bounds","answer":"@4-8","hint":"动作是开窗。圈出回答为什么开窗的部分，连同引出它的词。","gloss":"open 打开 · hot 热"
  });
  read("temp","He opened the window because the room was hot.",["He opened the window because the room was hot."],0.85);
  say("tempZh","房间里很热，他就把窗户打开了。房间热这件事能解释他为什么这么做。",["He opened the window *because the room was hot*."],1.5);

  part("判断所依据的线索");
  say("second","现在换一位同事。她没见到乔出门，只发现乔平常放在门边的伞不见了。",["门边 · 伞不在了"],1.14);
  read("think","I think Jo has left because her umbrella is gone.",["I think Jo has left because her umbrella is gone."],0.85);
  say("clue","我觉得乔已经走了，因为她的伞不见了。伞不在，是同事看到的线索。",["I think Jo has left *because her umbrella is gone*."],1.54);
  say("evidence","把线索连回我觉得。她凭这个猜乔走了，可没人说乔是为了找伞才离开的。",["*I think* Jo has left because her umbrella is gone."],1.53);
  say("compare","两句都能用因为来翻译。一句回答她为什么走，另一句回答你凭什么这样想。",["为什么走？","凭什么这样想？"],1.6);
  ask("check2","找证据","evidence","门卫没有进办公室，抬头看见灯亮着。这句话里的理由在解释什么？",{
    "sentence":"I think Ben is still at work because his light is on.","pieces":["本加班的原因","门卫作出判断的依据","开灯的目的"],"answer":"门卫作出判断的依据","hint":"注意门卫能亲眼看到什么，又有哪些情况只是他的推测。","gloss":"still 仍然 · light 灯 · on 亮着"
  });
  read("lit","I think Ben is still at work because his light is on.",["I think Ben is still at work because his light is on."],0.85);
  say("litZh","我觉得本还在工作，因为他的灯亮着。灯光支持判断，但有人忘记关灯也说得通。",["*I think* Ben is still at work because his light is on."],1.5);

  part("用上下文核实解释对象");
  say("dialog","有时只拿一句话，很难排除另一种解释。把前面的问题补回来就清楚了。",["同事说，车还在楼下。"],1.14);
  read("know","How do you know Mia is here?",["How do you know Mia is here?"],0.85);
  read("reply","Because her car is outside.",["How do you know Mia is here?","Because her car is outside."],0.85);
  say("replyZh","你怎么知道米娅在这儿？因为她的车在外面。上句问的是怎么知道，下面给的就是依据。",["*How do you know* Mia is here?","*Because* her car is outside."],1.42);
}
