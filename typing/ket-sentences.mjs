// Original A2 practice, not Cambridge exam questions. Slots are restricted by meaning
// and number: e.g. only countable singular items follow “this”, not arbitrary nouns.
const split=s=>s.split('|');
const people=split('my friend|my sister|my brother|my cousin|my dad|my mum');
const places=split('the library|the park|the cinema|the station|the museum|the pool');
const times=split('today|tomorrow|this afternoon|this evening|after lunch|after school');
const goods=split('shirt|jacket|skirt|hat|bag|watch|belt|scarf');
const colours=split('red|blue|green|black|white|yellow');
const sports=split('football|tennis|basketball|volleyball|table tennis');
const foods=split('cheese|rice|bread|soup|chicken|fish');
const meal=split('for lunch|for dinner');
const days=split('Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday');
const school=split('my book|my pen|my pencil|my ruler|my homework');
const past=split('yesterday|last week|on Saturday');
const lines=[];
function make(parts,format){function walk(i,chosen){if(i===parts.length){lines.push(format(...chosen));return;}for(const x of parts[i])walk(i+1,[...chosen,x]);}walk(0,[]);}
make([goods,colours],(g,c)=>`How much is this ${c} ${g}?`);
make([people,places,times],(p,l,t)=>`Can we meet ${p} at ${l} ${t}?`);
make([sports,people,days],(s,p,d)=>`I play ${s} with ${p} on ${d}.`);
make([foods,meal,days],(f,m,d)=>`We have ${f} ${m} on ${d}.`);
make([places,past],(l,t)=>`We walked to ${l} ${t}.`);
make([school,split('on the desk|in my bag|at school')],(o,l)=>`I left ${o} ${l}.`);
make([places,times],(l,t)=>`Shall we go to ${l} ${t}?`);
make([places,split('by bus|by train|by bike')],(l,b)=>`Can I get to ${l} ${b}?`);
make([school],o=>`Where did I put ${o}?`);
make([split('sunny|cold|warm|windy'),days],(w,d)=>`Will it be ${w} on ${d}?`);
make([split('my room|the kitchen|the garden'),people,past],(l,p,t)=>`I helped ${p} clean ${l} ${t}.`);
make([split('an apple|a banana|an orange|a sandwich'),times],(f,t)=>`Can I have ${f} ${t}?`);
export const ketSentences=Object.freeze(lines);
