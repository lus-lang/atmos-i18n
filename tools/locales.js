// Prints i18n/locales.lus, the locale tables read from the CLDR data that
// ships with Node through the Intl API. Run
// `node tools/locales.js > i18n/locales.lus`, then
// `lus fmt --strict --write i18n/locales.lus`.
const BASE=["en","fr","de","es","it","pt","nl","sv","pl","ru","uk","cs","ar","he","ja","zh","ko","tr","hi"];
const REGIONS=["en-GB","en-IN","fr-CA","de-CH","es-MX","pt-PT","ar-EG"];
const C="USD EUR GBP JPY CNY INR KRW RUB PLN CZK SEK NOK DKK TRY UAH ILS BRL CAD AUD NZD MXN CHF HKD SGD ZAR AED SAR EGP THB VND TWD PHP".split(" ");
const esc=s=>'"'+[...s].map(c=>{const p=c.codePointAt(0);return p>126?"\\u{"+p.toString(16)+"}":(c=='"'||c=="\\"?"\\"+c:c)}).join("")+'"';
const list=a=>"words("+esc(a.join("|"))+")";
const UTC={timeZone:"UTC"};
const at=(y,m,d,h=13,mi=15,s=0)=>new Date(Date.UTC(y,m-1,d,h,mi,s));
const sym=(l,c)=>new Intl.NumberFormat(l,{style:"currency",currency:c}).formatToParts(1).find(p=>p.type=="currency").value;

