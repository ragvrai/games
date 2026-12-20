const ink="#201e1c", paper="#fffcf2", orange="#ff6031", purple="#ad98fa";
const path=(d,fill='none',w=3.6,extra='')=>'<path d="'+d+'" fill="'+fill+'" stroke-width="'+w+'" '+extra+'/>';
const group=(x,y,angle,inside,scale=1)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')">'+inside+'</g>';
const note=(x,y,a,s=1)=>group(x,y,a,'<path stroke="none" fill="currentColor" d="M0 0v-29h4c1 8 13 9 9 21-1-7-7-6-9-9V0c0 10-17 14-17 5C-13 0-5-3 0 0Z"/>',s);
const spark=(x,y,s)=>group(x,y,7,path('M0-15Q2-1 12 0Q2 1 0 15Q-2 2-12 0Q-2-2 0-15Z',ink,1),s);
function gameArt(n){
const shoe=(x,y,a,flip=1)=>group(x,y,a,'<g transform="scale('+flip+' 1)">'+path('M-18 -10Q-22 -7-20 0C-33 24-26 29-19 30Q8 35 41 30C58 28 53 5 38 1Q26-3 10 2Q13-10 6-11Z',paper)+path('M-25 20Q23 27 51 18M-20 0Q-4 4 10 0M21 0L15 8M30 0L25 7', 'none',2.8)+'</g>');
const legs=n?path('M122 185Q104 210 103 242M172 184Q155 213 170 240','none',13)+shoe(169,243,-3,-1)+shoe(96,237,11,-1):path('M122 180Q93 208 88 241M167 182Q153 216 171 242','none',13)+shoe(89,242,-5,-1)+shoe(174,241,-5);
const star=path('M65 115L38 84Q33 76 44 77L85 81L78 39Q76 30 85 35L119 57L133 19Q137 10 142 20L161 55L193 30Q201 24 201 34L198 76L232 65Q243 62 238 73L217 110L240 128L210 144L224 182Q228 192 218 190L180 182L173 216Q171 226 164 220L138 196L110 220Q102 227 102 215L99 186L62 199Q54 202 57 190L69 154L32 143Q22 140 32 134Z',orange,4);
const eye=group(0,0,0,path('M10 -4L1 0L10 2C8 22-9 24-10 1C-11-25 7-24 10-4',ink,1));
const singer=star+group(150,121,-8,group(-19,-14,5,eye,.93)+group(21,-14,5,eye,.93)+path('M-29 10Q-6 21 32 4Q42 2 36 19C22 59-12 53-31 15Z',ink,3)+path('M-14 34Q-4 18 20 31Q5 52-14 34','#ff9997',2.6)+path('M-35 16Q-35 10-26 6M-37-9l-8 5M-37 0l-6 4','none',3));
const leftArm=path('M85 146Q43 141 29 197','none',12)+group(26,197,23,path('M-10 2Q-20 8-16 25C-15 30-10 33-6 30C-3 37 5 35 7 30C17 33 20 24 15 17C27 21 29 10 19 5L9 0Z',paper)+path('M-6 30L-8 21M7 30L5 22','none',2.6)+path('M-14 2Q-16-5-11-6L12-5Q18-2 14 4Z',paper));
const mic=group(228,149,-33,path('M-13-12L-8 51Q0 56 8 51L14-12Z',ink)+path('M-12-7L13-7',paper,3,'stroke="'+paper+'"')+'<circle cy="-29" r="22" fill="'+ink+'"/>'+path('M-19-25H20M-14-33L-13-34M-6-33L-5-34M2-33L3-34M10-33L11-34M-8-41L-7-42M0-41L1-42M8-41L9-42','none',2.6,'stroke="'+paper+'"'));
const grip=path('M190 163Q203 198 226 184','none',12)+mic+group(233,174,-24,path('M-15 6Q-23-5-11-18Q-4-27 3-23Q10-21 5-13L17-13C28-12 26-2 20-1C27 3 24 11 18 12Q21 21 6 22Q-9 22-15 6Z',paper)+path('M5-13Q-7-7 3 0L20-1M2 0Q-4 10 5 12H18','none',2.8)+path('M-22 1Q-15-4-14 5Q-11 14-4 16Q2 20-5 25Q-17 27-22 1Z',paper));
const cable=path('M256 192C307 268 200 247 235 266Q256 274 287 265','none',3);
const cloud=path('M63 92C48 65 79 28 112 45C130 7 188 16 194 57C231 41 260 83 239 112C276 140 249 185 219 179C218 216 174 227 151 202C123 235 78 217 79 187C40 192 20 149 47 128Q30 107 63 92Z',purple,4);
const phones=path('M55 132C31-24 241-41 242 126','none',14)+path('M44 134C13 98 64 75 73 104L78 143Q61 153 44 134Z',ink);
const face=group(126,125,10,path('M-49-5Q-35 12-21-7M7-7Q22 10 34-10','none',5)+path('M-29 18Q-6 40 19 16M15 14Q21 13 23 20M-53 7l-6 8M-46 11l-5 7M43 3l-6 9M51 5l-5 9','none',3.4));
const ear=group(217,124,12,'<rect x="-12" y="-37" width="44" height="77" rx="21" fill="'+ink+'"/><rect x="-22" y="-39" width="28" height="79" rx="14" fill="'+ink+'"/>'+path('M-3-34Q4-30 3-17V20Q3 30-4 34','none',2.5,'stroke="'+purple+'"'));
const listenerArm=path('M209 172Q293 214 252 143','none',13)+group(247,137,-30,path('M-14 19Q-29 7-33-9C-34-21-24-23-19-13L-17-10V-31C-17-43-5-43-4-31C-1-43 11-40 11-28Q22-33 23-20Q26 5 12 20Z',paper)+path('M-4-31L-4-16M11-28L11-16M-17-10Q-6-8-6 4','none',2.8)+path('M-15 14H14Q21 20 13 26H-14Q-21 19-15 14',paper));
const finger=path('M77 164Q34 197 21 156','none',12)+group(23,150,-15,path('M-11 0C-27-14-20-25-16-29L-16-48Q-15-61-6-56Q-1-54-3-31Q3-36 10-28Q23-29 20-18L23-14Q24-7 12 0Z',paper)+path('M-3-31L-3-22Q-3-15 6-19Q14-12 20-18M10-28L6-19M-15-21Q-6-24-5-12','none',2.7)+path('M-11-5H14Q20 0 13 6H-12Q-20 1-11-5Z',paper));
return '<svg class="toon" viewBox="-18 -10 326 302" stroke="'+ink+'" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true"><ellipse cx="142" cy="274" rx="118" ry="6" stroke="none" fill="#251c1419"/>'+legs+'<g class="bob">'+(n?phones+cloud+face+ear+listenerArm+finger:cable+singer+leftArm+grip)+'</g><g class="float">'+(n?note(268,59,20,.98)+spark(42,49,.79)+note(10,79,-12,.85):note(18,64,-13,1)+spark(244,20,.92)+note(274,91,18,.82))+'</g></svg>'
}
