/* Original Klondike rules engine for Sakaker. Cards are integers 0..51. */
(function(root){
'use strict';
const rank=c=>c%13+1, suit=c=>Math.floor(c/13), red=c=>suit(c)===1||suit(c)===2;
const copy=x=>JSON.parse(JSON.stringify(x));
function deal(draw=1,random=Math.random){
 const deck=Array.from({length:52},(_,i)=>i);
 for(let i=51;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 const columns=Array.from({length:7},(_,i)=>Array.from({length:i+1},(_,j)=>({c:deck.pop(),up:j===i})));
 return {version:1,draw:draw===3?3:1,stock:deck,waste:[],foundations:[[],[],[],[]],columns,moves:0,seconds:0};
}
function validate(s){
 try{
 if(!s||s.version!==1||![1,3].includes(s.draw)||!Number.isSafeInteger(s.moves)||s.moves<0||!Number.isSafeInteger(s.seconds)||s.seconds<0)return false;
 if(!Array.isArray(s.stock)||!Array.isArray(s.waste)||!Array.isArray(s.foundations)||s.foundations.length!==4||!Array.isArray(s.columns)||s.columns.length!==7)return false;
 let all=[...s.stock,...s.waste];
 for(let i=0;i<4;i++){const f=s.foundations[i];if(!Array.isArray(f)||!f.every((c,j)=>suit(c)===i&&rank(c)===j+1))return false;all.push(...f)}
 for(const col of s.columns){if(!Array.isArray(col)||col.length>52||(col.length&&!col.at(-1).up))return false;
 let face=false,prev=null;for(const item of col){if(!item||typeof item.up!=='boolean')return false;if(face&&!item.up)return false;if(face&&(rank(prev)!==rank(item.c)+1||red(prev)===red(item.c)))return false;face=face||item.up;prev=item.c;all.push(item.c)}}
 return all.length===52&&new Set(all).size===52&&all.every(c=>Number.isInteger(c)&&c>=0&&c<52);
 }catch{return false}
}
function source(s,from){
 if(from?.kind==='waste'&&s.waste.length)return [s.waste.at(-1)];
 if(from?.kind==='foundation'&&s.foundations[from.i]?.length)return [s.foundations[from.i].at(-1)];
 if(from?.kind==='column'&&Number.isInteger(from.j)&&from.j>=0&&s.columns[from.i]?.[from.j]?.up)return s.columns[from.i].slice(from.j).map(x=>x.c);
 return [];
}
function legal(s,from,to){
 const cards=source(s,from);if(!cards.length||!to)return false;
 if(from.kind===to.kind&&from.i===to.i)return false;
 const first=cards[0];
 if(to.kind==='foundation')return cards.length===1&&suit(first)===to.i&&rank(first)===s.foundations[to.i].length+1;
 if(to.kind==='column'){
  const col=s.columns[to.i];if(!col)return false;
  return col.length?col.at(-1).up&&rank(col.at(-1).c)===rank(first)+1&&red(col.at(-1).c)!==red(first):rank(first)===13;
 }
 return false;
}
function move(s,from,to){
 if(!legal(s,from,to))return false;
 const cards=source(s,from);
 if(from.kind==='waste')s.waste.pop();
 else if(from.kind==='foundation')s.foundations[from.i].pop();
 else {const col=s.columns[from.i];col.splice(from.j);if(col.length)col.at(-1).up=true}
 if(to.kind==='foundation')s.foundations[to.i].push(...cards);
 else s.columns[to.i].push(...cards.map(c=>({c,up:true})));
 s.moves++;return true;
}
function draw(s){
 if(s.stock.length){for(let i=0;i<s.draw&&s.stock.length;i++)s.waste.push(s.stock.pop())}
 else if(s.waste.length){s.stock=s.waste.reverse();s.waste=[]}
 else return false;
 s.moves++;return true;
}
function hint(s){
 const sources=[];if(s.waste.length)sources.push({kind:'waste'});
 s.columns.forEach((col,i)=>col.forEach((card,j)=>{if(card.up)sources.push({kind:'column',i,j})}));
 for(const from of sources)for(let i=0;i<4;i++){const to={kind:'foundation',i};if(legal(s,from,to))return {from,to}}
 for(const from of sources)for(let i=0;i<7;i++){const to={kind:'column',i};if(legal(s,from,to)&&!(from.kind==='column'&&from.j===0&&!s.columns[i].length))return {from,to}}
 return s.stock.length||s.waste.length?{draw:true}:null;
}
const won=s=>s.foundations.every(f=>f.length===13);
root.SakSolitaire={rank,suit,red,copy,deal,validate,source,legal,move,draw,hint,won};
})(globalThis);
