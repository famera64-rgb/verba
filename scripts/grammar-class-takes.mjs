// Shared by recording and offline assembly. Keep the old master for Jennifer's opening lines.
import {lessonTakes} from "../src/lib/grammar/relative-narration.ts";
import {explanations,exerciseNotes} from "../src/lib/grammar/explanations.ts";
import {teacherTakes,readerTakes} from "../src/lib/grammar/relative-lesson.ts";

export const teacher="Cherry";
export const model="qwen3-tts-flash-realtime";
export const intro=lessonTakes.filter(t=>t.captions[0][0]!=="turn");
export const prompts={again:"别着急，再读一遍。",corrected:"这次就对了。"};
export const notes=Object.fromEntries(Object.values(exerciseNotes).map(id=>[id,explanations[id]]));
const passages=Object.fromEntries(intro.filter(t=>!t.recording.startsWith("Jennifer-"))
  .map(t=>["opening-"+t.captions[0][0],t.captions.map(c=>c[2]).join("")]));
export const scripts={
  ...passages,...teacherTakes,...readerTakes,
  ...Object.fromEntries(Object.entries(prompts).map(([k,text])=>["feedback-"+k,text])),
  ...Object.fromEntries(Object.entries(notes).map(([k,text])=>["explain-"+k,text]))
};
export const takes=Object.entries(scripts).map(([id,text])=>({
  id,text,voice:Object.hasOwn(readerTakes,id)?"Jennifer":teacher,file:"lesson-"+id+".mp3"
}));
