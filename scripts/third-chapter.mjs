import assert from "node:assert/strict";
import {teachB03} from "./teach-b03.mjs";
import {teachB04} from "./teach-b04.mjs";
import {teachB05} from "./teach-b05.mjs";
import {teachB06} from "./teach-b06.mjs";
import {teachB07} from "./teach-b07.mjs";
import {teachB08} from "./teach-b08.mjs";
import {teachB10} from "./teach-b10.mjs";
import {exercisesB02,exercisesB03,exercisesB04,exercisesB05,exercisesB06,exercisesB07,exercisesB08,exercisesB10} from "../src/lib/grammar/third-tasks.ts";
import {guidedScript} from "./guided-script.mjs";

const courses={B02:[exercisesB02,teachB02],B03:[exercisesB03,teachB03],B04:[exercisesB04,teachB04],B05:[exercisesB05,teachB05],
  B06:[exercisesB06,teachB06],B07:[exercisesB07,teachB07],B08:[exercisesB08,teachB08],B10:[exercisesB10,teachB10]};
export const units=Object.keys(courses);
export function script(unit){
  assert(units.includes(unit));
  const [exercises,teach]=courses[unit];
  const lesson=guidedScript(unit,exercises);
  const readings=teach(lesson);
  return lesson.finish([],readings);
}

