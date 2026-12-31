import {recordedLesson,type Exercise} from "./recorded-lesson";
import type {PracticeGuide} from "./lesson-guide";
import {eleventhLessons,eleventhPractice} from "./eleventh";
import {eleventhTasks} from "./eleventh-tasks";
import {twelfthLessons,twelfthPractice} from "./twelfth";
import {twelfthTasks} from "./twelfth-tasks";
import {thirteenthLessons,thirteenthPractice} from "./thirteenth";
import {thirteenthTasks} from "./thirteenth-tasks";
import {fourteenthLessons,fourteenthPractice} from "./fourteenth";
import {fourteenthTasks} from "./fourteenth-tasks";
import {fifteenthLessons,fifteenthPractice} from "./fifteenth";
import {fifteenthTasks} from "./fifteenth-tasks";
import {sixteenthLessons,sixteenthPractice} from "./sixteenth";
import {sixteenthTasks} from "./sixteenth-tasks";
import {seventeenthLessons,seventeenthPractice} from "./seventeenth";
import {seventeenthTasks} from "./seventeenth-tasks";
import {eighteenthLessons,eighteenthPractice} from "./eighteenth";
import {eighteenthTasks} from "./eighteenth-tasks";
import {nineteenthLessons,nineteenthPractice} from "./nineteenth";
import {nineteenthTasks} from "./nineteenth-tasks";
import {twentiethLessons,twentiethPractice} from "./twentieth";
import {twentiethTasks} from "./twentieth-tasks";
import {twentyfirstLessons,twentyfirstPractice} from "./twentyfirst";
import {twentyfirstTasks} from "./twentyfirst-tasks";
import {twentysecondLessons,twentysecondPractice} from "./twentysecond";
import {twentysecondTasks} from "./twentysecond-tasks";
import {twentythirdLessons,twentythirdPractice} from "./twentythird";
import {twentythirdTasks} from "./twentythird-tasks";
import {twentyfourthLessons,twentyfourthPractice} from "./twentyfourth";
import {twentyfourthTasks} from "./twentyfourth-tasks";

// Only the server imports the practice answers. All indices are versioned by lesson.
function register<K extends string>(lessons:Record<K,Parameters<typeof recordedLesson>[2]>,
  tasks:Record<K,Exercise[]>,practice:Record<K,PracticeGuide>){
  return (Object.keys(lessons) as K[]).map(id=>recordedLesson(id,1,lessons[id],tasks[id],practice[id].selection,practice[id].pairs));
}
export const advancedLessons=[
  ...register(eleventhLessons,eleventhTasks,eleventhPractice),
  ...register(twelfthLessons,twelfthTasks,twelfthPractice),
  ...register(thirteenthLessons,thirteenthTasks,thirteenthPractice),
  ...register(fourteenthLessons,fourteenthTasks,fourteenthPractice),
  ...register(fifteenthLessons,fifteenthTasks,fifteenthPractice),
  ...register(sixteenthLessons,sixteenthTasks,sixteenthPractice),
  ...register(seventeenthLessons,seventeenthTasks,seventeenthPractice),
  ...register(eighteenthLessons,eighteenthTasks,eighteenthPractice),
  ...register(nineteenthLessons,nineteenthTasks,nineteenthPractice),
  ...register(twentiethLessons,twentiethTasks,twentiethPractice),
  ...register(twentyfirstLessons,twentyfirstTasks,twentyfirstPractice),
  ...register(twentysecondLessons,twentysecondTasks,twentysecondPractice),
  ...register(twentythirdLessons,twentythirdTasks,twentythirdPractice),
  ...register(twentyfourthLessons,twentyfourthTasks,twentyfourthPractice)
];
