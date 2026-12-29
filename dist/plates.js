// Small landscape engravings. Geometry is decorative, independent of historical boundaries.
const motifs={
  sea:'M85 87L97 98H181L204 81L160 86ZM133 83V12L125 16L149 19L133 21M129 24Q98 49 99 77L129 73ZM138 24Q161 42 158 77L138 73ZM164 81V34L184 77ZM93 78V44L74 74Z',
  print:'M66 85L137 101L219 76L147 62ZM66 76L137 92L219 67L147 53ZM81 65L146 77L200 59L138 48ZM100 48V25L137 16L176 23V45L138 57ZM101 25L138 35L176 23M138 35V57M119 20V13Q140 2 155 12V19L137 24Z',
  fortress:'M55 99V58H62V65H70V58H77V65H85V58H92V99M92 72H121V40H116V29H122V34H129V29H136V34H143V29H150V34H157V29H163V40H158V72H187V54H194V61H202V54H209V61H216V54H223V99H151V81Q140 68 129 81V99ZM140 29V8L169 13L140 18M71 73H77V87H71ZM201 73H207V87H201ZM137 46H143V61H137Z',
  tower:'M113 98V77L84 74Q115 70 125 60V52L94 50Q121 43 129 35V29L107 28Q134 20 140 10Q146 20 173 28L151 29V35Q159 43 186 50L155 52V60Q165 70 196 74L167 77V98ZM140 10V2M125 59H155M129 35H151M113 78H167M136 98V82H144V98M64 99V88L42 85Q69 81 77 72Q85 81 110 85L92 88V99Z',
  mountain:'M15 101L82 76L119 46L137 49L156 45L187 77L256 101ZM119 46L104 71L72 91L127 60L134 70L144 52L183 84L156 45M135 42Q137 32 118 31Q94 32 100 20Q79 5 112 9Q134 -5 151 12Q194 5 188 19Q209 33 170 29Q145 24 145 43',
  rail:'M22 97H263M44 87V52H103V87ZM50 58H63V71H50ZM69 58H82V71H69ZM87 58H98V71H87ZM107 86V44H102V39H151V44H146V60H158V52H174V60H188V44L182 33H206L199 44V60H208L214 82L229 89H108ZM114 47H137V63H114ZM194 28Q191 19 167 22T124 14T64 5M144 68H206'+[58,90,126,151,177,202].map(x=>'M'+x+' 78a9 9 0 1 0 .1 0Z').join(''),
  civic:'M63 100V95H74V90H83V85H197V90H206V95H217V100ZM74 42L140 15L206 42ZM83 43H197V49H83ZM106 37L140 23L174 37Z'+[87,106,125,149,168,187].map(x=>'M'+x+' 50h7v34h-7z').join('')
};
const themes=[
 ['sea','#427d88'],['print','#a27851'],['fortress','#945043'],['tower','#496d60'],
 ['mountain','#994e38'],['rail','#44678a'],['civic','#725572']
];
const byType={trade:0,travel:0,science:1,reform:1,war:2,state:3,culture:3,disaster:4,revolution:6,diplomacy:6,society:6};
let serial=0;
export function plate(event,chapter){
 const [shape,tint]=themes[chapter]||themes[event.animation?.model==="train"?5:byType[event.type]??6];
 const id="dusk"+serial++;
 const el=document.createElement("div");
 el.className="plate";
 el.setAttribute("aria-hidden","true");
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
 el.innerHTML=`<svg viewBox="0 0 280 112" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
 <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#0d2134"/><stop offset=".62" stop-color="${tint}"/><stop offset="1" stop-color="#e9ad73"/></linearGradient></defs>
 <rect width="280" height="112" fill="url(#${id})"/>
 <g fill="#ffe5ae">${repeat(42,i=>`<circle cx="${i*73%280}" cy="${i*i%52}" r="${.24+i%4*.13}"/>`)}</g>
 <circle cx="${(chapter??byType[event.type]??0)%2?64:214}" cy="41" r="21" fill="#ffdaa1" opacity=".85"/>
 <path fill="#132f40" opacity=".62" d="M0 76L36 53L60 66L84 51L119 78L153 70L170 75L211 54L232 69L268 42L280 51V112H0Z"/>
 <path fill="#122433" d="M0 64L39 76L77 85L126 94L174 91L239 72L280 65V112H0Z"/>
 <g stroke="#f7d29b" stroke-width=".8" stroke-linejoin="round" fill="#142535" fill-rule="evenodd"><path d="${motifs[shape]}"/></g>
 <g stroke="#ffdb99" opacity=".46" stroke-width=".6">${repeat(86,i=>`<path d="M${i*37%280} ${100+i*i%11}h${4+i%18}"/>`)}</g>
 </svg>`;
 return el;
}
