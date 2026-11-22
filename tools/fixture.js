// Prints tests/cldr.lus, the outputs of ICU for the cases that the tests
// replay. Run `node tools/fixture.js > tests/cldr.lus`.
const BASE=["en","fr","de","es","it","pt","nl","sv","pl","ru","uk","cs","ar","he","ja","zh","ko","tr","hi"];
const REGIONS=["en-GB","en-IN","fr-CA","de-CH","es-MX","pt-PT","ar-EG"];
const PLURAL=[...BASE,"pt-PT","da","nb","fi","el","hu","ro","sk","bg","ca","id","th","vi"];
const esc=s=>'"'+[...s].map(c=>{const p=c.codePointAt(0);return p>126?"\\u{"+p.toString(16)+"}":(c=='"'||c=="\\"?"\\"+c:c)}).join("")+'"';
const A=new Date(1782998100000),B=new Date(1782983107000);
const UTC={timeZone:"UTC"};
const n=(l,v,o)=>new Intl.NumberFormat(l,o).format(v);
const cur=(l,v,c)=>n(l,v,{style:"currency",currency:c});
const d=(l,v,o)=>new Intl.DateTimeFormat(l,{...o,...UTC}).format(v);
const NUMS=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,40,50,60,70,80,90,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,120,200,300,800,1000,1000000,1500000,2000000];
const DECS=[0.5,1.5,2.5,0.1,1.1,10.5];
const LETTER={zero:"z",one:"o",two:"t",few:"f",many:"m",other:"x"};
const out=["-- The outputs of ICU "+process.versions.icu+" with CLDR "+process.versions.cldr+" for the cases that i18n_test.lus replays.","return {","    locales = {"];
for(const l of [...BASE,...REGIONS]){
  const numbers=[n(l,1234567.891),n(l,-1234.5),n(l,1234),n(l,0.5),n(l,12345.6789,{maximumFractionDigits:2}),n(l,5,{minimumFractionDigits:2,maximumFractionDigits:2}),
    n(l,0.256,{style:"percent"}),n(l,-0.5,{style:"percent"}),n(l,0.1234,{style:"percent",maximumFractionDigits:1}),
    cur(l,1234.5,"EUR"),cur(l,-1234.5,"USD"),cur(l,1234.5,"JPY"),cur(l,0.5,"GBP"),cur(l,1000000,"CHF"),cur(l,-3,"CNY"),cur(l,1234567.5,"INR"),n(l,1234567,{useGrouping:false})];
  const dates=[d(l,A,{dateStyle:"full"}),d(l,A,{dateStyle:"long"}),d(l,A,{dateStyle:"medium"}),d(l,A,{dateStyle:"short"}),
    d(l,A,{timeStyle:"short"}),d(l,A,{timeStyle:"medium"}),d(l,B,{timeStyle:"short"}),d(l,B,{timeStyle:"medium"}),
    d(l,B,{dateStyle:"full",timeStyle:"short"}),d(l,B,{dateStyle:"long",timeStyle:"short"}),d(l,B,{dateStyle:"medium",timeStyle:"short"}),d(l,B,{dateStyle:"short",timeStyle:"short"}),
    d(l,A,{dateStyle:"medium",timeStyle:"medium"})];
  const months=[],short=[],days=[];
  for(let m=0;m<12;m++){const x=new Date(Date.UTC(2026,m,15));months.push(d(l,x,{dateStyle:"long"}));short.push(d(l,x,{dateStyle:"medium"}));}
  for(let k=5;k<=11;k++)days.push(d(l,new Date(Date.UTC(2026,6,k)),{dateStyle:"full"}));
  out.push('        ["'+l+'"] = {');
  for(const [k,v] of Object.entries({numbers,dates,months,months_medium:short,days})){
    out.push("            "+k+" = {");for(const s of v)out.push("                "+esc(s)+",");out.push("            },");
  }
  out.push("        },");
}
out.push("    },","    plurals = {");
for(const l of PLURAL){
  const c=new Intl.PluralRules(l),o=new Intl.PluralRules(l,{type:"ordinal"});
  out.push('        ["'+l+'"] = { cardinal = "'+NUMS.map(x=>LETTER[c.select(x)]).join("")+'", decimal = "'+DECS.map(x=>LETTER[c.select(x)]).join("")+'", ordinal = "'+NUMS.map(x=>LETTER[o.select(x)]).join("")+'" },');
}
out.push("    },","}");
console.log(out.join("\n"));
