// Every world, everyone in it, and what their sovereigns want from you.
// sky: zenith, horizon, low, nadir. Colours are plain display values.
export const LORE = [
{ n:'I', name:'The Kitefields', law:"Paper cranes fall at about half your speed. Slow down to meet them.",
  sky:['#5fb3d9','#ffe6bd','#ffc9a3','#f39a86'], light:'#fff6e0', shade:'#c98f9d', accent:'#e8402a', rim:'#fff1d0', dir:[.5,.8,.3],
  music:{root:57,scale:[0,2,4,7,9],bpm:76,voice:'pluck',pad:'air'},
  sov:'Ansa, who holds the strings', short:'Ansa',
  says:"I fly every kite up here. I could fly you too, if you like.",
  boon:"You steer 50% faster.", burden:"Wind pushes you around all the time.", mods:{steer:1.5,wind:1},
  folk:[['A folded crane',"Hello up there! You’ve got legs. Weird."],['A crane with a torn wing',"I used to be a letter. This is better."],['The youngest crane',"Are we nearly at the bottom?"],['A crane made from a map',"I’m made out of a map. I still get lost."],['A crane nobody finished',"They gave up at my neck. Rude."],['A crane of gold foil',"Careful, I crease."],['Two cranes, one sheet',"He always wants to go left."],['The first crane',"If you fold a thousand of us you get a wish. She asked for a nap."],['A kite with two strings',"Took you both long enough."]] },

{ n:'II', name:'Overcity', law:"People are at their windows. Fly close to the buildings and slow down.",
  sky:['#06222b','#0d3d48','#1d4a50','#ff7a5c'], light:'#bfeee4', shade:'#0a2b38', accent:'#ff5a4a', rim:'#ff8d6d', dir:[.2,-.6,.5],
  music:{root:50,scale:[0,3,5,7,10],bpm:104,voice:'keys',pad:'hum'},
  sov:'The Landlord', short:'The Landlord',
  says:"You’ve fallen past about four hundred of my windows. Nobody looks in for free.",
  boon:"Your breath bar is 50% bigger.", burden:"The lights you collect refill a third less breath.", mods:{cap:1.5,mote:.66},
  folk:[['Woman watering a plant',"I dropped my watering can an hour ago. Still haven’t heard it land."],['Man on hold',"I’ve been on hold since Tuesday."],['Child, past bedtime',"I’m counting everyone who falls past. You’re number nine hundred and one."],['Someone burning toast',"Don’t look in here, it’s a mess."],['Trumpet player, 88th floor',"The neighbours hate this one. Want to hear it again?"],['A couple not talking',"Oh good, someone else. We’re having a fight."],['Night cleaner',"I only do the insides. Don’t touch the glass."],['A cat',"."],['Two lifts, one button',"Are you both going down? Me too."]] },

{ n:'III', name:'The Drowned Choir', law:"Fall through the bells in order, top to bottom.",
  sky:['#3fb3ad','#137d86','#0a4a5e','#041a2c'], light:'#c8fff0', shade:'#0c3f58', accent:'#ff9db8', rim:'#8ffbe0', dir:[.1,1,.1],
  music:{root:45,scale:[0,2,3,7,8],bpm:58,voice:'bell',pad:'choir'},
  sov:'Mother Fathom', short:'Mother Fathom',
  says:"They built a church on my back while I was asleep. The singing’s nice, so I let them stay.",
  boon:"Slowing time uses a third less breath.", burden:"Breath stops refilling by itself. You only get it from lights and from meeting people.", mods:{drain:.66,noRegen:1},
  folk:[['The first phrase',"We were halfway through a song when the water came in, so we kept going."],['A jelly in the alto row',"I don’t have a brain. I’m doing this from memory."],['The second phrase',"This next bit’s about the harbour."],['A jelly who lost the tune',"I’ve lost my place. Can you hum it?"],['The third phrase',"Nobody remembers this verse. We just go la la la."],['A very old bell',"Three hundred years I’ve been ringing. My ears are shot."],['The fourth phrase',"Careful, the low notes rattle your teeth."],['The held note',"We’re all waiting for you to breathe first."],['The call and the answer',"Finally! I’ve been singing half a song."]] },

{ n:'IV', name:'The Orrery', law:"Fly circles around the wind-up toys to wind them. Go through the gaps in the gears.",
  sky:['#0d3f3c','#2a7a68','#1f5f58','#0f3b3a'], light:'#ffe9b0', shade:'#2c4a3a', accent:'#f3ead2', rim:'#ffd98a', dir:[-.4,.6,.5],
  music:{root:52,scale:[0,2,4,6,9],bpm:120,voice:'tick',pad:'hum'},
  sov:'Regulator Nine', short:'Regulator Nine',
  says:"You’re four seconds late. I’ve written it down.",
  boon:"Everyone’s mark on the dial is 50% bigger, so their speed is easier to match.", burden:"Time takes longer to slow down and speed up.", mods:{wide:1.5,dial:.7},
  folk:[['A brass finch',"I know seven songs! Six. One of them broke."],['The tea server',"More tea? Your cup’s been full since this morning."],['A clockwork moth',"Somebody built me to chase lamps. I don’t even like lamps."],['The drummer',"Left, left, left. They never gave me a right."],['A finch, second model',"I’m the new model. I sing better, but everyone misses the old one."],['The letter writer',"I can only write one sentence. Do you want it?"],['A dancer without a box',"I’ve lost my music box. Have you seen one?"],['The spare',"I’m the spare. Nothing’s broken yet."],['A clock with two keys',"Both sides at once, please. Thank you."]] },

{ n:'V', name:'The Unsent Library', law:"Catch the letters in order to spell the word.",
  sky:['#2a0a10','#55141b','#7b2a22','#1a0509'], light:'#ffdfae', shade:'#4a1218', accent:'#6fe0a0', rim:'#ffcf8f', dir:[.3,.7,.6],
  music:{root:48,scale:[0,2,3,5,7,10],bpm:66,voice:'keys',pad:'air'},
  sov:'The Archivist', short:'The Archivist',
  says:"I keep the letters people never sent. There’s a whole shelf of yours.",
  boon:"You get a third more experience.", burden:"Rewinding costs twice as much breath.", mods:{xp:1.33,rewind:2},
  folk:[['STAY',"Written on the back of a boarding pass."],['A book, mid-flight',"Don’t mind me, just stretching my pages."],['SORRY',"He wrote forty drafts. This is the last one."],['An atlas',"Some of these countries don’t exist any more. I haven’t told them."],['LATER',"She wrote this one every day for six years."],['A very thin book',"I’m four pages long. He ran out of ideas."],['HOME',"No address on it. The postman was furious."],['A dictionary',"I’m missing a word. I can’t tell you which one."],['A letter you wrote yourself',"You wrote back!"]],
  words:{0:'STAY',2:'SORRY',4:'LATER',6:'HOME'} },

{ n:'VI', name:'Quickgarden', law:"Everything here is fast. Touch a flower, then fly to the same colour below it.",
  sky:['#f6f0a0','#cfe867','#7fc850','#0d5b46'], light:'#fffbd0', shade:'#2f7d58', accent:'#f0308a', rim:'#fdffb8', dir:[.3,.9,-.2],
  music:{root:55,scale:[0,2,4,5,7,9],bpm:138,voice:'pluck',pad:'air'},
  sov:'The Green Regent', short:'The Green Regent',
  says:"I’ve grown, died and grown back since you got here. Can we hurry this up?",
  boon:"Lights fly to you from three times as far away.", burden:"Your breath bar is 20% smaller.", mods:{magnet:3,cap:.8},
  folk:[['A pink bloom',"Hi! Bye! That was my whole morning!"],['A hummingbird',"You’re so slow. Are you all right?"],['A white bloom',"Is it morning? Evening? I missed it again."],['The hummingbird’s heir',"My great-grandmother told me about you. That was ten minutes ago."],['A yellow bloom',"I won’t see the bottom. What’s it like?"],['A mayfly, retiring',"I retire today. I was born today."],['A blue bloom',"Quick, before I drop my petals."],['A hummingbird, historian',"You’re in our history books. You’re the big slow one."],['A bloom with two shadows',"Two of you! Best day ever!"]] },

{ n:'VII', name:'The Hourglass', law:"Stay next to the camel caravans while they walk.",
  sky:['#1f9a9e','#8fd3bd','#f7d58c','#d9893a'], light:'#fff0c4', shade:'#a8583a', accent:'#134e6f', rim:'#ffe7a8', dir:[-.6,.7,.2],
  music:{root:50,scale:[0,1,4,5,7,8],bpm:84,voice:'reed',pad:'hum'},
  sov:'The Turner', short:'The Turner',
  says:"When the sand runs out I flip it over. That’s the whole job. My wrists are killing me.",
  boon:"Rewinding is free.", burden:"It only goes back half as far.", mods:{rewind:0,reach:.5},
  folk:[['A spice caravan',"We set off before this was a desert."],['The rear guard',"I watch for anyone following us. So far it’s just you."],['A caravan of beds',"Somebody ordered forty beds. They didn’t say where to."],['The well digger',"I dig down, you fall down. Same job."],['A salt caravan',"Please don’t cry on the salt."],['The guide',"We’re not lost. I just don’t know where we are."],['A caravan of one',"Have you seen the others? They said they’d wait."],['The last camel',"I follow the bell. Took me years to notice I’m wearing it."],['Two halves of a caravan',"Oh, there’s the other half of us!"]] },

{ n:'VIII', name:'Thunderhead', law:"Get to where the lightning will hit, and be slow when it does.",
  sky:['#2b3350','#59627f','#7d83a0','#1b2036'], light:'#e4e8ff', shade:'#2f3654', accent:'#ffe45c', rim:'#c9d4ff', dir:[.2,.9,.2],
  music:{root:43,scale:[0,3,5,6,10],bpm:92,voice:'reed',pad:'choir'},
  sov:'The Unstruck', short:'The Unstruck',
  says:"I’m the lightning that hasn’t picked a spot yet. You’d do, but I like you.",
  boon:"Crashing into things costs no breath.", burden:"You spin out of control for twice as long.", mods:{hit:0,tumble:2},
  folk:[['A small bolt',"Got you!"],['A lost weather balloon',"I’m supposed to be measuring the weather. It’s bad."],['A forked bolt',"I couldn’t decide, so I hit both."],['The rain, one drop',"Everyone just says rain. My name’s Colin."],['A bolt with a grudge',"There was this one tree. It knows what it did."],['A pilot, still climbing',"Tell the tower I’m still climbing, would you?"],['A bolt that missed',"I missed and hit a field. Nice field, though."],['The thunder',"He always goes without me. I’m always late."],['Lightning, striking twice',"They say I never strike twice. Watch this."]] },

{ n:'IX', name:'Obverse', law:"Your reflection has to go through these gates. You don’t.",
  sky:['#eef4f8','#ffffff','#f1f5fb','#cfdcec'], light:'#ffffff', shade:'#8fa3bd', accent:'#101522', rim:'#ffd6ee', dir:[.4,.8,.4],
  music:{root:59,scale:[0,2,4,6,7,11],bpm:72,voice:'bell',pad:'air'},
  sov:'Your better half', short:'Your better half',
  says:"I’m you, but I learned the piano.",
  boon:"Meeting someone takes half as long.", burden:"Left and right are swapped for three seconds after each one.", mods:{quick:.5,swap:1},
  folk:[['The you who stayed',"I still live in that flat. The boiler’s still broken."],['A mirror, facing down',"I’ve been facing the floor for years. Nice to see a face."],['The you who left sooner',"I moved out in March. You should have too."],['A mirror with one crack',"I’ve got a crack in me, so now there’s two of you."],['The you who said it',"I told her. She said she knew."],['A hand mirror',"I was a birthday present. She liked the socks better."],['The you who learned to swim',"I went to the swimming lessons. You’d have liked them."],['The you who is tired of this',"One of us should land. I vote you."],['The far side of the mirror',"That’s four of you now. I’ve lost count."]] },

{ n:'X', name:'The Paused War', law:"Grab the arrows before they hit anyone.",
  sky:['#8f1212','#d92a1c','#f0603a','#f7e3c4'], light:'#ff8a5c', shade:'#1a0608', accent:'#f7e3c4', rim:'#ffcf9a', dir:[0,-.7,.6],
  music:{root:47,scale:[0,2,3,7,8],bpm:88,voice:'drum',pad:'choir'},
  sov:'The Two Generals', short:'The Two Generals',
  says:"He started it. No, HE started it. We’ve only got the one neck, so this is awkward.",
  boon:"Near misses give five times the experience.", burden:"Crashing costs twice as much breath.", mods:{graze:5,hit:2},
  folk:[['A standard-bearer',"If I put this flag down, do we stop?"],['A crow',"I’m not on a side. I’m just here for lunch."],['A conscript',"I’m a baker. I only came to deliver the bread."],['A riderless horse',"He got off and walked home. Smart man."],['The archer who missed',"I miss on purpose. Eleven years and nobody’s noticed."],['A crow, second opinion',"They all taste the same. Somebody should tell them."],['Someone’s brother',"Have you seen my brother? He’s on the other side."],['The bugler',"I know the tune for stop. Nobody’s asked me to play it."],['A truce',"It needs two signatures. Both yours is fine."]] },

{ n:'XI', name:'The Stop-Start Carnival', law:"The dial won’t keep still here. Land on each drum three times.",
  sky:['#ff6fae','#ffb3cf','#ffd9a8','#3a49c9'], light:'#fff7ea', shade:'#b8408c', accent:'#ffd21f', rim:'#ffffff', dir:[.5,.7,.5],
  music:{root:53,scale:[0,2,4,5,7,9,11],bpm:126,voice:'organ',pad:'hum'},
  sov:'Harlequin Rex', short:'Harlequin Rex',
  says:"Knock knock. No, wait, I’ve messed it up. Do you want a job?",
  boon:"You get triple experience while falling faster than normal.", burden:"The dial shakes all the time.", mods:{hasteXp:3,tremble:1},
  folk:[['The high striker',"Again! Again!"],['A lost balloon',"A kid let go of me. I’m having a great time."],['The bass drum',"Boom. That’s my whole part."],['The tightrope walker',"There’s supposed to be a rope here."],['The snare',"Rat-a-tat! Sorry. Can’t help it."],['A clown on his break',"I’m on my break. No jokes till three."],['The last drum of the night',"They’re packing up. Give me one more."],['The ticket taker',"You came in through the roof, so that’s half price."],['The see-saw',"At last. It’s no fun with one."]] },

{ n:'XII', name:'The Star Yard', law:"Fly circles around the dying stars without touching them.",
  sky:['#05060d','#0a0c18','#0c0b16','#020207'], light:'#ffd0a0', shade:'#141a33', accent:'#ff7a2e', rim:'#7fd0ff', dir:[.7,.2,.4],
  music:{root:38,scale:[0,2,7,9,14],bpm:44,voice:'bell',pad:'choir'},
  sov:'The Quiet', short:'The Quiet',
  says:"Shh. I like it quiet. You can stay if you’re quiet too.",
  boon:"You can slow time one rank further than you’ve earned.", burden:"The music stops.", mods:{deeper:1,mute:1},
  folk:[['A red giant',"I used to be much hotter than this."],['A satellite, still pinging',"Hello. Hello. Hello. Oh! Hello."],['A white dwarf',"I know I look small. Try lifting me."],['A probe carrying a record',"I’ve got a record on board. Track four is whales."],['A star nobody named',"Nobody’s named me yet. You can, if you want."],['An astronaut’s glove',"He dropped me waving goodbye."],['The oldest star',"People keep making wishes on me. I can’t do anything, I’m a star."],['The light from a dead one',"The star’s been dead for ages. Don’t tell anyone down there."],['A binary star',"Hello, both. There’s two of us as well."]] },

{ n:'XIII', name:'Home', law:"The last world. Stop time just above the ground to land.",
  sky:['#6f8fb8','#f7d9c4','#f2b9a0','#7fa08a'], light:'#fff0dc', shade:'#6c7ba6', accent:'#ffb347', rim:'#ffe9cf', dir:[.7,.45,.2],
  music:{root:57,scale:[0,2,4,7,9,11],bpm:60,voice:'keys',pad:'air'},
  sov:'Nobody', short:'Nobody',
  says:"There’s an empty chair.",
  boon:"", burden:"", mods:{},
  folk:[['The kitchen lamp',"You always leave me on."],['A paper crane',"So this is the bottom! I like it."],['The kettle',"Nearly boiled. Nearly."],['A window, lit',"Nine hundred and one! I told them you’d come back."],['The bedroom door',"I was never locked, you know. You push."],['A brass finch',"Seven songs! I got the last one fixed."],['The photograph',"Everyone’s in this one except you. You took it."],['The bed by the window',"Get in, you look terrible."],['The other chair',"Sit down, both of you."]] },
];
// The journal. [key in save.seen, name, what it is once found, the hint before that]
export const FOUND = [['met', "Meeting people", "Get inside someone’s ring and match their speed. This is how you rank up.", "Everyone here is falling slower than you."],
  ['court', "Deals with rulers", "Meet three people in a world and its ruler offers you a deal: something good, something bad, and a power. You can have three deals at once.", "Meet three people in the same world."],
  ['call', "Ruler powers", "Each ruler you have a deal with will help you once in every world.", "Make a deal, then use it."],
  ['echo', "Echoes", "When you rewind, a copy of you stays behind and repeats what you just did.", "You can take back a mistake once you reach rank 3."],
  ['pair', "People who need two of you", "Wait in one ring, rewind, then get in the other ring while your echo stays in the first.", "There’s someone in every world you can’t meet on your own."],
  ['rift', "Rifts", "Holes with another world inside. There’s another hole in that one, up to eight deep. Miss one and you go back.", "Try falling into a hole."],
  ['loop', "Loop doors", "Go in the amber ring and you come out of the blue one above it. Everyone you missed on the way is back, and the Hour can’t follow you.", "Look for an amber ring."],
  ['vertigo', "Vertigo", "Meet several people in a row without missing any. For 7 seconds slowing is free and you get double experience.", "Meet lots of people in a row."],
  ['hour', "The Hour", "Giant clock hands that come if you slow time for too long. They don’t slow down when you do, so let go and fall fast.", "Something happens if you stay slow for too long."],
  ['turn', "Gravity turns", "Once in most worlds you start falling sideways or upwards. Your controls still match the screen.", "Down isn’t always down."],
  ['self', "You, last time", "From your second fall on, you can see the path you took before. Fall next to it for a moment.", "Play the same world twice."],
  ['land', "Landing", "Reach rank 13, then stop time just above the ground in world 13.", "There’s a way to survive the ground."],
  ['strange', "Extra modes", "Three more ways to play, on the title screen.", "Land once to unlock these."]];
