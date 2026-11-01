import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {parseEnv} from 'node:util';
const files=execFileSync('git',['ls-files'],{encoding:'utf8'}).trim().split('\n');
const suspect=[];
const pattern=/(?:APP_USR-[\w-]{20,}|TEST-[\w-]{30,}|-----BEGIN (?:RSA |OPENSSH )?PRIVATE KEY-----|postgres(?:ql)?:\/\/[^\s:@]+:([^\s@]+)@)/g;
for(const file of files){if(!/\.(?:js|jsx|json|md|sql|yml|example)$/.test(file))continue;const content=await readFile(file,'utf8');for(const [index,line] of content.split('\n').entries()){pattern.lastIndex=0;if(pattern.test(line))suspect.push({file,line:index+1,kind:'credential-pattern; verify placeholder versus secret'});}}
const environment={};
for(const file of ['backend/.env','frontend/.env']){try{const values=parseEnv(await readFile(file,'utf8'));environment[file]=Object.fromEntries(Object.entries(values).map(([key,value])=>[key,/^(NODE_ENV|PAYMENT_PROVIDER|SHIPPING_PROVIDER|STORAGE_PROVIDER|EMAIL_PROVIDER|DB_SSL|TRUST_PROXY)$/.test(key)?value:!value?'empty':/CHANGE_ME|seudominio|your[_-]|placeholder/i.test(value)?'placeholder':'present (value redacted)']));}catch{environment[file]='absent';}}
const lock=JSON.parse(await readFile('package-lock.json','utf8'));
const versions=Object.fromEntries(['react','react-dom','react-router-dom','vite','vitest','express','pg','zod','helmet','cors','express-rate-limit','eslint'].map(name=>[name,lock.packages['node_modules/'+name]?.version]));
const report={trackedFiles:files.length,groups:Object.fromEntries(['frontend/','backend/','database/','docs/'].map(prefix=>[prefix,files.filter(file=>file.startsWith(prefix)).length])),versions,environment,credentialPatternMatches:suspect,files};
await writeFile('docs/audit-2026-09-08/inventory.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,files:undefined},null,2));
