type Pronunciation={phonetic?:string;ipa?:{uk?:string;us?:string}};
export function preferredIpa(entry:Pronunciation,accent:"en-US"|"en-GB"){
  return entry.ipa?.[accent==="en-US"?"us":"uk"] || entry.phonetic;
}
