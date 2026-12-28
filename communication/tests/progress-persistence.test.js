'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require.resolve('../engine.js'),'utf8');

// Current contract: unrecognized or newer progress is preserved, never overwritten.
assert.match(source,/const parsed=JSON\.parse\(raw\)/,'stored progress must be parsed before use');
assert.match(source,/if\(!parsed\|\|typeof parsed!=='object'\|\|Array\.isArray\(parsed\)\)\{progressWritable=false/,
  'malformed/non-object progress must block overwriting the original data');
assert.match(source,/Number\(progress\._schema_version\|\|1\)>2\)\{progressWritable=false/,
  'progress from a newer app version must not be overwritten');
assert.match(source,/catch\(e\)\{progressWritable=false/,'unreadable progress must block unsafe writes');
assert.match(source,/if\(!progressWritable\)\{[^}]*return false\}/,'save must refuse when progress is protected');

const completion=source.slice(source.indexOf('if(S.turn>=c.turns.length)'),source.indexOf('else{persistConversationSession();play()}',source.indexOf('if(S.turn>=c.turns.length)')));
assert.ok(completion.indexOf("progress['conversation:'+c.id]=true")>=0,'conversation completion must be marked');
assert.ok(completion.indexOf('save()')>completion.indexOf("progress['conversation:'+c.id]=true"),'progress must be saved after completion is marked');
const drillSave=source.indexOf("progress['drill:'+d.id]=true");
assert.ok(drillSave>=0&&source.indexOf('save()',drillSave)>drillSave,'correct drill progress must be saved');
const beginConversation=source.slice(source.indexOf('function beginConversation(c)'),source.indexOf('function archivePendingConversation'));
assert.match(beginConversation,/S\.turn=0;S\.responses=\{\};/,'starting a conversation must reset turn and prior answers');
console.log('PASS: protected progress is not overwritten; completion and drill progress save; starting a dialog resets transient answers.');
