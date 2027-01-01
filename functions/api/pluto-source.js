// Resolve the public directory redirect only. Video and region checks stay with Pluto.
export async function onRequestGet({request}){
  const id=new URL(request.url).searchParams.get('id') || '';
  const reply=(status,data)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
  if(!/^[a-f0-9]{24}$/.test(id))return reply(400,{error:'invalid-id'});
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),5000);
  try{
    const res=await fetch('https://jmp2.uk/plu-'+id+'.m3u8',{
      redirect:'manual',signal:controller.signal
    });
    const location=res.headers.get('location');
    await res.body?.cancel();
    if(![301,302,303,307,308].includes(res.status)||!location){
      return reply(502,{error:'no-redirect',status:res.status});
    }
    const target=new URL(location);
    if(target.protocol!=='https:'||target.port||target.username||target.password||
       !target.hostname.endsWith('.pluto.tv')||!target.pathname.includes('/'+id+'/')||
       !target.pathname.endsWith('.m3u8')){
      return reply(502,{error:'unsupported-destination'});
    }
    return reply(200,{url:target.href});
  }catch{
    return reply(502,{error:'unavailable'});
  }finally{clearTimeout(timer)}
}
