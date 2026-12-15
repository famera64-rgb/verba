const expand: Record<string,string> = {
  "i'm":"i am","i'd":"i would","i'll":"i will","i've":"i have","it's":"it is",
  "you're":"you are","we're":"we are","they're":"they are","we'll":"we will",
  "that's":"that is","what's":"what is","there's":"there is","can't":"can not",
  "cannot":"can not","won't":"will not","let's":"let us",
};
const numbers = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
function words(text:string) {
  return (text.toLowerCase().replaceAll("’","'").match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? [])
    .flatMap(w=>{
      if (/^\d{1,2}$/.test(w)) {
        const n=Number(w);
        return n<20 ? [numbers[n]] : ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"][Math.floor(n/10)].split(" ").concat(n%10?[numbers[n%10]]:[]);
      }
      return (expand[w] ?? w.replace(/n't$/, " not").replace(/'ve$/, " have").replace(/'ll$/, " will")).split(" ");
    });
}
const light = new Set("a an the of to and or is are am was were would could can please hi hello uh um well just really very i you my your it that this".split(" "));
export function compareReading(reference:string, spoken:string, level="B1") {
  const a=words(reference), b=words(spoken);
  const threshold=/^A/.test(level)?75:/^C/.test(level)?85:80;
  if (!a.length || b.length>256 || a.length>256) return {pass:false, percent:0, threshold, missing:a, extra:b.slice(0,8)};
  const d=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i+j));
  for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++)
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+Number(a[i-1]!==b[j-1]));
  const missing:string[]=[], extra:string[]=[];
  let i=a.length,j=b.length;
  while(i||j){
    if(i&&j&&a[i-1]===b[j-1]){i--;j--;}
    else if(i&&j&&d[i][j]===d[i-1][j-1]+1){missing.unshift(a[--i]);extra.unshift(b[--j]);}
    else if(i&&d[i][j]===d[i-1][j]+1) missing.unshift(a[--i]);
    else extra.unshift(b[--j]);
  }
  const percent=Math.floor(100*(1-d[a.length][b.length]/Math.max(a.length,b.length))+1e-8);
  const critical = missing.some(w=>!light.has(w)) || extra.some(w=>/^(no|not|never)$/.test(w));
  return {pass:percent>=threshold && !critical && (a.length>3 || !missing.length),percent,threshold,missing,extra};
}
export function remainingDelay(start:number,now:number,practice:boolean,fixed:boolean) {
  return Math.max(0,(fixed?1500:practice?1200:600)-(now-start));
}
