import {readFileSync,readdirSync} from "node:fs";
import assert from "node:assert/strict";

// Only the synthesis input changes. Keep the written example and transcript intact.
export function recordingText({voice,text}){
  if(voice!=="Jennifer")return text;
  if(text==="I walk with him.")return "I walk with HIM.";
  if(text==="Can you bring it to me?")return "Can YOU bring it to me?";
  if(text==="You play tennis.")return "You PLAY tennis.";
  if(text==="They watch TV.")return "They watch, TV.";
  if(text==="He has a bike.")return "He HAS a bike.";
  if(text==="He does not have a bike.")return "He does not HAVE a bike.";
  if(text==="My brother has a bike.")return "My brother has a BIKE.";
  if(text==="Leo does not walk to school.")return "Leo does not WALK to school.";
  if(text==="Our teacher has a cat.")return "Our teacher HAS a cat.";
  if(text==="They are not busy.")return "They ARE NOT busy.";
  if(text==="The boys are not tired.")return "The boys ARE NOT tired.";
  if(text==="The room is quiet.")return "The room IS quiet.";
  if(text==="You do not drink coffee.")return "You do NOT drink coffee.";
  // Stress the full form in be demonstrations without breaking the phrase.
  return text.replace(/^(I|You|She|He|It|We|They|Leo) (am|are|is) /,
    (_,subject,be)=>subject+" "+be.toUpperCase()+" ").replace(/\bread\b/g,"reed");
}
export const units=["A01","Q01","Q02","Q03","Q04","Q05"];
export function script(unit){
  const lesson=readFileSync("scripts/first/"+unit+".txt","utf8").trim().split(/\r?\n/);
  const docs="docs/第一章/";
  const manuscript=readFileSync(docs+readdirSync(docs).find(f=>f.startsWith(unit+" ")),"utf8");
  const chapters=[],checks={},solutions=[];
  let step=0, lines=[],review=0;
  function take(text,english=false,gap=.65){
    assert(text&&gap>=0,text);
    return {text,voice:english?"Jennifer":"Cherry",gap};
  }
  for(const line of lesson){
    if(line.startsWith("#")){
      chapters.push({title:line.slice(1),rows:[]}); lines=[];review=0;continue;
    }
    if(!line)continue;
    const rows=chapters.at(-1).rows;
    const [board,speech,pauseOrPrompt,hint,key,options,label]=line.split("|");
    if(board.startsWith("?")){
      const [sentence,gloss]=board.slice(1).split("/");
      const kind=["word","span"].includes(options)?options:"choice";
      const pieces=kind==="choice"?options.split(","):undefined;
      assert(key&&hint&&label&&(pieces?pieces.includes(key):sentence.includes(key)),line);
      // For choices with a printed translation, field 3 can keep just the spoken instruction below.
      const prompt=pauseOrPrompt||speech;
      if(pauseOrPrompt)assert(pieces&&gloss&&speech.endsWith(prompt),line);
      checks[++step]={sentence:pieces&&gloss?sentence+"\n"+gloss:sentence,gloss:pieces?undefined:gloss,kind,pieces,prompt,answer:key,hint};
      rows.push({...take(speech,false,1.5),lines:[sentence],stop:{step,label,review}});
    }else{
      if(board.startsWith("!"))review=rows.length;
      if(board!=="=")lines=board.replace(/^!/,"").split("/");
      const en=speech.startsWith("@");
      const row=take(en?speech.slice(1):speech,en,Number(pauseOrPrompt??(en?1:.75)));
      if(unit==="Q04"&&en&&["She goes home at four.","Mia fixes bikes."].includes(row.text))row.filter="atempo=0.86";
      rows.push({...row,lines});
    }
  }
  for(const row of manuscript.split(/\r?\n/).filter(l=>/^\| P\d \|/.test(l)&&l.split("|").length===5)){
    const body=row.split("|")[3];
    const clips=Array.from(body.matchAll(/〈([^〉]+)〉|“([^”]+)”/g),m=>take(m[1]??m[2],!!m[1]));
    assert(clips.length>=2,body);
    if(clips[0].text==="Mia and I walk home every day.")clips[0].filter="atempo=0.85";
    solutions.push(clips);
  }
  assert.equal(solutions.length,5);
  const takes=[...chapters.flatMap(c=>c.rows),...solutions.flat()].map((r,i)=>{
    const id=unit+"-"+i;
    return {...r,text:recordingText(r),id,file:id+".mp3"};
  });
  return {chapters,checks,solutions,takes};
}
