import {Mia} from "./LessonDoor";
import {type StructureProps,useBoardMotion} from "./StructureBoard";
import s from "./RoleScenes.module.css";

// The handover has a brief overlap. Each wrist meets an edge of the same folded map.
export function Handover(props:StructureProps){
  const taking=props.id==="who";
  const t=useBoardMotion(props,taking,.31,2.27);
  const progress=taking?t:Number(props.id==="two");
  const reach=Math.min(1,progress/.46);
  const receive=Math.max(0,(progress-.54)/.46);
  const x=123+21*reach+21*receive;
  const right=207-27*reach+21*receive;
  const left=123+21*reach-21*receive;
  const arm=223-right;
  const bend=Math.sqrt(26*26/(arm*arm+144)-.25);
  return <svg className={s.scene} viewBox="22 4 250 156" role="img" aria-label={progress<.5?"地图在米娅手中":"本接过了地图"}>
    <path d="M40 148H259" stroke="#adc6b9" strokeWidth="1.5"/>
    <ellipse cx="94" cy="149" rx="39" ry="4" fill="#234838" opacity=".08"/>
    <ellipse cx="226" cy="149" rx="35" ry="4" fill="#234838" opacity=".08"/>
    <Mia hand={left} open={0}/>
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M217 99L213 142M229 99L237 142" stroke="#25473e" strokeWidth="12"/>
      <path d="M219 140L209 139Q206 143 200 144V148H219ZM243 140L233 139Q230 143 224 144V148H243Z" fill="#fcf9eb" stroke="#5b8372"/>
      <path d="M215 48L215 71H228L229 46Z" fill="#df915d"/>
      <path d="M215 64Q204 67 208 85L207 103H238L235 75Q234 66 228 64Q222 69 215 64Z" fill="#4b819d"/>
      <path d="M214 64Q219 70 228 64" fill="none" stroke="#c0dce1" strokeWidth="3"/>
      <path d="M207 40L204 49 201 53 205 54Q206 65 221 60Q236 54 231 38Z" fill="#ffc691"/>
      <path d="M209 42C202 42 199 37 204 33Q206 34 212 31Q229 24 234 35Q244 41 231 57L225 59 224 47Q220 46 217 40Z" fill="#5b4131"/>
      <circle cx="224" cy="49" r="3.6" fill="#ffc691"/>
      <ellipse cx="210" cy="48" rx="1.3" ry="1.7" fill="#193932"/>
      <path d="M206 56Q209 57 212 54" fill="none" stroke="#a75742" strokeWidth="1.1"/>
      <path d={"M223 70L"+(223-arm/2+12*bend)+" "+(76+arm*bend)+"L"+right+" 82"} fill="none" stroke="#679bb1" strokeWidth="11"/>
    </g>
    <g transform={"translate("+x+" 66)"}>
      <path d="M0 0 12 4 24 0 36 4V30L24 26 12 30 0 26Z" fill="#fff5ce" stroke="#b69352"/>
      <path d="M12 4L24 0V26L12 30Z" fill="#eddbab"/>
      <path d="M2 21L10 13 18 19 29 10" stroke="#438767" strokeWidth="2.3" fill="none" strokeLinejoin="round"/>
      <circle cx="29" cy="10" r="3.2" fill="#e79046"/>
    </g>
    <circle cx={left} cy="82" r="4.7" fill="#ffc58e"/>
    <path d={"M"+(right+4)+" 82h-6"} stroke="#ffc691" strokeWidth="9.5" strokeLinecap="round"/>
  </svg>;
}

export function Cake(){
  return <svg className={s.scene} viewBox="0 0 236 140" role="img" aria-label="厨房里做好的生日蛋糕">
    <ellipse cx="118" cy="119" rx="84" ry="6" fill="#224b33" opacity=".08"/>
    <path d="M40 106H196L181 116H55Z" fill="#86b79b"/>
    <rect x="38" y="103" width="160" height="6" rx="3" fill="#d0e8d7"/>
    <rect x="61" y="53" width="114" height="50" rx="5" fill="#edb771"/>
    <path d="M61 83H175V91H61Z" fill="#fdf1cf"/>
    <path d="M59 67V60Q59 48 73 48H163Q177 48 177 60V71Q169 83 162 70T146 73Q137 87 129 70T112 72Q104 88 96 72T79 70Q69 83 59 67Z" fill="#f8ecd0" stroke="#efd8ac" strokeWidth="1.5"/>
    {[89,118,147].map(x=><g key={x} transform={"translate("+x+" 0)"}>
      <rect x="-3" y="28" width="6" height="22" rx="1.6" fill="#479475"/>
      <path d="M-3 36L3 33M-3 44L3 41" stroke="#d0e8d7" strokeWidth="2"/>
      <path d="M0 25Q-8 22 0 12Q8 22 0 25" fill="#ffbd53"/>
    </g>)}
  </svg>;
}

// Same bench before and after the paint. Reveal only the colour of the slats.
export function Bench(props:StructureProps){
  const {id}=props;
  const rewind=id==="earlier",painting=id==="paint";
  const change=useBoardMotion(props,painting||rewind,rewind ? .87 : .32,rewind?1.18:1.25);
  const progress=rewind?1-change:painting?change:1;
  return <svg className={s.scene} viewBox="0 0 264 145" role="img"
    aria-label={progress===1?"蓝色的长椅":progress===0?"上色前的长椅":"长椅的颜色在变化"}>
    <path d="M12 129H252" stroke="#adc6b9" strokeWidth="1.5"/>
    <ellipse cx="132" cy="130" rx="101" ry="6" fill="#234838" opacity=".07"/>
    {[54,205].map(x=><g key={x} transform={"translate("+x+" 0)"}>
      <path d="M0 29L7 90 0 127H10L17 99 26 127H33L22 86H15L8 29Z" fill="#396355"/>
      <path d="M23 86H-8V94H23Z" fill="#517965"/>
    </g>)}
    {[24,46,68,92].map((y,i)=><g key={y} transform={"translate(32 "+y+")"}>
      <rect width="214" height={i===3?11:18} rx="3" fill="#d8ab75"/>
      <rect width={214*progress} height={i===3?11:18} rx="3" fill="#528bd1"/>
      <path d="M3 2H211" stroke="white" strokeWidth="2" opacity=".22"/>
      {[29,181].map(x=><circle key={x} cx={x} cy={i===3?5:9} r="1.6" fill="#193a52" opacity=".53"/>)}
    </g>)}
  </svg>;
}
