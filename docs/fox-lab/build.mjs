import {readFileSync,writeFileSync} from "node:fs";
import {createRequire} from "node:module";
import {dirname,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {createServer} from "node:http";
const here=dirname(fileURLToPath(import.meta.url));
const read=file=>readFileSync(resolve(here,file),"utf8");
const uri=(file,type)=>"data:image/"+type+";base64,"+readFileSync(resolve(here,file)).toString("base64");
const motion=dirname(createRequire(import.meta.url).resolve("framer-motion/package.json"));
const html=read("index.template.html").replace("FOXART",()=>read("fox.svg")).replace("WORDMARK",()=>uri("../../public/brand/wordmark.svg","svg+xml"))
.replace("REFERENCE",()=>uri(process.argv[2],"png")).replace("LIBRARY",()=>"/*"+read(motion+"/LICENSE.md")+"*/\n"+read(motion+"/dist/dom.js")).replace("ANIMATION",()=>read("fox.js"));
const out=resolve(process.argv[3],"Verba-Fox.html");
writeFileSync(out,html);
if(process.argv.includes("--serve")) createServer((req,res)=>{
 if(req.url!=="/"){res.writeHead(404);res.end();return}
 res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"});res.end(readFileSync(out));
}).listen(3160,"127.0.0.1",()=>console.log("Fox lab http://127.0.0.1:3160/"));
