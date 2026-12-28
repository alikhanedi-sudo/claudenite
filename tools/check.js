// Fast checks with no AI: every script parses, and every file index.html asks for exists.
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..');let bad=0;const fail=m=>{console.log(m);bad++};
for(const f of fs.readdirSync(R+'/js'))try{new vm.Script(fs.readFileSync(R+'/js/'+f,'utf8'),{filename:'js/'+f})}catch(e){fail(f+': '+e.message)}
const html=fs.readFileSync(R+'/index.html','utf8');
for(const[,u]of html.matchAll(/(?:src|href)="((?:js|css|img)\/[^"]+)"/g))if(!fs.existsSync(R+'/'+u))fail('missing '+u);
for(const f of fs.readdirSync(R+'/js'))if(!html.includes('js/'+f+'"'))console.log('note: not loaded by index.html: '+f);
console.log(bad?bad+' problem(s)':'ok');process.exit(bad?1:0);
