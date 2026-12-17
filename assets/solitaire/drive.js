/* Drive appDataFolder: only game data, separate in-memory Google sign-in. */
(function(root){
'use strict';
const FILE='sakaker-solitaire-v1.json';
let authInfo=null,token=null,account='',expires=0,initializing=null;
async function prepare(){
 if(initializing)return initializing;
 initializing=(async()=>{
  const [appSDK,sdk]=await Promise.all([import('https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js')]);
  // Public client-side Firebase configuration already used by Sakaker.
  const app=appSDK.initializeApp({apiKey:'AIzaSyCZw747d_KJa85KTDSOVI8EeX_J9Grpqrk',authDomain:'sakaker-9247f.firebaseapp.com',projectId:'sakaker-9247f',appId:'1:689588937441:web:4d17a1d02e72189bbfcda0'},'sakaker-solitaire-drive');
  const auth=sdk.initializeAuth(app,{persistence:sdk.inMemoryPersistence,popupRedirectResolver:sdk.browserPopupRedirectResolver});
  return {auth,sdk};
 })().catch(err=>{initializing=null;throw err});
 return initializing;
}
async function connect(){
 if(token&&Date.now()<expires)return account;
 token=null;account='';
 authInfo=await prepare();
 const {auth,sdk}=authInfo;
 const provider=new sdk.GoogleAuthProvider();
 provider.addScope('https://www.googleapis.com/auth/drive.appdata');
 provider.setCustomParameters({prompt:'select_account'});
 const result=await sdk.signInWithPopup(auth,provider);
 const credential=sdk.GoogleAuthProvider.credentialFromResult(result);
 if(!credential?.accessToken)throw new Error('Google access token unavailable');
 token=credential.accessToken;account=result.user.email||result.user.displayName||'Google';expires=Date.now()+45*60*1000;
 return account;
}
async function disconnect(){
 token=null;account='';expires=0;
 if(authInfo)await authInfo.sdk.signOut(authInfo.auth);
}
async function request(url,options={}){
 if(!token||Date.now()>=expires)throw new Error('Google Drive session expired');
 const response=await fetch(url,{...options,headers:{...options.headers,Authorization:'Bearer '+token}});
 if(response.status===401){token=null;account='';expires=0;throw new Error('Google Drive session expired')}
 if(!response.ok)throw new Error('Google Drive HTTP '+response.status);
 return response.json();
}
const base='https://www.googleapis.com/drive/v3/files',upload='https://www.googleapis.com/upload/drive/v3/files';
async function find(){
 const params=new URLSearchParams({spaces:'appDataFolder',q:"name = '"+FILE+"' and trashed = false",fields:'files(id,modifiedTime),nextPageToken',orderBy:'modifiedTime desc',pageSize:'10'});
 const result=await request(base+'?'+params);
 if(result.nextPageToken&&!result.files?.length)throw new Error('Google Drive list incomplete');
 return result.files?.[0]?.id||null;
}
async function save(state,confirmReplace=()=>true){
 const id=await find(),data=JSON.stringify(state);
 if(id){if(!confirmReplace())return false;await request(upload+'/'+encodeURIComponent(id)+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body:data})}
 else{
 const boundary='sakaker_'+crypto.randomUUID();
 const meta=JSON.stringify({name:FILE,mimeType:'application/json',parents:['appDataFolder']});
 const body='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+meta+'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n'+data+'\r\n--'+boundary+'--';
 await request(upload+'?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body});
 }
 return true;
}
async function load(){const id=await find();return id?request(base+'/'+encodeURIComponent(id)+'?alt=media'):null}
root.SakSolitaireDrive={prepare,connect,disconnect,save,load,account:()=>account};
})(globalThis);
