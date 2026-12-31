import assert from "node:assert/strict";

// Shared by dry-run recording, offline mixing and speech review. The first
// chapter has a legacy explanation format, retained for its original masters.
const loaders={
  first:()=>import("./first-chapter.mjs"),
  second:()=>import("./second-chapter.mjs"),
  third:()=>import("./third-chapter.mjs"),
  fourth:()=>import("./fourth-chapter.mjs"),
  fifth:()=>import("./fifth-chapter.mjs"),
  sixth:()=>import("./sixth-chapter.mjs"),
  seventh:()=>import("./seventh-chapter.mjs"),
  eighth:()=>import("./eighth-chapter.mjs"),
  ninth:()=>import("./ninth-chapter.mjs"),
  tenth:()=>import("./tenth-chapter.mjs"),
  eleventh:()=>import("./eleventh-chapter.mjs"),
  twelfth:()=>import("./twelfth-chapter.mjs"),
  thirteenth:()=>import("./thirteenth-chapter.mjs"),
  fourteenth:()=>import("./fourteenth-chapter.mjs"),
  fifteenth:()=>import("./fifteenth-chapter.mjs"),
  sixteenth:()=>import("./sixteenth-chapter.mjs"),
  seventeenth:()=>import("./seventeenth-chapter.mjs"),
  eighteenth:()=>import("./eighteenth-chapter.mjs"),
  nineteenth:()=>import("./nineteenth-chapter.mjs"),
  twentieth:()=>import("./twentieth-chapter.mjs"),
  twentyfirst:()=>import("./twentyfirst-chapter.mjs"),
  twentysecond:()=>import("./twentysecond-chapter.mjs"),
  twentythird:()=>import("./twentythird-chapter.mjs"),
  twentyfourth:()=>import("./twentyfourth-chapter.mjs")
};
export const chapterNames=Object.keys(loaders);
export function chapterChoice(args,withUnit){
  const flags=args.filter(arg=>chapterNames.some(key=>arg.startsWith("--"+key)));
  if(!flags.length)return;
  const [name,unit,...extra]=flags[0].slice(2).split("=");
  assert(flags.length===1&&Object.hasOwn(loaders,name)&&!extra.length&&
    (withUnit?!!unit&&/^\w+$/.test(unit):unit===undefined),"Choose one chapter with the correct lesson syntax");
  return {name,unit};
}
export async function guidedChapter(name){
  assert(Object.hasOwn(loaders,name),"Unknown recorded chapter");
  return loaders[name]();
}