function numberTemplate(parts){
  let out="",seen=false,minus="";
  for(const p of parts){
    if(["integer","group","decimal","fraction"].includes(p.type)){if(!seen){out+="#";seen=true;}}
    else if(p.type=="currency")out+="¤";
    else if(p.type=="minusSign"){out+="-";minus=p.value;}
    else out+=p.value;
  }
  return out;
}
function localeData(l){
  const d={};
  const nf=new Intl.NumberFormat(l);
  const parts=nf.formatToParts(1234567.891);
  d.decimal=parts.find(p=>p.type=="decimal").value;
  d.group=parts.find(p=>p.type=="group").value;
  if(!nf.formatToParts(1234).some(p=>p.type=="group"))d.min_group=2;
  const ints=parts.filter(p=>p.type=="integer").map(p=>p.value.length);
  if(ints.join(",")=="2,2,3")d.indian=true;
  const neg=nf.formatToParts(-1);
  d.minus=neg.filter(p=>p.type!="integer").map(p=>p.value).join("");
  if(neg[neg.length-1].type!="integer")throw new Error("suffix minus "+l);
  const digits=new Intl.NumberFormat(l,{useGrouping:false}).format(1234567890);
  if(digits!="1234567890")d.digits=[...digits.slice(9),...digits.slice(0,9)];
  d.percent=numberTemplate(new Intl.NumberFormat(l,{style:"percent"}).formatToParts(0.25));
  const pn=numberTemplate(new Intl.NumberFormat(l,{style:"percent"}).formatToParts(-0.25));
  const pure=["EUR","USD","JPY","GBP",...C].find(c=>!/[\p{L}\p{N}\s]/u.test(sym(l,c)));
  d.currency=numberTemplate(new Intl.NumberFormat(l,{style:"currency",currency:pure}).formatToParts(1234.5));
  d.currency_negative=numberTemplate(new Intl.NumberFormat(l,{style:"currency",currency:pure}).formatToParts(-1234.5));
  d.percent_negative=pn;
  // Calendar names in the form that a date uses.
  const long=new Intl.DateTimeFormat(l,{dateStyle:"long",...UTC});
  const full=new Intl.DateTimeFormat(l,{dateStyle:"full",...UTC});
  const shortM=[{year:"numeric",month:"short",day:"numeric"},{month:"short",day:"numeric"},{month:"short"}]
    .map(o=>new Intl.DateTimeFormat(l,{...o,...UTC})).find(f=>!/^\d+$/.test(f.formatToParts(at(2026,7,15)).find(p=>p.type=="month").value))||new Intl.DateTimeFormat(l,{month:"short",...UTC});
  const part=(f,date,type)=>f.formatToParts(date).find(p=>p.type==type).value;
  d.months=[];d.months_short=[];
  for(let m=1;m<=12;m++){d.months.push(part(long,at(2026,m,15),"month"));d.months_short.push(part(shortM,at(2026,m,15),"month"));}
  const alone=k=>new Intl.DateTimeFormat(l,{month:k,...UTC});
  d.months=d.months.map((v,i)=>/^\d+$/.test(v)?alone("long").format(at(2026,i+1,15)):v);
  d.months_short=d.months_short.map((v,i)=>/^\d+$/.test(v)?alone("short").format(at(2026,i+1,15)):v);
  d.days=[];d.days_short=[];
  const shortD=new Intl.DateTimeFormat(l,{weekday:"short",...UTC});
  for(let k=5;k<=11;k++){d.days.push(part(full,at(2026,7,k),"weekday"));d.days_short.push(part(shortD,at(2026,7,k),"weekday"));}
  const h12=new Intl.DateTimeFormat(l,{hour:"numeric",minute:"numeric",hour12:true,...UTC});
  d.am=part(h12,at(2026,7,2,9,5,7),"dayPeriod");d.pm=part(h12,at(2026,7,2,13,15),"dayPeriod");
  const probe=at(2026,7,2,9,5,7); // a Thursday, with one-digit fields
  const quote=s=>/[A-Za-z]/.test(s)?s.split(/([A-Za-z][A-Za-z ]*[A-Za-z]|[A-Za-z])/).map((x,i)=>i%2?"'"+x+"'":x.replace(/'/g,"''")).join(""):s.replace(/'/g,"''");
  function pattern(opts){
    const f=new Intl.DateTimeFormat(l,{...opts,...UTC});
    const twelve=f.resolvedOptions().hour12;
    let out="";
    for(const p of f.formatToParts(probe)){
      const v=p.value;
      const isNum=/^[\d٠-٩]+$/.test(v);
      switch(p.type){
        case "weekday": out+=v==d.days[4]?"EEEE":"EEE"; if(v!=d.days[4]&&v!=d.days_short[4])throw new Error("weekday "+l+" "+v); break;
        case "month": { if(isNum&&v!=d.months[6]){out+=v.length==2?"MM":"M";break;}
          const names=k=>[1,9,12].every(m=>f.formatToParts(at(2026,m,15)).find(q=>q.type=="month").value==d[k][m-1]);
          if(names("months"))out+="MMMM"; else if(names("months_short"))out+="MMM"; else throw new Error("month "+l+" "+v); break; }
        case "day": out+=v.length==2?"dd":"d"; break;
        case "year": out+=v.length==2?"yy":"y"; break;
        case "hour": out+=(twelve?"h":"H").repeat(v.length); break;
        case "minute": out+="mm"; break;
        case "second": out+="ss"; break;
        case "dayPeriod": out+="a"; break;
        case "literal": out+=quote(v); break;
        default: throw new Error("part "+p.type);
      }
    }
    return out;
  }
  for(const s of ["full","long","medium","short"])d[s]=pattern({dateStyle:s});
  d.time_short=pattern({timeStyle:"short"});d.time_medium=pattern({timeStyle:"medium"});
  function join(ds){
    const whole=new Intl.DateTimeFormat(l,{dateStyle:ds,timeStyle:"short",...UTC}).format(probe);
    const date=new Intl.DateTimeFormat(l,{dateStyle:ds,...UTC}).format(probe);
    const time=new Intl.DateTimeFormat(l,{timeStyle:"short",...UTC}).format(probe);
    const i=whole.indexOf(date),j=whole.indexOf(time,i+date.length);
    if(i!=0||j<0)throw new Error("join "+l+" "+whole);
    return "{1}"+whole.slice(date.length,j)+"{0}"+whole.slice(j+time.length);
  }
  for(const s of ["full","long","medium","short"])d["join_"+s]=join(s);
  // V8 writes a plain space where CLDR has U+202F in dates, and so does this data.
  for(const k of ["am","pm","full","long","medium","short","time_short","time_medium","join_full","join_long","join_medium","join_short"])d[k]=d[k].replace(/\u202f/g," ");
  // The symbol as the locale writes it, with the marks that surround it.
  const t=d.currency,ci=t.indexOf("\u00a4"),ni=t.indexOf("#");
  const body=new Intl.NumberFormat(l,{minimumFractionDigits:2,maximumFractionDigits:2}).format(1234.5);
  d.symbols={};
  for(const c of C){
    if(new Intl.NumberFormat(l,{style:"currency",currency:c}).resolvedOptions().maximumFractionDigits!=2){d.symbols[c]=sym(l,c);continue;}
    const whole=new Intl.NumberFormat(l,{style:"currency",currency:c}).format(1234.5);
    let s;
    if(ci<ni){const pre=t.slice(0,ci),post=t.slice(ci+1).replace("#",body);if(!whole.startsWith(pre)||!whole.endsWith(post))throw new Error("symbol "+l+" "+c+" "+whole);s=whole.slice(pre.length,whole.length-post.length);if(t[ci+1]=="#")s=s.replace(/\u00a0$/,"");}
    else{const pre=t.slice(0,ci).replace("#",body),post=t.slice(ci+1);if(!whole.startsWith(pre)||!whole.endsWith(post))throw new Error("symbol "+l+" "+c+" "+whole);s=whole.slice(pre.length,whole.length-post.length);if(t[ci-1]=="#")s=s.replace(/^\u00a0/,"");}
    d.symbols[c]=s;
  }
  return d;
}
const all={};for(const l of [...BASE,...REGIONS])all[l]=localeData(l);
const def={};
for(const c of C){const count={};for(const l of BASE){const s=all[l].symbols[c];count[s]=(count[s]||0)+1;}
 def[c]=Object.entries(count).sort((a,b)=>b[1]-a[1])[0][0];}
const HEAD="-- The number symbols and the calendar names and patterns of each locale, as\n-- CLDR defines them. `node tools/locales.js` writes this file, which\n-- `lus fmt --strict --write` then formats. The module returns two tables.\n-- `SYMBOLS` gives the usual symbol of each currency. `LOCALES` gives the\n-- data of each locale by its canonical name.\n\nlocal function words(text)\n    local list = {}\n\n    for word in text:gmatch(\"[^|]+\") do\n        list[#list + 1] = word\n    end\n\n    return list\nend\n\n-- In a number template `#` stands for the digits and U+00A4 for the\n-- currency symbol. A date pattern uses the CLDR field letters. In a join\n-- template `{1}` is the date and `{0}` the time. A region lists only what\n-- differs from its language. The `symbols` of a locale give the currency\n-- symbols that differ there from `SYMBOLS`.\n";
const TAIL="\n-- A region reads what it leaves out from its language.\nfor name, data in pairs(LOCALES) do\n    if language = name:match(\"^(%a+)-\") then\n        setmetatable(data, { __index = LOCALES[language] })\n    end\nend\n\nreturn { SYMBOLS = SYMBOLS, LOCALES = LOCALES }";
const lines=[HEAD];
lines.push("-- The data is generated from CLDR "+process.versions.cldr.replace(/\.0$/,"")+".");
lines.push("local SYMBOLS = {");
{let row="   ";for(const c of C){if(def[c]==c)continue;const item=" "+c+" = "+esc(def[c])+",";if(row.length+item.length>110){lines.push(row);row="   ";}row+=item;}lines.push(row);}
lines.push("}","");
lines.push("local LOCALES = {}","");
const ORDER=["decimal","group","min_group","indian","minus","digits","percent","percent_negative","currency","currency_negative","months","months_short","days","days_short","am","pm","full","long","medium","short","time_short","time_medium","join_full","join_long","join_medium","join_short","symbols"];
const same=(a,b)=>JSON.stringify(a)==JSON.stringify(b);
for(const l of [...BASE,...REGIONS]){
  const d=all[l];const parent=l.includes("-")?all[l.split("-")[0]]:null;
  const symdiff={};for(const c of C)if(d.symbols[c]!=def[c])symdiff[c]=d.symbols[c];
  const psymdiff={};if(parent)for(const c of C)if(parent.symbols[c]!=def[c])psymdiff[c]=parent.symbols[c];
  lines.push((/^[a-z]+$/.test(l)?"LOCALES."+l:'LOCALES["'+l+'"]')+" = {");
  for(const k of ORDER){
    let v=d[k];
    if(k=="symbols"){ if(parent&&same(symdiff,psymdiff))continue; if(!parent&&Object.keys(symdiff).length==0)continue;
      let row="    symbols = {";const rows=[];for(const [c,s] of Object.entries(symdiff)){const item=" "+c+" = "+esc(s)+",";if(row.length+item.length>110){rows.push(row);row="       ";}row+=item;}
      rows.push(row.replace(/,$/," },"));if(Object.keys(symdiff).length==0)rows[0]="    symbols = {},";lines.push(...rows);continue;}
    if(k=="percent_negative"){ if(v=="-"+d.percent)continue; }
    if(k=="currency_negative"){ if(v=="-"+d.currency)continue; }
    if(parent){ if(same(v,parent[k]))continue; if(v===undefined){ v=false; } }
    if(v===undefined)continue;
    if(Array.isArray(v))lines.push("    "+k+" = "+list(v)+",");
    else if(typeof v=="string")lines.push("    "+k+" = "+esc(v)+",");
    else lines.push("    "+k+" = "+v+",");
  }
  lines.push("}");
}
lines.push(TAIL);
console.log(lines.join("\n"));
