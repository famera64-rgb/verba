export function teachU04({part,say,read,ask}){
  part("镜头对着动作");
  say("start","同一扇大门，先听昨晚的值班记录。工作人员在八点做了什么？",["昨晚 · 值班记录"],1.0);
  read("night","The gate was closed by the guard at eight.",["The gate was closed by the guard at eight."],0.85);
  say("guard","门在八点由保安关上了。这句交代了谁关的门，也告诉了我们关门的时刻。",["The gate was closed *by the guard* at eight."],1.4);
  say("act","镜头对准的是关上那一下，属于典型的被动动作。",["The gate *was closed* by the guard at eight."],1.42);

  part("镜头对着状态");
  say("morning","第二天一早，你来到门口，并没有看到关门的过程。先听同伴怎么形容眼前的景象。",["清晨 · 刚到门口"],1.15);
  read("arrival","When we arrived, the gate was still closed.",["When we arrived, the gate was still closed."],0.85);
  say("state","我们到达时，门还关着。这个表示仍然的词，让我们注意到当时的状态，关门这个动作发生在哪一刻并没说。",["When we arrived, the gate was *still closed*."],1.5);
  say("same","单独拿出中间这几个词，两个情境都可以用。",["The gate was closed."],1.24);
  ask("check1","补足证据","arrival","编辑只留下了这句。回到文章里，哪条信息最能帮你确定译法？",{
    "sentence":"The gate was closed.","pieces":["门口当时有没有保安","这扇门每天几点关","在记动作还是讲当时的样子"],"answer":"在记动作还是讲当时的样子","hint":"哪条补充能让你知道说话人是在回放过程，还是在描述看到的情景？","gloss":"gate 大门"
  });
  say("guide","门口有保安，也不等于看见了关门的过程。要看作者在记录关门这个动作，还是在描述到场时的情形。",["动作 · 什么时候关上的？","状态 · 当时是什么样？"],1.5);

  part("换一扇窗");
  say("change","这一次，我们去看一位清晨来访的人写的日记。",["清晨的日记"],1.0);
  ask("check2","判断叙述重点","change","他在屋外等了很久。哪一段最能说明窗户的情况一直没变？",{
    "sentence":"The windows stayed closed all morning.","pieces":["all morning","stayed closed","The windows"],"answer":"stayed closed","hint":"哪个词组说窗户保持着什么状态？不是只找一段时间。","gloss":"stay 保持 · window 窗户"
  });
  read("windows","The windows stayed closed all morning.",["The windows stayed closed all morning."],0.85);
  say("end","窗户一上午都关着。表示保持的动词，帮助我们读出状态。看见过去分词时，记得把它放回前后的话里。",["The windows *stayed closed* all morning."],1.5);
}
