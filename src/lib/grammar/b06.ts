export const practiceB06={0:{},1:{}};
export const aidsB06={
  0:{gloss:"friend 朋友 · ticket 票",wordHints:{"@3":"谁的朋友？把限定这个名词的词也圈上。","@4-5":"票是递出去的东西。找收票的人。"}},
  1:{gloss:"show 展示 · picture 图片 · moon 月亮",wordHints:{"@4-5":"图里有什么？把说明图片内容的词也带上。","@2-3":"这是看图的人。找出展示给他们看的东西。","@8":"月亮是图里的内容。他们看到的是一张什么？"}},
  2:{gloss:"make 做 · card 卡片",wordHints:{Tom:"这是动手做卡片的人。再找找受益的人。","a card":"这是做出来的东西。为谁做的？"}},
  3:{gloss:"hat 帽子",wordHints:{"They make a hat for Leo.":"利奥前面还有一个介词。哪一句直接接着说人和东西？"}},
  4:{gloss:"key 钥匙",wordHints:{"Ben gives Anna the key.":"这句话里，递出钥匙的是谁？","Anna gives the key to Ben.":"意思符合情境了。再看看人名前面有没有介词。"}}
};
export const lessonB06={
  steps:5,title:"双宾语",cover:["Subject + verb + two objects","一张地图，","交给谁？"],
  goal:"找全两个宾语，分清给谁、为谁和涉及的事物，认出改用介词短语的说法。",
  topics:[["找出接收者",0,"longer"],["圈全展示的内容",1,"photo"],["认出受益人",2,"birthday"],
    ["分清双宾语与介词短语",3,"bake"],["根据情境选说法",3,"return"]],
  summary:[
    {heading:"双宾语先说给谁或为谁，再说什么",term:"SVOO",rule:"有些动词能直接带两个宾语。在给、展示等常见用法里，间接宾语表示接收者，直接宾语表示涉及的事物。每个宾语都可能有好几个词。",
      examples:[["Mia gives *the new boy* a city map.","米娅给新来的男孩一张城市地图。the new boy 是完整的间接宾语。"],["Ben shows the visitors *a photo of the school*.","本给参观者看一张学校的照片。照片拍的是什么，也属于直接宾语。"]]},
    {heading:"间接宾语也可以表示受益人",rule:"为某人做东西时，间接宾语表示为谁做。对方可能还没拿到东西。",
      examples:[["They make *Mia* a cake.","他们给米娅做蛋糕。Mia 是受益人，a cake 是做出来的东西。"]]},
    {heading:"换说法时留意介词",rule:"下列用法也可以先说事物，再用介词短语补充给谁或为谁。这时人名是介词的宾语。能否换顺序、搭配哪个介词，要看动词和意思。",
      examples:[["Mia gives a map *to Ben*.","米娅给本一张地图。也可以说 Mia gives Ben a map."],["They make a cake *for Mia*.","他们为米娅做蛋糕。for Mia 说明为谁做。"]]}
  ]
} as const;
