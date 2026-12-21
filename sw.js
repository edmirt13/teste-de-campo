const id='be849d25811b03b7',shell='p999-page-'+id,game='p999-test-'+id
const page=['index.html','app.webmanifest','icone192.png','icone512.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(shell)
 for(const p of page)await c.add(new Request(new URL(p,self.registration.scope),{cache:'reload'}))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('p999-page-')&&k!==shell)await caches.delete(k)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 const file=req.url.slice(self.registration.scope.length).split(/[?#]/)[0]||'index.html'
 if(file.endsWith('.bin'))return
 e.respondWith((async()=>{
 if(page.includes(file))return (await caches.open(shell)).match(file)
 const res=await (await caches.open(game)).match(file)
 if(!res)return fetch(req)

 const range=req.headers.get('Range')
 if(!range)return res
 const m=/^bytes=(\d*)-(\d*)$/.exec(range)
 if(!m)return res
 const blob=await res.blob(),n=blob.size,start=m[1]?Number(m[1]):Math.max(0,n-Number(m[2])),end=m[1]&&m[2]?Math.min(n-1,Number(m[2])):n-1
 if(start>end||start>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}})
 return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Range':'bytes '+start+'-'+end+'/'+n,'Content-Length':String(end-start+1),'Content-Type':blob.type,'Accept-Ranges':'bytes'}})
 })())
})
