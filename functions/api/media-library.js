const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"};
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
const valid=files=>Array.isArray(files)?files.filter(f=>f&&typeof f.name==="string"&&typeof f.id==="string"&&/^[A-Za-z0-9_-]+$/.test(f.id)&&/^(audio|video)\//.test(f.mimeType)):[];
// Deduplicate all media by Drive identity and actual file contents.
// Prefer the original filename over a Drive-generated copy, regardless of page order.
const uniqueIds=files=>[...new Map(files.map(f=>[f.id,f])).values()];
const copyName=name=>/^(?:نسخة من\s+|copy of\s+)/i.test(name.trim());
const uniqueMedia=files=>{
 const seen=new Map(),out=[];
 for(const f of uniqueIds(files)){
  const hash=typeof f.md5Checksum==="string"&&/^[a-f0-9]{32}$/i.test(f.md5Checksum)?f.md5Checksum.toLowerCase():null;
  if(!hash){out.push(f);continue;}
  if(!seen.has(hash)){seen.set(hash,out.length);out.push(f);continue;}
  const i=seen.get(hash);
  if(copyName(out[i].name)&&!copyName(f.name))out[i]=f;
 }
 return out;
};
const publicFile=({id,name,mimeType})=>({id,name,mimeType});
const classify=files=>{
 const sections={movies:[],"umm-kulthum":[]};
 for(const f of uniqueMedia(valid(files))){
  const song=f.mimeType.startsWith("audio/")||/أم كلثوم|ام كلثوم|umm kulthum|om kalthoum/i.test(f.name);
  sections[song?"umm-kulthum":"movies"].push(f);
 }
 sections.movies=sections.movies.map(publicFile);
 sections['umm-kulthum']=sections['umm-kulthum'].map(publicFile);
 return sections;
};
async function savedIndex({env,request},reason,status,upstreamStatus){
 try {
  const url=new URL("/media-library.json",request.url);
  const response=await env.ASSETS.fetch(new Request(url));
  if(!response.ok)throw Error("snapshot");
  const cfg=await response.json();
  if(!Array.isArray(cfg.savedSections?.movies)||!Array.isArray(cfg.savedSections?.["umm-kulthum"]))throw Error("snapshot");
  const sections={movies:uniqueMedia(valid(cfg.savedSections.movies)).map(publicFile),"umm-kulthum":uniqueMedia(valid(cfg.savedSections["umm-kulthum"])).map(publicFile)};
  if(!sections.movies.length&&!sections["umm-kulthum"].length)throw Error("empty snapshot");
  return reply({sections,source:"saved",reason,...(upstreamStatus?{upstreamStatus}:{})});
 }catch{return reply({error:reason,...(upstreamStatus?{upstreamStatus}:{})},status);}
}
export async function onRequestGet(context) {
 const {env}=context;
 if(!env.GOOGLE_DRIVE_API_KEY)return savedIndex(context,"missing_configuration",503);
 try {
  const files=[],seenTokens=new Set();let token;
  do {
   const url=new URL("https://www.googleapis.com/drive/v3/files");
   url.search=new URLSearchParams({q:"'1uEqzF8fr0YSUIY8rMIt8e1E7gpJNB41h' in parents and trashed = false",fields:"nextPageToken,incompleteSearch,files(id,name,mimeType,md5Checksum)",pageSize:"1000",supportsAllDrives:"true",includeItemsFromAllDrives:"true",key:env.GOOGLE_DRIVE_API_KEY,...(token?{pageToken:token}:{})});
   const res=await fetch(url);
   if(!res.ok)return savedIndex(context,"drive_request_failed",502,res.status);
   const data=await res.json();
   if(data.incompleteSearch||!Array.isArray(data.files))return savedIndex(context,"drive_incomplete",502);
   files.push(...data.files);token=data.nextPageToken;
   if(token&&seenTokens.has(token))return savedIndex(context,"drive_incomplete",502);
   if(token)seenTokens.add(token);
  }while(token);
  return reply({sections:classify(files),source:"live"});
 }catch{return savedIndex(context,"drive_unavailable",502);}
}
