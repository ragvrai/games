// Every world, everyone in it, and what their sovereigns want from you.
// sky: zenith, horizon, low, nadir. Colours are plain display values.
export const LORE = [
{ n:'I', name:'The Kitefields', law:'Paper cranes live at half speed. Slow down until one can see you.',
  sky:['#5fb3d9','#ffe6bd','#ffc9a3','#f39a86'], light:'#fff6e0', shade:'#c98f9d', accent:'#e8402a', rim:'#fff1d0', dir:[.5,.8,.3],
  music:{root:57,scale:[0,2,4,7,9],bpm:76,voice:'pluck',pad:'air'},
  sov:'Ansa, who holds the strings', short:'Ansa',
  says:'Everything that flies is tied to something. I have never dropped anyone. I have never let anyone go, either.',
  boon:'Steer half again as fast.', burden:'The wind always pulls at you.', mods:{steer:1.5,wind:1},
  ignore:'Ansa is looking at her strings.',
  folk:[['A folded crane','Oh. You have edges too.'],['A crane with a torn wing','I was a letter once. I prefer this.'],['The youngest crane','Is down the good direction?'],['A crane made from a map','I know where everything is. I have never been there.'],['A crane nobody finished','They stopped at the neck. I decided the rest.'],['A crane of gold foil','People keep me. Nobody flies me.'],['Two cranes, one sheet','We disagree about left.'],['The first crane','A thousand of us and you get one wish. She already used it.'],['A kite with two strings','It takes two to let go properly.']] },

{ n:'II', name:'Overcity', law:'The tenants are at their windows. Get close, and match them.',
  sky:['#06222b','#0d3d48','#1d4a50','#ff7a5c'], light:'#bfeee4', shade:'#0a2b38', accent:'#ff5a4a', rim:'#ff8d6d', dir:[.2,-.6,.5],
  music:{root:50,scale:[0,3,5,7,10],bpm:104,voice:'keys',pad:'hum'},
  sov:'The Landlord', short:'The Landlord',
  says:'You passed four hundred of my windows without paying for the view. I admire it. Let us put it in writing.',
  boon:'Hold half again as much breath.', burden:'Rent is due: motes give back a third less.', mods:{cap:1.5,mote:.66},
  ignore:'The Landlord does not look up from the ledger.',
  folk:[['Woman watering a plant','Forty floors I have dropped that can. It never lands.'],['Man on hold','They say my call is important. That was in spring.'],['Child, past bedtime','I counted you. You are nine hundred and one.'],['Someone burning toast','Do not look at me. Look at the view.'],['Trumpet player, 88th floor','The neighbours below complain. There is no below.'],['A couple not talking','He saw you too. So we have something to say now.'],['Night cleaner','I do the insides. Who does the sky?'],['A cat','.'],['Two lifts, one button','Both of you going down? Of course you are.']] },

{ n:'III', name:'The Drowned Choir', law:'The song goes down. Pass through its bells in order.',
  sky:['#3fb3ad','#137d86','#0a4a5e','#041a2c'], light:'#c8fff0', shade:'#0c3f58', accent:'#ff9db8', rim:'#8ffbe0', dir:[.1,1,.1],
  music:{root:45,scale:[0,2,3,7,8],bpm:58,voice:'bell',pad:'choir'},
  sov:'Mother Fathom', short:'Mother Fathom',
  says:'They built a church on my back while I was asleep. I learned the hymns so I would not have to wake up angry.',
  boon:'Slowness costs a third less breath.', burden:'Breath no longer returns by itself.', mods:{drain:.66,noRegen:1},
  ignore:'Mother Fathom passes beneath, asleep.',
  folk:[['The first phrase','They were singing when the water came. It seemed rude to stop.'],['A jelly in the alto row','I have no heart. I do it from memory.'],['The second phrase','This is the part about the harbour lights.'],['A jelly who lost the tune','Hum it to me. Slower.'],['The third phrase','Nobody remembers the words to this one, so it is the truest.'],['A very old bell','I ring when someone is missing. I have been busy.'],['The fourth phrase','It goes down here, and does not come back up.'],['The held note','We are waiting for you to breathe first.'],['The call and the answer','At last. The other half of the song.']] },

{ n:'IV', name:'The Orrery', law:'Circle the automata to wind them. Mind the gaps in the gears.',
  sky:['#0d3f3c','#2a7a68','#1f5f58','#0f3b3a'], light:'#ffe9b0', shade:'#2c4a3a', accent:'#f3ead2', rim:'#ffd98a', dir:[-.4,.6,.5],
  music:{root:52,scale:[0,2,4,6,9],bpm:120,voice:'tick',pad:'hum'},
  sov:'Regulator Nine', short:'Regulator Nine',
  says:'You are four seconds late. You have been four seconds late since you were born. I can correct this.',
  boon:'Everyone’s mark on the dial is half again as wide.', burden:'The dial turns more slowly.', mods:{wide:1.5,dial:.7},
  ignore:'Regulator Nine has not scheduled you.',
  folk:[['A brass finch','Seven songs! No. Six. One was the spring breaking.'],['The tea server','I have been pouring since the cup was here.'],['A clockwork moth','I was built to want the lamp. Who builds that?'],['The drummer','Left. Left. I was only given left.'],['A finch, second model','They fixed the singing. I miss the mistake.'],['The letter writer','I can write one sentence. It is a good one.'],['A dancer without a box','Turn me again. I almost remember the room.'],['The spare','Nothing has broken yet. I wait beautifully.'],['A clock with two keys','Both hands, thank you. It has been Tuesday for years.']] },

{ n:'V', name:'The Unsent Library', law:'Letters are falling out of the letters. Catch them in order.',
  sky:['#2a0a10','#55141b','#7b2a22','#1a0509'], light:'#ffdfae', shade:'#4a1218', accent:'#6fe0a0', rim:'#ffcf8f', dir:[.3,.7,.6],
  music:{root:48,scale:[0,2,3,5,7,10],bpm:66,voice:'keys',pad:'air'},
  sov:'The Archivist', short:'The Archivist',
  says:'Every letter that was written and not sent comes here. I have eleven of yours. You were better in the drafts.',
  boon:'Experience is worth a third more.', burden:'Rewinding costs twice the breath.', mods:{xp:1.33,rewind:2},
  ignore:'The Archivist is reading somebody else.',
  folk:[['STAY','Written on the back of a boarding pass.'],['A book, mid-flight','I am mostly margins. The margins are good.'],['SORRY','Forty drafts. The last one is just the word.'],['An atlas','I still have the old borders. I like them better.'],['LATER','Dated every day for six years.'],['A very thin book','That is all he managed. Read it slowly.'],['HOME','No address on it. Whoever wrote it assumed you would know.'],['A dictionary','I lost one word. I cannot tell you which.'],['A letter you wrote yourself','You did write back.']],
  words:{0:'STAY',2:'SORRY',4:'LATER',6:'HOME'} },

{ n:'VI', name:'Quickgarden', law:'Nothing here waits. Stay fast, and carry pollen between matching blooms.',
  sky:['#f6f0a0','#cfe867','#7fc850','#0d5b46'], light:'#fffbd0', shade:'#2f7d58', accent:'#f0308a', rim:'#fdffb8', dir:[.3,.9,-.2],
  music:{root:55,scale:[0,2,4,5,7,9],bpm:138,voice:'pluck',pad:'air'},
  sov:'The Green Regent', short:'The Green Regent',
  says:'I was a seed when you began this sentence. I have been king, been compost, and been king again. Keep up.',
  boon:'Motes lean toward you from three times as far.', burden:'You hold a fifth less breath.', mods:{magnet:3,cap:.8},
  ignore:'The Green Regent bloomed before you arrived. You missed it.',
  folk:[['A pink bloom','My whole life! And you were in it!'],['A hummingbird','You talk so slow I have grandchildren now.'],['A white bloom','Morning already? Evening already?'],['The hummingbird’s heir','She spoke of you. That was nine generations ago.'],['A yellow bloom','I will not see the bottom. Tell me about it now.'],['A mayfly, retiring','What a day. What a career.'],['A blue bloom','Hurry is just what noon feels like from inside.'],['A hummingbird, historian','We have a word for you. It means mountain.'],['A bloom with two shadows','Twice! In one lifetime!']] },

{ n:'VII', name:'The Hourglass', law:'The caravans are still walking. Keep pace with them.',
  sky:['#1f9a9e','#8fd3bd','#f7d58c','#d9893a'], light:'#fff0c4', shade:'#a8583a', accent:'#134e6f', rim:'#ffe7a8', dir:[-.6,.7,.2],
  music:{root:50,scale:[0,1,4,5,7,8],bpm:84,voice:'reed',pad:'hum'},
  sov:'The Turner', short:'The Turner',
  says:'When the last grain falls I turn it over. People call that an ending. I call it my wrists.',
  boon:'Rewinding costs no breath.', burden:'It only reaches half as far.', mods:{rewind:0,reach:.5},
  ignore:'The Turner is counting grains.',
  folk:[['A spice caravan','We left before the desert did.'],['The rear guard','I watch for whoever is behind us. It was you.'],['A caravan of beds','Someone, somewhere, must be tired.'],['The well digger','Down, down, down. You are a natural.'],['A salt caravan','Do not cry on the goods.'],['The guide','I am not lost. The place is.'],['A caravan of one','The others are ahead. Or it has been years.'],['The last camel','I only follow the bell. I am wearing the bell.'],['Two halves of a caravan','You were ahead of yourself the whole way.']] },

{ n:'VIII', name:'Thunderhead', law:'Be where the lightning lands. Be slow when it does.',
  sky:['#2b3350','#59627f','#7d83a0','#1b2036'], light:'#e4e8ff', shade:'#2f3654', accent:'#ffe45c', rim:'#c9d4ff', dir:[.2,.9,.2],
  music:{root:43,scale:[0,3,5,6,10],bpm:92,voice:'reed',pad:'choir'},
  sov:'The Unstruck', short:'The Unstruck',
  says:'I am the bolt that has not decided. Everything tall is afraid of me. You are not tall. You are only high.',
  boon:'Collisions cost no breath.', burden:'You tumble for twice as long.', mods:{hit:0,tumble:2},
  ignore:'The Unstruck has not noticed anything as slow as you.',
  folk:[['A small bolt','Found you! Found you! Found you!'],['A lost weather balloon','I only wanted the numbers.'],['A forked bolt','I could not choose. So, both.'],['The rain, one drop','Everyone says rain. I have a name.'],['A bolt with a grudge','There was a tree. It knows what it did.'],['A pilot, still climbing','Tell the tower I can see the top from here.'],['A bolt that missed','A field, once. Just a field. It was lovely.'],['The thunder','I am always late. He never waits for me.'],['Lightning, striking twice','They said I never would.']] },

{ n:'IX', name:'Obverse', law:'These gates are for your reflection. Steer it through.',
  sky:['#eef4f8','#ffffff','#f1f5fb','#cfdcec'], light:'#ffffff', shade:'#8fa3bd', accent:'#101522', rim:'#ffd6ee', dir:[.4,.8,.4],
  music:{root:59,scale:[0,2,4,6,7,11],bpm:72,voice:'bell',pad:'air'},
  sov:'Your better half', short:'Your better half',
  says:'I made all the other choices. I called her back. I learned the piano. I am falling exactly as fast as you.',
  boon:'Meetings take half as long.', burden:'After each one, left and right swap for a moment.', mods:{quick:.5,swap:1},
  ignore:'Your reflection looks away first.',
  folk:[['The you who stayed','I still have the coat.'],['A mirror, facing down','I have never seen a face. Come closer.'],['The you who left sooner','You would like the kitchen.'],['A mirror with one crack','Now I get two of everybody.'],['The you who said it','They said it back.'],['A hand mirror','I was a gift. She looked right at him, over me.'],['The you who learned to swim','It is only falling, sideways.'],['The you who is tired of this','One of us should land.'],['The far side of the mirror','That makes four of you. I have lost count.']] },

{ n:'X', name:'The Paused War', law:'The arrows are still arriving. Pluck them before they do.',
  sky:['#8f1212','#d92a1c','#f0603a','#f7e3c4'], light:'#ff8a5c', shade:'#1a0608', accent:'#f7e3c4', rim:'#ffcf9a', dir:[0,-.7,.6],
  music:{root:47,scale:[0,2,3,7,8],bpm:88,voice:'drum',pad:'choir'},
  sov:'The Two Generals', short:'The Two Generals',
  says:'He started it. HE started it. We share a neck, so the negotiations are difficult. Pick a side of us.',
  boon:'Near misses are worth five times as much.', burden:'Collisions cost double.', mods:{graze:5,hit:2},
  ignore:'The Two Generals are busy not speaking.',
  folk:[['A standard-bearer','If I put it down, is it over?'],['A crow','I am with whoever loses.'],['A conscript','I was a baker. I was just bringing the bread.'],['A riderless horse','He got off. I would have, too.'],['The archer who missed','On purpose. Every time. For eleven years.'],['A crow, second opinion','They taste the same. I should tell them.'],['Someone’s brother','Which one are you? No. It does not matter.'],['The bugler','I know the tune for stop. Nobody has asked.'],['A truce','It needs two signatures. It never said two people.']] },

{ n:'XI', name:'The Stop-Start Carnival', law:'The needle will not sit still. Hit each drum three times.',
  sky:['#ff6fae','#ffb3cf','#ffd9a8','#3a49c9'], light:'#fff7ea', shade:'#b8408c', accent:'#ffd21f', rim:'#ffffff', dir:[.5,.7,.5],
  music:{root:53,scale:[0,2,4,5,7,9,11],bpm:126,voice:'organ',pad:'hum'},
  sov:'Harlequin Rex', short:'Harlequin Rex',
  says:'Ha! No, wait. Ha! No. The joke needs a pause and the pause is out sick. Work for me. The hours are ridiculous.',
  boon:'At double speed, experience is tripled.', burden:'The dial trembles in every world.', mods:{hasteXp:3,tremble:1},
  ignore:'Harlequin Rex is laughing at another one.',
  folk:[['The high striker','Again! Again! Again!'],['A lost balloon','I let go of HIM.'],['The bass drum','I am the heart. It is mostly hitting.'],['The tightrope walker','You are doing it wrong. There is supposed to be a rope.'],['The snare','Short sentences! Good ones!'],['A clown on his break','I am very happy. Medically.'],['The last drum of the night','Everyone is going home. Play me anyway.'],['The ticket taker','You came in through the roof. That is half price.'],['The see-saw','Nobody has ever come here alone twice.']] },

{ n:'XII', name:'The Star Yard', law:'Dying stars live slowly. Hold an orbit around one.',
  sky:['#05060d','#0a0c18','#0c0b16','#020207'], light:'#ffd0a0', shade:'#141a33', accent:'#ff7a2e', rim:'#7fd0ff', dir:[.7,.2,.4],
  music:{root:38,scale:[0,2,7,9,14],bpm:44,voice:'bell',pad:'choir'},
  sov:'The Quiet', short:'The Quiet',
  says:'      . . .  You can stop explaining yourself here.  . . .      Nothing I have taken has ever complained.',
  boon:'Go one rank slower than you have earned.', burden:'You will hear no more music.', mods:{deeper:1,mute:1},
  ignore:'The Quiet does not answer. That may be the answer.',
  folk:[['A red giant','I used to be so much hotter than this.'],['A satellite, still pinging','Hello. Hello. Hello. Oh! Hello.'],['A white dwarf','Small. Dense. At peace. Ask me anything.'],['A probe carrying a record','Track four is whales. You will like it.'],['A star nobody named','You could.'],['An astronaut’s glove','He waved. It is all I know.'],['The oldest star','I was the first light anyone wished on. I tried my best.'],['The light from a dead one','Do not tell the people looking up.'],['A binary star','We have been circling an empty place. Hello, both.']] },

{ n:'XIII', name:'Home', law:'You know these. The ground is real this time.',
  sky:['#6f8fb8','#f7d9c4','#f2b9a0','#7fa08a'], light:'#fff0dc', shade:'#6c7ba6', accent:'#ffb347', rim:'#ffe9cf', dir:[.7,.45,.2],
  music:{root:57,scale:[0,2,4,7,9,11],bpm:60,voice:'keys',pad:'air'},
  sov:'Nobody', short:'Nobody',
  says:'There is a chair here. It is about your size.',
  boon:'', burden:'', mods:{}, ignore:'',
  folk:[['The kitchen lamp','You always left me on.'],['A paper crane','I found out. Down is the good direction.'],['The kettle','Nearly. Nearly.'],['A window, lit','Nine hundred and one! I told them you would come back.'],['The bedroom door','I was never locked, you know.'],['A brass finch','Seven songs. I got it back.'],['The photograph','Everyone is in it. You were holding the camera.'],['The bed by the window','Whenever you are ready.'],['The other chair','You can both stay.']] },
];
// The journal. [key in save.seen, name, what it is once found, the hint before that]
export const FOUND = [['met', 'Meeting people', 'Match their speed inside their ring. It is where all your experience comes from.', 'They live more slowly than you fall.'],
  ['court', 'Rulers', 'Meet three people in a world and its ruler offers a deal: a bonus, a cost, and a power. You can serve three rulers. Some hate each other.', 'Be kind to three people in the same world.'],
  ['call', 'Calling a ruler', 'Once in each world, every ruler you serve will come and help.', 'A promise works in both directions.'],
  ['echo', 'Echoes', 'Rewinding leaves a copy of you that repeats what you just undid.', 'Some of your mistakes can be taken back.'],
  ['pair', 'People who need two', 'Wait in one ring, rewind, then take the other ring while your echo holds the first.', 'In every world, someone cannot be met by you alone.'],
  ['rift', 'Rifts', 'Holes into another world. Each has another hole in it, and each one deeper is worth more. Miss one and you are back.', 'Not every hole is empty.'],
  ['loop', 'Loop doors', 'In at the amber ring, out at the blue one above it. Everyone you missed on the way is back, and the Hour cannot follow.', 'Some doors open onto where you just were.'],
  ['vertigo', 'Vertigo', 'Meet several people in a row without missing one. Slowing is free and everything counts double.', 'Miss nobody for a while.'],
  ['hour', 'The Hour', 'It comes when you have slowed for too long. Slowing down does not slow it. Let go and fall away from it.', 'Someone is counting the time you take.'],
  ['turn', 'Turning', 'Down moves. Your controls still match the screen.', 'Down is only a habit.'],
  ['self', 'The you from last time', 'On later falls you pass your old path. Fall beside it for a moment.', 'Fall the same world twice.'],
  ['land', 'Landing', 'Stop time just above the ground in world 13.', 'The ground can be stepped onto.'],
  ['strange', 'Stranger falls', 'Three other ways to fall, on the title screen.', 'There is more after the ground.']];
