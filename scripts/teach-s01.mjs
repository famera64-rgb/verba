export function teachS01({part,say,read,ask}){
  part("名词前的特征与句中的状态");
  say("start","柜台上放着几个包。朋友替你取东西，怎么让她拿对那一个？",["哪一只包？"],1.08);
  read("pick","I need the blue bag.");
  say("point","我需要那个蓝色的包。颜色放在名词前，帮朋友认出你要的那一只。",["I need the *blue* bag.::挑出哪一只"],1.18);
  read("state","The bag is blue.",["I need the blue bag.","The bag is blue."]);
  say("stateZh","包是蓝色的。还是同一种颜色，这次说的是包有什么特点。",["I need the blue bag.","The bag is *blue*.::说明特点"],1.1);
  say("link","形容词跟在系动词后面，也能回过头来说明主语。换一个系动词听听。",["The *bag* is blue."],0.83);
  read("looks","The bag looks heavy.");
  say("heavy","这个包看起来很重。重的依然是包。",["The bag looks *heavy*.::看起来很重"],1.15);
  ask("who","找出描述对象","looks","这句话里，什么东西看起来很干净？请点出那个词。",{
    sentence:"The windows look clean.",
    answer:"windows",hint:"找出能被擦干净的东西。",gloss:"windows 窗户 · clean 干净的",kind:"word"
  });
  say("why","干净的是窗户。形容词离名词远了一点，描述的对象没变。",["The *windows* look clean."],1.36);

  part("几个形容词在名词前的顺序");
  say("start","蓝包有两个，得再说具体一点。先把蓝色留在包旁边。",["a blue bag"]);
  read("size","It’s a small blue bag.");
  say("sizeZh","是个蓝色的小包。这里先说大小，再说颜色。",["a *small* blue bag::大小"],1.1);
  say("more","再加上自己的评价，说这是个可爱的蓝色小包，听听顺序。",["a small blue bag"],0.84);
  read("nice","It’s a lovely small blue bag.");
  say("order","先说觉得它可爱，再说大小，最后说颜色。英语里这样描述很自然。",["a *lovely* small blue bag::评价"],1.2);
  say("limit","不用给每样东西堆一串形容词。只留下对方需要听的特点就好。",["评价　大小　颜色","a lovely small blue bag"],1);
  ask("choose","给同学指一只杯子","size","这里有几只杯子。你要那个大的白杯子，选一句平常的说法。",{
    sentence:"I’d like the ___.",pieces:["white big cup","big white cup","cup big white"],
    answer:"big white cup",hint:"先留住杯子和颜色，再补上大小。",gloss:"cup 杯子 · white 白色的"
  });
  read("cup","I’d like the big white cup.");
  say("cupZh","我想要那个大的白杯子。先大小，后颜色。这说的是平常的顺序。",["I’d like the *big white* cup."],1.1);
  say("contrast","刻意对比时，说话人也会调整顺序，别把这个习惯当成铁律。",["big　·　white　·　cup"],1.24);

  part("从描述回到评价");
  say("hold","想想看，先指出小红车，再说这辆车看起来很新。两个特点分别放在哪儿？",["a ___ ___ car","The car looks ___."],3.35);
  read("one","A small red car.",["A small red car.","The car looks ___."]);
  read("two","The car looks new.",["A small red car.","The car looks new."],1.3);
  say("sum","描述哪辆车，大小和颜色放在名词前。说它看起来怎样，特点就跟在系动词后面。",["A *small red* car.","The car looks new."],1.66);
}
