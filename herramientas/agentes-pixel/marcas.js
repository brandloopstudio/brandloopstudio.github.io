const R=require('./render.js');const fs=require('fs');(async()=>{const c=R.mk(1616,1016),g=c.getContext('2d');g.fillStyle='#14110f';g.fillRect(0,0,1616,1016);let i=0;
for(const [b,k,m] of [['brandloop',0],['bex',1,'habla'],['t2d',2,'saluda'],['isi',3,'muestra']]){const T=await R.team(b);T.br.logo=null;if(k){T.say(k,m,'aaaaaaaaaaaaaaaaaaaaaaaaaaaa',m==='muestra'?'revisar':null,true);}for(let j=0;j<40;j++)T.step(1/30);T.a.forEach(a=>a.b=false);T.big=k;
const x=(i%2)*808,y=(i>>1)*508;const q=[x+8,y+8,792,492];const s=.8,A=T.a[k];
// cuadro partido: la mascota de la marca y un agente con su color
const w=392;[[T.a[0],q[0]],[k?A:T.a[1],q[0]+400]].forEach(([Z,X])=>{g.save();R.ES.rr(g,X,q[1],w,492,20);g.clip();T.studio(g,Z,[X-197,q[1],787,492],1.0);g.fillStyle=R.ES.lin(g,0,q[1]+380,0,q[1]+492,[[0,'rgba(10,6,4,0)'],[1,'rgba(10,6,4,.85)']]);g.fillRect(X,q[1],w,492);g.fillStyle='#fff';g.font='700 28px Figtree';g.textBaseline='middle';g.fillText(Z.name,X+20,q[1]+458);if(Z===T.a[0]){const nw=g.measureText(Z.name).width;g.font='500 21px Figtree';g.fillStyle=T.br.c;g.fillText(T.br.name,X+34+nw,q[1]+459);}g.restore();});i++;}
fs.writeFileSync('/tmp/w/marcas.png',c.toBuffer('image/png'));})();
