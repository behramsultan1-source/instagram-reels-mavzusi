const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,mode,a,b,s='1',port='8100']=process.argv;
(async()=>{const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html'}[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(+port);
const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${port}/index.html?s=${s}`);await p.waitForFunction('window.ready',null,{timeout:40000});
const ts=mode=='t'?a.split(',').map(Number):null;fs.mkdirSync('f',{recursive:true});fs.mkdirSync('test',{recursive:true});
const L=ts||[];if(!ts)for(let i=+a;i<912;i+=+b)L.push(i);
for(const i of L){const o=ts?`test/${i}.jpg`:`f/${String(i).padStart(4,'0')}.jpg`;if(!ts&&fs.existsSync(o))continue;const t0=Date.now();await p.evaluate(t=>frame(t),ts?i:i/24);await p.screenshot({path:o+'.tmp',type:'jpeg',quality:96});fs.renameSync(o+'.tmp',o);if(ts)console.log(i,Date.now()-t0,'ms')}
await br.close();srv.close()})()