function teachB02({chapters,part,say,read,ask}){
  const boy="The boy by the window is reading a book.";
  const girls="The girls are drawing a map.";
  const habits=["Mia reads a story every night.","Mia is reading a story now."];
  const chess="We play chess after school.";
  const box="The boy who plays football is carrying a box.";
  const bag="The girl who plays the piano is holding a bag.";
  const song="Mia likes the song that Ben sings.";

  part("从完整主语读到谓语部分");
  say("look","还记得窗边的男孩吗？这次往后多听两个词。",["窗边的男孩"],.65);
  read("boy",boy);
  say("boyZh","窗边的男孩正在读一本书。先在心里找一找，这句话说的是谁？",[boy],2.15);
  say("subject","窗边的男孩。这几个词合在一起，就是完整的主语。",[boy],1.05);
  say("predicate","后面这一整段，是怎么介绍他的呢？听听看。",[boy],.65);
  read("whole","Is reading a book.",[boy]);
  say("wholeZh","正在读一本书。这一整段，叫谓语部分。它告诉我们男孩在做什么，读的是什么。",[boy],1.2);
  say("focus","如果只想找出动词，圈到哪里就够了呢？",[boy],1.8);

  part("限定动词与谓语动词组");
  say("finite","先看这个词。把这件事放到过去，它就得换成过去式。这个承担时态的词，叫限定动词。",[boy],1);
  say("missing","可只听到这一个词，你知道男孩在做什么吗？",[boy],1.6);
  say("invite","把后面那个表示读的词，也带上。",[boy],.45);
  read("extend","Is reading.",[boy]);
  say("group","正在读。这两个动词配合起来，才说全了这个动作。它们一起组成了谓语动词组。",[boy],1.15);
  say("book","读的是什么？一本书。书是读的对象，叫宾语。找动词组的时候，宾语要留在外面。",[boy],1.3);
  say("model","看我圈一次。先点开头，再点末尾。",[boy],1.25);
  say("listen","连起来，再听一遍。",[boy],.45);
  read("again",boy);
  say("turn","换你来。听听这几个女孩在做什么。",["女孩们在做什么？"],.45);
  read("draw",girls);
  ask("pick","圈出完整动词组","draw","请圈出完整的谓语动词组。先点开头，再点末尾。",{
    kind:"span",selection:{},rangeFeedback:"bounds",sentence:girls,answer:"@2-3",gloss:"draw 画 · map 地图",
    hint:"把「正在画」读完整。谁在画、画的是什么，都留在外面。",
    wordHints:{"@2":"还没有说出她们在做什么。试着多带上右边一个词。","@3":"左边还有哪个词，和它一起说「正在画」？","@2-4":"后面的 a 和地图一起读，留在动词组外面。","@2-5":"地图是画的东西。只圈表示「正在画」的部分。"}});
  say("drawWhy","女孩们正在画地图。说正在画，这两个词缺一不可。地图是画的东西，到它前面就停。",[girls],1.45);

  part("一个动词也能作谓语");
  say("compare","每天都读，和现在正在读，听起来有什么不同？",["每晚读 · 现在读"],.75);
  read("habit",habits[0]);
  say("habitZh","米娅每晚读一个故事。");
  read("now",habits[1],habits);
  say("nowZh","米娅现在正在读一个故事。",habits,1.3);
  say("one","看上面。一个动词就能说出读这个动作，也能承担时态。",habits,1.05);
  say("two","再看下面。要说正在读，两个动词得一起上。所以，不能每次都圈两个词。",habits,1.25);
  read("chess",chess);
  ask("choose","判断一个词够不够","chess","这句里，哪一项是完整的谓语动词组？",{
    sentence:chess,pieces:["play chess","play","play chess after school"],answer:"play",gloss:"chess 国际象棋",
    hint:"把动作和玩的内容分开想一想。",wordHints:{"play chess":"棋是玩的内容。只要表示动作的词就够了。","play chess after school":"这里还说了玩什么、什么时候玩，动词组有这么长吗？"}});
  say("playWhy","我们放学后下国际象棋。这里一个动词就够了。后面才说下什么棋，什么时候下。",[chess],1.3);

  part("主句和从句各有自己的动词");
  say("field","操场上有两个男孩。踢足球的那个正在搬箱子。听听，哪几个词帮你认人？",["操场上的两个男孩"],.8);
  read("box",box);
  say("identify","踢足球的。这一小句说明是哪个男孩，叫从句。",[box],1);
  say("withBoy","它跟前面的男孩放在一起，整组都是主句的主语。",[box],1.05);
  say("soft","咱们先把认人的部分放一放，听听主句在说什么。",[box],.8);
  read("short","The boy is carrying a box.",[box]);
  say("carry","男孩正在搬一个箱子。主句说的是正在搬，所以要找的是这两个词。",[box],1.15);
  say("restore","把认人的部分放回来，主句的动作没变。",[box],.75);
  read("boxAgain",box);
  say("next","再看一位女孩。这回，你来找主句里的动作。",["换你来找"],.55);
  read("bag",bag);
  ask("find","分清是哪一层的动作","bag","说明是哪位女孩的部分已经标好了。请圈出主句的谓语动词组。",{
    kind:"span",selection:{},rangeFeedback:"bounds",sentence:bag,answer:"@6-7",aside:"who plays the piano",
    gloss:"piano 钢琴 · hold 拿着",hint:"标出的部分在帮你认人。整句话还告诉你女孩正在做什么？",
    wordHints:{"@3":"你找到了从句里的动作。主句还说女孩正在做什么？","@6":"还少了表示具体动作的词，往右看看。","@7":"左边还有哪个词跟它一起表示「正在拿着」？","@6-9":"包是拿着的东西，把它留在动词组外面。"}});
  say("holdWhy","弹钢琴的那位女孩正拿着一个包。主句里，说正在拿着的两个词要一起读。",[bag],1.25);
  say("change","那，选最后一个动作就行了吗？咱们换一句试试。",["动词在后面，就一定选它吗？"],.85);
  read("song",song);
  say("songZh","米娅喜欢本唱的那首歌。这里的从句，说明是哪首歌。",[song],1);
  say("likes","整句话说的是米娅。她喜欢这首歌。主句的动词是喜欢。这次，它反而在前面。",[song],1.6);

  part("判断谓语动词组的范围");
  say("recall","想一想，找承担时态的词，和找完整的谓语动词组，答案一定一样吗？",habits,2.7);
  say("single","第一句，答案一样。读这个动作和时态，一个词就能负责。",habits,1.1);
  say("pair","第二句，承担时态的是前面这个词。要说全正在读，就得把两个动词一起圈上。",habits,1.3);
  say("object","圈完再看一眼，读的东西有没有也被你圈进去？它得留在外面。",habits,1.15);
  say("level","如果还有一小句在说明某个人或事物，先分清要找哪一句的动词，再把它找全。",[song],1.6);
  // Leave the full reread at conversational speed after the first guided listen.
  for(const chapter of chapters){
    for(const row of chapter.rows){
      if(row.id==="box")row.filter="atempo=0.86";
      if(["boy","habit","now","draw"].includes(row.id))row.filter="atempo=0.92";
    }
  }
}
