export function teachE10({part,say,read,ask}){
  part("每一项接回共同的开头");
  say("intro","志愿者手册要写清三项职责。先听一个修改好的版本。",["志愿者手册 · 三项工作"],1.14);
  read("good","You will greet guests, check names and give directions.",["You will greet guests, check names and give directions."],0.85);
  say("meaning","你要接待客人、核对姓名、给人指路。前面的你将要，能分别接上三个动作。",["You *will* greet guests, check names and give directions."],1.54);
  say("original","原稿却把最后一个动作写成了这个样子。单独接回前面试试，问题就出现了。",["You will greet guests, check names and ~giving~ directions.::待修订"],1.54);
  say("why","还记得情态动词后面要紧跟什么形式吗？最后一项也得用原形，才能和前两项平行。",["You will ~giving~ directions.","You will *give* directions."],1.62);
  ask("check1","修订手册","why","新岗位的三项动作共用前面的能够。补齐最后一项。",{
    "sentence":"You can print forms, scan cards and ___ photos.","pieces":["taking","take","to take"],"answer":"take","hint":"只保留前面的能够和最后一项，读读能不能接上。","gloss":"form 表格 · scan 扫描 · take photos 拍照"
  });
  read("edited","You can print forms, scan cards and take photos.",["You can print forms, scan cards and take photos."],0.85);
  say("explain","你能打印表格、扫描卡片，还能拍照。每一项都能单独接在能够后面。",["You can print forms, scan cards and *take* photos."],1.5);

  part("按句子的需要选形式");
  say("intro2","平行不等于全用原形。看看另一个开头，这次说的是一份工作包含哪些内容。",["岗位介绍 · 工作内容"],1.14);
  read("part","The job involves packing boxes and loading vans.",["The job involves packing boxes and loading vans."],0.85);
  say("both","这份工作包括打包箱子和装车。表示涉及哪些活动时，你看，这两个动作末尾都添了相同的三个字母。",["The job involves pack*ing* boxes and load*ing* vans."],1.56);
  say("long","后一项加上地点也可以。看它们是否一样适合接回前面，不用为了字数一样剪掉信息。",["The job involves packing boxes and loading vans *at the gate*."],1.52);
}
