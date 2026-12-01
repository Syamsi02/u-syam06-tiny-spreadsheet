import*as f from'node:fs';
var VE='#VALUE!',DE='#DIV/0!',NE='#NUM!',RE='#REF!',NA='#N/A',CE='#CIRC!',ME='#NAME?';
var err=c=>({e:c}),isE=v=>v&&typeof v.e=='string';
var TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
var T=[,v=>+v,v=>v.slice(1,-1).replaceAll('""','"'),v=>v.replaceAll('$',''),v=>v.toUpperCase(),v=>v];
function tok(s){s=s.trim();var o=[],a=0;while(a<s.length){TR.lastIndex=a;var m=TR.exec(s);if(!m)throw new Error;a=TR.lastIndex;for(var k=1;k<6;k++)if(m[k]!=null){o.push([k-1,T[k](m[k])]);break;}}return o;}
var P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5},RF;
function parse(s){var t=tok(s),i=0;RF=[];
var op=v=>t[i]&&t[i][0]===4&&t[i][1]===v;
var ex=v=>{if(!op(v))throw new Error;i++;};
function E(m){var l=U();while(t[i]&&t[i][0]===4&&P[t[i][1]]>=m){var o=t[i++][1];l=['b',o,l,E(P[o]+1)];}return l;}
function U(){if(op('-')||op('+')){var o=t[i++][1];return['u',o,U()];}var a=J();while(op('%')){i++;a=['p',a];}return a;}
function J(){var x=t[i++];if(!x)throw new Error;
if(x[0]<2)return['n',x[1]];
if(x[0]===2){var p=x[1].split(':'),A=p[0],B=p[1]||p[0],a=A.charCodeAt(0)-64,b=B.charCodeAt(0)-64,c=+A.slice(1),d=+B.slice(1);var n=p[1]?['R',a<b?a:b,c<d?c:d,a<b?b:a,c<d?d:c]:['r',a,c];RF.push(n);return n;}
if(x[0]===3){if(op('(')){i++;var g=[];if(!op(')')){g.push(E(1));while(op(',')){i++;g.push(E(1));}}ex(')');return['f',x[1],g];}var w=x[1];if(w==='TRUE'||w==='FALSE')return['n',w[0]==='T'];return['N',w];}
if(x[1]==='('){var e=E(1);ex(')');return e;}throw new Error;}
var r=E(1);if(t[i])throw new Error;return r;}
var constOf=s=>s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
function parseWB(t){var o=[];for(var l of t.split('\n')){var b=l.indexOf('\t'),r=l.slice(0,b);o.push({ref:r,c:r.charCodeAt()-64,r:+r.slice(1),content:l.slice(b+1)});}return o;}
var M,NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,fin=x=>Number.isFinite(x)?x:err(NE);
var toNum=v=>typeof v==='number'?v:v==null?0:isE(v)?v:typeof v==='boolean'?+v:(M=NR.exec(v))?M[2]==='%'?+M[1]/100:+M[1]:err(VE);
var toTxt=v=>typeof v==='string'?v:v==null?'':isE(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):''+Number(v.toPrecision(15));
var toBl=v=>typeof v==='boolean'?v:isE(v)?v:v==null?false:typeof v==='number'?v!==0:(v=v.toUpperCase())==='TRUE'?true:v==='FALSE'?false:err(VE);
var rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
var ord=(a,b)=>{if(a==null)a=b==null?0:[0,'',false][rk(b)];if(b==null)b=[0,'',false][rk(a)];var x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){a=a.toLowerCase();b=b.toLowerCase();return a<b?-1:a>b?1:0;}return(a=+a)<(b=+b)?-1:a>b?1:0;};
var EP=Date.UTC(1899,11,30);
function makeSheet(wb){var at={},F=[],circ=new Set(),wv=a=>{var x=toNum(ev(a));return isE(x)?x:Math.trunc(x);};
for(var x of wb){x.f=x.content[0]==='=';if(x.f){x.a=parse(x.content.slice(1));x.R=RF;F.push(x);}else x.v=constOf(x.content);at[x.r*32+x.c]=x;}
var nb=x=>{var o=[];for(var n of x.R){if(n[0]==='r'){var g=at[n[2]*32+n[1]];if(g&&g.f)o.push(g);}else for(var g2 of F)if(g2.c>=n[1]&&g2.c<=n[3]&&g2.r>=n[2]&&g2.r<=n[4])o.push(g2);}return o;},T2=0;
for(var x of F){T2++;var st=nb(x);while(st.length){var y=st.pop();if(y===x){circ.add(x);break;}if(y.t===T2)continue;y.t=T2;st.push(...nb(y));}}
var val=(c,r)=>{var x=at[r*32+c];if(!x)return null;if(!x.f)return x.v;if(circ.has(x))return err(CE);if(x.v!==undefined)return x.v;var v;try{v=ev(x.a);}catch(e){v=isE(e)?e:err(VE);}return x.v=v==null?0:v===undefined?err(VE):v;};
var rect=q=>q[0]==='R'?q:q[0]==='r'?['R',q[1],q[2],q[1],q[2]]:null;
var cl=q=>{var o=[];for(var r=q[2],c;r<=q[4];r++)for(c=q[1];c<=q[3];c++)o.push(val(c,r));return o;};
var nums=as=>{var o=[];for(var a of as){var q=rect(a);if(q){for(var v of cl(q)){if(isE(v))throw v;if(typeof v==='number')o.push(v);}}else{var v=toNum(ev(a));if(isE(v))throw v;o.push(v);}}return o;};
var look=(v,L,t)=>{var f=-1;for(var k=0;k<L.length;k++){var x=L[k];if(x==null||isE(x)||rk(x)!==rk(v))continue;var o=ord(x,v);if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}return f;};
function ev(z){switch(z[0]){case'n':return z[1];case'r':return val(z[1],z[2]);case'R':return err(VE);case'N':return err(ME);
case'u':{var v=ev(z[2]);if(z[1]==='+')return v;var x=toNum(v);return isE(x)?x:-x||0;}
case'p':{var x=toNum(ev(z[1]));return isE(x)?x:x/100;}
case'f':{var g=FN[z[1]];return g?g(z[2]):err(ME);}
case'b':{var o=z[1],a=ev(z[2]),b=ev(z[3]);if(o==='&'){var s=toTxt(a),t=isE(s)?s:toTxt(b);return isE(t)?t:s+t;}
var i=['=','<>','<','>','<=','>='].indexOf(o);if(i>=0){if(isE(a))return a;if(isE(b))return b;var r=ord(a,b);return[r===0,r!==0,r<0,r>0,r<=0,r>=0][i];}
var x=toNum(a);if(isE(x))return x;var y=toNum(b);if(isE(y))return y;
if(o==='+')return fin(x+y);if(o==='-')return fin(x-y);if(o==='*')return fin(x*y);if(o==='/')return y===0?err(DE):fin(x/y);
var p=Math.pow(x,y);return x===0&&y===0?err(NE):x===0&&y<0?err(DE):Number.isNaN(p)?err(NE):fin(p);}}}
var ck=(a,l,h)=>a.length>=l&&a.length<=h;
function side(a,l){if(!ck(a,1,2))return err(VE);var t=toTxt(ev(a[0]));if(isE(t))return t;var n=a[1]?wv(a[1]):1;if(isE(n))return n;if(n<0)return err(VE);return l?t.slice(0,n):n===0?'':t.slice(-n);}
function part(a,k){if(!ck(a,1,1))return err(VE);var n=wv(a[0]);if(isE(n))return n;if(n<61||n>2958465)return err(NE);var d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];}
var FN={__proto__:null,
SUM:a=>fin(nums(a).reduce((s,v)=>s+v,0)),
AVERAGE:a=>{var x=nums(a);if(!x.length)return err(DE);return fin(x.reduce((s,v)=>s+v,0)/x.length);},
MIN:a=>{var x=nums(a);return x.length?Math.min(...x):0;},
MAX:a=>{var x=nums(a);return x.length?Math.max(...x):0;},
COUNT:a=>{var n=0;for(var g of a){var q=rect(g);if(q){for(var v of cl(q))if(typeof v==='number')n++;continue;}var v=ev(g);if(typeof v==='number')n++;else if(v!=null&&typeof v!=='object'&&!isE(toNum(v)))n++;}return n;},
IF:a=>{if(!ck(a,2,3))return err(VE);var c=toBl(ev(a[0]));if(isE(c))return c;if(c)return ev(a[1]);return a[2]?ev(a[2]):false;},
VLOOKUP:a=>{if(!ck(a,3,4))return err(VE);var v=ev(a[0]);if(isE(v))return v;if(v==null)return err(NA);var q=rect(a[1]);if(!q)return err(VE);var c=wv(a[2]);if(isE(c))return c;var ap=a[3]?toBl(ev(a[3])):true;if(isE(ap))return ap;if(c<1||c>q[3]-q[1]+1)return err(c<1?VE:RE);var k=look(v,cl(['R',q[1],q[2],q[1],q[4]]),ap?1:0);if(k<0)return err(NA);return val(q[1]+c-1,q[2]+k);},
INDEX:a=>{if(!ck(a,2,3))return err(VE);var q=rect(a[0]);if(!q)return err(VE);var r=wv(a[1]);if(isE(r))return r;var c=1;if(a[2]){c=wv(a[2]);if(isE(c))return c;}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1;}if(r<1||c<1||r>q[4]-q[2]+1||c>q[3]-q[1]+1)return err(r<1||c<1?VE:RE);return val(q[1]+c-1,q[2]+r-1);},
MATCH:a=>{if(!ck(a,2,3))return err(VE);var v=ev(a[0]);if(isE(v))return v;if(v==null)return err(NA);var q=rect(a[1]);if(!q)return err(VE);var t=1;if(a[2]){t=wv(a[2]);if(isE(t))return t;t=Math.sign(t);}if(q[2]!==q[4]&&q[1]!==q[3])return err(NA);var k=look(v,cl(q),t);return k<0?err(NA):k+1;},
CONCAT:a=>{var s='';for(var g of a){var q=rect(g);for(var v of q?cl(q):[ev(g)]){var t=toTxt(v);if(isE(t))return t;s+=t;}}return s;},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(!ck(a,1,1))return err(VE);var t=toTxt(ev(a[0]));return isE(t)?t:t.length;},
DATE:a=>{if(!ck(a,3,3))return err(VE);var p=a.map(wv);for(var x of p)if(isE(x))return x;if(p[0]<1900||p[0]>9999)return err(NE);var s=(Date.UTC(p[0],p[1]-1,p[2])-EP)/864e5;if(!(s>=61&&s<=2958465))return err(NE);return s;},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
val.F=F;return val;}
var fmt=v=>isE(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v==null?'0':''+v;
var I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(var id of f.readdirSync(I).sort()){var t=f.readFileSync(I+'/'+id+'/workbook.txt','utf8'),cs=parseWB(t),s=makeSheet(cs);f.mkdirSync(O+'/'+id,{recursive:true});f.writeFileSync(O+'/'+id+'/values.txt',s.F.map(x=>x.ref+'\t'+fmt(s(x.c,x.r))+'\n').join(''));}
