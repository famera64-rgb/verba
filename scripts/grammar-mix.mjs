import {execFileSync,spawnSync} from "node:child_process";
const pcm=["-ar","24000","-ac","1","-f","s16le"];
const run=(args,input)=>execFileSync(process.env.FFMPEG_PATH||"ffmpeg",["-hide_banner","-loglevel","error",...args,"pipe:1"],
  {input,maxBuffer:48*1024*1024,windowsHide:true});
const seconds=n=>+(n/48000).toFixed(3);
const encode=data=>run([...pcm,"-i","pipe:0","-b:a","96k","-f","mp3"],data);
const normalize="loudnorm=I=-19:TP=-2:LRA=8";
// FFmpeg 4.4 single-pass loudnorm can attenuate short sentences by 30 dB.
// Measure first, then apply fixed gain and limit peaks without shifting the cues.
function english(data){
  const args=[...pcm,"-i","pipe:0"];
  // The loudness meter needs a 400 ms block even for an isolated word like "are".
  // Pad only its measurement input, leaving the actual sound and cue length intact.
  const measured=data.length<19200?Buffer.concat([data,Buffer.alloc(19200-data.length)]):data;
  const meter=spawnSync(process.env.FFMPEG_PATH||"ffmpeg",["-hide_banner",...args,
    "-af",normalize+":print_format=json","-f","null","-"],{input:measured,encoding:"utf8"});
  const level=Number(meter.stderr?.match(/"input_i"\s*:\s*"([^"]+)"/)?.[1]);
  if(meter.status!==0||!Number.isFinite(level))throw Error("Cannot measure English clip");
  // 5 ms lookahead at 24 kHz. Pad the end before trimming the limiter delay.
  const filter=`volume=${-19-level}dB,apad=pad_len=120,alimiter=limit=0.79:attack=5:level=false,atrim=start_sample=120`;
  const output=run([...args,"-af",filter,...pcm],data);
  if(output.length!==data.length)throw Error("English clip timing changed");
  return output;
}
// Times refer to the raw recording, before the local playback rate adjustment.
export function bridge(end,start,gap,rate=1){
  return `asplit=2[a][b];[a]atrim=end=${end},apad=pad_dur=${gap}[v];[b]atrim=start=${start},asetpts=PTS-STARTPTS[w];[v][w]concat=n=2:v=0:a=1,atempo=${rate}`;
}
export {run,pcm,seconds,encode,normalize,english};
