// The queue at a signal, as people.js PLACE works it out (a port of the shader, kept in step by
// hand): random routes and lights, every half second. Reports vehicles of a lane within 6 m of each
// other (over), passes on red (reds), and jumps (back). Run: node tests/signal_queue.js
const C=40,CAR=7.5,fract=x=>x-Math.floor(x);
function pos(tt,L,v,phv,m,r01,sg,fz,dens=1){
  const nS=sg.length,T0=L/v,P=Math.ceil((T0+nS*C*0.5+2)/C)*C;
  const tau=fract(tt/P+phv)*P,H=P/Math.max(1,m),g0=fract(-phv*P/C);
  const pass=[],go=[],on=[],sl=[0,0,0,0];
  for(let i=0;i<4;i++){pass[i]=-i*H;go[i]=pass[i];on[i]=i==0||(tau+i*H<P&&0.002+fract(r01+i*0.618034)*0.446<=0.45*dens);}
  let d=-1,prevS=0,red=false;
  for(let k=0;k<nS;k++){const run=(sg[k]-prevS)/v;
    for(let i=3;i>=0;i--){if(!on[i])continue;const was=pass[i],arr=was+run;let q=0,ahead=-1e9;
      for(let j=i+1;j<4;j++)if(on[j]&&pass[j]>arr-2.5){q=sl[j]+1;ahead=go[j];break;}
      const ph=fract(arr/C+g0+fz[k]);const slot=q*CAR;let st=Math.max(ph<0.5?arr:arr+(1-ph)*C,ahead+1.6);const p2=fract((st+slot/v)/C+g0+fz[k]);if(p2>=0.5&&p2<0.9999){st=Math.max(st+(1-p2)*C,ahead+1.6);}sl[i]=q;const slot2=q*CAR;
      go[i]=st;pass[i]=st+slot2/v;
      if(i==0){ const pp=fract(pass[0]/C+g0+fz[k]); if(pp>=0.5&&pp<0.9999) red=true;
        if(d<0&&tau<pass[0])d=tau<st?Math.min(prevS+(tau-was)*v,sg[k]-slot2):sg[k]-slot2+(tau-st)*v;}
    }prevS=sg[k];}
  if(d<0)d=prevS+(tau-pass[0])*v;
  return {d,done:d>=L,red,P,tau};
}
let rng=1;const rnd=()=>(rng=(rng*16807)%2147483647)/2147483647;
let over=0,pairs=0,reds=0,back=0,vis=0,tot=0,stopped=0;
for(let t=0;t<300;t++){
  const L=300+rnd()*700,v=11,nS=1+Math.floor(rnd()*4);const sg=[];let a=30;for(let k=0;k<nS;k++){a+=50+rnd()*(L-80-a)/(nS-k);sg.push(a);}
  const fz=sg.map(()=>Math.floor(rnd()*64)/64);const m=Math.max(1,Math.round(L/90*1.6)),ph0=rnd(),seed=rnd();
  for(let tt=0;tt<2000;tt+=0.5){
    const ds=[];
    for(let k=0;k<m;k++){const r=pos(tt,L,v,(ph0+k/m)%1,m,(seed+k*0.618034)%1,sg,fz);const r2=pos(tt+0.5,L,v,(ph0+k/m)%1,m,(seed+k*0.618034)%1,sg,fz);
      tot++; if(!r.done){vis++;ds.push(r.d); if(!r2.done&&r2.tau>r.tau){ if(r2.d<r.d-1e-6)back++; if(Math.abs(r2.d-r.d)<1e-6)stopped++; if(r2.d-r.d>v*0.5+1e-3)back+=1000;}} if(r.red)reds++;}
    ds.sort((x,y)=>x-y);for(let i=1;i<ds.length;i++){pairs++;if(ds[i]-ds[i-1]<6){over++; if(over<6)console.log('ov',t,tt,ds.map(x=>x.toFixed(1)).join(' '),'sg',sg.map(x=>x.toFixed(0)).join(','),'L',L.toFixed(0),'m',m);}}
  }
}
console.log({over,pairs,reds,back,vis:vis/tot,stopped:stopped/vis});
