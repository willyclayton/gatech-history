// The queue at a signal, as people.js PLACE works it out (a port of the shader, kept in step by
// hand): random routes, lights and stop signs (a phase of 1), every quarter second. Reports
// vehicles of a lane within 6 m of each other (over), stop lines crossed while the lamp is red
// (reds: the eased place against the lamp's own times, furniture.js), moves backwards (back), jumps
// forward (jump) and the hardest braking or pulling away (acc, m/s2).
// Run: node tests/signal_queue.js
const C=40,CAR=7.5,EASE=1.6,G=0.5-(EASE+1)/C,fract=x=>x-Math.floor(x);
function pos(tt,L,v,phv,m,r01,sg,fz,dens=1){
  const nS=sg.length,T0=L/v,P=Math.ceil((T0+nS*C*(1-G)+2)/C)*C;
  const tau=fract(tt/P+phv)*P,H=P/Math.max(1,m),g0=fract(-phv*P/C);
  const pass=[],go=[],on=[],sl=[0,0,0,0];
  for(let i=0;i<4;i++){pass[i]=-i*H;go[i]=pass[i];on[i]=i==0||(tau+i*H<P&&0.002+fract(r01+i*0.618034)*0.446<=0.45*dens);}
  let d=-1,prevS=0,ease=0,brake=0;
  for(let k=0;k<nS;k++){const run=(sg[k]-prevS)/v;
    for(let i=3;i>=0;i--){if(!on[i])continue;const was=pass[i],arr=was+run;let q=0,ahead=-1e9;
      for(let j=i+1;j<4;j++)if(on[j]&&pass[j]>arr-2.5){q=sl[j]+1;ahead=go[j];break;}
      const ph=fract(arr/C+g0+fz[k]),sign=fz[k]>0.999,slot=q*CAR;
      let st=sign?Math.max(arr+2,ahead+1.6):Math.max(ph<G?arr:arr+(1-ph)*C,ahead+1.6);
      const p2=fract((st+slot/v)/C+g0+fz[k]);
      if(!sign&&p2>=G&&p2<0.9999)st=Math.max(st+(1-p2)*C,ahead+1.6);
      sl[i]=q;go[i]=st;pass[i]=st+slot/v;
      if(i==0){
        if(d<0&&tau<pass[0])d=tau<st?Math.min(prevS+(tau-was)*v,sg[k]-slot):sg[k]-slot+(tau-st)*v;
        const ta=arr-slot/v,e0=Math.max(0,EASE-Math.abs(tau-ta)),e1=Math.max(0,EASE-Math.abs(tau-st));
        ease+=(e1*e1-e0*e0)*v/(4*EASE);
        if(st-ta>0.3&&tau>ta-EASE&&tau<st-EASE*0.5)brake=1;
      }
    }prevS=sg[k];}
  if(d<0)d=prevS+(tau-pass[0])*v;
  d+=ease;
  return {d,done:d>=L,P,tau,brake};
}
let rng=1;const rnd=()=>(rng=(rng*16807)%2147483647)/2147483647;
let over=0,pairs=0,reds=0,crossed=0,back=0,jump=0,vis=0,tot=0,stopped=0,braking=0,acc=0;
const DT=0.25;
for(let t=0;t<300;t++){
  const L=300+rnd()*700,v=11,nS=1+Math.floor(rnd()*4);const sg=[];let a=30;for(let k=0;k<nS;k++){a+=50+rnd()*(L-80-a)/(nS-k);sg.push(a);}
  const fz=sg.map(()=>rnd()<0.12?1:Math.floor(rnd()*64)/64);const m=Math.max(1,Math.round(L/90*1.6)),ph0=rnd(),seed=rnd();
  for(let tt=0;tt<2000;tt+=DT){
    const ds=[];
    for(let k=0;k<m;k++){const A=[(ph0+k/m)%1,m,(seed+k*0.618034)%1,sg,fz];
      const r=pos(tt,L,v,...A),r2=pos(tt+DT,L,v,...A),r3=pos(tt+2*DT,L,v,...A);
      tot++; if(r.done)continue; vis++;ds.push(r.d); braking+=r.brake;
      if(!r2.done&&r2.tau>r.tau){
        if(r2.d<r.d-1e-6)back++; if(Math.abs(r2.d-r.d)<1e-6)stopped++; if(r2.d-r.d>v*DT+1e-3)jump++;
        // a stop line crossed: the lamp then (green from EASE before the way opens, amber to its end)
        sg.forEach((s,i)=>{ if(fz[i]<0.999&&r.d<=s+0.01&&r2.d>s+0.01){crossed++;const f=fract((tt+DT/2)/C+fz[i]); if(!(f>=1-EASE/C-DT/C||f<G+DT/C))reds++;} });
        if(!r3.done&&r3.tau>r2.tau&&r2.d-r.d<=v*DT+1e-3&&r3.d-r2.d<=v*DT+1e-3&&r3.d>=r2.d)acc=Math.max(acc,Math.abs(r3.d-2*r2.d+r.d)/DT/DT);
      }
    }
    ds.sort((x,y)=>x-y);for(let i=1;i<ds.length;i++){pairs++;if(ds[i]-ds[i-1]<6){over++; if(over<4)console.log('over',t,tt,ds.map(x=>x.toFixed(1)).join(' '),'sg',sg.map(x=>x.toFixed(0)).join(','),'L',L.toFixed(0),'m',m);}}
  }
}
console.log({over,pairs,crossed,reds,back,jump,acc:+acc.toFixed(2),vis:+(vis/tot).toFixed(3),stopped:+(stopped/vis).toFixed(3),braking:+(braking/vis).toFixed(3)});
