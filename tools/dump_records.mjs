// Every record with its years, height and outline, for gen_levels.py and check_heights.py: node tools/dump_records.mjs OUT.json
import fs from 'fs';
const R=new URL('..',import.meta.url).pathname, o=(f)=>JSON.parse(fs.readFileSync(R+'gatech/data/'+f));
const {buildCatalog}=await import(R+'gatech/js/catalog.js');
const recs=buildCatalog(o('osm.json'),{heightAt:()=>0},o('topo.json'),{survey:o('atlsurvey.json'),aerial:o('aerial.json'),lidar:o('lidar.json'),pitched:o('pitched.json'),roofs:o('roofs.json'),wiki:o('wiki.json'),factbook:o('factbook.json'),inventory:o('inventory.json'),sanborn:o('sanborn.json'),structures:o('structures.json'),airread:o('airread.json')});
fs.writeFileSync(process.argv[2],JSON.stringify(recs.filter(r=>!r.partOf).map(r=>({id:r.id,name:r.name,built:r.built,gone:r.gone,h:r.h,polys:r.polys}))));