// Said once, the first time you come across each kind of meeting.
export const HOW = { meet: ["Someone’s falling next to you", "Get inside their ring and slow down to match them"], chain: ["Bells", "Fall through each one, top to bottom"], wind: ["A wind-up toy", "Slow down and fly circles around it"], spell: ["Spell the word", "Fly into the letter shown in brackets"], pollen: ["A flower", "Touch it, then find the same colour below. Don’t slow down"], follow: ["A camel caravan", "Slow down and stay in their ring while they walk"], bolt: ["Lightning’s about to hit", "Get in the ring and be slow when it does"], gate: ["A gate for your reflection", "Steer so your reflection goes through, not you"], pluck: ["Someone’s being shot at", "Slow down and grab each arrow before it hits them"], drum: ["A drum", "Land on it three times. It bounces you back up"], orbit: ["A dying star", "Slow down and fly circles inside the ring. Don’t touch the star"], duet: ["This one needs two of you", "Wait in one ring, rewind, then get in the other one"] };
// The power you get from each ruler, once in every world.
export const CALLS = ["The rings around people get much bigger for 10 seconds, so they’re easier to meet.", "Nothing you crash into can hurt you for the rest of this world.", "Your breath refills, and slowing time is free for 15 seconds.", "Everything stops for 6 seconds except you. Anyone close by counts as matched.", "You meet the next person straight away.", "All the lights below you fly to you.", "Time rewinds 7 seconds.", "Scares off the giant clock hands. For 7 seconds slowing is free and you get double experience.", "A second you falls on the opposite side for 14 seconds.", "Your next 3 crashes give you experience and cost nothing.", "Throws you into a random world, then back again.", "You meet everyone you missed in this world."];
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
