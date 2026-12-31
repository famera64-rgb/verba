const titles=['正在聆听','正在思考','Verba 正在说话','等待你开口']
const pick=t=>t%9<3?0:t%9<4.6?1:t%9<8?2:3
const weights=(t,mode=-1)=>{
 if(mode>=0)return titles.map((_,i)=>+(i===mode))
 const x=t%9,k=pick(t),q=Math.min(1,(x-[0,3,4.6,8][k])/.54),a=q*q*(3-2*q)
 return titles.map((_,i)=>i===k?a:i===(k+3)%4?1-a:0)
}
function paint(t,[listen,think,speak,quiet],rest=false){
 const {sin,cos,PI,exp,max,min,pow}=Math, f=n=>+n.toFixed(2)
 const syllable=x=>(.52-.48*cos(3.45*x+1.6*sin(2*x)))*(.57+.25*sin(12*x)+.18*sin(17*x+.2))
 if(rest){t=0;listen=think=speak=0;quiet=1}
 const a=listen*syllable(t+.48)+speak*syllable(t+.15)
 const turn=think*(.5-.5*cos(t*4.2))
 const breath=rest?0:(.5+.5*sin(t*2.35))*(listen+speak*.5+think*.4)
 const lift=breath*2+turn*3+a*5
 const path=(d,c,o=1,w=0)=>'<path d="'+d+'" opacity="'+f(o)+'" '+(w?'fill="none" stroke="'+c+'" stroke-width="'+f(w)+'"':'fill="'+c+'"')+'/>'
 const grad=(id,stops,x='0',y='1',X='1',Y='0')=>'<linearGradient id="'+id+'" x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'">'+stops.map(([p,c,o])=>'<stop offset="'+p+'" stop-color="#'+c+'" stop-opacity="'+(o??1)+'"/>').join('')+'</linearGradient>'
 const L=lift+listen*6*syllable(t),R=lift+speak*10*syllable(t-.05)
 function wing(right,u=0){
 const m=right?R:L,v=u*(.2+m*.17)
 return right?'M'+f(47.470588+turn*1.6)+' '+f(40-m*.82)+' C'+f(59+m*.13)+' '+f(25-m*1.5-v*2)+' '+f(74+m*.85)+' '+f(15-m*.82-v*4)+' '+f(93+m*.48+v*2)+' '+f(12-m*.92-v*4)+' L60.705882 76 Z':
 'M'+f(3-m*.48-v*2)+' '+f(12-m*.74-v*4)+' C'+f(15-m*.17)+' '+f(12-m*1.05-v*3)+' '+f(25-m*.55)+' '+f(15-m-v)+' '+f(33-turn)+' '+f(21-m*.48)+' L58 89 H45 Z'
 }
 const left=wing(false),right=wing(true)
 let svg='<defs>'+grad('west',[[0,'043d30'],[.41,'006648'],[.85,'00b27a'],[1,'5cf5aa']],'0.9','0.86','0','0')+grad('east',[[0,'00614f'],[.46,'00b075'],[.84,'0beb91'],[1,'8affb1']])+grad('voice',[[0,'00745c',0],[.24,'009c7d',.87],[.67,'0bd88d'],[1,'10b587',0]],'0','0','1','0')+grad('gleam',[[0,'adffd9',0],[.44,'aaffce',.68],[.68,'edffca'],[1,'9affe9',0]])+'<radialGradient id="mist"><stop stop-color="#64f5bb" stop-opacity=".23"/><stop offset="1" stop-color="#33eda5" stop-opacity="0"/></radialGradient><clipPath id="cut"><path d="'+left+' '+right+'"/></clipPath></defs>'
 svg+='<ellipse cx="220" cy="114" rx="'+f(115+42*a)+'" ry="'+f(87+lift)+'" fill="url(#mist)"/>'
 for(const sign of [-1,1]){
 const phase=sign*.75,eng=listen*.78+speak
 if(eng<.005)continue
 const strength=9+14*eng+37*syllable(t+phase*.3)*eng
 const lines=[]
 for(let j=0;j<=12;j++){
 const z=j/12
 const pts=[]
 for(let i=0;i<=32;i++){
 const u=i/32,dist=31+u*178,amp=pow(sin(PI*u),1.6)
 const phi=10*u+phase+z*2.1+(listen>speak?1:-1)*t*3.6
 const yy=113+amp*strength*(.64*sin(phi)+.24*cos(17*u+z*4-t*1.9)+.34*(z-.5))
 pts.push([f(dist),f(yy)])}
 let d='M'+pts[0].join(' ')
 for(let i=1;i<32;i++){let p=pts[i],q=pts[i+1];d+='Q'+p.join(' ')+' '+f((p[0]+q[0])/2)+' '+f((p[1]+q[1])/2)}
 d+='L'+pts[32].join(' ')
 lines.push(path(d,'url(#voice)',eng*(j===6?.84:.24),j===6?1.1:.63))
 }
 svg+='<g transform="translate(220 0) scale('+sign+' 1)">'+lines.join('')+'</g>'
 }
 svg+='<g transform="translate(220 '+f(112-lift*.42)+') scale(1.29) translate(-48 -50.5)">'
 for(let i=3;i>0;i--)svg+=path(wing(false,i*.51)+wing(true,i*.51),'#12c985',.11*(4-i)*(1-quiet))
 svg+=path(left,'url(#west)')+path(right,'url(#east)')+'<g clip-path="url(#cut)">'
 const c=52+7*sin(2*t)+turn*12
 for(let i=0;i<5;i++){
 const cy=f(c+i*4)
 svg+=path('M0 6 C28 '+cy+' 48 '+f(cy+22)+' 96 5 Q52 '+f(cy+58)+' 0 6','#b2ffe0',.09-i*.011)
 }
 const y=f(56-29*sin(t*4.1)*think-16*a-10*breath)
 const arc='M-5 '+(y-31)+' Q45 '+(y+28)+' 100 '+(y-39)
 for(const [width,alpha] of [[19,.06],[10,.11],[5,.14],[2,.24],[.68,.88]])svg+=path(arc,'url(#gleam)',alpha*(.38+think*.62+a*.78+breath*.35),width)
 if(think>.01){
  const p=48+44*sin(t*4.1)
  svg+='<defs>'+grad('arc',[[0,'23e695',0],[.4,'8fffc5',.45],[.54,'dbfff1'],[1,'4affb9',0]],(p-26)/100,'0',(p+26)/100,'0')+'</defs>'
  const beam='M0 9 Q38 93 96 11'
  for(const [w,a] of [[14,.17],[6,.31],[1.4,.98]])svg+=path(beam,'url(#arc)',a*think,w)
 }
 svg+='</g></g>'
 return svg
}


