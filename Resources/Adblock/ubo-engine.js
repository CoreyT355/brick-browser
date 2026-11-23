(()=>{var ub=Object.create;var Gh=Object.defineProperty;var hb=Object.getOwnPropertyDescriptor;var db=Object.getOwnPropertyNames;var mb=Object.getPrototypeOf,pb=Object.prototype.hasOwnProperty;var fb=(o=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(o,{get:(t,e)=>(typeof require<"u"?require:t)[e]}):o)(function(o){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+o+'" is not supported')});var gb=(o,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of db(t))!pb.call(o,a)&&a!==e&&Gh(o,a,{get:()=>t[a],enumerable:!(n=hb(t,a))||n.enumerable});return o};var bb=(o,t,e)=>(e=o!=null?ub(mb(o)):{},gb(t||!o||!o.__esModule?Gh(e,"default",{value:o,enumerable:!0}):e,o));/*! https://mths.be/punycode v1.3.2 by @mathias */var pn=function(){var o,t=2147483647,e=36,n=1,a=26,s=38,i=700,r=72,c=128,l="-",u=/^xn--/,d=/[^\x20-\x7E]/,h=/[\x2E\u3002\uFF0E\uFF61]/g,m={overflow:"Overflow: input needs wider integers to process","not-basic":"Illegal input >= 0x80 (not a basic code point)","invalid-input":"Invalid input"},p=e-n,f=Math.floor,k=String.fromCharCode,w;function x(R){throw new RangeError(m[R])}function T(R,U){for(var V=R.length,at=[];V--;)at[V]=U(R[V]);return at}function E(R,U){var V=R.split("@"),at="";V.length>1&&(at=V[0]+"@",R=V[1]),R=R.replace(h,".");var X=R.split("."),J=T(X,U).join(".");return at+J}function D(R){for(var U=[],V=0,at=R.length,X,J;V<at;)X=R.charCodeAt(V++),X>=55296&&X<=56319&&V<at?(J=R.charCodeAt(V++),(J&64512)==56320?U.push(((X&1023)<<10)+(J&1023)+65536):(U.push(X),V--)):U.push(X);return U}function $(R){return T(R,function(U){var V="";return U>65535&&(U-=65536,V+=k(U>>>10&1023|55296),U=56320|U&1023),V+=k(U),V}).join("")}function G(R){return R-48<10?R-22:R-65<26?R-65:R-97<26?R-97:e}function C(R,U){return R+22+75*(R<26)-((U!=0)<<5)}function N(R,U,V){var at=0;for(R=V?f(R/i):R>>1,R+=f(R/U);R>p*a>>1;at+=e)R=f(R/p);return f(at+(p+1)*R/(R+s))}function P(R){var U=[],V=R.length,at,X=0,J=c,Z=r,ot,F,tt,xt,it,st,jt,Et,Ht;for(ot=R.lastIndexOf(l),ot<0&&(ot=0),F=0;F<ot;++F)R.charCodeAt(F)>=128&&x("not-basic"),U.push(R.charCodeAt(F));for(tt=ot>0?ot+1:0;tt<V;){for(xt=X,it=1,st=e;tt>=V&&x("invalid-input"),jt=G(R.charCodeAt(tt++)),(jt>=e||jt>f((t-X)/it))&&x("overflow"),X+=jt*it,Et=st<=Z?n:st>=Z+a?a:st-Z,!(jt<Et);st+=e)Ht=e-Et,it>f(t/Ht)&&x("overflow"),it*=Ht;at=U.length+1,Z=N(X-xt,at,xt==0),f(X/at)>t-J&&x("overflow"),J+=f(X/at),X%=at,U.splice(X++,0,J)}return $(U)}function I(R){var U,V,at,X,J,Z,ot,F,tt,xt,it,st=[],jt,Et,Ht,ro;for(R=D(R),jt=R.length,U=c,V=0,J=r,Z=0;Z<jt;++Z)it=R[Z],it<128&&st.push(k(it));for(at=X=st.length,X&&st.push(l);at<jt;){for(ot=t,Z=0;Z<jt;++Z)it=R[Z],it>=U&&it<ot&&(ot=it);for(Et=at+1,ot-U>f((t-V)/Et)&&x("overflow"),V+=(ot-U)*Et,U=ot,Z=0;Z<jt;++Z)if(it=R[Z],it<U&&++V>t&&x("overflow"),it==U){for(F=V,tt=e;xt=tt<=J?n:tt>=J+a?a:tt-J,!(F<xt);tt+=e)ro=F-xt,Ht=e-xt,st.push(k(C(xt+ro%Ht,0))),F=f(ro/Ht);st.push(k(C(F,0))),J=N(V,Et,at==X),V=0,++at}++V,++U}return st.join("")}function W(R){return E(R,function(U){return u.test(U)?P(U.slice(4).toLowerCase()):U})}function Y(R){return E(R,function(U){return d.test(U)?"xn--"+I(U):U})}return o={version:"1.3.2",ucs2:{decode:D,encode:$},decode:P,encode:I,toASCII:Y,toUnicode:W},o}();var fe=globalThis;fe.self??=fe;fe.setTimeout??=(o,t,...e)=>(o(...e),0);fe.clearTimeout??=()=>{};fe.queueMicrotask??=o=>Promise.resolve().then(o);fe.performance??={now:()=>Date.now()};fe.console??={log(){},info(){},warn(){},error(){},debug(){}};fe.structuredClone??=function o(t){if(t===null||typeof t!="object")return t;if(t instanceof Map)return new Map([...t].map(([n,a])=>[o(n),o(a)]));if(t instanceof Set)return new Set([...t].map(o));if(Array.isArray(t))return t.map(o);if(ArrayBuffer.isView(t))return new t.constructor(t);if(t instanceof ArrayBuffer)return t.slice(0);let e={};for(let n of Object.keys(t))e[n]=o(t[n]);return e};fe.TextEncoder??=class{encode(t=""){let e=[];for(let n of t){let a=n.codePointAt(0);a<128?e.push(a):a<2048?e.push(192|a>>6,128|a&63):a<65536?e.push(224|a>>12,128|a>>6&63,128|a&63):e.push(240|a>>18,128|a>>12&63,128|a>>6&63,128|a&63)}return new Uint8Array(e)}};fe.TextDecoder??=class{decode(t){if(!t)return"";let e=t instanceof Uint8Array?t:new Uint8Array(t.buffer??t),n="";for(let a=0;a<e.length;){let s=e[a++],i=s;s>=240?i=(s&7)<<18|(e[a++]&63)<<12|(e[a++]&63)<<6|e[a++]&63:s>=224?i=(s&15)<<12|(e[a++]&63)<<6|e[a++]&63:s>=192&&(i=(s&31)<<6|e[a++]&63),n+=String.fromCodePoint(i)}return n}};fe.URL??=class _c{constructor(t,e){let n=String(t),a=/^([a-z][a-z0-9+.-]*:)(?:\/\/([^/?#]*))?([^?#]*)(\?[^#]*)?(#.*)?$/i.exec(n);if(!a){if(e===void 0)throw new TypeError("Invalid URL");return new _c(new _c(e).origin+(n.startsWith("/")?"":"/")+n)}this.protocol=a[1].toLowerCase(),this._host=a[2]??"",this.pathname=a[3]||"/",this.search=a[4]&&a[4]!=="?"?a[4]:"",this.hash=a[5]&&a[5]!=="#"?a[5]:"",this.hostname=this._host.replace(/^.*@/,"").replace(/:\d*$/,"")}get hostname(){return this._hostname}set hostname(t){if(t=String(t),/[\s#/:<>?@[\\\]^|%]/.test(t)&&!/^\[.*\]$/.test(t))throw new TypeError("Invalid hostname");this._hostname=pn.toASCII(t.toLowerCase())}get host(){return this._hostname}get origin(){return`${this.protocol}//${this._hostname}`}get href(){return`${this.origin}${this.pathname}${this.search}${this.hash}`}toString(){return this.href}get searchParams(){let t=this,e=()=>(t.search.slice(1)?t.search.slice(1).split("&"):[]).map(n=>{let a=n.indexOf("=");return a<0?[n,""]:[n.slice(0,a),n.slice(a+1)]});return{keys:()=>e().map(n=>decodeURIComponent(n[0])),get:n=>e().find(a=>decodeURIComponent(a[0])===n)?.[1]??null,has:n=>e().some(a=>decodeURIComponent(a[0])===n),delete(n){let a=e().filter(s=>decodeURIComponent(s[0])!==n);t.search=a.length?"?"+a.map(s=>s[1]===""&&!t.search.includes(s[0]+"=")?s[0]:s.join("=")).join("&"):""},toString:()=>t.search.slice(1),[Symbol.iterator]:()=>e().map(n=>[decodeURIComponent(n[0]),decodeURIComponent(n[1])])[Symbol.iterator]()}}};var wb={on(){return this},off(){return this},offon(){return this},onidle(){return this},ongoing(){return!1}},yb=0,zc=(o=1)=>`brick${(++yb).toString(36)}${Math.random().toString(36).slice(2,2+4*o)}`;globalThis.vAPI={defer:{create(){return wb}},tabs:{insertCSS(){},executeScript(){},query(){return Promise.resolve([])}},webextFlavor:{env:["chromium","native_css_has"],soup:new Set(["chromium"])},getURL:o=>`brick-adblock://resources${o}`,generateSecret:zc,warSecret:{short:zc,long:zc},localStorage:{getItem(){return null},setItem(){},removeItem(){}},messaging:{send(){}}};var kb=Object.create,dl=Object.defineProperty,vb=Object.getOwnPropertyDescriptor,Sb=Object.getOwnPropertyNames,xb=Object.getPrototypeOf,jb=Object.prototype.hasOwnProperty,Tn=(o,t)=>()=>(t||o((t={exports:{}}).exports,t),t.exports),Q=(o,t)=>{for(var e in t)dl(o,e,{get:t[e],enumerable:!0})},Tb=(o,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of Sb(t))!jb.call(o,a)&&a!==e&&dl(o,a,{get:()=>t[a],enumerable:!(n=vb(t,a))||n.enumerable});return o},Ab=(o,t,e)=>(e=o!=null?kb(xb(o)):{},Tb(t||!o||!o.__esModule?dl(e,"default",{value:o,enumerable:!0}):e,o)),Cb=Tn(o=>{var t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".split("");o.encode=function(e){if(0<=e&&e<t.length)return t[e];throw new TypeError("Must be between 0 and 63: "+e)},o.decode=function(e){var n=65,a=90,s=97,i=122,r=48,c=57,l=43,u=47,d=26,h=52;return n<=e&&e<=a?e-n:s<=e&&e<=i?e-s+d:r<=e&&e<=c?e-r+h:e==l?62:e==u?63:-1}}),Eb=Tn(o=>{var t=Cb(),e=5,n=1<<e,a=n-1,s=n;function i(c){return c<0?(-c<<1)+1:(c<<1)+0}function r(c){var l=(c&1)===1,u=c>>1;return l?-u:u}o.encode=function(c){var l="",u,d=i(c);do u=d&a,d>>>=e,d>0&&(u|=s),l+=t.encode(u);while(d>0);return l},o.decode=function(c,l,u){var d=c.length,h=0,m=0,p,f;do{if(l>=d)throw new Error("Expected more digits in base 64 VLQ value.");if(f=t.decode(c.charCodeAt(l++)),f===-1)throw new Error("Invalid base64 digit: "+c.charAt(l-1));p=!!(f&s),f&=a,h=h+(f<<m),m+=e}while(p);u.value=r(h),u.rest=l}}),ml=Tn(o=>{function t(C,N,P){if(N in C)return C[N];if(arguments.length===3)return P;throw new Error('"'+N+'" is a required argument.')}o.getArg=t;var e=/^(?:([\w+\-.]+):)?\/\/(?:(\w+:\w+)@)?([\w.-]*)(?::(\d+))?(.*)$/,n=/^data:.+\,.+$/;function a(C){var N=C.match(e);return N?{scheme:N[1],auth:N[2],host:N[3],port:N[4],path:N[5]}:null}o.urlParse=a;function s(C){var N="";return C.scheme&&(N+=C.scheme+":"),N+="//",C.auth&&(N+=C.auth+"@"),C.host&&(N+=C.host),C.port&&(N+=":"+C.port),C.path&&(N+=C.path),N}o.urlGenerate=s;var i=32;function r(C){var N=[];return function(P){for(var I=0;I<N.length;I++)if(N[I].input===P){var W=N[0];return N[0]=N[I],N[I]=W,N[0].result}var Y=C(P);return N.unshift({input:P,result:Y}),N.length>i&&N.pop(),Y}}var c=r(function(C){var N=C,P=a(C);if(P){if(!P.path)return C;N=P.path}for(var I=o.isAbsolute(N),W=[],Y=0,R=0;;)if(Y=R,R=N.indexOf("/",Y),R===-1){W.push(N.slice(Y));break}else for(W.push(N.slice(Y,R));R<N.length&&N[R]==="/";)R++;for(var U,V=0,R=W.length-1;R>=0;R--)U=W[R],U==="."?W.splice(R,1):U===".."?V++:V>0&&(U===""?(W.splice(R+1,V),V=0):(W.splice(R,2),V--));return N=W.join("/"),N===""&&(N=I?"/":"."),P?(P.path=N,s(P)):N});o.normalize=c;function l(C,N){C===""&&(C="."),N===""&&(N=".");var P=a(N),I=a(C);if(I&&(C=I.path||"/"),P&&!P.scheme)return I&&(P.scheme=I.scheme),s(P);if(P||N.match(n))return N;if(I&&!I.host&&!I.path)return I.host=N,s(I);var W=N.charAt(0)==="/"?N:c(C.replace(/\/+$/,"")+"/"+N);return I?(I.path=W,s(I)):W}o.join=l,o.isAbsolute=function(C){return C.charAt(0)==="/"||e.test(C)};function u(C,N){C===""&&(C="."),C=C.replace(/\/$/,"");for(var P=0;N.indexOf(C+"/")!==0;){var I=C.lastIndexOf("/");if(I<0||(C=C.slice(0,I),C.match(/^([^\/]+:\/)?\/*$/)))return N;++P}return Array(P+1).join("../")+N.substr(C.length+1)}o.relative=u;var d=function(){var C=Object.create(null);return!("__proto__"in C)}();function h(C){return C}function m(C){return f(C)?"$"+C:C}o.toSetString=d?h:m;function p(C){return f(C)?C.slice(1):C}o.fromSetString=d?h:p;function f(C){if(!C)return!1;var N=C.length;if(N<9||C.charCodeAt(N-1)!==95||C.charCodeAt(N-2)!==95||C.charCodeAt(N-3)!==111||C.charCodeAt(N-4)!==116||C.charCodeAt(N-5)!==111||C.charCodeAt(N-6)!==114||C.charCodeAt(N-7)!==112||C.charCodeAt(N-8)!==95||C.charCodeAt(N-9)!==95)return!1;for(var P=N-10;P>=0;P--)if(C.charCodeAt(P)!==36)return!1;return!0}function k(C,N,P){var I=E(C.source,N.source);return I!==0||(I=C.originalLine-N.originalLine,I!==0)||(I=C.originalColumn-N.originalColumn,I!==0||P)||(I=C.generatedColumn-N.generatedColumn,I!==0)||(I=C.generatedLine-N.generatedLine,I!==0)?I:E(C.name,N.name)}o.compareByOriginalPositions=k;function w(C,N,P){var I;return I=C.originalLine-N.originalLine,I!==0||(I=C.originalColumn-N.originalColumn,I!==0||P)||(I=C.generatedColumn-N.generatedColumn,I!==0)||(I=C.generatedLine-N.generatedLine,I!==0)?I:E(C.name,N.name)}o.compareByOriginalPositionsNoSource=w;function x(C,N,P){var I=C.generatedLine-N.generatedLine;return I!==0||(I=C.generatedColumn-N.generatedColumn,I!==0||P)||(I=E(C.source,N.source),I!==0)||(I=C.originalLine-N.originalLine,I!==0)||(I=C.originalColumn-N.originalColumn,I!==0)?I:E(C.name,N.name)}o.compareByGeneratedPositionsDeflated=x;function T(C,N,P){var I=C.generatedColumn-N.generatedColumn;return I!==0||P||(I=E(C.source,N.source),I!==0)||(I=C.originalLine-N.originalLine,I!==0)||(I=C.originalColumn-N.originalColumn,I!==0)?I:E(C.name,N.name)}o.compareByGeneratedPositionsDeflatedNoLine=T;function E(C,N){return C===N?0:C===null?1:N===null?-1:C>N?1:-1}function D(C,N){var P=C.generatedLine-N.generatedLine;return P!==0||(P=C.generatedColumn-N.generatedColumn,P!==0)||(P=E(C.source,N.source),P!==0)||(P=C.originalLine-N.originalLine,P!==0)||(P=C.originalColumn-N.originalColumn,P!==0)?P:E(C.name,N.name)}o.compareByGeneratedPositionsInflated=D;function $(C){return JSON.parse(C.replace(/^\)]}'[^\n]*\n/,""))}o.parseSourceMapInput=$;function G(C,N,P){if(N=N||"",C&&(C[C.length-1]!=="/"&&N[0]!=="/"&&(C+="/"),N=C+N),P){var I=a(P);if(!I)throw new Error("sourceMapURL could not be parsed");if(I.path){var W=I.path.lastIndexOf("/");W>=0&&(I.path=I.path.substring(0,W+1))}N=l(s(I),N)}return c(N)}o.computeSourceURL=G}),Lb=Tn(o=>{var t=ml(),e=Object.prototype.hasOwnProperty,n=typeof Map<"u";function a(){this._array=[],this._set=n?new Map:Object.create(null)}a.fromArray=function(s,i){for(var r=new a,c=0,l=s.length;c<l;c++)r.add(s[c],i);return r},a.prototype.size=function(){return n?this._set.size:Object.getOwnPropertyNames(this._set).length},a.prototype.add=function(s,i){var r=n?s:t.toSetString(s),c=n?this.has(s):e.call(this._set,r),l=this._array.length;(!c||i)&&this._array.push(s),c||(n?this._set.set(s,l):this._set[r]=l)},a.prototype.has=function(s){if(n)return this._set.has(s);var i=t.toSetString(s);return e.call(this._set,i)},a.prototype.indexOf=function(s){if(n){var i=this._set.get(s);if(i>=0)return i}else{var r=t.toSetString(s);if(e.call(this._set,r))return this._set[r]}throw new Error('"'+s+'" is not in the set.')},a.prototype.at=function(s){if(s>=0&&s<this._array.length)return this._array[s];throw new Error("No element indexed by "+s)},a.prototype.toArray=function(){return this._array.slice()},o.ArraySet=a}),Nb=Tn(o=>{var t=ml();function e(a,s){var i=a.generatedLine,r=s.generatedLine,c=a.generatedColumn,l=s.generatedColumn;return r>i||r==i&&l>=c||t.compareByGeneratedPositionsInflated(a,s)<=0}function n(){this._array=[],this._sorted=!0,this._last={generatedLine:-1,generatedColumn:0}}n.prototype.unsortedForEach=function(a,s){this._array.forEach(a,s)},n.prototype.add=function(a){e(this._last,a)?(this._last=a,this._array.push(a)):(this._sorted=!1,this._array.push(a))},n.prototype.toArray=function(){return this._sorted||(this._array.sort(t.compareByGeneratedPositionsInflated),this._sorted=!0),this._array},o.MappingList=n}),Ob=Tn(o=>{var t=Eb(),e=ml(),n=Lb().ArraySet,a=Nb().MappingList;function s(i){i||(i={}),this._file=e.getArg(i,"file",null),this._sourceRoot=e.getArg(i,"sourceRoot",null),this._skipValidation=e.getArg(i,"skipValidation",!1),this._sources=new n,this._names=new n,this._mappings=new a,this._sourcesContents=null}s.prototype._version=3,s.fromSourceMap=function(i){var r=i.sourceRoot,c=new s({file:i.file,sourceRoot:r});return i.eachMapping(function(l){var u={generated:{line:l.generatedLine,column:l.generatedColumn}};l.source!=null&&(u.source=l.source,r!=null&&(u.source=e.relative(r,u.source)),u.original={line:l.originalLine,column:l.originalColumn},l.name!=null&&(u.name=l.name)),c.addMapping(u)}),i.sources.forEach(function(l){var u=l;r!==null&&(u=e.relative(r,l)),c._sources.has(u)||c._sources.add(u);var d=i.sourceContentFor(l);d!=null&&c.setSourceContent(l,d)}),c},s.prototype.addMapping=function(i){var r=e.getArg(i,"generated"),c=e.getArg(i,"original",null),l=e.getArg(i,"source",null),u=e.getArg(i,"name",null);this._skipValidation||this._validateMapping(r,c,l,u),l!=null&&(l=String(l),this._sources.has(l)||this._sources.add(l)),u!=null&&(u=String(u),this._names.has(u)||this._names.add(u)),this._mappings.add({generatedLine:r.line,generatedColumn:r.column,originalLine:c!=null&&c.line,originalColumn:c!=null&&c.column,source:l,name:u})},s.prototype.setSourceContent=function(i,r){var c=i;this._sourceRoot!=null&&(c=e.relative(this._sourceRoot,c)),r!=null?(this._sourcesContents||(this._sourcesContents=Object.create(null)),this._sourcesContents[e.toSetString(c)]=r):this._sourcesContents&&(delete this._sourcesContents[e.toSetString(c)],Object.keys(this._sourcesContents).length===0&&(this._sourcesContents=null))},s.prototype.applySourceMap=function(i,r,c){var l=r;if(r==null){if(i.file==null)throw new Error(`SourceMapGenerator.prototype.applySourceMap requires either an explicit source file, or the source map's "file" property. Both were omitted.`);l=i.file}var u=this._sourceRoot;u!=null&&(l=e.relative(u,l));var d=new n,h=new n;this._mappings.unsortedForEach(function(m){if(m.source===l&&m.originalLine!=null){var p=i.originalPositionFor({line:m.originalLine,column:m.originalColumn});p.source!=null&&(m.source=p.source,c!=null&&(m.source=e.join(c,m.source)),u!=null&&(m.source=e.relative(u,m.source)),m.originalLine=p.line,m.originalColumn=p.column,p.name!=null&&(m.name=p.name))}var f=m.source;f!=null&&!d.has(f)&&d.add(f);var k=m.name;k!=null&&!h.has(k)&&h.add(k)},this),this._sources=d,this._names=h,i.sources.forEach(function(m){var p=i.sourceContentFor(m);p!=null&&(c!=null&&(m=e.join(c,m)),u!=null&&(m=e.relative(u,m)),this.setSourceContent(m,p))},this)},s.prototype._validateMapping=function(i,r,c,l){if(r&&typeof r.line!="number"&&typeof r.column!="number")throw new Error("original.line and original.column are not numbers -- you probably meant to omit the original mapping entirely and only map the generated position. If so, pass null for the original mapping instead of an object with empty or null values.");if(!(i&&"line"in i&&"column"in i&&i.line>0&&i.column>=0&&!r&&!c&&!l)){if(i&&"line"in i&&"column"in i&&r&&"line"in r&&"column"in r&&i.line>0&&i.column>=0&&r.line>0&&r.column>=0&&c)return;throw new Error("Invalid mapping: "+JSON.stringify({generated:i,source:c,original:r,name:l}))}},s.prototype._serializeMappings=function(){for(var i=0,r=1,c=0,l=0,u=0,d=0,h="",m,p,f,k,w=this._mappings.toArray(),x=0,T=w.length;x<T;x++){if(p=w[x],m="",p.generatedLine!==r)for(i=0;p.generatedLine!==r;)m+=";",r++;else if(x>0){if(!e.compareByGeneratedPositionsInflated(p,w[x-1]))continue;m+=","}m+=t.encode(p.generatedColumn-i),i=p.generatedColumn,p.source!=null&&(k=this._sources.indexOf(p.source),m+=t.encode(k-d),d=k,m+=t.encode(p.originalLine-1-l),l=p.originalLine-1,m+=t.encode(p.originalColumn-c),c=p.originalColumn,p.name!=null&&(f=this._names.indexOf(p.name),m+=t.encode(f-u),u=f)),h+=m}return h},s.prototype._generateSourcesContent=function(i,r){return i.map(function(c){if(!this._sourcesContents)return null;r!=null&&(c=e.relative(r,c));var l=e.toSetString(c);return Object.prototype.hasOwnProperty.call(this._sourcesContents,l)?this._sourcesContents[l]:null},this)},s.prototype.toJSON=function(){var i={version:this._version,sources:this._sources.toArray(),names:this._names.toArray(),mappings:this._serializeMappings()};return this._file!=null&&(i.file=this._file),this._sourceRoot!=null&&(i.sourceRoot=this._sourceRoot),this._sourcesContents&&(i.sourcesContent=this._generateSourcesContent(i.sources,i.sourceRoot)),i},s.prototype.toString=function(){return JSON.stringify(this.toJSON())},o.SourceMapGenerator=s}),_b={};Q(_b,{AtKeyword:()=>Pb,BadString:()=>Fb,BadUrl:()=>Hb,CDC:()=>Vb,CDO:()=>Yb,Colon:()=>Kb,Comma:()=>Xb,Comment:()=>aw,Delim:()=>$b,Dimension:()=>Wb,EOF:()=>zb,Function:()=>Ib,Hash:()=>Db,Ident:()=>Rb,LeftCurlyBracket:()=>ow,LeftParenthesis:()=>tw,LeftSquareBracket:()=>Zb,Number:()=>Gb,Percentage:()=>Ub,RightCurlyBracket:()=>nw,RightParenthesis:()=>ew,RightSquareBracket:()=>Qb,Semicolon:()=>Jb,String:()=>Mb,Url:()=>Bb,WhiteSpace:()=>qb});var zb=0,Rb=1,Ib=2,Pb=3,Db=4,Mb=5,Fb=6,Bb=7,Hb=8,$b=9,Gb=10,Ub=11,Wb=12,qb=13,Yb=14,Vb=15,Kb=16,Jb=17,Xb=18,Zb=19,Qb=20,tw=21,ew=22,ow=23,nw=24,aw=25;function It(o){return o>=48&&o<=57}function fo(o){return It(o)||o>=65&&o<=70||o>=97&&o<=102}function pl(o){return o>=65&&o<=90}function sw(o){return o>=97&&o<=122}function iw(o){return pl(o)||sw(o)}function rw(o){return o>=128}function Oi(o){return iw(o)||rw(o)||o===95}function fl(o){return Oi(o)||It(o)||o===45}function cw(o){return o>=0&&o<=8||o===11||o>=14&&o<=31||o===127}function _i(o){return o===10||o===13||o===12}function Io(o){return _i(o)||o===32||o===9}function be(o,t){return!(o!==92||_i(t)||t===0)}function Ai(o,t,e){return o===45?Oi(t)||t===45||be(t,e):Oi(o)?!0:o===92?be(o,t):!1}function Rc(o,t,e){return o===43||o===45?It(t)?2:t===46&&It(e)?3:0:o===46?It(t)?2:0:It(o)?1:0}function $d(o){return o===65279||o===65534?1:0}var Jc=new Array(128),lw=128,Ci=130,Gd=131,gl=132,Ud=133;for(let o=0;o<Jc.length;o++)Jc[o]=Io(o)&&Ci||It(o)&&Gd||Oi(o)&&gl||cw(o)&&Ud||o||lw;function Ic(o){return o<128?Jc[o]:gl}function kn(o,t){return t<o.length?o.charCodeAt(t):0}function Xc(o,t,e){return e===13&&kn(o,t+1)===10?2:1}function vn(o,t,e){let n=o.charCodeAt(t);return pl(n)&&(n=n|32),n===e}function Sa(o,t,e,n){if(e-t!==n.length||t<0||e>o.length)return!1;for(let a=t;a<e;a++){let s=n.charCodeAt(a-t),i=o.charCodeAt(a);if(pl(i)&&(i=i|32),i!==s)return!1}return!0}function uw(o,t){for(;t>=0&&Io(o.charCodeAt(t));t--);return t+1}function yi(o,t){for(;t<o.length&&Io(o.charCodeAt(t));t++);return t}function Pc(o,t){for(;t<o.length&&It(o.charCodeAt(t));t++);return t}function Po(o,t){if(t+=2,fo(kn(o,t-1))){for(let n=Math.min(o.length,t+5);t<n&&fo(kn(o,t));t++);let e=kn(o,t);Io(e)&&(t+=Xc(o,t,e))}return t}function ki(o,t){for(;t<o.length;t++){let e=o.charCodeAt(t);if(!fl(e)){if(be(e,kn(o,t+1))){t=Po(o,t)-1;continue}break}}return t}function Fi(o,t){let e=o.charCodeAt(t);if((e===43||e===45)&&(e=o.charCodeAt(t+=1)),It(e)&&(t=Pc(o,t+1),e=o.charCodeAt(t)),e===46&&It(o.charCodeAt(t+1))&&(t+=2,t=Pc(o,t)),vn(o,t,101)){let n=0;e=o.charCodeAt(t+1),(e===45||e===43)&&(n=1,e=o.charCodeAt(t+2)),It(e)&&(t=Pc(o,t+1+n+1))}return t}function Dc(o,t){for(;t<o.length;t++){let e=o.charCodeAt(t);if(e===41){t++;break}be(e,kn(o,t+1))&&(t=Po(o,t))}return t}function bl(o){if(o.length===1&&!fo(o.charCodeAt(0)))return o[0];let t=parseInt(o,16);return(t===0||t>=55296&&t<=57343||t>1114111)&&(t=65533),String.fromCodePoint(t)}var Wd=["EOF-token","ident-token","function-token","at-keyword-token","hash-token","string-token","bad-string-token","url-token","bad-url-token","delim-token","number-token","percentage-token","dimension-token","whitespace-token","CDO-token","CDC-token","colon-token","semicolon-token","comma-token","[-token","]-token","(-token",")-token","{-token","}-token"];function zi(o=null,t){return o===null||o.length<t?new Uint32Array(Math.max(t+1024,16384)):o}var Uh=10,hw=12,Wh=13;function qh(o){let t=o.source,e=t.length,n=t.length>0?$d(t.charCodeAt(0)):0,a=zi(o.lines,e),s=zi(o.columns,e),i=o.startLine,r=o.startColumn;for(let c=n;c<e;c++){let l=t.charCodeAt(c);a[c]=i,s[c]=r++,(l===Uh||l===Wh||l===hw)&&(l===Wh&&c+1<e&&t.charCodeAt(c+1)===Uh&&(c++,a[c]=i,s[c]=r),i++,r=1)}a[e]=i,s[e]=r,o.lines=a,o.columns=s,o.computed=!0}var dw=class{constructor(){this.lines=null,this.columns=null,this.computed=!1}setSource(o,t=0,e=1,n=1){this.source=o,this.startOffset=t,this.startLine=e,this.startColumn=n,this.computed=!1}getLocation(o,t){return this.computed||qh(this),{source:t,offset:this.startOffset+o,line:this.lines[o],column:this.columns[o]}}getLocationRange(o,t,e){return this.computed||qh(this),{source:e,start:{offset:this.startOffset+o,line:this.lines[o],column:this.columns[o]},end:{offset:this.startOffset+t,line:this.lines[t],column:this.columns[t]}}}},re=16777215,ho=24,mw=new Map([[2,22],[21,22],[19,20],[23,24]]),pw=class{constructor(o,t){this.setSource(o,t)}reset(){this.eof=!1,this.tokenIndex=-1,this.tokenType=0,this.tokenStart=this.firstCharOffset,this.tokenEnd=this.firstCharOffset}setSource(o="",t=()=>{}){o=String(o||"");let e=o.length,n=zi(this.offsetAndType,o.length+1),a=zi(this.balance,o.length+1),s=0,i=0,r=0,c=-1;for(this.offsetAndType=null,this.balance=null,t(o,(l,u,d)=>{switch(l){default:a[s]=e;break;case i:{let h=r&re;for(r=a[h],i=r>>ho,a[s]=h,a[h++]=s;h<s;h++)a[h]===e&&(a[h]=s);break}case 21:case 2:case 19:case 23:a[s]=r,i=mw.get(l),r=i<<ho|s;break}n[s++]=l<<ho|d,c===-1&&(c=u)}),n[s]=0<<ho|e,a[s]=e,a[e]=e;r!==0;){let l=r&re;r=a[l],a[l]=e}this.source=o,this.firstCharOffset=c===-1?0:c,this.tokenCount=s,this.offsetAndType=n,this.balance=a,this.reset(),this.next()}lookupType(o){return o+=this.tokenIndex,o<this.tokenCount?this.offsetAndType[o]>>ho:0}lookupOffset(o){return o+=this.tokenIndex,o<this.tokenCount?this.offsetAndType[o-1]&re:this.source.length}lookupValue(o,t){return o+=this.tokenIndex,o<this.tokenCount?Sa(this.source,this.offsetAndType[o-1]&re,this.offsetAndType[o]&re,t):!1}getTokenStart(o){return o===this.tokenIndex?this.tokenStart:o>0?o<this.tokenCount?this.offsetAndType[o-1]&re:this.offsetAndType[this.tokenCount]&re:this.firstCharOffset}substrToCursor(o){return this.source.substring(o,this.tokenStart)}isBalanceEdge(o){return this.balance[this.tokenIndex]<o}isDelim(o,t){return t?this.lookupType(t)===9&&this.source.charCodeAt(this.lookupOffset(t))===o:this.tokenType===9&&this.source.charCodeAt(this.tokenStart)===o}skip(o){let t=this.tokenIndex+o;t<this.tokenCount?(this.tokenIndex=t,this.tokenStart=this.offsetAndType[t-1]&re,t=this.offsetAndType[t],this.tokenType=t>>ho,this.tokenEnd=t&re):(this.tokenIndex=this.tokenCount,this.next())}next(){let o=this.tokenIndex+1;o<this.tokenCount?(this.tokenIndex=o,this.tokenStart=this.tokenEnd,o=this.offsetAndType[o],this.tokenType=o>>ho,this.tokenEnd=o&re):(this.eof=!0,this.tokenIndex=this.tokenCount,this.tokenType=0,this.tokenStart=this.tokenEnd=this.source.length)}skipSC(){for(;this.tokenType===13||this.tokenType===25;)this.next()}skipUntilBalanced(o,t){let e=o,n,a;t:for(;e<this.tokenCount;e++){if(n=this.balance[e],n<o)break t;switch(a=e>0?this.offsetAndType[e-1]&re:this.firstCharOffset,t(this.source.charCodeAt(a))){case 1:break t;case 2:e++;break t;default:this.balance[n]===e&&(e=n)}}this.skip(e-this.tokenIndex)}forEachToken(o){for(let t=0,e=this.firstCharOffset;t<this.tokenCount;t++){let n=e,a=this.offsetAndType[t],s=a&re,i=a>>ho;e=s,o(i,n,s,t)}}dump(){let o=new Array(this.tokenCount);return this.forEachToken((t,e,n,a)=>{o[a]={idx:a,type:Wd[t],chunk:this.source.substring(e,n),balance:this.balance[a]}}),o}};function Bi(o,t){function e(d){return d<r?o.charCodeAt(d):0}function n(){if(l=Fi(o,l),Ai(e(l),e(l+1),e(l+2))){u=12,l=ki(o,l);return}if(e(l)===37){u=11,l++;return}u=10}function a(){let d=l;if(l=ki(o,l),Sa(o,d,l,"url")&&e(l)===40){if(l=yi(o,l+1),e(l)===34||e(l)===39){u=2,l=d+4;return}i();return}if(e(l)===40){u=2,l++;return}u=1}function s(d){for(d||(d=e(l++)),u=5;l<o.length;l++){let h=o.charCodeAt(l);switch(Ic(h)){case d:l++;return;case Ci:if(_i(h)){l+=Xc(o,l,h),u=6;return}break;case 92:if(l===o.length-1)break;let m=e(l+1);_i(m)?l+=Xc(o,l+1,m):be(h,m)&&(l=Po(o,l)-1);break}}}function i(){for(u=7,l=yi(o,l);l<o.length;l++){let d=o.charCodeAt(l);switch(Ic(d)){case 41:l++;return;case Ci:if(l=yi(o,l),e(l)===41||l>=o.length){l<o.length&&l++;return}l=Dc(o,l),u=8;return;case 34:case 39:case 40:case Ud:l=Dc(o,l),u=8;return;case 92:if(be(d,e(l+1))){l=Po(o,l)-1;break}l=Dc(o,l),u=8;return}}}o=String(o||"");let r=o.length,c=$d(e(0)),l=c,u;for(;l<r;){let d=o.charCodeAt(l);switch(Ic(d)){case Ci:u=13,l=yi(o,l+1);break;case 34:s();break;case 35:fl(e(l+1))||be(e(l+1),e(l+2))?(u=4,l=ki(o,l+1)):(u=9,l++);break;case 39:s();break;case 40:u=21,l++;break;case 41:u=22,l++;break;case 43:Rc(d,e(l+1),e(l+2))?n():(u=9,l++);break;case 44:u=18,l++;break;case 45:Rc(d,e(l+1),e(l+2))?n():e(l+1)===45&&e(l+2)===62?(u=15,l=l+3):Ai(d,e(l+1),e(l+2))?a():(u=9,l++);break;case 46:Rc(d,e(l+1),e(l+2))?n():(u=9,l++);break;case 47:e(l+1)===42?(u=25,l=o.indexOf("*/",l+2),l=l===-1?o.length:l+2):(u=9,l++);break;case 58:u=16,l++;break;case 59:u=17,l++;break;case 60:e(l+1)===33&&e(l+2)===45&&e(l+3)===45?(u=14,l=l+4):(u=9,l++);break;case 64:Ai(e(l+1),e(l+2),e(l+3))?(u=3,l=ki(o,l+1)):(u=9,l++);break;case 91:u=19,l++;break;case 92:be(d,e(l+1))?a():(u=9,l++);break;case 93:u=20,l++;break;case 123:u=23,l++;break;case 125:u=24,l++;break;case Gd:n();break;case gl:a();break;default:u=9,l++}t(u,c,c=l)}}var fn=null,Ft=class{static createItem(o){return{prev:null,next:null,data:o}}constructor(){this.head=null,this.tail=null,this.cursor=null}createItem(o){return Ft.createItem(o)}allocateCursor(o,t){let e;return fn!==null?(e=fn,fn=fn.cursor,e.prev=o,e.next=t,e.cursor=this.cursor):e={prev:o,next:t,cursor:this.cursor},this.cursor=e,e}releaseCursor(){let{cursor:o}=this;this.cursor=o.cursor,o.prev=null,o.next=null,o.cursor=fn,fn=o}updateCursors(o,t,e,n){let{cursor:a}=this;for(;a!==null;)a.prev===o&&(a.prev=t),a.next===e&&(a.next=n),a=a.cursor}*[Symbol.iterator](){for(let o=this.head;o!==null;o=o.next)yield o.data}get size(){let o=0;for(let t=this.head;t!==null;t=t.next)o++;return o}get isEmpty(){return this.head===null}get first(){return this.head&&this.head.data}get last(){return this.tail&&this.tail.data}fromArray(o){let t=null;this.head=null;for(let e of o){let n=Ft.createItem(e);t!==null?t.next=n:this.head=n,n.prev=t,t=n}return this.tail=t,this}toArray(){return[...this]}toJSON(){return[...this]}forEach(o,t=this){let e=this.allocateCursor(null,this.head);for(;e.next!==null;){let n=e.next;e.next=n.next,o.call(t,n.data,n,this)}this.releaseCursor()}forEachRight(o,t=this){let e=this.allocateCursor(this.tail,null);for(;e.prev!==null;){let n=e.prev;e.prev=n.prev,o.call(t,n.data,n,this)}this.releaseCursor()}reduce(o,t,e=this){let n=this.allocateCursor(null,this.head),a=t,s;for(;n.next!==null;)s=n.next,n.next=s.next,a=o.call(e,a,s.data,s,this);return this.releaseCursor(),a}reduceRight(o,t,e=this){let n=this.allocateCursor(this.tail,null),a=t,s;for(;n.prev!==null;)s=n.prev,n.prev=s.prev,a=o.call(e,a,s.data,s,this);return this.releaseCursor(),a}some(o,t=this){for(let e=this.head;e!==null;e=e.next)if(o.call(t,e.data,e,this))return!0;return!1}map(o,t=this){let e=new Ft;for(let n=this.head;n!==null;n=n.next)e.appendData(o.call(t,n.data,n,this));return e}filter(o,t=this){let e=new Ft;for(let n=this.head;n!==null;n=n.next)o.call(t,n.data,n,this)&&e.appendData(n.data);return e}nextUntil(o,t,e=this){if(o===null)return;let n=this.allocateCursor(null,o);for(;n.next!==null;){let a=n.next;if(n.next=a.next,t.call(e,a.data,a,this))break}this.releaseCursor()}prevUntil(o,t,e=this){if(o===null)return;let n=this.allocateCursor(o,null);for(;n.prev!==null;){let a=n.prev;if(n.prev=a.prev,t.call(e,a.data,a,this))break}this.releaseCursor()}clear(){this.head=null,this.tail=null}copy(){let o=new Ft;for(let t of this)o.appendData(t);return o}prepend(o){return this.updateCursors(null,o,this.head,o),this.head!==null?(this.head.prev=o,o.next=this.head):this.tail=o,this.head=o,this}prependData(o){return this.prepend(Ft.createItem(o))}append(o){return this.insert(o)}appendData(o){return this.insert(Ft.createItem(o))}insert(o,t=null){if(t!==null)if(this.updateCursors(t.prev,o,t,o),t.prev===null){if(this.head!==t)throw new Error("before doesn't belong to list");this.head=o,t.prev=o,o.next=t,this.updateCursors(null,o)}else t.prev.next=o,o.prev=t.prev,t.prev=o,o.next=t;else this.updateCursors(this.tail,o,null,o),this.tail!==null?(this.tail.next=o,o.prev=this.tail):this.head=o,this.tail=o;return this}insertData(o,t){return this.insert(Ft.createItem(o),t)}remove(o){if(this.updateCursors(o,o.prev,o,o.next),o.prev!==null)o.prev.next=o.next;else{if(this.head!==o)throw new Error("item doesn't belong to list");this.head=o.next}if(o.next!==null)o.next.prev=o.prev;else{if(this.tail!==o)throw new Error("item doesn't belong to list");this.tail=o.prev}return o.prev=null,o.next=null,o}push(o){this.insert(Ft.createItem(o))}pop(){return this.tail!==null?this.remove(this.tail):null}unshift(o){this.prepend(Ft.createItem(o))}shift(){return this.head!==null?this.remove(this.head):null}prependList(o){return this.insertList(o,this.head)}appendList(o){return this.insertList(o)}insertList(o,t){return o.head===null?this:(t!=null?(this.updateCursors(t.prev,o.tail,t,o.head),t.prev!==null?(t.prev.next=o.head,o.head.prev=t.prev):this.head=o.head,t.prev=o.tail,o.tail.next=t):(this.updateCursors(this.tail,o.tail,null,o.head),this.tail!==null?(this.tail.next=o.head,o.head.prev=this.tail):this.head=o.head,this.tail=o.tail),o.head=null,o.tail=null,this)}replace(o,t){"head"in t?this.insertList(t,o):this.insert(t,o),this.remove(o)}};function Hi(o,t){let e=Object.create(SyntaxError.prototype),n=new Error;return Object.assign(e,{name:o,message:t,get stack(){return(n.stack||"").replace(/^(.+\n){1,3}/,`${o}: ${t}
`)}})}var Mc=100,Yh=60,Vh="    ";function Kh({source:o,line:t,column:e},n){function a(u,d){return s.slice(u,d).map((h,m)=>String(u+m+1).padStart(c)+" |"+h).join(`
`)}let s=o.split(/\r\n?|\n|\f/),i=Math.max(1,t-n)-1,r=Math.min(t+n,s.length+1),c=Math.max(4,String(r).length)+1,l=0;e+=(Vh.length-1)*(s[t-1].substr(0,e-1).match(/\t/g)||[]).length,e>Mc&&(l=e-Yh+3,e=Yh-2);for(let u=i;u<=r;u++)u>=0&&u<s.length&&(s[u]=s[u].replace(/\t/g,Vh),s[u]=(l>0&&s[u].length>l?"\u2026":"")+s[u].substr(l,Mc-2)+(s[u].length>l+Mc-1?"\u2026":""));return[a(i,t),new Array(e+c+2).join("-")+"^",a(t,r)].filter(Boolean).join(`
`)}function Jh(o,t,e,n,a){return Object.assign(Hi("SyntaxError",o),{source:t,offset:e,line:n,column:a,sourceFragment(s){return Kh({source:t,line:n,column:a},isNaN(s)?0:s)},get formattedMessage(){return`Parse error: ${o}
`+Kh({source:t,line:n,column:a},2)}})}function fw(o){let t=this.createList(),e=!1,n={recognizer:o};for(;!this.eof;){switch(this.tokenType){case 25:this.next();continue;case 13:e=!0,this.next();continue}let a=o.getNode.call(this,n);if(a===void 0)break;e&&(o.onWhiteSpace&&o.onWhiteSpace.call(this,a,t,n),e=!1),t.push(a)}return e&&o.onWhiteSpace&&o.onWhiteSpace.call(this,null,t,n),t}var Xh=()=>{},gw=33,bw=35,Fc=59,Zh=123,Qh=0;function ww(o){return function(){return this[o]()}}function Bc(o){let t=Object.create(null);for(let e in o){let n=o[e],a=n.parse||n;a&&(t[e]=a)}return t}function yw(o){let t={context:Object.create(null),scope:Object.assign(Object.create(null),o.scope),atrule:Bc(o.atrule),pseudo:Bc(o.pseudo),node:Bc(o.node)};for(let e in o.parseContext)switch(typeof o.parseContext[e]){case"function":t.context[e]=o.parseContext[e];break;case"string":t.context[e]=ww(o.parseContext[e]);break}return{config:t,...t,...t.node}}function kw(o){let t="",e="<unknown>",n=!1,a=Xh,s=!1,i=new dw,r=Object.assign(new pw,yw(o||{}),{parseAtrulePrelude:!0,parseRulePrelude:!0,parseValue:!0,parseCustomProperty:!1,readSequence:fw,consumeUntilBalanceEnd:()=>0,consumeUntilLeftCurlyBracket(c){return c===Zh?1:0},consumeUntilLeftCurlyBracketOrSemicolon(c){return c===Zh||c===Fc?1:0},consumeUntilExclamationMarkOrSemicolon(c){return c===gw||c===Fc?1:0},consumeUntilSemicolonIncluded(c){return c===Fc?2:0},createList(){return new Ft},createSingleNodeList(c){return new Ft().appendData(c)},getFirstListNode(c){return c&&c.first},getLastListNode(c){return c&&c.last},parseWithFallback(c,l){let u=this.tokenIndex;try{return c.call(this)}catch(d){if(s)throw d;let h=l.call(this,u);return s=!0,a(d,h),s=!1,h}},lookupNonWSType(c){let l;do if(l=this.lookupType(c++),l!==13)return l;while(l!==Qh);return Qh},charCodeAt(c){return c>=0&&c<t.length?t.charCodeAt(c):0},substring(c,l){return t.substring(c,l)},substrToCursor(c){return this.source.substring(c,this.tokenStart)},cmpChar(c,l){return vn(t,c,l)},cmpStr(c,l,u){return Sa(t,c,l,u)},consume(c){let l=this.tokenStart;return this.eat(c),this.substrToCursor(l)},consumeFunctionName(){let c=t.substring(this.tokenStart,this.tokenEnd-1);return this.eat(2),c},consumeNumber(c){let l=t.substring(this.tokenStart,Fi(t,this.tokenStart));return this.eat(c),l},eat(c){if(this.tokenType!==c){let l=Wd[c].slice(0,-6).replace(/-/g," ").replace(/^./,h=>h.toUpperCase()),u=`${/[[\](){}]/.test(l)?`"${l}"`:l} is expected`,d=this.tokenStart;switch(c){case 1:this.tokenType===2||this.tokenType===7?(d=this.tokenEnd-1,u="Identifier is expected but function found"):u="Identifier is expected";break;case 4:this.isDelim(bw)&&(this.next(),d++,u="Name is expected");break;case 11:this.tokenType===10&&(d=this.tokenEnd,u="Percent sign is expected");break}this.error(u,d)}this.next()},eatIdent(c){(this.tokenType!==1||this.lookupValue(0,c)===!1)&&this.error(`Identifier "${c}" is expected`),this.next()},eatDelim(c){this.isDelim(c)||this.error(`Delim "${String.fromCharCode(c)}" is expected`),this.next()},getLocation(c,l){return n?i.getLocationRange(c,l,e):null},getLocationFromList(c){if(n){let l=this.getFirstListNode(c),u=this.getLastListNode(c);return i.getLocationRange(l!==null?l.loc.start.offset-i.startOffset:this.tokenStart,u!==null?u.loc.end.offset-i.startOffset:this.tokenStart,e)}return null},error(c,l){let u=typeof l<"u"&&l<t.length?i.getLocation(l):this.eof?i.getLocation(uw(t,t.length-1)):i.getLocation(this.tokenStart);throw new Jh(c||"Unexpected input",t,u.offset,u.line,u.column)}});return Object.assign(function(c,l){t=c,l=l||{},r.setSource(t,Bi),i.setSource(t,l.offset,l.line,l.column),e=l.filename||"<unknown>",n=!!l.positions,a=typeof l.onParseError=="function"?l.onParseError:Xh,s=!1,r.parseAtrulePrelude="parseAtrulePrelude"in l?!!l.parseAtrulePrelude:!0,r.parseRulePrelude="parseRulePrelude"in l?!!l.parseRulePrelude:!0,r.parseValue="parseValue"in l?!!l.parseValue:!0,r.parseCustomProperty="parseCustomProperty"in l?!!l.parseCustomProperty:!1;let{context:u="default",onComment:d}=l;if(!(u in r.context))throw new Error("Unknown context `"+u+"`");typeof d=="function"&&r.forEachToken((m,p,f)=>{if(m===25){let k=r.getLocation(p,f),w=Sa(t,f-2,f,"*/")?t.slice(p+2,f-2):t.slice(p+2,f);d(w,k)}});let h=r.context[u].call(r,l);return r.eof||r.error(),h},{SyntaxError:Jh,config:r.config})}var vw=Ab(Ob(),1),td=new Set(["Atrule","Selector","Declaration"]);function Sw(o){let t=new vw.SourceMapGenerator,e={line:1,column:0},n={line:0,column:0},a={line:1,column:0},s={generated:a},i=1,r=0,c=!1,l=o.node;o.node=function(h){if(h.loc&&h.loc.start&&td.has(h.type)){let m=h.loc.start.line,p=h.loc.start.column-1;(n.line!==m||n.column!==p)&&(n.line=m,n.column=p,e.line=i,e.column=r,c&&(c=!1,(e.line!==a.line||e.column!==a.column)&&t.addMapping(s)),c=!0,t.addMapping({source:h.loc.source,original:n,generated:e}))}l.call(this,h),c&&td.has(h.type)&&(a.line=i,a.column=r)};let u=o.emit;o.emit=function(h,m,p){for(let f=0;f<h.length;f++)h.charCodeAt(f)===10?(i++,r=0):r++;u(h,m,p)};let d=o.result;return o.result=function(){return c&&t.addMapping(s),{css:d(),map:t}},o}var Zc={};Q(Zc,{safe:()=>Vd,spec:()=>Aw});var xw=43,jw=45,Hc=(o,t)=>{if(o===9&&(o=t),typeof o=="string"){let e=o.charCodeAt(0);return e>127?32768:e<<8}return o},qd=[[1,1],[1,2],[1,7],[1,8],[1,"-"],[1,10],[1,11],[1,12],[1,15],[1,21],[3,1],[3,2],[3,7],[3,8],[3,"-"],[3,10],[3,11],[3,12],[3,15],[4,1],[4,2],[4,7],[4,8],[4,"-"],[4,10],[4,11],[4,12],[4,15],[12,1],[12,2],[12,7],[12,8],[12,"-"],[12,10],[12,11],[12,12],[12,15],["#",1],["#",2],["#",7],["#",8],["#","-"],["#",10],["#",11],["#",12],["#",15],["-",1],["-",2],["-",7],["-",8],["-","-"],["-",10],["-",11],["-",12],["-",15],[10,1],[10,2],[10,7],[10,8],[10,10],[10,11],[10,12],[10,"%"],[10,15],["@",1],["@",2],["@",7],["@",8],["@","-"],["@",15],[".",10],[".",11],[".",12],["+",10],["+",11],["+",12],["/","*"]],Tw=qd.concat([[1,4],[12,4],[4,4],[3,21],[3,5],[3,16],[11,11],[11,12],[11,2],[11,"-"],[22,1],[22,2],[22,11],[22,12],[22,4],[22,"-"]]);function Yd(o){let t=new Set(o.map(([e,n])=>Hc(e)<<16|Hc(n)));return function(e,n,a){let s=Hc(n,a),i=a.charCodeAt(0);return(i===jw&&n!==1&&n!==2&&n!==15||i===xw?t.has(e<<16|i<<8):t.has(e<<16|s))&&this.emit(" ",13,!0),s}}var Aw=Yd(qd),Vd=Yd(Tw),Cw=92;function Ew(o,t){if(typeof t=="function"){let e=null;o.children.forEach(n=>{e!==null&&t.call(this,e),this.node(n),e=n});return}o.children.forEach(this.node,this)}function Lw(o){Bi(o,(t,e,n)=>{this.token(t,o.slice(e,n))})}function Nw(o){let t=new Map;for(let e in o.node){let n=o.node[e];typeof(n.generate||n)=="function"&&t.set(e,n.generate||n)}return function(e,n){let a="",s=0,i={node(c){if(t.has(c.type))t.get(c.type).call(r,c);else throw new Error("Unknown node type: "+c.type)},tokenBefore:Vd,token(c,l){s=this.tokenBefore(s,c,l),this.emit(l,c,!1),c===9&&l.charCodeAt(0)===Cw&&this.emit(`
`,13,!0)},emit(c){a+=c},result(){return a}};n&&(typeof n.decorator=="function"&&(i=n.decorator(i)),n.sourceMap&&(i=Sw(i)),n.mode in Zc&&(i.tokenBefore=Zc[n.mode]));let r={node:c=>i.node(c),children:Ew,token:(c,l)=>i.token(c,l),tokenize:Lw};return i.node(e),i.result()}}function Ow(o){return{fromPlainObject(t){return o(t,{enter(e){e.children&&!(e.children instanceof Ft)&&(e.children=new Ft().fromArray(e.children))}}),t},toPlainObject(t){return o(t,{leave(e){e.children&&e.children instanceof Ft&&(e.children=e.children.toArray())}}),t}}}var{hasOwnProperty:wl}=Object.prototype,pa=function(){};function ed(o){return typeof o=="function"?o:pa}function od(o,t){return function(e,n,a){e.type===t&&o.call(this,e,n,a)}}function _w(o,t){let e=t.structure,n=[];for(let a in e){if(wl.call(e,a)===!1)continue;let s=e[a],i={name:a,type:!1,nullable:!1};Array.isArray(s)||(s=[s]);for(let r of s)r===null?i.nullable=!0:typeof r=="string"?i.type="node":Array.isArray(r)&&(i.type="list");i.type&&n.push(i)}return n.length?{context:t.walkContext,fields:n}:null}function zw(o){let t={};for(let e in o.node)if(wl.call(o.node,e)){let n=o.node[e];if(!n.structure)throw new Error("Missed `structure` field in `"+e+"` node type definition");t[e]=_w(e,n)}return t}function nd(o,t){let e=o.fields.slice(),n=o.context,a=typeof n=="string";return t&&e.reverse(),function(s,i,r,c){let l;a&&(l=i[n],i[n]=s);for(let u of e){let d=s[u.name];if(!u.nullable||d){if(u.type==="list"){if(t?d.reduceRight(c,!1):d.reduce(c,!1))return!0}else if(r(d))return!0}}a&&(i[n]=l)}}function ad({StyleSheet:o,Atrule:t,Rule:e,Block:n,DeclarationList:a}){return{Atrule:{StyleSheet:o,Atrule:t,Rule:e,Block:n},Rule:{StyleSheet:o,Atrule:t,Rule:e,Block:n},Declaration:{StyleSheet:o,Atrule:t,Rule:e,Block:n,DeclarationList:a}}}function Rw(o){let t=zw(o),e={},n={},a=Symbol("break-walk"),s=Symbol("skip-node");for(let l in t)wl.call(t,l)&&t[l]!==null&&(e[l]=nd(t[l],!1),n[l]=nd(t[l],!0));let i=ad(e),r=ad(n),c=function(l,u){function d(w,x,T){let E=h.call(k,w,x,T);return E===a?!0:E===s?!1:!!(p.hasOwnProperty(w.type)&&p[w.type](w,k,d,f)||m.call(k,w,x,T)===a)}let h=pa,m=pa,p=e,f=(w,x,T,E)=>w||d(x,T,E),k={break:a,skip:s,root:l,stylesheet:null,atrule:null,atrulePrelude:null,rule:null,selector:null,block:null,declaration:null,function:null};if(typeof u=="function")h=u;else if(u&&(h=ed(u.enter),m=ed(u.leave),u.reverse&&(p=n),u.visit)){if(i.hasOwnProperty(u.visit))p=u.reverse?r[u.visit]:i[u.visit];else if(!t.hasOwnProperty(u.visit))throw new Error("Bad value `"+u.visit+"` for `visit` option (should be: "+Object.keys(t).sort().join(", ")+")");h=od(h,u.visit),m=od(m,u.visit)}if(h===pa&&m===pa)throw new Error("Neither `enter` nor `leave` walker handler is set or both aren't a function");d(l)};return c.break=a,c.skip=s,c.find=function(l,u){let d=null;return c(l,function(h,m,p){if(u.call(this,h,m,p))return d=h,a}),d},c.findLast=function(l,u){let d=null;return c(l,{reverse:!0,enter(h,m,p){if(u.call(this,h,m,p))return d=h,a}}),d},c.findAll=function(l,u){let d=[];return c(l,function(h,m,p){u.call(this,h,m,p)&&d.push(h)}),d},c}function Iw(o){return o}function Pw(o){let{min:t,max:e,comma:n}=o;return t===0&&e===0?n?"#?":"*":t===0&&e===1?"?":t===1&&e===0?n?"#":"+":t===1&&e===1?"":(n?"#":"")+(t===e?"{"+t+"}":"{"+t+","+(e!==0?e:"")+"}")}function Dw(o){switch(o.type){case"Range":return" ["+(o.min===null?"-\u221E":o.min)+","+(o.max===null?"\u221E":o.max)+"]";default:throw new Error("Unknown node type `"+o.type+"`")}}function Mw(o,t,e,n){let a=o.combinator===" "||n?o.combinator:" "+o.combinator+" ",s=o.terms.map(i=>yl(i,t,e,n)).join(a);return o.explicit||e?(n||s[0]===","?"[":"[ ")+s+(n?"]":" ]"):s}function yl(o,t,e,n){let a;switch(o.type){case"Group":a=Mw(o,t,e,n)+(o.disallowEmpty?"!":"");break;case"Multiplier":return yl(o.term,t,e,n)+t(Pw(o),o);case"Type":a="<"+o.name+(o.opts?t(Dw(o.opts),o.opts):"")+">";break;case"Property":a="<'"+o.name+"'>";break;case"Keyword":a=o.name;break;case"AtKeyword":a="@"+o.name;break;case"Function":a=o.name+"(";break;case"String":case"Token":a=o.value;break;case"Comma":a=",";break;default:throw new Error("Unknown node type `"+o.type+"`")}return t(a,o)}function $i(o,t){let e=Iw,n=!1,a=!1;return typeof t=="function"?e=t:t&&(n=!!t.forceBraces,a=!!t.compact,typeof t.decorate=="function"&&(e=t.decorate)),yl(o,e,n,a)}var sd={offset:0,line:1,column:1};function Fw(o,t){let e=o.tokens,n=o.longestMatch,a=n<e.length&&e[n].node||null,s=a!==t?a:null,i=0,r=0,c=0,l="",u,d;for(let h=0;h<e.length;h++){let m=e[h].value;h===n&&(r=m.length,i=l.length),s!==null&&e[h].node===s&&(h<=n?c++:c=0),l+=m}return n===e.length||c>1?(u=vi(s||t,"end")||fa(sd,l),d=fa(u)):(u=vi(s,"start")||fa(vi(t,"start")||sd,l.slice(0,i)),d=vi(s,"end")||fa(u,l.substr(i,r))),{css:l,mismatchOffset:i,mismatchLength:r,start:u,end:d}}function vi(o,t){let e=o&&o.loc&&o.loc[t];return e?"line"in e?fa(e):e:null}function fa({offset:o,line:t,column:e},n){let a={offset:o,line:t,column:e};if(n){let s=n.split(/\n|\r\n?|\f/);a.offset+=n.length,a.line+=s.length-1,a.column=s.length===1?a.column+n.length:s.pop().length+1}return a}var ma=function(o,t){let e=Hi("SyntaxReferenceError",o+(t?" `"+t+"`":""));return e.reference=t,e},Bw=function(o,t,e,n){let a=Hi("SyntaxMatchError",o),{css:s,mismatchOffset:i,mismatchLength:r,start:c,end:l}=Fw(n,e);return a.rawMessage=o,a.syntax=t?$i(t):"<generic>",a.css=s,a.mismatchOffset=i,a.mismatchLength=r,a.message=o+`
  syntax: `+a.syntax+`
   value: `+(s||"<empty string>")+`
  --------`+new Array(a.mismatchOffset+1).join("-")+"^",Object.assign(a,c),a.loc={source:e&&e.loc&&e.loc.source||"<unknown>",start:c,end:l},a},Si=new Map,gn=new Map,Ri=45,$c=Hw,id=$w;function kl(o,t){return t=t||0,o.length-t>=2&&o.charCodeAt(t)===Ri&&o.charCodeAt(t+1)===Ri}function Kd(o,t){if(t=t||0,o.length-t>=3&&o.charCodeAt(t)===Ri&&o.charCodeAt(t+1)!==Ri){let e=o.indexOf("-",t+2);if(e!==-1)return o.substring(t,e+1)}return""}function Hw(o){if(Si.has(o))return Si.get(o);let t=o.toLowerCase(),e=Si.get(t);if(e===void 0){let n=kl(t,0),a=n?"":Kd(t,0);e=Object.freeze({basename:t.substr(a.length),name:t,prefix:a,vendor:a,custom:n})}return Si.set(o,e),e}function $w(o){if(gn.has(o))return gn.get(o);let t=o,e=o[0];e==="/"?e=o[1]==="/"?"//":"/":e!=="_"&&e!=="*"&&e!=="$"&&e!=="#"&&e!=="+"&&e!=="&"&&(e="");let n=kl(t,e.length);if(!n&&(t=t.toLowerCase(),gn.has(t))){let r=gn.get(t);return gn.set(o,r),r}let a=n?"":Kd(t,e.length),s=t.substr(0,e.length+a.length),i=Object.freeze({basename:t.substr(s.length),name:t.substr(e.length),hack:e,vendor:a,prefix:s,custom:n});return gn.set(o,i),i}var Jd=["initial","inherit","unset","revert","revert-layer"],xa=43,je=45,Gc=110,bn=!0,Gw=!1;function Qc(o,t){return o!==null&&o.type===9&&o.value.charCodeAt(0)===t}function ka(o,t,e){for(;o!==null&&(o.type===13||o.type===25);)o=e(++t);return t}function po(o,t,e,n){if(!o)return 0;let a=o.value.charCodeAt(t);if(a===xa||a===je){if(e)return 0;t++}for(;t<o.value.length;t++)if(!It(o.value.charCodeAt(t)))return 0;return n+1}function Uc(o,t,e){let n=!1,a=ka(o,t,e);if(o=e(a),o===null)return t;if(o.type!==10)if(Qc(o,xa)||Qc(o,je)){if(n=!0,a=ka(e(++a),a,e),o=e(a),o===null||o.type!==10)return 0}else return t;if(!n){let s=o.value.charCodeAt(0);if(s!==xa&&s!==je)return 0}return po(o,n?0:1,n,a)}function Uw(o,t){let e=0;if(!o)return 0;if(o.type===10)return po(o,0,Gw,e);if(o.type===1&&o.value.charCodeAt(0)===je){if(!vn(o.value,1,Gc))return 0;switch(o.value.length){case 2:return Uc(t(++e),e,t);case 3:return o.value.charCodeAt(2)!==je?0:(e=ka(t(++e),e,t),o=t(e),po(o,0,bn,e));default:return o.value.charCodeAt(2)!==je?0:po(o,3,bn,e)}}else if(o.type===1||Qc(o,xa)&&t(e+1).type===1){if(o.type!==1&&(o=t(++e)),o===null||!vn(o.value,0,Gc))return 0;switch(o.value.length){case 1:return Uc(t(++e),e,t);case 2:return o.value.charCodeAt(1)!==je?0:(e=ka(t(++e),e,t),o=t(e),po(o,0,bn,e));default:return o.value.charCodeAt(1)!==je?0:po(o,2,bn,e)}}else if(o.type===12){let n=o.value.charCodeAt(0),a=n===xa||n===je?1:0,s=a;for(;s<o.value.length&&It(o.value.charCodeAt(s));s++);return s===a||!vn(o.value,s,Gc)?0:s+1===o.value.length?Uc(t(++e),e,t):o.value.charCodeAt(s+1)!==je?0:s+2===o.value.length?(e=ka(t(++e),e,t),o=t(e),po(o,0,bn,e)):po(o,s+2,bn,e)}return 0}var Ww=43,Xd=45,Zd=63,qw=117;function tl(o,t){return o!==null&&o.type===9&&o.value.charCodeAt(0)===t}function Yw(o,t){return o.value.charCodeAt(0)===t}function ga(o,t,e){let n=0;for(let a=t;a<o.value.length;a++){let s=o.value.charCodeAt(a);if(s===Xd&&e&&n!==0)return ga(o,t+n+1,!1),6;if(!fo(s)||++n>6)return 0}return n}function xi(o,t,e){if(!o)return 0;for(;tl(e(t),Zd);){if(++o>6)return 0;t++}return t}function Vw(o,t){let e=0;if(o===null||o.type!==1||!vn(o.value,0,qw)||(o=t(++e),o===null))return 0;if(tl(o,Ww))return o=t(++e),o===null?0:o.type===1?xi(ga(o,0,!0),++e,t):tl(o,Zd)?xi(1,++e,t):0;if(o.type===10){let n=ga(o,1,!0);return n===0?0:(o=t(++e),o===null?e:o.type===12||o.type===10?!Yw(o,Xd)||!ga(o,1,!1)?0:e+1:xi(n,e,t))}return o.type===12?xi(ga(o,1,!0),++e,t):0}var Kw=["calc(","-moz-calc(","-webkit-calc("],vl=new Map([[2,22],[21,22],[19,20],[23,24]]),Jw=["cm","mm","q","in","pt","pc","px","em","rem","ex","rex","cap","rcap","ch","rch","ic","ric","lh","rlh","vw","svw","lvw","dvw","vh","svh","lvh","dvh","vi","svi","lvi","dvi","vb","svb","lvb","dvb","vmin","svmin","lvmin","dvmin","vmax","svmax","lvmax","dvmax","cqw","cqh","cqi","cqb","cqmin","cqmax"],Xw=["deg","grad","rad","turn"],Zw=["s","ms"],Qw=["hz","khz"],ty=["dpi","dpcm","dppx","x"],ey=["fr"],oy=["db"],ny=["st"];function we(o,t){return t<o.length?o.charCodeAt(t):0}function Qd(o,t){return Sa(o,0,o.length,t)}function tm(o,t){for(let e=0;e<t.length;e++)if(Qd(o,t[e]))return!0;return!1}function em(o,t){return t!==o.length-2?!1:we(o,t)===92&&It(we(o,t+1))}function Gi(o,t,e){if(o&&o.type==="Range"){let n=Number(e!==void 0&&e!==t.length?t.substr(0,e):t);if(isNaN(n)||o.min!==null&&n<o.min&&typeof o.min!="string"||o.max!==null&&n>o.max&&typeof o.max!="string")return!0}return!1}function ay(o,t){let e=0,n=[],a=0;t:do{switch(o.type){case 24:case 22:case 20:if(o.type!==e)break t;if(e=n.pop(),n.length===0){a++;break t}break;case 2:case 21:case 19:case 23:n.push(e),e=vl.get(o.type);break}a++}while(o=t(a));return a}function ce(o){return function(t,e,n){return t===null?0:t.type===2&&tm(t.value,Kw)?ay(t,e):o(t,e,n)}}function vt(o){return function(t){return t===null||t.type!==o?0:1}}function sy(o){if(o===null||o.type!==1)return 0;let t=o.value.toLowerCase();return tm(t,Jd)||Qd(t,"default")?0:1}function iy(o){return o===null||o.type!==1||we(o.value,0)!==45||we(o.value,1)!==45?0:1}function ry(o){if(o===null||o.type!==4)return 0;let t=o.value.length;if(t!==4&&t!==5&&t!==7&&t!==9)return 0;for(let e=1;e<t;e++)if(!fo(we(o.value,e)))return 0;return 1}function cy(o){return o===null||o.type!==4||!Ai(we(o.value,1),we(o.value,2),we(o.value,3))?0:1}function ly(o,t){if(!o)return 0;let e=0,n=[],a=0;t:do{switch(o.type){case 6:case 8:break t;case 24:case 22:case 20:if(o.type!==e)break t;e=n.pop();break;case 17:if(e===0)break t;break;case 9:if(e===0&&o.value==="!")break t;break;case 2:case 21:case 19:case 23:n.push(e),e=vl.get(o.type);break}a++}while(o=t(a));return a}function uy(o,t){if(!o)return 0;let e=0,n=[],a=0;t:do{switch(o.type){case 6:case 8:break t;case 24:case 22:case 20:if(o.type!==e)break t;e=n.pop();break;case 2:case 21:case 19:case 23:n.push(e),e=vl.get(o.type);break}a++}while(o=t(a));return a}function Be(o){return o&&(o=new Set(o)),function(t,e,n){if(t===null||t.type!==12)return 0;let a=Fi(t.value,0);if(o!==null){let s=t.value.indexOf("\\",a),i=s===-1||!em(t.value,s)?t.value.substr(a):t.value.substring(a,s);if(o.has(i.toLowerCase())===!1)return 0}return Gi(n,t.value,a)?0:1}}function hy(o,t,e){return o===null||o.type!==11||Gi(e,o.value,o.value.length-1)?0:1}function rd(o){return typeof o!="function"&&(o=function(){return 0}),function(t,e,n){return t!==null&&t.type===10&&Number(t.value)===0?1:o(t,e,n)}}function dy(o,t,e){if(o===null)return 0;let n=Fi(o.value,0);return n!==o.value.length&&!em(o.value,n)||Gi(e,o.value,n)?0:1}function my(o,t,e){if(o===null||o.type!==10)return 0;let n=we(o.value,0)===43||we(o.value,0)===45?1:0;for(;n<o.value.length;n++)if(!It(we(o.value,n)))return 0;return Gi(e,o.value,n)?0:1}var cd={"ident-token":vt(1),"function-token":vt(2),"at-keyword-token":vt(3),"hash-token":vt(4),"string-token":vt(5),"bad-string-token":vt(6),"url-token":vt(7),"bad-url-token":vt(8),"delim-token":vt(9),"number-token":vt(10),"percentage-token":vt(11),"dimension-token":vt(12),"whitespace-token":vt(13),"CDO-token":vt(14),"CDC-token":vt(15),"colon-token":vt(16),"semicolon-token":vt(17),"comma-token":vt(18),"[-token":vt(19),"]-token":vt(20),"(-token":vt(21),")-token":vt(22),"{-token":vt(23),"}-token":vt(24),string:vt(5),ident:vt(1),"custom-ident":sy,"custom-property-name":iy,"hex-color":ry,"id-selector":cy,"an-plus-b":Uw,urange:Vw,"declaration-value":ly,"any-value":uy,dimension:ce(Be(null)),angle:ce(Be(Xw)),decibel:ce(Be(oy)),frequency:ce(Be(Qw)),flex:ce(Be(ey)),length:ce(rd(Be(Jw))),resolution:ce(Be(ty)),semitones:ce(Be(ny)),time:ce(Be(Zw)),percentage:ce(hy),zero:rd(),number:ce(dy),integer:ce(my)},py={};Q(py,{SyntaxError:()=>om,generate:()=>$i,parse:()=>Cl,walk:()=>cm});function om(o,t,e){return Object.assign(Hi("SyntaxError",o),{input:t,offset:e,rawMessage:o,message:o+`
  `+t+`
--`+new Array((e||t.length)+1).join("-")+"^"})}var fy=9,gy=10,by=12,wy=13,yy=32,ky=class{constructor(o){this.str=o,this.pos=0}charCodeAt(o){return o<this.str.length?this.str.charCodeAt(o):0}charCode(){return this.charCodeAt(this.pos)}nextCharCode(){return this.charCodeAt(this.pos+1)}nextNonWsCode(o){return this.charCodeAt(this.findWsEnd(o))}findWsEnd(o){for(;o<this.str.length;o++){let t=this.str.charCodeAt(o);if(t!==wy&&t!==gy&&t!==by&&t!==yy&&t!==fy)break}return o}substringToPos(o){return this.str.substring(this.pos,this.pos=o)}eat(o){this.charCode()!==o&&this.error("Expect `"+String.fromCharCode(o)+"`"),this.pos++}peek(){return this.pos<this.str.length?this.str.charAt(this.pos++):""}error(o){throw new om(o,this.str,this.pos)}},vy=9,Sy=10,xy=12,jy=13,Ty=32,nm=33,Sl=35,ld=38,Ii=39,am=40,Ay=41,sm=42,xl=43,jl=44,ud=45,Tl=60,im=62,el=63,Cy=64,Ui=91,Al=93,Pi=123,hd=124,dd=125,md=8734,ja=new Uint8Array(128).map((o,t)=>/[a-zA-Z0-9\-]/.test(String.fromCharCode(t))?1:0),pd={" ":1,"&&":2,"||":3,"|":4};function Di(o){return o.substringToPos(o.findWsEnd(o.pos))}function xn(o){let t=o.pos;for(;t<o.str.length;t++){let e=o.str.charCodeAt(t);if(e>=128||ja[e]===0)break}return o.pos===t&&o.error("Expect a keyword"),o.substringToPos(t)}function Mi(o){let t=o.pos;for(;t<o.str.length;t++){let e=o.str.charCodeAt(t);if(e<48||e>57)break}return o.pos===t&&o.error("Expect a number"),o.substringToPos(t)}function Ey(o){let t=o.str.indexOf("'",o.pos+1);return t===-1&&(o.pos=o.str.length,o.error("Expect an apostrophe")),o.substringToPos(t+1)}function fd(o){let t=null,e=null;return o.eat(Pi),t=Mi(o),o.charCode()===jl?(o.pos++,o.charCode()!==dd&&(e=Mi(o))):e=t,o.eat(dd),{min:Number(t),max:e?Number(e):0}}function Ly(o){let t=null,e=!1;switch(o.charCode()){case sm:o.pos++,t={min:0,max:0};break;case xl:o.pos++,t={min:1,max:0};break;case el:o.pos++,t={min:0,max:1};break;case Sl:o.pos++,e=!0,o.charCode()===Pi?t=fd(o):o.charCode()===el?(o.pos++,t={min:0,max:0}):t={min:1,max:0};break;case Pi:t=fd(o);break;default:return null}return{type:"Multiplier",comma:e,min:t.min,max:t.max,term:null}}function jn(o,t){let e=Ly(o);return e!==null?(e.term=t,o.charCode()===Sl&&o.charCodeAt(o.pos-1)===xl?jn(o,e):e):t}function Wc(o){let t=o.peek();return t===""?null:{type:"Token",value:t}}function Ny(o){let t;return o.eat(Tl),o.eat(Ii),t=xn(o),o.eat(Ii),o.eat(im),jn(o,{type:"Property",name:t})}function Oy(o){let t=null,e=null,n=1;return o.eat(Ui),o.charCode()===ud&&(o.peek(),n=-1),n==-1&&o.charCode()===md?o.peek():(t=n*Number(Mi(o)),ja[o.charCode()]!==0&&(t+=xn(o))),Di(o),o.eat(jl),Di(o),o.charCode()===md?o.peek():(n=1,o.charCode()===ud&&(o.peek(),n=-1),e=n*Number(Mi(o)),ja[o.charCode()]!==0&&(e+=xn(o))),o.eat(Al),{type:"Range",min:t,max:e}}function _y(o){let t,e=null;return o.eat(Tl),t=xn(o),o.charCode()===am&&o.nextCharCode()===Ay&&(o.pos+=2,t+="()"),o.charCodeAt(o.findWsEnd(o.pos))===Ui&&(Di(o),e=Oy(o)),o.eat(im),jn(o,{type:"Type",name:t,opts:e})}function zy(o){let t=xn(o);return o.charCode()===am?(o.pos++,{type:"Function",name:t}):jn(o,{type:"Keyword",name:t})}function Ry(o,t){function e(a,s){return{type:"Group",terms:a,combinator:s,disallowEmpty:!1,explicit:!1}}let n;for(t=Object.keys(t).sort((a,s)=>pd[a]-pd[s]);t.length>0;){n=t.shift();let a=0,s=0;for(;a<o.length;a++){let i=o[a];i.type==="Combinator"&&(i.value===n?(s===-1&&(s=a-1),o.splice(a,1),a--):(s!==-1&&a-s>1&&(o.splice(s,a-s,e(o.slice(s,a),n)),a=s+1),s=-1))}s!==-1&&t.length&&o.splice(s,a-s,e(o.slice(s,a),n))}return n}function rm(o){let t=[],e={},n,a=null,s=o.pos;for(;n=Py(o);)n.type!=="Spaces"&&(n.type==="Combinator"?((a===null||a.type==="Combinator")&&(o.pos=s,o.error("Unexpected combinator")),e[n.value]=!0):a!==null&&a.type!=="Combinator"&&(e[" "]=!0,t.push({type:"Combinator",value:" "})),t.push(n),a=n,s=o.pos);return a!==null&&a.type==="Combinator"&&(o.pos-=s,o.error("Unexpected combinator")),{type:"Group",terms:t,combinator:Ry(t,e)||" ",disallowEmpty:!1,explicit:!1}}function Iy(o){let t;return o.eat(Ui),t=rm(o),o.eat(Al),t.explicit=!0,o.charCode()===nm&&(o.pos++,t.disallowEmpty=!0),t}function Py(o){let t=o.charCode();if(t<128&&ja[t]===1)return zy(o);switch(t){case Al:break;case Ui:return jn(o,Iy(o));case Tl:return o.nextCharCode()===Ii?Ny(o):_y(o);case hd:return{type:"Combinator",value:o.substringToPos(o.pos+(o.nextCharCode()===hd?2:1))};case ld:return o.pos++,o.eat(ld),{type:"Combinator",value:"&&"};case jl:return o.pos++,{type:"Comma"};case Ii:return jn(o,{type:"String",value:Ey(o)});case Ty:case vy:case Sy:case jy:case xy:return{type:"Spaces",value:Di(o)};case Cy:return t=o.nextCharCode(),t<128&&ja[t]===1?(o.pos++,{type:"AtKeyword",name:xn(o)}):Wc(o);case sm:case xl:case el:case Sl:case nm:break;case Pi:if(t=o.nextCharCode(),t<48||t>57)return Wc(o);break;default:return Wc(o)}}function Cl(o){let t=new ky(o),e=rm(t);return t.pos!==o.length&&t.error("Unexpected input"),e.terms.length===1&&e.terms[0].type==="Group"?e.terms[0]:e}var ba=function(){};function gd(o){return typeof o=="function"?o:ba}function cm(o,t,e){function n(i){switch(a.call(e,i),i.type){case"Group":i.terms.forEach(n);break;case"Multiplier":n(i.term);break;case"Type":case"Property":case"Keyword":case"AtKeyword":case"Function":case"String":case"Token":case"Comma":break;default:throw new Error("Unknown type: "+i.type)}s.call(e,i)}let a=ba,s=ba;if(typeof t=="function"?a=t:t&&(a=gd(t.enter),s=gd(t.leave)),a===ba&&s===ba)throw new Error("Neither `enter` nor `leave` walker handler is set or both aren't a function");n(o,e)}var Dy={decorator(o){let t=[],e=null;return{...o,node(n){let a=e;e=n,o.node.call(this,n),e=a},emit(n,a,s){t.push({type:a,value:n,node:s?null:e})},result(){return t}}}};function My(o){let t=[];return Bi(o,(e,n,a)=>t.push({type:e,value:o.slice(n,a),node:null})),t}function Fy(o,t){return typeof o=="string"?My(o):t.generate(o,Dy)}var mt={type:"Match"},wt={type:"Mismatch"},El={type:"DisallowEmpty"},By=40,Hy=41;function $t(o,t,e){return t===mt&&e===wt||o===mt&&t===mt&&e===mt?o:(o.type==="If"&&o.else===wt&&t===mt&&(t=o.then,o=o.match),{type:"If",match:o,then:t,else:e})}function lm(o){return o.length>2&&o.charCodeAt(o.length-2)===By&&o.charCodeAt(o.length-1)===Hy}function bd(o){return o.type==="Keyword"||o.type==="AtKeyword"||o.type==="Function"||o.type==="Type"&&lm(o.name)}function ol(o,t,e){switch(o){case" ":{let n=mt;for(let a=t.length-1;a>=0;a--){let s=t[a];n=$t(s,n,wt)}return n}case"|":{let n=wt,a=null;for(let s=t.length-1;s>=0;s--){let i=t[s];if(bd(i)&&(a===null&&s>0&&bd(t[s-1])&&(a=Object.create(null),n=$t({type:"Enum",map:a},mt,n)),a!==null)){let r=(lm(i.name)?i.name.slice(0,-1):i.name).toLowerCase();if(!(r in a)){a[r]=i;continue}}a=null,n=$t(i,mt,n)}return n}case"&&":{if(t.length>5)return{type:"MatchOnce",terms:t,all:!0};let n=wt;for(let a=t.length-1;a>=0;a--){let s=t[a],i;t.length>1?i=ol(o,t.filter(function(r){return r!==s}),!1):i=mt,n=$t(s,i,n)}return n}case"||":{if(t.length>5)return{type:"MatchOnce",terms:t,all:!1};let n=e?mt:wt;for(let a=t.length-1;a>=0;a--){let s=t[a],i;t.length>1?i=ol(o,t.filter(function(r){return r!==s}),!0):i=mt,n=$t(s,i,n)}return n}}}function $y(o){let t=mt,e=Ll(o.term);if(o.max===0)e=$t(e,El,wt),t=$t(e,null,wt),t.then=$t(mt,mt,t),o.comma&&(t.then.else=$t({type:"Comma",syntax:o},t,wt));else for(let n=o.min||1;n<=o.max;n++)o.comma&&t!==mt&&(t=$t({type:"Comma",syntax:o},t,wt)),t=$t(e,$t(mt,mt,t),wt);if(o.min===0)t=$t(mt,mt,t);else for(let n=0;n<o.min-1;n++)o.comma&&t!==mt&&(t=$t({type:"Comma",syntax:o},t,wt)),t=$t(e,t,wt);return t}function Ll(o){if(typeof o=="function")return{type:"Generic",fn:o};switch(o.type){case"Group":{let t=ol(o.combinator,o.terms.map(Ll),!1);return o.disallowEmpty&&(t=$t(t,El,wt)),t}case"Multiplier":return $y(o);case"Type":case"Property":return{type:o.type,name:o.name,syntax:o};case"Keyword":return{type:o.type,name:o.name.toLowerCase(),syntax:o};case"AtKeyword":return{type:o.type,name:"@"+o.name.toLowerCase(),syntax:o};case"Function":return{type:o.type,name:o.name.toLowerCase()+"(",syntax:o};case"String":return o.value.length===3?{type:"Token",value:o.value.charAt(1),syntax:o}:{type:o.type,value:o.value.substr(1,o.value.length-2).replace(/\\'/g,"'"),syntax:o};case"Token":return{type:o.type,value:o.value,syntax:o};case"Comma":return{type:o.type,syntax:o};default:throw new Error("Unknown node type:",o.type)}}function nl(o,t){return typeof o=="string"&&(o=Cl(o)),{type:"MatchGraph",match:Ll(o),syntax:t||null,source:o}}var{hasOwnProperty:wd}=Object.prototype,Gy=0,Uy=1,al=2,um=3,yd="Match",Wy="Mismatch",qy="Maximum iteration number exceeded (please fill an issue on https://github.com/csstree/csstree/issues)",kd=15e3,Yy=0;function Vy(o){let t=null,e=null,n=o;for(;n!==null;)e=n.prev,n.prev=t,t=n,n=e;return t}function qc(o,t){if(o.length!==t.length)return!1;for(let e=0;e<o.length;e++){let n=t.charCodeAt(e),a=o.charCodeAt(e);if(a>=65&&a<=90&&(a=a|32),a!==n)return!1}return!0}function Ky(o){return o.type!==9?!1:o.value!=="?"}function vd(o){return o===null?!0:o.type===18||o.type===2||o.type===21||o.type===19||o.type===23||Ky(o)}function Sd(o){return o===null?!0:o.type===22||o.type===20||o.type===24||o.type===9&&o.value==="/"}function Jy(o,t,e){function n(){do x++,w=x<o.length?o[x]:null;while(w!==null&&(w.type===13||w.type===25))}function a(D){let $=x+D;return $<o.length?o[$]:null}function s(D,$){return{nextState:D,matchStack:E,syntaxStack:d,thenStack:h,tokenIndex:x,prev:$}}function i(D){h={nextState:D,matchStack:E,syntaxStack:d,prev:h}}function r(D){m=s(D,m)}function c(){E={type:Uy,syntax:t.syntax,token:w,prev:E},n(),p=null,x>T&&(T=x)}function l(){d={syntax:t.syntax,opts:t.syntax.opts||d!==null&&d.opts||null,prev:d},E={type:al,syntax:t.syntax,token:E.token,prev:E}}function u(){E.type===al?E=E.prev:E={type:um,syntax:d.syntax,token:E.token,prev:E},d=d.prev}let d=null,h=null,m=null,p=null,f=0,k=null,w=null,x=-1,T=0,E={type:Gy,syntax:null,token:null,prev:null};for(n();k===null&&++f<kd;)switch(t.type){case"Match":if(h===null){if(w!==null&&(x!==o.length-1||w.value!=="\\0"&&w.value!=="\\9")){t=wt;break}k=yd;break}if(t=h.nextState,t===El)if(h.matchStack===E){t=wt;break}else t=mt;for(;h.syntaxStack!==d;)u();h=h.prev;break;case"Mismatch":if(p!==null&&p!==!1)(m===null||x>m.tokenIndex)&&(m=p,p=!1);else if(m===null){k=Wy;break}t=m.nextState,h=m.thenStack,d=m.syntaxStack,E=m.matchStack,x=m.tokenIndex,w=x<o.length?o[x]:null,m=m.prev;break;case"MatchGraph":t=t.match;break;case"If":t.else!==wt&&r(t.else),t.then!==mt&&i(t.then),t=t.match;break;case"MatchOnce":t={type:"MatchOnceBuffer",syntax:t,index:0,mask:0};break;case"MatchOnceBuffer":{let G=t.syntax.terms;if(t.index===G.length){if(t.mask===0||t.syntax.all){t=wt;break}t=mt;break}if(t.mask===(1<<G.length)-1){t=mt;break}for(;t.index<G.length;t.index++){let C=1<<t.index;if((t.mask&C)===0){r(t),i({type:"AddMatchOnce",syntax:t.syntax,mask:t.mask|C}),t=G[t.index++];break}}break}case"AddMatchOnce":t={type:"MatchOnceBuffer",syntax:t.syntax,index:0,mask:t.mask};break;case"Enum":if(w!==null){let G=w.value.toLowerCase();if(G.indexOf("\\")!==-1&&(G=G.replace(/\\[09].*$/,"")),wd.call(t.map,G)){t=t.map[G];break}}t=wt;break;case"Generic":{let G=d!==null?d.opts:null,C=x+Math.floor(t.fn(w,a,G));if(!isNaN(C)&&C>x){for(;x<C;)c();t=mt}else t=wt;break}case"Type":case"Property":{let G=t.type==="Type"?"types":"properties",C=wd.call(e,G)?e[G][t.name]:null;if(!C||!C.match)throw new Error("Bad syntax reference: "+(t.type==="Type"?"<"+t.name+">":"<'"+t.name+"'>"));if(p!==!1&&w!==null&&t.type==="Type"&&(t.name==="custom-ident"&&w.type===1||t.name==="length"&&w.value==="0")){p===null&&(p=s(t,m)),t=wt;break}l(),t=C.match;break}case"Keyword":{let G=t.name;if(w!==null){let C=w.value;if(C.indexOf("\\")!==-1&&(C=C.replace(/\\[09].*$/,"")),qc(C,G)){c(),t=mt;break}}t=wt;break}case"AtKeyword":case"Function":if(w!==null&&qc(w.value,t.name)){c(),t=mt;break}t=wt;break;case"Token":if(w!==null&&w.value===t.value){c(),t=mt;break}t=wt;break;case"Comma":w!==null&&w.type===18?vd(E.token)?t=wt:(c(),t=Sd(w)?wt:mt):t=vd(E.token)||Sd(w)?mt:wt;break;case"String":let D="",$=x;for(;$<o.length&&D.length<t.value.length;$++)D+=o[$].value;if(qc(D,t.value)){for(;x<$;)c();t=mt}else t=wt;break;default:throw new Error("Unknown node type: "+t.type)}switch(Yy+=f,k){case null:console.warn("[csstree-match] BREAK after "+kd+" iterations"),k=qy,E=null;break;case yd:for(;d!==null;)u();break;default:E=null}return{tokens:o,reason:k,iterations:f,match:E,longestMatch:T}}function xd(o,t,e){let n=Jy(o,t,e||{});if(n.match===null)return n;let a=n.match,s=n.match={syntax:t.syntax||null,match:[]},i=[s];for(a=Vy(a).prev;a!==null;){switch(a.type){case al:s.match.push(s={syntax:a.syntax,match:[]}),i.push(s);break;case um:i.pop(),s=i[i.length-1];break;default:s.match.push({syntax:a.syntax||null,token:a.token.value,node:a.token.node})}a=a.prev}return n}var hm={};Q(hm,{getTrace:()=>dm,isKeyword:()=>Qy,isProperty:()=>Zy,isType:()=>Xy});function dm(o){function t(a){return a===null?!1:a.type==="Type"||a.type==="Property"||a.type==="Keyword"}function e(a){if(Array.isArray(a.match)){for(let s=0;s<a.match.length;s++)if(e(a.match[s]))return t(a.syntax)&&n.unshift(a.syntax),!0}else if(a.node===o)return n=t(a.syntax)?[a.syntax]:[],!0;return!1}let n=null;return this.matched!==null&&e(this.matched),n}function Xy(o,t){return Nl(this,o,e=>e.type==="Type"&&e.name===t)}function Zy(o,t){return Nl(this,o,e=>e.type==="Property"&&e.name===t)}function Qy(o){return Nl(this,o,t=>t.type==="Keyword")}function Nl(o,t,e){let n=dm.call(o,t);return n===null?!1:n.some(e)}function mm(o){return"node"in o?o.node:mm(o.match[0])}function pm(o){return"node"in o?o.node:pm(o.match[o.match.length-1])}function jd(o,t,e,n,a){function s(r){if(r.syntax!==null&&r.syntax.type===n&&r.syntax.name===a){let c=mm(r),l=pm(r);o.syntax.walk(t,function(u,d,h){if(u===c){let m=new Ft;do{if(m.appendData(d.data),d.data===l)break;d=d.next}while(d!==null);i.push({parent:h,nodes:m})}})}Array.isArray(r.match)&&r.match.forEach(s)}let i=[];return e.matched!==null&&s(e.matched),i}var{hasOwnProperty:va}=Object.prototype;function Yc(o){return typeof o=="number"&&isFinite(o)&&Math.floor(o)===o&&o>=0}function Td(o){return!!o&&Yc(o.offset)&&Yc(o.line)&&Yc(o.column)}function tk(o,t){return function(e,n){if(!e||e.constructor!==Object)return n(e,"Type of node should be an Object");for(let a in e){let s=!0;if(va.call(e,a)!==!1){if(a==="type")e.type!==o&&n(e,"Wrong node type `"+e.type+"`, expected `"+o+"`");else if(a==="loc"){if(e.loc===null)continue;if(e.loc&&e.loc.constructor===Object)if(typeof e.loc.source!="string")a+=".source";else if(!Td(e.loc.start))a+=".start";else if(!Td(e.loc.end))a+=".end";else continue;s=!1}else if(t.hasOwnProperty(a)){s=!1;for(let i=0;!s&&i<t[a].length;i++){let r=t[a][i];switch(r){case String:s=typeof e[a]=="string";break;case Boolean:s=typeof e[a]=="boolean";break;case null:s=e[a]===null;break;default:typeof r=="string"?s=e[a]&&e[a].type===r:Array.isArray(r)&&(s=e[a]instanceof Ft)}}}else n(e,"Unknown field `"+a+"` for "+o+" node type");s||n(e,"Bad value for `"+o+"."+a+"`")}}for(let a in t)va.call(t,a)&&va.call(e,a)===!1&&n(e,"Field `"+o+"."+a+"` is missed")}}function ek(o,t){let e=t.structure,n={type:String,loc:!0},a={type:'"'+o+'"'};for(let s in e){if(va.call(e,s)===!1)continue;let i=[],r=n[s]=Array.isArray(e[s])?e[s].slice():[e[s]];for(let c=0;c<r.length;c++){let l=r[c];if(l===String||l===Boolean)i.push(l.name);else if(l===null)i.push("null");else if(typeof l=="string")i.push("<"+l+">");else if(Array.isArray(l))i.push("List");else throw new Error("Wrong value `"+l+"` in `"+o+"."+s+"` structure definition")}a[s]=i.join(" | ")}return{docs:a,check:tk(o,n)}}function ok(o){let t={};if(o.node){for(let e in o.node)if(va.call(o.node,e)){let n=o.node[e];if(n.structure)t[e]=ek(e,n);else throw new Error("Missed `structure` field in `"+e+"` node type definition")}}return t}var nk=nl(Jd.join(" | "));function sl(o,t,e){let n={};for(let a in o)o[a].syntax&&(n[a]=e?o[a].syntax:$i(o[a].syntax,{compact:t}));return n}function ak(o,t,e){let n={};for(let[a,s]of Object.entries(o))n[a]={prelude:s.prelude&&(e?s.prelude.syntax:$i(s.prelude.syntax,{compact:t})),descriptors:s.descriptors&&sl(s.descriptors,t,e)};return n}function sk(o){for(let t=0;t<o.length;t++)if(o[t].value.toLowerCase()==="var(")return!0;return!1}function ge(o,t,e){return{matched:o,iterations:e,error:t,...hm}}function wn(o,t,e,n){let a=Fy(e,o.syntax),s;return sk(a)?ge(null,new Error("Matching for a tree with var() is not supported")):(n&&(s=xd(a,o.cssWideKeywordsSyntax,o)),(!n||!s.match)&&(s=xd(a,t.match,o),!s.match)?ge(null,new Bw(s.reason,t.syntax,e,s),s.iterations):ge(s.match,null,s.iterations))}var Ad=class{constructor(o,t,e){if(this.cssWideKeywordsSyntax=nk,this.syntax=t,this.generic=!1,this.atrules=Object.create(null),this.properties=Object.create(null),this.types=Object.create(null),this.structure=e||ok(o),o){if(o.types)for(let n in o.types)this.addType_(n,o.types[n]);if(o.generic){this.generic=!0;for(let n in cd)this.addType_(n,cd[n])}if(o.atrules)for(let n in o.atrules)this.addAtrule_(n,o.atrules[n]);if(o.properties)for(let n in o.properties)this.addProperty_(n,o.properties[n])}}checkStructure(o){function t(a,s){n.push({node:a,message:s})}let e=this.structure,n=[];return this.syntax.walk(o,function(a){e.hasOwnProperty(a.type)?e[a.type].check(a,t):t(a,"Unknown node type `"+a.type+"`")}),n.length?n:!1}createDescriptor(o,t,e,n=null){let a={type:t,name:e},s={type:t,name:e,parent:n,serializable:typeof o=="string"||o&&typeof o.type=="string",syntax:null,match:null};return typeof o=="function"?s.match=nl(o,a):(typeof o=="string"?Object.defineProperty(s,"syntax",{get(){return Object.defineProperty(s,"syntax",{value:Cl(o)}),s.syntax}}):s.syntax=o,Object.defineProperty(s,"match",{get(){return Object.defineProperty(s,"match",{value:nl(s.syntax,a)}),s.match}})),s}addAtrule_(o,t){!t||(this.atrules[o]={type:"Atrule",name:o,prelude:t.prelude?this.createDescriptor(t.prelude,"AtrulePrelude",o):null,descriptors:t.descriptors?Object.keys(t.descriptors).reduce((e,n)=>(e[n]=this.createDescriptor(t.descriptors[n],"AtruleDescriptor",n,o),e),Object.create(null)):null})}addProperty_(o,t){!t||(this.properties[o]=this.createDescriptor(t,"Property",o))}addType_(o,t){!t||(this.types[o]=this.createDescriptor(t,"Type",o))}checkAtruleName(o){if(!this.getAtrule(o))return new ma("Unknown at-rule","@"+o)}checkAtrulePrelude(o,t){let e=this.checkAtruleName(o);if(e)return e;let n=this.getAtrule(o);if(!n.prelude&&t)return new SyntaxError("At-rule `@"+o+"` should not contain a prelude");if(n.prelude&&!t&&!wn(this,n.prelude,"",!1).matched)return new SyntaxError("At-rule `@"+o+"` should contain a prelude")}checkAtruleDescriptorName(o,t){let e=this.checkAtruleName(o);if(e)return e;let n=this.getAtrule(o),a=$c(t);if(!n.descriptors)return new SyntaxError("At-rule `@"+o+"` has no known descriptors");if(!n.descriptors[a.name]&&!n.descriptors[a.basename])return new ma("Unknown at-rule descriptor",t)}checkPropertyName(o){if(!this.getProperty(o))return new ma("Unknown property",o)}matchAtrulePrelude(o,t){let e=this.checkAtrulePrelude(o,t);if(e)return ge(null,e);let n=this.getAtrule(o);return n.prelude?wn(this,n.prelude,t||"",!1):ge(null,null)}matchAtruleDescriptor(o,t,e){let n=this.checkAtruleDescriptorName(o,t);if(n)return ge(null,n);let a=this.getAtrule(o),s=$c(t);return wn(this,a.descriptors[s.name]||a.descriptors[s.basename],e,!1)}matchDeclaration(o){return o.type!=="Declaration"?ge(null,new Error("Not a Declaration node")):this.matchProperty(o.property,o.value)}matchProperty(o,t){if(id(o).custom)return ge(null,new Error("Lexer matching doesn't applicable for custom properties"));let e=this.checkPropertyName(o);return e?ge(null,e):wn(this,this.getProperty(o),t,!0)}matchType(o,t){let e=this.getType(o);return e?wn(this,e,t,!1):ge(null,new ma("Unknown type",o))}match(o,t){return typeof o!="string"&&(!o||!o.type)?ge(null,new ma("Bad syntax")):((typeof o=="string"||!o.match)&&(o=this.createDescriptor(o,"Type","anonymous")),wn(this,o,t,!1))}findValueFragments(o,t,e,n){return jd(this,t,this.matchProperty(o,t),e,n)}findDeclarationValueFragments(o,t,e){return jd(this,o.value,this.matchDeclaration(o),t,e)}findAllFragments(o,t,e){let n=[];return this.syntax.walk(o,{visit:"Declaration",enter:a=>{n.push.apply(n,this.findDeclarationValueFragments(a,t,e))}}),n}getAtrule(o,t=!0){let e=$c(o);return(e.vendor&&t?this.atrules[e.name]||this.atrules[e.basename]:this.atrules[e.name])||null}getAtrulePrelude(o,t=!0){let e=this.getAtrule(o,t);return e&&e.prelude||null}getAtruleDescriptor(o,t){return this.atrules.hasOwnProperty(o)&&this.atrules.declarators&&this.atrules[o].declarators[t]||null}getProperty(o,t=!0){let e=id(o);return(e.vendor&&t?this.properties[e.name]||this.properties[e.basename]:this.properties[e.name])||null}getType(o){return hasOwnProperty.call(this.types,o)?this.types[o]:null}validate(){function o(n,a,s,i){if(s.has(a))return s.get(a);s.set(a,!1),i.syntax!==null&&cm(i.syntax,function(r){if(r.type!=="Type"&&r.type!=="Property")return;let c=r.type==="Type"?n.types:n.properties,l=r.type==="Type"?t:e;(!hasOwnProperty.call(c,r.name)||o(n,r.name,l,c[r.name]))&&s.set(a,!0)},this)}let t=new Map,e=new Map;for(let n in this.types)o(this,n,t,this.types[n]);for(let n in this.properties)o(this,n,e,this.properties[n]);return t=[...t.keys()].filter(n=>t.get(n)),e=[...e.keys()].filter(n=>e.get(n)),t.length||e.length?{types:t,properties:e}:null}dump(o,t){return{generic:this.generic,types:sl(this.types,!t,o),properties:sl(this.properties,!t,o),atrules:ak(this.atrules,!t,o)}}toString(){return JSON.stringify(this.dump())}},{hasOwnProperty:Sn}=Object.prototype,ik={generic:!0,types:il,atrules:{prelude:Ed,descriptors:Ed},properties:il,parseContext:rk,scope:gm,atrule:["parse"],pseudo:["parse"],node:["name","structure","parse","generate","walkContext"]};function Wi(o){return o&&o.constructor===Object}function fm(o){return Wi(o)?{...o}:o}function rk(o,t){return Object.assign(o,t)}function gm(o,t){for(let e in t)Sn.call(t,e)&&(Wi(o[e])?gm(o[e],t[e]):o[e]=fm(t[e]));return o}function Cd(o,t){return typeof t=="string"&&/^\s*\|/.test(t)?typeof o=="string"?o+t:t.replace(/^\s*\|\s*/,""):t||null}function il(o,t){if(typeof t=="string")return Cd(o,t);let e={...o};for(let n in t)Sn.call(t,n)&&(e[n]=Cd(Sn.call(o,n)?o[n]:void 0,t[n]));return e}function Ed(o,t){let e=il(o,t);return!Wi(e)||Object.keys(e).length?e:null}function wa(o,t,e){for(let n in e)if(Sn.call(e,n)!==!1){if(e[n]===!0)Sn.call(t,n)&&(o[n]=fm(t[n]));else if(e[n]){if(typeof e[n]=="function"){let a=e[n];o[n]=a({},o[n]),o[n]=a(o[n]||{},t[n])}else if(Wi(e[n])){let a={};for(let s in o[n])a[s]=wa({},o[n][s],e[n]);for(let s in t[n])a[s]=wa(a[s]||{},t[n][s],e[n]);o[n]=a}else if(Array.isArray(e[n])){let a={},s=e[n].reduce(function(i,r){return i[r]=!0,i},{});for(let[i,r]of Object.entries(o[n]||{}))a[i]={},r&&wa(a[i],r,s);for(let i in t[n])Sn.call(t[n],i)&&(a[i]||(a[i]={}),t[n]&&t[n][i]&&wa(a[i],t[n][i],s));o[n]=a}}}return o}var rl=(o,t)=>wa(o,t,ik);function bm(o){let t=kw(o),e=Rw(o),n=Nw(o),{fromPlainObject:a,toPlainObject:s}=Ow(e),i={lexer:null,createLexer:r=>new Ad(r,i,i.lexer.structure),tokenize:Bi,parse:t,generate:n,walk:e,find:e.find,findLast:e.findLast,findAll:e.findAll,fromPlainObject:a,toPlainObject:s,fork(r){let c=rl({},o);return bm(typeof r=="function"?r(c,Object.assign):rl(c,r))}};return i.lexer=new Ad({generic:!0,types:o.types,atrules:o.atrules,properties:o.properties,node:o.node},i),i}var ck=o=>bm(rl({},o)),lk={generic:!0,types:{"absolute-size":"xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large","alpha-value":"<number>|<percentage>","angle-percentage":"<angle>|<percentage>","angular-color-hint":"<angle-percentage>","angular-color-stop":"<color>&&<color-stop-angle>?","angular-color-stop-list":"[<angular-color-stop> [, <angular-color-hint>]?]# , <angular-color-stop>","animateable-feature":"scroll-position|contents|<custom-ident>",attachment:"scroll|fixed|local","attr()":"attr( <attr-name> <type-or-unit>? [, <attr-fallback>]? )","attr-matcher":"['~'|'|'|'^'|'$'|'*']? '='","attr-modifier":"i|s","attribute-selector":"'[' <wq-name> ']'|'[' <wq-name> <attr-matcher> [<string-token>|<ident-token>] <attr-modifier>? ']'","auto-repeat":"repeat( [auto-fill|auto-fit] , [<line-names>? <fixed-size>]+ <line-names>? )","auto-track-list":"[<line-names>? [<fixed-size>|<fixed-repeat>]]* <line-names>? <auto-repeat> [<line-names>? [<fixed-size>|<fixed-repeat>]]* <line-names>?","baseline-position":"[first|last]? baseline","basic-shape":"<inset()>|<circle()>|<ellipse()>|<polygon()>|<path()>","bg-image":"none|<image>","bg-layer":"<bg-image>||<bg-position> [/ <bg-size>]?||<repeat-style>||<attachment>||<box>||<box>","bg-position":"[[left|center|right|top|bottom|<length-percentage>]|[left|center|right|<length-percentage>] [top|center|bottom|<length-percentage>]|[center|[left|right] <length-percentage>?]&&[center|[top|bottom] <length-percentage>?]]","bg-size":"[<length-percentage>|auto]{1,2}|cover|contain","blur()":"blur( <length> )","blend-mode":"normal|multiply|screen|overlay|darken|lighten|color-dodge|color-burn|hard-light|soft-light|difference|exclusion|hue|saturation|color|luminosity",box:"border-box|padding-box|content-box","brightness()":"brightness( <number-percentage> )","calc()":"calc( <calc-sum> )","calc-sum":"<calc-product> [['+'|'-'] <calc-product>]*","calc-product":"<calc-value> ['*' <calc-value>|'/' <number>]*","calc-value":"<number>|<dimension>|<percentage>|( <calc-sum> )","cf-final-image":"<image>|<color>","cf-mixing-image":"<percentage>?&&<image>","circle()":"circle( [<shape-radius>]? [at <position>]? )","clamp()":"clamp( <calc-sum>#{3} )","class-selector":"'.' <ident-token>","clip-source":"<url>",color:"<rgb()>|<rgba()>|<hsl()>|<hsla()>|<hwb()>|<lab()>|<lch()>|<hex-color>|<named-color>|currentcolor|<deprecated-system-color>","color-stop":"<color-stop-length>|<color-stop-angle>","color-stop-angle":"<angle-percentage>{1,2}","color-stop-length":"<length-percentage>{1,2}","color-stop-list":"[<linear-color-stop> [, <linear-color-hint>]?]# , <linear-color-stop>",combinator:"'>'|'+'|'~'|['||']","common-lig-values":"[common-ligatures|no-common-ligatures]","compat-auto":"searchfield|textarea|push-button|slider-horizontal|checkbox|radio|square-button|menulist|listbox|meter|progress-bar|button","composite-style":"clear|copy|source-over|source-in|source-out|source-atop|destination-over|destination-in|destination-out|destination-atop|xor","compositing-operator":"add|subtract|intersect|exclude","compound-selector":"[<type-selector>? <subclass-selector>* [<pseudo-element-selector> <pseudo-class-selector>*]*]!","compound-selector-list":"<compound-selector>#","complex-selector":"<compound-selector> [<combinator>? <compound-selector>]*","complex-selector-list":"<complex-selector>#","conic-gradient()":"conic-gradient( [from <angle>]? [at <position>]? , <angular-color-stop-list> )","contextual-alt-values":"[contextual|no-contextual]","content-distribution":"space-between|space-around|space-evenly|stretch","content-list":"[<string>|contents|<image>|<counter>|<quote>|<target>|<leader()>|<attr()>]+","content-position":"center|start|end|flex-start|flex-end","content-replacement":"<image>","contrast()":"contrast( [<number-percentage>] )",counter:"<counter()>|<counters()>","counter()":"counter( <counter-name> , <counter-style>? )","counter-name":"<custom-ident>","counter-style":"<counter-style-name>|symbols( )","counter-style-name":"<custom-ident>","counters()":"counters( <counter-name> , <string> , <counter-style>? )","cross-fade()":"cross-fade( <cf-mixing-image> , <cf-final-image>? )","cubic-bezier-timing-function":"ease|ease-in|ease-out|ease-in-out|cubic-bezier( <number [0,1]> , <number> , <number [0,1]> , <number> )","deprecated-system-color":"ActiveBorder|ActiveCaption|AppWorkspace|Background|ButtonFace|ButtonHighlight|ButtonShadow|ButtonText|CaptionText|GrayText|Highlight|HighlightText|InactiveBorder|InactiveCaption|InactiveCaptionText|InfoBackground|InfoText|Menu|MenuText|Scrollbar|ThreeDDarkShadow|ThreeDFace|ThreeDHighlight|ThreeDLightShadow|ThreeDShadow|Window|WindowFrame|WindowText","discretionary-lig-values":"[discretionary-ligatures|no-discretionary-ligatures]","display-box":"contents|none","display-inside":"flow|flow-root|table|flex|grid|ruby","display-internal":"table-row-group|table-header-group|table-footer-group|table-row|table-cell|table-column-group|table-column|table-caption|ruby-base|ruby-text|ruby-base-container|ruby-text-container","display-legacy":"inline-block|inline-list-item|inline-table|inline-flex|inline-grid","display-listitem":"<display-outside>?&&[flow|flow-root]?&&list-item","display-outside":"block|inline|run-in","drop-shadow()":"drop-shadow( <length>{2,3} <color>? )","east-asian-variant-values":"[jis78|jis83|jis90|jis04|simplified|traditional]","east-asian-width-values":"[full-width|proportional-width]","element()":"element( <custom-ident> , [first|start|last|first-except]? )|element( <id-selector> )","ellipse()":"ellipse( [<shape-radius>{2}]? [at <position>]? )","ending-shape":"circle|ellipse","env()":"env( <custom-ident> , <declaration-value>? )","explicit-track-list":"[<line-names>? <track-size>]+ <line-names>?","family-name":"<string>|<custom-ident>+","feature-tag-value":"<string> [<integer>|on|off]?","feature-type":"@stylistic|@historical-forms|@styleset|@character-variant|@swash|@ornaments|@annotation","feature-value-block":"<feature-type> '{' <feature-value-declaration-list> '}'","feature-value-block-list":"<feature-value-block>+","feature-value-declaration":"<custom-ident> : <integer>+ ;","feature-value-declaration-list":"<feature-value-declaration>","feature-value-name":"<custom-ident>","fill-rule":"nonzero|evenodd","filter-function":"<blur()>|<brightness()>|<contrast()>|<drop-shadow()>|<grayscale()>|<hue-rotate()>|<invert()>|<opacity()>|<saturate()>|<sepia()>","filter-function-list":"[<filter-function>|<url>]+","final-bg-layer":"<'background-color'>||<bg-image>||<bg-position> [/ <bg-size>]?||<repeat-style>||<attachment>||<box>||<box>","fit-content()":"fit-content( [<length>|<percentage>] )","fixed-breadth":"<length-percentage>","fixed-repeat":"repeat( [<integer [1,\u221E]>] , [<line-names>? <fixed-size>]+ <line-names>? )","fixed-size":"<fixed-breadth>|minmax( <fixed-breadth> , <track-breadth> )|minmax( <inflexible-breadth> , <fixed-breadth> )","font-stretch-absolute":"normal|ultra-condensed|extra-condensed|condensed|semi-condensed|semi-expanded|expanded|extra-expanded|ultra-expanded|<percentage>","font-variant-css21":"[normal|small-caps]","font-weight-absolute":"normal|bold|<number [1,1000]>","frequency-percentage":"<frequency>|<percentage>","general-enclosed":"[<function-token> <any-value> )]|( <ident> <any-value> )","generic-family":"serif|sans-serif|cursive|fantasy|monospace|-apple-system","generic-name":"serif|sans-serif|cursive|fantasy|monospace","geometry-box":"<shape-box>|fill-box|stroke-box|view-box",gradient:"<linear-gradient()>|<repeating-linear-gradient()>|<radial-gradient()>|<repeating-radial-gradient()>|<conic-gradient()>|<repeating-conic-gradient()>|<-legacy-gradient>","grayscale()":"grayscale( <number-percentage> )","grid-line":"auto|<custom-ident>|[<integer>&&<custom-ident>?]|[span&&[<integer>||<custom-ident>]]","historical-lig-values":"[historical-ligatures|no-historical-ligatures]","hsl()":"hsl( <hue> <percentage> <percentage> [/ <alpha-value>]? )|hsl( <hue> , <percentage> , <percentage> , <alpha-value>? )","hsla()":"hsla( <hue> <percentage> <percentage> [/ <alpha-value>]? )|hsla( <hue> , <percentage> , <percentage> , <alpha-value>? )",hue:"<number>|<angle>","hue-rotate()":"hue-rotate( <angle> )","hwb()":"hwb( [<hue>|none] [<percentage>|none] [<percentage>|none] [/ [<alpha-value>|none]]? )",image:"<url>|<image()>|<image-set()>|<element()>|<paint()>|<cross-fade()>|<gradient>","image()":"image( <image-tags>? [<image-src>? , <color>?]! )","image-set()":"image-set( <image-set-option># )","image-set-option":"[<image>|<string>] [<resolution>||type( <string> )]","image-src":"<url>|<string>","image-tags":"ltr|rtl","inflexible-breadth":"<length>|<percentage>|min-content|max-content|auto","inset()":"inset( <length-percentage>{1,4} [round <'border-radius'>]? )","invert()":"invert( <number-percentage> )","keyframes-name":"<custom-ident>|<string>","keyframe-block":"<keyframe-selector># { <declaration-list> }","keyframe-block-list":"<keyframe-block>+","keyframe-selector":"from|to|<percentage>","layer()":"layer( <layer-name> )","layer-name":"<ident> ['.' <ident>]*","leader()":"leader( <leader-type> )","leader-type":"dotted|solid|space|<string>","length-percentage":"<length>|<percentage>","line-names":"'[' <custom-ident>* ']'","line-name-list":"[<line-names>|<name-repeat>]+","line-style":"none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset","line-width":"<length>|thin|medium|thick","linear-color-hint":"<length-percentage>","linear-color-stop":"<color> <color-stop-length>?","linear-gradient()":"linear-gradient( [<angle>|to <side-or-corner>]? , <color-stop-list> )","mask-layer":"<mask-reference>||<position> [/ <bg-size>]?||<repeat-style>||<geometry-box>||[<geometry-box>|no-clip]||<compositing-operator>||<masking-mode>","mask-position":"[<length-percentage>|left|center|right] [<length-percentage>|top|center|bottom]?","mask-reference":"none|<image>|<mask-source>","mask-source":"<url>","masking-mode":"alpha|luminance|match-source","matrix()":"matrix( <number>#{6} )","matrix3d()":"matrix3d( <number>#{16} )","max()":"max( <calc-sum># )","media-and":"<media-in-parens> [and <media-in-parens>]+","media-condition":"<media-not>|<media-and>|<media-or>|<media-in-parens>","media-condition-without-or":"<media-not>|<media-and>|<media-in-parens>","media-feature":"( [<mf-plain>|<mf-boolean>|<mf-range>] )","media-in-parens":"( <media-condition> )|<media-feature>|<general-enclosed>","media-not":"not <media-in-parens>","media-or":"<media-in-parens> [or <media-in-parens>]+","media-query":"<media-condition>|[not|only]? <media-type> [and <media-condition-without-or>]?","media-query-list":"<media-query>#","media-type":"<ident>","mf-boolean":"<mf-name>","mf-name":"<ident>","mf-plain":"<mf-name> : <mf-value>","mf-range":"<mf-name> ['<'|'>']? '='? <mf-value>|<mf-value> ['<'|'>']? '='? <mf-name>|<mf-value> '<' '='? <mf-name> '<' '='? <mf-value>|<mf-value> '>' '='? <mf-name> '>' '='? <mf-value>","mf-value":"<number>|<dimension>|<ident>|<ratio>","min()":"min( <calc-sum># )","minmax()":"minmax( [<length>|<percentage>|min-content|max-content|auto] , [<length>|<percentage>|<flex>|min-content|max-content|auto] )","name-repeat":"repeat( [<integer [1,\u221E]>|auto-fill] , <line-names>+ )","named-color":"transparent|aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgreen|darkgrey|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|green|greenyellow|grey|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgreen|lightgrey|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen|<-non-standard-color>","namespace-prefix":"<ident>","ns-prefix":"[<ident-token>|'*']? '|'","number-percentage":"<number>|<percentage>","numeric-figure-values":"[lining-nums|oldstyle-nums]","numeric-fraction-values":"[diagonal-fractions|stacked-fractions]","numeric-spacing-values":"[proportional-nums|tabular-nums]",nth:"<an-plus-b>|even|odd","opacity()":"opacity( [<number-percentage>] )","overflow-position":"unsafe|safe","outline-radius":"<length>|<percentage>","page-body":"<declaration>? [; <page-body>]?|<page-margin-box> <page-body>","page-margin-box":"<page-margin-box-type> '{' <declaration-list> '}'","page-margin-box-type":"@top-left-corner|@top-left|@top-center|@top-right|@top-right-corner|@bottom-left-corner|@bottom-left|@bottom-center|@bottom-right|@bottom-right-corner|@left-top|@left-middle|@left-bottom|@right-top|@right-middle|@right-bottom","page-selector-list":"[<page-selector>#]?","page-selector":"<pseudo-page>+|<ident> <pseudo-page>*","page-size":"A5|A4|A3|B5|B4|JIS-B5|JIS-B4|letter|legal|ledger","path()":"path( [<fill-rule> ,]? <string> )","paint()":"paint( <ident> , <declaration-value>? )","perspective()":"perspective( <length> )","polygon()":"polygon( <fill-rule>? , [<length-percentage> <length-percentage>]# )",position:"[[left|center|right]||[top|center|bottom]|[left|center|right|<length-percentage>] [top|center|bottom|<length-percentage>]?|[[left|right] <length-percentage>]&&[[top|bottom] <length-percentage>]]","pseudo-class-selector":"':' <ident-token>|':' <function-token> <any-value> ')'","pseudo-element-selector":"':' <pseudo-class-selector>","pseudo-page":": [left|right|first|blank]",quote:"open-quote|close-quote|no-open-quote|no-close-quote","radial-gradient()":"radial-gradient( [<ending-shape>||<size>]? [at <position>]? , <color-stop-list> )","relative-selector":"<combinator>? <complex-selector>","relative-selector-list":"<relative-selector>#","relative-size":"larger|smaller","repeat-style":"repeat-x|repeat-y|[repeat|space|round|no-repeat]{1,2}","repeating-conic-gradient()":"repeating-conic-gradient( [from <angle>]? [at <position>]? , <angular-color-stop-list> )","repeating-linear-gradient()":"repeating-linear-gradient( [<angle>|to <side-or-corner>]? , <color-stop-list> )","repeating-radial-gradient()":"repeating-radial-gradient( [<ending-shape>||<size>]? [at <position>]? , <color-stop-list> )","rgb()":"rgb( <percentage>{3} [/ <alpha-value>]? )|rgb( <number>{3} [/ <alpha-value>]? )|rgb( <percentage>#{3} , <alpha-value>? )|rgb( <number>#{3} , <alpha-value>? )","rgba()":"rgba( <percentage>{3} [/ <alpha-value>]? )|rgba( <number>{3} [/ <alpha-value>]? )|rgba( <percentage>#{3} , <alpha-value>? )|rgba( <number>#{3} , <alpha-value>? )","rotate()":"rotate( [<angle>|<zero>] )","rotate3d()":"rotate3d( <number> , <number> , <number> , [<angle>|<zero>] )","rotateX()":"rotateX( [<angle>|<zero>] )","rotateY()":"rotateY( [<angle>|<zero>] )","rotateZ()":"rotateZ( [<angle>|<zero>] )","saturate()":"saturate( <number-percentage> )","scale()":"scale( <number> , <number>? )","scale3d()":"scale3d( <number> , <number> , <number> )","scaleX()":"scaleX( <number> )","scaleY()":"scaleY( <number> )","scaleZ()":"scaleZ( <number> )","self-position":"center|start|end|self-start|self-end|flex-start|flex-end","shape-radius":"<length-percentage>|closest-side|farthest-side","skew()":"skew( [<angle>|<zero>] , [<angle>|<zero>]? )","skewX()":"skewX( [<angle>|<zero>] )","skewY()":"skewY( [<angle>|<zero>] )","sepia()":"sepia( <number-percentage> )",shadow:"inset?&&<length>{2,4}&&<color>?","shadow-t":"[<length>{2,3}&&<color>?]",shape:"rect( <top> , <right> , <bottom> , <left> )|rect( <top> <right> <bottom> <left> )","shape-box":"<box>|margin-box","side-or-corner":"[left|right]||[top|bottom]","single-animation":"<time>||<easing-function>||<time>||<single-animation-iteration-count>||<single-animation-direction>||<single-animation-fill-mode>||<single-animation-play-state>||[none|<keyframes-name>]","single-animation-direction":"normal|reverse|alternate|alternate-reverse","single-animation-fill-mode":"none|forwards|backwards|both","single-animation-iteration-count":"infinite|<number>","single-animation-play-state":"running|paused","single-animation-timeline":"auto|none|<timeline-name>","single-transition":"[none|<single-transition-property>]||<time>||<easing-function>||<time>","single-transition-property":"all|<custom-ident>",size:"closest-side|farthest-side|closest-corner|farthest-corner|<length>|<length-percentage>{2}","step-position":"jump-start|jump-end|jump-none|jump-both|start|end","step-timing-function":"step-start|step-end|steps( <integer> [, <step-position>]? )","subclass-selector":"<id-selector>|<class-selector>|<attribute-selector>|<pseudo-class-selector>","supports-condition":"not <supports-in-parens>|<supports-in-parens> [and <supports-in-parens>]*|<supports-in-parens> [or <supports-in-parens>]*","supports-in-parens":"( <supports-condition> )|<supports-feature>|<general-enclosed>","supports-feature":"<supports-decl>|<supports-selector-fn>","supports-decl":"( <declaration> )","supports-selector-fn":"selector( <complex-selector> )",symbol:"<string>|<image>|<custom-ident>",target:"<target-counter()>|<target-counters()>|<target-text()>","target-counter()":"target-counter( [<string>|<url>] , <custom-ident> , <counter-style>? )","target-counters()":"target-counters( [<string>|<url>] , <custom-ident> , <string> , <counter-style>? )","target-text()":"target-text( [<string>|<url>] , [content|before|after|first-letter]? )","time-percentage":"<time>|<percentage>","timeline-name":"<custom-ident>|<string>","easing-function":"linear|<cubic-bezier-timing-function>|<step-timing-function>","track-breadth":"<length-percentage>|<flex>|min-content|max-content|auto","track-list":"[<line-names>? [<track-size>|<track-repeat>]]+ <line-names>?","track-repeat":"repeat( [<integer [1,\u221E]>] , [<line-names>? <track-size>]+ <line-names>? )","track-size":"<track-breadth>|minmax( <inflexible-breadth> , <track-breadth> )|fit-content( [<length>|<percentage>] )","transform-function":"<matrix()>|<translate()>|<translateX()>|<translateY()>|<scale()>|<scaleX()>|<scaleY()>|<rotate()>|<skew()>|<skewX()>|<skewY()>|<matrix3d()>|<translate3d()>|<translateZ()>|<scale3d()>|<scaleZ()>|<rotate3d()>|<rotateX()>|<rotateY()>|<rotateZ()>|<perspective()>","transform-list":"<transform-function>+","translate()":"translate( <length-percentage> , <length-percentage>? )","translate3d()":"translate3d( <length-percentage> , <length-percentage> , <length> )","translateX()":"translateX( <length-percentage> )","translateY()":"translateY( <length-percentage> )","translateZ()":"translateZ( <length> )","type-or-unit":"string|color|url|integer|number|length|angle|time|frequency|cap|ch|em|ex|ic|lh|rlh|rem|vb|vi|vw|vh|vmin|vmax|mm|Q|cm|in|pt|pc|px|deg|grad|rad|turn|ms|s|Hz|kHz|%","type-selector":"<wq-name>|<ns-prefix>? '*'","var()":"var( <custom-property-name> , <declaration-value>? )","viewport-length":"auto|<length-percentage>","visual-box":"content-box|padding-box|border-box","wq-name":"<ns-prefix>? <ident-token>","-legacy-gradient":"<-webkit-gradient()>|<-legacy-linear-gradient>|<-legacy-repeating-linear-gradient>|<-legacy-radial-gradient>|<-legacy-repeating-radial-gradient>","-legacy-linear-gradient":"-moz-linear-gradient( <-legacy-linear-gradient-arguments> )|-webkit-linear-gradient( <-legacy-linear-gradient-arguments> )|-o-linear-gradient( <-legacy-linear-gradient-arguments> )","-legacy-repeating-linear-gradient":"-moz-repeating-linear-gradient( <-legacy-linear-gradient-arguments> )|-webkit-repeating-linear-gradient( <-legacy-linear-gradient-arguments> )|-o-repeating-linear-gradient( <-legacy-linear-gradient-arguments> )","-legacy-linear-gradient-arguments":"[<angle>|<side-or-corner>]? , <color-stop-list>","-legacy-radial-gradient":"-moz-radial-gradient( <-legacy-radial-gradient-arguments> )|-webkit-radial-gradient( <-legacy-radial-gradient-arguments> )|-o-radial-gradient( <-legacy-radial-gradient-arguments> )","-legacy-repeating-radial-gradient":"-moz-repeating-radial-gradient( <-legacy-radial-gradient-arguments> )|-webkit-repeating-radial-gradient( <-legacy-radial-gradient-arguments> )|-o-repeating-radial-gradient( <-legacy-radial-gradient-arguments> )","-legacy-radial-gradient-arguments":"[<position> ,]? [[[<-legacy-radial-gradient-shape>||<-legacy-radial-gradient-size>]|[<length>|<percentage>]{2}] ,]? <color-stop-list>","-legacy-radial-gradient-size":"closest-side|closest-corner|farthest-side|farthest-corner|contain|cover","-legacy-radial-gradient-shape":"circle|ellipse","-non-standard-font":"-apple-system-body|-apple-system-headline|-apple-system-subheadline|-apple-system-caption1|-apple-system-caption2|-apple-system-footnote|-apple-system-short-body|-apple-system-short-headline|-apple-system-short-subheadline|-apple-system-short-caption1|-apple-system-short-footnote|-apple-system-tall-body","-non-standard-color":"-moz-ButtonDefault|-moz-ButtonHoverFace|-moz-ButtonHoverText|-moz-CellHighlight|-moz-CellHighlightText|-moz-Combobox|-moz-ComboboxText|-moz-Dialog|-moz-DialogText|-moz-dragtargetzone|-moz-EvenTreeRow|-moz-Field|-moz-FieldText|-moz-html-CellHighlight|-moz-html-CellHighlightText|-moz-mac-accentdarkestshadow|-moz-mac-accentdarkshadow|-moz-mac-accentface|-moz-mac-accentlightesthighlight|-moz-mac-accentlightshadow|-moz-mac-accentregularhighlight|-moz-mac-accentregularshadow|-moz-mac-chrome-active|-moz-mac-chrome-inactive|-moz-mac-focusring|-moz-mac-menuselect|-moz-mac-menushadow|-moz-mac-menutextselect|-moz-MenuHover|-moz-MenuHoverText|-moz-MenuBarText|-moz-MenuBarHoverText|-moz-nativehyperlinktext|-moz-OddTreeRow|-moz-win-communicationstext|-moz-win-mediatext|-moz-activehyperlinktext|-moz-default-background-color|-moz-default-color|-moz-hyperlinktext|-moz-visitedhyperlinktext|-webkit-activelink|-webkit-focus-ring-color|-webkit-link|-webkit-text","-non-standard-image-rendering":"optimize-contrast|-moz-crisp-edges|-o-crisp-edges|-webkit-optimize-contrast","-non-standard-overflow":"-moz-scrollbars-none|-moz-scrollbars-horizontal|-moz-scrollbars-vertical|-moz-hidden-unscrollable","-non-standard-width":"fill-available|min-intrinsic|intrinsic|-moz-available|-moz-fit-content|-moz-min-content|-moz-max-content|-webkit-min-content|-webkit-max-content","-webkit-gradient()":"-webkit-gradient( <-webkit-gradient-type> , <-webkit-gradient-point> [, <-webkit-gradient-point>|, <-webkit-gradient-radius> , <-webkit-gradient-point>] [, <-webkit-gradient-radius>]? [, <-webkit-gradient-color-stop>]* )","-webkit-gradient-color-stop":"from( <color> )|color-stop( [<number-zero-one>|<percentage>] , <color> )|to( <color> )","-webkit-gradient-point":"[left|center|right|<length-percentage>] [top|center|bottom|<length-percentage>]","-webkit-gradient-radius":"<length>|<percentage>","-webkit-gradient-type":"linear|radial","-webkit-mask-box-repeat":"repeat|stretch|round","-webkit-mask-clip-style":"border|border-box|padding|padding-box|content|content-box|text","-ms-filter-function-list":"<-ms-filter-function>+","-ms-filter-function":"<-ms-filter-function-progid>|<-ms-filter-function-legacy>","-ms-filter-function-progid":"'progid:' [<ident-token> '.']* [<ident-token>|<function-token> <any-value>? )]","-ms-filter-function-legacy":"<ident-token>|<function-token> <any-value>? )","-ms-filter":"<string>",age:"child|young|old","attr-name":"<wq-name>","attr-fallback":"<any-value>","bg-clip":"<box>|border|text","border-radius":"<length-percentage>{1,2}",bottom:"<length>|auto","generic-voice":"[<age>? <gender> <integer>?]",gender:"male|female|neutral","lab()":"lab( [<percentage>|<number>|none] [<percentage>|<number>|none] [<percentage>|<number>|none] [/ [<alpha-value>|none]]? )","lch()":"lch( [<percentage>|<number>|none] [<percentage>|<number>|none] [<hue>|none] [/ [<alpha-value>|none]]? )",left:"<length>|auto","mask-image":"<mask-reference>#",paint:"none|<color>|<url> [none|<color>]?|context-fill|context-stroke",ratio:"<number [0,\u221E]> [/ <number [0,\u221E]>]?","reversed-counter-name":"reversed( <counter-name> )",right:"<length>|auto","svg-length":"<percentage>|<length>|<number>","svg-writing-mode":"lr-tb|rl-tb|tb-rl|lr|rl|tb",top:"<length>|auto","track-group":"'(' [<string>* <track-minmax> <string>*]+ ')' ['[' <positive-integer> ']']?|<track-minmax>","track-list-v0":"[<string>* <track-group> <string>*]+|none","track-minmax":"minmax( <track-breadth> , <track-breadth> )|auto|<track-breadth>|fit-content",x:"<number>",y:"<number>",declaration:"<ident-token> : <declaration-value>? ['!' important]?","declaration-list":"[<declaration>? ';']* <declaration>?",url:"url( <string> <url-modifier>* )|<url-token>","url-modifier":"<ident>|<function-token> <any-value> )","number-zero-one":"<number [0,1]>","number-one-or-greater":"<number [1,\u221E]>","positive-integer":"<integer [0,\u221E]>","-non-standard-display":"-ms-inline-flexbox|-ms-grid|-ms-inline-grid|-webkit-flex|-webkit-inline-flex|-webkit-box|-webkit-inline-box|-moz-inline-stack|-moz-box|-moz-inline-box"},properties:{"--*":"<declaration-value>","-ms-accelerator":"false|true","-ms-block-progression":"tb|rl|bt|lr","-ms-content-zoom-chaining":"none|chained","-ms-content-zooming":"none|zoom","-ms-content-zoom-limit":"<'-ms-content-zoom-limit-min'> <'-ms-content-zoom-limit-max'>","-ms-content-zoom-limit-max":"<percentage>","-ms-content-zoom-limit-min":"<percentage>","-ms-content-zoom-snap":"<'-ms-content-zoom-snap-type'>||<'-ms-content-zoom-snap-points'>","-ms-content-zoom-snap-points":"snapInterval( <percentage> , <percentage> )|snapList( <percentage># )","-ms-content-zoom-snap-type":"none|proximity|mandatory","-ms-filter":"<string>","-ms-flow-from":"[none|<custom-ident>]#","-ms-flow-into":"[none|<custom-ident>]#","-ms-grid-columns":"none|<track-list>|<auto-track-list>","-ms-grid-rows":"none|<track-list>|<auto-track-list>","-ms-high-contrast-adjust":"auto|none","-ms-hyphenate-limit-chars":"auto|<integer>{1,3}","-ms-hyphenate-limit-lines":"no-limit|<integer>","-ms-hyphenate-limit-zone":"<percentage>|<length>","-ms-ime-align":"auto|after","-ms-overflow-style":"auto|none|scrollbar|-ms-autohiding-scrollbar","-ms-scrollbar-3dlight-color":"<color>","-ms-scrollbar-arrow-color":"<color>","-ms-scrollbar-base-color":"<color>","-ms-scrollbar-darkshadow-color":"<color>","-ms-scrollbar-face-color":"<color>","-ms-scrollbar-highlight-color":"<color>","-ms-scrollbar-shadow-color":"<color>","-ms-scrollbar-track-color":"<color>","-ms-scroll-chaining":"chained|none","-ms-scroll-limit":"<'-ms-scroll-limit-x-min'> <'-ms-scroll-limit-y-min'> <'-ms-scroll-limit-x-max'> <'-ms-scroll-limit-y-max'>","-ms-scroll-limit-x-max":"auto|<length>","-ms-scroll-limit-x-min":"<length>","-ms-scroll-limit-y-max":"auto|<length>","-ms-scroll-limit-y-min":"<length>","-ms-scroll-rails":"none|railed","-ms-scroll-snap-points-x":"snapInterval( <length-percentage> , <length-percentage> )|snapList( <length-percentage># )","-ms-scroll-snap-points-y":"snapInterval( <length-percentage> , <length-percentage> )|snapList( <length-percentage># )","-ms-scroll-snap-type":"none|proximity|mandatory","-ms-scroll-snap-x":"<'-ms-scroll-snap-type'> <'-ms-scroll-snap-points-x'>","-ms-scroll-snap-y":"<'-ms-scroll-snap-type'> <'-ms-scroll-snap-points-y'>","-ms-scroll-translation":"none|vertical-to-horizontal","-ms-text-autospace":"none|ideograph-alpha|ideograph-numeric|ideograph-parenthesis|ideograph-space","-ms-touch-select":"grippers|none","-ms-user-select":"none|element|text","-ms-wrap-flow":"auto|both|start|end|maximum|clear","-ms-wrap-margin":"<length>","-ms-wrap-through":"wrap|none","-moz-appearance":"none|button|button-arrow-down|button-arrow-next|button-arrow-previous|button-arrow-up|button-bevel|button-focus|caret|checkbox|checkbox-container|checkbox-label|checkmenuitem|dualbutton|groupbox|listbox|listitem|menuarrow|menubar|menucheckbox|menuimage|menuitem|menuitemtext|menulist|menulist-button|menulist-text|menulist-textfield|menupopup|menuradio|menuseparator|meterbar|meterchunk|progressbar|progressbar-vertical|progresschunk|progresschunk-vertical|radio|radio-container|radio-label|radiomenuitem|range|range-thumb|resizer|resizerpanel|scale-horizontal|scalethumbend|scalethumb-horizontal|scalethumbstart|scalethumbtick|scalethumb-vertical|scale-vertical|scrollbarbutton-down|scrollbarbutton-left|scrollbarbutton-right|scrollbarbutton-up|scrollbarthumb-horizontal|scrollbarthumb-vertical|scrollbartrack-horizontal|scrollbartrack-vertical|searchfield|separator|sheet|spinner|spinner-downbutton|spinner-textfield|spinner-upbutton|splitter|statusbar|statusbarpanel|tab|tabpanel|tabpanels|tab-scroll-arrow-back|tab-scroll-arrow-forward|textfield|textfield-multiline|toolbar|toolbarbutton|toolbarbutton-dropdown|toolbargripper|toolbox|tooltip|treeheader|treeheadercell|treeheadersortarrow|treeitem|treeline|treetwisty|treetwistyopen|treeview|-moz-mac-unified-toolbar|-moz-win-borderless-glass|-moz-win-browsertabbar-toolbox|-moz-win-communicationstext|-moz-win-communications-toolbox|-moz-win-exclude-glass|-moz-win-glass|-moz-win-mediatext|-moz-win-media-toolbox|-moz-window-button-box|-moz-window-button-box-maximized|-moz-window-button-close|-moz-window-button-maximize|-moz-window-button-minimize|-moz-window-button-restore|-moz-window-frame-bottom|-moz-window-frame-left|-moz-window-frame-right|-moz-window-titlebar|-moz-window-titlebar-maximized","-moz-binding":"<url>|none","-moz-border-bottom-colors":"<color>+|none","-moz-border-left-colors":"<color>+|none","-moz-border-right-colors":"<color>+|none","-moz-border-top-colors":"<color>+|none","-moz-context-properties":"none|[fill|fill-opacity|stroke|stroke-opacity]#","-moz-float-edge":"border-box|content-box|margin-box|padding-box","-moz-force-broken-image-icon":"0|1","-moz-image-region":"<shape>|auto","-moz-orient":"inline|block|horizontal|vertical","-moz-outline-radius":"<outline-radius>{1,4} [/ <outline-radius>{1,4}]?","-moz-outline-radius-bottomleft":"<outline-radius>","-moz-outline-radius-bottomright":"<outline-radius>","-moz-outline-radius-topleft":"<outline-radius>","-moz-outline-radius-topright":"<outline-radius>","-moz-stack-sizing":"ignore|stretch-to-fit","-moz-text-blink":"none|blink","-moz-user-focus":"ignore|normal|select-after|select-before|select-menu|select-same|select-all|none","-moz-user-input":"auto|none|enabled|disabled","-moz-user-modify":"read-only|read-write|write-only","-moz-window-dragging":"drag|no-drag","-moz-window-shadow":"default|menu|tooltip|sheet|none","-webkit-appearance":"none|button|button-bevel|caps-lock-indicator|caret|checkbox|default-button|inner-spin-button|listbox|listitem|media-controls-background|media-controls-fullscreen-background|media-current-time-display|media-enter-fullscreen-button|media-exit-fullscreen-button|media-fullscreen-button|media-mute-button|media-overlay-play-button|media-play-button|media-seek-back-button|media-seek-forward-button|media-slider|media-sliderthumb|media-time-remaining-display|media-toggle-closed-captions-button|media-volume-slider|media-volume-slider-container|media-volume-sliderthumb|menulist|menulist-button|menulist-text|menulist-textfield|meter|progress-bar|progress-bar-value|push-button|radio|scrollbarbutton-down|scrollbarbutton-left|scrollbarbutton-right|scrollbarbutton-up|scrollbargripper-horizontal|scrollbargripper-vertical|scrollbarthumb-horizontal|scrollbarthumb-vertical|scrollbartrack-horizontal|scrollbartrack-vertical|searchfield|searchfield-cancel-button|searchfield-decoration|searchfield-results-button|searchfield-results-decoration|slider-horizontal|slider-vertical|sliderthumb-horizontal|sliderthumb-vertical|square-button|textarea|textfield|-apple-pay-button","-webkit-border-before":"<'border-width'>||<'border-style'>||<color>","-webkit-border-before-color":"<color>","-webkit-border-before-style":"<'border-style'>","-webkit-border-before-width":"<'border-width'>","-webkit-box-reflect":"[above|below|right|left]? <length>? <image>?","-webkit-line-clamp":"none|<integer>","-webkit-mask":"[<mask-reference>||<position> [/ <bg-size>]?||<repeat-style>||[<box>|border|padding|content|text]||[<box>|border|padding|content]]#","-webkit-mask-attachment":"<attachment>#","-webkit-mask-clip":"[<box>|border|padding|content|text]#","-webkit-mask-composite":"<composite-style>#","-webkit-mask-image":"<mask-reference>#","-webkit-mask-origin":"[<box>|border|padding|content]#","-webkit-mask-position":"<position>#","-webkit-mask-position-x":"[<length-percentage>|left|center|right]#","-webkit-mask-position-y":"[<length-percentage>|top|center|bottom]#","-webkit-mask-repeat":"<repeat-style>#","-webkit-mask-repeat-x":"repeat|no-repeat|space|round","-webkit-mask-repeat-y":"repeat|no-repeat|space|round","-webkit-mask-size":"<bg-size>#","-webkit-overflow-scrolling":"auto|touch","-webkit-tap-highlight-color":"<color>","-webkit-text-fill-color":"<color>","-webkit-text-stroke":"<length>||<color>","-webkit-text-stroke-color":"<color>","-webkit-text-stroke-width":"<length>","-webkit-touch-callout":"default|none","-webkit-user-modify":"read-only|read-write|read-write-plaintext-only","accent-color":"auto|<color>","align-content":"normal|<baseline-position>|<content-distribution>|<overflow-position>? <content-position>","align-items":"normal|stretch|<baseline-position>|[<overflow-position>? <self-position>]","align-self":"auto|normal|stretch|<baseline-position>|<overflow-position>? <self-position>","align-tracks":"[normal|<baseline-position>|<content-distribution>|<overflow-position>? <content-position>]#",all:"initial|inherit|unset|revert|revert-layer",animation:"<single-animation>#","animation-delay":"<time>#","animation-direction":"<single-animation-direction>#","animation-duration":"<time>#","animation-fill-mode":"<single-animation-fill-mode>#","animation-iteration-count":"<single-animation-iteration-count>#","animation-name":"[none|<keyframes-name>]#","animation-play-state":"<single-animation-play-state>#","animation-timing-function":"<easing-function>#","animation-timeline":"<single-animation-timeline>#",appearance:"none|auto|textfield|menulist-button|<compat-auto>","aspect-ratio":"auto|<ratio>",azimuth:"<angle>|[[left-side|far-left|left|center-left|center|center-right|right|far-right|right-side]||behind]|leftwards|rightwards","backdrop-filter":"none|<filter-function-list>","backface-visibility":"visible|hidden",background:"[<bg-layer> ,]* <final-bg-layer>","background-attachment":"<attachment>#","background-blend-mode":"<blend-mode>#","background-clip":"<bg-clip>#","background-color":"<color>","background-image":"<bg-image>#","background-origin":"<box>#","background-position":"<bg-position>#","background-position-x":"[center|[[left|right|x-start|x-end]? <length-percentage>?]!]#","background-position-y":"[center|[[top|bottom|y-start|y-end]? <length-percentage>?]!]#","background-repeat":"<repeat-style>#","background-size":"<bg-size>#","block-overflow":"clip|ellipsis|<string>","block-size":"<'width'>",border:"<line-width>||<line-style>||<color>","border-block":"<'border-top-width'>||<'border-top-style'>||<color>","border-block-color":"<'border-top-color'>{1,2}","border-block-style":"<'border-top-style'>","border-block-width":"<'border-top-width'>","border-block-end":"<'border-top-width'>||<'border-top-style'>||<color>","border-block-end-color":"<'border-top-color'>","border-block-end-style":"<'border-top-style'>","border-block-end-width":"<'border-top-width'>","border-block-start":"<'border-top-width'>||<'border-top-style'>||<color>","border-block-start-color":"<'border-top-color'>","border-block-start-style":"<'border-top-style'>","border-block-start-width":"<'border-top-width'>","border-bottom":"<line-width>||<line-style>||<color>","border-bottom-color":"<'border-top-color'>","border-bottom-left-radius":"<length-percentage>{1,2}","border-bottom-right-radius":"<length-percentage>{1,2}","border-bottom-style":"<line-style>","border-bottom-width":"<line-width>","border-collapse":"collapse|separate","border-color":"<color>{1,4}","border-end-end-radius":"<length-percentage>{1,2}","border-end-start-radius":"<length-percentage>{1,2}","border-image":"<'border-image-source'>||<'border-image-slice'> [/ <'border-image-width'>|/ <'border-image-width'>? / <'border-image-outset'>]?||<'border-image-repeat'>","border-image-outset":"[<length>|<number>]{1,4}","border-image-repeat":"[stretch|repeat|round|space]{1,2}","border-image-slice":"<number-percentage>{1,4}&&fill?","border-image-source":"none|<image>","border-image-width":"[<length-percentage>|<number>|auto]{1,4}","border-inline":"<'border-top-width'>||<'border-top-style'>||<color>","border-inline-end":"<'border-top-width'>||<'border-top-style'>||<color>","border-inline-color":"<'border-top-color'>{1,2}","border-inline-style":"<'border-top-style'>","border-inline-width":"<'border-top-width'>","border-inline-end-color":"<'border-top-color'>","border-inline-end-style":"<'border-top-style'>","border-inline-end-width":"<'border-top-width'>","border-inline-start":"<'border-top-width'>||<'border-top-style'>||<color>","border-inline-start-color":"<'border-top-color'>","border-inline-start-style":"<'border-top-style'>","border-inline-start-width":"<'border-top-width'>","border-left":"<line-width>||<line-style>||<color>","border-left-color":"<color>","border-left-style":"<line-style>","border-left-width":"<line-width>","border-radius":"<length-percentage>{1,4} [/ <length-percentage>{1,4}]?","border-right":"<line-width>||<line-style>||<color>","border-right-color":"<color>","border-right-style":"<line-style>","border-right-width":"<line-width>","border-spacing":"<length> <length>?","border-start-end-radius":"<length-percentage>{1,2}","border-start-start-radius":"<length-percentage>{1,2}","border-style":"<line-style>{1,4}","border-top":"<line-width>||<line-style>||<color>","border-top-color":"<color>","border-top-left-radius":"<length-percentage>{1,2}","border-top-right-radius":"<length-percentage>{1,2}","border-top-style":"<line-style>","border-top-width":"<line-width>","border-width":"<line-width>{1,4}",bottom:"<length>|<percentage>|auto","box-align":"start|center|end|baseline|stretch","box-decoration-break":"slice|clone","box-direction":"normal|reverse|inherit","box-flex":"<number>","box-flex-group":"<integer>","box-lines":"single|multiple","box-ordinal-group":"<integer>","box-orient":"horizontal|vertical|inline-axis|block-axis|inherit","box-pack":"start|center|end|justify","box-shadow":"none|<shadow>#","box-sizing":"content-box|border-box","break-after":"auto|avoid|always|all|avoid-page|page|left|right|recto|verso|avoid-column|column|avoid-region|region","break-before":"auto|avoid|always|all|avoid-page|page|left|right|recto|verso|avoid-column|column|avoid-region|region","break-inside":"auto|avoid|avoid-page|avoid-column|avoid-region","caption-side":"top|bottom|block-start|block-end|inline-start|inline-end","caret-color":"auto|<color>",clear:"none|left|right|both|inline-start|inline-end",clip:"<shape>|auto","clip-path":"<clip-source>|[<basic-shape>||<geometry-box>]|none",color:"<color>","print-color-adjust":"economy|exact","color-scheme":"normal|[light|dark|<custom-ident>]+&&only?","column-count":"<integer>|auto","column-fill":"auto|balance|balance-all","column-gap":"normal|<length-percentage>","column-rule":"<'column-rule-width'>||<'column-rule-style'>||<'column-rule-color'>","column-rule-color":"<color>","column-rule-style":"<'border-style'>","column-rule-width":"<'border-width'>","column-span":"none|all","column-width":"<length>|auto",columns:"<'column-width'>||<'column-count'>",contain:"none|strict|content|[size||layout||style||paint]",content:"normal|none|[<content-replacement>|<content-list>] [/ [<string>|<counter>]+]?","content-visibility":"visible|auto|hidden","counter-increment":"[<counter-name> <integer>?]+|none","counter-reset":"[<counter-name> <integer>?|<reversed-counter-name> <integer>?]+|none","counter-set":"[<counter-name> <integer>?]+|none",cursor:"[[<url> [<x> <y>]? ,]* [auto|default|none|context-menu|help|pointer|progress|wait|cell|crosshair|text|vertical-text|alias|copy|move|no-drop|not-allowed|e-resize|n-resize|ne-resize|nw-resize|s-resize|se-resize|sw-resize|w-resize|ew-resize|ns-resize|nesw-resize|nwse-resize|col-resize|row-resize|all-scroll|zoom-in|zoom-out|grab|grabbing|hand|-webkit-grab|-webkit-grabbing|-webkit-zoom-in|-webkit-zoom-out|-moz-grab|-moz-grabbing|-moz-zoom-in|-moz-zoom-out]]",direction:"ltr|rtl",display:"[<display-outside>||<display-inside>]|<display-listitem>|<display-internal>|<display-box>|<display-legacy>|<-non-standard-display>","empty-cells":"show|hide",filter:"none|<filter-function-list>|<-ms-filter-function-list>",flex:"none|[<'flex-grow'> <'flex-shrink'>?||<'flex-basis'>]","flex-basis":"content|<'width'>","flex-direction":"row|row-reverse|column|column-reverse","flex-flow":"<'flex-direction'>||<'flex-wrap'>","flex-grow":"<number>","flex-shrink":"<number>","flex-wrap":"nowrap|wrap|wrap-reverse",float:"left|right|none|inline-start|inline-end",font:"[[<'font-style'>||<font-variant-css21>||<'font-weight'>||<'font-stretch'>]? <'font-size'> [/ <'line-height'>]? <'font-family'>]|caption|icon|menu|message-box|small-caption|status-bar","font-family":"[<family-name>|<generic-family>]#","font-feature-settings":"normal|<feature-tag-value>#","font-kerning":"auto|normal|none","font-language-override":"normal|<string>","font-optical-sizing":"auto|none","font-variation-settings":"normal|[<string> <number>]#","font-size":"<absolute-size>|<relative-size>|<length-percentage>","font-size-adjust":"none|[ex-height|cap-height|ch-width|ic-width|ic-height]? [from-font|<number>]","font-smooth":"auto|never|always|<absolute-size>|<length>","font-stretch":"<font-stretch-absolute>","font-style":"normal|italic|oblique <angle>?","font-synthesis":"none|[weight||style||small-caps]","font-variant":"normal|none|[<common-lig-values>||<discretionary-lig-values>||<historical-lig-values>||<contextual-alt-values>||stylistic( <feature-value-name> )||historical-forms||styleset( <feature-value-name># )||character-variant( <feature-value-name># )||swash( <feature-value-name> )||ornaments( <feature-value-name> )||annotation( <feature-value-name> )||[small-caps|all-small-caps|petite-caps|all-petite-caps|unicase|titling-caps]||<numeric-figure-values>||<numeric-spacing-values>||<numeric-fraction-values>||ordinal||slashed-zero||<east-asian-variant-values>||<east-asian-width-values>||ruby]","font-variant-alternates":"normal|[stylistic( <feature-value-name> )||historical-forms||styleset( <feature-value-name># )||character-variant( <feature-value-name># )||swash( <feature-value-name> )||ornaments( <feature-value-name> )||annotation( <feature-value-name> )]","font-variant-caps":"normal|small-caps|all-small-caps|petite-caps|all-petite-caps|unicase|titling-caps","font-variant-east-asian":"normal|[<east-asian-variant-values>||<east-asian-width-values>||ruby]","font-variant-ligatures":"normal|none|[<common-lig-values>||<discretionary-lig-values>||<historical-lig-values>||<contextual-alt-values>]","font-variant-numeric":"normal|[<numeric-figure-values>||<numeric-spacing-values>||<numeric-fraction-values>||ordinal||slashed-zero]","font-variant-position":"normal|sub|super","font-weight":"<font-weight-absolute>|bolder|lighter","forced-color-adjust":"auto|none",gap:"<'row-gap'> <'column-gap'>?",grid:"<'grid-template'>|<'grid-template-rows'> / [auto-flow&&dense?] <'grid-auto-columns'>?|[auto-flow&&dense?] <'grid-auto-rows'>? / <'grid-template-columns'>","grid-area":"<grid-line> [/ <grid-line>]{0,3}","grid-auto-columns":"<track-size>+","grid-auto-flow":"[row|column]||dense","grid-auto-rows":"<track-size>+","grid-column":"<grid-line> [/ <grid-line>]?","grid-column-end":"<grid-line>","grid-column-gap":"<length-percentage>","grid-column-start":"<grid-line>","grid-gap":"<'grid-row-gap'> <'grid-column-gap'>?","grid-row":"<grid-line> [/ <grid-line>]?","grid-row-end":"<grid-line>","grid-row-gap":"<length-percentage>","grid-row-start":"<grid-line>","grid-template":"none|[<'grid-template-rows'> / <'grid-template-columns'>]|[<line-names>? <string> <track-size>? <line-names>?]+ [/ <explicit-track-list>]?","grid-template-areas":"none|<string>+","grid-template-columns":"none|<track-list>|<auto-track-list>|subgrid <line-name-list>?","grid-template-rows":"none|<track-list>|<auto-track-list>|subgrid <line-name-list>?","hanging-punctuation":"none|[first||[force-end|allow-end]||last]",height:"auto|<length>|<percentage>|min-content|max-content|fit-content|fit-content( <length-percentage> )","hyphenate-character":"auto|<string>",hyphens:"none|manual|auto","image-orientation":"from-image|<angle>|[<angle>? flip]","image-rendering":"auto|crisp-edges|pixelated|optimizeSpeed|optimizeQuality|<-non-standard-image-rendering>","image-resolution":"[from-image||<resolution>]&&snap?","ime-mode":"auto|normal|active|inactive|disabled","initial-letter":"normal|[<number> <integer>?]","initial-letter-align":"[auto|alphabetic|hanging|ideographic]","inline-size":"<'width'>","input-security":"auto|none",inset:"<'top'>{1,4}","inset-block":"<'top'>{1,2}","inset-block-end":"<'top'>","inset-block-start":"<'top'>","inset-inline":"<'top'>{1,2}","inset-inline-end":"<'top'>","inset-inline-start":"<'top'>",isolation:"auto|isolate","justify-content":"normal|<content-distribution>|<overflow-position>? [<content-position>|left|right]","justify-items":"normal|stretch|<baseline-position>|<overflow-position>? [<self-position>|left|right]|legacy|legacy&&[left|right|center]","justify-self":"auto|normal|stretch|<baseline-position>|<overflow-position>? [<self-position>|left|right]","justify-tracks":"[normal|<content-distribution>|<overflow-position>? [<content-position>|left|right]]#",left:"<length>|<percentage>|auto","letter-spacing":"normal|<length-percentage>","line-break":"auto|loose|normal|strict|anywhere","line-clamp":"none|<integer>","line-height":"normal|<number>|<length>|<percentage>","line-height-step":"<length>","list-style":"<'list-style-type'>||<'list-style-position'>||<'list-style-image'>","list-style-image":"<image>|none","list-style-position":"inside|outside","list-style-type":"<counter-style>|<string>|none",margin:"[<length>|<percentage>|auto]{1,4}","margin-block":"<'margin-left'>{1,2}","margin-block-end":"<'margin-left'>","margin-block-start":"<'margin-left'>","margin-bottom":"<length>|<percentage>|auto","margin-inline":"<'margin-left'>{1,2}","margin-inline-end":"<'margin-left'>","margin-inline-start":"<'margin-left'>","margin-left":"<length>|<percentage>|auto","margin-right":"<length>|<percentage>|auto","margin-top":"<length>|<percentage>|auto","margin-trim":"none|in-flow|all",mask:"<mask-layer>#","mask-border":"<'mask-border-source'>||<'mask-border-slice'> [/ <'mask-border-width'>? [/ <'mask-border-outset'>]?]?||<'mask-border-repeat'>||<'mask-border-mode'>","mask-border-mode":"luminance|alpha","mask-border-outset":"[<length>|<number>]{1,4}","mask-border-repeat":"[stretch|repeat|round|space]{1,2}","mask-border-slice":"<number-percentage>{1,4} fill?","mask-border-source":"none|<image>","mask-border-width":"[<length-percentage>|<number>|auto]{1,4}","mask-clip":"[<geometry-box>|no-clip]#","mask-composite":"<compositing-operator>#","mask-image":"<mask-reference>#","mask-mode":"<masking-mode>#","mask-origin":"<geometry-box>#","mask-position":"<position>#","mask-repeat":"<repeat-style>#","mask-size":"<bg-size>#","mask-type":"luminance|alpha","masonry-auto-flow":"[pack|next]||[definite-first|ordered]","math-style":"normal|compact","max-block-size":"<'max-width'>","max-height":"none|<length-percentage>|min-content|max-content|fit-content|fit-content( <length-percentage> )","max-inline-size":"<'max-width'>","max-lines":"none|<integer>","max-width":"none|<length-percentage>|min-content|max-content|fit-content|fit-content( <length-percentage> )|<-non-standard-width>","min-block-size":"<'min-width'>","min-height":"auto|<length>|<percentage>|min-content|max-content|fit-content|fit-content( <length-percentage> )","min-inline-size":"<'min-width'>","min-width":"auto|<length>|<percentage>|min-content|max-content|fit-content|fit-content( <length-percentage> )|<-non-standard-width>","mix-blend-mode":"<blend-mode>|plus-lighter","object-fit":"fill|contain|cover|none|scale-down","object-position":"<position>",offset:"[<'offset-position'>? [<'offset-path'> [<'offset-distance'>||<'offset-rotate'>]?]?]! [/ <'offset-anchor'>]?","offset-anchor":"auto|<position>","offset-distance":"<length-percentage>","offset-path":"none|ray( [<angle>&&<size>&&contain?] )|<path()>|<url>|[<basic-shape>||<geometry-box>]","offset-position":"auto|<position>","offset-rotate":"[auto|reverse]||<angle>",opacity:"<alpha-value>",order:"<integer>",orphans:"<integer>",outline:"[<'outline-color'>||<'outline-style'>||<'outline-width'>]","outline-color":"<color>|invert","outline-offset":"<length>","outline-style":"auto|<'border-style'>","outline-width":"<line-width>",overflow:"[visible|hidden|clip|scroll|auto]{1,2}|<-non-standard-overflow>","overflow-anchor":"auto|none","overflow-block":"visible|hidden|clip|scroll|auto","overflow-clip-box":"padding-box|content-box","overflow-clip-margin":"<visual-box>||<length [0,\u221E]>","overflow-inline":"visible|hidden|clip|scroll|auto","overflow-wrap":"normal|break-word|anywhere","overflow-x":"visible|hidden|clip|scroll|auto","overflow-y":"visible|hidden|clip|scroll|auto","overscroll-behavior":"[contain|none|auto]{1,2}","overscroll-behavior-block":"contain|none|auto","overscroll-behavior-inline":"contain|none|auto","overscroll-behavior-x":"contain|none|auto","overscroll-behavior-y":"contain|none|auto",padding:"[<length>|<percentage>]{1,4}","padding-block":"<'padding-left'>{1,2}","padding-block-end":"<'padding-left'>","padding-block-start":"<'padding-left'>","padding-bottom":"<length>|<percentage>","padding-inline":"<'padding-left'>{1,2}","padding-inline-end":"<'padding-left'>","padding-inline-start":"<'padding-left'>","padding-left":"<length>|<percentage>","padding-right":"<length>|<percentage>","padding-top":"<length>|<percentage>","page-break-after":"auto|always|avoid|left|right|recto|verso","page-break-before":"auto|always|avoid|left|right|recto|verso","page-break-inside":"auto|avoid","paint-order":"normal|[fill||stroke||markers]",perspective:"none|<length>","perspective-origin":"<position>","place-content":"<'align-content'> <'justify-content'>?","place-items":"<'align-items'> <'justify-items'>?","place-self":"<'align-self'> <'justify-self'>?","pointer-events":"auto|none|visiblePainted|visibleFill|visibleStroke|visible|painted|fill|stroke|all|inherit",position:"static|relative|absolute|sticky|fixed|-webkit-sticky",quotes:"none|auto|[<string> <string>]+",resize:"none|both|horizontal|vertical|block|inline",right:"<length>|<percentage>|auto",rotate:"none|<angle>|[x|y|z|<number>{3}]&&<angle>","row-gap":"normal|<length-percentage>","ruby-align":"start|center|space-between|space-around","ruby-merge":"separate|collapse|auto","ruby-position":"[alternate||[over|under]]|inter-character",scale:"none|<number>{1,3}","scrollbar-color":"auto|<color>{2}","scrollbar-gutter":"auto|stable&&both-edges?","scrollbar-width":"auto|thin|none","scroll-behavior":"auto|smooth","scroll-margin":"<length>{1,4}","scroll-margin-block":"<length>{1,2}","scroll-margin-block-start":"<length>","scroll-margin-block-end":"<length>","scroll-margin-bottom":"<length>","scroll-margin-inline":"<length>{1,2}","scroll-margin-inline-start":"<length>","scroll-margin-inline-end":"<length>","scroll-margin-left":"<length>","scroll-margin-right":"<length>","scroll-margin-top":"<length>","scroll-padding":"[auto|<length-percentage>]{1,4}","scroll-padding-block":"[auto|<length-percentage>]{1,2}","scroll-padding-block-start":"auto|<length-percentage>","scroll-padding-block-end":"auto|<length-percentage>","scroll-padding-bottom":"auto|<length-percentage>","scroll-padding-inline":"[auto|<length-percentage>]{1,2}","scroll-padding-inline-start":"auto|<length-percentage>","scroll-padding-inline-end":"auto|<length-percentage>","scroll-padding-left":"auto|<length-percentage>","scroll-padding-right":"auto|<length-percentage>","scroll-padding-top":"auto|<length-percentage>","scroll-snap-align":"[none|start|end|center]{1,2}","scroll-snap-coordinate":"none|<position>#","scroll-snap-destination":"<position>","scroll-snap-points-x":"none|repeat( <length-percentage> )","scroll-snap-points-y":"none|repeat( <length-percentage> )","scroll-snap-stop":"normal|always","scroll-snap-type":"none|[x|y|block|inline|both] [mandatory|proximity]?","scroll-snap-type-x":"none|mandatory|proximity","scroll-snap-type-y":"none|mandatory|proximity","shape-image-threshold":"<alpha-value>","shape-margin":"<length-percentage>","shape-outside":"none|[<shape-box>||<basic-shape>]|<image>","tab-size":"<integer>|<length>","table-layout":"auto|fixed","text-align":"start|end|left|right|center|justify|match-parent","text-align-last":"auto|start|end|left|right|center|justify","text-combine-upright":"none|all|[digits <integer>?]","text-decoration":"<'text-decoration-line'>||<'text-decoration-style'>||<'text-decoration-color'>||<'text-decoration-thickness'>","text-decoration-color":"<color>","text-decoration-line":"none|[underline||overline||line-through||blink]|spelling-error|grammar-error","text-decoration-skip":"none|[objects||[spaces|[leading-spaces||trailing-spaces]]||edges||box-decoration]","text-decoration-skip-ink":"auto|all|none","text-decoration-style":"solid|double|dotted|dashed|wavy","text-decoration-thickness":"auto|from-font|<length>|<percentage>","text-emphasis":"<'text-emphasis-style'>||<'text-emphasis-color'>","text-emphasis-color":"<color>","text-emphasis-position":"[over|under]&&[right|left]","text-emphasis-style":"none|[[filled|open]||[dot|circle|double-circle|triangle|sesame]]|<string>","text-indent":"<length-percentage>&&hanging?&&each-line?","text-justify":"auto|inter-character|inter-word|none","text-orientation":"mixed|upright|sideways","text-overflow":"[clip|ellipsis|<string>]{1,2}","text-rendering":"auto|optimizeSpeed|optimizeLegibility|geometricPrecision","text-shadow":"none|<shadow-t>#","text-size-adjust":"none|auto|<percentage>","text-transform":"none|capitalize|uppercase|lowercase|full-width|full-size-kana","text-underline-offset":"auto|<length>|<percentage>","text-underline-position":"auto|from-font|[under||[left|right]]",top:"<length>|<percentage>|auto","touch-action":"auto|none|[[pan-x|pan-left|pan-right]||[pan-y|pan-up|pan-down]||pinch-zoom]|manipulation",transform:"none|<transform-list>","transform-box":"content-box|border-box|fill-box|stroke-box|view-box","transform-origin":"[<length-percentage>|left|center|right|top|bottom]|[[<length-percentage>|left|center|right]&&[<length-percentage>|top|center|bottom]] <length>?","transform-style":"flat|preserve-3d",transition:"<single-transition>#","transition-delay":"<time>#","transition-duration":"<time>#","transition-property":"none|<single-transition-property>#","transition-timing-function":"<easing-function>#",translate:"none|<length-percentage> [<length-percentage> <length>?]?","unicode-bidi":"normal|embed|isolate|bidi-override|isolate-override|plaintext|-moz-isolate|-moz-isolate-override|-moz-plaintext|-webkit-isolate|-webkit-isolate-override|-webkit-plaintext","user-select":"auto|text|none|contain|all","vertical-align":"baseline|sub|super|text-top|text-bottom|middle|top|bottom|<percentage>|<length>",visibility:"visible|hidden|collapse","white-space":"normal|pre|nowrap|pre-wrap|pre-line|break-spaces",widows:"<integer>",width:"auto|<length>|<percentage>|min-content|max-content|fit-content|fit-content( <length-percentage> )|fill|stretch|intrinsic|-moz-max-content|-webkit-max-content|-moz-fit-content|-webkit-fit-content","will-change":"auto|<animateable-feature>#","word-break":"normal|break-all|keep-all|break-word","word-spacing":"normal|<length>","word-wrap":"normal|break-word","writing-mode":"horizontal-tb|vertical-rl|vertical-lr|sideways-rl|sideways-lr|<svg-writing-mode>","z-index":"auto|<integer>",zoom:"normal|reset|<number>|<percentage>","-moz-background-clip":"padding|border","-moz-border-radius-bottomleft":"<'border-bottom-left-radius'>","-moz-border-radius-bottomright":"<'border-bottom-right-radius'>","-moz-border-radius-topleft":"<'border-top-left-radius'>","-moz-border-radius-topright":"<'border-bottom-right-radius'>","-moz-control-character-visibility":"visible|hidden","-moz-osx-font-smoothing":"auto|grayscale","-moz-user-select":"none|text|all|-moz-none","-ms-flex-align":"start|end|center|baseline|stretch","-ms-flex-item-align":"auto|start|end|center|baseline|stretch","-ms-flex-line-pack":"start|end|center|justify|distribute|stretch","-ms-flex-negative":"<'flex-shrink'>","-ms-flex-pack":"start|end|center|justify|distribute","-ms-flex-order":"<integer>","-ms-flex-positive":"<'flex-grow'>","-ms-flex-preferred-size":"<'flex-basis'>","-ms-interpolation-mode":"nearest-neighbor|bicubic","-ms-grid-column-align":"start|end|center|stretch","-ms-grid-row-align":"start|end|center|stretch","-ms-hyphenate-limit-last":"none|always|column|page|spread","-webkit-background-clip":"[<box>|border|padding|content|text]#","-webkit-column-break-after":"always|auto|avoid","-webkit-column-break-before":"always|auto|avoid","-webkit-column-break-inside":"always|auto|avoid","-webkit-font-smoothing":"auto|none|antialiased|subpixel-antialiased","-webkit-mask-box-image":"[<url>|<gradient>|none] [<length-percentage>{4} <-webkit-mask-box-repeat>{2}]?","-webkit-print-color-adjust":"economy|exact","-webkit-text-security":"none|circle|disc|square","-webkit-user-drag":"none|element|auto","-webkit-user-select":"auto|none|text|all","alignment-baseline":"auto|baseline|before-edge|text-before-edge|middle|central|after-edge|text-after-edge|ideographic|alphabetic|hanging|mathematical","baseline-shift":"baseline|sub|super|<svg-length>",behavior:"<url>+","clip-rule":"nonzero|evenodd",cue:"<'cue-before'> <'cue-after'>?","cue-after":"<url> <decibel>?|none","cue-before":"<url> <decibel>?|none","dominant-baseline":"auto|use-script|no-change|reset-size|ideographic|alphabetic|hanging|mathematical|central|middle|text-after-edge|text-before-edge",fill:"<paint>","fill-opacity":"<number-zero-one>","fill-rule":"nonzero|evenodd","glyph-orientation-horizontal":"<angle>","glyph-orientation-vertical":"<angle>",kerning:"auto|<svg-length>",marker:"none|<url>","marker-end":"none|<url>","marker-mid":"none|<url>","marker-start":"none|<url>",pause:"<'pause-before'> <'pause-after'>?","pause-after":"<time>|none|x-weak|weak|medium|strong|x-strong","pause-before":"<time>|none|x-weak|weak|medium|strong|x-strong",rest:"<'rest-before'> <'rest-after'>?","rest-after":"<time>|none|x-weak|weak|medium|strong|x-strong","rest-before":"<time>|none|x-weak|weak|medium|strong|x-strong","shape-rendering":"auto|optimizeSpeed|crispEdges|geometricPrecision",src:"[<url> [format( <string># )]?|local( <family-name> )]#",speak:"auto|none|normal","speak-as":"normal|spell-out||digits||[literal-punctuation|no-punctuation]",stroke:"<paint>","stroke-dasharray":"none|[<svg-length>+]#","stroke-dashoffset":"<svg-length>","stroke-linecap":"butt|round|square","stroke-linejoin":"miter|round|bevel","stroke-miterlimit":"<number-one-or-greater>","stroke-opacity":"<number-zero-one>","stroke-width":"<svg-length>","text-anchor":"start|middle|end","unicode-range":"<urange>#","voice-balance":"<number>|left|center|right|leftwards|rightwards","voice-duration":"auto|<time>","voice-family":"[[<family-name>|<generic-voice>] ,]* [<family-name>|<generic-voice>]|preserve","voice-pitch":"<frequency>&&absolute|[[x-low|low|medium|high|x-high]||[<frequency>|<semitones>|<percentage>]]","voice-range":"<frequency>&&absolute|[[x-low|low|medium|high|x-high]||[<frequency>|<semitones>|<percentage>]]","voice-rate":"[normal|x-slow|slow|medium|fast|x-fast]||<percentage>","voice-stress":"normal|strong|moderate|none|reduced","voice-volume":"silent|[[x-soft|soft|medium|loud|x-loud]||<decibel>]"},atrules:{charset:{prelude:"<string>",descriptors:null},"counter-style":{prelude:"<counter-style-name>",descriptors:{"additive-symbols":"[<integer>&&<symbol>]#",fallback:"<counter-style-name>",negative:"<symbol> <symbol>?",pad:"<integer>&&<symbol>",prefix:"<symbol>",range:"[[<integer>|infinite]{2}]#|auto","speak-as":"auto|bullets|numbers|words|spell-out|<counter-style-name>",suffix:"<symbol>",symbols:"<symbol>+",system:"cyclic|numeric|alphabetic|symbolic|additive|[fixed <integer>?]|[extends <counter-style-name>]"}},document:{prelude:"[<url>|url-prefix( <string> )|domain( <string> )|media-document( <string> )|regexp( <string> )]#",descriptors:null},"font-face":{prelude:null,descriptors:{"ascent-override":"normal|<percentage>","descent-override":"normal|<percentage>","font-display":"[auto|block|swap|fallback|optional]","font-family":"<family-name>","font-feature-settings":"normal|<feature-tag-value>#","font-variation-settings":"normal|[<string> <number>]#","font-stretch":"<font-stretch-absolute>{1,2}","font-style":"normal|italic|oblique <angle>{0,2}","font-weight":"<font-weight-absolute>{1,2}","font-variant":"normal|none|[<common-lig-values>||<discretionary-lig-values>||<historical-lig-values>||<contextual-alt-values>||stylistic( <feature-value-name> )||historical-forms||styleset( <feature-value-name># )||character-variant( <feature-value-name># )||swash( <feature-value-name> )||ornaments( <feature-value-name> )||annotation( <feature-value-name> )||[small-caps|all-small-caps|petite-caps|all-petite-caps|unicase|titling-caps]||<numeric-figure-values>||<numeric-spacing-values>||<numeric-fraction-values>||ordinal||slashed-zero||<east-asian-variant-values>||<east-asian-width-values>||ruby]","line-gap-override":"normal|<percentage>","size-adjust":"<percentage>",src:"[<url> [format( <string># )]?|local( <family-name> )]#","unicode-range":"<urange>#"}},"font-feature-values":{prelude:"<family-name>#",descriptors:null},import:{prelude:"[<string>|<url>] [layer|layer( <layer-name> )]? [supports( [<supports-condition>|<declaration>] )]? <media-query-list>?",descriptors:null},keyframes:{prelude:"<keyframes-name>",descriptors:null},layer:{prelude:"[<layer-name>#|<layer-name>?]",descriptors:null},media:{prelude:"<media-query-list>",descriptors:null},namespace:{prelude:"<namespace-prefix>? [<string>|<url>]",descriptors:null},page:{prelude:"<page-selector-list>",descriptors:{bleed:"auto|<length>",marks:"none|[crop||cross]",size:"<length>{1,2}|auto|[<page-size>||[portrait|landscape]]"}},property:{prelude:"<custom-property-name>",descriptors:{syntax:"<string>",inherits:"true|false","initial-value":"<string>"}},"scroll-timeline":{prelude:"<timeline-name>",descriptors:null},supports:{prelude:"<supports-condition>",descriptors:null},viewport:{prelude:null,descriptors:{height:"<viewport-length>{1,2}","max-height":"<viewport-length>","max-width":"<viewport-length>","max-zoom":"auto|<number>|<percentage>","min-height":"<viewport-length>","min-width":"<viewport-length>","min-zoom":"auto|<number>|<percentage>",orientation:"auto|portrait|landscape","user-zoom":"zoom|fixed","viewport-fit":"auto|contain|cover",width:"<viewport-length>{1,2}",zoom:"auto|<number>|<percentage>"}}}},Ol={};Q(Ol,{AnPlusB:()=>wm,Atrule:()=>km,AtrulePrelude:()=>Sm,AttributeSelector:()=>jm,Block:()=>Cm,Brackets:()=>Nm,CDC:()=>_m,CDO:()=>Rm,ClassSelector:()=>Pm,Combinator:()=>Mm,Comment:()=>Bm,Declaration:()=>$m,DeclarationList:()=>Wm,Dimension:()=>Ym,Function:()=>Km,Hash:()=>Xm,IdSelector:()=>ep,Identifier:()=>Qm,MediaFeature:()=>np,MediaQuery:()=>sp,MediaQueryList:()=>rp,Nth:()=>lp,Number:()=>hp,Operator:()=>mp,Parentheses:()=>fp,Percentage:()=>bp,PseudoClassSelector:()=>yp,PseudoElementSelector:()=>vp,Ratio:()=>xp,Raw:()=>Tp,Rule:()=>Cp,Selector:()=>Lp,SelectorList:()=>Op,String:()=>zp,StyleSheet:()=>Mp,TypeSelector:()=>Bp,UnicodeRange:()=>$p,Url:()=>qp,Value:()=>Xp,WhiteSpace:()=>Qp});var wm={};Q(wm,{generate:()=>mk,name:()=>hk,parse:()=>ym,structure:()=>dk});var Te=43,Qt=45,Ei=110,Ro=!0,uk=!1;function Li(o,t){let e=this.tokenStart+o,n=this.charCodeAt(e);for((n===Te||n===Qt)&&(t&&this.error("Number sign is not allowed"),e++);e<this.tokenEnd;e++)It(this.charCodeAt(e))||this.error("Integer is expected",e)}function yn(o){return Li.call(this,0,o)}function mo(o,t){if(!this.cmpChar(this.tokenStart+o,t)){let e="";switch(t){case Ei:e="N is expected";break;case Qt:e="HyphenMinus is expected";break}this.error(e,this.tokenStart+o)}}function Vc(){let o=0,t=0,e=this.tokenType;for(;e===13||e===25;)e=this.lookupType(++o);if(e!==10)if(this.isDelim(Te,o)||this.isDelim(Qt,o)){t=this.isDelim(Te,o)?Te:Qt;do e=this.lookupType(++o);while(e===13||e===25);e!==10&&(this.skip(o),yn.call(this,Ro))}else return null;return o>0&&this.skip(o),t===0&&(e=this.charCodeAt(this.tokenStart),e!==Te&&e!==Qt&&this.error("Number sign is expected")),yn.call(this,t!==0),t===Qt?"-"+this.consume(10):this.consume(10)}var hk="AnPlusB",dk={a:[String,null],b:[String,null]};function ym(){let o=this.tokenStart,t=null,e=null;if(this.tokenType===10)yn.call(this,uk),e=this.consume(10);else if(this.tokenType===1&&this.cmpChar(this.tokenStart,Qt))switch(t="-1",mo.call(this,1,Ei),this.tokenEnd-this.tokenStart){case 2:this.next(),e=Vc.call(this);break;case 3:mo.call(this,2,Qt),this.next(),this.skipSC(),yn.call(this,Ro),e="-"+this.consume(10);break;default:mo.call(this,2,Qt),Li.call(this,3,Ro),this.next(),e=this.substrToCursor(o+2)}else if(this.tokenType===1||this.isDelim(Te)&&this.lookupType(1)===1){let n=0;switch(t="1",this.isDelim(Te)&&(n=1,this.next()),mo.call(this,0,Ei),this.tokenEnd-this.tokenStart){case 1:this.next(),e=Vc.call(this);break;case 2:mo.call(this,1,Qt),this.next(),this.skipSC(),yn.call(this,Ro),e="-"+this.consume(10);break;default:mo.call(this,1,Qt),Li.call(this,2,Ro),this.next(),e=this.substrToCursor(o+n+1)}}else if(this.tokenType===12){let n=this.charCodeAt(this.tokenStart),a=n===Te||n===Qt,s=this.tokenStart+a;for(;s<this.tokenEnd&&It(this.charCodeAt(s));s++);s===this.tokenStart+a&&this.error("Integer is expected",this.tokenStart+a),mo.call(this,s-this.tokenStart,Ei),t=this.substring(o,s),s+1===this.tokenEnd?(this.next(),e=Vc.call(this)):(mo.call(this,s-this.tokenStart+1,Qt),s+2===this.tokenEnd?(this.next(),this.skipSC(),yn.call(this,Ro),e="-"+this.consume(10)):(Li.call(this,s-this.tokenStart+2,Ro),this.next(),e=this.substrToCursor(s+1)))}else this.error();return t!==null&&t.charCodeAt(0)===Te&&(t=t.substr(1)),e!==null&&e.charCodeAt(0)===Te&&(e=e.substr(1)),{type:"AnPlusB",loc:this.getLocation(o,this.tokenStart),a:t,b:e}}function mk(o){if(o.a){let t=o.a==="+1"&&"n"||o.a==="1"&&"n"||o.a==="-1"&&"-n"||o.a+"n";if(o.b){let e=o.b[0]==="-"||o.b[0]==="+"?o.b:"+"+o.b;this.tokenize(t+e)}else this.tokenize(t)}else this.tokenize(o.b)}var km={};Q(km,{generate:()=>wk,name:()=>fk,parse:()=>vm,structure:()=>bk,walkContext:()=>gk});function Ld(o){return this.Raw(o,this.consumeUntilLeftCurlyBracketOrSemicolon,!0)}function pk(){for(let o=1,t;t=this.lookupType(o);o++){if(t===24)return!0;if(t===23||t===3)return!1}return!1}var fk="Atrule",gk="atrule",bk={name:String,prelude:["AtrulePrelude","Raw",null],block:["Block",null]};function vm(){let o=this.tokenStart,t,e,n=null,a=null;switch(this.eat(3),t=this.substrToCursor(o+1),e=t.toLowerCase(),this.skipSC(),this.eof===!1&&this.tokenType!==23&&this.tokenType!==17&&(this.parseAtrulePrelude?n=this.parseWithFallback(this.AtrulePrelude.bind(this,t),Ld):n=Ld.call(this,this.tokenIndex),this.skipSC()),this.tokenType){case 17:this.next();break;case 23:hasOwnProperty.call(this.atrule,e)&&typeof this.atrule[e].block=="function"?a=this.atrule[e].block.call(this):a=this.Block(pk.call(this));break}return{type:"Atrule",loc:this.getLocation(o,this.tokenStart),name:t,prelude:n,block:a}}function wk(o){this.token(3,"@"+o.name),o.prelude!==null&&this.node(o.prelude),o.block?this.node(o.block):this.token(17,";")}var Sm={};Q(Sm,{generate:()=>Sk,name:()=>yk,parse:()=>xm,structure:()=>vk,walkContext:()=>kk});var yk="AtrulePrelude",kk="atrulePrelude",vk={children:[[]]};function xm(o){let t=null;return o!==null&&(o=o.toLowerCase()),this.skipSC(),hasOwnProperty.call(this.atrule,o)&&typeof this.atrule[o].prelude=="function"?t=this.atrule[o].prelude.call(this):t=this.readSequence(this.scope.AtrulePrelude),this.skipSC(),this.eof!==!0&&this.tokenType!==23&&this.tokenType!==17&&this.error("Semicolon or block is expected"),{type:"AtrulePrelude",loc:this.getLocationFromList(t),children:t}}function Sk(o){this.children(o)}var jm={};Q(jm,{generate:()=>Nk,name:()=>Ek,parse:()=>Am,structure:()=>Lk});var xk=36,Tm=42,Ni=61,jk=94,cl=124,Tk=126;function Ak(){this.eof&&this.error("Unexpected end of input");let o=this.tokenStart,t=!1;return this.isDelim(Tm)?(t=!0,this.next()):this.isDelim(cl)||this.eat(1),this.isDelim(cl)?this.charCodeAt(this.tokenStart+1)!==Ni?(this.next(),this.eat(1)):t&&this.error("Identifier is expected",this.tokenEnd):t&&this.error("Vertical line is expected"),{type:"Identifier",loc:this.getLocation(o,this.tokenStart),name:this.substrToCursor(o)}}function Ck(){let o=this.tokenStart,t=this.charCodeAt(o);return t!==Ni&&t!==Tk&&t!==jk&&t!==xk&&t!==Tm&&t!==cl&&this.error("Attribute selector (=, ~=, ^=, $=, *=, |=) is expected"),this.next(),t!==Ni&&(this.isDelim(Ni)||this.error("Equal sign is expected"),this.next()),this.substrToCursor(o)}var Ek="AttributeSelector",Lk={name:"Identifier",matcher:[String,null],value:["String","Identifier",null],flags:[String,null]};function Am(){let o=this.tokenStart,t,e=null,n=null,a=null;return this.eat(19),this.skipSC(),t=Ak.call(this),this.skipSC(),this.tokenType!==20&&(this.tokenType!==1&&(e=Ck.call(this),this.skipSC(),n=this.tokenType===5?this.String():this.Identifier(),this.skipSC()),this.tokenType===1&&(a=this.consume(1),this.skipSC())),this.eat(20),{type:"AttributeSelector",loc:this.getLocation(o,this.tokenStart),name:t,matcher:e,value:n,flags:a}}function Nk(o){this.token(9,"["),this.node(o.name),o.matcher!==null&&(this.tokenize(o.matcher),this.node(o.value)),o.flags!==null&&this.token(1,o.flags),this.token(9,"]")}var Cm={};Q(Cm,{generate:()=>Pk,name:()=>zk,parse:()=>Lm,structure:()=>Ik,walkContext:()=>Rk});function Em(o){return this.Raw(o,null,!0)}function Ok(){return this.parseWithFallback(this.Rule,Em)}function Nd(o){return this.Raw(o,this.consumeUntilSemicolonIncluded,!0)}function _k(){if(this.tokenType===17)return Nd.call(this,this.tokenIndex);let o=this.parseWithFallback(this.Declaration,Nd);return this.tokenType===17&&this.next(),o}var zk="Block",Rk="block",Ik={children:[["Atrule","Rule","Declaration"]]};function Lm(o){let t=o?_k:Ok,e=this.tokenStart,n=this.createList();this.eat(23);t:for(;!this.eof;)switch(this.tokenType){case 24:break t;case 13:case 25:this.next();break;case 3:n.push(this.parseWithFallback(this.Atrule,Em));break;default:n.push(t.call(this))}return this.eof||this.eat(24),{type:"Block",loc:this.getLocation(e,this.tokenStart),children:n}}function Pk(o){this.token(23,"{"),this.children(o,t=>{t.type==="Declaration"&&this.token(17,";")}),this.token(24,"}")}var Nm={};Q(Nm,{generate:()=>Fk,name:()=>Dk,parse:()=>Om,structure:()=>Mk});var Dk="Brackets",Mk={children:[[]]};function Om(o,t){let e=this.tokenStart,n=null;return this.eat(19),n=o.call(this,t),this.eof||this.eat(20),{type:"Brackets",loc:this.getLocation(e,this.tokenStart),children:n}}function Fk(o){this.token(9,"["),this.children(o),this.token(9,"]")}var _m={};Q(_m,{generate:()=>$k,name:()=>Bk,parse:()=>zm,structure:()=>Hk});var Bk="CDC",Hk=[];function zm(){let o=this.tokenStart;return this.eat(15),{type:"CDC",loc:this.getLocation(o,this.tokenStart)}}function $k(){this.token(15,"-->")}var Rm={};Q(Rm,{generate:()=>Wk,name:()=>Gk,parse:()=>Im,structure:()=>Uk});var Gk="CDO",Uk=[];function Im(){let o=this.tokenStart;return this.eat(14),{type:"CDO",loc:this.getLocation(o,this.tokenStart)}}function Wk(){this.token(14,"<!--")}var Pm={};Q(Pm,{generate:()=>Kk,name:()=>Yk,parse:()=>Dm,structure:()=>Vk});var qk=46,Yk="ClassSelector",Vk={name:String};function Dm(){return this.eatDelim(qk),{type:"ClassSelector",loc:this.getLocation(this.tokenStart-1,this.tokenEnd),name:this.consume(1)}}function Kk(o){this.token(9,"."),this.token(1,o.name)}var Mm={};Q(Mm,{generate:()=>ev,name:()=>Qk,parse:()=>Fm,structure:()=>tv});var Jk=43,Od=47,Xk=62,Zk=126,Qk="Combinator",tv={name:String};function Fm(){let o=this.tokenStart,t;switch(this.tokenType){case 13:t=" ";break;case 9:switch(this.charCodeAt(this.tokenStart)){case Xk:case Jk:case Zk:this.next();break;case Od:this.next(),this.eatIdent("deep"),this.eatDelim(Od);break;default:this.error("Combinator is expected")}t=this.substrToCursor(o);break}return{type:"Combinator",loc:this.getLocation(o,this.tokenStart),name:t}}function ev(o){this.tokenize(o.name)}var Bm={};Q(Bm,{generate:()=>iv,name:()=>av,parse:()=>Hm,structure:()=>sv});var ov=42,nv=47,av="Comment",sv={value:String};function Hm(){let o=this.tokenStart,t=this.tokenEnd;return this.eat(25),t-o+2>=2&&this.charCodeAt(t-2)===ov&&this.charCodeAt(t-1)===nv&&(t-=2),{type:"Comment",loc:this.getLocation(o,this.tokenStart),value:this.substring(o+2,t)}}function iv(o){this.token(25,"/*"+o.value+"*/")}var $m={};Q($m,{generate:()=>wv,name:()=>fv,parse:()=>Um,structure:()=>bv,walkContext:()=>gv});var Gm=33,rv=35,cv=36,lv=38,uv=42,hv=43,_d=47;function dv(o){return this.Raw(o,this.consumeUntilExclamationMarkOrSemicolon,!0)}function mv(o){return this.Raw(o,this.consumeUntilExclamationMarkOrSemicolon,!1)}function pv(){let o=this.tokenIndex,t=this.Value();return t.type!=="Raw"&&this.eof===!1&&this.tokenType!==17&&this.isDelim(Gm)===!1&&this.isBalanceEdge(o)===!1&&this.error(),t}var fv="Declaration",gv="declaration",bv={important:[Boolean,String],property:String,value:["Value","Raw"]};function Um(){let o=this.tokenStart,t=this.tokenIndex,e=yv.call(this),n=kl(e),a=n?this.parseCustomProperty:this.parseValue,s=n?mv:dv,i=!1,r;this.skipSC(),this.eat(16);let c=this.tokenIndex;if(n||this.skipSC(),a?r=this.parseWithFallback(pv,s):r=s.call(this,this.tokenIndex),n&&r.type==="Value"&&r.children.isEmpty){for(let l=c-this.tokenIndex;l<=0;l++)if(this.lookupType(l)===13){r.children.appendData({type:"WhiteSpace",loc:null,value:" "});break}}return this.isDelim(Gm)&&(i=kv.call(this),this.skipSC()),this.eof===!1&&this.tokenType!==17&&this.isBalanceEdge(t)===!1&&this.error(),{type:"Declaration",loc:this.getLocation(o,this.tokenStart),important:i,property:e,value:r}}function wv(o){this.token(1,o.property),this.token(16,":"),this.node(o.value),o.important&&(this.token(9,"!"),this.token(1,o.important===!0?"important":o.important))}function yv(){let o=this.tokenStart;if(this.tokenType===9)switch(this.charCodeAt(this.tokenStart)){case uv:case cv:case hv:case rv:case lv:this.next();break;case _d:this.next(),this.isDelim(_d)&&this.next();break}return this.tokenType===4?this.eat(4):this.eat(1),this.substrToCursor(o)}function kv(){this.eat(9),this.skipSC();let o=this.consume(1);return o==="important"?!0:o}var Wm={};Q(Wm,{generate:()=>jv,name:()=>Sv,parse:()=>qm,structure:()=>xv});function vv(o){return this.Raw(o,this.consumeUntilSemicolonIncluded,!0)}var Sv="DeclarationList",xv={children:[["Declaration"]]};function qm(){let o=this.createList();for(;!this.eof;)switch(this.tokenType){case 13:case 25:case 17:this.next();break;default:o.push(this.parseWithFallback(this.Declaration,vv))}return{type:"DeclarationList",loc:this.getLocationFromList(o),children:o}}function jv(o){this.children(o,t=>{t.type==="Declaration"&&this.token(17,";")})}var Ym={};Q(Ym,{generate:()=>Cv,name:()=>Tv,parse:()=>Vm,structure:()=>Av});var Tv="Dimension",Av={value:String,unit:String};function Vm(){let o=this.tokenStart,t=this.consumeNumber(12);return{type:"Dimension",loc:this.getLocation(o,this.tokenStart),value:t,unit:this.substring(o+t.length,this.tokenStart)}}function Cv(o){this.token(12,o.value+o.unit)}var Km={};Q(Km,{generate:()=>Ov,name:()=>Ev,parse:()=>Jm,structure:()=>Nv,walkContext:()=>Lv});var Ev="Function",Lv="function",Nv={name:String,children:[[]]};function Jm(o,t){let e=this.tokenStart,n=this.consumeFunctionName(),a=n.toLowerCase(),s;return s=t.hasOwnProperty(a)?t[a].call(this,t):o.call(this,t),this.eof||this.eat(22),{type:"Function",loc:this.getLocation(e,this.tokenStart),name:n,children:s}}function Ov(o){this.token(2,o.name+"("),this.children(o),this.token(22,")")}var Xm={};Q(Xm,{generate:()=>Iv,name:()=>zv,parse:()=>Zm,structure:()=>Rv,xxx:()=>_v});var _v="XXX",zv="Hash",Rv={value:String};function Zm(){let o=this.tokenStart;return this.eat(4),{type:"Hash",loc:this.getLocation(o,this.tokenStart),value:this.substrToCursor(o+1)}}function Iv(o){this.token(4,"#"+o.value)}var Qm={};Q(Qm,{generate:()=>Mv,name:()=>Pv,parse:()=>tp,structure:()=>Dv});var Pv="Identifier",Dv={name:String};function tp(){return{type:"Identifier",loc:this.getLocation(this.tokenStart,this.tokenEnd),name:this.consume(1)}}function Mv(o){this.token(1,o.name)}var ep={};Q(ep,{generate:()=>Hv,name:()=>Fv,parse:()=>op,structure:()=>Bv});var Fv="IdSelector",Bv={name:String};function op(){let o=this.tokenStart;return this.eat(4),{type:"IdSelector",loc:this.getLocation(o,this.tokenStart),name:this.substrToCursor(o+1)}}function Hv(o){this.token(9,"#"+o.name)}var np={};Q(np,{generate:()=>Uv,name:()=>$v,parse:()=>ap,structure:()=>Gv});var $v="MediaFeature",Gv={name:String,value:["Identifier","Number","Dimension","Ratio",null]};function ap(){let o=this.tokenStart,t,e=null;if(this.eat(21),this.skipSC(),t=this.consume(1),this.skipSC(),this.tokenType!==22){switch(this.eat(16),this.skipSC(),this.tokenType){case 10:this.lookupNonWSType(1)===9?e=this.Ratio():e=this.Number();break;case 12:e=this.Dimension();break;case 1:e=this.Identifier();break;default:this.error("Number, dimension, ratio or identifier is expected")}this.skipSC()}return this.eat(22),{type:"MediaFeature",loc:this.getLocation(o,this.tokenStart),name:t,value:e}}function Uv(o){this.token(21,"("),this.token(1,o.name),o.value!==null&&(this.token(16,":"),this.node(o.value)),this.token(22,")")}var sp={};Q(sp,{generate:()=>Yv,name:()=>Wv,parse:()=>ip,structure:()=>qv});var Wv="MediaQuery",qv={children:[["Identifier","MediaFeature","WhiteSpace"]]};function ip(){let o=this.createList(),t=null;this.skipSC();t:for(;!this.eof;){switch(this.tokenType){case 25:case 13:this.next();continue;case 1:t=this.Identifier();break;case 21:t=this.MediaFeature();break;default:break t}o.push(t)}return t===null&&this.error("Identifier or parenthesis is expected"),{type:"MediaQuery",loc:this.getLocationFromList(o),children:o}}function Yv(o){this.children(o)}var rp={};Q(rp,{generate:()=>Jv,name:()=>Vv,parse:()=>cp,structure:()=>Kv});var Vv="MediaQueryList",Kv={children:[["MediaQuery"]]};function cp(){let o=this.createList();for(this.skipSC();!this.eof&&(o.push(this.MediaQuery()),this.tokenType===18);)this.next();return{type:"MediaQueryList",loc:this.getLocationFromList(o),children:o}}function Jv(o){this.children(o,()=>this.token(18,","))}var lp={};Q(lp,{generate:()=>Qv,name:()=>Xv,parse:()=>up,structure:()=>Zv});var Xv="Nth",Zv={nth:["AnPlusB","Identifier"],selector:["SelectorList",null]};function up(){this.skipSC();let o=this.tokenStart,t=o,e=null,n;return this.lookupValue(0,"odd")||this.lookupValue(0,"even")?n=this.Identifier():n=this.AnPlusB(),t=this.tokenStart,this.skipSC(),this.lookupValue(0,"of")&&(this.next(),e=this.SelectorList(),t=this.tokenStart),{type:"Nth",loc:this.getLocation(o,t),nth:n,selector:e}}function Qv(o){this.node(o.nth),o.selector!==null&&(this.token(1,"of"),this.node(o.selector))}var hp={};Q(hp,{generate:()=>o0,name:()=>t0,parse:()=>dp,structure:()=>e0});var t0="Number",e0={value:String};function dp(){return{type:"Number",loc:this.getLocation(this.tokenStart,this.tokenEnd),value:this.consume(10)}}function o0(o){this.token(10,o.value)}var mp={};Q(mp,{generate:()=>s0,name:()=>n0,parse:()=>pp,structure:()=>a0});var n0="Operator",a0={value:String};function pp(){let o=this.tokenStart;return this.next(),{type:"Operator",loc:this.getLocation(o,this.tokenStart),value:this.substrToCursor(o)}}function s0(o){this.tokenize(o.value)}var fp={};Q(fp,{generate:()=>c0,name:()=>i0,parse:()=>gp,structure:()=>r0});var i0="Parentheses",r0={children:[[]]};function gp(o,t){let e=this.tokenStart,n=null;return this.eat(21),n=o.call(this,t),this.eof||this.eat(22),{type:"Parentheses",loc:this.getLocation(e,this.tokenStart),children:n}}function c0(o){this.token(21,"("),this.children(o),this.token(22,")")}var bp={};Q(bp,{generate:()=>h0,name:()=>l0,parse:()=>wp,structure:()=>u0});var l0="Percentage",u0={value:String};function wp(){return{type:"Percentage",loc:this.getLocation(this.tokenStart,this.tokenEnd),value:this.consumeNumber(11)}}function h0(o){this.token(11,o.value+"%")}var yp={};Q(yp,{generate:()=>f0,name:()=>d0,parse:()=>kp,structure:()=>p0,walkContext:()=>m0});var d0="PseudoClassSelector",m0="function",p0={name:String,children:[["Raw"],null]};function kp(){let o=this.tokenStart,t=null,e,n;return this.eat(16),this.tokenType===2?(e=this.consumeFunctionName(),n=e.toLowerCase(),hasOwnProperty.call(this.pseudo,n)?(this.skipSC(),t=this.pseudo[n].call(this),this.skipSC()):(t=this.createList(),t.push(this.Raw(this.tokenIndex,null,!1))),this.eat(22)):e=this.consume(1),{type:"PseudoClassSelector",loc:this.getLocation(o,this.tokenStart),name:e,children:t}}function f0(o){this.token(16,":"),o.children===null?this.token(1,o.name):(this.token(2,o.name+"("),this.children(o),this.token(22,")"))}var vp={};Q(vp,{generate:()=>y0,name:()=>g0,parse:()=>Sp,structure:()=>w0,walkContext:()=>b0});var g0="PseudoElementSelector",b0="function",w0={name:String,children:[["Raw"],null]};function Sp(){let o=this.tokenStart,t=null,e,n;return this.eat(16),this.eat(16),this.tokenType===2?(e=this.consumeFunctionName(),n=e.toLowerCase(),hasOwnProperty.call(this.pseudo,n)?(this.skipSC(),t=this.pseudo[n].call(this),this.skipSC()):(t=this.createList(),t.push(this.Raw(this.tokenIndex,null,!1))),this.eat(22)):e=this.consume(1),{type:"PseudoElementSelector",loc:this.getLocation(o,this.tokenStart),name:e,children:t}}function y0(o){this.token(16,":"),this.token(16,":"),o.children===null?this.token(1,o.name):(this.token(2,o.name+"("),this.children(o),this.token(22,")"))}var xp={};Q(xp,{generate:()=>j0,name:()=>S0,parse:()=>jp,structure:()=>x0});var k0=47,v0=46;function zd(){this.skipSC();let o=this.consume(10);for(let t=0;t<o.length;t++){let e=o.charCodeAt(t);!It(e)&&e!==v0&&this.error("Unsigned number is expected",this.tokenStart-o.length+t)}return Number(o)===0&&this.error("Zero number is not allowed",this.tokenStart-o.length),o}var S0="Ratio",x0={left:String,right:String};function jp(){let o=this.tokenStart,t=zd.call(this),e;return this.skipSC(),this.eatDelim(k0),e=zd.call(this),{type:"Ratio",loc:this.getLocation(o,this.tokenStart),left:t,right:e}}function j0(o){this.token(10,o.left),this.token(9,"/"),this.token(10,o.right)}var Tp={};Q(Tp,{generate:()=>E0,name:()=>A0,parse:()=>Ap,structure:()=>C0});function T0(){return this.tokenIndex>0&&this.lookupType(-1)===13?this.tokenIndex>1?this.getTokenStart(this.tokenIndex-1):this.firstCharOffset:this.tokenStart}var A0="Raw",C0={value:String};function Ap(o,t,e){let n=this.getTokenStart(o),a;return this.skipUntilBalanced(o,t||this.consumeUntilBalanceEnd),e&&this.tokenStart>n?a=T0.call(this):a=this.tokenStart,{type:"Raw",loc:this.getLocation(n,a),value:this.substring(n,a)}}function E0(o){this.tokenize(o.value)}var Cp={};Q(Cp,{generate:()=>z0,name:()=>N0,parse:()=>Ep,structure:()=>_0,walkContext:()=>O0});function Rd(o){return this.Raw(o,this.consumeUntilLeftCurlyBracket,!0)}function L0(){let o=this.SelectorList();return o.type!=="Raw"&&this.eof===!1&&this.tokenType!==23&&this.error(),o}var N0="Rule",O0="rule",_0={prelude:["SelectorList","Raw"],block:["Block"]};function Ep(){let o=this.tokenIndex,t=this.tokenStart,e,n;return this.parseRulePrelude?e=this.parseWithFallback(L0,Rd):e=Rd.call(this,o),n=this.Block(!0),{type:"Rule",loc:this.getLocation(t,this.tokenStart),prelude:e,block:n}}function z0(o){this.node(o.prelude),this.node(o.block)}var Lp={};Q(Lp,{generate:()=>P0,name:()=>R0,parse:()=>Np,structure:()=>I0});var R0="Selector",I0={children:[["TypeSelector","IdSelector","ClassSelector","AttributeSelector","PseudoClassSelector","PseudoElementSelector","Combinator","WhiteSpace"]]};function Np(){let o=this.readSequence(this.scope.Selector);return this.getFirstListNode(o)===null&&this.error("Selector is expected"),{type:"Selector",loc:this.getLocationFromList(o),children:o}}function P0(o){this.children(o)}var Op={};Q(Op,{generate:()=>B0,name:()=>D0,parse:()=>_p,structure:()=>F0,walkContext:()=>M0});var D0="SelectorList",M0="selector",F0={children:[["Selector","Raw"]]};function _p(){let o=this.createList();for(;!this.eof;){if(o.push(this.Selector()),this.tokenType===18){this.next();continue}break}return{type:"SelectorList",loc:this.getLocationFromList(o),children:o}}function B0(o){this.children(o,()=>this.token(18,","))}var zp={};Q(zp,{generate:()=>U0,name:()=>$0,parse:()=>Dp,structure:()=>G0});var H0={};Q(H0,{decode:()=>_l,encode:()=>Pp});var ll=92,Rp=34,Ip=39;function _l(o){let t=o.length,e=o.charCodeAt(0),n=e===Rp||e===Ip?1:0,a=n===1&&t>1&&o.charCodeAt(t-1)===e?t-2:t-1,s="";for(let i=n;i<=a;i++){let r=o.charCodeAt(i);if(r===ll){if(i===a){i!==t-1&&(s=o.substr(i+1));break}if(r=o.charCodeAt(++i),be(ll,r)){let c=i-1,l=Po(o,c);i=l-1,s+=bl(o.substring(c+1,l))}else r===13&&o.charCodeAt(i+1)===10&&i++}else s+=o[i]}return s}function Pp(o,t){let e=t?"'":'"',n=t?Ip:Rp,a="",s=!1;for(let i=0;i<o.length;i++){let r=o.charCodeAt(i);if(r===0){a+="\uFFFD";continue}if(r<=31||r===127){a+="\\"+r.toString(16),s=!0;continue}r===n||r===ll?(a+="\\"+o.charAt(i),s=!1):(s&&(fo(r)||Io(r))&&(a+=" "),a+=o.charAt(i),s=!1)}return e+a+e}var $0="String",G0={value:String};function Dp(){return{type:"String",loc:this.getLocation(this.tokenStart,this.tokenEnd),value:_l(this.consume(5))}}function U0(o){this.token(5,Pp(o.value))}var Mp={};Q(Mp,{generate:()=>K0,name:()=>q0,parse:()=>Fp,structure:()=>V0,walkContext:()=>Y0});var W0=33;function Id(o){return this.Raw(o,null,!1)}var q0="StyleSheet",Y0="stylesheet",V0={children:[["Comment","CDO","CDC","Atrule","Rule","Raw"]]};function Fp(){let o=this.tokenStart,t=this.createList(),e;for(;!this.eof;){switch(this.tokenType){case 13:this.next();continue;case 25:if(this.charCodeAt(this.tokenStart+2)!==W0){this.next();continue}e=this.Comment();break;case 14:e=this.CDO();break;case 15:e=this.CDC();break;case 3:e=this.parseWithFallback(this.Atrule,Id);break;default:e=this.parseWithFallback(this.Rule,Id)}t.push(e)}return{type:"StyleSheet",loc:this.getLocation(o,this.tokenStart),children:t}}function K0(o){this.children(o)}var Bp={};Q(Bp,{generate:()=>Q0,name:()=>X0,parse:()=>Hp,structure:()=>Z0});var J0=42,Pd=124;function Kc(){this.tokenType!==1&&this.isDelim(J0)===!1&&this.error("Identifier or asterisk is expected"),this.next()}var X0="TypeSelector",Z0={name:String};function Hp(){let o=this.tokenStart;return this.isDelim(Pd)?(this.next(),Kc.call(this)):(Kc.call(this),this.isDelim(Pd)&&(this.next(),Kc.call(this))),{type:"TypeSelector",loc:this.getLocation(o,this.tokenStart),name:this.substrToCursor(o)}}function Q0(o){this.tokenize(o.name)}var $p={};Q($p,{generate:()=>aS,name:()=>oS,parse:()=>Wp,structure:()=>nS});var Gp=43,Up=45,ul=63;function ya(o,t){let e=0;for(let n=this.tokenStart+o;n<this.tokenEnd;n++){let a=this.charCodeAt(n);if(a===Up&&t&&e!==0)return ya.call(this,o+e+1,!1),-1;fo(a)||this.error(t&&e!==0?"Hyphen minus"+(e<6?" or hex digit":"")+" is expected":e<6?"Hex digit is expected":"Unexpected input",n),++e>6&&this.error("Too many hex digits",n)}return this.next(),e}function ji(o){let t=0;for(;this.isDelim(ul);)++t>o&&this.error("Too many question marks"),this.next()}function tS(o){this.charCodeAt(this.tokenStart)!==o&&this.error((o===Gp?"Plus sign":"Hyphen minus")+" is expected")}function eS(){let o=0;switch(this.tokenType){case 10:if(o=ya.call(this,1,!0),this.isDelim(ul)){ji.call(this,6-o);break}if(this.tokenType===12||this.tokenType===10){tS.call(this,Up),ya.call(this,1,!1);break}break;case 12:o=ya.call(this,1,!0),o>0&&ji.call(this,6-o);break;default:if(this.eatDelim(Gp),this.tokenType===1){o=ya.call(this,0,!0),o>0&&ji.call(this,6-o);break}if(this.isDelim(ul)){this.next(),ji.call(this,5);break}this.error("Hex digit or question mark is expected")}}var oS="UnicodeRange",nS={value:String};function Wp(){let o=this.tokenStart;return this.eatIdent("u"),eS.call(this),{type:"UnicodeRange",loc:this.getLocation(o,this.tokenStart),value:this.substrToCursor(o)}}function aS(o){this.tokenize(o.value)}var qp={};Q(qp,{generate:()=>dS,name:()=>uS,parse:()=>Jp,structure:()=>hS});var sS={};Q(sS,{decode:()=>Vp,encode:()=>Kp});var iS=32,hl=92,rS=34,cS=39,lS=40,Yp=41;function Vp(o){let t=o.length,e=4,n=o.charCodeAt(t-1)===Yp?t-2:t-1,a="";for(;e<n&&Io(o.charCodeAt(e));)e++;for(;e<n&&Io(o.charCodeAt(n));)n--;for(let s=e;s<=n;s++){let i=o.charCodeAt(s);if(i===hl){if(s===n){s!==t-1&&(a=o.substr(s+1));break}if(i=o.charCodeAt(++s),be(hl,i)){let r=s-1,c=Po(o,r);s=c-1,a+=bl(o.substring(r+1,c))}else i===13&&o.charCodeAt(s+1)===10&&s++}else a+=o[s]}return a}function Kp(o){let t="",e=!1;for(let n=0;n<o.length;n++){let a=o.charCodeAt(n);if(a===0){t+="\uFFFD";continue}if(a<=31||a===127){t+="\\"+a.toString(16),e=!0;continue}a===iS||a===hl||a===rS||a===cS||a===lS||a===Yp?(t+="\\"+o.charAt(n),e=!1):(e&&fo(a)&&(t+=" "),t+=o.charAt(n),e=!1)}return"url("+t+")"}var uS="Url",hS={value:String};function Jp(){let o=this.tokenStart,t;switch(this.tokenType){case 7:t=Vp(this.consume(7));break;case 2:this.cmpStr(this.tokenStart,this.tokenEnd,"url(")||this.error("Function name must be `url`"),this.eat(2),this.skipSC(),t=_l(this.consume(5)),this.skipSC(),this.eof||this.eat(22);break;default:this.error("Url or Function is expected")}return{type:"Url",loc:this.getLocation(o,this.tokenStart),value:t}}function dS(o){this.token(7,Kp(o.value))}var Xp={};Q(Xp,{generate:()=>fS,name:()=>mS,parse:()=>Zp,structure:()=>pS});var mS="Value",pS={children:[[]]};function Zp(){let o=this.tokenStart,t=this.readSequence(this.scope.Value);return{type:"Value",loc:this.getLocation(o,this.tokenStart),children:t}}function fS(o){this.children(o)}var Qp={};Q(Qp,{generate:()=>yS,name:()=>bS,parse:()=>tf,structure:()=>wS});var gS=Object.freeze({type:"WhiteSpace",loc:null,value:" "}),bS="WhiteSpace",wS={value:String};function tf(){return this.eat(13),gS}function yS(o){this.token(13,o.value)}var kS={generic:!0,...lk,node:Ol},ef={};Q(ef,{AtrulePrelude:()=>AS,Selector:()=>PS,Value:()=>FS});var vS=35,SS=42,Dd=43,xS=45,jS=47,TS=117;function of(o){switch(this.tokenType){case 4:return this.Hash();case 18:return this.Operator();case 21:return this.Parentheses(this.readSequence,o.recognizer);case 19:return this.Brackets(this.readSequence,o.recognizer);case 5:return this.String();case 12:return this.Dimension();case 11:return this.Percentage();case 10:return this.Number();case 2:return this.cmpStr(this.tokenStart,this.tokenEnd,"url(")?this.Url():this.Function(this.readSequence,o.recognizer);case 7:return this.Url();case 1:return this.cmpChar(this.tokenStart,TS)&&this.cmpChar(this.tokenStart+1,Dd)?this.UnicodeRange():this.Identifier();case 9:{let t=this.charCodeAt(this.tokenStart);if(t===jS||t===SS||t===Dd||t===xS)return this.Operator();t===vS&&this.error("Hex or identifier is expected",this.tokenStart+1);break}}}var AS={getNode:of},CS=35,ES=42,LS=43,NS=47,Md=46,OS=62,_S=124,zS=126;function RS(o,t){t.last!==null&&t.last.type!=="Combinator"&&o!==null&&o.type!=="Combinator"&&t.push({type:"Combinator",loc:null,name:" "})}function IS(){switch(this.tokenType){case 19:return this.AttributeSelector();case 4:return this.IdSelector();case 16:return this.lookupType(1)===16?this.PseudoElementSelector():this.PseudoClassSelector();case 1:return this.TypeSelector();case 10:case 11:return this.Percentage();case 12:this.charCodeAt(this.tokenStart)===Md&&this.error("Identifier is expected",this.tokenStart+1);break;case 9:{switch(this.charCodeAt(this.tokenStart)){case LS:case OS:case zS:case NS:return this.Combinator();case Md:return this.ClassSelector();case ES:case _S:return this.TypeSelector();case CS:return this.IdSelector()}break}}}var PS={onWhiteSpace:RS,getNode:IS};function DS(){return this.createSingleNodeList(this.Raw(this.tokenIndex,null,!1))}function MS(){let o=this.createList();if(this.skipSC(),o.push(this.Identifier()),this.skipSC(),this.tokenType===18){o.push(this.Operator());let t=this.tokenIndex,e=this.parseCustomProperty?this.Value(null):this.Raw(this.tokenIndex,this.consumeUntilExclamationMarkOrSemicolon,!1);if(e.type==="Value"&&e.children.isEmpty){for(let n=t-this.tokenIndex;n<=0;n++)if(this.lookupType(n)===13){e.children.appendData({type:"WhiteSpace",loc:null,value:" "});break}}o.push(e)}return o}function Fd(o){return o!==null&&o.type==="Operator"&&(o.value[o.value.length-1]==="-"||o.value[o.value.length-1]==="+")}var FS={getNode:of,onWhiteSpace(o,t){Fd(o)&&(o.value=" "+o.value),Fd(t.last)&&(t.last.value+=" ")},expression:DS,var:MS},BS={parse:{prelude:null,block(){return this.Block(!0)}}},HS={parse:{prelude(){let o=this.createList();switch(this.skipSC(),this.tokenType){case 5:o.push(this.String());break;case 7:case 2:o.push(this.Url());break;default:this.error("String or url() is expected")}return(this.lookupNonWSType(0)===1||this.lookupNonWSType(0)===21)&&o.push(this.MediaQueryList()),o},block:null}},$S={parse:{prelude(){return this.createSingleNodeList(this.MediaQueryList())},block(){return this.Block(!1)}}},GS={parse:{prelude(){return this.createSingleNodeList(this.SelectorList())},block(){return this.Block(!0)}}};function US(){return this.createSingleNodeList(this.Raw(this.tokenIndex,null,!1))}function WS(){return this.skipSC(),this.tokenType===1&&this.lookupNonWSType(1)===16?this.createSingleNodeList(this.Declaration()):nf.call(this)}function nf(){let o=this.createList(),t;this.skipSC();t:for(;!this.eof;){switch(this.tokenType){case 25:case 13:this.next();continue;case 2:t=this.Function(US,this.scope.AtrulePrelude);break;case 1:t=this.Identifier();break;case 21:t=this.Parentheses(WS,this.scope.AtrulePrelude);break;default:break t}o.push(t)}return o}var qS={parse:{prelude(){let o=nf.call(this);return this.getFirstListNode(o)===null&&this.error("Condition is expected"),o},block(){return this.Block(!1)}}},YS={"font-face":BS,import:HS,media:$S,page:GS,supports:qS},zo={parse(){return this.createSingleNodeList(this.SelectorList())}},VS={parse(){return this.createSingleNodeList(this.Selector())}},Bd={parse(){return this.createSingleNodeList(this.Identifier())}},Ti={parse(){return this.createSingleNodeList(this.Nth())}},KS={dir:Bd,has:zo,lang:Bd,matches:zo,is:zo,"-moz-any":zo,"-webkit-any":zo,where:zo,not:zo,"nth-child":Ti,"nth-last-child":Ti,"nth-last-of-type":Ti,"nth-of-type":Ti,slotted:VS},af={};Q(af,{AnPlusB:()=>ym,Atrule:()=>vm,AtrulePrelude:()=>xm,AttributeSelector:()=>Am,Block:()=>Lm,Brackets:()=>Om,CDC:()=>zm,CDO:()=>Im,ClassSelector:()=>Dm,Combinator:()=>Fm,Comment:()=>Hm,Declaration:()=>Um,DeclarationList:()=>qm,Dimension:()=>Vm,Function:()=>Jm,Hash:()=>Zm,IdSelector:()=>op,Identifier:()=>tp,MediaFeature:()=>ap,MediaQuery:()=>ip,MediaQueryList:()=>cp,Nth:()=>up,Number:()=>dp,Operator:()=>pp,Parentheses:()=>gp,Percentage:()=>wp,PseudoClassSelector:()=>kp,PseudoElementSelector:()=>Sp,Ratio:()=>jp,Raw:()=>Ap,Rule:()=>Ep,Selector:()=>Np,SelectorList:()=>_p,String:()=>Dp,StyleSheet:()=>Fp,TypeSelector:()=>Hp,UnicodeRange:()=>Wp,Url:()=>Jp,Value:()=>Zp,WhiteSpace:()=>tf});var JS={parseContext:{default:"StyleSheet",stylesheet:"StyleSheet",atrule:"Atrule",atrulePrelude(o){return this.AtrulePrelude(o.atrule?String(o.atrule):null)},mediaQueryList:"MediaQueryList",mediaQuery:"MediaQuery",rule:"Rule",selectorList:"SelectorList",selector:"Selector",block(){return this.Block(!0)},declarationList:"DeclarationList",declaration:"Declaration",value:"Value"},scope:ef,atrule:YS,pseudo:KS,node:af},XS={node:Ol},ZS=ck({...kS,...JS,...XS});var QS={};Q(QS,{decode:()=>t1,encode:()=>e1});var Hd=92;function t1(o){let t=o.length-1,e="";for(let n=0;n<o.length;n++){let a=o.charCodeAt(n);if(a===Hd){if(n===t)break;if(a=o.charCodeAt(++n),be(Hd,a)){let s=n-1,i=Po(o,s);n=i-1,e+=bl(o.substring(s+1,i))}else a===13&&o.charCodeAt(n+1)===10&&n++}else e+=o[n]}return e}function e1(o){let t="";if(o.length===1&&o.charCodeAt(0)===45)return"\\-";for(let e=0;e<o.length;e++){let n=o.charCodeAt(e);if(n===0){t+="\uFFFD";continue}if(n<=31||n===127||n>=48&&n<=57&&(e===0||e===1&&o.charCodeAt(0)===45)){t+="\\"+n.toString(16)+" ";continue}fl(n)?t+=o.charAt(e):t+="\\"+o.charAt(e)}return t}var{tokenize:pA,parse:zl,generate:fA,lexer:gA,createLexer:bA,walk:wA,find:yA,findLast:kA,findAll:vA,toPlainObject:SA,fromPlainObject:xA,fork:jA}=ZS;var He=class{constructor(t=",",e=!1){this.separatorChar=this.actualSeparatorChar=t,this.separatorCode=this.actualSeparatorCode=t.charCodeAt(0),this.mustQuote=e,this.quoteBeg=0,this.quoteEnd=0,this.argBeg=0,this.argEnd=0,this.separatorBeg=0,this.separatorEnd=0,this.transform=!1,this.failed=!1,this.reWhitespaceStart=/^\s+/,this.reWhitespaceEnd=/(?:^|\S)(\s+)$/,this.reOddTrailingEscape=/(?:^|[^\\])(?:\\\\)*\\$/,this.reTrailingEscapeChars=/\\+$/}nextArg(t,e=0){let n=t.length;this.quoteBeg=e+this.leftWhitespaceCount(t.slice(e)),this.failed=!1;let a=t.charCodeAt(this.quoteBeg);if((a===34||a===39||a===96)&&(this.indexOfNextArgSeparator(t,a),this.argEnd!==n)){if(this.quoteEnd=this.argEnd+1,this.separatorBeg=this.separatorEnd=this.quoteEnd,this.separatorEnd+=this.leftWhitespaceCount(t.slice(this.quoteEnd)),this.separatorEnd===n)return this;if(t.charCodeAt(this.separatorEnd)===this.separatorCode)return this.separatorEnd+=1,this}return this.indexOfNextArgSeparator(t,this.separatorCode),this.separatorBeg=this.separatorEnd=this.argEnd,this.separatorBeg<n&&(this.separatorEnd+=1),this.argEnd-=this.rightWhitespaceCount(t.slice(0,this.separatorBeg)),this.quoteEnd=this.argEnd,this.mustQuote&&(this.failed=!0),this}normalizeArg(t,e=""){e===""&&(e=this.actualSeparatorChar);let n="",a=0;for(;(a=t.lastIndexOf(e))!==-1;){n=t.slice(a)+n,t=t.slice(0,a);let s=this.reTrailingEscapeChars.exec(t);if(s===null)continue;n=((s[0].length&1)!==0?s[0].slice(0,-1):s[0])+n,t=t.slice(0,-s[0].length)}return n===""?t:t+n}leftWhitespaceCount(t){let e=this.reWhitespaceStart.exec(t);return e===null?0:e[0].length}rightWhitespaceCount(t){let e=this.reWhitespaceEnd.exec(t);return e===null?0:e[1].length}indexOfNextArgSeparator(t,e){for(this.argBeg=this.argEnd=e!==this.separatorCode?this.quoteBeg+1:this.quoteBeg,this.transform=!1,e!==this.actualSeparatorCode&&(this.actualSeparatorCode=e,this.actualSeparatorChar=String.fromCharCode(e));this.argEnd<t.length;){let n=t.indexOf(this.actualSeparatorChar,this.argEnd);if(n===-1)return this.argEnd=t.length;if(this.reOddTrailingEscape.test(t.slice(0,n))===!1)return this.argEnd=n;this.transform=!0,this.argEnd=n+1}}};var An=class o{static create(t){let e=new o;return e.compile(t),e}static toJSON(t,e,...n){return(e||JSON.stringify)(t,...n).replace(/\//g,"\\/")}static keys=Object.keys;static entries=Object.entries;static hasOwn=Object.hasOwn;static Regex=RegExp;get value(){return this.#o&&this.#o.rval}set value(t){this.#o!==void 0&&(this.#o.rval=t)}get valid(){return this.#o!==void 0}compile(t){this.#o=void 0,this.v2=t.startsWith("v2:"),this.v2&&(t=t.slice(3));let e=this.#m(t,0);if(e!==void 0){if(e.i!==t.length){let n;if(t.startsWith("=",e.i)){let a=this.#d.exec(t.slice(e.i));a?(e.modify=a[1],n=a[2]):n=t.slice(e.i+1)}else t.startsWith("+=",e.i)&&(e.modify="+",n=t.slice(e.i+2));try{e.rval=JSON.parse(n)}catch{return}}e.v2=this.v2,this.#o=e}}evaluate(t){if(this.valid===!1)return[];this.#c={$:t};let e=this.#l(this.#o.steps,[]);return this.#c=null,e}apply(t){if(this.valid===!1)return;let{rval:e}=this.#o;this.#c={$:t};let n=this.#l(this.#o.steps,[]),a=n.length;if(a===0){this.#c=null;return}for(;a--;){let{obj:i,key:r}=this.#b(n[a]);i!==void 0&&(e!==void 0?this.#T(i,r):Array.isArray(i)&&typeof r=="number"?i.splice(r,1):delete i[r])}let s=this.#c.$??null;return this.#c=null,s}dump(){return JSON.stringify(this.#o)}toJSON(t,...e){return o.toJSON(t,null,...e)}get[Symbol.toStringTag](){return"JSONPath"}#t=0;#e=1;#a=2;#s=3;#r=4;#i=5;#n=/^[A-Za-z_][\w]*|^\*/;#h=/^\s*([!=^$*]=|[<>]=?)\s*(.+?)\]/;#u=/^-?\d+/;#d=/^=([a-z]+)\((.+)\)$/;#f=/^\{(\d+|\d+,\d+|\d+,|,\d+)\};\$/;#c;#o;#m(t,e){if(t.length===0)return;let n=[],a=t.charCodeAt(e);a===36?(n.push({mv:this.#e}),e+=1):a===64?(n.push({mv:this.#a}),e+=1):n.push({mv:e===0?this.#e:this.#a});let s=this.#t;for(;e!==t.length;){if(a=t.charCodeAt(e),a===32){e+=1;continue}if(a===46){if(s!==this.#t)return;t.startsWith("..",e)?(s=this.#r,e+=2):(s=this.#s,e+=1);continue}if(a===59){if(t.startsWith(";$",e)===!1)return;n.push({mv:this.#i,min:1,max:1e6},{mv:this.#e}),e+=2,s=this.#t;continue}if(a===123){let r=this.#f.exec(t.slice(e));if(r===null)return;let c=r[1].indexOf(","),l,u;c===-1?l=u=parseInt(r[1]):(l=parseInt(r[1].slice(0,c))||0,u=parseInt(r[1].slice(c+1))||1e6),n.push({mv:this.#i,min:l,max:u},{mv:this.#e}),e+=r[0].length,s=this.#t;continue}if(a!==91){if(s===this.#t){let c=n.at(-1);if(c===void 0)return;let l=this.#j(t,c,e);l&&(e=l);break}let r=this.#k(t,e);if(r===void 0)return;n.push({mv:s,k:r.s}),e=r.i,s=this.#t;continue}if(s===this.#s)return;if(t.startsWith("[?",e)){let r=t.charCodeAt(e+2)===33?1:0,c=e+2+r,l=this.#m(t,c);if(l===void 0||t.startsWith("]",l.i)===!1)return;r&&(l.steps.at(-1).not=!0),n.push({mv:s||this.#s,steps:l.steps}),e=l.i+1,s=this.#t;continue}if(t.startsWith("[*]",e)){s||=this.#s,n.push({mv:s,k:"*"}),e+=3,s=this.#t;continue}let i=this.#x(t,e+1);if(i===void 0)return;s||=this.#s,n.push({mv:s,k:i.s}),e=i.i+1,s=this.#t}if(n.length!==0&&s===this.#t)return{steps:n,i:e}}#l(t,e){let n=[];if(Array.isArray(t)===!1)return n;for(let a of t)switch(a.mv){case this.#e:n=[["$"]];break;case this.#a:if(a.op){let{obj:s,key:i}=this.#b(e);if(s===void 0)return[];if(this.#w(a,s,i)!==!0)break}n=[e];break;case this.#s:case this.#r:{if(n.length===0)break;n=this.#v(n,a);break}case this.#i:{let{length:s}=n;if(s<a.min||s>a.max)return[];n=[];break}default:break}return n}#v(t,e){let n=[];for(let a of t){let{value:s}=this.#b(a);if(s===void 0)continue;if(e.steps){this.#S(a,e,s,n);continue}let i=this.#g(s,e.k);if(i)for(let r of i)this.#w(e,s,r)===!0&&n.push([...a,r]);if(e.mv===this.#r)for(let{obj:r,key:c,path:l}of this.#y(s,!0)){let u=this.#g(r[c],e.k);if(u!==void 0)for(let d of u)this.#w(e,r[c],d)===!0&&n.push([...a,...l,d])}}return n}#g(t,e){if(!(typeof t!="object"||t===null)){if(Array.isArray(e)){let n=[];for(let a of e){let s=this.#g(t,a);s!==void 0&&n.push(...s)}return n}if(typeof e=="number")return Array.isArray(t)===!1?void 0:[e>=0?e:t.length+e];if(e==="*")return Array.isArray(t)?t.keys():o.keys(t);if(e instanceof o.Regex){let n=[];for(let a of o.keys(t))e.test(a)!==!1&&n.push(a);return n}return[e]}}#S(t,e,n,a){let s=e.mv===this.#r,i=this.#o.v2||s||Array.isArray(n);for(let{path:r}of this.#y(n,s)){let c=i?[...t,...r]:t;if(this.#l(e.steps,c)?.length&&(a.push(c),i===!1))break}}#y(t,e){let n={next(){let a=this.stack.length;if(a===0)return this.value=void 0,this.done=!0,this;let s=this.stack[a-1],i=s.keys.next();if(i.done)return this.stack.pop(),this.path.pop(),this.next();this.path[a-1]=i.value,this.value={obj:s.obj,key:i.value,path:this.path.slice()};let r=this.value.obj[this.value.key];return e&&typeof r=="object"&&r!==null&&this.seen.has(r)===!1&&(Array.isArray(r)?this.stack.push({obj:r,keys:r.keys()}):this.stack.push({obj:r,keys:o.keys(r).values()}),this.seen.add(r)),this},path:[],value:void 0,done:!1,stack:[],seen:new WeakSet,[Symbol.iterator](){return this}};return Array.isArray(t)?n.stack.push({obj:t,keys:t.keys()}):typeof t=="object"&&t!==null&&n.stack.push({obj:t,keys:o.keys(t).values()}),n}#x(t,e){let n=[],a=!0;for(;e<t.length;){let s=t.charCodeAt(e);if(s===93)break;if(s===32){e+=1;continue}if(s===44){if(a)return;e+=1,a=!0;continue}if(s===34||s===39){let r=this.#p(t,s,e+1);if(r===void 0)return;n.push(r.s),e=r.i,a=!1;continue}if(s===45||s>=48&&s<=57){let r=this.#u.exec(t.slice(e));if(r===null)return;let c=parseInt(t.slice(e),10);n.push(c),e+=r[0].length,a=!1;continue}if(this.v2)return;let i=this.#k(t,e);if(i===void 0)return;n.push(i.s),e=i.i}if(!a)return{s:n.length===1?n[0]:n,i:e}}#k(t,e){if(t.charCodeAt(e)===47){let a=this.#p(t,47,e+1);if(a===void 0)return;let s;try{s=new o.Regex(a.s)}catch{return}return{s,i:a.i}}let n=this.#n.exec(t.slice(e));if(n!==null)return{s:n[0],i:e+n[0].length}}#p(t,e,n){let a=t.length,s=[],i=n,r=n;for(;;){if(r===a)return;let c=t.charCodeAt(r);if(c===e){s.push(t.slice(i,r)),r+=1;break}c===92&&r+1<a&&t.charCodeAt(r+1)===e&&(s.push(t.slice(i,r)),r+=1,i=r),r+=1}return{s:s.join(""),i:r}}#j(t,e,n){if(t.startsWith("=/",n)){let r=this.#p(t,47,n+2);if(r===void 0)return n;let c=/^[i]/.exec(t.slice(r.i));try{e.rval=new o.Regex(r.s,c&&c[0]||void 0)}catch{return}return e.op="re",c&&(r.i+=c[0].length),r.i}let a=this.#h.exec(t.slice(n));if(a===null)return;let s=a[1],i=a[2];if(i.charCodeAt(0)===39){let r=this.#p(i,39,1);if(r===void 0)return;e.rval=r.s,e.op=s}else try{e.rval=JSON.parse(i),e.op=s}catch{return}return n+a[0].length-1}#b(t){if(t.length===0)return{value:this.#c};let e=t.at(-1),n=this.#c;for(let a=0,s=t.length-1;a<s;a++)if(n=n[t[a]],!(n instanceof Object))return{};return{obj:n,key:e,value:n[e]}}#w(t,e,n){if(e==null)return;let a=e[n]!==void 0||o.hasOwn(e,n);if(t.op!==void 0&&a===!1)return;let s=t.not!==!0,i=e[n];switch(t.op){case"==":return i===t.rval===s;case"!=":return i!==t.rval===s;case"<":return i<t.rval===s;case"<=":return i<=t.rval===s;case">":return i>t.rval===s;case">=":return i>=t.rval===s;case"^=":return`${i}`.startsWith(t.rval)===s;case"$=":return`${i}`.endsWith(t.rval)===s;case"*=":return`${i}`.includes(t.rval)===s;case"re":return t.rval.test(`${i}`);default:break}return a===s}#T(t,e){let{modify:n,rval:a}=this.#o;switch(typeof a=="string"&&(a=a.replace("${now}",`${Date.now()}`)),n){case void 0:t[e]=a;break;case"+":{if(!(a instanceof Object))return;let s=t[e];if(!(s instanceof Object))return;if(Array.isArray(s)){if(Array.isArray(a)){s.push(...a);break}s.push(a);break}for(let[i,r]of o.entries(a))s[i]=r;break}case"call":{let s=a.slice();if(s.length<2)break;s.forEach((r,c,l)=>{r==="${obj}"?l[c]=t:r==="${key}"?l[c]=e:r==="${val}"&&(l[c]=t[e])}),(s[0]??self)[s[1]](...s.slice(2));break}case"repl":{let s=t[e];if(typeof s!="string")return;if(this.#o.re===void 0){this.#o.re=null;try{this.#o.re=a.regex!==void 0?new o.Regex(a.regex,a.flags):new o.Regex(a.pattern.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"))}catch{}}if(this.#o.re===null)return;t[e]=s.replace(this.#o.re,a.replacement);break}default:break}}};var L=0;L=0;var Ta=L++,n1=L++,qi=L++,$e=L++,Do=L++;L=0;var Rl=L++,Ge=L++,Yi=L++,sf=L++,rf=L++,Il=L++,Pl=L++,Dl=L++,cf=L++,lf=L++,a1=L++;L=0;var Ml=1<<L++,s1=1<<L++,yt=1<<L++,Fl=1<<L++,Vi=1<<L++,Bl=1<<L++,Hl=1<<L++,Fo=1<<L++,or=1<<L++,uf=1<<L++,hf=1<<L++,Xi=1<<L++;L=0;var RA=1<<L++,i1=1<<L++,r1=1<<L++,c1=1<<L++,l1=1<<L++,df=1<<L++,Ki=1<<L++,u1=1<<L++,h1=1<<L++,Aa=1<<L++,mf=1<<L++;L=0;var qe=L++,d1=L,Zi=L++,nr=L++,Tt=L++,Ct=L++,Cn=L++,Ji=L++,$l=L;L=0;var m1=L++,wf=L++,We=L++,Ea=L++,Ln=L++,le=L++,Ql=L++,ar=L++,Qi=L++,Ue=L++,sr=L++,ir=L++,yf=L++,La=L++,tr=L++,Na=L++,kf=L++,Ul=L++,go=L++,vf=L++,Ae=L++,Pt=L++,Wl=L++,Nn=L++,Sf=L++,Bo=L++,ql=L++,Yl=L++,tu=L++,rr=L++,xf=L++,jf=L++,eu=L++,Tf=L++,Vl=L++,_a=L++,za=L++,On=L++,Ra=L++,lr=L++,ur=L++,_n=L++,bo=L++,zn=L++,Ho=L++,Uo=L++,Ia=L++,Pa=L++,Ma=L++,Wo=L++,Ye=L++,Fa=L++,qo=L++,Rn=L++,Ba=L++,hr=L++,In=L++,Pn=L++,Dn=L++,dr=L++,Yo=L++,Ha=L++,Da=L++,er=L++,Mn=L++,$a=L++,wo=L++,Fn=L++,Ga=L++,Ua=L++,Wa=L++,Ce=L++,Ee=L++,So=L++,yo=L++,qa=L++,Ya=L++,Vo=L++,$o=L++,Go=L++,ko=L++,vo=L++,Bn=L++,Va=L++,Ka=L++,Af=L++,pf=L++,Kl=L++,Cf=L++,ou=L++,nu=L++,au=L++,Ef=L++,p1=L++,f1=L++,IA=L++,ff=L++,g1=L++,b1=L;L=0;var gf=1<<L++,kt=1<<L++,Ca=1<<L++,bf=1<<L++,PA=1<<L++,Lf=new Map([["",Vl],["1p",_a],["first-party",_a],["strict1p",za],["strict-first-party",za],["3p",On],["third-party",On],["strict3p",Ra],["strict-third-party",Ra],["all",lr],["badfilter",ur],["cname",_n],["csp",bo],["css",zn],["stylesheet",zn],["denyallow",Ho],["doc",Uo],["document",Uo],["ehide",Ia],["elemhide",Ia],["empty",Pa],["font",Ma],["frame",Wo],["subdocument",Wo],["from",Ye],["domain",Ye],["genericblock",Fa],["ghide",qo],["generichide",qo],["image",Ba],["important",hr],["inline-font",In],["inline-script",Pn],["ipaddress",Dn],["match-case",dr],["media",Yo],["method",Ha],["mp4",Da],["_",er],["object",Mn],["object-subrequest",Mn],["other",$a],["permissions",wo],["ping",Fn],["beacon",Fn],["popunder",Ga],["popup",Ua],["reason",Wa],["redirect",Ce],["rewrite",Ce],["redirect-rule",Ee],["removeparam",So],["replace",yo],["queryprune",So],["requestheader",qa],["responseheader",Rn],["header",Rn],["script",Ya],["shide",Vo],["specifichide",Vo],["to",$o],["top",Go],["urlskip",ko],["uritransform",vo],["xhr",Bn],["xmlhttprequest",Bn],["webrtc",Va],["websocket",Ka]]),Nf=new Map([[m1,"noop"],[wf,"lineRaw"],[We,"lineBody"],[Ea,"whitespace"],[Ln,"comment"],[le,"ignore"],[Ql,"extRaw"],[ar,"extOptionsAnchor"],[Qi,"extOptions"],[Ue,"extDecoration"],[sr,"extPatternRaw"],[ir,"extPatternCosmetic"],[yf,"extPatternHtml"],[La,"extPatternResponseheader"],[tr,"extPatternScriptlet"],[Na,"extPatternScriptletToken"],[kf,"extPatternScriptletArgs"],[Ul,"extPatternScriptletArg"],[go,"netRaw"],[vf,"netException"],[Ae,"netPatternRaw"],[Pt,"netPattern"],[Wl,"netPatternPart"],[Nn,"netPatternPartSpecial"],[Sf,"netPatternPartUnicode"],[Bo,"netPatternLeftHnanchor"],[ql,"netPatternLeftAnchor"],[Yl,"netPatternRightAnchor"],[tu,"netOptionsAnchor"],[rr,"netOptions"],[eu,"netOptionRaw"],[xf,"netOptionSeparator"],[jf,"netOptionSentinel"],[Tf,"netOptionNameNot"],[Af,"netOptionAssign"],[Kl,"netOptionValue"],[Cf,"netOptionValueDomainList"],[ou,"netOptionValueDomainRaw"],[nu,"netOptionValueNot"],[au,"netOptionValueDomain"],[Ef,"netOptionsValueSeparator"]]);for(let[o,t]of Lf)Nf.set(t,o);var Gl=1,su=2,Of=4,iu=8,ru=16,_f=32,zf=64,w1=su|iu|ru,y1=0,k1=su|Of|iu|ru|_f|zf,Mo={netHnAnchoredHostnameAscii:{flags:Fo|or,type:We,beg:0,end:0,children:[{type:go,beg:0,end:0,children:[{type:Ae,beg:0,end:0,register:!0,children:[{type:Bo,beg:0,end:2},{type:Pt,beg:2,end:-1,register:!0},{type:Nn,beg:-1,end:0}]}]}]},net3pHnAnchoredHostnameAscii:{flags:Fo|or|Xi,type:We,beg:0,end:0,children:[{type:go,beg:0,end:0,children:[{type:Ae,beg:0,end:0,register:!0,children:[{type:Bo,beg:0,end:2},{type:Pt,beg:2,end:-13,register:!0},{type:Nn,beg:-13,end:-12}]},{type:tu,beg:-12,end:-11},{type:rr,beg:-11,end:0,register:!0,children:[{type:eu,beg:0,end:0,children:[{type:On,beg:0,end:0,register:!0}]}]}]}]},netHnAnchoredPlainAscii:{flags:Fo,type:We,beg:0,end:0,children:[{type:go,beg:0,end:0,children:[{type:Ae,beg:0,end:0,register:!0,children:[{type:Bo,beg:0,end:2},{type:Pt,beg:2,end:0,register:!0}]}]}]},netPlainAscii:{type:We,beg:0,end:0,children:[{type:go,beg:0,end:0,children:[{type:Ae,beg:0,end:0,register:!0,children:[{type:Pt,beg:0,end:0,register:!0}]}]}]},netHosts1:{type:We,beg:0,end:0,children:[{type:go,beg:0,end:0,children:[{type:Ae,beg:0,end:0,register:!0,children:[{type:le,beg:0,end:10},{type:Pt,beg:10,end:0,register:!0}]}]}]},netHosts2:{type:We,beg:0,end:0,children:[{type:go,beg:0,end:0,children:[{type:Ae,beg:0,end:0,register:!0,children:[{type:le,beg:0,end:8},{type:Pt,beg:8,end:0,register:!0}]}]}]},extPlainGenericSelector:{type:We,beg:0,end:0,children:[{type:Ql,beg:0,end:0,children:[{type:ar,beg:0,end:2,register:!0},{type:sr,beg:2,end:0,register:!0,children:[{type:ir,beg:0,end:0,register:!0}]}]}]}},v1=new Set(["location","refresh","report-to","set-cookie"]);var En=(o,t)=>{let e=t>=0?t:o.length+t;return e>=0?o.charCodeAt(e):-1},Oa=o=>o.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),Jl=class{constructor(t,e=0){this.parser=t,this.stack=[],this.reset(e)}get depth(){return this.stackPtr}reset(t=0){return this.nodes=this.parser.nodes,this.stackPtr=0,this.current=t||this.parser.rootNode}next(){let t=this.current;if(t===0)return 0;let e=this.nodes[t+nr];if(e!==0)return this.stack[this.stackPtr++]=this.current,this.current=e;let n=this.nodes[t+qe];if(n!==0&&this.stackPtr!==0)return this.current=n;for(;this.stackPtr!==0;){let a=this.stack[--this.stackPtr],s=this.nodes[a+qe];if(s!==0)return this.current=s}return this.current=0}right(){let t=this.current;if(t===0)return 0;let e=this.nodes[t+qe];if(e!==0&&this.stackPtr!==0)return this.current=e;for(;this.stackPtr!==0;){let n=this.stack[--this.stackPtr],a=this.nodes[n+qe];if(a!==0)return this.current=a}return this.current=0}until(t){let e=this.next();for(;e!==0;){if(this.nodes[e+Zi]===t)return e;e=this.next()}return 0}canGoDown(){return this.nodes[this.current+nr]!==0}dispose(){this.parser.walkerJunkyard.push(this)}},Xl=class{constructor(t,e){this.parser=t,this.walker=t.getWalker(),this.value=void 0,this.item={hn:"",not:!1,bad:!1},this.reuse(e)}next(){if(this.done)return this.value;let t=this.walker.current,e=!1;for(;t!==0;){switch(this.parser.getNodeType(t)){case ou:this.item.hn="",this.item.not=!1,this.item.bad=this.parser.getNodeFlags(t,kt)!==0;break;case nu:this.item.not=!0;break;case au:this.item.hn=this.parser.getNodeTransform(t),this.value=this.item,e=!0;break;default:break}if(t=this.walker.next(),e)return this}return this.stop()}reuse(t){return this.walker.reset(t),this.done=!1,this}stop(){return this.done=!0,this.value=void 0,this.parser.domainListIteratorJunkyard.push(this),this}[Symbol.iterator](){return this}},cr=class{constructor(t={}){this.raw="",this.rawEnd=0,this.nodes=new Uint32Array(16384),this.nodePoolPtr=$l,this.nodePoolEnd=this.nodes.length,this.astTransforms=[null],this.astTransformPtr=1,this.rootNode=0,this.astType=Ta,this.astTypeFlavor=Ta,this.astFlags=0,this.astError=0,this.nodeTypeRegister=[],this.nodeTypeRegisterPtr=0,this.nodeTypeLookupTable=new Uint32Array(b1),this.punycoder=new URL("https://ublock0.invalid/"),this.domainListIteratorJunkyard=[],this.walkerJunkyard=[],this.hasWhitespace=!1,this.hasUnicode=!1,this.hasUppercase=!1,this.options=t,this.interactive=t.interactive||!1,this.badTypes=new Set(t.badTypes||[]),this.maxTokenLength=t.maxTokenLength||7,this.result={exception:!1,raw:"",compiled:"",error:void 0},this.selectorCompiler=new Zl(t),this.reWhitespaceStart=/^\s+/,this.reWhitespaceEnd=/(?:^|\S)(\s+)$/,this.reCommentLine=/^(?:!|#\s|####|\[adblock)/i,this.reExtAnchor=/(#@?(?:\$\?|\$|%|\?)?#).{1,2}/,this.reInlineComment=/(?:\s+#).*?$/,this.reNetException=/^@@/,this.reNetAnchor=/(?:)\$[^,\w~]/,this.reHnAnchoredPlainAscii=/^\|\|[0-9a-z%&,\-./:;=?_]+$/,this.reHnAnchoredHostnameAscii=/^\|\|(?:[\da-z][\da-z_-]*\.)*[\da-z_-]*[\da-z]\^$/,this.reHnAnchoredHostnameUnicode=/^\|\|(?:[\p{L}\p{N}][\p{L}\p{N}\u{2d}]*\.)*[\p{L}\p{N}\u{2d}]*[\p{L}\p{N}]\^$/u,this.reHn3pAnchoredHostnameAscii=/^\|\|(?:[\da-z][\da-z_-]*\.)*[\da-z_-]*[\da-z]\^\$third-party$/,this.rePlainAscii=/^[0-9a-z%&\-./:;=?_]{2,}$/,this.reNetHosts1=/^127\.0\.0\.1 (?:[\da-z][\da-z_-]*\.)+[\da-z-]*[a-z]$/,this.reNetHosts2=/^0\.0\.0\.0 (?:[\da-z][\da-z_-]*\.)+[\da-z-]*[a-z]$/,this.rePlainGenericCosmetic=/^##[.#][A-Za-z_][\w-]*$/,this.reHostnameAscii=/^(?:[\da-z][\da-z_-]*\.)*[\da-z][\da-z-]*[\da-z]$/,this.rePlainEntity=/^(?:[\da-z][\da-z_-]*\.)+\*$/,this.reHostsSink=/^[\w%.:[\]-]+\s+/,this.reHostsRedirect=/(?:0\.0\.0\.0|broadcasthost|local|localhost(?:\.localdomain)?|ip6-\w+)(?:[^\w.-]|$)/,this.reNetOptionComma=/,(?:~?[13a-z-]+(?:=.*?)?|_+)(?:,|$)/,this.rePointlessLeftAnchor=/^\|\|?\*+/,this.rePointlessLeadingWildcards=/^(\*+)[^%0-9A-Za-z\u{a0}-\u{10FFFF}]/u,this.rePointlessTrailingSeparator=/\*(\^\**)$/,this.rePointlessTrailingWildcards=/(?:[^%0-9A-Za-z]|[%0-9A-Za-z]{7,})(\*+)$/,this.reHasWhitespaceChar=/\s/,this.reHasUppercaseChar=/[A-Z]/,this.reHasUnicodeChar=/[^\x00-\x7F]/,this.reUnicodeChars=/\P{ASCII}/gu,this.reBadHostnameChars=/[\x00-\x24\x26-\x29\x2b\x2c\x2f\x3b-\x40\x5c\x5e\x60\x7b-\x7f]/,this.reIsEntity=/^[^*]+\.\*$/,this.rePreparseDirectiveIf=/^!#if /,this.rePreparseDirectiveAny=/^!#(?:else|endif|if |include )/,this.reURL=/\bhttps?:\/\/\S+/,this.reHasPatternSpecialChars=/[*^]/,this.rePatternAllSpecialChars=/[*^]+|[^\x00-\x7f]+/g,this.reHasInvalidChar=/[\x00-\x1F\x7F-\x9F\xAD\u061C\u200B-\u200F\u2028\u2029\uFEFF\uFFF9-\uFFFC]/,this.reHostnamePatternPart=/^[^\x00-\x24\x26-\x29\x2B\x2C\x2F\x3A-\x40\x5B-\x5E\x60\x7B-\x7F]+/,this.reHostnameLabel=/[^.]+/g,this.reResponseheaderPattern=/^\^responseheader\(.*\)$/,this.rePatternScriptletJsonArgs=/^\{.*\}$/,this.reBadCSP=/(?:^|[;,])\s*report-(?:to|uri)\b/i,this.reBadPP=/(?:^|[;,])\s*report-to\b/i,this.reNetOption=/^(~?)([134a-z_-]+)(=?)/,this.reNoopOption=/^_+$/,this.reAdvancedDomainSyntax=/^([^>]+?)(>>)?(\/.*)?$/,this.netOptionValueParser=new He(","),this.scriptletArgListParser=new He(","),this.domainRegexValueParser=new He("/"),this.reNetOptionTokens=new RegExp(`^~?(${Array.from(x1.keys()).map(e=>Oa(e)).join("|")})\\b`)}finish(){this.selectorCompiler.finish()}parse(t){if(this.raw=t,this.rawEnd=t.length,this.nodePoolPtr=$l,this.nodeTypeRegisterPtr=0,this.astTransformPtr=1,this.astType=Ta,this.astTypeFlavor=Ta,this.astFlags=0,this.astError=0,this.rootNode=this.allocTypedNode(wf,0,this.rawEnd),this.rawEnd===0)return;let e=this.raw.charCodeAt(0),n=En(this.raw,-1);if(e===124){if(n===94&&this.reHnAnchoredHostnameAscii.test(this.raw)){this.astType=$e,this.astTypeFlavor=Ge;let a=this.astFromTemplate(this.rootNode,Mo.netHnAnchoredHostnameAscii);this.linkDown(this.rootNode,a);return}if(this.raw.endsWith("$third-party")&&this.reHn3pAnchoredHostnameAscii.test(this.raw)){this.astType=$e,this.astTypeFlavor=Ge;let a=this.astFromTemplate(this.rootNode,Mo.net3pHnAnchoredHostnameAscii);this.linkDown(this.rootNode,a);return}if(this.reHnAnchoredPlainAscii.test(this.raw)){this.astType=$e,this.astTypeFlavor=Yi;let a=this.astFromTemplate(this.rootNode,Mo.netHnAnchoredPlainAscii);this.linkDown(this.rootNode,a);return}}else if(e===35){if(this.rePlainGenericCosmetic.test(this.raw)){this.astType=Do,this.astTypeFlavor=Pl;let a=this.astFromTemplate(this.rootNode,Mo.extPlainGenericSelector);this.linkDown(this.rootNode,a),this.result.exception=!1,this.result.raw=this.raw.slice(2),this.result.compiled=this.raw.slice(2);return}}else if(e===49){if(this.reNetHosts1.test(this.raw)){this.astType=$e,this.astTypeFlavor=Ge;let a=this.astFromTemplate(this.rootNode,Mo.netHosts1);this.linkDown(this.rootNode,a);return}}else if(e===48){if(this.reNetHosts2.test(this.raw)){this.astType=$e,this.astTypeFlavor=Ge;let a=this.astFromTemplate(this.rootNode,Mo.netHosts2);this.linkDown(this.rootNode,a);return}}else if((e!==47||n!==47)&&this.rePlainAscii.test(this.raw)){this.astType=$e,this.astTypeFlavor=this.reHostnameAscii.test(this.raw)?Ge:Yi;let a=this.astFromTemplate(this.rootNode,Mo.netPlainAscii);this.linkDown(this.rootNode,a);return}this.hasWhitespace=this.reHasWhitespaceChar.test(t),this.linkDown(this.rootNode,this.parseRaw(this.rootNode))}astFromTemplate(t,e){let n=this.nodes[t+Tt],a=this.nodes[t+Ct],s=e.beg+(e.beg>=0?n:a),i=e.end+(e.end<=0?a:n),r=this.allocTypedNode(e.type,s,i);e.register&&this.addNodeToRegister(e.type,r),e.flags&&this.addFlags(e.flags),e.nodeFlags&&this.addNodeFlags(r,e.nodeFlags);let c=e.children;if(c===void 0)return r;let l=this.astFromTemplate(r,c[0]);this.linkDown(r,l);let u=c.length;if(u===1)return r;let d=l;for(let h=1;h<u;h++)d=this.linkRight(d,this.astFromTemplate(r,c[h]));return r}getType(){return this.astType}isComment(){return this.astType===qi}isFilter(){return this.isNetworkFilter()||this.isExtendedFilter()}isNetworkFilter(){return this.astType===$e}isExtendedFilter(){return this.astType===Do}isCosmeticFilter(){return this.astType===Do&&this.astTypeFlavor===Pl}isScriptletFilter(){return this.astType===Do&&this.astTypeFlavor===Dl}isHtmlFilter(){return this.astType===Do&&this.astTypeFlavor===cf}isResponseheaderFilter(){return this.astType===Do&&this.astTypeFlavor===lf}getFlags(t=4294967295){return this.astFlags&t}addFlags(t){this.astFlags|=t}parseRaw(t){let e=this.allocHeadNode(),n=e,a=0,s=this.nodes[t+Tt],i=this.nodes[t+Ct],r=this.hasWhitespace?this.leftWhitespaceCount(this.getNodeString(t)):0;if(r!==0&&(a=this.allocTypedNode(Ea,s,s+r),n=this.linkRight(n,a),r===i))return this.throwHeadNode(e);let c=this.hasWhitespace?i-this.rightWhitespaceCount(this.getNodeString(t)):i;return c!==r&&(a=this.allocTypedNode(We,s+r,s+c),this.linkDown(a,this.parseFilter(a)),n=this.linkRight(n,a)),c!==i&&(a=this.allocTypedNode(Ea,s+c,i),this.linkRight(n,a)),this.throwHeadNode(e)}parseFilter(t){let e=this.nodes[t+Tt],n=this.nodes[t+Ct],a=this.getNodeString(t);if(this.reCommentLine.test(a)){let c=this.allocTypedNode(Ln,e,n);return this.astType=qi,this.interactive&&this.linkDown(c,this.parseComment(c)),c}if(this.reExtAnchor.test(a)){let c=this.reExtAnchor.exec(a),l=c[1].length,u=this.allocTypedNode(Ql,e,n);return this.linkDown(u,this.parseExt(u,e+c.index,l)),u}else if(a.charCodeAt(0)===35){let c=this.allocTypedNode(Ln,e,n);return this.astType=qi,c}this.hasUppercase=this.reHasUppercaseChar.test(a),this.hasUnicode=this.reHasUnicodeChar.test(a),this.astType=$e;let s=0,i=n;if(this.hasWhitespace&&this.reInlineComment.test(a)){let c=this.reInlineComment.exec(a);i=e+c.index,s=this.allocTypedNode(Ln,i,n)}let r=this.allocTypedNode(go,e,i);return this.linkDown(r,this.parseNet(r))===0&&(this.astType=n1,this.addFlags(Ml|yt)),s!==0&&this.linkRight(r,s),r}parseComment(t){let e=this.getNodeString(t);if(this.rePreparseDirectiveAny.test(e))return this.astTypeFlavor=a1,this.parsePreparseDirective(t,e);if(this.reURL.test(e)===!1)return 0;let n=this.nodes[t+Tt],a=this.nodes[t+Ct],s=this.reURL.exec(e),i=n+s.index,r=i+s[0].length,c=this.allocTypedNode(Ln,n,i),l=this.allocTypedNode(g1,i,r),u=this.linkRight(c,l);return r!==a&&(l=this.allocTypedNode(Ln,r,a),this.linkRight(u,l)),c}parsePreparseDirective(t,e){let n=this.nodes[t+Tt],a=this.nodes[t+Ct],s=this.rePreparseDirectiveAny.exec(e),i=n+s[0].length,r=this.allocTypedNode(p1,n,i);if(i!==a){let c=e.startsWith("!#if ")?ff:f1,l=this.allocTypedNode(c,i,a);if(this.addNodeToRegister(c,l),this.linkRight(r,l),c===ff){let u=this.getNodeString(l).trim();lu.preparser.evaluateExpr(u)===void 0&&(this.addNodeFlags(l,kt),this.addFlags(yt),this.astError=h1)}}return r}parseNet(t){let e=this.nodes[t+Tt],n=this.nodes[t+Ct],a=this.getNodeString(t),s=this.allocHeadNode(),i=e,r=s,c=0,l=0;this.reNetException.test(a)&&(this.addFlags(Fl),c=this.allocTypedNode(vf,e,e+2),r=this.linkRight(r,c),i+=2);let u=this.indexOfNetAnchor(a);return u===-1?0:(u+=e,u!==n&&(l=this.allocTypedNode(tu,u,u+1),c=this.allocTypedNode(rr,u+1,n),this.addFlags(Xi),this.addNodeToRegister(rr,c),this.linkDown(c,this.parseNetOptions(c)),this.linkRight(l,c)),c=this.allocTypedNode(Ae,i,u),this.addNodeToRegister(Ae,c),this.linkDown(c,this.parseNetPattern(c)),r=this.linkRight(r,c),l!==0&&this.linkRight(r,l),this.astType===$e&&this.validateNet(),this.throwHeadNode(s))}validateNet(){let t=this.isException(),e=!1,n=!1,a=0,s=0,i=0,r=0,c=0,l=0,u=!1;for(let d=0,h=this.nodeTypeRegisterPtr;d<h;d++){let m=this.nodeTypeRegister[d],p=this.nodeTypeLookupTable[m];if(p===0)continue;this.badTypes.has(m)&&(this.addNodeFlags(kt),this.addFlags(yt),this.astError=u1);let f=this.getNodeFlags(p);if((f&kt)!==0)continue;let k=(f&Ca)!==0,w=(f&bf)!==0;switch(e=!1,n=!1,m){case lr:n=k||w||r!==0;break;case _a:case On:n=w;break;case ur:u=!0;case er:n=k||w;break;case zn:case Ma:case Ba:case Yo:case $a:case Ya:case Bn:if(n=w,n)break;c+=1;break;case _n:if(n=t===!1||k||w,n)break;r=m;break;case bo:if(n=(w||t)===!1||r!==0||this.reBadCSP.test(this.getNetOptionValue(bo)),n)break;r=m;break;case Ho:n=k||w===!1||this.getBranchFromType(Ye)===0;break;case Uo:case Wo:case Mn:if(n=w,n)break;i+=1;break;case Ia:case qo:case Vo:if(n=k||w||r!==0,n)break;s+=1,l+=1;break;case Pa:case Da:if(n=k||w||r!==0,n)break;r=m;break;case Ye:case Ha:case $o:case Go:n=k||w===!1;break;case Fa:e=!0,n=t===!1||k||w;break;case hr:n=t||k||w;break;case In:case Pn:if(n=w,n)break;r=m,l+=1;break;case Dn:{let x=this.getNetOptionValue(Dn);if(/^\/.+\/$/.test(x))try{new RegExp(x)}catch{n=!0}break}case dr:n=this.isRegexPattern()===!1;break;case wo:if(n=r!==0||(w||t)===!1||this.reBadPP.test(this.getNetOptionValue(wo)),n)break;r=m;break;case Fn:case Ka:if(n=w,n)break;c+=1,(f&Ca)===0&&(l+=1);break;case Ga:case Ua:if(n=w,n)break;a+=1,l+=1;break;case Wa:n=w===!1;break;case Ce:case Ee:case yo:case ko:case vo:if(n=k||(t||w)===!1||r!==0,n)break;r=m;break;case So:if(n=k||r!==0,n)break;r=m;break;case qa:case Rn:n=k||w===!1;break;case za:case Ra:n=k||w;break;case Vl:this.astError=df,n=!0;break;case Va:n=!0;break;case Ae:n=this.hasOptions()===!1&&this.getNetPattern().length<=1;break;default:break}(e||n)&&this.addNodeFlags(p,kt),n&&this.addFlags(yt)}switch(r){case _n:n=a||s||c;break;case bo:case wo:n=a||s||c;break;case In:case Pn:n=s;break;case Pa:n=a||s;break;case Yo:case Da:n=a||s||i||c;break;case Ce:case Ee:{if(n=a||s||l,n||t||u)break;let{trustedSource:d,trustedTokens:h}=this.options;if(d||!(h instanceof Set))break;let m=this.getNetOptionValue(r),{token:p}=cu(m);h.has(p)&&(this.astError=Aa,n=!0);break}case yo:{if(n=a||s||l,n||t||u)break;if(this.options.canFilterResponseBody!==!0){this.addFlags(yt),this.astError=mf,n=!0;break}if(this.options.trustedSource!==!0){this.astError=Aa,n=!0;break}let d=this.getNetOptionValue(yo);S1(d)===void 0&&(this.astError=Ki,n=!0);break}case ko:{if(n=a||s||l,n||t||u)break;if(this.options.trustedSource!==!0){this.astError=Aa,n=!0;break}this.getNetOptionValue(ko).length<2&&(this.astError=Ki,n=!0);break}case vo:{if(n=a||s||l,n||t||u)break;if(this.options.trustedSource!==!0){this.astError=Aa,n=!0;break}let d=this.getNetOptionValue(vo);d!==""&&Ja(d)===void 0&&(this.astError=Ki,n=!0);break}case So:n=a||s;break;default:break}if(n){let d=this.getBranchFromType(r);this.addNodeFlags(d,kt),this.addFlags(yt)}}indexOfNetAnchor(t){let e=t.length;if(e===0)return 0;let n=t.lastIndexOf("$");if(n===-1)return e;let a=!1;for(;;){if(t.charCodeAt(n-1)===36&&(a=!0),this.reNetOptionTokens.test(t.slice(n+1)))return n;if(n===0||(n=t.lastIndexOf("$",n-1),n===-1))break}return a?-1:e}parseNetPattern(t){let e=this.nodes[t+Tt],n=this.nodes[t+Ct];if(n===e){this.astTypeFlavor=Rl;let x=this.allocTypedNode(Pt,e,n);return this.addNodeToRegister(Pt,x),this.setNodeTransform(x,"*"),x}let a=this.allocHeadNode(),s=a,i=0,r=0,c=this.getNodeString(t),l=c.includes("*"),u=c.charCodeAt(0),d=c.charCodeAt(1)||0,h=En(c,-1);if(l===!1&&u===124&&d===124&&h===94&&this.isAdblockHostnamePattern(c)){this.astTypeFlavor=Ge,this.addFlags(Fo|or),i=this.allocTypedNode(Bo,e,e+2),s=this.linkRight(s,i),i=this.allocTypedNode(Pt,e+2,n-1),c=c.slice(2,-1);let x=this.hasUnicode?this.normalizeHostnameValue(c):c;return x!==void 0&&x!==c&&this.setNodeTransform(i,x),this.addNodeToRegister(Pt,i),s=this.linkRight(s,i),i=this.allocTypedNode(Nn,n-1,n),this.linkRight(s,i),this.throwHeadNode(a)}let m=e,p=n;if(this.hasWhitespace&&this.isException()===!1&&this.hasOptions()===!1&&this.reHostsSink.test(c)){let x=this.reHostsSink.exec(c);return m+=x[0].length,c=c.slice(m),i=this.allocTypedNode(le,e,m),s=this.linkRight(s,i),this.reHostsRedirect.test(c)||this.reHostnameAscii.test(c)===!1?(this.astType=Ta,this.addFlags(s1),i=this.allocTypedNode(le,m,n),s=this.linkRight(s,i),this.throwHeadNode(a)):(this.astTypeFlavor=Ge,this.addFlags(Fo|or),i=this.allocTypedNode(Pt,m,n),this.addNodeToRegister(Pt,i),this.linkRight(s,i),this.throwHeadNode(a))}if(u===47&&h===47&&c.length>2){this.astTypeFlavor=sf;let x=this.normalizeRegexPattern(c);return i=this.allocTypedNode(Pt,m,p),this.addNodeToRegister(Pt,i),x!==""?x!==c&&this.setNodeTransform(i,x):(this.astTypeFlavor=Il,this.astError=i1,this.addFlags(yt),this.addNodeFlags(i,kt)),this.linkRight(s,i),this.throwHeadNode(a)}if(u===124){if(d===124){let x=this.isTokenCharCode(c.charCodeAt(2)||0)?Bo:le;i=this.allocTypedNode(x,m,m+2),x===Bo&&this.addFlags(Fo),m+=2,c=c.slice(2)}else{let x=this.isTokenCharCode(d)?ql:le;i=this.allocTypedNode(x,m,m+1),x===ql&&this.addFlags(uf),m+=1,c=c.slice(1)}s=this.linkRight(s,i),m===p&&this.addNodeFlags(i,gf)}if(En(c,-1)===124){let x=En(c,-2)!==42?Yl:le;r=this.allocTypedNode(x,p-1,p),x===Yl&&this.addFlags(hf),p-=1,c=c.slice(0,-1),p===m&&this.addNodeFlags(r,gf)}if(l&&this.rePointlessLeadingWildcards.test(c)){let T=this.rePointlessLeadingWildcards.exec(c)[1].length;i=this.allocTypedNode(le,m,m+T),s=this.linkRight(s,i),m+=T,c=c.slice(T)}if(this.rePointlessTrailingSeparator.test(c)){let T=this.rePointlessTrailingSeparator.exec(c)[1].length;i=this.allocTypedNode(le,p-T,p),p-=T,c=c.slice(0,-T),r!==0&&this.linkRight(i,r),r=i}if(l&&this.rePointlessTrailingWildcards.test(c)){let T=this.rePointlessTrailingWildcards.exec(c)[1].length,E=c.charCodeAt(0)===47&&En(c,-T-1)===47,D=p-T,$=D+(E?1:0);$!==p&&(i=this.allocTypedNode(le,$,p),r!==0&&this.linkRight(i,r),r=i),D!==$&&(i=this.allocTypedNode(Nn,D,$),r!==0&&this.linkRight(i,r),r=i),p-=T,c=c.slice(0,-T)}let f=this.hasWhitespace&&this.reHasWhitespaceChar.test(c),k=this.needPatternNormalization(c),w=k?this.normalizePattern(c):c;return i=this.allocTypedNode(Pt,m,p),f||w===void 0?(this.astTypeFlavor=Il,this.addFlags(yt),this.astError=r1,this.addNodeFlags(i,kt)):w==="*"?this.astTypeFlavor=Rl:this.reHostnameAscii.test(w)?this.astTypeFlavor=Ge:this.reHasPatternSpecialChars.test(w)?this.astTypeFlavor=rf:this.astTypeFlavor=Yi,this.addNodeToRegister(Pt,i),k&&w!==void 0&&this.setNodeTransform(i,w),this.interactive&&this.linkDown(i,this.parsePatternParts(i,c)),s=this.linkRight(s,i),r!==0&&this.linkRight(s,r),this.throwHeadNode(a)}isAdblockHostnamePattern(t){return this.hasUnicode?this.reHnAnchoredHostnameUnicode.test(t):this.reHnAnchoredHostnameAscii.test(t)}parsePatternParts(t,e){if(e.length===0)return 0;let n=this.nodes[t+Tt],a=e.matchAll(this.rePatternAllSpecialChars),s=this.allocHeadNode(),i=s,r=0,c=0;for(let l of a){let u=l.index;u!==c&&(r=this.allocTypedNode(Wl,n+c,n+u),i=this.linkRight(i,r)),c=u+l[0].length;let d=l[0].charCodeAt(0)<128?Nn:Sf;r=this.allocTypedNode(d,n+u,n+c),i=this.linkRight(i,r)}return c!==e.length&&(r=this.allocTypedNode(Wl,n+c,n+e.length),this.linkRight(i,r)),this.throwHeadNode(s)}needPatternNormalization(t){return t.length===0||this.hasUppercase||this.hasUnicode}normalizePattern(t){if(t.length===0)return"*";if(this.reHasInvalidChar.test(t))return;let e=t.toLowerCase();if(this.hasUnicode===!1)return e;if(this.reHostnamePatternPart.test(e)){let n=this.reHostnamePatternPart.exec(e);e=n[0].replace(this.reHostnameLabel,s=>this.reHasUnicodeChar.test(s)===!1?s:(s.charCodeAt(0)===45&&(s="*"+s),this.normalizeHostnameValue(s,Gl)||s))+e.slice(n.index+n[0].length)}if(this.reHasUnicodeChar.test(e)===!1)return e;try{e=e.replace(this.reUnicodeChars,n=>encodeURIComponent(n).toLowerCase())}catch{return}return e}getNetPattern(){let t=this.nodeTypeLookupTable[Pt];return this.getNodeTransform(t)}isAnyPattern(){return this.astTypeFlavor===Rl}isHostnamePattern(){return this.astTypeFlavor===Ge}isRegexPattern(){return this.astTypeFlavor===sf}isPlainPattern(){return this.astTypeFlavor===Yi}isGenericPattern(){return this.astTypeFlavor===rf}isBadPattern(){return this.astTypeFlavor===Il}parseNetOptions(t){let e=this.nodes[t+Tt],n=this.nodes[t+Ct];if(n===e)return 0;let s=this.getNodeString(t).length,i={node:0,len:0},r=this.allocHeadNode(),c=r,l=0,u=0,d=0;for(;u!==s&&(l=this.allocTypedNode(eu,e+u,e+s),this.parseNetOption(l,i),d+=i.len,this.nodes[l+Ct]=e+d,this.linkDown(l,i.node),c=this.linkRight(c,l),d!==s);)u=d+1,l=this.allocTypedNode(xf,e+d,e+u),(i.len===0||u===s)&&(this.addNodeFlags(l,kt),this.addFlags(yt)),c=this.linkRight(c,l),d=u;return this.linkRight(c,this.allocSentinelNode(jf,n)),this.throwHeadNode(r)}parseNetOption(t,e){let n=this.nodes[t+Tt],a=this.getNodeString(t),s=this.reNetOption.exec(a)||[];if(s.length===0){this.addNodeFlags(t,kt),this.addFlags(yt),this.astError=df,e.node=0,e.len=a.length;return}let i=this.allocHeadNode(),r=i,c=0,l=s&&s[0].length||0,u=s[1]==="~";u&&(this.addNodeFlags(t,Ca),c=this.allocTypedNode(Tf,n,n+1),r=this.linkRight(r,c));let d=u?1:0,h=s[3]==="=",m=l-(h?1:0),p=s[2]||"",f=Lf.get(p);if(f===void 0&&(f=this.reNoopOption.test(p)?er:Vl),c=this.allocTypedNode(f,n+d,n+m),f!==er&&this.getBranchFromType(f)!==0?(this.addNodeFlags(t,kt),this.addFlags(yt),this.astError=l1):this.addNodeToRegister(f,t),r=this.linkRight(r,c),h===!1){e.node=this.throwHeadNode(i),e.len=l;return}c=this.allocTypedNode(Af,n+l-1,n+l),r=this.linkRight(r,c),this.addNodeFlags(t,bf);let k=this.netOptionValueParser.nextArg(a,l);if(k.quoteBeg!==k.argBeg)c=this.allocTypedNode(pf,n+k.quoteBeg,n+k.argBeg),r=this.linkRight(r,c);else{let w=this.endOfNetOption(a,l);w!==k.argEnd&&(k.argEnd=k.quoteEnd=w)}if(c=this.allocTypedNode(Kl,n+k.argBeg,n+k.argEnd),k.argBeg===k.argEnd)this.addNodeFlags(t,kt),this.addFlags(yt),this.astError=Ki;else if(k.transform){let w=a.slice(k.argBeg,k.argEnd);this.setNodeTransform(c,this.netOptionValueParser.normalizeArg(w))}switch(f){case Ho:this.linkDown(c,this.parseDomainList(c,"|"),y1);break;case Ye:case $o:case Go:this.linkDown(c,this.parseDomainList(c,"|",w1));break;default:break}r=this.linkRight(r,c),k.quoteEnd!==k.argEnd&&(c=this.allocTypedNode(pf,n+k.argEnd,n+k.quoteEnd),this.linkRight(r,c)),e.node=this.throwHeadNode(i),e.len=k.quoteEnd}endOfNetOption(t,e){let n=this.reNetOptionComma.exec(t.slice(e));return n!==null?e+n.index:t.length}getNetOptionValue(t){if(this.nodeTypeRegister.includes(t)===!1)return"";let e=this.nodeTypeLookupTable[t];if(e===0)return"";let n=this.findDescendantByType(e,Kl);return n===0?"":this.getNodeTransform(n)}parseDomainList(t,e,n=0){let a=this.nodes[t+Tt],s=this.nodes[t+Ct],i=this.allocTypedNode(Cf,a,s);if(s===a)return i;let r=e.charCodeAt(0),c={separator:e,mode:n,node:0,len:0},l=this.allocHeadNode(),u=l,d=0,h=0,m=this.getNodeString(t),p=m.length,f=0,k=0;for(;f<p;){let w=this.allocTypedNode(ou,a+f,a+p);this.parseDomain(w,c),k=f+c.len;let x=k<p&&m.charCodeAt(k)!==r;x&&(k=m.indexOf(e,k),k===-1&&(k=p)),this.nodes[w+Ct]=a+k,k!==f?(d=w,this.linkDown(d,c.node),u=this.linkRight(u,d),x&&(this.addNodeFlags(d,kt),this.addFlags(yt))):(d=0,h!==0&&(this.addNodeFlags(h,kt),this.addFlags(yt))),m.charCodeAt(k)===r?(f=k,k+=1,h=this.allocTypedNode(Ef,a+f,a+k),u=this.linkRight(u,h),d===0&&(this.addNodeFlags(h,kt),this.addFlags(yt))):h=0,f=k}return h!==0&&(this.addNodeFlags(h,kt),this.addFlags(yt)),this.linkDown(i,this.throwHeadNode(l)),i}parseDomain(t,e){let n=this.nodes[t+Tt],a=this.nodes[t+Ct],s=this.charCodeAt(n)===126,i=0,r=0,c=n;s&&(this.addNodeFlags(t,Ca),i=this.allocTypedNode(nu,c,c+1),(e.mode&iu)===0&&this.addNodeFlags(t,kt),c+=1);let l=this.charCodeAt(c),u=c,d=!1;if(l===47?(this.domainRegexValueParser.nextArg(this.raw,c+1),u=this.domainRegexValueParser.separatorEnd,u<=a?d=!0:u=-1):l===91&&this.startsWith("[$domain=/",c)?(u=this.indexOf("/]",c+10,a),u!==-1&&(u+=2),d=!0):u=this.indexOf(e.separator,u,a),u===-1&&(u=a),c!==u){r=this.allocTypedNode(au,c,u);let h=this.normalizeDomainValue(r,d,e.mode);h!==void 0&&(h!==""?this.setNodeTransform(r,h):(this.addNodeFlags(t,kt),this.addFlags(yt),this.astError=c1)),i===0?i=r:this.linkRight(i,r)}else this.addNodeFlags(t,kt),this.addFlags(yt);e.node=i,e.len=u-n}normalizeDomainValue(t,e,n){let a=this.getNodeString(t);if(e)return(n&ru)===0?"":this.normalizeDomainRegexValue(a);let s=this.normalizeHostnameValue(a,n);if(s===void 0)return;if(s!=="")return s;let i=this.reAdvancedDomainSyntax.exec(a);if(i===null)return"";let r=i[2]!==void 0;if(r&&(n&_f)===0)return"";let c=i[3]!==void 0;if(c&&(n&zf)===0||r&&c)return"";let l=this.normalizeHostnameValue(i[1],n);if(l!==void 0)return l===""?"":`${l}${i[2]??""}${i[3]??""}`}normalizeDomainRegexValue(t){let e=t.startsWith("[$domain=/")?`${t.slice(9,-1)}`:t,n=this.normalizeRegexPattern(e.replace(/\\\|/g,"|"));if(n==="")return"";let a=`/${n}/`;if(a!==t)return a}parseExt(t,e,n){let a=this.nodes[t+Tt],s=this.nodes[t+Ct],i=this.allocHeadNode(),r=i,c=0;if(this.astType=Do,this.addFlags(this.extFlagsFromAnchor(e)),e>a){c=this.allocTypedNode(Qi,a,e),this.addFlags(Xi),this.addNodeToRegister(Qi,c);let u=this.parseDomainList(c,",",k1);this.linkDown(c,u),r=this.linkRight(r,c)}c=this.allocTypedNode(ar,e,e+n),this.addNodeToRegister(ar,c),r=this.linkRight(r,c),c=this.allocTypedNode(sr,e+n,s),this.addNodeToRegister(sr,c);let l=this.parseExtPattern(c);return l!==0?this.linkDown(c,l):(this.addNodeFlags(c,kt),this.addFlags(yt)),this.linkRight(r,c),this.validateExt(),this.throwHeadNode(i)}extFlagsFromAnchor(t){let e=this.charCodeAt(t+1);if(e===35)return 0;if(e===37)return Hl;if(e===63)return Vi;if(e===36){if(e=this.charCodeAt(t+2),e===35)return Bl;if(e===63)return Bl|Vi}return e===64?Fl|this.extFlagsFromAnchor(t+1):Ml|yt}validateExt(){let t=this.isException(),e=!1;for(let n=0,a=this.nodeTypeRegisterPtr;n<a;n++){let s=this.nodeTypeRegister[n],i=this.nodeTypeLookupTable[s];if(!(i===0||(this.getNodeFlags(i)&kt)!==0)){switch(e=!1,s){case La:{let c=this.getNodeString(i);e=c!==""&&v1.has(c)===!1||c===""&&t===!1;break}case Na:{if(t)break;let{trustedSource:c,trustedTokens:l}=this.options;if(c||!(l instanceof Set))break;let u=this.getNodeString(i);l.has(u)&&(this.astError=Aa,e=!0);break}default:break}e&&(this.addNodeFlags(i,kt),this.addFlags(yt))}}}parseExtPattern(t){let e=this.charCodeAt(this.nodes[t+Tt]);if(e===43){let n=this.getNodeString(t);if(/^\+js\(.*\)$/.exec(n)!==null)return this.astTypeFlavor=Dl,this.parseExtPatternScriptlet(t)}if(this.getFlags(Hl)){let n=this.getNodeString(t);return/^\/\/scriptlet\(.*\)$/.exec(n)!==null?(this.astTypeFlavor=Dl,this.parseExtPatternScriptlet(t)):0}if(e===94){let n=this.getNodeString(t);return this.reResponseheaderPattern.test(n)?(this.astTypeFlavor=lf,this.parseExtPatternResponseheader(t)):(this.astTypeFlavor=cf,this.options.canFilterResponseBody!==!0?(this.astError=mf,0):this.parseExtPatternHtml(t))}return this.astTypeFlavor=Pl,this.parseExtPatternCosmetic(t)}parseExtPatternScriptlet(t){let e=this.nodes[t+Tt],n=this.nodes[t+Ct],a=this.getNodeString(t),s=e+(a.startsWith("+js")?4:12),i=n-1,r=this.allocTypedNode(Ue,e,s),c=r,l=0;return l=this.allocTypedNode(tr,s,i),this.addNodeToRegister(tr,l),this.linkDown(l,this.parseExtPatternScriptletArgs(l)),c=this.linkRight(c,l),l=this.allocTypedNode(Ue,i,n),this.linkRight(c,l),r}parseExtPatternScriptletArgs(t){let e=this.nodes[t+Tt];if(this.nodes[t+Ct]===e)return 0;let a=this.allocHeadNode(),s=a,i=0,r=this.getNodeString(t),c=r.length;this.scriptletArgListParser.mustQuote=this.getFlags(Hl)!==0;let l=this.scriptletArgListParser.nextArg(r,0);l.argBeg>0&&(i=this.allocTypedNode(Ue,e,e+l.argBeg),s=this.linkRight(s,i));let u=r.slice(l.argBeg,l.argEnd),d=l.argEnd-(u.endsWith(".js")?3:0);return i=this.allocTypedNode(Na,e+l.argBeg,e+d),this.addNodeToRegister(Na,i),l.failed&&(this.addNodeFlags(i,kt),this.addFlags(yt)),s=this.linkRight(s,i),d<l.argEnd&&(i=this.allocTypedNode(le,e+d,e+l.argEnd),s=this.linkRight(s,i)),l.quoteEnd<c&&(i=this.allocTypedNode(Ue,e+l.argEnd,e+l.separatorEnd),s=this.linkRight(s,i)),i=this.allocTypedNode(kf,e+l.separatorEnd,e+c),this.linkDown(i,this.parseExtPatternScriptletArglist(i)),this.linkRight(s,i),this.throwHeadNode(a)}parseExtPatternScriptletArglist(t){let e=this.nodes[t+Tt];if(this.nodes[t+Ct]===e)return 0;let a=this.getNodeString(t),s=a.length,i=this.allocHeadNode(),r=i,c=0,l=0,u=0;for(;;){let d=this.scriptletArgListParser.nextArg(a,u);if(l<d.argBeg&&(c=this.allocTypedNode(Ue,e+l,e+d.argBeg),r=this.linkRight(r,c)),u===s)break;if(c=this.allocTypedNode(Ul,e+d.argBeg,e+d.argEnd),d.transform){let h=a.slice(d.argBeg,d.argEnd);this.setNodeTransform(c,this.scriptletArgListParser.normalizeArg(h))}r=this.linkRight(r,c),d.failed&&(this.addNodeFlags(c,kt),this.addFlags(yt)),l=d.argEnd,u=d.separatorEnd}return this.throwHeadNode(i)}getScriptletArgs(){let t=[];if(this.isScriptletFilter()===!1)return t;let e=this.getBranchFromType(tr),n=this.getWalker(e);for(let a=n.next();a!==0;a=n.next())switch(this.getNodeType(a)){case Na:case Ul:t.push(this.getNodeTransform(a));break;default:break}return n.dispose(),t}parseExtPatternResponseheader(t){let e=this.nodes[t+Tt],n=this.nodes[t+Ct],a=this.getNodeString(t),s=e+16,i=n-1,r=this.allocTypedNode(Ue,e,s),c=r,l=0,u=s+this.leftWhitespaceCount(a),d=i-this.rightWhitespaceCount(a);return u!==s&&(l=this.allocTypedNode(Ea,s,u),c=this.linkRight(c,l)),l=this.allocTypedNode(La,s,i),this.addNodeToRegister(La,l),i===s&&this.isException()===!1&&(this.addNodeFlags(t,kt),this.addFlags(yt)),c=this.linkRight(c,l),d!==i&&(l=this.allocTypedNode(Ea,d,i),c=this.linkRight(c,l)),l=this.allocTypedNode(Ue,i,n),this.linkRight(c,l),r}getResponseheaderName(){if(this.isResponseheaderFilter()===!1)return"";let t=this.getBranchFromType(La);return this.getNodeString(t)}parseExtPatternHtml(t){let e=this.nodes[t+Tt],n=this.nodes[t+Ct],a=this.allocTypedNode(Ue,e,e+1),s=a,i=0;return i=this.allocTypedNode(yf,e+1,n),this.linkRight(s,i),(this.hasOptions()||this.isException())===!1?(this.addNodeFlags(t,kt),this.addFlags(yt),a):(this.result.exception=this.isException(),this.result.raw=this.getNodeString(i),this.result.compiled=void 0,this.selectorCompiler.compile(this.result.raw,this.result,{asProcedural:this.getFlags(Vi)!==0})!==!0&&(this.addNodeFlags(i,kt),this.addFlags(yt)),a)}parseExtPatternCosmetic(t){let e=this.nodes[t+Tt],n=this.nodes[t+Ct],a=this.allocTypedNode(ir,e,n);return this.addNodeToRegister(ir,a),this.result.exception=this.isException(),this.result.raw=this.getNodeString(a),this.result.compiled=void 0,this.selectorCompiler.compile(this.result.raw,this.result,{asProcedural:this.getFlags(Vi)!==0,adgStyleSyntax:this.getFlags(Bl)!==0})!==!0&&(this.addNodeFlags(a,kt),this.addFlags(yt)),a}hasError(){return(this.astFlags&yt)!==0}isUnsupported(){return(this.astFlags&Ml)!==0}hasOptions(){return(this.astFlags&Xi)!==0}isNegatedOption(t){let e=this.nodeTypeLookupTable[t];return(this.nodes[e+Cn]&Ca)!==0}isException(){return(this.astFlags&Fl)!==0}isLeftHnAnchored(){return(this.astFlags&Fo)!==0}isLeftAnchored(){return(this.astFlags&uf)!==0}isRightAnchored(){return(this.astFlags&hf)!==0}linkRight(t,e){return this.nodes[t+qe]=e}linkDown(t,e){return this.nodes[t+nr]=e}makeChain(t){for(let e=1;e<t.length;e++)this.nodes[t[e-1]+qe]=t[e];return t[0]}allocHeadNode(){let t=this.nodePoolPtr;return this.nodePoolPtr+=d1,this.nodePoolPtr>this.nodePoolEnd&&this.growNodePool(this.nodePoolPtr),this.nodes[t+qe]=0,t}throwHeadNode(t){return this.nodes[t+qe]}allocTypedNode(t,e,n){let a=this.nodePoolPtr;return this.nodePoolPtr+=$l,this.nodePoolPtr>this.nodePoolEnd&&this.growNodePool(this.nodePoolPtr),this.nodes[a+qe]=0,this.nodes[a+Zi]=t,this.nodes[a+nr]=0,this.nodes[a+Tt]=e,this.nodes[a+Ct]=n,this.nodes[a+Ji]=0,this.nodes[a+Cn]=0,a}allocSentinelNode(t,e){return this.allocTypedNode(t,e,e)}growNodePool(t){let e=this.nodes.length,n=t+16383&-16384;if(n===e)return;let a=new Uint32Array(n);a.set(this.nodes),this.nodes=a,this.nodePoolEnd=n}getNodeTypes(){return this.nodeTypeRegister.slice(0,this.nodeTypeRegisterPtr)}getNodeType(t){return t!==0?this.nodes[t+Zi]:0}getNodeFlags(t,e=4294967295){return this.nodes[t+Cn]&e}setNodeFlags(t,e){this.nodes[t+Cn]=e}addNodeFlags(t,e){t!==0&&(this.nodes[t+Cn]|=e)}removeNodeFlags(t,e){this.nodes[t+Cn]&=~e}addNodeToRegister(t,e){this.nodeTypeRegister[this.nodeTypeRegisterPtr++]=t,this.nodeTypeLookupTable[t]=e}getBranchFromType(t){let e=this.nodeTypeRegisterPtr;return e===0?0:this.nodeTypeRegister.lastIndexOf(t,e-1)!==-1?this.nodeTypeLookupTable[t]:0}nodeIsEmptyString(t){return this.nodes[t+Ct]===this.nodes[t+Tt]}getNodeString(t){let e=this.nodes[t+Tt],n=this.nodes[t+Ct];return n===e?"":e===0&&n===this.rawEnd?this.raw:this.raw.slice(e,n)}getNodeStringBeg(t){return this.nodes[t+Tt]}getNodeStringEnd(t){return this.nodes[t+Ct]}getNodeStringLen(t){return t===0?"":this.nodes[t+Ct]-this.nodes[t+Tt]}isNodeTransformed(t){return this.nodes[t+Ji]!==0}getNodeTransform(t){if(t===0)return"";let e=this.nodes[t+Ji];return e!==0?this.astTransforms[e]:this.getNodeString(t)}setNodeTransform(t,e){let n=this.astTransformPtr++;this.astTransforms[n]=e,this.nodes[t+Ji]=n}getTypeString(t){let e=this.getBranchFromType(t);if(e!==0)return this.getNodeString(e)}leftWhitespaceCount(t){let e=this.reWhitespaceStart.exec(t);return e===null?0:e[0].length}rightWhitespaceCount(t){let e=this.reWhitespaceEnd.exec(t);return e===null?0:e[1].length}nextCommaInCommaSeparatedListString(t,e){let n=t.length;if(n===0)return-1;let a=n-1,s=e;for(;s<n;){let i=t.charCodeAt(s);if(i===44)return s+1;i===92&&s<a&&(s+=1)}return-1}endOfLiteralRegex(t,e){let n=t.length;if(n===0)return-1;let a=n-1,s=e+1;for(;s<n;){let i=t.charCodeAt(s);if(i===47)return s+1;i===92&&s<a&&(s+=1),s+=1}return-1}charCodeAt(t){return t<this.rawEnd?this.raw.charCodeAt(t):-1}indexOf(t,e,n=0){return(n===0?this.raw:this.raw.slice(0,n)).indexOf(t,e)}startsWith(t,e){return e<this.rawEnd&&this.raw.startsWith(t,e)}isTokenCharCode(t){return t===37||t>=48&&t<=57||t>=65&&t<=90||t>=97&&t<=122}normalizeHostnameValue(t,e=0){if(this.reHostnameAscii.test(t))return;if(this.reBadHostnameChars.test(t))return"";let n=t,a=n.includes("*");if(a){if(e===0)return"";if(n.length===1)return(e&Of)===0?"":void 0;if((e&su)!==0){if(this.rePlainEntity.test(n))return;if(this.reIsEntity.test(n)===!1)return""}else if((e&Gl)===0)return"";n=n.replace(/\*/g,"__asterisk__")}this.punycoder.hostname="_";try{this.punycoder.hostname=n,n=this.punycoder.hostname}catch{return""}return n==="_"||n===""||(a&&(n=this.punycoder.hostname.replace(/__asterisk__/g,"*")),(e&Gl)===0&&(n.charCodeAt(0)===46||En(n,-1)===46))?"":n}normalizeRegexPattern(t){try{let e=/^\/.+\/$/.test(t)?t.slice(1,-1):t;return new RegExp(e).source}catch(e){this.normalizeRegexPattern.message=e.toString()}return""}getDomainListIterator(t){let e=this.domainListIteratorJunkyard.length!==0?this.domainListIteratorJunkyard.pop().reuse(t):new Xl(this,t);return t!==0?e:e.stop()}getNetFilterFromOptionIterator(){return this.getDomainListIterator(this.getBranchFromType(Ye))}getNetFilterTopOptionIterator(){return this.getDomainListIterator(this.getBranchFromType(Go))}getNetFilterToOptionIterator(){return this.getDomainListIterator(this.getBranchFromType($o))}getNetFilterDenyallowOptionIterator(){return this.getDomainListIterator(this.getBranchFromType(Ho))}getExtFilterDomainIterator(){return this.getDomainListIterator(this.getBranchFromType(Qi))}getWalker(t){if(this.walkerJunkyard.length===0)return new Jl(this,t);let e=this.walkerJunkyard.pop();return e.reset(t),e}findDescendantByType(t,e){let n=this.getWalker(t),a=n.next();for(;a!==0;){if(this.getNodeType(a)===e)return a;a=n.next()}return 0}dump(){if(this.astType===qi)return;let t=this.getWalker();for(let e=t.reset();e!==0;e=t.next()){let n=this.nodes[e+Zi],a=this.getNodeString(e),s=Nf.get(n)||`${n}`,i=this.getNodeFlags(e).toString(2).padStart(4,"0"),r="  ".repeat(t.depth);console.log(`${r}type=${s} "${a}" 0b${i}`),this.isNodeTransformed(e)&&console.log(`${r}    transform="${this.getNodeTransform(e)}"`)}}};function cu(o){let t=o.trim(),e=0,n=t.charCodeAt(0)===37;n&&(t=t.slice(1));let a=/:-?\d+$/.exec(t);return a!==null&&(e=parseInt(t.slice(a.index+1),10),t=t.slice(0,a.index)),{token:t,priority:e,asDataURI:n}}function Rf(o){let t=o.trim();if(t==="")return{all:!0};let e={};e.not=t.charCodeAt(0)===126,e.not&&(t=t.slice(1));let n=/^\/(.+)\/(i)?$/.exec(t);if(n!==null){try{e.re=new RegExp(n[1],n[2]||"")}catch{e.bad=!0}return e}if(t.startsWith("|")){try{e.re=new RegExp("^"+t.slice(1),"i")}catch{e.bad=!0}return e}return t.includes("|")?(e.bad=!0,e):(e.name=t,e)}function mr(o){let t=o.trim(),e={},n=t.indexOf(":");if(n===-1&&(n=t.length),e.name=t.slice(0,n).toLowerCase(),e.bad=e.name==="",t=t.slice(n+1),e.not=t.charCodeAt(0)===126,e.not&&(t=t.slice(1)),e.value=t,t==="")return e;let a=/^\/(.+)\/(i)?$/.exec(t);if(e.isRegex=a!==null,e.isRegex){e.reStr=a[1],e.reFlags=a[2]||"";try{new RegExp(e.reStr,e.reFlags)}catch{e.bad=!0}return e}if(e.reFlags="i",/[*?]/.test(t)===!1)return e.reStr=Oa(t),e;let s=/(?<!\\)[*?]/g,i=[],r=0;for(;;){let c=s.exec(t);if(c===null)break;i.push(Oa(t.slice(r,c.index)),c[0]==="*"?".*":".?"),r=s.lastIndex}return i.push(Oa(t.slice(r))),e.reStr=i.join(""),e}function Ja(o){if(o.charCodeAt(0)!==47)return;let t=new He("/");t.nextArg(o,1);let e=o.slice(t.argBeg,t.argEnd);t.transform&&(e=t.normalizeArg(e)),e!==""&&(e=t.normalizeArg(e,"$"),e=t.normalizeArg(e,",")),t.nextArg(o,t.separatorEnd);let n=o.slice(t.argBeg,t.argEnd);if(t.separatorEnd===t.separatorBeg)return;t.transform&&(n=t.normalizeArg(n)),n=t.normalizeArg(n,"$"),n=t.normalizeArg(n,",");let a=o.slice(t.separatorEnd);if(e==="")return{flags:a,replacement:n};try{return{re:new RegExp(e,a),replacement:n}}catch{}}function S1(o){if(o.startsWith("/")){let n=Ja(o);if(n){if(n.re===void 0)return;n.type="text"}return n}let t=o.indexOf(":");if(t===-1)return;let e=o.slice(0,t);if(e==="json"||e==="jsonl"){let n=o.slice(t+1),a=An.create(n);return a.valid===!1?void 0:{type:e,jsonp:a}}}var x1=new Map([["1p",{canNegate:!0}],["first-party",{canNegate:!0}],["strict1p",{}],["strict-first-party",{}],["3p",{canNegate:!0}],["third-party",{canNegate:!0}],["strict3p",{}],["strict-third-party",{}],["all",{}],["badfilter",{}],["cname",{allowOnly:!0}],["csp",{mustAssign:!0}],["css",{canNegate:!0}],["stylesheet",{canNegate:!0}],["denyallow",{mustAssign:!0}],["doc",{canNegate:!0}],["document",{canNegate:!0}],["ehide",{}],["elemhide",{}],["empty",{blockOnly:!0}],["frame",{canNegate:!0}],["subdocument",{canNegate:!0}],["from",{mustAssign:!0}],["domain",{mustAssign:!0}],["font",{canNegate:!0}],["genericblock",{}],["ghide",{}],["generichide",{}],["image",{canNegate:!0}],["important",{blockOnly:!0}],["inline-font",{canNegate:!0}],["inline-script",{canNegate:!0}],["ipaddress",{mustAssign:!0}],["match-case",{}],["media",{canNegate:!0}],["method",{mustAssign:!0}],["mp4",{blockOnly:!0}],["_",{}],["object",{canNegate:!0}],["object-subrequest",{canNegate:!0}],["other",{canNegate:!0}],["permissions",{mustAssign:!0}],["ping",{canNegate:!0}],["beacon",{canNegate:!0}],["popunder",{}],["popup",{canNegate:!0}],["reason",{mustAssign:!0}],["redirect",{mustAssign:!0}],["rewrite",{mustAssign:!0}],["redirect-rule",{mustAssign:!0}],["removeparam",{}],["queryprune",{}],["replace",{mustAssign:!0}],["requestheader",{mustAssign:!0}],["responseheader",{mustAssign:!0}],["header",{mustAssign:!0}],["script",{canNegate:!0}],["shide",{}],["specifichide",{}],["to",{mustAssign:!0}],["top",{mustAssign:!0}],["urlskip",{mustAssign:!0}],["uritransform",{mustAssign:!0}],["xhr",{canNegate:!0}],["xmlhttprequest",{canNegate:!0}],["webrtc",{}],["websocket",{canNegate:!0}]]),Zl=class{constructor(t={}){this.reParseRegexLiteral=/^\/(.+)\/([imu]+)?$/;let e="[A-Za-z_][\\w-]*",n=`[.#]${e}`,a=`\\[${e}(?:[*^$]?="[^"\\]\\\\\\x09-\\x0D]+")?\\]`,s=`(?:${e}(?:${n})*(?:${a})*|${n}(?:${n})*(?:${a})*|${a}(?:${a})*)`,i="(?: | [+>~] )";this.reCommonSelector=new RegExp(`^${s}(?:${i}${s})*$`),this.reEatBackslashes=/\\([()])/g,this.knownPseudoClasses=new Set(["active","any-link","autofill","blank","checked","current","default","defined","dir","disabled","empty","enabled","first","first-child","first-of-type","fullscreen","future","focus","focus-visible","focus-within","has","host","host-context","hover","indeterminate","in-range","invalid","is","lang","last-child","last-of-type","left","link","local-link","modal","not","nth-child","nth-col","nth-last-child","nth-last-col","nth-last-of-type","nth-of-type","only-child","only-of-type","optional","out-of-range","past","picture-in-picture","placeholder-shown","paused","playing","read-only","read-write","required","right","root","scope","state","target","target-within","user-invalid","valid","visited","where"]),this.knownPseudoClassesWithArgs=new Set(["dir","has","host-context","is","lang","not","nth-child","nth-col","nth-last-child","nth-last-col","nth-last-of-type","nth-of-type","state","where"]),this.knownPseudoElements=new Set(["after","backdrop","before","cue","cue-region","first-letter","first-line","file-selector-button","grammar-error","marker","part","placeholder","selection","slotted","spelling-error","target-text"]),this.knownPseudoElementsWithArgs=new Set(["part","slotted"]),this.normalizedOperators=new Map([["-abp-has","has"],["-abp-contains","has-text"],["contains","has-text"],["nth-ancestor","upward"],["watch-attrs","watch-attr"]]),this.actionOperators=new Set([":remove",":style"]),this.proceduralOperatorNames=new Set(["content","has-text","if","if-not","matches-attr","matches-css","matches-css-after","matches-css-before","matches-media","matches-path","matches-prop","min-text-length","others","shadow","upward","watch-attr","xpath"]),this.maybeProceduralOperatorNames=new Set(["has","not"]),this.proceduralActionNames=new Set(["remove","remove-attr","remove-class","style"]),this.normalizedExtendedSyntaxOperators=new Map([["contains","has-text"],["has","has"]]),this.reIsRelativeSelector=/^\s*[+>~]/,this.reExtendedSyntax=/\[-(?:abp|ext)-[a-z-]+=(['"])(?:.+?)(?:\1)\]/,this.reExtendedSyntaxReplacer=/\[-(?:abp|ext)-([a-z-]+)=(['"])(.+?)\2\]/g,this.abpProceduralOpReplacer=/:-abp-(?:[a-z]+)\(/g,this.nativeCssHas=t.nativeCssHas===!0,this.reInvalidIdentifier=/^\d/,this.error=void 0}finish(){zl("")}compile(t,e,n={}){if(this.asProcedural=n.asProcedural===!0,this.isStyleInjectionFilter(t)){let a=this.translateStyleInjectionFilter(t);if(a===void 0)return!1;t=a}else if(n.adgStyleSyntax===!0)return!1;if(this.asProcedural)if(this.reExtendedSyntax.test(t))t=t.replace(this.reExtendedSyntaxReplacer,(a,s,i,r)=>{let c=this.normalizedExtendedSyntaxOperators.get(s);return c===void 0?a:`:${c}(${r})`});else{let a=!1;t=t.replace(this.abpProceduralOpReplacer,s=>s===":-abp-contains("?":has-text(":s===":-abp-has("?":has(":(a=!0,s)),this.asProcedural=a}return this.reIsRelativeSelector.test(t)?!1:this.reCommonSelector.test(t)?(e.compiled=t,!0):(this.error=void 0,e.compiled=this.compileSelector(t),e.compiled===void 0?(e.error=this.error,!1):(e.compiled instanceof Object&&(e.compiled.raw=t,e.compiled=JSON.stringify(e.compiled)),!0))}compileSelector(t){let e=this.astFromRaw(t,"selectorList");if(e===void 0||this.astHasType(e,"Error")||this.astHasType(e,"Selector")===!1||this.astIsValidSelectorList(e)===!1)return;if(this.astHasType(e,"ProceduralSelector")){if(this.astHasType(e,"PseudoElementSelector"))return}else if(this.astHasType(e,"ActionSelector")===!1)return this.astSerialize(e);let n=this.astCompile(e);return this.isCssable(n)&&(n.cssable=!0),n}isCssable(t){if(!(t instanceof Object)||Array.isArray(t.action)&&t.action[0]!=="style")return!1;if(Array.isArray(t.tasks)===!1)return!0;if(t.tasks[0][0]==="matches-media"){if(t.tasks.length===1)return!0;if(t.tasks.length===2){if(t.selector!=="")return!1;if(t.tasks[1][0]==="spath")return!0}}return!1}astFromRaw(t,e){let n;try{n=zl(t,{context:e,parseValue:!1})}catch(s){let i=[s.message],r=s.sourceFragment().split(`
`);r.length!==0&&i.push("");let c=/^[^|]+\|/.exec(r[0]),l=c!==null?c[0].length:0;i.push(...r.map(u=>u.slice(l))),this.error=i.join(`
`);return}let a=[];return this.astFlatten(n,a),a}astFlatten(t,e){let n=t.children&&t.children.head,a;switch(t.type){case"AttributeSelector":case"ClassSelector":case"Combinator":case"IdSelector":case"MediaFeature":case"Nth":case"Raw":case"TypeSelector":e.push({data:t});break;case"Declaration":t.value&&this.astFlatten(t.value,a=[]),e.push({data:t,args:a}),a=void 0;break;case"DeclarationList":case"Identifier":case"MediaQueryList":case"Selector":case"SelectorList":a=e,e.push({data:t});break;case"MediaQuery":case"PseudoClassSelector":case"PseudoElementSelector":n&&(a=[]),e.push({data:t,args:a});break;case"Value":a=e;break;default:break}if(n){a&&this.astFlatten(n.data,a);let s=n.next;for(;s;)this.astFlatten(s.data,a),s=s.next}if(t.type==="PseudoClassSelector"){if(t.name.startsWith("-abp-")&&this.asProcedural===!1){this.error=`${t.name} requires '#?#' separator syntax`;return}if(t.name=this.normalizedOperators.get(t.name)||t.name,this.proceduralOperatorNames.has(t.name))t.type="ProceduralSelector";else if(this.proceduralActionNames.has(t.name))t.type="ActionSelector";else if(t.name.startsWith("-abp-")){t.type="Error",this.error=`${t.name} is not supported`;return}if(this.maybeProceduralOperatorNames.has(t.name)!==!1){if(this.astHasType(a,"ActionSelector")){t.type="Error",this.error="invalid use of action operator";return}if(this.astHasType(a,"ProceduralSelector")){t.type="ProceduralSelector";return}switch(t.name){case"has":this.asProcedural||this.nativeCssHas!==!0||this.astHasName(a,"has")?t.type="ProceduralSelector":this.astHasType(a,"PseudoElementSelector")&&(t.type="Error");break;case"not":{if(this.astHasType(a,"Combinator",0)===!1)break;this.astIsValidSelectorList(a)!==!0&&(t.type="Error");break}default:break}}}}astSerializePart(t){let e=[],{data:n}=t;switch(n.type){case"AttributeSelector":{let a=n.name.name;if(this.reInvalidIdentifier.test(a))return;if(n.matcher===null){e.push(`[${a}]`);break}let s=n.value.value;typeof s!="string"&&(s=n.value.name),/["\\]/.test(s)&&(s=s.replace(/["\\]/g,"\\$&")),/[\x09-\x0D]/.test(s)&&(s=s.replace(/[\x09-\x0D]/g,r=>`\\${r.charCodeAt(0).toString(16).toUpperCase()} `));let i="";if(typeof n.flags=="string"){if(/^(is?|si?)$/.test(n.flags)===!1)return;i=` ${n.flags}`}e.push(`[${a}${n.matcher}"${s}"${i}]`);break}case"ClassSelector":if(this.reInvalidIdentifier.test(n.name))return;e.push(`.${n.name}`);break;case"Combinator":e.push(n.name);break;case"Identifier":if(this.reInvalidIdentifier.test(n.name))return;e.push(n.name);break;case"IdSelector":if(this.reInvalidIdentifier.test(n.name))return;e.push(`#${n.name}`);break;case"Nth":{if(n.selector!==null)return;if(n.nth.type==="AnPlusB"){let a=parseInt(n.nth.a,10)||null,s=parseInt(n.nth.b,10)||null;if(a!==null){if(e.push(`${a}n`),s===null)break;s<0?e.push(`${s}`):e.push(`+${s}`)}else s!==null&&e.push(`${s}`)}else n.nth.type==="Identifier"&&e.push(n.nth.name);break}case"PseudoElementSelector":{let a=Array.isArray(t.args);if(n.name.charCodeAt(0)!==45&&(this.knownPseudoElements.has(n.name)===!1||this.knownPseudoElementsWithArgs.has(n.name)&&a===!1))return;if(e.push(`::${n.name}`),a){let s=this.astSerialize(t.args);if(typeof s!="string")return;e.push(`(${s})`)}break}case"PseudoClassSelector":{let a=Array.isArray(t.args);if(n.name.charCodeAt(0)!==45&&(this.knownPseudoClasses.has(n.name)===!1||this.knownPseudoClassesWithArgs.has(n.name)&&a===!1))return;if(e.push(`:${n.name}`),a){let s=this.astSerialize(t.args);if(typeof s!="string")return;e.push(`(${s.trim()})`)}break}case"Raw":e.push(n.value);break;case"TypeSelector":if(this.reInvalidIdentifier.test(n.name))return;e.push(n.name);break;default:break}return e.join("")}astSerialize(t,e=!0){let n=[];for(let a of t){let{data:s}=a;switch(s.type){case"AttributeSelector":case"ClassSelector":case"Identifier":case"IdSelector":case"Nth":case"PseudoClassSelector":case"PseudoElementSelector":{let i=this.astSerializePart(a);if(i===void 0)return;n.push(i);break}case"Combinator":{let i=this.astSerializePart(a);if(i===void 0)return;n.length!==0&&n.push(" "),i!==" "&&n.push(i," ");break}case"TypeSelector":{let i=this.astSerializePart(a);if(i===void 0||n.length!==0&&n[n.length-1].endsWith(" ")===!1)return;n.push(i);break}case"Raw":if(e)return;n.push(this.astSerializePart(a));break;case"Selector":n.length!==0&&n.push(", ");break;case"SelectorList":break;default:return}}return n.join("")}astCompile(t,e={}){if(Array.isArray(t)===!1||t.length===0||t[0].data.type!=="SelectorList")return;let n={selector:""},a=[],s=[],i=!0;for(let r of t){if(n.action!==void 0)return;let{data:c}=r;switch(c.type){case"ActionSelector":{if(e.noaction)return;a.length!==0&&(s.length===0?n.selector=a.join(""):s.push(this.createSpathTask(a.join(""))),a.length=0);let l=this.compileArgumentAst(c.name,r.args);if(l===void 0)return;n.action=[c.name,l];break}case"AttributeSelector":case"ClassSelector":case"IdSelector":case"PseudoClassSelector":case"PseudoElementSelector":case"TypeSelector":{let l=this.astSerializePart(r);if(l===void 0)return;a.push(l),i=!1;break}case"Combinator":{let l=this.astSerializePart(r);if(l===void 0)return;(i===!1||a.length!==0)&&a.push(" "),l!==" "&&a.push(l," "),i=!1;break}case"ProceduralSelector":{if(a.length!==0){let u=a.join("");a.length=0,u.endsWith(" ")&&(u+="*"),s.length===0?n.selector=u:s.push(this.createSpathTask(u))}let l=this.compileArgumentAst(c.name,r.args);if(l===void 0)return;s.push([c.name,l]),i=!1;break}case"Selector":a.length!==0&&a.push(", "),i=!0;break;case"SelectorList":i=!0;break;default:return}}return s.length===0&&n.action===void 0?a.length===0?void 0:a.join("").trim():(a.length!==0&&s.push(this.createSpathTask(a.join(""))),s.length!==0&&(n.tasks=s),n)}astHasType(t,e,n=2147483647){if(Array.isArray(t)===!1)return!1;for(let a of t)if(a.data.type===e||Array.isArray(a.args)&&n!==0&&this.astHasType(a.args,e,n-1))return!0;return!1}astHasName(t,e){if(Array.isArray(t)===!1)return!1;for(let n of t)if(n.data.name===e||Array.isArray(n.args)&&this.astHasName(n.args,e))return!0;return!1}astSelectorsFromSelectorList(t){if(Array.isArray(t)===!1||t.length<3||!(t[0].data instanceof Object)||t[0].data.type!=="SelectorList"||!(t[1].data instanceof Object)||t[1].data.type!=="Selector")return;let e=[],n=1,a=0,s=2;for(;;){if(s<t.length?(t[s].data instanceof Object&&t[s].data.type)==="Selector"&&(a=s):a=t.length,a!==0){let i=t.slice(n+1,a);if(i.length===0)return;if(e.push(i),a===t.length)break;n=a,a=0}if(s===t.length)break;s+=1}return e}astIsValidSelector(t){let e=t.length;return e===0||t[0].data.type==="Combinator"?!1:e===1?!0:t[e-1].data.type!=="Combinator"}astIsValidSelectorList(t){let e=this.astSelectorsFromSelectorList(t);if(Array.isArray(e)===!1||e.length===0)return!1;for(let n of e)if(this.astIsValidSelector(n)!==!0)return!1;return!0}isStyleInjectionFilter(t){let e=t.length;return e!==0&&t.charCodeAt(e-1)===125}translateStyleInjectionFilter(t){let e=/^(.+)\s*\{([^}]+)\}$/.exec(t);if(e===null)return;let n=e[1].trim(),a=e[2].trim();return/^\s*remove:\s*true[; ]*$/.test(a)?`${n}:remove()`:/display\s*:\s*none\s*!important;?$/.test(a)?n:`${n}:style(${a})`}createSpathTask(t){return["spath",t]}compileArgumentAst(t,e){switch(t){case"has":{let a=this.astCompile(e,{noaction:!0});return typeof a=="string"&&(a={selector:a.replace(/^\s*:scope\s*/,"")}),a}case"not":return this.astCompile(e,{noaction:!0});default:break}if(Array.isArray(e)===!1||e.length===0)return;let n=this.astSerialize(e,!1);if(n!==void 0)switch(t){case"content":return this.compileSelector(n);case"has-text":return this.compileText(n);case"if":return this.compileSelector(n);case"if-not":return this.compileSelector(n);case"matches-attr":case"matches-prop":return this.compileMatchAttrArgument(n);case"matches-css":return this.compileCSSDeclaration(n);case"matches-css-after":return this.compileCSSDeclaration(`after, ${n}`);case"matches-css-before":return this.compileCSSDeclaration(`before, ${n}`);case"matches-media":return this.compileMediaQuery(n);case"matches-path":return this.compileText(n);case"min-text-length":return this.compileInteger(n);case"others":return this.compileNoArgument(n);case"remove":return this.compileNoArgument(n);case"remove-attr":return this.compileText(n);case"remove-class":return this.compileText(n);case"shadow":return this.compileSelector(n);case"style":return this.compileStyleProperties(n);case"upward":return this.compileUpwardArgument(n);case"watch-attr":return this.compileAttrList(n);case"xpath":return this.compileXpathExpression(n);default:break}}isBadRegex(t){try{new RegExp(t)}catch(e){return this.isBadRegex.message=e.toString(),!0}return!1}unquoteString(t){let e=t.length;if(e===0)return{s:"",end:e};if(/^['"]/.test(t)===!1)return{s:t,i:e};let n=t.charCodeAt(0),a=[],s=1,i=0;for(;;){if(i=t.charCodeAt(s),i===n){s+=1;break}if(i===92){if(s+=1,s===e)break;i=t.charCodeAt(s),i!==92&&i!==n&&a.push(92)}if(a.push(i),s+=1,s===e)break}return{s:String.fromCharCode(...a),i:s}}compileMatchAttrArgument(t){if(t==="")return;let e="",n="",a=this.unquoteString(t);if(a.i===t.length){let s=a.s.indexOf("=");s===-1?e=a.s:(e=a.s.slice(0,s),n=a.s.slice(s+1))}else{if(e=a.s,t.charCodeAt(a.i)!==61)return;n=t.slice(a.i+1)}if(e!==""){if(n.length!==0){if(a=this.unquoteString(n),a.i!==n.length)return;n=a.s}return{attr:e,value:n}}}compileText(t){if(t===""){this.error="argument missing";return}let e=this.unquoteString(t);if(e.i===t.length)return e.s}compileCSSDeclaration(t){let e;{let c=/^[a-z-]+,/.exec(t);c!==null&&(e=c[0].slice(0,-1),t=t.slice(c[0].length).trim())}let n=t.indexOf(":");if(n===-1)return;let a=t.slice(0,n).trim(),s=t.slice(n+1).trim(),i=this.reParseRegexLiteral.exec(s),r;if(i!==null){if(r=i[1],this.isBadRegex(r))return;i[2]&&(r=[r,i[2]])}else r=`^${Oa(s)}$`;return{name:a,pseudo:e,value:r}}compileInteger(t,e=0,n=2147483647){if(/^\d+$/.test(t)===!1)return;let a=parseInt(t,10);if(!(a<e||a>=n))return a}compileMediaQuery(t){let e=this.astFromRaw(t,"mediaQueryList");if(e!==void 0&&!this.astHasType(e,"Raw")&&this.astHasType(e,"MediaQuery")!==!1)return t}compileUpwardArgument(t){let e=this.compileInteger(t,1,256);return e!==void 0?e:this.compilePlainSelector(t)}compilePlainSelector(t){let e=this.astFromRaw(t,"selectorList");if(this.astIsValidSelectorList(e)===!0&&!this.astHasType(e,"ProceduralSelector")&&!this.astHasType(e,"ActionSelector")&&!this.astHasType(e,"Error"))return t}compileNoArgument(t){if(t==="")return t}compileStyleProperties(t){if(/image-set\(|url\(|\/\s*\/|\\|\/\*/i.test(t))return;let e=this.astFromRaw(t,"declarationList");if(e!==void 0&&this.astHasType(e,"Declaration")!==!1)return t}compileAttrList(t){if(t==="")return t;let e=t.split(/\s*,\s*/),n=[];for(let a of e)a!==""&&n.push(a);return n}compileXpathExpression(t){let e=this.unquoteString(t);if(e.i!==t.length)return;let n=globalThis.document;if(!(n instanceof Object))return e.s;try{n.createExpression(e.s,null).evaluate(n,XPathResult.ANY_UNORDERED_NODE_TYPE)}catch{return}return e.s}};var lu=(()=>{let o=new Map([["ext_ublock","ublock"],["ext_ubol","ubol"],["ext_devbuild","devbuild"],["env_brave","brave"],["env_chromium","chromium"],["env_edge","edge"],["env_firefox","firefox"],["env_legacy","legacy"],["env_mobile","mobile"],["env_mv3","mv3"],["env_safari","safari"],["cap_html_filtering","html_filtering"],["cap_ipaddress","ipaddress"],["false","false"],["ext_abp","false"],["adguard","adguard"],["adguard_app_android","false"],["adguard_app_cli","false"],["adguard_app_ios","false"],["adguard_app_mac","false"],["adguard_app_windows","false"],["adguard_ext_android_cb","false"],["adguard_ext_chromium","chromium"],["adguard_ext_chromium_mv3","mv3"],["adguard_ext_edge","edge"],["adguard_ext_firefox","firefox"],["adguard_ext_opera","chromium"],["adguard_ext_safari","false"]]),t=n=>{try{return new URL(n.trim())}catch{}};class e{static evaluateExprToken(a,s=[]){let i=a.charCodeAt(0)===33;i&&(a=a.slice(1));let r=o.get(a);if(r===void 0){if(a.startsWith("cap_")===!1)return;r="false"}return r==="false"&&i||s.includes(r)!==i}static evaluateExpr(a,s=[]){a.startsWith("(")&&a.endsWith(")")&&(a=a.slice(1,-1));let i=Array.from(a.matchAll(/(?:(?:&&|\|\|)\s+)?\S+/g));if(i.length===0||i[0][0].startsWith("|")||i[0][0].startsWith("&"))return;let r=this.evaluateExprToken(i[0][0],s);for(let c=1;c<i.length;c++){let l=i[c][0].split(/ +/);if(l.length!==2)return;let u=this.evaluateExprToken(l[1],s);if(u===void 0)return;if(l[0]==="||")r=r||u;else if(l[0]==="&&")r=r&&u;else return}return r}static splitter(a,s=[]){let i=/^!#(if|else|endif)\b([^\n]*)(?:[\n\r]+|$)/gm,r=[],c=[0],l=!1,u=()=>r.some(m=>m.known&&m.discard),d=m=>{l===!1&&m.known&&m.discard&&(c.push(m.pos),l=!0),r.push(m)},h=m=>{r.pop();let p=u()===!1;l&&p&&(c.push(m.index+m[0].length),l=!1)};for(;;){let m=i.exec(a);if(m===null)break;switch(m[1]){case"if":{let p=this.evaluateExpr(m[2].trim(),s);d({known:p!==void 0,discard:p===!1,pos:m.index});break}case"else":{if(r.length===0)break;let p=r[r.length-1];h(m),p.discard=p.discard===!1,p.pos=m.index,d(p);break}case"endif":{h(m);break}default:break}}return c.push(a.length),c}static expandIncludes(a,s=[]){let i=[],r=/^!#include +(\S+)[^\n\r]*(?:[\n\r]+|$)/gm;for(let c of a){if(typeof c=="string"){i.push(c);continue}if(!(c instanceof Object))continue;let l=c.content;if(typeof l!="string")continue;let u=this.splitter(l,s);for(let d=0,h=u.length;d<h;d+=2){let m=l.slice(u[d+0],u[d+1]),p=0;for(;;){let f=r.exec(m);if(f===null)break;if(t(f[1])!==void 0||f[1].indexOf("..")!==-1)continue;let k=c.url.lastIndexOf("/");if(k===-1)continue;let w=c.url.slice(0,k+1)+f[1].trim();i.push(m.slice(p,f.index+f[0].length),`! >>>>>>>> ${w}
`,{url:w},`! <<<<<<<< ${w}
`),p=r.lastIndex}i.push(p===0?m:m.slice(p))}}return i}static prune(a,s){let i=this.splitter(a,s),r=[];for(let c=0,l=i.length;c<l;c+=2){let u=i[c+0],d=i[c+1];r.push(a.slice(u,d))}return r.join(`
`)}static getHints(){let a=[],s=new Set;for(let[i,r]of o)s.has(r)||(s.add(r),a.push(i));return a}static getTokens(a){let s=new Map;for(let[i,r]of o)s.set(i,r!=="false"&&a.includes(r));return Array.from(s)}}return{preparser:e}})();var uu=JSON.stringify,Pf=JSON.parse,Df="#block-start-",Mf="#block-end-",pr=class{constructor(){this.blockId=void 0,this.block=void 0,this.blocks=new Map,this.properties=new Map}push(t){this.block.push(uu(t))}pushMany(t){for(let e of t)this.block.push(uu(e))}last(){if(Array.isArray(this.block)&&this.block.length!==0)return this.block[this.block.length-1]}select(t){if(t!==this.blockId)return this.blockId=t,this.block=this.blocks.get(t),this.block===void 0&&this.blocks.set(t,this.block=[]),this}toString(){let t=[],e=Array.from(this.blocks).sort((n,a)=>n[0]-a[0]);for(let[n,a]of e)a.length!==0&&t.push(Df+n,a.join(`
`),Mf+n);return t.join(`
`)}static serialize(t){return uu(t)}},Ko=class{constructor(t,e){this.block="",this.len=0,this.offset=0,this.line="",this.blocks=new Map,this.properties=new Map;let n=new RegExp(`^${Df}([\\w:]+)\\n`,"gm"),a=n.exec(t);for(;a!==null;){let s=a[1],i=a.index+a[0].length,r=t.indexOf(Mf+s,i);this.blocks.set(s,t.slice(i,r)),n.lastIndex=r,a=n.exec(t)}e!==void 0&&this.select(e)}next(){if(this.offset===this.len)return this.line="",!1;let t=this.block.indexOf(`
`,this.offset);return t!==-1?(this.line=this.block.slice(this.offset,t),this.offset=t+1):(this.line=this.block.slice(this.offset),this.offset=this.len),!0}select(t){return this.block=this.blocks.get(t)||"",this.len=this.block.length,this.offset=0,this}fingerprint(){return this.line}args(){return Pf(this.line)}static unserialize(t){return Pf(t)}};/*! Home: https://github.com/gorhill/publicsuffixlist.js -- GPLv3 APLv2 */var fr=function(){let s="",r,c,l,u=0,d=s,h=function(){typeof window=="object"&&window instanceof Object&&window.dispatchEvent instanceof Function&&window.CustomEvent instanceof Function&&window.dispatchEvent(new CustomEvent("publicSuffixListChanged"))},m=function(P){if(u=P+3&-4,!(c!==void 0&&c.byteLength>=u)){if(r!==void 0){let I=u+65535>>>16,W=r.buffer.byteLength>>>16,Y=I-W;Y>0&&(r.grow(Y),c=new Uint32Array(r.buffer),l=new Uint8Array(r.buffer))}else l=new Uint8Array(u),c=new Uint32Array(l.buffer);d=s,l[256]=0}},p=function(P,I){let W={l:s,f:0,c:void 0};{let Y=function(X,J){let Z=X.length,ot=Z-J.length;if(ot!==0)return ot;for(let F=0;F<Z;F++)if(ot=X.charCodeAt(F)-J.charCodeAt(F),ot!==0)return ot;return 0},R=function(X,J){let Z=W,ot=X.length;for(;ot>0;){let F=X.lastIndexOf(".",ot-1),tt=X.slice(F+1,ot);if(ot=F,Array.isArray(Z.c)===!1){let st={l:tt,f:0,c:void 0};Z.c=[st],Z=st;continue}let xt=0,it=Z.c.length;for(;xt<it;){let st=xt+it>>>1,jt=Y(tt,Z.c[st].l);if(jt<0){if(it=st,it===xt){let Et={l:tt,f:0,c:void 0};Z.c.splice(xt,0,Et),Z=Et;break}continue}if(jt>0){if(xt=st+1,xt===it){let Et={l:tt,f:0,c:void 0};Z.c.splice(it,0,Et),Z=Et;break}continue}Z=Z.c[st];break}}Z.f|=1,J&&(Z.f|=2)};R("*",!1);let U=/[^a-z0-9.-]/,V=P.length,at=0;for(;at<V;){let X=P.indexOf(`
`,at);X===-1&&(X=P.indexOf("\r",at),X===-1&&(X=V));let J=P.slice(at,X).trim();at=X+1;let Z=J.indexOf("//");if(Z!==-1&&(J=J.slice(0,Z)),J=J.trim(),J.length===0)continue;let ot=J.charCodeAt(0)===33;ot&&(J=J.slice(1)),U.test(J)&&(J=I(J.toLowerCase())),R(J,ot)}}{let Y=new Map,R=[],U=[],V=function(ot){let F=R.length;for(let tt=0;tt<ot;tt++)R.push(0);return F},at=function(ot,F){let tt=F.l.length,xt=F.c!==void 0?F.c.length:0;if(R[ot+0]=xt<<16|F.f<<8|tt,tt<=4){let st=0;tt>0&&(st|=F.l.charCodeAt(0),tt>1&&(st|=F.l.charCodeAt(1)<<8,tt>2&&(st|=F.l.charCodeAt(2)<<16,tt>3&&(st|=F.l.charCodeAt(3)<<24)))),R[ot+1]=st}else{let st=Y.get(F.l);if(st===void 0){st=U.length;for(let jt=0;jt<tt;jt++)U.push(F.l.charCodeAt(jt));Y.set(F.l,st)}R[ot+1]=st}if(Array.isArray(F.c)===!1){R[ot+2]=0;return}let it=V(xt*3);R[ot+2]=it;for(let st=0;st<xt;st++)at(it+st*3,F.c[st])};V(128);let X=V(3);at(X,W),R[100]=X;let J=R.length<<2;R[101]=J;let Z=(R.length<<2)+(U.length+3&-4);m(Z),c.set(R),l.set(U,R.length<<2)}h()},f=function(P){let I=l;if(P===d)return I[256];if(P===null||P.length===0)return d=s,I[256]=0;P=P.toLowerCase(),d=P;let W=P.length;W>255&&(W=255),I[256]=W;let Y=W,R=257;for(;Y--;){let U=P.charCodeAt(Y);U===46&&(I[R+0]=Y+1,I[R+1]=Y,R+=2),I[Y]=U}return I[R]=0,W},k=function(){let P=l,I=c,W=I[101],Y=c[100],R=-1,U=256;for(;;){let V=P[U+1],at=P[U+0]-V,X=I[Y+0]>>>16;if(X===0)break;let J=I[Y+2],Z=0,ot=0;for(;Z<X;){let F=Z+X>>>1,tt=J+F+(F<<1),xt=I[tt+0]&255,it=at-xt;if(it===0){let st=xt<=4?tt+1<<2:W+I[tt+1];for(let jt=0;jt<at&&(it=P[V+jt]-P[st+jt],it===0);jt++);}if(it<0)X=F;else if(it>0)Z=F+1;else{ot=tt;break}}if(ot===0){if(I[J+1]!==42)break;P[399]=1,ot=J}if(Y=ot,(I[Y+0]&512)!==0){if(U>256)return U-2;break}if((I[Y+0]&256)!==0&&(R=U),V===0)break;U+=2}return R},w,x=k;return{version:"2.0",parse:p,getDomain:function(P){if(c===void 0)return s;let I=f(P),W=l;if(I===0||W[0]===46)return s;let Y=x();if(Y===-1||W[Y+1]===0)return s;let R=W[Y+3];return R===0?d:d.slice(R)},suffixInPSL:function(P){if(c===void 0)return!1;let I=f(P),W=l;if(I===0||W[0]===46)return!1;W[399]=0;let Y=x();return Y!==-1&&W[Y+1]===0&&W[399]!==1},getPublicSuffix:function(P){if(c===void 0)return s;let I=f(P),W=l;if(I===0||W[0]===46)return s;let Y=x();if(Y===-1)return s;let R=W[Y+1];return R===0?d:d.slice(R)},toSelfie:function(P){return l===void 0?"":P instanceof Object?`3	${P.encode(l.buffer,u)}`:{magic:3,buf32:c.subarray(0,u>>2)}},fromSelfie:function(P,I){let W=0;if(typeof P=="string"&&P.length!==0&&I instanceof Object){let Y=P.indexOf("	");if(Y===-1||P.slice(0,Y)!=="3")return!1;let R=P.slice(Y+1);if(W=I.decodeSize(R),W===0)return!1;m(W),I.decode(R,l.buffer)}else if(P instanceof Object&&P.magic===3&&P.buf32 instanceof Uint32Array)W=P.buf32.length<<2,m(W),c.set(P.buf32);else return!1;return d=s,l[256]=0,h(),!0},disableWASM:function(){if(w instanceof Function&&(x=k,w=void 0),r!==void 0){if(c!==void 0){let P=new Uint8Array(u),I=new Uint32Array(P.buffer);I.set(c),l=P,c=I}r=void 0}},enableWASM:(()=>{let P,I=async function(W,Y){if(typeof WebAssembly!="object")return!1;let R=new Uint32Array(1),U=new Uint8Array(R.buffer);if(R[0]=1,U[0]!==1)return!1;try{let V=await W(`${Y}publicsuffixlist`);if(!(V instanceof WebAssembly.Module))return!1;let at=l!==void 0?l.byteLength+65535>>>16:1,X=new WebAssembly.Memory({initial:at}),J=await WebAssembly.instantiate(V,{imports:{memory:X}});if(!(J instanceof WebAssembly.Instance))return!1;let Z=X.buffer.byteLength>>>16,ot=l!==void 0?l.byteLength+65535>>>16:0;if(ot>Z&&X.grow(ot-Z),c!==void 0){let F=new Uint8Array(X.buffer),tt=new Uint32Array(X.buffer);tt.set(c),l=F,c=tt}return r=X,w=J.exports.getPublicSuffixPos,x=w,!0}catch(V){console.info(V)}return!1};return async function(W,Y){return w instanceof Function?!0:(P instanceof Promise||(P=I(W,Y)),P)}})()}}();var Ff=fr;var Bf=/^https:\/\/[0-9a-z._-]+[0-9a-z]\//,j1=/^(?:[^:/?#]+:)?(\/\/[^/?#]+)/,T1=/^[0-9a-z._-]+[0-9a-z]$/i,A1=/^(?:[^@]*@)?([^:]+)(?::\d*)?$/,C1=/^(?:[^@]*@)?(\[[0-9a-f:]+\])(?::\d*)?$/i,E1=/[^0-9a-z._-]/,L1=/^[^:/?#]+:\/\/[^/?#]+/;var N1=/^\d+\.\d+\.\d+\.\d+$|^\[[\da-zA-Z:]+\]$/;function ue(o){return N1.test(o)?o:Ff.getDomain(o)}function O1(o){let t=o.indexOf(".");return t!==-1?o.slice(0,t)+".*":""}function Ve(o,t){t===void 0&&(t=ue(o));let e=O1(t);return e===""?"":`${o.slice(0,-t.length)}${e}`}function xo(o){let t=Bf.exec(o);if(t!==null)return t[0].slice(8,-1);if(t=j1.exec(o),t===null)return"";let e=t[1].slice(2);if(T1.test(e))return e.toLowerCase();if(t=A1.exec(e),t===null&&(t=C1.exec(e),t===null))return"";let n=t[1];for(;n.endsWith(".");)n=n.slice(0,-1);return E1.test(n)&&(n=pn.toASCII(n.toLowerCase())),n}function hu(o){let t=Bf.exec(o);return t!==null?t[0].slice(0,-1):(t=L1.exec(o),t!==null?t[0].toLowerCase():"")}var pu=0,gr=1,br=2,wr=4,fu=16,gu=16,Xa=32,bu=64,yr=128,wu=128,kr=256,vr=512,yu=1024,Sr=2048,ku=4096,vu=8192,Za=16384,Qa=32768,Su=65536,du=Xa|Sr|yr,mu=wr|Za,Hf=Za|Qa,$f=gr|br|kr,Gf=vr|Qa,_1={no_type:pu,beacon:gr,csp_report:br,font:wr,image:fu,imageset:gu,main_frame:Xa,media:bu,object:yr,object_subrequest:wu,ping:kr,script:vr,stylesheet:yu,sub_frame:Sr,websocket:ku,xmlhttprequest:vu,"inline-font":Za,"inline-script":Qa,other:Su},xr=0,ts=2,es=4,os=8,ns=16,as=32,ss=64,is=128,rs=256,Uf={"":xr,connect:ts,delete:es,get:os,head:ns,options:as,patch:ss,post:is,put:rs,CONNECT:ts,DELETE:es,GET:os,HEAD:ns,OPTIONS:as,PATCH:ss,POST:is,PUT:rs},z1=new Map([[xr,""],[ts,"connect"],[es,"delete"],[os,"get"],[ns,"head"],[as,"options"],[ss,"patch"],[is,"post"],[rs,"put"]]),R1=/^\d+\.\d+\.\d+\.\d+$/,ye=class{constructor(o){if(o instanceof ye)return this.fromFilteringContext(o);this.tstamp=0,this.realm="",this.method=0,this.itype=pu,this.stype=void 0,this.url=void 0,this.aliasURL=void 0,this.hostname=void 0,this.domain=void 0,this.ipaddress=void 0,this.docId=-1,this.frameId=-1,this.docOrigin=void 0,this.docHostname=void 0,this.docDomain=void 0,this.tabId=void 0,this.tabOrigin=void 0,this.tabHostname=void 0,this.tabDomain=void 0,this.redirectURL=void 0,this.filter=void 0}get type(){return this.stype}set type(o){this.itype=_1[o]||pu,this.stype=o}isRootDocument(){return(this.itype&Xa)!==0}isDocument(){return(this.itype&du)!==0}isFont(){return(this.itype&mu)!==0}fromFilteringContext(o){return this.realm=o.realm,this.type=o.type,this.method=o.method,this.url=o.url,this.hostname=o.hostname,this.domain=o.domain,this.ipaddress=o.ipaddress,this.docId=o.docId,this.frameId=o.frameId,this.docOrigin=o.docOrigin,this.docHostname=o.docHostname,this.docDomain=o.docDomain,this.tabId=o.tabId,this.tabOrigin=o.tabOrigin,this.tabHostname=o.tabHostname,this.tabDomain=o.tabDomain,this.redirectURL=o.redirectURL,this.filter=void 0,this}fromDetails({originURL:o,url:t,type:e}){return this.setDocOriginFromURL(o).setURL(t).setType(e),this}duplicate(){return new ye(this)}setRealm(o){return this.realm=o,this}setType(o){return this.type=o,this}setURL(o){return o!==this.url&&(this.hostname=this.domain=this.ipaddress=void 0,this.url=o),this}getHostname(){return this.hostname===void 0&&(this.hostname=xo(this.url)),this.hostname}setHostname(o){return o!==this.hostname&&(this.domain=void 0,this.hostname=o),this}getDomain(){return this.domain===void 0&&(this.domain=ue(this.getHostname())),this.domain}setDomain(o){return this.domain=o,this}getIPAddress(){if(this.ipaddress!==void 0)return this.ipaddress;let o=this.getHostname(),t=o.charCodeAt(0);return t===91?this.ipaddress=o.slice(1,-1):t<=57&&t>=48&&R1.test(o)?this.ipaddress=o:this.ipaddress=""}setIPAddress(o){return this.ipaddress=o||void 0,this}getDocOrigin(){return this.docOrigin===void 0&&(this.docOrigin=this.tabOrigin),this.docOrigin}setDocOrigin(o){return o!==this.docOrigin&&(this.docHostname=this.docDomain=void 0,this.docOrigin=o),this}setDocOriginFromURL(o){return this.setDocOrigin(hu(o))}getDocHostname(){return this.docHostname===void 0&&(this.docHostname=xo(this.getDocOrigin())),this.docHostname}setDocHostname(o){return o!==this.docHostname&&(this.docDomain=void 0,this.docHostname=o),this}getDocDomain(){return this.docDomain===void 0&&(this.docDomain=ue(this.getDocHostname())),this.docDomain}setDocDomain(o){return this.docDomain=o,this}is3rdPartyToDoc(){let o=this.getDocDomain();if(o===""&&(o=this.docHostname),this.domain!==void 0&&this.domain!=="")return this.domain!==o;let t=this.getHostname();if(t.endsWith(o)===!1)return!0;let e=t.length-o.length;return e===0?!1:t.charCodeAt(e-1)!==46}setTabId(o){return this.tabId=o,this}getTabOrigin(){return this.tabOrigin}setTabOrigin(o){return o!==this.tabOrigin&&(this.tabHostname=this.tabDomain=void 0,this.tabOrigin=o),this}setTabOriginFromURL(o){return this.setTabOrigin(hu(o))}getTabHostname(){return this.tabHostname===void 0&&(this.tabHostname=xo(this.getTabOrigin())),this.tabHostname}setTabHostname(o){return o!==this.tabHostname&&(this.tabDomain=void 0,this.tabHostname=o),this}getTabDomain(){return this.tabDomain===void 0&&(this.tabDomain=ue(this.getTabHostname())),this.tabDomain}setTabDomain(o){return this.docDomain=o,this}is3rdPartyToTab(){let o=this.getTabDomain();if(o===""&&(o=this.tabHostname),this.domain!==void 0&&this.domain!=="")return this.domain!==o;let t=this.getHostname();if(t.endsWith(o)===!1)return!0;let e=t.length-o.length;return e===0?!1:t.charCodeAt(e-1)!==46}setFilter(o){return this.filter=o,this}pushFilter(o){return this.filter===void 0?this.setFilter(o):(Array.isArray(this.filter)?this.filter.push(o):this.filter=[this.filter,o],this)}pushFilters(o){return this.filter===void 0?this.setFilter(o):(Array.isArray(this.filter)?this.filter.push(...o):this.filter=[this.filter,...o],this)}setMethod(o){return this.method=Uf[o]||0,this}getMethodName(){return ye.getMethodName(this.method)}static getMethod(o){return Uf[o]||0}static getMethodName(o){return z1.get(o)||""}BEACON=gr;CSP_REPORT=br;FONT=wr;IMAGE=fu;IMAGESET=gu;MAIN_FRAME=Xa;MEDIA=bu;OBJECT=yr;OBJECT_SUBREQUEST=wu;PING=kr;SCRIPT=vr;STYLESHEET=yu;SUB_FRAME=Sr;WEBSOCKET=ku;XMLHTTPREQUEST=vu;INLINE_FONT=Za;INLINE_SCRIPT=Qa;OTHER=Su;FRAME_ANY=du;FONT_ANY=mu;INLINE_ANY=Hf;PING_ANY=$f;SCRIPT_ANY=Gf;METHOD_NONE=xr;METHOD_CONNECT=ts;METHOD_DELETE=es;METHOD_GET=os;METHOD_HEAD=ns;METHOD_OPTIONS=as;METHOD_PATCH=ss;METHOD_POST=is;METHOD_PUT=rs;static BEACON=gr;static CSP_REPORT=br;static FONT=wr;static IMAGE=fu;static IMAGESET=gu;static MAIN_FRAME=Xa;static MEDIA=bu;static OBJECT=yr;static OBJECT_SUBREQUEST=wu;static PING=kr;static SCRIPT=vr;static STYLESHEET=yu;static SUB_FRAME=Sr;static WEBSOCKET=ku;static XMLHTTPREQUEST=vu;static INLINE_FONT=Za;static INLINE_SCRIPT=Qa;static OTHER=Su;static FRAME_ANY=du;static FONT_ANY=mu;static INLINE_ANY=Hf;static PING_ANY=$f;static SCRIPT_ANY=Gf;static METHOD_NONE=xr;static METHOD_CONNECT=ts;static METHOD_DELETE=es;static METHOD_GET=os;static METHOD_HEAD=ns;static METHOD_OPTIONS=as;static METHOD_PATCH=ss;static METHOD_POST=is;static METHOD_PUT=rs};function Wf(o){return JSON.parse(JSON.stringify(o))}var Hn=class{constructor(t,e){this.text=t,this.textLen=this.text.length,this.offset=e||0}next(t){t!==void 0&&(this.offset+=t);let e=this.text.indexOf(`
`,this.offset);e===-1&&(e=this.text.indexOf("\r",this.offset),e===-1&&(e=this.textLen));let n=this.text.slice(this.offset,e);return this.offset=e+1,n}peek(t){let e=this.offset;return this.text.slice(e,e+t)}charCodeAt(t){return this.text.charCodeAt(this.offset+t)}eot(){return this.offset>=this.textLen}};var xu=" ",VA=xu.charCodeAt(0),I1="!",KA=I1.charCodeAt(0),JA=`UOSC_1${xu}`,XA=`UOSC/lz4_1${xu}`,ZA=Number.MAX_SAFE_INTEGER,cs="&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_`abcdefghijklmnopqrstuvwxyz{|}~",Jo=cs.length,QA=Math.log2(Jo),{intToChar:ct,intToCharCode:tC,charCodeToInt:eC}=(()=>{let o=[],t=[],e=[];for(let n=0;n<Jo;n++)o[n]=cs.charAt(n),t[n]=cs.charCodeAt(n),e[n]=0;for(let n=Jo;n<128;n++)o[n]="",t[n]=0,e[n]=0;for(let n=0;n<cs.length;n++)e[cs.charCodeAt(n)]=n;return{intToChar:o,intToCharCode:t,charCodeToInt:e}})(),lt=1,P1=lt++,D1=lt++,M1=lt++,F1=lt++,B1=lt++,H1=lt++,$1=lt++,G1=lt++,U1=lt++,W1=lt++,q1=lt++,Y1=lt++,V1=lt++,K1=lt++,J1=lt++,X1=lt++,Z1=lt++,Q1=lt++,tx=lt++,ex=lt++,ox=lt++,nx=lt++,ax=lt++,sx=lt++,qf=lt++,Yf=lt++,Vf=lt++,Kf=lt++,Jf=lt++,Xf=lt++,Zf=lt++,Qf=lt++,tg=lt++,eg=lt++,oC=ct[P1],nC=ct[D1],aC=ct[M1],sC=ct[F1],iC=ct[B1],rC=ct[H1],cC=ct[$1],lC=ct[G1],uC=ct[U1],hC=ct[W1],dC=ct[q1],mC=ct[Y1],pC=ct[V1],fC=ct[K1],gC=ct[J1],bC=ct[X1],wC=ct[Z1],yC=ct[Q1],kC=ct[tx],vC=ct[ex],SC=ct[ox],xC=ct[nx],jC=ct[ax],TC=ct[sx],AC=ct[qf],CC=ct[Yf],EC=ct[Vf],LC=ct[Kf],NC=ct[Jf],OC=ct[Xf],_C=ct[Zf],zC=ct[Qf],RC=ct[tg],IC=ct[eg];var PC={[`${qf}`]:Int8Array,[`${Yf}`]:Uint8Array,[`${Vf}`]:Uint8ClampedArray,[`${Kf}`]:Int16Array,[`${Jf}`]:Uint16Array,[`${Xf}`]:Int32Array,[`${Zf}`]:Uint32Array,[`${Qf}`]:Float32Array,[`${tg}`]:Float64Array,[`${eg}`]:DataView};var DC=Number.isInteger;var ix=Jo,rx=Jo*ix,cx=Jo*rx,MC=Jo*cx;var BC=function(o,t,e){"use strict";var n="1.2.0",a="prototype",s=Object[a],i=Array[a],r=Object.keys,c=s.toString,l=s.hasOwnProperty,u=String.fromCharCode,d=String.fromCodePoint||String.fromCharCode,h="charAt",m="charCodeAt",p=String.prototype.codePointAt?"codePointAt":m,f=JSON.stringify,k=1/0,w="\\",x={".":"MatchAnyChar","|":"MatchEither","?":"MatchZeroOrOne","*":"MatchZeroOrMore","+":"MatchOneOrMore","^":"MatchStart",$:"MatchEnd","{":"StartRepeats","}":"EndRepeats","(":"StartGroup",")":"EndGroup","[":"StartCharGroup","]":"EndCharGroup"},T={"\\":"ESC","/":"/",0:"NULChar",f:"FormFeed",n:"LineFeed",r:"CarriageReturn",t:"HorizontalTab",v:"VerticalTab",b:"MatchWordBoundary",B:"MatchNonWordBoundary",s:"MatchSpaceChar",S:"MatchNonSpaceChar",w:"MatchWordChar",W:"MatchNonWordChar",d:"MatchDigitChar",D:"MatchNonDigitChar"},E=1,D=2,$=4,G=8,C=16,N=32,P=64,I=128,W=256,Y=512,R=1024,U=2048;function V(g){return g instanceof Array||c.call(g)==="[object Array]"}function at(g){return g instanceof String||c.call(g)==="[object String]"}function X(g){return g instanceof RegExp||c.call(g)==="[object RegExp]"}function J(g){return V(g)?g:[g]}function Z(g,b){b=b||{};for(var y in g)l.call(g,y)&&(b[y]=g[y]);return b}function ot(g,b,y){var S=this;S.re=g,S.flags=b,S.flavor=y,S.len=g.length,S.pos=0,S.index=0,S.groupIndex=0,S.group={},S.inGroup=0}ot[a]={constructor:ot,re:null,flags:null,flavor:"",len:null,pos:null,index:null,groupIndex:null,inGroup:null,groups:null,dispose:function(){var g=this;g.re=null,g.flags=null,g.flavor=null,g.len=null,g.pos=null,g.index=null,g.groupIndex=null,g.group=null,g.inGroup=null}};function F(g,b,y){var S=this;if(!(S instanceof F))return new F(g,b,y);switch(S.type=g,S.val=b,S.flags=y||{},g){case E:S.typeName="Sequence";break;case D:S.typeName="Alternation";break;case $:S.typeName="Group";break;case G:S.typeName="CharacterGroup";break;case W:S.typeName="Characters";break;case Y:S.typeName="CharacterRange";break;case R:S.typeName="String";break;case C:S.typeName="Quantifier";break;case N:S.typeName="UnicodeChar";break;case P:S.typeName="HexChar";break;case I:S.typeName="Special";break;case U:S.typeName="Comment";break;default:S.typeName="unspecified";break}}F.toObjectStatic=function g(b){return b instanceof F?b.flags&&Object.keys(b.flags).length?{type:b.typeName,value:g(b.val),flags:b.flags}:{type:b.typeName,value:g(b.val)}:V(b)?b.map(g):b},F[a]={constructor:F,type:null,typeName:null,val:null,flags:null,dispose:function(){var g=this;return g.val=null,g.flags=null,g.type=null,g.typeName=null,g},toObject:function(){return F.toObjectStatic(this)}};var tt=function(g,b){return Math.round((b-g)*Math.random()+g)},xt=function(g,b){return new RegExp(g,b||"")},it=function(g){return i.slice.apply(g,i.slice.call(arguments,1))},st=function(g){for(var b=[],y=0;y<g.length;)b=b.concat(g[y++]);return b},jt=function(g,b){return st(it(g))},Et=function(g,b,y){var S="",O=g.length,j=0,z;if(y)for(;j<O;)z=g[h](j++),S+=(z==="-"||z==="^"||z==="$"||z==="|"||z==="{"||z==="}"||z==="("||z===")"||z==="["||z==="]"||z==="/"||b===z?b:"")+z;else for(;j<O;)z=g[h](j++),S+=(z==="?"||z==="*"||z==="+"||z==="."||z==="^"||z==="$"||z==="|"||z==="{"||z==="}"||z==="("||z===")"||z==="["||z==="]"||z==="/"||b===z?b:"")+z;return S},Ht=function(g,b,y){var S=String(g);for(y=y||"0";S.length<b;)S=y+S;return S},ro=function(g){return g[p](0)},Kg=function(g){return[g[p](0),g[p](g.length-1)]},co=function(g,b){g&&V(g)&&(b=g[1],g=g[0]);var y,S,O=g[p](0),j=b[p](0);if(j===O)return[d(O)];for(S=[],y=O;y<=j;++y)S.push(d(y));return S},lo=function(g,b){if(b){var y,S;if(V(b))for(y=0,S=b.length;y<S;++y)g[b[y]]=1;else for(y in b)l.call(b,y)&&(g[y]=1)}return g},cA=`\r
`,Oo=" 	\v",Cc="~!@#$%^&*()-+=[]{}\\|;:,./<>?",mn="0123456789",Ec=Kg(mn),Lc=[Ec,[ro("a"),ro("f")],[ro("A"),ro("F")]],ha="_"+co("a","z").join("")+co("A","Z").join(""),Nc=Oo+Cc+mn+ha,Jg=Nc.split(""),fi=function(g,b,y,S,O){y=y||0,S=S||1,O=O||k;for(var j=y,z=0,H=b.length,B;j<H&&z<=O&&-1<g.indexOf(B=b[h](j));)++j,++z;return z>=S?z:!1},Rh=function(g,b,y,S,O){y=y||0,S=S||1,O=O||k;for(var j=y,z=0,H=b.length,B;j<H&&z<=O&&(B=b[m](j))>=g[0]&&B<=g[1];)++j,++z;return z>=S?z:!1},Oc=function(g,b,y,S,O){y=y||0,S=S||1,O=O||k;for(var j=y,z=0,H=b.length,B,q,et=g.length,me,bt=!0;j<H&&z<=O&&bt;)for(B=b[m](j),bt=!1,q=0;q<et;++q)if(me=g[q],B>=me[0]&&B<=me[1]){++j,++z,bt=!0;break}return z>=S?z:!1},gi=function(){return Cc[h](tt(0,Cc.length-1))},da=function(g){return g!==!1?Oo[h](tt(0,Oo.length-1)):(gi()+bi()+Ih())[h](tt(0,2))},bi=function(g){return g!==!1?mn[h](tt(0,mn.length-1)):(gi()+da()+Ih())[h](tt(0,2))},Ih=function(g){return g!==!1?ha[h](tt(0,ha.length-1)):(gi()+da()+bi())[h](tt(0,2))},Ph=function(g){return g!==!1?(ha+mn)[h](tt(0,ha.length+mn.length-1)):(gi()+da())[h](tt(0,1))},Xg=function(){return Nc[h](tt(0,Nc.length-1))},Zg=function(g,b){if(b!==!1)return g.length?g[tt(0,g.length-1)]:"";var y=Jg.filter(function(S){return 0>g.indexOf(S)});return y.length?y[tt(0,y.length-1)]:""},Dh=function(g){return .5<Math.random()?g.toLowerCase():g.toUpperCase()},Mh=function(g,b){return b?(g[h]&&(g=g.split("")),g=g.map(Dh),g):Dh(g)},Xt=function g(b,y,S){if(y==null||!S)return b;var O,j,z,H=y instanceof F?y.type:null;if(H===null)b=S.reduce(b,y,S);else if(!(S.IGNORE&H))if(S.MAP&H){if(z=S.map(b,y,S),S.ret!=null)b=S.reduce(b,y,S),S.ret=null;else if(z!=null){for(z=J(z),O=0,j=z?z.length:0;O<j;++O)if(S.node=y,b=g(b,z[O],S),S.stop)return S.stop=null,b}}else S.REDUCE&H&&(b=S.reduce(b,y,S));return S.node=null,b},Qg=function(b,y,S){var O=y.type;if(D===O){for(var j=[],z=0,H=y.val.length-1;z<H;++z)j.push(y.val[z],"|");return j.push(y.val[H]),j}else{if(G===O)return[].concat("["+(y.flags.NegativeMatch?"^":"")).concat(J(y.val)).concat("]");if(C===O){var B="";return y.flags.MatchZeroOrOne?B="?":y.flags.MatchZeroOrMore?B="*":y.flags.MatchOneOrMore?B="+":B=y.flags.min===y.flags.max?"{"+y.flags.min+"}":"{"+y.flags.min+","+(y.flags.max===-1?"":y.flags.max)+"}",y.flags.min!==y.flags.max&&!y.flags.isGreedy&&(B+="?"),[].concat(J(y.val)).concat(B)}else if($===O){var q=null;return y.flags.NotCaptured?q=[].concat("(?:").concat(J(y.val)).concat(")"):y.flags.LookAhead?q=[].concat("(?=").concat(J(y.val)).concat(")"):y.flags.NegativeLookAhead?q=[].concat("(?!").concat(J(y.val)).concat(")"):y.flags.LookBehind?q=[].concat("(?<=").concat(J(y.val)).concat(")"):y.flags.NegativeLookBehind?q=[].concat("(?<!").concat(J(y.val)).concat(")"):y.flags.NamedGroup&&!S.compatibility?q=[].concat("(?<"+y.flags.GroupName+">").concat(J(y.val)).concat(")"):q=[].concat("(").concat(J(y.val)).concat(")"),y.flags.GroupIndex!=null&&(b.group[y.flags.GroupIndex]=y.flags.GroupIndex,y.flags.GroupName&&(b.group[y.flags.GroupName]=y.flags.GroupIndex)),q}}return y.val},tb=function(b,y,S){var O=y.type;if(D===O||G===O)return y.val.length?y.val[tt(0,y.val.length-1)]:null;if(C===O){var j,z,H,B;if(b.length>=S.maxLength?j=y.flags.min:(z=y.flags.min,H=y.flags.max===-1?z+1+2*S.maxLength:y.flags.max,j=tt(z,H)),j){B=new Array(j);for(var q=0;q<j;++q)B[q]=y.val;return B}else return null}else if($===O&&y.flags.GroupIndex){var et=Xt("",y.val,S);return S.group[y.flags.GroupIndex]=et,S.ret=et,null}else return y.val},eb=function(b,y,S){var O=y.type;if(D===O){var j,z=y.val.length,H,B=z?Xt(0,y.val[0],S):0;for(j=1;j<z;++j)H=Xt(0,y.val[j],S),H<B&&(B=H);return z&&(S.ret=B),null}else{if(G===O)return y.val.length?y.val[0]:null;if(C===O){if(y.flags.min===0)return null;var j,q=y.flags.min,et=new Array(q);for(j=0;j<q;++j)et[j]=y.val;return et}else if($===O&&y.flags.GroupIndex){var B=Xt(0,y.val,S);return S.group[y.flags.GroupIndex]=B,S.ret=B,null}else return y.val}},ob=function(b,y,S){var O=y.type;if(D===O){var j,z=y.val.length,H,B=z?Xt(0,y.val[0],S):0;if(B!==-1)for(j=1;j<z;++j)if(H=Xt(0,y.val[j],S),H===-1){B=-1;break}else H>B&&(B=H);return z&&(S.ret=B),null}else{if(G===O)return y.val.length?y.val[0]:null;if(C===O)return B=Xt(0,y.val,S),B===-1?S.ret=-1:0<B&&(y.flags.max===-1?S.ret=-1:0<y.flags.max?S.ret=y.flags.max*B:S.ret=B),null;if($===O&&y.flags.GroupIndex){var B=Xt(0,y.val,S);return S.group[y.flags.GroupIndex]=B,S.ret=B,null}else return y.val}},nb=function(b,y,S){var O=y.type;if(E===O){var j=[],z=0,H=y.val.length,B;for(z=0;z<H&&(B=y.val[z],j.push(B),!(!(C===B.type&&B.flags.min===0)&&!(I===B.type&&(B.flags.MatchStart||B.flags.MatchEnd))));++z);return j.length?j:null}else return y.val},Fh=function(b,y,S){if(S.ret!=null)return S.ret===-1?b=-1:b+=S.ret,b;if(b===-1)return b;if(y===+y)return b+=y,b;if(I===y.type&&y.flags.MatchEnd)return S.stop=1,b;var O=y.type;return W===O||Y===O||N===O||P===O||I===O&&!y.flags.MatchStart&&!y.flags.MatchEnd?b+=y.flags.BackReference?S.group[y.flags.GroupIndex]||0:1:R===O&&(b+=y.val.length),b},ab=function(b,y,S){if(S.ret!=null)return b+=S.ret,b;if(at(y))return b+=y,b;if(I===y.type&&y.flags.MatchEnd)return S.stop=1,b;var O=y.type,j=null;if(W===O)j=y.val;else if(Y===O){var z=[y.val[0],y.val[1]];(N===z[0].type||P===z[0].type)&&(z[0]=z[0].flags.Char),(N===z[1].type||P===z[1].type)&&(z[1]=z[1].flags.Char),j=co(z)}else if(N===O||P===O)j=[y.flags.Char];else if(I===O&&!y.flags.MatchStart&&!y.flags.MatchEnd){var H=y.val;if(y.flags.BackReference)return H=y.flags.GroupIndex,b+=l.call(S.group,H)?S.group[H]:"",b;H==="D"?j=[bi(!1)]:H==="W"?j=[Ph(!1)]:H==="S"?j=[da(!1)]:H==="d"?j=[bi()]:H==="w"?j=[Ph()]:H==="s"?j=[da()]:H==="."&&y.flags.MatchAnyChar?j=[Xg()]:j=[w+H]}else R===O&&(j=y.val);return j&&(b+=R===O?S.isCaseInsensitive?Mh(j):j:Zg(S.isCaseInsensitive?Mh(j,!0):j,!S.node||!S.node.flags.NegativeMatch)),b},sb=function(b,y,S){if(S.ret!=null)return S.ret.src&&(b.src+=S.ret.src),S.ret.group&&(b.group=Z(S.ret.group,b.group)),b;if(at(y))return b.src+=y,b;var O=y.type;if(W===O)b.src+=S.escaped?Et(y.val.join(""),w,1):y.val.join("");else if(Y===O){var j=[y.val[0],y.val[1]];S.escaped?(N===j[0].type?j[0]=j[0].flags.UnicodePoint?w+"u{"+j[0].flags.Code+"}":w+"u"+Ht(j[0].flags.Code,4):P===j[0].type?j[0]=w+"x"+Ht(j[0].flags.Code,2):j[0]=Et(j[0],w,1),N===j[1].type?j[1]=j[1].flags.UnicodePoint?w+"u{"+j[1].flags.Code+"}":w+"u"+Ht(j[1].flags.Code,4):P===j[1].type?j[1]=w+"x"+Ht(j[1].flags.Code,2):j[1]=Et(j[1],w,1)):((N===j[0].type||P===j[0].type)&&(j[0]=j[0].flags.Char),(N===j[1].type||P===j[1].type)&&(j[1]=j[1].flags.Char)),b.src+=j[0]+"-"+j[1]}else N===O?b.src+=y.flags.UnicodePoint?w+"u{"+y.flags.Code+"}":S.escaped?w+"u"+Ht(y.flags.Code,4):y.flags.Char:P===O?b.src+=S.escaped?w+"x"+Ht(y.flags.Code,2):y.flags.Char:I===O?y.flags.BackReference?S.compatibility||y.flags.GroupIndex===y.flags.GroupName?b.src+=w+y.flags.GroupIndex:b.src+=w+"k<"+y.flags.GroupName+">":b.src+=y.flags.MatchAnyChar||y.flags.MatchStart||y.flags.MatchEnd?""+y.val:w+y.val:R===O&&(b.src+=S.escaped?Et(y.val,w):y.val);return b},ib=function(b,y,S){if(S.ret!=null)return b.positive=lo(b.positive,S.ret.positive),b.negative=lo(b.negative,S.ret.negative),b;if(I===y.type&&y.flags.MatchEnd)return S.stop=1,b;var O=y.type,j=S.node&&G===S.node.type,z=j&&S.node.flags.NegativeMatch,H=z?"negative":"positive";if(W===O)b[H]=lo(b[H],y.val);else if(Y===O){var B=[y.val[0],y.val[1]];(N===B[0].type||P===B[0].type)&&(B[0]=B[0].flags.Char),(N===B[1].type||P===B[1].type)&&(B[1]=B[1].flags.Char),b[H]=lo(b[H],co(B))}else if(N===O||P===O)b[H][y.flags.Char]=1;else if(I===O&&!y.flags.BackReference&&!y.flags.MatchStart&&!y.flags.MatchEnd){var q=y.val;q==="D"?b[z?"positive":"negative"]["\\d"]=1:q==="W"?b[z?"positive":"negative"]["\\w"]=1:q==="S"?b[z?"positive":"negative"]["\\s"]=1:q==="B"?b[z?"positive":"negative"]["\\b"]=1:b[H][w+q]=1}else R===O&&(b.positive[y.val[h](0)]=1);return b},Bh=function(g){var b=!1;return g.length>2&&g[h](0)==="x"&&Oc(Lc,g,1,2,2)?[b=g.slice(0,3),b.slice(1)]:!1},Hh=function(g,b){var y=!1,S;if(g.length>3&&g[h](0)==="u"){if(b.u&&g[h](1)==="{"&&(S=Oc(Lc,g,2,1,6))&&g[h](S+2)==="}")return[y=g.slice(0,S+3),y.slice(2,-1),1];if(S=Oc(Lc,g,1,4,4))return[y=g.slice(0,S+1),y.slice(1),0]}return!1},rb=function(g){var b,y=g.length,S=0,O=!1,j=!1;if(y>2&&g[h](S)==="{"){if(O=["","",null],++S,(b=fi(Oo,g,S))&&(S+=b),b=Rh(Ec,g,S))O[1]=g.slice(S,S+b),S+=b;else return!1;return(b=fi(Oo,g,S))&&(S+=b),S<y&&g[h](S)===","&&(S+=1,j=!0),(b=fi(Oo,g,S))&&(S+=b),(b=Rh(Ec,g,S))&&(O[2]=g.slice(S,S+b),S+=b),(b=fi(Oo,g,S))&&(S+=b),S<y&&g[h](S)==="}"?(S++,O[0]=g.slice(0,S),j||(O[2]=O[1]),O):!1}return!1},cb=function(b){var y=[],S=[],O=[],j={},z,H,B,q=null,et,me=!1,bt,xe,pe,Mt,wi=!1;for(b.re[h](b.pos)==="^"&&(j.NegativeMatch=1,++b.pos),B=b.len;b.pos<B;)if(xe=!1,pe=!1,Mt=!1,bt=null,q=H,H=b.re[h](b.pos++),wi=w===H,wi&&(H=b.re[h](b.pos++)),wi&&(H==="u"?(bt=Hh(b.re.substr(b.pos-1),b.flags),bt&&(b.pos+=bt[0].length-1,H=F(N,bt[0],{Char:bt[2]?d(parseInt(bt[1],16)):u(parseInt(bt[1],16)),Code:bt[1],UnicodePoint:!!bt[2]}),xe=!0,pe=!1)):H==="x"?(bt=Bh(b.re.substr(b.pos-1)),bt&&(b.pos+=bt[0].length-1,H=F(P,bt[0],{Char:u(parseInt(bt[1],16)),Code:bt[1]}),xe=!0,pe=!0)):l.call(T,H)&&H!=="/"&&(Mt=!0,z={},z[T[H]]=1,H=F(I,H,z))),me)H instanceof F&&H.type===I&&["s","S","d","D","w","W"].indexOf(H.val)!==-1?(et[0]instanceof F?y.push(et[0]):S.push(et[0]),S.push("-"),y.push(H)):(S.length&&(O=O.concat(S),S=[]),et[1]=H,y.push(F(Y,et))),me=!1;else if(wi)xe?(S.length&&(O=O.concat(S),S=[]),y.push(H)):Mt?(S.length&&(O=O.concat(S),S=[]),y.push(H)):S.push(H);else{if(H==="]")return S.length&&(O=O.concat(S),S=[]),O.length&&y.push(F(W,O)),F(G,y,j);H==="-"?q==null||b.re[h](b.pos)==="]"||q instanceof F&&q.type===I&&["s","S","d","D","w","W"].indexOf(q.val)!==-1?S.push(H):(et=[q,""],q instanceof F?y.pop():S.pop(),me=!0):S.push(H)}return S.length&&(O=O.concat(S),S=[]),O.length&&y.push(F(W,O)),F(G,y,j)},lb=function g(b){var y,S,O,j="",z=0,H=[],B=[],q={},et,me=!1,bt,xe,pe;if(b.inGroup>0){if(bt=b.re.substr(b.pos,2),xe=b.re.substr(b.pos,3),pe=1,xe==="?P="){for(q.BackReference=1,q.GroupName="",b.pos+=3,y=b.len;b.pos<y&&(S=b.re[h](b.pos++),S!==")");)q.GroupName+=S;return q.GroupIndex=l.call(b.group,q.GroupName)?b.group[q.GroupName]:null,F(I,q.GroupName,q)}else if(bt==="?#"){for(q.Comment=1,b.pos+=2,j="",y=b.len;b.pos<y&&(S=b.re[h](b.pos++),S!==")");)j+=S;return F(U,j)}else if(bt==="?:")q.NotCaptured=1,b.pos+=2,pe=0;else if(bt==="?=")q.LookAhead=1,b.pos+=2,pe=0;else if(bt==="?!")q.NegativeLookAhead=1,b.pos+=2,pe=0;else if(xe==="?<=")q.LookBehind=1,b.pos+=3,pe=0;else if(xe==="?<!")q.NegativeLookBehind=1,b.pos+=3,pe=0;else if(bt==="?<"||xe==="?P<")for(q.NamedGroup=1,q.GroupName="",b.pos+=bt==="?<"?2:3,y=b.len;b.pos<y&&(S=b.re[h](b.pos++),S!==">");)q.GroupName+=S;++b.index,pe&&(++b.groupIndex,q.GroupIndex=b.groupIndex,b.group[q.GroupIndex]=q.GroupIndex,q.GroupName&&(b.group[q.GroupName]=q.GroupIndex))}for(y=b.len;b.pos<y;)if(S=b.re[h](b.pos++),me=w===S,me&&(S=b.re[h](b.pos++)),me)if(S==="u")O=Hh(b.re.substr(b.pos-1),b.flags),O?(z&&(B.push(F(R,j)),j="",z=0),b.pos+=O[0].length-1,B.push(F(N,O[0],{Char:O[2]?d(parseInt(O[1],16)):u(parseInt(O[1],16)),Code:O[1],UnicodePoint:!!O[2]}))):(j+=S,z+=1);else if(S==="x")O=Bh(b.re.substr(b.pos-1)),O?(z&&(B.push(F(R,j)),j="",z=0),b.pos+=O[0].length-1,B.push(F(P,O[0],{Char:u(parseInt(O[1],16)),Code:O[1]}))):(j+=S,z+=1);else if(S==="k"&&b.re[h](b.pos)==="<"){for(z&&(B.push(F(R,j)),j="",z=0),b.pos++,j="";b.pos<y;)if(S=b.re[h](b.pos),S===">"){b.pos++;break}else j+=S,b.pos++;et={},et.BackReference=1,et.GroupName=j,et.GroupIndex=l.call(b.group,j)?b.group[j]:null,B.push(F(I,j,et)),j=""}else if(l.call(T,S)&&S!=="/")z&&(B.push(F(R,j)),j="",z=0),et={},et[T[S]]=1,B.push(F(I,S,et));else if("1"<=S&&"9">=S){for(z&&(B.push(F(R,j)),j="",z=0),j=S;b.pos<y&&(S=b.re[h](b.pos),"0"<=S&&"9">=S);)j+=S,b.pos++;et={},et.BackReference=1,et.GroupName=j,et.GroupIndex=parseInt(j,10),B.push(F(I,j,et)),j=""}else j+=S,z+=1;else{if(b.inGroup>0&&S===")")return z&&(B.push(F(R,j)),j="",z=0),H.length?(H.push(F(E,B)),B=[],et={},et[x["|"]]=1,F($,F(D,H,et),q)):F($,F(E,B),q);if(S==="|")z&&(B.push(F(R,j)),j="",z=0),H.push(F(E,B)),B=[];else if(S==="[")z&&(B.push(F(R,j)),j="",z=0),B.push(cb(b));else if(S==="(")z&&(B.push(F(R,j)),j="",z=0),b.inGroup+=1,B.push(g(b)),b.inGroup-=1;else if(S==="{"){z&&(B.push(F(R,j)),j="",z=0),O=rb(b.re.substr(b.pos-1)),b.pos+=O[0].length-1,et={val:O[0],MatchMinimum:O[1],MatchMaximum:O[2]||"unlimited",min:parseInt(O[1],10),max:O[2]?parseInt(O[2],10):-1},et[x[S]]=1,b.pos<y&&b.re[h](b.pos)==="?"?(et.isGreedy=0,b.pos++):et.isGreedy=1;var Mt=B.pop();R===Mt.type&&Mt.val.length>1&&(B.push(F(R,Mt.val.slice(0,-1))),Mt.val=Mt.val.slice(-1)),B.push(F(C,Mt,et))}else if(S==="*"||S==="+"||S==="?"){z&&(B.push(F(R,j)),j="",z=0),et={},et[x[S]]=1,et.min=S==="+"?1:0,et.max=S==="?"?1:-1,b.pos<y&&b.re[h](b.pos)==="?"?(et.isGreedy=0,b.pos++):et.isGreedy=1;var Mt=B.pop();R===Mt.type&&Mt.val.length>1&&(B.push(F(R,Mt.val.slice(0,-1))),Mt.val=Mt.val.slice(-1)),B.push(F(C,Mt,et))}else l.call(x,S)?(z&&(B.push(F(R,j)),j="",z=0),et={},et[x[S]]=1,B.push(F(I,S,et))):(j+=S,z+=1)}return z&&(B.push(F(R,j)),j="",z=0),H.length?(H.push(F(E,B)),B=[],et={},q[x["|"]]=1,F(D,H,et)):F(E,B)};function uo(g,b,y){if(!(this instanceof uo))return new uo(g,b,y);g&&this.input(g,b,y)}uo.VERSION=n,uo[a]={constructor:uo,ast:null,flavor:"",re:null,fl:null,src:null,grp:null,min:null,max:null,ch:null,bc:!0,dispose:function(){var g=this;return g.ast=null,g.flavor=null,g.re=null,g.fl=null,g.src=null,g.grp=null,g.min=null,g.max=null,g.ch=null,g},reset:function(){var g=this;return g.ast=null,g.src=null,g.grp=null,g.min=null,g.max=null,g.ch=null,g},backwardsCompatible:function(g){return this.bc=!!g,this},input:function(g,b,y){var S=this;if(!arguments.length)return S.re;if(g){b=b===!1?!1:b||"/";var O,j,z={};if(g=g.toString(),O=g.length,b){for(;0<O&&(j=g[h](O-1),b!==j);)z[j]=1,--O;0<O?b===g[h](0)&&b===g[h](O-1)?g=g.slice(1,O-1):g=g.slice(0,O):g=""}S.re!==g&&S.reset(),S.re=g,S.fl=z,S.flavor=String(y||"")}return S},analyze:function(){var g=this;if(g.re!=null&&g.ast===null){var b=new ot(g.re,g.fl,g.flavor);g.ast=lb(b),b.dispose()}return g},synthesize:function(g){var b=this,y,S;return b.re==null||(b.ast===null&&(b.analyze(),b.src=null,b.grp=null),b.src===null&&(y={MAP:E|D|$|G|C,REDUCE:N|P|I|W|Y|R,IGNORE:U,map:Qg,reduce:sb,escaped:g!==!1,compatibility:b.bc,group:{}},S=Xt({src:"",group:{}},b.ast,y),b.src=S.src,b.grp=S.group)),b},source:function(){var g=this;return g.re==null?null:(g.src===null&&g.synthesize(),g.src)},groups:function(g){var b=this;return b.re==null?null:(b.grp===null&&b.synthesize(),g===!0?sel.grp:Z(b.grp))},compile:function(g,b){var y=this;return y.re==null?null:(g=g||y.fl||{},new RegExp(y.source(),(g.g||g.G?"g":"")+(g.i||g.I?"i":"")+(g.m||g.M?"m":"")+(g.y||g.Y?"y":"")+(g.u?"u":"")+(g.d?"d":"")+(g.s?"s":"")))},tree:function(g){var b=this;return b.re==null?null:(b.ast===null&&b.analyze(),g===!0?b.ast.toObject():b.ast)},sample:function(g,b){var y=this,S;if(y.re==null)return null;if(y.ast===null&&y.analyze(),S={MAP:E|D|$|G|C,REDUCE:N|P|I|W|Y|R,IGNORE:U,map:tb,reduce:ab,maxLength:g|0||1,isCaseInsensitive:y.fl.i!=null,group:{}},b=b|0||1,1<b){for(var O=new Array(b),j=0;j<b;++j)O[j]=Xt("",y.ast,S);return O}return Xt("",y.ast,S)},minimum:function(){var g=this,b;return g.re==null?0:(g.ast===null&&(g.analyze(),g.min=null),g.min===null&&(b={MAP:E|D|$|G|C,REDUCE:N|P|I|W|Y|R,IGNORE:U,map:eb,reduce:Fh,group:{}},g.min=Xt(0,g.ast,b)|0),g.min)},maximum:function(){var g=this,b;return g.re==null?0:(g.ast===null&&(g.analyze(),g.max=null),g.max===null&&(b={MAP:E|D|$|G|C,REDUCE:N|P|I|W|Y|R,IGNORE:U,map:ob,reduce:Fh,group:{}},g.max=Xt(0,g.ast,b)),g.max)},peek:function(){var g=this,b,y,S,O,j,z,H;if(g.re==null)return null;g.ast===null&&(g.analyze(),g.ch=null),g.ch===null&&(b={MAP:E|D|$|G|C,REDUCE:N|P|I|W|Y|R,IGNORE:U,map:nb,reduce:ib,group:{}},g.ch=Xt({positive:{},negative:{}},g.ast,b)),S={positive:Z(g.ch.positive),negative:Z(g.ch.negative)},y=g.fl.i!=null;for(O in S){H={},z=S[O];for(j in z)j==="\\d"?(delete z[j],H=lo(H,co("0","9"))):j==="\\s"?(delete z[j],H=lo(H,["\f",`
`,"\r","	","\v","\xA0","\u2028","\u2029"])):j==="\\w"?(delete z[j],H=lo(H,["_"].concat(co("0","9")).concat(co("a","z")).concat(co("A","Z")))):j==="\\b"?(delete z[j],H[x.b]=1):j==="\\."?(delete z[j],H[x["."]]=1):w!==j[h](0)&&y?(H[j.toLowerCase()]=1,H[j.toUpperCase()]=1):w===j[h](0)&&delete z[j];S[O]=lo(z,H)}return S}},uo[a].set=uo[a].input;function _o(){var g=this;if(!(g instanceof _o))return new _o;g.re=null,g.reset()}_o.VERSION=n,_o[a]={constructor:_o,re:null,g:0,grp:null,level:0,ast:null,dispose:function(){var g=this;return g.re=null,g.g=null,g.grp=null,g.level=null,g.ast=null,g},reset:function(){var g=this;return g.g=0,g.grp={},g.level=0,g.ast=[{node:[],type:E,flag:""}],g},compose:function(){var g=this,b=it(arguments).join(""),y=g.ast[0].node.join("");return g.re={source:y,flags:b,groups:g.grp,pattern:xt(y,b)},g.reset(),g.re},partial:function(g){var b=this,y=b.ast[0].node.join("");return g!==!1&&b.reset(),y},token:function(g,b){var y=this;return g!=null&&y.ast[y.level].node.push(b?Et(String(g),w):String(g)),y},literal:function(g){return this.token(String(g),!0)},regexp:function(g){return this.token(String(g),!1)},SOL:function(){var g=this;return g.ast[g.level].node.push("^"),g},SOF:function(){return this.SOL()},EOL:function(){var g=this;return g.ast[g.level].node.push("$"),g},EOF:function(){return this.EOL()},LF:function(){var g=this;return g.ast[g.level].node.push(w+"n"),g},CR:function(){var g=this;return g.ast[g.level].node.push(w+"r"),g},TAB:function(){var g=this;return g.ast[g.level].node.push(w+"t"),g},CTRL:function(g){var b=this;return b.ast[b.level].node.push(w+"c"+(g||0)),b},HEX:function(g){var b=this;return b.ast[b.level].node.push(w+"x"+Ht(g||0,2)),b},UNICODE:function(g,b){var y=this;return y.ast[y.level].node.push(b===!0?w+"u{"+String(g||0)+"}":w+"u"+Ht(g||0,4)),y},backSpace:function(){var g=this;return g.ast[g.level].node.push("["+w+"b]"),g},any:function(g){var b=this;return b.ast[b.level].node.push(g?"["+w+"s"+w+"S]":"."),b},space:function(g){var b=this;return arguments.length<1&&(g=!0),b.ast[b.level].node.push(g?w+"s":w+"S"),b},digit:function(g){var b=this;return arguments.length<1&&(g=!0),b.ast[b.level].node.push(g?w+"d":w+"D"),b},word:function(g){var b=this;return arguments.length<1&&(g=!0),b.ast[b.level].node.push(g?w+"w":w+"W"),b},boundary:function(g){var b=this;return arguments.length<1&&(g=!0),b.ast[b.level].node.push(g?w+"b":w+"B"),b},characters:function(){var g=this;return G===g.ast[g.level].type&&g.ast[g.level].node.push(jt(arguments,1).map(function(b){return Et(String(b),w,1)}).join("")),g},range:function(g,b){var y=this;return g!=null&&b!=null&&G===y.ast[y.level].type&&y.ast[y.level].node.push(Et(String(g),w,1)+"-"+Et(String(b),w,1)),y},backReference:function(g){var b=this;return b.ast[b.level].node.push(w+(l.call(b.grp,g)?b.grp[g]:g|0)),b},repeat:function(g,b,y){var S=this;if(g==null)return S;arguments.length<3&&(y=!0);var O=(b==null||g===b?"{"+String(g)+"}":"{"+String(g)+","+String(b)+"}")+(y?"":"?");return S.ast[S.level].node[S.ast[S.level].node.length-1]+=O,S},zeroOrOne:function(g){var b=this;return arguments.length<1&&(g=!0),b.ast[b.level].node[b.ast[b.level].node.length-1]+=g?"?":"??",b},zeroOrMore:function(g){var b=this;return arguments.length<1&&(g=!0),b.ast[b.level].node[b.ast[b.level].node.length-1]+=g?"*":"*?",b},oneOrMore:function(g){var b=this;return arguments.length<1&&(g=!0),b.ast[b.level].node[b.ast[b.level].node.length-1]+=g?"+":"+?",b},alternate:function(){var g=this;return g.level++,g.ast.push({node:[],type:D,flag:"",sequences:[]}),g},either:function(){return this.alternate()},or_:function(){var g=this,b=g.ast[g.level];return D===b.type&&b.node.length&&(b.sequences.push(b.node.join("")),b.node=[]),g},group:function(g,b){var y=this,S=$,O="";return at(g)?(O=g,g={},g[O]=b,O=""):g=g||{},g.name||g.named?(y.g++,y.grp[y.g]=y.g,y.grp[g.name||g.named]=y.g):g.lookahead===!0||g.lookahead===!1?O=g.lookahead===!1?"?!":"?=":g.lookbehind===!0||g.lookbehind===!1?O=g.lookbehind===!1?"?<!":"?<=":g.nocapture===!0?O="?:":g.characters===!0||g.characters===!1?(S=G,O=g.characters===!1?"^":""):(y.g++,y.grp[y.g]=y.g),y.level++,y.ast.push({node:[],type:S,flag:O}),y},subGroup:function(g){return this.group(g)},characterGroup:function(g){return this.group({characters:g!==!1})},namedGroup:function(g){return this.group({name:g})},nonCaptureGroup:function(){return this.group({nocapture:!0})},lookAheadGroup:function(g){return this.group({lookahead:g!==!1})},lookBehindGroup:function(g){return this.group({lookbehind:g!==!1})},end:function(g){var b=this,y,S,O,j,z;for(g=(arguments.length?g|0:1)||1;g--;)y=b.ast.length?b.ast.pop():null,S=y?y.type:0,O=y?y.flag:"",j=y?y.node:[],D===S&&(z=y?y.sequences:[],j=j.length?z.concat(j.join("")):z),0<b.level&&(--b.level,D===S?b.ast[b.level].node.push(j.join("|")):$===S?b.ast[b.level].node.push("("+O+j.join("")+")"):G===S?b.ast[b.level].node.push("["+O+j.join("")+"]"):b.ast[b.level].node.push(j.join("")));return b}};var ht=_o[a];ht.startOfLine=ht.SOL,ht.endOfLine=ht.EOL,ht.startOfInput=ht.SOF,ht.endOfInput=ht.EOF,ht.match=ht.token,ht.sub=ht.regexp,ht.lineFeed=ht.LF,ht.carriageReturn=ht.CR,ht.tabulate=ht.TAB,ht.wordBoundary=ht.boundary,ht.chars=ht.characters,ht.charGroup=ht.characterGroup,ht.namedSubGroup=ht.namedGroup,ht.nonCaptureSubGroup=ht.nonCaptureGroup,ht.lookAheadSubGroup=ht.lookAheadGroup,ht.lookBehindSubGroup=ht.lookBehindGroup;var $h={VERSION:n,Node:F,Analyzer:uo,Composer:_o};return globalThis&&(globalThis.Regex=$h),$h}();function ju(o,t=5e3){return typeof requestIdleCallback>"u"?setTimeout(o,1):requestIdleCallback(o,{timeout:t})}function Tu(o){return typeof cancelIdleCallback>"u"?clearTimeout(o):cancelIdleCallback(o)}var $n=globalThis.Regex&&globalThis.Regex.Analyzer||null;function og(o){if($n===null)return!0;try{return Au($n(o,!1).tree())}catch{}return!1}function Eu(o){return lx(o)}function Lu(o){let t=Eu(o).split(/[\x00\x01]+/).filter(e=>e.length!==0).sort((e,n)=>n.length-e.length);return t.length>1&&(t=t.filter(e=>/^(\.?com|\.?net|www\.?)$/.test(e)===!1)),t[0]||""}function Au(o){if(!(o instanceof Object))return!0;if(o.flags instanceof Object&&(o.flags.LookAhead===1||o.flags.NegativeLookAhead===1||o.flags.LookBehind===1||o.flags.NegativeLookBehind===1))return!1;if(Array.isArray(o.val)){for(let t of o.val)if(Au(t)===!1)return!1}return o.val instanceof Object?Au(o.val):!0}function lx(o){if($n===null)return"";let t="";try{t=ls($n(o,!1).tree())}catch{}let e=/[\x02\x03]+/;for(;;){let n=e.exec(t);if(n===null)break;let a=t.slice(0,n.index),s=n[0],i=t.slice(n.index+s.length);t=a,t+=us(i)===1||us(s)===1?"":"\0",t+=jr(a)===1||jr(s)===1?"":"\0",t+=i}return t}function us(o){if(o.length===0)return 0;let t=o.charCodeAt(0);return t===1||t===3||ng.test(o.charAt(0))?1:0}function jr(o){let t=o.length-1;if(t===-1)return 0;let e=o.charCodeAt(t);return e===1||e===3||ng.test(o.charAt(t))?1:0}var ng=/[%0-9A-Za-z]/;function ls(o){switch(o.type){case 1:{let t="";for(let e=0;e<o.val.length;e++)t+=ls(o.val[e]);return t}case 2:case 8:{if(o.flags.NegativeMatch)return"";let t=0,e=0;for(let n=0;n<o.val.length;n++){let a=ls(o.val[n]);if(t===0&&us(a)===1&&(t=1),e===0&&jr(a)===1&&(e=1),t===1&&e===1)break}return String.fromCharCode(t,e)}case 4:return o.flags.NegativeLookAhead===1||o.flags.NegativeLookBehind===1?"":ls(o.val);case 16:{if(o.flags.max===0)return"";let t=ls(o.val),e=us(t),n=jr(t);return o.flags.min!==0?String.fromCharCode(e,n):String.fromCharCode(e+2,n+2)}case 64:return o.flags.Code==="01"||o.flags.Code==="02"||o.flags.Code==="03"?"\0":o.flags.Char;case 128:{let t=o.flags;if(t.EndCharGroup===1||t.EndGroup===1||t.EndRepeats===1)throw new Error("Unmatched bracket");return t.MatchEnd===1||t.MatchStart===1||t.MatchWordBoundary===1?"\0":""}case 256:{for(let t=0;t<o.val.length;t++)if(us(o.val[t])===1)return"";return"\0"}case 512:return"";case 1024:return o.val;case 2048:return"";default:break}return""}function ag(o){if($n!==null)try{return Cu($n(o,!1).tree())}catch{}}function Cu(o,t=0){switch(o.type){case 1:{let e="";for(let n of o.val){let a=Cu(n,t+1);if(a===void 0)return;e+=a}if(t===0&&o.val.length!==0){let n=o.val[0];(n.type!==128||n.val!=="^")&&(e=`*${e}`);let a=o.val.at(-1);(a.type!==128||a.val!=="$")&&(e=`${e}*`)}return e}case 4:return o.flags.NegativeLookAhead===1||o.flags.NegativeLookBehind===1?void 0:Cu(o.val,t+1);case 64:return o.flags.Char;case 128:return o.val==="^"||o.val==="$"?"":void 0;case 1024:return o.val;case 2048:return"";default:break}}var Ke=(o,t,e)=>e-t<<24|o+t,hs=o=>o+131072-1&-131072,sg=o=>{let t=o.length,e=177573^t;for(let n=0;n<t;n++)e=(e<<5)+e^o[n];return e},Nu=class{constructor(t){this.buf8=new Uint8Array(524288),this.buf32=new Uint32Array(this.buf8.buffer),this.buf32[2049]=8224,this.buf32[2050]=this.buf32[2049],this.buf32[2051]=262144,this.buf32[2052]=this.buf32[2051],this.haystack=this.buf8.subarray(0,8192),this.extraHandler=t,this.textDecoder=null,this.wasmMemory=null,this.lastStored="",this.lastStoredLen=this.lastStoredIndex=0}getHaystackLen(){return this.buf32[2048]}setHaystackLen(t){return t>8192&&(t=8192),this.buf32[2048]=t,t}reset(){this.buf32[2050]=this.buf32[2049],this.buf32[2052]=this.buf32[2051],this.lastStored="",this.lastStoredLen=this.lastStoredIndex=0}createTrie(){this.buf32[2051]-this.buf32[2050]<12&&this.growBuf(12,0);let t=this.buf32[2050]>>>2;return this.buf32[2050]+=12,this.buf32[t+1]=0,this.buf32[t+0]=0,this.buf32[t+2]=0,t}matches(t,e){let n=this.buf32,a=this.buf8,s=n[2051],i=n[2048],r=e,c=0,l=0;for(;;){for(c=a[r],r+=1;;){l=n[t+2];let u=s+(l&16777215);if(a[u]===c){if(l=(l>>>24)-1,l!==0){if(c=r+l,c>i)return 0;for(;;){if(u+=1,a[u]!==a[r])return 0;if(r+=1,r===c)break}}break}if(t=n[t+1],t===0)return 0}if(t=n[t+0],c=n[t+2],c<=16777215){if(c!==0&&this.matchesExtra(e,r,c)!==0||(c=n[t+1],c!==0&&this.matchesLeft(c,e,r)!==0))return 1;if(t=n[t+0],t===0)return 0}if(r===i)return 0}return 0}matchesLeft(t,e,n){let a=this.buf32,s=this.buf8,i=a[2051],r=0,c=0;for(;;){if(e===0)return 0;for(e-=1,r=s[e];;){c=a[t+2];let l=i+(c&16777215);if(c=(c>>>24)-1,l+=c,s[l]===r){if(c!==0){if(r=e-c,r<0)return 0;for(;;){if(e-=1,l-=1,s[e]!==s[l])return 0;if(e===r)break}}break}if(t=a[t+1],t===0)return 0}if(t=a[t+0],r=a[t+2],r<=16777215){if(r!==0&&this.matchesExtra(e,n,r)!==0)return 1;if(t=a[t+0],t===0)return 0}}return 0}matchesExtra(t,e,n){let a=0;if(n!==1){if(a=this.extraHandler(t,e,n),a===0)return 0}else a=-1;return this.buf32[2055]=a,this.buf32[2053]=t,this.buf32[2054]=e,1}get $l(){return this.buf32[2053]|0}get $r(){return this.buf32[2054]|0}get $iu(){return this.buf32[2055]|0}add(t,e,n,a=0){let s=n;if(s===0)return 0;this.buf32[2051]-this.buf32[2050]<96&&this.growBuf(96,0);let i=this.buf32,r=i[2051],c=t,l=r+e;if(i[c+2]===0)return i[c+2]=Ke(e,a,s),this.addLeft(c,e,a);let u=this.buf8,d=a,h;for(;;){let m=i[c+2],p=m>>>24;if(p===0){c=i[c+0];continue}let f=r+(m&16777215);if(u[f]!==u[l+d]){if(h=i[c+1],h===0)return h=this.addCell(0,0,Ke(e,d,s)),i[c+1]=h,this.addLeft(h,e,a);c=h;continue}let k=1;if(d+=1,p!==1)for(;!(k===p||d===s||u[f+k]!==u[l+d]);)k+=1,d+=1;if(k===p){if(d===s)return this.addLeft(c,e,a);if(h=i[c+0],i[h+0]!==0){c=h;continue}return c=this.addCell(0,0,Ke(e,d,s)),i[h+0]=c,this.addLeft(c,e,a)}return f-=r,i[c+2]=k<<24|f,h=this.addCell(i[c+0],0,p-k<<24|f+k),i[c+0]=h,d===s?this.addLeft(c,e,a):(c=this.addCell(0,0,Ke(e,d,s)),i[h+1]=c,this.addLeft(c,e,a))}}addLeft(t,e,n){let a=this.buf32,s=a[2051],i=e+s,r=a[t+0];if(r===0||a[r+2]>16777215){let d=r;if(r=this.allocateCell(),a[t+0]=r,a[r+0]=d,n===0)return r}if(a[r+2]===1||n===0)return r;if(t=a[r+1],t===0&&(t=this.allocateCell(),a[r+1]=t),a[t+2]===0)return a[t+2]=Ke(e,0,n),r=this.allocateCell(),a[t+0]=r,r;let c=this.buf8,l=n,u;for(;;){let d=a[t+2];if(d<=16777215){if(u=a[t+0],u!==0){t=u;continue}return r=this.allocateCell(),a[t+0]=this.addCell(r,0,Ke(e,0,l)),r}let h=s+(d&16777215),m=h+(d>>>24),p=m;if(c[p-1]!==c[i+l-1]){if(u=a[t+1],u===0)return r=this.allocateCell(),u=this.addCell(r,0,Ke(e,0,l)),a[t+1]=u,r;t=u;continue}if(p-=1,l-=1,p!==h)for(;!(p===h||l===0||c[p-1]!==c[i+l-1]);)p-=1,l-=1;if(p===h){if(u=a[t+0],l===0)return a[u+2]<=16777215?u:(r=this.allocateCell(),a[r+0]=u,a[t+0]=r,r);if(u!==0){t=u;continue}debugger;u=this.addCell(0,0,0),a[t+0]=u,a[u+0]=this.addCell(0,0,Ke(e,0,l))}else return a[t+2]=m-p<<24|p-s,u=this.addCell(a[t+0],0,p-h<<24|h-s),l===0?(r=this.allocateCell(),a[t+0]=r,a[r+0]=u,r):(a[t+0]=u,r=this.allocateCell(),a[u+1]=this.addCell(r,0,Ke(e,0,l)),r)}}getExtra(t){return this.buf32[t+2]}setExtra(t,e){this.buf32[t+2]=e}optimize(){this.shrinkBuf()}toSelfie(){let t=this.buf32.subarray(0,this.buf32[2052]+3>>>2);return{version:2,buf32:t,checksum:sg(t)}}fromSelfie(t){if(typeof t!="object"||t===null||t.version!==2||!(t.buf32 instanceof Uint32Array)||t.checksum!==sg(t.buf32))return!1;let e=t.buf32.length<<2;return e===0?!1:(this.reallocateBuf(e),this.buf32.set(t.buf32),!0)}storeString(t){let e=t.length;if(e===this.lastStoredLen&&t===this.lastStored)return this.lastStoredIndex;this.lastStored=t,this.lastStoredLen=e,this.buf8.length-this.buf32[2052]<e&&this.growBuf(0,e);let n=this.buf32[2052];this.buf32[2052]=n+e;let a=this.buf8;for(let s=0;s<e;s++)a[n+s]=t.charCodeAt(s);return this.lastStoredIndex=n-this.buf32[2051]}extractString(t,e){this.textDecoder===null&&(this.textDecoder=new TextDecoder);let n=this.buf32[2051]+t;return this.textDecoder.decode(this.buf8.subarray(n,n+e))}startsWith(t,e,n,a){if(t<0||t+a>e)return 0;let s=this.buf8;n+=this.buf32[2051];let i=n+a;for(;s[t]===s[n];){if(n+=1,n===i)return 1;t+=1}return 0}indexOf(t,e,n,a){if(a===0)return t;if(e-=a,e<t)return-1;n+=this.buf32[2051];let s=n+a,i=this.buf8;for(;;){let r=t,c=n;for(;i[r]===i[c];){if(c+=1,c===s)return t;r+=1}if(t+=1,t>e)break}return-1}lastIndexOf(t,e,n,a){if(a===0)return t;let s=e-a;if(s<t)return-1;n+=this.buf32[2051];let i=n+a,r=this.buf8;for(;;){let c=s,l=n;for(;r[c]===r[l];){if(l+=1,l===i)return s;c+=1}if(s===t)break;s-=1}return-1}dumpTrie(t){for(let e of this.trieIterator(t))console.log(e)}trieIterator(t){return{value:void 0,done:!1,next(){if(this.icell===0){if(this.forks.length===0)return this.value=void 0,this.done=!0,this;this.pattern=this.forks.pop(),this.dir=this.forks.pop(),this.icell=this.forks.pop()}let e=this.container.buf32,n=this.container.buf8;for(;;){let a=e[this.icell+1],s=e[this.icell+2],i=s&16777215,r=e[2051]+i,c=s>>>24;for(let u=0;u<c;u++)this.charBuf[u]=n[r+u];c!==0&&a!==0&&this.forks.push(a,this.dir,this.pattern);let l=e[this.icell+0];if(c!==0){let u=this.textDecoder.decode(new Uint8Array(this.charBuf.buffer,0,c));this.dir>0?this.pattern+=u:this.dir<0&&(this.pattern=u+this.pattern)}if(this.icell=l,c===0&&(a!==0&&(l===0?(this.icell=a,this.dir=-1):this.forks.push(a,-1,this.pattern)),i!==0))return this.value={pattern:this.pattern,iextra:i},this}},container:this,icell:t,charBuf:new Uint8Array(256),pattern:"",dir:1,forks:[],textDecoder:new TextDecoder,[Symbol.iterator](){return this}}}async enableWASM(t,e){if(typeof WebAssembly!="object")return!1;if(this.wasmMemory instanceof WebAssembly.Memory)return!0;let n=await ux(t,e);if(!(n instanceof WebAssembly.Module))return!1;let a=new WebAssembly.Memory({initial:hs(this.buf8.length)>>>16}),s=await WebAssembly.instantiate(n,{imports:{memory:a,extraHandler:this.extraHandler}});if(!(s instanceof WebAssembly.Instance))return!1;this.wasmMemory=a;let i=a.buffer.byteLength>>>16,r=hs(this.buf8.byteLength)>>>16;r>i&&a.grow(r-i);let c=new Uint8Array(a.buffer);return c.set(this.buf8),this.buf8=c,this.buf32=new Uint32Array(this.buf8.buffer),this.haystack=this.buf8.subarray(0,8192),this.matches=s.exports.matches,this.startsWith=s.exports.startsWith,this.indexOf=s.exports.indexOf,this.lastIndexOf=s.exports.lastIndexOf,!0}dumpInfo(){return[`Buffer size (Uint8Array): ${this.buf32[2052].toLocaleString("en")}`,`WASM: ${this.wasmMemory===null?"disabled":"enabled"}`].join(`
`)}allocateCell(){let t=this.buf32[2050];return this.buf32[2050]=t+12,t>>>=2,this.buf32[t+0]=0,this.buf32[t+1]=0,this.buf32[t+2]=0,t}addCell(t,e,n){let a=this.allocateCell();return this.buf32[a+0]=t,this.buf32[a+1]=e,this.buf32[a+2]=n,a}growBuf(t,e){let n=Math.max(hs(this.buf32[2050]+t),this.buf32[2051]),a=n+this.buf32[2052]-this.buf32[2051],s=Math.max(hs(a+e),this.buf8.length);s>this.buf8.length&&this.reallocateBuf(s),n!==this.buf32[2051]&&(this.buf8.copyWithin(n,this.buf32[2051],this.buf32[2052]),this.buf32[2051]=n,this.buf32[2052]=a)}shrinkBuf(){let t=this.buf32[2050]+96,e=t+this.buf32[2052]-this.buf32[2051],n=e+256;t!==this.buf32[2051]&&(this.buf8.copyWithin(t,this.buf32[2051],this.buf32[2052]),this.buf32[2051]=t,this.buf32[2052]=e),n<this.buf8.length&&this.reallocateBuf(n)}reallocateBuf(t){if(t=hs(t),t!==this.buf8.length){if(this.wasmMemory===null){let e=new Uint8Array(t);e.set(e.length<this.buf8.length?this.buf8.subarray(0,e.length):this.buf8),this.buf8=e}else{let e=(t+65535>>>16)-(this.buf8.length>>>16);if(e<=0)return;this.wasmMemory.grow(e),this.buf8=new Uint8Array(this.wasmMemory.buffer)}this.buf32=new Uint32Array(this.buf8.buffer),this.haystack=this.buf8.subarray(0,8192)}}},ux=(()=>{let o;return async function(t,e){if(o instanceof Promise)return o;if(typeof WebAssembly!="object"||typeof vAPI=="object"&&vAPI.canWASM!==!0)return;let n=new Uint32Array(1),a=new Uint8Array(n.buffer);if(n[0]=1,a[0]===1)return o=t(`${e}biditrie`).catch(s=>{console.info(s)}),o}})(),ig=Nu;var Gn=o=>o+65536-1&-65536,rg=o=>{let t=o.length,e=177573^t;for(let n=0;n<t;n++)e=(e<<5)+e^o[n];return e},Je=class{constructor(){this.buf=new Uint8Array(131072),this.buf32=new Uint32Array(this.buf.buffer),this.needle="",this.buf32[64]=272,this.buf32[65]=this.buf32[64],this.buf32[66]=65536,this.buf32[67]=this.buf32[66],this.wasmMemory=null,this.lastStored="",this.lastStoredLen=this.lastStoredIndex=0}reset(t){t instanceof Object&&typeof t.byteLength=="number"&&typeof t.char0=="number"&&(t.byteLength>this.buf.byteLength&&this.reallocateBuf(t.byteLength),this.buf32[66]=t.char0),this.buf32[65]=this.buf32[64],this.buf32[67]=this.buf32[66],this.lastStored="",this.lastStoredLen=this.lastStoredIndex=0}setNeedle(t){if(t!==this.needle){let e=this.buf,n=t.length;for(n>255&&(n=255),e[255]=n;n--;)e[n]=t.charCodeAt(n);this.needle=t}return this}matchesJS(t){let e=this.buf32,n=this.buf,a=e[66],s=n[255],i=e[t+0];if(i===0)return-1;let r=0,c=0,l=0,u=0;for(;;){if(s===0)return-1;for(s-=1,r=n[s];c=e[i+2],l=a+(c>>>8),n[l]!==r;)if(i=e[i+0],i===0)return-1;if(u=c&127,u>1){if(u-=1,u>s)return-1;l+=1;let d=l+u;do{if(s-=1,n[l]!==n[s])return-1;l+=1}while(l<d)}if((c&128)!==0&&(s===0||n[s-1]===46))return s;if(i=e[i+1],i===0)break}return-1}createTrie(){this.buf32[66]-this.buf32[65]<12&&this.growBuf(12,0);let t=this.buf32[65]>>>2;return this.buf32[65]+=12,this.buf32[t+0]=0,this.buf32[t+1]=0,this.buf32[t+2]=0,t}createTrieFromIterable(t){let e=this.createTrie();for(let n of t)n!==""&&this.setNeedle(n).add(e);return e}createTrieFromStoredDomainOpt(t,e){let n=this.createTrie(),a=t+e,s=t,i=0,r=0,c=0;for(;s!==a;){for(i=this.buf32[66],r=0;!(s===a||(c=this.buf[i+s],s+=1,c===124));)r!==255&&(this.buf[r]=c,r+=1);r!==0&&(this.buf[255]=r,this.add(n))}return this.needle="",this.buf[255]=0,n}dumpTrie(t){let e=Array.from(this.trieIterator(t));if(String.prototype.padStart instanceof Function){let n=Math.min(e.reduce((a,s)=>Math.max(a,s.length),0),64);e=e.map(a=>a.padStart(n))}for(let n of e)console.log(n)}trieIterator(t){return{value:void 0,done:!1,next(){if(this.icell===0){if(this.forks.length===0)return this.value=void 0,this.done=!0,this;this.charPtr=this.forks.pop(),this.icell=this.forks.pop()}for(;;){let e=this.container.buf32[this.icell+0];e!==0&&this.forks.push(e,this.charPtr);let n=this.container.buf32[this.icell+2],a=this.container.buf32[66]+(n>>>8),s=a+(n&127);for(;a<s;)this.charPtr-=1,this.charBuf[this.charPtr]=this.container.buf[a],a+=1;if(this.icell=this.container.buf32[this.icell+1],(n&128)!==0)return this.toHostname()}},toHostname(){return this.value=this.textDecoder.decode(new Uint8Array(this.charBuf.buffer,this.charPtr)),this},container:this,icell:this.buf32[t],charBuf:new Uint8Array(256),charPtr:256,forks:[],textDecoder:new TextDecoder,[Symbol.iterator](){return this}}}addJS(t){let e=this.buf[255];if(e===0)return 0;(this.buf32[66]-this.buf32[65]<24||this.buf.length-this.buf32[67]<256)&&this.growBuf(24,256);let n=this.buf32[t+0];if(n===0)return this.buf32[t+0]=this.addLeafCell(e),1;let a=this.buf32[66],s,i,r,c;for(;;){let l=this.buf32[n+2],u=a+(l>>>8);if(this.buf[u]!==this.buf[e-1]){if(c=this.buf32[n+0],c===0)return this.buf32[n+0]=this.addLeafCell(e),1;n=c;continue}if(s=1,e-=1,i=l&127,i!==1)for(;!(s===i||e===0||this.buf[u+s]!==this.buf[e-1]);)s+=1,e-=1;if(r=l&128,s===i)if(e===0){if(r!==0)return 0;this.buf32[n+2]=l|128}else{if(r!==0&&this.buf[e-1]===46)return-1;if(c=this.buf32[n+1],c!==0){n=c;continue}this.buf32[n+1]=this.addLeafCell(e)}else u-=a,this.buf32[n+2]=u<<8|s,c=this.addCell(0,this.buf32[n+1],u+s<<8|r|i-s),this.buf32[n+1]=c,e!==0?this.buf32[c+0]=this.addLeafCell(e):this.buf32[n+2]|=128;return 1}}optimize(){return this.shrinkBuf(),{byteLength:this.buf.byteLength,char0:this.buf32[66]}}toSelfie(){let t=this.buf32.subarray(0,this.buf32[67]+3>>>2);return{buf32:t,checksum:rg(t)}}fromSelfie(t){if(typeof t!="object"||t===null||!(t.buf32 instanceof Uint32Array)||t.checksum!==rg(t.buf32))return!1;this.needle="";let e=t.buf32.length<<2;if(e===0)return!1;if(e=Gn(e),this.wasmMemory!==null){let n=this.buf.length>>>16,a=e>>>16;a>n&&(this.wasmMemory.grow(a-n),this.buf=new Uint8Array(this.wasmMemory.buffer),this.buf32=new Uint32Array(this.buf.buffer)),this.buf32.set(t.buf32)}else this.buf32=t.buf32,this.buf=new Uint8Array(this.buf32.buffer);return this.buf[255]=0,!0}storeHostname(t){let e=t.length;if(e>255&&(t=t.slice(-255),e=255),e===this.lastStoredLen&&t===this.lastStored)return this.lastStoredIndex;this.lastStored=t,this.lastStoredLen=e,this.buf.length-this.buf32[67]<e&&this.growBuf(0,e);let n=this.buf32[67];this.buf32[67]=n+e;let a=this.buf;for(let s=0;s<e;s++)a[n+s]=t.charCodeAt(s);return this.lastStoredIndex=n-this.buf32[66]}extractHostname(t,e){let n=new TextDecoder,a=this.buf32[66]+t;return n.decode(this.buf.subarray(a,a+e))}storeDomainOpt(t){let e=t.length;if(e===this.lastStoredLen&&t===this.lastStored)return this.lastStoredIndex;this.lastStored=t,this.lastStoredLen=e,this.buf.length-this.buf32[67]<e&&this.growBuf(0,e);let n=this.buf32[67];this.buf32[67]=n+e;let a=this.buf;for(let s=0;s<e;s++)a[n+s]=t.charCodeAt(s);return this.lastStoredIndex=n-this.buf32[66]}extractDomainOpt(t,e){let n=new TextDecoder,a=this.buf32[66]+t;return n.decode(this.buf.subarray(a,a+e))}matchesHostname(t,e,n){this.setNeedle(t);let a=this.buf,s=a[255];if(n>s)return!1;let i=s-n,r=this.buf32[66]+e;for(let c=0;c<n;c++)if(a[r+c]!==a[i+c])return!1;return n===s||t.charCodeAt(i-1)===46}async enableWASM(t,e){if(typeof WebAssembly>"u")return!1;if(this.wasmMemory instanceof WebAssembly.Memory)return!0;let n=await hx(t,e);if(!(n instanceof WebAssembly.Module))return!1;let a=new WebAssembly.Memory({initial:2}),s=await WebAssembly.instantiate(n,{imports:{memory:a,growBuf:this.growBuf.bind(this,24,256)}});if(!(s instanceof WebAssembly.Instance))return!1;this.wasmMemory=a;let i=a.buffer.byteLength>>>16,r=Gn(this.buf.byteLength)>>>16;r>i&&a.grow(r-i);let c=new Uint8Array(a.buffer);return c.set(this.buf),this.buf=c,this.buf32=new Uint32Array(this.buf.buffer),this.matches=this.matchesWASM=s.exports.matches,this.add=this.addWASM=s.exports.add,!0}dumpInfo(){return[`Buffer size (Uint8Array): ${this.buf32[67].toLocaleString("en")}`,`  Char segment size: ${(this.buf32[67]-this.buf32[66]).toLocaleString("en")}`,`WASM: ${this.wasmMemory===null?"disabled":"enabled"}`].join(`
`)}addCell(t,e,n){let a=this.buf32[65];return this.buf32[65]=a+12,a>>>=2,this.buf32[a+0]=t,this.buf32[a+1]=e,this.buf32[a+2]=n,a}addLeafCell(t){let e=this.buf32[65]>>>2,n=e;for(;t>127;)this.buf32[n+0]=0,this.buf32[n+1]=n+3,this.buf32[n+2]=this.addSegment(t,t-127),t-=127,n+=3;return this.buf32[n+0]=0,this.buf32[n+1]=0,this.buf32[n+2]=this.addSegment(t,0)|128,this.buf32[65]=n+3<<2,e}addSegment(t,e){if(t===0)return 0;let n=this.buf32[67],a=n-this.buf32[66],s=t;do this.buf[n++]=this.buf[--s];while(s!==e);return this.buf32[67]=n,a<<8|t-e}growBuf(t,e){let n=Math.max(Gn(this.buf32[65]+t),this.buf32[66]),a=n+this.buf32[67]-this.buf32[66],s=Math.max(Gn(a+e),this.buf.length);this.resizeBuf(s,n)}shrinkBuf(){if(this.wasmMemory!==null)return;let t=this.buf32[65]+24,n=t+this.buf32[67]-this.buf32[66]+256;this.resizeBuf(n,t)}resizeBuf(t,e){if(t=Gn(t),t===this.buf.length&&e===this.buf32[66])return;let n=this.buf32[67]-this.buf32[66];if(this.wasmMemory!==null){let a=(t>>>16)-(this.buf.byteLength>>>16);a>0&&(this.wasmMemory.grow(a),this.buf=new Uint8Array(this.wasmMemory.buffer),this.buf32=new Uint32Array(this.wasmMemory.buffer))}else if(t!==this.buf.length){let a=new Uint8Array(t);a.set(new Uint8Array(this.buf.buffer,0,this.buf32[65]),0),a.set(new Uint8Array(this.buf.buffer,this.buf32[66],n),e),this.buf=a,this.buf32=new Uint32Array(this.buf.buffer),this.buf32[66]=e,this.buf32[67]=e+n}e!==this.buf32[66]&&(this.buf.set(new Uint8Array(this.buf.buffer,this.buf32[66],n),e),this.buf32[66]=e,this.buf32[67]=e+n)}reallocateBuf(t){if(t=Gn(t),t!==this.buf.length){if(this.wasmMemory===null){let e=new Uint8Array(t);e.set(e.length<this.buf.length?this.buf.subarray(0,e.length):this.buf),this.buf=e}else{let e=(t+65535>>>16)-(this.buf.length>>>16);if(e<=0)return;this.wasmMemory.grow(e),this.buf=new Uint8Array(this.wasmMemory.buffer)}this.buf32=new Uint32Array(this.buf.buffer)}}};Je.prototype.matches=Je.prototype.matchesJS;Je.prototype.matchesWASM=null;Je.prototype.add=Je.prototype.addJS;Je.prototype.addWASM=null;var hx=(()=>{let o;return async function(t,e){if(o instanceof Promise)return o;let n=new Uint32Array(1),a=new Uint8Array(n.buffer);if(n[0]=1,a[0]===1)return o=t(`${e}hntrie`).catch(s=>{console.info(s)}),o}})(),Ou=Je;function ke(o,t,e){try{let n=!1,a=o;for(let i of e){let r=a,c=i.charCodeAt(0);if(c===35&&i==="#"){let l=r.indexOf("#");a=l!==-1?r.slice(l+1):"";continue}if(c===38){let l=(parseInt(i.slice(1))||0)-1;if(l<0)return;let u=new URL(r);if(l>=u.searchParams.size)return;let d=Array.from(u.searchParams.keys());a=decodeURIComponent(d[l]);continue}if(c===43&&i==="+https"){let l=r.replace(/^https?:\/\//,"");if(/^[\w-]:\/\//.test(l))return;a=`https://${l}`;continue}if(c===45){if(i==="-base64"){a=self.atob(r);continue}if(i==="-safebase64"){ke.safeBase64Replacer===void 0&&(ke.safeBase64Map={"-":"+",_:"/"},ke.safeBase64Replacer=l=>ke.safeBase64Map[l]),a=r.replace(/[-_]/g,ke.safeBase64Replacer),a=self.atob(a);continue}if(i==="-uricomponent"){a=decodeURIComponent(r);continue}if(i==="-blocked"){n=!0;continue}}if(c===47){let u=new RegExp(i.slice(1,-1)).exec(r);if(u===null||u.length<=1)return;a=u[1];continue}if(c===63){if(a=new URL(r).searchParams.get(i.slice(1)),a===null)return;a.includes(" ")&&(a=a.replace(/ /g,"%20"));continue}return}let s=new URL(a);return s.protocol!=="https:"&&s.protocol!=="http:"||t&&n!==!0?void 0:a}catch{}}var Ar=typeof vAPI<"u"?vAPI.localStorage:{getItem(){return null},setItem(){},removeItem(){}},Qe=0,St=1,Zo=2,sc=Qe|St|Zo,ln=Qe|Zo,Cr=0,Ao=8,Co=16,dx=Ao|Co,wg=992,Xe=1024,Er=2048,Vu=4096,Ku=6144,Ju=8192,Xu=10240,yg=12288,Zu=14336,mx=14336,rt=5,Gt={no_type:0<<rt,stylesheet:1<<rt,image:2<<rt,object:3<<rt,object_subrequest:3<<rt,script:4<<rt,fetch:5<<rt,xmlhttprequest:5<<rt,sub_frame:6<<rt,font:7<<rt,media:8<<rt,websocket:9<<rt,beacon:10<<rt,ping:10<<rt,other:11<<rt,popup:12<<rt,popunder:13<<rt,main_frame:14<<rt,generichide:15<<rt,specifichide:16<<rt,"inline-font":17<<rt,"inline-script":18<<rt,cname:19<<rt,webrtc:20<<rt,unsupported:21<<rt},ms=Gt.other,Ot=o=>1<<(Gt[o]>>>rt)-1,Xo=(1<<(ms>>>rt))-1,cg=Xo|1<<(Gt.popup>>>rt)-1|1<<(Gt.main_frame>>>rt)-1|1<<(Gt["inline-font"]>>>rt)-1|1<<(Gt["inline-script"]>>>rt)-1,lg=1<<(Gt.unsupported>>>rt)-1,Pu=["","stylesheet","image","object","script","xhr","frame","font","media","websocket","ping","other","popup","popunder","document","generichide","specifichide","inline-font","inline-script","cname","","","webrtc","unsupported"],ug=["","stylesheet","image","object","script","xmlhttprequest","sub_frame","font","media","websocket","ping","other"],ps=1,fs=2,gs=3,qn=4,bs=5,ic=6,rc=7,cc=8,kg=new Map([[ps,Er],[fs,Er],[gs,Vu],[qn,Ku],[bs,Ju],[ic,Xu],[rc,yg],[cc,Zu]]),px=new Map([["redirect",ps],["redirect-rule",fs],["removeparam",gs],["csp",qn],["permissions",bs],["uritransform",ic],["replace",rc],["urlskip",cc]]),_u=new Map([[ps,"redirect"],[fs,"redirect-rule"],[gs,"removeparam"],[qn,"csp"],[bs,"permissions"],[ic,"uritransform"],[rc,"replace"],[cc,"urlskip"]]),Du=7,Qo=1342177280,Vt=268435456,Le=536870912,Ne=805306368,Oe=1073741824,ds=4026531840,Qu=4294967295,Tr=0,Mu=0,un="",th="",to="",vg="",ta="",Bs="",ea=0,oa=0,Ze=0,Hs=!1,ws=class{#t=new Map;#e=[];#a(t){let e=this.#t.get(t)??{hostname:t};if(e.domain===void 0)this.#t.size===8&&this.#t.delete(this.#e.pop()),this.#e.unshift(t),this.#t.set(t,e);else if(this.#e[0]!==t){let n=this.#e.indexOf(t);this.#e.splice(n,1),this.#e.unshift(t)}return e}get hostname(){return""}get domain(){let t=this.#a(this.hostname);return t.domain===void 0&&(t.domain=ue(t.hostname)),t.domain}get entity(){let t=this.#a(this.hostname);if(t.entity===void 0){t.domain===void 0&&(t.domain=ue(t.hostname));let e=t.domain.indexOf(".");t.entity=e!==-1?`${t.hostname.slice(0,e-t.domain.length)}.*`:""}return t.entity}},Fu=class extends ws{get hostname(){return ta}},eh=new Fu,Bu=class extends ws{get hostname(){return to}},oh=new Bu,Hu=class extends ws{get hostname(){return Bs}},nh=new Hu,$u={init(...o){this.headers=o.flat(),this.parsed.clear()},reset(){this.headers=[],this.parsed.clear()},lookup(o){let t=this.parsed.get(o);if(t===void 0){let e=this.headers,n=e.findIndex(a=>o===a.name.toLowerCase());t=n!==-1?e[n].value:null,this.parsed.set(o,t)}return t??void 0},headers:[],parsed:new Map},ah=(o,t)=>{un=ne.setURL(o.url),th=o.url,to=o.getHostname(),Tr=o.method||0,Mu=(t&wg)>>>rt,vg=o.getIPAddress(),ta=o.getDocHostname(),Bs=o.getTabHostname(),Hs=!1},lc="(?:[^%.0-9a-z_-]|$)",fx=/[.*+?^${}()|[\]\\]/g,ys=o=>o.replace(fx,"\\$&"),Yt=function(o,t=0){let e=o.replace(Yt.rePlainChars,"\\$&").replace(Yt.reSeparators,lc).replace(Yt.reDanglingAsterisks,"").replace(Yt.reAsterisks,".*?");return t&4?e=(e.startsWith("\\.")?Yt.restrHostnameAnchor2:Yt.restrHostnameAnchor1)+e:t&2&&(e="^"+e),t&1&&(e+="$"),e};Yt.rePlainChars=/[.+?${}()|[\]\\]/g;Yt.reSeparators=/\^/g;Yt.reDanglingAsterisks=/^\*+|\*+$/g;Yt.reAsterisks=/\*+/g;Yt.restrHostnameAnchor1="^[^:]+://(?:[^/]+\\.)?";Yt.restrHostnameAnchor2="^[^:]+://(?:[^/]+)?";var tn=class{constructor(t,e,n){if(this.result=0,this.source="static",this.tokenHash=e,n===0){this.raw=this.regex="";return}this.result=(t&St)===0?1:2;let a=[],s=[],i=[],r=[],c=[],l=[],u=[],d={pattern:a,regex:s,denyallow:r,fromDomains:c,toDomains:l,topDomains:u,options:i,isRegex:!1};$s(n,d),(t&Co)!==0?d.options.unshift("3p"):(t&Ao)!==0&&d.options.unshift("1p");let h=t&wg;h!==0&&d.options.unshift(Pu[h>>>rt]);let m=d.pattern.join("");d.isRegex===!1&&m.charCodeAt(0)===47&&m.charCodeAt(m.length-1)===47&&(m+="*"),(t&St)!==0&&(m="@@"+m),r.length!==0&&i.push(`denyallow=${r.join("|")}`),c.length!==0&&i.push(`from=${c.join("|")}`),l.length!==0&&i.push(`to=${l.join("|")}`),u.length!==0&&i.push(`top=${u.join("|")}`),i.length!==0&&(m+="$"+i.join(",")),this.raw=m,this.regex=d.regex.join(""),d.reason&&(this.reason=d.reason)}isUntokenized(){return this.tokenHash===Qo}isPureHostname(){return this.tokenHash===Vt}static requote(t){return/^\$|^(["'`]).*\1$|,/.test(t)===!1?t:t.includes("'")===!1?`'${t}'`:t.includes('"')===!1?`"${t}"`:t.includes("`")===!1?`\`${t}\``:`'${t.replace(/'/g,"\\'")}'`}},Sg=new Uint32Array(128),xg=1;{let o=/[^\w%.-]/;for(let t=0;t<128;t++)o.test(String.fromCharCode(t))&&(Sg[t]|=xg)}var gx=o=>(Sg[o]&xg)!==0,Lr=65536,jg=o=>o+Lr-1&~(Lr-1),v=new Int32Array(Lr*5),_e=2,bx=o=>{if(o<=v.length)return;let t=jg(o),e=new Int32Array(t);e.set(v),v=e},wx=()=>{let o=Math.max(jg(_e),Lr);if(o>=v.length)return;let t=new Int32Array(o);t.set(v.subarray(0,_e)),v=t},Ie=(...o)=>{let t=o.length,e=Dt(t);for(let n=0;n<t;n++)v[e+n]=o[n];return e},Dt=o=>{let t=_e;return _e+=o,_e>v.length&&bx(_e),t},Gu=(o,t)=>{let e=Dt(2);return v[e+0]=o,v[e+1]=t,e},yx=()=>{v.fill(0),_e=2},kx=()=>v.subarray(0,_e),vx=o=>o instanceof Int32Array?(v=o,_e=o.length,!0):!1,Lt=[null],Yn=1,Re=o=>{let t=Yn;return Lt[t]=o,Yn+=1,t},Sx=()=>{Lt.fill(null),Yn=1},xx=()=>Lt.slice(0,Yn),jx=o=>{if(Array.isArray(o)===!1)return!1;for(let t=0,e=o.length;t<e;t++)Lt[t]=o[t];return Yn=o.length,!0},ve=new Ou,oe=new Ou,Tx=(o,t,e)=>{for(;;){oa=o,Ze=t;let n=v[e+0];if(te(n))return n;if(e=v[e+1],e===0)break}return 0},nt=new ig(Tx),Ut=[],ks=new Map,Ax=0,K=o=>{let t=Ax++;o.fid=t,o.fidstr=`${t}`,Ut[t]=o},Nr=o=>{let t=Ut[o[0]],e=t.keyFromArgs;if(e===void 0)return t.fromCompiled(o);let n=`${t.fidstr} ${e(o)||""}`,a=ks.get(n);return a!==void 0||(a=t.fromCompiled(o),ks.set(n,a)),a},To=o=>Ut[v[o+0]],te=o=>Ut[v[o+0]].match(o),vs=o=>{let t=Ut[v[o+0]];return t.hasOriginHit!==void 0&&t.hasOriginHit(o)},sh=(o,t)=>{let e=Ut[v[o+0]];if(e.getDomainOpt===void 0)return;let n=e.getDomainOpt(o);if(t===void 0)return n;t.push(n)},Cx=(o,t)=>{let e=Ut[v[o+0]];if(e.hasRegexPattern===void 0)return;let n=e.getRegexPattern(o);if(t===void 0)return n;t.push(n)},Uu=o=>{let t=Ut[v[o+0]];return t.isBidiTrieable===void 0?!1:t.isBidiTrieable(o)===!0},Tg=o=>{let t=Ut[v[o+0]];if(t.toBidiTrie!==void 0)return t.toBidiTrie(o)},Wn=(o,t)=>{let e=Ut[v[o+0]];if(e.matchAndFetchModifiers!==void 0)return e.matchAndFetchModifiers(o,t)},hg=o=>{let t=Ut[v[o+0]];if(t.getModifierType!==void 0)return t.getModifierType(o)},$s=(o,t)=>{let e=Ut[v[o+0]];e.logData!==void 0&&e.logData(o,t)},Ex=o=>{let t=To(o);if(t.dumpInfo!==void 0)return t.dumpInfo(o)},Ag=(o,t)=>{let e=Ut[o[0]];return e.dnrFromCompiled===void 0?!1:(e.dnrFromCompiled(o,t),!0)},ee=(o,t)=>{o._error=o._error||[],o._error.push(t)},Lx=(o,t)=>{o._warning=o._warning||[],o._warning.push(t)},Ss=class o{static match(){return!0}static compile(){return[o.fid]}static fromCompiled(t){return Ie(t[0])}static keyFromArgs(){}static logData(t,e){e.pattern.push("*"),e.regex.push("^")}};K(Ss);var Or=class o{static match(){return Hs=!0}static compile(){return[o.fid]}static fromCompiled(t){return Ie(t[0])}static dnrFromCompiled(t,e){e.__important=!0}static keyFromArgs(){}static logData(t,e){e.options.unshift("important")}};K(Or);var ze=class o{static isBidiTrieable(t){return v[t+2]<=255}static toBidiTrie(t){return{i:v[t+1],n:v[t+2],itok:v[t+3]}}static match(t){let e=ea,n=v[t+2];return nt.startsWith(e,nt.getHaystackLen(),v[t+1],n)===0?!1:(oa=e,Ze=e+n,!0)}static compile(t){let{tokenBeg:e}=t;return e===0?[o.fid,t.pattern,0]:e===1?[_r.fid,t.pattern,1]:[zr.fid,t.pattern,e]}static fromCompiled(t){let e=Dt(4);return v[e+0]=t[0],v[e+1]=nt.storeString(t[1]),v[e+2]=t[1].length,v[e+3]=t[2],e}static dnrFromCompiled(t,e){e.condition===void 0?e.condition={}:e.condition.urlFilter!==void 0&&ee(e,`urlFilter already defined: ${e.condition.urlFilter}`),e.condition.urlFilter=t[1]}static logData(t,e){let n=nt.extractString(v[t+1],v[t+2]);e.pattern.push(n),e.regex.push(ys(n)),/^[0-9a-z%]{1,6}$/i.exec(n.slice(v[t+3]))!==null&&e.regex.push("(?![0-9A-Za-z%])")}static dumpInfo(t){return`${nt.extractString(v[t+1],v[t+2])} ${v[t+3]}`}};ze.isPatternPlain=!0;K(ze);var _r=class extends ze{static match(t){let e=ea-1,n=v[t+2];return nt.startsWith(e,nt.getHaystackLen(),v[t+1],n)===0?!1:(oa=e,Ze=e+n,!0)}};K(_r);var zr=class extends ze{static match(t){let e=ea-v[t+3],n=v[t+2];return nt.startsWith(e,nt.getHaystackLen(),v[t+1],n)===0?!1:(oa=e,Ze=e+n,!0)}};K(zr);var jo=class o{static hasRegexPattern(){return!0}static getRegexPattern(t){return Yt(nt.extractString(v[t+1],v[t+2]),v[t+3])}static match(t){let e=Lt[v[t+4]];return e.$re===null&&(e.$re=new RegExp(this.getRegexPattern(t))),e.$re.test(un)}static compile(t){let e=[o.fid,t.pattern,t.anchor];return t.anchor=0,e}static fromCompiled(t){let e=Dt(5);return v[e+0]=t[0],v[e+1]=nt.storeString(t[1]),v[e+2]=t[1].length,v[e+3]=t[2],v[e+4]=Re({$re:null}),e}static dnrFromCompiled(t,e){e.condition===void 0?e.condition={}:e.condition.urlFilter!==void 0&&ee(e,`urlFilter already defined: ${e.condition.urlFilter}`);let n=t[1];t[2]&4?(n.startsWith(".")&&(n=`*${n}`),n=`||${n}`):t[2]&2&&(n=`|${n}`),t[2]&1&&(n+="|"),e.condition.urlFilter=n}static keyFromArgs(t){return`${t[1]}	${t[2]}`}static logData(t,e){e.pattern.length=0;let n=v[t+3];(n&4)!==0?e.pattern.push("||"):(n&2)!==0&&e.pattern.push("|");let a=nt.extractString(v[t+1],v[t+2]);e.pattern.push(a),(n&1)!==0&&e.pattern.push("|"),e.regex.length=0,e.regex.push(Yt(a,n&-5))}static dumpInfo(t){return nt.extractString(v[t+1],v[t+2])}};jo.isSlow=!0;K(jo);var xs=class o{static match(t){let e=to.length,n=nt.haystack,a=v[t+2],s=v[t+3];(e!==v[t+1]||a===-1||n[a-3]!==58||n[a-2]!==47||n[a-1]!==47)&&(a=e!==0?n.indexOf(58):-1,a!==-1&&(a>=nt.getHaystackLen()||n[a+1]!==47||n[a+2]!==47)&&(a=-1),a!==-1?(a+=3,s=a+e):s=-1,v[t+1]=e,v[t+2]=a,v[t+3]=s);let i=oa;return i<s&&(i===a||i>a&&n[i-1]===46)}static compile(){return[o.fid]}static fromCompiled(t){let e=Dt(4);return v[e+0]=t[0],v[e+1]=0,v[e+2]=-1,v[e+3]=-1,e}static dnrFromCompiled(t,e){e.condition.urlFilter=`||${e.condition.urlFilter}`}static keyFromArgs(){}static logData(t,e){e.pattern.unshift("||")}};K(xs);var Rr=class o extends xs{static match(t){return super.match(t)&&v[t+3]===Ze}static compile(){return[o.fid]}static dnrFromCompiled(t,e){e.condition.requestDomains=[e.condition.urlFilter],e.condition.urlFilter=void 0}static keyFromArgs(){}static logData(t,e){super.logData(t,e),e.pattern.push("^"),e.regex.push("\\.?",lc)}};K(Rr);var Ir=class o{static match(){return oa===0}static compile(){return[o.fid]}static fromCompiled(t){return Ie(t[0])}static dnrFromCompiled(t,e){e.condition.urlFilter=`|${e.condition.urlFilter}`}static keyFromArgs(){}static logData(t,e){e.pattern.unshift("|"),e.regex.unshift("^")}};K(Ir);var Pr=class o{static match(){return Ze===un.length}static compile(){return[o.fid]}static fromCompiled(t){return Ie(t[0])}static dnrFromCompiled(t,e){e.condition.urlFilter=`${e.condition.urlFilter}|`}static keyFromArgs(){}static logData(t,e){e.pattern.push("|"),e.regex.push("$")}};K(Pr);var Dr=class o{static match(){return Ze===un.length?!0:gx(nt.haystack[Ze])?(Ze+=1,!0):!1}static compile(){return[o.fid]}static fromCompiled(t){return Ie(t[0])}static dnrFromCompiled(t,e){e.condition.urlFilter=`${e.condition.urlFilter}^`}static keyFromArgs(){}static logData(t,e){e.pattern.push("^"),e.regex.push(lc)}};K(Dr);var Vn=class o{static hasRegexPattern(){return!0}static getRegexPattern(t){return nt.extractString(v[t+1],v[t+2])}static match(t){let e=Lt[v[t+4]];return e.$re===null&&(e.$re=new RegExp(this.getRegexPattern(t),v[t+3]===0?"i":"")),e.$re.test(th)!==!1}static compile(t){return[o.fid,t.pattern,t.optionValues.has("match-case")?1:0]}static fromCompiled(t){let e=Dt(5);return v[e+0]=t[0],v[e+1]=nt.storeString(t[1]),v[e+2]=t[1].length,v[e+3]=t[2],v[e+4]=Re({$re:null}),e}static dnrFromCompiled(t,e){e.condition===void 0&&(e.condition={}),og(t[1])===!1&&ee(e,`regexFilter is not RE2-compatible: ${t[1]}`),e.condition.regexFilter=t[1],t[2]===1&&(e.condition.isUrlFilterCaseSensitive=!0)}static keyFromArgs(t){return`${t[1]}	${t[2]}`}static logData(t,e){let n=nt.extractString(v[t+1],v[t+2]);e.pattern.push("/",n,"/"),e.regex.push(n),e.isRegex=!0,v[t+3]!==0&&e.options.push("match-case")}static dumpInfo(t){return["/",nt.extractString(v[t+1],v[t+2]),"/",v[t+3]!==0?" (match-case)":""].join("")}};Vn.isSlow=!0;K(Vn);var Mr=class o{static match(t){if(Tr===0)return!1;let e=v[t+1],n=v[t+2];return e!==0&&(Tr&e)!==0||n!==0&&(Tr&n)===0}static compile(t){return[o.fid,t.methodBits,t.notMethodBits]}static fromCompiled(t){let e=Dt(3);return v[e+0]=t[0],v[e+1]=t[1],v[e+2]=t[2],e}static dnrFromCompiled(t,e){e.condition=e.condition||{};let n=e.condition,a=t[1],s=t[2];a!==0&&n.requestMethods===void 0&&(n.requestMethods=[]),s!==0&&n.excludedRequestMethods===void 0&&(n.excludedRequestMethods=[]);for(let i=1;a!==0||s!==0;i++){let r=1<<i,c=ye.getMethodName(r);(a&r)!==0?(a&=~r,n.requestMethods.push(c)):(s&r)!==0&&(s&=~r,n.excludedRequestMethods.push(c))}}static keyFromArgs(t){return`${t[1]} ${t[2]}`}static logData(t,e){let n=[],a=v[t+1],s=v[t+2];for(let i=0;a!==0||s!==0;i++){let r=1<<i,c=ye.getMethodName(r);(a&r)!==0?(a&=~r,n.push(c)):(s&r)!==0&&(s&=~r,n.push(`~${c}`))}e.options.push(`method=${n.join("|")}`)}static dumpInfo(t){return`0b${v[t+1].toString(2)} 0b${v[t+2].toString(2)}`}};K(Mr);var Fr=class o{static match(t){return Mu!==0&&(v[t+1]&1<<Mu-1)===0}static compile(t){return[o.fid,t.notTypeBits]}static fromCompiled(t){let e=Dt(2);return v[e+0]=t[0],v[e+1]=t[1],e}static dnrFromCompiled(t,e){e.condition=e.condition||{};let n=e.condition;n.excludedResourceTypes??=[];let a=t[1];for(let s=1;a!==0&&s<ug.length;s++){let i=1<<s-1;if((a&i)===0)continue;a&=~i;let r=ug[s];r&&(n.excludedResourceTypes.includes(r)||n.excludedResourceTypes.push(r))}n.excludedResourceTypes.length&&(n.resourceTypes?.includes("main_frame")?n.resourceTypes=n.resourceTypes.filter(s=>s!=="main_frame"):n.excludedResourceTypes.push("main_frame"))}static keyFromArgs(t){return`${t[1]}`}static logData(t,e){let n=v[t+1];for(let a=1;n!==0&&a<Pu.length;a++){let s=1<<a-1;(n&s)!==0&&(n&=~s,e.options.push(`~${Pu[a]}`))}}static dumpInfo(t){return`0b${v[t+1].toString(2)}`}};K(Fr);var Wu=class{constructor(t){this.reset(t)}reset(t){return this.domainOpt=t,this.i=0,this.value=void 0,this.done=!1,this}next(){if(this.i===-1)return this.domainOpt="",this.value=void 0,this.done=!0,this;let t=this.domainOpt.indexOf("|",this.i);return t!==-1?(this.value=this.domainOpt.slice(this.i,t),this.i=t+1):(this.value=this.domainOpt.slice(this.i),this.i=-1),this}[Symbol.iterator](){return this}},Nx=new Wu(""),ih=(o,t,e,n)=>{let a=[],s=[],i=[],r=[],c=[],l=[];for(let p of t){let f=p.length,k=f>1&&p.charCodeAt(0)===126?1:0;if(!(f<=k)){if(p.charCodeAt(k)===47){if(k===0){c.push(p);continue}l.push(p.slice(1));continue}if(p.endsWith(".*")===!1){if(k===0){a.push(p);continue}s.push(p.slice(1));continue}if(k===0){i.push(p);continue}r.push(p.slice(1))}}let u=[],d=0;a.length>1&&(u.push(...a),a.length=0,d|=1),i.length>1&&(u.push(...i),i.length=0,d|=2);let h=[];u.length!==0&&h.push(o[2].compile(u.sort(),d));for(let p of a)h.push(o[0].compile(p));for(let p of i)h.push(o[1].compile(p));for(let p of c)h.push(o[3].compile(p));h.length>1&&(h[0]=Rs.compile(h.slice()),h.length=1),u.length=d=0,s.length>1&&(u.push(...s),s.length=0,d|=1),r.length>1&&(u.push(...r),r.length=0,d|=2);let m=[];u.length!==0&&m.push(o[6].compile(u.sort(),d));for(let p of s)m.push(o[4].compile(p));for(let p of r)m.push(o[5].compile(p));for(let p of l)m.push(o[7].compile(p));e?(h.length!==0&&n.unshift(h[0]),m.length!==0&&n.unshift(...m)):(m.length!==0&&n.push(...m),h.length!==0&&n.push(h[0]))},js=class{static getDomainOpt(t){return this.hntrieContainer.extractHostname(v[t+1],v[t+2])}static match(t){return this.hntrieContainer.matchesHostname(this.getMatchTarget(),v[t+1],v[t+2])}static compile(t){return[this.fid,t]}static fromCompiled(t){let e=Dt(3);return v[e+0]=t[0],v[e+1]=this.hntrieContainer.storeHostname(t[1]),v[e+2]=t[1].length,e}static dnrFromCompiled(t,e){e.condition=e.condition||{};let n=this.dnrConditionName;e.condition[n]===void 0&&(e.condition[n]=[]),e.condition[n].push(t[1])}static dumpInfo(t){return this.getDomainOpt(t)}},Ts=class{static getDomainOpt(t){return this.hntrieContainer.extractDomainOpt(v[t+1],v[t+2])}static getTrieCount(t){return v[t+4]===0?0:Array.from(this.hntrieContainer.trieIterator(v[t+4])).length}static getLastResult(t){return v[t+5]}static getMatchedHostname(t){let e=v[t+5];return e===-1?"":this.getMatchTarget(e>>>8).slice(e&255)}static match(t){let e=Lt[v[t+6]],n=this.getMatchTarget(1);if(n===e.$last)return v[t+5]!==-1;e.$last=n;let a=v[t+3],s=v[t+4]||this.toTrie(t);if(s===0)return!1;if((a&1)!==0){let i=this.hntrieContainer.setNeedle(n).matches(s);if(i!==-1)return v[t+5]=256|i,!0}if((a&2)!==0){let i=this.hntrieContainer.setNeedle(this.getMatchTarget(2)).matches(s);if(i!==-1)return v[t+5]=512|i,!0}return v[t+5]=-1,!1}static add(t,e){this.hntrieContainer.setNeedle(e).add(v[t+4]),v[t+3]|=e.charCodeAt(e.length-1)!==42?1:2,v[t+5]=-1,Lt[v[t+6]].$last=""}static create(t=-1){let e=Dt(7);return v[e+0]=t!==-1?t:this.fid,v[e+1]=0,v[e+2]=0,v[e+3]=0,v[e+4]=this.hntrieContainer.createTrie(),v[e+5]=-1,v[e+6]=Re({$last:""}),e}static compile(t,e){let n=Array.isArray(t)?t.join("|"):t;return[this.fid,n,e]}static fromCompiled(t){let e=Dt(7);return v[e+0]=t[0],v[e+1]=this.hntrieContainer.storeDomainOpt(t[1]),v[e+2]=t[1].length,v[e+3]=t[2],v[e+4]=0,v[e+5]=-1,v[e+6]=Re({$last:""}),e}static dnrFromCompiled(t,e){e.condition=e.condition||{};let n=this.dnrConditionName;e.condition[n]===void 0&&(e.condition[n]=[]),e.condition[n].push(...t[1].split("|"))}static toTrie(t){return v[t+2]===0?0:v[t+4]=this.hntrieContainer.createTrieFromStoredDomainOpt(v[t+1],v[t+2])}static keyFromArgs(t){return t[1]}static dumpInfo(t){return`0b${v[t+3].toString(2)} ${this.getDomainOpt(t)}`}},As=class{static getDomainOpt(t){return Lt[v[t+1]].restr}static match(t){let e=Lt[v[t+1]];return e.$re===null&&(e.$re=new RegExp(e.restr.slice(1,-1))),e.$re.test(this.getMatchTarget())}static compile(t){return[this.fid,t]}static fromCompiled(t){let e=Dt(2);return v[e+0]=t[0],v[e+1]=Re({restr:t[1],$re:null}),e}static dnrFromCompiled(t,e){e.condition=e.condition||{};let n=this.dnrConditionName;e.condition[n]===void 0&&(e.condition[n]=[]),e.condition[n].push(t[1])}static dumpInfo(t){return this.getDomainOpt(t)}},en=class extends js{static hasOriginHit(){return!0}static getMatchTarget(){return ta}static get dnrConditionName(){return"initiatorDomains"}static logData(t,e){e.fromDomains.push(this.getDomainOpt(t))}};Object.defineProperty(en,"hntrieContainer",{value:ve});var Cs=class extends en{static hasOriginHit(){return!1}static get dnrConditionName(){return"excludedInitiatorDomains"}static match(t){return super.match(t)===!1}static logData(t,e){e.fromDomains.push(`~${this.getDomainOpt(t)}`)}},Br=class extends en{static getMatchTarget(){return eh.entity}},Hr=class extends Cs{static getMatchTarget(){return eh.entity}},on=class extends Ts{static hasOriginHit(){return!0}static getMatchTarget(t){return(t&1)!==0?ta:eh.entity}static get dnrConditionName(){return"initiatorDomains"}static logData(t,e){e.fromDomains.push(this.getDomainOpt(t))}};Object.defineProperty(on,"hntrieContainer",{value:ve});var $r=class extends on{static hasOriginHit(){return!1}static match(t){return super.match(t)===!1}static get dnrConditionName(){return"excludedInitiatorDomains"}static logData(t,e){e.fromDomains.push("~"+this.getDomainOpt(t).replace(/\|/g,"|~"))}},Es=class extends As{static getMatchTarget(){return ta}static get dnrConditionName(){return"initiatorDomains"}static logData(t,e){e.fromDomains.push(`${this.getDomainOpt(t)}`)}},Gr=class extends Es{static match(t){return super.match(t)===!1}static get dnrConditionName(){return"excludedInitiatorDomains"}static logData(t,e){e.fromDomains.push(`~${this.getDomainOpt(t)}`)}};K(en);K(Cs);K(Br);K(Hr);K(on);K($r);K(Es);K(Gr);var Ox=[en,Br,on,Es,Cs,Hr,$r,Gr],Cg=(...o)=>ih(Ox,...o),nn=class extends js{static getMatchTarget(){return to}static get dnrConditionName(){return"requestDomains"}static logData(t,e){e.toDomains.push(this.getDomainOpt(t))}};Object.defineProperty(nn,"hntrieContainer",{value:oe});var Ls=class extends nn{static get dnrConditionName(){return"excludedRequestDomains"}static match(t){return super.match(t)===!1}static logData(t,e){e.toDomains.push(`~${this.getDomainOpt(t)}`)}},Ur=class extends nn{static getMatchTarget(){return oh.entity}},Wr=class extends Ls{static getMatchTarget(){return oh.entity}},Kn=class extends Ts{static getMatchTarget(t){return(t&1)!==0?to:oh.entity}static get dnrConditionName(){return"requestDomains"}static logData(t,e){e.toDomains.push(this.getDomainOpt(t))}};Object.defineProperty(Kn,"hntrieContainer",{value:oe});var Ns=class extends Kn{static match(t){return super.match(t)===!1}static get dnrConditionName(){return"excludedRequestDomains"}static logData(t,e){e.toDomains.push("~"+this.getDomainOpt(t).replace(/\|/g,"|~"))}},Os=class extends As{static getMatchTarget(){return to}static get dnrConditionName(){return"requestDomains"}static logData(t,e){e.toDomains.push(`${this.getDomainOpt(t)}`)}},qr=class extends Os{static match(t){return super.match(t)===!1}static get dnrConditionName(){return"excludedRequestDomains"}static logData(t,e){e.toDomains.push(`~${this.getDomainOpt(t)}`)}};K(nn);K(Ls);K(Ur);K(Wr);K(Kn);K(Ns);K(Os);K(qr);var _x=[nn,Ur,Kn,Os,Ls,Wr,Ns,qr],zx=(...o)=>ih(_x,...o),an=class extends js{static getMatchTarget(){return Bs}static get dnrConditionName(){return"topDomains"}static logData(t,e){e.topDomains.push(this.getDomainOpt(t))}};Object.defineProperty(an,"hntrieContainer",{value:ve});var _s=class extends an{static get dnrConditionName(){return"excludedTopDomains"}static match(t){return super.match(t)===!1}static logData(t,e){e.topDomains.push(`~${this.getDomainOpt(t)}`)}},Yr=class extends an{static getMatchTarget(){return nh.entity}},Vr=class extends _s{static getMatchTarget(){return nh.entity}},Jn=class extends Ts{static getMatchTarget(t){return(t&1)!==0?Bs:nh.entity}static get dnrConditionName(){return"topDomains"}static logData(t,e){e.topDomains.push(this.getDomainOpt(t))}};Object.defineProperty(Jn,"hntrieContainer",{value:ve});var Kr=class extends Jn{static match(t){return super.match(t)===!1}static get dnrConditionName(){return"excludedTopDomains"}static logData(t,e){e.topDomains.push("~"+this.getDomainOpt(t).replace(/\|/g,"|~"))}},zs=class extends As{static getMatchTarget(){return Bs}static get dnrConditionName(){return"topDomains"}static logData(t,e){e.topDomains.push(`${this.getDomainOpt(t)}`)}},Jr=class extends zs{static match(t){return super.match(t)===!1}static get dnrConditionName(){return"excludedTopDomains"}static logData(t,e){e.topDomains.push(`~${this.getDomainOpt(t)}`)}};K(an);K(_s);K(Yr);K(Vr);K(Jn);K(Kr);K(zs);K(Jr);var Rx=[an,Yr,Jn,zs,_s,Vr,Kr,Jr],Ix=(...o)=>ih(Rx,...o),Xr=class extends Ns{static compile(t){return super.compile(t.optionValues.get("denyallow"),1)}static logData(t,e){e.denyallow.push(this.getDomainOpt(t))}};K(Xr);var Zr=class o{static getModifierType(t){return v[t+2]}static match(){return!0}static matchAndFetchModifiers(t,e){this.getModifierType(t)===e.type&&e.results.push(new qu(t,e))}static compile(t){return[o.fid,t.action,t.modifyType,t.modifyValue||""]}static fromCompiled(t){let e=Dt(4);return v[e+0]=t[0],v[e+1]=t[1],v[e+2]=t[2],v[e+3]=Re({value:t[3],$cache:null}),e}static dnrFromCompiled(t,e){e.__modifierAction=t[1],e.__modifierType=_u.get(t[2]),e.__modifierValue=t[3]}static keyFromArgs(t){return`${t[1]}	${t[2]}	${t[3]}`}static logData(t,e){let n=_u.get(v[t+2]),a=Lt[v[t+3]];a.value!==""&&(n+=`=${tn.requote(a.value)}`),e.options.push(n)}static dumpInfo(t){let e=_u.get(v[t+2]),n=Lt[v[t+3]];return n.value===""?e:`${e}=${n.value}`}};K(Zr);var qu=class{constructor(t,e){this.imodifierunit=t,this.refs=Lt[v[t+3]],this.ireportedunit=e.iunit,this.th=e.th,this.bits=e.bits&~sc|v[t+1]}get result(){return(this.bits&St)===0?1:2}get value(){return this.refs.value}get cache(){return this.refs.$cache}set cache(t){this.refs.$cache=t}logData(){let t=new tn(this.bits,this.th,this.ireportedunit);return t.result=this.result,t.modifier=!0,t}},sn=class o{static getCount(t){let e=0;return this.forEach(t,()=>{e+=1}),e}static forEach(t,e){let n=v[t+1];if(n!==0)do{let a=v[n+0],s=e(a);if(s!==void 0)return s;n=v[n+1]}while(n!==0)}static unshift(t,e){v[t+1]=Gu(e,v[t+1])}static shift(t){v[t+1]=v[v[t+1]+1]}static create(t=-1){return Ie(t!==-1?t:o.fid,0)}static compile(t,e){return[t.fid,e]}static fromCompiled(t){let e=t[1],n=e.length,a,s=0,i=n;for(;i--;)a=Nr(e[i]),s=Gu(a,s);let r=Dt(2);return v[r+0]=t[0],v[r+1]=s,r}static dnrFromCompiled(t,e){for(let n of t[1])Ag(n,e)}static logData(t,e){this.forEach(t,n=>{$s(n,e)})}static dumpInfo(t){return this.getCount(t)}};K(sn);var Rs=class o extends sn{static getDomainOpt(t){let e=[];return this.forEach(t,n=>{vs(n)===!0&&sh(n,e)}),e.join("|")}static hasOriginHit(t){return this.forEach(t,e=>{if(vs(e))return!0}),!1}static match(t){let e=v[t+1];for(;e!==0;){if(te(v[e+0]))return!0;e=v[e+1]}return!1}static compile(t){return super.compile(o,t)}static fromCompiled(t){return super.fromCompiled(t)}};K(Rs);var Xn=class o extends sn{static isBidiTrieable(t){return Uu(v[v[t+1]+0])}static toBidiTrie(t){let e=v[t+1],n=Tg(v[e+0]);return this.shift(t),n}static getDomainOpt(t){return this.forEach(t,e=>{if(vs(e)===!0)return sh(e)})}static hasOriginHit(t){return this.forEach(t,e=>{if(vs(e)===!0)return!0})||!1}static hasRegexPattern(t){return this.forEach(t,e=>{let n=To(e);if(n.hasRegexPattern!==void 0&&n.hasRegexPattern(e)===!0)return!0})||!1}static getRegexPattern(t){return this.forEach(t,e=>{let n=To(e);if(n.getRegexPattern!==void 0)return n.getRegexPattern(e)})}static match(t){let e=v[t+1];for(;e!==0;){if(te(v[e+0])!==!0)return!1;e=v[e+1]}return!0}static getModifierType(t){let e=v[t+1],n=v[e+0];return hg(n)}static matchAndFetchModifiers(t,e){let n=v[t+1],a=v[n+0];hg(a)===e.type&&this.match(t)&&Wn(a,e)}static compile(t){return super.compile(o,t)}static fromCompiled(t){return super.fromCompiled(t)}};K(Xn);var rn=class o{static getCount(t){let e=v[t+1];return e!==0?Array.from(oe.trieIterator(e)).length:Lt[v[t+3]].length}static match(t){let e=v[t+1]||this.optimize(t);return(v[t+2]=oe.setNeedle(to).matches(e))!==-1}static add(t,e){let n=v[t+1];n===0?Lt[v[t+3]].push(e):oe.setNeedle(e).add(n)}static optimize(t){let e=v[t+1];if(e!==0)return e;let n=Lt[v[t+3]];return v[t+1]=oe.createTrieFromIterable(n),Lt[v[t+3]]=null,v[t+1]}static create(){let t=Dt(4);return v[t+0]=o.fid,v[t+1]=0,v[t+2]=-1,v[t+3]=Re([]),t}static logData(t,e){let n=to.slice(v[t+2]);e.pattern.push("||",n,"^"),e.regex.push(ys(n),"\\.?",lc)}static dumpInfo(t){return this.getCount(t)}};K(rn);var cn=class o extends on{static create(t=-1){return super.create(t!==-1?t:o.fid)}static logPattern(t,e){e.pattern.push("*"),e.regex.push("^")}static logData(t,e){this.logPattern(t,e),e.fromDomains.push(this.getMatchedHostname(t))}static dumpInfo(t){return this.getTrieCount(t)}};K(cn);var Is=class o extends cn{static match(t){return un.startsWith("https://")&&super.match(t)}static create(){return super.create(o.fid)}static logPattern(t,e){e.pattern.push("|https://"),e.regex.push("^https://")}};K(Is);var Ps=class o extends cn{static match(t){return un.startsWith("http://")&&super.match(t)}static create(){return super.create(o.fid)}static logPattern(t,e){e.pattern.push("|http://"),e.regex.push("^http://")}};K(Ps);var Zn=class o{static match(t){return nt.matches(v[t+1],ea)!==0?(v[t+2]=nt.$iu,!0):!1}static create(){let t=Dt(3);return v[t+0]=o.fid,v[t+1]=nt.createTrie(),v[t+2]=0,t}static addUnitToTrie(t,e){let n=Tg(e),a=v[t+1],s=nt.add(a,n.i,n.n,n.itok),i=nt.getExtra(s);if(i===1)return;let r=To(e);if(r.isPatternPlain){nt.setExtra(s,1);return}r===Xn&&r.getCount(e)===1&&(e=v[v[e+1]+0]),nt.setExtra(s,Gu(e,i))}static logData(t,e){let n=un.slice(nt.$l,nt.$r);e.pattern.push(n),e.regex.push(ys(n)),v[t+2]!==-1&&$s(v[t+2],e)}static dumpInfo(t){return`${Array.from(nt.trieIterator(v[t+1])).length}`}};K(Zn);var he=class o extends sn{static getCount(t){return v[t+2]}static forEach(t,e){return super.forEach(v[t+1],e)}static match(t){let e=v[t+1],n=v[e+1];for(;n!==0;){let a=v[n+0];if(te(a))return v[t+3]=a,!0;n=v[n+1]}return!1}static matchAndFetchModifiers(t,e){let n=v[t+1],a=v[n+1];for(;a!==0;){let s=v[a+0];e.iunit=s,Wn(s,e),a=v[a+1]}}static unshift(t,e){super.unshift(v[t+1],e),v[t+2]+=1}static shift(t){super.shift(v[t+1]),v[t+2]-=1}static create(){let t=Dt(4);return v[t+0]=o.fid,v[t+1]=sn.create(),v[t+2]=0,v[t+3]=0,t}static logData(t,e){$s(v[t+3],e)}static optimize(t,e=3){if((e&1)!==0&&v[t+2]>=3){let n=this.optimizePatternTests(t);if(n!==0){let a=v[t+1];if(v[a+1]===0)return n;this.unshift(t,n)}}if((e&2)!==0){if(v[t+2]>=5){let n=this.optimizeMatch(t,Ms,5);if(n!==0){let a=v[t+1];if(v[a+1]===0)return n;this.unshift(t,n)}}if(v[t+2]>=5){let n=this.optimizeMatch(t,Fs,5);if(n!==0){let a=v[t+1];if(v[a+1]===0)return n;this.unshift(t,n)}}}return 0}static optimizePatternTests(t){let e=v[t+1],n=0,a=v[e+1];do Uu(v[a+0])&&(n+=1),a=v[a+1];while(a!==0&&n<3);if(n<3)return 0;let s=Zn.create();a=v[e+1];let i=0;for(;;){let r=v[a+0],c=v[a+1];if(Uu(r)?(Zn.addUnitToTrie(s,r),i!==0?v[i+1]=c:v[e+1]=c,v[t+2]-=1):i=a,c===0)break;a=c}return s}static optimizeMatch(t,e,n){let a=v[t+1],s=[];if(this.forEach(t,d=>{e.canCoalesce(d)!==!1&&s.push(d)}),s.length<n)return 0;let i=o.create(),r=v[i+1],c,l=v[a+1],u=0;for(;;){let d=v[l+0],h=v[l+1];if(s.includes(d)?(c=e.coalesce(d,c),v[l+1]=v[r+1],v[r+1]=l,v[i+2]+=1,u!==0?v[u+1]=h:v[a+1]=h,v[t+2]-=1):u=l,h===0)break;l=h}return e.create(c,i)}static dumpInfo(t){return this.getCount(t)}};K(he);var Ds=class extends he{static getCount(t){return super.getCount(v[t+1])}static forEach(t,e){return super.forEach(v[t+1],e)}static match(t){return this.preTest(t)&&super.match(v[t+1])}static matchAndFetchModifiers(t,e){this.preTest(t)&&super.matchAndFetchModifiers(v[t+1],e)}static create(t,e,n){let a=Dt(3);return v[a+0]=t,v[a+1]=e,v[a+2]=n,a}static logData(t,e){$s(v[t+1],e)}};K(Ds);var Ms=class o extends Ds{static preTest(t){return te(v[t+2])}static canCoalesce(t){return vs(t)}static coalesce(t,e){e===void 0&&(e=new Set);let n=sh(t);if(n.includes("|"))for(let a of Nx.reset(n))e.add(a);else e.add(n);return e}static create(t,e){let n=[];Cg(t,!1,n);let a=Nr(n[0]);return super.create(o.fid,e,a)}};K(Ms);var Fs=class o extends Ds{static preTest(t){return Lt[v[t+2]].test(th)}static canCoalesce(t){let e=To(t);return!(e.hasRegexPattern===void 0||e.hasRegexPattern(t)!==!0)}static coalesce(t,e){return e===void 0&&(e=new Set),e.add(Cx(t)),e}static create(t,e){let n=Array.from(t).join("|");return super.create(o.fid,e,Re(new RegExp(n,"i")))}static dumpInfo(t){return Lt[v[t+2]].source}};K(Fs);var Qr=class o{static match(t){return to===ta==(v[t+1]===0)}static compile(t){return[o.fid,t.strictParty>0?0:1]}static fromCompiled(t){return Ie(t[0],t[1])}static dnrFromCompiled(t,e){let n=t[1]===0?1:3;ee(e,`strict${n}p not supported`)}static keyFromArgs(t){return`${t[1]}`}static logData(t,e){e.options.push(v[t+1]===0?"strict1p":"strict3p")}};K(Qr);var tc=class{static match(t){let e=Lt[v[t+1]];e.$parsed===null&&(e.$parsed=mr(e.headerOpt));let{bad:n,name:a,not:s,value:i}=e.$parsed;if(n)return!1;let r=$u.lookup(a);if(r===void 0)return s;if(i==="")return!0;let{re:c}=e.$parsed;return c===void 0&&(c=new RegExp(e.$parsed.reStr,e.$parsed.reFlags),e.$parsed.re=c),c.test(r)!==s}static compile(t,e){let n=Ut[t],a=mr(e.optionValues.get(`${n.headerRealm}header`)),s=a.name;return a.value!==""&&(s+=`:${a.value}`),[t,s]}static fromCompiled(t){return Ie(t[0],Re({headerOpt:t[1],$parsed:null}))}static dnrFromCompiled(t,e,n){let a=Ut[t];n.condition||={};let s=mr(e[1]);if(s.bad!==!0){let i=s.isRegex?ag(s.reStr):s.value;if(i!==void 0){let r=s.not?`excludedR${a.headerRealm.slice(1)}Headers`:`${a.headerRealm}Headers`;n.condition[r]||=[];let c={header:s.name};i!==""&&(c.values=[i]),n.condition[r].push(c);return}}ee(n,`${a.headerRealm}header="${e[1]}" not supported`)}static logData(t,e,n){let a=Ut[t],s=v[e+1],i=Lt[s].headerOpt,r=`${a.headerRealm}header`;i!==""&&(r+=`=${tn.requote(i)}`),n.options.push(r)}},ec=class o extends tc{static headerRealm="response";static compile(t){return super.compile(o.fid,t)}static dnrFromCompiled(t,e){super.dnrFromCompiled(o.fid,t,e)}static logData(t,e){super.logData(o.fid,t,e)}};K(ec);var oc=class o extends tc{static headerRealm="request";static compile(t){return super.compile(o.fid,t)}static dnrFromCompiled(t,e){ee(e,`requestheader="${t[1]}" not supported`)}static logData(t,e){super.logData(o.fid,t,e)}};K(oc);var nc=class o{static TYPE_UNKNOWN=0;static TYPE_EQUAL=1;static TYPE_STARTSWITH=2;static TYPE_LAN=3;static TYPE_LOOPBACK=4;static TYPE_RE=5;static reIPv6IPv4lan=/^::ffff:(7f\w{2}|a\w{2}|a9fe|c0a8):\w+$/;static reIPv6local=/^f[cd]\w{2}:/;static match(t){let e=vg;if(e==="")return!1;let n=Lt[v[t+1]];switch(n.$type||this.TYPE_UNKNOWN){case this.TYPE_LAN:return this.isLAN(e);case this.TYPE_LOOPBACK:return this.isLoopback(e);case this.TYPE_EQUAL:case this.TYPE_STARTSWITH:case this.TYPE_RE:return n.$pattern.test(e);default:break}let{pattern:a}=n;return a==="lan"?n.$type=this.TYPE_LAN:a==="loopback"?n.$type=this.TYPE_LOOPBACK:a.startsWith("/")&&a.endsWith("/")?(n.$type=this.TYPE_RE,n.$pattern=new RegExp(a.slice(1,-1),"m")):a.endsWith("*")?(n.$type=this.TYPE_STARTSWITH,n.$pattern=new RegExp(`^${ys(a.slice(0,-1))}`,"m")):(n.$type=this.TYPE_EQUAL,n.$pattern=new RegExp(`^${ys(a)}$`,"m")),this.match(t)}static isLAN(t){let e=t.charCodeAt(0);if(e===48)return t.startsWith("0.");if(e===49){if(t.startsWith("10.")||t.startsWith("127.")||t.startsWith("169.254."))return!0;if(t.startsWith("172.")){let n=parseInt(t.slice(4),10);return n>=16&&n<=31}return t.startsWith("192.168.")}return e===58?t.startsWith("::")===!1?!1:t==="::"||t==="::1"?!0:t.startsWith("::ffff:")===!1?!1:this.reIPv6IPv4lan.test(t):e===102?this.reIPv6local.test(t):!1}static isLoopback(t){return t==="127.0.0.1"||t==="::1"}static compile(t){return[o.fid,t.optionValues.get("ipaddress")]}static fromCompiled(t){let n={pattern:t[1]};return Ie(t[0],Re(n))}static dnrFromCompiled(t,e){ee(e,`"ipaddress=${t[1]}" not supported`)}static logData(t,e){let n=v[t+1];e.options.push(`ipaddress=${tn.requote(Lt[n].pattern)}`)}};K(nc);var ac=class o{static match(){return!0}static compile(t){return[o.fid,encodeURIComponent(t.optionValues.get("reason"))]}static fromCompiled(t){let e=t[1];return Ie(t[0],nt.storeString(e),e.length)}static keyFromArgs(t){return`${t[1]}`}static logData(t,e){let n=decodeURIComponent(nt.extractString(v[t+1],v[t+2]));e.reason=n,e.options.push(`reason=${n}`)}};K(ac);var ne=new class{constructor(){this._chars="0123456789%abcdefghijklmnopqrstuvwxyz",this._validTokenChars=new Uint8Array(128);for(let o=0,t=this._chars.length;o<t;o++)this._validTokenChars[this._chars.charCodeAt(o)]=o+1;this._urlIn="",this._urlOut="",this._tokenized=!1,this._hasQuery=0,this._tokens=new Uint32Array(nt.haystack.length+16),this.knownTokens=new Uint8Array(65536),this.resetKnownTokens()}setURL(o){return o!==this._urlIn&&(this._urlIn=o,this._urlOut=o.toLowerCase(),this._hasQuery=0,this._tokenized=!1),this._urlOut}resetKnownTokens(){this.knownTokens.fill(0),this.addKnownToken(Vt),this.addKnownToken(Le),this.addKnownToken(Ne),this.addKnownToken(Oe),this.addKnownToken(Qo)}addKnownToken(o){this.knownTokens[o&65535]=1}getTokens(){if(this._tokenized)return this._tokens;let o=this._tokenize();return this._tokens[o+0]=Le,this._tokens[o+1]=0,o+=2,this._urlOut.startsWith("https://")?(this._tokens[o+0]=Ne,this._tokens[o+1]=0,o+=2):this._urlOut.startsWith("http://")&&(this._tokens[o+0]=Oe,this._tokens[o+1]=0,o+=2),this._tokens[o+0]=Qo,this._tokens[o+1]=0,this._tokens[o+2]=Qu,this._tokenized=!0,this._tokens}hasQuery(){if(this._hasQuery===0){let o=this._urlOut.indexOf("?");this._hasQuery=o!==-1?o+1:-1}return this._hasQuery>0}tokenHashFromString(o){let t=o.length;if(t===0)return ds;let e=this._validTokenChars,n=e[o.charCodeAt(0)];for(let a=1;a!==7&&a!==t;a++)n=(n<<5)+n^e[o.charCodeAt(a)];return n&268435455}stringFromTokenHash(o){return o===0?"":o.toString(16)}toSelfie(){return this.knownTokens}fromSelfie(o){this.knownTokens=o}_tokenize(){let o=this._tokens,t=this._urlOut,e=nt.setHaystackLen(t.length);if(e===0)return 0;let n=0,a=-1;t:{let s=this.knownTokens,i=this._validTokenChars,r=nt.haystack,c=0,l=0,u=0,d=0;for(;;){for(;;){if(c===e)break t;let h=t.charCodeAt(c);if(r[c]=h,c+=1,d=i[h],d!==0)break;h===63&&(a=c)}for(u=c-1,l=1;c!==e;){let h=t.charCodeAt(c);r[c]=h,c+=1;let m=i[h];if(m===0){h===63&&(a=c);break}l!==7&&(d=(d<<5)+d^m,l+=1)}s[d&65535]!==0&&(o[n+0]=d&268435455,o[n+1]=u,n+=2)}}return this._hasQuery=a,n}},Qn=class o{constructor(t=void 0){if(t!==void 0)return Object.assign(this,t);this.reTokens=/[%0-9A-Za-z]+/g,this.optionValues=new Map,this.tokenIdToNormalizedType=new Map([[_n,Ot("cname")],[zn,Ot("stylesheet")],[Uo,Ot("main_frame")],[Ma,Ot("font")],[Wo,Ot("sub_frame")],[Fa,Ot("unsupported")],[qo,Ot("generichide")],[Ba,Ot("image")],[In,Ot("inline-font")],[Pn,Ot("inline-script")],[Yo,Ot("media")],[Mn,Ot("object")],[$a,Ot("other")],[Fn,Ot("ping")],[Ga,Ot("popunder")],[Ua,Ot("popup")],[Ya,Ot("script")],[Vo,Ot("specifichide")],[Bn,Ot("xmlhttprequest")],[Va,Ot("unsupported")],[Ka,Ot("websocket")]]),this.modifierIdToNormalizedId=new Map([[bo,qn],[wo,bs],[Ce,ps],[Ee,fs],[So,gs],[vo,ic],[yo,rc],[ko,cc]]),this.badTokens=new Map([["https",123617],["com",76987],["js",43620],["www",33129],["jpg",32221],["images",31812],["css",19715],["png",19140],["static",15724],["net",15239],["de",13155],["img",11109],["assets",10746],["min",7807],["cdn",7568],["content",6900],["wp",6444],["fonts",6095],["svg",5976],["http",5813],["ssl",5735],["amazon",5440],["ru",5427],["fr",5199],["facebook",5178],["en",5146],["image",5028],["html",4837],["media",4833],["co",4783],["php",3972],["2019",3943],["org",3924],["jquery",3531],["02",3438],["api",3382],["gif",3350],["eu",3322],["prod",3289],["woff2",3200],["logo",3194],["themes",3107],["icon",3048],["google",3026],["v1",3019],["uploads",2963],["googleapis",2860],["v3",2816],["tv",2762],["icons",2748],["core",2601],["gstatic",2581],["ac",2509],["utag",2466],["id",2459],["ver",2448],["rsrc",2387],["files",2361],["uk",2357],["us",2271],["pl",2262],["common",2205],["public",2076],["01",2016],["na",1957],["v2",1954],["12",1914],["thumb",1895],["web",1853],["ui",1841],["default",1825],["main",1737],["false",1715],["2018",1697],["embed",1639],["player",1634],["dist",1599],["woff",1593],["global",1593],["json",1572],["11",1566],["600",1559],["app",1556],["styles",1533],["plugins",1526],["274",1512],["random",1505],["sites",1505],["imasdk",1501],["bridge3",1501],["news",1496],["width",1494],["thumbs",1485],["ttf",1470],["ajax",1463],["user",1454],["scripts",1446],["twitter",1440],["crop",1431],["new",1412]]),this.reset()}reset(){return this.action=Qe,this.anchor=0,this.badFilter=!1,this.error=void 0,this.modifyType=void 0,this.modifyValue=void 0,this.pattern="",this.party=Cr,this.optionUnitBits=0,this.optionValues.clear(),this.isPureHostname=!1,this.isGeneric=!1,this.isRegex=!1,this.strictParty=0,this.token="*",this.tokenHash=Qo,this.tokenBeg=0,this.typeBits=0,this.notTypeBits=0,this.methodBits=0,this.notMethodBits=0,this}start(){}finish(){}clone(){return new o(this)}normalizeRegexSource(t){try{return new RegExp(t).source}catch{}return""}processMethodOption(t){for(let e of t.split("|"))if(e.charCodeAt(0)===126){let n=ye.getMethod(e.slice(1))||0;if(n===0)continue;this.notMethodBits|=n}else{let n=ye.getMethod(e)||0;if(n===0)continue;this.methodBits|=n}this.methodBits&=~this.notMethodBits}processTypeOption(t,e){if(t!==-1){let n=this.tokenIdToNormalizedType.get(t);e?this.notTypeBits|=n:this.typeBits|=n;return}e?this.notTypeBits|=cg:this.typeBits|=cg}processPartyOption(t,e){e&&(t=!t),this.party|=t?Ao:Co}processHostnameList(t,e=[]){let n=0;for(let{hn:a,not:s,bad:i}of t){if(i)return"";e[n]=s?`~${a}`:a,n+=1}return e.length=n,n===1?e[0]:e.join("|")}processModifierOption(t,e){if(this.modifyType!==void 0)return!1;let n=this.modifierIdToNormalizedId.get(t);return n===void 0?!1:(this.modifyType=n,this.modifyValue=e||"",!0)}processCspOption(t){return this.modifyType=qn,this.modifyValue=t||"",this.optionUnitBits|=Un,!0}processOptionWithValue(t,e){switch(e){case bo:if(this.processCspOption(t.getNetOptionValue(e))===!1)return!1;break;case Ho:{let n=this.processHostnameList(t.getNetFilterDenyallowOptionIterator());if(n==="")return!1;this.optionValues.set("denyallow",n),this.optionUnitBits|=pg;break}case Ye:{let n=t.getNetFilterFromOptionIterator(),a=[],s=this.processHostnameList(n,a);if(s==="")return!1;this.optionValues.set("from",s),this.optionValues.set("fromList",a),this.optionUnitBits|=zu;break}case Dn:this.optionValues.set("ipaddress",t.getNetOptionValue(e)||""),this.optionUnitBits|=Iu;break;case Ha:this.processMethodOption(t.getNetOptionValue(e)),this.optionUnitBits|=Dx;break;case wo:case Ee:case So:case yo:case ko:case vo:if(this.processModifierOption(e,t.getNetOptionValue(e))===!1)return!1;this.optionUnitBits|=Un;break;case Wa:this.optionValues.set("reason",t.getNetOptionValue(e)),this.optionUnitBits|=bg;break;case Ce:{let n=this.action===St?Ee:e;if(this.processModifierOption(n,t.getNetOptionValue(e))===!1)return!1;this.optionUnitBits|=Un;break}case qa:{this.optionValues.set("requestheader",t.getNetOptionValue(e)||""),this.optionUnitBits|=Ru;break}case Rn:{this.optionValues.set("responseheader",t.getNetOptionValue(e)||""),this.optionUnitBits|=Ru;break}case $o:{let n=t.getNetFilterToOptionIterator(),a=[],s=this.processHostnameList(n,a);if(s==="")return!1;this.optionValues.set("to",s),this.optionValues.set("toList",a),this.optionUnitBits|=dg;break}case Go:{let n=t.getNetFilterTopOptionIterator(),a=[],s=this.processHostnameList(n,a);if(s==="")return!1;this.optionValues.set("top",s),this.optionValues.set("topList",a),this.optionUnitBits|=mg;break}default:break}return!0}process(t){if(this.reset(),t.hasError())return this.FILTER_INVALID;t.isException()&&(this.action=St),t.isLeftHnAnchored()?this.anchor|=4:t.isLeftAnchored()&&(this.anchor|=2),t.isRightAnchored()&&(this.anchor|=1),this.pattern=t.getNetPattern(),t.isHostnamePattern()?this.isPureHostname=!0:t.isGenericPattern()?this.isGeneric=!0:t.isRegexPattern()&&(this.isRegex=!0);for(let e of t.getNodeTypes())switch(e){case _a:this.processPartyOption(!0,t.isNegatedOption(e));break;case za:this.strictParty=this.strictParty===-1?0:1,this.optionUnitBits|=fg;break;case On:this.processPartyOption(!1,t.isNegatedOption(e));break;case Ra:this.strictParty=this.strictParty===1?0:-1,this.optionUnitBits|=fg;break;case lr:this.processTypeOption(-1);break;case ur:this.badFilter=!0;break;case _n:case zn:case Uo:case Ma:case Wo:case Fa:case qo:case Ba:case In:case Pn:case Yo:case Mn:case $a:case Fn:case Ga:case Ua:case Ya:case Vo:case Bn:case Va:case Ka:this.processTypeOption(e,t.isNegatedOption(e));break;case bo:case Ho:case Ye:case Dn:case Ha:case wo:case Wa:case Ce:case Ee:case So:case yo:case qa:case Rn:case $o:case Go:case ko:case vo:if(this.processOptionWithValue(t,e)===!1)return this.FILTER_INVALID;break;case Ia:{let n=t.isNegatedOption(e);this.processTypeOption(Vo,n),this.processTypeOption(qo,n);break}case Pa:{let n=this.action===St?Ee:Ce;if(this.processModifierOption(n,"empty")===!1)return this.FILTER_INVALID;this.optionUnitBits|=Un;break}case hr:this.optionUnitBits|=gg,this.action=ln;break;case dr:this.optionValues.set("match-case",!0);break;case Da:{let n=this.action===St?Ee:Ce;if(this.processModifierOption(n,"noopmp4-1s")===!1)return this.FILTER_INVALID;this.processTypeOption(Yo,!1),this.optionUnitBits|=Un;break}default:break}return this.party===dx&&(this.party=Cr),this.notTypeBits!==0&&((this.typeBits&&Xo)===Xo?this.typeBits&=~this.notTypeBits|Xo:this.typeBits&=~this.notTypeBits,this.optionUnitBits|=Px),(this.modifyType===qn||this.modifyType===bs)&&this.typeBits===0&&(this.processTypeOption(Uo,!1),this.processTypeOption(Wo,!1)),this.typeBits&lg&&(this.typeBits&=~lg,this.typeBits===0)?this.FILTER_UNSUPPORTED:this.isPureHostname&&t.hasOptions()===!1?(this.anchor|=4,this.FILTER_OK):this.isRegex?this.FILTER_OK:this.pattern.length>1024?this.FILTER_UNSUPPORTED:this.FILTER_OK}makeToken(){if(this.pattern==="*")return this.modifyType!==gs?void 0:this.extractTokenFromQuerypruneValue();if(this.isRegex)return this.extractTokenFromRegex(this.pattern);this.extractTokenFromPattern(this.pattern)}extractTokenFromPattern(t){this.reTokens.lastIndex=0;let e=null,n=2147483647;for(;;){let a=this.reTokens.exec(t);if(a===null)break;let s=a[0],i=s.length>1?this.badTokens.get(s)||0:1;if(!(i>=n)&&!(a.index>0&&t.charCodeAt(a.index-1)===42)){if(s.length<Du){let r=this.reTokens.lastIndex;if(r<t.length&&t.charCodeAt(r)===42)continue}if(e=a,i===0)break;n=i}}e!==null&&(this.token=e[0],this.tokenHash=ne.tokenHashFromString(this.token),this.tokenBeg=e.index)}extractTokenFromRegex(t){t=Eu(t),this.reTokens.lastIndex=0;let e,n=2147483647;for(;;){let a=this.reTokens.exec(t);if(a===null)break;let{0:s,index:i}=a;if(i===0||t.charAt(i-1)==="")continue;let{lastIndex:r}=this.reTokens;if(s.length<Du&&(r===t.length||t.charAt(r)===""))continue;let c=s.length>1?this.badTokens.get(s)||0:1;if(c<n){if(e=s,c===0)break;n=c}}e!==void 0&&(this.token=e.toLowerCase(),this.tokenHash=ne.tokenHashFromString(this.token))}extractTokenFromQuerypruneValue(){let t=this.modifyValue;if(t==="*"||t.charCodeAt(0)===126)return;let e=/^\/(.+)\/i?$/.exec(t);if(e!==null)return this.extractTokenFromRegex(e[1].replace(/(\{\d*)\\,/,"$1,"));if(t.startsWith("|"))return this.extractTokenFromRegex("\\b"+t.slice(1));this.extractTokenFromPattern(t.toLowerCase())}hasNoOptionUnits(){return this.optionUnitBits===0}isJustOrigin(){return this.optionUnitBits!==zu||this.isRegex||/[/~]/.test(this.optionValues.get("from"))?!1:this.pattern==="*"?!0:this.anchor!==2?!1:!!/^(?:http[s*]?:(?:\/\/)?)$/.test(this.pattern)}domainIsEntity(t){let e=t.length;return e>2&&t.charCodeAt(e-1)===42&&t.charCodeAt(e-2)===46}compile(t,e){let n=this.process(t);if(n===this.FILTER_INVALID)return!1;if(n===this.FILTER_UNSUPPORTED){let a=e.properties.get("name")||"?";return this.error=`Invalid network filter in ${a}: ${t.raw}`,!1}if(e.select(this.badFilter?"NETWORK_FILTERS:BAD":"NETWORK_FILTERS:GOOD"),this.modifyType===ps&&(this.modifyType=fs,t.options.toDNR!==!0)){let a=this.clone();a.modifyType=void 0,a.optionUnitBits&=~Un,a.compileToFilter(e)}return this.compileToFilter(e),!0}compileToFilter(t){if(this.isPureHostname&&this.hasNoOptionUnits()){this.tokenHash=Vt,this.compileToAtomicFilter(this.pattern,t);return}if(this.makeToken(),this.isJustOrigin()){this.pattern==="*"||this.pattern.startsWith("http*")?this.tokenHash=Le:this.pattern.startsWith("https")?this.tokenHash=Ne:this.tokenHash=Oe;for(let s of this.optionValues.get("fromList"))this.compileToAtomicFilter(s,t);return}let e=[],n=this.compilePattern(e);(this.anchor&4)!==0?this.isPureHostname?e.push(Rr.compile()):e.push(xs.compile()):(this.anchor&2)!==0&&e.push(Ir.compile()),(this.anchor&1)!==0&&e.push(Pr.compile()),(this.methodBits!==0||this.notMethodBits!==0)&&e.push(Mr.compile(this)),this.notTypeBits!==0&&e.push(Fr.compile(this)),this.strictParty!==0&&e.push(Qr.compile(this)),(this.optionUnitBits&zu)!==0&&Cg(this.optionValues.get("fromList"),e.length!==0&&n.isSlow===!0,e),(this.optionUnitBits&dg)!==0&&zx(this.optionValues.get("toList"),e.length!==0&&n.isSlow===!0,e),(this.optionUnitBits&mg)!==0&&Ix(this.optionValues.get("topList"),e.length!==0&&n.isSlow===!0,e),(this.optionUnitBits&pg)!==0&&e.push(Xr.compile(this)),(this.optionUnitBits&Iu)!==0&&e.push(nc.compile(this)),(this.optionUnitBits&Ru)!==0&&(this.optionValues.has("requestheader")&&e.push(oc.compile(this)),this.optionValues.has("responseheader")&&e.push(ec.compile(this)),this.action|=Xe),(this.optionUnitBits&bg)!==0&&e.push(ac.compile(this)),(this.optionUnitBits&gg)!==0&&e.push(Or.compile()),this.modifyType!==void 0&&(e.unshift(Zr.compile(this)),this.action=this.action&~sc|kg.get(this.modifyType));let a=e.length===1?e[0]:Xn.compile(e);if(this.compileToAtomicFilter(a,t),(this.optionUnitBits&Iu)!==0){if((this.action&Xe)!==0)return;this.action|=Xe,this.compileToAtomicFilter(a,t)}}compilePattern(t){if(this.isRegex)return t.push(Vn.compile(this)),Vn;if(this.pattern==="*")return t.push(Ss.compile()),Ss;if(this.tokenHash===Qo)return t.push(jo.compile(this)),jo;if(this.pattern.includes("*")===!1){let e=this.pattern.indexOf("^");if(e===-1)return t.push(ze.compile(this)),ze;if(e===this.pattern.length-1)return this.pattern=this.pattern.slice(0,-1),t.push(ze.compile(this)),t.push(Dr.compile()),ze}return t.push(jo.compile(this)),jo}compileToAtomicFilter(t,e){let n=this.action|this.party,{typeBits:a}=this;if(a===0){e.push([n,this.tokenHash,t]);return}if((a&Xo)===Xo&&(e.push([n,this.tokenHash,t]),a&=~Xo,a===0))return;let s=1;do a&1&&e.push([n|s<<rt,this.tokenHash,t]),s+=1,a>>>=1;while(a!==0)}},zu=1,dg=2,mg=4,pg=8,Ru=16,fg=32,Un=64,Px=128,gg=256,Dx=512,Iu=1024,bg=2048;Qn.prototype.FILTER_OK=0;Qn.prototype.FILTER_INVALID=1;Qn.prototype.FILTER_UNSUPPORTED=2;var gt=function(){this.compilerVersion="10",this.selfieVersion="10",this.MAX_TOKEN_LENGTH=Du,this.optimizeTaskId=void 0,this.bitsToBucket=new Map,this.goodFilters=new Set,this.badFilters=new Set,this.unitsToOptimize=[],this.reset()};gt.prototype.prime=function(){ve.reset(Ar.getItem("SNFE.origHNTrieContainer.trieDetails")),oe.reset(Ar.getItem("SNFE.destHNTrieContainer.trieDetails"))};gt.prototype.reset=function(){this.processedFilterCount=0,this.acceptedCount=0,this.discardedCount=0,this.goodFilters.clear(),this.badFilters.clear(),this.unitsToOptimize.length=0,this.bitsToBucket.clear(),ne.resetKnownTokens(),yx(),Sx(),ve.reset(),oe.reset(),nt.reset(),ks.clear(),this.optimizeTaskId!==void 0&&(Tu(this.optimizeTaskId),this.optimizeTaskId=void 0),this.notReady=!1,this.$catBits=0,this.$tokenHash=0,this.$filterUnit=0};gt.prototype.freeze=function(){let o=Ko.unserialize;for(let t of this.goodFilters){if(this.badFilters.has(t)){this.discardedCount+=1;continue}let e=o(t),n=e[0],a=this.bitsToBucket.get(n)||new Map;a.size===0&&this.bitsToBucket.set(n,a);let s=e[1],i=e[2],r=a.get(s)||0;if(s===Vt){r===0&&(r=rn.create(),a.set(Vt,r),this.unitsToOptimize.push({bits:n,tokenHash:s})),rn.add(r,i);continue}if(s===Le){r===0&&(r=cn.create(),a.set(Le,r)),cn.add(r,i);continue}if(s===Ne){r===0&&(r=Is.create(),a.set(Ne,r)),Is.add(r,i);continue}if(s===Oe){r===0&&(r=Ps.create(),a.set(Oe,r)),Ps.add(r,i);continue}ne.addKnownToken(s),this.addFilterUnit(n,s,Nr(i)),(n&sc)===ln&&this.addFilterUnit(n&~Zo,s,Nr(i))}this.badFilters.clear(),this.goodFilters.clear(),ks.clear(),this.notReady=!1,this.optimizeTaskId===void 0&&(this.optimizeTaskId=ju(()=>{this.optimizeTaskId=void 0,this.optimize(30)},2e3))};gt.prototype.dnrFromCompiled=function(o,t,...e){if(o==="begin"){Object.assign(t,{good:new Set,bad:new Set(t.bad),invalid:new Set,filterCount:0,acceptedFilterCount:0,rejectedFilterCount:0});return}if(o==="add"){let f=e[0];for(f.select("NETWORK_FILTERS:GOOD");f.next();)t.filterCount+=1,t.good.has(f.line)===!1&&t.good.add(f.line);for(f.select("NETWORK_FILTERS:BAD");f.next();)t.bad.add(f.line);return}if(o!=="end")return;let{good:n,bad:a}=t,s=Ko.unserialize,i=new Map;for(let f of n){if(a.has(f)){t.rejectedFilterCount+=1;continue}t.acceptedFilterCount+=1;let k=s(f),w=k[0],x=k[1],T=k[2];i.has(w)===!1&&i.set(w,new Map);let E=i.get(w);switch(x){case Vt:{E.has(Vt)===!1&&E.set(Vt,[{condition:{requestDomains:[]}}]),E.get(Vt)[0].condition.requestDomains.push(T);break}case Le:{E.has(Le)===!1&&E.set(Le,[{condition:{initiatorDomains:[]}}]),E.get(Le)[0].condition.initiatorDomains.push(T);break}case Ne:{E.has(Ne)===!1&&E.set(Ne,[{condition:{urlFilter:"|https://",initiatorDomains:[]}}]),E.get(Ne)[0].condition.initiatorDomains.push(T);break}case Oe:{E.has(Oe)===!1&&E.set(Oe,[{condition:{urlFilter:"|http://",initiatorDomains:[]}}]),E.get(Oe)[0].condition.initiatorDomains.push(T);break}default:{E.has(ds)===!1&&E.set(ds,[]);let D={};Ag(T,D),E.get(ds).push(D);break}}}let r=new Map([[Qe,{type:"block",priority:10}],[St,{type:"allow",priority:30}],[Qe|Zo,{type:"block",priority:10}],[Er,{type:"redirect",priority:11}],[Vu,{type:"removeparam",priority:1}],[Ku,{type:"csp",priority:1}],[Ju,{type:"permissions",priority:1}],[Xu,{type:"uritransform",priority:1}],[Xe,{type:"block",priority:10}],[Xe|St,{type:"allow",priority:30}],[Xe|Zo,{type:"allow",priority:10}],[Zu,{type:"urlskip",priority:1}]]),c=new Map([[Cr,""],[Ao,"firstParty"],[Co,"thirdParty"]]),l=new Set(["no_type","stylesheet","image","object","script","xmlhttprequest","sub_frame","main_frame","font","media","websocket","ping","other","popup"]),u=[],d=new Set;for(let[f,k]of r)for(let[w,x]of c)for(let T in Gt){if(l.has(T)===!1)continue;let E=Gt[T],D=f|w|E,$=i.get(D);if($!==void 0)for(let G of $.values())for(let C of G){C.action=C.action||{},C.action.type=k.type,k.priority!==0&&(C.priority=(C.priority||0)+k.priority),x!==""&&(C.condition=C.condition||{},C.condition.domainType=x),T!=="no_type"&&(C.condition=C.condition||{},C.condition.resourceTypes=[T]);let N=JSON.stringify(C);d.has(N)||(d.add(N),u.push(C))}}d.clear();for(let f of u)f.__important===!0&&(f.priority??=0,f.priority+=30);let h=[],m=[];{let f=i.get(St|Gt.generichide);if(f)for(let k of f.values())for(let w of k)w.condition!==void 0&&(w.condition.initiatorDomains?h.push(...w.condition.initiatorDomains):w.condition.requestDomains&&h.push(...w.condition.requestDomains),w.condition.excludedInitiatorDomains?m.push(...w.condition.excludedInitiatorDomains):w.condition.excludedRequestDomains&&m.push(...w.condition.excludedRequestDomains))}{let f=i.get(ln|Gt.generichide);if(f)for(let k of f.values())for(let w of k)w.condition!==void 0&&(w.condition.initiatorDomains?m.push(...w.condition.initiatorDomains):w.condition.requestDomains&&m.push(...w.condition.requestDomains))}let p=f=>f.endsWith(".*")||f.startsWith("/");for(let f of u)if(f.condition!==void 0)for(let k of["Initiator","Request","Top"]){let w=`${k.toLowerCase()}Domains`;if(Array.isArray(f.condition[w])&&f.condition[w].some(T=>p(T))){let T=f.condition[w].filter(E=>p(E)===!1);T.length===0?ee(f,`Can't salvage rule with unsupported domain= option: ${f.condition[w].join("|")}`):(Lx(f,`Salvaged rule by ignoring ${f.condition[w].length-T.length} unsupported domain= option: ${f.condition[w].join("|")}`),f.condition[w]=T)}let x=`excluded${k}Domains`;if(Array.isArray(f.condition[x])&&f.condition[x].some(T=>p(T))){let T=f.condition[x].filter(E=>p(E)===!1);f.condition[x]=T.length!==0?T:void 0}}for(let f of u){if(f.__modifierType===void 0)continue;let k=!1;switch(f.__modifierType){case"csp":if(f.action.type="modifyHeaders",f.action.responseHeaders=[{header:"content-security-policy",operation:"append",value:f.__modifierValue}],f.__modifierAction!==St)break;f.action.type="allow",f.action.responseHeaders=void 0;break;case"permissions":if(f.action.type="modifyHeaders",f.action.responseHeaders=[{header:"permissions-policy",operation:"append",value:f.__modifierValue.split("|").join(", ")}],k=!0,f.__modifierAction!==St)break;f.action.type="allow",f.action.responseHeaders=void 0;break;case"redirect-rule":{let w=f.__modifierValue;if(w!==""){let T=/:(\d+)$/.exec(w);T!==null&&(f.priority+=Math.min(parseInt(T[1],10),8),w=w.slice(0,T.index))}let x=t.extensionPaths.get(w);if(f.__modifierValue!==""&&x===void 0&&ee(f,`Unpatchable redirect filter: ${f.__modifierValue}`),f.__modifierAction!==St){let T=x||w;f.action.type="redirect",f.action.redirect={extensionPath:T}}else f.action.type="block",f.priority+=10;break}case"removeparam":{f.action.type="redirect";let w=f.__modifierValue;w==="|"&&(w=""),w!==""?(f.action.redirect={transform:{queryTransform:{removeParams:[w]}}},/^~?\/.+\/$/.test(w)&&ee(f,`Unsupported regex-based removeParam: ${w}`)):f.action.redirect={transform:{query:""}},f.condition||={};let{condition:x}=f;x.resourceTypes===void 0&&x.excludedResourceTypes===void 0&&(x.resourceTypes=["image","main_frame","sub_frame","xmlhttprequest"]);let{urlFilter:T}=x;if(T===void 0?x.regexFilter===void 0&&w!==""&&(x.urlFilter=`^${w}=`):T.startsWith("||")&&T.toLowerCase().includes(w.toLowerCase())===!1&&(x.urlFilter=`${x.urlFilter}*^${w}=`),f.__modifierAction!==St)break;f.action.type="allow",f.action.redirect=void 0;break}case"uritransform":{let w=Ja(f.__modifierValue);if(w.re!==void 0){ee(f,`Incompatible with DNR: uritransform=${f.__modifierValue}`);break}if(f.condition.regexFilter===void 0){ee(f,`Incompatible with DNR (need regexFilter): uritransform=${f.__modifierValue}`);break}f.action.type="redirect",f.action.redirect={regexSubstitution:w.replacement.replace(/\$(\d+)/g,"\\$1")};break}case"urlskip":{let w=f.condition?.urlFilter;if(w===void 0)break;let x=0;w.startsWith("||")?(x|=4,w=w.slice(2)):w.startsWith("|")&&(x|=2,w=w.slice(1)),w.endsWith("|")&&(x|=1,w=w.slice(0,-1)),f.condition.urlFilter=void 0,f.condition.regexFilter=Yt(w,x);break}default:ee(f,`Unsupported modifier ${f.__modifierType}`);break}if(k){let w=f.condition.initiatorDomains;Array.isArray(w)&&w.length!==0&&(f.condition.requestDomains||=[],f.condition.requestDomains.push(...w),f.condition.initiatorDomains=void 0);let x=f.condition.excludedInitiatorDomains;Array.isArray(x)&&x.length!==0&&(f.condition.excludedRequestDomains||=[],f.condition.excludedRequestDomains.push(...x),f.condition.excludedInitiatorDomains=void 0)}}for(let f of u)f.priority>1||(f.priority=void 0);return{ruleset:u,filterCount:t.filterCount,acceptedFilterCount:t.acceptedFilterCount,rejectedFilterCount:t.rejectedFilterCount,generichideExclusions:Array.from(new Set(h)),generichideInclusions:Array.from(new Set(m))}};gt.prototype.addFilterUnit=function(o,t,e){let n=this.bitsToBucket.get(o)||new Map;n.size===0&&this.bitsToBucket.set(o,n);let a=n.get(t)||0;if(a===0){n.set(t,e);return}if(v[a+0]===he.fid){he.unshift(a,e);return}let s=he.create();he.unshift(s,a),he.unshift(s,e),n.set(t,s),this.unitsToOptimize.push({bits:o,tokenHash:t})};gt.prototype.optimize=function(o=0){this.optimizeTaskId!==void 0&&(Tu(this.optimizeTaskId),this.optimizeTaskId=void 0);let t=n=>{this.optimizeTaskId=ju(()=>{this.optimizeTaskId=void 0,this.optimize(n)},1e3)},e=Date.now();for(;this.unitsToOptimize.length!==0;){let{bits:n,tokenHash:a}=this.unitsToOptimize.pop(),s=this.bitsToBucket.get(n),i=s.get(a);switch(To(i)){case rn:rn.optimize(i);break;case he:{let c=a===Qo||(n&mx)!==0?2:1,l=he.optimize(i,c);l!==0&&s.set(a,l);break}default:break}if(o>0&&Date.now()-e>40)return t(o-1)}ks.clear(),Ar.setItem("SNFE.destHNTrieContainer.trieDetails",oe.optimize()),wx()};gt.prototype.toSelfie=function(){return this.optimize(0),nt.optimize(),Ar.setItem("SNFE.origHNTrieContainer.trieDetails",ve.optimize()),{version:this.selfieVersion,processedFilterCount:this.processedFilterCount,acceptedCount:this.acceptedCount,discardedCount:this.discardedCount,bitsToBucket:this.bitsToBucket,urlTokenizer:ne.toSelfie(),destHNTrieContainer:oe.toSelfie(),origHNTrieContainer:ve.toSelfie(),bidiTrie:nt.toSelfie(),filterData:kx(),filterRefs:xx()}};gt.prototype.serialize=function(){return this.toSelfie()};gt.prototype.fromSelfie=function(o){return typeof o!="object"||o===null?void 0:(this.reset(),this.notReady=!0,[oe.fromSelfie(o.destHNTrieContainer),ve.fromSelfie(o.origHNTrieContainer),nt.fromSelfie(o.bidiTrie),vx(o.filterData),jx(o.filterRefs)].slice(1).every(e=>e===!0)===!1||o.version!==this.selfieVersion?!1:(this.processedFilterCount=o.processedFilterCount,this.acceptedCount=o.acceptedCount,this.discardedCount=o.discardedCount,this.bitsToBucket=o.bitsToBucket,ne.fromSelfie(o.urlTokenizer),this.notReady=!1,!0))};gt.prototype.unserialize=function(o){return this.fromSelfie(o)};gt.prototype.createCompiler=function(){return new Qn};gt.prototype.fromCompiled=function(o){for(o.select("NETWORK_FILTERS:GOOD");o.next();)this.acceptedCount+=1,this.goodFilters.has(o.line)?this.discardedCount+=1:this.goodFilters.add(o.line);for(o.select("NETWORK_FILTERS:BAD");o.next();)this.badFilters.add(o.line)};gt.prototype.matchAndFetchModifiers=function(o,t){if(this.notReady)return;let e=Gt[o.type]||ms;ah(o,e);let n=px.get(t),a=kg.get(n),s=o.is3rdPartyToDoc()?Co:Ao,i=a,r=a|e,c=a|s,l=a|e|s,u=this.bitsToBucket.get(i),d=e!==0?this.bitsToBucket.get(r):void 0,h=s!==0?this.bitsToBucket.get(c):void 0,m=e!==0&&s!==0?this.bitsToBucket.get(l):void 0;if(u===void 0&&d===void 0&&h===void 0&&m===void 0)return;let p=[],f={type:n||0,bits:0,th:0,iunit:0,results:p},k=ne.getTokens(),w=0,x=0,T=0;for(;x=k[w],x!==Qu;)f.th=x,ea=k[w+1],u!==void 0&&(T=u.get(x)||0)!==0&&(f.bits=i,f.iunit=T,Wn(T,f)),d!==void 0&&(T=d.get(x)||0)!==0&&(f.bits=r,f.iunit=T,Wn(T,f)),h!==void 0&&(T=h.get(x)||0)!==0&&(f.bits=c,f.iunit=T,Wn(T,f)),m!==void 0&&(T=m.get(x)||0)!==0&&(f.bits=l,f.iunit=T,Wn(T,f)),w+=2;if(p.length===0)return;if(p.length===1){let C=p[0];return(C.bits&St)!==0?void 0:[C]}let E=new Map,D=new Map,$=new Map;for(let C of p){let N=C.bits&sc,P=C.value;N===ln?E.set(P,C):N===Qe?D.set(P,C):$.set(P,C)}if(E.size===0&&D.size===0)return;if(E.size!==0)for(let C of E.keys())D.delete(C),$.delete(C);if($.size!==0)if($.has("")===!1)for(let C of $.keys())D.has(C)?D.delete(C):$.delete(C);else if(D.size!==0){if(D.clear(),$.size!==1){let C=$.get("");$.clear(),$.set("",C)}}else $.clear();if(D.size===0&&E.size===0&&$.size===0)return;let G=Array.from(D.values());return E.size!==0&&G.push(...E.values()),$.size!==0&&G.push(...$.values()),G};gt.prototype.realmMatchString=function(o,t,e){if(this.notReady)return!1;let n=t&2147483648;t&=2147483647;let a=o,s=o|t,i=o|e,r=o|t|e,c=n===0?this.bitsToBucket.get(a):void 0,l=n!==0||t!==0?this.bitsToBucket.get(s):void 0,u=n===0&&e!==0?this.bitsToBucket.get(i):void 0,d=(n!==0||t!==0)&&e!==0?this.bitsToBucket.get(r):void 0;if(c===void 0&&l===void 0&&u===void 0&&d===void 0)return!1;let h=0,m=0,p=Vt;if(c!==void 0&&(m=c.get(Vt)||0)!==0&&te(m)===!0)h=a;else if(l!==void 0&&(m=l.get(Vt)||0)!==0&&te(m)===!0)h=s;else if(u!==void 0&&(m=u.get(Vt)||0)!==0&&te(m)===!0)h=i;else if(d!==void 0&&(m=d.get(Vt)||0)!==0&&te(m)===!0)h=r;else{let f=ne.getTokens(),k=0;for(;;){if(p=f[k],p===Qu)return!1;if(ea=f[k+1],c!==void 0&&(m=c.get(p)||0)!==0&&te(m)===!0){h=a;break}if(l!==void 0&&(m=l.get(p)||0)!==0&&te(m)===!0){h=s;break}if(u!==void 0&&(m=u.get(p)||0)!==0&&te(m)===!0){h=i;break}if(d!==void 0&&(m=d.get(p)||0)!==0&&te(m)===!0){h=r;break}k+=2}}return this.$catBits=h,this.$tokenHash=p,this.$filterUnit=m,!0};gt.prototype.matchRequest=function(o,t=0){let e=Gt[o.type];if(t===0&&(e===void 0?e=ms:(e===0||e>ms)&&(t|=1)),(t&1)!==0){if(e===void 0)return 0;e|=2147483648}let n=o.is3rdPartyToDoc()?Co:Ao;ah(o,e),this.$filterUnit=0;let a=this.realmMatchString(Qe,e,n);if(a||(t&2)!==0){if(Hs)return 1;if(this.realmMatchString(St,e,n))return this.realmMatchString(ln,e,n)?1:2;if(a)return 1}return 0};gt.prototype.matchHeaders=function(o,...t){let e=Gt[o.type]||ms,n=o.is3rdPartyToDoc()?Co:Ao;ah(o,e),$u.init(...t),this.$filterUnit=0;let a=0;return this.realmMatchString(Xe|Qe,e,n)&&(a=1),a!==0&&Hs!==!0&&((this.realmMatchString(Xe|St,e,n)||this.realmMatchString(St,e,n))&&(a=2),a===2&&this.realmMatchString(Xe|ln,e,n)&&(a=1)),$u.reset(),a};gt.prototype.redirectRequest=function(o,t){let e=this.matchAndFetchModifiers(t,"redirect-rule");if(e===void 0)return;let n=e.length-1;n!==0&&e.sort((i,r)=>Mx(o,i,r));let a=e[n];if((a.bits&St)!==0)return e;let{token:s}=Yu(a);if(t.redirectURL=o.tokenToURL(t,s),t.redirectURL!==void 0)return e};function Yu(o){return o.cache===null&&(o.cache=cu(o.value)),o.cache}function Mx(o,t,e){let{token:n,priority:a,bits:s}=Yu(t);if(o.hasToken(n)===!1)return-1;let{token:i,priority:r,bits:c}=Yu(e);if(o.hasToken(i)===!1)return 1;if(s!==c){if((s&Zo)!==0)return 1;if((c&Zo)!==0||(s&St)!==0)return-1;if((c&St)!==0)return 1}return a-r}gt.prototype.transformURL=function(o,t=[]){let e=this.matchAndFetchModifiers(o,"uritransform");if(e===void 0)return;let n=new URL(o.url);for(let a of e){if((a.bits&St)!==0){t.push(a);continue}a.cache===null&&(a.cache=Ja(a.value));let s=a.cache;if(s===void 0)continue;let{re:i}=s,r=n.href;if(i===void 0){let l=a.logData();if(l===void 0)continue;try{i=new RegExp(l.regex,s.flags)}catch{continue}}if(i.test(r)!==!0)continue;let c=r.replace(i,s.replacement);try{new URL(c)}catch{continue}if(c!==r){n.href=c,t.push(a);break}}if(t.length!==0)return n.href!==o.url&&(o.redirectURL=n.href),t};gt.prototype.urlSkip=function(o,t,e=[]){if(o.redirectURL!==void 0)return;let n=this.matchAndFetchModifiers(o,"urlskip");if(n!==void 0){for(let a of n){if((a.bits&St)!==0){e.push(a);continue}let s=o.url,i=a.value,r=i.includes(" ")&&i.split(/ +/)||[i],c=ke(s,t,r,a);if(c!==void 0&&c!==s){o.redirectURL=c,e.push(a);break}}if(e.length!==0)return e}};gt.prototype.filterQuery=function(o,t=[]){if(o.redirectURL!==void 0)return;let e=this.matchAndFetchModifiers(o,"removeparam");if(e===void 0)return;let n=o.url,a=n.indexOf("?");if(a===-1)return;let s=n.indexOf("#",a+1);s===-1&&(s=n.length);let i=[],r=n.slice(a+1,s);for(let l=0;l<r.length;){let u=r.indexOf("&",l);u===-1&&(u=r.length);let d=r.slice(l,u);l=u+1,u=d.indexOf("="),u!==-1?i.push(d.slice(0,u),d.slice(u+1)):i.push(d,"")}let c=i.length;for(let l of e){if(i.length===0)break;let u=(l.bits&St)!==0;if(u&&l.value===""){t.push(l);break}let{all:d,bad:h,name:m,not:p,re:f}=Fx(l);if(h)continue;if(d){u===!1&&(i.length=0),t.push(l);break}let k=!1,w=!1,x=i.length;for(;x>0;){if(x-=2,m!==void 0)w=i[x]===m;else if(f!==void 0){let T=i[x+0],D=i[x+1];try{D=decodeURIComponent(D)}catch{}w=f.test(`${T}=${D}`)}w!==p&&(u===!1&&i.splice(x,2),k=!0)}k&&t.push(l)}if(t.length!==0){if(i.length!==c){if(o.redirectURL=n.slice(0,a),i.length!==0){let l=[];for(let u=0;u<i.length;u+=2){let d=i[u+0],h=i[u+1];l.push(h!==""?`${d}=${h}`:d)}o.redirectURL+="?"+l.join("&")}s!==n.length&&(o.redirectURL+=n.slice(s))}return t}};function Fx(o){return o.cache===null&&(o.cache=Rf(o.value)),o.cache}gt.prototype.hasQuery=function(o){return ne.setURL(o.url),ne.hasQuery()};gt.prototype.toLogData=function(){if(this.$filterUnit!==0)return new tn(this.$catBits,this.$tokenHash,this.$filterUnit)};gt.prototype.isBlockImportant=function(){return this.$filterUnit!==0&&Hs};gt.prototype.getFilterCount=function(){return this.acceptedCount-this.discardedCount};gt.prototype.enableWASM=function(o,t){return Promise.all([nt.enableWASM(o,t),ve.enableWASM(o,t),oe.enableWASM(o,t)]).then(e=>e.every(n=>n===!0))};gt.prototype.test=function(o){let{url:t,type:e,from:n,redirectEngine:a}=o;if(t===void 0)return;let s=new ye;s.setURL(t),s.setType(e||""),s.setDocOriginFromURL(n||"");let i=this.matchRequest(s),r=[`url: ${t}`];if(e&&r.push(`type: ${e}`),n&&r.push(`context: ${n}`),i!==0){let l=this.toLogData();i===1?r.push(`blocked: ${l.raw}`):i===2&&r.push(`unblocked: ${l.raw}`)}else r.push("not blocked");if(i!==1){let l=this.transformURL(s);if(l)for(let u of l)r.push(`modified: ${u.logData().raw}`);if(s.redirectURL!==void 0&&this.hasQuery(s)){let u=this.filterQuery(s,"removeparam");if(u)for(let d of u)r.push(`modified: ${d.logData().raw}`)}if(s.type==="main_frame"||s.type==="sub_frame"){let u=this.matchAndFetchModifiers(s,"csp");if(u)for(let h of u)r.push(`modified: ${h.logData().raw}`);let d=this.matchAndFetchModifiers(s,"permissions");if(d)for(let h of d)r.push(`modified: ${h.logData().raw}`)}}else if(a){let l=this.redirectRequest(a,s);if(l)for(let u of l)r.push(`modified: ${u.logData().raw}`)}let c=this.matchAndFetchModifiers(s,"urlskip");if(c)for(let l of c)r.push(`modified: ${l.logData().raw}`);return r.join(`
`)};gt.prototype.bucketHistogram=function(){let o=[];for(let[t,e]of this.bitsToBucket)for(let[n,a]of e){let s=ne.stringFromTokenHash(n),i=To(a),r=i.getCount!==void 0?i.getCount(a):1;o.push({bits:t.toString(16),token:s,count:r,f:i.name})}o.sort((t,e)=>e.count-t.count),console.info(o)};gt.prototype.dump=function(){let o=new Map([[Qo,"NO_TOKEN_HASH"],[Vt,"DOT_TOKEN_HASH"],[Le,"ANY_TOKEN_HASH"],[Ne,"ANY_HTTPS_TOKEN_HASH"],[Oe,"ANY_HTTP_TOKEN_HASH"],[ds,"EMPTY_TOKEN_HASH"]]),t=[],e=(l,u)=>{t.push(`${" ".repeat(l*2)}${u}`)},n=(l,u=0)=>{let d=To(l);a.set(d.name,(a.get(d.name)||0)+1);let h=Ex(l)||"";switch(e(u,h!==""?`${d.name}: ${h}`:d.name),d){case he:case Xn:case Rs:{d.forEach(l,m=>{n(m,u+1)});break}case Ms:{n(v[l+2],u+1),n(v[l+1],u+1);break}case Fs:{n(v[l+1],u+1);break}case Zn:{for(let m of nt.trieIterator(v[l+1])){e(u+1,m.pattern);let p=m.iextra;if(p!==1)for(;p!==0;)n(v[p+0],u+2),p=v[p+1]}break}default:break}},a=new Map,s=new Set,i=new Map([[Qe,"block"],[ln,"block-important"],[St,"unblock"],[Er,"redirect"],[Vu,"removeparam"],[Ku,"csp"],[Ju,"permissions"],[Xu,"uritransform"],[yg,"replace"],[Zu,"urlskip"]]),r=new Map([[Cr,"any-party"],[Ao,"1st-party"],[Co,"3rd-party"]]);for(let[l,u]of i){e(1,`+ realm: ${u}`);for(let[d,h]of r){e(2,`+ party: ${h}`);let m=new Set;for(let p in Gt){let f=Gt[p];if(m.has(f))continue;m.add(f);let k=l|d|f,w=this.bitsToBucket.get(k);if(w===void 0)continue;let x=w.size;e(3,`+ type: ${p} (${x})`);for(let[T,E]of w){s.add(T);let D=o.has(T)?o.get(T):`0x${T.toString(16)}`;e(4,`+ th: ${D}`),n(E,5)}}}}let c=ne.knownTokens.reduce((l,u)=>u!==0?l+1:l,0);return t.unshift(["Static Network Filtering Engine internals:",`  Distinct token hashes: ${s.size.toLocaleString("en")}`,`  Known-token sieve (Uint8Array): ${c.toLocaleString("en")} out of 65,536`,`  Filter data (Int32Array): ${_e.toLocaleString("en")}`,`  Filter refs (JS array): ${Yn.toLocaleString("en")}`,"  Origin trie container:",ve.dumpInfo().split(`
`).map(l=>`    ${l}`).join(`
`),"  Request trie container:",oe.dumpInfo().split(`
`).map(l=>`    ${l}`).join(`
`),"  Pattern trie container:",nt.dumpInfo().split(`
`).map(l=>`    ${l}`).join(`
`),"+ Filter class stats:",Array.from(a).sort((l,u)=>u[1]-l[1]).map(l=>`    ${l[0]}: ${l[1].toLocaleString("en")}`).join(`
`),"+ Filter tree:"].join(`
`)),t.join(`
`)};var Bx=new gt,Kt=Bx;var Gs=class{constructor(t){this.maxSize=t,this.array=[],this.map=new Map,this.resetTime=Date.now()}add(t,e){let n=this.map.has(t);this.map.set(t,e),!n&&(this.array.length===this.maxSize&&this.map.delete(this.array.pop()),this.array.unshift(t))}remove(t){this.map.delete(t)!==!1&&this.array.splice(this.array.indexOf(t),1)}lookup(t){let e=this.map.get(t);if(e===void 0)return;if(this.array[0]===t)return e;let n=this.array.indexOf(t);return this.array.copyWithin(1,0,n),this.array[0]=t,e}reset(){this.array=[],this.map.clear(),this.resetTime=Date.now()}};var Hx=o=>{if(typeof o!="string")return;let t=o.indexOf("://");if(t===-1)return;let e=o.indexOf("/",t+3);if(e!==-1)return o.slice(e)},$x=o=>{let t=o.charCodeAt(0)===47;if(t===!1){let n=o.indexOf("/");return{isRegex:t,hn:o.slice(0,n),pn:o.slice(n)}}let e=o.indexOf("\\/");return e!==-1?{isRegex:t,hn:`${o.slice(1,e)}$`,pn:`^${o.slice(e,-1)}`}:{isRegex:t,hn:o.slice(1,-1)}},Pe=class o{static VERSION=1;constructor(){this.size=0}#t=new Map;#e;#a=new Map;#s=new Map;#r=[""];#i=[null];#n=[0,0];#h=new Map;#u=new Map;#d=vAPI.defer.create(()=>{this.#u.clear()});store(t,e){this.size+=1;let n=this.#u.get(e);if(n===void 0&&(n=this.#r.length,this.#r.push(e),this.#u.set(e,n),this.#d.ongoing()===!1&&this.collectGarbage(!0)),t.includes("/"))return this.#f(t,n);let a=this.#t.get(t)??0;this.#t.set(t,this.#n.length),this.#n.push(n,a)}#f(t,e){let n=this.#a.get(t)??this.#i.length;if(n===this.#i.length){let{isRegex:i,hn:r,pn:c}=$x(t);this.#i.push({isRegex:i,hn:r,pn:c,iList:0}),this.#a.set(t,n);let l=i?"":r,u=this.#s.get(l)??0;this.#s.set(l,this.#n.length),this.#n.push(n,u)}let a=this.#i[n],s=a.iList;a.iList=this.#n.length,this.#n.push(e,s)}clear(){this.#t.clear(),this.#e=void 0,this.#a.clear(),this.#s.clear(),this.#r=[""],this.#i=[null],this.#n=[0,0],this.#h.clear(),this.#u.clear(),this.size=0}collectGarbage(t=!1){if(t)return this.#d.onidle(5e3,{timeout:5e3});this.#d.off(),this.#u.clear()}retrieveSpecifics(t,e){let n=e;if(n!=="")for(;;){let a=this.#t.get(n);a!==void 0&&this.#l(t,a);let s=n.indexOf(".");if(s===-1||(n=n.slice(s+1),n==="*"))break}}retrieveGenerics(t){let e=this.#t.get("");e&&this.#l(t,e),e=this.#t.get("*"),e&&this.#l(t,e)}retrieveSpecificsByRegex(t,e,n){let a=e;if(a==="")return;let s=Hx(n)??"";for(;;){this.#c(a,t,e,s);let i=a.indexOf(".");if(i===-1)break;a=a.slice(i+1)}this.#c("",t,e,s)}#c(t,e,n,a){let s=this.#s.get(t)??0;for(;s!==0;){let i=this.#n[s+0],r=this.#i[i];this.#o(r,n,a)&&this.#l(e,r.iList),s=this.#n[s+1]}}retrieveOne(t,e){let n=new Map,a=(r,c,l)=>{if(c!==void 0)for(;c!==0;c=this.#n[c+1]){let u=this.#r[this.#n[c+0]],d=u.charCodeAt(0)===45,h=u.slice(1),m=l.get(h)??{};if(m.initialized===void 0&&(m.initialized=!0,l.set(h,m)),d){m.excludeMatches??=[],m.excludeMatches.push(r);continue}m.matches??=[],!m.matches.includes("*")&&(r==="*"?m.matches=["*"]:m.matches.push(r))}},s=e.indexOf("."),i=s!==-1?e.length-s-1:0;for(s=0;;){let r=t.slice(s),c=this.#t.get(r);if(a(r,c,n),i&&r.length>i){let l=`${r.slice(0,-i)}*`,u=this.#t.get(l);a(l,u,n)}if(s=t.indexOf(".",s)+1,s===0)break}this.#t.has("*")&&a("*",this.#t.get("*"),n),this.#t.has("")&&a("*",this.#t.get(""),n);for(let[r,c]of this.#a)a(r,this.#i[c].iList,n);if(this.#e===void 0){this.#e=[];for(let[r,c]of this.#t)r.endsWith(">>")!==!1&&this.#e.push(r,c)}for(let r=0;r<this.#e.length;r+=2)a(this.#e[r+0],this.#e[r+1],n);return n}#o(t,e,n){return t.isRegex===!1?n.startsWith(t.pn):this.#m(t.hn,e)===!1?!1:t.pn===void 0?!0:this.#m(t.pn,n)}#m(t,e){let n=this.#h.get(t);return n===void 0&&this.#h.set(t,n=new RegExp(t)),n.test(e)}#l(t,e){if(e!==void 0)do{let n=this.#n[e+0];t.add(this.#r[n]),e=this.#n[e+1]}while(e!==0)}toSelfie(){return{VERSION:o.VERSION,hostnameToStringListMap:this.#t,matcherMap:this.#a,hostnameToMatcherListMap:this.#s,strSlots:this.#r,matcherSlots:this.#i,linkedLists:this.#n,size:this.size}}fromSelfie(t){if(!(typeof t!="object"||t===null)){if(t.VERSION!==o.VERSION)throw new TypeError("Bad selfie");this.#t=t.hostnameToStringListMap,this.#a=t.matcherMap,this.#s=t.hostnameToMatcherListMap,this.#r=t.strSlots,this.#i=t.matcherSlots,this.#n=t.linkedLists,this.size=t.size}}};var Jt={enabled:!1,writeOne(){}};var Gx={hiddenSettings:{allowGenericProceduralFilters:!1,filterAuthorMode:!1,debugIsolatedScriptlets:!1,debugMainScriptlets:!1},userSettings:{advancedUserEnabled:!1,ignoreGenericCosmeticFilters:!1,parseAllABPHideFilters:!0},systemSettings:{compiledMagic:"brick-1"},canFilterResponseData:!1,trustedSites:{getMatcher(){return{match(){return!1},data:new Map}}},filteringContext:{duplicate(){return this},fromTabId(){return this},setRealm(){return this},setType(){return this},setURL(){return this},setDocOriginFromURL(){return this},setFilter(){return this},toLogger(){}}},De=Gx;var Wt=class{constructor(){this.reset()}reset(){return this.cosmetic=new Set,this.cosmeticHashes=new Set,this.disableSurveyor=!1,this.net=new Map,this.accessId=Wt.accessId++,this}dispose(){this.cosmetic=this.cosmeticHashes=this.net=null,Wt.junkyard.length<25&&Wt.junkyard.push(this)}addCosmetic(o){let t=o.selectors.join(`,
`);t.length!==0&&this.cosmetic.add(t);for(let e of o.hashes)this.cosmeticHashes.add(e)}addNet(o){if(typeof o=="string"?this.net.set(o,this.accessId):this.net.set(o.join(`,
`),this.accessId),this.net.size<Wt.netHighWaterMark)return;let t=Array.from(this.net).sort((e,n)=>n[1]-e[1]).slice(Wt.netLowWaterMark).map(e=>e[0]);for(let e of t)this.net.delete(e)}addNetOne(o,t){this.net.set(o,t)}add(o){this.accessId=Wt.accessId++,o.type==="cosmetic"?this.addCosmetic(o):this.addNet(o.selectors)}remove(o){this.accessId=Wt.accessId++,(o===void 0||o==="cosmetic")&&this.cosmetic.clear(),(o===void 0||o==="net")&&this.net.clear()}retrieveToArray(o,t){for(let e of o)t.push(e)}retrieveToSet(o,t){for(let e of o)t.add(e)}retrieveNet(o){return this.accessId=Wt.accessId++,this.net.size===0?!1:(this.retrieveToArray(this.net.keys(),o),!0)}retrieveCosmetic(o,t){return this.accessId=Wt.accessId++,this.cosmetic.size===0?!1:(this.retrieveToSet(this.cosmetic,o),this.retrieveToArray(this.cosmeticHashes,t),!0)}static factory(){let o=Wt.junkyard.pop();return o?o.reset():new Wt}};Wt.accessId=1;Wt.netLowWaterMark=20;Wt.netHighWaterMark=30;Wt.junkyard=[];var Ux=(o,t)=>{let e=t.length,n=e+7>>>3,a=(o<<5)+o^e;for(let s=0;s<e;s+=n)a=(a<<5)+a^t.charCodeAt(s);return a&16777215},Eg=o=>{let t=Wx.exec(o);if(t!==null)return t[0];let e="";if(t=qx.exec(o),t!==null)e=t[0];else{if(t=Yx.exec(o),t===null)return;e=t[1]||t[2]}if(o.includes(","))return;if(e.includes("\\")===!1)return e;if(t=Vx.exec(o),t===null)return;e="";let n=t[0],a=0;for(rh.lastIndex=0;;){if(t=rh.exec(n),t===null)return e+n.slice(a);e+=n.slice(a,t.index),a=rh.lastIndex,t[1].length===1?e+=t[1]:e+=String.fromCharCode(parseInt(t[1],16))}},Wx=/^[#.][\w-]+$/,qx=/^[#.][\w\\-]+/,Yx=/^[^#.[(]+([#.][\w-]+)|([#.][\w-]+)$/,Vx=/^[#.](?:\\[0-9A-Fa-f]+ |\\.|\w|-)+/,rh=/\\([0-9A-Fa-f]+ |.)/g,_t=function(){this.reSimpleHighGeneric=/^(?:[a-z]*\[[^\]]+\]|\S+)$/,this.selectorCache=new Map,this.selectorCachePruneDelay=10,this.selectorCacheCountMin=40,this.selectorCacheCountMax=50,this.selectorCacheTimer=vAPI.defer.create(()=>{this.pruneSelectorCacheAsync()}),this.specificFilters=new Pe,this.lowlyGeneric=new Map,this.highlyGeneric=Object.create(null),this.highlyGeneric.simple={canonical:"highGenericHideSimple",dict:new Set,str:"",mru:new Gs(16)},this.highlyGeneric.complex={canonical:"highGenericHideComplex",dict:new Set,str:"",mru:new Gs(16)},this.reset()};_t.prototype.reset=function(){this.frozen=!1,this.acceptedCount=0,this.discardedCount=0,this.duplicateBuster=new Set,this.selectorCache.clear(),this.selectorCacheTimer.off(),this.specificFilters.clear(),this.lowlyGeneric.clear(),this.highlyGeneric.simple.dict.clear(),this.highlyGeneric.simple.str="",this.highlyGeneric.simple.mru.reset(),this.highlyGeneric.complex.dict.clear(),this.highlyGeneric.complex.str="",this.highlyGeneric.complex.mru.reset(),this.selfieVersion=2};_t.prototype.freeze=function(){this.duplicateBuster.clear(),this.specificFilters.collectGarbage(),this.highlyGeneric.simple.str=Array.from(this.highlyGeneric.simple.dict).join(`,
`),this.highlyGeneric.simple.mru.reset(),this.highlyGeneric.complex.str=Array.from(this.highlyGeneric.complex.dict).join(`,
`),this.highlyGeneric.complex.mru.reset(),this.frozen=!0};_t.prototype.compile=function(o,t){if(o.hasOptions()===!1)return this.compileGenericSelector(o,t),!0;let e=o.isException(),n=!0;for(let{hn:a,not:s,bad:i}of o.getExtFilterDomainIterator())i||(s===!1&&(n=!1),!(e&&s)&&this.compileSpecificSelector(o,a,e||s,t));return n&&this.compileGenericSelector(o,t),!0};_t.prototype.compileGenericSelector=function(o,t){o.isException()?this.compileGenericUnhideSelector(o,t):this.compileGenericHideSelector(o,t)};_t.prototype.compileGenericHideSelector=function(o,t){let{raw:e,compiled:n}=o.result;if(n===void 0){let s=t.properties.get("name")||"?";Jt.writeOne({realm:"message",type:"error",text:`Invalid generic cosmetic filter in ${s}: ${e}`});return}if(t.select("COSMETIC_FILTERS:GENERIC"),n.charCodeAt(0)===123){if(De.hiddenSettings.allowGenericProceduralFilters===!0)return this.compileSpecificSelector(o,"",!1,t);let s=t.properties.get("name")||"?";Jt.writeOne({realm:"message",type:"error",text:`Invalid generic cosmetic filter in ${s}: ##${e}`});return}let a=Eg(n);if(a!==void 0){t.push([0,Ux(a.charCodeAt(0),a.slice(1)),n]);return}this.reSimpleHighGeneric.test(n)?t.push([4,n]):t.push([5,n])};_t.prototype.compileGenericUnhideSelector=function(o,t){let{raw:e,compiled:n}=o.result;if(n===void 0){let a=t.properties.get("name")||"?";Jt.writeOne({realm:"message",type:"error",text:`Invalid cosmetic filter in ${a}: #@#${e}`});return}t.select("COSMETIC_FILTERS:SPECIFIC"),t.push([8,"",`-${n}`])};_t.prototype.compileSpecificSelector=function(o,t,e,n){let{raw:a,compiled:s}=o.result;if(s===void 0){let r=n.properties.get("name")||"?";Jt.writeOne({realm:"message",type:"error",text:`Invalid cosmetic filter in ${r}: ##${a}`});return}n.select("COSMETIC_FILTERS:SPECIFIC");let i=e?"-":"+";n.push([8,t,`${i}${s}`])};_t.prototype.fromCompiledContent=function(o,t){if(t.skipCosmetic){this.skipCompiledContent(o,"SPECIFIC"),this.skipCompiledContent(o,"GENERIC");return}for(o.select("COSMETIC_FILTERS:SPECIFIC");o.next();){this.acceptedCount+=1;let e=o.fingerprint();if(this.duplicateBuster.has(e)){this.discardedCount+=1;continue}this.duplicateBuster.add(e);let n=o.args();switch(n[0]){case 8:{if(n[1]==="*"&&n[2].charCodeAt(0)===45){let a=n[2].slice(1);if(a.charCodeAt(0)!==123){this.reSimpleHighGeneric.test(a)?this.highlyGeneric.simple.dict.add(a):this.highlyGeneric.complex.dict.add(a);break}}this.specificFilters.store(n[1],n[2]);break}default:this.discardedCount+=1;break}}if(t.skipGenericCosmetic){this.skipCompiledContent(o,"GENERIC");return}for(o.select("COSMETIC_FILTERS:GENERIC");o.next();){this.acceptedCount+=1;let e=o.fingerprint();if(this.duplicateBuster.has(e)){this.discardedCount+=1;continue}this.duplicateBuster.add(e);let n=o.args();switch(n[0]){case 0:{if(this.lowlyGeneric.has(n[1])){let a=this.lowlyGeneric.get(n[1]);this.lowlyGeneric.set(n[1],`${a},
${n[2]}`)}else this.lowlyGeneric.set(n[1],n[2]);break}case 4:this.highlyGeneric.simple.dict.add(n[1]);break;case 5:this.highlyGeneric.complex.dict.add(n[1]);break;default:this.discardedCount+=1;break}}};_t.prototype.skipCompiledContent=function(o,t){for(o.select(`COSMETIC_FILTERS:${t}`);o.next();)this.acceptedCount+=1,this.discardedCount+=1};_t.prototype.toSelfie=function(){return{version:this.selfieVersion,acceptedCount:this.acceptedCount,discardedCount:this.discardedCount,specificFilters:this.specificFilters.toSelfie(),lowlyGeneric:this.lowlyGeneric,highSimpleGenericHideDict:this.highlyGeneric.simple.dict,highSimpleGenericHideStr:this.highlyGeneric.simple.str,highComplexGenericHideDict:this.highlyGeneric.complex.dict,highComplexGenericHideStr:this.highlyGeneric.complex.str}};_t.prototype.fromSelfie=function(o){if(o.version!==this.selfieVersion)throw new TypeError("Bad selfie");this.acceptedCount=o.acceptedCount,this.discardedCount=o.discardedCount,this.specificFilters.fromSelfie(o.specificFilters),this.lowlyGeneric=o.lowlyGeneric,this.highlyGeneric.simple.dict=o.highSimpleGenericHideDict,this.highlyGeneric.simple.str=o.highSimpleGenericHideStr,this.highlyGeneric.complex.dict=o.highComplexGenericHideDict,this.highlyGeneric.complex.str=o.highComplexGenericHideStr,this.frozen=!0};_t.prototype.addToSelectorCache=function(o){let t=o.hostname;if(typeof t!="string"||t==="")return;let e=o.selectors;if(Array.isArray(e)===!1)return;let n=this.selectorCache.get(t);n===void 0&&(n=Wt.factory(),this.selectorCache.set(t,n),this.selectorCache.size>this.selectorCacheCountMax&&this.selectorCacheTimer.on({min:this.selectorCachePruneDelay})),n.add(o)};_t.prototype.removeFromSelectorCache=function(o="*",t=void 0){let e=o.length;for(let[n,a]of this.selectorCache)o!=="*"&&(n.endsWith(o)===!1||n.length!==e&&n.at(-1)!==".")||a.remove(t)};_t.prototype.pruneSelectorCacheAsync=function(){if(this.selectorCache.size<=this.selectorCacheCountMax)return;let o=this.selectorCache,t=Array.from(o.keys()).sort((e,n)=>o.get(n).accessId-o.get(e).accessId).slice(this.selectorCacheCountMin);for(let e of t)o.get(e).dispose(),o.delete(e)};_t.prototype.disableSurveyor=function(o){let t=o.hostname;if(typeof t!="string"||t==="")return;let e=this.selectorCache.get(t);e!==void 0&&(e.disableSurveyor=!0)};_t.prototype.cssRuleFromProcedural=function(o){if(o.cssable!==!0)return;let{tasks:t,action:e}=o,n,a;if(Array.isArray(t)){if(t[0][0]!=="matches-media"||(n=t[0][1],t.length>2))return;if(t.length===2){if(t[1][0]!=="spath")return;a=t[1][1]}}let s;if(Array.isArray(e)){if(e[0]!=="style")return;a=a||o.selector,s=e[1]}if(!(n===void 0&&s===void 0&&a===void 0))return n===void 0?`${a}
{${s}}`:s===void 0?`@media ${n} {
${a}
{display:none!important;}
}`:`@media ${n} {
${a}
{${s}}
}`};_t.prototype.retrieveGenericSelectors=function(o){if(this.lowlyGeneric.size===0||Array.isArray(o.hashes)===!1||o.hashes.length===0)return;let t=new Set,e=[],n=o.safeOnly===!0;for(let r of o.hashes){let c=this.lowlyGeneric.get(r);if(c!==void 0){for(let l of c.split(`,
`))n&&l===Eg(l)||t.add(l);e.push(r)}}let a=[];if(t.size!==0&&Array.isArray(o.exceptions))for(let r of o.exceptions)t.delete(r)&&a.push(r);if(t.size===0&&a.length===0)return;let s={injectedCSS:"",excepted:a},i=Array.from(t);return typeof o.hostname=="string"&&o.hostname!==""&&this.addToSelectorCache({hostname:o.hostname,selectors:i,hashes:e,type:"cosmetic"}),i.length===0||(s.injectedCSS=`${i.join(`,
`)}
{display:none!important;}`,vAPI.tabs.insertCSS(o.tabId,{code:s.injectedCSS,frameId:o.frameId,matchAboutBlank:!0,runAt:"document_start"})),s};_t.prototype.retrieveSpecificSelectors=function(o,t){let e=o.hostname,n=this.selectorCache.get(e),a={ready:this.frozen,hostname:e,domain:o.domain,exceptionFilters:[],exceptedFilters:[],proceduralFilters:[],convertedProceduralFilters:[],disableSurveyor:this.lowlyGeneric.size===0},s=[],i=new Set;if(t.noSpecificCosmeticFiltering!==!0){let c=new Set;n!==void 0&&(n.retrieveCosmetic(c,a.genericCosmeticHashes=[]),n.disableSurveyor&&(a.disableSurveyor=!0));let l=new Set;this.specificFilters.retrieveSpecifics(l,e);let u=Ve(e,o.domain);this.specificFilters.retrieveSpecifics(l,u),this.specificFilters.retrieveSpecificsByRegex(l,e,o.url),this.specificFilters.retrieveGenerics(l);let d=new Set;for(let h of l){let m=h.slice(1);h.charCodeAt(0)===45?i.add(m):m.charCodeAt(0)===123?d.add(m):c.add(m)}if(i.size!==0){a.exceptionFilters=Array.from(i);for(let h of c)i.has(h)!==!1&&(c.delete(h),a.exceptedFilters.push(h))}if(c.size!==0&&s.push(`${Array.from(c).join(`,
`)}
{display:none!important;}`),d.size!==0){for(let h of d){if(i.has(h)){d.delete(h),a.exceptedFilters.push(h);continue}let m=JSON.parse(h);if(i.has(m.raw)){d.delete(h),a.exceptedFilters.push(m.raw);continue}let p=this.cssRuleFromProcedural(m);p!==void 0&&(s.push(p),d.delete(h),a.convertedProceduralFilters.push(h))}a.proceduralFilters.push(...d)}}if(t.noGenericCosmeticFiltering!==!0){let c=a.exceptionFilters.join();for(let l in this.highlyGeneric){let u=this.highlyGeneric[l],d=u.mru.lookup(c);if(d===void 0){d={s:u.str,excepted:[]};let h=u.dict,m=!1;for(let p of i)if(m=h.has(p))break;if(m){h=new Set(u.dict);for(let p of i)h.delete(p)&&d.excepted.push(p);d.s=Array.from(h).join(`,
`)}u.mru.add(c,d)}d.excepted.length!==0&&a.exceptedFilters.push(...d.excepted),d.s.length!==0&&s.push(`${d.s}
{display:none!important;}`)}}let r={code:"",frameId:o.frameId,matchAboutBlank:!0,runAt:"document_start"};if(s.length!==0&&(a.injectedCSS=s.join(`

`),r.code=a.injectedCSS,o.tabId!==void 0&&t.dontInject!==!0&&vAPI.tabs.insertCSS(o.tabId,r)),n){let c=[];n.retrieveNet(c)&&(r.code=`${c.join(`
`)}
{display:none!important;}`,o.tabId!==void 0&&t.dontInject!==!0&&vAPI.tabs.insertCSS(o.tabId,r))}return a};_t.prototype.getFilterCount=function(){return this.acceptedCount-this.discardedCount};_t.prototype.dump=function(){let o=[];for(let e of this.lowlyGeneric.values())o.push(...e.split(`,
`));o.sort();let t=Array.from(this.highlyGeneric.simple.dict).sort();return t.push(...Array.from(this.highlyGeneric.complex.dict).sort()),["Cosmetic Filtering Engine internals:",`specific: ${this.specificFilters.size}`,`generic: ${o.length+t.length}`,`+ lowly generic: ${o.length}`,...o.map(e=>`  ${e}`),`+ highly generic: ${t.length}`,...t.map(e=>`  ${e}`)].join(`
`)};var Kx=new _t,Zt=Kx;var Jx={evaluateCellZY(){return 0},export1stPartyRules(){return[]}},uc=Jx;var hc=new Map,dc=new Set,Me=new Pe,mh=0,ph=0,na,eo={get acceptedCount(){return mh},get discardedCount(){return ph},getFilterCount(){return Me.size}},Xx=(o,t=!1)=>{if(o==="")return/^/;let e=/^\/(.+)\/([i]?)$/.exec(o);if(e!==null)return new RegExp(e[1],e[2]||void 0);let n=o.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");return new RegExp(t?`^${n}$`:n,"i")},ch=class{constructor(t){console.info(`[uBO] HTML filtering: :${t[0]}() operator is not supported`)}transpose(){}},lh=class{constructor(t){this.selector=t[1]}transpose(t,e){let n=t.content;if(typeof n?.querySelectorAll!="function")return;let a=n.querySelectorAll(this.selector);e.push(...a)}},uh=class{constructor(t){this.needle=Xx(t[1])}transpose(t,e){this.needle.test(t.textContent)&&e.push(t)}},mc=class{constructor(o){this.pselector=new Ws(o[1])}transpose(o,t){this.pselector.test(o)===this.target&&t.push(o)}};mc.prototype.target=!0;var Us=class extends mc{};Us.prototype.target=!1;var hh=class{constructor(t){this.min=t[1]}transpose(t,e){t.textContent.length>=this.min&&e.push(t)}},pc=class o{constructor(t){this.spath=t[1],this.nth=/^(?:\s*[+~]|:)/.test(this.spath),!this.nth&&/^\s*>/.test(this.spath)&&(this.spath=`:scope ${this.spath.trim()}`)}transpose(t,e){let n=this.nth?o.qsa(t,this.spath):t.querySelectorAll(this.spath);for(let a of n)e.push(a)}static qsa(t,e){let n=t.parentElement;if(n===null)return[];let a=1;for(;t=t.previousElementSibling,t!==null;)a+=1;return n.querySelectorAll(`:scope > :nth-child(${a})${e}`)}},aa=class{constructor(t){let e=t[1];typeof e=="number"?this.i=e:this.s=e}transpose(t,e){if(this.s!==""){let n=t.parentElement;if(n===null||(t=n.closest(this.s),t===null))return}else{let n=this.i;for(;;){if(t=t.parentElement,t===null)return;if(n-=1,n===0)break}}e.push(t)}};aa.prototype.i=0;aa.prototype.s="";var dh=class{constructor(t){this.xpe=t[1]}transpose(t,e){let n=na.evaluate(this.xpe,t,null,XPathResult.UNORDERED_NODE_SNAPSHOT_TYPE,null),a=n.snapshotLength;for(;a--;){let s=n.snapshotItem(a);s.nodeType===1&&e.push(s)}}},Ws=class{constructor(t){if(this.raw=t.raw,this.selector=t.selector,this.tasks=[],!!t.tasks)for(let e of t.tasks){let n=this.operatorToTaskMap.get(e[0])||ch,a=new n(e);this.tasks.push(a)}}prime(t){let e=t||na;return this.selector===""?[e]:t!==na&&/^ ?[>+~]/.test(this.selector)?Array.from(pc.qsa(t,this.selector)):Array.from(e.querySelectorAll(this.selector))}exec(t){let e=this.prime(t);for(let n of this.tasks){if(e.length===0)break;let a=[];for(let s of e)n.transpose(s,a);e=a}return e}test(t){let e=this.prime(t);for(let n of e){let a=[n];for(let s of this.tasks){let i=[];for(let r of a)s.transpose(r,i);if(a=i,a.length===0)break}if(a.length!==0)return!0}return!1}};Ws.prototype.operatorToTaskMap=new Map([["content",lh],["has",mc],["has-text",uh],["if",mc],["if-not",Us],["min-text-length",hh],["not",Us],["nth-ancestor",aa],["spath",pc],["upward",aa],["xpath",dh]]);function fh(o,t,e){De.filteringContext.duplicate().fromTabId(o.tabId).setRealm("extended").setType("dom").setURL(o.url).setDocOriginFromURL(o.url).setFilter({source:"extended",raw:`${t===0?"##":"#@#"}^${e}`}).toLogger()}function Zx(o,t){let e=hc.get(t);e===void 0&&(e=new Ws(JSON.parse(t)),hc.set(t,e));let n=e.exec(),a=!1;for(let s of n)s.remove(),a=!0;return a&&Jt.enabled&&fh(o,0,e.raw),a}function Qx(o,t){let e=na.querySelectorAll(t),n=!1;for(let a of e)a.remove(),n=!0;return n&&Jt.enabled&&fh(o,0,t),n}function Lg(o,t){Jt.writeOne({realm:"message",type:"error",text:t.replace("{who}",o.properties.get("name")||"?")})}eo.reset=function(){Me.clear(),hc.clear(),dc.clear(),mh=0,ph=0};eo.freeze=function(){dc.clear(),Me.collectGarbage()};eo.compile=function(o,t){let e=o.isException(),{raw:n,compiled:a}=o.result;if(a===void 0)return Lg(t,`Invalid HTML filter in {who}: ##${n}`);if(t.select("HTML_FILTERS"),o.hasOptions()===!1){e&&t.push([64,"",`-${a}`]);return}let s=[],i=!0;for(let{hn:r,not:c,bad:l}of o.getExtFilterDomainIterator()){if(l||(c===!1&&(i=!1),e&&c))continue;let u=e||c?"-":"+";s.push([64,r,`${u}${a}`])}if(e===!1&&i)return Lg(t,`Invalid HTML filter in {who}: ##${n}`);t.pushMany(s)};eo.fromCompiledContent=function(o){if(De.canFilterResponseData!==!1)for(o.select("HTML_FILTERS");o.next();){mh+=1;let t=o.fingerprint();if(dc.has(t)){ph+=1;continue}dc.add(t);let e=o.args();Me.store(e[1],e[2])}};eo.retrieve=function(o){let t=new Set,e=o.getHostname();Me.retrieveSpecifics(t,e);let n=Ve(e,o.getDomain());if(Me.retrieveSpecifics(t,n),Me.retrieveSpecificsByRegex(t,e,o.url),Me.retrieveGenerics(t),t.size===0||De.userSettings.advancedUserEnabled&&uc.evaluateCellZY(e,e,"*")===2)return;let a=new Set,s=new Set;for(let i of t){if(i.charCodeAt(0)===45)continue;let r=i.slice(1),c=r.startsWith("{");t.has(`-${r}`)?fh(o,1,c?JSON.parse(r).raw:r):c?s.add(r):a.add(r)}if(!(a.size===0&&s.size===0))return{plains:a,procedurals:s}};eo.apply=function(o,t,e){na=o;let n=!1;for(let a of e.plains)Qx(t,a)&&(n=!0);for(let a of e.procedurals)Zx(t,a)&&(n=!0);return na=void 0,n};eo.toSelfie=function(){return Me.toSelfie()};eo.fromSelfie=function(o){Me.fromSelfie(o),hc.clear()};var oo=eo;var fc=new Set,Fe=new Pe,gh=0,bh=0,tj=function(o,t,e=0){for(let n=e;n<t.length;n++)if(t[n].name.toLowerCase()===o)return n;return-1},Ng=function(o,t,e){e.duplicate().setRealm("extended").setType("header").setFilter({modifier:!0,result:o?2:1,source:"extended",raw:`${o?"#@#":"##"}^responseheader(${t})`}).toLogger()},Eo={get acceptedCount(){return gh},get discardedCount(){return bh}};Eo.reset=function(){Fe.clear(),fc.clear(),gh=0,bh=0};Eo.freeze=function(){fc.clear(),Fe.collectGarbage()};Eo.compile=function(o,t){t.select("HTTPHEADER_FILTERS");let e=o.isException(),n=o.getResponseheaderName();if(!(n===""&&e===!1)){if(o.hasOptions()===!1){e&&t.push([64,"",1,n]);return}for(let{hn:a,not:s,bad:i}of o.getExtFilterDomainIterator()){if(i)continue;let r=(e?1:0)^(s?1:0)?"-":"+";t.push([64,a,`${r}${n}`])}}};Eo.fromCompiledContent=function(o){for(o.select("HTTPHEADER_FILTERS");o.next();){gh+=1;let t=o.fingerprint();if(fc.has(t)){bh+=1;continue}fc.add(t);let e=o.args();Fe.store(e[1],e[2])}};Eo.apply=function(o,t){if(Fe.size===0)return;let e=o.getHostname();if(e==="")return;let n=new Set;Fe.retrieveSpecifics(n,e);let a=Ve(e,o.getDomain());if(Fe.retrieveSpecifics(n,a),Fe.retrieveSpecificsByRegex(n,e,o.url),Fe.retrieveGenerics(n),n.size===0||De.userSettings.advancedUserEnabled&&uc.evaluateCellZY(e,e,"*")===2)return;let s=new Set,i=new Set;for(let u of n){let d=u.slice(1);u.charCodeAt(0)===45?i.add(d):s.add(d)}let r=i.has(""),c=!1,l=0;for(let u of s){if(r||i.has(u)){Jt.enabled&&Ng(!0,r?"":u,o);continue}for(l=0;l=tj(u,t,l),l!==-1;)t.splice(l,1),Jt.enabled&&Ng(!1,u,o),c=!0}return c};Eo.toSelfie=function(){return Fe.toSelfie()};Eo.fromSelfie=function(o){Fe.fromSelfie(o)};var no=Eo;function Og(o,t){let e=o.length-t.length;return e!==0?e:o<t?-1:1}function gc(o){return o.includes("/")}function qt(o,t,e,n=1){let a=typeof t=="string"?new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")):t,s=o;for(;;){let i=a.exec(s);if(i===null||(s=s.slice(0,i.index)+e+s.slice(i.index+i[0].length),n-=1,n===0))break}return s}var kc=new Map,bc=new Map,wc={args:new Map,arglists:new Map([["",0]]),hostnames:new Map,regexesOrPaths:new Map,matches:new Set,hasEntities:!1,hasAncestors:!1},sa={ISOLATED:structuredClone(wc),MAIN:structuredClone(wc)},yc={scriptletFunctions:new Map,allFunctions:new Map},qs={ISOLATED:structuredClone(yc),MAIN:structuredClone(yc)};function _g(o){return o.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function ej(o){if(o.charCodeAt(0)===47===!1){let a=o.indexOf("/"),s=o.slice(0,a),i=o.slice(a);return{needle:s,hn:`(?:^|\\.)${_g(s)}$`,pn:`^${_g(i)}`}}let e=o.indexOf("\\/");if(e!==-1){let a=`${o.slice(1,e)}$`;return{needle:Lu(a),hn:a,pn:`^${o.slice(e,-1)}`}}let n=o.slice(1,-1);return{needle:Lu(n),hn:n}}function oj(o,t){if(o.set(t.name,t.code),!t.dependencies?.length)return;let e=t.dependencies.slice();for(;e.length!==0;){let n=e.shift(),a=kc.get(n);a!==void 0&&(o.has(a.name)||(o.set(a.name,a.code),Array.isArray(a.dependencies)!==!1&&e.push(...a.dependencies)))}}function nj(o){if(o.excludeMatches?.length)for(let t of Object.values(sa))for(let e of o.excludeMatches){if(gc(e)){let a=t.regexesOrPaths.get(e)??new Set;a.size===0&&t.regexesOrPaths.set(e,a),a.add(0);continue}let n=t.hostnames.get(e)??new Set;n.size===0&&t.hostnames.set(e,n),n.add(0)}}function wh(){sa.ISOLATED=structuredClone(wc),sa.MAIN=structuredClone(wc)}function aj(){wh(),qs.ISOLATED=structuredClone(yc),qs.MAIN=structuredClone(yc)}function yh(){aj(),kc.clear(),bc.clear()}function zg(o,t){if(t.args.length===0)return nj(t);t.args[0].endsWith(".js")===!1&&(t.args[0]+=".js"),bc.has(t.args[0])&&(t.args[0]=bc.get(t.args[0]));let e=t.args[0],n=kc.get(e);if(n===void 0){console.log(`make-scriptlets.js / compile(): Can't find ${e} scriptlet`);return}if(n.requiresTrust&&t.trustedSource!==!0){console.log(`Rejecting +js(${t.args.join()}): ${o} is not trusted`);return}let a=sa[n.world],{allFunctions:s,scriptletFunctions:i}=qs[n.world];i.has(n.name)===!1&&(i.set(n.name,i.size),oj(s,n));let r=t.args.slice();r[0]=i.get(n.name);for(let u=1;u<r.length;u++){let d=r[u];a.args.has(d)===!1&&a.args.set(d,a.args.size),r[u]=a.args.get(d)}let c=JSON.stringify(r).slice(1,-1);a.arglists.has(c)===!1&&a.arglists.set(c,a.arglists.size);let l=a.arglists.get(c);if(t.matches)for(let u of t.matches){if(gc(u)){a.matches.clear(),a.matches.add("*"),a.regexesOrPaths.has(u)===!1&&a.regexesOrPaths.set(u,new Set),a.regexesOrPaths.get(u).add(l);continue}let d=u.endsWith(".*")||u.endsWith(".*>>");a.hasEntities||=d;let h=u.endsWith(">>");a.hasAncestors||=h,(d||h)&&(a.matches.clear(),a.matches.add("*")),a.matches.has("*")===!1&&a.matches.add(u),a.hostnames.has(u)===!1&&a.hostnames.set(u,new Set),a.hostnames.get(u).add(l)}else a.matches.add("*");if(t.excludeMatches)for(let u of t.excludeMatches){if(gc(u)){a.regexesOrPaths.has(u)===!1&&a.regexesOrPaths.set(u,new Set),a.regexesOrPaths.get(u).add(~l);continue}a.hostnames.has(u)===!1&&a.hostnames.set(u,new Set),a.hostnames.get(u).add(~l)}}function Rg(o,t,e){let n={};for(let a of Object.keys(sa)){let s=sa[a],{args:i,arglists:r}=s,c=Array.from(s.hostnames).toSorted((d,h)=>Og(d[0],h[0])).map(d=>[d[0],JSON.stringify(Array.from(d[1]).map(h=>JSON.parse(h))).slice(1,-1)]),l=Array.from(s.regexesOrPaths).map(d=>[ej(d[0]),JSON.stringify(Array.from(d[1])).slice(1,-1)]).flat();if(c.length===0&&l.length===0)continue;let u=qt(t,"self.$scriptletSecret$",JSON.stringify(e));u=qt(u,"self.$hasHostnames$",JSON.stringify(c.length!==0)),u=qt(u,"self.$hasEntities$",JSON.stringify(s.hasEntities)),u=qt(u,"self.$hasAncestors$",JSON.stringify(s.hasAncestors)),u=qt(u,"self.$hasRegexes$",JSON.stringify(l.length!==0)),u=qt(u,"self.$scriptletFromRegexes$",`/* ${s.regexesOrPaths.size} */ ${JSON.stringify(l)}`),u=qt(u,"self.$scriptletHostnames$",`/* ${c.length} */ ${JSON.stringify(c.map(d=>d[0]))}`),u=qt(u,"self.$scriptletArglistRefs$",`/* ${c.length} */ ${JSON.stringify(c.map(d=>d[1]))}`),u=qt(u,"self.$scriptletArglists$",`/* ${r.size} */ ${JSON.stringify(Array.from(r.keys()))}`),u=qt(u,"self.$scriptletArgs$",`/* ${i.size} */ ${JSON.stringify(Array.from(i.keys()))}`),u=qt(u,/\$rulesetId\$/,o,0),n[a]={code:u,hostnames:Array.from(s.matches).sort(),hasRegexes:l.length!==0,hasAncestors:s.hasAncestors,hasEntities:s.hasEntities}}return n}function Ig(o,t,e){let n={};for(let a of Object.keys(qs)){let{scriptletFunctions:s,allFunctions:i}=qs[a],r=qt(o,"self.$scriptletSecret$",JSON.stringify(e));r=qt(r,"self.$scriptletFunctionRefs$",`/* ${s.size} */ [${Array.from(s.keys()).join(",")}]`),r=qt(r,"self.$scriptletFunctions$",Array.from(i.values()).sort((l,u)=>{if(l.startsWith("function zeta_")&&u.startsWith("function zeta_")){let d=/[^ ]+\n/.exec(l),h=/[^ ]+\n/.exec(u);return d[0].localeCompare(h[0])}return l.localeCompare(u)}).join(`

`));let c=qt(t,"self.$scriptletSecret$",JSON.stringify(e));n[a]={beginCode:r,endCode:c}}return n}function Pg(o){for(let t of o){let{name:e,aliases:n,fn:a}=t,s={name:a.name,code:a.toString(),world:t.world||"MAIN",dependencies:t.dependencies,requiresTrust:t.requiresTrust===!0};if(kc.set(e,s),Array.isArray(n)!==!1)for(let i of n)bc.set(i,e)}}var Ys=new Map([["1x1.gif",{alias:"1x1-transparent.gif",data:"blob"}],["2x2.png",{alias:"2x2-transparent.png",data:"blob"}],["3x2.png",{alias:"3x2-transparent.png",data:"blob"}],["32x32.png",{alias:"32x32-transparent.png",data:"blob"}],["amazon_ads.js",{alias:"amazon-adsystem.com/aax2/amzn_ads.js",data:"text"}],["amazon_apstag.js",{}],["ampproject_v0.js",{alias:"ampproject.org/v0.js"}],["adthrive_abd.js",{data:"text"}],["chartbeat.js",{alias:"static.chartbeat.com/chartbeat.js"}],["click2load.html",{params:["aliasURL","url"]}],["doubleclick_instream_ad_status.js",{alias:"doubleclick.net/instream/ad_status.js",data:"text"}],["empty",{data:"text"}],["fingerprint2.js",{data:"text"}],["fingerprint3.js",{data:"text"}],["freestar_pubfig.js",{data:"text"}],["google-analytics_analytics.js",{alias:["google-analytics.com/analytics.js","googletagmanager_gtm.js","googletagmanager.com/gtm.js"],data:"text"}],["google-analytics_cx_api.js",{alias:"google-analytics.com/cx/api.js"}],["google-analytics_ga.js",{alias:"google-analytics.com/ga.js",data:"text"}],["google-analytics_inpage_linkid.js",{alias:"google-analytics.com/inpage_linkid.js"}],["google-ima.js",{alias:"google-ima3",data:"text"}],["google-ima-dai.js",{alias:"google-ima3-dai",data:"text",requiresTrust:!0}],["googlesyndication_adsbygoogle.js",{alias:["googlesyndication.com/adsbygoogle.js","googlesyndication-adsbygoogle"],data:"text"}],["googletagservices_gpt.js",{alias:["googletagservices.com/gpt.js","googletagservices-gpt"],data:"text"}],["hd-main.js",{}],["nitropay_ads.js",{data:"text"}],["nobab2.js",{data:"text"}],["noeval.js",{data:"text"}],["noeval-silent.js",{alias:"silent-noeval.js",data:"text"}],["nofab.js",{alias:"fuckadblock.js-3.2.0",data:"text"}],["noop-0.1s.mp3",{alias:["noopmp3-0.1s","abp-resource:blank-mp3"],data:"blob"}],["noop-0.5s.mp3",{}],["noop-1s.mp4",{alias:["noopmp4-1s","abp-resource:blank-mp4"],data:"blob"}],["noop.css",{data:"text"}],["noop.html",{alias:"noopframe"}],["noop.js",{alias:["noopjs","abp-resource:blank-js"],data:"text"}],["noop.json",{alias:["noopjson"],data:"text"}],["noop.txt",{alias:"nooptext",data:"text"}],["noop-vast2.xml",{alias:"noopvast-2.0",data:"text"}],["noop-vast3.xml",{alias:"noopvast-3.0",data:"text"}],["noop-vast4.xml",{alias:"noopvast-4.0",data:"text"}],["noop-vmap1.xml",{alias:["noop-vmap1.0.xml","noopvmap-1.0"],data:"text"}],["outbrain-widget.js",{alias:"widgets.outbrain.com/outbrain.js"}],["piano-analytics.js",{}],["popads.js",{alias:["popads.net.js","prevent-popads-net.js"],data:"text"}],["popads-dummy.js",{data:"text"}],["prebid-ads.js",{data:"text"}],["scorecardresearch_beacon.js",{alias:"scorecardresearch.com/beacon.js"}],["sensors-analytics.js",{data:"text"}]]);var Fg=new Map([["css","text/css"],["fn","fn/javascript"],["gif","image/gif"],["html","text/html"],["js","text/javascript"],["json","application/json"],["mp3","audio/mp3"],["mp4","video/mp4"],["png","image/png"],["txt","text/plain"],["xml","text/xml"]]),ij=new Map([["main_frame","text/html"],["other","text/plain"],["script","text/javascript"],["stylesheet","text/css"],["sub_frame","text/html"],["xmlhttprequest","text/plain"]]),rj=new Set(Fg.values()),kh=o=>{let t=/\.([^.]+)$/.exec(o);return t===null?"":Fg.get(t[1])},Dg=o=>o.replace(/^\/\*[\S\s]+?\*\/\s*/g,""),cj=typeof vAPI=="object"&&vAPI!==null?vAPI.warSecret.short:()=>"",Mg=7,vh="selfie/redirectEngine/resources",ia=class o{constructor(){this.mime="",this.data="",this.warURL=void 0,this.params=void 0,this.requiresTrust=!1,this.world="MAIN",this.dependencies=[]}toURL(t,e=!1){if(this.warURL!==void 0&&e!==!0&&t instanceof Object&&t.type!=="xmlhttprequest"){let n=[],a=cj();if(a!==""&&n.push(`secret=${a}`),this.params!==void 0)for(let i of this.params){let r=t[i];r!==void 0&&n.push(`${i}=${encodeURIComponent(r)}`)}let s=`${this.warURL}`;return n.length!==0&&(s+=`?${n.join("&")}`),s}if(this.data!==void 0){if(this.data===""){let n=ij.get(t.type);return n===""?void 0:`data:${n},`}return this.data.startsWith("data:")===!1&&(this.mime.indexOf(";")===-1?this.data=`data:${this.mime};base64,${btoa(this.data)}`:this.data=`data:${this.mime},${this.data}`),this.data}}toContent(){if(this.data.startsWith("data:")){let t=this.data.indexOf(","),e=this.data.endsWith(";base64",t);this.data=this.data.slice(t+1),e&&(this.data=atob(this.data))}return this.data}static fromDetails(t){let e=new o;return Object.assign(e,t),e}},Sh=class{constructor(){this.aliases=new Map,this.resources=new Map,this.reset(),this.modifyTime=Date.now()}reset(){}freeze(){}tokenToURL(t,e,n=!1){let a=this.resources.get(this.aliases.get(e)||e);if(a!==void 0)return a.toURL(t,n)}tokenToDNR(t){let e=this.resources.get(this.aliases.get(t)||t);if(e!==void 0&&e.warURL!==void 0)return e.warURL}hasToken(t){return t==="none"?!0:(t.charCodeAt(0)===37&&(t=t.slice(1)),this.resources.get(this.aliases.get(t)||t)!==void 0)}tokenRequiresTrust(t){let e=this.resources.get(this.aliases.get(t)||t);return e&&e.requiresTrust===!0||!1}async toSelfie(){}async fromSelfie(){return!0}contentFromName(t,e=""){let n=this.resources.get(this.aliases.get(t)||t);if(n!==void 0&&n.mime.startsWith(e)!==!1&&n.data!==void 0)return{js:n.toContent(),world:n.world,dependencies:n.dependencies.slice(),priority:n.priority??0}}resourcesFromString(t){let e=new Hn(Dg(t)+`

`),n=/\S/,a,s,i;for(;e.eot()===!1;){let r=e.next();if(r.startsWith("#")||r.startsWith("// "))continue;if(a===void 0){if(r==="")continue;if(r.startsWith("/// ")){let m=r.slice(4).trim();a=[m,kh(m)];continue}let d=r.trim().split(/\s+/);if(d.length!==2||d[0]==="none")continue;let h=d[1].indexOf(";");if(h===-1&&(h=d[1].length),rj.has(d[1].slice(0,h))===!1)continue;s=d[1].indexOf(";")!==-1,a=d;continue}if(r.startsWith("/// ")){i===void 0&&(i=[]);let[d,h]=r.slice(4).trim().split(/\s+/);h!==void 0&&i.push({prop:d,value:h});continue}if(n.test(r)){a.push(s?r.trim():r);continue}let c=this.aliases.get(a[0])||a[0],l=a[1],u=Wf(a.slice(2).join(s?"":`
`));if(this.resources.set(c,ia.fromDetails({mime:l,data:u,origin:"user"})),Array.isArray(i)){let d=this.resources.get(c);for(let{prop:h,value:m}of i)switch(h){case"alias":this.aliases.set(m,c);break;case"world":if(/^isolated$/i.test(m)===!1)break;d.world="ISOLATED";break;case"dependency":if(this.resources.has(m)===!1)break;d.dependencies.push(m);break;default:break}}a=void 0,i=void 0}this.modifyTime=Date.now()}loadBuiltinResources(t){this.resources=new Map,this.aliases=new Map;let e=[import("/js/resources/scriptlets.js").then(r=>{for(let c of r.builtinScriptlets){let l={};l.mime=kh(c.name),l.data=c.fn.toString();for(let[d,h]of Object.entries(c))d!=="fn"&&(l[d]=h);let u=ia.fromDetails(l);if(this.resources.set(l.name,u),Array.isArray(l.aliases)!==!1)for(let d of l.aliases)this.aliases.set(d,l.name)}this.modifyTime=Date.now()}).catch(r=>{console.error(r)})],n=(r,c=void 0)=>{let l=Ys.get(r),u=ia.fromDetails({mime:kh(r),data:c,warURL:`/web_accessible_resources/${r}`,params:l.params,origin:"war"});if(this.resources.set(r,u),l.alias!==void 0)if(Array.isArray(l.alias))for(let d of l.alias)this.aliases.set(d,r);else this.aliases.set(l.alias,r)},a=(r,c)=>new Promise(l=>{let u=new FileReader;u.onload=()=>{n(r,u.result),l()},u.onabort=u.onerror=()=>{l()},u.readAsDataURL(c)}),s=(r,c)=>{n(r,Dg(c))},i=r=>{let c=/^\/web_accessible_resources\/([^?]+)/.exec(r.url);if(c===null)return;let l=c[1];return r.content instanceof Blob?a(l,r.content):s(l,r.content)};for(let[r,c]of Ys){if(typeof c.data!="string"){n(r);continue}e.push(t(`/web_accessible_resources/${r}`,{responseType:c.data}).then(l=>i(l)))}return Promise.all(e)}getResourceDetails(){let t=new Map([["none",{canInject:!1,canRedirect:!0,aliasOf:""}]]);for(let[e,n]of this.resources)t.set(e,{canInject:typeof n.data=="string",canRedirect:!!(n.warURL??n.data),aliasOf:"",extensionPath:n.warURL});for(let[e,n]of this.aliases){let a=t.get(n);if(a===void 0)continue;let s=Object.assign({},a);s.aliasOf=n,t.set(e,s)}return Array.from(t).sort((e,n)=>e[0].localeCompare(n[0]))}selfieFromResources(t){return t.toCache(vh,{version:Mg,aliases:this.aliases,resources:this.resources})}async resourcesFromSelfie(t){let e=await t.fromCache(vh);if(!(e instanceof Object)||e.version!==Mg||!(e.aliases instanceof Map)||!(e.resources instanceof Map))return!1;this.aliases=e.aliases,this.resources=e.resources;for(let[n,a]of this.resources)this.resources.set(n,ia.fromDetails(a));return this.modifyTime=Date.now(),!0}invalidateResourcesSelfie(t){t.remove(vh)}},xh=new Sh;var lj=o=>{let t=o.getScriptletArgs();if(t.length!==0){let e=`${t[0]}.js`;xh.aliases.has(e)&&(e=xh.aliases.get(e)),t[0]=e.slice(0,-3)}return JSON.stringify(t)},uj=o=>/^(["'`]).*\1$|,|^$/.test(o)===!1?o:o.includes("'")===!1?`'${o}'`:o.includes('"')===!1?`"${o}"`:o.includes("`")===!1?`\`${o}\``:`'${o.replace(/'/g,"\\'")}'`,Bg=(o,t)=>{let e=t?"#@#":"##",n=JSON.parse(o);return`${e}+js(${n.map(a=>uj(a)).join(", ")})`},vc=class{constructor(){this.acceptedCount=0,this.discardedCount=0,this.scriptletDB=new Pe,this.duplicates=new Set}getFilterCount(){return this.scriptletDB.size}reset(){this.scriptletDB.clear(),this.duplicates.clear(),this.acceptedCount=0,this.discardedCount=0}freeze(){this.duplicates.clear(),this.scriptletDB.collectGarbage()}compile(t,e){e.select("SCRIPTLET_FILTERS");let n=t.isException(),a=lj(t);if(a!==void 0&&!(a==="[]"&&n===!1)){if(t.hasOptions()===!1){n&&e.push([32,"",`-${a}`]);return}for(let{hn:s,not:i,bad:r}of t.getExtFilterDomainIterator()){if(r||n&&i)continue;let c=n||i?"-":"+";e.push([32,s,`${c}${a}`])}}}fromCompiledContent(t){for(t.select("SCRIPTLET_FILTERS");t.next();){this.acceptedCount+=1;let e=t.fingerprint();if(this.duplicates.has(e)){this.discardedCount+=1;continue}this.duplicates.add(e);let n=t.args();this.scriptletDB.store(n[1],n[2])}}toSelfie(){return this.scriptletDB.toSelfie()}fromSelfie(t){return this.scriptletDB.fromSelfie(t),!0}retrieve(t){if(this.scriptletDB.size===0)return;let e=new Set,{ancestors:n=[],domain:a,hostname:s}=t;this.scriptletDB.retrieveSpecifics(e,s);let i=Ve(s,a);this.scriptletDB.retrieveSpecifics(e,i),this.scriptletDB.retrieveSpecificsByRegex(e,s,t.url),this.scriptletDB.retrieveGenerics(e);let r=[];for(let u of n){let{domain:d,hostname:h}=u;if(r.includes(h))continue;r.push(h),this.scriptletDB.retrieveSpecifics(e,`${h}>>`);let m=Ve(h,d);m!==""&&this.scriptletDB.retrieveSpecifics(e,`${m}>>`)}if(e.size===0)return;if(e.has("-[]"))return["#@#+js()"];let c=new Set,l=new Set;for(let u of e){if(u.charCodeAt(0)===45)continue;let d=u.slice(1);e.has(`-${d}`)?l.add(d):c.add(d)}return[...Array.from(c).map(u=>Bg(u,!1)),...Array.from(l).map(u=>Bg(u,!0))]}};var jh=[],_=(o,t)=>{if(typeof t!="object")throw new ReferenceError("Missing scriptlet details");t.fn=o,o.details=t,Array.isArray(t.dependencies)&&t.dependencies.forEach((e,n,a)=>{typeof e=="function"&&(a[n]=e.details.name)}),jh.push(t)};function A(){if(A.safe)return A.safe;let o=globalThis,t={Array_from:Array.from,Error:o.Error,Function_toString:Function.prototype.call.bind(o.Function.prototype.toString),Math_floor:Math.floor,Math_max:Math.max,Math_min:Math.min,Math_random:Math.random,Object,Object_defineProperty:Object.defineProperty.bind(Object),Object_defineProperties:Object.defineProperties.bind(Object),Object_fromEntries:Object.fromEntries.bind(Object),Object_getOwnPropertyDescriptor:Object.getOwnPropertyDescriptor.bind(Object),Object_hasOwn:Object.hasOwn.bind(Object),Object_toString:Object.prototype.toString,RegExp:o.RegExp,RegExp_test:Function.prototype.call.bind(o.RegExp.prototype.test),RegExp_exec:o.RegExp.prototype.exec,Request_clone:o.Request.prototype.clone,String:o.String,String_fromCharCode:String.fromCharCode,String_includes:String.prototype.includes,String_split:String.prototype.split,XMLHttpRequest:o.XMLHttpRequest,XMLHttpRequest_open:Function.prototype.call.bind(o.XMLHttpRequest.prototype.open),XMLHttpRequest_send:Function.prototype.call.bind(o.XMLHttpRequest.prototype.send),addEventListener:o.EventTarget.prototype.addEventListener,removeEventListener:o.EventTarget.prototype.removeEventListener,fetch:o.fetch,JSON:o.JSON,JSON_parse:Function.prototype.call.bind(o.JSON.parse,o.JSON),JSON_stringify:Function.prototype.call.bind(o.JSON.stringify,o.JSON),structuredClone:Function.prototype.call.bind(o.structuredClone,o),log:console.log.bind(console),logLevel:0,makeLogPrefix(...s){return this.sendToLogger&&`[${s.join(" \u205D ")}]`||""},uboLog(...s){if(this.sendToLogger!==void 0&&!(s===void 0||s[0]===""))return this.sendToLogger("info",...s)},uboErr(...s){if(this.sendToLogger!==void 0&&!(s===void 0||s[0]===""))return this.sendToLogger("error",...s)},escapeRegexChars(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")},initPattern(s,i={}){if(s==="")return{matchAll:!0,expect:!0};let r=i.canNegate!==!0||s.startsWith("!")===!1;r===!1&&(s=s.slice(1));let c=/^\/(.+)\/([gimsu]*)$/.exec(s);return c!==null?{re:new this.RegExp(c[1],c[2]||i.flags),expect:r}:i.flags!==void 0?{re:new this.RegExp(this.escapeRegexChars(s),i.flags),expect:r}:{pattern:s,expect:r}},testPattern(s,i){return s.matchAll?!0:s.re?this.RegExp_test(s.re,i)===s.expect:this.String_includes.call(`${i}`,s.pattern)===s.expect},patternToRegex(s,i=void 0,r=!1){if(s==="")return/^/;let c=/^\/(.+)\/([gimsu]*)$/.exec(s);if(c===null){let l=this.escapeRegexChars(s);return new RegExp(r?`^${l}$`:l,i)}try{return new RegExp(c[1],c[2]||void 0)}catch{}return/^/},parseVarargs(s){let i=s.reduce((r,c,l,u)=>{if(l&1)return r;let d=u[l+1],h=/^\d+$/.test(d)?parseInt(d,10):d;return r.push([u[l],h]),r},[]);return this.Object_fromEntries(i)}};if(A.safe=t,scriptletGlobals.bcSecret===void 0)return t;t.logLevel=scriptletGlobals.logLevel||1;let e="",n="",a=0;t.toLogText=(s,...i)=>{if(i.length===0)return;let r=`[${document.location.hostname||document.location.href}]${i.join(" ")}`;if(!(r===n&&s===e&&Date.now()-a<5e3))return e=s,n=r,a=Date.now(),r};try{let s=new o.BroadcastChannel(scriptletGlobals.bcSecret),i=[];t.sendToLogger=(r,...c)=>{let l=t.toLogText(r,...c);if(l!==void 0){if(i===void 0)return s.postMessage({what:"messageToLogger",type:r,text:l});i.push({type:r,text:l})}},s.onmessage=r=>{switch(r.data){case"iamready!":if(i===void 0)break;i.forEach(({type:l,text:u})=>s.postMessage({what:"messageToLogger",type:l,text:u})),i=void 0;break;case"setScriptletLogLevelToOne":t.logLevel=1;break;case"setScriptletLogLevelToTwo":t.logLevel=2;break}},s.postMessage("areyouready?")}catch{t.sendToLogger=(s,...i)=>{let r=t.toLogText(s,...i);r!==void 0&&t.log(`uBO ${r}`)}}return t}_(A,{name:"safe-self.fn"});function Vs(){let o=A();return o.String_fromCharCode(Date.now()%26+97)+o.Math_floor(o.Math_random()*982451653+982451653).toString(36)}_(Vs,{name:"get-random-token.fn",dependencies:[A]});function ae(){let o=Vs(),t=self.onerror;return self.onerror=function(e,...n){if(typeof e=="string"&&e.includes(o))return!0;if(t instanceof Function)return t.call(this,e,...n)}.bind(),o}_(ae,{name:"get-exception-token.fn",dependencies:[Vs]});function zt(o,t,e={}){if(o==="")return;let n=self,a=o;for(;;){let u=a.indexOf(".");if(u===-1)break;if(n=n[a.slice(0,u)],!(n instanceof Object))return;a=a.slice(u+1)}let s=A();zt.db===void 0&&(zt.db=new WeakMap,zt.entryFromContext=(u,d)=>zt.db.get(u)?.get(d),zt.getter=(u,d)=>{let h=zt.entryFromContext(u,d);if(h===void 0)return;let m=h.value;for(let p of h.stack)try{m=p.get()}catch(f){if(h.canThrow)throw f}return m},zt.setter=(u,d,h)=>{let m=zt.entryFromContext(u,d);if(m!==void 0){m.value=h;for(let p of m.stack)try{p.set(h)}catch(f){if(m.canThrow)throw f}}});let{db:i}=zt,r=i.get(n)||new Map;r.size===0&&i.set(n,r);let c=r.get(a)||{value:n[a],stack:[]};if(c.stack.push(t),c.stack.length>1)return c.value;Object.assign(c,e),r.set(a,c);let l=s.Object_getOwnPropertyDescriptor(n,a);l instanceof s.Object&&(l.get||l.set)&&c.stack.push(l);try{s.Object_defineProperty(n,a,{get(){return zt.getter(n,a)},set(u){zt.setter(n,a,u)}})}catch{}return c.value}_(zt,{name:"trap-property-access.fn",dependencies:[A]});function Rt(o,t){let e=A(),n=["body","cache","credentials","duplex","headers","integrity","keepalive","method","mode","priority","redirect","referrer","referrerPolicy","url"],a={};if(Rt.collateKnownProps===void 0&&(Rt.collateKnownProps=(s,i)=>{for(let r of n)s[r]!==void 0&&(i[r]=s[r])}),typeof o!="object"||e.Object_toString.call(o)!=="[object Request]")a.url=`${o}`;else{let s;try{s=e.Request_clone.call(o)}catch{}Rt.collateKnownProps(s||o,a)}return typeof t=="object"&&t!==null&&Rt.collateKnownProps(t,a),a}_(Rt,{name:"collate-fetch-arguments.fn",dependencies:[A]});function pt(o,t=""){let e=A(),n=new Map;if(o===void 0||o==="")return n;let a={canNegate:!0};for(let s of e.String_split.call(o,/\s+/)){let[i,r]=e.String_split.call(s,":");i!==""&&(r!==void 0&&/[^$\w -]/.test(i)&&(i=`${i}:${r}`,r=void 0),r!==void 0?n.set(i,e.initPattern(r,a)):t!==""&&n.set(t,e.initPattern(i,a)))}return n}_(pt,{name:"parse-properties-to-match.fn",dependencies:[A]});function ft(o,...t){let e=A(),n=[];for(let a of t)if(a instanceof Object)for(let[s,i]of o){let r=a[s];if(r!==void 0){if(typeof r!="string"){try{r=e.JSON_stringify(r)}catch{}if(typeof r!="string")continue}if(e.testPattern(i,r)===!1)return;n.push(`${s}: ${r}`)}}return n}_(ft,{name:"match-object-properties.fn",dependencies:[A]});function Lo(o,t){let e=A(),n=a=>{let s=[],i=0;do{let r=e.Math_random().toString(36).slice(2);s.push(r),i+=r.length}while(i<a);return s.join(" ").slice(0,a)};if(t==="true")return n(10);if(t==="emptyObj")return"{}";if(t==="emptyArr")return"[]";if(t==="emptyStr")return"";if(t.startsWith("length:")){let a=/^length:(\d+)(?:-(\d+))?$/.exec(t);if(a===null)return"";let s=parseInt(a[1],10),i=e.Math_max(parseInt(a[2],10)||0,s)-s,r=e.Math_min(s+i*e.Math_random(),5e5);return n(r|0)}if(t.startsWith("war:"))return"";if(t.startsWith("join:")){let a=t.slice(7).split(t.slice(5,7)).map(s=>Lo(o,s));return a.some(s=>s instanceof Promise)?Promise.all(a).then(s=>s.join("")):a.join("")}return o?t:""}_(Lo,{name:"generate-content.fn",dependencies:[A]});function Se(o,t){return self.requestIdleCallback?self.requestIdleCallback(o,t):self.requestAnimationFrame(o)}_(Se,{name:"on-idle.fn"});function ra(o){return self.requestIdleCallback?self.cancelIdleCallback(o):self.cancelAnimationFrame(o)}_(ra,{name:"off-idle.fn"});function Sc(o=0){let t=()=>new Promise(a=>{self.requestAnimationFrame(a)}),e=Date.now()+o,n=async a=>{do await t();while(Date.now()<e);a()};return new Promise(a=>{n(a)})}_(Sc,{name:"sleep.fn"});function Nt(o,t=0){return Nt.querySelectorEx===void 0&&(Nt.getShadowRoot=e=>e.openOrClosedShadowRoot?e.openOrClosedShadowRoot:self.chrome?.dom?.openOrClosedShadowRoot?self.chrome.dom.openOrClosedShadowRoot(e):e.shadowRoot,Nt.queryOrEvaluateSelector=(e,n)=>{if(e.startsWith("xpath:")===!1)return Array.from(n.querySelectorAll(e));let a=document.evaluate(e.slice(6),n,null,7,null),s=[];if(a.resultType===7)for(let i=0;i<a.snapshotLength;i++)s[i]=a.snapshotItem(i);return s},Nt.querySelectorEx=(e,n=document)=>{let a=e.indexOf(" >>> ");if(a===-1)return Nt.queryOrEvaluateSelector(e,n);let s=e.slice(0,a).trim(),i=e.slice(a+5).trim(),r=Nt.queryOrEvaluateSelector(s,n),c=[];for(let l=0;l<r.length;l++){let u=Nt.getShadowRoot(r[l]);u&&Nt.querySelectorEx(i,u).forEach(d=>c.push(d))}return c},Nt.lookup=e=>{let n=e.startsWith("when-visible:"),a=n?e.slice(13):e,s=Nt.querySelectorEx(a);return n!==!0?s:s.filter(i=>i.checkVisibility({opacityProperty:!0,visibilityProperty:!0}))},Nt.lookupAsync=e=>{let n=Nt.lookup(e.directive);if(n.length||Date.now()>=e.until)return e.observer&&(e.observer.disconnect(),e.observer=void 0),e.timer&&(ra(e.timer),e.timer=void 0),e.resolve(n);e.observer===void 0&&(e.observer=new MutationObserver(()=>{Nt.lookupAsync(e)}),e.observer.observe(document,{attributes:!0,childList:!0,subtree:!0})),e.timer===void 0&&(e.timer=Se(()=>{e.timer=void 0,Nt.lookupAsync(e)},{timeout:151}))}),t===0?Nt.lookup(o):new Promise(e=>{Nt.lookupAsync({directive:o,until:t,resolve:e})})}_(Nt,{name:"lookup-elements.fn",dependencies:[ra,Se]});function At(o,t){let e=r=>{let c={loading:1,asap:1,interactive:2,end:2,2:2,complete:3,idle:3,3:3},l=Array.isArray(r)?r:[r];for(let u of l){let d=`${u}`;if(Object.hasOwn(c,d)!==!1)return c[d]}return 0},n=e(t);if(e(document.readyState)>=n){o();return}let a=()=>{e(document.readyState)<n||(o(),s.removeEventListener.apply(document,i))},s=A(),i=["readystatechange",a,{capture:!0}];s.addEventListener.apply(document,i)}_(At,{name:"run-at.fn",dependencies:[A]});function ca(o){if(document.documentElement){o();return}let t=new MutationObserver(()=>{t.disconnect(),o()});t.observe(document,{childList:!0})}_(ca,{name:"run-at-html-element.fn"});function Th(o="",t="",e=""){if(typeof o!="string"||o==="")return;let n=A(),a=n.makeLogPrefix("abort-current-script",o,t,e),s=n.patternToRegex(t),i=n.patternToRegex(e),r=document.currentScript,c=ae(),l=new WeakMap,u=Object.getOwnPropertyDescriptor(Node.prototype,"textContent").get,d=p=>{let f=u.call(p);if(f.trim()!=="")return f;if(l.has(p))return l.get(p);let[,k,w]=/^data:([^,]*),(.+)$/.exec(p.src.trim())||["","",""];try{switch(!0){case k.endsWith(";base64"):f=self.atob(w);break;default:f=self.decodeURIComponent(w);break}}catch{}return l.set(p,f),f},h=()=>{let p=document.currentScript;if(!(p instanceof HTMLScriptElement)||p===r||e!==""&&i.test(p.src)===!1)return;n.logLevel>1&&e!==""&&n.uboLog(a,`Matched src
${p.src}`);let f=d(p);if(s.test(f)!==!1)throw n.logLevel>1&&n.uboLog(a,`Matched text
${f}`),n.uboLog(a,"Aborted"),new ReferenceError(c)},m=zt(o,{get:function(){return h(),m},set:function(p){h(),m=p}},{canThrow:!0})}_(Th,{name:"abort-current-script.fn",dependencies:[ae,A,zt]});function hj(...o){ca(()=>{Th(...o)})}_(hj,{name:"abort-current-script.js",aliases:["abort-current-inline-script.js","acis.js","acs.js"],dependencies:[Th,ca]});function Ks(o=!1,t,e="",n="",a="",s={}){if(e===""||n==="")return;let i=A(),r=o===!1&&/^\[.+\]$/.test(a)?a.slice(1,-1):"",c=p=>r!==""?p.getAttribute(r)||"":a,l=()=>{let p;try{p=document.querySelectorAll(e)}catch{return!1}for(let f of p){let k=f.getAttribute(n),w=c(f);w!==k&&(w!==""&&/^on/i.test(n)&&n.toLowerCase()in f||(f.setAttribute(n,w),i.uboLog(t,`${n}="${w}"`)))}return!0},u,d,h=p=>{if(d!==void 0)return;let f=!1;for(let k of p)if(k.addedNodes.length!==0){for(let w of k.addedNodes)if(w.nodeType===1){f=!0;break}if(f)break}f!==!1&&(d=self.requestAnimationFrame(()=>{d=void 0,l()}))},m=()=>{if(l()===!1)return;u=new MutationObserver(h);let p=document.documentElement;p instanceof self.Node&&u.observe(p,{subtree:!0,childList:!0})};At(()=>{m()},s.runAt||"idle")}_(Ks,{name:"set-attr.fn",dependencies:[At,A]});function dj(o="",t="",e="",...n){let a=A(),s=a.makeLogPrefix("set-attr",o,t,e);if(["","false","true"].includes(e.toLowerCase())===!1){if(/^\d+$/.test(e)){let c=parseInt(e,10);if(c>=32768)return;e=`${c}`}else if(/^\[.+\]$/.test(e)===!1)return}let r=a.parseVarargs(n);Ks(!1,s,o,t,e,r)}_(dj,{name:"set-attr.js",dependencies:[A,Ks],world:"ISOLATED"});function mj(o="",t="",e="",...n){let a=A(),s=a.makeLogPrefix("trusted-set-attr",o,t,e),i=a.parseVarargs(n);Ks(!0,s,o,t,e,i)}_(mj,{name:"trusted-set-attr.js",requiresTrust:!0,dependencies:[A,Ks],world:"ISOLATED"});function pj(o="",t="",e="",...n){if(typeof o!="string"||o==="")return;let a=A(),s=a.makeLogPrefix("remove-attr",o,t,e,...n),i=a.String_split.call(o,/\s*\|\s*/),r=i.map(k=>{let w=CSS.escape(k);return t.includes(`[${w}]`)?t:`${t}[${w}]`}).join(","),c=/\basap\b/.test(e)===!1,l=a.parseVarargs(n);a.logLevel>1&&a.uboLog(s,`Target selector:
	${r}`);let u=k=>{for(let w of i)k.hasAttribute(w)!==!1&&(k.removeAttribute(w),a.uboLog(s,`Removed attribute '${w}'`))},d=k=>{for(let w of k??document.querySelectorAll(r))u(w)},h=()=>{h.timer===void 0&&(h.timer=Se(()=>{h.timer=void 0,d()},{timeout:17}))},m=k=>{for(let{addedNodes:w,removedNodes:x}of k){for(let T of w)if(T.nodeType===1){if(c)return h();T.matches(r)&&u(T),T.childElementCount&&d(T.querySelectorAll(r))}if(c)return;for(let T of x)T.nodeType===1&&T.matches(r)&&u(T)}},p=()=>{f.observer&&(f.observer.disconnect(),f.observer=void 0),h.timer&&(ra(h.timer),h.timer=void 0),a.logLevel>1&&a.uboLog(s,"Quitting")},f=()=>{d(),!(/\bstay\b/.test(e)===!1&&l.quitAfter===void 0)&&(f.observer=new MutationObserver(m),f.observer.observe(document,{attributes:!0,attributeFilter:i,childList:!0,subtree:!0}),l.quitAfter&&At(()=>{self.setTimeout(p,l.quitAfter*1e3)},"load"))};At(()=>{f()},a.String_split.call(e,/\s+/))}_(pj,{name:"remove-attr.js",aliases:["ra.js"],dependencies:[ra,Se,At,A]});function fj(o,t="",e="",...n){if(o===""||t==="")return;let a=A(),s=a.makeLogPrefix("trusted-create-html",o,t,e),i=a.parseVarargs(n);self.trustedCreateHTML=!0;let r=self.frameElement;for(;r;){let w=r.ownerDocument;if(w===null)break;let x=w.defaultView;if(x===null)break;if(x.trustedCreateHTML)return;r=r.frameElement}let c=parseInt(e,10),u=new DOMParser().parseFromString(t,"text/html"),d=[];for(;u.body.firstChild!==null;)d.push(document.adoptNode(u.body.firstChild));if(d.length===0)return;let h=[],m=()=>{for(let w of h)w.parentNode!==null&&w.parentNode.removeChild(w);a.uboLog(s,"Node(s) removed")},p=(w,x)=>{for(let T of x)w.append(T),!isNaN(c)&&h.push(T)},f=()=>{let w=document.querySelectorAll(o);if(w.length===0)return!1;let x=Math.min(w.length,i.limit||1)-1;for(let T=0;T<x;T++)p(w[T],d.map(E=>E.cloneNode(!0)));return p(w[x],d),a.uboLog(s,"Node(s) appended"),h.length===0||setTimeout(m,c),!0};At(()=>{if(f())return;let w=new MutationObserver(()=>{f()!==!1&&w.disconnect()}),x={childList:!0,subtree:!0};/[#.[]/.test(o)&&(x.attributes=!0,o.includes("[")===!1&&(x.attributeFilter=[],o.includes("#")&&x.attributeFilter.push("id"),o.includes(".")&&x.attributeFilter.push("class"))),w.observe(document,x)},i.runAt||"loading")}_(fj,{name:"trusted-create-html.js",requiresTrust:!0,dependencies:[At,A],world:"ISOLATED"});_(ke,{name:"urlskip.fn"});function gj(o="",t=""){if(typeof o!="string"||o==="")return;let e=A(),n=e.makeLogPrefix("href-sanitizer",o,t);t===""&&(t="text");let a=(h,m)=>{let p=[];try{p=document.querySelectorAll(`a[href="${h}"`)}catch{}for(let f of p)f.setAttribute("href",m);return p.length},s=h=>{if(typeof h!="string"||h===""||/[\x00-\x20\x7f]/.test(h))return"";try{return new URL(h,document.location).href}catch{}return""},i=(h,m)=>{if(/^\[.*\]$/.test(m))return h.getAttribute(m.slice(1,-1).trim())||"";if(m==="text")return h.textContent.replace(/^[^\x21-\x7e]+/,"").replace(/[^\x21-\x7e]+$/,"");let p=m.replace(/(\S)\?/g,"\\1 ?").split(/\s+/),f=ke(h.href,!1,p);if(f!==void 0)return f.replace(/ /g,"%20")},r=()=>{let h=[];try{h=document.querySelectorAll(o)}catch{return!1}for(let m of h){if(m.localName!=="a"||m.hasAttribute("href")===!1)continue;let p=m.getAttribute("href"),f=i(m,t),k=s(f);if(k===""||k===p)continue;m.setAttribute("href",k);let w=a(p,k);e.uboLog(n,`Sanitized ${w+1} links to
${k}`)}return!0},c,l,u=h=>{if(l!==void 0)return;let m=!1;for(let p of h)if(p.addedNodes.length!==0){for(let f of p.addedNodes)if(f.nodeType===1){m=!0;break}if(m)break}m!==!1&&(l=Se(()=>{l=void 0,r()}))},d=()=>{r()!==!1&&(c=new MutationObserver(u),c.observe(document.body,{subtree:!0,childList:!0}))};At(()=>{d()},"interactive")}_(gj,{name:"href-sanitizer.js",world:"ISOLATED",aliases:["urlskip.js"],dependencies:[Se,At,A,ke]});var xc=He;_(xc,{name:"arglist-parser.fn"});var dt=An;_(dt,{name:"jsonpath.fn"});function se(o,t){if(se.proxies===void 0){se.proxies=new WeakMap,se.nativeToString=Function.prototype.toString;let e=new Proxy(Function.prototype.toString,{apply(n,a){let s=a;for(;;){let i=se.proxies.get(s);if(i===void 0)break;s=i}return se.nativeToString.call(s)}});se.proxies.set(e,se.nativeToString),Function.prototype.toString=e}se.proxies.set(o,t)}_(se,{name:"proxy-tostring.fn"});function M(o="",t="",e={}){let n=globalThis,a=o;for(;;){let c=a.indexOf(".");if(c===-1)break;if(n=n[a.slice(0,c)],!(n instanceof Object))return;a=a.slice(c+1)}let s=n[a];if(typeof s!="function")return;if(M.CtorContext===void 0&&(M.ctorContexts=[],M.CtorContext=class{constructor(...c){this.init(...c)}init(c,l){return this.callFn=c,this.callArgs=l,this}reflect(){let c=Reflect.construct(this.callFn,this.callArgs);return this.callFn=this.callArgs=this.private=void 0,M.ctorContexts.push(this),c}static factory(...c){return M.ctorContexts.length!==0?M.ctorContexts.pop().init(...c):new M.CtorContext(...c)}},M.applyContexts=[],M.ApplyContext=class{constructor(...c){this.init(...c)}init(c,l,u){return this.callFn=c,this.thisArg=l,this.callArgs=u,this}reflect(){let c=Reflect.apply(this.callFn,this.thisArg,this.callArgs);return this.callFn=this.thisArg=this.callArgs=this.private=void 0,M.applyContexts.push(this),c}static factory(...c){return M.applyContexts.length!==0?M.applyContexts.pop().init(...c):new M.ApplyContext(...c)}},M.isCtor=new Map,M.proxies=new WeakMap,(e.skipToString||M.skipToString)!==!0)){M.nativeToString=Function.prototype.toString;let c=new Proxy(Function.prototype.toString,{apply(l,u){let d=u;for(;;){let h=M.proxies.get(d);if(h===void 0)break;d=h}return M.nativeToString.call(d)}});M.proxies.set(c,M.nativeToString),Function.prototype.toString=c}M.isCtor.has(o)===!1&&M.isCtor.set(o,s.prototype?.constructor===s);let i={apply(c,l,u){return t(M.ApplyContext.factory(c,l,u))}};M.isCtor.get(o)&&(i.construct=function(c,l){return t(M.CtorContext.factory(c,l))});let r=new Proxy(s,i);M.proxies.set(r,s),n[a]=r}_(M,{name:"proxy-apply.fn"});function bj(o=""){try{if(typeof M!="function"||(o=JSON.parse(o),typeof o!="object"))return;Object.assign(M,o)}catch{}}_(bj,{name:"proxy-apply-config.js",priority:100});function Js(o=!1,t="",e=""){if(t==="")return;let n=A(),a=n.makeLogPrefix(`${o?"trusted-":""}edit-outbound-object`,t,e),s=dt.create(e);if(s.valid===!1||s.value!==void 0&&o!==!0)return n.uboLog(a,"Bad JSONPath query");M(t,function(i){let r=i.reflect(),c=s.apply(r);return c===void 0?r:(n.uboLog(a,"Edited"),n.logLevel>1&&n.uboLog(a,`After edit:
${n.JSON_stringify(c,null,2)}`),c)})}_(Js,{name:"edit-outbound-object.fn",dependencies:[dt,M,A]});function wj(o="",t=""){Js(!1,o,t)}_(wj,{name:"edit-outbound-object.js",dependencies:[Js]});function yj(o="",t=""){Js(!0,o,t)}_(yj,{name:"trusted-edit-outbound-object.js",requiresTrust:!0,dependencies:[Js]});function Xs(o=!1,t="",...e){let n=A(),a=n.makeLogPrefix(`${o?"trusted-":""}json-edit`,t,...e),s=dt.create(t);if(s.valid===!1||s.value!==void 0&&o!==!0)return n.uboLog(a,"Bad JSONPath query");let i=n.parseVarargs(e),r=i.matches&&n.initPattern(i.matches);M("JSON.parse",function(c){let l=c.callArgs[0],u=c.reflect();if(r&&typeof l=="string"&&n.testPattern(r,l)===!1)return u;let d=s.apply(u);return d===void 0?u:(n.uboLog(a,"Edited"),n.logLevel>1&&n.uboLog(a,`After edit:
${n.JSON_stringify(d,null,2)}`),d)})}_(Xs,{name:"json-edit.fn",dependencies:[dt,M,A]});function kj(o="",...t){Xs(!1,o,...t)}_(kj,{name:"json-edit.js",dependencies:[Xs]});function vj(o="",...t){Xs(!0,o,...t)}_(vj,{name:"trusted-json-edit.js",requiresTrust:!0,dependencies:[Xs]});function Zs(o=!1,t="",e="",n=""){if(t==="")return;let a=A(),s=a.makeLogPrefix(`${o?"trusted-":""}edit-inbound-object`,t,n),i=dt.create(n);if(i.valid===!1||i.value!==void 0&&o!==!0)return a.uboLog(s,"Bad JSONPath query");let r=parseInt(e,10);if(isNaN(r))return;let c=u=>{if(Array.isArray(u)!==!1){if(r>=0)return u.length<=r?void 0:r;if(!(u.length<-r))return u.length+r}},l=u=>{let d;try{d=a.structuredClone(u)}catch{}if(typeof d!="object"||d===null)return;let h=i.apply(d);if(h!==void 0)return a.uboLog(s,"Edited"),a.logLevel>1&&a.uboLog(s,`After edit:
${a.JSON_stringify(h,null,2)}`),h};M(t,function(u){let d=c(u.callArgs);if(d!==void 0){let h=u.callArgs[d];if(typeof h=="object"){let m=l(h);m&&(u.callArgs[d]=m)}}return u.reflect()})}_(Zs,{name:"edit-inbound-object.fn",dependencies:[dt,M,A]});function Sj(o="",t="",e=""){Zs(!1,o,t,e)}_(Sj,{name:"edit-inbound-object.js",dependencies:[Zs]});function xj(o="",t="",e=""){Zs(!0,o,t,e)}_(xj,{name:"trusted-edit-inbound-object.js",requiresTrust:!0,dependencies:[Zs]});function Qs(o=!1,t="",e="",n=""){if(t==="")return;let a=A(),s=a.makeLogPrefix(`${o?"trusted-":""}edit-this-object`,t,e),i=dt.create(e);if(i.valid===!1||i.value!==void 0&&o!==!0)return a.uboLog(s,"Bad JSONPath query");let r=c=>{let l=i.apply(c);l!==void 0&&(a.uboLog(s,"Edited"),!(a.logLevel<=1)&&a.uboLog(s,`After edit:
${a.JSON_stringify(l,null,2)}`))};M(t,function(c){let{thisArg:l}=c,u;return n==="after"&&(u=c.reflect()),r(l),n!=="after"&&(u=c.reflect()),u})}_(Qs,{name:"edit-this-object.fn",dependencies:[dt,M,A]});function jj(...o){Qs(!1,...o)}_(jj,{name:"edit-this-object.js",dependencies:[Qs]});function Tj(...o){Qs(!0,...o)}_(Tj,{name:"trusted-edit-this-object.js",requiresTrust:!0,dependencies:[Qs]});function ti(o=!1,t="",e=""){if(t==="")return;let n=A(),a=n.makeLogPrefix(`${o?"trusted-":""}edit-object-on-getter`,t,e),s=dt.create(e);if(s.valid===!1||s.value!==void 0&&o!==!0)return n.uboLog(a,"Bad JSONPath query");let i=c=>{let l=s.apply(c);l!==void 0&&(n.uboLog(a,"Edited"),!(n.logLevel<=1)&&n.uboLog(a,`After edit:
${n.JSON_stringify(l,null,2)}`))},r=zt(t,{get:function(){return r instanceof Object&&i(r),r},set:function(c){r=c}})}_(ti,{name:"edit-object-on-getter.fn",dependencies:[dt,A,zt]});function Aj(...o){ti(!1,...o)}_(Aj,{name:"edit-object-on-getter.js",dependencies:[ti]});function Cj(...o){ti(!0,...o)}_(Cj,{name:"trusted-edit-object-on-getter.js",requiresTrust:!0,dependencies:[ti]});function ei(o=!1,t="",e=""){if(t==="")return;let n=A(),a=n.makeLogPrefix(`${o?"trusted-":""}edit-object-on-setter`,t,e),s=dt.create(e);if(s.valid===!1||s.value!==void 0&&o!==!0)return n.uboLog(a,"Bad JSONPath query");let i=c=>{let l=s.apply(c);l!==void 0&&(n.uboLog(a,"Edited"),!(n.logLevel<=1)&&n.uboLog(a,`After edit:
${n.JSON_stringify(l,null,2)}`))},r=zt(t,{get:function(){return r},set:function(c){r=c,r instanceof Object&&i(r)}});r instanceof Object&&i(r)}_(ei,{name:"edit-object-on-setter.fn",dependencies:[dt,A,zt]});function Ej(...o){ei(!1,...o)}_(Ej,{name:"edit-object-on-setter.js",dependencies:[ei]});function Lj(...o){ei(!0,...o)}_(Lj,{name:"trusted-edit-object-on-setter.js",requiresTrust:!0,dependencies:[ei]});async function oi(o=!1,t="",e="",n=""){if(t==="")return;let a=A(),s=a.makeLogPrefix(`${o?"trusted-":""}edit-element-object`,t,e,n),i=dt.create(e);if(i.valid===!1||i.value!==void 0&&o!==!0)return a.uboLog(s,"Bad JSONPath query");let r=l=>{for(let u of l)i.apply(u)!==void 0&&a.uboLog(s,"Edited")},c=n!==""?Date.now()+parseInt(n,10):0;do{let l=Nt(t,c);if(Array.isArray(l))r(l);else if(l instanceof Promise){let u=await l;r(u)}await Sc()}while(Date.now()<c)}_(oi,{name:"edit-element-object.fn",dependencies:[dt,Nt,A,Sc]});function Nj(...o){oi(!1,...o)}_(Nj,{name:"edit-element-object.js",dependencies:[oi]});function Oj(...o){oi(!0,...o)}_(Oj,{name:"trusted-edit-element-object.js",requiresTrust:!0,dependencies:[oi]});function ni(o,t="",...e){let n=A(),a=n.makeLogPrefix(`${o?"trusted-":""}json-edit-xhr-response`,t),s=new WeakMap,i=dt.create(t);if(i.valid===!1||i.value!==void 0&&o!==!0)return n.uboLog(a,"Bad JSONPath query");let r=n.parseVarargs(e),c=pt(r.propsToMatch,"url");self.XMLHttpRequest=class extends self.XMLHttpRequest{open(l,u,...d){let h={method:l,url:u},m=c.size===0||ft(c,h);return m&&(n.logLevel>1&&Array.isArray(m)&&n.uboLog(a,`Matched "propsToMatch":
	${m.join(`
	`)}`),s.set(this,h)),super.open(l,u,...d)}get response(){let l=super.response,u=s.get(this);if(u===void 0)return l;let d=typeof l=="string"?l.length:void 0;if(u.lastResponseLength!==d&&(u.response=void 0,u.lastResponseLength=d),u.response!==void 0)return u.response;let h;if(typeof l=="object")h=l;else if(typeof l=="string")try{h=n.JSON_parse(l)}catch{}if(typeof h!="object"||h===null)return u.response=l;let m=i.apply(h);if(m===void 0)return u.response=l;n.uboLog(a,"Edited");let p=typeof l=="string"?dt.toJSON(m,n.JSON_stringify):m;return u.response=p}get responseText(){let l=this.response;return typeof l!="string"?super.responseText:l}}}_(ni,{name:"json-edit-xhr-response.fn",dependencies:[dt,ft,pt,A]});function _j(o="",...t){ni(!1,o,...t)}_(_j,{name:"json-edit-xhr-response.js",dependencies:[ni]});function zj(o="",...t){ni(!0,o,...t)}_(zj,{name:"trusted-json-edit-xhr-response.js",requiresTrust:!0,dependencies:[ni]});function ai(o,t="",...e){let n=A(),a=n.makeLogPrefix(`${o?"trusted-":""}json-edit-xhr-request`,t),s=new WeakMap,i=dt.create(t);if(i.valid===!1||i.value!==void 0&&o!==!0)return n.uboLog(a,"Bad JSONPath query");let r=n.parseVarargs(e),c=pt(r.propsToMatch,"url");self.XMLHttpRequest=class extends self.XMLHttpRequest{open(l,u,...d){let h={method:l,url:u},m=c.size===0||ft(c,h);return m&&(n.logLevel>1&&Array.isArray(m)&&n.uboLog(a,`Matched "propsToMatch":
	${m.join(`
	`)}`),s.set(this,h)),super.open(l,u,...d)}send(l){s.get(this)&&(l=this.#t(l)||l),super.send(l)}#t(l){if(typeof l!="string")return;let u;try{u=n.JSON_parse(l)}catch{}if(!(u instanceof Object))return;let d=i.apply(u);if(d!==void 0)return l=n.JSON_stringify(d),n.uboLog(a,"Edited"),n.logLevel>1&&n.uboLog(a,`After edit:
${l}`),l}}}_(ai,{name:"json-edit-xhr-request.fn",dependencies:[dt,ft,pt,A]});function Rj(o="",...t){ai(!1,o,...t)}_(Rj,{name:"json-edit-xhr-request.js",dependencies:[ai]});function Ij(o="",...t){ai(!0,o,...t)}_(Ij,{name:"trusted-json-edit-xhr-request.js",requiresTrust:!0,dependencies:[ai]});function si(o,t="",...e){let n=A(),a=n.makeLogPrefix(`${o?"trusted-":""}json-edit-fetch-response`,t),s=dt.create(t);if(s.valid===!1||s.value!==void 0&&o!==!0)return n.uboLog(a,"Bad JSONPath query");let i=n.parseVarargs(e),r=pt(i.propsToMatch,"url");M("fetch",function(c){let l=c.callArgs,u=c.reflect();if(r.size!==0){let d=Rt(...l),h=ft(r,d);if(h===void 0)return u;n.logLevel>1&&n.uboLog(a,`Matched "propsToMatch":
	${h.join(`
	`)}`)}return u.then(d=>d.clone().json().then(m=>{if(typeof m!="object")return d;let p=s.apply(m);if(p===void 0)return d;n.uboLog(a,"Edited");let f=Response.json(p,{status:d.status,statusText:d.statusText,headers:d.headers});return Object.defineProperties(f,{ok:{value:d.ok},redirected:{value:d.redirected},type:{value:d.type},url:{value:d.url}}),f}).catch(m=>(n.uboErr(a,"Error:",m),d))).catch(d=>(n.uboErr(a,"Error:",d),u))})}_(si,{name:"json-edit-fetch-response.fn",dependencies:[Rt,dt,ft,pt,M,A]});function Pj(o="",...t){si(!1,o,...t)}_(Pj,{name:"json-edit-fetch-response.js",dependencies:[si]});function Dj(o="",...t){si(!0,o,...t)}_(Dj,{name:"trusted-json-edit-fetch-response.js",requiresTrust:!0,dependencies:[si]});function ii(o,t="",...e){let n=A(),a=n.makeLogPrefix(`${o?"trusted-":""}json-edit-fetch-request`,t),s=dt.create(t);if(s.valid===!1||s.value!==void 0&&o!==!0)return n.uboLog(a,"Bad JSONPath query");let i=n.parseVarargs(e),r=pt(i.propsToMatch,"url"),c=u=>{if(typeof u!="string")return;let d;try{d=n.JSON_parse(u)}catch{}if(!(d instanceof Object))return;let h=s.apply(d);if(h!==void 0)return n.JSON_stringify(h)},l=u=>{let d=u.callArgs,[h,m]=d,p=m?.body;if(!p)return u.reflect();let f=c(p);if(f===void 0||f===p)return u.reflect();if(r.size!==0){let k=Rt(h,m),w=ft(r,k);if(w===void 0)return u.reflect();n.logLevel>1&&n.uboLog(a,`Matched "propsToMatch":
	${w.join(`
	`)}`)}return n.uboLog(a,"Edited"),n.logLevel>1&&n.uboLog(a,`After edit:
${f}`),m.body=f,u.reflect()};M("fetch",l),M("Request",l)}_(ii,{name:"json-edit-fetch-request.fn",dependencies:[Rt,dt,ft,pt,M,A]});async function Ah(o=!1,t="",e="",n="",a=""){if(t===""||n==="")return;let s=A(),i=s.makeLogPrefix(`${o?"trusted-":""}edit-inbound-element`,t,e,n,a),r=dt.create(a);if(r.valid===!1||r.value!==void 0&&o!==!0)return s.uboLog(i,"Bad JSONPath query");let c=parseInt(e,10),l=d=>{if(e==="this")return d.thisArg;let{callArgs:h}=d;if(Array.isArray(h)!==!1&&!isNaN(c)){if(c>=0)return h.length<=c?void 0:h[c];if(!(h.length<-c))return h[h.length+c]}},u=d=>{d instanceof Element&&d.matches(n)!==!1&&(d=r.apply(d),d!==void 0&&s.uboLog(i,"Edited"))};M(t,function(d){let h=l(d);return h!==void 0&&u(h),d.reflect()})}_(Ah,{name:"edit-inbound-element.fn",dependencies:[dt,M,A]});function Mj(...o){Ah(!0,...o)}_(Mj,{name:"trusted-edit-inbound-element.js",requiresTrust:!0,dependencies:[Ah]});function Fj(o="",...t){ii(!1,o,...t)}_(Fj,{name:"json-edit-fetch-request.js",dependencies:[ii]});function Bj(o="",...t){ii(!0,o,...t)}_(Bj,{name:"trusted-json-edit-fetch-request.js",requiresTrust:!0,dependencies:[ii]});function ri(o,t="",e){let n=A(),a=/\r?\n/.exec(t)?.[0]||`
`,s=t.split(`
`),i=[];for(let r of s){let c=e.exec(r);if(c===null){i.push(r);continue}let l=c[1],u;try{u=n.JSON_parse(l)}catch{}if(typeof u!="object"||u===null){i.push(r);continue}let d=o.apply(u);if(d===void 0){i.push(r);continue}let h=n.JSON_stringify(d),m=[r.slice(0,c.index),h,r.slice(c.index+l.length)].join("");i.push(m)}return i.join(a)}_(ri,{name:"jsonl-edit.fn",dependencies:[dt,A]});function ci(o,t="",...e){let n=A(),a=n.makeLogPrefix(`${o?"trusted-":""}jsonl-edit-xhr-response`,t),s=new WeakMap,i=dt.create(t);if(i.valid===!1||i.value!==void 0&&o!==!0)return n.uboLog(a,"Bad JSONPath query");let r=n.parseVarargs(e),c=pt(r.propsToMatch,"url"),l=r.jsonExtract?new RegExp(r.jsonExtract):/^(.*)$/;self.XMLHttpRequest=class extends self.XMLHttpRequest{open(u,d,...h){let m={method:u,url:d},p=c.size===0||ft(c,m);return p&&(n.logLevel>1&&Array.isArray(p)&&n.uboLog(a,`Matched "propsToMatch":
	${p.join(`
	`)}`),s.set(this,m)),super.open(u,d,...h)}get response(){let u=super.response,d=s.get(this);if(d===void 0)return u;let h=typeof u=="string"?u.length:void 0;if(d.lastResponseLength!==h&&(d.response=void 0,d.lastResponseLength=h),d.response!==void 0)return d.response;if(typeof u!="string")return d.response=u;let m=ri(i,u,l);return m!==u&&n.uboLog(a,"Pruned"),d.response=m}get responseText(){let u=this.response;return typeof u!="string"?super.responseText:u}}}_(ci,{name:"jsonl-edit-xhr-response.fn",dependencies:[dt,ri,ft,pt,A]});function Hj(o="",...t){ci(!1,o,...t)}_(Hj,{name:"jsonl-edit-xhr-response.js",dependencies:[ci]});function $j(o="",...t){ci(!0,o,...t)}_($j,{name:"trusted-jsonl-edit-xhr-response.js",requiresTrust:!0,dependencies:[ci]});function li(o,t="",...e){let n=A(),a=n.makeLogPrefix(`${o?"trusted-":""}jsonl-edit-fetch-response`,t),s=dt.create(t);if(s.valid===!1||s.value!==void 0&&o!==!0)return n.uboLog(a,"Bad JSONPath query");let i=n.parseVarargs(e),r=pt(i.propsToMatch,"url"),c=i.jsonExtract?new RegExp(i.jsonExtract):/^(.*)$/,l=t==="";M("fetch",function(u){let d=u.callArgs,h=u.reflect();if(r.size!==0){let m=Rt(...d),p=ft(r,m);if(p===void 0)return h;n.logLevel>1&&n.uboLog(a,`Matched "propsToMatch":
	${p.join(`
	`)}`)}return h.then(m=>m.clone().text().then(f=>{if(typeof f!="string")return f;if(l)return n.uboLog(a,f),m;let k=ri(s,f,c);if(k===f)return m;n.uboLog(a,"Pruned");let w=new Response(k,{status:m.status,statusText:m.statusText,headers:m.headers});return Object.defineProperties(w,{ok:{value:m.ok},redirected:{value:m.redirected},type:{value:m.type},url:{value:m.url}}),w}).catch(f=>(n.uboErr(a,"Error:",f),m))).catch(m=>(n.uboErr(a,"Error:",m),h))})}_(li,{name:"jsonl-edit-fetch-response.fn",dependencies:[Rt,dt,ri,ft,pt,M,A]});function Gj(o="",...t){li(!1,o,...t)}_(Gj,{name:"jsonl-edit-fetch-response.js",dependencies:[li]});function Uj(o="",...t){li(!0,o,...t)}_(Uj,{name:"trusted-jsonl-edit-fetch-response.js",requiresTrust:!0,dependencies:[li]});function ao(o,t=""){let e=A(),n=ae(),a=new e.Error(n),s=new URL(self.location.href);s.hash="";let i=/(.*?@)?(\S+)(:\d+):\d+\)?$/,r=[];for(let u of e.String_split.call(a.stack,/[\n\r]+/)){if(u.includes(n))continue;u=u.trim();let d=e.RegExp_exec.call(i,u);if(d===null)continue;let h=d[2];h.startsWith("(")&&(h=h.slice(1)),h===s.href?h="inlineScript":h.startsWith("<anonymous>")&&(h="injectedScript");let m=d[1]!==void 0?d[1].slice(0,-1):u.slice(0,d.index).trim();m.startsWith("at")&&(m=m.slice(2).trim());let p=d[3];r.push(" "+`${m} ${h}${p}:1`.trim())}r[0]=`stackDepth:${r.length-1}`;let c=r.join("	"),l=o.matchAll!==!0&&e.testPattern(o,c);return(t==="all"||t==="match"&&l||t==="nomatch"&&!l)&&e.uboLog(c.replace(/\t/g,`
`)),l}_(ao,{name:"matches-stack-trace.fn",dependencies:[ae,A]});function Wj(o="",t="",...e){if(typeof o!="string")return;let n=A(),a=n.initPattern(t,{canNegate:!0}),s=n.parseVarargs(e);t===""&&(s.log="all");let i=function(c,l){let u=l.indexOf(".");if(u===-1){let p=c[l];Object.defineProperty(c,l,{get:function(){let f=n.logLevel>1?"all":"match";if(ao(a,f))throw new ReferenceError(ae());return p},set:function(f){let k=n.logLevel>1?"all":"match";if(ao(a,k))throw new ReferenceError(ae());p=f}});return}let d=l.slice(0,u),h=c[d];if(l=l.slice(u+1),h){i(h,l);return}let m=Object.getOwnPropertyDescriptor(c,d);m&&m.set!==void 0||Object.defineProperty(c,d,{get:function(){return h},set:function(p){h=p,p instanceof Object&&i(p,l)}})};i(window,o)}_(Wj,{name:"abort-on-stack-trace.js",aliases:["aost.js"],dependencies:[ae,ao,A]});function so(o,t,e=!1){let n=A(),a=o,s=t;for(;;){if(typeof a!="object"||a===null)return!1;let i=s.indexOf(".");if(i===-1){if(e===!1)return n.Object_hasOwn(a,s);let u=!1;if(s==="*")for(let d in a)n.Object_hasOwn(a,d)!==!1&&(delete a[d],u=!0);else n.Object_hasOwn(a,s)&&(delete a[s],u=!0);return u}let r=s.slice(0,i),c=s.slice(i+1),l=!1;if(r==="[-]"&&Array.isArray(a)){let u=a.length;for(;u--;)so(a[u],c)!==!1&&(a.splice(u,1),l=!0);return l}if(r==="{-}"&&a instanceof Object){for(let u of Object.keys(a))so(a[u],c)!==!1&&(delete a[u],l=!0);return l}if(r==="[]"&&Array.isArray(a)||r==="{}"&&a instanceof Object||r==="*"&&a instanceof Object){for(let u of Object.keys(a))so(a[u],c,e)!==!1&&(l=!0);return l}if(n.Object_hasOwn(a,r)===!1)return!1;a=a[r],s=s.slice(i+1)}}_(so,{name:"object-find-owner.fn",dependencies:[A]});function Bt(o,t,e,n={matchAll:!0},a={}){if(typeof t!="string")return;let s=A(),i=t!==""?s.String_split.call(t,/ +/):[],r=i.length!==0&&e!==""?s.String_split.call(e,/ +/):[];if(n.matchAll!==!0&&ao(n,a.logstack)===!1||(Bt.mustProcess===void 0&&(Bt.mustProcess=(l,u)=>{for(let d of u)if(so(l,d)===!1)return!1;return!0}),i.length===0))return;let c="nomatch";if(Bt.mustProcess(o,r))for(let l of i)so(o,l,!0)&&(c="match");if(c==="match")return o}_(Bt,{name:"object-prune.fn",dependencies:[ao,so,A]});function qj(o="",t="",e="",n="",...a){if(o==="")return;let s=globalThis,i=o;for(;;){let m=i.indexOf(".");if(m===-1)break;if(s=s[i.slice(0,m)],!(s instanceof Object))return;i=i.slice(m+1)}if(typeof s[i]!="function")return;let r=parseInt(t);if(isNaN(r)||r<1)return;let c=A(),l=c.parseVarargs(a),u=[];e!==""&&u.push(...c.String_split.call(e,/ +/)),n!==""&&u.push(...c.String_split.call(n,/ +/));let d=c.initPattern(l.stackToMatch||"",{canNegate:!0}),h=m=>{for(let p of u)if(so(m,p)===!1)return!1;return!0};s[i]=new Proxy(s[i],{apply:function(m,p,f){let k=r<=f.length?f[r-1]:void 0;if(k instanceof Object&&h(k)){let w=k;if(l.dontOverwrite)try{w=c.JSON_parse(c.JSON_stringify(k))}catch{w=void 0}if(w!==void 0){let x=Bt(w,e,n,d,l);f[r-1]=x||w}}return Reflect.apply(m,p,f)}})}_(qj,{name:"trusted-prune-inbound-object.js",requiresTrust:!0,dependencies:[so,Bt,A]});function Yj(o="",t="",e="",...n){if(o==="")return;let s=A().parseVarargs(n);M(o,function(i){let r=i.reflect();return r instanceof Object&&Bt(r,t,e,{matchAll:!0},s)||r})}_(Yj,{name:"trusted-prune-outbound-object.js",requiresTrust:!0,dependencies:[Bt,M,A]});function Vj(o="",t="",e="",...n){let a=A(),s=a.makeLogPrefix("json-prune",o,t,e),i=a.initPattern(e,{canNegate:!0}),r=a.parseVarargs(n);M("JSON.parse",function(c){let l=c.reflect();o===""&&a.uboLog(s,a.JSON_stringify(l,null,2));let u=Bt(l,o,t,i,r);return u===void 0?l:(a.uboLog(s,"Pruned"),a.logLevel>1&&a.uboLog(s,`After pruning:
${a.JSON_stringify(u,null,2)}`),u)})}_(Vj,{name:"json-prune.js",dependencies:[Bt,M,A]});function Kj(o="",t="",...e){let n=A(),a=n.makeLogPrefix("json-prune-fetch-response",o,t),s=n.parseVarargs(e),i=pt(s.propsToMatch,"url"),r=n.initPattern(s.stackToMatch||"",{canNegate:!0}),c=o==="",l=function(u,d,h){let m=Reflect.apply(u,d,h);if(i.size!==0){let p=Rt(...h),f=ft(i,p);if(f===void 0)return m;n.logLevel>1&&n.uboLog(a,`Matched "propsToMatch":
	${f.join(`
	`)}`)}return m.then(p=>p.clone().json().then(k=>{if(typeof k!="object")return p;if(c)return n.uboLog(a,n.JSON_stringify(k,null,2)),p;let w=Bt(k,o,t,r,s);if(typeof w!="object")return p;n.uboLog(a,"Pruned");let x=Response.json(w,{status:p.status,statusText:p.statusText,headers:p.headers});return Object.defineProperties(x,{ok:{value:p.ok},redirected:{value:p.redirected},type:{value:p.type},url:{value:p.url}}),x}).catch(k=>(n.uboErr(a,"Error:",k),p))).catch(p=>(n.uboErr(a,"Error:",p),m))};self.fetch=new Proxy(self.fetch,{apply:l})}_(Kj,{name:"json-prune-fetch-response.js",dependencies:[Rt,ft,Bt,pt,A]});function Jj(o="",t="",...e){let n=A(),a=n.makeLogPrefix("json-prune-xhr-response",o,t),s=new WeakMap,i=n.parseVarargs(e),r=pt(i.propsToMatch,"url"),c=n.initPattern(i.stackToMatch||"",{canNegate:!0});self.XMLHttpRequest=class extends self.XMLHttpRequest{open(l,u,...d){let h={method:l,url:u},m="match";return r.size!==0&&ft(r,h)===void 0&&(m="nomatch"),m==="match"&&(n.logLevel>1&&n.uboLog(a,`Matched optional "propsToMatch", "${i.propsToMatch}"`),s.set(this,h)),super.open(l,u,...d)}get response(){let l=super.response,u=s.get(this);if(u===void 0)return l;let d=typeof l=="string"?l.length:void 0;if(u.lastResponseLength!==d&&(u.response=void 0,u.lastResponseLength=d),u.response!==void 0)return u.response;let h;if(typeof l=="object")h=l;else if(typeof l=="string")try{h=n.JSON_parse(l)}catch{}if(typeof h!="object")return u.response=l;let m=Bt(h,o,t,c,i),p;return typeof m=="object"?(p=typeof l=="string"?n.JSON_stringify(m):m,n.uboLog(a,"Pruned")):p=l,u.response=p}get responseText(){let l=this.response;return typeof l!="string"?super.responseText:l}}}_(Jj,{name:"json-prune-xhr-response.js",dependencies:[ft,Bt,pt,A]});function Xj(o="",t=""){M("eval",function(e){let n=e.reflect();return typeof n!="object"?n:n===null?null:Bt(n,o,t)||n})}_(Xj,{name:"evaldata-prune.js",dependencies:[Bt,M]});function Zj(o=""){if(typeof o!="string")return;let t=A(),e=t.makeLogPrefix("noeval-if",o),n=t.patternToRegex(o);M("eval",function(a){let{callArgs:s}=a,i=String(s[0]);if(o!==""&&n.test(i)){t.uboLog(e,`Prevented:
`,i);return}return(o===""||t.logLevel>1)&&t.uboLog(e,`Not prevented:
`,i),a.reflect()})}_(Zj,{name:"noeval-if.js",aliases:["prevent-eval-if.js"],dependencies:[M,A]});function Qj(o="",t="",...e){let n=A(),a=n.parseVarargs(e),s=n.makeLogPrefix("prevent-addEventListener",o,t),i=n.patternToRegex(o,void 0,!0),r=n.patternToRegex(t),c=a.elements||void 0,l=p=>c==="window"?p===window:c==="document"?p===document:p&&p.matches&&p.matches(c)?!0:Array.from(document.querySelectorAll(c)).includes(p),u=p=>{if(p instanceof Window)return"window";if(p instanceof Document)return"document";if(!(p instanceof Element))return"?";let f=[],k=String(p.id);k!==""&&f.push(`#${CSS.escape(k)}`);for(let w=0;w<p.classList.length;w++)f.push(`.${CSS.escape(p.classList.item(w))}`);for(let w=0;w<p.attributes.length;w++){let x=p.attributes.item(w);x.name!=="id"&&x.name!=="class"&&f.push(`[${CSS.escape(x.name)}="${x.value}"]`)}return f.join("")},d=(p,f,k)=>{let w=n.RegExp_test(i,f),x=n.RegExp_test(r,k),T=w||x,E=w&&x;if(n.logLevel>1&&T)debugger;return E&&c!==void 0&&l(p)===!1?!1:E},h=function(p){let{callArgs:f,thisArg:k}=p,w,x;try{w=String(f[0]),typeof f[1]=="function"?x=String(n.Function_toString(f[1])):typeof f[1]=="object"&&f[1]!==null?typeof f[1].handleEvent=="function"&&(x=String(n.Function_toString(f[1].handleEvent))):x=String(f[1])}catch{}if(o===""&&t==="")n.uboLog(s,`Called: ${w}
${x}
${u(k)}`);else if(d(k,w,x))return n.uboLog(s,`Prevented: ${w}
${x}
${u(k)}`);return p.reflect()},m=p=>{let{addEventListener:f}=p;Object.defineProperty(p,"addEventListener",{set(){},get(){return f}})};At(()=>{M("EventTarget.prototype.addEventListener",h),a.protect&&m(EventTarget.prototype),Object.hasOwn(document,"addEventListener")&&(M("document.addEventListener",h),a.protect&&m(document)),Object.hasOwn(window,"addEventListener")&&(M("window.addEventListener",h),a.protect&&m(window))},a.runAt)}_(Qj,{name:"prevent-addEventListener.js",aliases:["addEventListener-defuser.js","aeld.js"],dependencies:[M,At,A]});function tT(){let o=A(),t=o.makeLogPrefix("prevent-bab"),e=[["blockadblock"],["babasbm"],[/getItem\('babn'\)/],["getElementById","String.fromCharCode","ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789","charAt","DOMContentLoaded","AdBlock","addEventListener","doScroll","fromCharCode","<<2|r>>4","sessionStorage","clientWidth","localStorage","Math","random"]],n=function(a){if(typeof a!="string")return!1;for(let s of e){let i=0;for(let r of s)(r instanceof RegExp?r.test(a):a.includes(r))&&(i+=1);if(i/s.length>=.8)return!0}return!1};M("eval",function(a){let s=a.callArgs[0];if(!n(s))return a.reflect();o.uboLog(t,"Prevented"),document.body&&document.body.style.removeProperty("visibility");let i=document.getElementById("babasbmsgx");i&&i.parentNode.removeChild(i)}),M("setTimeout",function(a){let{callArgs:s}=a,i=s[0];return typeof i=="string"&&/\.bab_elementid.$/.test(i)&&(s[0]=()=>{},o.uboLog(t,"Prevented")),a.reflect()})}_(tT,{name:"prevent-bab.js",aliases:["bab-defuser.js","nobab.js"],dependencies:[M,A]});function eT(o="",...t){let e=A(),n=e.makeLogPrefix("prevent-clipboard-write"),a=e.initPattern(o),s=e.parseVarargs(t),i=s.excludeMatches&&e.initPattern(s.excludeMatches),r=['<div style="background-color:beige;color:black;border:1px solid black;display:flex;font-family:sans-serif;font-size:medium;margin:0;position:fixed;top:0;white-space:pre-wrap;width:100%;z-index:2147483647">','<span style="flex-grow:1;padding:0.5em 0 0.5em 0.5em;">${warning}</span>\n','<button style="background-color:#8880;border:0;font-size:24px;padding:0.5em;">\xD7</button>',"</div>"].join(""),c=h=>{let m=document,p=s.domAlert.replace(/\\n/g,`
`),f;if(p.includes("${text}")){let T=m.createElement("code"),E=["background-color: #ddc","display: inline-block","font-family: monospace","font-size: 100%","max-height: 8em","overflow: auto","padding: 0.25em","user-select: all","width: 100%;","word-break: break-all"];(s.selectable??!0)||E.push("user-select: none"),T.style=E.join(";"),T.textContent=h,f=r.replace("${warning}",p.replace("${text}",T.outerHTML))}else f=r.replace("${warning}",p);l&&l.remove(),l=new DOMParser().parseFromString(f,"text/html").querySelector("div"),l.querySelector("button").addEventListener("click",()=>{l!==null&&(l.remove(),l=null)}),l.setAttribute("popover","manual"),m.documentElement.append(l),typeof l.showPopover=="function"&&l.showPopover()},l=null,u=h=>{if(typeof h=="string"&&(h=h.trim(),e.testPattern(a,h)===!0&&!(s.excludeMatches&&e.testPattern(i,h))))return s.domAlert&&c(h),e.uboLog(n,`Prevented:
	`,h),!0},d=()=>{M("navigator.clipboard.writeText",async function(h){let m=`${h.callArgs[0]}`;if(!u(m))return h.reflect()},{skipToString:!0}),M("document.execCommand",function(h){let{callArgs:m}=h;if(m[0]==="copy"||m[0]==="cut"){let p=document.getSelection()?.toString();if(u(p))return!0}return h.reflect()},{skipToString:!0})};At(()=>{self.document.addEventListener("mousemove",d,{once:!0,capture:!0})},"interactive")}_(eT,{name:"prevent-clipboard-write.js",requiresTrust:!0,dependencies:[M,At,A]});function oT(o=""){let t=A(),e=t.makeLogPrefix("prevent-dialog",o),n=()=>{a=void 0;let i=document.querySelectorAll(`dialog${o}`);for(let r of i)typeof r.close=="function"&&r.open!==!1&&(r.close(),t.uboLog(e,"Closed"))},a;new MutationObserver(()=>{a===void 0&&(a=requestAnimationFrame(n))}).observe(document,{attributes:!0,childList:!0,subtree:!0})}_(oT,{name:"prevent-dialog.js",dependencies:[A],world:"ISOLATED"});function ui(o=!1,t="",e="",n="",...a){let s=A(),i=self.setTimeout,r=`${o?"trusted-":""}prevent-fetch`,c=s.makeLogPrefix(r,t,e,n),l=s.parseVarargs(a),u=pt(t,"url"),d={ok:[!1,!0],status:[403],statusText:["","Not Found"],type:["basic","cors","default","error","opaque"]},h={statusText:{value:"OK"}},m={};if(/^\{.*\}$/.test(n))try{Object.entries(JSON.parse(n)).forEach(([p,f])=>{if(p==="headers"&&o){Object.assign(m,f);return}d[p]!==void 0&&d[p].includes(f)!==!1&&(h[p]={value:f})})}catch{}else n!==""&&d.type.includes(n)&&(h.type={value:n});M("fetch",function(f){let{callArgs:k}=f,w=Rt(...k);if(s.logLevel>1||t===""&&e===""){let T=Array.from(Object.entries(w)).map(E=>`${E[0]}:${E[1]}`);s.uboLog(c,`Called: ${T.join(`
`)}`)}if(t===""&&e==="")return f.reflect();let x=ft(u,w);return x===void 0||x.length===0?f.reflect():Promise.resolve(Lo(o,e)).then(T=>{s.uboLog(c,`Prevented with response "${T}"`);let E=Object.assign({},m);E["content-length"]===void 0&&(E["content-length"]=T.length);let D=new Response(T,{headers:E}),$=Object.assign({url:{value:w.url}},h);return s.Object_defineProperties(D,$),l.throttle?new Promise(G=>{i(()=>{G(D)},l.throttle)}):D})})}_(ui,{name:"prevent-fetch.fn",dependencies:[Rt,Lo,ft,pt,M,A]});function nT(...o){ui(!1,...o)}_(nT,{name:"prevent-fetch.js",aliases:["no-fetch-if.js"],dependencies:[ui]});function aT(...o){ui(!0,...o)}_(aT,{name:"trusted-prevent-fetch.js",requiresTrust:!0,dependencies:[ui]});function Ch(o="",t="",e=""){let n=A(),a=n.makeLogPrefix("freeze-element-property",o,t,e),s=n.initPattern(e,{canNegate:!0}),i=Object.hasOwn(HTMLScriptElement.prototype,o)?HTMLScriptElement.prototype:Object.hasOwn(HTMLElement.prototype,o)?HTMLElement.prototype:Object.hasOwn(Element.prototype,o)?Element.prototype:Object.hasOwn(Node.prototype,o)?Node.prototype:null;if(i===null)return;let r=n.Object_getOwnPropertyDescriptor(i,o);if(r===void 0)return;let c=(l,u)=>t!==""&&(typeof l.matches!="function"||l.matches(t)===!1)?!1:n.testPattern(s,`${u}`);Object.defineProperty(i,o,{get:function(){return r.get?r.get.call(this):r.value},set:function(l){c(this,l)?n.uboLog(a,"Assignment prevented"):r.set&&r.set.call(this,l),n.logLevel>1&&n.uboLog(a,`Assigned:
${l}`),r.value=l}})}_(Ch,{name:"freeze-element-property.js",dependencies:[A]});function sT(o="",t=""){Ch("innerHTML",o,t)}_(sT,{name:"prevent-innerHTML.js",dependencies:[Ch]});function iT(o=""){let t=A(),e=t.makeLogPrefix("prevent-navigation",o),n=o==="location.href"?self.location.href:o,a=t.initPattern(n,{canNegate:!0});self.navigation.addEventListener("navigate",s=>{if(s.userInitiated)return;let{url:i}=s.destination;if(o===""){t.uboLog(e,`Navigation to ${i}`);return}t.testPattern(a,i)&&(s.preventDefault(),t.uboLog(e,`Prevented navigation to ${i}`))})}_(iT,{name:"prevent-navigation.js",dependencies:[A],world:"ISOLATED"});var hn=class{constructor(t){if(this.not=t.charAt(0)==="!",this.not&&(t=t.slice(1)),t==="")return;let e=t.indexOf("-");e!==0&&(this.min=this.max=parseInt(t,10)||0),e!==-1&&(this.max=parseInt(t.slice(e+1),10)||Number.MAX_SAFE_INTEGER)}unbound(){return this.min===void 0&&this.max===void 0}test(t){let e=Math.min(Math.max(Number(t)||0,0),Number.MAX_SAFE_INTEGER);return this.min===this.max?(this.min===void 0||e===this.min)!==this.not:this.min===void 0?e<=this.max!==this.not:this.max===void 0?e>=this.min!==this.not:(e>=this.min&&e<=this.max)!==this.not}};_(hn,{name:"range-parser.fn"});function rT(o="",t=""){let e=A(),n=e.makeLogPrefix("prevent-setTimeout",o,t),a=o.charAt(0)==="!",s=e.patternToRegex(a?o.slice(1):o),i=new hn(t);M("setTimeout",function(r){let{callArgs:c}=r,l=c[0]instanceof Function?e.String(e.Function_toString(c[0])):e.String(c[0]),u=c[1];return o===""&&i.unbound()?(e.uboLog(n,`Called:
${l}
${u}`),r.reflect()):(s.test(l)!==a&&i.test(u)&&(c[0]=function(){},e.uboLog(n,`Prevented:
${l}
${u}`)),r.reflect())})}_(rT,{name:"prevent-setTimeout.js",aliases:["no-setTimeout-if.js","nostif.js","setTimeout-defuser.js"],dependencies:[M,hn,A]});function cT(o="",t=""){let e=A(),n=e.makeLogPrefix("prevent-setInterval",o,t),a=o.charAt(0)==="!",s=e.patternToRegex(a?o.slice(1):o),i=new hn(t);M("setInterval",function(r){let{callArgs:c}=r,l=c[0]instanceof Function?e.String(e.Function_toString(c[0])):e.String(c[0]),u=c[1];return o===""&&i.unbound()?(e.uboLog(n,`Called:
${l}
${u}`),r.reflect()):(s.test(l)!==a&&i.test(u)&&(c[0]=function(){},e.uboLog(n,`Prevented:
${l}
${u}`)),r.reflect())})}_(cT,{name:"prevent-setInterval.js",aliases:["no-setInterval-if.js","nosiif.js","setInterval-defuser.js"],dependencies:[M,hn,A]});function lT(o=""){let t=A(),e=t.makeLogPrefix("prevent-requestAnimationFrame",o),n=o.charAt(0)==="!",a=t.patternToRegex(n?o.slice(1):o);M("requestAnimationFrame",function(s){let{callArgs:i}=s,r=i[0]instanceof Function?t.String(t.Function_toString(i[0])):t.String(i[0]);return o===""?t.uboLog(e,`Called:
${r}`):a.test(r)!==n&&(i[0]=function(){},t.uboLog(e,`Prevented:
${r}`)),s.reflect()})}_(lT,{name:"prevent-requestAnimationFrame.js",aliases:["no-requestAnimationFrame-if.js","norafif.js"],dependencies:[M,A]});function jc(o){if(o.charCodeAt(0)!==47)return;let t=new xc("/");t.nextArg(o,1);let e=o.slice(t.argBeg,t.argEnd);if(t.transform&&(e=t.normalizeArg(e)),e==="")return;t.nextArg(o,t.separatorEnd);let n=o.slice(t.argBeg,t.argEnd);if(t.separatorEnd===t.separatorBeg)return;t.transform&&(n=t.normalizeArg(n));let a=o.slice(t.separatorEnd);try{return{re:new RegExp(e,a),replacement:n}}catch{}}_(jc,{name:"parse-replace.fn",dependencies:[xc]});function No(o,t,e={}){let n=A(),a;if(t==="undefined")a=void 0;else if(t==="false")a=!1;else if(t==="true")a=!0;else if(t==="null")a=null;else if(t==="''"||t==="")a="";else if(t==="[]"||t==="emptyArr")a=[];else if(t==="{}"||t==="emptyObj")a={};else if(t==="noopFunc")a=function(){};else if(t==="trueFunc")a=function(){return!0};else if(t==="falseFunc")a=function(){return!1};else if(t==="throwFunc")a=function(){throw""};else if(/^-?\d+$/.test(t)){if(a=parseInt(t),isNaN(t)||Math.abs(t)>32767)return}else if(o){if(t.startsWith("json:"))try{a=n.JSON_parse(t.slice(5))}catch{return}else if(t.startsWith("{")&&t.endsWith("}"))try{a=n.JSON_parse(t).value}catch{return}}else return;if(e.as!==void 0){if(e.as==="function")return()=>a;if(e.as==="callback")return()=>()=>a;if(e.as==="resolved")return Promise.resolve(a);if(e.as==="rejected")return Promise.reject(a)}return a}_(No,{name:"validate-constant.fn",dependencies:[A]});function hi(o=!1,t="",e="",...n){if(t==="")return;let a=A(),s=a.makeLogPrefix("set-constant",t,e),i=a.parseVarargs(n);function r(c,l){let u=(()=>{let x=c.lastIndexOf(".");return x===-1?c:c.slice(x+1)})(),d=x=>(a.Object_defineProperty(x,"name",{value:u}),new Proxy(x,{defineProperty(T,E){return E!=="toString"?Reflect.defineProperty(...arguments):!0},deleteProperty(T,E){return E!=="toString"?Reflect.deleteProperty(...arguments):!0},get(T,E){return E==="toString"?function(){return`function ${u}() { [native code] }`}.bind(null):Reflect.get(...arguments)}}));if(u==="")return;let h=document.currentScript,m=No(o,l,i);(l==="noopFunc"||l==="trueFunc"||l==="falseFunc")&&(m=d(m));let p=!1,f=function(x){return o?!1:p?!0:(p=x!=null&&m!=null&&typeof x!=typeof m,p&&a.uboLog(s,`Aborted because value set to ${x}`),p)},k=function(x,T,E,D){if(D.init(E?x[T]:m)===!1)return;let $=a.Object_getOwnPropertyDescriptor(x,T),G,C;$ instanceof a.Object&&(x[T]=m,$.get instanceof Function&&(G=$.get),$.set instanceof Function&&(C=$.set));try{a.Object_defineProperty(x,T,{configurable:E,get(){return G!==void 0&&G(),D.getter()},set(N){C!==void 0&&C(N),D.setter(N)}}),a.uboLog(s,"Trap installed")}catch(N){a.uboErr(s,N)}},w=function(x,T){let E=T.indexOf(".");if(E===-1){k(x,T,!1,{v:void 0,init:function(G){return f(G)?!1:(this.v=G,!0)},getter:function(){return document.currentScript===h?this.v:(a.uboLog(s,"Property read"),m)},setter:function(G){f(G)!==!1&&(m=G)}});return}let D=T.slice(0,E),$=x[D];if(T=T.slice(E+1),$ instanceof a.Object||typeof $=="object"&&$!==null){w($,T);return}k(x,D,!0,{v:void 0,init:function(G){return this.v=G,!0},getter:function(){return this.v},setter:function(G){this.v=G,G instanceof a.Object&&w(G,T)}})};w(window,c)}At(()=>{r(t,e)},i.runAt)}_(hi,{name:"set-constant.fn",dependencies:[At,A,No]});function uT(...o){hi(!1,...o)}_(uT,{name:"set-constant.js",aliases:["set.js"],dependencies:[hi]});function hT(...o){hi(!0,...o)}_(hT,{name:"trusted-set-constant.js",requiresTrust:!0,aliases:["trusted-set.js"],dependencies:[hi]});function dT(o="",t="",e="",...n){if(o==="")return;let a=A(),s=a.makeLogPrefix("trusted-replace-argument",o,t,e),i=parseInt(t,10)||0,r=a.parseVarargs(n),c;if(e.startsWith("repl:/")){let h=jc(e.slice(5));if(h===void 0)return;c=m=>`${m}`.replace(c.re,c.replacement),Object.assign(c,h)}else if(e.startsWith("add:")){let h=parseFloat(e.slice(4));if(isNaN(h))return;c=m=>Number(m)+h}else{let h=No(!0,e,r);c=()=>h}let l=r.condition?a.patternToRegex(`${r.condition}`):/^/,u=h=>{if(t==="this")return h.thisArg;let{callArgs:m}=h,p=i>=0?i:m.length-i;if(!(p<0||p>=m.length))return h.private={argpos:p},m[p]},d=(h,m)=>{t==="this"?m!==h.thisArg&&(h.thisArg=m):h.private&&(h.callArgs[h.private.argpos]=m)};M(o,function(h){if(t==="")return a.uboLog(s,`Arguments:
${h.callArgs.join(`
`)}`),h.reflect();let m=u(h);if(r.condition!==void 0&&a.RegExp_test(l,m)===!1)return h.reflect();let p=c(m);return p!==m&&(d(h,p),a.uboLog(s,`Replaced argument:
Before: ${JSON.stringify(m)}
After: ${p}`)),h.reflect()})}_(dT,{name:"trusted-replace-argument.js",requiresTrust:!0,dependencies:[jc,M,A,No]});function mT(o,...t){if(typeof o!="string"||o==="")return;let e=u=>u.replace(/-[a-z]/g,d=>d.charAt(1).toUpperCase()),n=new Map,a=new Map;for(let u=0;u<t.length;u+=2){let d=e(t[u+0]);if(d==="")break;let h=t[u+1];if(typeof h!="string")break;d.charCodeAt(0)===95?a.set(d,h):n.set(d,h)}let s=A(),i=s.makeLogPrefix("spoof-css",o,...t),r=["cssText","length","parentRule"],c=(u,d)=>{let h=e(u),m=n.has(h),p=m?n.get(h):d;return m&&s.uboLog(i,`Spoofing ${u} to ${p}`),p},l=(u,d,h)=>{let m=u.bind(d);return Object.defineProperty(m,"name",{value:h}),Object.defineProperty(m,"toString",{value:()=>`function ${h}() { [native code] }`}),m};self.getComputedStyle=new Proxy(self.getComputedStyle,{apply:function(u,d,h){if(a.has("_debug"))debugger;let m=Reflect.apply(u,d,h);return new WeakSet(document.querySelectorAll(o)).has(h[0])===!1?m:new Proxy(m,{get(k,w){return typeof k[w]=="function"?w==="getPropertyValue"?l(function(T){return c(T,k[T])},k,"getPropertyValue"):l(k[w],k,w):r.includes(w)?Reflect.get(k,w):c(w,Reflect.get(k,w))},getOwnPropertyDescriptor(k,w){return n.has(w)?{configurable:!0,enumerable:!0,value:n.get(w),writable:!0}:Reflect.getOwnPropertyDescriptor(k,w)}})},get(u,d){return d==="toString"?u.toString.bind(u):Reflect.get(u,d)}}),Element.prototype.getBoundingClientRect=new Proxy(Element.prototype.getBoundingClientRect,{apply:function(u,d,h){if(a.has("_debug"))debugger;let m=Reflect.apply(u,d,h);if(new WeakSet(document.querySelectorAll(o)).has(d)===!1)return m;let{x:f,y:k,height:w,width:x}=m;return a.has("_rectx")&&(f=parseFloat(a.get("_rectx"))),a.has("_recty")&&(k=parseFloat(a.get("_recty"))),a.has("_rectw")?x=parseFloat(a.get("_rectw")):n.has("width")&&(x=parseFloat(n.get("width"))),a.has("_recth")?w=parseFloat(a.get("_recth")):n.has("height")&&(w=parseFloat(n.get("height"))),new self.DOMRect(f,k,x,w)},get(u,d){return d==="toString"?u.toString.bind(u):Reflect.get(u,d)}})}_(mT,{name:"spoof-css.js",dependencies:[A]});function de(o="",t=""){if(typeof o!="string")return;let e=A();de.xhrInstances===void 0&&(de.xhrInstances=new WeakMap);let n=pt(o,"url"),a=self.XMLHttpRequest,s=class extends a{open(r,c,...l){let u={method:r,url:c};return o===""?e.uboLog(`modifyXhrResponseFn() / Called: ${e.JSON_stringify(u,null,2)}`):ft(n,u)&&de.xhrInstances.set(this,t),super.open(r,c,...l)}get response(){let r=de.xhrInstances.get(this);return r?r(this,super.response):super.response}get responseText(){let r=de.xhrInstances.get(this);return r?r(this,super.responseText):super.responseText}get responseXML(){let r=de.xhrInstances.get(this);return r?r(this,super.responseXML):super.responseXML}};se(s.prototype.open,a.prototype.open),se(s,a),self.XMLHttpRequest=s}_(de,{name:"modify-xhr-response.fn",dependencies:[ft,pt,se,A]});function di(o=!1,t="",e=""){if(typeof t!="string")return;let n=A(),a=o?"trusted-prevent-xhr":"prevent-xhr",s=n.makeLogPrefix(a,t,e),i=new WeakMap,r=pt(t,"url"),c=scriptletGlobals.warOrigin,l=(u,d)=>{try{u.dispatchEvent(new Event(d))}catch{}};M("XMLHttpRequest.prototype.open",function(u){let{thisArg:d,callArgs:h}=u;i.delete(d);let[m,p,...f]=h;if(c!==void 0&&p.startsWith(c))return u.reflect();let k={method:m,url:p};if(t===""&&e==="")return n.uboLog(s,`Called: ${n.JSON_stringify(k,null,2)}`),u.reflect();if(ft(r,k)){let w=Object.assign(k,{xhr:d,defer:f.length===0||!!f[0],directive:e,headers:{date:"","content-type":"","content-length":""},url:k.url,props:{response:{value:""},responseText:{value:""},responseXML:{value:null}}});i.set(d,w)}return u.reflect()}),M("XMLHttpRequest.prototype.send",function(u){let{thisArg:d}=u,h=i.get(d);if(h===void 0)return u.reflect();h.headers.date=new Date().toUTCString();let m="";switch(d.responseType){case"arraybuffer":h.props.response.value=new ArrayBuffer(0),h.headers["content-type"]="application/octet-stream";break;case"blob":h.props.response.value=new Blob([]),h.headers["content-type"]="application/octet-stream";break;case"document":{let f=new DOMParser().parseFromString("","text/html");h.props.response.value=f,h.props.responseXML.value=f,h.headers["content-type"]="text/html";break}case"json":h.props.response.value={},h.props.responseText.value="{}",h.headers["content-type"]="application/json";break;default:{if(e==="")break;m=Lo(o,h.directive),m instanceof Promise?m=m.then(p=>{h.props.response.value=p,h.props.responseText.value=p}):(h.props.response.value=m,h.props.responseText.value=m),h.headers["content-type"]="text/plain";break}}if(h.defer===!1){h.headers["content-length"]=`${h.props.response.value}`.length,Object.defineProperties(h.xhr,{readyState:{value:4},responseURL:{value:h.url},status:{value:200},statusText:{value:"OK"}}),Object.defineProperties(h.xhr,h.props);return}Promise.resolve(m).then(()=>h).then(p=>(Object.defineProperties(p.xhr,{readyState:{value:1,configurable:!0},responseURL:{value:h.url}}),l(p.xhr,"readystatechange"),p)).then(p=>(h.headers["content-length"]=`${p.props.response.value}`.length,Object.defineProperties(p.xhr,{readyState:{value:2,configurable:!0},status:{value:200},statusText:{value:"OK"}}),l(p.xhr,"readystatechange"),p)).then(p=>(Object.defineProperties(p.xhr,{readyState:{value:3,configurable:!0}}),Object.defineProperties(p.xhr,p.props),l(p.xhr,"readystatechange"),p)).then(p=>{Object.defineProperties(p.xhr,{readyState:{value:4}}),l(p.xhr,"readystatechange"),l(p.xhr,"load"),l(p.xhr,"loadend"),n.uboLog(s,`Prevented with response:
${p.xhr.response}`)})}),M("XMLHttpRequest.prototype.getResponseHeader",function(u){let{thisArg:d}=u,h=i.get(d);if(h===void 0||d.readyState<d.HEADERS_RECEIVED)return u.reflect();let m=`${u.callArgs[0]}`,p=h.headers[m.toLowerCase()];return p!==void 0&&p!==""?p:null}),M("XMLHttpRequest.prototype.getAllResponseHeaders",function(u){let{thisArg:d}=u,h=i.get(d);if(h===void 0||d.readyState<d.HEADERS_RECEIVED)return u.reflect();let m=[];for(let[p,f]of Object.entries(h.headers))f&&m.push(`${p}: ${f}`);return m.length!==0&&m.push(""),m.join(`\r
`)})}_(di,{name:"prevent-xhr.fn",dependencies:[Lo,ft,pt,M,A]});function pT(...o){di(!1,...o)}_(pT,{name:"prevent-xhr.js",aliases:["no-xhr-if.js"],dependencies:[di]});function fT(...o){di(!0,...o)}_(fT,{name:"trusted-prevent-xhr.js",dependencies:[di]});function gT(o="",t=""){if(typeof o!="string"||o==="")return;let e=A(),n=e.makeLogPrefix("mpegdash-prune",o,t),a=(p,f)=>{if(f.startsWith("xpath:")===!1)return Array.from(p.querySelectorAll(f));let k=p.evaluate(f.slice(6),p,null,XPathResult.UNORDERED_NODE_SNAPSHOT_TYPE,null),w=[];for(let x=0;x<k.snapshotLength;x++){let T=k.snapshotItem(x);w.push(T)}return w},s=/^PT(\d+D)?(\d+H)?(\d+M)?([\d.]+S)?$/,i=24*60*60,r=60*60,c=60,l=p=>{let f=s.exec(p);if(f===null)return;let k=0;if(f[1]){let w=parseFloat(f[1].slice(0,-1));if(isNaN(w))return;k+=w*i}if(f[2]){let w=parseFloat(f[2].slice(0,-1));if(isNaN(w))return;k+=w*r}if(f[3]){let w=parseFloat(f[3].slice(0,-1));if(isNaN(w))return;k+=w*c}if(f[4]){let w=parseFloat(f[4].slice(0,-1));if(isNaN(w))return;k+=w}return k},u=p=>{let f=["PT"],k=Math.floor(p/i);k&&(f.push(`${k}D`),p-=k*i);let w=Math.floor(p/r);w&&(f.push(`${w}H`),p-=w*r);let x=Math.floor(p/c);return x&&(f.push(`${x}M`),p-=x*c),f.push(`${p}S`),f.join("")},d=p=>{try{let f=a(p,"MPD > Period");if(f.length===0)return;let k=0;for(let x of f){let T=x.getAttribute("start"),E=x.getAttribute("duration");if(T===null||E===null)continue;let D=u(k);if(x.setAttribute("start",D),x.hasAttribute("id")){let $=x.getAttribute("id");x.setAttribute("id",$.replace(T,D))}k+=l(E)}let w=a(p,"MPD[mediaPresentationDuration]");if(w.length!==1)return;w[0].setAttribute("mediaPresentationDuration",u(k))}catch{}},h=p=>{try{if(o===""){let k=new XMLSerializer;e.uboLog(n,`Document is
	${k.serializeToString(p)}`)}let f=a(p,o);if(f.length===0)return p;e.uboLog(n,`Patching ${f.length} items`);for(let k of f)k.nodeType===1&&k.setAttribute("duration","PT0S");d(p)}catch(f){e.uboErr(n,`Error: ${f}`)}return p},m=p=>{if((/^\s*</.test(p)&&/>\s*$/.test(p))===!1)return p;try{let k=new DOMParser().parseFromString(p,"text/xml");h(k),p=new XMLSerializer().serializeToString(k)}catch{}return p};de(t,(p,f)=>f instanceof XMLDocument?h(f):typeof f=="string"?m(f):f)}_(gT,{name:"mpegdash-prune.js",dependencies:[de,A]});function la(){return["accept","reject","accepted","rejected","notaccepted","allow","disallow","deny","allowed","denied","approved","disapproved","checked","unchecked","dismiss","dismissed","enable","disable","enabled","disabled","essential","nonessential","forbidden","forever","hide","hidden","necessary","required","ok","on","off","true","t","false","f","yes","y","no","n","all","none","functional","granted","done","decline","declined","closed","next","mandatory","disagree","agree","set","unset","given"]}_(la,{name:"get-safe-cookie-values.fn"});function Eh(){return A().String_split.call(document.cookie,/\s*;\s*/).map(t=>{let e=t.indexOf("=");if(e===0)return;if(e===-1)return`${t.trim()}=`;let n=t.slice(0,e).trim(),a=t.slice(e+1).trim();return{key:n,value:a}}).filter(t=>t!==void 0)}_(Eh,{name:"get-all-cookies.fn",dependencies:[A]});function Tc(o=""){let t=A();for(let e of t.String_split.call(document.cookie,/\s*;\s*/)){let n=e.indexOf("=");if(n!==-1&&e.slice(0,n)===o)return e.slice(n+1).trim()}}_(Tc,{name:"get-cookie.fn",dependencies:[A]});function mi(o=!1,t="",e="",n="",a="",s={}){o===!1&&/[^!#$%&'*+\-.0-9A-Z[\]^_`a-z|~]/.test(t)&&(t=encodeURIComponent(t)),/[^ -:<-[\]-~]/.test(e)&&(e=encodeURIComponent(e));let i=Tc(t);if(i!==void 0&&s.dontOverwrite||i===e&&s.reload)return;let r=[t,"=",e];if(n!==""&&r.push("; expires=",n),a===""?a="/":a==="none"&&(a=""),a!==""&&a!=="/")return;if(a==="/"&&r.push("; path=/"),o){if(s.domain){let l=s.domain;if(/^\/.+\//.test(l)){let u=new URL(document.baseURI),h=new RegExp(l.slice(1,-1)).exec(u.hostname);l=h?h[0]:void 0}l&&r.push(`; domain=${l}`)}r.push("; Secure")}else/^__(Host|Secure)-/.test(t)&&r.push("; Secure");try{document.cookie=r.join("")}catch{}let c=Tc(t)===e;return c&&s.reload&&window.location.reload(),c}_(mi,{name:"set-cookie.fn",dependencies:[Tc]});function Lh(o="",t="",e="",...n){if(o==="")return;let a=A(),s=a.makeLogPrefix("set-cookie",o,t,e),i=t.toLowerCase(),r=/^("?)(.+)\1$/.exec(i),c=r&&r[2]||i;if(la().includes(c)===!1){if(/^-?\d+$/.test(c)===!1)return;let d=parseInt(t,10)||0;if(d<-32767||d>32767)return}mi(!1,o,t,"",e,a.parseVarargs(n))&&a.uboLog(s,"Done")}_(Lh,{name:"set-cookie.js",world:"ISOLATED",dependencies:[la,A,mi]});function bT(o,t,e,...n){Lh(o,t,e,"reload","1",...n)}_(bT,{name:"set-cookie-reload.js",world:"ISOLATED",dependencies:[Lh]});function Nh(o="",t="",e="",n="",...a){if(o==="")return;let s=A(),i=s.makeLogPrefix("set-cookie",o,t,n),r=new Date;t.includes("$now$")&&(t=t.replaceAll("$now$",r.getTime())),t.includes("$currentDate$")&&(t=t.replaceAll("$currentDate$",r.toUTCString())),t.includes("$currentISODate$")&&(t=t.replaceAll("$currentISODate$",r.toISOString()));let c="";if(e!==""){if(e==="1day")r.setDate(r.getDate()+1);else if(e==="1year")r.setFullYear(r.getFullYear()+1);else{if(/^\d+$/.test(e)===!1)return;r.setSeconds(r.getSeconds()+parseInt(e,10))}c=r.toUTCString()}mi(!0,o,t,c,n,s.parseVarargs(a))&&s.uboLog(i,"Done")}_(Nh,{name:"trusted-set-cookie.js",requiresTrust:!0,world:"ISOLATED",dependencies:[A,mi]});function wT(o,t,e,n,...a){Nh(o,t,e,n,"reload","1",...a)}_(wT,{name:"trusted-set-cookie-reload.js",requiresTrust:!0,world:"ISOLATED",dependencies:[Nh]});function yT(o="",...t){if(typeof o!="string")return;let e=A(),n=e.patternToRegex(o),a=e.parseVarargs(t),s=(d,h=500)=>{s.timer===void 0&&(s.timer=setTimeout(()=>{s.timer=void 0,d()},h))},i=new URL(document.baseURI),r=a.domain;if(r&&/^\/.+\//.test(r)){let h=new RegExp(r.slice(1,-1)).exec(i.hostname);r=h?h[0]:void 0}let c=()=>{e.String_split.call(document.cookie,";").forEach(d=>{let h=d.indexOf("=");if(h===-1)return;let m=d.slice(0,h).trim();if(n.test(m)===!1)return;let p=m+"=",f=`; domain=${i.hostname}`,k=`; domain=.${i.hostname}`,w,x;if(r)w=`; domain=${r}`,x=`; domain=.${r}`;else if(document.domain){let D=document.domain;D!==i.hostname&&(w=`; domain=.${D}`),D.startsWith("www.")&&(x=`; domain=${D.replace("www","")}`)}let T="; path=/",E="; Max-Age=-1000; expires=Thu, 01 Jan 1970 00:00:00 GMT";document.cookie=p+E,document.cookie=p+f+E,document.cookie=p+k+E,document.cookie=p+T+E,document.cookie=p+f+T+E,document.cookie=p+k+T+E,w!==void 0&&(document.cookie=p+w+T+E),x!==void 0&&(document.cookie=p+x+T+E)})};if(c(),window.addEventListener("beforeunload",c),typeof a.when!="string")return;let l=["scroll","keydown"],u=e.String_split.call(a.when,/\s/);for(let d of u)l.includes(d)!==!1&&document.addEventListener(d,()=>{s(c)},{passive:!0})}_(yT,{name:"remove-cookie.js",aliases:["cookie-remover.js"],world:"ISOLATED",dependencies:[A]});function Oh(o="localStorage"){let t=self[o],e=[];for(let n=0;n<t.length;n++){let a=t.key(n),s=t.getItem(a);return{key:a,value:s}}return e}_(Oh,{name:"get-all-local-storage.fn"});function io(o="local",t=!1,e="",n="",a={}){if(e==="")return;n==="emptyArr"?n="[]":n==="emptyObj"&&(n="{}");let s=["","undefined","null","{}","[]",'""',"$remove$",...la()];if(t)n.includes("$now$")&&(n=n.replaceAll("$now$",Date.now())),n.includes("$currentDate$")&&(n=n.replaceAll("$currentDate$",`${Date()}`)),n.includes("$currentISODate$")&&(n=n.replaceAll("$currentISODate$",new Date().toISOString()));else{let r=n.toLowerCase(),c=/^("?)(.+)\1$/.exec(r),l=c&&c[2]||r;if(s.includes(l)===!1){if(/^-?\d+$/.test(l)===!1)return;let u=parseInt(l,10)||0;if(u<-32767||u>32767)return}}let i=!1;try{let r=self[`${o}Storage`];if(n==="$remove$"){let l=A().patternToRegex(e,void 0,!0),u=[];for(let d=0,h=r.length;d<h;d++){let m=r.key(d);l.test(m)&&u.push(m)}i=u.length!==0;for(let d of u)r.removeItem(d)}else{let c=r.getItem(e),l=`${n}`;i=l!==c,i&&r.setItem(e,l)}}catch{}i&&typeof a.reload=="number"&&setTimeout(()=>{window.location.reload()},a.reload)}_(io,{name:"set-local-storage-item.fn",dependencies:[la,A]});function kT(o="",t="",...e){let a=A().parseVarargs(e);io("local",!1,o,t,a)}_(kT,{name:"set-local-storage-item.js",world:"ISOLATED",dependencies:[A,io]});function vT(o="",t="",...e){let a=A().parseVarargs(e);io("session",!1,o,t,a)}_(vT,{name:"set-session-storage-item.js",world:"ISOLATED",dependencies:[A,io]});function ST(o="",t="",...e){let a=A().parseVarargs(e);io("local",!0,o,t,a)}_(ST,{name:"trusted-set-local-storage-item.js",requiresTrust:!0,world:"ISOLATED",dependencies:[A,io]});function xT(o="",t="",...e){let a=A().parseVarargs(e);io("session",!0,o,t,a)}_(xT,{name:"trusted-set-session-storage-item.js",requiresTrust:!0,world:"ISOLATED",dependencies:[A,io]});var ut=jh;ut.push({name:"replace-node-text.fn",fn:_h,dependencies:["get-random-token.fn","run-at.fn","safe-self.fn"]});function _h(o="",t="",e="",...n){let a=A(),s=a.makeLogPrefix("replace-node-text.fn",...Array.from(arguments)),i=a.patternToRegex(o,"i",!0),r=a.patternToRegex(t,"gms"),c=a.parseVarargs(n),l=c.includes||c.condition?a.patternToRegex(c.includes||c.condition,"ms"):null,u=c.excludes?a.patternToRegex(c.excludes,"ms"):null,d=(()=>{let T={createScript:D=>D},{trustedTypes:E}=self;return E instanceof Object&&typeof E.getPropertyType=="function"&&E.getPropertyType("script","textContent")==="TrustedScript"?E.createPolicy(Vs(),T):T})(),h=c.sedCount??Number.MAX_SAFE_INTEGER,m=T=>{let E=T.textContent;if(l&&(l.lastIndex=0,a.RegExp_test(l,E)===!1)||u&&(u.lastIndex=0,a.RegExp_test(u,E))||(r.lastIndex=0,a.RegExp_test(r,E)===!1))return;r.lastIndex=0;let D=t!==""?E.replace(r,e):e;T.textContent=T.nodeName==="SCRIPT"?d.createScript(D):D,a.logLevel>1&&a.uboLog(s,`Text before:
${E.trim()}`),a.uboLog(s,`Text after:
${D.trim()}`),h-=1},p=T=>{let E=document.createTreeWalker(T,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT),{currentScript:D}=document,$=0;for(;;){let G=E.nextNode();if(G===null)break;if($+=1,G!==D){if(i.test(G.nodeName))m(G);else if(G.nodeName==="TEMPLATE")$+=p(G.content);else continue;if(h===0)break}}return $};if(document.documentElement){let T=p(document.documentElement);a.uboLog(s,`${T} nodes present before installing mutation observer`)}let f=!!c.stay;if(h===0&&f===!1)return;let k=(T=!0)=>{let E=T?x.takeRecords():[];x.disconnect(),w(E),a.logLevel>1&&a.uboLog(s,"Quitting")},w=T=>{for(let E of T)for(let D of E.addedNodes){if(i.test(D.nodeName))m(D);else if(D.nodeName==="TEMPLATE")p(D.content);else continue;if(h===0)return k(!1)}},x=new MutationObserver(w);x.observe(document,{childList:!0,subtree:!0}),!f&&At(()=>{let T=c.quitAfter??0;if(T===0)return k();setTimeout(()=>{k()},T)},"interactive")}ut.push({name:"replace-fetch-response.fn",fn:Hg,dependencies:["collate-fetch-arguments.fn","match-object-properties.fn","parse-properties-to-match.fn","safe-self.fn"]});function Hg(o=!1,t="",e="",n="",...a){if(o!==!0)return;let s=A(),i=s.makeLogPrefix("replace-fetch-response",t,e,n);t==="*"&&(t=".*");let r=s.patternToRegex(t),c=pt(n,"url"),l=s.parseVarargs(a),u=l.includes?s.patternToRegex(l.includes):null;self.fetch=new Proxy(self.fetch,{apply:function(d,h,m){let p=Reflect.apply(d,h,m);if(t==="")return p;if(c.size!==0){let f=Rt(...m),k=ft(c,f);if(k===void 0)return p;s.logLevel>1&&s.uboLog(i,`Matched "propsToMatch":
	${k.join(`
	`)}`)}return p.then(f=>f.clone().text().then(w=>{if(u&&u.test(w)===!1)return f;let x=w.replace(r,e);if(x===w)return f;s.uboLog(i,"Replaced");let T=new Response(x,{status:f.status,statusText:f.statusText,headers:f.headers});return Object.defineProperties(T,{ok:{value:f.ok},redirected:{value:f.redirected},type:{value:f.type},url:{value:f.url}}),T}).catch(w=>(s.uboErr(i,w),f))).catch(f=>(s.uboErr(i,f),p))}})}ut.push({name:"abort-on-property-read.js",aliases:["aopr.js"],fn:jT,dependencies:["get-exception-token.fn","safe-self.fn"]});function jT(o=""){if(typeof o!="string"||o==="")return;let t=A(),e=t.makeLogPrefix("abort-on-property-read",o),n=ae(),a=function(){throw t.uboLog(e,"Aborted"),new ReferenceError(n)},s=function(r,c){let l=c.indexOf(".");if(l===-1){let m=Object.getOwnPropertyDescriptor(r,c);(!m||m.get!==a)&&Object.defineProperty(r,c,{get:a,set:function(){}});return}let u=c.slice(0,l),d=r[u];if(c=c.slice(l+1),d){s(d,c);return}let h=Object.getOwnPropertyDescriptor(r,u);h&&h.set!==void 0||Object.defineProperty(r,u,{get:function(){return d},set:function(m){d=m,m instanceof Object&&s(m,c)}})};s(window,o)}ut.push({name:"abort-on-property-write.js",aliases:["aopw.js"],fn:TT,dependencies:["get-exception-token.fn","safe-self.fn"]});function TT(o=""){if(typeof o!="string"||o==="")return;let t=A(),e=t.makeLogPrefix("abort-on-property-write",o),n=ae(),a=window;for(;;){let s=o.indexOf(".");if(s===-1)break;if(a=a[o.slice(0,s)],!(a instanceof Object))return;o=o.slice(s+1)}delete a[o],Object.defineProperty(a,o,{set:function(){throw t.uboLog(e,"Aborted"),new ReferenceError(n)}})}ut.push({name:"adjust-setInterval.js",aliases:["nano-setInterval-booster.js","nano-sib.js"],fn:AT,dependencies:["safe-self.fn"]});function AT(o="",t="",e=""){if(typeof o!="string")return;let a=A().patternToRegex(o),s=t!=="*"?parseInt(t,10):-1;(isNaN(s)||isFinite(s)===!1)&&(s=1e3);let i=parseFloat(e);i=isNaN(i)===!1&&isFinite(i)?Math.min(Math.max(i,.001),50):.05,self.setInterval=new Proxy(self.setInterval,{apply:function(r,c,l){let[u,d]=l;return(s===-1||d===s)&&a.test(u.toString())&&(l[1]=d*i),r.apply(c,l)}})}ut.push({name:"adjust-setTimeout.js",aliases:["nano-setTimeout-booster.js","nano-stb.js"],fn:CT,dependencies:["safe-self.fn"]});function CT(o="",t="",e=""){if(typeof o!="string")return;let a=A().patternToRegex(o),s=t!=="*"?parseInt(t,10):-1;(isNaN(s)||isFinite(s)===!1)&&(s=1e3);let i=parseFloat(e);i=isNaN(i)===!1&&isFinite(i)?Math.min(Math.max(i,.001),50):.05,self.setTimeout=new Proxy(self.setTimeout,{apply:function(r,c,l){let[u,d]=l;return(s===-1||d===s)&&a.test(u.toString())&&(l[1]=d*i),r.apply(c,l)}})}ut.push({name:"prevent-refresh.js",aliases:["refresh-defuser.js"],fn:ET,world:"ISOLATED",dependencies:["safe-self.fn"]});function ET(o=""){if(typeof o!="string")return;let t=A(),e=t.makeLogPrefix("prevent-refresh",o),n=s=>{window.stop(),t.uboLog(e,`Prevented "${s}"`)},a=()=>{let s=document.querySelector('meta[http-equiv="refresh" i][content]');if(s===null)return;let i=s.getAttribute("content")||"",r=o===""?Math.max(parseFloat(i)||0,0)*500:0;r===0?n(i):setTimeout(()=>{n(i)},r)};self.addEventListener("load",a,{capture:!0,once:!0})}ut.push({name:"remove-class.js",aliases:["rc.js"],fn:LT,world:"ISOLATED",dependencies:["on-idle.fn","run-at.fn","safe-self.fn"]});function LT(o="",t="",e=""){if(typeof o!="string"||o==="")return;let n=A(),a=n.makeLogPrefix("remove-class",o,t,e),s=n.String_split.call(o,/\s*\|\s*/),i=s.map(m=>`${t}.${CSS.escape(m)}`).join(",");n.logLevel>1&&n.uboLog(a,`Target selector:
	${i}`);let r=/\bstay\b/.test(e),c,l=()=>{c=void 0;try{let m=document.querySelectorAll(i);for(let p of m)p.classList.remove(...s),n.uboLog(a,"Removed class(es)")}catch{}r||document.readyState==="complete"&&d.disconnect()},u=m=>{if(c!==void 0)return;let p=!0;for(let f=0;f<m.length&&p;f++){let{type:k,addedNodes:w,removedNodes:x}=m[f];k==="attributes"&&(p=!1);for(let T=0;T<w.length&&p;T++)if(w[T].nodeType===1){p=!1;break}for(let T=0;T<x.length&&p;T++)if(x[T].nodeType===1){p=!1;break}}p||(c=Se(l,{timeout:67}))},d=new MutationObserver(u),h=()=>{l(),d.observe(document,{attributes:!0,attributeFilter:["class"],childList:!0,subtree:!0})};At(()=>{h()},/\bcomplete\b/.test(e)?"idle":"loading")}ut.push({name:"webrtc-if.js",fn:NT,dependencies:["safe-self.fn"]});function NT(o=""){if(typeof o!="string")return;let e=A().patternToRegex(o),n=window.RTCPeerConnection?"RTCPeerConnection":window.webkitRTCPeerConnection?"webkitRTCPeerConnection":"";if(n==="")return;let a=console.log.bind(console),s=new WeakSet,i=function(l,u){if(s.has(l))return!1;if(!(u instanceof Object)||Array.isArray(u.iceServers)===!1)return!0;for(let d of u.iceServers){let h=typeof d.urls=="string"?[d.urls]:d.urls;if(Array.isArray(h)){for(let m of h)if(e.test(m))return!0}if(typeof d.username=="string"&&e.test(d.username)||typeof d.credential=="string"&&e.test(d.credential))return!0}return s.add(l),!1},r=window[n],c=r.prototype;c.createDataChannel=new Proxy(c.createDataChannel,{apply:function(l,u,d){return i(l,d[1])===!1?(a("uBO:",d[1]),Reflect.apply(l,u,d.slice(0,1))):Reflect.apply(l,u,d)}}),window[n]=new Proxy(r,{construct:function(l,u){return i(l,u[0])===!1?(a("uBO:",u[0]),Reflect.construct(l)):Reflect.construct(l,u)}})}ut.push({name:"prevent-window-open.js",aliases:["nowoif.js","no-window-open-if.js","window.open-defuser.js"],fn:OT,dependencies:["proxy-apply.fn","safe-self.fn"]});function OT(o="",t="",e=""){let n=A(),a=n.makeLogPrefix("no-window-open-if",o,t,e),s=o.startsWith("!")===!1;s===!1&&(o=o.slice(1));let i=n.patternToRegex(o),r=(parseFloat(t)||0)*1e3,c=self.setTimeout,l=function(d,h,m){let p=document.createElement(d);return p[h]=m,p.style.setProperty("height","1px","important"),p.style.setProperty("position","fixed","important"),p.style.setProperty("top","-1px","important"),p.style.setProperty("width","1px","important"),document.body.appendChild(p),c(()=>{p.remove()},r),p},u=function(){};M("open",function(h){if(o==="debug"&&n.logLevel!==0){debugger;return h.reflect()}let{callArgs:m}=h,p=m.join(" ");if(i.test(p)!==s)return n.logLevel>1&&n.uboLog(a,`Allowed (${m.join(", ")})`),h.reflect();if(n.uboLog(a,`Prevented (${m.join(", ")})`),t==="")return null;if(e==="blank"){m[0]="about:blank";let w=h.reflect();return c(()=>{w.close()},r),w}let k=(e==="obj"?l("object","data",...m):l("iframe","src",...m)).contentWindow;return typeof k=="object"&&k!==null?Object.defineProperty(k,"closed",{value:!1}):k=new Proxy(self,{get:function(w,x,...T){if(x==="closed")return!1;let E=Reflect.get(w,x,...T);return typeof E=="function"?u:E},set:function(...w){return Reflect.set(...w)}}),n.logLevel!==0&&(k=new Proxy(k,{get:function(w,x,...T){let E=Reflect.get(w,x,...T);return n.uboLog(a,`popup / get ${x} === ${E}`),typeof E=="function"?(...D)=>E.call(w,...D):E},set:function(w,x,T,...E){return n.uboLog(a,`popup / set ${x} = ${T}`),Reflect.set(w,x,T,...E)}})),k})}ut.push({name:"close-window.js",aliases:["window-close-if.js"],fn:_T,world:"ISOLATED",dependencies:["safe-self.fn"]});function _T(o=""){if(typeof o!="string")return;let t=A(),e="";/^\/.*\/$/.test(o)?e=window.location.href:o!==""&&(e=`${window.location.pathname}${window.location.search}`);try{t.patternToRegex(o).test(e)&&window.close()}catch(n){console.log(n)}}ut.push({name:"window.name-defuser.js",fn:zT});function zT(){window===window.top&&(window.name="")}ut.push({name:"overlay-buster.js",fn:RT});function RT(o){if(!(o===""&&window!==window.top)){var t,e=3e4,n=0,a=50,s=function(){for(var r=document.documentElement,c=document.body,l=Math.min(r.clientWidth,window.innerWidth),u=Math.min(r.clientHeight,window.innerHeight),d=Math.min(l,u)*.05,h=document.elementFromPoint(l/2,u/2),m,p;!(h===null||h.parentNode===null||h===c);){if(m=window.getComputedStyle(h),(parseInt(m.zIndex,10)>=1e3||m.position==="fixed")&&(p=h.getBoundingClientRect(),p.left<=d&&p.top<=d&&l-p.right<=d&&u-p.bottom<d)){h.parentNode.removeChild(h),t=Date.now(),h=document.elementFromPoint(l/2,u/2),c.style.setProperty("overflow","auto","important"),r.style.setProperty("overflow","auto","important");continue}h=h.parentNode}Date.now()-t<e&&(n=Math.min(n+a,1e3),setTimeout(s,n))},i=function(r){r&&document.removeEventListener(r.type,i),t=Date.now(),setTimeout(s,n)};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",i):i()}}ut.push({name:"alert-buster.js",fn:IT});function IT(){window.alert=new Proxy(window.alert,{apply:function(o){console.info(o)},get(o,t){return t==="toString"?o.toString.bind(o):Reflect.get(o,t)}})}ut.push({name:"nowebrtc.js",fn:PT});function PT(){var o=window.RTCPeerConnection?"RTCPeerConnection":window.webkitRTCPeerConnection?"webkitRTCPeerConnection":"";if(o==="")return;var t=console.log.bind(console),e=function(s){t("Document tried to create an RTCPeerConnection: %o",s)};let n=function(){};e.prototype={close:n,createDataChannel:n,createOffer:n,setRemoteDescription:n,toString:function(){return"[object RTCPeerConnection]"}};var a=window[o];window[o]=e.bind(window),a.prototype&&(a.prototype.createDataChannel=function(){return{close:function(){},send:function(){}}}.bind(null))}ut.push({name:"disable-newtab-links.js",fn:DT});function DT(){document.addEventListener("click",o=>{let t=o.target;for(;t!==null;){if(t.localName==="a"&&t.hasAttribute("target")){o.stopPropagation(),o.preventDefault();break}t=t.parentNode}},{capture:!0})}ut.push({name:"xml-prune.js",fn:MT,dependencies:["modify-xhr-response.fn","safe-self.fn"]});function MT(o="",t="",e="",...n){if(typeof o!="string"||o==="")return;let a=A(),s=a.makeLogPrefix("xml-prune",o,t,e),i=a.patternToRegex(e),r=a.parseVarargs(n),c=(h,m)=>{if(/^xpath\(.+\)$/.test(m)===!1)return Array.from(h.querySelectorAll(m));let f=h.evaluate(m.slice(6,-1),h,null,XPathResult.UNORDERED_NODE_SNAPSHOT_TYPE,null),k=[];for(let w=0;w<f.snapshotLength;w++){let x=f.snapshotItem(w);k.push(x)}return k},l=h=>{try{if(t!==""&&h.querySelector(t)===null)return h;if(r.logdoc){let p=new XMLSerializer;a.uboLog(s,`Document is
	${p.serializeToString(h)}`)}let m=c(h,o);if(m.length===0)return h;a.uboLog(s,`Removing ${m.length} items`);for(let p of m)p.nodeType===1?p.remove():p.nodeType===2&&p.ownerElement.removeAttribute(p.nodeName),a.uboLog(s,`${p.constructor.name}.${p.nodeName} removed`)}catch(m){a.uboErr(s,`Error: ${m}`)}return h},u=h=>{if((/^\s*</.test(h)&&/>\s*$/.test(h))===!1)return h;try{let p=new DOMParser().parseFromString(h,"text/xml");l(p),h=new XMLSerializer().serializeToString(p)}catch{}return h},d=h=>typeof h=="string"?h:h instanceof Request?h.url:String(h);self.fetch=new Proxy(self.fetch,{apply:function(h,m,p){let f=Reflect.apply(h,m,p);return i.test(d(p[0]))===!1?f:f.then(k=>k.clone().text().then(x=>{let T=new Response(u(x),{status:k.status,statusText:k.statusText,headers:k.headers});return Object.defineProperties(T,{ok:{value:k.ok},redirected:{value:k.redirected},type:{value:k.type},url:{value:k.url}}),T}).catch(()=>k))}}),de(e,(h,m)=>m instanceof XMLDocument?l(m):typeof m=="string"?u(m):m)}ut.push({name:"m3u-prune.js",fn:FT,dependencies:["proxy-apply.fn","safe-self.fn"]});function FT(o="",t=""){if(typeof o!="string")return;let e=A(),n=e.makeLogPrefix("m3u-prune",o,t),a=[],s=h=>{if(h==="")return/^/;let m=/^\/(.+)\/([gms]*)$/.exec(h);if(m!==null){let p=m[2]||"";return p.includes("m")&&(p+="s"),new RegExp(m[1],p)}return new RegExp(h.replace(/[.+?^${}()|[\]\\]/g,"\\$&").replace(/\*+/g,".*?"))},i=s(o),r=s(t),c=(h,m)=>h[m].startsWith('#EXT-X-CUE:TYPE="SpliceOut"')===!1?!1:(a.push(`	${h[m]}`),h[m]=void 0,m+=1,h[m].startsWith("#EXT-X-ASSET:CAID")&&(a.push(`	${h[m]}`),h[m]=void 0,m+=1),h[m].startsWith("#EXT-X-SCTE35:")&&(a.push(`	${h[m]}`),h[m]=void 0,m+=1),h[m].startsWith("#EXT-X-CUE-IN")&&(a.push(`	${h[m]}`),h[m]=void 0,m+=1),h[m].startsWith("#EXT-X-SCTE35:")&&(a.push(`	${h[m]}`),h[m]=void 0,m+=1),!0),l=(h,m)=>h[m].startsWith("#EXTINF")===!1||i.test(h[m+1])===!1?!1:(a.push("Discarding",`	${h[m]}, 	${h[m+1]}`),h[m]=h[m+1]=void 0,m+=2,h[m].startsWith("#EXT-X-DISCONTINUITY")&&(a.push(`	${h[m]}`),h[m]=void 0,m+=1),!0),u=h=>{if(/^\s*#EXTM3U/.test(h)===!1)return h;if(o==="")return e.uboLog(` Content:
${h}`),h;if(i.multiline){for(i.lastIndex=0;;){let p=i.exec(h);if(p===null)break;let f=p[0],k=h.slice(0,p.index);if(/^[\n\r]+/.test(f)===!1&&/[\n\r]+$/.test(k)===!1){let x=/[^\n\r]+$/.exec(k);x!==null&&(k=k.slice(0,x.index),f=x[0]+f)}let w=h.slice(p.index+p[0].length);if(/[\n\r]+$/.test(f)===!1&&/^[\n\r]+/.test(w)===!1){let x=/^[^\n\r]+/.exec(w);x!==null&&(w=w.slice(x.index),f+=f+x[0])}if(h=k.trim()+`
`+w.trim(),i.lastIndex=k.length+1,a.push("Discarding",...e.String_split.call(f,/\n+/).map(x=>`	${x}`)),i.global===!1)break}return h}let m=e.String_split.call(h,/\n\r|\n|\r/);for(let p=0;p<m.length;p++)m[p]!==void 0&&(c(m,p)||l(m,p));return m.filter(p=>p!==void 0).join(`
`)},d=h=>typeof h=="string"?h:h instanceof Request?h.url:String(h);M("fetch",async function(m){let p=m.callArgs,f=m.reflect();if(r.test(d(p[0]))===!1)return f;let k=await f,x=await k.clone().text(),T=u(x);if(T===x)return k;let E=new Response(T,{status:k.status,statusText:k.statusText,headers:k.headers});return Object.defineProperties(E,{url:{value:k.url},type:{value:k.type}}),a.length!==0&&(a.unshift(n),e.uboLog(a.join(`
`))),E}),self.XMLHttpRequest.prototype.open=new Proxy(self.XMLHttpRequest.prototype.open,{apply:async(h,m,p)=>(r.test(d(p[1]))===!1||m.addEventListener("readystatechange",function(){if(m.readyState!==4)return;let f=m.responseType;if(f!==""&&f!=="text")return;let k=m.responseText,w=u(k);w!==k&&(Object.defineProperty(m,"response",{value:w}),Object.defineProperty(m,"responseText",{value:w}),a.length!==0&&(a.unshift(n),e.uboLog(a.join(`
`))))}),Reflect.apply(h,m,p))})}ut.push({name:"call-nothrow.js",fn:BT,dependencies:["safe-self.fn"]});function BT(o=""){if(typeof o!="string"||o==="")return;let e=A().String_split.call(o,"."),n=window,a;for(;a=e.shift(),e.length!==0;)if(n=n[a],!(n instanceof Object))return;if(a==="")return;let s=n[a];typeof s=="function"&&(n[a]=new Proxy(s,{apply:function(...i){let r;try{r=Reflect.apply(...i)}catch{}return r}}))}ut.push({name:"remove-node-text.js",aliases:["rmnt.js"],fn:HT,world:"ISOLATED",dependencies:["replace-node-text.fn"]});function HT(o,t,...e){_h(o,"","","includes",t||"",...e)}ut.push({name:"prevent-canvas.js",fn:$T,dependencies:["safe-self.fn"]});function $T(o=""){let t=A(),e=t.initPattern(o,{canNegate:!0}),n=globalThis.HTMLCanvasElement.prototype;n.getContext=new Proxy(n.getContext,{apply(a,s,i){return t.testPattern(e,i[0])?null:Reflect.apply(a,s,i)}})}ut.push({name:"multiup.js",fn:GT,world:"ISOLATED"});function GT(){let o=t=>{let e=t.target;if(e.matches("button[link]")===!1)return;let n=e.closest("form");if(n===null||n!==e.parentElement)return;let a=(e.getAttribute("link")||"").trim();a!==""&&(t.preventDefault(),t.stopPropagation(),document.location.href=a)};document.addEventListener("click",o,{capture:!0})}ut.push({name:"break-on-call.js",fn:UT,dependencies:["proxy-apply.fn"]});function UT(o){M(o,function(t){debugger;return t.reflect()})}ut.push({name:"trusted-replace-node-text.js",requiresTrust:!0,aliases:["trusted-rpnt.js","replace-node-text.js","rpnt.js"],fn:WT,world:"ISOLATED",dependencies:["replace-node-text.fn"]});function WT(o,t,e,...n){_h(o,t,e,...n)}ut.push({name:"trusted-replace-fetch-response.js",requiresTrust:!0,aliases:["trusted-rpfr.js"],fn:qT,dependencies:["replace-fetch-response.fn"]});function qT(...o){Hg(!0,...o)}ut.push({name:"trusted-replace-xhr-response.js",requiresTrust:!0,fn:YT,dependencies:["match-object-properties.fn","parse-properties-to-match.fn","safe-self.fn"]});function YT(o="",t="",e="",...n){let a=A(),s=a.makeLogPrefix("trusted-replace-xhr-response",o,t,e),i=new WeakMap;o==="*"&&(o=".*");let r=a.patternToRegex(o),c=pt(e,"url"),l=a.parseVarargs(n),u=l.includes?a.patternToRegex(l.includes):null;self.XMLHttpRequest=class extends self.XMLHttpRequest{open(d,h,...m){let p=this,f={method:d,url:h},k="match";return c.size!==0&&ft(c,f)===void 0&&(k="nomatch"),k==="match"&&(a.logLevel>1&&a.uboLog(s,'Matched "propsToMatch"'),i.set(p,f)),super.open(d,h,...m)}get response(){let d=super.response,h=i.get(this);if(h===void 0)return d;let m=typeof d=="string"?d.length:void 0;if(h.lastResponseLength!==m&&(h.response=void 0,h.lastResponseLength=m),h.response!==void 0)return h.response;if(typeof d!="string"||u&&u.test(d)===!1)return h.response=d;let p=d,f=p.replace(r,t);return f!==p&&a.uboLog(s,"Match"),h.response=f}get responseText(){let d=this.response;return typeof d!="string"?super.responseText:d}}}ut.push({name:"trusted-click-element.js",requiresTrust:!0,fn:VT,world:"ISOLATED",dependencies:["get-all-cookies.fn","get-all-local-storage.fn","lookup-elements.fn","run-at-html-element.fn","safe-self.fn"]});function VT(o="",t="",e=""){let n=A(),a=n.makeLogPrefix("trusted-click-element",o,t,e);if(t!==""){let d=n.String_split.call(t,",").map(f=>{let k=f.indexOf(":"),w=k!==-1?f.slice(0,k):f,x=w.startsWith("!"),T=x?w.slice(1):w,E=k!==-1?f.slice(k+1).trim():"";if(E==="")return;let D={not:x,type:T},$=/^\/(.+)\/(i?)$/.exec(E);if($!==null)return D.re=new RegExp($[1],$[2]||void 0),D;let G=E.indexOf("="),C=G!==-1?E.slice(0,G).trim():E,N=G!==-1?E.slice(G+1).trim():"";return D.re=new RegExp(`^${n.escapeRegexChars(C)}=${n.escapeRegexChars(N)}`),D}).filter(f=>f!==void 0),h=d.some(f=>f.type==="cookie")?Eh():[],m=d.some(f=>f.type==="localStorage")?Oh():[],p=(f,k)=>{for(let{key:w,value:x}of f)if(k.test(`${w}=${x}`))return!0;return!1};for(let{not:f,type:k,re:w}of d)switch(k){case"cookie":if(p(h,w)===f)return;break;case"localStorage":if(p(m,w)===f)return;break}}let s=(/^[;|]/.test(o)?n.String_split.call(o.slice(1),o.charAt(0)):n.String_split.call(o,",")).map(h=>(h=h.trim(),/^\d+$/.test(h)?parseInt(h,10):h));if(s.length===0)return;let i=parseInt(e,10)||1;for(let d=s.length-1;d>0;d--)typeof s[d]=="string"&&typeof s[d-1]=="string"&&s.splice(d,0,i);s.length===1&&e!==""&&s.unshift(i),typeof s.at(-1)!="number"&&s.push(11e3);let r=s.pop(),c=d=>new Promise(h=>{n.uboLog(a,`Waiting for ${d} ms`),c.timer=setTimeout(()=>{c.timer=void 0,h()},d)}),l=d=>(n.uboLog(a,`Waiting for ${d}`),Nt(d,Date.now()+r).then(h=>h.length===0?!1:(h[0].click(),n.uboLog(a,`Clicked ${d}`),!0)));ca(async()=>{for(;s.length!==0;){let d=s.shift();if(d===void 0)break;if(typeof d=="number"){if(await c(d),d===1)continue;continue}if(!(d.startsWith("!")||await l(d))){n.uboLog(a,`Timed out waiting on ${d}`);break}}})}ut.push({name:"trusted-replace-outbound-text.js",requiresTrust:!0,fn:KT,dependencies:["proxy-apply.fn","safe-self.fn"]});function KT(o="",t="",e="",...n){if(o==="")return;let a=A(),s=a.makeLogPrefix("trusted-replace-outbound-text",o,t,e,...n),i=a.patternToRegex(t),r=e.startsWith("json:")?a.JSON_parse(e.slice(5)):e,c=a.parseVarargs(n),l=a.patternToRegex(c.condition||"");M(o,function(u){let d=u.reflect(),h=d;if(c.encoding==="base64")try{h=self.atob(d)}catch{return d}if(t==="")return a.uboLog(s,`Decoded outbound text:
`,h),d;if(l.lastIndex=0,l.test(h)===!1)return d;let m=h.replace(i,r);if(m===h)return d;a.uboLog(s,"Matched and replaced"),a.logLevel>1&&a.uboLog(s,`Modified decoded outbound text:
`,m);let p=m;return c.encoding==="base64"&&(p=self.btoa(m)),p})}ut.push({name:"trusted-suppress-native-method.js",requiresTrust:!0,fn:JT,dependencies:["matches-stack-trace.fn","proxy-apply.fn","safe-self.fn"]});function JT(o="",t="",e="",n=""){if(o==="")return;let a=A(),s=a.makeLogPrefix("trusted-suppress-native-method",o,t,e,n),i=a.String_split.call(t,/\s*\|\s*/).map(c=>{if(/^".*"$/.test(c))return{type:"pattern",re:a.patternToRegex(c.slice(1,-1))};if(/^\/.+\/$/.test(c))return{type:"pattern",re:a.patternToRegex(c)};if(c==="false")return{type:"exact",value:!1};if(c==="true")return{type:"exact",value:!0};if(c==="null")return{type:"exact",value:null};if(c==="undefined")return{type:"exact",value:void 0}}),r=a.initPattern(n,{canNegate:!0});M(o,function(c){let{callArgs:l}=c;if(t==="")return a.uboLog(s,`Arguments:
${l.join(`
`)}`),c.reflect();for(let u=0;u<i.length;u++){let d=i[u];if(d===void 0)continue;let h=u<l.length?l[u]:void 0;if(d.type==="exact"&&h!==d.value||d.type==="pattern"&&a.RegExp_test(d.re,h)===!1)return c.reflect()}if(r.matchAll!==!0){let u=a.logLevel>1?"all":"";if(ao(r,u)===!1)return c.reflect()}if(e==="debug"){debugger;return c.reflect()}if(a.uboLog(s,`Suppressed:
${l.join(`
`)}`),e==="abort")throw new ReferenceError})}ut.push({name:"trusted-prevent-dom-bypass.js",requiresTrust:!0,fn:XT,dependencies:["proxy-apply.fn","safe-self.fn"]});function XT(o="",t=""){if(o==="")return;let e=A(),n=e.makeLogPrefix("trusted-prevent-dom-bypass",o,t);M(o,function(a){let s=new Set(a.callArgs.filter(r=>r instanceof HTMLElement)),i=a.reflect();if(s.length===0)return i;for(let r of s)try{if(`${r.contentWindow}`!="[object Window]"||r.contentWindow.location.href!=="about:blank"&&r.contentWindow.location.href!==self.location.href)continue;if(t!==""){let c=t.split(/\s+/),l=self,u=r.contentWindow;for(let d of c){for(;;){let h=d.indexOf(".");if(h===-1)break;let m=d.slice(0,h);l=l[m],u=u[m],d=d.slice(h+1)}u[d]=l[d]}}else Object.defineProperty(r,"contentWindow",{value:self});e.uboLog(n,"Bypass prevented")}catch{}return i})}ut.push({name:"trusted-override-element-method.js",requiresTrust:!0,fn:ZT,dependencies:["proxy-apply.fn","safe-self.fn","validate-constant.fn"]});function ZT(o="",t="",e="",...n){if(o==="")return;let a=A(),s=a.makeLogPrefix("trusted-override-element-method",o,t,e),i=a.parseVarargs(n);M(o,function(r){let c=t==="";if(c===!1){let{thisArg:l}=r;try{c=l.closest(t)===l}catch{}}if(c===!1)return r.reflect();if(a.uboLog(s,"Overridden"),e!==""){if(e==="debug"&&a.logLevel!==0)debugger;if(e==="throw")throw new ReferenceError;return No(!0,e,i)}})}var $g=`/*******************************************************************************

    uBlock Origin Lite - a comprehensive, MV3-compliant content blocker
    Copyright (C) 2014-present Raymond Hill

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU General Public License for more details.

    You should have received a copy of the GNU General Public License
    along with this program.  If not, see {http://www.gnu.org/licenses/}.

    Home: https://github.com/gorhill/uBlock

*/

// Important!
// Isolate from global scope

// Start of local scope
(function uBOL_scriptletFrameworkBegin($SECRET_ID$) {

/******************************************************************************/

const scriptletGlobals = self[$SECRET_ID$] = {};

if ( typeof $SCRIPTLET_GLOBALS$ !== 'undefined' && self.$SCRIPTLET_GLOBALS$ === undefined ) {
    Object.assign(scriptletGlobals, $SCRIPTLET_GLOBALS$); // eslint-disable-line
}

/******************************************************************************/

self.$scriptletFunctions$

/******************************************************************************/

scriptletGlobals.origins = (( ) => {
    const docloc = document.location;
    const origins = [{ origin: docloc.origin, path: docloc.pathname }];
    if ( docloc.ancestorOrigins?.length ) {
        const topOrigin = docloc.ancestorOrigins[docloc.ancestorOrigins.length-1];
        if ( topOrigin !== 'null' ) {
            origins.push({ origin: topOrigin });
        } else if ( scriptletGlobals.topOrigin ) {
            origins.push({ origin: scriptletGlobals.topOrigin });
        }
    }
    const out = [];
    for ( let i = 0; i < origins.length; i++ ) {
        const { origin, path } = origins[i];
        const beg = origin.indexOf('://') + 3;
        if ( beg === 2 ) { continue; }
        const end = origin.indexOf(':', beg);
        const hn = origin.slice(beg, end > 0 ? end : undefined);
        if ( hn.length === 0 ) { continue; }
        const hns = [ hn ];
        for ( let pos = 0; ; ) {
            pos = hn.indexOf('.', pos) + 1;
            if ( pos === 0 ) { break; }
            hns.push(hn.slice(pos));
        }
        hns.push('*');
        const ens = [];
        for ( let hn of hns ) {
            for (;;) {
                const pos = hn.lastIndexOf('.');
                if ( pos === -1 ) { break; }
                hn = hn.slice(0, pos);
                ens.push(\`\${hn}.*\`);
            }
        }
        ens.sort((a, b) => {
            const d = b.length - a.length;
            if ( d !== 0 ) { return d; }
            return a > b ? -1 : 1;
        });
        out.push({ hns, ens, path, i });
    }
    return out;
})();

scriptletGlobals.functionRefs = self.$scriptletFunctionRefs$;

/******************************************************************************/

// End of local scope
})(self.$scriptletSecret$);

void 0;
`;var Gg=`/*******************************************************************************

    uBlock Origin Lite - a comprehensive, MV3-compliant content blocker
    Copyright (C) 2014-present Raymond Hill

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU General Public License for more details.

    You should have received a copy of the GNU General Public License
    along with this program.  If not, see {http://www.gnu.org/licenses/}.

    Home: https://github.com/gorhill/uBlock

*/

// ruleset: $rulesetId$

// Important!
// Isolate from global scope

// Start of local scope
(function uBOL_scriptlets($SECRET_ID$) {

/******************************************************************************/

const scriptletGlobals = self[$SECRET_ID$];

if ( scriptletGlobals.origins.length === 0 ) { return; }

/******************************************************************************/

const $hasHostnames$ = self.$hasHostnames$;
const $hasEntities$ = self.$hasEntities$;
const $hasAncestors$ = self.$hasAncestors$;
const $hasRegexes$ = self.$hasRegexes$;

/******************************************************************************/

const todo = new Set();

if ( $hasHostnames$ ) {
    const scriptletHostnames = self.$scriptletHostnames$;
    const collectArglistRefIndices = (out, hn, r) => {
        let l = 0, i = 0, d = 0;
        let candidate = '';
        while ( l < r ) {
            i = l + r >>> 1;
            candidate = scriptletHostnames[i];
            d = hn.length - candidate.length;
            if ( d === 0 ) {
                if ( hn === candidate ) {
                    out.add(i); break;
                }
                d = hn < candidate ? -1 : 1;
            }
            if ( d < 0 ) {
                r = i;
            } else {
                l = i + 1;
            }
        }
        return i + 1;
    };
    const indicesFromHostname = (out, hnDetails, suffix = '') => {
        if ( hnDetails.hns.length === 0 ) { return; }
        let r = scriptletHostnames.length;
        for ( const hn of hnDetails.hns ) {
            r = collectArglistRefIndices(out, \`\${hn}\${suffix}\`, r);
        }
        if ( $hasEntities$ ) {
            let r = scriptletHostnames.length;
            for ( const en of hnDetails.ens ) {
                r = collectArglistRefIndices(out, \`\${en}\${suffix}\`, r);
            }
        }
    };
    const todoIndices = new Set();
    indicesFromHostname(todoIndices, scriptletGlobals.origins[0]);
    if ( $hasAncestors$ ) {
        for ( const entry of scriptletGlobals.origins ) {
            if ( entry.i === 0 ) { continue; }
            indicesFromHostname(todoIndices, entry, '>>');
        }
    }
    // Collect arglist references
    if ( todoIndices.size ) {
        const arglistRefs = self.$scriptletArglistRefs$;
        for ( const i of todoIndices ) {
            for ( const ref of JSON.parse(\`[\${arglistRefs[i]}]\`) ) {
                todo.add(ref);
            }
        }
    }
}

if ( $hasRegexes$ ) {
    const scriptletFromRegexes = self.$scriptletFromRegexes$;
    const { hns, path } = scriptletGlobals.origins[0];
    for ( let i = 0, n = scriptletFromRegexes.length; i < n; i += 2 ) {
        const { needle, hn, pn } = scriptletFromRegexes[i+0];
        let rehn, repn;
        for ( const target of hns ) {
            if ( target.includes(needle) === false ) { continue; }
            if ( rehn === undefined ) { rehn = new RegExp(hn); }
            if ( rehn.test(target) === false ) { continue; }
            if ( pn && path ) {
                if ( repn === undefined ) { repn = new RegExp(pn); }
                if ( repn.test(path) === false ) { continue; }
            }
            for ( const ref of JSON.parse(\`[\${scriptletFromRegexes[i+1]}]\`) ) {
                todo.add(ref);
            }
        }
    }
}

// Execute scriptlets
if ( todo.size && todo.has(0) === false ) {
    const arglists = self.$scriptletArglists$;
    const args = self.$scriptletArgs$;
    const { functionRefs } = scriptletGlobals;
    for ( const ref of todo ) {
        if ( ref < 0 ) { continue; }
        if ( todo.has(~ref) ) { continue; }
        const arglist = JSON.parse(\`[\${arglists[ref]}]\`);
        const fn = functionRefs[arglist[0]];
        try { fn(...arglist.slice(1).map(a => args[a])); }
        catch { }
    }
}

/******************************************************************************/

// End of local scope
})(self.$scriptletSecret$);

void 0;
`;var Ug=`/*******************************************************************************

    uBlock Origin Lite - a comprehensive, MV3-compliant content blocker
    Copyright (C) 2014-present Raymond Hill

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU General Public License for more details.

    You should have received a copy of the GNU General Public License
    along with this program.  If not, see {http://www.gnu.org/licenses/}.

    Home: https://github.com/gorhill/uBlock

*/

// Important!
// Isolate from global scope

// Start of local scope
(function uBOL_scriptletFrameworkEnd($SECRET_ID$) {

/******************************************************************************/

const scriptletGlobals = self[$SECRET_ID$];
delete self[$SECRET_ID$];
scriptletGlobals.origins = undefined;
scriptletGlobals.functionRefs = undefined

/******************************************************************************/

// End of local scope
})(self.$scriptletSecret$);

void 0;
`;var zh=class extends vc{reset(){super.reset(),yh()}freeze(){super.freeze(),this.#t()}fromSelfie(t){return this.#t(),super.fromSelfie(t)}#t(){yh(),Pg(ut)}getContentScript(t,e){let n=xo(t),a=ue(n),s=this.scriptletDB.retrieveOne(n,a);if(s.size===0)return null;wh();for(let[u,d]of s)d.args=JSON.parse(u),d.trustedSource=!0,zg("uBlock",d);let i=Math.random().toString(36).slice(2),r=Rg("uBlock",Gg,i);if(!r.MAIN)return null;let c=Ig($g,Ug,i);return["(function uBO_mainWorldScriptlets() {",`const $SCRIPTLET_GLOBALS$ = ${JSON.stringify(e?{topOrigin:e}:{})};`,c.MAIN.beginCode,r.MAIN.code,c.MAIN.endCode,"})();"].join(`
`)}};var ie=new zh;var dn={get acceptedCount(){return Zt.acceptedCount+ie.acceptedCount+no.acceptedCount+oo.acceptedCount},get discardedCount(){return Zt.discardedCount+ie.discardedCount+no.discardedCount+oo.discardedCount}};dn.reset=function(){Zt.reset(),ie.reset(),no.reset(),oo.reset()};dn.freeze=function(){Zt.freeze(),ie.freeze(),no.freeze(),oo.freeze()};dn.compile=function(o,t){return o.isExtendedFilter()===!1?!1:o.hasError()?(Jt.writeOne({realm:"message",type:"error",text:`Invalid extended filter in ${t.properties.get("name")||"?"}: ${o.raw}`}),!0):o.isScriptletFilter()?(ie.compile(o,t),!0):o.isResponseheaderFilter()?(no.compile(o,t),!0):o.isHtmlFilter()?(oo.compile(o,t),!0):o.isCosmeticFilter()?(Zt.compile(o,t),!0):(Jt.writeOne({realm:"message",type:"error",text:`Unknown extended filter in ${t.properties.get("name")||"?"}: ${o.raw}`}),!0)};dn.fromCompiledContent=function(o,t){Zt.fromCompiledContent(o,t),ie.fromCompiledContent(o,t),no.fromCompiledContent(o,t),oo.fromCompiledContent(o,t)};dn.toSelfie=function(){return{cosmetic:Zt.toSelfie(),scriptlets:ie.toSelfie(),httpHeaders:no.toSelfie(),html:oo.toSelfie()}};dn.fromSelfie=async function(o){return typeof o!="object"||o===null?!1:(Zt.fromSelfie(o.cosmetic),no.fromSelfie(o.httpHeaders),oo.fromSelfie(o.html),!!await ie.fromSelfie(o.scriptlets))};var ua=dn;var Wg=`(function () {
  'use strict';
  // __brickAdblock(classesJSON, idsJSON, hostname, exceptionsJSON) -> CSS text; bound natively
  // just before this runs. Capture and remove it so the page never sees it.
  const generic = window.__brickAdblock;
  try { delete window.__brickAdblock; } catch (e) {}

  // 1. Scriptlets must run before any page script.
  try {
/*SCRIPTLETS*/
  } catch (e) {}

  // 2. Site-specific hiding rules (CSS prepared by the engine).
  let sheet = null;
  const withRoot = (fn) => {
    if (document.documentElement) return fn();
    const mo = new MutationObserver(() => {
      if (document.documentElement) { mo.disconnect(); fn(); }
    });
    mo.observe(document, { childList: true });
  };
  const append = (text) => {
    if (!text) return;
    withRoot(() => {
      if (!sheet || !sheet.isConnected) {
        sheet = document.createElement('style');
        sheet.setAttribute('data-brick', '');
        (document.head || document.documentElement).appendChild(sheet);
      }
      sheet.textContent += '\\n' + text;
    });
  };
  append(/*CSS*/);
  try {
/*PROCEDURAL*/
  } catch (e) {}

  // 3. Generic rules keyed on class/id, resolved as elements appear.
  if (!/*GENERIC*/ || typeof generic !== 'function') return;
  const hostname = /*HOSTNAME*/;
  const exceptions = JSON.stringify(/*EXCEPTIONS*/);
  const seenClasses = new Set(), seenIds = new Set();
  let newClasses = [], newIds = [], queued = false;
  const note = (el) => {
    if (el.nodeType !== 1) return;
    if (el.id && !seenIds.has(el.id)) { seenIds.add(el.id); newIds.push(el.id); }
    for (const c of el.classList || []) {
      if (!seenClasses.has(c)) { seenClasses.add(c); newClasses.push(c); }
    }
  };
  const flush = () => {
    queued = false;
    if (!newClasses.length && !newIds.length) return;
    const c = JSON.stringify(newClasses), i = JSON.stringify(newIds);
    newClasses = []; newIds = [];
    try { append(generic(c, i, hostname, exceptions)); } catch (e) {}
  };
  const queue = () => { if (!queued) { queued = true; setTimeout(flush, 0); } };
  const scan = (root) => {
    note(root);
    if (root.querySelectorAll) for (const el of root.querySelectorAll('[id],[class]')) note(el);
    queue();
  };
  withRoot(() => {
    scan(document.documentElement);
    new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === 'attributes') note(r.target);
        else for (const n of r.addedNodes) if (n.nodeType === 1) scan(n);
      }
      queue();
    }).observe(document.documentElement, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'id'],
    });
  });
})();
`;var qg='(function(){const c={hideStyle:"display:none!important;",randomToken(){return String.fromCharCode(Math.floor(Math.random()*26)+97)+Math.floor((Math.random()*.5+.5)*Number.MAX_SAFE_INTEGER).toString(36).slice(0,8)},domWatcher:null,domFilterer:null};if(function(){const m=new Set;let h=null,f=!1,n=[],w=!1;const T=()=>{f=!1;const a=n;n=[];const p=w;w=!1;for(const b of m)try{b.onDOMChanged(a,p)}catch{}},C=()=>{h||(h=new MutationObserver(a=>{for(const p of a){for(const b of p.addedNodes)b.nodeType===1&&n.push(b);p.removedNodes.length&&(w=!0)}f||(f=!0,setTimeout(T,16))}),h.observe(document,{childList:!0,subtree:!0}))};c.domWatcher={addListener(a){m.add(a),C();try{a.onDOMCreated()}catch{}},removeListener(a){m.delete(a)}};let d=null,g=[],x=!1;const y=()=>{if(!g.length)return;const a=document.documentElement;if(!a){const p=new MutationObserver(()=>{document.documentElement&&(p.disconnect(),y())});p.observe(document,{childList:!0});return}(!d||!d.isConnected)&&(d=document.createElement("style"),d.setAttribute("data-brick-procedural",""),(document.head||a).appendChild(d)),d.textContent+=`\n`+g.join(`\n`),g=[]};c.domFilterer={proceduralFilterer:null,addCSS(a){a&&(g.push(a),y())},commit(){x||(x=!0,setTimeout(()=>{x=!1,this.commitNow()},0))},commitNow(){const a=this.proceduralFilterer;a&&a.mustApplySelectors&&a.commitNow()},hasListeners(){return!1},triggerListeners(){}}}(),typeof c=="object"&&typeof c.DOMProceduralFilterer!="object"){const m={head:!0,link:!0,meta:!0,script:!0,style:!0},h=(i,e=!1)=>{if(i==="")return/^/;const t=/^\\/(.+)\\/([imu]*)$/.exec(i);if(t!==null)return new RegExp(t[1],t[2]||void 0);const s=i.replace(/[.*+?^${}()|[\\]\\\\]/g,"\\\\$&");return new RegExp(e?`^${s}$`:s)},f=()=>{if(typeof c!="object"||c===null)return;(c.domFilterer&&c.domFilterer.proceduralFilterer)?.onDOMChanged([null])};class n{begin(){}end(){}}class w extends n{constructor(e){super(),console.info(`uBO: :${e[0]}() operator does not exist`)}transpose(){}}class T extends n{constructor(e){super(),this.selector=e[1]}transpose(e,t){const s=e.content;if(typeof s?.querySelectorAll!="function")return;const r=s.querySelectorAll(this.selector);t.push(...r)}}class C extends n{constructor(e){super(),this.needle=h(e[1])}transpose(e,t){this.needle.test(e.textContent)&&t.push(e)}}class d extends n{constructor(e){super(),this.pselector=new F(e[1])}transpose(e,t){this.pselector.test(e)===this.target&&t.push(e)}}d.prototype.target=!0;class g extends d{}g.prototype.target=!1;class x extends n{constructor(e){super(),this.reAttr=h(e[1].attr,!0),this.reValue=h(e[1].value,!0)}transpose(e,t){if(typeof e.getAttributeNames!="function")return;const s=e.getAttributeNames();for(const r of s)this.reAttr.test(r)!==!1&&this.reValue.test(e.getAttribute(r))!==!1&&t.push(e)}}class y extends n{constructor(e){super(),this.name=e[1].name,this.pseudo=e[1].pseudo?`::${e[1].pseudo}`:null;let t=e[1].value,s;Array.isArray(t)&&(s=t[1],t=t[0]),this.value=new RegExp(t,s)}transpose(e,t){const s=window.getComputedStyle(e,this.pseudo);s!==null&&this.value.test(s[this.name])&&t.push(e)}}class a extends y{constructor(e){super(e),this.pseudo="::after"}}class p extends y{constructor(e){super(e),this.pseudo="::before"}}class b extends n{constructor(e){super(),this.mql=window.matchMedia(e[1]),this.mql.media!=="not all"&&this.mql.addEventListener("change",f)}transpose(e,t){this.mql.matches!==!1&&t.push(e)}}class k extends n{constructor(e){super(),this.needle=h(e[1].replace(/\\P{ASCII}/gu,t=>encodeURIComponent(t))),!k.#e&&(k.#e=!0,self.navigation&&self.navigation.addEventListener("navigate",f))}transpose(e,t){this.needle.test(self.location.pathname+self.location.search)&&t.push(e)}static#e}class P extends n{constructor(e){super(),this.props=e[1].attr.split("."),this.reValue=e[1].value!==""?h(e[1].value,!0):null}transpose(e,t){let s=e;for(const r of this.props){if(s===void 0||s===null)return;s=s[r]}if(this.reValue===null){if(s===void 0)return}else if(this.reValue.test(s)===!1)return;t.push(e)}}class R extends n{constructor(e){super(),this.min=e[1]}transpose(e,t){e.textContent.length>=this.min&&t.push(e)}}class q extends n{constructor(){super(),this.targets=new Set}begin(){this.targets.clear()}end(e){const t=new Set(this.targets),s=new Set,r=document.body,l=document.head;let o=null;for(let u of this.targets)for(;u!==null&&u!==r&&u!==l;){for(t.add(u),s.delete(u),o=u.previousElementSibling;o!==null;)m[o.localName]!==!0&&t.has(o)===!1&&s.add(o),o=o.previousElementSibling;for(o=u.nextElementSibling;o!==null;)m[o.localName]!==!0&&t.has(o)===!1&&s.add(o),o=o.nextElementSibling;u=u.parentElement}for(o of s)e.push(o);this.targets.clear()}transpose(e){for(const t of this.targets){if(t.contains(e))return;e.contains(t)&&this.targets.delete(t)}this.targets.add(e)}}class S extends n{constructor(e){super(),this.selector=e[1]}transpose(e,t){const s=this.openOrClosedShadowRoot(e);if(s===null)return;const r=s.querySelectorAll(this.selector);t.push(...r)}get openOrClosedShadowRoot(){if(S.openOrClosedShadowRoot!==void 0)return S.openOrClosedShadowRoot;const{chrome:e}=self;return typeof e=="object"&&e!==null&&e.dom instanceof Object&&typeof e.dom.openOrClosedShadowRoot=="function"?(S.openOrClosedShadowRoot=e.dom.openOrClosedShadowRoot,S.openOrClosedShadowRoot):(S.openOrClosedShadowRoot=t=>t.openOrClosedShadowRoot||null,S.openOrClosedShadowRoot)}}class A extends n{constructor(e){super(),this.spath=e[1],this.nth=/^(?:\\s*[+~]|:)/.test(this.spath),!this.nth&&/^\\s*>/.test(this.spath)&&(this.spath=`:scope ${this.spath.trim()}`)}transpose(e,t){const s=this.nth?A.qsa(e,this.spath):e.querySelectorAll(this.spath);for(const r of s)t.push(r)}static qsa(e,t){const s=e.parentElement;if(s===null)return[];let r=1;for(;e=e.previousElementSibling,e!==null;)r+=1;return s.querySelectorAll(`:scope > :nth-child(${r})${t}`)}}class O extends n{constructor(e){super();const t=e[1];typeof t=="number"?this.i=t:this.s=t}transpose(e,t){if(this.s!==""){const s=e.parentElement;if(s===null||(e=s.closest(this.s),e===null))return}else{let s=this.i;for(;;){if(e=e.parentElement,e===null)return;if(s-=1,s===0)break}}t.push(e)}}O.prototype.i=0,O.prototype.s="";class v extends n{constructor(e){super(),this.observed=new WeakSet,this.observerOptions={attributes:!0,subtree:!0};const t=e[1];Array.isArray(t)&&t.length!==0&&(this.observerOptions.attributeFilter=e[1])}transpose(e,t){t.push(e),!this.observed.has(e)&&(v.#e===void 0&&(v.#e=new MutationObserver(f)),v.#e.observe(e,this.observerOptions),this.observed.add(e))}static#e}class D extends n{constructor(e){super(),this.xpe=document.createExpression(e[1],null),this.xpr=null}transpose(e,t){this.xpr=this.xpe.evaluate(e,XPathResult.UNORDERED_NODE_SNAPSHOT_TYPE,this.xpr);let s=this.xpr.snapshotLength;for(;s--;){const r=this.xpr.snapshotItem(s);r.nodeType===1&&t.push(r)}}}class F{constructor(e){this.selector=e.selector,this.tasks=[];const t=[];if(Array.isArray(e.tasks)!==!1){for(const s of e.tasks){const r=this.operatorToTaskMap.get(s[0])||w;t.push(new r(s))}this.tasks=t}}prime(e){const t=e||document;if(this.selector==="")return[t];if(e!==document){const s=this.selector.charCodeAt(0);if(s===43||s===126)return Array.from(A.qsa(e,this.selector));if(s===62)return Array.from(e.querySelectorAll(`:scope ${this.selector}`))}return Array.from(t.querySelectorAll(this.selector))}exec(e){let t=this.prime(e);for(const s of this.tasks){if(t.length===0)break;const r=[];s.begin();for(const l of t)s.transpose(l,r);s.end(r),t=r}return t}test(e){const t=this.prime(e);for(const s of t){let r=[s];for(const l of this.tasks){const o=[];l.begin();for(const u of r)l.transpose(u,o);if(l.end(o),r=o,r.length===0)break}if(r.length!==0)return!0}return!1}}F.prototype.operatorToTaskMap=new Map([["content",T],["has",d],["has-text",C],["if",d],["if-not",g],["matches-attr",x],["matches-css",y],["matches-css-after",a],["matches-css-before",p],["matches-media",b],["matches-path",k],["matches-prop",P],["min-text-length",R],["not",g],["others",q],["shadow",S],["spath",A],["upward",O],["watch-attr",v],["xpath",D]]);class M extends F{constructor(e){super(e),this.budget=200,this.raw=e.raw,this.cost=0,this.lastAllowanceTime=0,this.action=e.action}prime(e){try{return super.prime(e)}catch{}return[]}}M.prototype.hit=!1;class L{constructor(e){this.domFilterer=e,this.mustApplySelectors=!1,this.selectors=new Map,this.masterToken=c.randomToken(),this.styleTokenMap=new Map,this.styledNodes=new Set,c.domWatcher instanceof Object&&c.domWatcher.addListener(this)}addProceduralSelectors(e){const t=[];let s=!1;for(const r of e){if(this.selectors.has(r.raw))continue;const l=new M(r);this.primeProceduralSelector(l),this.selectors.set(r.raw,l),t.push(l),s=!0}s!==!1&&(this.mustApplySelectors=this.selectors.size!==0,this.domFilterer.commit(),this.domFilterer.hasListeners()&&this.domFilterer.triggerListeners({procedural:t}))}primeProceduralSelector(e){return e.action===void 0?this.styleTokenFromStyle(c.hideStyle):e.action[0]==="style"&&this.styleTokenFromStyle(e.action[1]),e}commitNow(){if(this.selectors.size===0)return;this.mustApplySelectors=!1;const e=this.styledNodes;this.styledNodes=new Set;let t=Date.now();for(const s of this.selectors.values()){const r=Math.floor((t-s.lastAllowanceTime)/2e3);if(r>=1&&(s.budget+=r*50,s.budget>200&&(s.budget=200),s.lastAllowanceTime=t),s.budget<=0)continue;const l=s.exec(),o=Date.now();s.budget+=t-o,s.budget<-500&&(console.info("uBO: disabling %s",s.raw),s.budget=-2147483647),t=o,l.length!==0&&(s.hit=!0,this.processNodes(l,s.action))}this.unprocessNodes(e)}styleTokenFromStyle(e){if(e===void 0)return;let t=this.styleTokenMap.get(e);return t!==void 0||(t=c.randomToken(),this.styleTokenMap.set(e,t),this.domFilterer.addCSS(`[${this.masterToken}][${t}]\n{${e}}`,{silent:!0,mustInject:!0})),t}processNodes(e,t){const s=t&&t[0]||"",r=s!==""?t[1]:"";switch(s){case"":case"style":{const l=this.styleTokenFromStyle(r===""?c.hideStyle:r);for(const o of e)o.setAttribute(this.masterToken,""),o.setAttribute(l,""),this.styledNodes.add(o);break}case"remove":{for(const l of e)l.remove(),l.textContent="";break}case"remove-attr":{const l=h(r,!0);for(const o of e)for(const u of o.getAttributeNames())l.test(u)!==!1&&o.removeAttribute(u);break}case"remove-class":{const l=h(r,!0);for(const o of e){const u=o.classList;for(const N of u.values())l.test(N)!==!1&&u.remove(N)}break}default:break}}unprocessNodes(e){for(const t of e)this.styledNodes.has(t)||t.removeAttribute(this.masterToken)}createProceduralFilter(e){return this.primeProceduralSelector(new M(typeof e=="string"?JSON.parse(e):e))}onDOMCreated(){}onDOMChanged(e,t){this.selectors.size!==0&&(this.mustApplySelectors=this.mustApplySelectors||e.length!==0||t,this.domFilterer.commit())}}c.DOMProceduralFilterer=L}function E(m){try{const h=JSON.parse(m).map(n=>typeof n=="string"?JSON.parse(n):n);if(!h.length)return;const f=new c.DOMProceduralFilterer(c.domFilterer);c.domFilterer.proceduralFilterer=f,f.addProceduralSelectors(h)}catch{}}return{BrickProcedural:E}})()';var Yg=`// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

// Please pull this list from, and only from https://publicsuffix.org/list/public_suffix_list.dat,
// rather than any other VCS sites. Pulling from any other URL is not guaranteed to be supported.

// VERSION: 2026-11-21_04-33-45_UTC
// COMMIT: 87a2c1b8de5886a133ff4da21b2aa6fec88d8739

// Instructions on pulling and using this list can be found at https://publicsuffix.org/list/.

// ===BEGIN ICANN DOMAINS===

// ac : http://nic.ac/rules.htm
ac
com.ac
edu.ac
gov.ac
mil.ac
net.ac
org.ac

// ad : https://www.iana.org/domains/root/db/ad.html
// Confirmed by Amadeu Abril i Abril (CORE) <amadeu.abril@corenic.org> 2024-11-17
ad

// ae : https://www.iana.org/domains/root/db/ae.html
ae
ac.ae
co.ae
gov.ae
mil.ae
net.ae
org.ae
sch.ae

// aero : https://information.aero/registration/policies/dmp
aero
// 2LDs
airline.aero
airport.aero
// 2LDs (currently not accepting registration, seemingly never have)
// As of 2024-07, these are marked as reserved for potential 3LD
// registrations (clause 11 "allocated subdomains" in the 2006 TLD
// policy), but the relevant industry partners have not opened them up
// for registration. Current status can be determined from the TLD's
// policy document: 2LDs that are open for registration must list
// their policy in the TLD's policy. Any 2LD without such a policy is
// not open for registrations.
accident-investigation.aero
accident-prevention.aero
aerobatic.aero
aeroclub.aero
aerodrome.aero
agents.aero
air-surveillance.aero
air-traffic-control.aero
aircraft.aero
airtraffic.aero
ambulance.aero
association.aero
author.aero
ballooning.aero
broker.aero
caa.aero
cargo.aero
catering.aero
certification.aero
championship.aero
charter.aero
civilaviation.aero
club.aero
conference.aero
consultant.aero
consulting.aero
control.aero
council.aero
crew.aero
design.aero
dgca.aero
educator.aero
emergency.aero
engine.aero
engineer.aero
entertainment.aero
equipment.aero
exchange.aero
express.aero
federation.aero
flight.aero
freight.aero
fuel.aero
gliding.aero
government.aero
groundhandling.aero
group.aero
hanggliding.aero
homebuilt.aero
insurance.aero
journal.aero
journalist.aero
leasing.aero
logistics.aero
magazine.aero
maintenance.aero
marketplace.aero
media.aero
microlight.aero
modelling.aero
navigation.aero
parachuting.aero
paragliding.aero
passenger-association.aero
pilot.aero
press.aero
production.aero
recreation.aero
repbody.aero
res.aero
research.aero
rotorcraft.aero
safety.aero
scientist.aero
services.aero
show.aero
skydiving.aero
software.aero
student.aero
taxi.aero
trader.aero
trading.aero
trainer.aero
union.aero
workinggroup.aero
works.aero

// af : https://www.nic.af/domain-price
af
com.af
edu.af
gov.af
net.af
org.af

// ag : http://www.nic.ag/prices.htm
ag
co.ag
com.ag
net.ag
nom.ag
org.ag

// ai : https://www.nic.ai/
ai
com.ai
net.ai
off.ai
org.ai

// al : https://akep.al/en/domain-e-application/ -> "Regulations and Decisions"
al
com.al
edu.al
gov.al
mil.al
net.al
org.al

// am : https://www.amnic.net/policy/en/Policy_EN.pdf
// Confirmed by ISOC AM <isoc@isoc.am> 2024-11-18
am
co.am
com.am
commune.am
net.am
org.am

// ao : https://www.dns.ao/ao/
ao
co.ao
ed.ao
edu.ao
gov.ao
gv.ao
it.ao
og.ao
org.ao
pb.ao

// aq : https://www.iana.org/domains/root/db/aq.html
aq

// ar : https://nic.ar/es/nic-argentina/normativa
ar
bet.ar
com.ar
coop.ar
edu.ar
gob.ar
gov.ar
int.ar
mil.ar
musica.ar
mutual.ar
net.ar
org.ar
seg.ar
senasa.ar
tur.ar

// arpa : https://www.iana.org/domains/root/db/arpa.html
// Confirmed by registry <iana-questions@icann.org> 2008-06-18
arpa
e164.arpa
home.arpa
in-addr.arpa
ip6.arpa
iris.arpa
uri.arpa
urn.arpa

// as : https://www.iana.org/domains/root/db/as.html
as
gov.as

// asia : https://www.iana.org/domains/root/db/asia.html
asia

// at : https://www.iana.org/domains/root/db/at.html
// Confirmed by registry <it@nic.at> 2008-06-17
at
ac.at
sth.ac.at
co.at
gv.at
or.at

// au : https://www.iana.org/domains/root/db/au.html
// https://www.auda.org.au/
// Confirmed by registry <general@auda.org.au> 2025-07-16
au
// 2LDs
asn.au
com.au
edu.au
gov.au
id.au
net.au
org.au
// Historic 2LDs (closed to new registration, but sites still exist)
conf.au
oz.au
// CGDNs : https://www.auda.org.au/au-domain-names/the-different-au-domain-names/state-and-territory-domain-names/
act.au
nsw.au
nt.au
qld.au
sa.au
tas.au
vic.au
wa.au
// 3LDs
act.edu.au
catholic.edu.au
// eq.edu.au - Removed at the request of the Queensland Department of Education
nsw.edu.au
nt.edu.au
qld.edu.au
sa.edu.au
tas.edu.au
vic.edu.au
wa.edu.au
// act.gov.au - Bug 984824 - Removed at request of Greg Tankard
// nsw.gov.au - Bug 547985 - Removed at request of <Shae.Donelan@services.nsw.gov.au>
// nt.gov.au - Bug 940478 - Removed at request of Greg Connors <Greg.Connors@nt.gov.au>
qld.gov.au
sa.gov.au
tas.gov.au
vic.gov.au
wa.gov.au
// 4LDs
// education.tas.edu.au - Removed at the request of the Department of Education Tasmania
// schools.nsw.edu.au - Removed at the request of the New South Wales Department of Education.

// aw : https://www.iana.org/domains/root/db/aw.html
aw
com.aw

// ax : https://www.iana.org/domains/root/db/ax.html
ax

// az : https://www.iana.org/domains/root/db/az.html
// Confirmed via https://whois.az/?page_id=10 2024-12-11
az
biz.az
co.az
com.az
edu.az
gov.az
info.az
int.az
mil.az
name.az
net.az
org.az
pp.az
// No longer available for registration, however domains exist as of 2024-12-11
// see https://whois.az/?page_id=783
pro.az

// ba : https://www.iana.org/domains/root/db/ba.html
ba
com.ba
edu.ba
gov.ba
mil.ba
net.ba
org.ba

// bb : https://www.iana.org/domains/root/db/bb.html
bb
biz.bb
co.bb
com.bb
edu.bb
gov.bb
info.bb
net.bb
org.bb
store.bb
tv.bb

// bd : https://www.iana.org/domains/root/db/bd.html
// Confirmed by registry <dgm.domain@btcl.gov.bd>
bd
ac.bd
ai.bd
co.bd
com.bd
edu.bd
gov.bd
id.bd
info.bd
it.bd
mil.bd
net.bd
org.bd
sch.bd
tv.bd

// be : https://www.iana.org/domains/root/db/be.html
// Confirmed by registry <tech@dns.be> 2008-06-08
be
ac.be

// bf : https://www.iana.org/domains/root/db/bf.html
bf
gov.bf

// bg : https://www.register.bg/ -> "Terms and Conditions"
bg
0.bg
1.bg
2.bg
3.bg
4.bg
5.bg
6.bg
7.bg
8.bg
9.bg
a.bg
b.bg
c.bg
d.bg
e.bg
f.bg
g.bg
h.bg
i.bg
j.bg
k.bg
l.bg
m.bg
n.bg
o.bg
p.bg
q.bg
r.bg
s.bg
t.bg
u.bg
v.bg
w.bg
x.bg
y.bg
z.bg

// bh : https://www.iana.org/domains/root/db/bh.html
bh
com.bh
edu.bh
gov.bh
net.bh
org.bh

// bi : http://whois.nic.bi/
bi
co.bi
com.bi
edu.bi
or.bi
org.bi

// biz : https://www.iana.org/domains/root/db/biz.html
biz

// bj : https://nic.bj/bj-suffixes.txt
// Submitted by registry <contact@nic.bj>
bj
africa.bj
agro.bj
architectes.bj
assur.bj
avocats.bj
co.bj
com.bj
eco.bj
econo.bj
edu.bj
info.bj
loisirs.bj
money.bj
net.bj
org.bj
ote.bj
restaurant.bj
resto.bj
tourism.bj
univ.bj

// bm : https://www.bermudanic.bm/domain-registration/index.php
bm
com.bm
edu.bm
gov.bm
net.bm
org.bm

// bn : http://www.bnnic.bn/faqs
bn
com.bn
edu.bn
gov.bn
net.bn
org.bn

// bo : https://nic.bo
// Confirmed by registry <soporte@nic.bo> 2026-09-01
bo
com.bo
edu.bo
gob.bo
int.bo
mil.bo
net.bo
org.bo
tv.bo
web.bo
// Social Domains
academia.bo
agro.bo
arte.bo
blog.bo
bolivia.bo
ciencia.bo
cooperativa.bo
democracia.bo
deporte.bo
ecologia.bo
economia.bo
empresa.bo
ia.bo
indigena.bo
industria.bo
info.bo
medicina.bo
movimiento.bo
musica.bo
natural.bo
nombre.bo
noticias.bo
patria.bo
plurinacional.bo
politica.bo
profesional.bo
pueblo.bo
revista.bo
salud.bo
tecnologia.bo
tksat.bo
transporte.bo
wiki.bo

// br : http://registro.br/dominio/categoria.html
// Submitted by registry <fneves@registro.br>
br
9guacu.br
abc.br
adm.br
adv.br
agr.br
aju.br
am.br
anani.br
aparecida.br
api.br
app.br
arq.br
art.br
ato.br
b.br
barueri.br
belem.br
bet.br
bhz.br
bib.br
bio.br
blog.br
bmd.br
boavista.br
bsb.br
campinagrande.br
campinas.br
caxias.br
cim.br
cng.br
cnt.br
com.br
contagem.br
coop.br
coz.br
cri.br
cuiaba.br
curitiba.br
def.br
des.br
det.br
dev.br
ecn.br
eco.br
edu.br
emp.br
enf.br
eng.br
esp.br
etc.br
eti.br
far.br
feira.br
flog.br
floripa.br
fm.br
fnd.br
fortal.br
fot.br
foz.br
fst.br
g12.br
geo.br
ggf.br
goiania.br
gov.br
// gov.br 26 states + df https://en.wikipedia.org/wiki/States_of_Brazil
ac.gov.br
al.gov.br
am.gov.br
ap.gov.br
ba.gov.br
ce.gov.br
df.gov.br
es.gov.br
go.gov.br
ma.gov.br
mg.gov.br
ms.gov.br
mt.gov.br
pa.gov.br
pb.gov.br
pe.gov.br
pi.gov.br
pr.gov.br
rj.gov.br
rn.gov.br
ro.gov.br
rr.gov.br
rs.gov.br
sc.gov.br
se.gov.br
sp.gov.br
to.gov.br
gru.br
ia.br
imb.br
ind.br
inf.br
jab.br
jampa.br
jdf.br
joinville.br
jor.br
jus.br
leg.br
leilao.br
lel.br
log.br
londrina.br
macapa.br
maceio.br
manaus.br
maringa.br
mat.br
med.br
mil.br
morena.br
mp.br
mus.br
natal.br
net.br
niteroi.br
*.nom.br
not.br
ntr.br
odo.br
ong.br
org.br
osasco.br
palmas.br
poa.br
ppg.br
pro.br
psc.br
psi.br
pvh.br
qsl.br
radio.br
rec.br
recife.br
rep.br
ribeirao.br
rio.br
riobranco.br
riopreto.br
salvador.br
sampa.br
santamaria.br
santoandre.br
saobernardo.br
saogonca.br
seg.br
sjc.br
slg.br
slz.br
social.br
sorocaba.br
srv.br
taxi.br
tc.br
tec.br
teo.br
the.br
tmp.br
trd.br
tur.br
tv.br
udi.br
vet.br
vix.br
vlog.br
wiki.br
xyz.br
zlg.br

// bs : http://www.register.bs/rules.html
bs
com.bs
edu.bs
gov.bs
net.bs
org.bs

// bt : https://www.iana.org/domains/root/db/bt.html
bt
com.bt
edu.bt
gov.bt
net.bt
org.bt

// bv : No registrations at this time.
// Submitted by registry <jarle@uninett.no>
bv

// bw : https://nic.net.bw/bw-name-structure
bw
ac.bw
co.bw
gov.bw
net.bw
org.bw

// by : https://www.iana.org/domains/root/db/by.html
// http://tld.by/rules_2006_en.html
// list of other 2nd level tlds ?
by
gov.by
mil.by
// Official information does not indicate that com.by is a reserved
// second-level domain, but it's being used as one (see www.google.com.by and
// www.yahoo.com.by, for example), so we list it here for safety's sake.
com.by
// http://hoster.by/
of.by

// bz : http://www.belizenic.bz/
bz
co.bz
com.bz
edu.bz
gov.bz
net.bz
org.bz

// ca : https://www.iana.org/domains/root/db/ca.html
ca
// ca geographical names
ab.ca
bc.ca
mb.ca
nb.ca
nf.ca
nl.ca
ns.ca
nt.ca
nu.ca
on.ca
pe.ca
qc.ca
sk.ca
yk.ca
// gc.ca: https://en.wikipedia.org/wiki/.gc.ca
// see also: http://registry.gc.ca/en/SubdomainFAQ
gc.ca

// cat : https://www.iana.org/domains/root/db/cat.html
cat

// cc : https://www.iana.org/domains/root/db/cc.html
cc

// cd : https://www.nic.cd
cd
gov.cd

// cf : https://www.iana.org/domains/root/db/cf.html
cf

// cg : https://www.iana.org/domains/root/db/cg.html
cg

// ch : https://www.iana.org/domains/root/db/ch.html
ch

// ci : https://www.iana.org/domains/root/db/ci.html
ci
ac.ci
a\xE9roport.ci
asso.ci
co.ci
com.ci
ed.ci
edu.ci
go.ci
gouv.ci
int.ci
net.ci
or.ci
org.ci

// ck : https://www.iana.org/domains/root/db/ck.html
*.ck
!www.ck

// cl : https://www.nic.cl
// Confirmed by .CL registry <hsalgado@nic.cl>
cl
co.cl
gob.cl
gov.cl
mil.cl

// cm : https://www.iana.org/domains/root/db/cm.html plus bug 981927
cm
co.cm
com.cm
gov.cm
net.cm

// cn : https://www.iana.org/domains/root/db/cn.html
// Submitted by registry <tanyaling@cnnic.cn>
cn
ac.cn
com.cn
edu.cn
gov.cn
mil.cn
net.cn
org.cn
\u516C\u53F8.cn
\u7DB2\u7D61.cn
\u7F51\u7EDC.cn
// cn geographic names
ah.cn
bj.cn
cq.cn
fj.cn
gd.cn
gs.cn
gx.cn
gz.cn
ha.cn
hb.cn
he.cn
hi.cn
hk.cn
hl.cn
hn.cn
jl.cn
js.cn
jx.cn
ln.cn
mo.cn
nm.cn
nx.cn
qh.cn
sc.cn
sd.cn
sh.cn
sn.cn
sx.cn
tj.cn
tw.cn
xj.cn
xz.cn
yn.cn
zj.cn

// co : https://www.iana.org/domains/root/db/co.html
// https://www.cointernet.com.co/como-funciona-un-dominio-restringido
// Confirmed by registry <gonzalo@cointernet.com.co> 2024-11-18
co
com.co
edu.co
gov.co
mil.co
net.co
nom.co
org.co

// com : https://www.iana.org/domains/root/db/com.html
com

// coop : https://www.iana.org/domains/root/db/coop.html
coop

// cr : https://nic.cr/capitulo-1-registro-de-un-nombre-de-dominio/
cr
ac.cr
co.cr
ed.cr
fi.cr
go.cr
or.cr
sa.cr

// cu : https://www.iana.org/domains/root/db/cu.html
cu
com.cu
edu.cu
gob.cu
inf.cu
nat.cu
net.cu
org.cu

// cv : https://www.iana.org/domains/root/db/cv.html
// https://ola.cv/domain-extensions-under-cv/
// Confirmed by registry <support@ola.cv> 2024-11-26
cv
com.cv
edu.cv
id.cv
int.cv
net.cv
nome.cv
org.cv
publ.cv

// cw : https://www.uoc.cw/cw-registry
// Confirmed by registry <registry@uoc.cw> 2024-11-19
cw
com.cw
edu.cw
net.cw
org.cw

// cx : https://www.iana.org/domains/root/db/cx.html
// list of other 2nd level tlds ?
cx
gov.cx

// cy : http://www.nic.cy/
// Submitted by Panayiotou Fotia <cydns@ucy.ac.cy>
// https://nic.cy/wp-content/uploads/2024/01/Create-Request-for-domain-name-registration-1.pdf
cy
ac.cy
biz.cy
com.cy
ekloges.cy
gov.cy
ltd.cy
mil.cy
net.cy
org.cy
press.cy
pro.cy
tm.cy

// cz : https://www.iana.org/domains/root/db/cz.html
// Confirmed by registry <tech@nic.cz> 2025-08-06
cz
gov.cz

// de : https://www.iana.org/domains/root/db/de.html
// Confirmed by registry <ops@denic.de> (with technical
// reservations) 2008-07-01
de

// dj : https://www.iana.org/domains/root/db/dj.html
dj

// dk : https://www.iana.org/domains/root/db/dk.html
// Confirmed by registry <robert@dk-hostmaster.dk> 2008-06-17
dk

// dm : https://www.iana.org/domains/root/db/dm.html
// https://nic.dm/policies/pdf/DMRulesandGuidelines2024v1.pdf
// Confirmed by registry <admin@dotdm.dm> 2024-11-19
dm
co.dm
com.dm
edu.dm
gov.dm
net.dm
org.dm

// do : https://www.iana.org/domains/root/db/do.html
do
art.do
com.do
edu.do
gob.do
gov.do
mil.do
net.do
org.do
sld.do
web.do

// dz : http://www.nic.dz/images/pdf_nic/charte.pdf
dz
art.dz
asso.dz
com.dz
edu.dz
gov.dz
net.dz
org.dz
pol.dz
soc.dz
tm.dz

// ec : https://www.nic.ec/
// Submitted by registry <infraestructura@nic.ec>
ec
abg.ec
adm.ec
agron.ec
arqt.ec
art.ec
bar.ec
chef.ec
com.ec
cont.ec
cpa.ec
cue.ec
dent.ec
dgn.ec
disco.ec
doc.ec
edu.ec
eng.ec
esm.ec
fin.ec
fot.ec
gal.ec
gob.ec
gov.ec
gye.ec
ibr.ec
info.ec
k12.ec
lat.ec
loj.ec
med.ec
mil.ec
mktg.ec
mon.ec
net.ec
ntr.ec
odont.ec
org.ec
pro.ec
prof.ec
psic.ec
psiq.ec
pub.ec
rio.ec
rrpp.ec
sal.ec
tech.ec
tul.ec
tur.ec
uio.ec
vet.ec
xxx.ec

// edu : https://www.iana.org/domains/root/db/edu.html
edu

// ee : https://www.internet.ee/domains/general-domains-and-procedure-for-registration-of-sub-domains-under-general-domains
ee
aip.ee
com.ee
edu.ee
fie.ee
gov.ee
lib.ee
med.ee
org.ee
pri.ee
riik.ee

// eg : https://domain.eg/subdomain-names
eg
ac.eg
com.eg
edu.eg
eun.eg
gov.eg
info.eg
me.eg
mil.eg
name.eg
net.eg
org.eg
sci.eg
sport.eg
tv.eg

// er : https://www.iana.org/domains/root/db/er.html
*.er

// es : https://www.dominios.es/en
es
com.es
edu.es
gob.es
nom.es
org.es

// et : https://www.iana.org/domains/root/db/et.html
et
biz.et
com.et
edu.et
gov.et
info.et
name.et
net.et
org.et

// eu : https://www.iana.org/domains/root/db/eu.html
eu

// fi : https://www.iana.org/domains/root/db/fi.html
fi
// aland.fi : https://www.iana.org/domains/root/db/ax.html
// This domain is being phased out in favor of .ax. As there are still many
// domains under aland.fi, we still keep it on the list until aland.fi is
// completely removed.
aland.fi

// fj : https://www.iana.org/domains/root/db/fj.html
fj
ac.fj
biz.fj
com.fj
edu.fj
gov.fj
id.fj
info.fj
mil.fj
name.fj
net.fj
org.fj
pro.fj

// fk : https://www.iana.org/domains/root/db/fk.html
*.fk

// fm : https://www.iana.org/domains/root/db/fm.html
fm
com.fm
edu.fm
net.fm
org.fm

// fo : https://www.iana.org/domains/root/db/fo.html
fo

// fr : https://www.afnic.fr/ https://www.afnic.fr/wp-media/uploads/2022/12/afnic-naming-policy-2023-01-01.pdf
fr
asso.fr
com.fr
gouv.fr
nom.fr
prd.fr
tm.fr
// Other SLDs now selfmanaged out of AFNIC range. Former "domaines sectoriels", still registration suffixes
avoues.fr
cci.fr
greta.fr
huissier-justice.fr

// ga : https://www.iana.org/domains/root/db/ga.html
ga

// gb : This registry is effectively dormant
// Submitted by registry <Damien.Shaw@ja.net>
gb

// gd : https://www.iana.org/domains/root/db/gd.html
gd
edu.gd
gov.gd

// ge : https://nic.ge/en/administrator/the-ge-domain-regulations
// Confirmed by registry <info@nic.ge> 2024-11-20
ge
com.ge
cyb.ge
edu.ge
gov.ge
llc.ge
net.ge
online.ge
org.ge
pvt.ge
school.ge
tnx.ge

// gf : https://www.iana.org/domains/root/db/gf.html
gf

// gg : https://www.channelisles.net/register-1/register-direct
// Confirmed by registry <nigel@channelisles.net> 2013-11-28
gg
co.gg
net.gg
org.gg

// gh : https://www.iana.org/domains/root/db/gh.html
// https://www.nic.gh/
// Although domains directly at second level are not possible at the moment,
// they have been possible for some time and may come back.
gh
biz.gh
com.gh
edu.gh
gov.gh
mil.gh
net.gh
org.gh

// gi : https://www.nic.gi/rules.html
gi
com.gi
edu.gi
gov.gi
ltd.gi
mod.gi
org.gi

// gl : http://nic.gl
gl
co.gl
com.gl
edu.gl
net.gl
org.gl

// gm : https://www.nic.gm/NIC2/policies.html
gm

// gn : http://psg.com/dns/gn/gn.txt
// Submitted by registry <randy@psg.com>
gn
ac.gn
com.gn
edu.gn
gov.gn
net.gn
org.gn

// gov : https://www.iana.org/domains/root/db/gov.html
gov

// gp : http://www.nic.gp/index.php?lang=en
gp
asso.gp
com.gp
edu.gp
mobi.gp
net.gp
org.gp

// gq : https://www.iana.org/domains/root/db/gq.html
gq

// gr : https://www.iana.org/domains/root/db/gr.html
// Submitted by registry <segred@ics.forth.gr>
gr
com.gr
edu.gr
gov.gr
net.gr
org.gr

// gs : https://www.iana.org/domains/root/db/gs.html
gs

// gt : https://www.gt/sitio/registration_policy.php?lang=en
gt
com.gt
edu.gt
gob.gt
ind.gt
mil.gt
net.gt
org.gt

// gu : https://give.uog.edu/gu-domain-application-form/
// University of Guam : https://www.uog.edu
// Submitted by uognoc@triton.uog.edu
gu
com.gu
edu.gu
gov.gu
guam.gu
info.gu
net.gu
org.gu
web.gu

// gw : https://www.iana.org/domains/root/db/gw.html
// gw : https://nic.gw/regras/
gw

// gy : http://registry.gy/
gy
co.gy
com.gy
edu.gy
gov.gy
net.gy
org.gy

// hk : https://www.hkirc.hk
// Submitted by registry <hk.tech@hkirc.hk>
hk
com.hk
edu.hk
gov.hk
idv.hk
net.hk
org.hk
\u4E2A\u4EBA.hk
\u500B\u4EBA.hk
\u516C\u53F8.hk
\u653F\u5E9C.hk
\u654E\u80B2.hk
\u6559\u80B2.hk
\u7B87\u4EBA.hk
\u7D44\u7E54.hk
\u7D44\u7EC7.hk
\u7DB2\u7D61.hk
\u7DB2\u7EDC.hk
\u7EC4\u7E54.hk
\u7EC4\u7EC7.hk
\u7F51\u7D61.hk
\u7F51\u7EDC.hk

// hm : https://www.iana.org/domains/root/db/hm.html
hm

// hn : https://www.iana.org/domains/root/db/hn.html
hn
com.hn
edu.hn
gob.hn
mil.hn
net.hn
org.hn

// hr : https://domene.hr/en/portal/faq
hr
com.hr
// From.hr domene : http://from.hr/
from.hr
iz.hr
name.hr

// ht : http://www.nic.ht/info/charte.cfm
ht
adult.ht
art.ht
asso.ht
com.ht
coop.ht
edu.ht
firm.ht
gouv.ht
info.ht
med.ht
net.ht
org.ht
perso.ht
pol.ht
pro.ht
rel.ht
shop.ht

// hu : https://www.iana.org/domains/root/db/hu.html
// Confirmed by registry <pasztor@iszt.hu> 2008-06-12
hu
2000.hu
agrar.hu
bolt.hu
casino.hu
city.hu
co.hu
erotica.hu
erotika.hu
film.hu
forum.hu
games.hu
hotel.hu
info.hu
ingatlan.hu
jogasz.hu
konyvelo.hu
lakas.hu
media.hu
news.hu
org.hu
priv.hu
reklam.hu
sex.hu
shop.hu
sport.hu
suli.hu
szex.hu
tm.hu
tozsde.hu
utazas.hu
video.hu

// id : https://www.iana.org/domains/root/db/id.html
id
ac.id
ai.id
biz.id
co.id
desa.id
go.id
kop.id
mil.id
my.id
net.id
or.id
ponpes.id
sch.id
web.id
// xn--9tfky.id (<bali>.id, Und-Bali)
\u1B29\u1B2E\u1B36.id

// ie : https://www.iana.org/domains/root/db/ie.html
ie
gov.ie

// il : http://www.isoc.org.il/domains/
// see also: https://en.isoc.org.il/il-cctld/registration-rules
// ISOC-IL (operated by .il Registry)
il
ac.il
co.il
gov.il
idf.il
k12.il
muni.il
net.il
org.il
// xn--4dbrk0ce ("Israel", Hebrew) : IL
\u05D9\u05E9\u05E8\u05D0\u05DC
// xn--4dbgdty6c.xn--4dbrk0ce.
\u05D0\u05E7\u05D3\u05DE\u05D9\u05D4.\u05D9\u05E9\u05E8\u05D0\u05DC
// xn--5dbhl8d.xn--4dbrk0ce.
\u05D9\u05E9\u05D5\u05D1.\u05D9\u05E9\u05E8\u05D0\u05DC
// xn--8dbq2a.xn--4dbrk0ce.
\u05E6\u05D4\u05DC.\u05D9\u05E9\u05E8\u05D0\u05DC
// xn--hebda8b.xn--4dbrk0ce.
\u05DE\u05DE\u05E9\u05DC.\u05D9\u05E9\u05E8\u05D0\u05DC

// im : https://www.nic.im/
// Submitted by registry <info@nic.im>
im
ac.im
co.im
ltd.co.im
plc.co.im
com.im
net.im
org.im
tt.im
tv.im

// in : https://www.iana.org/domains/root/db/in.html
// see also: https://registry.in/policies
// Please note, that nic.in is not an official eTLD, but used by most
// government institutions.
// Confirmed by Gaurav Kansal <gaurav.kansal@nic.in> 2025-11-06
// Added aero.in, alumni.in, school.in and ub.in by Gaurav Kansal <gaurav.kansal@nic.in> 2026-06-25
in
5g.in
6g.in
ac.in
aero.in
ai.in
alumni.in
am.in
bank.in
bihar.in
biz.in
business.in
ca.in
cn.in
co.in
com.in
coop.in
cs.in
delhi.in
dr.in
edu.in
er.in
fin.in
firm.in
gen.in
gov.in
gujarat.in
ind.in
info.in
int.in
internet.in
io.in
me.in
mil.in
net.in
nic.in
org.in
pg.in
post.in
pro.in
res.in
school.in
travel.in
tv.in
ub.in
uk.in
up.in
us.in

// info : https://www.iana.org/domains/root/db/info.html
info

// int : https://www.iana.org/domains/root/db/int.html
// Confirmed by registry <iana-questions@icann.org> 2008-06-18
int
eu.int

// io : http://www.nic.io/rules.htm
io
co.io
com.io
edu.io
gov.io
mil.io
net.io
nom.io
org.io

// iq : https://cmc.iq/
iq
com.iq
edu.iq
gov.iq
mil.iq
net.iq
org.iq

// ir : http://www.nic.ir/Terms_and_Conditions_ir,_Appendix_1_Domain_Rules
// Also see http://www.nic.ir/Internationalized_Domain_Names
// Two <iran>.ir entries added at request of <tech-team@nic.ir>, 2010-04-16
ir
ac.ir
co.ir
gov.ir
id.ir
net.ir
org.ir
sch.ir
// xn--mgba3a4f16a.ir (<iran>.ir, Persian YEH)
\u0627\u06CC\u0631\u0627\u0646.ir
// xn--mgba3a4fra.ir (<iran>.ir, Arabic YEH)
\u0627\u064A\u0631\u0627\u0646.ir

// is : http://www.isnic.is/domain/rules.php
// Confirmed by registry <marius@isgate.is> 2024-11-17
is

// it : https://www.nic.it/
it
edu.it
gov.it
// Regions (3.3.1)
// https://www.nic.it/en/manage-your-it/forms-and-docs -> "Assignment and Management of domain names"
abr.it
abruzzo.it
aosta-valley.it
aostavalley.it
bas.it
basilicata.it
cal.it
calabria.it
cam.it
campania.it
emilia-romagna.it
emiliaromagna.it
emr.it
friuli-v-giulia.it
friuli-ve-giulia.it
friuli-vegiulia.it
friuli-venezia-giulia.it
friuli-veneziagiulia.it
friuli-vgiulia.it
friuliv-giulia.it
friulive-giulia.it
friulivegiulia.it
friulivenezia-giulia.it
friuliveneziagiulia.it
friulivgiulia.it
fvg.it
laz.it
lazio.it
lig.it
liguria.it
lom.it
lombardia.it
lombardy.it
lucania.it
mar.it
marche.it
mol.it
molise.it
piedmont.it
piemonte.it
pmn.it
pug.it
puglia.it
sar.it
sardegna.it
sardinia.it
sic.it
sicilia.it
sicily.it
taa.it
tos.it
toscana.it
trentin-sud-tirol.it
trentin-s\xFCd-tirol.it
trentin-sudtirol.it
trentin-s\xFCdtirol.it
trentin-sued-tirol.it
trentin-suedtirol.it
trentino-a-adige.it
trentino-aadige.it
trentino-alto-adige.it
trentino-altoadige.it
trentino-s-tirol.it
trentino-stirol.it
trentino-sud-tirol.it
trentino-s\xFCd-tirol.it
trentino-sudtirol.it
trentino-s\xFCdtirol.it
trentino-sued-tirol.it
trentino-suedtirol.it
trentinoa-adige.it
trentinoaadige.it
trentinoalto-adige.it
trentinoaltoadige.it
trentinos-tirol.it
trentinostirol.it
trentinosud-tirol.it
trentinos\xFCd-tirol.it
trentinos\xFCdtirol.it
trentinosued-tirol.it
trentinosuedtirol.it
trentinsud-tirol.it
trentins\xFCd-tirol.it
trentinsudtirol.it
trentins\xFCdtirol.it
trentinsued-tirol.it
trentinsuedtirol.it
tuscany.it
umb.it
umbria.it
val-d-aosta.it
val-daosta.it
vald-aosta.it
valle-aosta.it
valle-d-aosta.it
valle-daosta.it
valleaosta.it
valled-aosta.it
valledaosta.it
vallee-aoste.it
vall\xE9e-aoste.it
vallee-d-aoste.it
vall\xE9e-d-aoste.it
valleeaoste.it
vall\xE9eaoste.it
valleedaoste.it
vall\xE9edaoste.it
vao.it
vda.it
ven.it
veneto.it
// Provinces (3.3.2)
ag.it
agrigento.it
al.it
alessandria.it
alto-adige.it
altoadige.it
an.it
ancona.it
andria-barletta-trani.it
andria-trani-barletta.it
andriabarlettatrani.it
andriatranibarletta.it
ao.it
aosta.it
aoste.it
ap.it
aq.it
ar.it
arezzo.it
ascoli-piceno.it
ascolipiceno.it
asti.it
at.it
av.it
avellino.it
ba.it
balsan.it
balsan-sudtirol.it
balsan-s\xFCdtirol.it
balsan-suedtirol.it
bari.it
barletta-trani-andria.it
barlettatraniandria.it
belluno.it
benevento.it
bergamo.it
bg.it
bi.it
biella.it
bl.it
bn.it
bo.it
bologna.it
bolzano.it
bolzano-altoadige.it
bozen.it
bozen-sudtirol.it
bozen-s\xFCdtirol.it
bozen-suedtirol.it
br.it
brescia.it
brindisi.it
bs.it
bt.it
bulsan.it
bulsan-sudtirol.it
bulsan-s\xFCdtirol.it
bulsan-suedtirol.it
bz.it
ca.it
cagliari.it
caltanissetta.it
campidano-medio.it
campidanomedio.it
campobasso.it
carbonia-iglesias.it
carboniaiglesias.it
carrara-massa.it
carraramassa.it
caserta.it
catania.it
catanzaro.it
cb.it
ce.it
cesena-forli.it
cesena-forl\xEC.it
cesenaforli.it
cesenaforl\xEC.it
ch.it
chieti.it
ci.it
cl.it
cn.it
co.it
como.it
cosenza.it
cr.it
cremona.it
crotone.it
cs.it
ct.it
cuneo.it
cz.it
dell-ogliastra.it
dellogliastra.it
en.it
enna.it
fc.it
fe.it
fermo.it
ferrara.it
fg.it
fi.it
firenze.it
florence.it
fm.it
foggia.it
forli-cesena.it
forl\xEC-cesena.it
forlicesena.it
forl\xECcesena.it
fr.it
frosinone.it
ge.it
genoa.it
genova.it
go.it
gorizia.it
gr.it
grosseto.it
iglesias-carbonia.it
iglesiascarbonia.it
im.it
imperia.it
is.it
isernia.it
kr.it
la-spezia.it
laquila.it
laspezia.it
latina.it
lc.it
le.it
lecce.it
lecco.it
li.it
livorno.it
lo.it
lodi.it
lt.it
lu.it
lucca.it
macerata.it
mantova.it
massa-carrara.it
massacarrara.it
matera.it
mb.it
mc.it
me.it
medio-campidano.it
mediocampidano.it
messina.it
mi.it
milan.it
milano.it
mn.it
mo.it
modena.it
monza.it
monza-brianza.it
monza-e-della-brianza.it
monzabrianza.it
monzaebrianza.it
monzaedellabrianza.it
ms.it
mt.it
na.it
naples.it
napoli.it
no.it
novara.it
nu.it
nuoro.it
og.it
ogliastra.it
olbia-tempio.it
olbiatempio.it
or.it
oristano.it
ot.it
pa.it
padova.it
padua.it
palermo.it
parma.it
pavia.it
pc.it
pd.it
pe.it
perugia.it
pesaro-urbino.it
pesarourbino.it
pescara.it
pg.it
pi.it
piacenza.it
pisa.it
pistoia.it
pn.it
po.it
pordenone.it
potenza.it
pr.it
prato.it
pt.it
pu.it
pv.it
pz.it
ra.it
ragusa.it
ravenna.it
rc.it
re.it
reggio-calabria.it
reggio-emilia.it
reggiocalabria.it
reggioemilia.it
rg.it
ri.it
rieti.it
rimini.it
rm.it
rn.it
ro.it
roma.it
rome.it
rovigo.it
sa.it
salerno.it
sassari.it
savona.it
si.it
siena.it
siracusa.it
so.it
sondrio.it
sp.it
sr.it
ss.it
su.it
sud-sardegna.it
sudsardegna.it
s\xFCdtirol.it
suedtirol.it
sv.it
ta.it
taranto.it
te.it
tempio-olbia.it
tempioolbia.it
teramo.it
terni.it
tn.it
to.it
torino.it
tp.it
tr.it
trani-andria-barletta.it
trani-barletta-andria.it
traniandriabarletta.it
tranibarlettaandria.it
trapani.it
trentino.it
trento.it
treviso.it
trieste.it
ts.it
turin.it
tv.it
ud.it
udine.it
urbino-pesaro.it
urbinopesaro.it
va.it
varese.it
vb.it
vc.it
ve.it
venezia.it
venice.it
verbania.it
verbano-cusio-ossola.it
vercelli.it
verona.it
vi.it
vibo-valentia.it
vibovalentia.it
vicenza.it
viterbo.it
vr.it
vs.it
vt.it
vv.it

// je : https://www.iana.org/domains/root/db/je.html
// Confirmed by registry <nigel@channelisles.net> 2013-11-28
je
co.je
net.je
org.je

// jm : https://www.iana.org/domains/root/db/jm.html
*.jm

// jo : https://www.dns.jo/JoFamily.aspx
// Confirmed by registry <DNS@modee.gov.jo> 2024-11-17
jo
agri.jo
ai.jo
com.jo
edu.jo
eng.jo
fm.jo
gov.jo
mil.jo
net.jo
org.jo
per.jo
phd.jo
sch.jo
tv.jo

// jobs : https://www.iana.org/domains/root/db/jobs.html
jobs

// jp : https://www.iana.org/domains/root/db/jp.html
// http://jprs.co.jp/en/jpdomain.html
// Confirmed by registry <info@jprs.jp> 2024-11-22
jp
// jp organizational type names
ac.jp
ad.jp
co.jp
ed.jp
go.jp
gr.jp
lg.jp
ne.jp
or.jp
// jp prefecture type names
aichi.jp
akita.jp
aomori.jp
chiba.jp
ehime.jp
fukui.jp
fukuoka.jp
fukushima.jp
gifu.jp
gunma.jp
hiroshima.jp
hokkaido.jp
hyogo.jp
ibaraki.jp
ishikawa.jp
iwate.jp
kagawa.jp
kagoshima.jp
kanagawa.jp
kochi.jp
kumamoto.jp
kyoto.jp
mie.jp
miyagi.jp
miyazaki.jp
nagano.jp
nagasaki.jp
nara.jp
niigata.jp
oita.jp
okayama.jp
okinawa.jp
osaka.jp
saga.jp
saitama.jp
shiga.jp
shimane.jp
shizuoka.jp
tochigi.jp
tokushima.jp
tokyo.jp
tottori.jp
toyama.jp
wakayama.jp
yamagata.jp
yamaguchi.jp
yamanashi.jp
\u4E09\u91CD.jp
\u4EAC\u90FD.jp
\u4F50\u8CC0.jp
\u5175\u5EAB.jp
\u5317\u6D77\u9053.jp
\u5343\u8449.jp
\u548C\u6B4C\u5C71.jp
\u57FC\u7389.jp
\u5927\u5206.jp
\u5927\u962A.jp
\u5948\u826F.jp
\u5BAE\u57CE.jp
\u5BAE\u5D0E.jp
\u5BCC\u5C71.jp
\u5C71\u53E3.jp
\u5C71\u5F62.jp
\u5C71\u68A8.jp
\u5C90\u961C.jp
\u5CA1\u5C71.jp
\u5CA9\u624B.jp
\u5CF6\u6839.jp
\u5E83\u5CF6.jp
\u5FB3\u5CF6.jp
\u611B\u5A9B.jp
\u611B\u77E5.jp
\u65B0\u6F5F.jp
\u6771\u4EAC.jp
\u6803\u6728.jp
\u6C96\u7E04.jp
\u6ECB\u8CC0.jp
\u718A\u672C.jp
\u77F3\u5DDD.jp
\u795E\u5948\u5DDD.jp
\u798F\u4E95.jp
\u798F\u5CA1.jp
\u798F\u5CF6.jp
\u79CB\u7530.jp
\u7FA4\u99AC.jp
\u8328\u57CE.jp
\u9577\u5D0E.jp
\u9577\u91CE.jp
\u9752\u68EE.jp
\u9759\u5CA1.jp
\u9999\u5DDD.jp
\u9AD8\u77E5.jp
\u9CE5\u53D6.jp
\u9E7F\u5150\u5CF6.jp
// jp geographic type names
// http://jprs.jp/doc/rule/saisoku-1.html
// 2024-11-22: JPRS confirmed that jp geographic type names no longer accept new registrations.
// Once all existing registrations expire (marking full discontinuation), these suffixes
// will be removed from the PSL.
*.kawasaki.jp
!city.kawasaki.jp
*.kitakyushu.jp
!city.kitakyushu.jp
*.kobe.jp
!city.kobe.jp
*.nagoya.jp
!city.nagoya.jp
*.sapporo.jp
!city.sapporo.jp
*.sendai.jp
!city.sendai.jp
*.yokohama.jp
!city.yokohama.jp
// 4th level registration
aisai.aichi.jp
ama.aichi.jp
anjo.aichi.jp
asuke.aichi.jp
chiryu.aichi.jp
chita.aichi.jp
fuso.aichi.jp
gamagori.aichi.jp
handa.aichi.jp
hazu.aichi.jp
hekinan.aichi.jp
higashiura.aichi.jp
ichinomiya.aichi.jp
inazawa.aichi.jp
inuyama.aichi.jp
isshiki.aichi.jp
iwakura.aichi.jp
kanie.aichi.jp
kariya.aichi.jp
kasugai.aichi.jp
kira.aichi.jp
kiyosu.aichi.jp
komaki.aichi.jp
konan.aichi.jp
kota.aichi.jp
mihama.aichi.jp
miyoshi.aichi.jp
nishio.aichi.jp
nisshin.aichi.jp
obu.aichi.jp
oguchi.aichi.jp
oharu.aichi.jp
okazaki.aichi.jp
owariasahi.aichi.jp
seto.aichi.jp
shikatsu.aichi.jp
shinshiro.aichi.jp
shitara.aichi.jp
tahara.aichi.jp
takahama.aichi.jp
tobishima.aichi.jp
toei.aichi.jp
togo.aichi.jp
tokai.aichi.jp
tokoname.aichi.jp
toyoake.aichi.jp
toyohashi.aichi.jp
toyokawa.aichi.jp
toyone.aichi.jp
toyota.aichi.jp
tsushima.aichi.jp
yatomi.aichi.jp
akita.akita.jp
daisen.akita.jp
fujisato.akita.jp
gojome.akita.jp
hachirogata.akita.jp
happou.akita.jp
higashinaruse.akita.jp
honjo.akita.jp
honjyo.akita.jp
ikawa.akita.jp
kamikoani.akita.jp
kamioka.akita.jp
katagami.akita.jp
kazuno.akita.jp
kitaakita.akita.jp
kosaka.akita.jp
kyowa.akita.jp
misato.akita.jp
mitane.akita.jp
moriyoshi.akita.jp
nikaho.akita.jp
noshiro.akita.jp
odate.akita.jp
oga.akita.jp
ogata.akita.jp
semboku.akita.jp
yokote.akita.jp
yurihonjo.akita.jp
aomori.aomori.jp
gonohe.aomori.jp
hachinohe.aomori.jp
hashikami.aomori.jp
hiranai.aomori.jp
hirosaki.aomori.jp
itayanagi.aomori.jp
kuroishi.aomori.jp
misawa.aomori.jp
mutsu.aomori.jp
nakadomari.aomori.jp
noheji.aomori.jp
oirase.aomori.jp
owani.aomori.jp
rokunohe.aomori.jp
sannohe.aomori.jp
shichinohe.aomori.jp
shingo.aomori.jp
takko.aomori.jp
towada.aomori.jp
tsugaru.aomori.jp
tsuruta.aomori.jp
abiko.chiba.jp
asahi.chiba.jp
chonan.chiba.jp
chosei.chiba.jp
choshi.chiba.jp
chuo.chiba.jp
funabashi.chiba.jp
futtsu.chiba.jp
hanamigawa.chiba.jp
ichihara.chiba.jp
ichikawa.chiba.jp
ichinomiya.chiba.jp
inzai.chiba.jp
isumi.chiba.jp
kamagaya.chiba.jp
kamogawa.chiba.jp
kashiwa.chiba.jp
katori.chiba.jp
katsuura.chiba.jp
kimitsu.chiba.jp
kisarazu.chiba.jp
kozaki.chiba.jp
kujukuri.chiba.jp
kyonan.chiba.jp
matsudo.chiba.jp
midori.chiba.jp
mihama.chiba.jp
minamiboso.chiba.jp
mobara.chiba.jp
mutsuzawa.chiba.jp
nagara.chiba.jp
nagareyama.chiba.jp
narashino.chiba.jp
narita.chiba.jp
noda.chiba.jp
oamishirasato.chiba.jp
omigawa.chiba.jp
onjuku.chiba.jp
otaki.chiba.jp
sakae.chiba.jp
sakura.chiba.jp
shimofusa.chiba.jp
shirako.chiba.jp
shiroi.chiba.jp
shisui.chiba.jp
sodegaura.chiba.jp
sosa.chiba.jp
tako.chiba.jp
tateyama.chiba.jp
togane.chiba.jp
tohnosho.chiba.jp
tomisato.chiba.jp
urayasu.chiba.jp
yachimata.chiba.jp
yachiyo.chiba.jp
yokaichiba.chiba.jp
yokoshibahikari.chiba.jp
yotsukaido.chiba.jp
ainan.ehime.jp
honai.ehime.jp
ikata.ehime.jp
imabari.ehime.jp
iyo.ehime.jp
kamijima.ehime.jp
kihoku.ehime.jp
kumakogen.ehime.jp
masaki.ehime.jp
matsuno.ehime.jp
matsuyama.ehime.jp
namikata.ehime.jp
niihama.ehime.jp
ozu.ehime.jp
saijo.ehime.jp
seiyo.ehime.jp
shikokuchuo.ehime.jp
tobe.ehime.jp
toon.ehime.jp
uchiko.ehime.jp
uwajima.ehime.jp
yawatahama.ehime.jp
echizen.fukui.jp
eiheiji.fukui.jp
fukui.fukui.jp
ikeda.fukui.jp
katsuyama.fukui.jp
mihama.fukui.jp
minamiechizen.fukui.jp
obama.fukui.jp
ohi.fukui.jp
ono.fukui.jp
sabae.fukui.jp
sakai.fukui.jp
takahama.fukui.jp
tsuruga.fukui.jp
wakasa.fukui.jp
ashiya.fukuoka.jp
buzen.fukuoka.jp
chikugo.fukuoka.jp
chikuho.fukuoka.jp
chikujo.fukuoka.jp
chikushino.fukuoka.jp
chikuzen.fukuoka.jp
chuo.fukuoka.jp
dazaifu.fukuoka.jp
fukuchi.fukuoka.jp
hakata.fukuoka.jp
higashi.fukuoka.jp
hirokawa.fukuoka.jp
hisayama.fukuoka.jp
iizuka.fukuoka.jp
inatsuki.fukuoka.jp
kaho.fukuoka.jp
kasuga.fukuoka.jp
kasuya.fukuoka.jp
kawara.fukuoka.jp
keisen.fukuoka.jp
koga.fukuoka.jp
kurate.fukuoka.jp
kurogi.fukuoka.jp
kurume.fukuoka.jp
minami.fukuoka.jp
miyako.fukuoka.jp
miyama.fukuoka.jp
miyawaka.fukuoka.jp
mizumaki.fukuoka.jp
munakata.fukuoka.jp
nakagawa.fukuoka.jp
nakama.fukuoka.jp
nishi.fukuoka.jp
nogata.fukuoka.jp
ogori.fukuoka.jp
okagaki.fukuoka.jp
okawa.fukuoka.jp
oki.fukuoka.jp
omuta.fukuoka.jp
onga.fukuoka.jp
onojo.fukuoka.jp
oto.fukuoka.jp
saigawa.fukuoka.jp
sasaguri.fukuoka.jp
shingu.fukuoka.jp
shinyoshitomi.fukuoka.jp
shonai.fukuoka.jp
soeda.fukuoka.jp
sue.fukuoka.jp
tachiarai.fukuoka.jp
tagawa.fukuoka.jp
takata.fukuoka.jp
toho.fukuoka.jp
toyotsu.fukuoka.jp
tsuiki.fukuoka.jp
ukiha.fukuoka.jp
umi.fukuoka.jp
usui.fukuoka.jp
yamada.fukuoka.jp
yame.fukuoka.jp
yanagawa.fukuoka.jp
yukuhashi.fukuoka.jp
aizubange.fukushima.jp
aizumisato.fukushima.jp
aizuwakamatsu.fukushima.jp
asakawa.fukushima.jp
bandai.fukushima.jp
date.fukushima.jp
fukushima.fukushima.jp
furudono.fukushima.jp
futaba.fukushima.jp
hanawa.fukushima.jp
higashi.fukushima.jp
hirata.fukushima.jp
hirono.fukushima.jp
iitate.fukushima.jp
inawashiro.fukushima.jp
ishikawa.fukushima.jp
iwaki.fukushima.jp
izumizaki.fukushima.jp
kagamiishi.fukushima.jp
kaneyama.fukushima.jp
kawamata.fukushima.jp
kitakata.fukushima.jp
kitashiobara.fukushima.jp
koori.fukushima.jp
koriyama.fukushima.jp
kunimi.fukushima.jp
miharu.fukushima.jp
mishima.fukushima.jp
namie.fukushima.jp
nango.fukushima.jp
nishiaizu.fukushima.jp
nishigo.fukushima.jp
okuma.fukushima.jp
omotego.fukushima.jp
ono.fukushima.jp
otama.fukushima.jp
samegawa.fukushima.jp
shimogo.fukushima.jp
shirakawa.fukushima.jp
showa.fukushima.jp
soma.fukushima.jp
sukagawa.fukushima.jp
taishin.fukushima.jp
tamakawa.fukushima.jp
tanagura.fukushima.jp
tenei.fukushima.jp
yabuki.fukushima.jp
yamato.fukushima.jp
yamatsuri.fukushima.jp
yanaizu.fukushima.jp
yugawa.fukushima.jp
anpachi.gifu.jp
ena.gifu.jp
gifu.gifu.jp
ginan.gifu.jp
godo.gifu.jp
gujo.gifu.jp
hashima.gifu.jp
hichiso.gifu.jp
hida.gifu.jp
higashishirakawa.gifu.jp
ibigawa.gifu.jp
ikeda.gifu.jp
kakamigahara.gifu.jp
kani.gifu.jp
kasahara.gifu.jp
kasamatsu.gifu.jp
kawaue.gifu.jp
kitagata.gifu.jp
mino.gifu.jp
minokamo.gifu.jp
mitake.gifu.jp
mizunami.gifu.jp
motosu.gifu.jp
nakatsugawa.gifu.jp
ogaki.gifu.jp
sakahogi.gifu.jp
seki.gifu.jp
sekigahara.gifu.jp
shirakawa.gifu.jp
tajimi.gifu.jp
takayama.gifu.jp
tarui.gifu.jp
toki.gifu.jp
tomika.gifu.jp
wanouchi.gifu.jp
yamagata.gifu.jp
yaotsu.gifu.jp
yoro.gifu.jp
annaka.gunma.jp
chiyoda.gunma.jp
fujioka.gunma.jp
higashiagatsuma.gunma.jp
isesaki.gunma.jp
itakura.gunma.jp
kanna.gunma.jp
kanra.gunma.jp
katashina.gunma.jp
kawaba.gunma.jp
kiryu.gunma.jp
kusatsu.gunma.jp
maebashi.gunma.jp
meiwa.gunma.jp
midori.gunma.jp
minakami.gunma.jp
naganohara.gunma.jp
nakanojo.gunma.jp
nanmoku.gunma.jp
numata.gunma.jp
oizumi.gunma.jp
ora.gunma.jp
ota.gunma.jp
shibukawa.gunma.jp
shimonita.gunma.jp
shinto.gunma.jp
showa.gunma.jp
takasaki.gunma.jp
takayama.gunma.jp
tamamura.gunma.jp
tatebayashi.gunma.jp
tomioka.gunma.jp
tsukiyono.gunma.jp
tsumagoi.gunma.jp
ueno.gunma.jp
yoshioka.gunma.jp
asaminami.hiroshima.jp
daiwa.hiroshima.jp
etajima.hiroshima.jp
fuchu.hiroshima.jp
fukuyama.hiroshima.jp
hatsukaichi.hiroshima.jp
higashihiroshima.hiroshima.jp
hongo.hiroshima.jp
jinsekikogen.hiroshima.jp
kaita.hiroshima.jp
kui.hiroshima.jp
kumano.hiroshima.jp
kure.hiroshima.jp
mihara.hiroshima.jp
miyoshi.hiroshima.jp
naka.hiroshima.jp
onomichi.hiroshima.jp
osakikamijima.hiroshima.jp
otake.hiroshima.jp
saka.hiroshima.jp
sera.hiroshima.jp
seranishi.hiroshima.jp
shinichi.hiroshima.jp
shobara.hiroshima.jp
takehara.hiroshima.jp
abashiri.hokkaido.jp
abira.hokkaido.jp
aibetsu.hokkaido.jp
akabira.hokkaido.jp
akkeshi.hokkaido.jp
asahikawa.hokkaido.jp
ashibetsu.hokkaido.jp
ashoro.hokkaido.jp
assabu.hokkaido.jp
atsuma.hokkaido.jp
bibai.hokkaido.jp
biei.hokkaido.jp
bifuka.hokkaido.jp
bihoro.hokkaido.jp
biratori.hokkaido.jp
chippubetsu.hokkaido.jp
chitose.hokkaido.jp
date.hokkaido.jp
ebetsu.hokkaido.jp
embetsu.hokkaido.jp
eniwa.hokkaido.jp
erimo.hokkaido.jp
esan.hokkaido.jp
esashi.hokkaido.jp
fukagawa.hokkaido.jp
fukushima.hokkaido.jp
furano.hokkaido.jp
furubira.hokkaido.jp
haboro.hokkaido.jp
hakodate.hokkaido.jp
hamatonbetsu.hokkaido.jp
hidaka.hokkaido.jp
higashikagura.hokkaido.jp
higashikawa.hokkaido.jp
hiroo.hokkaido.jp
hokuryu.hokkaido.jp
hokuto.hokkaido.jp
honbetsu.hokkaido.jp
horokanai.hokkaido.jp
horonobe.hokkaido.jp
ikeda.hokkaido.jp
imakane.hokkaido.jp
ishikari.hokkaido.jp
iwamizawa.hokkaido.jp
iwanai.hokkaido.jp
kamifurano.hokkaido.jp
kamikawa.hokkaido.jp
kamishihoro.hokkaido.jp
kamisunagawa.hokkaido.jp
kamoenai.hokkaido.jp
kayabe.hokkaido.jp
kembuchi.hokkaido.jp
kikonai.hokkaido.jp
kimobetsu.hokkaido.jp
kitahiroshima.hokkaido.jp
kitami.hokkaido.jp
kiyosato.hokkaido.jp
koshimizu.hokkaido.jp
kunneppu.hokkaido.jp
kuriyama.hokkaido.jp
kuromatsunai.hokkaido.jp
kushiro.hokkaido.jp
kutchan.hokkaido.jp
kyowa.hokkaido.jp
mashike.hokkaido.jp
matsumae.hokkaido.jp
mikasa.hokkaido.jp
minamifurano.hokkaido.jp
mombetsu.hokkaido.jp
moseushi.hokkaido.jp
mukawa.hokkaido.jp
muroran.hokkaido.jp
naie.hokkaido.jp
nakagawa.hokkaido.jp
nakasatsunai.hokkaido.jp
nakatombetsu.hokkaido.jp
nanae.hokkaido.jp
nanporo.hokkaido.jp
nayoro.hokkaido.jp
nemuro.hokkaido.jp
niikappu.hokkaido.jp
niki.hokkaido.jp
nishiokoppe.hokkaido.jp
noboribetsu.hokkaido.jp
numata.hokkaido.jp
obihiro.hokkaido.jp
obira.hokkaido.jp
oketo.hokkaido.jp
okoppe.hokkaido.jp
otaru.hokkaido.jp
otobe.hokkaido.jp
otofuke.hokkaido.jp
otoineppu.hokkaido.jp
oumu.hokkaido.jp
ozora.hokkaido.jp
pippu.hokkaido.jp
rankoshi.hokkaido.jp
rebun.hokkaido.jp
rikubetsu.hokkaido.jp
rishiri.hokkaido.jp
rishirifuji.hokkaido.jp
saroma.hokkaido.jp
sarufutsu.hokkaido.jp
shakotan.hokkaido.jp
shari.hokkaido.jp
shibecha.hokkaido.jp
shibetsu.hokkaido.jp
shikabe.hokkaido.jp
shikaoi.hokkaido.jp
shimamaki.hokkaido.jp
shimizu.hokkaido.jp
shimokawa.hokkaido.jp
shinshinotsu.hokkaido.jp
shintoku.hokkaido.jp
shiranuka.hokkaido.jp
shiraoi.hokkaido.jp
shiriuchi.hokkaido.jp
sobetsu.hokkaido.jp
sunagawa.hokkaido.jp
taiki.hokkaido.jp
takasu.hokkaido.jp
takikawa.hokkaido.jp
takinoue.hokkaido.jp
teshikaga.hokkaido.jp
tobetsu.hokkaido.jp
tohma.hokkaido.jp
tomakomai.hokkaido.jp
tomari.hokkaido.jp
toya.hokkaido.jp
toyako.hokkaido.jp
toyotomi.hokkaido.jp
toyoura.hokkaido.jp
tsubetsu.hokkaido.jp
tsukigata.hokkaido.jp
urakawa.hokkaido.jp
urausu.hokkaido.jp
uryu.hokkaido.jp
utashinai.hokkaido.jp
wakkanai.hokkaido.jp
wassamu.hokkaido.jp
yakumo.hokkaido.jp
yoichi.hokkaido.jp
aioi.hyogo.jp
akashi.hyogo.jp
ako.hyogo.jp
amagasaki.hyogo.jp
aogaki.hyogo.jp
asago.hyogo.jp
ashiya.hyogo.jp
awaji.hyogo.jp
fukusaki.hyogo.jp
goshiki.hyogo.jp
harima.hyogo.jp
himeji.hyogo.jp
ichikawa.hyogo.jp
inagawa.hyogo.jp
itami.hyogo.jp
kakogawa.hyogo.jp
kamigori.hyogo.jp
kamikawa.hyogo.jp
kasai.hyogo.jp
kasuga.hyogo.jp
kawanishi.hyogo.jp
miki.hyogo.jp
minamiawaji.hyogo.jp
nishinomiya.hyogo.jp
nishiwaki.hyogo.jp
ono.hyogo.jp
sanda.hyogo.jp
sannan.hyogo.jp
sasayama.hyogo.jp
sayo.hyogo.jp
shingu.hyogo.jp
shinonsen.hyogo.jp
shiso.hyogo.jp
sumoto.hyogo.jp
taishi.hyogo.jp
taka.hyogo.jp
takarazuka.hyogo.jp
takasago.hyogo.jp
takino.hyogo.jp
tamba.hyogo.jp
tatsuno.hyogo.jp
toyooka.hyogo.jp
yabu.hyogo.jp
yashiro.hyogo.jp
yoka.hyogo.jp
yokawa.hyogo.jp
ami.ibaraki.jp
asahi.ibaraki.jp
bando.ibaraki.jp
chikusei.ibaraki.jp
daigo.ibaraki.jp
fujishiro.ibaraki.jp
hitachi.ibaraki.jp
hitachinaka.ibaraki.jp
hitachiomiya.ibaraki.jp
hitachiota.ibaraki.jp
ibaraki.ibaraki.jp
ina.ibaraki.jp
inashiki.ibaraki.jp
itako.ibaraki.jp
iwama.ibaraki.jp
joso.ibaraki.jp
kamisu.ibaraki.jp
kasama.ibaraki.jp
kashima.ibaraki.jp
kasumigaura.ibaraki.jp
koga.ibaraki.jp
miho.ibaraki.jp
mito.ibaraki.jp
moriya.ibaraki.jp
naka.ibaraki.jp
namegata.ibaraki.jp
oarai.ibaraki.jp
ogawa.ibaraki.jp
omitama.ibaraki.jp
ryugasaki.ibaraki.jp
sakai.ibaraki.jp
sakuragawa.ibaraki.jp
shimodate.ibaraki.jp
shimotsuma.ibaraki.jp
shirosato.ibaraki.jp
sowa.ibaraki.jp
suifu.ibaraki.jp
takahagi.ibaraki.jp
tamatsukuri.ibaraki.jp
tokai.ibaraki.jp
tomobe.ibaraki.jp
tone.ibaraki.jp
toride.ibaraki.jp
tsuchiura.ibaraki.jp
tsukuba.ibaraki.jp
uchihara.ibaraki.jp
ushiku.ibaraki.jp
yachiyo.ibaraki.jp
yamagata.ibaraki.jp
yawara.ibaraki.jp
yuki.ibaraki.jp
anamizu.ishikawa.jp
hakui.ishikawa.jp
hakusan.ishikawa.jp
kaga.ishikawa.jp
kahoku.ishikawa.jp
kanazawa.ishikawa.jp
kawakita.ishikawa.jp
komatsu.ishikawa.jp
nakanoto.ishikawa.jp
nanao.ishikawa.jp
nomi.ishikawa.jp
nonoichi.ishikawa.jp
noto.ishikawa.jp
shika.ishikawa.jp
suzu.ishikawa.jp
tsubata.ishikawa.jp
tsurugi.ishikawa.jp
uchinada.ishikawa.jp
wajima.ishikawa.jp
fudai.iwate.jp
fujisawa.iwate.jp
hanamaki.iwate.jp
hiraizumi.iwate.jp
hirono.iwate.jp
ichinohe.iwate.jp
ichinoseki.iwate.jp
iwaizumi.iwate.jp
iwate.iwate.jp
joboji.iwate.jp
kamaishi.iwate.jp
kanegasaki.iwate.jp
karumai.iwate.jp
kawai.iwate.jp
kitakami.iwate.jp
kuji.iwate.jp
kunohe.iwate.jp
kuzumaki.iwate.jp
miyako.iwate.jp
mizusawa.iwate.jp
morioka.iwate.jp
ninohe.iwate.jp
noda.iwate.jp
ofunato.iwate.jp
oshu.iwate.jp
otsuchi.iwate.jp
rikuzentakata.iwate.jp
shiwa.iwate.jp
shizukuishi.iwate.jp
sumita.iwate.jp
tanohata.iwate.jp
tono.iwate.jp
yahaba.iwate.jp
yamada.iwate.jp
ayagawa.kagawa.jp
higashikagawa.kagawa.jp
kanonji.kagawa.jp
kotohira.kagawa.jp
manno.kagawa.jp
marugame.kagawa.jp
mitoyo.kagawa.jp
naoshima.kagawa.jp
sanuki.kagawa.jp
tadotsu.kagawa.jp
takamatsu.kagawa.jp
tonosho.kagawa.jp
uchinomi.kagawa.jp
utazu.kagawa.jp
zentsuji.kagawa.jp
akune.kagoshima.jp
amami.kagoshima.jp
hioki.kagoshima.jp
isa.kagoshima.jp
isen.kagoshima.jp
izumi.kagoshima.jp
kagoshima.kagoshima.jp
kanoya.kagoshima.jp
kawanabe.kagoshima.jp
kinko.kagoshima.jp
kouyama.kagoshima.jp
makurazaki.kagoshima.jp
matsumoto.kagoshima.jp
minamitane.kagoshima.jp
nakatane.kagoshima.jp
nishinoomote.kagoshima.jp
satsumasendai.kagoshima.jp
soo.kagoshima.jp
tarumizu.kagoshima.jp
yusui.kagoshima.jp
aikawa.kanagawa.jp
atsugi.kanagawa.jp
ayase.kanagawa.jp
chigasaki.kanagawa.jp
ebina.kanagawa.jp
fujisawa.kanagawa.jp
hadano.kanagawa.jp
hakone.kanagawa.jp
hiratsuka.kanagawa.jp
isehara.kanagawa.jp
kaisei.kanagawa.jp
kamakura.kanagawa.jp
kiyokawa.kanagawa.jp
matsuda.kanagawa.jp
minamiashigara.kanagawa.jp
miura.kanagawa.jp
nakai.kanagawa.jp
ninomiya.kanagawa.jp
odawara.kanagawa.jp
oi.kanagawa.jp
oiso.kanagawa.jp
sagamihara.kanagawa.jp
samukawa.kanagawa.jp
tsukui.kanagawa.jp
yamakita.kanagawa.jp
yamato.kanagawa.jp
yokosuka.kanagawa.jp
yugawara.kanagawa.jp
zama.kanagawa.jp
zushi.kanagawa.jp
aki.kochi.jp
geisei.kochi.jp
hidaka.kochi.jp
higashitsuno.kochi.jp
ino.kochi.jp
kagami.kochi.jp
kami.kochi.jp
kitagawa.kochi.jp
kochi.kochi.jp
mihara.kochi.jp
motoyama.kochi.jp
muroto.kochi.jp
nahari.kochi.jp
nakamura.kochi.jp
nankoku.kochi.jp
nishitosa.kochi.jp
niyodogawa.kochi.jp
ochi.kochi.jp
okawa.kochi.jp
otoyo.kochi.jp
otsuki.kochi.jp
sakawa.kochi.jp
sukumo.kochi.jp
susaki.kochi.jp
tosa.kochi.jp
tosashimizu.kochi.jp
toyo.kochi.jp
tsuno.kochi.jp
umaji.kochi.jp
yasuda.kochi.jp
yusuhara.kochi.jp
amakusa.kumamoto.jp
arao.kumamoto.jp
aso.kumamoto.jp
choyo.kumamoto.jp
gyokuto.kumamoto.jp
kamiamakusa.kumamoto.jp
kikuchi.kumamoto.jp
kumamoto.kumamoto.jp
mashiki.kumamoto.jp
mifune.kumamoto.jp
minamata.kumamoto.jp
minamioguni.kumamoto.jp
nagasu.kumamoto.jp
nishihara.kumamoto.jp
oguni.kumamoto.jp
ozu.kumamoto.jp
sumoto.kumamoto.jp
takamori.kumamoto.jp
uki.kumamoto.jp
uto.kumamoto.jp
yamaga.kumamoto.jp
yamato.kumamoto.jp
yatsushiro.kumamoto.jp
ayabe.kyoto.jp
fukuchiyama.kyoto.jp
higashiyama.kyoto.jp
ide.kyoto.jp
ine.kyoto.jp
joyo.kyoto.jp
kameoka.kyoto.jp
kamo.kyoto.jp
kita.kyoto.jp
kizu.kyoto.jp
kumiyama.kyoto.jp
kyotamba.kyoto.jp
kyotanabe.kyoto.jp
kyotango.kyoto.jp
maizuru.kyoto.jp
minami.kyoto.jp
minamiyamashiro.kyoto.jp
miyazu.kyoto.jp
muko.kyoto.jp
nagaokakyo.kyoto.jp
nakagyo.kyoto.jp
nantan.kyoto.jp
oyamazaki.kyoto.jp
sakyo.kyoto.jp
seika.kyoto.jp
tanabe.kyoto.jp
uji.kyoto.jp
ujitawara.kyoto.jp
wazuka.kyoto.jp
yamashina.kyoto.jp
yawata.kyoto.jp
asahi.mie.jp
inabe.mie.jp
ise.mie.jp
kameyama.mie.jp
kawagoe.mie.jp
kiho.mie.jp
kisosaki.mie.jp
kiwa.mie.jp
komono.mie.jp
kumano.mie.jp
kuwana.mie.jp
matsusaka.mie.jp
meiwa.mie.jp
mihama.mie.jp
minamiise.mie.jp
misugi.mie.jp
miyama.mie.jp
nabari.mie.jp
shima.mie.jp
suzuka.mie.jp
tado.mie.jp
taiki.mie.jp
taki.mie.jp
tamaki.mie.jp
toba.mie.jp
tsu.mie.jp
udono.mie.jp
ureshino.mie.jp
watarai.mie.jp
yokkaichi.mie.jp
furukawa.miyagi.jp
higashimatsushima.miyagi.jp
ishinomaki.miyagi.jp
iwanuma.miyagi.jp
kakuda.miyagi.jp
kami.miyagi.jp
kawasaki.miyagi.jp
marumori.miyagi.jp
matsushima.miyagi.jp
minamisanriku.miyagi.jp
misato.miyagi.jp
murata.miyagi.jp
natori.miyagi.jp
ogawara.miyagi.jp
ohira.miyagi.jp
onagawa.miyagi.jp
osaki.miyagi.jp
rifu.miyagi.jp
semine.miyagi.jp
shibata.miyagi.jp
shichikashuku.miyagi.jp
shikama.miyagi.jp
shiogama.miyagi.jp
shiroishi.miyagi.jp
tagajo.miyagi.jp
taiwa.miyagi.jp
tome.miyagi.jp
tomiya.miyagi.jp
wakuya.miyagi.jp
watari.miyagi.jp
yamamoto.miyagi.jp
zao.miyagi.jp
aya.miyazaki.jp
ebino.miyazaki.jp
gokase.miyazaki.jp
hyuga.miyazaki.jp
kadogawa.miyazaki.jp
kawaminami.miyazaki.jp
kijo.miyazaki.jp
kitagawa.miyazaki.jp
kitakata.miyazaki.jp
kitaura.miyazaki.jp
kobayashi.miyazaki.jp
kunitomi.miyazaki.jp
kushima.miyazaki.jp
mimata.miyazaki.jp
miyakonojo.miyazaki.jp
miyazaki.miyazaki.jp
morotsuka.miyazaki.jp
nichinan.miyazaki.jp
nishimera.miyazaki.jp
nobeoka.miyazaki.jp
saito.miyazaki.jp
shiiba.miyazaki.jp
shintomi.miyazaki.jp
takaharu.miyazaki.jp
takanabe.miyazaki.jp
takazaki.miyazaki.jp
tsuno.miyazaki.jp
achi.nagano.jp
agematsu.nagano.jp
anan.nagano.jp
aoki.nagano.jp
asahi.nagano.jp
azumino.nagano.jp
chikuhoku.nagano.jp
chikuma.nagano.jp
chino.nagano.jp
fujimi.nagano.jp
hakuba.nagano.jp
hara.nagano.jp
hiraya.nagano.jp
iida.nagano.jp
iijima.nagano.jp
iiyama.nagano.jp
iizuna.nagano.jp
ikeda.nagano.jp
ikusaka.nagano.jp
ina.nagano.jp
karuizawa.nagano.jp
kawakami.nagano.jp
kiso.nagano.jp
kisofukushima.nagano.jp
kitaaiki.nagano.jp
komagane.nagano.jp
komoro.nagano.jp
matsukawa.nagano.jp
matsumoto.nagano.jp
miasa.nagano.jp
minamiaiki.nagano.jp
minamimaki.nagano.jp
minamiminowa.nagano.jp
minowa.nagano.jp
miyada.nagano.jp
miyota.nagano.jp
mochizuki.nagano.jp
nagano.nagano.jp
nagawa.nagano.jp
nagiso.nagano.jp
nakagawa.nagano.jp
nakano.nagano.jp
nozawaonsen.nagano.jp
obuse.nagano.jp
ogawa.nagano.jp
okaya.nagano.jp
omachi.nagano.jp
omi.nagano.jp
ookuwa.nagano.jp
ooshika.nagano.jp
otaki.nagano.jp
otari.nagano.jp
sakae.nagano.jp
sakaki.nagano.jp
saku.nagano.jp
sakuho.nagano.jp
shimosuwa.nagano.jp
shinanomachi.nagano.jp
shiojiri.nagano.jp
suwa.nagano.jp
suzaka.nagano.jp
takagi.nagano.jp
takamori.nagano.jp
takayama.nagano.jp
tateshina.nagano.jp
tatsuno.nagano.jp
togakushi.nagano.jp
togura.nagano.jp
tomi.nagano.jp
ueda.nagano.jp
wada.nagano.jp
yamagata.nagano.jp
yamanouchi.nagano.jp
yasaka.nagano.jp
yasuoka.nagano.jp
chijiwa.nagasaki.jp
futsu.nagasaki.jp
goto.nagasaki.jp
hasami.nagasaki.jp
hirado.nagasaki.jp
iki.nagasaki.jp
isahaya.nagasaki.jp
kawatana.nagasaki.jp
kuchinotsu.nagasaki.jp
matsuura.nagasaki.jp
nagasaki.nagasaki.jp
obama.nagasaki.jp
omura.nagasaki.jp
oseto.nagasaki.jp
saikai.nagasaki.jp
sasebo.nagasaki.jp
seihi.nagasaki.jp
shimabara.nagasaki.jp
shinkamigoto.nagasaki.jp
togitsu.nagasaki.jp
tsushima.nagasaki.jp
unzen.nagasaki.jp
ando.nara.jp
gose.nara.jp
heguri.nara.jp
higashiyoshino.nara.jp
ikaruga.nara.jp
ikoma.nara.jp
kamikitayama.nara.jp
kanmaki.nara.jp
kashiba.nara.jp
kashihara.nara.jp
katsuragi.nara.jp
kawai.nara.jp
kawakami.nara.jp
kawanishi.nara.jp
koryo.nara.jp
kurotaki.nara.jp
mitsue.nara.jp
miyake.nara.jp
nara.nara.jp
nosegawa.nara.jp
oji.nara.jp
ouda.nara.jp
oyodo.nara.jp
sakurai.nara.jp
sango.nara.jp
shimoichi.nara.jp
shimokitayama.nara.jp
shinjo.nara.jp
soni.nara.jp
takatori.nara.jp
tawaramoto.nara.jp
tenkawa.nara.jp
tenri.nara.jp
uda.nara.jp
yamatokoriyama.nara.jp
yamatotakada.nara.jp
yamazoe.nara.jp
yoshino.nara.jp
aga.niigata.jp
agano.niigata.jp
gosen.niigata.jp
itoigawa.niigata.jp
izumozaki.niigata.jp
joetsu.niigata.jp
kamo.niigata.jp
kariwa.niigata.jp
kashiwazaki.niigata.jp
minamiuonuma.niigata.jp
mitsuke.niigata.jp
muika.niigata.jp
murakami.niigata.jp
myoko.niigata.jp
nagaoka.niigata.jp
niigata.niigata.jp
ojiya.niigata.jp
omi.niigata.jp
sado.niigata.jp
sanjo.niigata.jp
seiro.niigata.jp
seirou.niigata.jp
sekikawa.niigata.jp
shibata.niigata.jp
tagami.niigata.jp
tainai.niigata.jp
tochio.niigata.jp
tokamachi.niigata.jp
tsubame.niigata.jp
tsunan.niigata.jp
uonuma.niigata.jp
yahiko.niigata.jp
yoita.niigata.jp
yuzawa.niigata.jp
beppu.oita.jp
bungoono.oita.jp
bungotakada.oita.jp
hasama.oita.jp
hiji.oita.jp
himeshima.oita.jp
hita.oita.jp
kamitsue.oita.jp
kokonoe.oita.jp
kuju.oita.jp
kunisaki.oita.jp
kusu.oita.jp
oita.oita.jp
saiki.oita.jp
taketa.oita.jp
tsukumi.oita.jp
usa.oita.jp
usuki.oita.jp
yufu.oita.jp
akaiwa.okayama.jp
asakuchi.okayama.jp
bizen.okayama.jp
hayashima.okayama.jp
ibara.okayama.jp
kagamino.okayama.jp
kasaoka.okayama.jp
kibichuo.okayama.jp
kumenan.okayama.jp
kurashiki.okayama.jp
maniwa.okayama.jp
misaki.okayama.jp
nagi.okayama.jp
niimi.okayama.jp
nishiawakura.okayama.jp
okayama.okayama.jp
satosho.okayama.jp
setouchi.okayama.jp
shinjo.okayama.jp
shoo.okayama.jp
soja.okayama.jp
takahashi.okayama.jp
tamano.okayama.jp
tsuyama.okayama.jp
wake.okayama.jp
yakage.okayama.jp
aguni.okinawa.jp
ginowan.okinawa.jp
ginoza.okinawa.jp
gushikami.okinawa.jp
haebaru.okinawa.jp
higashi.okinawa.jp
hirara.okinawa.jp
iheya.okinawa.jp
ishigaki.okinawa.jp
ishikawa.okinawa.jp
itoman.okinawa.jp
izena.okinawa.jp
kadena.okinawa.jp
kin.okinawa.jp
kitadaito.okinawa.jp
kitanakagusuku.okinawa.jp
kumejima.okinawa.jp
kunigami.okinawa.jp
minamidaito.okinawa.jp
motobu.okinawa.jp
nago.okinawa.jp
naha.okinawa.jp
nakagusuku.okinawa.jp
nakijin.okinawa.jp
nanjo.okinawa.jp
nishihara.okinawa.jp
ogimi.okinawa.jp
okinawa.okinawa.jp
onna.okinawa.jp
shimoji.okinawa.jp
taketomi.okinawa.jp
tarama.okinawa.jp
tokashiki.okinawa.jp
tomigusuku.okinawa.jp
tonaki.okinawa.jp
urasoe.okinawa.jp
uruma.okinawa.jp
yaese.okinawa.jp
yomitan.okinawa.jp
yonabaru.okinawa.jp
yonaguni.okinawa.jp
zamami.okinawa.jp
abeno.osaka.jp
chihayaakasaka.osaka.jp
chuo.osaka.jp
daito.osaka.jp
fujiidera.osaka.jp
habikino.osaka.jp
hannan.osaka.jp
higashiosaka.osaka.jp
higashisumiyoshi.osaka.jp
higashiyodogawa.osaka.jp
hirakata.osaka.jp
ibaraki.osaka.jp
ikeda.osaka.jp
izumi.osaka.jp
izumiotsu.osaka.jp
izumisano.osaka.jp
kadoma.osaka.jp
kaizuka.osaka.jp
kanan.osaka.jp
kashiwara.osaka.jp
katano.osaka.jp
kawachinagano.osaka.jp
kishiwada.osaka.jp
kita.osaka.jp
kumatori.osaka.jp
matsubara.osaka.jp
minato.osaka.jp
minoh.osaka.jp
misaki.osaka.jp
moriguchi.osaka.jp
neyagawa.osaka.jp
nishi.osaka.jp
nose.osaka.jp
osakasayama.osaka.jp
sakai.osaka.jp
sayama.osaka.jp
sennan.osaka.jp
settsu.osaka.jp
shijonawate.osaka.jp
shimamoto.osaka.jp
suita.osaka.jp
tadaoka.osaka.jp
taishi.osaka.jp
tajiri.osaka.jp
takaishi.osaka.jp
takatsuki.osaka.jp
tondabayashi.osaka.jp
toyonaka.osaka.jp
toyono.osaka.jp
yao.osaka.jp
ariake.saga.jp
arita.saga.jp
fukudomi.saga.jp
genkai.saga.jp
hamatama.saga.jp
hizen.saga.jp
imari.saga.jp
kamimine.saga.jp
kanzaki.saga.jp
karatsu.saga.jp
kashima.saga.jp
kitagata.saga.jp
kitahata.saga.jp
kiyama.saga.jp
kouhoku.saga.jp
kyuragi.saga.jp
nishiarita.saga.jp
ogi.saga.jp
omachi.saga.jp
ouchi.saga.jp
saga.saga.jp
shiroishi.saga.jp
taku.saga.jp
tara.saga.jp
tosu.saga.jp
yoshinogari.saga.jp
arakawa.saitama.jp
asaka.saitama.jp
chichibu.saitama.jp
fujimi.saitama.jp
fujimino.saitama.jp
fukaya.saitama.jp
hanno.saitama.jp
hanyu.saitama.jp
hasuda.saitama.jp
hatogaya.saitama.jp
hatoyama.saitama.jp
hidaka.saitama.jp
higashichichibu.saitama.jp
higashimatsuyama.saitama.jp
honjo.saitama.jp
ina.saitama.jp
iruma.saitama.jp
iwatsuki.saitama.jp
kamiizumi.saitama.jp
kamikawa.saitama.jp
kamisato.saitama.jp
kasukabe.saitama.jp
kawagoe.saitama.jp
kawaguchi.saitama.jp
kawajima.saitama.jp
kazo.saitama.jp
kitamoto.saitama.jp
koshigaya.saitama.jp
kounosu.saitama.jp
kuki.saitama.jp
kumagaya.saitama.jp
matsubushi.saitama.jp
minano.saitama.jp
misato.saitama.jp
miyashiro.saitama.jp
miyoshi.saitama.jp
moroyama.saitama.jp
nagatoro.saitama.jp
namegawa.saitama.jp
niiza.saitama.jp
ogano.saitama.jp
ogawa.saitama.jp
ogose.saitama.jp
okegawa.saitama.jp
omiya.saitama.jp
otaki.saitama.jp
ranzan.saitama.jp
ryokami.saitama.jp
saitama.saitama.jp
sakado.saitama.jp
satte.saitama.jp
sayama.saitama.jp
shiki.saitama.jp
shiraoka.saitama.jp
soka.saitama.jp
sugito.saitama.jp
toda.saitama.jp
tokigawa.saitama.jp
tokorozawa.saitama.jp
tsurugashima.saitama.jp
urawa.saitama.jp
warabi.saitama.jp
yashio.saitama.jp
yokoze.saitama.jp
yono.saitama.jp
yorii.saitama.jp
yoshida.saitama.jp
yoshikawa.saitama.jp
yoshimi.saitama.jp
aisho.shiga.jp
gamo.shiga.jp
higashiomi.shiga.jp
hikone.shiga.jp
koka.shiga.jp
konan.shiga.jp
kosei.shiga.jp
koto.shiga.jp
kusatsu.shiga.jp
maibara.shiga.jp
moriyama.shiga.jp
nagahama.shiga.jp
nishiazai.shiga.jp
notogawa.shiga.jp
omihachiman.shiga.jp
otsu.shiga.jp
ritto.shiga.jp
ryuoh.shiga.jp
takashima.shiga.jp
takatsuki.shiga.jp
torahime.shiga.jp
toyosato.shiga.jp
yasu.shiga.jp
akagi.shimane.jp
ama.shimane.jp
gotsu.shimane.jp
hamada.shimane.jp
higashiizumo.shimane.jp
hikawa.shimane.jp
hikimi.shimane.jp
izumo.shimane.jp
kakinoki.shimane.jp
masuda.shimane.jp
matsue.shimane.jp
misato.shimane.jp
nishinoshima.shimane.jp
ohda.shimane.jp
okinoshima.shimane.jp
okuizumo.shimane.jp
shimane.shimane.jp
tamayu.shimane.jp
tsuwano.shimane.jp
unnan.shimane.jp
yakumo.shimane.jp
yasugi.shimane.jp
yatsuka.shimane.jp
arai.shizuoka.jp
atami.shizuoka.jp
fuji.shizuoka.jp
fujieda.shizuoka.jp
fujikawa.shizuoka.jp
fujinomiya.shizuoka.jp
fukuroi.shizuoka.jp
gotemba.shizuoka.jp
haibara.shizuoka.jp
hamamatsu.shizuoka.jp
higashiizu.shizuoka.jp
ito.shizuoka.jp
iwata.shizuoka.jp
izu.shizuoka.jp
izunokuni.shizuoka.jp
kakegawa.shizuoka.jp
kannami.shizuoka.jp
kawanehon.shizuoka.jp
kawazu.shizuoka.jp
kikugawa.shizuoka.jp
kosai.shizuoka.jp
makinohara.shizuoka.jp
matsuzaki.shizuoka.jp
minamiizu.shizuoka.jp
mishima.shizuoka.jp
morimachi.shizuoka.jp
nishiizu.shizuoka.jp
numazu.shizuoka.jp
omaezaki.shizuoka.jp
shimada.shizuoka.jp
shimizu.shizuoka.jp
shimoda.shizuoka.jp
shizuoka.shizuoka.jp
susono.shizuoka.jp
yaizu.shizuoka.jp
yoshida.shizuoka.jp
ashikaga.tochigi.jp
bato.tochigi.jp
haga.tochigi.jp
ichikai.tochigi.jp
iwafune.tochigi.jp
kaminokawa.tochigi.jp
kanuma.tochigi.jp
karasuyama.tochigi.jp
kuroiso.tochigi.jp
mashiko.tochigi.jp
mibu.tochigi.jp
moka.tochigi.jp
motegi.tochigi.jp
nasu.tochigi.jp
nasushiobara.tochigi.jp
nikko.tochigi.jp
nishikata.tochigi.jp
nogi.tochigi.jp
ohira.tochigi.jp
ohtawara.tochigi.jp
oyama.tochigi.jp
sakura.tochigi.jp
sano.tochigi.jp
shimotsuke.tochigi.jp
shioya.tochigi.jp
takanezawa.tochigi.jp
tochigi.tochigi.jp
tsuga.tochigi.jp
ujiie.tochigi.jp
utsunomiya.tochigi.jp
yaita.tochigi.jp
aizumi.tokushima.jp
anan.tokushima.jp
ichiba.tokushima.jp
itano.tokushima.jp
kainan.tokushima.jp
komatsushima.tokushima.jp
matsushige.tokushima.jp
mima.tokushima.jp
minami.tokushima.jp
miyoshi.tokushima.jp
mugi.tokushima.jp
nakagawa.tokushima.jp
naruto.tokushima.jp
sanagochi.tokushima.jp
shishikui.tokushima.jp
tokushima.tokushima.jp
wajiki.tokushima.jp
adachi.tokyo.jp
akiruno.tokyo.jp
akishima.tokyo.jp
aogashima.tokyo.jp
arakawa.tokyo.jp
bunkyo.tokyo.jp
chiyoda.tokyo.jp
chofu.tokyo.jp
chuo.tokyo.jp
edogawa.tokyo.jp
fuchu.tokyo.jp
fussa.tokyo.jp
hachijo.tokyo.jp
hachioji.tokyo.jp
hamura.tokyo.jp
higashikurume.tokyo.jp
higashimurayama.tokyo.jp
higashiyamato.tokyo.jp
hino.tokyo.jp
hinode.tokyo.jp
hinohara.tokyo.jp
inagi.tokyo.jp
itabashi.tokyo.jp
katsushika.tokyo.jp
kita.tokyo.jp
kiyose.tokyo.jp
kodaira.tokyo.jp
koganei.tokyo.jp
kokubunji.tokyo.jp
komae.tokyo.jp
koto.tokyo.jp
kouzushima.tokyo.jp
kunitachi.tokyo.jp
machida.tokyo.jp
meguro.tokyo.jp
minato.tokyo.jp
mitaka.tokyo.jp
mizuho.tokyo.jp
musashimurayama.tokyo.jp
musashino.tokyo.jp
nakano.tokyo.jp
nerima.tokyo.jp
ogasawara.tokyo.jp
okutama.tokyo.jp
ome.tokyo.jp
oshima.tokyo.jp
ota.tokyo.jp
setagaya.tokyo.jp
shibuya.tokyo.jp
shinagawa.tokyo.jp
shinjuku.tokyo.jp
suginami.tokyo.jp
sumida.tokyo.jp
tachikawa.tokyo.jp
taito.tokyo.jp
tama.tokyo.jp
toshima.tokyo.jp
chizu.tottori.jp
hino.tottori.jp
kawahara.tottori.jp
koge.tottori.jp
kotoura.tottori.jp
misasa.tottori.jp
nanbu.tottori.jp
nichinan.tottori.jp
sakaiminato.tottori.jp
tottori.tottori.jp
wakasa.tottori.jp
yazu.tottori.jp
yonago.tottori.jp
asahi.toyama.jp
fuchu.toyama.jp
fukumitsu.toyama.jp
funahashi.toyama.jp
himi.toyama.jp
imizu.toyama.jp
inami.toyama.jp
johana.toyama.jp
kamiichi.toyama.jp
kurobe.toyama.jp
nakaniikawa.toyama.jp
namerikawa.toyama.jp
nanto.toyama.jp
nyuzen.toyama.jp
oyabe.toyama.jp
taira.toyama.jp
takaoka.toyama.jp
tateyama.toyama.jp
toga.toyama.jp
tonami.toyama.jp
toyama.toyama.jp
unazuki.toyama.jp
uozu.toyama.jp
yamada.toyama.jp
arida.wakayama.jp
aridagawa.wakayama.jp
gobo.wakayama.jp
hashimoto.wakayama.jp
hidaka.wakayama.jp
hirogawa.wakayama.jp
inami.wakayama.jp
iwade.wakayama.jp
kainan.wakayama.jp
kamitonda.wakayama.jp
katsuragi.wakayama.jp
kimino.wakayama.jp
kinokawa.wakayama.jp
kitayama.wakayama.jp
koya.wakayama.jp
koza.wakayama.jp
kozagawa.wakayama.jp
kudoyama.wakayama.jp
kushimoto.wakayama.jp
mihama.wakayama.jp
misato.wakayama.jp
nachikatsuura.wakayama.jp
shingu.wakayama.jp
shirahama.wakayama.jp
taiji.wakayama.jp
tanabe.wakayama.jp
wakayama.wakayama.jp
yuasa.wakayama.jp
yura.wakayama.jp
asahi.yamagata.jp
funagata.yamagata.jp
higashine.yamagata.jp
iide.yamagata.jp
kahoku.yamagata.jp
kaminoyama.yamagata.jp
kaneyama.yamagata.jp
kawanishi.yamagata.jp
mamurogawa.yamagata.jp
mikawa.yamagata.jp
murayama.yamagata.jp
nagai.yamagata.jp
nakayama.yamagata.jp
nanyo.yamagata.jp
nishikawa.yamagata.jp
obanazawa.yamagata.jp
oe.yamagata.jp
oguni.yamagata.jp
ohkura.yamagata.jp
oishida.yamagata.jp
sagae.yamagata.jp
sakata.yamagata.jp
sakegawa.yamagata.jp
shinjo.yamagata.jp
shirataka.yamagata.jp
shonai.yamagata.jp
takahata.yamagata.jp
tendo.yamagata.jp
tozawa.yamagata.jp
tsuruoka.yamagata.jp
yamagata.yamagata.jp
yamanobe.yamagata.jp
yonezawa.yamagata.jp
yuza.yamagata.jp
abu.yamaguchi.jp
hagi.yamaguchi.jp
hikari.yamaguchi.jp
hofu.yamaguchi.jp
iwakuni.yamaguchi.jp
kudamatsu.yamaguchi.jp
mitou.yamaguchi.jp
nagato.yamaguchi.jp
oshima.yamaguchi.jp
shimonoseki.yamaguchi.jp
shunan.yamaguchi.jp
tabuse.yamaguchi.jp
tokuyama.yamaguchi.jp
toyota.yamaguchi.jp
ube.yamaguchi.jp
yuu.yamaguchi.jp
chuo.yamanashi.jp
doshi.yamanashi.jp
fuefuki.yamanashi.jp
fujikawa.yamanashi.jp
fujikawaguchiko.yamanashi.jp
fujiyoshida.yamanashi.jp
hayakawa.yamanashi.jp
hokuto.yamanashi.jp
ichikawamisato.yamanashi.jp
kai.yamanashi.jp
kofu.yamanashi.jp
koshu.yamanashi.jp
kosuge.yamanashi.jp
minami-alps.yamanashi.jp
minobu.yamanashi.jp
nakamichi.yamanashi.jp
nanbu.yamanashi.jp
narusawa.yamanashi.jp
nirasaki.yamanashi.jp
nishikatsura.yamanashi.jp
oshino.yamanashi.jp
otsuki.yamanashi.jp
showa.yamanashi.jp
tabayama.yamanashi.jp
tsuru.yamanashi.jp
uenohara.yamanashi.jp
yamanakako.yamanashi.jp
yamanashi.yamanashi.jp

// ke : http://www.kenic.or.ke/index.php/en/ke-domains/ke-domains
ke
ac.ke
co.ke
go.ke
info.ke
me.ke
mobi.ke
ne.ke
or.ke
sc.ke

// kg : http://www.domain.kg/dmn_n.html
kg
com.kg
edu.kg
gov.kg
mil.kg
net.kg
org.kg

// kh : https://trc.gov.kh
// Submitted by khnic@trc.gov.kh
kh
com.kh
edu.kh
gov.kh
net.kh
org.kh

// ki : https://www.iana.org/domains/root/db/ki.html
ki
biz.ki
com.ki
edu.ki
gov.ki
info.ki
net.ki
org.ki

// km : https://www.domaine.km/
km
ass.km
com.km
edu.km
gov.km
mil.km
nom.km
org.km
prd.km
tm.km
// These are only mentioned as proposed suggestions at domaine.km, but
// https://en.wikipedia.org/wiki/.km says they're available for registration:
asso.km
coop.km
gouv.km
medecin.km
notaires.km
pharmaciens.km
presse.km
veterinaire.km

// kn : https://nic.kn/
kn
edu.kn
gov.kn
net.kn
org.kn

// kp : http://www.star.co.kp/
kp
com.kp
edu.kp
gov.kp
org.kp
rep.kp
tra.kp

// kr : https://www.iana.org/domains/root/db/kr.html
// see also: https://krnic.kisa.or.kr/jsp/infoboard/law/domBylawsReg.jsp
kr
ac.kr
ai.kr
co.kr
es.kr
go.kr
hs.kr
io.kr
it.kr
kg.kr
me.kr
mil.kr
ms.kr
ne.kr
or.kr
pe.kr
re.kr
sc.kr
// kr geographical names
busan.kr
chungbuk.kr
chungnam.kr
daegu.kr
daejeon.kr
gangwon.kr
gwangju.kr
gyeongbuk.kr
gyeonggi.kr
gyeongnam.kr
incheon.kr
jeju.kr
jeonbuk.kr
jeonnam.kr
seoul.kr
ulsan.kr

// kw : https://www.nic.kw/policies/
// Confirmed by registry <nic.tech@citra.gov.kw>
kw
com.kw
edu.kw
emb.kw
gov.kw
ind.kw
net.kw
org.kw

// ky : https://www.ofreg.ky/ict/kydomain-introduction
ky
com.ky
edu.ky
net.ky
org.ky

// kz : https://www.iana.org/domains/root/db/kz.html
// see also: http://www.nic.kz/rules/index.jsp
kz
com.kz
edu.kz
gov.kz
mil.kz
net.kz
org.kz

// la : https://www.iana.org/domains/root/db/la.html
// Submitted by registry <gavin.brown@nic.la>
la
com.la
edu.la
gov.la
info.la
int.la
net.la
org.la
per.la

// lb : https://www.iana.org/domains/root/db/lb.html
// Submitted by registry <randy@psg.com>
lb
com.lb
edu.lb
gov.lb
net.lb
org.lb

// lc : https://www.iana.org/domains/root/db/lc.html
// see also: http://www.nic.lc/rules.htm
lc
co.lc
com.lc
edu.lc
gov.lc
net.lc
org.lc

// li : https://www.iana.org/domains/root/db/li.html
li

// lk : https://www.iana.org/domains/root/db/lk.html
lk
ac.lk
assn.lk
com.lk
edu.lk
gov.lk
grp.lk
hotel.lk
int.lk
ltd.lk
net.lk
ngo.lk
org.lk
sch.lk
soc.lk
web.lk

// lr : http://psg.com/dns/lr/lr.txt
// Submitted by registry <randy@psg.com>
lr
com.lr
edu.lr
gov.lr
net.lr
org.lr

// ls : http://www.nic.ls/
// Confirmed by registry <lsadmin@nic.ls>
ls
ac.ls
biz.ls
co.ls
edu.ls
gov.ls
info.ls
net.ls
org.ls
sc.ls

// lt : https://www.domreg.lt/
lt
gov.lt

// lu : http://www.dns.lu/en/
lu

// lv : https://www.iana.org/domains/root/db/lv.html
lv
asn.lv
com.lv
conf.lv
edu.lv
gov.lv
id.lv
mil.lv
net.lv
org.lv

// ly : http://www.nic.ly/regulations.php
ly
com.ly
edu.ly
gov.ly
id.ly
med.ly
net.ly
org.ly
plc.ly
sch.ly

// ma : http://www.anrt.ma/fr/admin/download/upload/file_fr782.pdf
ma
ac.ma
co.ma
gov.ma
net.ma
org.ma
press.ma

// mc : http://www.nic.mc/
mc
asso.mc
tm.mc

// md : https://www.iana.org/domains/root/db/md.html
md

// me : https://www.iana.org/domains/root/db/me.html
me
ac.me
co.me
edu.me
gov.me
its.me
net.me
org.me
priv.me

// mg : https://nic.mg
mg
co.mg
com.mg
edu.mg
gov.mg
mil.mg
nom.mg
org.mg
prd.mg

// mh : https://www.iana.org/domains/root/db/mh.html
mh

// mil : https://www.iana.org/domains/root/db/mil.html
mil

// mk : https://marnet.mk/ -> "\u041F\u0420\u0410\u0412\u0418\u041B\u041D\u0418\u041A"
mk
com.mk
edu.mk
gov.mk
inf.mk
name.mk
net.mk
org.mk

// ml : https://www.iana.org/domains/root/db/ml.html
// Confirmed by Boubacar NDIAYE <bndiaye@agetic.gouv.ml> 2024-12-31
ml
ac.ml
art.ml
asso.ml
com.ml
edu.ml
gouv.ml
gov.ml
info.ml
inst.ml
net.ml
org.ml
pr.ml
presse.ml

// mm : https://www.iana.org/domains/root/db/mm.html
*.mm

// mn : https://www.iana.org/domains/root/db/mn.html
mn
edu.mn
gov.mn
org.mn

// mo : https://www.monic.mo/
mo
com.mo
edu.mo
gov.mo
net.mo
org.mo

// mobi : https://www.iana.org/domains/root/db/mobi.html
mobi

// mp : http://get.mp/
mp

// mq : https://www.iana.org/domains/root/db/mq.html
mq

// mr : https://www.iana.org/domains/root/db/mr.html
mr
gov.mr

// ms : https://www.iana.org/domains/root/db/ms.html
ms
com.ms
edu.ms
gov.ms
net.ms
org.ms

// mt : https://www.nic.org.mt/go/policy
// Submitted by registry <help@nic.org.mt>
mt
com.mt
edu.mt
net.mt
org.mt

// mu : https://www.iana.org/domains/root/db/mu.html
mu
ac.mu
co.mu
com.mu
gov.mu
net.mu
or.mu
org.mu

// museum : https://welcome.museum/wp-content/uploads/2018/05/20180525-Registration-Policy-MUSEUM-EN_VF-2.pdf https://welcome.museum/buy-your-dot-museum-2/
museum

// mv : https://www.iana.org/domains/root/db/mv.html
// "mv" included because, contra Wikipedia, google.mv exists.
mv
aero.mv
biz.mv
com.mv
coop.mv
edu.mv
gov.mv
info.mv
int.mv
mil.mv
museum.mv
name.mv
net.mv
org.mv
pro.mv

// mw : http://www.registrar.mw/
mw
ac.mw
biz.mw
co.mw
com.mw
coop.mw
edu.mw
gov.mw
int.mw
net.mw
org.mw

// mx : http://www.nic.mx/
// Submitted by registry <farias@nic.mx>
mx
com.mx
edu.mx
gob.mx
net.mx
org.mx

// my : http://www.mynic.my/
// Available strings: https://mynic.my/resources/domains/buying-a-domain/
my
biz.my
com.my
edu.my
gov.my
mil.my
name.my
net.my
org.my

// mz : http://www.uem.mz/
// Submitted by registry <antonio@uem.mz>
mz
ac.mz
adv.mz
co.mz
edu.mz
gov.mz
mil.mz
net.mz
org.mz

// na : http://www.na-nic.com.na/
na
alt.na
co.na
com.na
gov.na
net.na
org.na

// name : http://www.nic.name/
// Regarding 2LDs: https://github.com/publicsuffix/list/issues/2306
name

// nc : http://www.cctld.nc/
nc
asso.nc
nom.nc

// ne : https://www.iana.org/domains/root/db/ne.html
ne

// net : https://www.iana.org/domains/root/db/net.html
net

// nf : https://www.iana.org/domains/root/db/nf.html
nf
arts.nf
com.nf
firm.nf
info.nf
net.nf
other.nf
per.nf
rec.nf
store.nf
web.nf

// ng : https://www.nira.org.ng/
ng
com.ng
edu.ng
gov.ng
i.ng
mil.ng
mobi.ng
name.ng
net.ng
org.ng
sch.ng

// ni : https://www.nic.ni/
ni
ac.ni
biz.ni
co.ni
com.ni
edu.ni
gob.ni
in.ni
info.ni
int.ni
mil.ni
net.ni
nom.ni
org.ni
web.ni

// nl : https://www.sidn.nl/
nl

// no : https://www.norid.no/en/om-domenenavn/regelverk-for-no/
// Norid geographical second level domains : https://www.norid.no/en/om-domenenavn/regelverk-for-no/vedlegg-b/
// Norid category second level domains : https://www.norid.no/en/om-domenenavn/regelverk-for-no/vedlegg-c/
// Norid category second-level domains managed by parties other than Norid : https://www.norid.no/en/om-domenenavn/regelverk-for-no/vedlegg-d/
// RSS feed: https://teknisk.norid.no/en/feed/
no
// Norid category second level domains : https://www.norid.no/en/om-domenenavn/regelverk-for-no/vedlegg-c/
fhs.no
folkebibl.no
fylkesbibl.no
gielda.no
herad.no
idrett.no
kommune.no
museum.no
priv.no
suohkan.no
tjielte.no
uenorge.no
vgs.no
// Norid category second-level domains managed by parties other than Norid : https://www.norid.no/en/om-domenenavn/regelverk-for-no/vedlegg-d/
dep.no
mil.no
stat.no
// Norid geographical second level domains : https://www.norid.no/en/om-domenenavn/regelverk-for-no/vedlegg-b/
// counties
aa.no
ah.no
bu.no
fm.no
hl.no
hm.no
jan-mayen.no
mr.no
nl.no
nt.no
of.no
ol.no
oslo.no
rl.no
sf.no
st.no
svalbard.no
tm.no
tr.no
va.no
vf.no
// primary and lower secondary schools per county
gs.aa.no
gs.ah.no
gs.bu.no
gs.fm.no
gs.hl.no
gs.hm.no
gs.jan-mayen.no
gs.mr.no
gs.nl.no
gs.nt.no
gs.of.no
gs.ol.no
gs.oslo.no
gs.rl.no
gs.sf.no
gs.st.no
gs.svalbard.no
gs.tm.no
gs.tr.no
gs.va.no
gs.vf.no
// cities
akrehamn.no
\xE5krehamn.no
algard.no
\xE5lg\xE5rd.no
arna.no
bronnoysund.no
br\xF8nn\xF8ysund.no
brumunddal.no
bryne.no
drobak.no
dr\xF8bak.no
egersund.no
fetsund.no
floro.no
flor\xF8.no
fredrikstad.no
hokksund.no
honefoss.no
h\xF8nefoss.no
jessheim.no
jorpeland.no
j\xF8rpeland.no
kirkenes.no
kopervik.no
krokstadelva.no
langevag.no
langev\xE5g.no
leirvik.no
mjondalen.no
mj\xF8ndalen.no
mo-i-rana.no
mosjoen.no
mosj\xF8en.no
nesoddtangen.no
orkanger.no
osoyro.no
os\xF8yro.no
raholt.no
r\xE5holt.no
sandnessjoen.no
sandnessj\xF8en.no
skedsmokorset.no
slattum.no
spjelkavik.no
stathelle.no
stavern.no
stjordalshalsen.no
stj\xF8rdalshalsen.no
tananger.no
tranby.no
vossevangen.no
// communities
aarborte.no
aejrie.no
afjord.no
\xE5fjord.no
agdenes.no
nes.akershus.no
aknoluokta.no
\xE1k\u014Boluokta.no
al.no
\xE5l.no
alaheadju.no
\xE1laheadju.no
alesund.no
\xE5lesund.no
alstahaug.no
alta.no
\xE1lt\xE1.no
alvdal.no
amli.no
\xE5mli.no
amot.no
\xE5mot.no
andasuolo.no
andebu.no
andoy.no
and\xF8y.no
ardal.no
\xE5rdal.no
aremark.no
arendal.no
\xE5s.no
aseral.no
\xE5seral.no
asker.no
askim.no
askoy.no
ask\xF8y.no
askvoll.no
asnes.no
\xE5snes.no
audnedal.no
aukra.no
aure.no
aurland.no
aurskog-holand.no
aurskog-h\xF8land.no
austevoll.no
austrheim.no
averoy.no
aver\xF8y.no
badaddja.no
b\xE5d\xE5ddj\xE5.no
b\xE6rum.no
bahcavuotna.no
b\xE1hcavuotna.no
bahccavuotna.no
b\xE1hccavuotna.no
baidar.no
b\xE1id\xE1r.no
bajddar.no
b\xE1jddar.no
balat.no
b\xE1l\xE1t.no
balestrand.no
ballangen.no
balsfjord.no
bamble.no
bardu.no
barum.no
batsfjord.no
b\xE5tsfjord.no
bearalvahki.no
bearalv\xE1hki.no
beardu.no
beiarn.no
berg.no
bergen.no
berlevag.no
berlev\xE5g.no
bievat.no
biev\xE1t.no
bindal.no
birkenes.no
bjerkreim.no
bjugn.no
bodo.no
bod\xF8.no
bokn.no
bomlo.no
b\xF8mlo.no
bremanger.no
bronnoy.no
br\xF8nn\xF8y.no
budejju.no
nes.buskerud.no
bygland.no
bykle.no
cahcesuolo.no
\u010D\xE1hcesuolo.no
davvenjarga.no
davvenj\xE1rga.no
davvesiida.no
deatnu.no
dielddanuorri.no
divtasvuodna.no
divttasvuotna.no
donna.no
d\xF8nna.no
dovre.no
drammen.no
drangedal.no
dyroy.no
dyr\xF8y.no
eid.no
eidfjord.no
eidsberg.no
eidskog.no
eidsvoll.no
eigersund.no
elverum.no
enebakk.no
engerdal.no
etne.no
etnedal.no
evenassi.no
even\xE1\u0161\u0161i.no
evenes.no
evje-og-hornnes.no
farsund.no
fauske.no
fedje.no
fet.no
finnoy.no
finn\xF8y.no
fitjar.no
fjaler.no
fjell.no
fla.no
fl\xE5.no
flakstad.no
flatanger.no
flekkefjord.no
flesberg.no
flora.no
folldal.no
forde.no
f\xF8rde.no
forsand.no
fosnes.no
fr\xE6na.no
frana.no
frogn.no
froland.no
frosta.no
froya.no
fr\xF8ya.no
fuoisku.no
fuossko.no
fusa.no
fyresdal.no
gaivuotna.no
g\xE1ivuotna.no
galsa.no
g\xE1ls\xE1.no
gamvik.no
gangaviika.no
g\xE1\u014Bgaviika.no
gaular.no
gausdal.no
giehtavuoatna.no
gildeskal.no
gildesk\xE5l.no
giske.no
gjemnes.no
gjerdrum.no
gjerstad.no
gjesdal.no
gjovik.no
gj\xF8vik.no
gloppen.no
gol.no
gran.no
grane.no
granvin.no
gratangen.no
grimstad.no
grong.no
grue.no
gulen.no
guovdageaidnu.no
ha.no
h\xE5.no
habmer.no
h\xE1bmer.no
hadsel.no
h\xE6gebostad.no
hagebostad.no
halden.no
halsa.no
hamar.no
hamaroy.no
hamar\xF8y.no
hammarfeasta.no
h\xE1mm\xE1rfeasta.no
hammerfest.no
hapmir.no
h\xE1pmir.no
haram.no
hareid.no
harstad.no
hasvik.no
hattfjelldal.no
haugesund.no
os.hedmark.no
valer.hedmark.no
v\xE5ler.hedmark.no
hemne.no
hemnes.no
hemsedal.no
hitra.no
hjartdal.no
hjelmeland.no
hobol.no
hob\xF8l.no
hof.no
hol.no
hole.no
holmestrand.no
holtalen.no
holt\xE5len.no
os.hordaland.no
hornindal.no
horten.no
hoyanger.no
h\xF8yanger.no
hoylandet.no
h\xF8ylandet.no
hurdal.no
hurum.no
hvaler.no
hyllestad.no
ibestad.no
inderoy.no
inder\xF8y.no
iveland.no
ivgu.no
jevnaker.no
jolster.no
j\xF8lster.no
jondal.no
kafjord.no
k\xE5fjord.no
karasjohka.no
k\xE1r\xE1\u0161johka.no
karasjok.no
karlsoy.no
karls\xF8y.no
karmoy.no
karm\xF8y.no
kautokeino.no
klabu.no
kl\xE6bu.no
klepp.no
kongsberg.no
kongsvinger.no
kraanghke.no
kr\xE5anghke.no
kragero.no
krager\xF8.no
kristiansand.no
kristiansund.no
krodsherad.no
kr\xF8dsherad.no
kv\xE6fjord.no
kv\xE6nangen.no
kvafjord.no
kvalsund.no
kvam.no
kvanangen.no
kvinesdal.no
kvinnherad.no
kviteseid.no
kvitsoy.no
kvits\xF8y.no
laakesvuemie.no
l\xE6rdal.no
lahppi.no
l\xE1hppi.no
lardal.no
larvik.no
lavagis.no
lavangen.no
leangaviika.no
lea\u014Bgaviika.no
lebesby.no
leikanger.no
leirfjord.no
leka.no
leksvik.no
lenvik.no
lerdal.no
lesja.no
levanger.no
lier.no
lierne.no
lillehammer.no
lillesand.no
lindas.no
lind\xE5s.no
lindesnes.no
loabat.no
loab\xE1t.no
lodingen.no
l\xF8dingen.no
lom.no
loppa.no
lorenskog.no
l\xF8renskog.no
loten.no
l\xF8ten.no
lund.no
lunner.no
luroy.no
lur\xF8y.no
luster.no
lyngdal.no
lyngen.no
malatvuopmi.no
m\xE1latvuopmi.no
malselv.no
m\xE5lselv.no
malvik.no
mandal.no
marker.no
marnardal.no
masfjorden.no
masoy.no
m\xE5s\xF8y.no
matta-varjjat.no
m\xE1tta-v\xE1rjjat.no
meland.no
meldal.no
melhus.no
meloy.no
mel\xF8y.no
meraker.no
mer\xE5ker.no
midsund.no
midtre-gauldal.no
moareke.no
mo\xE5reke.no
modalen.no
modum.no
molde.no
heroy.more-og-romsdal.no
sande.more-og-romsdal.no
her\xF8y.m\xF8re-og-romsdal.no
sande.m\xF8re-og-romsdal.no
moskenes.no
moss.no
muosat.no
muos\xE1t.no
naamesjevuemie.no
n\xE5\xE5mesjevuemie.no
n\xE6r\xF8y.no
namdalseid.no
namsos.no
namsskogan.no
nannestad.no
naroy.no
narviika.no
narvik.no
naustdal.no
navuotna.no
n\xE1vuotna.no
nedre-eiker.no
nesna.no
nesodden.no
nesseby.no
nesset.no
nissedal.no
nittedal.no
nord-aurdal.no
nord-fron.no
nord-odal.no
norddal.no
nordkapp.no
bo.nordland.no
b\xF8.nordland.no
heroy.nordland.no
her\xF8y.nordland.no
nordre-land.no
nordreisa.no
nore-og-uvdal.no
notodden.no
notteroy.no
n\xF8tter\xF8y.no
odda.no
oksnes.no
\xF8ksnes.no
omasvuotna.no
oppdal.no
oppegard.no
oppeg\xE5rd.no
orkdal.no
orland.no
\xF8rland.no
orskog.no
\xF8rskog.no
orsta.no
\xF8rsta.no
osen.no
osteroy.no
oster\xF8y.no
valer.ostfold.no
v\xE5ler.\xF8stfold.no
ostre-toten.no
\xF8stre-toten.no
overhalla.no
ovre-eiker.no
\xF8vre-eiker.no
oyer.no
\xF8yer.no
oygarden.no
\xF8ygarden.no
oystre-slidre.no
\xF8ystre-slidre.no
porsanger.no
porsangu.no
pors\xE1\u014Bgu.no
porsgrunn.no
rade.no
r\xE5de.no
radoy.no
rad\xF8y.no
r\xE6lingen.no
rahkkeravju.no
r\xE1hkker\xE1vju.no
raisa.no
r\xE1isa.no
rakkestad.no
ralingen.no
rana.no
randaberg.no
rauma.no
re.no
rendalen.no
rennebu.no
rennesoy.no
rennes\xF8y.no
rindal.no
ringebu.no
ringerike.no
ringsaker.no
risor.no
ris\xF8r.no
rissa.no
roan.no
rodoy.no
r\xF8d\xF8y.no
rollag.no
romsa.no
romskog.no
r\xF8mskog.no
roros.no
r\xF8ros.no
rost.no
r\xF8st.no
royken.no
r\xF8yken.no
royrvik.no
r\xF8yrvik.no
ruovat.no
rygge.no
salangen.no
salat.no
s\xE1lat.no
s\xE1l\xE1t.no
saltdal.no
samnanger.no
sandefjord.no
sandnes.no
sandoy.no
sand\xF8y.no
sarpsborg.no
sauda.no
sauherad.no
sel.no
selbu.no
selje.no
seljord.no
siellak.no
sigdal.no
siljan.no
sirdal.no
skanit.no
sk\xE1nit.no
skanland.no
sk\xE5nland.no
skaun.no
skedsmo.no
ski.no
skien.no
skierva.no
skierv\xE1.no
skiptvet.no
skjak.no
skj\xE5k.no
skjervoy.no
skjerv\xF8y.no
skodje.no
smola.no
sm\xF8la.no
snaase.no
sn\xE5ase.no
snasa.no
sn\xE5sa.no
snillfjord.no
snoasa.no
sogndal.no
sogne.no
s\xF8gne.no
sokndal.no
sola.no
solund.no
somna.no
s\xF8mna.no
sondre-land.no
s\xF8ndre-land.no
songdalen.no
sor-aurdal.no
s\xF8r-aurdal.no
sor-fron.no
s\xF8r-fron.no
sor-odal.no
s\xF8r-odal.no
sor-varanger.no
s\xF8r-varanger.no
sorfold.no
s\xF8rfold.no
sorreisa.no
s\xF8rreisa.no
sortland.no
sorum.no
s\xF8rum.no
spydeberg.no
stange.no
stavanger.no
steigen.no
steinkjer.no
stjordal.no
stj\xF8rdal.no
stokke.no
stor-elvdal.no
stord.no
stordal.no
storfjord.no
strand.no
stranda.no
stryn.no
sula.no
suldal.no
sund.no
sunndal.no
surnadal.no
sveio.no
svelvik.no
sykkylven.no
tana.no
bo.telemark.no
b\xF8.telemark.no
time.no
tingvoll.no
tinn.no
tjeldsund.no
tjome.no
tj\xF8me.no
tokke.no
tolga.no
tonsberg.no
t\xF8nsberg.no
torsken.no
tr\xE6na.no
trana.no
tranoy.no
tran\xF8y.no
troandin.no
trogstad.no
tr\xF8gstad.no
tromsa.no
tromso.no
troms\xF8.no
trondheim.no
trysil.no
tvedestrand.no
tydal.no
tynset.no
tysfjord.no
tysnes.no
tysv\xE6r.no
tysvar.no
ullensaker.no
ullensvang.no
ulstein.no
ulvik.no
unjarga.no
unj\xE1rga.no
utsira.no
vaapste.no
vadso.no
vads\xF8.no
v\xE6r\xF8y.no
vaga.no
v\xE5g\xE5.no
vagan.no
v\xE5gan.no
vagsoy.no
v\xE5gs\xF8y.no
vaksdal.no
valle.no
vang.no
vanylven.no
vardo.no
vard\xF8.no
varggat.no
v\xE1rgg\xE1t.no
varoy.no
vefsn.no
vega.no
vegarshei.no
veg\xE5rshei.no
vennesla.no
verdal.no
verran.no
vestby.no
sande.vestfold.no
vestnes.no
vestre-slidre.no
vestre-toten.no
vestvagoy.no
vestv\xE5g\xF8y.no
vevelstad.no
vik.no
vikna.no
vindafjord.no
voagat.no
volda.no
voss.no

// np : https://www.mos.com.np/
*.np

// nr : http://cenpac.net.nr/dns/index.html
// Submitted by registry <technician@cenpac.net.nr>
nr
biz.nr
com.nr
edu.nr
gov.nr
info.nr
net.nr
org.nr

// nu : https://www.iana.org/domains/root/db/nu.html
nu

// nz : https://www.iana.org/domains/root/db/nz.html
// Submitted by registry <jay@nzrs.net.nz>
nz
ac.nz
co.nz
cri.nz
geek.nz
gen.nz
govt.nz
health.nz
iwi.nz
kiwi.nz
maori.nz
m\u0101ori.nz
mil.nz
net.nz
org.nz
parliament.nz
school.nz

// om : https://www.iana.org/domains/root/db/om.html
om
co.om
com.om
edu.om
gov.om
med.om
museum.om
net.om
org.om
pro.om

// onion : https://tools.ietf.org/html/rfc7686
onion

// org : https://www.iana.org/domains/root/db/org.html
org

// pa : http://www.nic.pa/
// Some additional second level "domains" resolve directly as hostnames, such as
// pannet.pa, so we add a rule for "pa".
pa
abo.pa
ac.pa
com.pa
edu.pa
gob.pa
ing.pa
med.pa
net.pa
nom.pa
org.pa
sld.pa

// pe : https://punto.pe/policy.php
pe
com.pe
edu.pe
gob.pe
mil.pe
net.pe
nom.pe
org.pe

// pf : https://www.iana.org/domains/root/db/pf.html
pf
com.pf
edu.pf
org.pf

// pg : https://www.iana.org/domains/root/db/pg.html
*.pg

// ph : https://www.iana.org/domains/root/db/ph.html
// Submitted by registry <jed@email.com.ph>
ph
com.ph
edu.ph
gov.ph
i.ph
mil.ph
net.ph
ngo.ph
org.ph

// pk : https://www.pknic.net.pk/domain-structure.html
// Contact Email: staff@pknic.net.pk
pk
ac.pk
biz.pk
com.pk
edu.pk
fam.pk
gkp.pk
gob.pk
gog.pk
gok.pk
gop.pk
gos.pk
gov.pk
net.pk
org.pk
web.pk

// pl : https://www.dns.pl/en/
// Confirmed by registry <info@dns.pl> 2024-11-18
pl
com.pl
net.pl
org.pl
// pl functional domains : https://www.dns.pl/en/list_of_functional_domain_names
agro.pl
aid.pl
atm.pl
auto.pl
biz.pl
edu.pl
gmina.pl
gsm.pl
info.pl
mail.pl
media.pl
miasta.pl
mil.pl
nieruchomosci.pl
nom.pl
pc.pl
powiat.pl
priv.pl
realestate.pl
rel.pl
sex.pl
shop.pl
sklep.pl
sos.pl
szkola.pl
targi.pl
tm.pl
tourism.pl
travel.pl
turystyka.pl
// Government domains : https://www.dns.pl/informacje_o_rejestracji_domen_gov_pl
// In accordance with the .gov.pl Domain Name Regulations : https://www.dns.pl/regulamin_gov_pl
gov.pl
ap.gov.pl
griw.gov.pl
ic.gov.pl
is.gov.pl
kmpsp.gov.pl
konsulat.gov.pl
kppsp.gov.pl
kwp.gov.pl
kwpsp.gov.pl
mup.gov.pl
mw.gov.pl
oia.gov.pl
oirm.gov.pl
oke.gov.pl
oow.gov.pl
oschr.gov.pl
oum.gov.pl
pa.gov.pl
pinb.gov.pl
piw.gov.pl
po.gov.pl
pr.gov.pl
psp.gov.pl
psse.gov.pl
pup.gov.pl
rzgw.gov.pl
sa.gov.pl
sdn.gov.pl
sko.gov.pl
so.gov.pl
sr.gov.pl
starostwo.gov.pl
ug.gov.pl
ugim.gov.pl
um.gov.pl
umig.gov.pl
upow.gov.pl
uppo.gov.pl
us.gov.pl
uw.gov.pl
uzs.gov.pl
wif.gov.pl
wiih.gov.pl
winb.gov.pl
wios.gov.pl
witd.gov.pl
wiw.gov.pl
wkz.gov.pl
wsa.gov.pl
wskr.gov.pl
wsse.gov.pl
wuoz.gov.pl
wzmiuw.gov.pl
zp.gov.pl
zpisdn.gov.pl
// pl regional domains : https://www.dns.pl/en/list_of_regional_domain_names
augustow.pl
babia-gora.pl
bedzin.pl
beskidy.pl
bialowieza.pl
bialystok.pl
bielawa.pl
bieszczady.pl
boleslawiec.pl
bydgoszcz.pl
bytom.pl
cieszyn.pl
czeladz.pl
czest.pl
dlugoleka.pl
elblag.pl
elk.pl
glogow.pl
gniezno.pl
gorlice.pl
grajewo.pl
ilawa.pl
jaworzno.pl
jelenia-gora.pl
jgora.pl
kalisz.pl
karpacz.pl
kartuzy.pl
kaszuby.pl
katowice.pl
kazimierz-dolny.pl
kepno.pl
ketrzyn.pl
klodzko.pl
kobierzyce.pl
kolobrzeg.pl
konin.pl
konskowola.pl
kutno.pl
lapy.pl
lebork.pl
legnica.pl
lezajsk.pl
limanowa.pl
lomza.pl
lowicz.pl
lubin.pl
lukow.pl
malbork.pl
malopolska.pl
mazowsze.pl
mazury.pl
mielec.pl
mielno.pl
mragowo.pl
naklo.pl
nowaruda.pl
nysa.pl
olawa.pl
olecko.pl
olkusz.pl
olsztyn.pl
opoczno.pl
opole.pl
ostroda.pl
ostroleka.pl
ostrowiec.pl
ostrowwlkp.pl
pila.pl
pisz.pl
podhale.pl
podlasie.pl
polkowice.pl
pomorskie.pl
pomorze.pl
prochowice.pl
pruszkow.pl
przeworsk.pl
pulawy.pl
radom.pl
rawa-maz.pl
rybnik.pl
rzeszow.pl
sanok.pl
sejny.pl
skoczow.pl
slask.pl
slupsk.pl
sosnowiec.pl
stalowa-wola.pl
starachowice.pl
stargard.pl
suwalki.pl
swidnica.pl
swiebodzin.pl
swinoujscie.pl
szczecin.pl
szczytno.pl
tarnobrzeg.pl
tgory.pl
turek.pl
tychy.pl
ustka.pl
walbrzych.pl
warmia.pl
warszawa.pl
waw.pl
wegrow.pl
wielun.pl
wlocl.pl
wloclawek.pl
wodzislaw.pl
wolomin.pl
wroclaw.pl
zachpomor.pl
zagan.pl
zarow.pl
zgora.pl
zgorzelec.pl

// pm : https://www.afnic.fr/wp-media/uploads/2022/12/afnic-naming-policy-2023-01-01.pdf
pm

// pn : https://www.iana.org/domains/root/db/pn.html
pn
co.pn
edu.pn
gov.pn
net.pn
org.pn

// post : https://www.iana.org/domains/root/db/post.html
post

// pr : https://www.domains.pr/
pr
ac.pr
biz.pr
com.pr
edu.pr
est.pr
gov.pr
info.pr
isla.pr
name.pr
net.pr
org.pr
pro.pr
prof.pr

// pro : http://registry.pro/get-pro
pro
aaa.pro
aca.pro
acct.pro
avocat.pro
bar.pro
cpa.pro
eng.pro
jur.pro
law.pro
med.pro
recht.pro

// ps : https://www.pnina.ps/registration-policy/
ps
com.ps
edu.ps
gov.ps
net.ps
org.ps
plo.ps
sec.ps

// pt : https://www.dns.pt/en/domain/pt-terms-and-conditions-registration-rules/
pt
com.pt
edu.pt
gov.pt
int.pt
net.pt
nome.pt
org.pt
publ.pt

// pw : https://www.iana.org/domains/root/db/pw.html
// Confirmed by registry in private correspondence with @dnsguru 2024-12-09
pw
gov.pw

// py : https://www.iana.org/domains/root/db/py.html
// Submitted by registry
py
com.py
coop.py
edu.py
gov.py
mil.py
net.py
org.py

// qa : http://domains.qa/en/
qa
com.qa
edu.qa
gov.qa
mil.qa
name.qa
net.qa
org.qa
sch.qa

// re : https://www.afnic.fr/wp-media/uploads/2022/12/afnic-naming-policy-2023-01-01.pdf
// Confirmed by registry <support@afnic.fr> 2024-11-18
re
// Closed for registration on 2013-03-15 but domains are still maintained
asso.re
com.re

// ro : http://www.rotld.ro/
ro
arts.ro
com.ro
firm.ro
info.ro
nom.ro
nt.ro
org.ro
rec.ro
store.ro
tm.ro
www.ro

// rs : https://www.rnids.rs/en/domains/national-domains
rs
ac.rs
co.rs
edu.rs
gov.rs
in.rs
org.rs

// ru : https://cctld.ru/files/pdf/docs/en/rules_ru-rf.pdf
// Submitted by George Georgievsky <gug@cctld.ru>
ru

// rw : https://www.iana.org/domains/root/db/rw.html
rw
ac.rw
co.rw
coop.rw
gov.rw
mil.rw
net.rw
org.rw

// sa : http://www.nic.net.sa/
sa
com.sa
edu.sa
gov.sa
med.sa
net.sa
org.sa
pub.sa
sch.sa

// sb : http://www.nic.net.sb/
sb
com.sb
edu.sb
gov.sb
net.sb
org.sb

// sc : https://www.nic.sc/en/policies.html
sc
com.sc
edu.sc
gov.sc
net.sc
org.sc

// sd : https://www.iana.org/domains/root/db/sd.html
// Submitted by registry <admin@isoc.sd>
sd
com.sd
edu.sd
gov.sd
info.sd
med.sd
net.sd
org.sd
tv.sd

// se : https://www.iana.org/domains/root/db/se.html
// https://data.internetstiftelsen.se/barred_domains_list.txt -> Second level domains & Sub-domains
// Confirmed by Registry Services <registry@internetstiftelsen.se> 2024-11-20
se
a.se
ac.se
b.se
bd.se
brand.se
c.se
d.se
e.se
f.se
fh.se
fhsk.se
fhv.se
g.se
h.se
i.se
k.se
komforb.se
kommunalforbund.se
komvux.se
l.se
lanbib.se
m.se
n.se
naturbruksgymn.se
o.se
org.se
p.se
parti.se
pp.se
press.se
r.se
s.se
t.se
tm.se
u.se
w.se
x.se
y.se
z.se

// sg : https://www.sgnic.sg/domain-registration/sg-categories-rules
// Confirmed by registry <dnq@sgnic.sg> 2024-11-19
sg
com.sg
edu.sg
gov.sg
net.sg
org.sg

// sh : http://nic.sh/rules.htm
sh
com.sh
gov.sh
mil.sh
net.sh
org.sh

// si : https://www.iana.org/domains/root/db/si.html
si

// sj : No registrations at this time.
// Submitted by registry <jarle@uninett.no>
sj

// sk : https://sk-nic.sk/
sk
org.sk

// sl : http://www.nic.sl
// Submitted by registry <adam@neoip.com>
sl
com.sl
edu.sl
gov.sl
net.sl
org.sl

// sm : https://www.iana.org/domains/root/db/sm.html
sm

// sn : https://www.iana.org/domains/root/db/sn.html
sn
art.sn
com.sn
edu.sn
gouv.sn
org.sn
univ.sn

// so : https://sonic.so/policies/
so
com.so
edu.so
gov.so
me.so
net.so
org.so

// sr : https://www.iana.org/domains/root/db/sr.html
sr

// ss : https://registry.nic.ss/
// Submitted by registry <technical@nic.ss>
ss
biz.ss
co.ss
com.ss
edu.ss
gov.ss
me.ss
net.ss
org.ss
sch.ss

// st : http://www.nic.st/html/policyrules/
st
co.st
com.st
consulado.st
edu.st
embaixada.st
mil.st
net.st
org.st
principe.st
saotome.st
store.st

// su : https://www.iana.org/domains/root/db/su.html
su

// sv : https://www.iana.org/domains/root/db/sv.html
sv
com.sv
edu.sv
gob.sv
org.sv
red.sv

// sx : https://www.iana.org/domains/root/db/sx.html
// Submitted by registry <jcvignes@openregistry.com>
sx
gov.sx

// sy : https://www.iana.org/domains/root/db/sy.html
sy
com.sy
edu.sy
gov.sy
mil.sy
net.sy
org.sy

// sz : http://www.sispa.org.sz/
sz
ac.sz
co.sz
org.sz

// tc : https://www.iana.org/domains/root/db/tc.html
tc

// td : https://www.iana.org/domains/root/db/td.html
td

// tel : http://www.telnic.org/
tel

// tf : https://www.afnic.fr/wp-media/uploads/2022/12/afnic-naming-policy-2023-01-01.pdf
tf

// tg : http://www.nic.tg/
tg

// th : https://www.iana.org/domains/root/db/th.html
// Submitted by registry <krit@thains.co.th>
th
ac.th
co.th
go.th
in.th
mi.th
net.th
or.th

// tj : http://www.nic.tj/policy.html
tj
biz.tj
co.tj
com.tj
edu.tj
go.tj
gov.tj
int.tj
mil.tj
name.tj
net.tj
nic.tj
org.tj
test.tj
web.tj

// tk : https://www.iana.org/domains/root/db/tk.html
tk

// tl : https://www.iana.org/domains/root/db/tl.html
tl
gov.tl

// tm : https://www.nic.tm/local.html
// Confirmed by registry <admin@nic.TM> 2024-11-19
tm
co.tm
com.tm
edu.tm
gov.tm
mil.tm
net.tm
nom.tm
org.tm

// tn : http://www.registre.tn/fr/
// https://whois.ati.tn/
tn
com.tn
ens.tn
fin.tn
gov.tn
ind.tn
info.tn
intl.tn
mincom.tn
nat.tn
net.tn
org.tn
perso.tn
tourism.tn

// to : https://www.iana.org/domains/root/db/to.html
// Submitted by registry <egullich@colo.to>
to
com.to
edu.to
gov.to
mil.to
net.to
org.to

// tr : https://nic.tr/
// https://nic.tr/forms/eng/policies.pdf
// https://nic.tr/index.php?USRACTN=PRICELST
tr
av.tr
bbs.tr
bel.tr
biz.tr
com.tr
dr.tr
edu.tr
gen.tr
gov.tr
info.tr
k12.tr
kep.tr
mil.tr
name.tr
net.tr
org.tr
pol.tr
tel.tr
tsk.tr
tv.tr
web.tr
// Used by Northern Cyprus
nc.tr
// Used by government agencies of Northern Cyprus
gov.nc.tr

// tt : https://www.nic.tt/
// Confirmed by registry <admin@nic.tt> 2024-11-19
tt
biz.tt
co.tt
com.tt
edu.tt
gov.tt
info.tt
mil.tt
name.tt
net.tt
org.tt
pro.tt

// tv : https://www.iana.org/domains/root/db/tv.html
// Not listing any 2LDs as reserved since none seem to exist in practice,
// Wikipedia notwithstanding.
tv

// tw : https://www.iana.org/domains/root/db/tw.html
// https://twnic.tw/dnservice_catag.php
// Confirmed by registry <dns@twnic.tw> 2024-11-26
tw
club.tw
com.tw
ebiz.tw
edu.tw
game.tw
gov.tw
idv.tw
mil.tw
net.tw
org.tw

// tz : https://karibu.tz/regulations
tz
ac.tz
co.tz
go.tz
hotel.tz
info.tz
me.tz
mil.tz
mobi.tz
ne.tz
or.tz
sc.tz
tv.tz

// ua : https://hostmaster.ua/policy/?ua
// Submitted by registry <dk@cctld.ua>
ua
// ua 2LD
com.ua
edu.ua
gov.ua
in.ua
net.ua
org.ua
// ua geographic names
// https://hostmaster.ua/2ld/
cherkassy.ua
cherkasy.ua
chernigov.ua
chernihiv.ua
chernivtsi.ua
chernovtsy.ua
ck.ua
cn.ua
cr.ua
crimea.ua
cv.ua
dn.ua
dnepropetrovsk.ua
dnipropetrovsk.ua
donetsk.ua
dp.ua
if.ua
ivano-frankivsk.ua
kh.ua
kharkiv.ua
kharkov.ua
kherson.ua
khmelnitskiy.ua
khmelnytskyi.ua
kiev.ua
kirovograd.ua
km.ua
kr.ua
kropyvnytskyi.ua
krym.ua
ks.ua
kv.ua
kyiv.ua
lg.ua
lt.ua
lugansk.ua
luhansk.ua
lutsk.ua
lv.ua
lviv.ua
mk.ua
mykolaiv.ua
nikolaev.ua
od.ua
odesa.ua
odessa.ua
pl.ua
poltava.ua
rivne.ua
rovno.ua
rv.ua
sb.ua
sebastopol.ua
sevastopol.ua
sm.ua
sumy.ua
te.ua
ternopil.ua
uz.ua
uzhgorod.ua
uzhhorod.ua
vinnica.ua
vinnytsia.ua
vn.ua
volyn.ua
yalta.ua
zakarpattia.ua
zaporizhzhe.ua
zaporizhzhia.ua
zhitomir.ua
zhytomyr.ua
zp.ua
zt.ua

// ug : https://www.registry.co.ug/
// https://www.registry.co.ug, https://whois.co.ug
// Confirmed by registry <support@i3c.co.ug> 2025-01-20
ug
ac.ug
co.ug
com.ug
edu.ug
go.ug
gov.ug
mil.ug
ne.ug
or.ug
org.ug
sc.ug
us.ug

// uk : https://www.iana.org/domains/root/db/uk.html
// Submitted by registry <Michael.Daly@nominet.org.uk>
uk
ac.uk
co.uk
gov.uk
ltd.uk
me.uk
net.uk
nhs.uk
org.uk
plc.uk
police.uk
*.sch.uk

// us : https://www.iana.org/domains/root/db/us.html
// Confirmed via the .us zone file by William Harrison 2024-12-10
us
dni.us
isa.us
nsn.us
// Geographic Names
ak.us
al.us
ar.us
as.us
az.us
ca.us
co.us
ct.us
dc.us
de.us
fl.us
ga.us
gu.us
hi.us
ia.us
id.us
il.us
in.us
ks.us
ky.us
la.us
ma.us
md.us
me.us
mi.us
mn.us
mo.us
ms.us
mt.us
nc.us
nd.us
ne.us
nh.us
nj.us
nm.us
nv.us
ny.us
oh.us
ok.us
or.us
pa.us
pr.us
ri.us
sc.us
sd.us
tn.us
tx.us
ut.us
va.us
vi.us
vt.us
wa.us
wi.us
wv.us
wy.us
// The registrar notes several more specific domains available in each state,
// such as state.*.us, dst.*.us, etc., but resolution of these is somewhat
// haphazard; in some states these domains resolve as addresses, while in others
// only subdomains are available, or even nothing at all. We include the
// most common ones where it's clear that different sites are different
// entities.
k12.ak.us
k12.al.us
k12.ar.us
k12.as.us
k12.az.us
k12.ca.us
k12.co.us
k12.ct.us
k12.dc.us
k12.fl.us
k12.ga.us
k12.gu.us
// k12.hi.us - Bug 614565 - Hawaii has a state-wide DOE login
k12.ia.us
k12.id.us
k12.il.us
k12.in.us
k12.ks.us
k12.ky.us
k12.la.us
k12.ma.us
k12.md.us
k12.me.us
k12.mi.us
k12.mn.us
k12.mo.us
k12.ms.us
k12.mt.us
k12.nc.us
k12.ne.us
k12.nh.us
k12.nj.us
k12.nm.us
k12.nv.us
k12.ny.us
k12.oh.us
k12.ok.us
k12.or.us
k12.pa.us
k12.pr.us
// k12.ri.us - Removed at request of Kim Cournoyer <netsupport@staff.ri.net>
k12.sc.us
// k12.sd.us - Bug 934131 - Removed at request of James Booze <James.Booze@k12.sd.us>
k12.tn.us
k12.tx.us
k12.ut.us
k12.va.us
k12.vi.us
k12.vt.us
k12.wa.us
k12.wi.us
// k12.wv.us - Bug 947705 - Removed at request of Verne Britton <verne@wvnet.edu>
cc.ak.us
lib.ak.us
cc.al.us
lib.al.us
cc.ar.us
lib.ar.us
cc.as.us
lib.as.us
cc.az.us
lib.az.us
cc.ca.us
lib.ca.us
cc.co.us
lib.co.us
cc.ct.us
lib.ct.us
cc.dc.us
lib.dc.us
cc.de.us
cc.fl.us
lib.fl.us
cc.ga.us
lib.ga.us
cc.gu.us
lib.gu.us
cc.hi.us
lib.hi.us
cc.ia.us
lib.ia.us
cc.id.us
lib.id.us
cc.il.us
lib.il.us
cc.in.us
lib.in.us
cc.ks.us
lib.ks.us
cc.ky.us
lib.ky.us
cc.la.us
lib.la.us
cc.ma.us
lib.ma.us
cc.md.us
lib.md.us
cc.me.us
lib.me.us
cc.mi.us
lib.mi.us
cc.mn.us
lib.mn.us
cc.mo.us
lib.mo.us
cc.ms.us
cc.mt.us
lib.mt.us
cc.nc.us
lib.nc.us
cc.ne.us
lib.ne.us
cc.nh.us
lib.nh.us
cc.nj.us
lib.nj.us
cc.nm.us
lib.nm.us
cc.nv.us
lib.nv.us
cc.ny.us
lib.ny.us
cc.oh.us
lib.oh.us
cc.ok.us
lib.ok.us
cc.or.us
lib.or.us
cc.pa.us
lib.pa.us
cc.pr.us
lib.pr.us
cc.ri.us
lib.ri.us
cc.sc.us
lib.sc.us
cc.sd.us
lib.sd.us
cc.tn.us
lib.tn.us
cc.tx.us
lib.tx.us
cc.ut.us
lib.ut.us
cc.va.us
lib.va.us
cc.vi.us
lib.vi.us
cc.vt.us
lib.vt.us
cc.wa.us
lib.wa.us
cc.wi.us
lib.wi.us
cc.wv.us
cc.wy.us
k12.wy.us
// lib.wv.us - Bug 941670 - Removed at request of Larry W Arnold <arnold@wvlc.lib.wv.us>
lib.wy.us
// k12.ma.us contains school districts in Massachusetts. The 4LDs are
// managed independently except for private (PVT), charter (CHTR) and
// parochial (PAROCH) schools. Those are delegated directly to the
// 5LD operators. <k12-ma-hostmaster@rsuc.gweep.net>
chtr.k12.ma.us
paroch.k12.ma.us
pvt.k12.ma.us
// Merit Network, Inc. maintains the registry for =~ /(k12|cc|lib).mi.us/ and the following
// see also: https://domreg.merit.edu : domreg@merit.edu
// see also: whois -h whois.domreg.merit.edu help
ann-arbor.mi.us
cog.mi.us
dst.mi.us
eaton.mi.us
gen.mi.us
mus.mi.us
tec.mi.us
washtenaw.mi.us

// uy : http://www.nic.org.uy/
uy
com.uy
edu.uy
gub.uy
mil.uy
net.uy
org.uy

// uz : http://www.reg.uz/
uz
co.uz
com.uz
net.uz
org.uz

// va : https://www.iana.org/domains/root/db/va.html
va

// vc : https://www.iana.org/domains/root/db/vc.html
// Submitted by registry <kshah@ca.afilias.info>
vc
com.vc
edu.vc
gov.vc
mil.vc
net.vc
org.vc

// ve : https://nic.ve/
// https://nic.ve/site/user-agreement -> under "III. Clasificaci\xF3n de Nombres de Dominio"
// Submitted by registry nic@nic.ve and nicve@conatel.gob.ve
ve
arts.ve
bib.ve
co.ve
com.ve
e12.ve
edu.ve
emprende.ve
firm.ve
gob.ve
gov.ve
ia.ve
info.ve
int.ve
mil.ve
net.ve
nom.ve
org.ve
rar.ve
rec.ve
store.ve
tec.ve
web.ve

// vg : https://www.iana.org/domains/root/db/vg.html
// Confirmed by registry <tld.ops@centralnic.com> 2025-01-10
vg
edu.vg

// vi : https://www.iana.org/domains/root/db/vi.html
vi
co.vi
com.vi
k12.vi
net.vi
org.vi

// vn : https://vnnic.vn/en/domain-name-vn/domain-name/cctldvn
// https://vnnic.vn/sites/default/files/vn.cctld.domains.txt
// Submitted by registry <dnsabuse-support@vnnic.vn> 2026-10-05
vn
ac.vn
ad.vn
ai.vn
ap.vn
biz.vn
com.vn
edu.vn
gov.vn
health.vn
id.vn
info.vn
int.vn
io.vn
name.vn
net.vn
on.vn
org.vn
pro.vn

// vn geographical names
angiang.vn
bacgiang.vn
backan.vn
baclieu.vn
bacninh.vn
baria-vungtau.vn
bentre.vn
binhdinh.vn
binhduong.vn
binhphuoc.vn
binhthuan.vn
camau.vn
cantho.vn
caobang.vn
daklak.vn
daknong.vn
danang.vn
dienbien.vn
dongnai.vn
dongthap.vn
gialai.vn
hagiang.vn
haiduong.vn
haiphong.vn
hanam.vn
hanoi.vn
hatinh.vn
haugiang.vn
hoabinh.vn
hue.vn
hungyen.vn
khanhhoa.vn
kiengiang.vn
kontum.vn
laichau.vn
lamdong.vn
langson.vn
laocai.vn
longan.vn
namdinh.vn
nghean.vn
ninhbinh.vn
ninhthuan.vn
phutho.vn
phuyen.vn
quangbinh.vn
quangnam.vn
quangngai.vn
quangninh.vn
quangtri.vn
soctrang.vn
sonla.vn
tayninh.vn
thaibinh.vn
thainguyen.vn
thanhhoa.vn
thanhphohochiminh.vn
thuathienhue.vn
tiengiang.vn
travinh.vn
tuyenquang.vn
vinhlong.vn
vinhphuc.vn
yenbai.vn

// vu : https://www.iana.org/domains/root/db/vu.html
// http://www.vunic.vu/
vu
com.vu
edu.vu
net.vu
org.vu

// wf : https://www.afnic.fr/wp-media/uploads/2022/12/afnic-naming-policy-2023-01-01.pdf
wf

// ws : https://www.iana.org/domains/root/db/ws.html
// http://samoanic.ws/index.dhtml
ws
com.ws
edu.ws
gov.ws
net.ws
org.ws

// yt : https://www.afnic.fr/wp-media/uploads/2022/12/afnic-naming-policy-2023-01-01.pdf
yt

// IDN ccTLDs
// When submitting patches, please maintain a sort by ISO 3166 ccTLD, then
// U-label, and follow this format:
// // A-Label ("<Latin renderings>", <language name>[, variant info]) : <ISO 3166 ccTLD>
// // [sponsoring org]
// U-Label

// xn--mgbaam7a8h ("Emerat", Arabic) : AE
// http://aeda.ae/
\u0627\u0645\u0627\u0631\u0627\u062A

// xn--y9a3aq ("hye", Armenian) : AM
// ISOC AM (operated by .am Registry)
\u0570\u0561\u0575

// xn--54b7fta0cc ("Bangla", Bangla) : BD
\u09AC\u09BE\u0982\u09B2\u09BE

// xn--90ae ("bg", Bulgarian) : BG
\u0431\u0433

// xn--mgbcpq6gpa1a ("albahrain", Arabic) : BH
\u0627\u0644\u0628\u062D\u0631\u064A\u0646

// xn--90ais ("bel", Belarusian/Russian Cyrillic) : BY
// Operated by .by registry
\u0431\u0435\u043B

// xn--fiqs8s ("Zhongguo/China", Chinese, Simplified) : CN
// CNNIC
// https://www.cnnic.cn/11/192/index.html
\u4E2D\u56FD

// xn--fiqz9s ("Zhongguo/China", Chinese, Traditional) : CN
// CNNIC
// https://www.cnnic.com.cn/AU/MediaC/Announcement/201609/t20160905_54470.htm
\u4E2D\u570B

// xn--lgbbat1ad8j ("Algeria/Al Jazair", Arabic) : DZ
\u0627\u0644\u062C\u0632\u0627\u0626\u0631

// xn--wgbh1c ("Egypt/Masr", Arabic) : EG
// http://www.dotmasr.eg/
\u0645\u0635\u0631

// xn--e1a4c ("eu", Cyrillic) : EU
// https://eurid.eu
\u0435\u044E

// xn--qxa6a ("eu", Greek) : EU
// https://eurid.eu
\u03B5\u03C5

// xn--mgbah1a3hjkrd ("Mauritania", Arabic) : MR
\u0645\u0648\u0631\u064A\u062A\u0627\u0646\u064A\u0627

// xn--node ("ge", Georgian Mkhedruli) : GE
\u10D2\u10D4

// xn--qxam ("el", Greek) : GR
// Hellenic Ministry of Infrastructure, Transport, and Networks
\u03B5\u03BB

// xn--j6w193g ("Hong Kong", Chinese) : HK
// https://www.hkirc.hk
// Submitted by registry <hk.tech@hkirc.hk>
// https://www.hkirc.hk/content.jsp?id=30#!/34
\u9999\u6E2F
\u500B\u4EBA.\u9999\u6E2F
\u516C\u53F8.\u9999\u6E2F
\u653F\u5E9C.\u9999\u6E2F
\u6559\u80B2.\u9999\u6E2F
\u7D44\u7E54.\u9999\u6E2F
\u7DB2\u7D61.\u9999\u6E2F

// xn--2scrj9c ("Bharat", Kannada) : IN
// India
\u0CAD\u0CBE\u0CB0\u0CA4

// xn--3hcrj9c ("Bharat", Oriya) : IN
// India
\u0B2D\u0B3E\u0B30\u0B24

// xn--45br5cyl ("Bharatam", Assamese) : IN
// India
\u09AD\u09BE\u09F0\u09A4

// xn--h2breg3eve ("Bharatam", Sanskrit) : IN
// India
\u092D\u093E\u0930\u0924\u092E\u094D

// xn--h2brj9c8c ("Bharot", Santali) : IN
// India
\u092D\u093E\u0930\u094B\u0924

// xn--mgbgu82a ("Bharat", Sindhi) : IN
// India
\u0680\u0627\u0631\u062A

// xn--rvc1e0am3e ("Bharatam", Malayalam) : IN
// India
\u0D2D\u0D3E\u0D30\u0D24\u0D02

// xn--h2brj9c ("Bharat", Devanagari) : IN
// India
\u092D\u093E\u0930\u0924

// xn--mgbbh1a ("Bharat", Kashmiri) : IN
// India
\u0628\u0627\u0631\u062A

// xn--mgbbh1a71e ("Bharat", Arabic) : IN
// India
\u0628\u06BE\u0627\u0631\u062A

// xn--fpcrj9c3d ("Bharat", Telugu) : IN
// India
\u0C2D\u0C3E\u0C30\u0C24\u0C4D

// xn--gecrj9c ("Bharat", Gujarati) : IN
// India
\u0AAD\u0ABE\u0AB0\u0AA4

// xn--s9brj9c ("Bharat", Gurmukhi) : IN
// India
\u0A2D\u0A3E\u0A30\u0A24

// xn--45brj9c ("Bharat", Bengali) : IN
// India
\u09AD\u09BE\u09B0\u09A4

// xn--xkc2dl3a5ee0h ("India", Tamil) : IN
// India
\u0B87\u0BA8\u0BCD\u0BA4\u0BBF\u0BAF\u0BBE

// xn--mgba3a4f16a ("Iran", Persian) : IR
\u0627\u06CC\u0631\u0627\u0646

// xn--mgba3a4fra ("Iran", Arabic) : IR
\u0627\u064A\u0631\u0627\u0646

// xn--mgbtx2b ("Iraq", Arabic) : IQ
// Communications and Media Commission
\u0639\u0631\u0627\u0642

// xn--mgbayh7gpa ("al-Ordon", Arabic) : JO
// National Information Technology Center (NITC)
// Royal Scientific Society, Al-Jubeiha
\u0627\u0644\u0627\u0631\u062F\u0646

// xn--3e0b707e ("Republic of Korea", Hangul) : KR
\uD55C\uAD6D

// xn--80ao21a ("Kaz", Kazakh) : KZ
\u049B\u0430\u0437

// xn--q7ce6a ("Lao", Lao) : LA
\u0EA5\u0EB2\u0EA7

// xn--fzc2c9e2c ("Lanka", Sinhalese-Sinhala) : LK
// http://www.domains.lk/
\u0DBD\u0D82\u0D9A\u0DCF

// xn--xkc2al3hye2a ("Ilangai", Tamil) : LK
// http://www.domains.lk/
\u0B87\u0BB2\u0B99\u0BCD\u0B95\u0BC8

// xn--mgbc0a9azcg ("Morocco/al-Maghrib", Arabic) : MA
\u0627\u0644\u0645\u063A\u0631\u0628

// xn--d1alf ("mkd", Macedonian) : MK
// MARnet
\u043C\u043A\u0434

// xn--l1acc ("mon", Mongolian) : MN
\u043C\u043E\u043D

// xn--mix891f ("Macao", Chinese, Traditional) : MO
// MONIC / HNET Asia (Registry Operator for .mo)
\u6FB3\u9580

// xn--mix082f ("Macao", Chinese, Simplified) : MO
\u6FB3\u95E8

// xn--mgbx4cd0ab ("Malaysia", Malay) : MY
\u0645\u0644\u064A\u0633\u064A\u0627

// xn--mgb9awbf ("Oman", Arabic) : OM
\u0639\u0645\u0627\u0646

// xn--mgbai9azgqp6j ("Pakistan", Urdu/Arabic) : PK
\u067E\u0627\u06A9\u0633\u062A\u0627\u0646

// xn--mgbai9a5eva00b ("Pakistan", Urdu/Arabic, variant) : PK
\u067E\u0627\u0643\u0633\u062A\u0627\u0646

// xn--ygbi2ammx ("Falasteen", Arabic) : PS
// The Palestinian National Internet Naming Authority (PNINA)
// http://www.pnina.ps
\u0641\u0644\u0633\u0637\u064A\u0646

// xn--90a3ac ("srb", Cyrillic) : RS
// https://www.rnids.rs/en/domains/national-domains
\u0441\u0440\u0431
\u0430\u043A.\u0441\u0440\u0431
\u043E\u0431\u0440.\u0441\u0440\u0431
\u043E\u0434.\u0441\u0440\u0431
\u043E\u0440\u0433.\u0441\u0440\u0431
\u043F\u0440.\u0441\u0440\u0431
\u0443\u043F\u0440.\u0441\u0440\u0431

// xn--p1ai ("rf", Russian-Cyrillic) : RU
// https://cctld.ru/files/pdf/docs/en/rules_ru-rf.pdf
// Submitted by George Georgievsky <gug@cctld.ru>
\u0440\u0444

// xn--wgbl6a ("Qatar", Arabic) : QA
// https://www.cra.gov.qa/
\u0642\u0637\u0631

// xn--mgberp4a5d4ar ("AlSaudiah", Arabic) : SA
// http://www.nic.net.sa/
\u0627\u0644\u0633\u0639\u0648\u062F\u064A\u0629

// xn--mgberp4a5d4a87g ("AlSaudiah", Arabic, variant): SA
\u0627\u0644\u0633\u0639\u0648\u062F\u06CC\u0629

// xn--mgbqly7c0a67fbc ("AlSaudiah", Arabic, variant) : SA
\u0627\u0644\u0633\u0639\u0648\u062F\u06CC\u06C3

// xn--mgbqly7cvafr ("AlSaudiah", Arabic, variant) : SA
\u0627\u0644\u0633\u0639\u0648\u062F\u064A\u0647

// xn--mgbpl2fh ("sudan", Arabic) : SD
// Operated by .sd registry
\u0633\u0648\u062F\u0627\u0646

// xn--yfro4i67o Singapore ("Singapore", Chinese) : SG
\u65B0\u52A0\u5761

// xn--clchc0ea0b2g2a9gcd ("Singapore", Tamil) : SG
\u0B9A\u0BBF\u0B99\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0BC2\u0BB0\u0BCD

// xn--ogbpf8fl ("Syria", Arabic) : SY
\u0633\u0648\u0631\u064A\u0629

// xn--mgbtf8fl ("Syria", Arabic, variant) : SY
\u0633\u0648\u0631\u064A\u0627

// xn--o3cw4h ("Thai", Thai) : TH
// http://www.thnic.co.th
\u0E44\u0E17\u0E22
\u0E17\u0E2B\u0E32\u0E23.\u0E44\u0E17\u0E22
\u0E18\u0E38\u0E23\u0E01\u0E34\u0E08.\u0E44\u0E17\u0E22
\u0E40\u0E19\u0E47\u0E15.\u0E44\u0E17\u0E22
\u0E23\u0E31\u0E10\u0E1A\u0E32\u0E25.\u0E44\u0E17\u0E22
\u0E28\u0E36\u0E01\u0E29\u0E32.\u0E44\u0E17\u0E22
\u0E2D\u0E07\u0E04\u0E4C\u0E01\u0E23.\u0E44\u0E17\u0E22

// xn--pgbs0dh ("Tunisia", Arabic) : TN
// http://nic.tn
\u062A\u0648\u0646\u0633

// xn--kpry57d ("Taiwan", Chinese, Traditional) : TW
// https://twnic.tw/dnservice_catag.php
\u53F0\u7063

// xn--kprw13d ("Taiwan", Chinese, Simplified) : TW
// http://www.twnic.net/english/dn/dn_07a.htm
\u53F0\u6E7E

// xn--nnx388a ("Taiwan", Chinese, variant) : TW
\u81FA\u7063

// xn--j1amh ("ukr", Cyrillic) : UA
\u0443\u043A\u0440

// xn--mgb2ddes ("AlYemen", Arabic) : YE
\u0627\u0644\u064A\u0645\u0646

// xxx : https://icmregistry.biz/
xxx

// ye : https://www.iana.org/domains/root/db/ye.html
ye
com.ye
edu.ye
gov.ye
mil.ye
net.ye
org.ye

// za : https://www.iana.org/domains/root/db/za.html
ac.za
agric.za
alt.za
co.za
edu.za
gov.za
grondar.za
law.za
mil.za
net.za
ngo.za
nic.za
nis.za
nom.za
org.za
school.za
tm.za
web.za

// zm : https://zicta.zm/
zm
ac.zm
biz.zm
co.zm
com.zm
edu.zm
gov.zm
info.zm
mil.zm
net.zm
org.zm
sch.zm

// zw : https://www.potraz.gov.zw/
// Confirmed by registry <bmtengwa@potraz.gov.zw> 2017-01-25
zw
ac.zw
co.zw
gov.zw
mil.zw
org.zw

// newGTLDs

// List of new gTLDs imported from https://www.icann.org/resources/registries/gtlds/v2/gtlds.json on 2026-11-20T22:06:55Z
// This list is auto-generated, don't edit it manually.
// aaa : American Automobile Association, Inc.
// https://www.iana.org/domains/root/db/aaa.html
aaa

// aarp : AARP
// https://www.iana.org/domains/root/db/aarp.html
aarp

// abb : ABB Ltd
// https://www.iana.org/domains/root/db/abb.html
abb

// abbott : Abbott Laboratories, Inc.
// https://www.iana.org/domains/root/db/abbott.html
abbott

// abbvie : AbbVie Inc.
// https://www.iana.org/domains/root/db/abbvie.html
abbvie

// abc : Disney Enterprises, Inc.
// https://www.iana.org/domains/root/db/abc.html
abc

// able : Able Inc.
// https://www.iana.org/domains/root/db/able.html
able

// abogado : Registry Services, LLC
// https://www.iana.org/domains/root/db/abogado.html
abogado

// abudhabi : Abu Dhabi Systems and Information Centre
// https://www.iana.org/domains/root/db/abudhabi.html
abudhabi

// academy : Binky Moon, LLC
// https://www.iana.org/domains/root/db/academy.html
academy

// accenture : Accenture plc
// https://www.iana.org/domains/root/db/accenture.html
accenture

// accountant : dot Accountant Limited
// https://www.iana.org/domains/root/db/accountant.html
accountant

// accountants : Binky Moon, LLC
// https://www.iana.org/domains/root/db/accountants.html
accountants

// aco : ACO Severin Ahlmann GmbH & Co. KG
// https://www.iana.org/domains/root/db/aco.html
aco

// actor : Dog Beach, LLC
// https://www.iana.org/domains/root/db/actor.html
actor

// ads : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/ads.html
ads

// adult : ICM Registry AD LLC
// https://www.iana.org/domains/root/db/adult.html
adult

// aeg : Aktiebolaget Electrolux
// https://www.iana.org/domains/root/db/aeg.html
aeg

// aetna : Aetna Life Insurance Company
// https://www.iana.org/domains/root/db/aetna.html
aetna

// afl : Australian Football League
// https://www.iana.org/domains/root/db/afl.html
afl

// africa : ZA Central Registry NPC trading as Registry.Africa
// https://www.iana.org/domains/root/db/africa.html
africa

// agakhan : Fondation Aga Khan (Aga Khan Foundation)
// https://www.iana.org/domains/root/db/agakhan.html
agakhan

// agency : Binky Moon, LLC
// https://www.iana.org/domains/root/db/agency.html
agency

// aig : American International Group, Inc.
// https://www.iana.org/domains/root/db/aig.html
aig

// airbus : Airbus S.A.S.
// https://www.iana.org/domains/root/db/airbus.html
airbus

// airforce : Dog Beach, LLC
// https://www.iana.org/domains/root/db/airforce.html
airforce

// airtel : Bharti Airtel Limited
// https://www.iana.org/domains/root/db/airtel.html
airtel

// akdn : Fondation Aga Khan (Aga Khan Foundation)
// https://www.iana.org/domains/root/db/akdn.html
akdn

// alibaba : Alibaba Group Holding Limited
// https://www.iana.org/domains/root/db/alibaba.html
alibaba

// alipay : Alibaba Group Holding Limited
// https://www.iana.org/domains/root/db/alipay.html
alipay

// allfinanz : Allfinanz Deutsche Verm\xF6gensberatung Aktiengesellschaft
// https://www.iana.org/domains/root/db/allfinanz.html
allfinanz

// allstate : Allstate Fire and Casualty Insurance Company
// https://www.iana.org/domains/root/db/allstate.html
allstate

// ally : Ally Financial Inc.
// https://www.iana.org/domains/root/db/ally.html
ally

// alsace : Region Grand Est
// https://www.iana.org/domains/root/db/alsace.html
alsace

// alstom : ALSTOM
// https://www.iana.org/domains/root/db/alstom.html
alstom

// amazon : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/amazon.html
amazon

// americanexpress : American Express Travel Related Services Company, Inc.
// https://www.iana.org/domains/root/db/americanexpress.html
americanexpress

// americanfamily : AmFam, Inc.
// https://www.iana.org/domains/root/db/americanfamily.html
americanfamily

// amex : American Express Travel Related Services Company, Inc.
// https://www.iana.org/domains/root/db/amex.html
amex

// amfam : AmFam, Inc.
// https://www.iana.org/domains/root/db/amfam.html
amfam

// amica : Amica Mutual Insurance Company
// https://www.iana.org/domains/root/db/amica.html
amica

// amsterdam : Gemeente Amsterdam
// https://www.iana.org/domains/root/db/amsterdam.html
amsterdam

// analytics : Campus IP LLC
// https://www.iana.org/domains/root/db/analytics.html
analytics

// android : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/android.html
android

// anquan : Beijing Qihu Keji Co., Ltd.
// https://www.iana.org/domains/root/db/anquan.html
anquan

// anz : Australia and New Zealand Banking Group Limited
// https://www.iana.org/domains/root/db/anz.html
anz

// aol : AOL Media LLC
// https://www.iana.org/domains/root/db/aol.html
aol

// apartments : Binky Moon, LLC
// https://www.iana.org/domains/root/db/apartments.html
apartments

// app : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/app.html
app

// apple : Apple Inc.
// https://www.iana.org/domains/root/db/apple.html
apple

// aquarelle : Aquarelle.com
// https://www.iana.org/domains/root/db/aquarelle.html
aquarelle

// arab : League of Arab States
// https://www.iana.org/domains/root/db/arab.html
arab

// aramco : Aramco Services Company
// https://www.iana.org/domains/root/db/aramco.html
aramco

// archi : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/archi.html
archi

// army : Dog Beach, LLC
// https://www.iana.org/domains/root/db/army.html
army

// art : UK Creative Ideas Limited
// https://www.iana.org/domains/root/db/art.html
art

// arte : Association Relative \xE0 la T\xE9l\xE9vision Europ\xE9enne G.E.I.E.
// https://www.iana.org/domains/root/db/arte.html
arte

// asda : Asda Stores Limited
// https://www.iana.org/domains/root/db/asda.html
asda

// associates : Binky Moon, LLC
// https://www.iana.org/domains/root/db/associates.html
associates

// athleta : The Gap, Inc.
// https://www.iana.org/domains/root/db/athleta.html
athleta

// attorney : Dog Beach, LLC
// https://www.iana.org/domains/root/db/attorney.html
attorney

// auction : Dog Beach, LLC
// https://www.iana.org/domains/root/db/auction.html
auction

// audi : AUDI Aktiengesellschaft
// https://www.iana.org/domains/root/db/audi.html
audi

// audible : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/audible.html
audible

// audio : XYZ.COM LLC
// https://www.iana.org/domains/root/db/audio.html
audio

// auspost : Australian Postal Corporation
// https://www.iana.org/domains/root/db/auspost.html
auspost

// author : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/author.html
author

// auto : XYZ.COM LLC
// https://www.iana.org/domains/root/db/auto.html
auto

// autos : XYZ.COM LLC
// https://www.iana.org/domains/root/db/autos.html
autos

// aws : AWS Registry LLC
// https://www.iana.org/domains/root/db/aws.html
aws

// axa : AXA Group Operations SAS
// https://www.iana.org/domains/root/db/axa.html
axa

// azure : Microsoft Corporation
// https://www.iana.org/domains/root/db/azure.html
azure

// baby : XYZ.COM LLC
// https://www.iana.org/domains/root/db/baby.html
baby

// baidu : Baidu, Inc.
// https://www.iana.org/domains/root/db/baidu.html
baidu

// banamex : Citigroup Inc.
// https://www.iana.org/domains/root/db/banamex.html
banamex

// band : Dog Beach, LLC
// https://www.iana.org/domains/root/db/band.html
band

// bank : fTLD Registry Services LLC
// https://www.iana.org/domains/root/db/bank.html
bank

// bar : Punto 2012 Sociedad Anonima Promotora de Inversion de Capital Variable
// https://www.iana.org/domains/root/db/bar.html
bar

// barcelona : Municipi de Barcelona
// https://www.iana.org/domains/root/db/barcelona.html
barcelona

// barclaycard : Barclays Bank PLC
// https://www.iana.org/domains/root/db/barclaycard.html
barclaycard

// barclays : Barclays Bank PLC
// https://www.iana.org/domains/root/db/barclays.html
barclays

// barefoot : Gallo Vineyards, Inc.
// https://www.iana.org/domains/root/db/barefoot.html
barefoot

// bargains : Binky Moon, LLC
// https://www.iana.org/domains/root/db/bargains.html
bargains

// baseball : MLB Advanced Media DH, LLC
// https://www.iana.org/domains/root/db/baseball.html
baseball

// basketball : F\xE9d\xE9ration Internationale de Basketball (FIBA)
// https://www.iana.org/domains/root/db/basketball.html
basketball

// bauhaus : Werkhaus GmbH
// https://www.iana.org/domains/root/db/bauhaus.html
bauhaus

// bayern : Bayern Connect GmbH
// https://www.iana.org/domains/root/db/bayern.html
bayern

// bbc : British Broadcasting Corporation
// https://www.iana.org/domains/root/db/bbc.html
bbc

// bbt : BB&T Corporation
// https://www.iana.org/domains/root/db/bbt.html
bbt

// bbva : BANCO BILBAO VIZCAYA ARGENTARIA, S.A.
// https://www.iana.org/domains/root/db/bbva.html
bbva

// bcg : The Boston Consulting Group, Inc.
// https://www.iana.org/domains/root/db/bcg.html
bcg

// bcn : Municipi de Barcelona
// https://www.iana.org/domains/root/db/bcn.html
bcn

// beats : Beats Electronics, LLC
// https://www.iana.org/domains/root/db/beats.html
beats

// beauty : XYZ.COM LLC
// https://www.iana.org/domains/root/db/beauty.html
beauty

// beer : Registry Services, LLC
// https://www.iana.org/domains/root/db/beer.html
beer

// berlin : dotBERLIN GmbH & Co. KG
// https://www.iana.org/domains/root/db/berlin.html
berlin

// best : BestTLD Pty Ltd
// https://www.iana.org/domains/root/db/best.html
best

// bestbuy : BBY Solutions, Inc.
// https://www.iana.org/domains/root/db/bestbuy.html
bestbuy

// bet : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/bet.html
bet

// bharti : Bharti Enterprises (Holding) Private Limited
// https://www.iana.org/domains/root/db/bharti.html
bharti

// bible : American Bible Society
// https://www.iana.org/domains/root/db/bible.html
bible

// bid : dot Bid Limited
// https://www.iana.org/domains/root/db/bid.html
bid

// bike : Binky Moon, LLC
// https://www.iana.org/domains/root/db/bike.html
bike

// bing : Microsoft Corporation
// https://www.iana.org/domains/root/db/bing.html
bing

// bingo : Binky Moon, LLC
// https://www.iana.org/domains/root/db/bingo.html
bingo

// bio : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/bio.html
bio

// black : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/black.html
black

// blackfriday : Registry Services, LLC
// https://www.iana.org/domains/root/db/blackfriday.html
blackfriday

// blockbuster : Dish DBS Corporation
// https://www.iana.org/domains/root/db/blockbuster.html
blockbuster

// blog : Knock Knock WHOIS There, LLC
// https://www.iana.org/domains/root/db/blog.html
blog

// bloomberg : Bloomberg IP Holdings LLC
// https://www.iana.org/domains/root/db/bloomberg.html
bloomberg

// blue : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/blue.html
blue

// bms : Bristol-Myers Squibb Company
// https://www.iana.org/domains/root/db/bms.html
bms

// bmw : Bayerische Motoren Werke Aktiengesellschaft
// https://www.iana.org/domains/root/db/bmw.html
bmw

// bnpparibas : BNP Paribas
// https://www.iana.org/domains/root/db/bnpparibas.html
bnpparibas

// boats : XYZ.COM LLC
// https://www.iana.org/domains/root/db/boats.html
boats

// boehringer : Boehringer Ingelheim International GmbH
// https://www.iana.org/domains/root/db/boehringer.html
boehringer

// bofa : Bank of America Corporation
// https://www.iana.org/domains/root/db/bofa.html
bofa

// bom : N\xFAcleo de Informa\xE7\xE3o e Coordena\xE7\xE3o do Ponto BR - NIC.br
// https://www.iana.org/domains/root/db/bom.html
bom

// bond : ShortDot SA
// https://www.iana.org/domains/root/db/bond.html
bond

// boo : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/boo.html
boo

// book : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/book.html
book

// booking : Booking.com B.V.
// https://www.iana.org/domains/root/db/booking.html
booking

// bosch : Robert Bosch GMBH
// https://www.iana.org/domains/root/db/bosch.html
bosch

// bostik : Bostik SA
// https://www.iana.org/domains/root/db/bostik.html
bostik

// boston : Registry Services, LLC
// https://www.iana.org/domains/root/db/boston.html
boston

// bot : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/bot.html
bot

// boutique : Binky Moon, LLC
// https://www.iana.org/domains/root/db/boutique.html
boutique

// box : Intercap Registry Inc.
// https://www.iana.org/domains/root/db/box.html
box

// bradesco : Banco Bradesco S.A.
// https://www.iana.org/domains/root/db/bradesco.html
bradesco

// bridgestone : Bridgestone Corporation
// https://www.iana.org/domains/root/db/bridgestone.html
bridgestone

// broadway : Celebrate Broadway, Inc.
// https://www.iana.org/domains/root/db/broadway.html
broadway

// broker : Dog Beach, LLC
// https://www.iana.org/domains/root/db/broker.html
broker

// brother : Brother Industries, Ltd.
// https://www.iana.org/domains/root/db/brother.html
brother

// brussels : DNS.be vzw
// https://www.iana.org/domains/root/db/brussels.html
brussels

// build : Plan Bee LLC
// https://www.iana.org/domains/root/db/build.html
build

// builders : Binky Moon, LLC
// https://www.iana.org/domains/root/db/builders.html
builders

// business : Binky Moon, LLC
// https://www.iana.org/domains/root/db/business.html
business

// buy : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/buy.html
buy

// buzz : DOTSTRATEGY CO.
// https://www.iana.org/domains/root/db/buzz.html
buzz

// bzh : Association www.bzh
// https://www.iana.org/domains/root/db/bzh.html
bzh

// cab : Binky Moon, LLC
// https://www.iana.org/domains/root/db/cab.html
cab

// cafe : Binky Moon, LLC
// https://www.iana.org/domains/root/db/cafe.html
cafe

// cal : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/cal.html
cal

// call : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/call.html
call

// calvinklein : PVH gTLD Holdings LLC
// https://www.iana.org/domains/root/db/calvinklein.html
calvinklein

// cam : Cam Connecting SARL
// https://www.iana.org/domains/root/db/cam.html
cam

// camera : Binky Moon, LLC
// https://www.iana.org/domains/root/db/camera.html
camera

// camp : Binky Moon, LLC
// https://www.iana.org/domains/root/db/camp.html
camp

// canon : Canon Inc.
// https://www.iana.org/domains/root/db/canon.html
canon

// capetown : ZA Central Registry NPC trading as ZA Central Registry
// https://www.iana.org/domains/root/db/capetown.html
capetown

// capital : Binky Moon, LLC
// https://www.iana.org/domains/root/db/capital.html
capital

// capitalone : Capital One Financial Corporation
// https://www.iana.org/domains/root/db/capitalone.html
capitalone

// car : XYZ.COM LLC
// https://www.iana.org/domains/root/db/car.html
car

// caravan : Caravan International, Inc.
// https://www.iana.org/domains/root/db/caravan.html
caravan

// cards : Binky Moon, LLC
// https://www.iana.org/domains/root/db/cards.html
cards

// care : Binky Moon, LLC
// https://www.iana.org/domains/root/db/care.html
care

// career : dotCareer LLC
// https://www.iana.org/domains/root/db/career.html
career

// careers : Binky Moon, LLC
// https://www.iana.org/domains/root/db/careers.html
careers

// cars : XYZ.COM LLC
// https://www.iana.org/domains/root/db/cars.html
cars

// casa : Registry Services, LLC
// https://www.iana.org/domains/root/db/casa.html
casa

// case : Digity, LLC
// https://www.iana.org/domains/root/db/case.html
case

// cash : Binky Moon, LLC
// https://www.iana.org/domains/root/db/cash.html
cash

// casino : Binky Moon, LLC
// https://www.iana.org/domains/root/db/casino.html
casino

// catering : Binky Moon, LLC
// https://www.iana.org/domains/root/db/catering.html
catering

// catholic : Pontificium Consilium de Comunicationibus Socialibus (PCCS) (Pontifical Council for Social Communication)
// https://www.iana.org/domains/root/db/catholic.html
catholic

// cba : COMMONWEALTH BANK OF AUSTRALIA
// https://www.iana.org/domains/root/db/cba.html
cba

// cbn : The Christian Broadcasting Network, Inc.
// https://www.iana.org/domains/root/db/cbn.html
cbn

// cbre : CBRE, Inc.
// https://www.iana.org/domains/root/db/cbre.html
cbre

// center : Binky Moon, LLC
// https://www.iana.org/domains/root/db/center.html
center

// ceo : XYZ.COM LLC
// https://www.iana.org/domains/root/db/ceo.html
ceo

// cern : European Organization for Nuclear Research ("CERN")
// https://www.iana.org/domains/root/db/cern.html
cern

// cfa : CFA Institute
// https://www.iana.org/domains/root/db/cfa.html
cfa

// cfd : ShortDot SA
// https://www.iana.org/domains/root/db/cfd.html
cfd

// chanel : Chanel International B.V.
// https://www.iana.org/domains/root/db/chanel.html
chanel

// channel : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/channel.html
channel

// charity : Public Interest Registry
// https://www.iana.org/domains/root/db/charity.html
charity

// chase : JPMorgan Chase Bank, National Association
// https://www.iana.org/domains/root/db/chase.html
chase

// chat : Binky Moon, LLC
// https://www.iana.org/domains/root/db/chat.html
chat

// cheap : Binky Moon, LLC
// https://www.iana.org/domains/root/db/cheap.html
cheap

// chintai : CHINTAI Corporation
// https://www.iana.org/domains/root/db/chintai.html
chintai

// christmas : XYZ.COM LLC
// https://www.iana.org/domains/root/db/christmas.html
christmas

// chrome : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/chrome.html
chrome

// church : Binky Moon, LLC
// https://www.iana.org/domains/root/db/church.html
church

// cipriani : Hotel Cipriani Srl
// https://www.iana.org/domains/root/db/cipriani.html
cipriani

// circle : Jolly Host, LLC
// https://www.iana.org/domains/root/db/circle.html
circle

// cisco : Cisco Technology, Inc.
// https://www.iana.org/domains/root/db/cisco.html
cisco

// citadel : Citadel Domain LLC
// https://www.iana.org/domains/root/db/citadel.html
citadel

// citi : Citigroup Inc.
// https://www.iana.org/domains/root/db/citi.html
citi

// citic : CITIC Group Corporation
// https://www.iana.org/domains/root/db/citic.html
citic

// city : Binky Moon, LLC
// https://www.iana.org/domains/root/db/city.html
city

// claims : Binky Moon, LLC
// https://www.iana.org/domains/root/db/claims.html
claims

// cleaning : Binky Moon, LLC
// https://www.iana.org/domains/root/db/cleaning.html
cleaning

// click : Waterford Limited
// https://www.iana.org/domains/root/db/click.html
click

// clinic : Binky Moon, LLC
// https://www.iana.org/domains/root/db/clinic.html
clinic

// clinique : The Est\xE9e Lauder Companies Inc.
// https://www.iana.org/domains/root/db/clinique.html
clinique

// clothing : Binky Moon, LLC
// https://www.iana.org/domains/root/db/clothing.html
clothing

// cloud : Aruba PEC S.p.A.
// https://www.iana.org/domains/root/db/cloud.html
cloud

// club : Registry Services, LLC
// https://www.iana.org/domains/root/db/club.html
club

// clubmed : Club M\xE9diterran\xE9e S.A.
// https://www.iana.org/domains/root/db/clubmed.html
clubmed

// coach : Binky Moon, LLC
// https://www.iana.org/domains/root/db/coach.html
coach

// codes : Binky Moon, LLC
// https://www.iana.org/domains/root/db/codes.html
codes

// coffee : Binky Moon, LLC
// https://www.iana.org/domains/root/db/coffee.html
coffee

// college : XYZ.COM LLC
// https://www.iana.org/domains/root/db/college.html
college

// cologne : domainworx Service & Management GmbH
// https://www.iana.org/domains/root/db/cologne.html
cologne

// commbank : COMMONWEALTH BANK OF AUSTRALIA
// https://www.iana.org/domains/root/db/commbank.html
commbank

// community : Binky Moon, LLC
// https://www.iana.org/domains/root/db/community.html
community

// company : Binky Moon, LLC
// https://www.iana.org/domains/root/db/company.html
company

// compare : Registry Services, LLC
// https://www.iana.org/domains/root/db/compare.html
compare

// computer : Binky Moon, LLC
// https://www.iana.org/domains/root/db/computer.html
computer

// comsec : VeriSign, Inc.
// https://www.iana.org/domains/root/db/comsec.html
comsec

// condos : Binky Moon, LLC
// https://www.iana.org/domains/root/db/condos.html
condos

// construction : Binky Moon, LLC
// https://www.iana.org/domains/root/db/construction.html
construction

// consulting : Dog Beach, LLC
// https://www.iana.org/domains/root/db/consulting.html
consulting

// contact : Dog Beach, LLC
// https://www.iana.org/domains/root/db/contact.html
contact

// contractors : Binky Moon, LLC
// https://www.iana.org/domains/root/db/contractors.html
contractors

// cooking : Registry Services, LLC
// https://www.iana.org/domains/root/db/cooking.html
cooking

// cool : Binky Moon, LLC
// https://www.iana.org/domains/root/db/cool.html
cool

// corsica : Collectivit\xE9 de Corse
// https://www.iana.org/domains/root/db/corsica.html
corsica

// country : Internet Naming Company LLC
// https://www.iana.org/domains/root/db/country.html
country

// coupon : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/coupon.html
coupon

// coupons : Binky Moon, LLC
// https://www.iana.org/domains/root/db/coupons.html
coupons

// courses : Registry Services, LLC
// https://www.iana.org/domains/root/db/courses.html
courses

// cpa : American Institute of Certified Public Accountants
// https://www.iana.org/domains/root/db/cpa.html
cpa

// credit : Binky Moon, LLC
// https://www.iana.org/domains/root/db/credit.html
credit

// creditcard : Binky Moon, LLC
// https://www.iana.org/domains/root/db/creditcard.html
creditcard

// creditunion : DotCooperation LLC
// https://www.iana.org/domains/root/db/creditunion.html
creditunion

// cricket : dot Cricket Limited
// https://www.iana.org/domains/root/db/cricket.html
cricket

// crown : Crown Equipment Corporation
// https://www.iana.org/domains/root/db/crown.html
crown

// crs : Federated Co-operatives Limited
// https://www.iana.org/domains/root/db/crs.html
crs

// cruise : Viking River Cruises (Bermuda) Ltd.
// https://www.iana.org/domains/root/db/cruise.html
cruise

// cruises : Binky Moon, LLC
// https://www.iana.org/domains/root/db/cruises.html
cruises

// cuisinella : SCHMIDT GROUPE S.A.S.
// https://www.iana.org/domains/root/db/cuisinella.html
cuisinella

// cymru : Nominet UK
// https://www.iana.org/domains/root/db/cymru.html
cymru

// cyou : ShortDot SA
// https://www.iana.org/domains/root/db/cyou.html
cyou

// dad : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/dad.html
dad

// dance : Dog Beach, LLC
// https://www.iana.org/domains/root/db/dance.html
dance

// data : Dish DBS Corporation
// https://www.iana.org/domains/root/db/data.html
data

// date : dot Date Limited
// https://www.iana.org/domains/root/db/date.html
date

// dating : Binky Moon, LLC
// https://www.iana.org/domains/root/db/dating.html
dating

// datsun : NISSAN MOTOR CO., LTD.
// https://www.iana.org/domains/root/db/datsun.html
datsun

// day : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/day.html
day

// dclk : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/dclk.html
dclk

// dds : Registry Services, LLC
// https://www.iana.org/domains/root/db/dds.html
dds

// deal : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/deal.html
deal

// dealer : Intercap Registry Inc.
// https://www.iana.org/domains/root/db/dealer.html
dealer

// deals : Binky Moon, LLC
// https://www.iana.org/domains/root/db/deals.html
deals

// degree : Dog Beach, LLC
// https://www.iana.org/domains/root/db/degree.html
degree

// delivery : Binky Moon, LLC
// https://www.iana.org/domains/root/db/delivery.html
delivery

// dell : Dell Inc.
// https://www.iana.org/domains/root/db/dell.html
dell

// deloitte : Deloitte Touche Tohmatsu
// https://www.iana.org/domains/root/db/deloitte.html
deloitte

// delta : Delta Air Lines, Inc.
// https://www.iana.org/domains/root/db/delta.html
delta

// democrat : Dog Beach, LLC
// https://www.iana.org/domains/root/db/democrat.html
democrat

// dental : Binky Moon, LLC
// https://www.iana.org/domains/root/db/dental.html
dental

// dentist : Dog Beach, LLC
// https://www.iana.org/domains/root/db/dentist.html
dentist

// desi
// https://www.iana.org/domains/root/db/desi.html
desi

// design : Registry Services, LLC
// https://www.iana.org/domains/root/db/design.html
design

// dev : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/dev.html
dev

// dhl : Deutsche Post AG
// https://www.iana.org/domains/root/db/dhl.html
dhl

// diamonds : Binky Moon, LLC
// https://www.iana.org/domains/root/db/diamonds.html
diamonds

// diet : XYZ.COM LLC
// https://www.iana.org/domains/root/db/diet.html
diet

// digital : Binky Moon, LLC
// https://www.iana.org/domains/root/db/digital.html
digital

// direct : Binky Moon, LLC
// https://www.iana.org/domains/root/db/direct.html
direct

// directory : Binky Moon, LLC
// https://www.iana.org/domains/root/db/directory.html
directory

// discount : Binky Moon, LLC
// https://www.iana.org/domains/root/db/discount.html
discount

// discover : Discover Financial Services
// https://www.iana.org/domains/root/db/discover.html
discover

// dish : Dish DBS Corporation
// https://www.iana.org/domains/root/db/dish.html
dish

// diy : Internet Naming Company LLC
// https://www.iana.org/domains/root/db/diy.html
diy

// dnp : Dai Nippon Printing Co., Ltd.
// https://www.iana.org/domains/root/db/dnp.html
dnp

// docs : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/docs.html
docs

// doctor : Binky Moon, LLC
// https://www.iana.org/domains/root/db/doctor.html
doctor

// dog : Binky Moon, LLC
// https://www.iana.org/domains/root/db/dog.html
dog

// domains : Binky Moon, LLC
// https://www.iana.org/domains/root/db/domains.html
domains

// dot : Dish DBS Corporation
// https://www.iana.org/domains/root/db/dot.html
dot

// download : dot Support Limited
// https://www.iana.org/domains/root/db/download.html
download

// drive : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/drive.html
drive

// dtv : Dish DBS Corporation
// https://www.iana.org/domains/root/db/dtv.html
dtv

// dubai : Dubai Smart Government Department
// https://www.iana.org/domains/root/db/dubai.html
dubai

// dupont : DuPont Specialty Products USA, LLC
// https://www.iana.org/domains/root/db/dupont.html
dupont

// durban : ZA Central Registry NPC trading as ZA Central Registry
// https://www.iana.org/domains/root/db/durban.html
durban

// dvag : Deutsche Verm\xF6gensberatung Aktiengesellschaft DVAG
// https://www.iana.org/domains/root/db/dvag.html
dvag

// dvr : DISH Technologies L.L.C.
// https://www.iana.org/domains/root/db/dvr.html
dvr

// earth : Interlink Systems Innovation Institute K.K.
// https://www.iana.org/domains/root/db/earth.html
earth

// eat : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/eat.html
eat

// eco : Big Room Inc.
// https://www.iana.org/domains/root/db/eco.html
eco

// edeka : EDEKA Verband kaufm\xE4nnischer Genossenschaften e.V.
// https://www.iana.org/domains/root/db/edeka.html
edeka

// education : Binky Moon, LLC
// https://www.iana.org/domains/root/db/education.html
education

// email : Binky Moon, LLC
// https://www.iana.org/domains/root/db/email.html
email

// emerck : Merck KGaA
// https://www.iana.org/domains/root/db/emerck.html
emerck

// energy : Binky Moon, LLC
// https://www.iana.org/domains/root/db/energy.html
energy

// engineer : Dog Beach, LLC
// https://www.iana.org/domains/root/db/engineer.html
engineer

// engineering : Binky Moon, LLC
// https://www.iana.org/domains/root/db/engineering.html
engineering

// enterprises : Binky Moon, LLC
// https://www.iana.org/domains/root/db/enterprises.html
enterprises

// epson : Seiko Epson Corporation
// https://www.iana.org/domains/root/db/epson.html
epson

// equipment : Binky Moon, LLC
// https://www.iana.org/domains/root/db/equipment.html
equipment

// ericsson : Telefonaktiebolaget L M Ericsson
// https://www.iana.org/domains/root/db/ericsson.html
ericsson

// erni : ERNI Group Holding AG
// https://www.iana.org/domains/root/db/erni.html
erni

// esq : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/esq.html
esq

// estate : Binky Moon, LLC
// https://www.iana.org/domains/root/db/estate.html
estate

// eurovision : European Broadcasting Union (EBU)
// https://www.iana.org/domains/root/db/eurovision.html
eurovision

// eus : Puntueus Fundazioa
// https://www.iana.org/domains/root/db/eus.html
eus

// events : Binky Moon, LLC
// https://www.iana.org/domains/root/db/events.html
events

// exchange : Binky Moon, LLC
// https://www.iana.org/domains/root/db/exchange.html
exchange

// expert : Binky Moon, LLC
// https://www.iana.org/domains/root/db/expert.html
expert

// exposed : Binky Moon, LLC
// https://www.iana.org/domains/root/db/exposed.html
exposed

// express : Binky Moon, LLC
// https://www.iana.org/domains/root/db/express.html
express

// extraspace : Extra Space Storage LLC
// https://www.iana.org/domains/root/db/extraspace.html
extraspace

// fage : Fage International S.A.
// https://www.iana.org/domains/root/db/fage.html
fage

// fail : Binky Moon, LLC
// https://www.iana.org/domains/root/db/fail.html
fail

// fairwinds : FairWinds Partners, LLC
// https://www.iana.org/domains/root/db/fairwinds.html
fairwinds

// faith : dot Faith Limited
// https://www.iana.org/domains/root/db/faith.html
faith

// family : Dog Beach, LLC
// https://www.iana.org/domains/root/db/family.html
family

// fan : Dog Beach, LLC
// https://www.iana.org/domains/root/db/fan.html
fan

// fans : ZDNS International Limited
// https://www.iana.org/domains/root/db/fans.html
fans

// farm : Binky Moon, LLC
// https://www.iana.org/domains/root/db/farm.html
farm

// farmers : Farmers Insurance Exchange
// https://www.iana.org/domains/root/db/farmers.html
farmers

// fashion : Registry Services, LLC
// https://www.iana.org/domains/root/db/fashion.html
fashion

// fast : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/fast.html
fast

// fedex : Federal Express Corporation
// https://www.iana.org/domains/root/db/fedex.html
fedex

// feedback : Top Level Spectrum, Inc.
// https://www.iana.org/domains/root/db/feedback.html
feedback

// ferrari : Fiat Chrysler Automobiles N.V.
// https://www.iana.org/domains/root/db/ferrari.html
ferrari

// ferrero : Ferrero Trading Lux S.A.
// https://www.iana.org/domains/root/db/ferrero.html
ferrero

// fidelity : Fidelity Brokerage Services LLC
// https://www.iana.org/domains/root/db/fidelity.html
fidelity

// fido : Rogers Communications Canada Inc.
// https://www.iana.org/domains/root/db/fido.html
fido

// film : Motion Picture Domain Registry Pty Ltd
// https://www.iana.org/domains/root/db/film.html
film

// final : N\xFAcleo de Informa\xE7\xE3o e Coordena\xE7\xE3o do Ponto BR - NIC.br
// https://www.iana.org/domains/root/db/final.html
final

// finance : Binky Moon, LLC
// https://www.iana.org/domains/root/db/finance.html
finance

// financial : Binky Moon, LLC
// https://www.iana.org/domains/root/db/financial.html
financial

// fire : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/fire.html
fire

// firestone : Bridgestone Licensing Services, Inc
// https://www.iana.org/domains/root/db/firestone.html
firestone

// firmdale : Firmdale Holdings Limited
// https://www.iana.org/domains/root/db/firmdale.html
firmdale

// fish : Binky Moon, LLC
// https://www.iana.org/domains/root/db/fish.html
fish

// fishing : Registry Services, LLC
// https://www.iana.org/domains/root/db/fishing.html
fishing

// fit : Registry Services, LLC
// https://www.iana.org/domains/root/db/fit.html
fit

// fitness : Binky Moon, LLC
// https://www.iana.org/domains/root/db/fitness.html
fitness

// flickr : Flickr, Inc.
// https://www.iana.org/domains/root/db/flickr.html
flickr

// flights : Binky Moon, LLC
// https://www.iana.org/domains/root/db/flights.html
flights

// flir : FLIR Systems, Inc.
// https://www.iana.org/domains/root/db/flir.html
flir

// florist : Binky Moon, LLC
// https://www.iana.org/domains/root/db/florist.html
florist

// flowers : XYZ.COM LLC
// https://www.iana.org/domains/root/db/flowers.html
flowers

// fly : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/fly.html
fly

// foo : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/foo.html
foo

// food : Internet Naming Company LLC
// https://www.iana.org/domains/root/db/food.html
food

// football : Binky Moon, LLC
// https://www.iana.org/domains/root/db/football.html
football

// ford : Ford Motor Company
// https://www.iana.org/domains/root/db/ford.html
ford

// forex : Dog Beach, LLC
// https://www.iana.org/domains/root/db/forex.html
forex

// forsale : Dog Beach, LLC
// https://www.iana.org/domains/root/db/forsale.html
forsale

// forum : Waterford Limited
// https://www.iana.org/domains/root/db/forum.html
forum

// foundation : Public Interest Registry
// https://www.iana.org/domains/root/db/foundation.html
foundation

// fox : FOX Registry, LLC
// https://www.iana.org/domains/root/db/fox.html
fox

// free : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/free.html
free

// fresenius : Fresenius Immobilien-Verwaltungs-GmbH
// https://www.iana.org/domains/root/db/fresenius.html
fresenius

// frl : FRLregistry B.V.
// https://www.iana.org/domains/root/db/frl.html
frl

// frogans : OP3FT
// https://www.iana.org/domains/root/db/frogans.html
frogans

// frontier : Frontier Communications Corporation
// https://www.iana.org/domains/root/db/frontier.html
frontier

// ftr : Frontier Communications Corporation
// https://www.iana.org/domains/root/db/ftr.html
ftr

// fujitsu : Fujitsu Limited
// https://www.iana.org/domains/root/db/fujitsu.html
fujitsu

// fun : Radix Technologies Inc SEZC
// https://www.iana.org/domains/root/db/fun.html
fun

// fund : Binky Moon, LLC
// https://www.iana.org/domains/root/db/fund.html
fund

// furniture : Binky Moon, LLC
// https://www.iana.org/domains/root/db/furniture.html
furniture

// futbol : Dog Beach, LLC
// https://www.iana.org/domains/root/db/futbol.html
futbol

// fyi : Binky Moon, LLC
// https://www.iana.org/domains/root/db/fyi.html
fyi

// gal : Asociaci\xF3n puntoGAL
// https://www.iana.org/domains/root/db/gal.html
gal

// gallery : Binky Moon, LLC
// https://www.iana.org/domains/root/db/gallery.html
gallery

// gallo : Gallo Vineyards, Inc.
// https://www.iana.org/domains/root/db/gallo.html
gallo

// gallup : Gallup, Inc.
// https://www.iana.org/domains/root/db/gallup.html
gallup

// game : XYZ.COM LLC
// https://www.iana.org/domains/root/db/game.html
game

// games : Dog Beach, LLC
// https://www.iana.org/domains/root/db/games.html
games

// gap : The Gap, Inc.
// https://www.iana.org/domains/root/db/gap.html
gap

// garden : Registry Services, LLC
// https://www.iana.org/domains/root/db/garden.html
garden

// gay : Registry Services, LLC
// https://www.iana.org/domains/root/db/gay.html
gay

// gbiz : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/gbiz.html
gbiz

// gdn : Joint Stock Company "Navigation-information systems"
// https://www.iana.org/domains/root/db/gdn.html
gdn

// gea : GEA Group Aktiengesellschaft
// https://www.iana.org/domains/root/db/gea.html
gea

// gent : Easyhost BV
// https://www.iana.org/domains/root/db/gent.html
gent

// genting : Resorts World Inc Pte. Ltd.
// https://www.iana.org/domains/root/db/genting.html
genting

// george : Wal-Mart Stores, Inc.
// https://www.iana.org/domains/root/db/george.html
george

// ggee : GMO Internet, Inc.
// https://www.iana.org/domains/root/db/ggee.html
ggee

// gift : DotGift, LLC
// https://www.iana.org/domains/root/db/gift.html
gift

// gifts : Binky Moon, LLC
// https://www.iana.org/domains/root/db/gifts.html
gifts

// gives : Public Interest Registry
// https://www.iana.org/domains/root/db/gives.html
gives

// giving : Public Interest Registry
// https://www.iana.org/domains/root/db/giving.html
giving

// glass : Binky Moon, LLC
// https://www.iana.org/domains/root/db/glass.html
glass

// gle : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/gle.html
gle

// global : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/global.html
global

// globo : Globo Comunica\xE7\xE3o e Participa\xE7\xF5es S.A
// https://www.iana.org/domains/root/db/globo.html
globo

// gmail : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/gmail.html
gmail

// gmbh : Binky Moon, LLC
// https://www.iana.org/domains/root/db/gmbh.html
gmbh

// gmo : GMO Internet, Inc.
// https://www.iana.org/domains/root/db/gmo.html
gmo

// gmx : 1&1 Mail & Media GmbH
// https://www.iana.org/domains/root/db/gmx.html
gmx

// godaddy : Go Daddy East, LLC
// https://www.iana.org/domains/root/db/godaddy.html
godaddy

// gold : Binky Moon, LLC
// https://www.iana.org/domains/root/db/gold.html
gold

// goldpoint : YODOBASHI CAMERA CO.,LTD.
// https://www.iana.org/domains/root/db/goldpoint.html
goldpoint

// golf : Binky Moon, LLC
// https://www.iana.org/domains/root/db/golf.html
golf

// goodyear : The Goodyear Tire & Rubber Company
// https://www.iana.org/domains/root/db/goodyear.html
goodyear

// goog : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/goog.html
goog

// google : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/google.html
google

// gop : Republican State Leadership Committee, Inc.
// https://www.iana.org/domains/root/db/gop.html
gop

// got : Jolly Host, LLC
// https://www.iana.org/domains/root/db/got.html
got

// grainger : Grainger Registry Services, LLC
// https://www.iana.org/domains/root/db/grainger.html
grainger

// graphics : Binky Moon, LLC
// https://www.iana.org/domains/root/db/graphics.html
graphics

// gratis : Binky Moon, LLC
// https://www.iana.org/domains/root/db/gratis.html
gratis

// green : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/green.html
green

// gripe : Binky Moon, LLC
// https://www.iana.org/domains/root/db/gripe.html
gripe

// grocery : Wal-Mart Stores, Inc.
// https://www.iana.org/domains/root/db/grocery.html
grocery

// group : Binky Moon, LLC
// https://www.iana.org/domains/root/db/group.html
group

// gucci : Guccio Gucci S.p.a.
// https://www.iana.org/domains/root/db/gucci.html
gucci

// guge : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/guge.html
guge

// guide : Binky Moon, LLC
// https://www.iana.org/domains/root/db/guide.html
guide

// guitars : XYZ.COM LLC
// https://www.iana.org/domains/root/db/guitars.html
guitars

// guru : Binky Moon, LLC
// https://www.iana.org/domains/root/db/guru.html
guru

// hair : XYZ.COM LLC
// https://www.iana.org/domains/root/db/hair.html
hair

// hamburg : Hamburg Top-Level-Domain GmbH
// https://www.iana.org/domains/root/db/hamburg.html
hamburg

// hangout : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/hangout.html
hangout

// haus : Dog Beach, LLC
// https://www.iana.org/domains/root/db/haus.html
haus

// hbo : HBO Registry Services, Inc.
// https://www.iana.org/domains/root/db/hbo.html
hbo

// hdfc : HDFC BANK LIMITED
// https://www.iana.org/domains/root/db/hdfc.html
hdfc

// hdfcbank : HDFC BANK LIMITED
// https://www.iana.org/domains/root/db/hdfcbank.html
hdfcbank

// health : Registry Services, LLC
// https://www.iana.org/domains/root/db/health.html
health

// healthcare : Binky Moon, LLC
// https://www.iana.org/domains/root/db/healthcare.html
healthcare

// help : Innovation service Limited
// https://www.iana.org/domains/root/db/help.html
help

// here : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/here.html
here

// hermes : HERMES INTERNATIONAL
// https://www.iana.org/domains/root/db/hermes.html
hermes

// hiphop : Dot Hip Hop, LLC
// https://www.iana.org/domains/root/db/hiphop.html
hiphop

// hisamitsu : Hisamitsu Pharmaceutical Co.,Inc.
// https://www.iana.org/domains/root/db/hisamitsu.html
hisamitsu

// hitachi : Hitachi, Ltd.
// https://www.iana.org/domains/root/db/hitachi.html
hitachi

// hiv : Internet Naming Company LLC
// https://www.iana.org/domains/root/db/hiv.html
hiv

// hkt : PCCW-HKT DataCom Services Limited
// https://www.iana.org/domains/root/db/hkt.html
hkt

// hockey : Binky Moon, LLC
// https://www.iana.org/domains/root/db/hockey.html
hockey

// holdings : Binky Moon, LLC
// https://www.iana.org/domains/root/db/holdings.html
holdings

// holiday : Binky Moon, LLC
// https://www.iana.org/domains/root/db/holiday.html
holiday

// homedepot : Home Depot Product Authority, LLC
// https://www.iana.org/domains/root/db/homedepot.html
homedepot

// homegoods : The TJX Companies, Inc.
// https://www.iana.org/domains/root/db/homegoods.html
homegoods

// homes : XYZ.COM LLC
// https://www.iana.org/domains/root/db/homes.html
homes

// homesense : The TJX Companies, Inc.
// https://www.iana.org/domains/root/db/homesense.html
homesense

// honda : Honda Motor Co., Ltd.
// https://www.iana.org/domains/root/db/honda.html
honda

// horse : Registry Services, LLC
// https://www.iana.org/domains/root/db/horse.html
horse

// hospital : Binky Moon, LLC
// https://www.iana.org/domains/root/db/hospital.html
hospital

// host : Radix Technologies Inc SEZC
// https://www.iana.org/domains/root/db/host.html
host

// hosting : XYZ.COM LLC
// https://www.iana.org/domains/root/db/hosting.html
hosting

// hot : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/hot.html
hot

// hotel : HOTEL Top-Level-Domain S.a.r.l
// https://www.iana.org/domains/root/db/hotel.html
hotel

// hotels : Booking.com B.V.
// https://www.iana.org/domains/root/db/hotels.html
hotels

// hotmail : Microsoft Corporation
// https://www.iana.org/domains/root/db/hotmail.html
hotmail

// house : Binky Moon, LLC
// https://www.iana.org/domains/root/db/house.html
house

// how : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/how.html
how

// hsbc : HSBC Global Services (UK) Limited
// https://www.iana.org/domains/root/db/hsbc.html
hsbc

// hughes : Hughes Satellite Systems Corporation
// https://www.iana.org/domains/root/db/hughes.html
hughes

// hyatt : Hyatt GTLD, L.L.C.
// https://www.iana.org/domains/root/db/hyatt.html
hyatt

// hyundai : Hyundai Motor Company
// https://www.iana.org/domains/root/db/hyundai.html
hyundai

// ibm : International Business Machines Corporation
// https://www.iana.org/domains/root/db/ibm.html
ibm

// icbc : Industrial and Commercial Bank of China Limited
// https://www.iana.org/domains/root/db/icbc.html
icbc

// ice : IntercontinentalExchange, Inc.
// https://www.iana.org/domains/root/db/ice.html
ice

// icu : ShortDot SA
// https://www.iana.org/domains/root/db/icu.html
icu

// ieee : IEEE Global LLC
// https://www.iana.org/domains/root/db/ieee.html
ieee

// ifm : ifm electronic gmbh
// https://www.iana.org/domains/root/db/ifm.html
ifm

// ikano : Ikano S.A.
// https://www.iana.org/domains/root/db/ikano.html
ikano

// imamat : Fondation Aga Khan (Aga Khan Foundation)
// https://www.iana.org/domains/root/db/imamat.html
imamat

// imdb : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/imdb.html
imdb

// immo : Binky Moon, LLC
// https://www.iana.org/domains/root/db/immo.html
immo

// immobilien : Dog Beach, LLC
// https://www.iana.org/domains/root/db/immobilien.html
immobilien

// inc : Intercap Registry Inc.
// https://www.iana.org/domains/root/db/inc.html
inc

// industries : Binky Moon, LLC
// https://www.iana.org/domains/root/db/industries.html
industries

// infiniti : NISSAN MOTOR CO., LTD.
// https://www.iana.org/domains/root/db/infiniti.html
infiniti

// ing : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/ing.html
ing

// ink : Registry Services, LLC
// https://www.iana.org/domains/root/db/ink.html
ink

// institute : Binky Moon, LLC
// https://www.iana.org/domains/root/db/institute.html
institute

// insurance : fTLD Registry Services LLC
// https://www.iana.org/domains/root/db/insurance.html
insurance

// insure : Binky Moon, LLC
// https://www.iana.org/domains/root/db/insure.html
insure

// international : Binky Moon, LLC
// https://www.iana.org/domains/root/db/international.html
international

// intuit : Intuit Administrative Services, Inc.
// https://www.iana.org/domains/root/db/intuit.html
intuit

// investments : Binky Moon, LLC
// https://www.iana.org/domains/root/db/investments.html
investments

// ipiranga : Ipiranga Produtos de Petroleo S.A.
// https://www.iana.org/domains/root/db/ipiranga.html
ipiranga

// irish : Binky Moon, LLC
// https://www.iana.org/domains/root/db/irish.html
irish

// ismaili : Fondation Aga Khan (Aga Khan Foundation)
// https://www.iana.org/domains/root/db/ismaili.html
ismaili

// ist : Istanbul Metropolitan Municipality
// https://www.iana.org/domains/root/db/ist.html
ist

// istanbul : Istanbul Metropolitan Municipality
// https://www.iana.org/domains/root/db/istanbul.html
istanbul

// itau : Itau Unibanco Holding S.A.
// https://www.iana.org/domains/root/db/itau.html
itau

// itv : ITV Services Limited
// https://www.iana.org/domains/root/db/itv.html
itv

// jaguar : Jaguar Land Rover Ltd
// https://www.iana.org/domains/root/db/jaguar.html
jaguar

// java : Oracle Corporation
// https://www.iana.org/domains/root/db/java.html
java

// jcb : JCB Co., Ltd.
// https://www.iana.org/domains/root/db/jcb.html
jcb

// jeep : FCA US LLC.
// https://www.iana.org/domains/root/db/jeep.html
jeep

// jetzt : Binky Moon, LLC
// https://www.iana.org/domains/root/db/jetzt.html
jetzt

// jewelry : Binky Moon, LLC
// https://www.iana.org/domains/root/db/jewelry.html
jewelry

// jio : Reliance Industries Limited
// https://www.iana.org/domains/root/db/jio.html
jio

// jll : Jones Lang LaSalle Incorporated
// https://www.iana.org/domains/root/db/jll.html
jll

// jmp : Matrix IP LLC
// https://www.iana.org/domains/root/db/jmp.html
jmp

// jnj : Johnson & Johnson Services, Inc.
// https://www.iana.org/domains/root/db/jnj.html
jnj

// joburg : ZA Central Registry NPC trading as ZA Central Registry
// https://www.iana.org/domains/root/db/joburg.html
joburg

// jot : Jolly Host, LLC
// https://www.iana.org/domains/root/db/jot.html
jot

// joy : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/joy.html
joy

// jpmorgan : JPMorgan Chase Bank, National Association
// https://www.iana.org/domains/root/db/jpmorgan.html
jpmorgan

// jprs : Japan Registry Services Co., Ltd.
// https://www.iana.org/domains/root/db/jprs.html
jprs

// juegos : Dog Beach, LLC
// https://www.iana.org/domains/root/db/juegos.html
juegos

// kaufen : Dog Beach, LLC
// https://www.iana.org/domains/root/db/kaufen.html
kaufen

// kddi : KDDI CORPORATION
// https://www.iana.org/domains/root/db/kddi.html
kddi

// kerryhotels : Kerry Trading Co. Limited
// https://www.iana.org/domains/root/db/kerryhotels.html
kerryhotels

// kerryproperties : Kerry Trading Co. Limited
// https://www.iana.org/domains/root/db/kerryproperties.html
kerryproperties

// kfh : Kuwait Finance House
// https://www.iana.org/domains/root/db/kfh.html
kfh

// kia : KIA MOTORS CORPORATION
// https://www.iana.org/domains/root/db/kia.html
kia

// kids : DotKids Foundation Limited
// https://www.iana.org/domains/root/db/kids.html
kids

// kim : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/kim.html
kim

// kindle : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/kindle.html
kindle

// kitchen : Binky Moon, LLC
// https://www.iana.org/domains/root/db/kitchen.html
kitchen

// kiwi : DOT KIWI LIMITED
// https://www.iana.org/domains/root/db/kiwi.html
kiwi

// koeln : domainworx Service & Management GmbH
// https://www.iana.org/domains/root/db/koeln.html
koeln

// komatsu : Komatsu Ltd.
// https://www.iana.org/domains/root/db/komatsu.html
komatsu

// kosher : Kosher Marketing Assets LLC
// https://www.iana.org/domains/root/db/kosher.html
kosher

// kpmg : KPMG International Cooperative (KPMG International Genossenschaft)
// https://www.iana.org/domains/root/db/kpmg.html
kpmg

// kpn : Koninklijke KPN N.V.
// https://www.iana.org/domains/root/db/kpn.html
kpn

// krd : KRG Department of Information Technology
// https://www.iana.org/domains/root/db/krd.html
krd

// kred : KredTLD Pty Ltd
// https://www.iana.org/domains/root/db/kred.html
kred

// kuokgroup : Kerry Trading Co. Limited
// https://www.iana.org/domains/root/db/kuokgroup.html
kuokgroup

// kyoto : Academic Institution: The University of Informatics
// https://www.iana.org/domains/root/db/kyoto.html
kyoto

// lacaixa : Fundaci\xF3n Bancaria Caixa d\u2019Estalvis i Pensions de Barcelona, \u201Cla Caixa\u201D
// https://www.iana.org/domains/root/db/lacaixa.html
lacaixa

// lamborghini : Automobili Lamborghini S.p.A.
// https://www.iana.org/domains/root/db/lamborghini.html
lamborghini

// lamer : The Est\xE9e Lauder Companies Inc.
// https://www.iana.org/domains/root/db/lamer.html
lamer

// land : Binky Moon, LLC
// https://www.iana.org/domains/root/db/land.html
land

// landrover : Jaguar Land Rover Ltd
// https://www.iana.org/domains/root/db/landrover.html
landrover

// lanxess : LANXESS Corporation
// https://www.iana.org/domains/root/db/lanxess.html
lanxess

// lasalle : Jones Lang LaSalle Incorporated
// https://www.iana.org/domains/root/db/lasalle.html
lasalle

// lat : XYZ.COM LLC
// https://www.iana.org/domains/root/db/lat.html
lat

// latino : Dish DBS Corporation
// https://www.iana.org/domains/root/db/latino.html
latino

// latrobe : La Trobe University
// https://www.iana.org/domains/root/db/latrobe.html
latrobe

// law : Registry Services, LLC
// https://www.iana.org/domains/root/db/law.html
law

// lawyer : Dog Beach, LLC
// https://www.iana.org/domains/root/db/lawyer.html
lawyer

// lds : IRI Domain Management, LLC
// https://www.iana.org/domains/root/db/lds.html
lds

// lease : Binky Moon, LLC
// https://www.iana.org/domains/root/db/lease.html
lease

// leclerc : A.C.D. LEC Association des Centres Distributeurs Edouard Leclerc
// https://www.iana.org/domains/root/db/leclerc.html
leclerc

// lefrak : LeFrak Organization, Inc.
// https://www.iana.org/domains/root/db/lefrak.html
lefrak

// legal : Binky Moon, LLC
// https://www.iana.org/domains/root/db/legal.html
legal

// lego : LEGO Juris A/S
// https://www.iana.org/domains/root/db/lego.html
lego

// lexus : TOYOTA MOTOR CORPORATION
// https://www.iana.org/domains/root/db/lexus.html
lexus

// lgbt : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/lgbt.html
lgbt

// lidl : Schwarz Domains und Services GmbH & Co. KG
// https://www.iana.org/domains/root/db/lidl.html
lidl

// life : Binky Moon, LLC
// https://www.iana.org/domains/root/db/life.html
life

// lifeinsurance : American Council of Life Insurers
// https://www.iana.org/domains/root/db/lifeinsurance.html
lifeinsurance

// lifestyle : Internet Naming Company LLC
// https://www.iana.org/domains/root/db/lifestyle.html
lifestyle

// lighting : Binky Moon, LLC
// https://www.iana.org/domains/root/db/lighting.html
lighting

// like : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/like.html
like

// lilly : Eli Lilly and Company
// https://www.iana.org/domains/root/db/lilly.html
lilly

// limited : Binky Moon, LLC
// https://www.iana.org/domains/root/db/limited.html
limited

// limo : Binky Moon, LLC
// https://www.iana.org/domains/root/db/limo.html
limo

// lincoln : Ford Motor Company
// https://www.iana.org/domains/root/db/lincoln.html
lincoln

// link : Nova Registry Ltd
// https://www.iana.org/domains/root/db/link.html
link

// live : Dog Beach, LLC
// https://www.iana.org/domains/root/db/live.html
live

// living : Internet Naming Company LLC
// https://www.iana.org/domains/root/db/living.html
living

// llc : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/llc.html
llc

// llp : Intercap Registry Inc.
// https://www.iana.org/domains/root/db/llp.html
llp

// loan : dot Loan Limited
// https://www.iana.org/domains/root/db/loan.html
loan

// loans : Binky Moon, LLC
// https://www.iana.org/domains/root/db/loans.html
loans

// locker : Orange Domains LLC
// https://www.iana.org/domains/root/db/locker.html
locker

// locus : Locus Analytics LLC
// https://www.iana.org/domains/root/db/locus.html
locus

// lol : XYZ.COM LLC
// https://www.iana.org/domains/root/db/lol.html
lol

// london : Dot London Domains Limited
// https://www.iana.org/domains/root/db/london.html
london

// lotte : Lotte Holdings Co., Ltd.
// https://www.iana.org/domains/root/db/lotte.html
lotte

// lotto : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/lotto.html
lotto

// love : Waterford Limited
// https://www.iana.org/domains/root/db/love.html
love

// lpl : LPL Holdings, Inc.
// https://www.iana.org/domains/root/db/lpl.html
lpl

// lplfinancial : LPL Holdings, Inc.
// https://www.iana.org/domains/root/db/lplfinancial.html
lplfinancial

// ltd : Binky Moon, LLC
// https://www.iana.org/domains/root/db/ltd.html
ltd

// ltda : InterNetX, Corp
// https://www.iana.org/domains/root/db/ltda.html
ltda

// lundbeck : H. Lundbeck A/S
// https://www.iana.org/domains/root/db/lundbeck.html
lundbeck

// luxe : Registry Services, LLC
// https://www.iana.org/domains/root/db/luxe.html
luxe

// luxury : Luxury Partners, LLC
// https://www.iana.org/domains/root/db/luxury.html
luxury

// madrid : Comunidad de Madrid
// https://www.iana.org/domains/root/db/madrid.html
madrid

// maif : Mutuelle Assurance Instituteur France (MAIF)
// https://www.iana.org/domains/root/db/maif.html
maif

// maison : Binky Moon, LLC
// https://www.iana.org/domains/root/db/maison.html
maison

// makeup : XYZ.COM LLC
// https://www.iana.org/domains/root/db/makeup.html
makeup

// man : MAN Truck & Bus SE
// https://www.iana.org/domains/root/db/man.html
man

// management : Binky Moon, LLC
// https://www.iana.org/domains/root/db/management.html
management

// mango : PUNTO FA S.L.
// https://www.iana.org/domains/root/db/mango.html
mango

// map : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/map.html
map

// market : Dog Beach, LLC
// https://www.iana.org/domains/root/db/market.html
market

// marketing : Binky Moon, LLC
// https://www.iana.org/domains/root/db/marketing.html
marketing

// markets : Dog Beach, LLC
// https://www.iana.org/domains/root/db/markets.html
markets

// marriott : Marriott Worldwide Corporation
// https://www.iana.org/domains/root/db/marriott.html
marriott

// marshalls : The TJX Companies, Inc.
// https://www.iana.org/domains/root/db/marshalls.html
marshalls

// mattel : Mattel IT Services, Inc.
// https://www.iana.org/domains/root/db/mattel.html
mattel

// mba : Binky Moon, LLC
// https://www.iana.org/domains/root/db/mba.html
mba

// mckinsey : McKinsey Holdings, Inc.
// https://www.iana.org/domains/root/db/mckinsey.html
mckinsey

// med : Medistry LLC
// https://www.iana.org/domains/root/db/med.html
med

// media : Binky Moon, LLC
// https://www.iana.org/domains/root/db/media.html
media

// meet : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/meet.html
meet

// melbourne : The Crown in right of the State of Victoria, represented by its Department of State Development, Business and Innovation
// https://www.iana.org/domains/root/db/melbourne.html
melbourne

// meme : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/meme.html
meme

// memorial : Dog Beach, LLC
// https://www.iana.org/domains/root/db/memorial.html
memorial

// men : Exclusive Registry Limited
// https://www.iana.org/domains/root/db/men.html
men

// menu : Dot Menu Registry, LLC
// https://www.iana.org/domains/root/db/menu.html
menu

// merck : Merck Registry Holdings, Inc.
// https://www.iana.org/domains/root/db/merck.html
merck

// merckmsd : MSD Registry Holdings, Inc.
// https://www.iana.org/domains/root/db/merckmsd.html
merckmsd

// miami : Registry Services, LLC
// https://www.iana.org/domains/root/db/miami.html
miami

// microsoft : Microsoft Corporation
// https://www.iana.org/domains/root/db/microsoft.html
microsoft

// mini : Bayerische Motoren Werke Aktiengesellschaft
// https://www.iana.org/domains/root/db/mini.html
mini

// mint : Intuit Administrative Services, Inc.
// https://www.iana.org/domains/root/db/mint.html
mint

// mit : Massachusetts Institute of Technology
// https://www.iana.org/domains/root/db/mit.html
mit

// mitsubishi : Mitsubishi Corporation
// https://www.iana.org/domains/root/db/mitsubishi.html
mitsubishi

// mlb : MLB Advanced Media DH, LLC
// https://www.iana.org/domains/root/db/mlb.html
mlb

// mls : The Canadian Real Estate Association
// https://www.iana.org/domains/root/db/mls.html
mls

// mma : MMA IARD
// https://www.iana.org/domains/root/db/mma.html
mma

// mobile : Dish DBS Corporation
// https://www.iana.org/domains/root/db/mobile.html
mobile

// moda : Dog Beach, LLC
// https://www.iana.org/domains/root/db/moda.html
moda

// moe : Interlink Systems Innovation Institute K.K.
// https://www.iana.org/domains/root/db/moe.html
moe

// moi : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/moi.html
moi

// mom : XYZ.COM LLC
// https://www.iana.org/domains/root/db/mom.html
mom

// monash : Monash University
// https://www.iana.org/domains/root/db/monash.html
monash

// money : Binky Moon, LLC
// https://www.iana.org/domains/root/db/money.html
money

// monster : XYZ.COM LLC
// https://www.iana.org/domains/root/db/monster.html
monster

// mormon : IRI Domain Management, LLC
// https://www.iana.org/domains/root/db/mormon.html
mormon

// mortgage : Dog Beach, LLC
// https://www.iana.org/domains/root/db/mortgage.html
mortgage

// moscow : Foundation for Assistance for Internet Technologies and Infrastructure Development (FAITID)
// https://www.iana.org/domains/root/db/moscow.html
moscow

// moto : Motorola Trademark Holdings, LLC
// https://www.iana.org/domains/root/db/moto.html
moto

// motorcycles : XYZ.COM LLC
// https://www.iana.org/domains/root/db/motorcycles.html
motorcycles

// mov : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/mov.html
mov

// movie : Binky Moon, LLC
// https://www.iana.org/domains/root/db/movie.html
movie

// msd : MSD Registry Holdings, Inc.
// https://www.iana.org/domains/root/db/msd.html
msd

// mtn : MTN Dubai Limited
// https://www.iana.org/domains/root/db/mtn.html
mtn

// mtr : MTR Corporation Limited
// https://www.iana.org/domains/root/db/mtr.html
mtr

// music : DotMusic Limited
// https://www.iana.org/domains/root/db/music.html
music

// nab : National Australia Bank Limited
// https://www.iana.org/domains/root/db/nab.html
nab

// nagoya : GMO Registry, Inc.
// https://www.iana.org/domains/root/db/nagoya.html
nagoya

// navy : Dog Beach, LLC
// https://www.iana.org/domains/root/db/navy.html
navy

// nba : NBA REGISTRY, LLC
// https://www.iana.org/domains/root/db/nba.html
nba

// nec : NEC Corporation
// https://www.iana.org/domains/root/db/nec.html
nec

// netbank : COMMONWEALTH BANK OF AUSTRALIA
// https://www.iana.org/domains/root/db/netbank.html
netbank

// netflix : Netflix, Inc.
// https://www.iana.org/domains/root/db/netflix.html
netflix

// network : Binky Moon, LLC
// https://www.iana.org/domains/root/db/network.html
network

// neustar : NeuStar, Inc.
// https://www.iana.org/domains/root/db/neustar.html
neustar

// new : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/new.html
new

// news : Dog Beach, LLC
// https://www.iana.org/domains/root/db/news.html
news

// next : Next plc
// https://www.iana.org/domains/root/db/next.html
next

// nextdirect : Next plc
// https://www.iana.org/domains/root/db/nextdirect.html
nextdirect

// nexus : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/nexus.html
nexus

// nfl : NFL Reg Ops LLC
// https://www.iana.org/domains/root/db/nfl.html
nfl

// ngo : Public Interest Registry
// https://www.iana.org/domains/root/db/ngo.html
ngo

// nhk : Japan Broadcasting Corporation (NHK)
// https://www.iana.org/domains/root/db/nhk.html
nhk

// nico : DWANGO Co., Ltd.
// https://www.iana.org/domains/root/db/nico.html
nico

// nike : NIKE, Inc.
// https://www.iana.org/domains/root/db/nike.html
nike

// nikon : NIKON CORPORATION
// https://www.iana.org/domains/root/db/nikon.html
nikon

// ninja : Dog Beach, LLC
// https://www.iana.org/domains/root/db/ninja.html
ninja

// nissan : NISSAN MOTOR CO., LTD.
// https://www.iana.org/domains/root/db/nissan.html
nissan

// nissay : Nippon Life Insurance Company
// https://www.iana.org/domains/root/db/nissay.html
nissay

// nokia : Nokia Corporation
// https://www.iana.org/domains/root/db/nokia.html
nokia

// norton : Gen Digital Inc.
// https://www.iana.org/domains/root/db/norton.html
norton

// now : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/now.html
now

// nowruz
// https://www.iana.org/domains/root/db/nowruz.html
nowruz

// nowtv : Starbucks (HK) Limited
// https://www.iana.org/domains/root/db/nowtv.html
nowtv

// nra : National Rifle Association of America
// https://www.iana.org/domains/root/db/nra.html
nra

// nrw : Minds + Machines GmbH
// https://www.iana.org/domains/root/db/nrw.html
nrw

// ntt : NIPPON TELEGRAPH AND TELEPHONE CORPORATION
// https://www.iana.org/domains/root/db/ntt.html
ntt

// nyc : The City of New York by and through the New York City Department of Information Technology & Telecommunications
// https://www.iana.org/domains/root/db/nyc.html
nyc

// obi : OBI Group Holding SE & Co. KGaA
// https://www.iana.org/domains/root/db/obi.html
obi

// observer : Fegistry, LLC
// https://www.iana.org/domains/root/db/observer.html
observer

// office : Microsoft Corporation
// https://www.iana.org/domains/root/db/office.html
office

// okinawa : BRregistry, Inc.
// https://www.iana.org/domains/root/db/okinawa.html
okinawa

// olayan : Competrol (Luxembourg) Sarl
// https://www.iana.org/domains/root/db/olayan.html
olayan

// olayangroup : Competrol (Luxembourg) Sarl
// https://www.iana.org/domains/root/db/olayangroup.html
olayangroup

// ollo : Dish DBS Corporation
// https://www.iana.org/domains/root/db/ollo.html
ollo

// omega : The Swatch Group Ltd
// https://www.iana.org/domains/root/db/omega.html
omega

// one : One.com A/S
// https://www.iana.org/domains/root/db/one.html
one

// ong : Public Interest Registry
// https://www.iana.org/domains/root/db/ong.html
ong

// onl : Jolly Host, LLC
// https://www.iana.org/domains/root/db/onl.html
onl

// online : Radix Technologies Inc SEZC
// https://www.iana.org/domains/root/db/online.html
online

// ooo : INFIBEAM AVENUES LIMITED
// https://www.iana.org/domains/root/db/ooo.html
ooo

// open : American Express Travel Related Services Company, Inc.
// https://www.iana.org/domains/root/db/open.html
open

// oracle : Oracle Corporation
// https://www.iana.org/domains/root/db/oracle.html
oracle

// orange : Orange Brand Services Limited
// https://www.iana.org/domains/root/db/orange.html
orange

// organic : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/organic.html
organic

// origins : The Est\xE9e Lauder Companies Inc.
// https://www.iana.org/domains/root/db/origins.html
origins

// osaka : Osaka Registry Co., Ltd.
// https://www.iana.org/domains/root/db/osaka.html
osaka

// otsuka : Otsuka Holdings Co., Ltd.
// https://www.iana.org/domains/root/db/otsuka.html
otsuka

// ott : Dish DBS Corporation
// https://www.iana.org/domains/root/db/ott.html
ott

// ovh : M\xE9diaBC
// https://www.iana.org/domains/root/db/ovh.html
ovh

// page : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/page.html
page

// panasonic : Panasonic Holdings Corporation
// https://www.iana.org/domains/root/db/panasonic.html
panasonic

// paris : City of Paris
// https://www.iana.org/domains/root/db/paris.html
paris

// pars
// https://www.iana.org/domains/root/db/pars.html
pars

// partners : Binky Moon, LLC
// https://www.iana.org/domains/root/db/partners.html
partners

// parts : Binky Moon, LLC
// https://www.iana.org/domains/root/db/parts.html
parts

// party : Blue Sky Registry Limited
// https://www.iana.org/domains/root/db/party.html
party

// pay : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/pay.html
pay

// pccw : PCCW Enterprises Limited
// https://www.iana.org/domains/root/db/pccw.html
pccw

// pet : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/pet.html
pet

// pfizer : Pfizer Inc.
// https://www.iana.org/domains/root/db/pfizer.html
pfizer

// pharmacy : National Association of Boards of Pharmacy
// https://www.iana.org/domains/root/db/pharmacy.html
pharmacy

// phd : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/phd.html
phd

// philips : Koninklijke Philips N.V.
// https://www.iana.org/domains/root/db/philips.html
philips

// phone : Dish DBS Corporation
// https://www.iana.org/domains/root/db/phone.html
phone

// photo : Registry Services, LLC
// https://www.iana.org/domains/root/db/photo.html
photo

// photography : Binky Moon, LLC
// https://www.iana.org/domains/root/db/photography.html
photography

// photos : Binky Moon, LLC
// https://www.iana.org/domains/root/db/photos.html
photos

// physio : PhysBiz Pty Ltd
// https://www.iana.org/domains/root/db/physio.html
physio

// pics : XYZ.COM LLC
// https://www.iana.org/domains/root/db/pics.html
pics

// pictet : Banque Pictet & Cie SA
// https://www.iana.org/domains/root/db/pictet.html
pictet

// pictures : Binky Moon, LLC
// https://www.iana.org/domains/root/db/pictures.html
pictures

// pid : Top Level Spectrum, Inc.
// https://www.iana.org/domains/root/db/pid.html
pid

// pin : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/pin.html
pin

// ping : Ping Registry Provider, Inc.
// https://www.iana.org/domains/root/db/ping.html
ping

// pink : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/pink.html
pink

// pioneer : Pioneer Corporation
// https://www.iana.org/domains/root/db/pioneer.html
pioneer

// pizza : Binky Moon, LLC
// https://www.iana.org/domains/root/db/pizza.html
pizza

// place : Binky Moon, LLC
// https://www.iana.org/domains/root/db/place.html
place

// play : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/play.html
play

// playstation : Sony Interactive Entertainment Inc.
// https://www.iana.org/domains/root/db/playstation.html
playstation

// plumbing : Binky Moon, LLC
// https://www.iana.org/domains/root/db/plumbing.html
plumbing

// plus : Binky Moon, LLC
// https://www.iana.org/domains/root/db/plus.html
plus

// pnc : PNC Domain Co., LLC
// https://www.iana.org/domains/root/db/pnc.html
pnc

// pohl : Deutsche Verm\xF6gensberatung Aktiengesellschaft DVAG
// https://www.iana.org/domains/root/db/pohl.html
pohl

// poker : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/poker.html
poker

// politie : Politie Nederland
// https://www.iana.org/domains/root/db/politie.html
politie

// porn : ICM Registry PN LLC
// https://www.iana.org/domains/root/db/porn.html
porn

// praxi : Praxi S.p.A.
// https://www.iana.org/domains/root/db/praxi.html
praxi

// press : Radix Technologies Inc SEZC
// https://www.iana.org/domains/root/db/press.html
press

// prime : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/prime.html
prime

// prod : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/prod.html
prod

// productions : Binky Moon, LLC
// https://www.iana.org/domains/root/db/productions.html
productions

// prof : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/prof.html
prof

// progressive : Progressive Casualty Insurance Company
// https://www.iana.org/domains/root/db/progressive.html
progressive

// promo : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/promo.html
promo

// properties : Binky Moon, LLC
// https://www.iana.org/domains/root/db/properties.html
properties

// property : Digital Property Infrastructure Limited
// https://www.iana.org/domains/root/db/property.html
property

// protection : XYZ.COM LLC
// https://www.iana.org/domains/root/db/protection.html
protection

// pru : Prudential Financial, Inc.
// https://www.iana.org/domains/root/db/pru.html
pru

// prudential : Prudential Financial, Inc.
// https://www.iana.org/domains/root/db/prudential.html
prudential

// pub : Dog Beach, LLC
// https://www.iana.org/domains/root/db/pub.html
pub

// pwc : PricewaterhouseCoopers LLP
// https://www.iana.org/domains/root/db/pwc.html
pwc

// qpon : dotQPON LLC
// https://www.iana.org/domains/root/db/qpon.html
qpon

// quebec : PointQu\xE9bec Inc
// https://www.iana.org/domains/root/db/quebec.html
quebec

// quest : XYZ.COM LLC
// https://www.iana.org/domains/root/db/quest.html
quest

// racing : Premier Registry Limited
// https://www.iana.org/domains/root/db/racing.html
racing

// radio : Digity, LLC
// https://www.iana.org/domains/root/db/radio.html
radio

// read : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/read.html
read

// realestate : dotRealEstate LLC
// https://www.iana.org/domains/root/db/realestate.html
realestate

// realtor : Real Estate Domains LLC
// https://www.iana.org/domains/root/db/realtor.html
realtor

// realty : Waterford Limited
// https://www.iana.org/domains/root/db/realty.html
realty

// recipes : Binky Moon, LLC
// https://www.iana.org/domains/root/db/recipes.html
recipes

// red : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/red.html
red

// redumbrella : Travelers TLD, LLC
// https://www.iana.org/domains/root/db/redumbrella.html
redumbrella

// rehab : Dog Beach, LLC
// https://www.iana.org/domains/root/db/rehab.html
rehab

// reise : Binky Moon, LLC
// https://www.iana.org/domains/root/db/reise.html
reise

// reisen : Binky Moon, LLC
// https://www.iana.org/domains/root/db/reisen.html
reisen

// reit : National Association of Real Estate Investment Trusts, Inc.
// https://www.iana.org/domains/root/db/reit.html
reit

// reliance : Reliance Industries Limited
// https://www.iana.org/domains/root/db/reliance.html
reliance

// ren : ZDNS International Limited
// https://www.iana.org/domains/root/db/ren.html
ren

// rent : XYZ.COM LLC
// https://www.iana.org/domains/root/db/rent.html
rent

// rentals : Binky Moon, LLC
// https://www.iana.org/domains/root/db/rentals.html
rentals

// repair : Binky Moon, LLC
// https://www.iana.org/domains/root/db/repair.html
repair

// report : Binky Moon, LLC
// https://www.iana.org/domains/root/db/report.html
report

// republican : Dog Beach, LLC
// https://www.iana.org/domains/root/db/republican.html
republican

// rest : Punto 2012 Sociedad Anonima Promotora de Inversion de Capital Variable
// https://www.iana.org/domains/root/db/rest.html
rest

// restaurant : Binky Moon, LLC
// https://www.iana.org/domains/root/db/restaurant.html
restaurant

// review : dot Review Limited
// https://www.iana.org/domains/root/db/review.html
review

// reviews : Dog Beach, LLC
// https://www.iana.org/domains/root/db/reviews.html
reviews

// rexroth : Robert Bosch GMBH
// https://www.iana.org/domains/root/db/rexroth.html
rexroth

// rich : iRegistry GmbH
// https://www.iana.org/domains/root/db/rich.html
rich

// richardli : Pacific Century Asset Management (HK) Limited
// https://www.iana.org/domains/root/db/richardli.html
richardli

// ricoh : Ricoh Company, Ltd.
// https://www.iana.org/domains/root/db/ricoh.html
ricoh

// ril : Reliance Industries Limited
// https://www.iana.org/domains/root/db/ril.html
ril

// rio : Empresa Municipal de Inform\xE1tica SA - IPLANRIO
// https://www.iana.org/domains/root/db/rio.html
rio

// rip : Dog Beach, LLC
// https://www.iana.org/domains/root/db/rip.html
rip

// rocks : Dog Beach, LLC
// https://www.iana.org/domains/root/db/rocks.html
rocks

// rodeo : Registry Services, LLC
// https://www.iana.org/domains/root/db/rodeo.html
rodeo

// rogers : Rogers Communications Canada Inc.
// https://www.iana.org/domains/root/db/rogers.html
rogers

// room : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/room.html
room

// rsvp : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/rsvp.html
rsvp

// rugby : World Rugby Strategic Developments Limited
// https://www.iana.org/domains/root/db/rugby.html
rugby

// ruhr : dotSaarland GmbH
// https://www.iana.org/domains/root/db/ruhr.html
ruhr

// run : Binky Moon, LLC
// https://www.iana.org/domains/root/db/run.html
run

// rwe : RWE AG
// https://www.iana.org/domains/root/db/rwe.html
rwe

// ryukyu : BRregistry, Inc.
// https://www.iana.org/domains/root/db/ryukyu.html
ryukyu

// saarland : dotSaarland GmbH
// https://www.iana.org/domains/root/db/saarland.html
saarland

// safe : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/safe.html
safe

// safety : Jolly Host, LLC
// https://www.iana.org/domains/root/db/safety.html
safety

// sakura : SAKURA Internet Inc.
// https://www.iana.org/domains/root/db/sakura.html
sakura

// sale : Dog Beach, LLC
// https://www.iana.org/domains/root/db/sale.html
sale

// salon : Binky Moon, LLC
// https://www.iana.org/domains/root/db/salon.html
salon

// samsclub : Wal-Mart Stores, Inc.
// https://www.iana.org/domains/root/db/samsclub.html
samsclub

// samsung : SAMSUNG SDS CO., LTD
// https://www.iana.org/domains/root/db/samsung.html
samsung

// sandvik : Sandvik AB
// https://www.iana.org/domains/root/db/sandvik.html
sandvik

// sandvikcoromant : Sandvik AB
// https://www.iana.org/domains/root/db/sandvikcoromant.html
sandvikcoromant

// sanofi : Sanofi
// https://www.iana.org/domains/root/db/sanofi.html
sanofi

// sap : SAP AG
// https://www.iana.org/domains/root/db/sap.html
sap

// sarl : Binky Moon, LLC
// https://www.iana.org/domains/root/db/sarl.html
sarl

// sas : Research IP LLC
// https://www.iana.org/domains/root/db/sas.html
sas

// save : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/save.html
save

// saxo : Saxo Bank A/S
// https://www.iana.org/domains/root/db/saxo.html
saxo

// sbi : STATE BANK OF INDIA
// https://www.iana.org/domains/root/db/sbi.html
sbi

// sbs : ShortDot SA
// https://www.iana.org/domains/root/db/sbs.html
sbs

// scb : The Siam Commercial Bank Public Company Limited ("SCB")
// https://www.iana.org/domains/root/db/scb.html
scb

// schaeffler : Schaeffler Technologies AG & Co. KG
// https://www.iana.org/domains/root/db/schaeffler.html
schaeffler

// schmidt : SCHMIDT GROUPE S.A.S.
// https://www.iana.org/domains/root/db/schmidt.html
schmidt

// scholarships : Scholarships.com, LLC
// https://www.iana.org/domains/root/db/scholarships.html
scholarships

// school : Binky Moon, LLC
// https://www.iana.org/domains/root/db/school.html
school

// schule : Binky Moon, LLC
// https://www.iana.org/domains/root/db/schule.html
schule

// schwarz : Schwarz Domains und Services GmbH & Co. KG
// https://www.iana.org/domains/root/db/schwarz.html
schwarz

// science : dot Science Limited
// https://www.iana.org/domains/root/db/science.html
science

// scot : Dot Scot Registry Limited
// https://www.iana.org/domains/root/db/scot.html
scot

// search : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/search.html
search

// seat : SEAT, S.A. (Sociedad Unipersonal)
// https://www.iana.org/domains/root/db/seat.html
seat

// secure : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/secure.html
secure

// security : XYZ.COM LLC
// https://www.iana.org/domains/root/db/security.html
security

// seek : Seek Limited
// https://www.iana.org/domains/root/db/seek.html
seek

// select : Registry Services, LLC
// https://www.iana.org/domains/root/db/select.html
select

// sener : Sener Ingenier\xEDa y Sistemas, S.A.
// https://www.iana.org/domains/root/db/sener.html
sener

// services : Binky Moon, LLC
// https://www.iana.org/domains/root/db/services.html
services

// seven : Seven West Media Ltd
// https://www.iana.org/domains/root/db/seven.html
seven

// sew : SEW-EURODRIVE GmbH & Co KG
// https://www.iana.org/domains/root/db/sew.html
sew

// sex : ICM Registry SX LLC
// https://www.iana.org/domains/root/db/sex.html
sex

// sexy : Internet Naming Company LLC
// https://www.iana.org/domains/root/db/sexy.html
sexy

// sfr : Societe Francaise du Radiotelephone - SFR
// https://www.iana.org/domains/root/db/sfr.html
sfr

// shangrila : Shangri\u2010La International Hotel Management Limited
// https://www.iana.org/domains/root/db/shangrila.html
shangrila

// sharp : Sharp Corporation
// https://www.iana.org/domains/root/db/sharp.html
sharp

// shell : Shell Information Technology International Inc
// https://www.iana.org/domains/root/db/shell.html
shell

// shia
// https://www.iana.org/domains/root/db/shia.html
shia

// shiksha : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/shiksha.html
shiksha

// shoes : Binky Moon, LLC
// https://www.iana.org/domains/root/db/shoes.html
shoes

// shop : GMO Registry, Inc.
// https://www.iana.org/domains/root/db/shop.html
shop

// shopping : Binky Moon, LLC
// https://www.iana.org/domains/root/db/shopping.html
shopping

// shouji : Beijing Qihu Keji Co., Ltd.
// https://www.iana.org/domains/root/db/shouji.html
shouji

// show : Binky Moon, LLC
// https://www.iana.org/domains/root/db/show.html
show

// silk : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/silk.html
silk

// sina : Sina Corporation
// https://www.iana.org/domains/root/db/sina.html
sina

// singles : Binky Moon, LLC
// https://www.iana.org/domains/root/db/singles.html
singles

// site : Radix Technologies Inc SEZC
// https://www.iana.org/domains/root/db/site.html
site

// ski : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/ski.html
ski

// skin : XYZ.COM LLC
// https://www.iana.org/domains/root/db/skin.html
skin

// sky : Sky UK Limited
// https://www.iana.org/domains/root/db/sky.html
sky

// skype : Microsoft Corporation
// https://www.iana.org/domains/root/db/skype.html
skype

// sling : DISH Technologies L.L.C.
// https://www.iana.org/domains/root/db/sling.html
sling

// smart : Smart Communications, Inc. (SMART)
// https://www.iana.org/domains/root/db/smart.html
smart

// smile : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/smile.html
smile

// sncf : Soci\xE9t\xE9 Nationale SNCF
// https://www.iana.org/domains/root/db/sncf.html
sncf

// soccer : Binky Moon, LLC
// https://www.iana.org/domains/root/db/soccer.html
soccer

// social : Dog Beach, LLC
// https://www.iana.org/domains/root/db/social.html
social

// softbank : SoftBank Group Corp.
// https://www.iana.org/domains/root/db/softbank.html
softbank

// software : Dog Beach, LLC
// https://www.iana.org/domains/root/db/software.html
software

// sohu : Sohu.com Limited
// https://www.iana.org/domains/root/db/sohu.html
sohu

// solar : Binky Moon, LLC
// https://www.iana.org/domains/root/db/solar.html
solar

// solutions : Binky Moon, LLC
// https://www.iana.org/domains/root/db/solutions.html
solutions

// song : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/song.html
song

// sony : Sony Group Corporation
// https://www.iana.org/domains/root/db/sony.html
sony

// soy : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/soy.html
soy

// spa : Asia Spa and Wellness Promotion Council Limited
// https://www.iana.org/domains/root/db/spa.html
spa

// space : Squarespace Registry LLC
// https://www.iana.org/domains/root/db/space.html
space

// sport : SportAccord
// https://www.iana.org/domains/root/db/sport.html
sport

// spot : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/spot.html
spot

// srl : InterNetX, Corp
// https://www.iana.org/domains/root/db/srl.html
srl

// stada : STADA Arzneimittel AG
// https://www.iana.org/domains/root/db/stada.html
stada

// staples : Staples, Inc.
// https://www.iana.org/domains/root/db/staples.html
staples

// star : JioStar India Private Limited
// https://www.iana.org/domains/root/db/star.html
star

// statebank : STATE BANK OF INDIA
// https://www.iana.org/domains/root/db/statebank.html
statebank

// statefarm : State Farm Mutual Automobile Insurance Company
// https://www.iana.org/domains/root/db/statefarm.html
statefarm

// stc : Saudi Telecom Company
// https://www.iana.org/domains/root/db/stc.html
stc

// stcgroup : Saudi Telecom Company
// https://www.iana.org/domains/root/db/stcgroup.html
stcgroup

// stockholm : Stockholms kommun
// https://www.iana.org/domains/root/db/stockholm.html
stockholm

// storage : XYZ.COM LLC
// https://www.iana.org/domains/root/db/storage.html
storage

// store : Radix Technologies Inc SEZC
// https://www.iana.org/domains/root/db/store.html
store

// stream : dot Stream Limited
// https://www.iana.org/domains/root/db/stream.html
stream

// studio : Dog Beach, LLC
// https://www.iana.org/domains/root/db/studio.html
studio

// study : Registry Services, LLC
// https://www.iana.org/domains/root/db/study.html
study

// style : Binky Moon, LLC
// https://www.iana.org/domains/root/db/style.html
style

// sucks : Vox Populi Registry Ltd.
// https://www.iana.org/domains/root/db/sucks.html
sucks

// supplies : Binky Moon, LLC
// https://www.iana.org/domains/root/db/supplies.html
supplies

// supply : Binky Moon, LLC
// https://www.iana.org/domains/root/db/supply.html
supply

// support : Binky Moon, LLC
// https://www.iana.org/domains/root/db/support.html
support

// surf : Registry Services, LLC
// https://www.iana.org/domains/root/db/surf.html
surf

// surgery : Binky Moon, LLC
// https://www.iana.org/domains/root/db/surgery.html
surgery

// suzuki : SUZUKI MOTOR CORPORATION
// https://www.iana.org/domains/root/db/suzuki.html
suzuki

// swatch : The Swatch Group Ltd
// https://www.iana.org/domains/root/db/swatch.html
swatch

// swiss : Swiss Confederation
// https://www.iana.org/domains/root/db/swiss.html
swiss

// sydney : State of New South Wales, Department of Premier and Cabinet
// https://www.iana.org/domains/root/db/sydney.html
sydney

// systems : Binky Moon, LLC
// https://www.iana.org/domains/root/db/systems.html
systems

// tab : Tabcorp Holdings Limited
// https://www.iana.org/domains/root/db/tab.html
tab

// taipei : Taipei City Government
// https://www.iana.org/domains/root/db/taipei.html
taipei

// talk : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/talk.html
talk

// taobao : Alibaba Group Holding Limited
// https://www.iana.org/domains/root/db/taobao.html
taobao

// target : Target Domain Holdings, LLC
// https://www.iana.org/domains/root/db/target.html
target

// tatamotors : Tata Motors Ltd
// https://www.iana.org/domains/root/db/tatamotors.html
tatamotors

// tatar : Limited Liability Company "Coordination Center of Regional Domain of Tatarstan Republic"
// https://www.iana.org/domains/root/db/tatar.html
tatar

// tattoo : Registry Services, LLC
// https://www.iana.org/domains/root/db/tattoo.html
tattoo

// tax : Binky Moon, LLC
// https://www.iana.org/domains/root/db/tax.html
tax

// taxi : Binky Moon, LLC
// https://www.iana.org/domains/root/db/taxi.html
taxi

// tci
// https://www.iana.org/domains/root/db/tci.html
tci

// tdk : TDK Corporation
// https://www.iana.org/domains/root/db/tdk.html
tdk

// team : Binky Moon, LLC
// https://www.iana.org/domains/root/db/team.html
team

// tech : Radix Technologies Inc SEZC
// https://www.iana.org/domains/root/db/tech.html
tech

// technology : Binky Moon, LLC
// https://www.iana.org/domains/root/db/technology.html
technology

// temasek : Temasek Holdings (Private) Limited
// https://www.iana.org/domains/root/db/temasek.html
temasek

// tennis : Binky Moon, LLC
// https://www.iana.org/domains/root/db/tennis.html
tennis

// teva : Teva Pharmaceutical Industries Limited
// https://www.iana.org/domains/root/db/teva.html
teva

// thd : Home Depot Product Authority, LLC
// https://www.iana.org/domains/root/db/thd.html
thd

// theater : Binky Moon, LLC
// https://www.iana.org/domains/root/db/theater.html
theater

// theatre : XYZ.COM LLC
// https://www.iana.org/domains/root/db/theatre.html
theatre

// tiaa : Teachers Insurance and Annuity Association of America
// https://www.iana.org/domains/root/db/tiaa.html
tiaa

// tickets : XYZ.COM LLC
// https://www.iana.org/domains/root/db/tickets.html
tickets

// tienda : Binky Moon, LLC
// https://www.iana.org/domains/root/db/tienda.html
tienda

// tips : Binky Moon, LLC
// https://www.iana.org/domains/root/db/tips.html
tips

// tires : Binky Moon, LLC
// https://www.iana.org/domains/root/db/tires.html
tires

// tirol : punkt Tirol GmbH
// https://www.iana.org/domains/root/db/tirol.html
tirol

// tjmaxx : The TJX Companies, Inc.
// https://www.iana.org/domains/root/db/tjmaxx.html
tjmaxx

// tjx : The TJX Companies, Inc.
// https://www.iana.org/domains/root/db/tjx.html
tjx

// tkmaxx : The TJX Companies, Inc.
// https://www.iana.org/domains/root/db/tkmaxx.html
tkmaxx

// tmall : Alibaba Group Holding Limited
// https://www.iana.org/domains/root/db/tmall.html
tmall

// today : Binky Moon, LLC
// https://www.iana.org/domains/root/db/today.html
today

// tokyo : GMO Registry, Inc.
// https://www.iana.org/domains/root/db/tokyo.html
tokyo

// tools : Binky Moon, LLC
// https://www.iana.org/domains/root/db/tools.html
tools

// top : Hong Kong Zhongze International Limited
// https://www.iana.org/domains/root/db/top.html
top

// toray : Toray Industries, Inc.
// https://www.iana.org/domains/root/db/toray.html
toray

// toshiba : TOSHIBA Corporation
// https://www.iana.org/domains/root/db/toshiba.html
toshiba

// total : TotalEnergies SE
// https://www.iana.org/domains/root/db/total.html
total

// tours : Binky Moon, LLC
// https://www.iana.org/domains/root/db/tours.html
tours

// town : Binky Moon, LLC
// https://www.iana.org/domains/root/db/town.html
town

// toyota : TOYOTA MOTOR CORPORATION
// https://www.iana.org/domains/root/db/toyota.html
toyota

// toys : Binky Moon, LLC
// https://www.iana.org/domains/root/db/toys.html
toys

// trade : Elite Registry Limited
// https://www.iana.org/domains/root/db/trade.html
trade

// trading : Dog Beach, LLC
// https://www.iana.org/domains/root/db/trading.html
trading

// training : Binky Moon, LLC
// https://www.iana.org/domains/root/db/training.html
training

// travel : Dog Beach, LLC
// https://www.iana.org/domains/root/db/travel.html
travel

// travelers : Travelers TLD, LLC
// https://www.iana.org/domains/root/db/travelers.html
travelers

// travelersinsurance : Travelers TLD, LLC
// https://www.iana.org/domains/root/db/travelersinsurance.html
travelersinsurance

// trust : Internet Naming Company LLC
// https://www.iana.org/domains/root/db/trust.html
trust

// trv : Travelers TLD, LLC
// https://www.iana.org/domains/root/db/trv.html
trv

// tube : Latin American Telecom LLC
// https://www.iana.org/domains/root/db/tube.html
tube

// tui : TUI AG
// https://www.iana.org/domains/root/db/tui.html
tui

// tunes : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/tunes.html
tunes

// tushu : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/tushu.html
tushu

// tvs : T V SUNDRAM IYENGAR  & SONS LIMITED
// https://www.iana.org/domains/root/db/tvs.html
tvs

// ubank : National Australia Bank Limited
// https://www.iana.org/domains/root/db/ubank.html
ubank

// ubs : UBS AG
// https://www.iana.org/domains/root/db/ubs.html
ubs

// unicom : China United Network Communications Corporation Limited
// https://www.iana.org/domains/root/db/unicom.html
unicom

// university : Binky Moon, LLC
// https://www.iana.org/domains/root/db/university.html
university

// uno : Radix Technologies Inc SEZC
// https://www.iana.org/domains/root/db/uno.html
uno

// uol : UBN INTERNET LTDA.
// https://www.iana.org/domains/root/db/uol.html
uol

// ups : UPS Market Driver, Inc.
// https://www.iana.org/domains/root/db/ups.html
ups

// vacations : Binky Moon, LLC
// https://www.iana.org/domains/root/db/vacations.html
vacations

// vana : D3 Registry LLC
// https://www.iana.org/domains/root/db/vana.html
vana

// vanguard : The Vanguard Group, Inc.
// https://www.iana.org/domains/root/db/vanguard.html
vanguard

// vegas : Dot Vegas, Inc.
// https://www.iana.org/domains/root/db/vegas.html
vegas

// ventures : Binky Moon, LLC
// https://www.iana.org/domains/root/db/ventures.html
ventures

// verisign : VeriSign, Inc.
// https://www.iana.org/domains/root/db/verisign.html
verisign

// versicherung : tldbox GmbH
// https://www.iana.org/domains/root/db/versicherung.html
versicherung

// vet : Dog Beach, LLC
// https://www.iana.org/domains/root/db/vet.html
vet

// viajes : Binky Moon, LLC
// https://www.iana.org/domains/root/db/viajes.html
viajes

// video : Dog Beach, LLC
// https://www.iana.org/domains/root/db/video.html
video

// vig : VIENNA INSURANCE GROUP AG Wiener Versicherung Gruppe
// https://www.iana.org/domains/root/db/vig.html
vig

// viking : Viking River Cruises (Bermuda) Ltd.
// https://www.iana.org/domains/root/db/viking.html
viking

// villas : Binky Moon, LLC
// https://www.iana.org/domains/root/db/villas.html
villas

// vin : Binky Moon, LLC
// https://www.iana.org/domains/root/db/vin.html
vin

// vip : Registry Services, LLC
// https://www.iana.org/domains/root/db/vip.html
vip

// virgin : Virgin Enterprises Limited
// https://www.iana.org/domains/root/db/virgin.html
virgin

// visa : Visa Worldwide Pte. Limited
// https://www.iana.org/domains/root/db/visa.html
visa

// vision : Binky Moon, LLC
// https://www.iana.org/domains/root/db/vision.html
vision

// viva : Saudi Telecom Company
// https://www.iana.org/domains/root/db/viva.html
viva

// vivo : Telefonica Brasil S.A.
// https://www.iana.org/domains/root/db/vivo.html
vivo

// vlaanderen : DNS.be vzw
// https://www.iana.org/domains/root/db/vlaanderen.html
vlaanderen

// vodka : Registry Services, LLC
// https://www.iana.org/domains/root/db/vodka.html
vodka

// volvo : Volvo Holding Sverige Aktiebolag
// https://www.iana.org/domains/root/db/volvo.html
volvo

// vote : Monolith Registry LLC
// https://www.iana.org/domains/root/db/vote.html
vote

// voting : Valuetainment Corp.
// https://www.iana.org/domains/root/db/voting.html
voting

// voto : Monolith Registry LLC
// https://www.iana.org/domains/root/db/voto.html
voto

// voyage : Binky Moon, LLC
// https://www.iana.org/domains/root/db/voyage.html
voyage

// wales : Nominet UK
// https://www.iana.org/domains/root/db/wales.html
wales

// walmart : Wal-Mart Stores, Inc.
// https://www.iana.org/domains/root/db/walmart.html
walmart

// walter : Sandvik AB
// https://www.iana.org/domains/root/db/walter.html
walter

// wang : Zodiac Wang Limited
// https://www.iana.org/domains/root/db/wang.html
wang

// wanggou : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/wanggou.html
wanggou

// watch : Binky Moon, LLC
// https://www.iana.org/domains/root/db/watch.html
watch

// watches : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/watches.html
watches

// weather : The Weather Company, LLC
// https://www.iana.org/domains/root/db/weather.html
weather

// weatherchannel : The Weather Company, LLC
// https://www.iana.org/domains/root/db/weatherchannel.html
weatherchannel

// web : VeriSign, Inc.
// https://www.iana.org/domains/root/db/web.html
web

// webcam : dot Webcam Limited
// https://www.iana.org/domains/root/db/webcam.html
webcam

// weber : Saint-Gobain Weber SA
// https://www.iana.org/domains/root/db/weber.html
weber

// website : Radix Technologies Inc SEZC
// https://www.iana.org/domains/root/db/website.html
website

// wed
// https://www.iana.org/domains/root/db/wed.html
wed

// wedding : Registry Services, LLC
// https://www.iana.org/domains/root/db/wedding.html
wedding

// weibo : Sina Corporation
// https://www.iana.org/domains/root/db/weibo.html
weibo

// weir : Weir Group IP Limited
// https://www.iana.org/domains/root/db/weir.html
weir

// whoswho : Who's Who Registry
// https://www.iana.org/domains/root/db/whoswho.html
whoswho

// wien : domainworx Service & Management GmbH
// https://www.iana.org/domains/root/db/wien.html
wien

// wiki : Registry Services, LLC
// https://www.iana.org/domains/root/db/wiki.html
wiki

// williamhill : William Hill Organization Limited
// https://www.iana.org/domains/root/db/williamhill.html
williamhill

// win : First Registry Limited
// https://www.iana.org/domains/root/db/win.html
win

// windows : Microsoft Corporation
// https://www.iana.org/domains/root/db/windows.html
windows

// wine : Binky Moon, LLC
// https://www.iana.org/domains/root/db/wine.html
wine

// winners : The TJX Companies, Inc.
// https://www.iana.org/domains/root/db/winners.html
winners

// wme : William Morris Endeavor Entertainment, LLC
// https://www.iana.org/domains/root/db/wme.html
wme

// woodside : Woodside Petroleum Limited
// https://www.iana.org/domains/root/db/woodside.html
woodside

// work : Registry Services, LLC
// https://www.iana.org/domains/root/db/work.html
work

// works : Binky Moon, LLC
// https://www.iana.org/domains/root/db/works.html
works

// world : Binky Moon, LLC
// https://www.iana.org/domains/root/db/world.html
world

// wow : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/wow.html
wow

// wtc : World Trade Centers Association, Inc.
// https://www.iana.org/domains/root/db/wtc.html
wtc

// wtf : Binky Moon, LLC
// https://www.iana.org/domains/root/db/wtf.html
wtf

// xbox : Microsoft Corporation
// https://www.iana.org/domains/root/db/xbox.html
xbox

// xerox : Xerox DNHC LLC
// https://www.iana.org/domains/root/db/xerox.html
xerox

// xin : Elegant Leader Limited
// https://www.iana.org/domains/root/db/xin.html
xin

// xn--11b4c3d : VeriSign Sarl
// https://www.iana.org/domains/root/db/xn--11b4c3d.html
\u0915\u0949\u092E

// xn--1ck2e1b : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/xn--1ck2e1b.html
\u30BB\u30FC\u30EB

// xn--1qqw23a : Guangzhou YU Wei Information Technology Co., Ltd.
// https://www.iana.org/domains/root/db/xn--1qqw23a.html
\u4F5B\u5C71

// xn--30rr7y : Excellent First Limited
// https://www.iana.org/domains/root/db/xn--30rr7y.html
\u6148\u5584

// xn--3bst00m : Eagle Horizon Limited
// https://www.iana.org/domains/root/db/xn--3bst00m.html
\u96C6\u56E2

// xn--3ds443g : Beijing TLD Registry Technology Limited
// https://www.iana.org/domains/root/db/xn--3ds443g.html
\u5728\u7EBF

// xn--3pxu8k : VeriSign Sarl
// https://www.iana.org/domains/root/db/xn--3pxu8k.html
\u70B9\u770B

// xn--42c2d9a : VeriSign Sarl
// https://www.iana.org/domains/root/db/xn--42c2d9a.html
\u0E04\u0E2D\u0E21

// xn--45q11c : Zodiac Gemini Ltd
// https://www.iana.org/domains/root/db/xn--45q11c.html
\u516B\u5366

// xn--4gbrim : Helium TLDs Ltd
// https://www.iana.org/domains/root/db/xn--4gbrim.html
\u0645\u0648\u0642\u0639

// xn--55qw42g : China Organizational Name Administration Center
// https://www.iana.org/domains/root/db/xn--55qw42g.html
\u516C\u76CA

// xn--55qx5d : China Internet Network Information Center (CNNIC)
// https://www.iana.org/domains/root/db/xn--55qx5d.html
\u516C\u53F8

// xn--5su34j936bgsg : Shangri\u2010La International Hotel Management Limited
// https://www.iana.org/domains/root/db/xn--5su34j936bgsg.html
\u9999\u683C\u91CC\u62C9

// xn--5tzm5g : Jolly Host, LLC
// https://www.iana.org/domains/root/db/xn--5tzm5g.html
\u7F51\u7AD9

// xn--6frz82g : Identity Digital Domains Limited
// https://www.iana.org/domains/root/db/xn--6frz82g.html
\u79FB\u52A8

// xn--6qq986b3xl : Tycoon Treasure Limited
// https://www.iana.org/domains/root/db/xn--6qq986b3xl.html
\u6211\u7231\u4F60

// xn--80adxhks : Foundation for Assistance for Internet Technologies and Infrastructure Development (FAITID)
// https://www.iana.org/domains/root/db/xn--80adxhks.html
\u043C\u043E\u0441\u043A\u0432\u0430

// xn--80aqecdr1a : Pontificium Consilium de Comunicationibus Socialibus (PCCS) (Pontifical Council for Social Communication)
// https://www.iana.org/domains/root/db/xn--80aqecdr1a.html
\u043A\u0430\u0442\u043E\u043B\u0438\u043A

// xn--80asehdb : CORE Association
// https://www.iana.org/domains/root/db/xn--80asehdb.html
\u043E\u043D\u043B\u0430\u0439\u043D

// xn--80aswg : CORE Association
// https://www.iana.org/domains/root/db/xn--80aswg.html
\u0441\u0430\u0439\u0442

// xn--8y0a063a : China United Network Communications Corporation Limited
// https://www.iana.org/domains/root/db/xn--8y0a063a.html
\u8054\u901A

// xn--9dbq2a : VeriSign Sarl
// https://www.iana.org/domains/root/db/xn--9dbq2a.html
\u05E7\u05D5\u05DD

// xn--9et52u : RISE VICTORY LIMITED
// https://www.iana.org/domains/root/db/xn--9et52u.html
\u65F6\u5C1A

// xn--9krt00a : Sina Corporation
// https://www.iana.org/domains/root/db/xn--9krt00a.html
\u5FAE\u535A

// xn--b4w605ferd : Temasek Holdings (Private) Limited
// https://www.iana.org/domains/root/db/xn--b4w605ferd.html
\u6DE1\u9A6C\u9521

// xn--bck1b9a5dre4c : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/xn--bck1b9a5dre4c.html
\u30D5\u30A1\u30C3\u30B7\u30E7\u30F3

// xn--c1avg : Public Interest Registry
// https://www.iana.org/domains/root/db/xn--c1avg.html
\u043E\u0440\u0433

// xn--c2br7g : VeriSign Sarl
// https://www.iana.org/domains/root/db/xn--c2br7g.html
\u0928\u0947\u091F

// xn--cck2b3b : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/xn--cck2b3b.html
\u30B9\u30C8\u30A2

// xn--cckwcxetd : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/xn--cckwcxetd.html
\u30A2\u30DE\u30BE\u30F3

// xn--cg4bki : SAMSUNG SDS CO., LTD
// https://www.iana.org/domains/root/db/xn--cg4bki.html
\uC0BC\uC131

// xn--czr694b : Internet DotTrademark Organisation Limited
// https://www.iana.org/domains/root/db/xn--czr694b.html
\u5546\u6807

// xn--czrs0t : Binky Moon, LLC
// https://www.iana.org/domains/root/db/xn--czrs0t.html
\u5546\u5E97

// xn--czru2d : Zodiac Aquarius Limited
// https://www.iana.org/domains/root/db/xn--czru2d.html
\u5546\u57CE

// xn--d1acj3b : The Foundation for Network Initiatives \u201CThe Smart Internet\u201D
// https://www.iana.org/domains/root/db/xn--d1acj3b.html
\u0434\u0435\u0442\u0438

// xn--eckvdtc9d : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/xn--eckvdtc9d.html
\u30DD\u30A4\u30F3\u30C8

// xn--efvy88h : Guangzhou YU Wei Information Technology Co., Ltd.
// https://www.iana.org/domains/root/db/xn--efvy88h.html
\u65B0\u95FB

// xn--fct429k : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/xn--fct429k.html
\u5BB6\u96FB

// xn--fhbei : VeriSign Sarl
// https://www.iana.org/domains/root/db/xn--fhbei.html
\u0643\u0648\u0645

// xn--fiq228c5hs : Beijing TLD Registry Technology Limited
// https://www.iana.org/domains/root/db/xn--fiq228c5hs.html
\u4E2D\u6587\u7F51

// xn--fiq64b : CITIC Group Corporation
// https://www.iana.org/domains/root/db/xn--fiq64b.html
\u4E2D\u4FE1

// xn--fjq720a : Binky Moon, LLC
// https://www.iana.org/domains/root/db/xn--fjq720a.html
\u5A31\u4E50

// xn--flw351e : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/xn--flw351e.html
\u8C37\u6B4C

// xn--fzys8d69uvgm : PCCW Enterprises Limited
// https://www.iana.org/domains/root/db/xn--fzys8d69uvgm.html
\u96FB\u8A0A\u76C8\u79D1

// xn--g2xx48c : Nawang Heli(Xiamen) Network Service Co., LTD.
// https://www.iana.org/domains/root/db/xn--g2xx48c.html
\u8D2D\u7269

// xn--gckr3f0f : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/xn--gckr3f0f.html
\u30AF\u30E9\u30A6\u30C9

// xn--gk3at1e : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/xn--gk3at1e.html
\u901A\u8CA9

// xn--hxt814e : Zodiac Taurus Limited
// https://www.iana.org/domains/root/db/xn--hxt814e.html
\u7F51\u5E97

// xn--i1b6b1a6a2e : Public Interest Registry
// https://www.iana.org/domains/root/db/xn--i1b6b1a6a2e.html
\u0938\u0902\u0917\u0920\u0928

// xn--imr513n : Internet DotTrademark Organisation Limited
// https://www.iana.org/domains/root/db/xn--imr513n.html
\u9910\u5385

// xn--io0a7i : China Internet Network Information Center (CNNIC)
// https://www.iana.org/domains/root/db/xn--io0a7i.html
\u7F51\u7EDC

// xn--j1aef : VeriSign Sarl
// https://www.iana.org/domains/root/db/xn--j1aef.html
\u043A\u043E\u043C

// xn--jlq480n2rg : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/xn--jlq480n2rg.html
\u4E9A\u9A6C\u900A

// xn--jvr189m : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/xn--jvr189m.html
\u98DF\u54C1

// xn--kcrx77d1x4a : Koninklijke Philips N.V.
// https://www.iana.org/domains/root/db/xn--kcrx77d1x4a.html
\u98DE\u5229\u6D66

// xn--kput3i : Beijing RITT-Net Technology Development Co., Ltd
// https://www.iana.org/domains/root/db/xn--kput3i.html
\u624B\u673A

// xn--mgba3a3ejt : Aramco Services Company
// https://www.iana.org/domains/root/db/xn--mgba3a3ejt.html
\u0627\u0631\u0627\u0645\u0643\u0648

// xn--mgba7c0bbn0a : Competrol (Luxembourg) Sarl
// https://www.iana.org/domains/root/db/xn--mgba7c0bbn0a.html
\u0627\u0644\u0639\u0644\u064A\u0627\u0646

// xn--mgbab2bd : CORE Association
// https://www.iana.org/domains/root/db/xn--mgbab2bd.html
\u0628\u0627\u0632\u0627\u0631

// xn--mgbca7dzdo : Abu Dhabi Systems and Information Centre
// https://www.iana.org/domains/root/db/xn--mgbca7dzdo.html
\u0627\u0628\u0648\u0638\u0628\u064A

// xn--mgbi4ecexp : Pontificium Consilium de Comunicationibus Socialibus (PCCS) (Pontifical Council for Social Communication)
// https://www.iana.org/domains/root/db/xn--mgbi4ecexp.html
\u0643\u0627\u062B\u0648\u0644\u064A\u0643

// xn--mgbt3dhd
// https://www.iana.org/domains/root/db/xn--mgbt3dhd.html
\u0647\u0645\u0631\u0627\u0647

// xn--mk1bu44c : VeriSign Sarl
// https://www.iana.org/domains/root/db/xn--mk1bu44c.html
\uB2F7\uCEF4

// xn--mxtq1m : Net-Chinese Co., Ltd.
// https://www.iana.org/domains/root/db/xn--mxtq1m.html
\u653F\u5E9C

// xn--ngbc5azd : International Domain Registry Pty. Ltd.
// https://www.iana.org/domains/root/db/xn--ngbc5azd.html
\u0634\u0628\u0643\u0629

// xn--ngbe9e0a : Kuwait Finance House
// https://www.iana.org/domains/root/db/xn--ngbe9e0a.html
\u0628\u064A\u062A\u0643

// xn--ngbrx : League of Arab States
// https://www.iana.org/domains/root/db/xn--ngbrx.html
\u0639\u0631\u0628

// xn--nqv7f : Public Interest Registry
// https://www.iana.org/domains/root/db/xn--nqv7f.html
\u673A\u6784

// xn--nqv7fs00ema : Public Interest Registry
// https://www.iana.org/domains/root/db/xn--nqv7fs00ema.html
\u7EC4\u7EC7\u673A\u6784

// xn--nyqy26a : Stable Tone Limited
// https://www.iana.org/domains/root/db/xn--nyqy26a.html
\u5065\u5EB7

// xn--otu796d : Jiang Yu Liang Cai Technology Company Limited
// https://www.iana.org/domains/root/db/xn--otu796d.html
\u62DB\u8058

// xn--p1acf : Rusnames Limited
// https://www.iana.org/domains/root/db/xn--p1acf.html
\u0440\u0443\u0441

// xn--pssy2u : VeriSign Sarl
// https://www.iana.org/domains/root/db/xn--pssy2u.html
\u5927\u62FF

// xn--q9jyb4c : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/xn--q9jyb4c.html
\u307F\u3093\u306A

// xn--qcka1pmc : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/xn--qcka1pmc.html
\u30B0\u30FC\u30B0\u30EB

// xn--rhqv96g : Stable Tone Limited
// https://www.iana.org/domains/root/db/xn--rhqv96g.html
\u4E16\u754C

// xn--rovu88b : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/xn--rovu88b.html
\u66F8\u7C4D

// xn--ses554g : KNET Co., Ltd.
// https://www.iana.org/domains/root/db/xn--ses554g.html
\u7F51\u5740

// xn--t60b56a : VeriSign Sarl
// https://www.iana.org/domains/root/db/xn--t60b56a.html
\uB2F7\uB137

// xn--tckwe : VeriSign Sarl
// https://www.iana.org/domains/root/db/xn--tckwe.html
\u30B3\u30E0

// xn--tiq49xqyj : Pontificium Consilium de Comunicationibus Socialibus (PCCS) (Pontifical Council for Social Communication)
// https://www.iana.org/domains/root/db/xn--tiq49xqyj.html
\u5929\u4E3B\u6559

// xn--unup4y : Binky Moon, LLC
// https://www.iana.org/domains/root/db/xn--unup4y.html
\u6E38\u620F

// xn--vermgensberater-ctb : Deutsche Verm\xF6gensberatung Aktiengesellschaft DVAG
// https://www.iana.org/domains/root/db/xn--vermgensberater-ctb.html
verm\xF6gensberater

// xn--vermgensberatung-pwb : Deutsche Verm\xF6gensberatung Aktiengesellschaft DVAG
// https://www.iana.org/domains/root/db/xn--vermgensberatung-pwb.html
verm\xF6gensberatung

// xn--vhquv : Binky Moon, LLC
// https://www.iana.org/domains/root/db/xn--vhquv.html
\u4F01\u4E1A

// xn--vuq861b : Beijing Tele-info Technology Co., Ltd.
// https://www.iana.org/domains/root/db/xn--vuq861b.html
\u4FE1\u606F

// xn--w4r85el8fhu5dnra : Kerry Trading Co. Limited
// https://www.iana.org/domains/root/db/xn--w4r85el8fhu5dnra.html
\u5609\u91CC\u5927\u9152\u5E97

// xn--w4rs40l : Kerry Trading Co. Limited
// https://www.iana.org/domains/root/db/xn--w4rs40l.html
\u5609\u91CC

// xn--xhq521b : Guangzhou YU Wei Information Technology Co., Ltd.
// https://www.iana.org/domains/root/db/xn--xhq521b.html
\u5E7F\u4E1C

// xn--zfr164b : China Organizational Name Administration Center
// https://www.iana.org/domains/root/db/xn--zfr164b.html
\u653F\u52A1

// xyz : XYZ.COM LLC
// https://www.iana.org/domains/root/db/xyz.html
xyz

// yachts : XYZ.COM LLC
// https://www.iana.org/domains/root/db/yachts.html
yachts

// yahoo : Yahoo Inc.
// https://www.iana.org/domains/root/db/yahoo.html
yahoo

// yamaxun : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/yamaxun.html
yamaxun

// yandex : YANDEX, LLC
// https://www.iana.org/domains/root/db/yandex.html
yandex

// yodobashi : YODOBASHI CAMERA CO.,LTD.
// https://www.iana.org/domains/root/db/yodobashi.html
yodobashi

// yoga : Registry Services, LLC
// https://www.iana.org/domains/root/db/yoga.html
yoga

// yokohama : GMO Registry, Inc.
// https://www.iana.org/domains/root/db/yokohama.html
yokohama

// you : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/you.html
you

// youtube : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/youtube.html
youtube

// yun : Beijing Qihu Keji Co., Ltd.
// https://www.iana.org/domains/root/db/yun.html
yun

// zappos : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/zappos.html
zappos

// zara : Industria de Dise\xF1o Textil, S.A. (INDITEX, S.A.)
// https://www.iana.org/domains/root/db/zara.html
zara

// zero : Amazon Registry Services, Inc.
// https://www.iana.org/domains/root/db/zero.html
zero

// zip : Charleston Road Registry Inc.
// https://www.iana.org/domains/root/db/zip.html
zip

// zone : Binky Moon, LLC
// https://www.iana.org/domains/root/db/zone.html
zone

// zuerich : Kanton Z\xFCrich (Canton of Zurich)
// https://www.iana.org/domains/root/db/zuerich.html
zuerich

// ===END ICANN DOMAINS===

// ===BEGIN PRIVATE DOMAINS===

// (Note: these are in alphabetical order by company name)

// .KRD : https://nic.krd
co.krd
edu.krd

// .pl domains (grandfathered)
art.pl
gliwice.pl
krakow.pl
poznan.pl
wroc.pl
zakopane.pl

// 1GB LLC : https://www.1gb.ua/
// Submitted by 1GB LLC <noc@1gb.com.ua>
cc.ua
inf.ua
ltd.ua

// 611 blockchain domain name system : https://sixone.one/
611.to

// A2 Hosting
// Submitted by Tyler Hall <sysadmin@a2hosting.com>
a2hosted.com
cpserver.com

// abyme : https://abyme.studio
// Submitted by Richard Mathieson <psl@abyme.studio>
abyme.dev

// ActiveTrail : https://www.activetrail.biz/
// Submitted by Ofer Kalaora <postmaster@activetrail.com>
activetrail.biz

// addr.tools : https://addr.tools/
// Submitted by Brian Shea <publicsuffixlist@addr.tools>
myaddr.dev
myaddr.io
dyn.addr.tools
myaddr.tools

// Adobe : https://www.adobe.com/
// Submitted by Ian Boston <boston@adobe.com> and Lars Trieloff <trieloff@adobe.com>
adobeaemcloud.com
*.dev.adobeaemcloud.com
aem.live
hlx.live
adobeaemcloud.net
aem.network
aem.page
hlx.page
aem.reviews

// Adobe Developer Platform : https://developer.adobe.com
// Submitted by Jesse MacFadyen<jessem@adobe.com>
adobeio-static.net
adobeioruntime.net

// Africa.com Web Solutions Ltd : https://registry.africa.com
// Submitted by Gavin Brown <gavin.brown@centralnic.com>
africa.com

// AgentbaseAI Inc. : https://assistant-ui.com
// Submitted by Simon Farshid <security@assistant-ui.com>
*.auiusercontent.com

// Agile Developer : https://agiledeveloper.de
// Submitted by G\xF6rkem Sinirlioglu <info@agiledeveloper.de>
agilevibes.app

// Agnat sp. z o.o. : https://domena.pl
// Submitted by Przemyslaw Plewa <it-admin@domena.pl>
beep.pl

// Aiven : https://aiven.io/
// Submitted by Aiven Security Team <security+appdomains@aiven.io>
aiven.app
*.aivencloud.com

// Akamai : https://www.akamai.com/
// Submitted by Akamai Team <publicsuffixlist@akamai.com>
akadns.net
akamai.net
akamai-staging.net
akamaiedge.net
akamaiedge-staging.net
akamaihd.net
akamaihd-staging.net
akamaiorigin.net
akamaiorigin-staging.net
akamaized.net
akamaized-staging.net
edgekey.net
edgekey-staging.net
edgesuite.net
edgesuite-staging.net

// alboto.ca : http://alboto.ca
// Submitted by Anton Avramov <avramov@alboto.ca>
barsy.ca

// Alces Software Ltd : http://alces-software.com
// Submitted by Mark J. Titorenko <mark.titorenko@alces-software.com>
*.compute.estate
*.alces.network

// Alibaba
// Submitted by Alibaba Cloud Security <cloud_product_security_team@alibaba-inc.com>
alibabacloudcs.com
*.ztna-dingtalk.com
ms.fun
ms.show

// all-inkl.com : https://all-inkl.com
// Submitted by Werner Kaltofen <wk@all-inkl.com>
kasserver.com

// Altervista : https://www.altervista.org
// Submitted by Carlo Cannas <tech_staff@altervista.it>
altervista.org

// alwaysdata : https://www.alwaysdata.com
// Submitted by Cyril <admin@alwaysdata.com>
alwaysdata.net

// Amaze Software : https://amaze.co
// Submitted by Domain Admin <domainadmin@amaze.co>
myamaze.net

// Amazon : https://www.amazon.com/
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Subsections of Amazon/subsidiaries will appear until "concludes" tag

// Amazon API Gateway
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: 6a4f5a95-8c7d-4077-a7af-9cf1abec0a53
execute-api.cn-north-1.amazonaws.com.cn
execute-api.cn-northwest-1.amazonaws.com.cn
execute-api.af-south-1.amazonaws.com
execute-api.ap-east-1.amazonaws.com
execute-api.ap-northeast-1.amazonaws.com
execute-api.ap-northeast-2.amazonaws.com
execute-api.ap-northeast-3.amazonaws.com
execute-api.ap-south-1.amazonaws.com
execute-api.ap-south-2.amazonaws.com
execute-api.ap-southeast-1.amazonaws.com
execute-api.ap-southeast-2.amazonaws.com
execute-api.ap-southeast-3.amazonaws.com
execute-api.ap-southeast-4.amazonaws.com
execute-api.ap-southeast-5.amazonaws.com
execute-api.ca-central-1.amazonaws.com
execute-api.ca-west-1.amazonaws.com
execute-api.eu-central-1.amazonaws.com
execute-api.eu-central-2.amazonaws.com
execute-api.eu-north-1.amazonaws.com
execute-api.eu-south-1.amazonaws.com
execute-api.eu-south-2.amazonaws.com
execute-api.eu-west-1.amazonaws.com
execute-api.eu-west-2.amazonaws.com
execute-api.eu-west-3.amazonaws.com
execute-api.il-central-1.amazonaws.com
execute-api.me-central-1.amazonaws.com
execute-api.me-south-1.amazonaws.com
execute-api.sa-east-1.amazonaws.com
execute-api.us-east-1.amazonaws.com
execute-api.us-east-2.amazonaws.com
execute-api.us-gov-east-1.amazonaws.com
execute-api.us-gov-west-1.amazonaws.com
execute-api.us-west-1.amazonaws.com
execute-api.us-west-2.amazonaws.com

// Amazon Bedrock AgentCore Identity Consent Portal
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: _MPIAF4IUV7E6TWCRJLOA3T4PHY
consent-portal.bedrock-agentcore.ap-northeast-1.amazonaws.com
consent-portal.bedrock-agentcore.ap-northeast-2.amazonaws.com
consent-portal.bedrock-agentcore.ap-south-1.amazonaws.com
consent-portal.bedrock-agentcore.ap-south-2.amazonaws.com
consent-portal.bedrock-agentcore.ap-southeast-1.amazonaws.com
consent-portal.bedrock-agentcore.ap-southeast-2.amazonaws.com
consent-portal.bedrock-agentcore.ap-southeast-5.amazonaws.com
consent-portal.bedrock-agentcore.ap-southeast-7.amazonaws.com
consent-portal.bedrock-agentcore.ca-central-1.amazonaws.com
consent-portal.bedrock-agentcore.eu-central-1.amazonaws.com
consent-portal.bedrock-agentcore.eu-north-1.amazonaws.com
consent-portal.bedrock-agentcore.eu-south-1.amazonaws.com
consent-portal.bedrock-agentcore.eu-south-2.amazonaws.com
consent-portal.bedrock-agentcore.eu-west-1.amazonaws.com
consent-portal.bedrock-agentcore.eu-west-2.amazonaws.com
consent-portal.bedrock-agentcore.eu-west-3.amazonaws.com
consent-portal.bedrock-agentcore.sa-east-1.amazonaws.com
consent-portal.bedrock-agentcore.us-east-1.amazonaws.com
consent-portal.bedrock-agentcore.us-east-2.amazonaws.com
consent-portal.bedrock-agentcore.us-gov-west-1.amazonaws.com
consent-portal.bedrock-agentcore.us-west-1.amazonaws.com
consent-portal.bedrock-agentcore.us-west-2.amazonaws.com

// Amazon CloudFront
// Submitted by Donavan Miller <donavanm@amazon.com>
// Reference: 54144616-fd49-4435-8535-19c6a601bdb3
cloudfront.net

// Amazon Cognito
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: dd7b1be3-c336-4750-8e69-85d381b572dd
auth.af-south-1.amazoncognito.com
auth.ap-east-1.amazoncognito.com
auth.ap-east-2.amazoncognito.com
auth.ap-northeast-1.amazoncognito.com
auth.ap-northeast-2.amazoncognito.com
auth.ap-northeast-3.amazoncognito.com
auth.ap-south-1.amazoncognito.com
auth.ap-south-2.amazoncognito.com
auth.ap-southeast-1.amazoncognito.com
auth.ap-southeast-2.amazoncognito.com
auth.ap-southeast-3.amazoncognito.com
auth.ap-southeast-4.amazoncognito.com
auth.ap-southeast-5.amazoncognito.com
auth.ap-southeast-6.amazoncognito.com
auth.ap-southeast-7.amazoncognito.com
auth.ca-central-1.amazoncognito.com
auth.ca-west-1.amazoncognito.com
auth.eu-central-1.amazoncognito.com
auth.eu-central-2.amazoncognito.com
auth.eu-north-1.amazoncognito.com
auth.eu-south-1.amazoncognito.com
auth.eu-south-2.amazoncognito.com
auth.eu-west-1.amazoncognito.com
auth.eu-west-2.amazoncognito.com
auth.eu-west-3.amazoncognito.com
auth.il-central-1.amazoncognito.com
auth.me-central-1.amazoncognito.com
auth.me-south-1.amazoncognito.com
auth.mx-central-1.amazoncognito.com
auth.sa-east-1.amazoncognito.com
auth.us-east-1.amazoncognito.com
auth-fips.us-east-1.amazoncognito.com
auth.us-east-2.amazoncognito.com
auth-fips.us-east-2.amazoncognito.com
auth-fips.us-gov-east-1.amazoncognito.com
auth-fips.us-gov-west-1.amazoncognito.com
auth.us-west-1.amazoncognito.com
auth-fips.us-west-1.amazoncognito.com
auth.us-west-2.amazoncognito.com
auth-fips.us-west-2.amazoncognito.com
auth.cognito-idp.eusc-de-east-1.on.amazonwebservices.eu

// Amazon EC2
// Submitted by Luke Wells <psl-maintainers@amazon.com>
// Reference: 4c38fa71-58ac-4768-99e5-689c1767e537
*.compute.amazonaws.com.cn
*.compute.amazonaws.com
*.compute-1.amazonaws.com
us-east-1.amazonaws.com

// Amazon EMR
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: 82f43f9f-bbb8-400e-8349-854f5a62f20d
emrappui-prod.cn-north-1.amazonaws.com.cn
emrnotebooks-prod.cn-north-1.amazonaws.com.cn
emrstudio-prod.cn-north-1.amazonaws.com.cn
emrappui-prod.cn-northwest-1.amazonaws.com.cn
emrnotebooks-prod.cn-northwest-1.amazonaws.com.cn
emrstudio-prod.cn-northwest-1.amazonaws.com.cn
emrappui-prod.af-south-1.amazonaws.com
emrnotebooks-prod.af-south-1.amazonaws.com
emrstudio-prod.af-south-1.amazonaws.com
emrappui-prod.ap-east-1.amazonaws.com
emrnotebooks-prod.ap-east-1.amazonaws.com
emrstudio-prod.ap-east-1.amazonaws.com
emrappui-prod.ap-northeast-1.amazonaws.com
emrnotebooks-prod.ap-northeast-1.amazonaws.com
emrstudio-prod.ap-northeast-1.amazonaws.com
emrappui-prod.ap-northeast-2.amazonaws.com
emrnotebooks-prod.ap-northeast-2.amazonaws.com
emrstudio-prod.ap-northeast-2.amazonaws.com
emrappui-prod.ap-northeast-3.amazonaws.com
emrnotebooks-prod.ap-northeast-3.amazonaws.com
emrstudio-prod.ap-northeast-3.amazonaws.com
emrappui-prod.ap-south-1.amazonaws.com
emrnotebooks-prod.ap-south-1.amazonaws.com
emrstudio-prod.ap-south-1.amazonaws.com
emrappui-prod.ap-south-2.amazonaws.com
emrnotebooks-prod.ap-south-2.amazonaws.com
emrstudio-prod.ap-south-2.amazonaws.com
emrappui-prod.ap-southeast-1.amazonaws.com
emrnotebooks-prod.ap-southeast-1.amazonaws.com
emrstudio-prod.ap-southeast-1.amazonaws.com
emrappui-prod.ap-southeast-2.amazonaws.com
emrnotebooks-prod.ap-southeast-2.amazonaws.com
emrstudio-prod.ap-southeast-2.amazonaws.com
emrappui-prod.ap-southeast-3.amazonaws.com
emrnotebooks-prod.ap-southeast-3.amazonaws.com
emrstudio-prod.ap-southeast-3.amazonaws.com
emrappui-prod.ap-southeast-4.amazonaws.com
emrnotebooks-prod.ap-southeast-4.amazonaws.com
emrstudio-prod.ap-southeast-4.amazonaws.com
emrappui-prod.ca-central-1.amazonaws.com
emrnotebooks-prod.ca-central-1.amazonaws.com
emrstudio-prod.ca-central-1.amazonaws.com
emrappui-prod.ca-west-1.amazonaws.com
emrnotebooks-prod.ca-west-1.amazonaws.com
emrstudio-prod.ca-west-1.amazonaws.com
emrappui-prod.eu-central-1.amazonaws.com
emrnotebooks-prod.eu-central-1.amazonaws.com
emrstudio-prod.eu-central-1.amazonaws.com
emrappui-prod.eu-central-2.amazonaws.com
emrnotebooks-prod.eu-central-2.amazonaws.com
emrstudio-prod.eu-central-2.amazonaws.com
emrappui-prod.eu-north-1.amazonaws.com
emrnotebooks-prod.eu-north-1.amazonaws.com
emrstudio-prod.eu-north-1.amazonaws.com
emrappui-prod.eu-south-1.amazonaws.com
emrnotebooks-prod.eu-south-1.amazonaws.com
emrstudio-prod.eu-south-1.amazonaws.com
emrappui-prod.eu-south-2.amazonaws.com
emrnotebooks-prod.eu-south-2.amazonaws.com
emrstudio-prod.eu-south-2.amazonaws.com
emrappui-prod.eu-west-1.amazonaws.com
emrnotebooks-prod.eu-west-1.amazonaws.com
emrstudio-prod.eu-west-1.amazonaws.com
emrappui-prod.eu-west-2.amazonaws.com
emrnotebooks-prod.eu-west-2.amazonaws.com
emrstudio-prod.eu-west-2.amazonaws.com
emrappui-prod.eu-west-3.amazonaws.com
emrnotebooks-prod.eu-west-3.amazonaws.com
emrstudio-prod.eu-west-3.amazonaws.com
emrappui-prod.il-central-1.amazonaws.com
emrnotebooks-prod.il-central-1.amazonaws.com
emrstudio-prod.il-central-1.amazonaws.com
emrappui-prod.me-central-1.amazonaws.com
emrnotebooks-prod.me-central-1.amazonaws.com
emrstudio-prod.me-central-1.amazonaws.com
emrappui-prod.me-south-1.amazonaws.com
emrnotebooks-prod.me-south-1.amazonaws.com
emrstudio-prod.me-south-1.amazonaws.com
emrappui-prod.sa-east-1.amazonaws.com
emrnotebooks-prod.sa-east-1.amazonaws.com
emrstudio-prod.sa-east-1.amazonaws.com
emrappui-prod.us-east-1.amazonaws.com
emrnotebooks-prod.us-east-1.amazonaws.com
emrstudio-prod.us-east-1.amazonaws.com
emrappui-prod.us-east-2.amazonaws.com
emrnotebooks-prod.us-east-2.amazonaws.com
emrstudio-prod.us-east-2.amazonaws.com
emrappui-prod.us-gov-east-1.amazonaws.com
emrnotebooks-prod.us-gov-east-1.amazonaws.com
emrstudio-prod.us-gov-east-1.amazonaws.com
emrappui-prod.us-gov-west-1.amazonaws.com
emrnotebooks-prod.us-gov-west-1.amazonaws.com
emrstudio-prod.us-gov-west-1.amazonaws.com
emrappui-prod.us-west-1.amazonaws.com
emrnotebooks-prod.us-west-1.amazonaws.com
emrstudio-prod.us-west-1.amazonaws.com
emrappui-prod.us-west-2.amazonaws.com
emrnotebooks-prod.us-west-2.amazonaws.com
emrstudio-prod.us-west-2.amazonaws.com

// Amazon Lightsail
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: _BNEF4RCADXL7ELNLFZHYJMSMW4
amazonlightsail.com
*.ap-east-1.cs.amazonlightsail.com
*.ap-northeast-1.cs.amazonlightsail.com
*.ap-northeast-2.cs.amazonlightsail.com
*.ap-south-1.cs.amazonlightsail.com
*.ap-southeast-1.cs.amazonlightsail.com
*.ap-southeast-2.cs.amazonlightsail.com
*.ap-southeast-3.cs.amazonlightsail.com
*.ap-southeast-5.cs.amazonlightsail.com
*.ca-central-1.cs.amazonlightsail.com
*.eu-central-1.cs.amazonlightsail.com
*.eu-north-1.cs.amazonlightsail.com
*.eu-south-2.cs.amazonlightsail.com
*.eu-west-1.cs.amazonlightsail.com
*.eu-west-2.cs.amazonlightsail.com
*.eu-west-3.cs.amazonlightsail.com
*.sa-east-1.cs.amazonlightsail.com
*.us-east-1.cs.amazonlightsail.com
*.us-east-2.cs.amazonlightsail.com
*.us-west-2.cs.amazonlightsail.com

// Amazon Managed Workflows for Apache Airflow
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: _2D43DR7RQE2YAOU6AMDMC65YVY
*.airflow.af-south-1.on.aws
*.airflow.ap-east-1.on.aws
*.airflow.ap-northeast-1.on.aws
*.airflow.ap-northeast-2.on.aws
*.airflow.ap-northeast-3.on.aws
*.airflow.ap-south-1.on.aws
*.airflow.ap-south-2.on.aws
*.airflow.ap-southeast-1.on.aws
*.airflow.ap-southeast-2.on.aws
*.airflow.ap-southeast-3.on.aws
*.airflow.ap-southeast-4.on.aws
*.airflow.ap-southeast-5.on.aws
*.airflow.ap-southeast-7.on.aws
*.airflow.ca-central-1.on.aws
*.airflow.ca-west-1.on.aws
*.airflow.eu-central-1.on.aws
*.airflow.eu-central-2.on.aws
*.airflow.eu-north-1.on.aws
*.airflow.eu-south-1.on.aws
*.airflow.eu-south-2.on.aws
*.airflow.eu-west-1.on.aws
*.airflow.eu-west-2.on.aws
*.airflow.eu-west-3.on.aws
*.airflow.il-central-1.on.aws
*.airflow.me-central-1.on.aws
*.airflow.me-south-1.on.aws
*.airflow.sa-east-1.on.aws
*.airflow.us-east-1.on.aws
*.airflow.us-east-2.on.aws
*.airflow.us-west-1.on.aws
*.airflow.us-west-2.on.aws
*.cn-north-1.airflow.amazonaws.com.cn
*.cn-northwest-1.airflow.amazonaws.com.cn
*.airflow.cn-north-1.on.amazonwebservices.com.cn
*.airflow.cn-northwest-1.on.amazonwebservices.com.cn
*.af-south-1.airflow.amazonaws.com
*.ap-east-1.airflow.amazonaws.com
*.ap-northeast-1.airflow.amazonaws.com
*.ap-northeast-2.airflow.amazonaws.com
*.ap-northeast-3.airflow.amazonaws.com
*.ap-south-1.airflow.amazonaws.com
*.ap-south-2.airflow.amazonaws.com
*.ap-southeast-1.airflow.amazonaws.com
*.ap-southeast-2.airflow.amazonaws.com
*.ap-southeast-3.airflow.amazonaws.com
*.ap-southeast-4.airflow.amazonaws.com
*.ap-southeast-5.airflow.amazonaws.com
*.ap-southeast-7.airflow.amazonaws.com
*.ca-central-1.airflow.amazonaws.com
*.ca-west-1.airflow.amazonaws.com
*.eu-central-1.airflow.amazonaws.com
*.eu-central-2.airflow.amazonaws.com
*.eu-north-1.airflow.amazonaws.com
*.eu-south-1.airflow.amazonaws.com
*.eu-south-2.airflow.amazonaws.com
*.eu-west-1.airflow.amazonaws.com
*.eu-west-2.airflow.amazonaws.com
*.eu-west-3.airflow.amazonaws.com
*.il-central-1.airflow.amazonaws.com
*.me-central-1.airflow.amazonaws.com
*.me-south-1.airflow.amazonaws.com
*.sa-east-1.airflow.amazonaws.com
*.us-east-1.airflow.amazonaws.com
*.us-east-2.airflow.amazonaws.com
*.us-west-1.airflow.amazonaws.com
*.us-west-2.airflow.amazonaws.com

// Amazon Relational Database Service
// Submitted by: AWS Security <psl-maintainers@amazon.com>
// Reference: 5aa87906-fd4f-4831-8727-4ffca6094159
*.rds.cn-north-1.amazonaws.com.cn
*.rds.cn-northwest-1.amazonaws.com.cn
*.af-south-1.rds.amazonaws.com
*.ap-east-1.rds.amazonaws.com
*.ap-east-2.rds.amazonaws.com
*.ap-northeast-1.rds.amazonaws.com
*.ap-northeast-2.rds.amazonaws.com
*.ap-northeast-3.rds.amazonaws.com
*.ap-south-1.rds.amazonaws.com
*.ap-south-2.rds.amazonaws.com
*.ap-southeast-1.rds.amazonaws.com
*.ap-southeast-2.rds.amazonaws.com
*.ap-southeast-3.rds.amazonaws.com
*.ap-southeast-4.rds.amazonaws.com
*.ap-southeast-5.rds.amazonaws.com
*.ap-southeast-6.rds.amazonaws.com
*.ap-southeast-7.rds.amazonaws.com
*.ca-central-1.rds.amazonaws.com
*.ca-west-1.rds.amazonaws.com
*.eu-central-1.rds.amazonaws.com
*.eu-central-2.rds.amazonaws.com
*.eu-west-1.rds.amazonaws.com
*.eu-west-2.rds.amazonaws.com
*.eu-west-3.rds.amazonaws.com
*.il-central-1.rds.amazonaws.com
*.me-central-1.rds.amazonaws.com
*.me-south-1.rds.amazonaws.com
*.mx-central-1.rds.amazonaws.com
*.sa-east-1.rds.amazonaws.com
*.us-east-1.rds.amazonaws.com
*.us-east-2.rds.amazonaws.com
*.us-gov-east-1.rds.amazonaws.com
*.us-gov-west-1.rds.amazonaws.com
*.us-northeast-1.rds.amazonaws.com
*.us-west-1.rds.amazonaws.com
*.us-west-2.rds.amazonaws.com

// Amazon S3
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: 6f374c1c-1cc9-47de-8b2a-69ca56a3a3b6
s3.dualstack.cn-north-1.amazonaws.com.cn
s3-accesspoint.dualstack.cn-north-1.amazonaws.com.cn
s3-website.dualstack.cn-north-1.amazonaws.com.cn
s3.cn-north-1.amazonaws.com.cn
s3-accesspoint.cn-north-1.amazonaws.com.cn
s3-deprecated.cn-north-1.amazonaws.com.cn
s3-object-lambda.cn-north-1.amazonaws.com.cn
s3-website.cn-north-1.amazonaws.com.cn
s3.dualstack.cn-northwest-1.amazonaws.com.cn
s3-accesspoint.dualstack.cn-northwest-1.amazonaws.com.cn
s3.cn-northwest-1.amazonaws.com.cn
s3-accesspoint.cn-northwest-1.amazonaws.com.cn
s3-object-lambda.cn-northwest-1.amazonaws.com.cn
s3-website.cn-northwest-1.amazonaws.com.cn
s3.dualstack.af-south-1.amazonaws.com
s3-accesspoint.dualstack.af-south-1.amazonaws.com
s3-website.dualstack.af-south-1.amazonaws.com
s3.af-south-1.amazonaws.com
s3-accesspoint.af-south-1.amazonaws.com
s3-object-lambda.af-south-1.amazonaws.com
s3-website.af-south-1.amazonaws.com
s3.dualstack.ap-east-1.amazonaws.com
s3-accesspoint.dualstack.ap-east-1.amazonaws.com
s3.ap-east-1.amazonaws.com
s3-accesspoint.ap-east-1.amazonaws.com
s3-object-lambda.ap-east-1.amazonaws.com
s3-website.ap-east-1.amazonaws.com
s3.dualstack.ap-northeast-1.amazonaws.com
s3-accesspoint.dualstack.ap-northeast-1.amazonaws.com
s3-website.dualstack.ap-northeast-1.amazonaws.com
s3.ap-northeast-1.amazonaws.com
s3-accesspoint.ap-northeast-1.amazonaws.com
s3-object-lambda.ap-northeast-1.amazonaws.com
s3-website.ap-northeast-1.amazonaws.com
s3.dualstack.ap-northeast-2.amazonaws.com
s3-accesspoint.dualstack.ap-northeast-2.amazonaws.com
s3-website.dualstack.ap-northeast-2.amazonaws.com
s3.ap-northeast-2.amazonaws.com
s3-accesspoint.ap-northeast-2.amazonaws.com
s3-object-lambda.ap-northeast-2.amazonaws.com
s3-website.ap-northeast-2.amazonaws.com
s3.dualstack.ap-northeast-3.amazonaws.com
s3-accesspoint.dualstack.ap-northeast-3.amazonaws.com
s3-website.dualstack.ap-northeast-3.amazonaws.com
s3.ap-northeast-3.amazonaws.com
s3-accesspoint.ap-northeast-3.amazonaws.com
s3-object-lambda.ap-northeast-3.amazonaws.com
s3-website.ap-northeast-3.amazonaws.com
s3.dualstack.ap-south-1.amazonaws.com
s3-accesspoint.dualstack.ap-south-1.amazonaws.com
s3-website.dualstack.ap-south-1.amazonaws.com
s3.ap-south-1.amazonaws.com
s3-accesspoint.ap-south-1.amazonaws.com
s3-object-lambda.ap-south-1.amazonaws.com
s3-website.ap-south-1.amazonaws.com
s3.dualstack.ap-south-2.amazonaws.com
s3-accesspoint.dualstack.ap-south-2.amazonaws.com
s3-website.dualstack.ap-south-2.amazonaws.com
s3.ap-south-2.amazonaws.com
s3-accesspoint.ap-south-2.amazonaws.com
s3-object-lambda.ap-south-2.amazonaws.com
s3-website.ap-south-2.amazonaws.com
s3.dualstack.ap-southeast-1.amazonaws.com
s3-accesspoint.dualstack.ap-southeast-1.amazonaws.com
s3-website.dualstack.ap-southeast-1.amazonaws.com
s3.ap-southeast-1.amazonaws.com
s3-accesspoint.ap-southeast-1.amazonaws.com
s3-object-lambda.ap-southeast-1.amazonaws.com
s3-website.ap-southeast-1.amazonaws.com
s3.dualstack.ap-southeast-2.amazonaws.com
s3-accesspoint.dualstack.ap-southeast-2.amazonaws.com
s3-website.dualstack.ap-southeast-2.amazonaws.com
s3.ap-southeast-2.amazonaws.com
s3-accesspoint.ap-southeast-2.amazonaws.com
s3-object-lambda.ap-southeast-2.amazonaws.com
s3-website.ap-southeast-2.amazonaws.com
s3.dualstack.ap-southeast-3.amazonaws.com
s3-accesspoint.dualstack.ap-southeast-3.amazonaws.com
s3-website.dualstack.ap-southeast-3.amazonaws.com
s3.ap-southeast-3.amazonaws.com
s3-accesspoint.ap-southeast-3.amazonaws.com
s3-object-lambda.ap-southeast-3.amazonaws.com
s3-website.ap-southeast-3.amazonaws.com
s3.dualstack.ap-southeast-4.amazonaws.com
s3-accesspoint.dualstack.ap-southeast-4.amazonaws.com
s3-website.dualstack.ap-southeast-4.amazonaws.com
s3.ap-southeast-4.amazonaws.com
s3-accesspoint.ap-southeast-4.amazonaws.com
s3-object-lambda.ap-southeast-4.amazonaws.com
s3-website.ap-southeast-4.amazonaws.com
s3.dualstack.ap-southeast-5.amazonaws.com
s3-accesspoint.dualstack.ap-southeast-5.amazonaws.com
s3-website.dualstack.ap-southeast-5.amazonaws.com
s3.ap-southeast-5.amazonaws.com
s3-accesspoint.ap-southeast-5.amazonaws.com
s3-deprecated.ap-southeast-5.amazonaws.com
s3-object-lambda.ap-southeast-5.amazonaws.com
s3-website.ap-southeast-5.amazonaws.com
s3.dualstack.ca-central-1.amazonaws.com
s3-accesspoint.dualstack.ca-central-1.amazonaws.com
s3-accesspoint-fips.dualstack.ca-central-1.amazonaws.com
s3-fips.dualstack.ca-central-1.amazonaws.com
s3-website.dualstack.ca-central-1.amazonaws.com
s3.ca-central-1.amazonaws.com
s3-accesspoint.ca-central-1.amazonaws.com
s3-accesspoint-fips.ca-central-1.amazonaws.com
s3-fips.ca-central-1.amazonaws.com
s3-object-lambda.ca-central-1.amazonaws.com
s3-website.ca-central-1.amazonaws.com
s3.dualstack.ca-west-1.amazonaws.com
s3-accesspoint.dualstack.ca-west-1.amazonaws.com
s3-accesspoint-fips.dualstack.ca-west-1.amazonaws.com
s3-fips.dualstack.ca-west-1.amazonaws.com
s3-website.dualstack.ca-west-1.amazonaws.com
s3.ca-west-1.amazonaws.com
s3-accesspoint.ca-west-1.amazonaws.com
s3-accesspoint-fips.ca-west-1.amazonaws.com
s3-fips.ca-west-1.amazonaws.com
s3-object-lambda.ca-west-1.amazonaws.com
s3-website.ca-west-1.amazonaws.com
s3.dualstack.eu-central-1.amazonaws.com
s3-accesspoint.dualstack.eu-central-1.amazonaws.com
s3-website.dualstack.eu-central-1.amazonaws.com
s3.eu-central-1.amazonaws.com
s3-accesspoint.eu-central-1.amazonaws.com
s3-object-lambda.eu-central-1.amazonaws.com
s3-website.eu-central-1.amazonaws.com
s3.dualstack.eu-central-2.amazonaws.com
s3-accesspoint.dualstack.eu-central-2.amazonaws.com
s3-website.dualstack.eu-central-2.amazonaws.com
s3.eu-central-2.amazonaws.com
s3-accesspoint.eu-central-2.amazonaws.com
s3-object-lambda.eu-central-2.amazonaws.com
s3-website.eu-central-2.amazonaws.com
s3.dualstack.eu-north-1.amazonaws.com
s3-accesspoint.dualstack.eu-north-1.amazonaws.com
s3.eu-north-1.amazonaws.com
s3-accesspoint.eu-north-1.amazonaws.com
s3-object-lambda.eu-north-1.amazonaws.com
s3-website.eu-north-1.amazonaws.com
s3.dualstack.eu-south-1.amazonaws.com
s3-accesspoint.dualstack.eu-south-1.amazonaws.com
s3-website.dualstack.eu-south-1.amazonaws.com
s3.eu-south-1.amazonaws.com
s3-accesspoint.eu-south-1.amazonaws.com
s3-object-lambda.eu-south-1.amazonaws.com
s3-website.eu-south-1.amazonaws.com
s3.dualstack.eu-south-2.amazonaws.com
s3-accesspoint.dualstack.eu-south-2.amazonaws.com
s3-website.dualstack.eu-south-2.amazonaws.com
s3.eu-south-2.amazonaws.com
s3-accesspoint.eu-south-2.amazonaws.com
s3-object-lambda.eu-south-2.amazonaws.com
s3-website.eu-south-2.amazonaws.com
s3.dualstack.eu-west-1.amazonaws.com
s3-accesspoint.dualstack.eu-west-1.amazonaws.com
s3-website.dualstack.eu-west-1.amazonaws.com
s3.eu-west-1.amazonaws.com
s3-accesspoint.eu-west-1.amazonaws.com
s3-deprecated.eu-west-1.amazonaws.com
s3-object-lambda.eu-west-1.amazonaws.com
s3-website.eu-west-1.amazonaws.com
s3.dualstack.eu-west-2.amazonaws.com
s3-accesspoint.dualstack.eu-west-2.amazonaws.com
s3.eu-west-2.amazonaws.com
s3-accesspoint.eu-west-2.amazonaws.com
s3-object-lambda.eu-west-2.amazonaws.com
s3-website.eu-west-2.amazonaws.com
s3.dualstack.eu-west-3.amazonaws.com
s3-accesspoint.dualstack.eu-west-3.amazonaws.com
s3-website.dualstack.eu-west-3.amazonaws.com
s3.eu-west-3.amazonaws.com
s3-accesspoint.eu-west-3.amazonaws.com
s3-object-lambda.eu-west-3.amazonaws.com
s3-website.eu-west-3.amazonaws.com
s3.dualstack.il-central-1.amazonaws.com
s3-accesspoint.dualstack.il-central-1.amazonaws.com
s3-website.dualstack.il-central-1.amazonaws.com
s3.il-central-1.amazonaws.com
s3-accesspoint.il-central-1.amazonaws.com
s3-object-lambda.il-central-1.amazonaws.com
s3-website.il-central-1.amazonaws.com
s3.dualstack.me-central-1.amazonaws.com
s3-accesspoint.dualstack.me-central-1.amazonaws.com
s3-website.dualstack.me-central-1.amazonaws.com
s3.me-central-1.amazonaws.com
s3-accesspoint.me-central-1.amazonaws.com
s3-object-lambda.me-central-1.amazonaws.com
s3-website.me-central-1.amazonaws.com
s3.dualstack.me-south-1.amazonaws.com
s3-accesspoint.dualstack.me-south-1.amazonaws.com
s3.me-south-1.amazonaws.com
s3-accesspoint.me-south-1.amazonaws.com
s3-object-lambda.me-south-1.amazonaws.com
s3-website.me-south-1.amazonaws.com
s3.amazonaws.com
s3-1.amazonaws.com
s3-ap-east-1.amazonaws.com
s3-ap-northeast-1.amazonaws.com
s3-ap-northeast-2.amazonaws.com
s3-ap-northeast-3.amazonaws.com
s3-ap-south-1.amazonaws.com
s3-ap-southeast-1.amazonaws.com
s3-ap-southeast-2.amazonaws.com
s3-ca-central-1.amazonaws.com
s3-eu-central-1.amazonaws.com
s3-eu-north-1.amazonaws.com
s3-eu-west-1.amazonaws.com
s3-eu-west-2.amazonaws.com
s3-eu-west-3.amazonaws.com
s3-external-1.amazonaws.com
s3-fips-us-gov-east-1.amazonaws.com
s3-fips-us-gov-west-1.amazonaws.com
mrap.accesspoint.s3-global.amazonaws.com
s3-me-south-1.amazonaws.com
s3-sa-east-1.amazonaws.com
s3-us-east-2.amazonaws.com
s3-us-gov-east-1.amazonaws.com
s3-us-gov-west-1.amazonaws.com
s3-us-west-1.amazonaws.com
s3-us-west-2.amazonaws.com
s3-website-ap-northeast-1.amazonaws.com
s3-website-ap-southeast-1.amazonaws.com
s3-website-ap-southeast-2.amazonaws.com
s3-website-eu-west-1.amazonaws.com
s3-website-sa-east-1.amazonaws.com
s3-website-us-east-1.amazonaws.com
s3-website-us-gov-west-1.amazonaws.com
s3-website-us-west-1.amazonaws.com
s3-website-us-west-2.amazonaws.com
s3.dualstack.sa-east-1.amazonaws.com
s3-accesspoint.dualstack.sa-east-1.amazonaws.com
s3-website.dualstack.sa-east-1.amazonaws.com
s3.sa-east-1.amazonaws.com
s3-accesspoint.sa-east-1.amazonaws.com
s3-object-lambda.sa-east-1.amazonaws.com
s3-website.sa-east-1.amazonaws.com
s3.dualstack.us-east-1.amazonaws.com
s3-accesspoint.dualstack.us-east-1.amazonaws.com
s3-accesspoint-fips.dualstack.us-east-1.amazonaws.com
s3-fips.dualstack.us-east-1.amazonaws.com
s3-website.dualstack.us-east-1.amazonaws.com
s3.us-east-1.amazonaws.com
s3-accesspoint.us-east-1.amazonaws.com
s3-accesspoint-fips.us-east-1.amazonaws.com
s3-deprecated.us-east-1.amazonaws.com
s3-fips.us-east-1.amazonaws.com
s3-object-lambda.us-east-1.amazonaws.com
s3-website.us-east-1.amazonaws.com
s3.dualstack.us-east-2.amazonaws.com
s3-accesspoint.dualstack.us-east-2.amazonaws.com
s3-accesspoint-fips.dualstack.us-east-2.amazonaws.com
s3-fips.dualstack.us-east-2.amazonaws.com
s3-website.dualstack.us-east-2.amazonaws.com
s3.us-east-2.amazonaws.com
s3-accesspoint.us-east-2.amazonaws.com
s3-accesspoint-fips.us-east-2.amazonaws.com
s3-deprecated.us-east-2.amazonaws.com
s3-fips.us-east-2.amazonaws.com
s3-object-lambda.us-east-2.amazonaws.com
s3-website.us-east-2.amazonaws.com
s3.dualstack.us-gov-east-1.amazonaws.com
s3-accesspoint.dualstack.us-gov-east-1.amazonaws.com
s3-accesspoint-fips.dualstack.us-gov-east-1.amazonaws.com
s3-fips.dualstack.us-gov-east-1.amazonaws.com
s3-website.dualstack.us-gov-east-1.amazonaws.com
s3.us-gov-east-1.amazonaws.com
s3-accesspoint.us-gov-east-1.amazonaws.com
s3-accesspoint-fips.us-gov-east-1.amazonaws.com
s3-fips.us-gov-east-1.amazonaws.com
s3-object-lambda.us-gov-east-1.amazonaws.com
s3-website.us-gov-east-1.amazonaws.com
s3.dualstack.us-gov-west-1.amazonaws.com
s3-accesspoint.dualstack.us-gov-west-1.amazonaws.com
s3-accesspoint-fips.dualstack.us-gov-west-1.amazonaws.com
s3-fips.dualstack.us-gov-west-1.amazonaws.com
s3-website.dualstack.us-gov-west-1.amazonaws.com
s3.us-gov-west-1.amazonaws.com
s3-accesspoint.us-gov-west-1.amazonaws.com
s3-accesspoint-fips.us-gov-west-1.amazonaws.com
s3-fips.us-gov-west-1.amazonaws.com
s3-object-lambda.us-gov-west-1.amazonaws.com
s3-website.us-gov-west-1.amazonaws.com
s3.dualstack.us-west-1.amazonaws.com
s3-accesspoint.dualstack.us-west-1.amazonaws.com
s3-accesspoint-fips.dualstack.us-west-1.amazonaws.com
s3-fips.dualstack.us-west-1.amazonaws.com
s3-website.dualstack.us-west-1.amazonaws.com
s3.us-west-1.amazonaws.com
s3-accesspoint.us-west-1.amazonaws.com
s3-accesspoint-fips.us-west-1.amazonaws.com
s3-fips.us-west-1.amazonaws.com
s3-object-lambda.us-west-1.amazonaws.com
s3-website.us-west-1.amazonaws.com
s3.dualstack.us-west-2.amazonaws.com
s3-accesspoint.dualstack.us-west-2.amazonaws.com
s3-accesspoint-fips.dualstack.us-west-2.amazonaws.com
s3-fips.dualstack.us-west-2.amazonaws.com
s3-website.dualstack.us-west-2.amazonaws.com
s3.us-west-2.amazonaws.com
s3-accesspoint.us-west-2.amazonaws.com
s3-accesspoint-fips.us-west-2.amazonaws.com
s3-deprecated.us-west-2.amazonaws.com
s3-fips.us-west-2.amazonaws.com
s3-object-lambda.us-west-2.amazonaws.com
s3-website.us-west-2.amazonaws.com

// Amazon SageMaker Ground Truth
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: 98dbfde4-7802-48c3-8751-b60f204e0d9c
labeling.ap-northeast-1.sagemaker.aws
labeling.ap-northeast-2.sagemaker.aws
labeling.ap-south-1.sagemaker.aws
labeling.ap-southeast-1.sagemaker.aws
labeling.ap-southeast-2.sagemaker.aws
labeling.ca-central-1.sagemaker.aws
labeling.eu-central-1.sagemaker.aws
labeling.eu-west-1.sagemaker.aws
labeling.eu-west-2.sagemaker.aws
labeling.us-east-1.sagemaker.aws
labeling.us-east-2.sagemaker.aws
labeling.us-west-2.sagemaker.aws

// Amazon SageMaker Notebook Instances
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: b5ea56df-669e-43cc-9537-14aa172f5dfc
notebook.af-south-1.sagemaker.aws
notebook.ap-east-1.sagemaker.aws
notebook.ap-northeast-1.sagemaker.aws
notebook.ap-northeast-2.sagemaker.aws
notebook.ap-northeast-3.sagemaker.aws
notebook.ap-south-1.sagemaker.aws
notebook.ap-south-2.sagemaker.aws
notebook.ap-southeast-1.sagemaker.aws
notebook.ap-southeast-2.sagemaker.aws
notebook.ap-southeast-3.sagemaker.aws
notebook.ap-southeast-4.sagemaker.aws
notebook.ca-central-1.sagemaker.aws
notebook-fips.ca-central-1.sagemaker.aws
notebook.ca-west-1.sagemaker.aws
notebook-fips.ca-west-1.sagemaker.aws
notebook.eu-central-1.sagemaker.aws
notebook.eu-central-2.sagemaker.aws
notebook.eu-north-1.sagemaker.aws
notebook.eu-south-1.sagemaker.aws
notebook.eu-south-2.sagemaker.aws
notebook.eu-west-1.sagemaker.aws
notebook.eu-west-2.sagemaker.aws
notebook.eu-west-3.sagemaker.aws
notebook.il-central-1.sagemaker.aws
notebook.me-central-1.sagemaker.aws
notebook.me-south-1.sagemaker.aws
notebook.sa-east-1.sagemaker.aws
notebook.us-east-1.sagemaker.aws
notebook-fips.us-east-1.sagemaker.aws
notebook.us-east-2.sagemaker.aws
notebook-fips.us-east-2.sagemaker.aws
notebook.us-gov-east-1.sagemaker.aws
notebook-fips.us-gov-east-1.sagemaker.aws
notebook.us-gov-west-1.sagemaker.aws
notebook-fips.us-gov-west-1.sagemaker.aws
notebook.us-west-1.sagemaker.aws
notebook-fips.us-west-1.sagemaker.aws
notebook.us-west-2.sagemaker.aws
notebook-fips.us-west-2.sagemaker.aws
notebook.cn-north-1.sagemaker.com.cn
notebook.cn-northwest-1.sagemaker.com.cn

// Amazon SageMaker Studio
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: 475f237e-ab88-4041-9f41-7cfccdf66aeb
studio.af-south-1.sagemaker.aws
studio.ap-east-1.sagemaker.aws
studio.ap-northeast-1.sagemaker.aws
studio.ap-northeast-2.sagemaker.aws
studio.ap-northeast-3.sagemaker.aws
studio.ap-south-1.sagemaker.aws
studio.ap-southeast-1.sagemaker.aws
studio.ap-southeast-2.sagemaker.aws
studio.ap-southeast-3.sagemaker.aws
studio.ca-central-1.sagemaker.aws
studio.eu-central-1.sagemaker.aws
studio.eu-central-2.sagemaker.aws
studio.eu-north-1.sagemaker.aws
studio.eu-south-1.sagemaker.aws
studio.eu-south-2.sagemaker.aws
studio.eu-west-1.sagemaker.aws
studio.eu-west-2.sagemaker.aws
studio.eu-west-3.sagemaker.aws
studio.il-central-1.sagemaker.aws
studio.me-central-1.sagemaker.aws
studio.me-south-1.sagemaker.aws
studio.sa-east-1.sagemaker.aws
studio.us-east-1.sagemaker.aws
studio.us-east-2.sagemaker.aws
studio.us-gov-east-1.sagemaker.aws
studio-fips.us-gov-east-1.sagemaker.aws
studio.us-gov-west-1.sagemaker.aws
studio-fips.us-gov-west-1.sagemaker.aws
studio.us-west-1.sagemaker.aws
studio.us-west-2.sagemaker.aws
studio.cn-north-1.sagemaker.com.cn
studio.cn-northwest-1.sagemaker.com.cn

// Amazon SageMaker with MLflow
// Submited by: AWS Security <psl-maintainers@amazon.com>
// Reference: c19f92b3-a82a-452d-8189-831b572eea7e
*.experiments.sagemaker.aws

// Analytics on AWS
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: 955f9f40-a495-4e73-ae85-67b77ac9cadd
analytics-gateway.ap-northeast-1.amazonaws.com
analytics-gateway.ap-northeast-2.amazonaws.com
analytics-gateway.ap-south-1.amazonaws.com
analytics-gateway.ap-southeast-1.amazonaws.com
analytics-gateway.ap-southeast-2.amazonaws.com
analytics-gateway.eu-central-1.amazonaws.com
analytics-gateway.eu-west-1.amazonaws.com
analytics-gateway.us-east-1.amazonaws.com
analytics-gateway.us-east-2.amazonaws.com
analytics-gateway.us-west-2.amazonaws.com

// AWS Amplify
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: c35bed18-6f4f-424f-9298-5756f2f7d72b
amplifyapp.com

// AWS App Runner
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: 6828c008-ba5d-442f-ade5-48da4e7c2316
*.awsapprunner.com

// AWS Cloud9
// Submitted by: AWS Security <psl-maintainers@amazon.com>
// Reference: 30717f72-4007-4f0f-8ed4-864c6f2efec9
webview-assets.aws-cloud9.af-south-1.amazonaws.com
vfs.cloud9.af-south-1.amazonaws.com
webview-assets.cloud9.af-south-1.amazonaws.com
webview-assets.aws-cloud9.ap-east-1.amazonaws.com
vfs.cloud9.ap-east-1.amazonaws.com
webview-assets.cloud9.ap-east-1.amazonaws.com
webview-assets.aws-cloud9.ap-northeast-1.amazonaws.com
vfs.cloud9.ap-northeast-1.amazonaws.com
webview-assets.cloud9.ap-northeast-1.amazonaws.com
webview-assets.aws-cloud9.ap-northeast-2.amazonaws.com
vfs.cloud9.ap-northeast-2.amazonaws.com
webview-assets.cloud9.ap-northeast-2.amazonaws.com
webview-assets.aws-cloud9.ap-northeast-3.amazonaws.com
vfs.cloud9.ap-northeast-3.amazonaws.com
webview-assets.cloud9.ap-northeast-3.amazonaws.com
webview-assets.aws-cloud9.ap-south-1.amazonaws.com
vfs.cloud9.ap-south-1.amazonaws.com
webview-assets.cloud9.ap-south-1.amazonaws.com
webview-assets.aws-cloud9.ap-southeast-1.amazonaws.com
vfs.cloud9.ap-southeast-1.amazonaws.com
webview-assets.cloud9.ap-southeast-1.amazonaws.com
webview-assets.aws-cloud9.ap-southeast-2.amazonaws.com
vfs.cloud9.ap-southeast-2.amazonaws.com
webview-assets.cloud9.ap-southeast-2.amazonaws.com
webview-assets.aws-cloud9.ca-central-1.amazonaws.com
vfs.cloud9.ca-central-1.amazonaws.com
webview-assets.cloud9.ca-central-1.amazonaws.com
webview-assets.aws-cloud9.eu-central-1.amazonaws.com
vfs.cloud9.eu-central-1.amazonaws.com
webview-assets.cloud9.eu-central-1.amazonaws.com
webview-assets.aws-cloud9.eu-north-1.amazonaws.com
vfs.cloud9.eu-north-1.amazonaws.com
webview-assets.cloud9.eu-north-1.amazonaws.com
webview-assets.aws-cloud9.eu-south-1.amazonaws.com
vfs.cloud9.eu-south-1.amazonaws.com
webview-assets.cloud9.eu-south-1.amazonaws.com
webview-assets.aws-cloud9.eu-west-1.amazonaws.com
vfs.cloud9.eu-west-1.amazonaws.com
webview-assets.cloud9.eu-west-1.amazonaws.com
webview-assets.aws-cloud9.eu-west-2.amazonaws.com
vfs.cloud9.eu-west-2.amazonaws.com
webview-assets.cloud9.eu-west-2.amazonaws.com
webview-assets.aws-cloud9.eu-west-3.amazonaws.com
vfs.cloud9.eu-west-3.amazonaws.com
webview-assets.cloud9.eu-west-3.amazonaws.com
webview-assets.aws-cloud9.il-central-1.amazonaws.com
vfs.cloud9.il-central-1.amazonaws.com
webview-assets.aws-cloud9.me-south-1.amazonaws.com
vfs.cloud9.me-south-1.amazonaws.com
webview-assets.cloud9.me-south-1.amazonaws.com
webview-assets.aws-cloud9.sa-east-1.amazonaws.com
vfs.cloud9.sa-east-1.amazonaws.com
webview-assets.cloud9.sa-east-1.amazonaws.com
webview-assets.aws-cloud9.us-east-1.amazonaws.com
vfs.cloud9.us-east-1.amazonaws.com
webview-assets.cloud9.us-east-1.amazonaws.com
webview-assets.aws-cloud9.us-east-2.amazonaws.com
vfs.cloud9.us-east-2.amazonaws.com
webview-assets.cloud9.us-east-2.amazonaws.com
webview-assets.aws-cloud9.us-west-1.amazonaws.com
vfs.cloud9.us-west-1.amazonaws.com
webview-assets.cloud9.us-west-1.amazonaws.com
webview-assets.aws-cloud9.us-west-2.amazonaws.com
vfs.cloud9.us-west-2.amazonaws.com
webview-assets.cloud9.us-west-2.amazonaws.com

// AWS Directory Service
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: a13203e8-42dc-4045-a0d2-2ee67bed1068
awsapps.com

// AWS Elastic Beanstalk
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: _CCBN322SBHBCSUGB7BBDVTREDI
cn-north-1.eb.amazonaws.com.cn
cn-northwest-1.eb.amazonaws.com.cn
elasticbeanstalk.com
af-south-1.elasticbeanstalk.com
ap-east-1.elasticbeanstalk.com
ap-northeast-1.elasticbeanstalk.com
ap-northeast-2.elasticbeanstalk.com
ap-northeast-3.elasticbeanstalk.com
ap-south-1.elasticbeanstalk.com
ap-south-2.elasticbeanstalk.com
ap-southeast-1.elasticbeanstalk.com
ap-southeast-2.elasticbeanstalk.com
ap-southeast-3.elasticbeanstalk.com
ap-southeast-4.elasticbeanstalk.com
ap-southeast-5.elasticbeanstalk.com
ap-southeast-6.elasticbeanstalk.com
ap-southeast-7.elasticbeanstalk.com
ca-central-1.elasticbeanstalk.com
ca-west-1.elasticbeanstalk.com
eu-central-1.elasticbeanstalk.com
eu-central-2.elasticbeanstalk.com
eu-north-1.elasticbeanstalk.com
eu-south-1.elasticbeanstalk.com
eu-south-2.elasticbeanstalk.com
eu-west-1.elasticbeanstalk.com
eu-west-2.elasticbeanstalk.com
eu-west-3.elasticbeanstalk.com
il-central-1.elasticbeanstalk.com
me-central-1.elasticbeanstalk.com
me-south-1.elasticbeanstalk.com
sa-east-1.elasticbeanstalk.com
us-east-1.elasticbeanstalk.com
us-east-2.elasticbeanstalk.com
us-gov-east-1.elasticbeanstalk.com
us-gov-west-1.elasticbeanstalk.com
us-west-1.elasticbeanstalk.com
us-west-2.elasticbeanstalk.com

// (AWS) Elastic Load Balancing
// Submitted by Luke Wells <psl-maintainers@amazon.com>
// Reference: 12a3d528-1bac-4433-a359-a395867ffed2
*.elb.amazonaws.com.cn
*.elb.amazonaws.com

// AWS Global Accelerator
// Submitted by Daniel Massaguer <psl-maintainers@amazon.com>
// Reference: d916759d-a08b-4241-b536-4db887383a6a
awsglobalaccelerator.com

// AWS Lambda Function URLs
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: 57df74ca-0820-46a5-89ea-0f0d0c4714b7
lambda-url.af-south-1.on.aws
lambda-url.ap-east-1.on.aws
lambda-url.ap-northeast-1.on.aws
lambda-url.ap-northeast-2.on.aws
lambda-url.ap-northeast-3.on.aws
lambda-url.ap-south-1.on.aws
lambda-url.ap-southeast-1.on.aws
lambda-url.ap-southeast-2.on.aws
lambda-url.ap-southeast-3.on.aws
lambda-url.ca-central-1.on.aws
lambda-url.eu-central-1.on.aws
lambda-url.eu-north-1.on.aws
lambda-url.eu-south-1.on.aws
lambda-url.eu-west-1.on.aws
lambda-url.eu-west-2.on.aws
lambda-url.eu-west-3.on.aws
lambda-url.me-south-1.on.aws
lambda-url.sa-east-1.on.aws
lambda-url.us-east-1.on.aws
lambda-url.us-east-2.on.aws
lambda-url.us-west-1.on.aws
lambda-url.us-west-2.on.aws

// AWS re:Post Private
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: 83385945-225f-416e-9aa0-ad0632bfdcee
*.private.repost.aws

// AWS Transfer Family web apps
// Submitted by AWS Security <psl-maintainers@amazon.com>
// Reference: _PYLGNY4SQAVGHDG4DGP234KPQY
transfer-webapp.af-south-1.on.aws
transfer-webapp.ap-east-1.on.aws
transfer-webapp.ap-east-2.on.aws
transfer-webapp.ap-northeast-1.on.aws
transfer-webapp.ap-northeast-2.on.aws
transfer-webapp.ap-northeast-3.on.aws
transfer-webapp.ap-south-1.on.aws
transfer-webapp.ap-south-2.on.aws
transfer-webapp.ap-southeast-1.on.aws
transfer-webapp.ap-southeast-2.on.aws
transfer-webapp.ap-southeast-3.on.aws
transfer-webapp.ap-southeast-4.on.aws
transfer-webapp.ap-southeast-5.on.aws
transfer-webapp.ap-southeast-6.on.aws
transfer-webapp.ap-southeast-7.on.aws
transfer-webapp.ca-central-1.on.aws
transfer-webapp.ca-west-1.on.aws
transfer-webapp.eu-central-1.on.aws
transfer-webapp.eu-central-2.on.aws
transfer-webapp.eu-north-1.on.aws
transfer-webapp.eu-south-1.on.aws
transfer-webapp.eu-south-2.on.aws
transfer-webapp.eu-west-1.on.aws
transfer-webapp.eu-west-2.on.aws
transfer-webapp.eu-west-3.on.aws
transfer-webapp.il-central-1.on.aws
transfer-webapp.me-central-1.on.aws
transfer-webapp.me-south-1.on.aws
transfer-webapp.mx-central-1.on.aws
transfer-webapp.sa-east-1.on.aws
transfer-webapp.us-east-1.on.aws
transfer-webapp.us-east-2.on.aws
transfer-webapp.us-gov-east-1.on.aws
transfer-webapp-fips.us-gov-east-1.on.aws
transfer-webapp.us-gov-west-1.on.aws
transfer-webapp-fips.us-gov-west-1.on.aws
transfer-webapp.us-west-1.on.aws
transfer-webapp.us-west-2.on.aws
transfer-webapp.cn-north-1.on.amazonwebservices.com.cn
transfer-webapp.cn-northwest-1.on.amazonwebservices.com.cn
transfer-webapp.eusc-de-east-1.on.amazonwebservices.eu

// eero
// Submitted by Yue Kang <eero-dynamic-dns@amazon.com>
// Reference: 264afe70-f62c-4c02-8ab9-b5281ed24461
eero.online
eero-stage.online

// concludes Amazon

// Amba : https://amba.dev
// Submitted by Amba Abuse Desk <abuse@amba.dev>
app.amba.host
cdn.amba.host
fn.amba.host
go.amba.host

// Anomaly : https://opencode.ai
// Submitted by Dax Raad <security@anoma.ly>
opentunnel.xyz

// Antagonist B.V. : https://www.antagonist.nl/
// Submitted by Sander Hoentjen <systeembeheer@antagonist.nl>
antagonist.cloud

// Anthropic : https://www.anthropic.com/
// Submitted by Sid Bidasaria <security@anthropic.com>
claude.app
claudeusercontent.com
frame.claudeusercontent.com

// Apigee : https://apigee.com/
// Submitted by Apigee Security Team <security@apigee.com>
apigee.io

// Apis Networks : https://apisnetworks.com
// Submitted by Matt Saladna <matt@apisnetworks.com>
panel.dev

// AppDirect, Inc. : https://devs.ai/
// Submitted by Devs.ai Developer Team <developer@devs.ai>
apps.devs.ai

// Apphud : https://apphud.com
// Submitted by Alexander Selivanov <alex@apphud.com>
siiites.com

// Apple : https://www.apple.com
// Submitted by Apple DNS <dnscontact@apple.com>
int.apple
*.cloud.int.apple
*.r.cloud.int.apple
*.ap-north-1.r.cloud.int.apple
*.ap-south-1.r.cloud.int.apple
*.ap-south-2.r.cloud.int.apple
*.eu-central-1.r.cloud.int.apple
*.eu-north-1.r.cloud.int.apple
*.us-central-1.r.cloud.int.apple
*.us-central-2.r.cloud.int.apple
*.us-east-1.r.cloud.int.apple
*.us-east-2.r.cloud.int.apple
*.us-west-1.r.cloud.int.apple
*.us-west-2.r.cloud.int.apple
*.us-west-3.r.cloud.int.apple

// Appspace : https://www.appspace.com
// Submitted by Appspace Security Team <security@appspace.com>
appspacehosted.com
appspaceusercontent.com

// Appudo UG (haftungsbeschr\xE4nkt) : https://www.appudo.com
// Submitted by Alexander Hochbaum <admin@appudo.com>
appudo.net

// Appwrite : https://appwrite.io
// Submitted by Steven Nguyen <security@appwrite.io>
appwrite.global
appwrite.network
*.appwrite.run

// Aptible : https://www.aptible.com/
// Submitted by Thomas Orozco <thomas@aptible.com>
on-aptible.com

// Aquapal : https://aquapal.net/
// Submitted by Aki Ueno <admin@aquapal.net>
f5.si

// ArvanCloud EdgeCompute
// Submitted by ArvanCloud CDN <cdn@arvancloud.ir>
arvanedge.ir

// ASEINet : https://www.aseinet.com/
// Submitted by Asei SEKIGUCHI <mail@aseinet.com>
user.aseinet.ne.jp
gv.vc
d.gv.vc

// Asociaci\xF3n Amigos de la Inform\xE1tica "Euskalamiga" : http://encounter.eus/
// Submitted by Hector Martin <marcan@euskalencounter.org>
user.party.eus

// Association potager.org : https://potager.org/
// Submitted by Lunar <jardiniers@potager.org>
pimienta.org
poivron.org
potager.org
sweetpepper.org

// ASUSTOR Inc. : http://www.asustor.com
// Submitted by Vincent Tseng <vincenttseng@asustor.com>
myasustor.com

// Atlassian : https://atlassian.com
// Submitted by Benjamin McAlary <edge-services@atlassian.com>
*.atlassian-3p.com
*.atlassian-3p-us-gov-mod.com
*.atlassian-isolated-3p.com
cdn.prod.atlassian-dev.net

// Automattic Inc. : https://automattic.com
// Submitted by Stefano Sala <support@spacefast.com>
space.fast
view.fast

// AVM : https://avm.de
// Submitted by Andreas Weise <a.weise@avm.de>
myfritz.link
myfritz.net

// AW AdvisorWebsites.com Software Inc : https://advisorwebsites.com
// Submitted by James Kennedy <domains@advisorwebsites.com>
*.awdev.ca
*.advisor.ws

// AZ.pl sp. z.o.o : https://az.pl
// Submitted by Krzysztof Wolski <krzysztof.wolski@home.eu>
ecommerce-shop.pl

// b-data GmbH : https://www.b-data.io
// Submitted by Olivier Benz <olivier.benz@b-data.ch>
b-data.io

// Balena : https://www.balena.io
// Submitted by Petros Angelatos <petrosagg@balena.io>
balena-devices.com

// BASE, Inc. : https://binc.jp
// Submitted by Yuya NAGASAWA <public-suffix-list@binc.jp>
base.ec
official.ec
buyshop.jp
fashionstore.jp
handcrafted.jp
kawaiishop.jp
supersale.jp
theshop.jp
shopselect.net
base.shop

// BeagleBoard.org Foundation : https://beagleboard.org
// Submitted by Jason Kridner <jkridner@beagleboard.org>
beagleboard.io

// Bear Blog : https://bearblog.dev
// Submitted by Herman Martinus <admin@bearblog.dev>
bearblog.dev

// Bearly : https://bearly.ai
// Submitted by Bearly Support <support@bearly.ai>
bearly.sh

// Beget LLC : https://beget.com
// Submitted by Lev Nekrasov & Nikita Radchenko <admin@beget.com>
*.beget.app
*.begetcdn.cloud

// Besties : https://besties.house
// Submitted by Hazel Cora <hazy@besties.house>
pages.gay

// BinaryLane : http://www.binarylane.com
// Submitted by Nathan O'Sullivan <nathan@mammoth.com.au>
bnr.la

// Bitbucket : http://bitbucket.org
// Submitted by Andy Ortlieb <aortlieb@atlassian.com>
bitbucket.io

// Bitgate, Inc. : https://ship.page
// Submitted by Bitgate, Inc. <abuse@bitgate.com>
ship.place

// Blackbaud, Inc. : https://www.blackbaud.com
// Submitted by Paul Crowder <paul.crowder@blackbaud.com>
blackbaudcdn.net

// Blatech : http://www.blatech.net
// Submitted by Luke Bratch <luke@bratch.co.uk>
of.je

// BlitzWorks : https://blitz.cloud
// Submitted by BlitzWorks <hallo@blitzworks.io>
prod.page

// Block, Inc. : https://block.xyz
// Submitted by Jonathan Boice <security@block.xyz>
square.site

// Blue Bite, LLC : https://bluebite.com
// Submitted by Joshua Weiss <admin.engineering@bluebite.com>
bluebite.io

// Boomla : https://boomla.com
// Submitted by Tibor Halter <thalter@boomla.com>
boomla.net

// Boutir : https://www.boutir.com
// Submitted by Eric Ng Ka Ka <ngkaka@boutir.com>
boutir.com

// Boxfuse : https://boxfuse.com
// Submitted by Axel Fontaine <axel@boxfuse.com>
boxfuse.io

// bplaced : https://www.bplaced.net/
// Submitted by Miroslav Bozic <security@bplaced.net>
square7.ch
bplaced.com
bplaced.de
square7.de
bplaced.net
square7.net

// Brave : https://brave.com
// Submitted by Andrea Brancaleoni <abrancaleoni@brave.com>
brave.app
*.s.brave.app
brave.dev
*.s.brave.dev
brave.io
*.s.brave.io

// Brendly : https://brendly.rs
// Submitted by Dusan Radovanovic <administracija@brendly.rs>
shop.brendly.ba
shop.brendly.hr
shop.brendly.rs

// BrowserSafetyMark
// Submitted by Dave Tharp <browsersafetymark.io@quicinc.com>
browsersafetymark.io

// BRS Media : https://brsmedia.com/
// Submitted by Gavin Brown <gavin.brown@centralnic.com>
radio.am
radio.fm

// Bubble : https://bubble.io/
// Submitted by Merlin Zhao <devops@bubble.io>
cdn.bubble.io
bubbleapps.io

// Butterfly Effect Pte. Ltd. : https://manus.im
// Submitted by Manus Security Team <security@manus.ai>
manus.space

// bwCloud-OS : https://bwcloud-os.de/
// Submitted by Klara Mall <dns@bwcloud-os.de>
*.bwcloud-os-instance.de

// Caf.js Labs LLC : https://www.cafjs.com
// Submitted by Antonio Lain <antlai@cafjs.com>
cafjs.com

// Canva Pty Ltd : https://canva.com/
// Submitted by Joel Aquilina <publicsuffixlist@canva.com>
canva-apps.cn
canva-code.cn
my.canvasite.cn
khsj.cn
canva-apps.com
canva-hosted-embed.com
canvacode.com
rice-labs.com
canva.link
canva.run
my.canva.site

// Carrd : https://carrd.co
// Submitted by AJ <aj@carrd.co>
drr.ac
uwu.ai
carrd.co
crd.co
ju.mp

// CDDO : https://www.gov.uk/guidance/get-an-api-domain-on-govuk
// Submitted by Jamie Tanna <jamie.tanna@digital.cabinet-office.gov.uk>
api.gov.uk

// CDN77.com : http://www.cdn77.com
// Submitted by Jan Krpes <jan.krpes@cdn77.com>
cdn77-storage.com
rsc.contentproxy9.cz
r.cdn77.net
cdn77-ssl.net
c.cdn77.org
rsc.cdn77.org
ssl.origin.cdn77-secure.org

// Ceero ApS : https://ceero.site
// Submitted by Ceero ApS <abuse@ceero.eu>
ceero.site

// CentralNic : https://teaminternet.com/
// Submitted by registry <gavin.brown@centralnic.com>
za.bz
br.com
cn.com
de.com
eu.com
jpn.com
mex.com
ru.com
sa.com
uk.com
us.com
za.com
com.de
gb.net
hu.net
jp.net
se.net
uk.net
ae.org
com.se

// Cityhost LLC : https://cityhost.ua
// Submitted by Maksym Rivtin <support@cityhost.net.ua>
cx.ua

// Civilized Discourse Construction Kit, Inc. : https://www.discourse.org/
// Submitted by Rishabh Nambiar, Michael Brown, Rafael dos Santos Silva <team@discourse.org>
discourse.diy
discourse.group
discourse.team

// Clerk : https://www.clerk.dev
// Submitted by Colin Sidoti <systems@clerk.dev>
clerk.app
clerkstage.app
*.lcl.dev
*.lclstage.dev
*.stg.dev
*.stgstage.dev

// Clever Cloud : https://www.clever-cloud.com/
// Submitted by Quentin Adam <noc@clever-cloud.com>
cleverapps.cc
*.services.clever-cloud.com
cleverapps.io
cleverapps.tech

// ClickRising : https://clickrising.com/
// Submitted by Umut Gumeli <infrastructure-publicsuffixlist@clickrising.com>
clickrising.net

// Cloud DNS Ltd : http://www.cloudns.net
// Submitted by Aleksander Hristov <noc@cloudns.net> & Boyan Peychev <boyan@cloudns.net>
cloudns.asia
cloudns.be
cloud-ip.biz
cloudns.biz
cloud-ip.cc
cloudns.cc
cloudns.ch
cloudns.cl
cloudns.club
abrdns.com
dnsabr.com
ip-ddns.com
cloudns.cx
cloudns.eu
cloudns.in
cloudns.info
ddns-ip.net
dns-cloud.net
dns-dynamic.net
cloudns.nz
cloudns.org
ip-dynamic.org
cloudns.ph
cloudns.pro
cloudns.pw
cloudns.us

// Cloud66 : https://www.cloud66.com/
// Submitted by Khash Sajadi <khash@cloud66.com>
c66.me
cloud66.ws

// CloudAccess.net : https://www.cloudaccess.net/
// Submitted by Pawel Panek <noc@cloudaccess.net>
jdevcloud.com
wpdevcloud.com
cloudaccess.host
freesite.host
cloudaccess.net

// Cloudbees, Inc. : https://www.cloudbees.com/
// Submitted by Mohideen Shajith <jaas-sre-infra@cloudbees.com>
cloudbeesusercontent.io

// Cloudera, Inc. : https://www.cloudera.com/
// Submitted by Kedarnath Waikar <security@cloudera.com>
*.cloudera.site

// Cloudflare, Inc. : https://www.cloudflare.com/
// Submitted by Cloudflare Team <publicsuffixlist@cloudflare.com>
cloudflare.app
cf-ipfs.com
cloudflare-ipfs.com
trycloudflare.com
pages.dev
r2.dev
workers.dev
cloudflare.net
cdn.cloudflare.net
cdn.cloudflareanycast.net
cdn.cloudflarecn.net
cdn.cloudflareglobal.net

// cloudscale.ch AG : https://www.cloudscale.ch/
// Submitted by Gaudenz Steinlin <support@cloudscale.ch>
cust.cloudscale.ch
objects.lpg.cloudscale.ch
objects.rma.cloudscale.ch
lpg.objectstorage.ch
rma.objectstorage.ch

// Cloudzyro Ltd : https://cloudzyro.com
// Submitted by Kofi Agyem <psl@cloudzyro.com>
cloudzyro.app

// Clovyr : https://clovyr.io
// Submitted by Patrick Nielsen <patrick@clovyr.io>
wnext.app

// CNPY : https://cnpy.gdn
// Submitted by Angelo Gladding <angelo@lahacker.net>
cnpy.gdn

// Co & Co : https://co-co.nl/
// Submitted by Govert Versluis <govert@co-co.nl>
*.otap.co

// co.ca : http://registry.co.ca/
co.ca

// co.com Registry, LLC : https://registry.co.com
// Submitted by Gavin Brown <gavin.brown@centralnic.com>
co.com

// Code For Host Inc Ltd : https://codeforhost.com
// Submitted by Mehedi Hasan <support@codeforhost.com>
sch.ac
dev.cv
store.cv

// Codeberg e. V. : https://codeberg.org
// Submitted by Moritz Marquardt <git@momar.de>
codeberg.page

// CodePen : https://codepen.io
// Submitted by Stephen Shaw <support@codepen.io>
codepen.app
codepen.dev

// CodeSandbox B.V. : https://codesandbox.io
// Submitted by Ives van Hoorne <abuse@codesandbox.io>
csb.app
preview.csb.app

// CoDNS B.V.
co.nl
co.no

// Cognition AI, Inc. : https://cognition.ai
// Submitted by Philip Papurt <domains@cognition.ai>
*.devinapps.com

// Combell.com : https://www.combell.com
// Submitted by Combell Team <support@combell.com>
webhosting.be
site.webhosting.be
prvw.eu
hosting-cluster.nl
site.hosting-cluster.nl

// Contentful GmbH : https://www.contentful.com
// Submitted by Contentful Developer Experience Team <prd-ecosystem-dx@contentful.com>
ctfcloud.net

// Converge AI Pte. Ltd. : https://converge.ai
// Submitted by Tyler <support@enter.pro>
prod.enter.pro

// Convex : https://convex.dev/
// Submitted by James Cowling <security@convex.dev>
convex.app
convex.cloud
eu-west-1.convex.cloud
us-east-1.convex.cloud
convex.site
eu-west-1.convex.site
us-east-1.convex.site

// Coordination Center for TLD RU and XN--P1AI : https://cctld.ru/en/domains/domens_ru/reserved/
// Submitted by George Georgievsky <gug@cctld.ru>
ac.ru
edu.ru
gov.ru
int.ru
mil.ru

// CoreSpeed, Inc. : https://corespeed.io
// Submitted by CoreSpeed Team <ops@corespeed.io>
corespeed.app

// COSIMO GmbH : http://www.cosimo.de
// Submitted by Rene Marticke <rmarticke@cosimo.de>
dyn.cosidns.de
dnsupdater.de
dynamisches-dns.de
internet-dns.de
l-o-g-i-n.de
dynamic-dns.info
feste-ip.net
knx-server.net
static-access.net

// Craft Docs Ltd : https://www.craft.do/
// Submitted by Zsombor Fuszenecker <security@craft.do>
craft.me

// Craynic, s.r.o. : http://www.craynic.com/
// Submitted by Ales Krajnik <ales.krajnik@craynic.com>
realm.cz

// Curia : https://curiabots.com
// Submitted by Curia <psl@crbts.app>
crbts.app

// cyber_Folks S.A. : https://cyberfolks.pl
// Submitted by Bartlomiej Kida <security@cyberfolks.pl>
cfolks.pl

// cyon GmbH : https://www.cyon.ch/
// Submitted by Dominic Luechinger <dol@cyon.ch>
cyon.link
cyon.site

// Dansk.net : http://www.dansk.net/
// Submitted by Anani Voule <digital@digital.co.dk>
biz.dk
co.dk
firm.dk
reg.dk
store.dk

// dappnode.io : https://dappnode.io/
// Submitted by Abel Boldu / DAppNode Team <community@dappnode.io>
dyndns.dappnode.io

// Dark, Inc. : https://darklang.com
// Submitted by Paul Biggar <ops@darklang.com>
builtwithdark.com
darklang.io

// Databricks, Inc. : https://www.databricks.com/
// Submitted by Databricks Enterprise Security <entsec@databricks.com>
aws.databricksapps.com
*.azure.databricksapps.com
gcp.databricksapps.com
aws-gov.databricksapps.us

// DataDetect, LLC. : https://datadetect.com
// Submitted by Andrew Banchich <abanchich@sceven.com>
demo.datadetect.com
instance.datadetect.com

// Datawire, Inc : https://www.datawire.io
// Submitted by Richard Li <secalert@datawire.io>
edgestack.me

// Datto, Inc. : https://www.datto.com/
// Submitted by Philipp Heckel <ph@datto.com>
dattolocal.com
dattorelay.com
dattoweb.com
mydatto.com
dattolocal.net
mydatto.net

// ddns.ge : https://nic.ddns.ge
// Submitted by John Snow <support@mail.ddns.ge>
ddns.ge

// ddnss.de : https://www.ddnss.de/
// Submitted by Robert Niedziela <webmaster@ddnss.de>
ddnss.de
dyn.ddnss.de
dyndns.ddnss.de
dyn-ip24.de
dyndns1.de
home-webserver.de
dyn.home-webserver.de
myhome-server.de
ddnss.org

// Debian : https://www.debian.org/
// Submitted by Peter Palfrader / Debian Sysadmin Team <dsa-publicsuffixlist@debian.org>
debian.net

// Definima : http://www.definima.com/
// Submitted by Maxence Bitterli <maxence@definima.com>
definima.io
definima.net

// Deno Land Inc : https://deno.com/
// Submitted by Luca Casonato <hostmaster@deno.com>
deno.dev
deno-staging.dev
deno.net
sandbox.deno.net

// DeployAgent : https://deployagent.com
// Submitted by Danny <security@deployagent.com>
deployagent.com
piebox.site
deployagent.space

// deSEC : https://desec.io/
// Submitted by Peter Thomassen <peter@desec.io>
dedyn.io

// Deuxfleurs : https://deuxfleurs.fr
// Submitted by Aeddis Desauw <ca@deuxfleurs.fr>
deuxfleurs.eu
deuxfleurs.page

// Developed Methods LLC : https://methods.dev
// Submitted by Patrick Lorio <security@playit.gg>
*.at.ply.gg
d6.ply.gg
joinmc.link
playit.plus
*.at.playit.plus
with.playit.plus

// Dfinity Foundation: https://dfinity.org/
// Submitted by Dfinity Team <domains@dfinity.org>
icp0.io
*.raw.icp0.io
icp1.io
*.raw.icp1.io
opencloud.me
*.icp.net
caffeine.site
caffeine.xyz

// dhosting.pl Sp. z o.o. : https://dhosting.pl/
// Submitted by Szczepan Redzioch <bok@dhosting.pl>
mybox.company
intouch.email
mybox.me
mybox.page
dfirma.pl
dkonto.pl
you2.pl

// DigitalOcean App Platform : https://www.digitalocean.com/products/app-platform/
// Submitted by Braxton Huggins <psl-maintainers@digitalocean.com>
ondigitalocean.app

// DigitalOcean Spaces : https://www.digitalocean.com/products/spaces/
// Submitted by Robin H. Johnson <psl-maintainers@digitalocean.com>
*.digitaloceanspaces.com

// DigitalPlat : https://www.digitalplat.org/
// Submitted by Edward Hsing <contact@digitalplat.org>
qzz.io
us.kg
xx.kg
dpdns.org

// Discord Inc : https://discord.com
// Submitted by Sahn Lam <slam@discordapp.com>
discordsays.com
discordsez.com

// DNS Africa Ltd : https://dns.business
// Submitted by Calvin Browne <calvin@dns.business>
jozi.biz

// DNSHE : https://www.dnshe.com
// Submitted by DNSHE Team <support@dnshe.com>
ccwu.cc
cc.cd
us.ci
de5.net

// dnsHome : https://www.dnshome.de/
// Submitted by Norbert Auler <mail@dnshome.de>
dnshome.at
resolve.bar
ddns.berlin
dnshome.cloud
ddnssec.de
dnshome.de
dyndnssec.de
heimdns.de
srvdns.de
dnshome.eu
dnshome.it
dyn.now
heimdns.online
ddns.wtf

// Docs Flowy : https://docsflowy.com
// Submitted by Haykel Maaoui <hello@docsflowy.com>
docsflowy.site

// DotArai : https://www.dotarai.com/
// Submitted by Atsadawat Netcharadsang <atsadawat@dotarai.co.th>
online.th
shop.th

// dotScot Domains : https://domains.scot/
// Submitted by DNS Team <dns@domains.scot>
co.scot
me.scot
org.scot

// DrayTek Corp. : https://www.draytek.com/
// Submitted by Paul Fang <mis@draytek.com>
drayddns.com

// DreamCommerce : https://shoper.pl/
// Submitted by Konrad Kotarba <konrad.kotarba@dreamcommerce.com>
shoparena.pl

// DreamHost : http://www.dreamhost.com/
// Submitted by Andrew Farmer <andrew.farmer@dreamhost.com>
dreamhosters.com

// Dreamyoungs, Inc. : https://durumis.com
// Submitted by Infra Team <infra@durumis.com>
durumis.com

// DuckDNS : http://www.duckdns.org/
// Submitted by Richard Harper <richard@duckdns.org>
duckdns.org

// dy.fi : http://dy.fi/
// Submitted by Heikki Hannikainen <hessu@hes.iki.fi>
dy.fi
tunk.org

// DynDNS.com : http://www.dyndns.com/services/dns/dyndns/
dyndns.biz
for-better.biz
for-more.biz
for-some.biz
for-the.biz
selfip.biz
webhop.biz
ftpaccess.cc
game-server.cc
myphotos.cc
scrapping.cc
blogdns.com
cechire.com
dnsalias.com
dnsdojo.com
doesntexist.com
dontexist.com
doomdns.com
dyn-o-saur.com
dynalias.com
dyndns-at-home.com
dyndns-at-work.com
dyndns-blog.com
dyndns-free.com
dyndns-home.com
dyndns-ip.com
dyndns-mail.com
dyndns-office.com
dyndns-pics.com
dyndns-remote.com
dyndns-server.com
dyndns-web.com
dyndns-wiki.com
dyndns-work.com
est-a-la-maison.com
est-a-la-masion.com
est-le-patron.com
est-mon-blogueur.com
from-ak.com
from-al.com
from-ar.com
from-ca.com
from-ct.com
from-dc.com
from-de.com
from-fl.com
from-ga.com
from-hi.com
from-ia.com
from-id.com
from-il.com
from-in.com
from-ks.com
from-ky.com
from-ma.com
from-md.com
from-mi.com
from-mn.com
from-mo.com
from-ms.com
from-mt.com
from-nc.com
from-nd.com
from-ne.com
from-nh.com
from-nj.com
from-nm.com
from-nv.com
from-oh.com
from-ok.com
from-or.com
from-pa.com
from-pr.com
from-ri.com
from-sc.com
from-sd.com
from-tn.com
from-tx.com
from-ut.com
from-va.com
from-vt.com
from-wa.com
from-wi.com
from-wv.com
from-wy.com
getmyip.com
gotdns.com
hobby-site.com
homelinux.com
homeunix.com
iamallama.com
is-a-anarchist.com
is-a-blogger.com
is-a-bookkeeper.com
is-a-bulls-fan.com
is-a-caterer.com
is-a-chef.com
is-a-conservative.com
is-a-cpa.com
is-a-cubicle-slave.com
is-a-democrat.com
is-a-designer.com
is-a-doctor.com
is-a-financialadvisor.com
is-a-geek.com
is-a-green.com
is-a-guru.com
is-a-hard-worker.com
is-a-hunter.com
is-a-landscaper.com
is-a-lawyer.com
is-a-liberal.com
is-a-libertarian.com
is-a-llama.com
is-a-musician.com
is-a-nascarfan.com
is-a-nurse.com
is-a-painter.com
is-a-personaltrainer.com
is-a-photographer.com
is-a-player.com
is-a-republican.com
is-a-rockstar.com
is-a-socialist.com
is-a-student.com
is-a-teacher.com
is-a-techie.com
is-a-therapist.com
is-an-accountant.com
is-an-actor.com
is-an-actress.com
is-an-anarchist.com
is-an-artist.com
is-an-engineer.com
is-an-entertainer.com
is-certified.com
is-gone.com
is-into-anime.com
is-into-cars.com
is-into-cartoons.com
is-into-games.com
is-leet.com
is-not-certified.com
is-slick.com
is-uberleet.com
is-with-theband.com
isa-geek.com
isa-hockeynut.com
issmarterthanyou.com
likes-pie.com
likescandy.com
neat-url.com
saves-the-whales.com
selfip.com
sells-for-less.com
sells-for-u.com
servebbs.com
simple-url.com
space-to-rent.com
teaches-yoga.com
writesthisblog.com
ath.cx
fuettertdasnetz.de
isteingeek.de
istmein.de
lebtimnetz.de
leitungsen.de
traeumtgerade.de
barrel-of-knowledge.info
barrell-of-knowledge.info
dyndns.info
for-our.info
groks-the.info
groks-this.info
here-for-more.info
knowsitall.info
selfip.info
webhop.info
forgot.her.name
forgot.his.name
at-band-camp.net
blogdns.net
broke-it.net
buyshouses.net
dnsalias.net
dnsdojo.net
does-it.net
dontexist.net
dynalias.net
dynathome.net
endofinternet.net
from-az.net
from-co.net
from-la.net
from-ny.net
gets-it.net
ham-radio-op.net
homeftp.net
homeip.net
homelinux.net
homeunix.net
in-the-band.net
is-a-chef.net
is-a-geek.net
isa-geek.net
kicks-ass.net
office-on-the.net
podzone.net
scrapper-site.net
selfip.net
sells-it.net
servebbs.net
serveftp.net
thruhere.net
webhop.net
merseine.nu
mine.nu
shacknet.nu
blogdns.org
blogsite.org
boldlygoingnowhere.org
dnsalias.org
dnsdojo.org
doesntexist.org
dontexist.org
doomdns.org
dvrdns.org
dynalias.org
dyndns.org
go.dyndns.org
home.dyndns.org
endofinternet.org
endoftheinternet.org
from-me.org
game-host.org
gotdns.org
hobby-site.org
homedns.org
homeftp.org
homelinux.org
homeunix.org
is-a-bruinsfan.org
is-a-candidate.org
is-a-celticsfan.org
is-a-chef.org
is-a-geek.org
is-a-knight.org
is-a-linux-user.org
is-a-patsfan.org
is-a-soxfan.org
is-found.org
is-lost.org
is-saved.org
is-very-bad.org
is-very-evil.org
is-very-good.org
is-very-nice.org
is-very-sweet.org
isa-geek.org
kicks-ass.org
misconfused.org
podzone.org
readmyblog.org
selfip.org
sellsyourhome.org
servebbs.org
serveftp.org
servegame.org
stuff-4-sale.org
webhop.org
better-than.tv
dyndns.tv
on-the-web.tv
worse-than.tv
is-by.us
land-4-sale.us
stuff-4-sale.us
dyndns.ws
mypets.ws

// Dynu.com : https://www.dynu.com/
// Submitted by Sue Ye <psl-contact@dynu.com>
1cooldns.com
bumbleshrimp.com
ddnsfree.com
ddnsgeek.com
ddnsguru.com
dynuddns.com
dynuhosting.com
giize.com
gleeze.com
kozow.com
loseyourip.com
ooguy.com
pivohosting.com
theworkpc.com
wiredbladehosting.com
casacam.net
dynu.net
dynuddns.net
mysynology.net
opik.net
spryt.net
accesscam.org
camdvr.org
freeddns.org
mywire.org
roxa.org
webredirect.org
myddns.rocks

// dynv6 : https://dynv6.com
// Submitted by Dominik Menke <dynv6@digineo.de>
dns.army
v6.army
dns.navy
v6.navy
dynv6.net
v6.rocks

// E4YOU spol. s.r.o. : https://e4you.cz/
// Submitted by Vladimir Dudr <info@e4you.cz>
e4.cz

// Easypanel : https://easypanel.io
// Submitted by Andrei Canta <andrei@easypanel.io>
easypanel.app
easypanel.host

// EasyWP : https://www.easywp.com
// Submitted by <infracloudteam@namecheap.com>
*.ewp.live

// eDirect Corp. : https://hosting.url.com.tw/
// Submitted by C.S. chang <cschang@corp.url.com.tw>
twmail.cc
twmail.net
twmail.org
mymailer.com.tw
url.tw

// Electromagnetic Field : https://www.emfcamp.org
// Submitted by <noc@emfcamp.org>
at.emf.camp

// Elefunc, Inc. : https://elefunc.com
// Submitted by Cetin Sert <domains@elefunc.com>
rt.ht

// Elementor : Elementor Ltd.
// Submitted by Anton Barkan <antonb@elementor.com>
elementor.cloud
elementor.cool

// Emergent : https://emergent.sh
// Submitted by Emergent Security Team <security@emergent.sh>
emergent.cloud
preview.emergentagent.com
emergent.host

// Enalean SAS : https://www.enalean.com
// Submitted by Enalean Security Team <security@enalean.com>
mytuleap.com
tuleap-partners.com

// Encoretivity AB : https://encore.cloud
// Submitted by Andr\xE9 Eriksson <security@encore.cloud>
encr.app
frontend.encr.app
encoreapi.com
lp.dev
api.lp.dev
objects.lp.dev

// encoway GmbH : https://www.encoway.de
// Submitted by Marcel Daus <cloudops@encoway.de>
eu.encoway.cloud

// EU.org : https://eu.org/
// Submitted by Pierre Beyssac <hostmaster@eu.org>
eu.org
al.eu.org
asso.eu.org
at.eu.org
au.eu.org
be.eu.org
bg.eu.org
ca.eu.org
cd.eu.org
ch.eu.org
cn.eu.org
cy.eu.org
cz.eu.org
de.eu.org
dk.eu.org
edu.eu.org
ee.eu.org
es.eu.org
fi.eu.org
fr.eu.org
gr.eu.org
hr.eu.org
hu.eu.org
ie.eu.org
il.eu.org
in.eu.org
int.eu.org
is.eu.org
it.eu.org
jp.eu.org
kr.eu.org
lt.eu.org
lu.eu.org
lv.eu.org
me.eu.org
mk.eu.org
mt.eu.org
my.eu.org
net.eu.org
ng.eu.org
nl.eu.org
no.eu.org
nz.eu.org
pl.eu.org
pt.eu.org
ro.eu.org
ru.eu.org
se.eu.org
si.eu.org
sk.eu.org
tr.eu.org
uk.eu.org
us.eu.org

// Eurobyte : https://eurobyte.ru
// Submitted by Evgeniy Subbotin <e.subbotin@eurobyte.ru>
eurodir.ru

// Evennode : http://www.evennode.com/
// Submitted by Michal Kralik <support@evennode.com>
eu-1.evennode.com
eu-2.evennode.com
eu-3.evennode.com
eu-4.evennode.com
us-1.evennode.com
us-2.evennode.com
us-3.evennode.com
us-4.evennode.com

// Evervault : https://evervault.com
// Submitted by Hannah Neary <engineering@evervault.com>
relay.evervault.app
relay.evervault.dev

// Exe : https://exe.dev
// Submitted by Josh Bleecher Snyder <security@exe.dev>
exe.xyz

// Expo : https://expo.dev/
// Submitted by Phil Pluckthun <psl@expo.dev>
expo.app
on.expo.app
staging.expo.app
on.staging.expo.app

// fachschaften.org: https://fachschaften.org/
// Submitted by Felix Sch\xE4fer <security@fachschaften.org>
fspages.org

// FAITID : https://faitid.org/
// Submitted by Maxim Alzoba <tech.contact@faitid.org>
// https://www.flexireg.net/stat_info
ru.net
adygeya.ru
bashkiria.ru
bir.ru
cbg.ru
com.ru
dagestan.ru
grozny.ru
kalmykia.ru
kustanai.ru
marine.ru
mordovia.ru
msk.ru
mytis.ru
nalchik.ru
nov.ru
pyatigorsk.ru
spb.ru
vladikavkaz.ru
vladimir.ru
abkhazia.su
adygeya.su
aktyubinsk.su
arkhangelsk.su
armenia.su
ashgabad.su
azerbaijan.su
balashov.su
bashkiria.su
bryansk.su
bukhara.su
chimkent.su
dagestan.su
east-kazakhstan.su
exnet.su
georgia.su
grozny.su
ivanovo.su
jambyl.su
kalmykia.su
kaluga.su
karacol.su
karaganda.su
karelia.su
khakassia.su
krasnodar.su
kurgan.su
kustanai.su
lenug.su
mangyshlak.su
mordovia.su
msk.su
murmansk.su
nalchik.su
navoi.su
north-kazakhstan.su
nov.su
obninsk.su
penza.su
pokrovsk.su
sochi.su
spb.su
tashkent.su
termez.su
togliatti.su
troitsk.su
tselinograd.su
tula.su
tuva.su
vladikavkaz.su
vladimir.su
vologda.su

// Fancy Bits, LLC : http://getchannels.com
// Submitted by Aman Gupta <aman@getchannels.com>
channelsdvr.net
u.channelsdvr.net

// Fastly Inc. : http://www.fastly.com/
// Submitted by Fastly Security <security@fastly.com>
edgecompute.app
fastly-edge.com
fastly-terrarium.com
freetls.fastly.net
map.fastly.net
a.prod.fastly.net
global.prod.fastly.net
a.ssl.fastly.net
b.ssl.fastly.net
global.ssl.fastly.net
fastlylb.net
map.fastlylb.net

// Fastmail : https://www.fastmail.com/
// Submitted by Marc Bradshaw <marc@fastmailteam.com>
*.user.fm

// FASTVPS EESTI OU : https://fastvps.ru/
// Submitted by Likhachev Vasiliy <lihachev@fastvps.ru>
fastvps-server.com
fastvps.host
myfast.host
fastvps.site
myfast.space

// FearWorks Media Ltd. : https://fearworksmedia.co.uk
// Submitted by Keith Fairley <domains@fearworksmedia.co.uk>
conn.uk
copro.uk
hosp.uk

// Fedora : https://fedoraproject.org/
// Submitted by Patrick Uiterwijk <puiterwijk@fedoraproject.org>
fedorainfracloud.org
fedorapeople.org
cloud.fedoraproject.org
app.os.fedoraproject.org
app.os.stg.fedoraproject.org

// Fermax : https://fermax.com/
// Submitted by Koen Van Isterdael <k.vanisterdael@fermax.be>
mydobiss.com

// FH Muenster : https://www.fh-muenster.de
// Submitted by Robin Naundorf <r.naundorf@fh-muenster.de>
fh-muenster.io

// Figma : https://www.figma.com
// Submitted by Nick Frost <psl@figma.com>
payload.dev
figma.site
figma-gov.site
preview.site

// Filegear Inc. : https://www.filegear.com
// Submitted by Jason Zhu <jason@owtware.com>
filegear.me

// Files.com : https://www.files.com/
// Submitted by Caleb Hearth <ops+public-suffix@files.com>
hosted-by-files.com

// Firebase, Inc.
// Submitted by Chris Raynor <chris@firebase.com>
firebaseapp.com

// FlashDrive : https://flashdrive.io
// Submitted by Eric Chan <support@flashdrive.io>
fldrv.com

// Fleek Labs Inc : https://fleek.xyz
// Submitted by Parsa Ghadimi <dev@fleek.xyz>
on-fleek.app

// FlutterFlow : https://flutterflow.io
// Submitted by Anton Emelyanov <anton@flutterflow.io>
flutterflow.app

// fly.io : https://fly.io
// Submitted by Kurt Mackey <ops@fly.io>
sprites.app
fly.dev

// FoundryLabs, Inc : https://e2b.dev/
// Submitted by Jiri Sveceny <security@e2b.dev>
e2b.app

// Framer : https://www.framer.com
// Submitted by Koen Rouwhorst <security@framer.com>
framer.ai
framer.app
framercanvas.com
framer.media
framer.photos
framer.website
framer.wiki

// Frederik Braun : https://frederik-braun.com
// Submitted by Frederik Braun <fb@frederik-braun.com>
*.0e.vc

// Freebox : http://www.freebox.fr
// Submitted by Romain Fliedel <rfliedel@freebox.fr>
freebox-os.com
freeboxos.com
fbx-os.fr
fbxos.fr
freebox-os.fr
freeboxos.fr

// freedesktop.org : https://www.freedesktop.org
// Submitted by Daniel Stone <daniel@fooishbar.org>
freedesktop.org

// FreeDns : https://freedns.my
// Submitted by FreeDns Team <support@freedns.my>
pvf.cc
kz.ci
xyz.ci

// freemyip.com : https://freemyip.com
// Submitted by Cadence <contact@freemyip.com>
freemyip.com

// Frusky MEDIA&PR : https://www.frusky.de
// Submitted by Victor Pupynin <hallo@frusky.de>
*.frusky.de

// FunkFeuer - Verein zur F\xF6rderung freier Netze : https://www.funkfeuer.at
// Submitted by Daniel A. Maierhofer <vorstand@funkfeuer.at>
wien.funkfeuer.at

// FurryBox : https://www.furry.box
// Submitted by Aether <furry@org.digital>
xwx.me

// Future Versatile Group. : https://www.fvg-on.net/
// T.Kabu <webmaster@fvg-on.net>
daemon.asia
dix.asia
mydns.bz
0am.jp
0g0.jp
0j0.jp
0t0.jp
mydns.jp
pgw.jp
wjg.jp
keyword-on.net
live-on.net
server-on.net
mydns.tw
mydns.vc

// Futureweb GmbH : https://www.futureweb.at
// Submitted by Andreas Schnederle-Wagner <schnederle@futureweb.at>
*.futurecms.at
*.ex.futurecms.at
*.in.futurecms.at
futurehosting.at
futuremailing.at
*.ex.ortsinfo.at
*.kunden.ortsinfo.at
*.statics.cloud

// Gadget Software Inc. : https://gadget.dev
// Submitted by Harry Brundage <security@gadget.dev>
gadget.app
gadget.host

// Gcore : https://gcore.com/
// Submitted by Maryia Miskevich <fastedge@gcore.com>
fastedge.app
gcorecdn.com

// GDS : https://www.gov.uk/service-manual/technology/managing-domain-names
// Submitted by Stephen Ford <hostmaster@digital.cabinet-office.gov.uk>
campaign.gov.uk
service.gov.uk
independent-commission.uk
independent-inquest.uk
independent-inquiry.uk
independent-panel.uk
independent-review.uk
public-inquiry.uk
royal-commission.uk

// Gehirn Inc. : https://www.gehirn.co.jp/
// Submitted by Kohei YOSHIDA <tech@gehirn.co.jp>
gehirn.ne.jp
usercontent.jp

// Gentlent, Inc. : https://www.gentlent.com
// Submitted by Tom Klein <tom@gentlent.com>
gentapps.com
gentlentapis.com
cdn-edges.net

// GignoSystemJapan : http://gsj.bz
// Submitted by GignoSystemJapan <kakutou-ec@gsj.bz>
gsj.bz

// Ginta : https://ginta.app/
// Submitted by Povilas Adomas Brukas <support@ginta.app>
ginta.page

// GitBook Inc. : https://www.gitbook.com/
// Submitted by Samy Pesse <devs@gitbook.com>
gitbook.io

// GitHub, Inc.
// Submitted by Patrick Toomey <security@github.com>
github.app
githubusercontent.com
githubpreview.dev
github.io

// GitLab, Inc. : https://about.gitlab.com/
// Submitted by Alex Hanselka <alex@gitlab.com>
gitlab.io

// Gitplac.si : https://gitplac.si
// Submitted by Alja\u017E Starc <me@aljaxus.eu>
gitpage.si

// Glide : https://www.glideapps.com
// Submitted by Glide Engineering <engineering@heyglide.com>
glideos.app

// Global NOG Alliance : https://nogalliance.org/
// Submitted by Sander Steffann <sander@nogalliance.org>
nog.community

// Globe Hosting SRL : https://www.globehosting.com/
// Submitted by Gavin Brown <gavin.brown@centralnic.com>
co.ro
shop.ro

// GMO Pepabo, Inc. : https://pepabo.com/
// Submitted by Hosting Div <admin@pepabo.com>
lolipop.io
angry.jp
babyblue.jp
babymilk.jp
backdrop.jp
bambina.jp
bitter.jp
blush.jp
boo.jp
boy.jp
boyfriend.jp
but.jp
candypop.jp
capoo.jp
catfood.jp
cheap.jp
chicappa.jp
chillout.jp
chips.jp
chowder.jp
chu.jp
ciao.jp
cocotte.jp
coolblog.jp
cranky.jp
cutegirl.jp
daa.jp
deca.jp
deci.jp
digick.jp
egoism.jp
fakefur.jp
fem.jp
flier.jp
floppy.jp
fool.jp
frenchkiss.jp
girlfriend.jp
girly.jp
gloomy.jp
gonna.jp
greater.jp
hacca.jp
heavy.jp
her.jp
hiho.jp
hippy.jp
holy.jp
hungry.jp
icurus.jp
itigo.jp
jellybean.jp
kikirara.jp
kill.jp
kilo.jp
kuron.jp
littlestar.jp
lolipopmc.jp
lolitapunk.jp
lomo.jp
lovepop.jp
lovesick.jp
main.jp
mods.jp
mond.jp
mongolian.jp
moo.jp
namaste.jp
nikita.jp
nobushi.jp
noor.jp
oops.jp
parallel.jp
parasite.jp
pecori.jp
peewee.jp
penne.jp
pepper.jp
perma.jp
pigboat.jp
pinoko.jp
punyu.jp
pupu.jp
pussycat.jp
pya.jp
raindrop.jp
readymade.jp
sadist.jp
schoolbus.jp
secret.jp
staba.jp
stripper.jp
sub.jp
sunnyday.jp
thick.jp
tonkotsu.jp
under.jp
upper.jp
velvet.jp
verse.jp
versus.jp
vivian.jp
watson.jp
weblike.jp
whitesnow.jp
zombie.jp
heteml.net

// GNTC, Inc. : https://gntc.com/
// Submitted by VibeHost Security <security@vibehost.com>
vibehost.space

// GoDaddy Registry : https://registry.godaddy
// Submitted by Rohan Durrant <tldns@registry.godaddy>
graphic.design

// GoIP DNS Services : http://www.goip.de
// Submitted by Christian Poulter <milchstrasse@goip.de>
goip.de

// Google, Inc.
// Submitted by Shannon McCabe <public-suffix-editors@google.com>
*.hosted.app
*.run.app
*.mtls.run.app
web.app
*.0emm.com
appspot.com
*.r.appspot.com
blogspot.com
codespot.com
googleapis.com
googlecode.com
pagespeedmobilizer.com
withgoogle.com
withyoutube.com
*.gateway.dev
cloud.goog
translate.goog
*.usercontent.goog
cloudfunctions.net
cloud.run
ai.studio

// Goupile : https://goupile.fr
// Submitted by Niels Martignene <hello@goupile.fr>
goupile.fr

// GOV.UK Pay : https://www.payments.service.gov.uk/
// Submitted by Richard Baker <richard.baker@digital.cabinet-office.gov.uk>
pymnt.uk

// Government of Germany : https://dachmarke.gov.de/
// Submitted by Digitale Dachmarke <support@dachmarke.gov.de>
gov.de

// Government of the Netherlands : https://www.government.nl
// Submitted by <domeinnaam@minaz.nl>
gov.nl

// Grafana Labs : https://grafana.com/
// Submitted by Platform Engineering <info@grafana.com>
grafana-dev.net

// GrayJay Web Solutions Inc. : https://grayjaysports.ca
// Submitted by Matt Yamkowy <info@grayjaysports.ca>
grayjayleagues.com

// Grebedoc : https://grebedoc.dev
// Submitted by Catherine Zotova <admin@grebedoc.dev>
grebedoc.dev

// G\xFCnstigBestellen : https://g\xFCnstigbestellen.de
// Submitted by Furkan Akkoc <info@hendelzon.de>
g\xFCnstigbestellen.de
g\xFCnstigliefern.de

// GV.UY : https://nic.gv.uy
// Submitted by cheng <admin@mailto.al>
gv.uy

// Hackclub Nest : https://hackclub.app
// Submitted by Cyteon <admins@hackclub.app>
hackclub.app

// H\xE4kkinen.fi : https://www.h\xE4kkinen.fi/
// Submitted by Eero H\xE4kkinen <Eero+psl@H\xE4kkinen.fi>
h\xE4kkinen.fi

// Hashbang : https://hashbang.sh
hashbang.sh

// Hasura : https://hasura.io
// Submitted by Shahidh K Muhammed <shahidh@hasura.io>
hasura.app
hasura-app.io

// Hatena Co., Ltd. : https://hatena.co.jp
// Submitted by Masato Nakamura <blog-developers@hatena.ne.jp>
hatenablog.com
hatenadiary.com
hateblo.jp
hatenablog.jp
hatenadiary.jp
hatenadiary.org

// Heilbronn University of Applied Sciences - Faculty Informatics (GitLab Pages) : https://www.hs-heilbronn.de
// Submitted by Richard Zowalla <it-admin@hs-heilbronn.de>
pages.it.hs-heilbronn.de
pages-research.it.hs-heilbronn.de

// HeiyuSpace : https://lazycat.cloud
// Submitted by Xia Bin <admin@lazycat.cloud>
heiyu.space

// Helio Networks : https://heliohost.org
// Submitted by Ben Frede <admin@heliohost.org>
helioho.st
heliohost.us

// Hepforge : https://www.hepforge.org
// Submitted by David Grellscheid <admin@hepforge.org>
hepforge.org

// Hercules : https://hercules.app
// Submitted by Brendan Falk <security@hercules.app>
onhercules.app
hercules-app.com
hercules-dev.com

// here.now : https://here.now/
// Submitted by Adam Ludwin <hello@here.now>
here.now

// Heroku : https://www.heroku.com/
// Submitted by Shumon Huque <public-dns@salesforce.com>
herokuapp.com
*.compute.herokuapp.com

// Heyflow : https://www.heyflow.com
// Submitted by Mirko Nitschke <tech@heyflow.com>
heyflow.page
heyflow.site

// Hibernating Rhinos
// Submitted by Oren Eini <oren@ravendb.net>
ravendb.cloud
ravendb.community
development.run
ravendb.run

// HiDNS : https://www.hidoha.net
// Submitted by ifeng <admin@hidoha.net>
hidns.co
hidns.vip

// home.pl S.A. : https://home.pl
// Submitted by Krzysztof Wolski <krzysztof.wolski@home.eu>
homesklep.pl

// Homebase : https://homebase.id/
// Submitted by Jason Babo <info@homebase.id>
*.kin.one
*.id.pub
*.kin.pub

// HOOC AG : https://www.hooc.ch
// Submitted by Fabrizio Steiner <info@hooc.ch>
seprox.hooc.me

// Hoplix : https://www.hoplix.com
// Submitted by Danilo De Franco<info@hoplix.shop>
hoplix.shop

// HOSTBIP REGISTRY : https://www.hostbip.com/
// Submitted by Atanunu Igbunuroghene <publicsuffixlist@hostbip.com>
orx.biz
biz.ng
co.biz.ng
dl.biz.ng
go.biz.ng
lg.biz.ng
on.biz.ng
col.ng
firm.ng
gen.ng
ltd.ng
ngo.ng
plc.ng

// Hostinger : https://hostinger.com
// Submitted by Valentinas Cirba <domains@hostinger.com>
hstgr.cloud

// HostyHosting : https://hostyhosting.com
hostyhosting.io

// Hugging Face : https://huggingface.co
// Submitted by Eliott Coyac <website@huggingface.co>
hf.space
static.hf.space

// Hypernode B.V. : https://www.hypernode.com/
// Submitted by Cipriano Groenendal <security@nl.team.blue>
hypernode.io

// I-O DATA DEVICE, INC. : http://www.iodata.com/
// Submitted by Yuji Minagawa <domains-admin@iodata.jp>
iobb.net

// i-registry s.r.o. : http://www.i-registry.cz/
// Submitted by Martin Semrad <semrad@i-registry.cz>
co.cz

// Ici la Lune : http://www.icilalune.com/
// Submitted by Simon Morvan <simon@icilalune.com>
*.moonscale.io
moonscale.net

// iDOT Services Limited : http://www.domain.gr.com
// Submitted by Gavin Brown <gavin.brown@centralnic.com>
gr.com

// iki.fi
// Submitted by Hannu Aronsson <haa@iki.fi>
iki.fi

// iliad italia : https://www.iliad.it
// Submitted by Marios Makassikis <mmakassikis@freebox.fr>
ibxos.it
iliadboxos.it

// Incsub, LLC : https://incsub.com/
// Submitted by Aaron Edwards <sysadmins@incsub.com>
smushcdn.com
wphostedmail.com
wpmucdn.com
tempurl.host
wpmudev.host

// Individual Network Berlin e.V. : https://www.in-berlin.de/
// Submitted by Christian Seitz <chris@in-berlin.de>
dyn-berlin.de
in-berlin.de
in-brb.de
in-butter.de
in-dsl.de
in-vpn.de
in-dsl.net
in-vpn.net
in-dsl.org
in-vpn.org

// Inferno Communications : https://inferno.co.uk
// Submitted by Connor McFarlane <noc@inferno.co.uk>
oninferno.net

// info.cx : http://info.cx
// Submitted by June Slater <whois@igloo.to>
info.cx

// Interlegis : http://www.interlegis.leg.br
// Submitted by Gabriel Ferreira <registrobr@interlegis.leg.br>
ac.leg.br
al.leg.br
am.leg.br
ap.leg.br
ba.leg.br
ce.leg.br
df.leg.br
es.leg.br
go.leg.br
ma.leg.br
mg.leg.br
ms.leg.br
mt.leg.br
pa.leg.br
pb.leg.br
pe.leg.br
pi.leg.br
pr.leg.br
rj.leg.br
rn.leg.br
ro.leg.br
rr.leg.br
rs.leg.br
sc.leg.br
se.leg.br
sp.leg.br
to.leg.br

// intermetrics GmbH : https://pixolino.com/
// Submitted by Wolfgang Schwarz <admin@intermetrics.de>
pixolino.com

// Internet-Pro, LLP : https://netangels.ru/
// Submitted by Vasiliy Sheredeko <piphon@gmail.com>
na4u.ru

// Inventor Services : https://inventor.gg/
// Submitted by Inventor Team <psl@inventor.gg>
botdash.app
botdash.dev
botdash.gg
botdash.net
botda.sh
botdash.xyz

// IONOS SE : https://www.ionos.com/
// IONOS Group SE : https://www.ionos-group.com/
// Submitted by Anton Mehlmann <security@ionos.com>
online-server.cloud
apps-1and1.com
live-website.com
webspace-host.com
apps-1and1.net
websitebuilder.online
app-ionos.space

// iopsys software solutions AB : https://iopsys.eu/
// Submitted by Roman Azarenko <roman.azarenko@iopsys.eu>
iopsys.se

// IPFS Project : https://ipfs.tech/
// Submitted by Interplanetary Shipyard <domains@ipshipyard.com>
*.inbrowser.dev
*.dweb.link
*.inbrowser.link

// IPiFony Systems, Inc. : https://www.ipifony.com/
// Submitted by Matthew Hardeman <mhardeman@ipifony.com>
ipifony.net

// IPv64.net : https://ipv64.net/
// Submitted by Dennis Schr\xF6der <info@ipv64.net>
home64.de
ipv64.de
ipv64.net

// IQHost / IQ Group : https://iqhost.pl/
// Submitted by Adam Buhl <admin@iqhost.pl>
iqhs.pl

// ir.md : https://nic.ir.md
// Submitted by Ali Soizi <info@nic.ir.md>
ir.md

// is-a-good.dev : https://is-a-good.dev
// Submitted by William Harrison <webmaster@is-a-good.dev>
is-a-good.dev

// IServ GmbH : https://iserv.de
// Submitted by Kim Brodowski <info@iserv.de>
iservschule.de
mein-iserv.de
schuldock.de
schulplattform.de
schulserver.de
test-iserv.de
iserv.dev
iserv.host

// Ispmanager : https://www.ispmanager.com/
// Submitted by Ispmanager infrastructure team <infrastructure@ispmanager.com>
ispmanager.name

// Jelastic, Inc. : https://jelastic.com/
// Submitted by Ihor Kolodyuk <ik@jelastic.com>
mel.cloudlets.com.au
cloud.interhostsolutions.be
alp1.ae.flow.ch
appengine.flow.ch
es-1.axarnet.cloud
diadem.cloud
vip.jelastic.cloud
jele.cloud
it1.eur.aruba.jenv-aruba.cloud
it1.jenv-aruba.cloud
keliweb.cloud
cs.keliweb.cloud
oxa.cloud
tn.oxa.cloud
uk.oxa.cloud
primetel.cloud
uk.primetel.cloud
ca.reclaim.cloud
uk.reclaim.cloud
us.reclaim.cloud
ch.trendhosting.cloud
de.trendhosting.cloud
jele.club
dopaas.com
paas.hosted-by-previder.com
rag-cloud.hosteur.com
rag-cloud-ch.hosteur.com
jcloud.ik-server.com
jcloud-ver-jpc.ik-server.com
demo.jelastic.com
paas.massivegrid.com
jed.wafaicloud.com
ryd.wafaicloud.com
j.scaleforce.com.cy
jelastic.dogado.eu
fi.cloudplatform.fi
jele.host
mircloud.host
paas.beebyte.io
sekd1.beebyteapp.io
jele.io
jc.neen.it
jcloud.kz
cloudjiffy.net
fra1-de.cloudjiffy.net
west1-us.cloudjiffy.net
jls-sto1.elastx.net
jls-sto2.elastx.net
jls-sto3.elastx.net
fr-1.paas.massivegrid.net
lon-1.paas.massivegrid.net
lon-2.paas.massivegrid.net
ny-1.paas.massivegrid.net
ny-2.paas.massivegrid.net
sg-1.paas.massivegrid.net
jelastic.saveincloud.net
nordeste-idc.saveincloud.net
j.scaleforce.net
sdscloud.pl
unicloud.pl
mircloud.ru
enscaled.sg
jele.site
jelastic.team
orangecloud.tn
j.layershift.co.uk
phx.enscaled.us
mircloud.us

// Jino : https://www.jino.ru
// Submitted by Sergey Ulyashin <ulyashin@jino.ru>
myjino.ru
*.hosting.myjino.ru
*.landing.myjino.ru
*.spectrum.myjino.ru
*.vps.myjino.ru

// Jotelulu S.L. : https://jotelulu.com
// Submitted by Daniel Fari\xF1a <ingenieria@jotelulu.com>
jote.cloud
jotelulu.cloud
eu1-plenit.com
la1-plenit.com
us1-plenit.com

// JouwWeb B.V. : https://www.jouwweb.nl
// Submitted by Camilo Sperberg <tech@webador.com>
webadorsite.com
jouwweb.site

// JS.ORG : http://dns.js.org
// Submitted by Stefan Keim <admin@js.org>
js.org

// K2 Cloud : https://k2.cloud/
// Submitted by K2 Cloud <compliance@k2.cloud>
elastic.k2.cloud
lb.ru-msk.k2.cloud
s3.ru-msk.k2.cloud
website.ru-msk.k2.cloud
lb.ru-spb.k2.cloud
s3.ru-spb.k2.cloud
website.ru-spb.k2.cloud
s3.k2.cloud
website.k2.cloud

// KaasHosting : http://www.kaashosting.nl/
// Submitted by Wouter Bakker <hostmaster@kaashosting.nl>
kaas.gg
khplay.nl

// Kapsi : https://kapsi.fi
// Submitted by Tomi Juntunen <erani@kapsi.fi>
kapsi.fi

// KataBump : https://katabump.com
// Submitted by Thibault Lapeyre <contact@katabump.com>
kdns.fr

// Katholieke Universiteit Leuven : https://www.kuleuven.be
// Submitted by Abuse KU Leuven <abuse@kuleuven.be>
ezproxy.kuleuven.be
kuleuven.cloud

// Keenetic : https://keenetic.com
// Submitted by Alexey Nikitin <cloud@keenetic.net>
keenetic.io
keenetic.link
keenetic.name
keenetic.pro

// Kevin Service : https://kevsrv.me
// Submitted by Kevin Service Team <cs@kevsrv.me>
ae.kg

// Keyweb AG : https://www.keyweb.de
// Submitted by Martin Dannehl <postmaster@keymachine.de>
keymachine.de

// Kilo Code, Inc. : https://kilo.ai
// Submitted by Remon Oldenbeuving <security@kilocode.ai>
kiloapps.ai
kiloapps.io

// KingHost : https://king.host
// Submitted by Felipe Keller Braz <felipebraz@kinghost.com.br>
kinghost.net
uni5.net

// Kliv : https://kliv.dev
// Submitted by Anders Olsson <security@kliv.dev>
kliv.site

// KoobinEvent, SL : https://www.koobin.com
// Submitted by Iv\xE1n Oliva <ivan.oliva@koobin.com>
koobin.events

// Krellian Ltd. : https://krellian.com
// Submitted by Ben Francis <ben@krellian.com>
webthings.io
krellian.net

// KV GmbH : https://www.nic.co.de
// Submitted by KV GmbH <registry@kv-gmbh.de>
// Abuse reports to <registry@kv-gmbh.de>
co.de

// Laravel Holdings, Inc. : https://laravel.com
// Submitted by Andr\xE9 Valentin & James Brooks <security@laravel.com>
shiptoday.app
shiptoday.build
laravel.cloud
on-forge.com
on-vapor.com

// Last Mile Labs, Inc : https://eth.limo
// Submitted by eth.limo team <security@eth.limo>
*.eth.limo
*.eth.link

// LCube - Professional hosting e.K. : https://www.lcube-webhosting.de
// Submitted by Lars Laehn <info@lcube.de>
git-repos.de
lcube-server.de
svn-repos.de

// Leadpages : https://www.leadpages.net
// Submitted by Greg Dallavalle <domains@leadpages.net>
leadpages.co
lpages.co
lpusercontent.com

// Leapcell : https://leapcell.io/
// Submitted by Leapcell Team <support@leapcell.io>
leapcell.app
leapcell.dev
leapcell.online

// Liara : https://liara.ir
// Submitted by Amirhossein Badinloo <info@liara.ir>
liara.run
iran.liara.run

// libp2p project : https://libp2p.io
// Submitted by Interplanetary Shipyard <domains@ipshipyard.com>
libp2p.direct

// Libre IT Ltd : https://libre.nz
// Submitted by Tomas Maggio <support@libre.nz>
runcontainers.dev

// Lifetime Hosting : https://Lifetime.Hosting/
// Submitted by Mike Fillator <support@lifetime.hosting>
co.business
co.education
co.events
co.financial
co.network
co.place
co.technology

// linkyard ldt : https://www.linkyard.ch/
// Submitted by Mario Siegenthaler <mario.siegenthaler@linkyard.ch>
linkyard-cloud.ch
linkyard.cloud

// Linkyhost : https://www.linkyhost.com
// Submitted by Linkyhost Support <support@linkyhost.com>
linkyhost.page

// Linode : https://linode.com
// Submitted by <security@linode.com>
members.linode.com
*.nodebalancer.linode.com
*.linodeobjects.com
ip.linodeusercontent.com

// LiquidNet Ltd : http://www.liquidnetlimited.com/
// Submitted by Victor Velchev <admin@liquidnetlimited.com>
we.bs

// Listen53 : https://www.l53.net
// Submitted by Gerry Keh <biz@l53.net>
filegear-sg.me
ggff.net

// Localcert : https://localcert.dev
// Submitted by Lann Martin <security@localcert.dev>
*.user.localcert.dev

// Localtonet : https://localtonet.com/
// Submitted by Burak Isleyici <support@localtonet.com>
localtonet.com
*.localto.net

// Lodz University of Technology LODMAN regional domains : https://www.man.lodz.pl/dns
// Submitted by Piotr Wilk <dns@man.lodz.pl>
lodz.pl
pabianice.pl
plock.pl
sieradz.pl
skierniewice.pl
zgierz.pl

// Log'in Line : https://www.loginline.com/
// Submitted by R\xE9mi Mach <remi.mach@loginline.com>
loginline.app
loginline.dev
loginline.io
loginline.services
loginline.site

// L\xF5hmus Family, The : https://lohmus.me/
// Submitted by Heiki L\xF5hmus <hostmaster@lohmus.me>
lohmus.me

// Lovable : https://lovable.dev
// Submitted by Fabian Hedin <security@lovable.dev>
lovable.app
auth.lovable.app
lovableproject.com
lovable.run
lovable.sh

// LubMAN UMCS Sp. z o.o : https://lubman.pl/
// Submitted by Ireneusz Maliszewski <ireneusz.maliszewski@lubman.pl>
krasnik.pl
leczna.pl
lubartow.pl
lublin.pl
poniatowa.pl
swidnik.pl

// Lug.org.uk : https://lug.org.uk
// Submitted by Jon Spriggs <admin@lug.org.uk>
glug.org.uk
lug.org.uk
lugs.org.uk

// Lukanet Ltd : https://lukanet.com
// Submitted by Anton Avramov <register@lukanet.com>
barsy.bg
barsy.club
barsycenter.com
barsyonline.com
barsy.de
barsy.dev
barsy.eu
barsy.gr
barsy.in
barsy.info
barsy.io
barsy.me
barsy.menu
barsyonline.menu
barsy.mobi
barsy.net
barsy.online
barsy.org
barsy.pro
barsy.pub
barsy.ro
barsy.rs
barsy.shop
barsyonline.shop
barsy.site
barsy.store
barsy.support
barsy.uk
barsy.co.uk
barsyonline.co.uk

// Lutra : https://lutra.ai
// Submitted by Joshua Newman <public-suffix-list@lutra.ai>
*.lutrausercontent.com

// Luyani Inc. : https://luyani.com/
// Submitted by Umut Gumeli <public-suffix-list@luyani.com>
luyani.app
luyani.net

// Magento Commerce
// Submitted by Damien Tournoud <dtournoud@magento.cloud>
*.magentosite.cloud

// Magic Pages : https://www.magicpages.co
// Submitted by Jannis Fedoruk-Betschki <help@magicpages.co>
mymagic.page

// Magic Patterns : https://www.magicpatterns.com
// Submitted by Teddy Ni <security@magicpatterns.com>
magicpatterns.app
magicpatternsapp.com

// Mail.Ru Group : https://hb.cldmail.ru
// Submitted by Ilya Zaretskiy <zaretskiy@corp.mail.ru>
hb.cldmail.ru

// MailerLite : https://www.mailerlite.com
// Submitted by Bob Gordon <public-suffix-list@mailerlite.com>
mailerpage.io
subscribepage.io

// MathWorks : https://www.mathworks.com/
// Submitted by Emily Reed <psl-maintainers@groups.mathworks.com>
matlab.cloud
modelscape.com
mwcloudnonprod.com
polyspace.com

// May First - People Link : https://mayfirst.org/
// Submitted by Jamie McClelland <info@mayfirst.org>
mayfirst.info

// McHost : https://mchost.ru
// Submitted by Evgeniy Subbotin <e.subbotin@mchost.ru>
mcdir.me
mcdir.ru
vps.mcdir.ru
mcpre.ru

// Mediatech : https://mediatech.by
// Submitted by Evgeniy Kozhuhovskiy <ugenk@mediatech.by>
mediatech.by
mediatech.dev

// Medicom Health : https://medicomhealth.com
// Submitted by Michael Olson <molson@medicomhealth.com>
hra.health

// MedusaJS, Inc : https://medusajs.com/
// Submitted by Stevche Radevski <engineering@medusajs.com>
medusajs.app
medusajs.site

// Memset hosting : https://www.memset.com
// Submitted by Tom Whitwell <domains@memset.com>
miniserver.com
memset.net

// Messerli Informatik AG : https://www.messerli.ch/
// Submitted by Ruben Schmidmeister <psl-maintainers@messerli.ch>
messerli.app

// Meta Platforms, Inc. : https://meta.com/
// Submitted by Jacob Cordero <public-suffix@meta.com>
atmeta.com
apps.fbsbx.com
*.metaaiusercontent.com

// MetaCentrum, CESNET z.s.p.o. : https://www.metacentrum.cz/en/
// Submitted by Zden\u011Bk \u0160ustr <zdenek.sustr@cesnet.cz> and Radim Jan\u010Da <janca@cesnet.cz>
*.cloud.metacentrum.cz
custom.metacentrum.cz
flt.cloud.muni.cz
usr.cloud.muni.cz

// Meteor Development Group : https://www.meteor.com/hosting
// Submitted by Pierre Carrier <pierre@meteor.com>
meteorapp.com
eu.meteorapp.com

// Michau Enterprises Limited : http://www.co.pl/
co.pl

// Microsoft Corporation : http://microsoft.com
// Submitted by Public Suffix List Admin <msftpsladmin@microsoft.com>
// Managed by Corporate Domains
// Microsoft Azure : https://home.azure
*.azurecontainer.io
azure-api.net
azure-mobile.net
azureedge.net
azurefd.net
azurestaticapps.net
1.azurestaticapps.net
2.azurestaticapps.net
3.azurestaticapps.net
4.azurestaticapps.net
5.azurestaticapps.net
6.azurestaticapps.net
7.azurestaticapps.net
centralus.azurestaticapps.net
eastasia.azurestaticapps.net
eastus2.azurestaticapps.net
westeurope.azurestaticapps.net
westus2.azurestaticapps.net
azurewebsites.net
australiacentral-01.azurewebsites.net
australiacentral2-01.azurewebsites.net
australiaeast-01.azurewebsites.net
australiasoutheast-01.azurewebsites.net
austriaeast-01.azurewebsites.net
belgiumcentral-01.azurewebsites.net
brazilsouth-01.azurewebsites.net
brazilsoutheast-01.azurewebsites.net
canadacentral-01.azurewebsites.net
canadaeast-01.azurewebsites.net
centralindia-01.azurewebsites.net
centralus-01.azurewebsites.net
centraluseuap-01.azurewebsites.net
chilecentral-01.azurewebsites.net
denmarkeast-01.azurewebsites.net
eastasia-01.azurewebsites.net
eastasiastage-01.azurewebsites.net
eastus-01.azurewebsites.net
eastus2-01.azurewebsites.net
eastus2euap-01.azurewebsites.net
eastus3-01.azurewebsites.net
francecentral-01.azurewebsites.net
francesouth-01.azurewebsites.net
germanynorth-01.azurewebsites.net
germanywestcentral-01.azurewebsites.net
indiasouthcentral-01.azurewebsites.net
indonesiacentral-01.azurewebsites.net
israelcentral-01.azurewebsites.net
israelnorthwest-01.azurewebsites.net
italynorth-01.azurewebsites.net
japaneast-01.azurewebsites.net
japanwest-01.azurewebsites.net
jioindiacentral-01.azurewebsites.net
jioindiawest-01.azurewebsites.net
koreacentral-01.azurewebsites.net
koreasouth-01.azurewebsites.net
malaysiawest-01.azurewebsites.net
mexicocentral-01.azurewebsites.net
newzealandnorth-01.azurewebsites.net
northcentralus-01.azurewebsites.net
northcentralusstage-01.azurewebsites.net
northeastus5-01.azurewebsites.net
northeurope-01.azurewebsites.net
norwayeast-01.azurewebsites.net
norwaywest-01.azurewebsites.net
*.p.azurewebsites.net
polandcentral-01.azurewebsites.net
qatarcentral-01.azurewebsites.net
southafricanorth-01.azurewebsites.net
southafricawest-01.azurewebsites.net
southcentralus-01.azurewebsites.net
southcentralus2-01.azurewebsites.net
southeastasia-01.azurewebsites.net
southeastus5-01.azurewebsites.net
southindia-01.azurewebsites.net
spaincentral-01.azurewebsites.net
swedencentral-01.azurewebsites.net
swedensouth-01.azurewebsites.net
switzerlandnorth-01.azurewebsites.net
switzerlandwest-01.azurewebsites.net
taiwannorth-01.azurewebsites.net
taiwannorthwest-01.azurewebsites.net
uaecentral-01.azurewebsites.net
uaenorth-01.azurewebsites.net
uksouth-01.azurewebsites.net
ukwest-01.azurewebsites.net
westcentralus-01.azurewebsites.net
westeurope-01.azurewebsites.net
westindia-01.azurewebsites.net
westus-01.azurewebsites.net
westus2-01.azurewebsites.net
westus3-01.azurewebsites.net
cloudapp.net
trafficmanager.net
blob.core.usgovcloudapi.net
file.core.usgovcloudapi.net
web.core.usgovcloudapi.net
servicebus.usgovcloudapi.net
usgovcloudapp.net
usgovtrafficmanager.net
blob.core.windows.net
file.core.windows.net
web.core.windows.net
servicebus.windows.net
azure-api.us
azurewebsites.us

// MikroTik : https://mikrotik.com
// Submitted by MikroTik SysAdmin Team <support@mikrotik.com>
routingthecloud.com
sn.mynetname.net
routingthecloud.net
routingthecloud.org

// Million Software, Inc : https://million.dev/
// Submitted by Rayhan Noufal Arayilakath <security@million.dev>
same-app.com
same-preview.com

// minion.systems : http://minion.systems
// Submitted by Robert B\xF6ttinger <r@minion.systems>
csx.cc

// Miren, Inc. : https://miren.dev
// Submitted by Miren Product Team <team-product@miren.dev>
miren.app
miren.systems

// Mittwald CM Service GmbH & Co. KG : https://mittwald.de
// Submitted by Marco Rieger <security@mittwald.de>
mydbserver.com
webspaceconfig.de
mittwald.info
mittwaldserver.info
typo3server.info
project.space

// MKM : https://mkm.fan/
// Submitted by Kashi Ahmer <admin@mkm.fan>
mkm.fan

// Mocha : https://getmocha.com
// Submitted by Ben Reinhart <security@getmocha.com>
mocha.app
mochausercontent.com
mocha-sandbox.dev

// Modelence : https://modelence.com/
// Submitted by Modelence Security <security@modelence.com>
modelence.app
cloud.modelence.app
sandbox.modelence.app

// MODX Systems LLC : https://modx.com
// Submitted by Elizabeth Southwell <elizabeth@modx.com>
modx.dev

// Mozilla Foundation : https://mozilla.org/
// Submitted by glob <glob@mozilla.com>
bmoattachments.org

// MSK-IX : https://www.msk-ix.ru/
// Submitted by Khannanov Roman <r.khannanov@msk-ix.ru>
net.ru
org.ru
pp.ru

// MyOwn srl : https://www.myown.eu/
// Submitted by Stephane Bouvard <support@myown.eu>
my.be

// Mythic Beasts : https://www.mythic-beasts.com
// Submitted by Paul Cammish <kelduum@mythic-beasts.com>
hostedpi.com
caracal.mythic-beasts.com
customer.mythic-beasts.com
fentiger.mythic-beasts.com
lynx.mythic-beasts.com
ocelot.mythic-beasts.com
oncilla.mythic-beasts.com
onza.mythic-beasts.com
sphinx.mythic-beasts.com
vs.mythic-beasts.com
x.mythic-beasts.com
yali.mythic-beasts.com
cust.retrosnub.co.uk

// Nabu Casa : https://www.nabucasa.com
// Submitted by Paulus Schoutsen <infra@nabucasa.com>
ui.nabu.casa

// NAVER Cloud : https://www.ncloud.com
// Submitted by Storage Team <dl_ns_psl@navercorp.com>
kr.object.fin-ncloudstorage.com
s3-website.kr.object.fin-ncloudstorage.com
kr.object.private.fin-ncloudstorage.com
kr.gov-ncloudstorage.com
kr-private.gov-ncloudstorage.com
kr.object.gov-ncloudstorage.com
s3-website.kr.object.gov-ncloudstorage.com
krs.object.gov-ncloudstorage.com
s3-website.krs.object.gov-ncloudstorage.com
kr.object.private.gov-ncloudstorage.com
krs.object.private.gov-ncloudstorage.com
kr.objectstorage.ncloud.com
sg.objectstorage.ncloud.com
kr.ncloudstorage.com
kr-naver.ncloudstorage.com
kr-naver-dev.ncloudstorage.com
kr-private.ncloudstorage.com
de.object.ncloudstorage.com
s3-website.de.object.ncloudstorage.com
kr.object.ncloudstorage.com
s3-website.kr.object.ncloudstorage.com
sg.object.ncloudstorage.com
s3-website.sg.object.ncloudstorage.com
us.object.ncloudstorage.com
s3-website.us.object.ncloudstorage.com
kr.object.private.ncloudstorage.com
sg.object.private.ncloudstorage.com
kr.website.ncloudstorage.com
kr-naver.website.ncloudstorage.com
kr-naver-dev.website.ncloudstorage.com
jp.object.ncpstorage.com
jp.jp4.object.ncpstorage.com
jp.jp5.object.ncpstorage.com
kr.object.ncpstorage.com
s3-website-jp.object.ncpstorage.com
jp.object.private.ncpstorage.com
jp.jp4.object.private.ncpstorage.com
jp.jp5.object.private.ncpstorage.com
kr.object.private.ncpstorage.com

// Needle Tools GmbH : https://needle.tools
// Submitted by Felix Herbst <security@needle.tools>
needle.run

// Neo : https://www.neo.space
// Submitted by Ankit Kulkarni <devops@co.site>
co.site

// Net at Work Gmbh : https://www.netatwork.de
// Submitted by Jan Jaeschke <jan.jaeschke@netatwork.de>
cloud.nospamproxy.com
o365.cloud.nospamproxy.com

// Net libre : https://www.netlib.re
// Submitted by Philippe PITTOLI <security@netlib.re>
netlib.re

// Netlify : https://www.netlify.com
// Submitted by Jessica Parsons <jessica@netlify.com>
netlify.app

// Neustar Inc.
// Submitted by Trung Tran <Trung.Tran@neustar.biz>
4u.com

// NFSN, Inc. : https://www.NearlyFreeSpeech.NET/
// Submitted by Jeff Wheelhouse <support@nearlyfreespeech.net>
nfshost.com

// NFT.Storage : https://nft.storage/
// Submitted by Vasco Santos <vasco.santos@protocol.ai> or <support@nft.storage>
ipfs.nftstorage.link

// NGO.US Registry : https://nic.ngo.us
// Submitted by Alstra Solutions Ltd. Networking Team <admin@alstra.org>
ngo.us

// ngrok : https://ngrok.com/
// Submitted by Alan Shreve <alan@ngrok.com>
ngrok.app
ngrok-free.app
ngrok.dev
ngrok-free.dev
ngrok.io
ap.ngrok.io
au.ngrok.io
eu.ngrok.io
in.ngrok.io
jp.ngrok.io
sa.ngrok.io
us.ngrok.io
ngrok.pizza
ngrok.pro

// Nicolaus Copernicus University in Torun - MSK TORMAN : https://www.man.torun.pl
torun.pl

// Nimbus Hosting Ltd. : https://www.nimbushosting.co.uk/
// Submitted by Nicholas Ford <dev@nimbushosting.co.uk>
nh-serv.co.uk
nimsite.uk

// Ninjaneer Media : https://ninjaneer.au
// Submitted by the Ninjaneer Media team <admin@ninjaneer.au>
ninjaneer-sites.com

// Nippy : https://nippy.host/
// Submitted by Nippy Support <support@nippy.host>
nippy.site

// No-IP.com : https://noip.com/
// Submitted by Deven Reza <publicsuffixlist@noip.com>
mmafan.biz
myftp.biz
no-ip.biz
no-ip.ca
fantasyleague.cc
gotdns.ch
3utilities.com
blogsyte.com
ciscofreak.com
damnserver.com
ddnsking.com
ditchyourip.com
dnsiskinky.com
dynns.com
geekgalaxy.com
health-carereform.com
homesecuritymac.com
homesecuritypc.com
myactivedirectory.com
mysecuritycamera.com
myvnc.com
net-freaks.com
onthewifi.com
point2this.com
quicksytes.com
securitytactics.com
servebeer.com
servecounterstrike.com
serveexchange.com
serveftp.com
servegame.com
servehalflife.com
servehttp.com
servehumour.com
serveirc.com
servemp3.com
servep2p.com
servepics.com
servequake.com
servesarcasm.com
stufftoread.com
unusualperson.com
workisboring.com
dvrcam.info
ilovecollege.info
no-ip.info
brasilia.me
ddns.me
dnsfor.me
hopto.me
loginto.me
noip.me
webhop.me
bounceme.net
ddns.net
eating-organic.net
mydissent.net
myeffect.net
mymediapc.net
mypsx.net
mysecuritycamera.net
nhlfan.net
no-ip.net
pgafan.net
privatizehealthinsurance.net
redirectme.net
serveblog.net
serveminecraft.net
sytes.net
cable-modem.org
collegefan.org
couchpotatofries.org
hopto.org
mlbfan.org
myftp.org
mysecuritycamera.org
nflfan.org
no-ip.org
read-books.org
ufcfan.org
zapto.org
no-ip.co.uk
golffan.us
noip.us
pointto.us

// NodeArt : https://nodeart.io
// Submitted by Konstantin Nosov <Nosov@nodeart.io>
stage.nodeart.io

// Noop : https://noop.app
// Submitted by Nathaniel Schweinberg <noop@rearc.io>
*.developer.app
noop.app

// Northflank Ltd. : https://northflank.com/
// Submitted by Marco Suter <marco@northflank.com>
*.northflank.app
*.build.run
*.code.run
*.database.run
*.migration.run

// Northwest Nexus dba NuOz : https://nuoz.net/
// An RFC 1480 locality domain delegate host
// Submitted by Peter Briggs on behalf of NuOz <domainsadmin@nuoz.com>
aberdeen.wa.us
bainbridge-isl.wa.us
bellevue.wa.us
bremerton.wa.us
centralia.wa.us
chehalis.wa.us
forks.wa.us
gig-harbor.wa.us
hoquiam.wa.us
keyport.wa.us
kingston.wa.us
olympia.wa.us
port-angeles.wa.us
port-ludlow.wa.us
port-orchard.wa.us
port-townsend.wa.us
poulsbo.wa.us
redmond.wa.us
renton.wa.us
sea.wa.us
seattle.wa.us
sequim.wa.us
shelton.wa.us
silverdale.wa.us
yarrow-point.wa.us

// Noticeable : https://noticeable.io
// Submitted by Laurent Pellegrino <security@noticeable.io>
noticeable.news

// Notion Labs, Inc : https://www.notion.so/
// Submitted by Jess Yao <trust-core-team@makenotion.com>
notion.site

// Now-DNS : https://now-dns.com
// Submitted by Steve Russell <steve@now-dns.com>
dnsking.ch
mypi.co
myiphost.com
forumz.info
soundcast.me
tcp4.me
dnsup.net
hicam.net
now-dns.net
ownip.net
vpndns.net
dynserv.org
now-dns.org
x443.pw
ntdll.top
freeddns.us

// nsupdate.info : https://www.nsupdate.info/
// Submitted by Thomas Waldmann <info@nsupdate.info>
nsupdate.info
nerdpol.ovh

// O3O.Foundation : https://o3o.foundation/
// Submitted by the prvcy.page Registry Team <info@o3o.foundation>
prvcy.page

// Observable, Inc. : https://observablehq.com
// Submitted by Mike Bostock <dns@observablehq.com>
observablehq.cloud
static.observableusercontent.com

// omg.dev : https://omg.dev
// Submitted by omg.dev Security <security@omg.dev>
omgs.page

// OMG.LOL : https://omg.lol
// Submitted by Adam Newbold <adam@omg.lol>
omg.lol

// Omnibond Systems, LLC. : https://www.omnibond.com
// Submitted by Cole Estep <cole@omnibond.com>
cloudycluster.net

// OmniWe Limited : https://omniwe.com
// Submitted by Vicary Archangel <vicary@omniwe.com>
omniwe.site

// One.com : https://www.one.com/
// Submitted by Jacob Bunk Nielsen <jbn@one.com>
123webseite.at
123website.be
simplesite.com.br
123website.ch
simplesite.com
123webseite.de
123hjemmeside.dk
123miweb.es
123kotisivu.fi
123siteweb.fr
simplesite.gr
123homepage.it
123website.lu
123website.nl
123hjemmeside.no
service.one
website.one
simplesite.pl
123paginaweb.pt
123minsida.se

// ONID : https://get.onid.ca
// Submitted by ONID Engineering Team <psl@onid.ca>
onid.ca

// Open Domains : https://open-domains.net
// Submitted by William Harrison <admin@open-domains.net>
is-a-fullstack.dev
is-cool.dev
is-not-a.dev
localplayer.dev
is-local.org

// Open Social : https://www.getopensocial.com/
// Submitted by Alexander Varwijk <security@getopensocial.com>
opensocial.site

// OpenAI : https://openai.com
// Submitted by Thomas Shadwell <security@openai.com>
*.oaiusercontent.com
chatgpt.site

// OpenCraft GmbH : http://opencraft.com/
// Submitted by Sven Marnach <sven@opencraft.com>
opencraft.hosting

// OpenHost : https://registry.openhost.uk
// Submitted by OpenHost Registry Team <support@openhost.uk>
16-b.it
32-b.it
64-b.it

// OpenResearch GmbH : https://openresearch.com/
// Submitted by Philipp Schmid <ops@openresearch.com>
orsites.com

// Opera Software, A.S.A.
// Submitted by Yngve Pettersen <yngve@opera.com>
operaunite.com

// Oracle Dyn : https://cloud.oracle.com/home https://dyn.com/dns/
// Submitted by Gregory Drake <support@dyn.com>
// Note: This is intended to also include customer-oci.com due to wildcards implicitly including the current label
*.customer-oci.com
*.oci.customer-oci.com
*.ocp.customer-oci.com
*.ocs.customer-oci.com
*.oraclecloudapps.com
*.oraclegovcloudapps.com
*.oraclegovcloudapps.uk

// Orange : https://www.orange.com
// Submitted by Alexandre Linte <alexandre.linte@orange.com>
tech.orange

// OsSav Technology Ltd. : https://ossav.com/
// Submitted by OsSav Technology Ltd. <support@ossav.com>
// https://nic.can.re
can.re

// Oursky Limited : https://authgear.com/
// Submitted by Authgear Team <hello@authgear.com> & Skygear Developer <hello@skygear.io>
authgear-staging.com
authgearapps.com

// OutSystems
// Submitted by Duarte Santos <domain-admin@outsystemscloud.com>
outsystemscloud.com

// OVHcloud : https://ovhcloud.com
// Submitted by Vincent Cass\xE9 <vincent.casse@ovhcloud.com>
*.hosting.ovh.net
*.webpaas.ovh.net

// OwnProvider GmbH : http://www.ownprovider.com
// Submitted by Jan Moennich <jan.moennich@ownprovider.com>
ownprovider.com
own.pm

// OwO : https://whats-th.is/
// Submitted by Dean Sheather <dean@deansheather.com>
*.owo.codes

// OX : http://www.ox.rs
// Submitted by Adam Grand <webmaster@mail.ox.rs>
ox.rs

// OxyPages : https://oxypages.com
// Submitted by Oxy Pages <hello@oxypages.com>
myoxypages.com

// oy.lc
// Submitted by Charly Coste <changaco@changaco.oy.lc>
oy.lc

// Page Lemon : https://pagelemon.com
// Submitted by Aporia Research Ltd <hi@pagelemon.com>
pagelemon.dev

// Pagefog : https://pagefog.com/
// Submitted by Derek Myers <derek@pagefog.com>
pgfog.com

// Pantheon Systems, Inc. : https://pantheon.io/
// Submitted by Gary Dylina <gary@pantheon.io>
gotpantheon.com
pantheonsite.io

// Paywhirl, Inc : https://paywhirl.com/
// Submitted by Daniel Netzer <dan@paywhirl.com>
*.paywhirl.com

// pcarrier.ca Software Inc : https://pcarrier.ca/
// Submitted by Pierre Carrier <pc@rrier.ca>
*.xmit.co
xmit.dev
madethis.site
srv.us
gh.srv.us
gl.srv.us

// Peplink | Pepwave : http://peplink.com/
// Submitted by Steve Leung <steveleung@peplink.com>
mypep.link

// Perplexity AI : https://www.perplexity.ai/
// Submitted by Alec Xiang <security@perplexity.ai>
pplx.app

// Ping Identity : https://www.pingidentity.com
// Submitted by Ping Identity <security@pingidentity.com>
forgeblocks.com
id.forgerock.io

// Plain : https://www.plain.com/
// Submitted by Jes\xFAs Hern\xE1ndez <security@plain.com>
support.site

// Planet-Work : https://www.planet-work.com/
// Submitted by Fr\xE9d\xE9ric VANNI\xC8RE <f.vanniere@planet-work.com>
on-web.fr

// Platform.sh : https://platform.sh
// Submitted by Nikola Kotur <nikola@platform.sh>
*.upsun.app
upsunapp.com
ent.platform.sh
eu.platform.sh
us.platform.sh
*.platformsh.site
*.tst.site

// Playcode : https://playcode.io
// Submitted by Ruslan Ianberdin <security@playcode.io>
playcode.site

// Pley AB : https://www.pley.com/
// Submitted by Henning Pohl <infra@pley.com>
pley.games

// Porter : https://porter.run/
// Submitted by Rudraksh MK <rudi@porter.run>
onporter.run

// Positive Codes Technology Company : http://co.bn/faq.html
// Submitted by Zulfais <pc@co.bn>
co.bn

// Postman, Inc : https://postman.com
// Submitted by Rahul Dhawan <security@postman.com>
postman-echo.com
pstmn.io
mock.pstmn.io
httpbin.org

// PrairieLearn, Inc. : https://www.prairielearn.com
// Submitted by PrairieLearn, Inc. <security@prairielearn.com>
*.prairielearn-user-content.com

// prequalifyme.today : https://prequalifyme.today
// Submitted by DeepakTiwari deepak@ivylead.io
prequalifyme.today

// prgmr.com : https://prgmr.com/
// Submitted by Sarah Newman <owner@prgmr.com>
xen.prgmr.com

// PrimeLink Limited: https://www.nic.uk.cc/
// Submitted by PrimeLink Developer <support@nic.uk.cc>
ec.cc
eu.cc
gu.cc
uk.cc
us.cc

// priv.at : http://www.nic.priv.at/
// Submitted by registry <lendl@nic.at>
priv.at

// PROJECT ELIV : https://eliv.kr/
// Submitted by PROJECT ELIV DomainName Team <team@eliv.kr>
c01.kr
eliv-api.kr
eliv-cdn.kr
eliv-dns.kr
mmv.kr
vki.kr

// project-study : https://project-study.com
// Submitted by yumenewa <admin@project-study.com>
dev.project-study.com

// PSL Sandbox : https://github.com/groundcat/PSL-Sandbox
// Submitted by groundcat <psl-sandbox@alumni.upenn.edu>
platter-app.dev

// PT Ekossistim Indo Digital : https://e.id
// Submitted by Eid Team <support@corp.e.id>
e.id

// Publication Presse Communication SARL : https://ppcom.fr
// Submitted by Yaacov Akiba Slama <admin@chirurgiens-dentistes-en-france.fr>
chirurgiens-dentistes-en-france.fr
byen.site

// PublicZone : https://publiczone.org/
// Submitted by PublicZone NOC Team <noc@publiczone.org>
nyc.mn
*.cn.st

// pubtls.org : https://www.pubtls.org
// Submitted by Kor Nielsen <kor@pubtls.org>
pubtls.org

// Puter : https://puter.com
// Submitted by Puter Security Team <security@puter.com>
puter.app
puter.site
puter.work

// PythonAnywhere LLP : https://www.pythonanywhere.com
// Submitted by Giles Thomas <giles@pythonanywhere.com>
pythonanywhere.com
eu.pythonanywhere.com

// QA2
// Submitted by Daniel Dent : https://www.danieldent.com/
qa2.com

// QCX
// Submitted by Cassandra Beelen <cassandra@beelen.one>
qcx.io
*.sys.qcx.io

// QNAP System Inc : https://www.qnap.com
// Submitted by Nick Chang <cloudadmin@qnap.com>
myqnapcloud.cn
mycloudnas.com
mynascloud.com
myqnapcloud.com

// QOTO, Org.
// Submitted by Jeffrey Phillips Freeman <jeffrey.freeman@qoto.org>
qoto.io

// Qualifio : https://qualifio.com/
// Submitted by Xavier De Cock <xdecock@gmail.com>
qualifioapp.com

// Quality Unit : https://qualityunit.com
// Submitted by Vasyl Tsalko <vtsalko@qualityunit.com>
ladesk.com

// Qualy : https://qualyhq.com
// Submitted by Raphael Arias <security@qualyhq.com>
*.qualyhqpartner.com
*.qualyhqportal.com

// QuickBackend : https://www.quickbackend.com
// Submitted by Dani Biro <dani@pymet.com>
qbuser.com

// Quip : https://quip.com
// Submitted by Patrick Linehan <plinehan@quip.com>
*.quipelements.com

// Qutheory LLC : http://qutheory.io
// Submitted by Jonas Schwartz <jonas@qutheory.io>
vapor.cloud
vaporcloud.io

// Rackmaze LLC : https://www.rackmaze.com
// Submitted by Kirill Pertsev <kika@rackmaze.com>
rackmaze.com
rackmaze.net

// Rad Web Hosting : https://radwebhosting.com
// Submitted by Scott Claeys <s.claeys@radwebhosting.com>
cloudsite.builders
myradweb.net
servername.us

// Radix FZC : http://domains.in.net
// Submitted by Gavin Brown <gavin.brown@centralnic.com>
web.in
in.net

// Raidboxes GmbH : https://raidboxes.de
// Submitted by Auke Tembrink <hostmaster@raidboxes.de>
myrdbx.io
site.rb-hosting.io

// Railway Corporation : https://railway.com
// Submitted by Phineas Walton <dns@railway.com>
up.railway.app

// Rancher Labs, Inc : https://rancher.com
// Submitted by Vincent Fiduccia <domains@rancher.com>
*.on-rancher.cloud
*.on-k3s.io
*.on-rio.io

// RavPage : https://www.ravpage.co.il
// Submitted by Roni Horowitz <roni@responder.co.il>
ravpage.co.il

// Read The Docs, Inc : https://www.readthedocs.org
// Submitted by David Fischer <team@readthedocs.org>
readthedocs-hosted.com
readthedocs.io

// ReadWriteExecute, Inc : https://www.rwx.com
// Submitted by Dan Manges <security@rwx.com>
rwx.run

// Red Hat, Inc. OpenShift : https://openshift.redhat.com/
// Submitted by Tim Kramer <tkramer@rhcloud.com>
rhcloud.com

// Redgate Software : https://red-gate.com
// Submitted by Andrew Farries <andrew.farries@red-gate.com>
instances.spawn.cc

// Redpanda Data : https://redpanda.com
// Submitted by Infrastructure Team <security@redpanda.com>
*.clusters.rdpa.co
*.srvrless.rdpa.co

// Reliant Labs : https://reliantlabs.io
// Submitted by Reliant Labs Security <security@reliantlabs.io>
reliantlabs.dev
sites.reliantlabs.dev
reliantpreview.dev

// Render : https://render.com
// Submitted by Anurag Goel <dev@render.com>
onrender.com
app.render.com

// Repl.it : https://repl.it
// Submitted by Lincoln Bergeson <psl@repl.it>
replit.app
id.replit.app
firewalledreplit.co
id.firewalledreplit.co
repl.co
id.repl.co
*.replit.dev
*.teams.replit.dev
repl.run

// Resin.io : https://resin.io
// Submitted by Tim Perry <tim@resin.io>
resindevice.io
devices.resinstaging.io

// Retool : https://retool.com
// Submitted by Andrew Guan <security@retool.com>
retool.app

// Rico Developments Limited : https://adimo.co
// Submitted by Colin Brown <hello@adimo.co>
adimo.co.uk

// Riseup Networks : https://riseup.net
// Submitted by Micah Anderson <micah@riseup.net>
itcouldbewor.se

// Roar Domains LLC : https://roar.basketball/
// Submitted by Gavin Brown <gavin.brown@centralnic.com>
aus.basketball
nz.basketball

// ROBOT PAYMENT INC. : https://www.robotpayment.co.jp/
// Submitted by Kentaro Takamori <takamori.kentaro@robotpayment.co.jp>
subsc-pay.com
subsc-pay.net

// Rochester Institute of Technology : http://www.rit.edu/
// Submitted by Jennifer Herting <jchits@rit.edu>
git-pages.rit.edu

// Rocket : https://rocket.new
// Submitted by Rahul Shingala <support@rocket.new>
rocketpreview.app
*.builtwithrocket.new

// Rocky Enterprise Software Foundation : https://resf.org
// Submitted by Neil Hanlon <neil@resf.org>
rocky.page

// Ruhr University Bochum : https://www.ruhr-uni-bochum.de/
// Submitted by Andreas Jobs <noc@ruhr-uni-bochum.de>
rub.de
ruhr-uni-bochum.de
io.noc.ruhr-uni-bochum.de

// Rusnames Limited : http://rusnames.ru/
// Submitted by Sergey Zotov <admin@rusnames.ru>
\u0431\u0438\u0437.\u0440\u0443\u0441
\u043A\u043E\u043C.\u0440\u0443\u0441
\u043A\u0440\u044B\u043C.\u0440\u0443\u0441
\u043C\u0438\u0440.\u0440\u0443\u0441
\u043C\u0441\u043A.\u0440\u0443\u0441
\u043E\u0440\u0433.\u0440\u0443\u0441
\u0441\u0430\u043C\u0430\u0440\u0430.\u0440\u0443\u0441
\u0441\u043E\u0447\u0438.\u0440\u0443\u0441
\u0441\u043F\u0431.\u0440\u0443\u0441
\u044F.\u0440\u0443\u0441

// Russian Academy of Sciences
// Submitted by Tech Support <support@rasnet.ru>
ras.ru

// Sail Research Co. : https://sailresearch.com/
// Submitted by Sail Support <support@sailresearch.com>
sail.box

// Sakura Frp : https://www.natfrp.com
// Submitted by Bobo Liu <support@natfrp.cloud>
nyat.app

// SAKURA Internet Inc. : https://www.sakura.ad.jp/
// Submitted by Internet Service Department <rs-vendor-ml@sakura.ad.jp>
180r.com
dojin.com
sakuratan.com
sakuraweb.com
x0.com
2-d.jp
bona.jp
crap.jp
daynight.jp
eek.jp
flop.jp
halfmoon.jp
jeez.jp
matrix.jp
mimoza.jp
ivory.ne.jp
mail-box.ne.jp
mints.ne.jp
mokuren.ne.jp
opal.ne.jp
sakura.ne.jp
sumomo.ne.jp
topaz.ne.jp
netgamers.jp
nyanta.jp
o0o0.jp
rdy.jp
rgr.jp
rulez.jp
s3.isk01.sakurastorage.jp
s3.isk02.sakurastorage.jp
saloon.jp
sblo.jp
skr.jp
tank.jp
uh-oh.jp
undo.jp
rs.webaccel.jp
user.webaccel.jp
websozai.jp
xii.jp
squares.net
jpn.org
kirara.st
x0.to
from.tv
sakura.tv

// Salesforce.com, Inc. : https://salesforce.com/
// Submitted by Salesforce Public Suffix List Team <public-suffix-list@salesforce.com>
*.builder.code.com
*.dev-builder.code.com
*.stg-builder.code.com
*.001.test.code-builder-stg.platform.salesforce.com
*.aa.crm.dev
*.ab.crm.dev
*.ac.crm.dev
*.ad.crm.dev
*.ae.crm.dev
*.af.crm.dev
*.ci.crm.dev
*.d.crm.dev
*.pa.crm.dev
*.pb.crm.dev
*.pc.crm.dev
*.pd.crm.dev
*.pe.crm.dev
*.pf.crm.dev
*.w.crm.dev
*.wa.crm.dev
*.wb.crm.dev
*.wc.crm.dev
*.wd.crm.dev
*.we.crm.dev
*.wf.crm.dev

// Sandstorm Development Group, Inc. : https://sandcats.io/
// Submitted by Asheesh Laroia <asheesh@sandstorm.io>
sandcats.io

// Sanity Inc. : https://www.sanity.io/
// Submitted by Josh Ellis <security@sanity.io>
sanity.run
sanity.studio

// Sav.com, LLC : https://marketing.sav.com/
// Submitted by Mukul Kudegave <mukul@sav.com>
sav.case

// SBE network solutions GmbH : https://www.sbe.de/
// Submitted by Norman Meilick <nm@sbe.de>
logoip.com
logoip.de

// Scaleway : https://www.scaleway.com/
// Submitted by Scaleway PSL Maintainer <psl-maintainers@scaleway.com>
fr-par-1.baremetal.scw.cloud
fr-par-2.baremetal.scw.cloud
nl-ams-1.baremetal.scw.cloud
cockpit.fr-par.scw.cloud
ddl.fr-par.scw.cloud
dtwh.fr-par.scw.cloud
fnc.fr-par.scw.cloud
functions.fnc.fr-par.scw.cloud
ifr.fr-par.scw.cloud
k8s.fr-par.scw.cloud
nodes.k8s.fr-par.scw.cloud
kafk.fr-par.scw.cloud
mgdb.fr-par.scw.cloud
rdb.fr-par.scw.cloud
s3.fr-par.scw.cloud
s3-website.fr-par.scw.cloud
scbl.fr-par.scw.cloud
whm.fr-par.scw.cloud
priv.instances.scw.cloud
pub.instances.scw.cloud
k8s.scw.cloud
cockpit.nl-ams.scw.cloud
ddl.nl-ams.scw.cloud
dtwh.nl-ams.scw.cloud
ifr.nl-ams.scw.cloud
k8s.nl-ams.scw.cloud
nodes.k8s.nl-ams.scw.cloud
kafk.nl-ams.scw.cloud
mgdb.nl-ams.scw.cloud
rdb.nl-ams.scw.cloud
s3.nl-ams.scw.cloud
s3-website.nl-ams.scw.cloud
scbl.nl-ams.scw.cloud
whm.nl-ams.scw.cloud
cockpit.pl-waw.scw.cloud
ddl.pl-waw.scw.cloud
dtwh.pl-waw.scw.cloud
ifr.pl-waw.scw.cloud
k8s.pl-waw.scw.cloud
nodes.k8s.pl-waw.scw.cloud
kafk.pl-waw.scw.cloud
mgdb.pl-waw.scw.cloud
rdb.pl-waw.scw.cloud
s3.pl-waw.scw.cloud
s3-website.pl-waw.scw.cloud
scbl.pl-waw.scw.cloud
scalebook.scw.cloud
smartlabeling.scw.cloud
dedibox.fr
scw.site
ams.scw.site
waw.scw.site

// schokokeks.org GbR : https://schokokeks.org/
// Submitted by Hanno B\xF6ck <hanno@schokokeks.org>
schokokeks.net

// Scottish Government : https://www.gov.scot
// Submitted by Martin Ellis <digital-publishing@gov.scot>
gov.scot
service.gov.scot
mygov.scot

// Scry Security : http://www.scrysec.com
// Submitted by Shante Adam <shante@skyhat.io>
scrysec.com

// Scrypted : https://scrypted.app
// Submitted by Koushik Dutta <public-suffix-list@scrypted.app>
client.scrypted.io

// Securepoint GmbH : https://www.securepoint.de
// Submitted by Erik Anders <erik.anders@securepoint.de>
firewall-gateway.com
firewall-gateway.de
my-gateway.de
my-router.de
spdns.de
spdns.eu
firewall-gateway.net
my-firewall.org
myfirewall.org
spdns.org

// Seidat : https://www.seidat.com
// Submitted by Artem Kondratev <accounts@seidat.com>
seidat.net

// Sellfy : https://sellfy.com
// Submitted by Yuriy Romadin <contact@sellfy.com>
sellfy.store

// Sendmsg : https://www.sendmsg.co.il
// Submitted by Assaf Stern <domains@comstar.co.il>
minisite.ms

// Senseering GmbH : https://www.senseering.de
// Submitted by Felix M\xF6nckemeyer <f.moenckemeyer@senseering.de>
senseering.net

// Servebolt AS : https://servebolt.com
// Submitted by Daniel Kjeserud <cloudops@servebolt.com>
servebolt.cloud

// Service Online LLC : http://drs.ua/
// Submitted by Serhii Bulakh <support@drs.ua>
biz.ua
co.ua
pp.ua

// Shanghai Accounting Society : https://www.sasf.org.cn
// Submitted by Information Administration <info@sasf.org.cn>
as.sh.cn

// Shanghai Oray Information Technology Co., Ltd.: https://www.oray.com/
// Submitted by: Shanghai Oray Information Technology Co., Ltd. <registrar@oray.com>
vicp.fun
yicp.fun
zicp.fun

// Sheezy.Art : https://sheezy.art
// Submitted by Nyoom <admin@sheezy.art>
sheezy.games

// Shopblocks : http://www.shopblocks.com/
// Submitted by Alex Bowers <alex@shopblocks.com>
myshopblocks.com

// Shopify : https://www.shopify.com
// Submitted by Alex Richter <alex.richter@shopify.com>
myshopify.com

// Shopit : https://www.shopitcommerce.com/
// Submitted by Craig McMahon <craig@shopitcommerce.com>
shopitsite.com

// shopware AG : https://shopware.com
// Submitted by Jens K\xFCper <cloud@shopware.com>
shopware.shop
shopware.store

// Show Corporation : https://doma.in
// Submitted by Xiufeng Guo <support@cctld.com>
co.fo
com.fo
wz.io
wz.org

// Siemens Mobility GmbH
// Submitted by Oliver Graebner <security@mo-siemens.io>
mo-siemens.io

// SinaAppEngine : http://sae.sina.com.cn/
// Submitted by SinaAppEngine <saesupport@sinacloud.com>
1kapp.com
appchizi.com
applinzi.com
sinaapp.com
vipsinaapp.com

// Siteleaf : https://www.siteleaf.com/
// Submitted by Skylar Challand <support@siteleaf.com>
siteleaf.net

// Sliplane GmbH : https://sliplane.io
// Submitted by Jonas Scholz <support@sliplane.io>
sliplane.app

// Small Technology Foundation : https://small-tech.org
// Submitted by Aral Balkan <aral@small-tech.org>
small-web.org

// Smallregistry by Promopixel SARL : https://www.smallregistry.net
// Former AFNIC's SLDs
// Submitted by J\xE9r\xF4me Lipowicz <support@promopixel.com>
aeroport.fr
avocat.fr
chambagri.fr
chirurgiens-dentistes.fr
experts-comptables.fr
medecin.fr
notaires.fr
pharmacien.fr
port.fr
veterinaire.fr

// Smoove.io : https://www.smoove.io/
// Submitted by Dan Kozak <dan@smoove.io>
vp4.me

// Snowflake Inc : https://www.snowflake.com/
// Submitted by Sam Haar <psl@snowflake.com>
*.snowflake.app
*.privatelink.snowflake.app
streamlit.app
streamlitapp.com

// Snowplow Analytics : https://snowplowanalytics.com/
// Submitted by Ian Streeter <ian@snowplowanalytics.com>
try-snowplow.com

// Software Consulting Michal Zalewski : https://www.mafelo.com
// Submitted by Michal Zalewski <security@mafelo.com>
mafelo.net

// Solana Name Service :  https://sns.id
// Submitted by Solana Name Service <contact@sns.id>
sol.site

// Solid Labs : https://www.solidres.com/
// Submitted by Solid Labs <contact@solidres.com>
solidres.page

// Sony Interactive Entertainment LLC : https://sie.com/
// Submitted by David Coles <david.coles@sony.com>
playstation-cloud.com

// SourceHut : https://sourcehut.org
// Submitted by Drew DeVault <sir@cmpwn.com>
srht.site

// SourceLair PC : https://www.sourcelair.com
// Submitted by Antonis Kalipetis <akalipetis@sourcelair.com>
apps.lair.io
*.stolos.io

// sourceWAY GmbH : https://sourceway.de
// Submitted by Richard Reiber <mail@sourceway.de>
4.at
my.at
my.de
*.nxa.eu
nx.gw

// SpaceXSI : https://x.ai/
// Submitted by Benson Liu <security@x.ai>
*.apps.grok.bot
*.pages.grok.bot
*.cursorusercontent.com
grok.me

// Spawnbase : https://spawnbase.ai
// Submitted by Alexander Zuev <security@spawnbase.ai>
spawnbase.app

// SpeedPartner GmbH : https://www.speedpartner.de/
// Submitted by Stefan Neufeind <info@speedpartner.de>
customer.speedpartner.de

// Spreadshop (sprd.net AG) : https://www.spreadshop.com/
// Submitted by Martin Breest <security@spreadshop.com>
myspreadshop.at
myspreadshop.com.au
myspreadshop.be
myspreadshop.ca
myspreadshop.ch
myspreadshop.com
myspreadshop.de
myspreadshop.dk
myspreadshop.es
myspreadshop.fi
myspreadshop.fr
myspreadshop.ie
myspreadshop.it
myspreadshop.net
myspreadshop.nl
myspreadshop.no
myspreadshop.pl
myspreadshop.se
myspreadshop.co.uk

// StackBlitz : https://stackblitz.com
// Submitted by Dominic Elm & Albert Pai <security@bolt.new>
w-corp-staticblitz.com
w-credentialless-staticblitz.com
w-staticblitz.com
bolt.host

// Stackhero : https://www.stackhero.io
// Submitted by Adrien Gillon <adrien+public-suffix-list@stackhero.io>
stackhero-network.com

// STACKIT GmbH & Co. KG : https://www.stackit.de/en/
// Submitted by STACKIT-DNS Team (Simon Stier) <dns@stackit.cloud>
runs.onstackit.cloud
stackit.gg
stackit.rocks
stackit.run
stackit.zone

// Stackryze : https://stackryze.com
// Submitted by Sudheer Bhuvana <security@stackryze.com>
sryze.cc
indevs.in

// Staclar : https://staclar.com
// Submitted by Q Misell <q@staclar.com>
// Submitted by Matthias Merkel <matthias.merkel@staclar.com>
musician.io
novecore.site

// statichost.eu : https://www.statichost.eu
// Submitted by Eric Selin <admin@statichost.eu>
statichost.page

// stereosense GmbH : https://www.involve.me
// Submitted by Florian Burmann <publicsuffix@involve.me>
feedback.ac
forms.ac
assessments.cx
calculators.cx
funnels.cx
paynow.cx
quizzes.cx
researched.cx
tests.cx
surveys.so

// Storacha Network : https://storacha.network
// Submitted by Alan Shaw <support@storacha.network>
ipfs.storacha.link
ipfs.w3s.link

// Storebase : https://www.storebase.io
// Submitted by Tony Schirmer <tony@storebase.io>
storebase.store

// Strapi : https://strapi.io/
// Submitted by Florent Baldino <security@strapi.io>
strapiapp.com
media.strapiapp.com

// Strategic System Consulting (eApps Hosting) : https://www.eapps.com/
// Submitted by Alex Oancea <aoancea@cloudscale365.com>
vps-host.net
atl.jelastic.vps-host.net
njs.jelastic.vps-host.net
ric.jelastic.vps-host.net

// Streak : https://streak.com
// Submitted by Blake Kadatz <eng@streak.com>
streak-link.com
streaklinks.com
streakusercontent.com

// Student-Run Computing Facility : https://www.srcf.net/
// Submitted by Edwin Balani <sysadmins@srcf.net>
soc.srcf.net
user.srcf.net

// Studenten Net Twente : http://www.snt.utwente.nl/
// Submitted by Silke Hofstra <syscom@snt.utwente.nl>
utwente.io

// Sub 6 Limited : http://www.sub6.com
// Submitted by Dan Miller <dm@sub6.com>
temp-dns.com

// Supabase : https://supabase.io
// Submitted by Supabase Security <psl-maintainers@supabase.io>
supabase.co
realtime.supabase.co
storage.supabase.co
supabase.in
supabase.net

// Surge : https://surge.sh
// Submitted by Brock Whitten <support@surge.sh>
surge.sh

// Syncloud : https://syncloud.org
// Submitted by Boris Rybalkin <syncloud@syncloud.it>
syncloud.it

// Synology, Inc. : https://www.synology.com/
// Submitted by Rony Weng <ronyweng@synology.com>
dscloud.biz
direct.quickconnect.cn
dsmynas.com
familyds.com
diskstation.me
dscloud.me
i234.me
myds.me
synology.me
dscloud.mobi
dsmynas.net
familyds.net
dsmynas.org
familyds.org
direct.quickconnect.to
vpnplus.to

// Tabit Technologies Ltd. : https://tabit.cloud/
// Submitted by Oren Agiv <oren@tabit.cloud>
mytabit.com
mytabit.co.il
tabitorder.co.il

// TAIFUN Software AG : http://taifun-software.de
// Submitted by Bjoern Henke <dev-server@taifun-software.de>
taifun-dns.de

// Tailor Inc. : https://www.tailor.tech
// Submitted by Ryuzo Yamamoto <psl-maintainers@tailor.tech>
erp.dev
web.erp.dev

// Tailscale Inc. : https://www.tailscale.com
// Submitted by David Anderson <infra+public-suffix-list@tailscale.com>
ts.net
*.c.ts.net

// TASK geographical domains : https://task.gda.pl/en/services/for-entrepreneurs/
gda.pl
gdansk.pl
gdynia.pl
med.pl
sopot.pl

// Tave Creative Corp : https://tave.com/
// Submitted by Adrian Ziemkowski <devops@tave.com>
taveusercontent.com

// tawk.to, Inc : https://www.tawk.to
// Submitted by tawk.to developer team <dev-accounts@tawk.to>
p.tawk.email
p.tawkto.email

// Tche.br : https://tche.br
// Submitted by Bruno Lorensi <suporte@tche.br>
tche.br

// team.blue : https://team.blue
// Submitted by Cedric Dubois <psl-sh@team.blue>
site.tb-hosting.com
directwp.eu

// Teckids e.V. : https://www.teckids.org
// Submitted by Dominik George <dominik.george@teckids.org>
edugit.io
s3.teckids.org

// Telebit : https://telebit.cloud
// Submitted by AJ ONeal <aj@telebit.cloud>
telebit.app
telebit.io
*.telebit.xyz

// Teleport : https://goteleport.com
// Submitted by Rob Picard <security@goteleport.com>
teleport.sh

// Terramind.com, Inc. : https://terramind.com
// Submitted by Terramind Sites <sites@terramind.com>
terramind.io

// Thingdust AG : https://thingdust.com/
// Submitted by Adrian Imboden <adi@thingdust.com>
*.firenet.ch
*.svc.firenet.ch
reservd.com
thingdustdata.com
cust.dev.thingdust.io
reservd.dev.thingdust.io
cust.disrec.thingdust.io
reservd.disrec.thingdust.io
cust.prod.thingdust.io
cust.testing.thingdust.io
reservd.testing.thingdust.io

// ticket i/O GmbH : https://ticket.io
// Submitted by Christian Franke <it@ticket.io>
tickets.io

// Tigris Data, Inc. : https://www.tigrisdata.com
// Submitted by Bo Cao <security@tigrisdata.com>
t3.storage.dev
t3.storageapi.dev

// Tlon.io : https://tlon.io
// Submitted by Mark Staarink <mark@tlon.io>
arvo.network
azimuth.network
tlon.network

// Tor Project, Inc. : https://torproject.org
// Submitted by Antoine Beaupr\xE9 <anarcat@torproject.org>
torproject.net
pages.torproject.net

// TownNews.com : http://www.townnews.com
// Submitted by Dustin Ward <dward@townnews.com>
townnews-staging.com

// TrafficPlex GmbH : https://www.trafficplex.de/
// Submitted by Phillipp R\xF6ll <phillipp.roell@trafficplex.de>
12hp.at
2ix.at
4lima.at
lima-city.at
12hp.ch
2ix.ch
4lima.ch
lima-city.ch
trafficplex.cloud
de.cool
12hp.de
2ix.de
4lima.de
lima-city.de
1337.pictures
clan.rip
lima-city.rocks
webspace.rocks
lima.zone

// TransIP : https://www.transip.nl
// Submitted by Rory Breuk <rbreuk@transip.nl> and Cedric Dubois <cedric.dubois@team.blue>
*.transurl.be
*.transurl.eu
site.transip.me
*.transurl.nl

// Triton Data Center project : https://tritondatacenter.com
// Submitted by Triton Data Center staff <tickets@tritondatacenter.com>
*.triton.zone

// Tuna : https://tuna.am/
// Submitted by Tuna Support <support@tuna.am>
*.2na.am

// Tunnelmole: https://tunnelmole.com
// Submitted by Robbie Cahill <support@tunnelmole.com>
tunnelmole.net

// TuxFamily : http://tuxfamily.org
// Submitted by TuxFamily administrators <adm@staff.tuxfamily.org>
tuxfamily.org

// Typedream : https://typedream.com
// Submitted by Putri Karunia <putri@typedream.com>
typedream.app

// Typeform : https://www.typeform.com
// Submitted by Typeform <ops@typeform.com>
pro.typeform.com

// Uberspace : https://uberspace.de
// Submitted by Moritz Werner <mwerner@jonaspasche.com>
uber.space

// UDR Limited : http://www.udr.hk.com
// Submitted by registry <hostmaster@udr.hk.com>
hk.com
inc.hk
ltd.hk
hk.org

// UK Intis Telecom LTD : https://it.com
// Submitted by ITComdomains <to@it.com>
it.com

// Umso Software Inc. : https://www.umso.com
// Submitted by Alexis Taylor <security@umso.com>
umso.co

// Uncloud : https://uncloud.run
// Submitted by Pasha Sviderski <support@uncloud.run>
uncld.dev

// Unison Computing, PBC : https://unison.cloud
// Submitted by Simon H\xF8jberg <security@unison.cloud>
unison-services.cloud

// United Gameserver GmbH : https://united-gameserver.de
// Submitted by Stefan Schwarz <sysadm@united-gameserver.de>
virtual-user.de
virtualuser.de

// United States Writing Corporation : https://uswriting.co
// Submitted by Andrew Sampson <security@obj.ag>
obj.ag

// UNIVERSAL DOMAIN REGISTRY : https://www.udr.org.yt/
// see also: whois -h whois.udr.org.yt help
// Submitted by Atanunu Igbunuroghene <publicsuffixlist@udr.org.yt>
name.pm
sch.tf
biz.wf
sch.wf
org.yt

// University of Banja Luka : https://unibl.org
// Domains for Republic of Srpska administrative entity.
// Submitted by Marko Ivanovic <kormang@hotmail.rs>
rs.ba

// University of Bielsko-Biala regional domain : http://dns.bielsko.pl/
// Submitted by Marcin <dns@ath.bielsko.pl>
bielsko.pl

// urown.net : https://urown.net
// Submitted by Hostmaster <hostmaster@urown.net>
urown.cloud
dnsupdate.info

// US REGISTRY LLC : http://us.org
// Submitted by Gavin Brown <gavin.brown@centralnic.com>
us.org

// V.UA Domain Registry: https://www.v.ua/
// Submitted by Serhii Rostilo <admin@v.ua>
v.ua

// Val Town, Inc : https://val.town/
// Submitted by Tom MacWright <security@val.town>
val.run
web.val.run

// Vercel, Inc : https://vercel.com/
// Submitted by Thibault Miranda de Oliveira <security@vercel.com>
vercel.app
v0.build
vercel.dev
vusercontent.net
tmp.now
vercel.run
now.sh

// VeryPositive SIA : http://very.lv
// Submitted by Danko Aleksejevs <danko@very.lv>
2038.io

// VibeKit : https://vibekit.bot/
// Submitted by Brian Boisjoli <info@vibekit.bot>
vibekit.page

// Virtual-Info : https://www.virtual-info.info/
// Submitted by Adnan RIHAN <hostmaster@v-info.info>
v-info.info

// VistaBlog : https://vistablog.ir/
// Submitted by Hossein Piri <info@vistablog.ir>
vistablog.ir

// Viva Republica, Inc. : https://toss.im/
// Submitted by Deus Team <deus@toss.im>
deus-canvas.com

// vivenu GmbH : https://vivenu.com/
// Submitted by Marvin Frick <ops@vivenu.com>
vivenushop.com
vivenushop.dev

// Voati : https://voati.org
// Submitted by Voati Support <support@voati.org>
voati.host

// Voorloper.com : https://voorloper.com
// Submitted by Nathan van Bakel <info@voorloper.com>
voorloper.cloud

// Vultr Objects : https://www.vultr.com/products/object-storage/
// Submitted by Niels Maumenee <storage@vultr.com>
*.vultrobjects.com

// Waffle Computer Inc., Ltd. : https://docs.waffleinfo.com
// Submitted by Masayuki Note <masa@blade.wafflecell.com>
wafflecell.com

// Walrus : https://walrus.xyz
// Submitted by Max Spector <info@walrus.xyz>
wal.app

// Wasmer: https://wasmer.io
// Submitted by Lorentz Kinde <security@wasmer.io>
wasmer.app
sm.run

// Webflow, Inc. : https://www.webflow.com
// Submitted by Webflow Security Team <security@webflow.com>
webflow.io
webflowtest.io

// WebHare bv : https://www.webhare.com/
// Submitted by Arnold Hendriks <info@webhare.com>
*.webhare.dev

// WebHotelier Technologies Ltd : https://www.webhotelier.net/
// Submitted by Apostolos Tsakpinis <cto@webhotelier.net>
hotelwithflight.com
reserve-online.net
book.online

// WebPros International, LLC : https://webpros.com/
// Submitted by Nicolas Rochelemagne <public.suffix@webpros.com>
cprapid.com
pleskns.com
wp2.host
pdns.page
plesk.page
cpanel.site
wpsquared.site

// WebWaddle Ltd : https://webwaddle.com/
// Submitted by Merlin Glander <hostmaster@webwaddle.com>
*.wadl.top

// Western Digital Technologies, Inc : https://www.wdc.com
// Submitted by Jung Jin <jungseok.jin@wdc.com>
remotewd.com

// Whatbox Inc. : https://whatbox.ca/
// Submitted by Anthony Ryan <servers@whatbox.ca>
box.ca

// WIARD Enterprises : https://wiardweb.com
// Submitted by Kidd Hustle <kiddhustle@wiardweb.com>
pages.wiardweb.com

// Wikimedia Foundation : https://wikitech.wikimedia.org
// Submitted by Timo Tijhof <noc@wikimedia.org>
toolforge.org
wmcloud.org
beta.wmcloud.org
wmflabs.org

// William Harrison : https://wharrison.com.au
// Submitted by William Harrison <security@hrsn.net>
hrsn.dev
is-a.dev
vps.hrsn.net
localcert.net

// Windsurf : https://windsurf.com
// Submitted by Douglas Chen <psl@windsurf.com>
windsurf.app
windsurf.build

// WirelessCar : https://wirelesscar.com
// Submitted by Martin Lindberg <drive-platform@wirelesscar.com>
drive-platform.com
drive-platform.io

// WISP : https://wisp.gg
// Submitted by Stepan Fedotov <stepan@wisp.gg>
panel.gg
daemon.panel.gg

// Wix.com, Inc. : https://www.wix.com
// Submitted by Shahar Talmi / Alon Kochba <publicsuffixlist@wix.com>
base44.app
base44-sandbox.com
wixsite.com
wixstudio.com
editorx.io
wixstudio.io
wix.run

// Wizard Zines : https://wizardzines.com
// Submitted by Julia Evans <julia@wizardzines.com>
messwithdns.com

// WoltLab GmbH : https://www.woltlab.com
// Submitted by Tim D\xFCsterhus <security@woltlab.cloud>
woltlab-demo.com
myforum.community
community-pro.de
diskussionsbereich.de
community-pro.net
meinforum.net

// Woods Valldata : https://www.woodsvalldata.co.uk/
// Submitted by Chris Whittle <chris.whittle@woodsvalldata.co.uk>
affinitylottery.org.uk
raffleentry.org.uk
weeklylottery.org.uk

// Wordsmith AI : https://wordsmith.ai
// Submitted by Wordsmith Security <security@wordsmith.ai>
wordsmithmcpcontent.com
staging.wordsmithmcpcontent.com

// WP Engine : https://wpengine.com/
// Submitted by Michael Smith <michael.smith@wpengine.com>
// Submitted by Brandon DuRette <brandon.durette@wpengine.com>
wpenginepowered.com
js.wpenginepowered.com

// XenonCloud GbR : https://xenoncloud.net
// Submitted by Julian Uphoff <publicsuffixlist@xenoncloud.net>
*.xenonconnect.de
half.host

// XS4ALL Internet bv : https://www.xs4all.nl/
// Submitted by Daniel Mostertman <unixbeheer+publicsuffix@xs4all.net>
cistron.nl
demon.nl
xs4all.space

// xTool : https://xtool.com
// Submitted by Echo <admin@xtool.com>
xtooldevice.com

// Yandex.Cloud LLC : https://cloud.yandex.com
// Submitted by Alexander Lodin <security+psl@yandex-team.ru>
yandexcloud.net
storage.yandexcloud.net
website.yandexcloud.net
sourcecraft.site

// YesCourse Pty Ltd : https://yescourse.com
// Submitted by Atul Bhouraskar <atul@yescourse.com>
official.academy

// Yola : https://www.yola.com/
// Submitted by Stefano Rivera <stefano@yola.com>
yolasite.com

// Yunamo : https://yunamo.com/
// Submitted by James <support@yunamo.com>
loc.cc

// Yunohost : https://yunohost.org
// Submitted by Valentin Grimaud <security@yunohost.org>
ynh.fr
nohost.me
noho.st

// ZaNiC : http://www.za.net/
// Submitted by registry <hostmaster@nic.za.net>
za.net
za.org

// ZAP-Hosting GmbH & Co. KG : https://zap-hosting.com
// Submitted by Julian Alker <security@zap-hosting.com>
zap.cloud

// Zeabur : https://zeabur.com/
// Submitted by Zeabur Team <contact@zeabur.com>
zeabur.app

// Zerexa domains : https://nic.fj.kg
// Submitted by Zerexa Team <admin@zerexa.net>
fj.kg

// Zerops : https://zerops.io/
// Submitted by Zerops Team <security@zerops.io>
*.zerops.app
prg1-zerops.zone
*.zerops.zone

// Zine EOOD : https://zine.bg/
// Submitted by Martin Angelov <martin@zine.bg>
bss.design

// Zitcom A/S : https://www.zitcom.dk
// Submitted by Emil Stahl <esp@zitcom.dk>
basicserver.io
virtualserver.io
enterprisecloud.nu

// Zone.ID: https://zone.id
// Submitted by Gx1.org <security@gx1.org>
zone.id
nett.to

// ZoneABC : https://zoneabc.net
// Submitted by ZoneABC Team <support@zoneabc.net>
zabc.net

// ===END PRIVATE DOMAINS===
`;var pi=new ye,Ac=new Map;for(let[o,t]of Ys)if(Ac.set(o,o),t.alias!==void 0)for(let e of[].concat(t.alias))Ac.set(e,o);var sA={hasToken:o=>Ac.has(o),tokenToURL:(o,t)=>Ac.get(t)};function iA(o,t="",e=!1){let n=new pr;t&&n.properties.set("name",t);let a=new cr({trustedSource:e,maxTokenLength:Kt.MAX_TOKEN_LENGTH,nativeCssHas:!0,canFilterResponseBody:!1}),s=Kt.createCompiler(a),i=new Hn(lu.preparser.prune(o,vAPI.webextFlavor.env));for(s.start(n);i.eot()===!1;){let r=i.next();for(;r.endsWith(" \\")&&i.peek(4)==="    ";)r=r.slice(0,-2).trim()+i.next().trim();if(a.parse(r),!(a.isFilter()===!1||a.hasError())){if(a.isExtendedFilter()){ua.compile(a,n);continue}a.isNetworkFilter()!==!1&&s.compile(a,n)}}return s.finish(n),a.finish(),`${De.systemSettings.compiledMagic}
${n.toString()}`}var Vg=(o,t)=>{let e=t.length,n=e+7>>>3,a=(o<<5)+o^e;for(let s=0;s<e;s+=n)a=(a<<5)+a^t.charCodeAt(s);return a&16777215};function rA(o,t){let e=xo(o),n=ue(e),a=t||o,s=Kt.matchRequest(pi.fromDetails({url:a,originURL:a,type:"generichide"}))===2,i=Kt.matchRequest(pi.fromDetails({url:a,originURL:a,type:"specifichide"}))===2,r=Zt.retrieveSpecificSelectors({hostname:e,domain:n},{noSpecificCosmeticFiltering:i,noGenericCosmeticFiltering:s}),c="";try{c=new URL(a).origin}catch{}return{hostname:e,cosmetic:r,noGeneric:s,script:ie.getContentScript(o,c)}}fr.parse(Yg,pn.toASCII);globalThis.BrickUBO={compile:iA,load(o,t="all"){t==="all"&&Kt.reset(),ua.reset();for(let e of o){let n=new Ko(e);t==="all"&&Kt.fromCompiled(n),ua.fromCompiledContent(n,{skipGenericCosmetic:!1,skipCosmetic:!1})}t==="all"&&(Kt.freeze(),Kt.optimize()),ua.freeze()},extSelfie(){return JSON.stringify({cosmetic:Zt.toSelfie(),scriptlet:ie.toSelfie()},(o,t)=>t instanceof Map?{$map:[...t]}:t instanceof Set?{$set:[...t]}:ArrayBuffer.isView(t)?{$typed:t.constructor.name,d:[...t]}:t)},loadExtSelfie(o){let t=JSON.parse(o,(e,n)=>{if(n&&typeof n=="object"){if("$map"in n)return new Map(n.$map);if("$set"in n)return new Set(n.$set);if("$typed"in n)return new globalThis[n.$typed](n.d)}return n});Zt.fromSelfie(t.cosmetic),ie.fromSelfie(t.scriptlet)},match(o,t,e){return Kt.matchRequest(pi.fromDetails({url:o,originURL:t,type:e}))},matchRedirect(o,t,e){let n=pi.fromDetails({url:o,originURL:t,type:e});n.redirectURL=void 0;let s=Kt.redirectRequest(sA,n)?n.redirectURL:void 0;return typeof s=="string"?s:null},matchRemoveParam(o,t,e){let n=pi.fromDetails({url:o,originURL:t,type:e});if(!Kt.hasQuery(n))return null;n.redirectURL=void 0,Kt.filterQuery(n);let a=n.redirectURL;return typeof a=="string"&&a!==o?a:null},lastFilter(){return Kt.toLogData()},pageScript(o,t){let e=rA(o,t),n=e.cosmetic.injectedCSS||"",a=e.cosmetic.proceduralFilters||[];return!n&&!e.script&&e.noGeneric&&!a.length?null:Wg.replace("/*SCRIPTLETS*/",()=>e.script||"").replace("/*CSS*/",()=>JSON.stringify(n)).replace("/*PROCEDURAL*/",()=>a.length?`(${qg}).BrickProcedural(${JSON.stringify(JSON.stringify(a))});`:"").replace("/*HOSTNAME*/",()=>JSON.stringify(e.hostname)).replace("/*EXCEPTIONS*/",()=>JSON.stringify(e.cosmetic.exceptionFilters||[])).replace("/*GENERIC*/",()=>!e.noGeneric&&!e.cosmetic.disableSurveyor?"true":"false")},generic(o,t,e,n){let a=JSON.parse(t),s=JSON.parse(e),i=JSON.parse(n),r=[];for(let l of a)r.push(Vg(46,l));for(let l of s)r.push(Vg(35,l));return Zt.retrieveGenericSelectors({hostname:o,hashes:r,exceptions:i,safeOnly:!1})?.injectedCSS||""},counts(){return{net:Kt.acceptedCount,ext:ua.acceptedCount}}};})();
