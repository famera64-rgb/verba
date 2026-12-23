// Fixed classroom recordings. Text also serves as a transcript for muted playback.
export const explanations={
  "neighbor": "现在，先把这段话拿开。剩下的句子依然完整，我们知道她是一位医生。再把它放回来，就知道说的是哪位女士了。",
  "tickets": "你看，买的是票，涨的却是票价。找主干的时候，先把描述票的那一段放到旁边，再看，究竟是什么涨了。",
  "writer": "先别急着记规则。第一句，是谁给我打电话？是那位作家。第二句呢？是我打给作家。只有第二句里的关系代词可以省略。",
  "policy": "句子长了，我们还是分两步读。先看这些措施带来了什么变化，再回头看，是谁在什么时候推出了这些措施。",
  "aunt": "两边的逗号，把补充说明隔开了。这里说的是阿姨，缺的是主语，所以要用 who，不能用 that，也不能直接省掉。",
  "song": "我们听到了什么？那首歌。前面的 that 已经指代那首歌了，后面再放一个 it，同一个宾语就说了两次。",
  "students": "骑车上学的是学生，上升的却是人数。先把描述学生的那一段放到一边，就能看出主句说的是人数上升了。",
  "recap": "今天我们练了三个动作。先找被描述的名词，再把描述它的那一段单独拿出来，最后读一读剩下的主干。下次遇到长句，也试着这样拆一拆。"
} as const;
export type Explanation=keyof typeof explanations;
export const exerciseNotes:Partial<Record<number,Explanation>>={3:"aunt",6:"song",9:"students"};
