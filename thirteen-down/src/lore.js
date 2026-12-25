// Every world, everyone in it, and what their sovereigns want from you.
// sky: zenith, horizon, low, nadir. Colours are plain display values.
export const LORE = [
{ n:'I', name:'The Kitefields', law:"The cranes fall at half your speed.",
  sky:['#5fb3d9','#ffe6bd','#ffc9a3','#f39a86'], light:'#fff6e0', shade:'#c98f9d', accent:'#e8402a', rim:'#fff1d0', dir:[.5,.8,.3],
  music:{root:57,scale:[0,2,4,7,9],bpm:76,voice:'pluck',pad:'air'},
  sov:'Ansa, who holds the strings', short:'Ansa',
  says:"Everything up here is on a string. You’d barely notice.",
  boon:"Steering 50% faster", burden:"A constant crosswind", mods:{steer:1.5,wind:1},
  folk:[['A folded crane',"I was told there’d be more of you."],['A crane with a torn wing',"I was a letter once."],['The youngest crane',"Is it much further?"],['A crane made from a map',"I’m made from a map. None of this is on it."],['A crane nobody finished',"They stopped at the neck. I’ve managed."],['A crane of gold foil',"Mind the creases."],['Two cranes, one sheet',"He prefers left."],['The first crane',"She folded nine hundred and ninety-nine more after me."],['A kite with two strings',"I’d only ever met one of you."]] },

{ n:'II', name:'Overcity', law:"Everyone here lives by a window.",
  sky:['#06222b','#0d3d48','#1d4a50','#ff7a5c'], light:'#bfeee4', shade:'#0a2b38', accent:'#ff5a4a', rim:'#ff8d6d', dir:[.2,-.6,.5],
  music:{root:50,scale:[0,3,5,7,10],bpm:104,voice:'keys',pad:'hum'},
  sov:'The Landlord', short:'The Landlord',
  says:"Four hundred windows, and you looked in all of them. We should discuss rent.",
  boon:"50% more breath", burden:"Lights restore a third less", mods:{cap:1.5,mote:.66},
  folk:[['Woman watering a plant',"I dropped the can an hour ago. I’m still listening."],['Man on hold',"They said my call was next. That was Tuesday."],['Child, past bedtime',"You’re nine hundred and one."],['Someone burning toast',"It’s only toast."],['Trumpet player, 88th floor',"They bang on the ceiling. There’s nobody above me."],['A couple not talking',"We were just saying we never see anyone."],['Night cleaner',"I only do the insides."],['A cat',"."],['Two lifts, one button',"Going down? Both of you?"]] },

{ n:'III', name:'The Drowned Choir', law:"The bells are strung in order.",
  sky:['#3fb3ad','#137d86','#0a4a5e','#041a2c'], light:'#c8fff0', shade:'#0c3f58', accent:'#ff9db8', rim:'#8ffbe0', dir:[.1,1,.1],
  music:{root:45,scale:[0,2,3,7,8],bpm:58,voice:'bell',pad:'choir'},
  sov:'Mother Fathom', short:'Mother Fathom',
  says:"They built the church while I was asleep. I’ve got used to the singing.",
  boon:"Slowing costs a third less breath", burden:"Breath no longer refills on its own", mods:{drain:.66,noRegen:1},
  folk:[['The first phrase',"We were mid-verse when the water came in. It seemed rude to stop."],['A jelly in the alto row',"I do it from memory. There’s nowhere else to keep it."],['The second phrase',"This part is about the harbour."],['A jelly who lost the tune',"I’ve lost my place. Go on without me."],['The third phrase',"Nobody remembers the words to this one."],['A very old bell',"I was hung for weddings. It’s been a while."],['The fourth phrase',"It goes lower from here."],['The held note',"We’re waiting for you to breathe."],['The call and the answer',"I’ve had half of this in my head for years."]] },

{ n:'IV', name:'The Orrery', law:"Most of them have wound down.",
  sky:['#0d3f3c','#2a7a68','#1f5f58','#0f3b3a'], light:'#ffe9b0', shade:'#2c4a3a', accent:'#f3ead2', rim:'#ffd98a', dir:[-.4,.6,.5],
  music:{root:52,scale:[0,2,4,6,9],bpm:120,voice:'tick',pad:'hum'},
  sov:'Regulator Nine', short:'Regulator Nine',
  says:"You’re four seconds late. It’s been noted.",
  boon:"Marks on the dial are 50% wider", burden:"The dial moves more slowly", mods:{wide:1.5,dial:.7},
  folk:[['A brass finch',"Seven songs. Six, since the spring went."],['The tea server',"Still warm, I think."],['A clockwork moth',"I was built to follow the lamp. There was a lamp."],['The drummer',"They only gave me left."],['A finch, second model',"They fixed the singing. People ask for the old one."],['The letter writer',"I have one sentence. I’ve been saving it."],['A dancer without a box',"There was a box, with a mirror in the lid."],['The spare',"Nothing’s broken yet."],['A clock with two keys',"It takes two hands. I’d stopped expecting it."]] },

{ n:'V', name:'The Unsent Library', law:"Some of the letters have come loose.",
  sky:['#2a0a10','#55141b','#7b2a22','#1a0509'], light:'#ffdfae', shade:'#4a1218', accent:'#6fe0a0', rim:'#ffcf8f', dir:[.3,.7,.6],
  music:{root:48,scale:[0,2,3,5,7,10],bpm:66,voice:'keys',pad:'air'},
  sov:'The Archivist', short:'The Archivist',
  says:"People leave me what they couldn’t post. Some of it is yours.",
  boon:"A third more experience", burden:"Rewinding costs double", mods:{xp:1.33,rewind:2},
  folk:[['STAY',"Written on the back of a boarding pass."],['A book, mid-flight',"I fall open at the same page every time."],['SORRY',"There are forty drafts. This is the last."],['An atlas',"Some of these borders have moved."],['LATER',"One a day, for six years."],['A very thin book',"Four pages. He meant to come back to it."],['HOME',"There’s no address on it."],['A dictionary',"One word’s missing. I can’t say which."],['A letter you wrote yourself',"You wrote back."]],
  words:{0:'STAY',2:'SORRY',4:'LATER',6:'HOME'} },

{ n:'VI', name:'Quickgarden', law:"Nothing here lasts the afternoon.",
  sky:['#f6f0a0','#cfe867','#7fc850','#0d5b46'], light:'#fffbd0', shade:'#2f7d58', accent:'#f0308a', rim:'#fdffb8', dir:[.3,.9,-.2],
  music:{root:55,scale:[0,2,4,5,7,9],bpm:138,voice:'pluck',pad:'air'},
  sov:'The Green Regent', short:'The Green Regent',
  says:"I’ve died twice since you arrived. Be brief.",
  boon:"Lights reach you from three times as far", burden:"20% less breath", mods:{magnet:3,cap:.8},
  folk:[['A pink bloom',"You were here the whole time I was."],['A hummingbird',"You’re very slow. My grandmother mentioned it."],['A white bloom',"Is that evening already?"],['The hummingbird’s heir',"She spoke about you. That was nine generations ago."],['A yellow bloom',"What’s it like further down?"],['A mayfly, retiring',"I retire tonight. I was born this morning."],['A blue bloom',"I’d stay, but the petals."],['A hummingbird, historian',"You’re in the early chapters."],['A bloom with two shadows',"Twice, in one life."]] },

{ n:'VII', name:'The Hourglass', law:"The caravans haven’t stopped walking.",
  sky:['#1f9a9e','#8fd3bd','#f7d58c','#d9893a'], light:'#fff0c4', shade:'#a8583a', accent:'#134e6f', rim:'#ffe7a8', dir:[-.6,.7,.2],
  music:{root:50,scale:[0,1,4,5,7,8],bpm:84,voice:'reed',pad:'hum'},
  sov:'The Turner', short:'The Turner',
  says:"The sand runs out and I turn it over. Nobody has asked me to stop.",
  boon:"Rewinding is free", burden:"It goes back half as far", mods:{rewind:0,reach:.5},
  folk:[['A spice caravan',"There was a river when we set off."],['The rear guard',"I watch the road behind us. It’s usually empty."],['A caravan of beds',"Forty beds. Nobody said where."],['The well digger',"I was sure there’d be water by now."],['A salt caravan',"Not on the salt, please."],['The guide',"I know the way. It keeps moving."],['A caravan of one',"The others went on ahead. They said they’d wait."],['The last camel',"I follow the bell."],['Two halves of a caravan',"We thought we’d lost the rest of us."]] },

{ n:'VIII', name:'Thunderhead', law:"You can see where it’s going to strike, if you’re slow enough.",
  sky:['#2b3350','#59627f','#7d83a0','#1b2036'], light:'#e4e8ff', shade:'#2f3654', accent:'#ffe45c', rim:'#c9d4ff', dir:[.2,.9,.2],
  music:{root:43,scale:[0,3,5,6,10],bpm:92,voice:'reed',pad:'choir'},
  sov:'The Unstruck', short:'The Unstruck',
  says:"I haven’t decided where to land.",
  boon:"Collisions cost no breath", burden:"You tumble for twice as long", mods:{hit:0,tumble:2},
  folk:[['A small bolt',"There you are."],['A lost weather balloon',"I was only sent up for the pressure."],['A forked bolt',"I couldn’t choose."],['The rain, one drop',"They never ask our names."],['A bolt with a grudge',"There was a tree."],['A pilot, still climbing',"Tell the tower I can almost see the top."],['A bolt that missed',"It was just a field."],['The thunder',"He never waits for me."],['Lightning, striking twice',"They say it doesn’t happen."]] },

{ n:'IX', name:'Obverse', law:"The gates are set for your reflection.",
  sky:['#eef4f8','#ffffff','#f1f5fb','#cfdcec'], light:'#ffffff', shade:'#8fa3bd', accent:'#101522', rim:'#ffd6ee', dir:[.4,.8,.4],
  music:{root:59,scale:[0,2,4,6,7,11],bpm:72,voice:'bell',pad:'air'},
  sov:'Your better half', short:'Your better half',
  says:"I took the other job.",
  boon:"Meetings take half the time", burden:"Left and right swap for three seconds after each one", mods:{quick:.5,swap:1},
  folk:[['The you who stayed',"I kept the flat."],['A mirror, facing down',"I’ve only ever seen the floor."],['The you who left sooner',"I left in March."],['A mirror with one crack',"There are two of you from here."],['The you who said it',"I told her. She already knew."],['A hand mirror',"I was a gift. I ended up in a drawer."],['The you who learned to swim',"I went to the lessons."],['The you who is tired of this',"One of us should land."],['The far side of the mirror',"That makes four."]] },

{ n:'X', name:'The Paused War', law:"The arrows were loosed a long time ago.",
  sky:['#8f1212','#d92a1c','#f0603a','#f7e3c4'], light:'#ff8a5c', shade:'#1a0608', accent:'#f7e3c4', rim:'#ffcf9a', dir:[0,-.7,.6],
  music:{root:47,scale:[0,2,3,7,8],bpm:88,voice:'drum',pad:'choir'},
  sov:'The Two Generals', short:'The Two Generals',
  says:"One of us started it. We’ve agreed not to say which.",
  boon:"Near misses are worth five times as much", burden:"Collisions cost double", mods:{graze:5,hit:2},
  folk:[['A standard-bearer',"If I put it down, does it stop?"],['A crow',"I’m not with either of them."],['A conscript',"I was delivering the bread."],['A riderless horse',"He got off and walked."],['The archer who missed',"Eleven years, and I’ve never hit anyone."],['A crow, second opinion',"They taste the same."],['Someone’s brother',"My brother’s on the other side."],['The bugler',"I know the one for stop. Nobody’s asked for it."],['A truce',"It only says two signatures."]] },

{ n:'XI', name:'The Stop-Start Carnival', law:"The band keeps losing its place.",
  sky:['#ff6fae','#ffb3cf','#ffd9a8','#3a49c9'], light:'#fff7ea', shade:'#b8408c', accent:'#ffd21f', rim:'#ffffff', dir:[.5,.7,.5],
  music:{root:53,scale:[0,2,4,5,7,9,11],bpm:126,voice:'organ',pad:'hum'},
  sov:'Harlequin Rex', short:'Harlequin Rex',
  says:"There was a joke. I’ve forgotten how it ends.",
  boon:"Triple experience above normal speed", burden:"The dial trembles", mods:{hasteXp:3,tremble:1},
  folk:[['The high striker',"Again."],['A lost balloon',"He let go of me."],['The bass drum',"I only have the one note."],['The tightrope walker',"There used to be a rope."],['The snare',"Sorry. Reflex."],['A clown on his break',"I’m off until three."],['The last drum of the night',"They’re packing up."],['The ticket taker',"You came in through the roof. I didn’t see it."],['The see-saw',"Nobody comes here alone twice."]] },

{ n:'XII', name:'The Star Yard', law:"Dying stars keep what comes near them.",
  sky:['#05060d','#0a0c18','#0c0b16','#020207'], light:'#ffd0a0', shade:'#141a33', accent:'#ff7a2e', rim:'#7fd0ff', dir:[.7,.2,.4],
  music:{root:38,scale:[0,2,7,9,14],bpm:44,voice:'bell',pad:'choir'},
  sov:'The Quiet', short:'The Quiet',
  says:"You don’t have to say anything.",
  boon:"One rank slower than you’ve earned", burden:"No more music", mods:{deeper:1,mute:1},
  folk:[['A red giant',"I used to be hotter than this."],['A satellite, still pinging',"Hello. Hello. Hello. Oh. Hello."],['A white dwarf',"Heavier than I look."],['A probe carrying a record',"Track four is whales."],['A star nobody named',"You could name me, if you wanted."],['An astronaut’s glove',"He was waving."],['The oldest star',"They still make wishes. I haven’t the heart."],['The light from a dead one',"The star went out a while ago. Somebody’s probably looking at it now."],['A binary star',"There are two of us as well."]] },

{ n:'XIII', name:'Home', law:"This one has a ground.",
  sky:['#6f8fb8','#f7d9c4','#f2b9a0','#7fa08a'], light:'#fff0dc', shade:'#6c7ba6', accent:'#ffb347', rim:'#ffe9cf', dir:[.7,.45,.2],
  music:{root:57,scale:[0,2,4,7,9,11],bpm:60,voice:'keys',pad:'air'},
  sov:'Nobody', short:'Nobody',
  says:"There’s a chair out front.",
  boon:"", burden:"", mods:{},
  folk:[['The kitchen lamp',"You always leave me on."],['A paper crane',"So this is further."],['The kettle',"Nearly."],['A window, lit',"Nine hundred and one. I said you’d be back."],['The bedroom door',"I was never locked."],['A brass finch',"Seven songs again."],['The photograph',"You’re not in it. You were holding the camera."],['The bed by the window',"It’s late."],['The other chair',"There’s room for both."]] },
];
// The journal. [key in save.seen, name, what it is once found, the hint before that]
export const FOUND = [['met', "Meetings", "Inside the ring, at their speed. Each one raises your rank.", "Everyone falls more slowly than you do."],
  ['court', "Oaths", "Three meetings in one world and its ruler takes an interest. You can hold three oaths. Some rulers don’t share.", "Somebody is watching each world."],
  ['call', "Favours", "A ruler you serve will answer once in every world.", "Oaths can be called in."],
  ['echo', "Echoes", "Rewind, and the one you took back carries on.", "Rank 3 brings something useful."],
  ['pair', "Two rings", "One ring, rewind, then the other.", "One person in each world is waiting for two."],
  ['rift', "Rifts", "Each has another inside it. The eighth is the last.", "Some of the holes go somewhere."],
  ['loop', "Loop doors", "In at amber, out at blue. The Hour can’t follow.", "Watch for amber."],
  ['vertigo', "Vertigo", "Several meetings without a miss. Slowing is free while it lasts.", "Don’t miss anyone for a while."],
  ['hour', "The Hour", "Comes when you’ve been slow too long. It doesn’t slow with you.", "Somebody keeps count of the time you take."],
  ['turn', "Turning", "Down moves, once in most worlds.", "Keep an eye on down."],
  ['self', "Last time", "The amber figure is your previous fall.", "Fall the same world twice."],
  ['land', "Landing", "A full stop, just above the ground.", "It has been done."],
  ['strange', "Other ways down", "On the title screen.", "Land first."]];
