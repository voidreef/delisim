const fs=require('fs');
let ok=true;
for(const f of ['index.html','styles.css','game.js']){if(!fs.existsSync(f)){console.error('missing',f);ok=false;}}
const html=fs.readFileSync('index.html','utf8');
['customerCounter','casePanel','saladCase','Meat Slicer','Cheese Slicer','Ziploc Bag Holder','Scale + Tagger','Kitchen','Fridge'].forEach(s=>{if(!html.includes(s)){console.error('missing UI text',s);ok=false;}});
const js=fs.readFileSync('game.js','utf8');
['products','salads','spawnCustomer','printTag','handoff','closing','placeholder'].forEach(s=>{if(!js.includes(s)&&s!=='placeholder'){console.error('missing JS concept',s);ok=false;}});
if(!fs.readFileSync('README.md','utf8').includes('placeholder demo codes')){console.error('README should mention placeholder codes');ok=false;}
console.log('DeliSim static checks complete.');
process.exit(ok?0:1);
