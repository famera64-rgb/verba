// Times within each approved take are in seconds. Split captions, never the spoken sentence.
type Take = {
  recording: `${"Maia"|"Jennifer"}-${string}`;
  pause: number;
  captions: readonly (readonly [id:string, offset:number, text:string])[];
};

export const lessonTakes = [
  {recording:"Maia-title",pause:.46,captions:[
    ["title",0,"今天，我们一起来看懂定语从句。"]
  ]},
  {recording:"Maia-intro",pause:.52,captions:[
    ["invite",0,"先听两句话。"],
    ["listen",1.72,"想一想，这两句话里，说的是同一个人吗？"]
  ]},
  {recording:"Jennifer-first",pause:.48,captions:[["first",0,"I met a girl."]]},
  {recording:"Maia-firstZh",pause:.65,captions:[["firstZh",0,"我遇到了一个女孩。"]]},
  {recording:"Jennifer-second",pause:.48,captions:[["second",0,"She speaks French."]]},
  {recording:"Maia-secondZh",pause:.82,captions:[["secondZh",0,"她会说法语。"]]},
  {recording:"Maia-refer",pause:1.54,captions:[
    ["refer",0,"第二句里的“她”，指的是谁呢？"]
  ]},
  {recording:"Maia-guide2",pause:.69,captions:[
    ["notice",0,"听出来了吗？"],
    ["girl",1.57,"两句话说的是同一个女孩。"],
    ["question",3.92,"那，怎么把这两句话合成一句呢？"],
    ["replace",6.92,"看第二句，咱们把 she 换成 who，"],
    ["move",10.15,"再把这一整段接到第一句的末尾。"],
    ["listenAgain",12.65,"听听看。"]
  ]},
  {recording:"Jennifer-joined",pause:.58,captions:[["joined",0,"I met a girl who speaks French."]]},
  {recording:"Maia-outro",pause:.92,captions:[
    ["joinedZh",0,"我遇到了一个会说法语的女孩。"],
    ["focus",2.75,"你看，英语里，用来描述这个女孩的那一小句，"],
    ["explain",6.58,"就放在了名词后面。"],
    ["rule",8.46,"这就是定语从句。"]
  ]},
  {recording:"Maia-hide",pause:1.1,captions:[
    ["try",0,"我们来试一下。"],
    ["hide",1.91,"把这段话暂时遮住，"],
    ["check",4.34,"剩下的句子，还读得通吗？"]
  ]},
  {recording:"Jennifer-first",pause:.65,captions:[["main",0,"I met a girl."]]},
  {recording:"Maia-restore",pause:.6,captions:[
    ["answer",0,"读得通。"],
    ["meaning",1.39,"我们还是知道，我遇到了一个女孩。"],
    ["detail",5.03,"可她有什么特点呢？"],
    ["restore",7.08,"把刚才那段放回来，听一听。"]
  ]},
  {recording:"Jennifer-joined",pause:.83,captions:[["whole",0,"I met a girl who speaks French."]]},
  {recording:"Maia-turn",pause:.4,captions:[
    ["turn",0,"现在换你试试。"],
    ["task",1.7,"看看下一句里，who 指的是谁。"]
  ]},
] as const satisfies readonly Take[];

export const opening = lessonTakes.flatMap(take=>[...take.captions]);
