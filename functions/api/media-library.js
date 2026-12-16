export async function onRequestGet({env}) {
 const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"};
 const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
 if(!env.GOOGLE_DRIVE_API_KEY)return reply({error:"missing_configuration"},503);
 try {
 const files=[];let token;
 do {
 const url=new URL("https://www.googleapis.com/drive/v3/files");
 url.search=new URLSearchParams({q:"'1uEqzF8fr0YSUIY8rMIt8e1E7gpJNB41h' in parents and trashed = false",fields:"nextPageToken,files(id,name,mimeType)",pageSize:"1000",key:env.GOOGLE_DRIVE_API_KEY,...(token?{pageToken:token}:{})});
 const res=await fetch(url);
 if(!res.ok)return reply({error:"drive_request_failed",upstreamStatus:res.status},502);
 const data=await res.json();files.push(...(data.files||[]));token=data.nextPageToken;
 }while(token);
 const sections={movies:[],"umm-kulthum":[]};
 for(const f of files){if(!/^(audio|video)\//.test(f.mimeType))continue;const song=f.mimeType.startsWith("audio/")||/أم كلثوم|ام كلثوم|umm kulthum|om kalthoum/i.test(f.name);sections[song?"umm-kulthum":"movies"].push({id:f.id,name:f.name,mimeType:f.mimeType});}
 return reply({sections});
 }catch{return reply({error:"drive_unavailable"},502);}
}
