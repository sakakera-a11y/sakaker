const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"};
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
const valid=files=>Array.isArray(files)?files.filter(f=>f&&typeof f.name==="string"&&typeof f.id==="string"&&/^[A-Za-z0-9_-]+$/.test(f.id)&&/^(audio|video)\//.test(f.mimeType)):[];
const classify=files=>{
 const sections={movies:[],"umm-kulthum":[]};
 for(const f of valid(files)){
  const song=f.mimeType.startsWith("audio/")||/أم كلثوم|ام كلثوم|umm kulthum|om kalthoum/i.test(f.name);
  sections[song?"umm-kulthum":"movies"].push({id:f.id,name:f.name,mimeType:f.mimeType});
 }
 return sections;
};
async function savedIndex({env,request},reason,status,upstreamStatus){
 try {
  const url=new URL("/media-library.json",request.url);
  const response=await env.ASSETS.fetch(new Request(url));
  if(!response.ok)throw Error("snapshot");
  const cfg=await response.json();
  if(!Array.isArray(cfg.savedSections?.movies)||!Array.isArray(cfg.savedSections?.["umm-kulthum"]))throw Error("snapshot");
  const sections={movies:valid(cfg.savedSections.movies),"umm-kulthum":valid(cfg.savedSections["umm-kulthum"])};
  if(!sections.movies.length&&!sections["umm-kulthum"].length)throw Error("empty snapshot");
  return reply({sections,source:"saved",reason,...(upstreamStatus?{upstreamStatus}:{})});
 }catch{return reply({error:reason,...(upstreamStatus?{upstreamStatus}:{})},status);}
}
export async function onRequestGet(context) {
 const {env}=context;
 if(!env.GOOGLE_DRIVE_API_KEY)return savedIndex(context,"missing_configuration",503);
 try {
  const files=[];let token;
  do {
   const url=new URL("https://www.googleapis.com/drive/v3/files");
   url.search=new URLSearchParams({q:"'1uEqzF8fr0YSUIY8rMIt8e1E7gpJNB41h' in parents and trashed = false",fields:"nextPageToken,files(id,name,mimeType)",pageSize:"1000",key:env.GOOGLE_DRIVE_API_KEY,...(token?{pageToken:token}:{})});
   const res=await fetch(url);
   if(!res.ok)return savedIndex(context,"drive_request_failed",502,res.status);
   const data=await res.json();files.push(...(data.files||[]));token=data.nextPageToken;
  }while(token);
  return reply({sections:classify(files),source:"live"});
 }catch{return savedIndex(context,"drive_unavailable",502);}
}
