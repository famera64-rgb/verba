// Create a standalone review copy. The lesson Markdown remains the source.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const dir="docs/第一章";
const files=readdirSync(dir).filter(name=>/^(A01|Q0[1-5]) .*\.md$/.test(name)).sort();
assert.equal(files.length,6);
const esc=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
  .replace(/〈(.*?)〉/g,'<em lang="en">$1</em>');
const chapters=files.map(name=>{
  const lines=readFileSync(dir+"/"+name,"utf8").trim().split(/\r?\n/);
  const id=name.slice(0,3);
  const block=prefix=>lines.slice(lines.findIndex(l=>l.startsWith(prefix))+1).find(Boolean);
  const rows=lines.filter(l=>/^\| [SP]\d+ \|/.test(l)).map(l=>l.slice(1,-1).split("|").map(s=>s.trim()));
  const steps=rows.filter(([key])=>key.startsWith("S"));
  steps.forEach(([key,...cols],i)=>{assert.equal(key,"S"+(i+1));assert.equal(cols.length,3);});
  const exercises=rows.filter(([key])=>key.startsWith("P"));
  assert.equal(exercises.length,15);
  const table=Array.from({length:5},(_,i)=>{
    const key="P"+(i+1);
    const parts=exercises.filter(([k])=>k===key);
    assert.deepEqual(parts.map(r=>r.length),[2,5,3]);
    const [[,q],[,target,src,hint,why],[,a,voice]]=parts;
    for(const ref of (src+" "+why).match(/S\d+/g)??[])assert(steps.some(([k])=>k===ref));
    assert([q,target,src,hint,why,a,voice].every(Boolean));
    return {key,q,target,src,hint,why,a,voice};
  });
  return {id,title:name.slice(4,-3),goal:block("## 一"),notes:block("## 四"),steps,table};
});
const total=chapters.reduce((n,c)=>n+c.steps.length,0);
const link=(id,label)=>'<a href="#'+id+'">'+esc(label)+'</a>';
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>第一句话与一般现在时 · 第一章审稿</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#1a3030;background:#faf9f5;font:16px/1.85 system-ui,"Microsoft YaHei",sans-serif}main,nav{max-width:960px;margin:auto;padding:0 24px}
header{padding:46px 0 20px}nav{position:sticky;top:0;display:flex;gap:20px;background:#faf9f5;border-bottom:1px solid #c8d5ce;overflow:auto;white-space:nowrap;padding-block:12px}
a,b,summary{color:#156344}a{text-underline-offset:5px}h1,h2{line-height:1.35;letter-spacing:-.03em}h2{font-size:28px}h3{margin-top:36px}article{padding:42px 0;border-bottom:2px solid #264c3b}article,h3{scroll-margin-top:52px}
small{color:#42655a;letter-spacing:.05em}em{font:normal 1.16em Georgia,serif;color:#144b37;background:#edf4ed;padding:0 4px}section{padding:18px 0;display:grid;grid-template-columns:48px 1.3fr 1fr;gap:14px;border-top:1px solid #d7ded7}
aside{color:#4e615d;font-size:14px}p{margin:0 0 10px}details{padding:12px 18px;background:white;margin:12px 0;border:1px solid #dae3dc;border-radius:12px}summary{cursor:pointer;font-weight:600}details p{padding-top:12px}li{padding:8px}
@media(max-width:660px){main,nav{padding-inline:16px}section{display:block}aside{padding-top:12px}nav{gap:14px}h1{font-size:26px}}
@media print{nav{display:none}article{break-before:page}section,details{break-inside:avoid}details::details-content{display:block;content-visibility:visible}}
</style>
<main id="top"><header><small>VERBA　 /　语法课堂　 /　第一章　 ·　审稿 01</small>
<h1>第一句话与一般现在时</h1><p>6 节课　·　${total} 个教学片段　·　30 道练习</p>
<p>先看逐句稿，或直接跳到每课的五道题。答案默认收起。浅绿底英文由示范声朗读，右栏标明板书、互动与留白。所有时长为试读建议。</p>
<ol>${chapters.map(c=>'<li>'+link(c.id,c.title)+'　'+link(c.id+'p','试做五题')+'</li>').join("")}</ol>
<small>六节课已在本地完成配音与互动制作。这里展示备课稿，实际录音有口语化调整。Q06 沿用原课。尚未完成独立教师复核或学生试教。</small></header></main>
<nav>${link("top","目录")}${chapters.map(c=>link(c.id,c.id)).join("")}</nav>
<main>${chapters.map(({id,title,goal,steps,table,notes})=>`<article id="${id}"><small>${id}　 /　${steps.length} 个片段　·　${link(id+"p","试做五题")}</small><h2>${esc(title)}</h2><p>${esc(goal)}</p>
<h3>逐句稿与板书</h3>
${steps.map(([k,text,board,act])=>`<section><b>${k}</b><div>${esc(text)}</div><aside><p>${esc(board)}</p>${esc(act)}</aside></section>`).join("")}
<h3 id="${id}p">独立练习</h3>${table.map(t=>`<p><b>${t.key}</b>　${esc(t.q)}</p>`).join("")}
<h3>逐题复核</h3>${table.map(t=>`<details><summary>${t.key}　查看答案、教学出处与反馈</summary>
<p><b>${esc(t.a)}</b>　${esc(t.voice)}</p><p>${esc(t.target)}　·　${esc(t.src)}</p><aside>提示　${esc(t.hint)}<br>误选　${esc(t.why)}</aside></details>`).join("")}
<h3>制作交接</h3><p>${esc(notes)}</p>${link("top","返回目录")}</article>`).join("")}</main></html>`;
mkdirSync("build",{recursive:true});
writeFileSync("build/grammar-review.html",html);
console.log("PASS",total,"segments,",chapters.length*5,"mapped exercises");
