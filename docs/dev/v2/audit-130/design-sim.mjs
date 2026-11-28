// Audit 1.2.130 (design): Monte Carlo of the incident, the trap and the vote. Read-only model of the handbooks' rules,
// not the module's code. Run: node docs/dev/v2/audit-130/design-sim.mjs
const d=n=>1+Math.floor(Math.random()*n);
function roll(mod,adv=0){const h=d(12),x=d(12);let t=h+x+mod;if(adv>0)t+=d(6);if(adv<0)t-=d(6);return{t,crit:h===x,hope:h>x,desp:x>h};}
const hit=(r,dc)=>r.crit||r.t>=dc;
function direct({vt=1,kt=2,tier=2,vWeapon=false,kBody=2,kLeg=1,vBody=1,N=200000}={}){
 const c={died:0,survived:0,rr:0,turns:0};
 for(let i=0;i<N;i++){let o;do{o=roll(kt)}while(!hit(o,8));
  const despOpen=o.desp&&!o.crit; let hp=4,san=despOpen?0:6,rrOK=!despOpen,sd=false,surv=false,stop=false,t=0,out=null;
  const sdDC=18+(kBody>=1),svDC=18+(kLeg>=1),rrDC=15+(kBody>=1),atk=15+(vBody>=1);
  const pay=n=>{while(n-->0){if(san>0)san--;else hp--;}};
  const vadv=()=> (vWeapon?1:0)-(san<=0?1:0);
  while(!out){t++; if(t>1&&!stop)pay(1); if(hp<=0&&san<=0){out='died';break;}
   if(!sd){const r=roll(vt,vadv());if(hit(r,sdDC)&&(r.hope||r.crit||rrOK)){sd=true;surv=r.hope||r.crit;if(r.crit){stop=true;out=rrOK?'rr':'survived';break;}}else if(r.desp&&!hit(r,sdDC))pay(1);}
   else if(rrOK){pay(1);const r=roll(vt,vadv());if(hit(r,rrDC)){out='rr';break;}else if(r.desp)pay(1);}
   else if(surv){pay(1);const r=roll(vt,-(san<=0));if(hit(r,svDC)){out='survived';break;}else pay(1);}
   if(hp<=0&&san<=0){out='died';break;}
   const r=roll(kt); if(hp<=2){if(hit(r,5*hp)){out='died';break;}} else if(hit(r,atk)){hp=Math.max(0,hp-(r.crit?1+tier:1+Math.ceil(tier/2)));}
   if(hp<=0&&san<=0){out='died';break;} if(t>40)out='died';}
  c[out]++; c.turns+=t;}
 return `died ${(c.died/N*100).toFixed(1)}% | Survive ${(c.survived/N*100).toFixed(1)}% | Role Reversal ${(c.rr/N*100).toFixed(1)}% | rounds ${(c.turns/N).toFixed(2)}`;}
console.log('A default (victim +1, killer +2, T2 weapon):',direct());
console.log('B victim armed:',direct({vWeapon:true}));
console.log('C weak killer (0), victim +2:',direct({kt:0,kBody:0,kLeg:0,vt:2}));
console.log('D killer T3 weapon:',direct({tier:3}));
// vote: N voters, one killer votes decoy; innocents vote killer with p else spread over k-1 other suspects; absentees a
function vote(N,p,k,abs=0,R=100000){let maj=0,plur=0;for(let r=0;r<R;r++){const v=new Array(k).fill(0);v[1]++;for(let i=0;i<N-1-abs;i++){if(Math.random()<p)v[0]++;else v[1+Math.floor(Math.random()*(k-1))]++;}
 if(v[0]>Math.floor(N/2))maj++; if(v[0]>Math.max(...v.slice(1)))plur++;}
 return `maj ${(maj/R*100).toFixed(0)}% / plur ${(plur/R*100).toFixed(0)}%`;}
for(const p of [0.4,0.5,0.6,0.7]) console.log(`15 ballots, 3 suspects, p=${p}:`,vote(15,p,3),' | 2 absent:',vote(15,p,3,2));
for(const p of [0.4,0.5,0.6]) console.log(`8 ballots, 3 suspects, p=${p}:`,vote(8,p,3));
// trap sim
function trap({vt=1,N=100000,noticeTrait=1}={}){let r={noticed:0,died:0,survived:0};
 for(let i=0;i<N;i++){const o=roll(noticeTrait); if(hit(o,20)){r.noticed++;continue;}
  let hp=4,san=6,sd=false,drainStop=false,turn=0,out=null;
  const pay=n=>{while(n-->0){if(san>0)san--;else hp--;}};
  while(!out){turn++; if(turn>1&&!drainStop)pay(2); if(hp<=0&&san<=0){out='died';break;}
   if(!sd){const x=roll(vt,1);if(hit(x,18)&&(x.hope||x.crit)){sd=true;if(x.crit){out='survived';break;}} else if(x.desp&&!hit(x,18))pay(1);}
   else{pay(1);const x=roll(vt,1);if(hit(x,18)){out='survived';break;} else pay(1);}
   if(hp<=0&&san<=0){out='died';break;}}
  r[out]++;}
 return Object.fromEntries(Object.entries(r).map(([k,v])=>[k,(v/N*100).toFixed(1)+'%']));}

console.log('trap, victim +1 (notice Eye/Head +1):',trap()); console.log('trap, victim +2:',trap({vt:2,noticeTrait:2})); console.log('trap, victim 0:',trap({vt:0,noticeTrait:0}));
