import type {Scene} from "./relative";
import type {PairStep} from "./practice";
import type {WordTask} from "./selection";

// Presentation only. Do not import the server's scored tasks from a classroom.
export type PracticeGuide={
  aids:Record<number,Pick<Scene,"gloss"|"aside"|"wordHints">>;
  special?:Record<number,"neutralOrder">;
  pairs?:Record<number,PairStep>;
  selection?:Record<number,WordTask>;
};
