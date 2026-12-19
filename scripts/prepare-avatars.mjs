// Re-encode the four existing public portraits; never process account uploads.
import sharp from "sharp";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {createHash} from "node:crypto";

const dir="public/avatars/thumbs";
await mkdir(dir,{recursive:true});
const file="src/lib/speaking-presets.ts";
let source=await readFile(file,"utf8");
const urls=[];
for(const name of ["anna","lukas","sara","jordan"]){
  const bytes=await sharp("public/avatars/"+name+".jpg")
    .resize({width:256,withoutEnlargement:true}).webp({quality:82}).toBuffer();
  const hash=createHash("sha256").update(bytes).digest("hex").slice(0,12);
  const path=dir+"/"+name+"-"+hash+".webp";
  const url=path.slice("public".length);
  await writeFile(path,bytes);
  const pattern=new RegExp('avatarUrl: "/avatars/(?:thumbs/)?'+name+'(?:-[a-f0-9]+)?[.](?:jpg|webp)"');
  if(!pattern.test(source)) throw Error("Missing portrait "+name);
  source=source.replace(pattern,'avatarUrl: "'+url+'"');
  urls.push(url);
}
await writeFile(file,source);
await writeFile("src/lib/avatar-preload.json",JSON.stringify(urls,null,2)+"\n");
