// The same place can identify a person or locate an action. Establish the question first.
export function teachQ07({part,say,read,ask}){
  const boy="The boy in the garden is reading.";
  const book="The boy is reading in the garden.";
  const cat="The cat on the chair is sleeping.";
  const nap="The cat is sleeping on the chair.";

  part("定语与它修饰的名词");
  say("photo","照片里有两个男孩。一个在花园里，另一个在屋里。朋友问你，哪个男孩在看书？听听你可以怎么回答。",["哪个男孩在看书？"],.85);
  read("boy",boy);
  say("boyZh","花园里的那个男孩在看书。",[boy],1.05);
  say("which","只说男孩，朋友还不知道你指的是谁。加上花园里的，他就能认出来了。",[boy],1.18);
  say("noun","看这三个词。它们放在男孩这个名词后面，和它一起说清楚，是哪个男孩。",[boy],1.05);
  say("attribute","像这样，修饰名词，说明是哪一个，或者是什么样的，这部分就叫定语。",[boy],1.45);
  say("cats","再看一张照片。两只猫，一只在地上，一只在椅子上。",["哪只猫在睡觉？"],.65);
  read("cat",cat);
  ask("catPick","找到修饰对象","boy","椅子上的，帮你认出的是谁？请点出它修饰的那个名词。",{
    sentence:cat,answer:"@1",selection:{},
    hint:"你想分清的是哪把椅子，还是哪只猫？",
    wordHints:{"@4":"chair 是椅子。这里用椅子的位置来认出谁？","@6":"sleeping 说的是睡觉。谁在睡觉呢？"}
  });
  say("catWhy","椅子上的那只猫在睡觉。我们是在认猫，所以这三个词修饰的是猫，作定语。",[cat],1.35);

  part("地点状语与动作");
  say("where","回到刚才的男孩。现在我们都知道在说谁了。朋友想问的是，他在哪儿看书？",[boy],1);
  say("move","还是花园里这几个词。这回，把它们放到读书这个动作后面。",[boy,book],1.15);
  read("book",book,[boy,book]);
  say("bookZh","那个男孩正在花园里看书。",[boy,book],.86);
  say("place","上面说的是哪个男孩。下面呢，花园里告诉我们，看书这个动作发生在哪儿。",[boy,book],1.2);
  say("adverbial","给动作补充这类信息的部分，叫状语。这里补充的是地点，所以叫地点状语。",[boy,book],1.45);
  say("catHome","现在，你在电话里跟朋友聊家里那只猫。",["朋友问起了猫"],.55);
  read("nap",nap);
  ask("napPick","判断地点的作用","where","听到这句话，椅子上这部分，回答的是哪个问题？请选一选。",{
    sentence:nap,pieces:["睡在哪儿","哪只猫"],answer:"睡在哪儿",
    hint:"先读到 sleeping。谁在睡觉已经清楚了，接下来补充了什么？"
  });
  say("napWhy","猫正在椅子上睡觉。这里说的是在哪儿睡，所以这次，椅子上作地点状语。",[nap],1.45);

  part("时间状语与方式状语");
  const time="After school, we play football.";
  const walk="A quiet boy walks slowly.";
  say("more","状语还能告诉我们，什么时候做，或者怎么做。比如，你放学后常做什么？",["什么时候？　怎么做？"],.62);
  read("time",time);
  say("timeZh","放学后，我们踢足球。",[time],.88);
  say("when","放学后，回答什么时候踢球。它在句首，照样是状语。你看，光看位置还不够。",[time],1.45);
  say("way","再听一句。这次，留意男孩的特点，还有他走路的样子。",["人怎么样？　怎么走？"],.6);
  read("walk",walk);
  say("walkZh","一个安静的男孩慢慢地走着。",[walk],.8);
  say("quiet","什么样的男孩？安静的。这个形容词放在名词前面，作定语。",[walk],1.05);
  say("slow","怎么走？慢慢地走。这个副词说明走路的方式。它在这句话里作方式状语。",[walk],1.35);
  say("names","形容词、副词，说的是词的种类。定语、状语，说的是一个词，或者一组词，在句子里起什么作用。",[walk],1.65);
  const practice="The children sing the song softly.";
  say("across","有时，动作和说明方式的词中间，还隔着别的词。先听懂整句话。",["怎么做？"],.58);
  read("song",practice);
  say("songZh","孩子们轻声唱着那首歌。",[practice],.74);
  ask("songPick","找到动作","walk","轻声地，说明哪个动作是怎么做的？请点一下那个动作。",{
    sentence:practice,answer:"@2",selection:{},hint:"试着把“轻声地”后面的动作说完整。",
    wordHints:{"@1":"孩子们是发出声音的人。轻声地做什么呢？","@4":"song 是歌。孩子们轻声地做了什么？","@5":"softly 就是轻声地。它在说哪个动作？"}
  });
  say("songWhy","轻声地唱。虽然中间隔着那首歌，轻声地补充的还是唱的方式，作状语。",[practice],1.16);

  part("根据修饰对象判断作用");
  const final="The girl in the red coat sings beautifully.";
  say("concert","学校的音乐会上，有几个女孩轮流唱歌。听听朋友是怎么夸其中一位的。",["学校的音乐会"],.72);
  read("concertLine",final);
  say("coatZh","穿红外套的那个女孩，唱得真好听。",[final],.95);
  ask("coatPick","分清两处修饰","concertLine","哪一部分作定语，帮你认出是哪个女孩？请选出完整的一组词。",{
    sentence:final,pieces:["the red coat","beautifully","in the red coat"],answer:"in the red coat",
    hint:"红外套是线索。还要看哪个词把外套和女孩联系起来。",
    wordHints:{"the red coat":"这部分只说了那件红外套。要说穿着红外套的，还需要前面哪个词？",
      beautifully:"beautifully 说的是唱得好听。再找找能看出她穿着什么的部分。"}
  });
  say("coatWhy","穿红外套的，说的是哪个女孩。这一整组词修饰女孩，作定语。",[final],1.16);
  say("silent","那句末这个词呢？在心里想一想，它在说什么？",[final],3.35);
  say("voice","它说的是她唱得怎么样。补充唱歌的方式，作状语。",[final],1.18);
  say("recall","最后再看看花园里的两句话。还记得吗？同样的几个词，各自回答了什么问题？",[boy,book],3.25);
  say("key","第一句，哪个男孩？修饰名词，作定语。第二句，在哪儿看书？补充动作发生的地点，作状语。",[boy,book],1.55);
  say("close","下次遇到这样的句子，先问自己，这部分在说明谁，或是在给哪个动作补充信息。",[boy,book],1.15);
}
