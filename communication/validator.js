(function(root){'use strict';
function normalize(x){return String(x||'').normalize('NFKC').replace(/[。！？!?，,、；;：:]/g,'').replace(/\s/g,'').toLowerCase()}
const measurePrefix=/^(?:一|两|二|三|四|五|六|七|八|九|十|几)(?:杯|瓶|碗|个|份|盒|罐|听|壶|盘|块|根|片|只|颗|袋|包)/u;
function stripMeasurePrefix(value){return value.replace(measurePrefix,'')}
function validateSemanticSlot(input){
 const d=input.drill||{},v=normalize(input.answer),cfg=d.validation||{};
 if(!v)return {status:'incorrect',reason:'empty'};
 const p=normalize(cfg.prefix||'');
 if(!p||!v.startsWith(p))return {status:'incorrect',reason:'prefix'};
 const suffix=v.slice(p.length),max=cfg.max_suffix_chars||8;
 if(!suffix||Array.from(suffix).length>max||!/^[\p{Script=Han}]+$/u.test(suffix))return {status:'incorrect',reason:'slot_format'};
 const candidate=stripMeasurePrefix(suffix);
 if(!candidate)return {status:'incorrect',reason:'slot_format'};
 const cats=(input.categories&&input.categories.categories)||[];
 const matches=cats.filter(c=>(c.terms||[]).some(t=>[t.hanzi,...(t.aliases||[])].some(a=>normalize(a)===candidate)));
 if(!matches.length)return {status:'needs_review',reason:'unknown_term',candidate};
 if(matches.length>1)return {status:'needs_review',reason:'category_conflict',candidate};
 const m=matches[0];
 if(m.id===cfg.category_id&&m.status!=='review_required')return {status:'correct',reason:'accepted_category',candidate};
 if(m.status==='review_required')return {status:'needs_review',reason:'ambiguous_category',candidate};
 return {status:'incorrect',reason:'wrong_category',candidate};
}
root.MandarinSemanticValidator=Object.freeze({normalize,validateSemanticSlot});
})(typeof globalThis!=='undefined'?globalThis:this);
