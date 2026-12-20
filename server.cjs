const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const port = Number(process.env.PORT || 8072);
let savedTypes={};
try {for(const f of JSON.parse(fs.readFileSync(path.join(root,'mirror-report.json'),'utf8')).files)savedTypes[path.resolve(root,f.file)]=f.type;}catch{}
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.pdf':'application/pdf','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 let file;
 try {file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));} catch {res.writeHead(400).end();return;}
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.stat(file,(err,stat)=>{
  if(!err&&stat.isDirectory())file=path.join(file,'index.html');
  fs.stat(file,(err,stat)=>{
   if(err||!stat.isFile()){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end('Файл отсутствует в локальной копии');return;}
   res.writeHead(200,{'Content-Type':savedTypes[file]||types[path.extname(file).toLowerCase()]||'application/octet-stream','Content-Length':stat.size});fs.createReadStream(file).pipe(res);
  });
 });
});
server.listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port+' (Ctrl+C to stop)'));
server.on('error',e=>{console.error(e.message);process.exitCode=1;});
