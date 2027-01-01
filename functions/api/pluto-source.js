// Resolve the public directory redirect only. Video and region checks stay with Pluto.
export async function onRequestGet({request}){
  const id=new URL(request.url).searchParams.get('id') || '';
  const reply=(status,data)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
  if(!/^[a-f0-9]{24}$/.test(id))return reply(400,{error:'invalid-id'});
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),10000);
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
    const playlist=await fetch(target.href,{redirect:'manual',signal:controller.signal});
    const status=playlist.status,cors=playlist.headers.get('access-control-allow-origin');
    if(!playlist.ok){
      const msg=(await playlist.text()).slice(0,1500);
      const categories=msg.match(/(missing|invalid|signature|expired|jwt|session|country|geographic|region|client|token|parameter|device|request|user.agent|ip.address|channel|not.available|blocked|not.allowed|forbidden|geo|origin|referer|malformed|bad request|unauthorized|server|timestamp|not found|header|encoding|not supported)/gi);
      return reply(200,{status,cors,categories,type:playlist.headers.get('content-type')});
    }
    const body=await playlist.text();
    const variants=body.split(/\r?\n/).filter(s=>s&&!s.startsWith('#'));
    const info=lines=>[...new Set(lines.map(line=>new URL(line,target).hostname))];
    const details={status,cors,hls:body.startsWith('#EXTM3U'),hosts:info(variants)};
    if(details.hls && variants.length){
      const variant=new URL(variants[0],target);
      if(variant.origin===target.origin){
        const r=await fetch(variant.href,{redirect:'manual',signal:controller.signal});
        details.variant=[r.status,r.headers.get('access-control-allow-origin')];
        if(r.ok)details.media=info((await r.text()).split(/\r?\n/).filter(s=>s&&!s.startsWith('#')));
      }
    }
    return reply(200,details);
  }catch{
    return reply(502,{error:'unavailable'});
  }finally{clearTimeout(timer)}
}
