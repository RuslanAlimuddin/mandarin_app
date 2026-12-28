(function(root){'use strict';
function normalize(x){return String(x||'').normalize('NFKC').replace(/[。！？!?，,、；;：:]/g,'').replace(/\s/g,'').toLowerCase()}
const measurePrefix=/^((?:一|两|三|四|五|六|七|八|九|十|几))(杯|瓶|碗|个|份|盒|罐|听|壶|盘|块|根|片|只|颗|袋|包|条|斤|两)/u;
function stripMeasurePrefix(value){const match=value.match(measurePrefix);return {candidate:match?value.slice(match[0].length):value,classifier:match?match[2]:null}}
function validateMultiLanguageSlot(suffix,categories,cfg){
 const parts=suffix.split('和');
 if(!parts.length||parts.length>4||parts.some(part=>!part))return {status:'incorrect',reason:'slot_format'};
 if(!(categories||[]).some(c=>c.id==='spoken_language'))return {status:'needs_review',reason:'category_unavailable'};
 const accepted=[];
 for(const rawPart of parts){
  const candidate=rawPart.startsWith('一点儿')?rawPart.slice(3):rawPart;
  if(!candidate||!/^\p{Script=Han}+$/u.test(candidate))return {status:'incorrect',reason:'slot_format'};
  const matches=(categories||[]).filter(c=>(c.terms||[]).some(t=>[t.hanzi,...(t.aliases||[])].some(a=>normalize(a)===candidate)));
  if(!matches.length)return {status:'needs_review',reason:'unknown_term',candidate};
  if(matches.length>1)return {status:'needs_review',reason:'category_conflict',candidate};
  if(matches[0].id!=='spoken_language')return {status:'incorrect',reason:'wrong_category',candidate};
  if(matches[0].status==='review_required')return {status:'needs_review',reason:'ambiguous_category',candidate};
  accepted.push(candidate);
 }
 if(new Set(accepted).size!==accepted.length)return {status:'incorrect',reason:'duplicate_language'};
 return {status:'correct',reason:'accepted_category',candidates:accepted};
}
function validateSemanticSlot(input){
 const d=input.drill||{},v=normalize(input.answer),cfg=d.validation||{};
 if(!v)return {status:'incorrect',reason:'empty'};
 const prefixes=(cfg.prefixes||[cfg.prefix]).filter(Boolean).map(normalize);
 const prefix=prefixes.find(p=>v.startsWith(p));
 if(!prefix)return {status:'incorrect',reason:'prefix'};
 const suffix=v.slice(prefix.length),max=cfg.max_suffix_chars||8;
 if(!suffix||Array.from(suffix).length>max)return {status:'incorrect',reason:'slot_format'};
 const cats=(input.categories&&input.categories.categories)||[];
 if(cfg.category_id==='spoken_language')return validateMultiLanguageSlot(suffix,cats,cfg);
 if(!/^\p{Script=Han}+$/u.test(suffix))return {status:'incorrect',reason:'slot_format'};
 const parsed=stripMeasurePrefix(suffix),candidate=parsed.candidate;
 const matches=cats.filter(c=>(c.terms||[]).some(t=>[t.hanzi,...(t.aliases||[])].some(a=>normalize(a)===candidate)));
 if(!matches.length)return {status:'needs_review',reason:'unknown_term',candidate};
 if(matches.length>1)return {status:'needs_review',reason:'category_conflict',candidate};
 const m=matches[0];
 if(m.id===cfg.category_id&&m.status!=='review_required'){
  const allowed=m.terms.find(t=>[t.hanzi,...(t.aliases||[])].some(a=>normalize(a)===candidate));
  if(parsed.classifier&&cfg.require_curated_classifiers&&!Array.isArray(allowed.classifiers))return {status:'needs_review',reason:'classifier_not_curated',candidate,classifier:parsed.classifier};
  if(parsed.classifier&&Array.isArray(allowed.classifiers)&&!allowed.classifiers.includes(parsed.classifier))return {status:'needs_review',reason:'classifier_needs_review',candidate,classifier:parsed.classifier};
  return {status:'correct',reason:'accepted_category',candidate,classifier:parsed.classifier||null};
 }
 if(m.status==='review_required')return {status:'needs_review',reason:'ambiguous_category',candidate};
 return {status:'incorrect',reason:'wrong_category',candidate};
}



function validateLocationResponse(input){
 const cfg=(input.drill&&input.drill.validation)||{},value=normalize(input.answer);
 if(!value)return {status:'incorrect',reason:'empty'};
 const prefixes=(cfg.prefixes||[]).filter(Boolean).map(normalize).sort((a,b)=>b.length-a.length);
 const prefix=prefixes.find(p=>value.startsWith(p));
 if(!prefix)return {status:'incorrect',reason:'prefix'};
 const candidate=value.slice(prefix.length),max=cfg.max_suffix_chars||8;
 if(!candidate||Array.from(candidate).length>max||!/^[\p{Script=Han}]+$/u.test(candidate))return {status:'incorrect',reason:'location_format'};
 const locations=(cfg.locations||[]).map(normalize);
 if(locations.includes(candidate))return {status:'correct',reason:'accepted_location',candidate};
 return {status:cfg.unknown_policy==='needs_review'?'needs_review':'incorrect',reason:'unknown_location',candidate};
}


function validateNameResponse(input){
 const d=input.drill||{},cfg=d.validation||{},value=normalize(input.answer);
 if(!value)return {status:'incorrect',reason:'empty'};
 const prefixes=(cfg.prefixes||[cfg.prefix]).filter(Boolean).map(normalize);
 const prefix=prefixes.find(p=>value.startsWith(p));
 if(!prefix)return {status:'incorrect',reason:'prefix'};
 const suffix=value.slice(prefix.length),length=Array.from(suffix).length;
 const max=cfg.max_suffix_chars||24;
 if(!suffix||length>max||!/^[\p{Script=Han}\p{L}]+(?:[·'’.-][\p{Script=Han}\p{L}]+)*$/u.test(suffix))return {status:'incorrect',reason:'name_format'};
 return {status:'correct',reason:'valid_name_shape',candidate:suffix};
}

function parseChineseInteger(value){
 if(!/^(?:两|(?:[一二两三四五六七八九]百)?(?:零?[一二三四五六七八九]?十)?(?:零?[一二三四五六七八九])?)$/u.test(value)||!/[一二两三四五六七八九十百]/u.test(value))return NaN;
 const digits={零:0,一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
 let section=0,number=0;
 for(const ch of value){
  if(Object.prototype.hasOwnProperty.call(digits,ch)){number=digits[ch];continue}
  if(ch==='十'){section+=(number||1)*10;number=0;continue}
  if(ch==='百'){section+=(number||1)*100;number=0;continue}
  return NaN;
 }
 return section+number;
}
function parsePriceNumber(integer,fraction){
 const digits={一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
 const colloquialHundred=integer.match(/^([一二两三四五六七八九])百([一二两三四五六七八九])$/u);
 const n=/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(integer)?Number(integer):colloquialHundred?digits[colloquialHundred[1]]*100+digits[colloquialHundred[2]]*10:parseChineseInteger(integer);
 if(!Number.isFinite(n)||n<=0)return NaN;
 if(fraction){
  const digit=/^\d$/.test(fraction)?Number(fraction):parseChineseInteger(fraction);
  if(!Number.isFinite(digit)||digit<0||digit>9)return NaN;
  return n+digit/10;
 }
 return n;
}
function validateQuantityResponse(input){
 const cfg=(input.drill&&input.drill.validation)||{},value=normalize(input.answer);
 if(!value)return {status:'incorrect',reason:'empty'};
 const prefixes=(cfg.prefixes||[]).filter(Boolean).map(normalize).sort((a,b)=>b.length-a.length);
 const prefix=prefixes.find(p=>value.startsWith(p));
 if(!prefix)return {status:'incorrect',reason:'prefix'};
 const suffix=value.slice(prefix.length),match=suffix.match(/^([一二两三四五六七八九十百]+|\d+)斤(苹果)?$/u);
 if(!match||match[1].startsWith('零')||match[1]==='二')return {status:'incorrect',reason:'quantity_format'};
 const amount=/^(?:[1-9]\d*)$/.test(match[1])?Number(match[1]):(/^(?:0|[1-9]\d*)$/.test(match[1])?Number(match[1]):parseChineseInteger(match[1]));
 const min=cfg.min_quantity??1,max=cfg.max_quantity??99;
 if(!Number.isInteger(amount)||amount<min||amount>max)return {status:'incorrect',reason:'quantity_range',amount};
 return {status:'correct',reason:'accepted_quantity',amount,unit:'斤',item:match[2]||null};
}

function validatePricePerUnit(input){
 const value=normalize(input.answer);
 if(!value)return {status:'incorrect',reason:'empty'};
 const match=value.match(/^(?:苹果)?(\d+(?:\.\d+)?|[零一二两三四五六七八九十百]+)(?:块钱|块|元)(?:([零一二三四五六七八九])毛|([零一二三四五六七八九]))?(?:一斤|每斤)$/u);
 if(!match)return {status:'incorrect',reason:'price_format'};
 const amount=parsePriceNumber(match[1],match[2]||match[3]||'');
 if(!Number.isFinite(amount)||amount<=0)return {status:'incorrect',reason:'price_amount'};
 return {status:'correct',reason:'valid_price',amount};
}

root.MandarinSemanticValidator=Object.freeze({normalize,validateSemanticSlot,validateLocationResponse,validateNameResponse,validatePricePerUnit,validateQuantityResponse});
})(typeof globalThis!=='undefined'?globalThis:this);
