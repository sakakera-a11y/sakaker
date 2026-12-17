import {cleanProgress,mergeProgress} from './curriculum.js?v=20261217-multilingual';
const fileFor=id=>id==='en'?'sakaker-english-academy-v1.json':'sakaker-'+id+'-academy-v1.json';
const API='https://www.googleapis.com/drive/v3/files',UPLOAD='https://www.googleapis.com/upload/drive/v3/files';
const SCOPE='https://www.googleapis.com/auth/drive.appdata';
// Only appDataFolder is authorized; no directory listing or access to personal Drive files.
export function createDriveSync({fetcher=fetch,authorize,logout=async()=>{},clock=Date.now}={}){
 let token=null,account='',expires=0;
 function disconnectLocal(){token=null;account='';expires=0;}
 async function connect(){if(token&&clock()<expires)return account;disconnectLocal();const result=await authorize(SCOPE);if(!result?.token)throw Error('Google access token unavailable');token=result.token;account=result.name||'Google';expires=clock()+45*60*1000;return account;}
 async function disconnect(){disconnectLocal();await logout();}
 async function request(url,options={}){
  if(!token||clock()>=expires){disconnectLocal();throw Error('Drive session expired');}
  const response=await fetcher(url,{...options,headers:{...options.headers,Authorization:'Bearer '+token}});
  if(response.status===401){disconnectLocal();throw Error('Drive session expired');}
  if(!response.ok)throw Error('Google Drive HTTP '+response.status);
  if(response.status===204)return {};
  return response.json();
 }
 async function list(fileName){
  const files=[];let pageToken='';
  for(let i=0;i<10;i++){
   const params=new URLSearchParams({spaces:'appDataFolder',q:"name = '"+fileName+"' and trashed = false",fields:'files(id,modifiedTime),nextPageToken',orderBy:'modifiedTime desc',pageSize:'100'});
   if(pageToken)params.set('pageToken',pageToken);
   const result=await request(API+'?'+params);files.push(...(result.files||[]));pageToken=result.nextPageToken||'';if(!pageToken)return files;
  }
  throw Error('Drive file listing incomplete');
 }
 function parse(value,courseLevels){if(!value||value.schema!==1||typeof value.progress!=='object')throw Error('Unsupported academy backup');return cleanProgress(value.progress,courseLevels);}
 async function loadAll(files,courseLevels){
  let merged=cleanProgress({},courseLevels);
  for(const file of files){const data=await request(API+'/'+encodeURIComponent(file.id)+'?alt=media');merged=mergeProgress(merged,parse(data,courseLevels),courseLevels);}
  return merged;
 }
 async function synchronize(local,courseId='en',courseLevels){
  const fileName=fileFor(courseId);const files=await list(fileName),remote=await loadAll(files,courseLevels),merged=mergeProgress(cleanProgress(local,courseLevels),remote,courseLevels);
  const data=JSON.stringify({schema:1,progress:merged});
  if(files.length){await request(UPLOAD+'/'+encodeURIComponent(files[0].id)+'?uploadType=media&fields=id',{method:'PATCH',headers:{'Content-Type':'application/json'},body:data});}
  else{
   const boundary='sakaker_'+crypto.randomUUID();const meta=JSON.stringify({name:fileName,mimeType:'application/json',parents:['appDataFolder']});
   const body='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+meta+'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n'+data+'\r\n--'+boundary+'--';
   await request(UPLOAD+'?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body});
  }
  return merged;
 }
 return {connect,disconnect,synchronize,account:()=>token&&clock()<expires?account:''};
}
let prepared;
async function prepare(){
 if(!prepared)prepared=(async()=>{const [appSDK,sdk]=await Promise.all([import('https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js')]);const app=appSDK.initializeApp({apiKey:'AIzaSyCZw747d_KJa85KTDSOVI8EeX_J9Grpqrk',authDomain:'sakaker-9247f.firebaseapp.com',projectId:'sakaker-9247f',appId:'1:689588937441:web:4d17a1d02e72189bbfcda0'},'sakaker-academy-drive');const auth=sdk.initializeAuth(app,{persistence:sdk.inMemoryPersistence,popupRedirectResolver:sdk.browserPopupRedirectResolver});return {auth,sdk};})().catch(e=>{prepared=null;throw e;});
 return prepared;
}
export const academyDrive=createDriveSync({
 authorize:async scope=>{const {auth,sdk}=await prepare();const provider=new sdk.GoogleAuthProvider();provider.addScope(scope);provider.setCustomParameters({prompt:'select_account'});const result=await sdk.signInWithPopup(auth,provider);const credential=sdk.GoogleAuthProvider.credentialFromResult(result);return {token:credential?.accessToken,name:result.user.displayName||result.user.email||'Google'};},
 logout:async()=>{if(prepared){const {auth,sdk}=await prepared;await sdk.signOut(auth);}}
});

