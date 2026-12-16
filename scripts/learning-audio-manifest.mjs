// Output the relative MP3 destinations for an optional licensed recording pack.
// node --experimental-strip-types scripts/learning-audio-manifest.mjs
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { learningAudio } from "../src/lib/learning-audio.ts";
import { DatabaseSync } from "node:sqlite";

const sample = JSON.parse(readFileSync(new URL("../src/lib/learning-sample.json", import.meta.url), "utf8"));
console.log("file\ttext\treferenceIPA");
const full = process.argv.includes("--words");
if (full) {
  const db = new DatabaseSync("resources/learning.sqlite", {readOnly:true});
  const readIPA = code => new Map(readFileSync("public/licenses/ipa-"+code+"-data.txt","utf8")
    .trim().split(/\r?\n/).map(line=>line.split("\t")));
  const uk = readIPA("UK"), us = readIPA("US");
  for(const {word} of db.prepare("SELECT word FROM content ORDER BY word").all()) {
    for(const [accent,voice] of Object.entries(learningAudio.voices)) {
      const digest=createHash("sha256").update(voice+":"+word).digest("hex");
      const key=Object.hasOwn(sample,word)?word:digest.slice(0,2)+"/"+digest;
      const ipa=accent==="en-US"?(sample[word]?.us??us.get(word)):(sample[word]?.uk??uk.get(word));
      console.log(["tts-learning/"+learningAudio.release+"/"+accent+"/"+key+".mp3",word,ipa??""].join("\t"));
    }
  }
  db.close();
  process.exitCode=0;
}
if(!full)
for (const [word, entry] of Object.entries(sample)) {
  for (const [accent, ipa] of [["en-US", entry.us], ["en-GB", entry.uk]]) {
    const base = "tts-learning/" + learningAudio.release + "/" + accent + "/" + word;
    console.log([base + ".mp3", word, ipa].join("\t"));
    for (const kind of ["basic", "advanced"]) {
      const text = entry[kind].en;
      const digest = createHash("sha256").update(kind + ":" + text.trim()).digest("hex").slice(0, 12);
      console.log([base + "-" + kind + "-" + digest + ".mp3", text, ""].join("\t"));
    }
  }
}
