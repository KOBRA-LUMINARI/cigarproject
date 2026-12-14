import type { BodySystem } from "../data/content";
type Props={systems:BodySystem[];selectedId:string;onSelect:(id:string)=>void};
const points=[["brain",50,10],["mouth",50,19],["senses",50,23],["lungs",50,36],["immunity",38,40],["heart",56,47],["blood",43,50],["metabolism",50,60],["reproductive",50,68],["kidneys",50,74],["skin",67,31],["bones",33,82]] as const;
export default function BodyMap({systems,selectedId,onSelect}:Props){
 return <div className="body-map-wrap">
  <svg className="body-map" viewBox="0 0 260 470" role="img" aria-label="Mapa ilustrado dos sistemas do corpo humano">
   <defs><linearGradient id="bodyFill" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stopColor="#e4efe6"/><stop offset="100%" stopColor="#c9ddd0"/></linearGradient></defs>
   <circle cx="130" cy="42" r="25" fill="url(#bodyFill)" stroke="#8aa998" strokeWidth="1.5"/>
   <path d="M111 72C99 77 91 86 86 104L72 151C68 164 76 171 85 163L105 120L102 195C101 212 108 222 108 239L100 321C99 335 111 340 118 326L130 252L142 326C149 340 161 335 160 321L152 239C152 222 159 212 158 195L155 120L175 163C184 171 192 164 188 151L174 104C169 86 161 77 149 72C140 69 120 69 111 72Z" fill="url(#bodyFill)" stroke="#8aa998" strokeWidth="1.5"/>
   <path d="M108 239L104 333L94 432C93 445 108 447 113 434L130 345L147 434C152 447 167 445 166 432L156 333L152 239" fill="url(#bodyFill)" stroke="#8aa998" strokeWidth="1.5"/>
   <path d="M130 101V219" stroke="#b5cbbd" strokeWidth="2" strokeDasharray="4 5"/>
   <path d="M113 129C101 137 100 163 111 177C120 182 124 170 124 151C124 139 120 131 113 129ZM147 129C159 137 160 163 149 177C140 182 136 170 136 151C136 139 140 131 147 129Z" fill="#a8cbbb" opacity=".8"/>
   <path d="M129 153C120 144 108 153 113 165C117 176 130 184 130 184C130 184 143 176 147 165C152 153 140 144 131 153Z" fill="#d48c79" opacity=".8"/>
   <path d="M119 191Q130 184 141 191L145 216Q130 226 115 216Z" fill="#c7d9a8" opacity=".8"/>
   <path d="M117 254Q130 245 143 254L141 278Q130 287 119 278Z" fill="#d5bd8f" opacity=".75"/>
   {points.map(([id,x,y])=>{const active=id===selectedId;return <g key={id} role="button" tabIndex={0} aria-label={systems.find(s=>s.id===id)?.name??id} aria-pressed={active} className="body-hotspot" onClick={()=>onSelect(id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSelect(id);}}}><circle cx={x*2.6} cy={y*4.7} r={active?11:7} fill={active?"#183d31":"#fff"} stroke={active?"#a7e3bd":"#7c9d8b"} strokeWidth="2"/><circle cx={x*2.6} cy={y*4.7} r="2.5" fill={active?"#d3f4dd":"#6d9b83"}/></g>;})}
  </svg>
  <div className="body-map-caption"><span className="map-dot"/> Selecione um ponto para explorar</div>
 </div>;
}