// Said once, the first time you come across each kind of meeting.
export const HOW = { meet: ['Someone is falling beside you', 'Get inside their ring and slow down to their mark on the dial'], chain: ['Bells, one below another', 'Fall through each ring in turn'], wind: ['A wind-up machine', 'Slow down and circle around it until it is wound'], spell: ['A falling word', 'Fly into the next letter in brackets'], pollen: ['A bloom', 'Touch it, then find the same colour below. Do not slow down'], follow: ['A caravan on the move', 'Slow down and stay in their ring as it wanders'], bolt: ['Lightning is about to land', 'Be in the ring, already slow, when it strikes'], gate: ['A gate for your reflection', 'Steer so that the other you goes through it'], pluck: ['Arrows are flying at someone', 'Slow down and touch each arrow before it lands'], drum: ['A drum', 'Land on it, bounce, and land on it again'], orbit: ['A dying star', 'Slow down and circle inside the ring, not too close'], duet: ['This one needs two of you', 'Wait in one ring, rewind, then take the other ring'] };
// What a sovereign does when you call, once in every world: [what it looks like, what it does]
export const CALLS = [['reels them in', 'Everyone’s ring is far wider for ten seconds.'], ['has a word with the building', 'Nothing in this world may touch you.'], ['breathes for you', 'Full breath, and fifteen seconds of slowness for free.'], ['stops everything but you', 'Six seconds of standstill, and whoever is near is in tune.'], ['reads you the next page', 'The next person is met, whoever they are.'], ['shakes every branch', 'Every mote for a long way down comes to you.'], ['turns the glass over', 'Seven seconds run backwards, and leave an echo.'], ['strikes the Hour', 'It is driven off for a long while, and vertigo takes you.'], ['falls beside you', 'Fourteen seconds of a second you, always opposite.'], ['close ranks', 'The next three collisions pay you instead.'], ['pulls the lever', 'You are somewhere else. Then you are not.'], ['swallows your regrets', 'Everyone you missed in this world is met.']];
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
