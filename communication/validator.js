(function(root){'use strict';
function normalize(x){return String(x||'').normalize('NFKC').replace(/[。！？!?，,、；;：:]/g,'').replace(/\s/g,'').toLowerCase()}
function validateSemanticSlot(input){
 const d=input.drill||{},v=normalize(input.answer),cfg=d.validation||{};
 if(!v)return {status:'incorrect',reason:'empty'};
 const p=normalize(cfg.prefix||'');
 if(!p||!v.startsWith(p))return {status:'incorrect',reason:'prefix'};
 const candidate=v.slice(p.length),max=cfg.max_suffix_chars||8;
 if(!candidate||Array.from(candidate).length>max||!/^\p{Script=Han}+$/u.test(candidate))return {status:'incorrect',reason:'slot_format'};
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