// Said once, the first time you come across each kind of meeting.
export const HOW = { meet: ["Match their speed", ''], chain: ["Top to bottom", ''], wind: ["It needs winding", ''], spell: ["Letter by letter", ''], pollen: ["The same colour, further down", ''], follow: ["Keep pace", ''], bolt: ["Get there before it does", ''], gate: ["This one is for your reflection", ''], pluck: ["Before they land", ''], drum: ["Three times", ''], orbit: ["Close, but not that close", ''], duet: ["Two rings", ''] };
// The power you get from each ruler, once in every world.
export const CALLS = ["Wider rings for ten seconds", "No collisions for the rest of the world", "Full breath, and fifteen seconds of free slowing", "Everything stops but you, for six seconds", "The next person, from any distance", "Every light below comes to you", "Seven seconds, undone", "The Hour leaves, and vertigo sets in", "A second you, opposite, for fourteen seconds", "The next three collisions earn experience", "Another world, briefly", "Everyone you missed here"];
// Each pair cannot be served at once.
const PAIRS = [[1,8],[2,12],[3,7],[4,11],[5,10],[6,9]];
export const RIVAL = {}; for (const [a,b] of PAIRS) { RIVAL[a-1] = b-1; RIVAL[b-1] = a-1; }
export const MAX_OATHS = 3;

export function modsOf(oaths) {
  const m = {};
  for (const i of oaths) for (const [k, v] of Object.entries(LORE[i].mods)) m[k] = k in m && ['cap','hit','drain','rewind','mote','dial'].includes(k) ? m[k] * v : v;
  return m;
}
// Swear to world i. Returns { oaths, broken }.
export function swear(oaths, i) {
  let next = oaths.filter(o => o !== i), broken = [];
  if (next.includes(RIVAL[i])) { broken.push(RIVAL[i]); next = next.filter(o => o !== RIVAL[i]); }
  if (next.length >= MAX_OATHS) broken.push(next.shift());
  next.push(i);
  return { oaths: next, broken };
}
