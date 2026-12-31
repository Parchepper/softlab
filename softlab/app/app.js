/*! Licenses in THIRD_PARTY.txt */
(()=>{var ss=a=>document.getElementById(a);function _o(a,e,t,n){let i=a.regions,s=ss("regionSync"),r=ss("syncNow");s.hidden=!1;let o=t.revision||0,c,l,h=!1,d=!1,u=!1,p=!1,f=!1,g=n.sync?.revision||0;function m(w,I=!1){u||(ss("syncStatus").textContent=w,s.classList.toggle("warning",I))}function b(w){p=!0,clearTimeout(c),clearTimeout(l),i.onChange=null,m(w,!0),r.hidden=!0}if(t.warning||n.detached){b(t.warning||"Send the character again to reconnect.");return}if(t.setup)try{i.loadLinked(t),a.showSetup(t.setup),a.notify("Regions restored from Blender.")}catch(w){b("Unable to restore regions. Previous setup protected. "+w.message);return}let y=()=>m("Regions synced \xB7 Save .blend");function v(w){if(!(u||p)){if(w.detached){b("Project changed. Send the character again.");return}h||d||f||w.sync?.revision>=o&&(clearTimeout(l),g=w.sync.revision,g>o?b("Another tab synced changes. Reopen before editing."):w.sync.error?m(w.sync.error,!0):o&&y())}}function x(){clearTimeout(l),!(u||p||f||g>=o)&&(l=setTimeout(async()=>{try{v(await e.info()),!h&&!d&&x()}catch{m("Sync unconfirmed. Retry or use Save setup.",!0)}},420))}async function _(){if(clearTimeout(c),!(!h||d||u||p)){d=!0,f=!1,h=!1,m("Syncing regions\u2026");try{let w=i.linkedDocument(o+1,ss("enableRig").checked);o=(await e.saveRegions(w)).revision,x()}catch(w){f=!0,m(w.message+" Use Save setup to keep a backup.",!0)}finally{d=!1,h&&_()}}}function M(){h=!0,m("Syncing regions\u2026"),clearTimeout(c),c=setTimeout(_,380)}function S(){document.hidden&&_()}function C(w){(h||d||f)&&(_(),w.preventDefault(),w.returnValue="")}r.hidden=!1,r.onclick=()=>{a.view.finish(),h=!0,_()},i.onChange=M,window.addEventListener("blur",_),window.addEventListener("beforeunload",C),document.addEventListener("visibilitychange",S),e.sync={flush:_,check:v,dispose(){_(),u=!0,clearTimeout(c),clearTimeout(l),window.removeEventListener("blur",_),window.removeEventListener("beforeunload",C),document.removeEventListener("visibilitychange",S),i.onChange=null,r.onclick=null}},o>g?(m("Syncing regions\u2026"),x()):n.sync?.error?m(n.sync.error,!0):t.setup?m("Regions restored"):m("Region sync ready")}var pr=a=>document.getElementById(a);function Tl(){if(location.hostname!=="127.0.0.1"||location.protocol!=="http:")return null;let a=location.hash.slice(1);try{return/^[A-Za-z0-9_-]{43}$/.test(a)&&(sessionStorage.setItem("softlab-session",a),history.replaceState(null,"",location.pathname)),sessionStorage.getItem("softlab-session")}catch{return a||null}}function rs(a){let e=a?.blenderLink,t=pr("blenderState");if(t.hidden=!e,!e){pr("regionSync").hidden=!0;return}t.classList.toggle("lost",!e.online),t.textContent=e.online?"Blender connected":"Blender offline \xB7 Download GLB available"}function Rl(a,e=fetch){async function t(n,i={}){let s;try{s=await e(n,{...i,cache:"no-store",mode:"same-origin",credentials:"omit",redirect:"error",headers:{...i.headers,"X-SoftLab-Session":a}})}catch{throw Error("Blender is unavailable. Reopen the editor from its SoftLab panel.")}if(!s.ok){let r=await s.json().catch(()=>({}));throw Error(r.error||"Could not reach the Blender session.")}return s}return{online:!0,async info(){return(await t("/session")).json()},async saveView(n){await t("/view",{method:"POST",headers:{"Content-Type":"text/plain"},body:n,keepalive:!0})},async presets(){return(await t("/presets")).json()},async savePresets(n){return(await t("/presets",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)})).json()},async source(){return(await t("/source.glb")).arrayBuffer()},async regions(){return(await t("/regions")).json()},async saveRegions(n){return(await t("/regions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)})).json()},async send(n,i,s,r=null){return(await t("/bake",{method:"POST",headers:{"Content-Type":"model/gltf-binary","X-SoftLab-Fps":String(i),"X-SoftLab-Loop":s?"1":"0",...Number.isInteger(r)?{"X-SoftLab-Source":String(r)}:{}},body:n})).json()}}}async function Mo(a){let e=Tl();if(!e)return a.open();let t=Rl(e);a.open(!0),a.status("Connecting to Blender\u2026");try{let n=await t.info();if(!pr("importBox").open||a.busy||a.rig)return;a.layout.connect(t,n.layout),await a.presets.connect(n.presets?t:null);let i=n.regions?await t.regions().catch(()=>({warning:"Setup unavailable. Reopen to sync regions."})):null,s=await a.load({name:n.name,size:n.size,arrayBuffer:()=>t.source()},n.sample);if(!s||a.rig!==s)return;document.title=n.name+" \xB7 SoftLab for Blender",t.canApply=n.canApply===!0,t.target=n.target,t.detached=!!n.detached,t.staged=n.staged||[],t.receipts=n.receipts||{},s.blenderLink=t,rs(s),i&&_o(a,t,i,n);let r=async()=>{if(a.rig?.blenderLink!==t){clearInterval(o),window.removeEventListener("focus",r);return}if(!document.hidden){try{let c=await t.info();t.detached=!!c.detached,t.staged=c.staged||[],t.receipts=c.receipts||{},t.sync?.check(c),t.online=!0}catch{t.online=!1}a.rig?.blenderLink===t&&rs(a.rig)}},o=setInterval(r,15e3);window.addEventListener("focus",r)}catch(n){!a.rig&&!a.busy&&(a.open(),a.status(n.message,!0))}}var ct=a=>document.getElementById(a);function Cl(a,e,t,n){if(!t||n||a<2)return[{x:0,width:a,original:n}];let i=Math.min(a-1,Math.max(1,Math.round(a*e)));return[{x:0,width:i,original:!0},{x:i,width:a-i,original:!1}]}function So(a){let e=a.view,t=ct("rigStage"),n=ct("splitHandle"),i=ct("compareView"),s=ct("holdOriginal"),r=ct("physicsBadge"),o=!1,c=!1,l=.5,h=null,d=null,u=()=>!a.rig||a.baking||e.pointers.size||e.drag||document.querySelector("dialog[open]");function p(){e.pickKey=e.floorKey=e.overlayKey=null,e.cursor.hidden=!0,e.dirty=!0,t.classList.toggle("comparing",o&&!c),t.classList.toggle("peeking",c),i.setAttribute("aria-pressed",String(o)),s.setAttribute("aria-pressed",String(c)),ct("compareLabels").hidden=!(o||c),n.hidden=r.hidden=!o||c,ct("originalBadge").textContent=c?"Original \xB7 No physics":"Without physics",a.rig&&a.tool&&a.updateHint()}function f(x){let _=Math.min(70,Math.max(30,Math.round(x)));l=_/100,t.style.setProperty("--split",_+"%"),n.setAttribute("aria-valuenow",String(_)),n.setAttribute("aria-valuetext",_+"% original, "+(100-_)+"% simulation"),e.cursor.hidden=!0,e.dirty=!0}function g(){u()||c||d!==null||(o=!o,o?(h=e.mode,a.display(1)):(h!==null&&e.mode===1&&a.display(h),h=null),p())}function m(x){x===c||x&&(u()||d!==null)||(c=x,p())}i.addEventListener("click",x=>{g(),x.detail>0&&e.el.focus({preventScroll:!0})}),s.addEventListener("pointerdown",x=>{x.button===0&&(s.setPointerCapture(x.pointerId),m(!0))});for(let x of["lostpointercapture","pointercancel","pointerup","blur"])s.addEventListener(x,()=>m(!1));let b=x=>x.key===" "||x.key==="Enter";s.addEventListener("keydown",x=>{b(x)&&(x.preventDefault(),m(!0))}),s.addEventListener("keyup",x=>{b(x)&&m(!1)}),window.addEventListener("keyup",x=>{x.key.toLowerCase()==="o"&&m(!1)});let y=()=>{d!==null&&(e.dirty=!0),d=null,n.classList.remove("dragging"),m(!1)};window.addEventListener("blur",y),document.addEventListener("visibilitychange",y);let v=x=>{let _=e.el.getBoundingClientRect();_.width&&f((x.clientX-_.left)*100/_.width)};n.addEventListener("pointerdown",x=>{x.button!==0||u()||d!==null||(n.setPointerCapture(x.pointerId),d=x.pointerId,n.classList.add("dragging"),v(x))}),n.addEventListener("pointermove",x=>{x.pointerId===d&&v(x)});for(let x of["lostpointercapture","pointercancel","pointerup"])n.addEventListener(x,_=>{_.pointerId===d&&y()});return n.addEventListener("dblclick",()=>f(50)),n.addEventListener("keydown",x=>{let _=x.shiftKey?10:2,M={ArrowLeft:l*100-_,ArrowRight:l*100+_,Home:30,End:70,Enter:50}[x.key];M!==void 0&&(x.preventDefault(),f(M))}),{get active(){return o&&!c},get holding(){return c},get resizing(){return d!==null},panes(x){if(o&&!c){let _=ct("enableRig").checked&&!!a.regions.simulated,M=_?"With physics":ct("enableRig").checked?"No active region":"Physics off";r.textContent!==M&&(r.textContent=M,r.classList.toggle("inactive",!_))}return Cl(x,l,o,c)},key(x){x.repeat||(x.key.toLowerCase()==="o"?m(!0):x.key==="Escape"?c?m(!1):o&&g():g())},reset(){o=c=!1,h=d=null,n.classList.remove("dragging"),f(50),p()},chooseMode(){h=null}}}var wo={name:"softlab",version:"1.19.0",private:!0,type:"module",scripts:{build:"node scripts/build.mjs",web:"node scripts/build.mjs --web-only",test:"node tests/entry.mjs && node tests/compare.mjs && node tests/character.mjs && node tests/playback.mjs && node tests/regions.mjs && node tests/smooth.mjs && node tests/symmetry.mjs && node tests/presets.mjs && node tests/bone-paint.mjs && node tests/promo-regions.mjs && node tests/preset-pairs.mjs && node tests/blend.mjs && node tests/keys.mjs && node tests/bake.mjs && node tests/batch.mjs && node tests/compression.mjs",bench:"node tests/bench.mjs"},devDependencies:{esbuild:"0.25.5"},dependencies:{meshoptimizer:"0.24.0",three:"0.176.0"}};var Rt=a=>Number.isFinite(a)&&a>=0?Math.round(a*10)/10:0;function Pl(a){let{rig:e,view:t,timing:n,lastError:i}=a;return["SoftLab "+wo.version,(t.gpu?"WebGL 2":"Software")+" \xB7 "+(a.comparison.active?2:1)+" viewport(s)",Rt(e.n)+" vertices \xB7 "+Rt(e.f)+" triangles",Rt(a.regions.items.length)+" regions \xB7 "+Rt(a.regions.simulated)+" active vertices",n?Rt(n.fps)+" fps \xB7 "+Rt(n.panes)+" viewport(s) at last measurement":"Play for one second to measure timing",n?"CPU per frame \xB7 "+Rt(n.sim)+" ms simulation \xB7 "+Rt(n.draw)+" ms drawing and submission":"","Last error \xB7 "+(["LOAD","PREVIEW","BAKE","SEND","SETUP","GRAPHICS"].includes(i)?i:"none")].filter(Boolean).join(`
`)}function Ao(a){let e=s=>document.getElementById(s),t=e("support"),n=e("supportText"),i=e("copyResult");t.ontoggle=()=>{i.textContent="",t.open&&a.rig&&(n.value=Pl(a))},e("rigHelp").addEventListener("close",()=>{t.open=!1}),e("copyReport").onclick=async()=>{try{await navigator.clipboard.writeText(n.value),i.textContent="Copied"}catch{n.focus(),n.select(),i.textContent="Selected \xB7 Press Ctrl+C or \u2318C"}}}function tt(a,e=a.motion){let t,n;if(e==="sway")t=e,n=Math.PI*2/4.2;else{let i=/^clip-\d+$/.test(e)?Number(e.slice(5)):-1,s=a.clips[i];if(!s)return null;n=s.duration,t=a.blenderLink?.target?.clips?.[i]?.id||"source:"+a.id+":"+i}return n>=1/120&&n<=3600?{id:t,duration:n,ticks:Math.round(n*120)}:null}function Eo(a,e,t=globalThis.prompt?.bind(globalThis)){let n=new Set(e.map(i=>i.id));for(let i of e){let s=/^clip:(\d+):([\s\S]*)$/.exec(i.id);if(!s)continue;let r=a.clips.map((c,l)=>({name:c.name||"",i:l,spec:tt(a,"clip-"+l)})).filter(c=>c.name===s[2]&&c.spec&&a.blenderLink?.target?.clips?.[c.i]?.kind!=="AMBIGUOUS"),o;if(r.length===1&&s[1]==="0"&&!e.some(c=>c.id!==i.id&&c.id.replace(/^clip:\d+:/,"")===s[2]))o=r[0];else if(r.length&&t){let c=r.filter(l=>!n.has(l.spec.id));if(c.length){let l=t("Choose the source number for the saved blend keys of \u201C"+s[2]+"\u201D (old take "+(Number(s[1])+1)+`). Cancel to keep the keys unassigned.
`+c.map(h=>h.i+1+" \xB7 "+h.name+" \xB7 "+h.spec.duration.toFixed(2)+" s").join(`
`));o=c.find(h=>String(h.i+1)===l?.trim())}}!o||n.has(o.spec.id)||(i.id=o.spec.id,n.add(i.id))}return e}function Yt(a,e=a.motion){let t=tt(a,e);return t&&a.regions?.blendTracks?.find(n=>n.id===t.id)}function Ct(a=[]){let e=new Set,t=0,n=i=>{if(!i)throw Error("Invalid preset blend keyframes.")};return n(Array.isArray(a)&&a.length<=256),a.map(i=>{n(i&&typeof i.id=="string"&&i.id.length&&i.id.length<=512&&!e.has(i.id));let{id:s,enabled:r,interpolation:o,keys:c}=i;e.add(s),n(typeof r=="boolean"&&["linear","smooth","hold"].includes(o)),n(Array.isArray(c)&&c.length&&(t+=c.length)<=16e3);let l=-1;return{id:s,enabled:r,interpolation:o,keys:c.map(h=>{n(Array.isArray(h)&&h.length===2);let[d,u]=h;return n(Number.isInteger(d)&&d>l&&d<=432e3),n(Number.isInteger(u)&&u>=0&&u<=100),l=d,[d,u]})}})}function En(a,e){let t=0,n=a.length;for(;t<n;){let i=t+n>>1;a[i][0]<=e?t=i+1:n=i}return t}function To(a,e,t){let n=a.keys.slice(),i=En(n,e);return n[i-1]?.[0]===e?n[i-1]=[e,t]:n.splice(i,0,[e,t]),{...a,enabled:!0,keys:n}}function Jt({keys:a,interpolation:e},t){let n=En(a,t);if(!n)return a[0][1];let[i,s]=a[n-1];if(n===a.length||t===i||e==="hold")return s;let[r,o]=a[n],c=(t-i)/(r-i);return s+(o-s)*(e==="smooth"?c*c*(3-2*c):c)}function ci(a=[]){let e=new Set,t=n=>{if(!n)throw Error("Invalid bake history in setup.")};return t(Array.isArray(a)&&a.length<=256),a.map(n=>{t(n&&typeof n.id=="string"&&n.id.length&&n.id.length<=128&&!e.has(n.id));let{id:i,recipe:s,fps:r,loop:o,quality:c,result:l}=n;return e.add(i),t(typeof s=="string"&&/^[a-f0-9]{16}$/.test(s)&&[5,10,15,24,30,60].includes(r)&&typeof o=="boolean"&&["auto","compressed","high","exact"].includes(c)&&typeof l=="string"&&/^[a-zA-Z0-9_.-]{1,200}$/.test(l)),{id:i,recipe:s,fps:r,loop:o,quality:c,result:l}})}function Ro(a,e){let[t]=ci([e]);a.bakeRecords=a.bakeRecords.filter(n=>n.id!==t.id).slice(-255).concat(t),a.onChange?.()}var kl=new TextEncoder;function Tn(a){let e=2166136261,t=5381;for(let n of a){let i=ArrayBuffer.isView(n)?new Uint8Array(n.buffer,n.byteOffset,n.byteLength):kl.encode(JSON.stringify(n));e^=i.length;for(let s=0;s<i.length;++s)e=Math.imul(e^i[s],16777619),t=Math.imul(t,33)^i[s]}return[e,t].map(n=>(n>>>0).toString(16).padStart(8,"0")).join("")}function Co(a){return Tn([a.duration,...a.tracks.flatMap(e=>[e.name,e.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline?"cubic":e.getInterpolation(),e.times,e.values])])}function Io(a){let e=[a.indices,a.joints,a.weights,a.parents,a.fit.elements],t=n=>n.isInterleavedBufferAttribute?n.data.array:n.array;for(let n of a.parts){let i=n.mesh.geometry;e.push([n.nodeIndex,n.primitiveIndex,n.v],t(i.attributes.position));for(let s of n.morphs||[])e.push(t(s));n.skin?e.push(n.skin.bones.map(s=>s.name),n.skin.boneInverses.map(s=>s.elements)):e.push(n.restMatrix.elements)}return Tn(e)}var $r="176";var zn=0,uc=1,ea=2;var zr=1;var Gr=100;var Vr=204,Hr=205;var ta=0,na=1,ia=2,xi=3,sa=4,ra=5,aa=6,oa=7,fc=0;var Wr="attached",pc="detached",ca=300;var an=1e3,nn=1001,vi=1002,Gn=1003,la=1004;var ha=1005;var Zn=1006,da=1007;var Oi=1008;var ua=1009;var Ys=1015;var fa=1023;var mc=1028;var gc=2200,bc=2201,yc=2202,on=2300,cn=2301,Is=2302,sn=2400,rn=2401,_i=2402,Js=2500,xc=2501,pa=0,zi=1,$n=2;var vc=0;var ma="",xe="srgb",He="srgb-linear",jr="linear",Ps="srgb";var tn=7680;var Xr=519;var ks=35044;var Ft=2e3,Ls=2001;var Bt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,e);e.target=null}}},Te=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Po=1234567,bi=Math.PI/180,Vn=180/Math.PI;function Ze(){let a=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Te[a&255]+Te[a>>8&255]+Te[a>>16&255]+Te[a>>24&255]+"-"+Te[e&255]+Te[e>>8&255]+"-"+Te[e>>16&15|64]+Te[e>>24&255]+"-"+Te[t&63|128]+Te[t>>8&255]+"-"+Te[t>>16&255]+Te[t>>24&255]+Te[n&255]+Te[n>>8&255]+Te[n>>16&255]+Te[n>>24&255]).toLowerCase()}function ee(a,e,t){return Math.max(e,Math.min(t,a))}function ga(a,e){return(a%e+e)%e}function Ll(a,e,t,n,i){return n+(a-e)*(i-n)/(t-e)}function Nl(a,e,t){return a!==e?(t-a)/(e-a):0}function yi(a,e,t){return(1-t)*a+t*e}function Ul(a,e,t,n){return yi(a,e,1-Math.exp(-t*n))}function Dl(a,e=1){return e-Math.abs(ga(a,e*2)-e)}function Fl(a,e,t){return a<=e?0:a>=t?1:(a=(a-e)/(t-e),a*a*(3-2*a))}function Bl(a,e,t){return a<=e?0:a>=t?1:(a=(a-e)/(t-e),a*a*a*(a*(a*6-15)+10))}function Ol(a,e){return a+Math.floor(Math.random()*(e-a+1))}function zl(a,e){return a+Math.random()*(e-a)}function Gl(a){return a*(.5-Math.random())}function Vl(a){a!==void 0&&(Po=a);let e=Po+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Hl(a){return a*bi}function Wl(a){return a*Vn}function jl(a){return(a&a-1)===0&&a!==0}function Xl(a){return Math.pow(2,Math.ceil(Math.log(a)/Math.LN2))}function ql(a){return Math.pow(2,Math.floor(Math.log(a)/Math.LN2))}function Kl(a,e,t,n,i){let s=Math.cos,r=Math.sin,o=s(t/2),c=r(t/2),l=s((e+n)/2),h=r((e+n)/2),d=s((e-n)/2),u=r((e-n)/2),p=s((n-e)/2),f=r((n-e)/2);switch(i){case"XYX":a.set(o*h,c*d,c*u,o*l);break;case"YZY":a.set(c*u,o*h,c*d,o*l);break;case"ZXZ":a.set(c*d,c*u,o*h,o*l);break;case"XZX":a.set(o*h,c*f,c*p,o*l);break;case"YXY":a.set(c*p,o*h,c*f,o*l);break;case"ZYZ":a.set(c*f,c*p,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Qe(a,e){switch(e.constructor){case Float32Array:return a;case Uint32Array:return a/4294967295;case Uint16Array:return a/65535;case Uint8Array:return a/255;case Int32Array:return Math.max(a/2147483647,-1);case Int16Array:return Math.max(a/32767,-1);case Int8Array:return Math.max(a/127,-1);default:throw new Error("Invalid component type.")}}function re(a,e){switch(e.constructor){case Float32Array:return a;case Uint32Array:return Math.round(a*4294967295);case Uint16Array:return Math.round(a*65535);case Uint8Array:return Math.round(a*255);case Int32Array:return Math.round(a*2147483647);case Int16Array:return Math.round(a*32767);case Int8Array:return Math.round(a*127);default:throw new Error("Invalid component type.")}}var ba={DEG2RAD:bi,RAD2DEG:Vn,generateUUID:Ze,clamp:ee,euclideanModulo:ga,mapLinear:Ll,inverseLerp:Nl,lerp:yi,damp:Ul,pingpong:Dl,smoothstep:Fl,smootherstep:Bl,randInt:Ol,randFloat:zl,randFloatSpread:Gl,seededRandom:Vl,degToRad:Hl,radToDeg:Wl,isPowerOfTwo:jl,ceilPowerOfTwo:Xl,floorPowerOfTwo:ql,setQuaternionFromProperEuler:Kl,normalize:re,denormalize:Qe},ae=class a{constructor(e=0,t=0){a.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ee(this.x,e.x,t.x),this.y=ee(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ee(this.x,e,t),this.y=ee(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ee(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,r=this.y-e.y;return this.x=s*n-r*i+e.x,this.y=s*i+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Q=class a{constructor(e,t,n,i,s,r,o,c,l){a.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,r,o,c,l)}set(e,t,n,i,s,r,o,c,l){let h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=s,h[5]=c,h[6]=n,h[7]=r,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],o=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],p=n[5],f=n[8],g=i[0],m=i[3],b=i[6],y=i[1],v=i[4],x=i[7],_=i[2],M=i[5],S=i[8];return s[0]=r*g+o*y+c*_,s[3]=r*m+o*v+c*M,s[6]=r*b+o*x+c*S,s[1]=l*g+h*y+d*_,s[4]=l*m+h*v+d*M,s[7]=l*b+h*x+d*S,s[2]=u*g+p*y+f*_,s[5]=u*m+p*v+f*M,s[8]=u*b+p*x+f*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*r*h-t*o*l-n*s*h+n*o*c+i*s*l-i*r*c}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=h*r-o*l,u=o*c-h*s,p=l*s-r*c,f=t*d+n*u+i*p;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/f;return e[0]=d*g,e[1]=(i*l-h*n)*g,e[2]=(o*n-i*r)*g,e[3]=u*g,e[4]=(h*t-i*c)*g,e[5]=(i*s-o*t)*g,e[6]=p*g,e[7]=(n*c-l*t)*g,e[8]=(r*t-n*s)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,r,o){let c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*r+l*o)+r+e,-i*l,i*c,-i*(-l*r+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(mr.makeScale(e,t)),this}rotate(e){return this.premultiply(mr.makeRotation(-e)),this}translate(e,t){return this.premultiply(mr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},mr=new Q;function _c(a){for(let e=a.length-1;e>=0;--e)if(a[e]>=65535)return!0;return!1}function Ns(a){return document.createElementNS("http://www.w3.org/1999/xhtml",a)}var ko=new Q().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Lo=new Q().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Yl(){let a={enabled:!0,workingColorSpace:He,spaces:{},convert:function(i,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===Ps&&(i.r=bt(i.r),i.g=bt(i.g),i.b=bt(i.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===Ps&&(i.r=On(i.r),i.g=On(i.g),i.b=On(i.b))),i},fromWorkingColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},toWorkingColorSpace:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ma?jr:this.spaces[i].transfer},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,r){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return a.define({[He]:{primaries:e,whitePoint:n,transfer:jr,toXYZ:ko,fromXYZ:Lo,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:xe},outputColorSpaceConfig:{drawingBufferColorSpace:xe}},[xe]:{primaries:e,whitePoint:n,transfer:Ps,toXYZ:ko,fromXYZ:Lo,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:xe}}}),a}var ke=Yl();function bt(a){return a<.04045?a*.0773993808:Math.pow(a*.9478672986+.0521327014,2.4)}function On(a){return a<.0031308?a*12.92:1.055*Math.pow(a,.41666)-.055}var Rn,Us=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Rn===void 0&&(Rn=Ns("canvas")),Rn.width=e.width,Rn.height=e.height;let i=Rn.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Rn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ns("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=bt(s[r]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(bt(t[n]/255)*255):t[n]=bt(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Jl=0,Ds=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Jl++}),this.uuid=Ze(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,o=i.length;r<o;r++)i[r].isDataTexture?s.push(gr(i[r].image)):s.push(gr(i[r]))}else s=gr(i);n.url=s}return t||(e.images[this.uuid]=n),n}};function gr(a){return typeof HTMLImageElement<"u"&&a instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&a instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&a instanceof ImageBitmap?Us.getDataURL(a):a.data?{data:Array.from(a.data),width:a.width,height:a.height,type:a.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Ql=0,$e=class a extends Bt{constructor(e=a.DEFAULT_IMAGE,t=a.DEFAULT_MAPPING,n=nn,i=nn,s=Zn,r=Oi,o=fa,c=ua,l=a.DEFAULT_ANISOTROPY,h=ma){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ql++}),this.uuid=Ze(),this.name="",this.source=new Ds(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new ae(0,0),this.repeat=new ae(1,1),this.center=new ae(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Q,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isTextureArray=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isTextureArray=e.isTextureArray,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ca)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case an:e.x=e.x-Math.floor(e.x);break;case nn:e.x=e.x<0?0:1;break;case vi:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case an:e.y=e.y-Math.floor(e.y);break;case nn:e.y=e.y<0?0:1;break;case vi:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};$e.DEFAULT_IMAGE=null;$e.DEFAULT_MAPPING=ca;$e.DEFAULT_ANISOTROPY=1;var Ce=class a{constructor(e=0,t=0,n=0,i=1){a.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*t+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*t+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*t+r[7]*n+r[11]*i+r[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s,c=e.elements,l=c[0],h=c[4],d=c[8],u=c[1],p=c[5],f=c[9],g=c[2],m=c[6],b=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-g)<.01&&Math.abs(f-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+g)<.1&&Math.abs(f+m)<.1&&Math.abs(l+p+b-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(l+1)/2,x=(p+1)/2,_=(b+1)/2,M=(h+u)/4,S=(d+g)/4,C=(f+m)/4;return v>x&&v>_?v<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(v),i=M/n,s=S/n):x>_?x<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(x),n=M/i,s=C/i):_<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(_),n=S/s,i=C/s),this.set(n,i,s,t),this}let y=Math.sqrt((m-f)*(m-f)+(d-g)*(d-g)+(u-h)*(u-h));return Math.abs(y)<.001&&(y=1),this.x=(m-f)/y,this.y=(d-g)/y,this.z=(u-h)/y,this.w=Math.acos((l+p+b-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ee(this.x,e.x,t.x),this.y=ee(this.y,e.y,t.y),this.z=ee(this.z,e.z,t.z),this.w=ee(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ee(this.x,e,t),this.y=ee(this.y,e,t),this.z=ee(this.z,e,t),this.w=ee(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var we=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,r,o){let c=n[i+0],l=n[i+1],h=n[i+2],d=n[i+3],u=s[r+0],p=s[r+1],f=s[r+2],g=s[r+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d;return}if(o===1){e[t+0]=u,e[t+1]=p,e[t+2]=f,e[t+3]=g;return}if(d!==g||c!==u||l!==p||h!==f){let m=1-o,b=c*u+l*p+h*f+d*g,y=b>=0?1:-1,v=1-b*b;if(v>Number.EPSILON){let _=Math.sqrt(v),M=Math.atan2(_,b*y);m=Math.sin(m*M)/_,o=Math.sin(o*M)/_}let x=o*y;if(c=c*m+u*x,l=l*m+p*x,h=h*m+f*x,d=d*m+g*x,m===1-o){let _=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=_,l*=_,h*=_,d*=_}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,i,s,r){let o=n[i],c=n[i+1],l=n[i+2],h=n[i+3],d=s[r],u=s[r+1],p=s[r+2],f=s[r+3];return e[t]=o*f+h*d+c*p-l*u,e[t+1]=c*f+h*u+l*d-o*p,e[t+2]=l*f+h*p+o*u-c*d,e[t+3]=h*f-o*d-c*u-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,s=e._z,r=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(i/2),d=o(s/2),u=c(n/2),p=c(i/2),f=c(s/2);switch(r){case"XYZ":this._x=u*h*d+l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d-u*p*f;break;case"YXZ":this._x=u*h*d+l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d+u*p*f;break;case"ZXY":this._x=u*h*d-l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d-u*p*f;break;case"ZYX":this._x=u*h*d-l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d+u*p*f;break;case"YZX":this._x=u*h*d+l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d-u*p*f;break;case"XZY":this._x=u*h*d-l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d+u*p*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],r=t[1],o=t[5],c=t[9],l=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-c)*p,this._y=(s-l)*p,this._z=(r-i)*p}else if(n>o&&n>d){let p=2*Math.sqrt(1+n-o-d);this._w=(h-c)/p,this._x=.25*p,this._y=(i+r)/p,this._z=(s+l)/p}else if(o>d){let p=2*Math.sqrt(1+o-n-d);this._w=(s-l)/p,this._x=(i+r)/p,this._y=.25*p,this._z=(c+h)/p}else{let p=2*Math.sqrt(1+d-n-o);this._w=(r-i)/p,this._x=(s+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ee(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,s=e._z,r=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+r*o+i*l-s*c,this._y=i*h+r*c+s*o-n*l,this._z=s*h+r*l+n*c-i*o,this._w=r*h-n*o-i*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,s=this._z,r=this._w,o=r*e._w+n*e._x+i*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=r,this._x=n,this._y=i,this._z=s,this;let c=1-o*o;if(c<=Number.EPSILON){let p=1-t;return this._w=p*r+t*this._w,this._x=p*n+t*this._x,this._y=p*i+t*this._y,this._z=p*s+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,o),d=Math.sin((1-t)*h)/l,u=Math.sin(t*h)/l;return this._w=r*d+this._w*u,this._x=n*d+this._x*u,this._y=i*d+this._y*u,this._z=s*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},A=class a{constructor(e=0,t=0,n=0){a.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(No.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(No.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,r=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,r=e.y,o=e.z,c=e.w,l=2*(r*i-o*n),h=2*(o*t-s*i),d=2*(s*n-r*t);return this.x=t+c*l+r*d-o*h,this.y=n+c*h+o*l-s*d,this.z=i+c*d+s*h-r*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ee(this.x,e.x,t.x),this.y=ee(this.y,e.y,t.y),this.z=ee(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ee(this.x,e,t),this.y=ee(this.y,e,t),this.z=ee(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,s=e.z,r=t.x,o=t.y,c=t.z;return this.x=i*c-s*o,this.y=s*r-n*c,this.z=n*o-i*r,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return br.copy(this).projectOnVector(e),this.sub(br)}reflect(e){return this.sub(br.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ee(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},br=new A,No=new we,We=class{constructor(e=new A(1/0,1/0,1/0),t=new A(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ke.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ke.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ke.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,Ke):Ke.fromBufferAttribute(s,r),Ke.applyMatrix4(e.matrixWorld),this.expandByPoint(Ke);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),as.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),as.copy(n.boundingBox)),as.applyMatrix4(e.matrixWorld),this.union(as)}let i=e.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ke),Ke.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(li),os.subVectors(this.max,li),Cn.subVectors(e.a,li),In.subVectors(e.b,li),Pn.subVectors(e.c,li),It.subVectors(In,Cn),Pt.subVectors(Pn,In),Qt.subVectors(Cn,Pn);let t=[0,-It.z,It.y,0,-Pt.z,Pt.y,0,-Qt.z,Qt.y,It.z,0,-It.x,Pt.z,0,-Pt.x,Qt.z,0,-Qt.x,-It.y,It.x,0,-Pt.y,Pt.x,0,-Qt.y,Qt.x,0];return!yr(t,Cn,In,Pn,os)||(t=[1,0,0,0,1,0,0,0,1],!yr(t,Cn,In,Pn,os))?!1:(cs.crossVectors(It,Pt),t=[cs.x,cs.y,cs.z],yr(t,Cn,In,Pn,os))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ke).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ke).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(lt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),lt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),lt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),lt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),lt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),lt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),lt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),lt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(lt),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},lt=[new A,new A,new A,new A,new A,new A,new A,new A],Ke=new A,as=new We,Cn=new A,In=new A,Pn=new A,It=new A,Pt=new A,Qt=new A,li=new A,os=new A,cs=new A,Zt=new A;function yr(a,e,t,n,i){for(let s=0,r=a.length-3;s<=r;s+=3){Zt.fromArray(a,s);let o=i.x*Math.abs(Zt.x)+i.y*Math.abs(Zt.y)+i.z*Math.abs(Zt.z),c=e.dot(Zt),l=t.dot(Zt),h=n.dot(Zt);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var Zl=new We,hi=new A,xr=new A,De=class{constructor(e=new A,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Zl.setFromPoints(e).getCenter(n);let i=0;for(let s=0,r=e.length;s<r;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;hi.subVectors(e,this.center);let t=hi.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(hi,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(xr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(hi.copy(e.center).add(xr)),this.expandByPoint(hi.copy(e.center).sub(xr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},ht=new A,vr=new A,ls=new A,kt=new A,_r=new A,hs=new A,Mr=new A,ln=class{constructor(e=new A,t=new A(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ht)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ht.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ht.copy(this.origin).addScaledVector(this.direction,t),ht.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){vr.copy(e).add(t).multiplyScalar(.5),ls.copy(t).sub(e).normalize(),kt.copy(this.origin).sub(vr);let s=e.distanceTo(t)*.5,r=-this.direction.dot(ls),o=kt.dot(this.direction),c=-kt.dot(ls),l=kt.lengthSq(),h=Math.abs(1-r*r),d,u,p,f;if(h>0)if(d=r*c-o,u=r*o-c,f=s*h,d>=0)if(u>=-f)if(u<=f){let g=1/h;d*=g,u*=g,p=d*(d+r*u+2*o)+u*(r*d+u+2*c)+l}else u=s,d=Math.max(0,-(r*u+o)),p=-d*d+u*(u+2*c)+l;else u=-s,d=Math.max(0,-(r*u+o)),p=-d*d+u*(u+2*c)+l;else u<=-f?(d=Math.max(0,-(-r*s+o)),u=d>0?-s:Math.min(Math.max(-s,-c),s),p=-d*d+u*(u+2*c)+l):u<=f?(d=0,u=Math.min(Math.max(-s,-c),s),p=u*(u+2*c)+l):(d=Math.max(0,-(r*s+o)),u=d>0?s:Math.min(Math.max(-s,-c),s),p=-d*d+u*(u+2*c)+l);else u=r>0?-s:s,d=Math.max(0,-(r*u+o)),p=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(vr).addScaledVector(ls,u),p}intersectSphere(e,t){ht.subVectors(e.center,this.origin);let n=ht.dot(this.direction),i=ht.dot(ht)-n*n,s=e.radius*e.radius;if(i>s)return null;let r=Math.sqrt(s-i),o=n-r,c=n+r;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,r,o,c,l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(e.min.x-u.x)*l,i=(e.max.x-u.x)*l):(n=(e.max.x-u.x)*l,i=(e.min.x-u.x)*l),h>=0?(s=(e.min.y-u.y)*h,r=(e.max.y-u.y)*h):(s=(e.max.y-u.y)*h,r=(e.min.y-u.y)*h),n>r||s>i||((s>n||isNaN(n))&&(n=s),(r<i||isNaN(i))&&(i=r),d>=0?(o=(e.min.z-u.z)*d,c=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,c=(e.min.z-u.z)*d),n>c||o>i)||((o>n||n!==n)&&(n=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,ht)!==null}intersectTriangle(e,t,n,i,s){_r.subVectors(t,e),hs.subVectors(n,e),Mr.crossVectors(_r,hs);let r=this.direction.dot(Mr),o;if(r>0){if(i)return null;o=1}else if(r<0)o=-1,r=-r;else return null;kt.subVectors(this.origin,e);let c=o*this.direction.dot(hs.crossVectors(kt,hs));if(c<0)return null;let l=o*this.direction.dot(_r.cross(kt));if(l<0||c+l>r)return null;let h=-o*kt.dot(Mr);return h<0?null:this.at(h/r,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},j=class a{constructor(e,t,n,i,s,r,o,c,l,h,d,u,p,f,g,m){a.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,r,o,c,l,h,d,u,p,f,g,m)}set(e,t,n,i,s,r,o,c,l,h,d,u,p,f,g,m){let b=this.elements;return b[0]=e,b[4]=t,b[8]=n,b[12]=i,b[1]=s,b[5]=r,b[9]=o,b[13]=c,b[2]=l,b[6]=h,b[10]=d,b[14]=u,b[3]=p,b[7]=f,b[11]=g,b[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new a().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/kn.setFromMatrixColumn(e,0).length(),s=1/kn.setFromMatrixColumn(e,1).length(),r=1/kn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,r=Math.cos(n),o=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(s),d=Math.sin(s);if(e.order==="XYZ"){let u=r*h,p=r*d,f=o*h,g=o*d;t[0]=c*h,t[4]=-c*d,t[8]=l,t[1]=p+f*l,t[5]=u-g*l,t[9]=-o*c,t[2]=g-u*l,t[6]=f+p*l,t[10]=r*c}else if(e.order==="YXZ"){let u=c*h,p=c*d,f=l*h,g=l*d;t[0]=u+g*o,t[4]=f*o-p,t[8]=r*l,t[1]=r*d,t[5]=r*h,t[9]=-o,t[2]=p*o-f,t[6]=g+u*o,t[10]=r*c}else if(e.order==="ZXY"){let u=c*h,p=c*d,f=l*h,g=l*d;t[0]=u-g*o,t[4]=-r*d,t[8]=f+p*o,t[1]=p+f*o,t[5]=r*h,t[9]=g-u*o,t[2]=-r*l,t[6]=o,t[10]=r*c}else if(e.order==="ZYX"){let u=r*h,p=r*d,f=o*h,g=o*d;t[0]=c*h,t[4]=f*l-p,t[8]=u*l+g,t[1]=c*d,t[5]=g*l+u,t[9]=p*l-f,t[2]=-l,t[6]=o*c,t[10]=r*c}else if(e.order==="YZX"){let u=r*c,p=r*l,f=o*c,g=o*l;t[0]=c*h,t[4]=g-u*d,t[8]=f*d+p,t[1]=d,t[5]=r*h,t[9]=-o*h,t[2]=-l*h,t[6]=p*d+f,t[10]=u-g*d}else if(e.order==="XZY"){let u=r*c,p=r*l,f=o*c,g=o*l;t[0]=c*h,t[4]=-d,t[8]=l*h,t[1]=u*d+g,t[5]=r*h,t[9]=p*d-f,t[2]=f*d-p,t[6]=o*h,t[10]=g*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose($l,e,eh)}lookAt(e,t,n){let i=this.elements;return Ge.subVectors(e,t),Ge.lengthSq()===0&&(Ge.z=1),Ge.normalize(),Lt.crossVectors(n,Ge),Lt.lengthSq()===0&&(Math.abs(n.z)===1?Ge.x+=1e-4:Ge.z+=1e-4,Ge.normalize(),Lt.crossVectors(n,Ge)),Lt.normalize(),ds.crossVectors(Ge,Lt),i[0]=Lt.x,i[4]=ds.x,i[8]=Ge.x,i[1]=Lt.y,i[5]=ds.y,i[9]=Ge.y,i[2]=Lt.z,i[6]=ds.z,i[10]=Ge.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],o=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],p=n[13],f=n[2],g=n[6],m=n[10],b=n[14],y=n[3],v=n[7],x=n[11],_=n[15],M=i[0],S=i[4],C=i[8],w=i[12],I=i[1],R=i[5],k=i[9],P=i[13],D=i[2],B=i[6],W=i[10],N=i[14],X=i[3],V=i[7],Y=i[11],U=i[15];return s[0]=r*M+o*I+c*D+l*X,s[4]=r*S+o*R+c*B+l*V,s[8]=r*C+o*k+c*W+l*Y,s[12]=r*w+o*P+c*N+l*U,s[1]=h*M+d*I+u*D+p*X,s[5]=h*S+d*R+u*B+p*V,s[9]=h*C+d*k+u*W+p*Y,s[13]=h*w+d*P+u*N+p*U,s[2]=f*M+g*I+m*D+b*X,s[6]=f*S+g*R+m*B+b*V,s[10]=f*C+g*k+m*W+b*Y,s[14]=f*w+g*P+m*N+b*U,s[3]=y*M+v*I+x*D+_*X,s[7]=y*S+v*R+x*B+_*V,s[11]=y*C+v*k+x*W+_*Y,s[15]=y*w+v*P+x*N+_*U,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],r=e[1],o=e[5],c=e[9],l=e[13],h=e[2],d=e[6],u=e[10],p=e[14],f=e[3],g=e[7],m=e[11],b=e[15];return f*(+s*c*d-i*l*d-s*o*u+n*l*u+i*o*p-n*c*p)+g*(+t*c*p-t*l*u+s*r*u-i*r*p+i*l*h-s*c*h)+m*(+t*l*d-t*o*p-s*r*d+n*r*p+s*o*h-n*l*h)+b*(-i*o*h-t*c*d+t*o*u+i*r*d-n*r*u+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=e[9],u=e[10],p=e[11],f=e[12],g=e[13],m=e[14],b=e[15],y=d*m*l-g*u*l+g*c*p-o*m*p-d*c*b+o*u*b,v=f*u*l-h*m*l-f*c*p+r*m*p+h*c*b-r*u*b,x=h*g*l-f*d*l+f*o*p-r*g*p-h*o*b+r*d*b,_=f*d*c-h*g*c-f*o*u+r*g*u+h*o*m-r*d*m,M=t*y+n*v+i*x+s*_;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/M;return e[0]=y*S,e[1]=(g*u*s-d*m*s-g*i*p+n*m*p+d*i*b-n*u*b)*S,e[2]=(o*m*s-g*c*s+g*i*l-n*m*l-o*i*b+n*c*b)*S,e[3]=(d*c*s-o*u*s-d*i*l+n*u*l+o*i*p-n*c*p)*S,e[4]=v*S,e[5]=(h*m*s-f*u*s+f*i*p-t*m*p-h*i*b+t*u*b)*S,e[6]=(f*c*s-r*m*s-f*i*l+t*m*l+r*i*b-t*c*b)*S,e[7]=(r*u*s-h*c*s+h*i*l-t*u*l-r*i*p+t*c*p)*S,e[8]=x*S,e[9]=(f*d*s-h*g*s-f*n*p+t*g*p+h*n*b-t*d*b)*S,e[10]=(r*g*s-f*o*s+f*n*l-t*g*l-r*n*b+t*o*b)*S,e[11]=(h*o*s-r*d*s-h*n*l+t*d*l+r*n*p-t*o*p)*S,e[12]=_*S,e[13]=(h*g*i-f*d*i+f*n*u-t*g*u-h*n*m+t*d*m)*S,e[14]=(f*o*i-r*g*i-f*n*c+t*g*c+r*n*m-t*o*m)*S,e[15]=(r*d*i-h*o*i+h*n*c-t*d*c-r*n*u+t*o*u)*S,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,r=e.x,o=e.y,c=e.z,l=s*r,h=s*o;return this.set(l*r+n,l*o-i*c,l*c+i*o,0,l*o+i*c,h*o+n,h*c-i*r,0,l*c-i*o,h*c+i*r,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,r){return this.set(1,n,s,0,e,1,r,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,r=t._y,o=t._z,c=t._w,l=s+s,h=r+r,d=o+o,u=s*l,p=s*h,f=s*d,g=r*h,m=r*d,b=o*d,y=c*l,v=c*h,x=c*d,_=n.x,M=n.y,S=n.z;return i[0]=(1-(g+b))*_,i[1]=(p+x)*_,i[2]=(f-v)*_,i[3]=0,i[4]=(p-x)*M,i[5]=(1-(u+b))*M,i[6]=(m+y)*M,i[7]=0,i[8]=(f+v)*S,i[9]=(m-y)*S,i[10]=(1-(u+g))*S,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,s=kn.set(i[0],i[1],i[2]).length(),r=kn.set(i[4],i[5],i[6]).length(),o=kn.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],Ye.copy(this);let l=1/s,h=1/r,d=1/o;return Ye.elements[0]*=l,Ye.elements[1]*=l,Ye.elements[2]*=l,Ye.elements[4]*=h,Ye.elements[5]*=h,Ye.elements[6]*=h,Ye.elements[8]*=d,Ye.elements[9]*=d,Ye.elements[10]*=d,t.setFromRotationMatrix(Ye),n.x=s,n.y=r,n.z=o,this}makePerspective(e,t,n,i,s,r,o=Ft){let c=this.elements,l=2*s/(t-e),h=2*s/(n-i),d=(t+e)/(t-e),u=(n+i)/(n-i),p,f;if(o===Ft)p=-(r+s)/(r-s),f=-2*r*s/(r-s);else if(o===Ls)p=-r/(r-s),f=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=f,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,s,r,o=Ft){let c=this.elements,l=1/(t-e),h=1/(n-i),d=1/(r-s),u=(t+e)*l,p=(n+i)*h,f,g;if(o===Ft)f=(r+s)*d,g=-2*d;else if(o===Ls)f=s*d,g=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=g,c[14]=-f,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},kn=new A,Ye=new j,$l=new A(0,0,0),eh=new A(1,1,1),Lt=new A,ds=new A,Ge=new A,Uo=new j,Do=new we,hn=class a{constructor(e=0,t=0,n=0,i=a.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],r=i[4],o=i[8],c=i[1],l=i[5],h=i[9],d=i[2],u=i[6],p=i[10];switch(t){case"XYZ":this._y=Math.asin(ee(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ee(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(ee(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-ee(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(ee(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-ee(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Uo.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Uo,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Do.setFromEuler(this),this.setFromQuaternion(Do,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};hn.DEFAULT_ORDER="XYZ";var Fs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},th=0,Fo=new A,Ln=new we,dt=new j,us=new A,di=new A,nh=new A,ih=new we,Bo=new A(1,0,0),Oo=new A(0,1,0),zo=new A(0,0,1),Go={type:"added"},sh={type:"removed"},Nn={type:"childadded",child:null},Sr={type:"childremoved",child:null},ge=class a extends Bt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:th++}),this.uuid=Ze(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=a.DEFAULT_UP.clone();let e=new A,t=new hn,n=new we,i=new A(1,1,1);function s(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new j},normalMatrix:{value:new Q}}),this.matrix=new j,this.matrixWorld=new j,this.matrixAutoUpdate=a.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=a.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Fs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ln.setFromAxisAngle(e,t),this.quaternion.multiply(Ln),this}rotateOnWorldAxis(e,t){return Ln.setFromAxisAngle(e,t),this.quaternion.premultiply(Ln),this}rotateX(e){return this.rotateOnAxis(Bo,e)}rotateY(e){return this.rotateOnAxis(Oo,e)}rotateZ(e){return this.rotateOnAxis(zo,e)}translateOnAxis(e,t){return Fo.copy(e).applyQuaternion(this.quaternion),this.position.add(Fo.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Bo,e)}translateY(e){return this.translateOnAxis(Oo,e)}translateZ(e){return this.translateOnAxis(zo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(dt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?us.copy(e):us.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),di.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?dt.lookAt(di,us,this.up):dt.lookAt(us,di,this.up),this.quaternion.setFromRotationMatrix(dt),i&&(dt.extractRotation(i.matrixWorld),Ln.setFromRotationMatrix(dt),this.quaternion.premultiply(Ln.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Go),Nn.child=e,this.dispatchEvent(Nn),Nn.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(sh),Sr.child=e,this.dispatchEvent(Sr),Sr.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),dt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),dt.multiply(e.parent.matrixWorld)),e.applyMatrix4(dt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Go),Nn.child=e,this.dispatchEvent(Nn),Nn.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(di,e,nh),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(di,ih,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?{min:o.boundingBox.min.toArray(),max:o.boundingBox.max.toArray()}:void 0,boundingSphere:o.boundingSphere?{radius:o.boundingSphere.radius,center:o.boundingSphere.center.toArray()}:void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:this.boundingSphere.center.toArray(),radius:this.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:this.boundingBox.min.toArray(),max:this.boundingBox.max.toArray()}));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let d=c[l];s(e.shapes,d)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(e.materials,this.material[c]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];i.animations.push(s(e.animations,c))}}if(t){let o=r(e.geometries),c=r(e.materials),l=r(e.textures),h=r(e.images),d=r(e.shapes),u=r(e.skeletons),p=r(e.animations),f=r(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),f.length>0&&(n.nodes=f)}return n.object=i,n;function r(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};ge.DEFAULT_UP=new A(0,1,0);ge.DEFAULT_MATRIX_AUTO_UPDATE=!0;ge.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Je=new A,ut=new A,wr=new A,ft=new A,Un=new A,Dn=new A,Vo=new A,Ar=new A,Er=new A,Tr=new A,Rr=new Ce,Cr=new Ce,Ir=new Ce,Dt=class a{constructor(e=new A,t=new A,n=new A){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Je.subVectors(e,t),i.cross(Je);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){Je.subVectors(i,t),ut.subVectors(n,t),wr.subVectors(e,t);let r=Je.dot(Je),o=Je.dot(ut),c=Je.dot(wr),l=ut.dot(ut),h=ut.dot(wr),d=r*l-o*o;if(d===0)return s.set(0,0,0),null;let u=1/d,p=(l*c-o*h)*u,f=(r*h-o*c)*u;return s.set(1-p-f,f,p)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,ft)===null?!1:ft.x>=0&&ft.y>=0&&ft.x+ft.y<=1}static getInterpolation(e,t,n,i,s,r,o,c){return this.getBarycoord(e,t,n,i,ft)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,ft.x),c.addScaledVector(r,ft.y),c.addScaledVector(o,ft.z),c)}static getInterpolatedAttribute(e,t,n,i,s,r){return Rr.setScalar(0),Cr.setScalar(0),Ir.setScalar(0),Rr.fromBufferAttribute(e,t),Cr.fromBufferAttribute(e,n),Ir.fromBufferAttribute(e,i),r.setScalar(0),r.addScaledVector(Rr,s.x),r.addScaledVector(Cr,s.y),r.addScaledVector(Ir,s.z),r}static isFrontFacing(e,t,n,i){return Je.subVectors(n,t),ut.subVectors(e,t),Je.cross(ut).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Je.subVectors(this.c,this.b),ut.subVectors(this.a,this.b),Je.cross(ut).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return a.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return a.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return a.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return a.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return a.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,s=this.c,r,o;Un.subVectors(i,n),Dn.subVectors(s,n),Ar.subVectors(e,n);let c=Un.dot(Ar),l=Dn.dot(Ar);if(c<=0&&l<=0)return t.copy(n);Er.subVectors(e,i);let h=Un.dot(Er),d=Dn.dot(Er);if(h>=0&&d<=h)return t.copy(i);let u=c*d-h*l;if(u<=0&&c>=0&&h<=0)return r=c/(c-h),t.copy(n).addScaledVector(Un,r);Tr.subVectors(e,s);let p=Un.dot(Tr),f=Dn.dot(Tr);if(f>=0&&p<=f)return t.copy(s);let g=p*l-c*f;if(g<=0&&l>=0&&f<=0)return o=l/(l-f),t.copy(n).addScaledVector(Dn,o);let m=h*f-p*d;if(m<=0&&d-h>=0&&p-f>=0)return Vo.subVectors(s,i),o=(d-h)/(d-h+(p-f)),t.copy(i).addScaledVector(Vo,o);let b=1/(m+g+u);return r=g*b,o=u*b,t.copy(n).addScaledVector(Un,r).addScaledVector(Dn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Mc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Nt={h:0,s:0,l:0},fs={h:0,s:0,l:0};function Pr(a,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?a+(e-a)*6*t:t<1/2?e:t<2/3?a+(e-a)*6*(2/3-t):a}var $=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=xe){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ke.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=ke.workingColorSpace){return this.r=e,this.g=t,this.b=n,ke.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=ke.workingColorSpace){if(e=ga(e,1),t=ee(t,0,1),n=ee(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,r=2*n-s;this.r=Pr(r,s,e+1/3),this.g=Pr(r,s,e),this.b=Pr(r,s,e-1/3)}return ke.toWorkingColorSpace(this,i),this}setStyle(e,t=xe){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,r=i[1],o=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=xe){let n=Mc[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=bt(e.r),this.g=bt(e.g),this.b=bt(e.b),this}copyLinearToSRGB(e){return this.r=On(e.r),this.g=On(e.g),this.b=On(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=xe){return ke.fromWorkingColorSpace(Re.copy(this),e),Math.round(ee(Re.r*255,0,255))*65536+Math.round(ee(Re.g*255,0,255))*256+Math.round(ee(Re.b*255,0,255))}getHexString(e=xe){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ke.workingColorSpace){ke.fromWorkingColorSpace(Re.copy(this),t);let n=Re.r,i=Re.g,s=Re.b,r=Math.max(n,i,s),o=Math.min(n,i,s),c,l,h=(o+r)/2;if(o===r)c=0,l=0;else{let d=r-o;switch(l=h<=.5?d/(r+o):d/(2-r-o),r){case n:c=(i-s)/d+(i<s?6:0);break;case i:c=(s-n)/d+2;break;case s:c=(n-i)/d+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=ke.workingColorSpace){return ke.fromWorkingColorSpace(Re.copy(this),t),e.r=Re.r,e.g=Re.g,e.b=Re.b,e}getStyle(e=xe){ke.fromWorkingColorSpace(Re.copy(this),e);let t=Re.r,n=Re.g,i=Re.b;return e!==xe?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Nt),this.setHSL(Nt.h+e,Nt.s+t,Nt.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Nt),e.getHSL(fs);let n=yi(Nt.h,fs.h,t),i=yi(Nt.s,fs.s,t),s=yi(Nt.l,fs.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Re=new $;$.NAMES=Mc;var rh=0,et=class extends Bt{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:rh++}),this.uuid=Ze(),this.name="",this.type="Material",this.blending=zr,this.side=zn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vr,this.blendDst=Hr,this.blendEquation=Gr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $(0,0,0),this.blendAlpha=0,this.depthFunc=xi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Xr,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=tn,this.stencilZFail=tn,this.stencilZPass=tn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==zr&&(n.blending=this.blending),this.side!==zn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Vr&&(n.blendSrc=this.blendSrc),this.blendDst!==Hr&&(n.blendDst=this.blendDst),this.blendEquation!==Gr&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==xi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Xr&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==tn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==tn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==tn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let r=[];for(let o in s){let c=s[o];delete c.metadata,r.push(c)}return r}if(t){let s=i(e.textures),r=i(e.images);s.length>0&&(n.textures=s),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},nt=class extends et{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.combine=fc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var ye=new A,ps=new ae,ah=0,Ie=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ah++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=ks,this.updateRanges=[],this.gpuType=Ys,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ps.fromBufferAttribute(this,t),ps.applyMatrix3(e),this.setXY(t,ps.x,ps.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ye.fromBufferAttribute(this,t),ye.applyMatrix3(e),this.setXYZ(t,ye.x,ye.y,ye.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ye.fromBufferAttribute(this,t),ye.applyMatrix4(e),this.setXYZ(t,ye.x,ye.y,ye.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ye.fromBufferAttribute(this,t),ye.applyNormalMatrix(e),this.setXYZ(t,ye.x,ye.y,ye.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ye.fromBufferAttribute(this,t),ye.transformDirection(e),this.setXYZ(t,ye.x,ye.y,ye.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Qe(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=re(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Qe(t,this.array)),t}setX(e,t){return this.normalized&&(t=re(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Qe(t,this.array)),t}setY(e,t){return this.normalized&&(t=re(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Qe(t,this.array)),t}setZ(e,t){return this.normalized&&(t=re(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Qe(t,this.array)),t}setW(e,t){return this.normalized&&(t=re(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=re(t,this.array),n=re(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=re(t,this.array),n=re(n,this.array),i=re(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=re(t,this.array),n=re(n,this.array),i=re(i,this.array),s=re(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==ks&&(e.usage=this.usage),e}};var Bs=class extends Ie{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Os=class extends Ie{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var dn=class extends Ie{constructor(e,t,n){super(new Float32Array(e),t,n)}},oh=0,je=new j,kr=new ge,Fn=new A,Ve=new We,ui=new We,ve=new A,yt=class a extends Bt{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:oh++}),this.uuid=Ze(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(_c(e)?Os:Bs)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new Q().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return je.makeRotationFromQuaternion(e),this.applyMatrix4(je),this}rotateX(e){return je.makeRotationX(e),this.applyMatrix4(je),this}rotateY(e){return je.makeRotationY(e),this.applyMatrix4(je),this}rotateZ(e){return je.makeRotationZ(e),this.applyMatrix4(je),this}translate(e,t,n){return je.makeTranslation(e,t,n),this.applyMatrix4(je),this}scale(e,t,n){return je.makeScale(e,t,n),this.applyMatrix4(je),this}lookAt(e){return kr.lookAt(e),kr.updateMatrix(),this.applyMatrix4(kr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Fn).negate(),this.translate(Fn.x,Fn.y,Fn.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,s=e.length;i<s;i++){let r=e[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new dn(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new We);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new A(-1/0,-1/0,-1/0),new A(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let s=t[n];Ve.setFromBufferAttribute(s),this.morphTargetsRelative?(ve.addVectors(this.boundingBox.min,Ve.min),this.boundingBox.expandByPoint(ve),ve.addVectors(this.boundingBox.max,Ve.max),this.boundingBox.expandByPoint(ve)):(this.boundingBox.expandByPoint(Ve.min),this.boundingBox.expandByPoint(Ve.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new De);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new A,1/0);return}if(e){let n=this.boundingSphere.center;if(Ve.setFromBufferAttribute(e),t)for(let s=0,r=t.length;s<r;s++){let o=t[s];ui.setFromBufferAttribute(o),this.morphTargetsRelative?(ve.addVectors(Ve.min,ui.min),Ve.expandByPoint(ve),ve.addVectors(Ve.max,ui.max),Ve.expandByPoint(ve)):(Ve.expandByPoint(ui.min),Ve.expandByPoint(ui.max))}Ve.getCenter(n);let i=0;for(let s=0,r=e.count;s<r;s++)ve.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(ve));if(t)for(let s=0,r=t.length;s<r;s++){let o=t[s],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)ve.fromBufferAttribute(o,l),c&&(Fn.fromBufferAttribute(e,l),ve.add(Fn)),i=Math.max(i,n.distanceToSquared(ve))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ie(new Float32Array(4*n.count),4));let r=this.getAttribute("tangent"),o=[],c=[];for(let C=0;C<n.count;C++)o[C]=new A,c[C]=new A;let l=new A,h=new A,d=new A,u=new ae,p=new ae,f=new ae,g=new A,m=new A;function b(C,w,I){l.fromBufferAttribute(n,C),h.fromBufferAttribute(n,w),d.fromBufferAttribute(n,I),u.fromBufferAttribute(s,C),p.fromBufferAttribute(s,w),f.fromBufferAttribute(s,I),h.sub(l),d.sub(l),p.sub(u),f.sub(u);let R=1/(p.x*f.y-f.x*p.y);isFinite(R)&&(g.copy(h).multiplyScalar(f.y).addScaledVector(d,-p.y).multiplyScalar(R),m.copy(d).multiplyScalar(p.x).addScaledVector(h,-f.x).multiplyScalar(R),o[C].add(g),o[w].add(g),o[I].add(g),c[C].add(m),c[w].add(m),c[I].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let C=0,w=y.length;C<w;++C){let I=y[C],R=I.start,k=I.count;for(let P=R,D=R+k;P<D;P+=3)b(e.getX(P+0),e.getX(P+1),e.getX(P+2))}let v=new A,x=new A,_=new A,M=new A;function S(C){_.fromBufferAttribute(i,C),M.copy(_);let w=o[C];v.copy(w),v.sub(_.multiplyScalar(_.dot(w))).normalize(),x.crossVectors(M,w);let R=x.dot(c[C])<0?-1:1;r.setXYZW(C,v.x,v.y,v.z,R)}for(let C=0,w=y.length;C<w;++C){let I=y[C],R=I.start,k=I.count;for(let P=R,D=R+k;P<D;P+=3)S(e.getX(P+0)),S(e.getX(P+1)),S(e.getX(P+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ie(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);let i=new A,s=new A,r=new A,o=new A,c=new A,l=new A,h=new A,d=new A;if(e)for(let u=0,p=e.count;u<p;u+=3){let f=e.getX(u+0),g=e.getX(u+1),m=e.getX(u+2);i.fromBufferAttribute(t,f),s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,m),h.subVectors(r,s),d.subVectors(i,s),h.cross(d),o.fromBufferAttribute(n,f),c.fromBufferAttribute(n,g),l.fromBufferAttribute(n,m),o.add(h),c.add(h),l.add(h),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(g,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,p=t.count;u<p;u+=3)i.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),r.fromBufferAttribute(t,u+2),h.subVectors(r,s),d.subVectors(i,s),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)ve.fromBufferAttribute(e,t),ve.normalize(),e.setXYZ(t,ve.x,ve.y,ve.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,d=o.normalized,u=new l.constructor(c.length*h),p=0,f=0;for(let g=0,m=c.length;g<m;g++){o.isInterleavedBufferAttribute?p=c[g]*o.data.stride+o.offset:p=c[g]*h;for(let b=0;b<h;b++)u[f++]=l[p++]}return new Ie(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new a,n=this.index.array,i=this.attributes;for(let o in i){let c=i[o],l=e(c,n);t.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let c=[],l=s[o];for(let h=0,d=l.length;h<d;h++){let u=l[h],p=e(u,n);c.push(p)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,c=r.length;o<c;o++){let l=r[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let i={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){let p=l[d];h.push(p.toJSON(e.data))}h.length>0&&(i[c]=h,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let l in i){let h=i[l];this.setAttribute(l,h.clone(t))}let s=e.morphAttributes;for(let l in s){let h=[],d=s[l];for(let u=0,p=d.length;u<p;u++)h.push(d[u].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let r=e.groups;for(let l=0,h=r.length;l<h;l++){let d=r[l];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ho=new j,$t=new ln,ms=new De,Wo=new A,gs=new A,bs=new A,ys=new A,Lr=new A,xs=new A,jo=new A,vs=new A,Ot=class extends ge{constructor(e=new yt,t=new nt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,r=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let o=this.morphTargetInfluences;if(s&&o){xs.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let h=o[c],d=s[c];h!==0&&(Lr.fromBufferAttribute(d,e),r?xs.addScaledVector(Lr,h):xs.addScaledVector(Lr.sub(t),h))}t.add(xs)}return t}raycast(e,t){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ms.copy(n.boundingSphere),ms.applyMatrix4(s),$t.copy(e.ray).recast(e.near),!(ms.containsPoint($t.origin)===!1&&($t.intersectSphere(ms,Wo)===null||$t.origin.distanceToSquared(Wo)>(e.far-e.near)**2))&&(Ho.copy(s).invert(),$t.copy(e.ray).applyMatrix4(Ho),!(n.boundingBox!==null&&$t.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,$t)))}_computeIntersections(e,t,n){let i,s=this.geometry,r=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,d=s.attributes.normal,u=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(r))for(let f=0,g=u.length;f<g;f++){let m=u[f],b=r[m.materialIndex],y=Math.max(m.start,p.start),v=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let x=y,_=v;x<_;x+=3){let M=o.getX(x),S=o.getX(x+1),C=o.getX(x+2);i=_s(this,b,e,n,l,h,d,M,S,C),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let f=Math.max(0,p.start),g=Math.min(o.count,p.start+p.count);for(let m=f,b=g;m<b;m+=3){let y=o.getX(m),v=o.getX(m+1),x=o.getX(m+2);i=_s(this,r,e,n,l,h,d,y,v,x),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(r))for(let f=0,g=u.length;f<g;f++){let m=u[f],b=r[m.materialIndex],y=Math.max(m.start,p.start),v=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let x=y,_=v;x<_;x+=3){let M=x,S=x+1,C=x+2;i=_s(this,b,e,n,l,h,d,M,S,C),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let f=Math.max(0,p.start),g=Math.min(c.count,p.start+p.count);for(let m=f,b=g;m<b;m+=3){let y=m,v=m+1,x=m+2;i=_s(this,r,e,n,l,h,d,y,v,x),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}};function ch(a,e,t,n,i,s,r,o){let c;if(e.side===uc?c=n.intersectTriangle(r,s,i,!0,o):c=n.intersectTriangle(i,s,r,e.side===zn,o),c===null)return null;vs.copy(o),vs.applyMatrix4(a.matrixWorld);let l=t.ray.origin.distanceTo(vs);return l<t.near||l>t.far?null:{distance:l,point:vs.clone(),object:a}}function _s(a,e,t,n,i,s,r,o,c,l){a.getVertexPosition(o,gs),a.getVertexPosition(c,bs),a.getVertexPosition(l,ys);let h=ch(a,e,t,n,gs,bs,ys,jo);if(h){let d=new A;Dt.getBarycoord(jo,gs,bs,ys,d),i&&(h.uv=Dt.getInterpolatedAttribute(i,o,c,l,d,new ae)),s&&(h.uv1=Dt.getInterpolatedAttribute(s,o,c,l,d,new ae)),r&&(h.normal=Dt.getInterpolatedAttribute(r,o,c,l,d,new A),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:c,c:l,normal:new A,materialIndex:0};Dt.getNormal(gs,bs,ys,u.normal),h.face=u,h.barycoord=d}return h}function Sc(a){let e={};for(let t in a){e[t]={};for(let n in a[t]){let i=a[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Le(a){let e={};for(let t=0;t<a.length;t++){let n=Sc(a[t]);for(let i in n)e[i]=n[i]}return e}var Mi=class extends ge{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new j,this.projectionMatrix=new j,this.projectionMatrixInverse=new j,this.coordinateSystem=Ft}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ut=new A,Xo=new ae,qo=new ae,un=class extends Mi{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Vn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(bi*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Vn*2*Math.atan(Math.tan(bi*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ut.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ut.x,Ut.y).multiplyScalar(-e/Ut.z),Ut.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ut.x,Ut.y).multiplyScalar(-e/Ut.z)}getViewSize(e,t){return this.getViewBounds(e,Xo,qo),t.subVectors(qo,Xo)}setViewOffset(e,t,n,i,s,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(bi*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i,r=this.view;if(this.view!==null&&this.view.enabled){let c=r.fullWidth,l=r.fullHeight;s+=r.offsetX*i/c,t-=r.offsetY*n/l,i*=r.width/c,n*=r.height/l}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var fn=class extends ge{constructor(){super(),this.isGroup=!0,this.type="Group"}};var Hn=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=ks,this.updateRanges=[],this.version=0,this.uuid=Ze()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,s=this.stride;i<s;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ze()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ze()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Pe=new A,Wn=class a{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Pe.fromBufferAttribute(this,t),Pe.applyMatrix4(e),this.setXYZ(t,Pe.x,Pe.y,Pe.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Pe.fromBufferAttribute(this,t),Pe.applyNormalMatrix(e),this.setXYZ(t,Pe.x,Pe.y,Pe.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Pe.fromBufferAttribute(this,t),Pe.transformDirection(e),this.setXYZ(t,Pe.x,Pe.y,Pe.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Qe(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=re(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=re(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=re(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=re(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=re(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Qe(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Qe(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Qe(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Qe(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=re(t,this.array),n=re(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=re(t,this.array),n=re(n,this.array),i=re(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=re(t,this.array),n=re(n,this.array),i=re(i,this.array),s=re(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=s,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return new Ie(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new a(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var Ko=new A,Yo=new Ce,Jo=new Ce,lh=new A,Qo=new j,Ms=new A,Nr=new De,Zo=new j,Ur=new ln,Si=class extends Ot{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Wr,this.bindMatrix=new j,this.bindMatrixInverse=new j,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new We),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Ms),this.boundingBox.expandByPoint(Ms)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new De),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Ms),this.boundingSphere.expandByPoint(Ms)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Nr.copy(this.boundingSphere),Nr.applyMatrix4(i),e.ray.intersectsSphere(Nr)!==!1&&(Zo.copy(i).invert(),Ur.copy(e.ray).applyMatrix4(Zo),!(this.boundingBox!==null&&Ur.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Ur)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Ce,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Wr?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===pc?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;Yo.fromBufferAttribute(i.attributes.skinIndex,e),Jo.fromBufferAttribute(i.attributes.skinWeight,e),Ko.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let s=0;s<4;s++){let r=Jo.getComponent(s);if(r!==0){let o=Yo.getComponent(s);Qo.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(lh.copy(Ko).applyMatrix4(Qo),r)}}return t.applyMatrix4(this.bindMatrixInverse)}},jn=class extends ge{constructor(){super(),this.isBone=!0,this.type="Bone"}},wi=class extends $e{constructor(e=null,t=1,n=1,i,s,r,o,c,l=Gn,h=Gn,d,u){super(null,r,o,c,l,h,i,s,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},$o=new j,hh=new j,Ai=class a{constructor(e=[],t=[]){this.uuid=Ze(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new j)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new j;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,r=e.length;s<r;s++){let o=e[s]?e[s].matrixWorld:hh;$o.multiplyMatrices(o,t[s]),$o.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new a(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new wi(t,e,e,fa,Ys);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let s=e.bones[n],r=t[s];r===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),r=new jn),this.bones.push(r),this.boneInverses.push(new j().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,s=t.length;i<s;i++){let r=t[i];e.bones.push(r.uuid);let o=n[i];e.boneInverses.push(o.toArray())}return e}},zt=class extends Ie{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Bn=new j,ec=new j,Ss=[],tc=new We,dh=new j,fi=new Ot,pi=new De,Ei=class extends Ot{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new zt(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,dh)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new We),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Bn),tc.copy(e.boundingBox).applyMatrix4(Bn),this.boundingBox.union(tc)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new De),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Bn),pi.copy(e.boundingSphere).applyMatrix4(Bn),this.boundingSphere.union(pi)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,r=e*s+1;for(let o=0;o<n.length;o++)n[o]=i[r+o]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(fi.geometry=this.geometry,fi.material=this.material,fi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),pi.copy(this.boundingSphere),pi.applyMatrix4(n),e.ray.intersectsSphere(pi)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,Bn),ec.multiplyMatrices(n,Bn),fi.matrixWorld=ec,fi.raycast(e,Ss);for(let r=0,o=Ss.length;r<o;r++){let c=Ss[r];c.instanceId=s,c.object=this,t.push(c)}Ss.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new zt(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new wi(new Float32Array(i*this.count),i,this.count,mc,Ys));let s=this.morphTexture.source.data.data,r=0;for(let l=0;l<n.length;l++)r+=n[l];let o=this.geometry.morphTargetsRelative?1:1-r,c=i*e;s[c]=o,s.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Dr=new A,uh=new A,fh=new Q,mt=class{constructor(e=new A(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=Dr.subVectors(n,t).cross(uh.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Dr),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||fh.getNormalMatrix(e),i=this.coplanarPoint(Dr).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},en=new De,ws=new A,zs=class{constructor(e=new mt,t=new mt,n=new mt,i=new mt,s=new mt,r=new mt){this.planes=[e,t,n,i,s,r]}set(e,t,n,i,s,r){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(r),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Ft){let n=this.planes,i=e.elements,s=i[0],r=i[1],o=i[2],c=i[3],l=i[4],h=i[5],d=i[6],u=i[7],p=i[8],f=i[9],g=i[10],m=i[11],b=i[12],y=i[13],v=i[14],x=i[15];if(n[0].setComponents(c-s,u-l,m-p,x-b).normalize(),n[1].setComponents(c+s,u+l,m+p,x+b).normalize(),n[2].setComponents(c+r,u+h,m+f,x+y).normalize(),n[3].setComponents(c-r,u-h,m-f,x-y).normalize(),n[4].setComponents(c-o,u-d,m-g,x-v).normalize(),t===Ft)n[5].setComponents(c+o,u+d,m+g,x+v).normalize();else if(t===Ls)n[5].setComponents(o,d,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),en.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),en.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(en)}intersectsSprite(e){return en.center.set(0,0,0),en.radius=.7071067811865476,en.applyMatrix4(e.matrixWorld),this.intersectsSphere(en)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(ws.x=i.normal.x>0?e.max.x:e.min.x,ws.y=i.normal.y>0?e.max.y:e.min.y,ws.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(ws)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Xn=class extends et{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new $(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Gs=new A,Vs=new A,nc=new j,mi=new ln,As=new De,Fr=new A,ic=new A,pn=class extends ge{constructor(e=new yt,t=new Xn){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)Gs.fromBufferAttribute(t,i-1),Vs.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Gs.distanceTo(Vs);e.setAttribute("lineDistance",new dn(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),As.copy(n.boundingSphere),As.applyMatrix4(i),As.radius+=s,e.ray.intersectsSphere(As)===!1)return;nc.copy(i).invert(),mi.copy(e.ray).applyMatrix4(nc);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let p=Math.max(0,r.start),f=Math.min(h.count,r.start+r.count);for(let g=p,m=f-1;g<m;g+=l){let b=h.getX(g),y=h.getX(g+1),v=Es(this,e,mi,c,b,y,g);v&&t.push(v)}if(this.isLineLoop){let g=h.getX(f-1),m=h.getX(p),b=Es(this,e,mi,c,g,m,f-1);b&&t.push(b)}}else{let p=Math.max(0,r.start),f=Math.min(u.count,r.start+r.count);for(let g=p,m=f-1;g<m;g+=l){let b=Es(this,e,mi,c,g,g+1,g);b&&t.push(b)}if(this.isLineLoop){let g=Es(this,e,mi,c,f-1,p,f-1);g&&t.push(g)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Es(a,e,t,n,i,s,r){let o=a.geometry.attributes.position;if(Gs.fromBufferAttribute(o,i),Vs.fromBufferAttribute(o,s),t.distanceSqToSegment(Gs,Vs,Fr,ic)>n)return;Fr.applyMatrix4(a.matrixWorld);let l=e.ray.origin.distanceTo(Fr);if(!(l<e.near||l>e.far))return{distance:l,point:ic.clone().applyMatrix4(a.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:a}}var sc=new A,rc=new A,Ti=class extends pn{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)sc.fromBufferAttribute(t,i),rc.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+sc.distanceTo(rc);e.setAttribute("lineDistance",new dn(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Ri=class extends pn{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},qn=class extends et{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new $(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ac=new j,qr=new ln,Ts=new De,Rs=new A,Ci=class extends ge{constructor(e=new yt,t=new qn){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ts.copy(n.boundingSphere),Ts.applyMatrix4(i),Ts.radius+=s,e.ray.intersectsSphere(Ts)===!1)return;ac.copy(i).invert(),qr.copy(e.ray).applyMatrix4(ac);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,d=n.attributes.position;if(l!==null){let u=Math.max(0,r.start),p=Math.min(l.count,r.start+r.count);for(let f=u,g=p;f<g;f++){let m=l.getX(f);Rs.fromBufferAttribute(d,m),oc(Rs,m,c,i,e,t,this)}}else{let u=Math.max(0,r.start),p=Math.min(d.count,r.start+r.count);for(let f=u,g=p;f<g;f++)Rs.fromBufferAttribute(d,f),oc(Rs,f,c,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function oc(a,e,t,n,i,s,r){let o=qr.distanceSqToPoint(a);if(o<t){let c=new A;qr.closestPointToPoint(a,c),c.applyMatrix4(n);let l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;s.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:r})}}var mn=class extends et{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new $(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vc,this.normalScale=new ae(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Fe=class extends mn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ae(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ee(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new $(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new $(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new $(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};function Cs(a,e){return!a||a.constructor===e?a:typeof e.BYTES_PER_ELEMENT=="number"?new e(a):Array.prototype.slice.call(a)}function ph(a){return ArrayBuffer.isView(a)&&!(a instanceof DataView)}function mh(a){function e(i,s){return a[i]-a[s]}let t=a.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function cc(a,e,t){let n=a.length,i=new a.constructor(n);for(let s=0,r=0;r!==n;++s){let o=t[s]*e;for(let c=0;c!==e;++c)i[r++]=a[o+c]}return i}function wc(a,e,t,n){let i=1,s=a[0];for(;s!==void 0&&s[n]===void 0;)s=a[i++];if(s===void 0)return;let r=s[n];if(r!==void 0)if(Array.isArray(r))do r=s[n],r!==void 0&&(e.push(s.time),t.push(...r)),s=a[i++];while(s!==void 0);else if(r.toArray!==void 0)do r=s[n],r!==void 0&&(e.push(s.time),r.toArray(t,t.length)),s=a[i++];while(s!==void 0);else do r=s[n],r!==void 0&&(e.push(s.time),t.push(r)),s=a[i++];while(s!==void 0)}var xt=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];e:{t:{let r;n:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=t[++n],e<i)break t}r=t.length;break n}if(!(e>=s)){let o=t[1];e<o&&(n=2,s=o);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=s,s=t[--n-1],e>=s)break t}r=n,n=0;break n}break e}for(;n<r;){let o=n+r>>>1;e<t[o]?r=o:n=o+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let r=0;r!==i;++r)t[r]=n[s+r];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Hs=class extends xt{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:sn,endingEnd:sn}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,r=e+1,o=i[s],c=i[r];if(o===void 0)switch(this.getSettings_().endingStart){case rn:s=e,o=2*t-n;break;case _i:s=i.length-2,o=t+i[s]-i[s+1];break;default:s=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case rn:r=e,c=2*n-t;break;case _i:r=1,c=n+i[1]-i[0];break;default:r=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=s*h,this._offsetNext=r*h}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,p=this._weightNext,f=(n-t)/(i-t),g=f*f,m=g*f,b=-u*m+2*u*g-u*f,y=(1+u)*m+(-1.5-2*u)*g+(-.5+u)*f+1,v=(-1-p)*m+(1.5+p)*g+.5*f,x=p*m-p*g;for(let _=0;_!==o;++_)s[_]=b*r[h+_]+y*r[l+_]+v*r[c+_]+x*r[d+_];return s}},Ii=class extends xt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(i-t),d=1-h;for(let u=0;u!==o;++u)s[u]=r[l+u]*d+r[c+u]*h;return s}},Ws=class extends xt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},Be=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Cs(t,this.TimeBufferType),this.values=Cs(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Cs(e.times,Array),values:Cs(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ws(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ii(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Hs(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case on:t=this.InterpolantFactoryMethodDiscrete;break;case cn:t=this.InterpolantFactoryMethodLinear;break;case Is:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return on;case this.InterpolantFactoryMethodLinear:return cn;case this.InterpolantFactoryMethodSmooth:return Is}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,s=0,r=i-1;for(;s!==i&&n[s]<e;)++s;for(;r!==-1&&n[r]>t;)--r;if(++r,s!==0||r!==i){s>=r&&(r=Math.max(r,1),s=r-1);let o=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let r=null;for(let o=0;o!==s;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(r!==null&&r>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,r),e=!1;break}r=c}if(i!==void 0&&ph(i))for(let o=0,c=i.length;o!==c;++o){let l=i[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Is,s=e.length-1,r=1;for(let o=1;o<s;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(i)c=!0;else{let d=o*n,u=d-n,p=d+n;for(let f=0;f!==n;++f){let g=t[d+f];if(g!==t[u+f]||g!==t[p+f]){c=!0;break}}}if(c){if(o!==r){e[r]=e[o];let d=o*n,u=r*n;for(let p=0;p!==n;++p)t[u+p]=t[d+p]}++r}}if(s>0){e[r]=e[s];for(let o=s*n,c=r*n,l=0;l!==n;++l)t[c+l]=t[o+l];++r}return r!==e.length?(this.times=e.slice(0,r),this.values=t.slice(0,r*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};Be.prototype.ValueTypeName="";Be.prototype.TimeBufferType=Float32Array;Be.prototype.ValueBufferType=Float32Array;Be.prototype.DefaultInterpolation=cn;var vt=class extends Be{constructor(e,t,n){super(e,t,n)}};vt.prototype.ValueTypeName="bool";vt.prototype.ValueBufferType=Array;vt.prototype.DefaultInterpolation=on;vt.prototype.InterpolantFactoryMethodLinear=void 0;vt.prototype.InterpolantFactoryMethodSmooth=void 0;var Pi=class extends Be{constructor(e,t,n,i){super(e,t,n,i)}};Pi.prototype.ValueTypeName="color";var it=class extends Be{constructor(e,t,n,i){super(e,t,n,i)}};it.prototype.ValueTypeName="number";var js=class extends xt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=(n-t)/(i-t),l=e*o;for(let h=l+o;l!==h;l+=4)we.slerpFlat(s,0,r,l-o,r,l,c);return s}},st=class extends Be{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new js(this.times,this.values,this.getValueSize(),e)}};st.prototype.ValueTypeName="quaternion";st.prototype.InterpolantFactoryMethodSmooth=void 0;var _t=class extends Be{constructor(e,t,n){super(e,t,n)}};_t.prototype.ValueTypeName="string";_t.prototype.ValueBufferType=Array;_t.prototype.DefaultInterpolation=on;_t.prototype.InterpolantFactoryMethodLinear=void 0;_t.prototype.InterpolantFactoryMethodSmooth=void 0;var rt=class extends Be{constructor(e,t,n,i){super(e,t,n,i)}};rt.prototype.ValueTypeName="vector";var gn=class{constructor(e="",t=-1,n=[],i=Js){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=Ze(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let r=0,o=n.length;r!==o;++r)t.push(bh(n[r]).scale(i));let s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let s=0,r=n.length;s!==r;++s)t.push(Be.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let s=t.length,r=[];for(let o=0;o<s;o++){let c=[],l=[];c.push((o+s-1)%s,o,(o+1)%s),l.push(0,1,0);let h=mh(c);c=cc(c,1,h),l=cc(l,1,h),!i&&c[0]===0&&(c.push(s),l.push(l[0])),r.push(new it(".morphTargetInfluences["+t[o].name+"]",c,l).scale(1/n))}return new this(e,-1,r)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,c=e.length;o<c;o++){let l=e[o],h=l.name.match(s);if(h&&h.length>1){let d=h[1],u=i[d];u||(i[d]=u=[]),u.push(l)}}let r=[];for(let o in i)r.push(this.CreateFromMorphTargetSequence(o,i[o],t,n));return r}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(d,u,p,f,g){if(p.length!==0){let m=[],b=[];wc(p,m,b,f),m.length!==0&&g.push(new d(u,m,b))}},i=[],s=e.name||"default",r=e.fps||30,o=e.blendMode,c=e.length||-1,l=e.hierarchy||[];for(let d=0;d<l.length;d++){let u=l[d].keys;if(!(!u||u.length===0))if(u[0].morphTargets){let p={},f;for(f=0;f<u.length;f++)if(u[f].morphTargets)for(let g=0;g<u[f].morphTargets.length;g++)p[u[f].morphTargets[g]]=-1;for(let g in p){let m=[],b=[];for(let y=0;y!==u[f].morphTargets.length;++y){let v=u[f];m.push(v.time),b.push(v.morphTarget===g?1:0)}i.push(new it(".morphTargetInfluence["+g+"]",m,b))}c=p.length*r}else{let p=".bones["+t[d].name+"]";n(rt,p+".position",u,"pos",i),n(st,p+".quaternion",u,"rot",i),n(rt,p+".scale",u,"scl",i)}}return i.length===0?null:new this(s,c,i,o)}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let s=this.tracks[n];t=Math.max(t,s.times[s.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function gh(a){switch(a.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return it;case"vector":case"vector2":case"vector3":case"vector4":return rt;case"color":return Pi;case"quaternion":return st;case"bool":case"boolean":return vt;case"string":return _t}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+a)}function bh(a){if(a.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=gh(a.type);if(a.times===void 0){let t=[],n=[];wc(a.keys,t,n,"value"),a.times=t,a.values=n}return e.parse!==void 0?e.parse(a):new e(a.name,a.times,a.values,a.interpolation)}var gt={enabled:!1,files:{},add:function(a,e){this.enabled!==!1&&(this.files[a]=e)},get:function(a){if(this.enabled!==!1)return this.files[a]},remove:function(a){delete this.files[a]},clear:function(){this.files={}}},Kn=class{constructor(e,t,n){let i=this,s=!1,r=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){o++,s===!1&&i.onStart!==void 0&&i.onStart(h,r,o),s=!0},this.itemEnd=function(h){r++,i.onProgress!==void 0&&i.onProgress(h,r,o),r===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return l.push(h,d),this},this.removeHandler=function(h){let d=l.indexOf(h);return d!==-1&&l.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=l.length;d<u;d+=2){let p=l[d],f=l[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return f}return null}}},Ac=new Kn,at=class{constructor(e){this.manager=e!==void 0?e:Ac,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};at.DEFAULT_MATERIAL_NAME="__DEFAULT";var pt={},Kr=class extends Error{constructor(e,t){super(e),this.response=t}},Yn=class extends at{constructor(e){super(e),this.mimeType="",this.responseType=""}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=gt.get(e);if(s!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0),s;if(pt[e]!==void 0){pt[e].push({onLoad:t,onProgress:n,onError:i});return}pt[e]=[],pt[e].push({onLoad:t,onProgress:n,onError:i});let r=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,c=this.responseType;fetch(r).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=pt[e],d=l.body.getReader(),u=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),p=u?parseInt(u):0,f=p!==0,g=0,m=new ReadableStream({start(b){y();function y(){d.read().then(({done:v,value:x})=>{if(v)b.close();else{g+=x.byteLength;let _=new ProgressEvent("progress",{lengthComputable:f,loaded:g,total:p});for(let M=0,S=h.length;M<S;M++){let C=h[M];C.onProgress&&C.onProgress(_)}b.enqueue(x),y()}},v=>{b.error(v)})}}});return new Response(m)}else throw new Kr(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return l.json();default:if(o==="")return l.text();{let d=/charset="?([^;"\s]*)"?/i.exec(o),u=d&&d[1]?d[1].toLowerCase():void 0,p=new TextDecoder(u);return l.arrayBuffer().then(f=>p.decode(f))}}}).then(l=>{gt.add(e,l);let h=pt[e];delete pt[e];for(let d=0,u=h.length;d<u;d++){let p=h[d];p.onLoad&&p.onLoad(l)}}).catch(l=>{let h=pt[e];if(h===void 0)throw this.manager.itemError(e),l;delete pt[e];for(let d=0,u=h.length;d<u;d++){let p=h[d];p.onError&&p.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var Xs=class extends at{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,r=gt.get(e);if(r!==void 0)return s.manager.itemStart(e),setTimeout(function(){t&&t(r),s.manager.itemEnd(e)},0),r;let o=Ns("img");function c(){h(),gt.add(e,this),t&&t(this),s.manager.itemEnd(e)}function l(d){h(),i&&i(d),s.manager.itemError(e),s.manager.itemEnd(e)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),s.manager.itemStart(e),o.src=e,o}};var ki=class extends at{constructor(e){super(e)}load(e,t,n,i){let s=new $e,r=new Xs(this.manager);return r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(e,function(o){s.image=o,s.needsUpdate=!0,t!==void 0&&t(s)},n,i),s}},Jn=class extends ge{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new $(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}};var Br=new j,lc=new A,hc=new A,Li=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ae(512,512),this.mapType=ua,this.map=null,this.mapPass=null,this.matrix=new j,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new zs,this._frameExtents=new ae(1,1),this._viewportCount=1,this._viewports=[new Ce(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;lc.setFromMatrixPosition(e.matrixWorld),t.position.copy(lc),hc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(hc),t.updateMatrixWorld(),Br.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Br),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Br)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Yr=class extends Li{constructor(){super(new un(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=Vn*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height,s=e.distance||t.far;(n!==t.fov||i!==t.aspect||s!==t.far)&&(t.fov=n,t.aspect=i,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Ni=class extends Jn{constructor(e,t,n=0,i=Math.PI/3,s=0,r=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(ge.DEFAULT_UP),this.updateMatrix(),this.target=new ge,this.distance=n,this.angle=i,this.penumbra=s,this.decay=r,this.map=null,this.shadow=new Yr}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},dc=new j,gi=new A,Or=new A,Jr=class extends Li{constructor(){super(new un(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ae(4,2),this._viewportCount=6,this._viewports=[new Ce(2,1,1,1),new Ce(0,1,1,1),new Ce(3,1,1,1),new Ce(1,1,1,1),new Ce(3,0,1,1),new Ce(1,0,1,1)],this._cubeDirections=[new A(1,0,0),new A(-1,0,0),new A(0,0,1),new A(0,0,-1),new A(0,1,0),new A(0,-1,0)],this._cubeUps=[new A(0,1,0),new A(0,1,0),new A(0,1,0),new A(0,1,0),new A(0,0,1),new A(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,i=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),gi.setFromMatrixPosition(e.matrixWorld),n.position.copy(gi),Or.copy(n.position),Or.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Or),n.updateMatrixWorld(),i.makeTranslation(-gi.x,-gi.y,-gi.z),dc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(dc)}},Ui=class extends Jn{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Jr}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Qn=class extends Mi{constructor(e=-1,t=1,n=1,i=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-e,r=n+e,o=i+t,c=i-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Qr=class extends Li{constructor(){super(new Qn(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Di=class extends Jn{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ge.DEFAULT_UP),this.updateMatrix(),this.target=new ge,this.shadow=new Qr}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Mt=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Fi=class extends at{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,r=gt.get(e);if(r!==void 0){if(s.manager.itemStart(e),r.then){r.then(l=>{t&&t(l),s.manager.itemEnd(e)}).catch(l=>{i&&i(l)});return}return setTimeout(function(){t&&t(r),s.manager.itemEnd(e)},0),r}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;let c=fetch(e,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(l){return gt.add(e,l),t&&t(l),s.manager.itemEnd(e),l}).catch(function(l){i&&i(l),gt.remove(e),s.manager.itemError(e),s.manager.itemEnd(e)});gt.add(e,c),s.manager.itemStart(e)}};var qs=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let i,s,r;switch(t){case"quaternion":i=this._slerp,s=this._slerpAdditive,r=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,s=this._select,r=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,s=this._lerpAdditive,r=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=s,this._setIdentity=r,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,i=this.valueSize,s=e*i+i,r=this.cumulativeWeight;if(r===0){for(let o=0;o!==i;++o)n[s+o]=n[o];r=t}else{r+=t;let o=t/r;this._mixBufferRegion(n,s,0,o,i)}this.cumulativeWeight=r}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,i,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,i=e*t+t,s=this.cumulativeWeight,r=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){let c=t*this._origIndex;this._mixBufferRegion(n,i,c,1-s,t)}r>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*t,1,t);for(let c=t,l=t+t;c!==l;++c)if(n[c]!==n[c+t]){o.setValue(n,i);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,i=n*this._origIndex;e.getValue(t,i);for(let s=n,r=i;s!==r;++s)t[s]=t[i+s%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,i,s){if(i>=.5)for(let r=0;r!==s;++r)e[t+r]=e[n+r]}_slerp(e,t,n,i){we.slerpFlat(e,t,e,t,e,n,i)}_slerpAdditive(e,t,n,i,s){let r=this._workIndex*s;we.multiplyQuaternionsFlat(e,r,e,t,e,n),we.slerpFlat(e,t,e,t,e,r,i)}_lerp(e,t,n,i,s){let r=1-i;for(let o=0;o!==s;++o){let c=t+o;e[c]=e[c]*r+e[n+o]*i}}_lerpAdditive(e,t,n,i,s){for(let r=0;r!==s;++r){let o=t+r;e[o]=e[o]+e[n+r]*i}}},ya="\\[\\]\\.:\\/",yh=new RegExp("["+ya+"]","g"),xa="[^"+ya+"]",xh="[^"+ya.replace("\\.","")+"]",vh=/((?:WC+[\/:])*)/.source.replace("WC",xa),_h=/(WCOD+)?/.source.replace("WCOD",xh),Mh=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",xa),Sh=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",xa),wh=new RegExp("^"+vh+_h+Mh+Sh+"$"),Ah=["material","materials","bones","map"],Zr=class{constructor(e,t,n){let i=n||ce.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ce=class a{constructor(e,t,n){this.path=t,this.parsedPath=n||a.parseTrackName(t),this.node=a.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new a.Composite(e,t,n):new a(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(yh,"")}static parseTrackName(e){let t=wh.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);Ah.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(e||(e=a.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let r=e[i];if(r===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(c=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ce.Composite=Zr;ce.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ce.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ce.prototype.GetterByBindingType=[ce.prototype._getValue_direct,ce.prototype._getValue_array,ce.prototype._getValue_arrayElement,ce.prototype._getValue_toArray];ce.prototype.SetterByBindingTypeAndVersioning=[[ce.prototype._setValue_direct,ce.prototype._setValue_direct_setNeedsUpdate,ce.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_array,ce.prototype._setValue_array_setNeedsUpdate,ce.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_arrayElement,ce.prototype._setValue_arrayElement_setNeedsUpdate,ce.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_fromArray,ce.prototype._setValue_fromArray_setNeedsUpdate,ce.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ks=class{constructor(e,t,n=null,i=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=i;let s=t.tracks,r=s.length,o=new Array(r),c={endingStart:sn,endingEnd:sn};for(let l=0;l!==r;++l){let h=s[l].createInterpolant(null);o[l]=h,h.settings=c}this._interpolantSettings=c,this._interpolants=o,this._propertyBindings=new Array(r),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=bc,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let i=this._clip.duration,s=e._clip.duration,r=s/i,o=i/s;e.warp(1,r,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let i=this._mixer,s=i.time,r=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let c=o.parameterPositions,l=o.sampleValues;return c[0]=s,c[1]=s+n,l[0]=e/r,l[1]=t/r,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,i){if(!this.enabled){this._updateWeight(e);return}let s=this._startTime;if(s!==null){let c=(e-s)*n;c<0||n===0?t=0:(this._startTime=null,t=n*c)}t*=this._updateTimeScale(e);let r=this._updateTime(t),o=this._updateWeight(e);if(o>0){let c=this._interpolants,l=this._propertyBindings;switch(this.blendMode){case xc:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(r),l[h].accumulateAdditive(o);break;case Js:default:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(r),l[h].accumulate(i,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,i=this.time+e,s=this._loopCount,r=n===yc;if(e===0)return s===-1?i:r&&(s&1)===1?t-i:i;if(n===gc){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(i>=t)i=t;else if(i<0)i=0;else{this.time=i;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(s===-1&&(e>=0?(s=0,this._setEndings(!0,this.repetitions===0,r)):this._setEndings(this.repetitions===0,!0,r)),i>=t||i<0){let o=Math.floor(i/t);i-=t*o,s+=Math.abs(o);let c=this.repetitions-s;if(c<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=e>0?t:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(c===1){let l=e<0;this._setEndings(l,!l,r)}else this._setEndings(!1,!1,r);this._loopCount=s,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=i;if(r&&(s&1)===1)return t-i}return i}_setEndings(e,t,n){let i=this._interpolantSettings;n?(i.endingStart=rn,i.endingEnd=rn):(e?i.endingStart=this.zeroSlopeAtStart?rn:sn:i.endingStart=_i,t?i.endingEnd=this.zeroSlopeAtEnd?rn:sn:i.endingEnd=_i)}_scheduleFading(e,t,n){let i=this._mixer,s=i.time,r=this._weightInterpolant;r===null&&(r=i._lendControlInterpolant(),this._weightInterpolant=r);let o=r.parameterPositions,c=r.sampleValues;return o[0]=s,c[0]=t,o[1]=s+e,c[1]=n,this}},Eh=new Float32Array(1),Bi=class extends Bt{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){let n=e._localRoot||this._root,i=e._clip.tracks,s=i.length,r=e._propertyBindings,o=e._interpolants,c=n.uuid,l=this._bindingsByRootAndName,h=l[c];h===void 0&&(h={},l[c]=h);for(let d=0;d!==s;++d){let u=i[d],p=u.name,f=h[p];if(f!==void 0)++f.referenceCount,r[d]=f;else{if(f=r[d],f!==void 0){f._cacheIndex===null&&(++f.referenceCount,this._addInactiveBinding(f,c,p));continue}let g=t&&t._propertyBindings[d].binding.parsedPath;f=new qs(ce.create(n,p,g),u.ValueTypeName,u.getValueSize()),++f.referenceCount,this._addInactiveBinding(f,c,p),r[d]=f}o[d].resultBuffer=f.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,i=e._clip.uuid,s=this._actionsByClip[i];this._bindAction(e,s&&s.knownActions[0]),this._addInactiveAction(e,i,n)}let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let i=this._actions,s=this._actionsByClip,r=s[t];if(r===void 0)r={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,s[t]=r;else{let o=r.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=i.length,i.push(e),r.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],i=e._cacheIndex;n._cacheIndex=i,t[i]=n,t.pop(),e._cacheIndex=null;let s=e._clip.uuid,r=this._actionsByClip,o=r[s],c=o.knownActions,l=c[c.length-1],h=e._byClipCacheIndex;l._byClipCacheIndex=h,c[h]=l,c.pop(),e._byClipCacheIndex=null;let d=o.actionByRoot,u=(e._localRoot||this._root).uuid;delete d[u],c.length===0&&delete r[s],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,i=this._nActiveActions++,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,i=--this._nActiveActions,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_addInactiveBinding(e,t,n){let i=this._bindingsByRootAndName,s=this._bindings,r=i[t];r===void 0&&(r={},i[t]=r),r[n]=e,e._cacheIndex=s.length,s.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,i=n.rootNode.uuid,s=n.path,r=this._bindingsByRootAndName,o=r[i],c=t[t.length-1],l=e._cacheIndex;c._cacheIndex=l,t[l]=c,t.pop(),delete o[s],Object.keys(o).length===0&&delete r[i]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,i=this._nActiveBindings++,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,i=--this._nActiveBindings,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new Ii(new Float32Array(2),new Float32Array(2),1,Eh),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,i=--this._nActiveControlInterpolants,s=t[i];e.__cacheIndex=i,t[i]=e,s.__cacheIndex=n,t[n]=s}clipAction(e,t,n){let i=t||this._root,s=i.uuid,r=typeof e=="string"?gn.findByName(i,e):e,o=r!==null?r.uuid:e,c=this._actionsByClip[o],l=null;if(n===void 0&&(r!==null?n=r.blendMode:n=Js),c!==void 0){let d=c.actionByRoot[s];if(d!==void 0&&d.blendMode===n)return d;l=c.knownActions[0],r===null&&(r=l._clip)}if(r===null)return null;let h=new Ks(this,r,t,n);return this._bindAction(h,l),this._addInactiveAction(h,o,s),h}existingAction(e,t){let n=t||this._root,i=n.uuid,s=typeof e=="string"?gn.findByName(n,e):e,r=s?s.uuid:e,o=this._actionsByClip[r];return o!==void 0&&o.actionByRoot[i]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,i=this.time+=e,s=Math.sign(e),r=this._accuIndex^=1;for(let l=0;l!==n;++l)t[l]._update(i,e,s,r);let o=this._bindings,c=this._nActiveBindings;for(let l=0;l!==c;++l)o[l].apply(r);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,i=this._actionsByClip,s=i[n];if(s!==void 0){let r=s.knownActions;for(let o=0,c=r.length;o!==c;++o){let l=r[o];this._deactivateAction(l);let h=l._cacheIndex,d=t[t.length-1];l._cacheIndex=null,l._byClipCacheIndex=null,d._cacheIndex=h,t[h]=d,t.pop(),this._removeInactiveBindingsForAction(l)}delete i[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let r in n){let o=n[r].actionByRoot,c=o[t];c!==void 0&&(this._deactivateAction(c),this._removeInactiveAction(c))}let i=this._bindingsByRootAndName,s=i[t];if(s!==void 0)for(let r in s){let o=s[r];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:$r}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=$r);var Th=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Rh=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ch=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ih=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ph=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,kh=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Lh=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Nh=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Uh=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Dh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Fh=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Bh=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Oh=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,zh=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Gh=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Vh=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Hh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Wh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,jh=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Xh=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,qh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Kh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Yh=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Jh=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Qh=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Zh=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,$h=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ed=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,td=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,nd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,id="gl_FragColor = linearToOutputTexel( gl_FragColor );",sd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,rd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,ad=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,od=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,cd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ld=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,hd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,dd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ud=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,pd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,md=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,gd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,bd=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,yd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,xd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,vd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,_d=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Md=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Sd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,wd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ad=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Ed=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Td=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Rd=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Cd=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Id=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pd=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,kd=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ld=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Nd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ud=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Dd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Fd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Bd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Od=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,zd=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Gd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Vd=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Hd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,jd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Xd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Kd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Yd=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Jd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Qd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Zd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,$d=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,eu=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,tu=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,nu=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,iu=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,su=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ru=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,au=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ou=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,cu=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,lu=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,hu=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,du=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,uu=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,fu=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,pu=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,mu=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,gu=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,bu=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,yu=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,xu=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,vu=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,_u=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Mu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Su=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,wu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Au=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Eu=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Tu=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ru=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Cu=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Iu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pu=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ku=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Lu=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Nu=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Uu=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Du=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fu=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bu=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ou=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,zu=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Gu=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vu=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hu=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wu=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ju=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xu=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,qu=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ku=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yu=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ju=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Qu=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zu=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,$u=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ef=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,tf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,nf=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,sf=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,rf=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,af=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ne={alphahash_fragment:Th,alphahash_pars_fragment:Rh,alphamap_fragment:Ch,alphamap_pars_fragment:Ih,alphatest_fragment:Ph,alphatest_pars_fragment:kh,aomap_fragment:Lh,aomap_pars_fragment:Nh,batching_pars_vertex:Uh,batching_vertex:Dh,begin_vertex:Fh,beginnormal_vertex:Bh,bsdfs:Oh,iridescence_fragment:zh,bumpmap_pars_fragment:Gh,clipping_planes_fragment:Vh,clipping_planes_pars_fragment:Hh,clipping_planes_pars_vertex:Wh,clipping_planes_vertex:jh,color_fragment:Xh,color_pars_fragment:qh,color_pars_vertex:Kh,color_vertex:Yh,common:Jh,cube_uv_reflection_fragment:Qh,defaultnormal_vertex:Zh,displacementmap_pars_vertex:$h,displacementmap_vertex:ed,emissivemap_fragment:td,emissivemap_pars_fragment:nd,colorspace_fragment:id,colorspace_pars_fragment:sd,envmap_fragment:rd,envmap_common_pars_fragment:ad,envmap_pars_fragment:od,envmap_pars_vertex:cd,envmap_physical_pars_fragment:xd,envmap_vertex:ld,fog_vertex:hd,fog_pars_vertex:dd,fog_fragment:ud,fog_pars_fragment:fd,gradientmap_pars_fragment:pd,lightmap_pars_fragment:md,lights_lambert_fragment:gd,lights_lambert_pars_fragment:bd,lights_pars_begin:yd,lights_toon_fragment:vd,lights_toon_pars_fragment:_d,lights_phong_fragment:Md,lights_phong_pars_fragment:Sd,lights_physical_fragment:wd,lights_physical_pars_fragment:Ad,lights_fragment_begin:Ed,lights_fragment_maps:Td,lights_fragment_end:Rd,logdepthbuf_fragment:Cd,logdepthbuf_pars_fragment:Id,logdepthbuf_pars_vertex:Pd,logdepthbuf_vertex:kd,map_fragment:Ld,map_pars_fragment:Nd,map_particle_fragment:Ud,map_particle_pars_fragment:Dd,metalnessmap_fragment:Fd,metalnessmap_pars_fragment:Bd,morphinstance_vertex:Od,morphcolor_vertex:zd,morphnormal_vertex:Gd,morphtarget_pars_vertex:Vd,morphtarget_vertex:Hd,normal_fragment_begin:Wd,normal_fragment_maps:jd,normal_pars_fragment:Xd,normal_pars_vertex:qd,normal_vertex:Kd,normalmap_pars_fragment:Yd,clearcoat_normal_fragment_begin:Jd,clearcoat_normal_fragment_maps:Qd,clearcoat_pars_fragment:Zd,iridescence_pars_fragment:$d,opaque_fragment:eu,packing:tu,premultiplied_alpha_fragment:nu,project_vertex:iu,dithering_fragment:su,dithering_pars_fragment:ru,roughnessmap_fragment:au,roughnessmap_pars_fragment:ou,shadowmap_pars_fragment:cu,shadowmap_pars_vertex:lu,shadowmap_vertex:hu,shadowmask_pars_fragment:du,skinbase_vertex:uu,skinning_pars_vertex:fu,skinning_vertex:pu,skinnormal_vertex:mu,specularmap_fragment:gu,specularmap_pars_fragment:bu,tonemapping_fragment:yu,tonemapping_pars_fragment:xu,transmission_fragment:vu,transmission_pars_fragment:_u,uv_pars_fragment:Mu,uv_pars_vertex:Su,uv_vertex:wu,worldpos_vertex:Au,background_vert:Eu,background_frag:Tu,backgroundCube_vert:Ru,backgroundCube_frag:Cu,cube_vert:Iu,cube_frag:Pu,depth_vert:ku,depth_frag:Lu,distanceRGBA_vert:Nu,distanceRGBA_frag:Uu,equirect_vert:Du,equirect_frag:Fu,linedashed_vert:Bu,linedashed_frag:Ou,meshbasic_vert:zu,meshbasic_frag:Gu,meshlambert_vert:Vu,meshlambert_frag:Hu,meshmatcap_vert:Wu,meshmatcap_frag:ju,meshnormal_vert:Xu,meshnormal_frag:qu,meshphong_vert:Ku,meshphong_frag:Yu,meshphysical_vert:Ju,meshphysical_frag:Qu,meshtoon_vert:Zu,meshtoon_frag:$u,points_vert:ef,points_frag:tf,shadow_vert:nf,shadow_frag:sf,sprite_vert:rf,sprite_frag:af},z={common:{diffuse:{value:new $(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Q},alphaMap:{value:null},alphaMapTransform:{value:new Q},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Q}},envmap:{envMap:{value:null},envMapRotation:{value:new Q},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Q}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Q}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Q},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Q},normalScale:{value:new ae(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Q},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Q}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Q}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Q}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new $(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Q},alphaTest:{value:0},uvTransform:{value:new Q}},sprite:{diffuse:{value:new $(16777215)},opacity:{value:1},center:{value:new ae(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Q},alphaMap:{value:null},alphaMapTransform:{value:new Q},alphaTest:{value:0}}},Ec={basic:{uniforms:Le([z.common,z.specularmap,z.envmap,z.aomap,z.lightmap,z.fog]),vertexShader:ne.meshbasic_vert,fragmentShader:ne.meshbasic_frag},lambert:{uniforms:Le([z.common,z.specularmap,z.envmap,z.aomap,z.lightmap,z.emissivemap,z.bumpmap,z.normalmap,z.displacementmap,z.fog,z.lights,{emissive:{value:new $(0)}}]),vertexShader:ne.meshlambert_vert,fragmentShader:ne.meshlambert_frag},phong:{uniforms:Le([z.common,z.specularmap,z.envmap,z.aomap,z.lightmap,z.emissivemap,z.bumpmap,z.normalmap,z.displacementmap,z.fog,z.lights,{emissive:{value:new $(0)},specular:{value:new $(1118481)},shininess:{value:30}}]),vertexShader:ne.meshphong_vert,fragmentShader:ne.meshphong_frag},standard:{uniforms:Le([z.common,z.envmap,z.aomap,z.lightmap,z.emissivemap,z.bumpmap,z.normalmap,z.displacementmap,z.roughnessmap,z.metalnessmap,z.fog,z.lights,{emissive:{value:new $(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag},toon:{uniforms:Le([z.common,z.aomap,z.lightmap,z.emissivemap,z.bumpmap,z.normalmap,z.displacementmap,z.gradientmap,z.fog,z.lights,{emissive:{value:new $(0)}}]),vertexShader:ne.meshtoon_vert,fragmentShader:ne.meshtoon_frag},matcap:{uniforms:Le([z.common,z.bumpmap,z.normalmap,z.displacementmap,z.fog,{matcap:{value:null}}]),vertexShader:ne.meshmatcap_vert,fragmentShader:ne.meshmatcap_frag},points:{uniforms:Le([z.points,z.fog]),vertexShader:ne.points_vert,fragmentShader:ne.points_frag},dashed:{uniforms:Le([z.common,z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ne.linedashed_vert,fragmentShader:ne.linedashed_frag},depth:{uniforms:Le([z.common,z.displacementmap]),vertexShader:ne.depth_vert,fragmentShader:ne.depth_frag},normal:{uniforms:Le([z.common,z.bumpmap,z.normalmap,z.displacementmap,{opacity:{value:1}}]),vertexShader:ne.meshnormal_vert,fragmentShader:ne.meshnormal_frag},sprite:{uniforms:Le([z.sprite,z.fog]),vertexShader:ne.sprite_vert,fragmentShader:ne.sprite_frag},background:{uniforms:{uvTransform:{value:new Q},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ne.background_vert,fragmentShader:ne.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Q}},vertexShader:ne.backgroundCube_vert,fragmentShader:ne.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ne.cube_vert,fragmentShader:ne.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ne.equirect_vert,fragmentShader:ne.equirect_frag},distanceRGBA:{uniforms:Le([z.common,z.displacementmap,{referencePosition:{value:new A},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ne.distanceRGBA_vert,fragmentShader:ne.distanceRGBA_frag},shadow:{uniforms:Le([z.lights,z.fog,{color:{value:new $(0)},opacity:{value:1}}]),vertexShader:ne.shadow_vert,fragmentShader:ne.shadow_frag}};Ec.physical={uniforms:Le([Ec.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Q},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Q},clearcoatNormalScale:{value:new ae(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Q},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Q},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Q},sheen:{value:0},sheenColor:{value:new $(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Q},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Q},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Q},transmissionSamplerSize:{value:new ae},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Q},attenuationDistance:{value:0},attenuationColor:{value:new $(0)},specularColor:{value:new $(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Q},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Q},anisotropyVector:{value:new ae},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Q}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag};var bn=(1+Math.sqrt(5))/2,ei=1/bn,wy=[new A(-bn,ei,0),new A(bn,ei,0),new A(-ei,0,bn),new A(ei,0,bn),new A(0,bn,-ei),new A(0,bn,ei),new A(-1,1,-1),new A(1,1,-1),new A(-1,1,1),new A(1,1,1)];var Ay=new Float32Array(16),Ey=new Float32Array(9),Ty=new Float32Array(4);var Ry={[ta]:na,[ia]:aa,[sa]:oa,[xi]:ra,[na]:ta,[aa]:ia,[oa]:sa,[ra]:xi};function va(a,e){if(e===pa)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),a;if(e===$n||e===zi){let t=a.getIndex();if(t===null){let r=[],o=a.getAttribute("position");if(o!==void 0){for(let c=0;c<o.count;c++)r.push(c);a.setIndex(r),t=a.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),a}let n=t.count-2,i=[];if(e===$n)for(let r=1;r<=n;r++)i.push(t.getX(0)),i.push(t.getX(r)),i.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(t.getX(r)),i.push(t.getX(r+1)),i.push(t.getX(r+2))):(i.push(t.getX(r+2)),i.push(t.getX(r+1)),i.push(t.getX(r)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let s=a.clone();return s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),a}var Qs=class extends at{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Ta(t)}),this.register(function(t){return new Ra(t)}),this.register(function(t){return new Fa(t)}),this.register(function(t){return new Ba(t)}),this.register(function(t){return new Oa(t)}),this.register(function(t){return new Ia(t)}),this.register(function(t){return new Pa(t)}),this.register(function(t){return new ka(t)}),this.register(function(t){return new La(t)}),this.register(function(t){return new Ea(t)}),this.register(function(t){return new Na(t)}),this.register(function(t){return new Ca(t)}),this.register(function(t){return new Da(t)}),this.register(function(t){return new Ua(t)}),this.register(function(t){return new wa(t)}),this.register(function(t){return new za(t)}),this.register(function(t){return new Ga(t)})}load(e,t,n,i){let s=this,r;if(this.resourcePath!=="")r=this.resourcePath;else if(this.path!==""){let l=Mt.extractUrlBase(e);r=Mt.resolveURL(l,this.path)}else r=Mt.extractUrlBase(e);this.manager.itemStart(e);let o=function(l){i?i(l):console.error(l),s.manager.itemError(e),s.manager.itemEnd(e)},c=new Yn(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{s.parse(l,r,function(h){t(h),s.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let s,r={},o={},c=new TextDecoder;if(typeof e=="string")s=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===Pc){try{r[te.KHR_BINARY_GLTF]=new Va(e)}catch(d){i&&i(d);return}s=JSON.parse(r[te.KHR_BINARY_GLTF].content)}else s=JSON.parse(c.decode(e));else s=e;if(s.asset===void 0||s.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new Ya(s,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let d=this.pluginCallbacks[h](l);d.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[d.name]=d,r[d.name]=!0}if(s.extensionsUsed)for(let h=0;h<s.extensionsUsed.length;++h){let d=s.extensionsUsed[h],u=s.extensionsRequired||[];switch(d){case te.KHR_MATERIALS_UNLIT:r[d]=new Aa;break;case te.KHR_DRACO_MESH_COMPRESSION:r[d]=new Ha(s,this.dracoLoader);break;case te.KHR_TEXTURE_TRANSFORM:r[d]=new Wa;break;case te.KHR_MESH_QUANTIZATION:r[d]=new ja;break;default:u.indexOf(d)>=0&&o[d]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+d+'".')}}l.setExtensions(r),l.setPlugins(o),l.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,s){n.parse(e,t,i,s)})}};function of(){let a={};return{get:function(e){return a[e]},add:function(e,t){a[e]=t},remove:function(e){delete a[e]},removeAll:function(){a={}}}}var te={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},wa=class{constructor(e){this.parser=e,this.name=te.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let s=t[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let s=t.json,c=((s.extensions&&s.extensions[this.name]||{}).lights||[])[e],l,h=new $(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],He);let d=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new Di(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Ui(h),l.distance=d;break;case"spot":l=new Ni(h),l.distance=d,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),St(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),i=Promise.resolve(l),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,s=n.json.nodes[e],o=(s.extensions&&s.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(c){return n._getNodeRef(t.cache,o,c)})}},Aa=class{constructor(){this.name=te.KHR_MATERIALS_UNLIT}getMaterialType(){return nt}extendParams(e,t,n){let i=[];e.color=new $(1,1,1),e.opacity=1;let s=t.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let r=s.baseColorFactor;e.color.setRGB(r[0],r[1],r[2],He),e.opacity=r[3]}s.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",s.baseColorTexture,xe))}return Promise.all(i)}},Ea=class{constructor(e){this.parser=e,this.name=te.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name].emissiveStrength;return s!==void 0&&(t.emissiveIntensity=s),Promise.resolve()}},Ta=class{constructor(e){this.parser=e,this.name=te.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Fe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];if(r.clearcoatFactor!==void 0&&(t.clearcoat=r.clearcoatFactor),r.clearcoatTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatMap",r.clearcoatTexture)),r.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=r.clearcoatRoughnessFactor),r.clearcoatRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatRoughnessMap",r.clearcoatRoughnessTexture)),r.clearcoatNormalTexture!==void 0&&(s.push(n.assignTexture(t,"clearcoatNormalMap",r.clearcoatNormalTexture)),r.clearcoatNormalTexture.scale!==void 0)){let o=r.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new ae(o,o)}return Promise.all(s)}},Ra=class{constructor(e){this.parser=e,this.name=te.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Fe}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name];return t.dispersion=s.dispersion!==void 0?s.dispersion:0,Promise.resolve()}},Ca=class{constructor(e){this.parser=e,this.name=te.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Fe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.iridescenceFactor!==void 0&&(t.iridescence=r.iridescenceFactor),r.iridescenceTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceMap",r.iridescenceTexture)),r.iridescenceIor!==void 0&&(t.iridescenceIOR=r.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),r.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=r.iridescenceThicknessMinimum),r.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=r.iridescenceThicknessMaximum),r.iridescenceThicknessTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceThicknessMap",r.iridescenceThicknessTexture)),Promise.all(s)}},Ia=class{constructor(e){this.parser=e,this.name=te.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Fe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[];t.sheenColor=new $(0,0,0),t.sheenRoughness=0,t.sheen=1;let r=i.extensions[this.name];if(r.sheenColorFactor!==void 0){let o=r.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],He)}return r.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=r.sheenRoughnessFactor),r.sheenColorTexture!==void 0&&s.push(n.assignTexture(t,"sheenColorMap",r.sheenColorTexture,xe)),r.sheenRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"sheenRoughnessMap",r.sheenRoughnessTexture)),Promise.all(s)}},Pa=class{constructor(e){this.parser=e,this.name=te.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Fe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.transmissionFactor!==void 0&&(t.transmission=r.transmissionFactor),r.transmissionTexture!==void 0&&s.push(n.assignTexture(t,"transmissionMap",r.transmissionTexture)),Promise.all(s)}},ka=class{constructor(e){this.parser=e,this.name=te.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Fe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];t.thickness=r.thicknessFactor!==void 0?r.thicknessFactor:0,r.thicknessTexture!==void 0&&s.push(n.assignTexture(t,"thicknessMap",r.thicknessTexture)),t.attenuationDistance=r.attenuationDistance||1/0;let o=r.attenuationColor||[1,1,1];return t.attenuationColor=new $().setRGB(o[0],o[1],o[2],He),Promise.all(s)}},La=class{constructor(e){this.parser=e,this.name=te.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Fe}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name];return t.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}},Na=class{constructor(e){this.parser=e,this.name=te.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Fe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];t.specularIntensity=r.specularFactor!==void 0?r.specularFactor:1,r.specularTexture!==void 0&&s.push(n.assignTexture(t,"specularIntensityMap",r.specularTexture));let o=r.specularColorFactor||[1,1,1];return t.specularColor=new $().setRGB(o[0],o[1],o[2],He),r.specularColorTexture!==void 0&&s.push(n.assignTexture(t,"specularColorMap",r.specularColorTexture,xe)),Promise.all(s)}},Ua=class{constructor(e){this.parser=e,this.name=te.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Fe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return t.bumpScale=r.bumpFactor!==void 0?r.bumpFactor:1,r.bumpTexture!==void 0&&s.push(n.assignTexture(t,"bumpMap",r.bumpTexture)),Promise.all(s)}},Da=class{constructor(e){this.parser=e,this.name=te.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Fe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.anisotropyStrength!==void 0&&(t.anisotropy=r.anisotropyStrength),r.anisotropyRotation!==void 0&&(t.anisotropyRotation=r.anisotropyRotation),r.anisotropyTexture!==void 0&&s.push(n.assignTexture(t,"anisotropyMap",r.anisotropyTexture)),Promise.all(s)}},Fa=class{constructor(e){this.parser=e,this.name=te.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let s=i.extensions[this.name],r=t.options.ktx2Loader;if(!r){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,s.source,r)}},Ba=class{constructor(e){this.parser=e,this.name=te.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let r=s.extensions[t],o=i.images[r.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,r.source,c)}},Oa=class{constructor(e){this.parser=e,this.name=te.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let r=s.extensions[t],o=i.images[r.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,r.source,c)}},za=class{constructor(e){this.name=te.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),r=this.parser.options.meshoptDecoder;if(!r||!r.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(o){let c=i.byteOffset||0,l=i.byteLength||0,h=i.count,d=i.byteStride,u=new Uint8Array(o,c,l);return r.decodeGltfBufferAsync?r.decodeGltfBufferAsync(h,d,u,i.mode,i.filter).then(function(p){return p.buffer}):r.ready.then(function(){let p=new ArrayBuffer(h*d);return r.decodeGltfBuffer(new Uint8Array(p),h,d,u,i.mode,i.filter),p})})}else return null}},Ga=class{constructor(e){this.name=te.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let l of i.primitives)if(l.mode!==Xe.TRIANGLES&&l.mode!==Xe.TRIANGLE_STRIP&&l.mode!==Xe.TRIANGLE_FAN&&l.mode!==void 0)return null;let r=n.extensions[this.name].attributes,o=[],c={};for(let l in r)o.push(this.parser.getDependency("accessor",r[l]).then(h=>(c[l]=h,c[l])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(l=>{let h=l.pop(),d=h.isGroup?h.children:[h],u=l[0].count,p=[];for(let f of d){let g=new j,m=new A,b=new we,y=new A(1,1,1),v=new Ei(f.geometry,f.material,u);for(let x=0;x<u;x++)c.TRANSLATION&&m.fromBufferAttribute(c.TRANSLATION,x),c.ROTATION&&b.fromBufferAttribute(c.ROTATION,x),c.SCALE&&y.fromBufferAttribute(c.SCALE,x),v.setMatrixAt(x,g.compose(m,b,y));for(let x in c)if(x==="_COLOR_0"){let _=c[x];v.instanceColor=new zt(_.array,_.itemSize,_.normalized)}else x!=="TRANSLATION"&&x!=="ROTATION"&&x!=="SCALE"&&f.geometry.setAttribute(x,c[x]);ge.prototype.copy.call(v,f),this.parser.assignFinalMaterial(v),p.push(v)}return h.isGroup?(h.clear(),h.add(...p),h):p[0]}))}},Pc="glTF",Gi=12,Tc={JSON:1313821514,BIN:5130562},Va=class{constructor(e){this.name=te.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Gi),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Pc)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-Gi,s=new DataView(e,Gi),r=0;for(;r<i;){let o=s.getUint32(r,!0);r+=4;let c=s.getUint32(r,!0);if(r+=4,c===Tc.JSON){let l=new Uint8Array(e,Gi+r,o);this.content=n.decode(l)}else if(c===Tc.BIN){let l=Gi+r;this.body=e.slice(l,l+o)}r+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Ha=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=te.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,s=e.extensions[this.name].bufferView,r=e.extensions[this.name].attributes,o={},c={},l={};for(let h in r){let d=qa[h]||h.toLowerCase();o[d]=r[h]}for(let h in e.attributes){let d=qa[h]||h.toLowerCase();if(r[h]!==void 0){let u=n.accessors[e.attributes[h]],p=ti[u.componentType];l[d]=p.name,c[d]=u.normalized===!0}}return t.getDependency("bufferView",s).then(function(h){return new Promise(function(d,u){i.decodeDracoFile(h,function(p){for(let f in p.attributes){let g=p.attributes[f],m=c[f];m!==void 0&&(g.normalized=m)}d(p)},o,l,He,u)})})}},Wa=class{constructor(){this.name=te.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},ja=class{constructor(){this.name=te.KHR_MESH_QUANTIZATION}},Zs=class extends xt{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i*3+i;for(let r=0;r!==i;r++)t[r]=n[s+r];return t}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=o*2,l=o*3,h=i-t,d=(n-t)/h,u=d*d,p=u*d,f=e*l,g=f-l,m=-2*p+3*u,b=p-u,y=1-m,v=b-u+d;for(let x=0;x!==o;x++){let _=r[g+x+o],M=r[g+x+c]*h,S=r[f+x+o],C=r[f+x]*h;s[x]=y*_+v*M+m*S+b*C}return s}},cf=new we,Xa=class extends Zs{interpolate_(e,t,n,i){let s=super.interpolate_(e,t,n,i);return cf.fromArray(s).normalize().toArray(s),s}},Xe={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},ti={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Rc={9728:Gn,9729:Zn,9984:la,9985:da,9986:ha,9987:Oi},Cc={33071:nn,33648:vi,10497:an},_a={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},qa={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Gt={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},lf={CUBICSPLINE:void 0,LINEAR:cn,STEP:on},Ma={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function hf(a){return a.DefaultMaterial===void 0&&(a.DefaultMaterial=new mn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:zn})),a.DefaultMaterial}function yn(a,e,t){for(let n in t.extensions)a[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function St(a,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(a.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function df(a,e,t){let n=!1,i=!1,s=!1;for(let l=0,h=e.length;l<h;l++){let d=e[l];if(d.POSITION!==void 0&&(n=!0),d.NORMAL!==void 0&&(i=!0),d.COLOR_0!==void 0&&(s=!0),n&&i&&s)break}if(!n&&!i&&!s)return Promise.resolve(a);let r=[],o=[],c=[];for(let l=0,h=e.length;l<h;l++){let d=e[l];if(n){let u=d.POSITION!==void 0?t.getDependency("accessor",d.POSITION):a.attributes.position;r.push(u)}if(i){let u=d.NORMAL!==void 0?t.getDependency("accessor",d.NORMAL):a.attributes.normal;o.push(u)}if(s){let u=d.COLOR_0!==void 0?t.getDependency("accessor",d.COLOR_0):a.attributes.color;c.push(u)}}return Promise.all([Promise.all(r),Promise.all(o),Promise.all(c)]).then(function(l){let h=l[0],d=l[1],u=l[2];return n&&(a.morphAttributes.position=h),i&&(a.morphAttributes.normal=d),s&&(a.morphAttributes.color=u),a.morphTargetsRelative=!0,a})}function uf(a,e){if(a.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)a.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(a.morphTargetInfluences.length===t.length){a.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)a.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function ff(a){let e,t=a.extensions&&a.extensions[te.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Sa(t.attributes):e=a.indices+":"+Sa(a.attributes)+":"+a.mode,a.targets!==void 0)for(let n=0,i=a.targets.length;n<i;n++)e+=":"+Sa(a.targets[n]);return e}function Sa(a){let e="",t=Object.keys(a).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+a[t[n]]+";";return e}function Ka(a){switch(a){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function pf(a){return a.search(/\.jpe?g($|\?)/i)>0||a.search(/^data\:image\/jpeg/)===0?"image/jpeg":a.search(/\.webp($|\?)/i)>0||a.search(/^data\:image\/webp/)===0?"image/webp":a.search(/\.ktx2($|\?)/i)>0||a.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var mf=new j,Ya=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new of,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,s=!1,r=-1;if(typeof navigator<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let c=o.match(/Version\/(\d+)/);i=n&&c?parseInt(c[1],10):-1,s=o.indexOf("Firefox")>-1,r=s?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||s&&r<98?this.textureLoader=new ki(this.options.manager):this.textureLoader=new Fi(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Yn(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(r){return r._markDefs&&r._markDefs()}),Promise.all(this._invokeAll(function(r){return r.beforeRoot&&r.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(r){let o={scene:r[0][i.scene||0],scenes:r[0],animations:r[1],cameras:r[2],asset:i.asset,parser:n,userData:{}};return yn(s,o,i),St(o,i),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(o)})).then(function(){for(let c of o.scenes)c.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=t.length;i<s;i++){let r=t[i].joints;for(let o=0,c=r.length;o<c;o++)e[r[o]].isBone=!0}for(let i=0,s=e.length;i<s;i++){let r=e[i];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),s=(r,o)=>{let c=this.associations.get(r);c!=null&&this.associations.set(o,c);for(let[l,h]of r.children.entries())s(h,o.children[l])};return s(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let s=e(t[i]);s&&n.push(s)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(t)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(s,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[te.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(s,r){n.load(Mt.resolveURL(t.uri,i.path),s,void 0,function(){r(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,s=t.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let r=_a[i.type],o=ti[i.componentType],c=i.normalized===!0,l=new o(i.count*r);return Promise.resolve(new Ie(l,r,c))}let s=[];return i.bufferView!==void 0?s.push(this.getDependency("bufferView",i.bufferView)):s.push(null),i.sparse!==void 0&&(s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(s).then(function(r){let o=r[0],c=_a[i.type],l=ti[i.componentType],h=l.BYTES_PER_ELEMENT,d=h*c,u=i.byteOffset||0,p=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,f=i.normalized===!0,g,m;if(p&&p!==d){let b=Math.floor(u/p),y="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+b+":"+i.count,v=t.cache.get(y);v||(g=new l(o,b*p,i.count*p/h),v=new Hn(g,p/h),t.cache.add(y,v)),m=new Wn(v,c,u%p/h,f)}else o===null?g=new l(i.count*c):g=new l(o,u,i.count*c),m=new Ie(g,c,f);if(i.sparse!==void 0){let b=_a.SCALAR,y=ti[i.sparse.indices.componentType],v=i.sparse.indices.byteOffset||0,x=i.sparse.values.byteOffset||0,_=new y(r[1],v,i.sparse.count*b),M=new l(r[2],x,i.sparse.count*c);o!==null&&(m=new Ie(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let S=0,C=_.length;S<C;S++){let w=_[S];if(m.setX(w,M[S*c]),c>=2&&m.setY(w,M[S*c+1]),c>=3&&m.setZ(w,M[S*c+2]),c>=4&&m.setW(w,M[S*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=f}return m})}loadTexture(e){let t=this.json,n=this.options,s=t.textures[e].source,r=t.images[s],o=this.textureLoader;if(r.uri){let c=n.manager.getHandler(r.uri);c!==null&&(o=c)}return this.loadTextureImage(e,s,o)}loadTextureImage(e,t,n){let i=this,s=this.json,r=s.textures[e],o=s.images[t],c=(o.uri||o.bufferView)+":"+r.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=r.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let u=(s.samplers||{})[r.sampler]||{};return h.magFilter=Rc[u.magFilter]||Zn,h.minFilter=Rc[u.minFilter]||Oi,h.wrapS=Cc[u.wrapS]||an,h.wrapT=Cc[u.wrapT]||an,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Gn&&h.minFilter!==Zn,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,i=this.json,s=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let r=i.images[e],o=self.URL||self.webkitURL,c=r.uri||"",l=!1;if(r.bufferView!==void 0)c=n.getDependency("bufferView",r.bufferView).then(function(d){l=!0;let u=new Blob([d],{type:r.mimeType});return c=o.createObjectURL(u),c});else if(r.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(c).then(function(d){return new Promise(function(u,p){let f=u;t.isImageBitmapLoader===!0&&(f=function(g){let m=new $e(g);m.needsUpdate=!0,u(m)}),t.load(Mt.resolveURL(d,s.path),f,void 0,p)})}).then(function(d){return l===!0&&o.revokeObjectURL(c),St(d,r),d.userData.mimeType=r.mimeType||pf(r.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),d});return this.sourceCache[e]=h,h}assignTexture(e,t,n,i){let s=this;return this.getDependency("texture",n.index).then(function(r){if(!r)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(r=r.clone(),r.channel=n.texCoord),s.extensions[te.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[te.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let c=s.associations.get(r);r=s.extensions[te.KHR_TEXTURE_TRANSFORM].extendTexture(r,o),s.associations.set(r,c)}}return i!==void 0&&(r.colorSpace=i),e[t]=r,r})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,s=t.attributes.color!==void 0,r=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new qn,et.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(o,c)),n=c}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new Xn,et.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(o,c)),n=c}if(i||s||r){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),s&&(o+="vertex-colors:"),r&&(o+="flat-shading:");let c=this.cache.get(o);c||(c=n.clone(),s&&(c.vertexColors=!0),r&&(c.flatShading=!0),i&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(o,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return mn}loadMaterial(e){let t=this,n=this.json,i=this.extensions,s=n.materials[e],r,o={},c=s.extensions||{},l=[];if(c[te.KHR_MATERIALS_UNLIT]){let d=i[te.KHR_MATERIALS_UNLIT];r=d.getMaterialType(),l.push(d.extendParams(o,s,t))}else{let d=s.pbrMetallicRoughness||{};if(o.color=new $(1,1,1),o.opacity=1,Array.isArray(d.baseColorFactor)){let u=d.baseColorFactor;o.color.setRGB(u[0],u[1],u[2],He),o.opacity=u[3]}d.baseColorTexture!==void 0&&l.push(t.assignTexture(o,"map",d.baseColorTexture,xe)),o.metalness=d.metallicFactor!==void 0?d.metallicFactor:1,o.roughness=d.roughnessFactor!==void 0?d.roughnessFactor:1,d.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(o,"metalnessMap",d.metallicRoughnessTexture)),l.push(t.assignTexture(o,"roughnessMap",d.metallicRoughnessTexture))),r=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,o)})))}s.doubleSided===!0&&(o.side=ea);let h=s.alphaMode||Ma.OPAQUE;if(h===Ma.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===Ma.MASK&&(o.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&r!==nt&&(l.push(t.assignTexture(o,"normalMap",s.normalTexture)),o.normalScale=new ae(1,1),s.normalTexture.scale!==void 0)){let d=s.normalTexture.scale;o.normalScale.set(d,d)}if(s.occlusionTexture!==void 0&&r!==nt&&(l.push(t.assignTexture(o,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&r!==nt){let d=s.emissiveFactor;o.emissive=new $().setRGB(d[0],d[1],d[2],He)}return s.emissiveTexture!==void 0&&r!==nt&&l.push(t.assignTexture(o,"emissiveMap",s.emissiveTexture,xe)),Promise.all(l).then(function(){let d=new r(o);return s.name&&(d.name=s.name),St(d,s),t.associations.set(d,{materials:e}),s.extensions&&yn(i,d,s),d})}createUniqueName(e){let t=ce.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function s(o){return n[te.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(c){return Ic(c,o,t)})}let r=[];for(let o=0,c=e.length;o<c;o++){let l=e[o],h=ff(l),d=i[h];if(d)r.push(d.promise);else{let u;l.extensions&&l.extensions[te.KHR_DRACO_MESH_COMPRESSION]?u=s(l):u=Ic(new yt,l,t),i[h]={primitive:l,promise:u},r.push(u)}}return Promise.all(r)}loadMesh(e){let t=this,n=this.json,i=this.extensions,s=n.meshes[e],r=s.primitives,o=[];for(let c=0,l=r.length;c<l;c++){let h=r[c].material===void 0?hf(this.cache):this.getDependency("material",r[c].material);o.push(h)}return o.push(t.loadGeometries(r)),Promise.all(o).then(function(c){let l=c.slice(0,c.length-1),h=c[c.length-1],d=[];for(let p=0,f=h.length;p<f;p++){let g=h[p],m=r[p],b,y=l[p];if(m.mode===Xe.TRIANGLES||m.mode===Xe.TRIANGLE_STRIP||m.mode===Xe.TRIANGLE_FAN||m.mode===void 0)b=s.isSkinnedMesh===!0?new Si(g,y):new Ot(g,y),b.isSkinnedMesh===!0&&b.normalizeSkinWeights(),m.mode===Xe.TRIANGLE_STRIP?b.geometry=va(b.geometry,zi):m.mode===Xe.TRIANGLE_FAN&&(b.geometry=va(b.geometry,$n));else if(m.mode===Xe.LINES)b=new Ti(g,y);else if(m.mode===Xe.LINE_STRIP)b=new pn(g,y);else if(m.mode===Xe.LINE_LOOP)b=new Ri(g,y);else if(m.mode===Xe.POINTS)b=new Ci(g,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(b.geometry.morphAttributes).length>0&&uf(b,s),b.name=t.createUniqueName(s.name||"mesh_"+e),St(b,s),m.extensions&&yn(i,b,m),t.assignFinalMaterial(b),d.push(b)}for(let p=0,f=d.length;p<f;p++)t.associations.set(d[p],{meshes:e,primitives:p});if(d.length===1)return s.extensions&&yn(i,d[0],s),d[0];let u=new fn;s.extensions&&yn(i,u,s),t.associations.set(u,{meshes:e});for(let p=0,f=d.length;p<f;p++)u.add(d[p]);return u})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new un(ba.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new Qn(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),St(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,s=t.joints.length;i<s;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let s=i.pop(),r=i,o=[],c=[];for(let l=0,h=r.length;l<h;l++){let d=r[l];if(d){o.push(d);let u=new j;s!==null&&u.fromArray(s.array,l*16),c.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new Ai(o,c)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],s=i.name?i.name:"animation_"+e,r=[],o=[],c=[],l=[],h=[];for(let d=0,u=i.channels.length;d<u;d++){let p=i.channels[d],f=i.samplers[p.sampler],g=p.target,m=g.node,b=i.parameters!==void 0?i.parameters[f.input]:f.input,y=i.parameters!==void 0?i.parameters[f.output]:f.output;g.node!==void 0&&(r.push(this.getDependency("node",m)),o.push(this.getDependency("accessor",b)),c.push(this.getDependency("accessor",y)),l.push(f),h.push(g))}return Promise.all([Promise.all(r),Promise.all(o),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(d){let u=d[0],p=d[1],f=d[2],g=d[3],m=d[4],b=[];for(let y=0,v=u.length;y<v;y++){let x=u[y],_=p[y],M=f[y],S=g[y],C=m[y];if(x===void 0)continue;x.updateMatrix&&x.updateMatrix();let w=n._createAnimationTracks(x,_,M,S,C);if(w)for(let I=0;I<w.length;I++)b.push(w[I])}return new gn(s,void 0,b)})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(s){let r=n._getNodeRef(n.meshCache,i.mesh,s);return i.weights!==void 0&&r.traverse(function(o){if(o.isMesh)for(let c=0,l=i.weights.length;c<l;c++)o.morphTargetInfluences[c]=i.weights[c]}),r})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],s=n._loadNodeShallow(e),r=[],o=i.children||[];for(let l=0,h=o.length;l<h;l++)r.push(n.getDependency("node",o[l]));let c=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(r),c]).then(function(l){let h=l[0],d=l[1],u=l[2];u!==null&&h.traverse(function(p){p.isSkinnedMesh&&p.bind(u,mf)});for(let p=0,f=d.length;p<f;p++)h.add(d[p]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let s=t.nodes[e],r=s.name?i.createUniqueName(s.name):"",o=[],c=i._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&o.push(c),s.camera!==void 0&&o.push(i.getDependency("camera",s.camera).then(function(l){return i._getNodeRef(i.cameraCache,s.camera,l)})),i._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){o.push(l)}),this.nodeCache[e]=Promise.all(o).then(function(l){let h;if(s.isBone===!0?h=new jn:l.length>1?h=new fn:l.length===1?h=l[0]:h=new ge,h!==l[0])for(let d=0,u=l.length;d<u;d++)h.add(l[d]);if(s.name&&(h.userData.name=s.name,h.name=r),St(h,s),s.extensions&&yn(n,h,s),s.matrix!==void 0){let d=new j;d.fromArray(s.matrix),h.applyMatrix4(d)}else s.translation!==void 0&&h.position.fromArray(s.translation),s.rotation!==void 0&&h.quaternion.fromArray(s.rotation),s.scale!==void 0&&h.scale.fromArray(s.scale);return i.associations.has(h)||i.associations.set(h,{}),i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,s=new fn;n.name&&(s.name=i.createUniqueName(n.name)),St(s,n),n.extensions&&yn(t,s,n);let r=n.nodes||[],o=[];for(let c=0,l=r.length;c<l;c++)o.push(i.getDependency("node",r[c]));return Promise.all(o).then(function(c){for(let h=0,d=c.length;h<d;h++)s.add(c[h]);let l=h=>{let d=new Map;for(let[u,p]of i.associations)(u instanceof et||u instanceof $e)&&d.set(u,p);return h.traverse(u=>{let p=i.associations.get(u);p!=null&&d.set(u,p)}),d};return i.associations=l(s),s})}_createAnimationTracks(e,t,n,i,s){let r=[],o=e.name?e.name:e.uuid,c=[];Gt[s.path]===Gt.weights?e.traverse(function(u){u.morphTargetInfluences&&c.push(u.name?u.name:u.uuid)}):c.push(o);let l;switch(Gt[s.path]){case Gt.weights:l=it;break;case Gt.rotation:l=st;break;case Gt.translation:case Gt.scale:l=rt;break;default:switch(n.itemSize){case 1:l=it;break;case 2:case 3:default:l=rt;break}break}let h=i.interpolation!==void 0?lf[i.interpolation]:cn,d=this._getArrayFromAccessor(n);for(let u=0,p=c.length;u<p;u++){let f=new l(c[u]+"."+Gt[s.path],t.array,d,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(f),r.push(f)}return r}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Ka(t.constructor),i=new Float32Array(t.length);for(let s=0,r=t.length;s<r;s++)i[s]=t[s]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof st?Xa:Zs;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function gf(a,e,t){let n=e.attributes,i=new We;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],c=o.min,l=o.max;if(c!==void 0&&l!==void 0){if(i.set(new A(c[0],c[1],c[2]),new A(l[0],l[1],l[2])),o.normalized){let h=Ka(ti[o.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let s=e.targets;if(s!==void 0){let o=new A,c=new A;for(let l=0,h=s.length;l<h;l++){let d=s[l];if(d.POSITION!==void 0){let u=t.json.accessors[d.POSITION],p=u.min,f=u.max;if(p!==void 0&&f!==void 0){if(c.setX(Math.max(Math.abs(p[0]),Math.abs(f[0]))),c.setY(Math.max(Math.abs(p[1]),Math.abs(f[1]))),c.setZ(Math.max(Math.abs(p[2]),Math.abs(f[2]))),u.normalized){let g=Ka(ti[u.componentType]);c.multiplyScalar(g)}o.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}a.boundingBox=i;let r=new De;i.getCenter(r.center),r.radius=i.min.distanceTo(i.max)/2,a.boundingSphere=r}function Ic(a,e,t){let n=e.attributes,i=[];function s(r,o){return t.getDependency("accessor",r).then(function(c){a.setAttribute(o,c)})}for(let r in n){let o=qa[r]||r.toLowerCase();o in a.attributes||i.push(s(n[r],o))}if(e.indices!==void 0&&!a.index){let r=t.getDependency("accessor",e.indices).then(function(o){a.setIndex(o)});i.push(r)}return ke.workingColorSpace!==He&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ke.workingColorSpace}" not supported.`),St(a,e),gf(a,e,t),Promise.all(i).then(function(){return e.targets!==void 0?df(a,e.targets,t):a})}function bf(a){if(!a)return;let e=a.bones.findIndex(t=>/(?:^|[_.: -])(?:hips?|pelvis)$/i.test(t.userData.name||t.name));if(e>=0)return a.boneInverses[e].clone().invert().elements[12]}function yf(a){let e=a.name.toLowerCase(),t=e.replace(/left|right|(^|[_. -])[lr](?=$|[_. -])/,"$1*");return t!==e?t+"/"+a.primitiveIndex:a.material.uuid+"/"+a.v+"/"+a.faces}function kc(a){let{e,parts:t,normals:n}=a,i=new j,s=new A,r=new Map,o=[],c=1/0,l=-1/0;for(let m of t){let b=3*m.begin,y=b+3*m.v,v=m.skin?m.mesh.bindMatrix:m.restMatrix,x=!v.equals(i);n.set(m.neutral||a.input.subarray(b,y),b);let _=1/0,M=-1/0;for(let S=b;S<y;S+=3)x&&s.fromArray(n,S).applyMatrix4(v).toArray(n,S),_=Math.min(_,n[S]),M=Math.max(M,n[S]);c=Math.min(c,_),l=Math.max(l,M),r.has(m.skin)||r.set(m.skin,bf(m.skin)),o.push({lo:_,hi:M})}let h=l-c;if(!Number.isFinite(h)||!h)return e.ch_normals(0),0;let d=(c+l)*.5,u=Math.abs(d)<h*.001?0:d,p=h*1e-5,f=0,g=new Map;for(let[m,b]of t.entries()){let y=r.get(b.skin)??u,{lo:v,hi:x}=o[m];if(v<y-p&&x>y+p)f+=e.ch_mirror_map(m,m,y,h);else{let _=yf(b);g.has(_)||g.set(_,[]),g.get(_).push({i:m,plane:y,lo:v,hi:x})}}for(let m of g.values()){if(m.length!==2)continue;let[b,y]=m;Math.abs(b.plane-y.plane)>p||(b.hi+b.lo-2*b.plane)*(y.hi+y.lo-2*y.plane)>=0||Math.max(Math.abs(b.lo+y.hi-2*b.plane),Math.abs(b.hi+y.lo-2*b.plane))>h*.02||(f+=e.ch_mirror_map(b.i,y.i,b.plane,h))}return e.ch_normals(0),f}var $s=function(){var a="b9H79Tebbbetm9Geueu9Geub9Gbb9Gsuuuuuuuuuuuu99uueu9Gvuuuuub9Gruuuuuuub9Gvuuuuue999Gvuuuuueu9Gquuuuuuu99uueu9Gwuuuuuu99ueu9Giuuue999Gluuuueu9GiuuueuiOHdilvorlwiDqkbxxbelve9Weiiviebeoweuec:G:Pdkr:Tewo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbz9TW79O9V9Wt9F79P9T9W29P9M95br8E9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9OcttV9P9I91tW7bwQ9TW79O9V9Wt9F79P9T9W29P9M959q9V9P9Ut7bDX9TW79O9V9Wt9F79P9T9W29P9M959t9J9H2Wbqa9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9Wbkl79IV9RbxDwebcekdzsq;B:xeHdbkM9Hi8Au8A99Au8Jjjjjbc;W;qb9Rgs8Kjjjjbcbhzascxfcbc;Kbz:ojjjb8AdnabaeSmbabaeadcdtz:njjjb8AkdndnamcdGmbascxfhHcbhOxekasalcrfci4gecbyd:m:jjjbHjjjjbbgABdxasceBd2aAcbaez:ojjjbhCcbhlcbhednadTmbcbhlabheadhAinaCaeydbgXci4fgQaQRbbgQceaXcrGgXtV86bbaQcu7aX4ceGalfhlaeclfheaAcufgAmbkcualcdtalcFFFFi0EhekascCfhHasaecbyd:m:jjjbHjjjjbbgOBdzascdBd2alcd4alfhXcehAinaAgecethAaeaX6mbkcdhzcbhLascuaecdtgAaecFFFFi0Ecbyd:m:jjjbHjjjjbbgXBdCasciBd2aXcFeaAz:ojjjbhKdnadTmbaecufhYcbh8AindndnaKabaLcdtfgEydbgQc:v;t;h;Ev2aYGgXcdtfgCydbgAcuSmbceheinaOaAcdtfydbaQSmdaXaefhAaecefheaKaAaYGgXcdtfgCydbgAcu9hmbkkaOa8AcdtfaQBdbaCa8ABdba8AhAa8Acefh8AkaEaABdbaLcefgLad9hmbkkaKcbyd1:jjjbH:bjjjbbascdBd2kcbh3aHcualcefgecdtaecFFFFi0Ecbyd:m:jjjbHjjjjbbg5Bdbasa5BdlasazceVgeBd2ascxfaecdtfcuadcitadcFFFFe0Ecbyd:m:jjjbHjjjjbbg8EBdbasa8EBdwasazcdfgeBd2asclfabadalcbz:cjjjbascxfaecdtfcualcdtgealcFFFFi0Eg8Fcbyd:m:jjjbHjjjjbbgABdbasazcifgXBd2ascxfaXcdtfa8Fcbyd:m:jjjbHjjjjbbgaBdbasazclVBd2aAaaaialavaOascxfz:djjjbalcbyd:m:jjjbHjjjjbbhCascxfasyd2ghcdtfaCBdbasahcefgXBd2ascxfaXcdtfa8Fcbyd:m:jjjbHjjjjbbgXBdbasahcdfgQBd2ascxfaQcdtfa8Fcbyd:m:jjjbHjjjjbbgQBdbasahcifggBd2aXcFeaez:ojjjbh8JaQcFeaez:ojjjbh8KdnalTmba8Ecwfh8Lindna5a3gQcefg3cdtfydbgKa5aQcdtgefydbgXSmbaKaX9Rhza8EaXcitfhHa8Kaefh8Ma8JaefhEcbhYindndnaHaYcitfydbg8AaQ9hmbaEaQBdba8MaQBdbxekdna5a8Acdtg8NfgeclfydbgXaeydbgeSmba8EaecitgKfydbaQSmeaXae9Rhyaecu7aXfhLa8LaKfhXcbheinaLaeSmeaecefheaXydbhKaXcwfhXaKaQ9hmbkaeay6meka8Ka8NfgeaQa8AaeydbcuSEBdbaEa8AaQaEydbcuSEBdbkaYcefgYaz9hmbkka3al9hmbkaAhXaahQa8KhKa8JhYcbheindndnaeaXydbg8A9hmbdnaeaQydbg8A9hmbaYydbh8AdnaKydbgLcu9hmba8Acu9hmbaCaefcb86bbxikaCaefhEdnaeaLSmbaea8ASmbaEce86bbxikaEcl86bbxdkdnaeaaa8AcdtgLfydb9hmbdnaKydbgEcuSmbaeaESmbaYydbgzcuSmbaeazSmba8KaLfydbgHcuSmbaHa8ASmba8JaLfydbgLcuSmbaLa8ASmbdnaAaEcdtfydbg8AaAaLcdtfydb9hmba8AaAazcdtfydbgLSmbaLaAaHcdtfydb9hmbaCaefcd86bbxlkaCaefcl86bbxikaCaefcl86bbxdkaCaefcl86bbxekaCaefaCa8AfRbb86bbkaXclfhXaQclfhQaKclfhKaYclfhYalaecefge9hmbkdnaqTmbdndnaOTmbaOheaAhXalhQindnaqaeydbfRbbTmbaCaXydbfcl86bbkaeclfheaXclfhXaQcufgQmbxdkkaAhealhXindnaqRbbTmbaCaeydbfcl86bbkaqcefhqaeclfheaXcufgXmbkkaAhealhQaChXindnaCaeydbfRbbcl9hmbaXcl86bbkaeclfheaXcefhXaQcufgQmbkkamceGTmbaChealhXindnaeRbbce9hmbaecl86bbkaecefheaXcufgXmbkkascxfagcdtfcualcx2alc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbg3BdbasahclfgHBd2a3aialavaOz:ejjjbh8PdndnaDmbcbhgcbh8Lxekcbh8LawhecbhXindnaeIdbJbbbb9ETmbasc;Wbfa8LcdtfaXBdba8Lcefh8LkaeclfheaDaXcefgX9hmbkascxfaHcdtfcua8Lal2gecdtaecFFFFi0Ecbyd:m:jjjbHjjjjbbggBdbasahcvfgHBd2alTmba8LTmbarcd4hEdnaOTmba8Lcdthzcbh8AaghLinaoaOa8AcdtfydbaE2cdtfhYasc;WbfheaLhXa8LhQinaXaYaeydbcdtgKfIdbawaKfIdbNUdbaeclfheaXclfhXaQcufgQmbkaLazfhLa8Acefg8Aal9hmbxdkka8Lcdthzcbh8AaghLinaoa8AaE2cdtfhYasc;WbfheaLhXa8LhQinaXaYaeydbcdtgKfIdbawaKfIdbNUdbaeclfheaXclfhXaQcufgQmbkaLazfhLa8Acefg8Aal9hmbkkascxfaHcdtfcualc8S2gealc;D;O;f8U0EgQcbyd:m:jjjbHjjjjbbgXBdbasaHcefgKBd2aXcbaez:ojjjbhqdndndna8LTmbascxfaKcdtfaQcbyd:m:jjjbHjjjjbbgvBdbasaHcdfgXBd2avcbaez:ojjjb8AascxfaXcdtfcua8Lal2gecltgXaecFFFFb0Ecbyd:m:jjjbHjjjjbbgiBdbasaHcifBd2aicbaXz:ojjjb8AadmexdkcbhvcbhiadTmekcbhYabhXindna3aXclfydbg8Acx2fgeIdba3aXydbgLcx2fgQIdbgI:tg8Ra3aXcwfydbgEcx2fgKIdlaQIdlg8S:tgRNaKIdbaI:tg8UaeIdla8S:tg8VN:tg8Wa8WNa8VaKIdwaQIdwg8X:tg8YNaRaeIdwa8X:tg8VN:tgRaRNa8Va8UNa8Ya8RN:tg8Ra8RNMM:rg8UJbbbb9ETmba8Wa8U:vh8Wa8Ra8U:vh8RaRa8U:vhRkaqaAaLcdtfydbc8S2fgeaRa8U:rg8UaRNNg8VaeIdbMUdbaea8Ra8Ua8RNg8ZNg8YaeIdlMUdlaea8Wa8Ua8WNg80Ng81aeIdwMUdwaea8ZaRNg8ZaeIdxMUdxaea80aRNgBaeIdzMUdzaea80a8RNg80aeIdCMUdCaeaRa8Ua8Wa8XNaRaINa8Sa8RNMM:mg8SNgINgRaeIdKMUdKaea8RaINg8RaeId3MUd3aea8WaINg8WaeIdaMUdaaeaIa8SNgIaeId8KMUd8Kaea8UaeIdyMUdyaqaAa8Acdtfydbc8S2fgea8VaeIdbMUdbaea8YaeIdlMUdlaea81aeIdwMUdwaea8ZaeIdxMUdxaeaBaeIdzMUdzaea80aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdyaqaAaEcdtfydbc8S2fgea8VaeIdbMUdbaea8YaeIdlMUdlaea81aeIdwMUdwaea8ZaeIdxMUdxaeaBaeIdzMUdzaea80aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdyaXcxfhXaYcifgYad6mbkcbhzabhLinabazcdtfh8AcbhXinaCa8AaXc;a1jjbfydbcdtfydbgQfRbbhedndnaCaLaXfydbgKfRbbgYc99fcFeGcpe0mbaec99fcFeGc;:e6mekdnaYcufcFeGce0mba8JaKcdtfydbaQ9hmekdnaecufcFeGce0mba8KaQcdtfydbaK9hmekdnaYcv2aefc:G1jjbfRbbTmbaAaQcdtfydbaAaKcdtfydb0mekJbbacJbbacJbbjZaecFeGceSEaYceSEh80dna3a8AaXc;e1jjbfydbcdtfydbcx2fgeIdwa3aKcx2fgYIdwg8S:tg8Wa3aQcx2fgEIdwa8S:tgRaRNaEIdbaYIdbg8X:tg8Ra8RNaEIdlaYIdlg8V:tg8Ua8UNMMgINa8WaRNaeIdba8X:tg81a8RNa8UaeIdla8V:tg8ZNMMg8YaRN:tg8Wa8WNa81aINa8Ya8RN:tgRaRNa8ZaINa8Ya8UN:tg8Ra8RNMM:rg8UJbbbb9ETmba8Wa8U:vh8Wa8Ra8U:vh8RaRa8U:vhRkaqaAaKcdtfydbc8S2fgeaRa80aI:rNg8UaRNNg8YaeIdbMUdbaea8Ra8Ua8RNg80Ng81aeIdlMUdlaea8Wa8Ua8WNgINg8ZaeIdwMUdwaea80aRNg80aeIdxMUdxaeaIaRNgBaeIdzMUdzaeaIa8RNg83aeIdCMUdCaeaRa8Ua8Wa8SNaRa8XNa8Va8RNMM:mg8SNgINgRaeIdKMUdKaea8RaINg8RaeId3MUd3aea8WaINg8WaeIdaMUdaaeaIa8SNgIaeId8KMUd8Kaea8UaeIdyMUdyaqaAaQcdtfydbc8S2fgea8YaeIdbMUdbaea81aeIdlMUdlaea8ZaeIdwMUdwaea80aeIdxMUdxaeaBaeIdzMUdzaea83aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdykaXclfgXcx9hmbkaLcxfhLazcifgzad6mbka8LTmbcbhLinJbbbbh8Xa3abaLcdtfgeclfydbgEcx2fgXIdwa3aeydbgzcx2fgQIdwg8Z:tg8Ra8RNaXIdbaQIdbgB:tg8Wa8WNaXIdlaQIdlg83:tg8Ua8UNMMg80a3aecwfydbgHcx2fgeIdwa8Z:tgINa8Ra8RaINa8WaeIdbaB:tg8SNa8UaeIdla83:tg8VNMMgRN:tJbbbbJbbjZa80aIaINa8Sa8SNa8Va8VNMMg81NaRaRN:tg8Y:va8YJbbbb9BEg8YNhUa81a8RNaIaRN:ta8YNh85a80a8VNa8UaRN:ta8YNh86a81a8UNa8VaRN:ta8YNh87a80a8SNa8WaRN:ta8YNh88a81a8WNa8SaRN:ta8YNh89a8Wa8VNa8Sa8UN:tgRaRNa8UaINa8Va8RN:tgRaRNa8Ra8SNaIa8WN:tgRaRNMM:rJbbbZNhRagaza8L2gwcdtfhXagaHa8L2g8NcdtfhQagaEa8L2g5cdtfhKa8Z:mh8:a83:mhZaB:mhncbhYa8Lh8AJbbbbh8VJbbbbh8YJbbbbh80Jbbbbh81Jbbbbh8ZJbbbbhBJbbbbh83JbbbbhcJbbbbh9cinasc;WbfaYfgecwfaRa85aKIdbaXIdbgI:tg8UNaUaQIdbaI:tg8SNMg8RNUdbaeclfaRa87a8UNa86a8SNMg8WNUdbaeaRa89a8UNa88a8SNMg8UNUdbaecxfaRa8:a8RNaZa8WNaIana8UNMMMgINUdbaRa8Ra8WNNa81Mh81aRa8Ra8UNNa8ZMh8ZaRa8Wa8UNNaBMhBaRaIaINNa8XMh8XaRa8RaINNa8VMh8VaRa8WaINNa8YMh8YaRa8UaINNa80Mh80aRa8Ra8RNNa83Mh83aRa8Wa8WNNacMhcaRa8Ua8UNNa9cMh9caXclfhXaKclfhKaQclfhQaYczfhYa8Acufg8Ambkavazc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyavaEc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyavaHc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyaiawcltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaia5cltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaia8Ncltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaLcifgLad6mbkkcbhQdndnamcwGgJmbJbbbbh8Vcbh9ecbhocbhhxekcbh9ea8Fcbyd:m:jjjbHjjjjbbhhascxfasyd2gecdtfahBdbasaecefgXBd2ascxfaXcdtfcuahalabadaAz:fjjjbgKcltaKcjjjjiGEcbyd:m:jjjbHjjjjbbgoBdbasaecdfBd2aoaKaha3alz:gjjjbJFFuuh8VaKTmbaoheaKhXinaeIdbgRa8Va8VaR9EEh8VaeclfheaXcufgXmbkaKh9ekasydlhTdnalTmbaTclfheaTydbhKaChXalhYcbhQincbaeydbg8AaK9RaXRbbcpeGEaQfhQaXcefhXaeclfhea8AhKaYcufgYmbkaQce4hQkcuadaQ9RcifgScx2aSc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbhDascxfasyd2g9hcdtfaDBdbasa9hcefgeBd2ascxfaecdtfcuaScdtaScFFFFi0Ecbyd:m:jjjbHjjjjbbgrBdbasa9hcdfgeBd2ascxfaecdtfa8Fcbyd:m:jjjbHjjjjbbgyBdbasa9hcifgeBd2ascxfaecdtfalcbyd:m:jjjbHjjjjbbg9iBdbasa9hclfg6Bd2axaxNa8PJbbjZamclGEgUaUN:vh9cJbbbbhcdnadak9nmbdnaSci6mba8Lclth9kaDcwfh0Jbbbbh83JbbbbhcinasclfabadalaAz:cjjjbabhzcbh8Ecbh8Finaba8FcdtfhHcbheindnaAazaefydbgQcdtgEfydbgYaAaHaec;q1jjbfydbcdtfydbgXcdtgwfydbg8ASmbaCaXfRbbgLcv2aCaQfRbbgKfc;G1jjbfRbbg5aKcv2aLfg8Nc;G1jjbfRbbg8MVcFeGTmbdna8AaY9nmba8Nc:G1jjbfRbbcFeGmekaKcufhYdnaKaL9hmbaYcFeGce0mba8JaEfydbaX9hmekdndnaKclSmbaLcl9hmekdnaYcFeGce0mba8JaEfydbaX9hmdkaLcufcFeGce0mba8KawfydbaQ9hmekaDa8Ecx2fgKaXaQa8McFeGgYEBdlaKaQaXaYEBdbaKaYa5Gcb9hBdwa8Ecefh8Ekaeclfgecx9hmbkdna8Fcifg8Fad9pmbazcxfhza8EcifaS9nmekka8ETmdcbhLinaqaAaDaLcx2fgKydbgYcdtgzfydbc8S2fgeIdwa3aKydlg8Acx2fgXIdwg8WNaeIdzaXIdbg8UNaeIdaMgRaRMMa8WNaeIdlaXIdlgINaeIdCa8WNaeId3MgRaRMMaINaeIdba8UNaeIdxaINaeIdKMgRaRMMa8UNaeId8KMMM:lhRJbbbbJbbjZaeIdyg8R:va8RJbbbb9BEh8RdndnaKydwgEmbJFFuuh8YxekJbbbbJbbjZaqaAa8Acdtfydbc8S2fgeIdyg8S:va8SJbbbb9BEaeIdwa3aYcx2fgXIdwg8SNaeIdzaXIdbg8XNaeIdaMg8Ya8YMMa8SNaeIdlaXIdlg8YNaeIdCa8SNaeId3Mg8Sa8SMMa8YNaeIdba8XNaeIdxa8YNaeIdKMg8Sa8SMMa8XNaeId8KMMM:lNh8Yka8RaRNh80dna8LTmbavaYc8S2fgQIdwa8WNaQIdza8UNaQIdaMgRaRMMa8WNaQIdlaINaQIdCa8WNaQId3MgRaRMMaINaQIdba8UNaQIdxaINaQIdKMgRaRMMa8UNaQId8KMMMhRaga8Aa8L2gHcdtfhXaiaYa8L2gwcltfheaQIdyh8Sa8LhQinaXIdbg8Ra8Ra8SNaecxfIdba8WaecwfIdbNa8UaeIdbNaIaeclfIdbNMMMg8Ra8RM:tNaRMhRaXclfhXaeczfheaQcufgQmbkdndnaEmbJbbbbh8Rxekava8Ac8S2fgQIdwa3aYcx2fgeIdwg8UNaQIdzaeIdbgINaQIdaMg8Ra8RMMa8UNaQIdlaeIdlg8SNaQIdCa8UNaQId3Mg8Ra8RMMa8SNaQIdbaINaQIdxa8SNaQIdKMg8Ra8RMMaINaQId8KMMMh8RagawcdtfhXaiaHcltfheaQIdyh8Xa8LhQinaXIdbg8Wa8Wa8XNaecxfIdba8UaecwfIdbNaIaeIdbNa8SaeclfIdbNMMMg8Wa8WM:tNa8RMh8RaXclfhXaeczfheaQcufgQmbka8R:lh8Rka80aR:lMh80a8Ya8RMh8YaCaYfRbbcd9hmbdna8Ka8Ja8Jazfydba8ASEaaazfydbgHcdtfydbgzcu9hmbaaa8AcdtfydbhzkavaHc8S2fgQIdwa3azcx2fgeIdwg8WNaQIdzaeIdbg8UNaQIdaMgRaRMMa8WNaQIdlaeIdlgINaQIdCa8WNaQId3MgRaRMMaINaQIdba8UNaQIdxaINaQIdKMgRaRMMa8UNaQId8KMMMhRagaza8L2gwcdtfhXaiaHa8L2g8NcltfheaQIdyh8Sa8LhQinaXIdbg8Ra8Ra8SNaecxfIdba8WaecwfIdbNa8UaeIdbNaIaeclfIdbNMMMg8Ra8RM:tNaRMhRaXclfhXaeczfheaQcufgQmbkdndnaEmbJbbbbh8Rxekavazc8S2fgQIdwa3aHcx2fgeIdwg8UNaQIdzaeIdbgINaQIdaMg8Ra8RMMa8UNaQIdlaeIdlg8SNaQIdCa8UNaQId3Mg8Ra8RMMa8SNaQIdbaINaQIdxa8SNaQIdKMg8Ra8RMMaINaQId8KMMMh8Raga8NcdtfhXaiawcltfheaQIdyh8Xa8LhQinaXIdbg8Wa8Wa8XNaecxfIdba8UaecwfIdbNaIaeIdbNa8SaeclfIdbNMMMg8Wa8WM:tNa8RMh8RaXclfhXaeczfheaQcufgQmbka8R:lh8Rka80aR:lMh80a8Ya8RMh8YkaKa80a8Ya80a8Y9FgeEUdwaKa8AaYaeaETVgeEBdlaKaYa8AaeEBdbaLcefgLa8E9hmbkasc;Wbfcbcj;qbz:ojjjb8Aa0hea8EhXinasc;WbfaeydbcA4cF8FGgQcFAaQcFA6EcdtfgQaQydbcefBdbaecxfheaXcufgXmbkcbhecbhXinasc;WbfaefgQydbhKaQaXBdbaKaXfhXaeclfgecj;qb9hmbkcbhea0hXinasc;WbfaXydbcA4cF8FGgQcFAaQcFA6EcdtfgQaQydbgQcefBdbaraQcdtfaeBdbaXcxfhXa8Eaecefge9hmbkadak9RgQci9Uh9mdnalTmbcbheayhXinaXaeBdbaXclfhXalaecefge9hmbkkcbh9na9icbalz:ojjjbh8FaQcO9Uh9oa9mce4h9pasydwh9qcbh8Mcbh5dninaDara5cdtfydbcx2fg8NIdwgRa9c9Emea8Ma9m9pmeJFFuuh8Rdna9pa8E9pmbaDara9pcdtfydbcx2fIdwJbb;aZNh8RkdnaRa8R9ETmbaRac9ETmba8Ma9o0mdkdna8FaAa8NydlgHcdtg9rfydbgKfg9sRbba8FaAa8Nydbgzcdtg9tfydbgefg9uRbbVmbaCazfRbbh9vdnaTaecdtfgXclfydbgQaXydbgXSmbaQaX9RhYa3aKcx2fhLa3aecx2fhEa9qaXcitfhecbhXcehwdnindnayaeydbcdtfydbgQaKSmbayaeclfydbcdtfydbg8AaKSmbaQa8ASmba3a8Acx2fg8AIdba3aQcx2fgQIdbg8W:tgRaEIdlaQIdlg8U:tg8XNaEIdba8W:tg8Ya8AIdla8U:tg8RN:tgIaRaLIdla8U:tg80NaLIdba8W:tg81a8RN:tg8UNa8RaEIdwaQIdwg8S:tg8ZNa8Xa8AIdwa8S:tg8WN:tg8Xa8RaLIdwa8S:tgBNa80a8WN:tg8RNa8Wa8YNa8ZaRN:tg8Sa8Wa81NaBaRN:tgRNMMaIaINa8Xa8XNa8Sa8SNMMa8Ua8UNa8Ra8RNaRaRNMMN:rJbbj8:N9FmdkaecwfheaXcefgXaY6hwaYaX9hmbkkawceGTmba9pcefh9pxekdndndndna9vc9:fPdebdkazheinayaecdtgefaHBdbaaaefydbgeaz9hmbxikkdna8Ka8Ja8Ja9tfydbaHSEaaa9tfydbgzcdtfydbgecu9hmbaaa9rfydbhekaya9tfaHBdbaehHkayazcdtfaHBdbka9uce86bba9sce86bba8NIdwgRacacaR9DEhca9ncefh9ncecda9vceSEa8Mfh8Mka5cefg5a8E9hmbkka9nTmddnalTmbcbh8AcbhEindnayaEcdtgefydbgQaESmbaAaQcdtfydbhzdnaEaAaefydb9hgHmbaqazc8S2fgeaqaEc8S2fgXIdbaeIdbMUdbaeaXIdlaeIdlMUdlaeaXIdwaeIdwMUdwaeaXIdxaeIdxMUdxaeaXIdzaeIdzMUdzaeaXIdCaeIdCMUdCaeaXIdKaeIdKMUdKaeaXId3aeId3MUd3aeaXIdaaeIdaMUdaaeaXId8KaeId8KMUd8KaeaXIdyaeIdyMUdyka8LTmbavaQc8S2fgeavaEc8S2gwfgXIdbaeIdbMUdbaeaXIdlaeIdlMUdlaeaXIdwaeIdwMUdwaeaXIdxaeIdxMUdxaeaXIdzaeIdzMUdzaeaXIdCaeIdCMUdCaeaXIdKaeIdKMUdKaeaXId3aeId3MUd3aeaXIdaaeIdaMUdaaeaXId8KaeId8KMUd8KaeaXIdyaeIdyMUdya9kaQ2hLaihXa8LhKinaXaLfgeaXa8AfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaHmbJbbbbJbbjZaqawfgeIdygR:vaRJbbbb9BEaeIdwa3azcx2fgXIdwgRNaeIdzaXIdbg8RNaeIdaMg8Wa8WMMaRNaeIdlaXIdlg8WNaeIdCaRNaeId3MgRaRMMa8WNaeIdba8RNaeIdxa8WNaeIdKMgRaRMMa8RNaeId8KMMM:lNgRa83a83aR9DEh83ka8Aa9kfh8AaEcefgEal9hmbkcbhXa8JheindnaeydbgQcuSmbdnaXayaQcdtgKfydbgQ9hmbcuhQa8JaKfydbgKcuSmbayaKcdtfydbhQkaeaQBdbkaeclfhealaXcefgX9hmbkcbhXa8KheindnaeydbgQcuSmbdnaXayaQcdtgKfydbgQ9hmbcuhQa8KaKfydbgKcuSmbayaKcdtfydbhQkaeaQBdbkaeclfhealaXcefgX9hmbkka83aca8LEh83cbhKabhecbhYindnayaeydbcdtfydbgXayaeclfydbcdtfydbgQSmbaXayaecwfydbcdtfydbg8ASmbaQa8ASmbabaKcdtfgLaXBdbaLcwfa8ABdbaLclfaQBdbaKcifhKkaecxfheaYcifgYad6mbkdndnaJTmbaKak9nmba8Va839FTmbcbhdabhecbhXindnaoahaeydbgQcdtfydbcdtfIdba839ETmbabadcdtfgYaQBdbaYclfaeclfydbBdbaYcwfaecwfydbBdbadcifhdkaecxfheaXcifgXaK6mbkJFFuuh8Va9eTmeaohea9ehXJFFuuhRinaeIdbg8RaRaRa8R9EEg8WaRa8Ra839EgQEhRa8Wa8VaQEh8VaeclfheaXcufgXmbxdkkaKhdkadak0mbxdkkasclfabadalaAz:cjjjbkdndnadak0mbadhXxekdnaJmbadhXxekdna8Va9c9FmbadhXxekina8VJbb;aZNgRa9caRa9c9DEh8WJbbbbhRdna9eTmbaohea9ehAinaeIdbg8RaRa8Ra8W9FEaRa8RaR9EEhRaeclfheaAcufgAmbkkcbhXabhecbhAindnaoahaeydbgQcdtfydbcdtfIdba8W9ETmbabaXcdtfgKaQBdbaKclfaeclfydbBdbaKcwfaecwfydbBdbaXcifhXkaecxfheaAcifgAad6mbkJFFuuh8Vdna9eTmbaohea9ehAJFFuuh8RinaeIdbg8Ua8Ra8Ra8U9EEgIa8Ra8Ua8W9EgQEh8RaIa8VaQEh8VaeclfheaAcufgAmbkkdnaXad9hmbadhXxdkaRacacaR9DEhcaXak9nmeaXhda8Va9c9FmbkkdnamcjjjjlGTmbaOmbaXTmbcbh8AabheinaCaeydbgKfRbbc3thLaecwfgEydbhAdndna8JaKcdtgHfydbaeclfgzydbgQSmbcbhYa8KaQcdtfydbaK9hmekcjjjj94hYkaeaLaYVaKVBdbaCaQfRbbc3thLdndna8JaQcdtfydbaASmbcbhYa8KaAcdtfydbaQ9hmekcjjjj94hYkazaLaYVaQVBdbaCaAfRbbc3thYdndna8JaAcdtfydbaKSmbcbhQa8KaHfydbaA9hmekcjjjj94hQkaEaYaQVaAVBdbaecxfhea8Acifg8AaX6mbkkdnaOTmbaXTmbaXheinabaOabydbcdtfydbBdbabclfhbaecufgembkkdnaPTmbaPaUac:rNUdbka9hcdtascxffcxfhednina6Tmeaeydbcbyd1:jjjbH:bjjjbbaec98fhea6cufh6xbkkasc;W;qbf8KjjjjbaXk;Yieouabydlhvabydbclfcbaicdtz:ojjjbhoadci9UhrdnadTmbdnalTmbaehwadhDinaoalawydbcdtfydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbxdkkaehwadhDinaoawydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbkkdnaiTmbcbhDaohwinawydbhqawaDBdbawclfhwaqaDfhDaicufgimbkkdnadci6mbinaecwfydbhwaeclfydbhDaeydbhidnalTmbalawcdtfydbhwalaDcdtfydbhDalaicdtfydbhikavaoaicdtfgqydbcitfaDBdbavaqydbcitfawBdlaqaqydbcefBdbavaoaDcdtfgqydbcitfawBdbavaqydbcitfaiBdlaqaqydbcefBdbavaoawcdtfgwydbcitfaiBdbavawydbcitfaDBdlawawydbcefBdbaecxfhearcufgrmbkkabydbcbBdbk:todDue99aicd4aifhrcehwinawgDcethwaDar6mbkcuaDcdtgraDcFFFFi0Ecbyd:m:jjjbHjjjjbbhwaoaoyd9GgqcefBd9GaoaqcdtfawBdbawcFearz:ojjjbhkdnaiTmbalcd4hlaDcufhxcbhminamhDdnavTmbavamcdtfydbhDkcbadaDal2cdtfgDydlgwawcjjjj94SEgwcH4aw7c:F:b:DD2cbaDydbgwawcjjjj94SEgwcH4aw7c;D;O:B8J27cbaDydwgDaDcjjjj94SEgDcH4aD7c:3F;N8N27axGhwamcdthPdndndnavTmbakawcdtfgrydbgDcuSmeadavaPfydbal2cdtfgsIdbhzcehqinaqhrdnadavaDcdtfydbal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmlkarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbxdkkakawcdtfgrydbgDcuSmbadamal2cdtfgsIdbhzcehqinaqhrdnadaDal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmikarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbkkaramBdbamhDkabaPfaDBdbamcefgmai9hmbkkakcbyd1:jjjbH:bjjjbbaoaoyd9GcufBd9GdnaeTmbaiTmbcbhDaehwinawaDBdbawclfhwaiaDcefgD9hmbkcbhDaehwindnaDabydbgrSmbawaearcdtfgrydbBdbaraDBdbkawclfhwabclfhbaiaDcefgD9hmbkkk;Qodvuv998Jjjjjbca9Rgvczfcwfcbyd11jjbBdbavcb8Pdj1jjb83izavcwfcbydN1jjbBdbavcb8Pd:m1jjb83ibdnadTmbaicd4hodnabmbdnalTmbcbhrinaealarcdtfydbao2cdtfhwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkarcefgrad9hmbxikkaocdthrcbhwincbhiinavczfaifgDaeaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkaearfheawcefgwad9hmbxdkkdnalTmbcbhrinabarcx2fgiaealarcdtfydbao2cdtfgwIdbUdbaiawIdlUdlaiawIdwUdwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkarcefgrad9hmbxdkkaocdthlcbhraehwinabarcx2fgiaearao2cdtfgDIdbUdbaiaDIdlUdlaiaDIdwUdwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkawalfhwarcefgrad9hmbkkJbbbbavIdbavIdzgk:tgqaqJbbbb9DEgqavIdlavIdCgx:tgmamaq9DEgqavIdwavIdKgm:tgPaPaq9DEhPdnabTmbadTmbJbbbbJbbjZaP:vaPJbbbb9BEhqinabaqabIdbak:tNUdbabclfgvaqavIdbax:tNUdbabcwfgvaqavIdbam:tNUdbabcxfhbadcufgdmbkkaPk:ZlewudnaeTmbcbhvabhoinaoavBdbaoclfhoaeavcefgv9hmbkkdnaiTmbcbhrinadarcdtfhwcbhDinalawaDcdtgvc;a1jjbfydbcdtfydbcdtfydbhodnabalawavfydbcdtfydbgqcdtfgkydbgvaqSmbinakabavgqcdtfgxydbgvBdbaxhkaqav9hmbkkdnabaocdtfgkydbgvaoSmbinakabavgocdtfgxydbgvBdbaxhkaoav9hmbkkdnaqaoSmbabaqaoaqao0Ecdtfaqaoaqao6EBdbkaDcefgDci9hmbkarcifgrai6mbkkdnaembcbskcbhxindnalaxcdtgvfydbax9hmbaxhodnabavfgDydbgvaxSmbaDhqinaqabavgocdtfgkydbgvBdbakhqaoav9hmbkkaDaoBdbkaxcefgxae9hmbkcbhvabhocbhkindndnavalydbgq9hmbdnavaoydbgq9hmbaoakBdbakcefhkxdkaoabaqcdtfydbBdbxekaoabaqcdtfydbBdbkaoclfhoalclfhlaeavcefgv9hmbkakk;Jiilud99duabcbaecltz:ojjjbhvdnalTmbadhoaihralhwinarcwfIdbhDarclfIdbhqavaoydbcltfgkarIdbakIdbMUdbakclfgxaqaxIdbMUdbakcwfgxaDaxIdbMUdbakcxfgkakIdbJbbjZMUdbaoclfhoarcxfhrawcufgwmbkkdnaeTmbavhraehkinarcxfgoIdbhDaocbBdbararIdbJbbbbJbbjZaD:vaDJbbbb9BEgDNUdbarclfgoaDaoIdbNUdbarcwfgoaDaoIdbNUdbarczfhrakcufgkmbkkdnalTmbinavadydbcltfgrcxfgkaicwfIdbarcwfIdb:tgDaDNaiIdbarIdb:tgDaDNaiclfIdbarclfIdb:tgDaDNMMgDakIdbgqaqaD9DEUdbadclfhdaicxfhialcufglmbkkdnaeTmbavcxfhrinabarIdbUdbarczfhrabclfhbaecufgembkkk8MbabaeadaialavcbcbcbcbcbaoarawaDz:bjjjbk8MbabaeadaialavaoarawaDaqakaxamaPz:bjjjbk:DCoDud99rue99iul998Jjjjjbc;Wb9Rgw8KjjjjbdndnarmbcbhDxekawcxfcbc;Kbz:ojjjb8Aawcuadcx2adc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbgqBdxawceBd2aqaeadaicbz:ejjjb8AawcuadcdtadcFFFFi0Egkcbyd:m:jjjbHjjjjbbgxBdzawcdBd2adcd4adfhmceheinaegicetheaiam6mbkcbhPawcuaicdtgsaicFFFFi0Ecbyd:m:jjjbHjjjjbbgzBdCawciBd2dndnar:ZgH:rJbbbZMgO:lJbbb9p9DTmbaO:Ohexekcjjjj94hekaicufhAc:bwhmcbhCadhXcbhQinaChLaeamgKcufaeaK9iEaPgDcefaeaD9kEhYdndnadTmbaYcuf:YhOaqhiaxheadhmindndnaiIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhCxekcjjjj94hCkaCcCthCdndnaiclfIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhExekcjjjj94hEkaEcqtaCVhCdndnaicwfIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhExekcjjjj94hEkaeaCaEVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:ojjjbh3cbh5cbhPindna3axaPcdtfydbgCcm4aC7c:v;t;h;Ev2gics4ai7aAGgmcdtfgEydbgecuSmbaeaCSmbcehiina3amaifaAGgmcdtfgEydbgecuSmeaicefhiaeaC9hmbkkaEaCBdba5aecuSfh5aPcefgPad9hmbxdkkazcFeasz:ojjjb8Acbh5kaDaYa5ar0giEhPaLa5aiEhCdna5arSmbaYaKaiEgmaP9Rcd9imbdndnaQcl0mbdnaX:ZgOaL:Zg8A:taY:Yg8EaD:Y:tg8Fa8EaK:Y:tgaa5:ZghaH:tNNNaOaH:taaNa8Aah:tNa8AaH:ta8FNahaO:tNM:va8EMJbbbZMgO:lJbbb9p9DTmbaO:Ohexdkcjjjj94hexekaPamfcd9Theka5aXaiEhXaQcefgQcs9hmekkdndnaCmbcihicbhDxekcbhiawakcbyd:m:jjjbHjjjjbbg5BdKawclBd2aPcuf:Yh8AdndnadTmbaqhiaxheadhmindndnaiIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhCxekcjjjj94hCkaCcCthCdndnaiclfIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhExekcjjjj94hEkaEcqtaCVhCdndnaicwfIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhExekcjjjj94hEkaeaCaEVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:ojjjbh3cbhDcbhYindndndna3axaYcdtgKfydbgCcm4aC7c:v;t;h;Ev2gics4ai7aAGgmcdtfgEydbgecuSmbcehiinaxaecdtgefydbaCSmdamaifheaicefhia3aeaAGgmcdtfgEydbgecu9hmbkkaEaYBdbaDhiaDcefhDxeka5aefydbhika5aKfaiBdbaYcefgYad9hmbkcuaDc32giaDc;j:KM;jb0EhexekazcFeasz:ojjjb8AcbhDcbhekawaecbyd:m:jjjbHjjjjbbgeBd3awcvBd2aecbaiz:ojjjbhEavcd4hKdnadTmbdnalTmbaKcdth3a5hCaqhealhmadhAinaEaCydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiamIdbaiIdxMUdxaiamclfIdbaiIdzMUdzaiamcwfIdbaiIdCMUdCaiaiIdKJbbjZMUdKaCclfhCaecxfheama3fhmaAcufgAmbxdkka5hmaqheadhCinaEamydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaiIdxJbbbbMUdxaiaiIdzJbbbbMUdzaiaiIdCJbbbbMUdCaiaiIdKJbbjZMUdKamclfhmaecxfheaCcufgCmbkkdnaDTmbaEhiaDheinaiaiIdbJbbbbJbbjZaicKfIdbgO:vaOJbbbb9BEgONUdbaiclfgmaOamIdbNUdbaicwfgmaOamIdbNUdbaicxfgmaOamIdbNUdbaiczfgmaOamIdbNUdbaicCfgmaOamIdbNUdbaic3fhiaecufgembkkcbhCawcuaDcdtgYaDcFFFFi0Egicbyd:m:jjjbHjjjjbbgeBdaawcoBd2awaicbyd:m:jjjbHjjjjbbg3Bd8KaecFeaYz:ojjjbhxdnadTmbJbbjZJbbjZa8A:vaPceSEaoNgOaONh8AaKcdthPalheina8Aaec;81jjbalEgmIdwaEa5ydbgAc32fgiIdC:tgOaONamIdbaiIdx:tgOaONamIdlaiIdz:tgOaONMMNaqcwfIdbaiIdw:tgOaONaqIdbaiIdb:tgOaONaqclfIdbaiIdl:tgOaONMMMhOdndnaxaAcdtgifgmydbcuSmba3aifIdbaO9ETmekamaCBdba3aifaOUdbka5clfh5aqcxfhqaeaPfheadaCcefgC9hmbkkabaxaYz:njjjb8AcrhikaicdthiinaiTmeaic98fgiawcxffydbcbyd1:jjjbH:bjjjbbxbkkawc;Wbf8KjjjjbaDk:Ydidui99ducbhi8Jjjjjbca9Rglczfcwfcbyd11jjbBdbalcb8Pdj1jjb83izalcwfcbydN1jjbBdbalcb8Pd:m1jjb83ibdndnaembJbbjFhvJbbjFhoJbbjFhrxekadcd4cdthwincbhdinalczfadfgDabadfIdbgvaDIdbgoaoav9EEUdbaladfgDavaDIdbgoaoav9DEUdbadclfgdcx9hmbkabawfhbaicefgiae9hmbkalIdwalIdK:thralIdlalIdC:thoalIdbalIdz:thvkJbbbbavavJbbbb9DEgvaoaoav9DEgvararav9DEk9DeeuabcFeaicdtz:ojjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk9teiucbcbyd:q:jjjbgeabcifc98GfgbBd:q:jjjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;teeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiaeydlBdlaiaeydwBdwaiaeydxBdxaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk:3eedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdxaialBdwaialBdlaialBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd:q:jjjbgeabcrfc94GfgbBd:q:jjjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik9:eiuZbhedndncbyd:q:jjjbgdaecztgi9nmbcuheadai9RcFFifcz4nbcuSmekadhekcbabae9Rcifc98Gcbyd:q:jjjbfgdBd:q:jjjbdnadZbcztge9nmbadae9RcFFifcz4nb8Akkk:Iedbcjwk1eFFuuFFuuFFuuFFuFFFuFFFuFbbbbbbbbeeebeebebbeeebebbbbbebebbbbbbbbbebbbdbbbbbbbebbbebbbdbbbbbbbbbbbeeeeebebbebbebebbbeebbbbbbbbbbbbbbbbbbbbbc1Dkxebbbdbbb:GNbb",e=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var t,n=WebAssembly.instantiate(i(a),{}).then(function(f){t=f.instance,t.exports.__wasm_call_ctors()});function i(f){for(var g=new Uint8Array(f.length),m=0;m<f.length;++m){var b=f.charCodeAt(m);g[m]=b>96?b-97:b>64?b-39:b+4}for(var y=0,m=0;m<f.length;++m)g[y++]=g[m]<60?e[g[m]]:(g[m]-60)*64+g[++m];return g.buffer.slice(0,y)}function s(f){if(!f)throw new Error("Assertion failed")}function r(f){return new Uint8Array(f.buffer,f.byteOffset,f.byteLength)}function o(f,g,m){var b=t.exports.sbrk,y=b(g.length*4),v=b(m*4),x=new Uint8Array(t.exports.memory.buffer),_=r(g);x.set(_,y);var M=f(v,y,g.length,m);x=new Uint8Array(t.exports.memory.buffer);var S=new Uint32Array(m);new Uint8Array(S.buffer).set(x.subarray(v,v+m*4)),_.set(x.subarray(y,y+g.length*4)),b(y-b(0));for(var C=0;C<g.length;++C)g[C]=S[g[C]];return[S,M]}function c(f){for(var g=0,m=0;m<f.length;++m){var b=f[m];g=g<b?b:g}return g}function l(f,g,m,b,y,v,x,_,M){var S=t.exports.sbrk,C=S(4),w=S(m*4),I=S(y*v),R=S(m*4),k=new Uint8Array(t.exports.memory.buffer);k.set(r(b),I),k.set(r(g),R);var P=f(w,R,m,I,y,v,x,_,M,C);k=new Uint8Array(t.exports.memory.buffer);var D=new Uint32Array(P);r(D).set(k.subarray(w,w+P*4));var B=new Float32Array(1);return r(B).set(k.subarray(C,C+4)),S(C-S(0)),[D,B[0]]}function h(f,g,m,b,y,v,x,_,M,S,C,w,I){var R=t.exports.sbrk,k=R(4),P=R(m*4),D=R(y*v),B=R(y*_),W=R(M.length*4),N=R(m*4),X=S?R(y):0,V=new Uint8Array(t.exports.memory.buffer);V.set(r(b),D),V.set(r(x),B),V.set(r(M),W),V.set(r(g),N),S&&V.set(r(S),X);var Y=f(P,N,m,D,y,v,B,_,W,M.length,X,C,w,I,k);V=new Uint8Array(t.exports.memory.buffer);var U=new Uint32Array(Y);r(U).set(V.subarray(P,P+Y*4));var H=new Float32Array(1);return r(H).set(V.subarray(k,k+4)),R(k-R(0)),[U,H[0]]}function d(f,g,m,b){var y=t.exports.sbrk,v=y(m*b),x=new Uint8Array(t.exports.memory.buffer);x.set(r(g),v);var _=f(v,m,b);return y(v-y(0)),_}function u(f,g,m,b,y,v,x,_){var M=t.exports.sbrk,S=M(_*4),C=M(m*b),w=M(m*v),I=new Uint8Array(t.exports.memory.buffer);I.set(r(g),C),y&&I.set(r(y),w);var R=f(S,C,m,b,w,v,x,_);I=new Uint8Array(t.exports.memory.buffer);var k=new Uint32Array(R);return r(k).set(I.subarray(S,S+R*4)),M(S-M(0)),k}var p={LockBorder:1,Sparse:2,ErrorAbsolute:4,Prune:8,_InternalDebug:1<<30};return{ready:n,supported:!0,compactMesh:function(f){s(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),s(f.length%3==0);var g=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f);return o(t.exports.meshopt_optimizeVertexFetchRemap,g,c(f)+1)},simplify:function(f,g,m,b,y,v){s(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),s(f.length%3==0),s(g instanceof Float32Array),s(g.length%m==0),s(m>=3),s(b>=0&&b<=f.length),s(b%3==0),s(y>=0);for(var x=0,_=0;_<(v?v.length:0);++_)s(v[_]in p),x|=p[v[_]];var M=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f),S=l(t.exports.meshopt_simplify,M,f.length,g,g.length/m,m*4,b,y,x);return S[0]=f instanceof Uint32Array?S[0]:new f.constructor(S[0]),S},simplifyWithAttributes:function(f,g,m,b,y,v,x,_,M,S){s(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),s(f.length%3==0),s(g instanceof Float32Array),s(g.length%m==0),s(m>=3),s(b instanceof Float32Array),s(b.length%y==0),s(y>=0),s(x==null||x instanceof Uint8Array),s(x==null||x.length==g.length/m),s(_>=0&&_<=f.length),s(_%3==0),s(M>=0),s(Array.isArray(v)),s(y>=v.length),s(v.length<=32);for(var C=0;C<v.length;++C)s(v[C]>=0);for(var w=0,C=0;C<(S?S.length:0);++C)s(S[C]in p),w|=p[S[C]];var I=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f),R=h(t.exports.meshopt_simplifyWithAttributes,I,f.length,g,g.length/m,m*4,b,y*4,new Float32Array(v),x?new Uint8Array(x):null,_,M,w);return R[0]=f instanceof Uint32Array?R[0]:new f.constructor(R[0]),R},getScale:function(f,g){return s(f instanceof Float32Array),s(f.length%g==0),s(g>=3),d(t.exports.meshopt_simplifyScale,f,f.length/g,g*4)},simplifyPoints:function(f,g,m,b,y,v){return s(f instanceof Float32Array),s(f.length%g==0),s(g>=3),s(m>=0&&m<=f.length/g),b?(s(b instanceof Float32Array),s(b.length%y==0),s(y>=3),s(f.length/g==b.length/y),u(t.exports.meshopt_simplifyPoints,f,f.length/g,g*4,b,y*4,v,m)):u(t.exports.meshopt_simplifyPoints,f,f.length/g,g*4,void 0,0,0,m)}}}();async function Lc(a){if(a.previewFaces=0,!(!a.previewIndices||a.f<65e3||!$s.supported))try{await $s.ready;let e=Math.min(.55,62e3/a.f),t=0;for(let n=0;n<a.parts.length;++n){let i=a.parts[n],s=a.indices.subarray(3*i.first,3*(i.first+i.faces)),r=Math.max(240,Math.round(i.faces*e)),o=s;if(r<i.faces*.82){let c=Uint32Array.from(s,d=>d-i.begin),l=a.pose.subarray(3*i.begin,3*(i.begin+i.v)),[h]=$s.simplify(c,l,3,3*r,.009,["LockBorder"]);if(h.length>=3&&h.length%3===0&&h.length<s.length&&h.every(d=>d<i.v)){for(let d=0;d<h.length;d++)h[d]+=i.begin;o=h}}a.previewIndices.set(o,t*3),a.previewRanges[n*2]=t,a.previewRanges[n*2+1]=o.length/3,t+=o.length/3}t<a.f*.95&&(a.previewFaces=t,a.e.ch_compact&&(a.compact=xf(a)))}catch(e){console.warn("Using full-resolution topology.",e)}}function xf(a){let e=a.previewIndices.subarray(0,a.previewFaces*3),t=new Uint8Array(a.n);for(let h=0;h<e.length;h++)t[e[h]]=1;let n=0;for(let h=0;h<t.length;h++)n+=t[h];if(!n||n>Math.min(16e4,Math.floor(a.n/2)))return null;let i=new Int32Array(a.e.memory.buffer,a.e.ch_ptr(32),n),s=new Float32Array(a.e.memory.buffer,a.e.ch_ptr(33),n*7),r=new Uint32Array(n),o=new Float32Array(2*n),c=new Uint32Array(a.n);for(let h=0,d=0;h<a.n;++h)t[h]&&(i[d]=h,c[h]=d,r[d]=a.colors[h],o[2*d]=a.uvs[2*h],o[2*d+1]=a.uvs[2*h+1],++d);let l=e.map(h=>c[h]);return a.e.ch_compact(n)!==n?null:{ids:i,indices:l,stream:s,colors:r,uvs:o}}var Nc=function(){"use strict";var a="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q;iekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq:P8Yqdbk;3sezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhDcbhqinaqae9pmeaDaeaq9RaqaDfae6Egkcsfgocl4cifcd4hxdndndndnaoc9WGgmTmbcbhPcehsawcjdfhzalhHinaraH9Rax6midnaraHaxfgl9RcK6mbczhoinawcj;cbfaogifgoc9WfhOdndndndndnaHaic9WfgAco4fRbbaAci4coG4ciGPlbedibkaO9cb83ibaOcwf9cb83ibxikaOalRblalRbbgAco4gCaCciSgCE86bbaocGfalclfaCfgORbbaAcl4ciGgCaCciSgCE86bbaocVfaOaCfgORbbaAcd4ciGgCaCciSgCE86bbaoc7faOaCfgORbbaAciGgAaAciSgAE86bbaoctfaOaAfgARbbalRbegOco4gCaCciSgCE86bbaoc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc93faAaCfgARbbaOciGgOaOciSgOE86bbaoc94faAaOfgARbbalRbdgOco4gCaCciSgCE86bbaoc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc97faAaCfgARbbaOciGgOaOciSgOE86bbaoc98faAaOfgORbbalRbiglco4gAaAciSgAE86bbaoc99faOaAfgORbbalcl4ciGgAaAciSgAE86bbaoc9:faOaAfgORbbalcd4ciGgAaAciSgAE86bbaocufaOaAfgoRbbalciGglalciSglE86bbaoalfhlxdkaOalRbwalRbbgAcl4gCaCcsSgCE86bbaocGfalcwfaCfgORbbaAcsGgAaAcsSgAE86bbaocVfaOaAfgORbbalRbegAcl4gCaCcsSgCE86bbaoc7faOaCfgORbbaAcsGgAaAcsSgAE86bbaoctfaOaAfgORbbalRbdgAcl4gCaCcsSgCE86bbaoc91faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc4faOaAfgORbbalRbigAcl4gCaCcsSgCE86bbaoc93faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc94faOaAfgORbbalRblgAcl4gCaCcsSgCE86bbaoc95faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc96faOaAfgORbbalRbvgAcl4gCaCcsSgCE86bbaoc97faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc98faOaAfgORbbalRbogAcl4gCaCcsSgCE86bbaoc99faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc9:faOaAfgORbbalRbrglcl4gAaAcsSgAE86bbaocufaOaAfgoRbbalcsGglalcsSglE86bbaoalfhlxekaOal8Pbb83bbaOcwfalcwf8Pbb83bbalczfhlkdnaiam9pmbaiczfhoaral9RcL0mekkaiam6mialTmidnakTmbawaPfRbbhOcbhoazhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkkazcefhzaPcefgPad6hsalhHaPad9hmexvkkcbhlasceGmdxikalaxad2fhCdnakTmbcbhHcehsawcjdfhminaral9Rax6mialTmdalaxfhlawaHfRbbhOcbhoamhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkamcefhmaHcefgHad6hsaHad9hmbkaChlxikcbhocehsinaral9Rax6mdalTmealaxfhlaocefgoad6hsadao9hmbkaChlxdkcbhlasceGTmekc9:hoxikabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqalmbkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;ebf8Kjjjjbaok;yzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;siliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabavcefciGaiVcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:Ohkxekcjjjj94hkkabavcdfciGaiVcetfak87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:Ohqxekcjjjj94hqkabavcufciGaiVcetfaq87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohqxekcjjjj94hqkabavciGaiVcetfaq87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2geTmbinababydbgdcwtcw91:Yadce91cjjj;8ifcjjj98G::NUdbabclfhbaecufgembkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaiczfhiaeczfheadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklz9Kbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q;Aekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq;t9tqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk;h8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhwcbhDinaDae9pmeawaeaD9RaDawfae6Egqcsfgoc9WGgkci2hxakcethmaocl4cifcd4hPabaDad2fhscbhzdnincehHalhOcbhAdninaraO9RaP6miavcj;cbfaAak2fhCaOaPfhlcbhidnakc;ab6mbaral9Rc;Gb6mbcbhoinaCaofhidndndndndnaOaoco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklbalczfhlkdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklzalczfhlkdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklaalczfhlkdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalclfaYpQbfaXc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalcwfaYpQbfaXc:q:yjjbfRbbfhlxekaialpbbbpkl8Walczfhlkaoc;abfhiaocjefak0meaihoaral9Rc;Fb0mbkkdndnaiak9pmbaici4hoinaral9RcK6mdaCaifhXdndndndndnaOaico4fRbbaocoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpklbxikaXalpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaXalpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaXalpbbbpklbalczfhlkaocdfhoaiczfgiak6mbkkalTmbaAci6hHalhOaAcefgohAaoclSmdxekkcbhlaHceGmdkdnakTmbavcjdfazfhiavazfpbdbhYcbhXinaiavcj;cbfaXfgopblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLaoakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEaoamfpblbg3cep9Ta3aQp9op9Hp9rg3aoaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfhiaXczfgXak6mbkkazclfgzad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfhDc9:hoalmexikkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk;uzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:EPliuo97eue978Jjjjjbca9Rhidndnadcl9hmbdnaec98GglTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalae9pmeaiaeciGgvcdtgdVcbczad9R;8kbaiabalcdtfglad;8qbbdnavTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkalaiad;8qbbskdnaec98GgxTmbcbhvabhdinadczfglalpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oawaopmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgvax6mbkkaxae9pmbaiaeciGgvcitgdfcbcaad9R;8kbaiabaxcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oawaopmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalae9pmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbhdabheinaeaepbbbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepkbbaeczfheadclfgdav6mbkkdnaval9pmbaialciGgdcdtgeVcbc;abae9R;8kbaiabavcdtfgvae;8qbbdnadTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepklbkavaiae;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz9Tbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var i=WebAssembly.validate(t)?e:a,s,r=WebAssembly.instantiate(o(i),{}).then(function(b){s=b.instance,s.exports.__wasm_call_ctors()});function o(b){for(var y=new Uint8Array(b.length),v=0;v<b.length;++v){var x=b.charCodeAt(v);y[v]=x>96?x-97:x>64?x-39:x+4}for(var _=0,v=0;v<b.length;++v)y[_++]=y[v]<60?n[y[v]]:(y[v]-60)*64+y[++v];return y.buffer.slice(0,_)}function c(b,y,v,x,_,M){var S=s.exports.sbrk,C=v+3&-4,w=S(C*x),I=S(_.length),R=new Uint8Array(s.exports.memory.buffer);R.set(_,I);var k=b(w,v,x,I,_.length);if(k==0&&M&&M(w,C,x),y.set(R.subarray(w,w+v*x)),S(w-S(0)),k!=0)throw new Error("Malformed buffer data: "+k)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},d=[],u=0;function p(b){var y={object:new Worker(b),pending:0,requests:{}};return y.object.onmessage=function(v){var x=v.data;y.pending-=x.count,y.requests[x.id][x.action](x.value),delete y.requests[x.id]},y}function f(b){for(var y="var instance; var ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(o(i))+"]), {}).then(function(result) { instance = result.instance; instance.exports.__wasm_call_ctors(); });self.onmessage = workerProcess;"+c.toString()+m.toString(),v=new Blob([y],{type:"text/javascript"}),x=URL.createObjectURL(v),_=0;_<b;++_)d[_]=p(x);URL.revokeObjectURL(x)}function g(b,y,v,x,_){for(var M=d[0],S=1;S<d.length;++S)d[S].pending<M.pending&&(M=d[S]);return new Promise(function(C,w){var I=new Uint8Array(v),R=u++;M.pending+=b,M.requests[R]={resolve:C,reject:w},M.object.postMessage({id:R,count:b,size:y,source:I,mode:x,filter:_},[I.buffer])})}function m(b){r.then(function(){var y=b.data;try{var v=new Uint8Array(y.count*y.size);c(s.exports[y.mode],v,y.count,y.size,y.source,s.exports[y.filter]),self.postMessage({id:y.id,count:y.count,action:"resolve",value:v},[v.buffer])}catch(x){self.postMessage({id:y.id,count:y.count,action:"reject",value:x})}})}return{ready:r,supported:!0,useWorkers:function(b){f(b)},decodeVertexBuffer:function(b,y,v,x,_){c(s.exports.meshopt_decodeVertexBuffer,b,y,v,x,s.exports[l[_]])},decodeIndexBuffer:function(b,y,v,x){c(s.exports.meshopt_decodeIndexBuffer,b,y,v,x)},decodeIndexSequence:function(b,y,v,x){c(s.exports.meshopt_decodeIndexSequence,b,y,v,x)},decodeGltfBuffer:function(b,y,v,x,_,M){c(s.exports[h[_]],b,y,v,x,s.exports[l[M]])},decodeGltfBufferAsync:function(b,y,v,x,_){return d.length>0?g(b,y,v,h[x],l[_]):r.then(function(){var M=new Uint8Array(b*y);return c(s.exports[h[x]],M,b,y,v,s.exports[l[_]]),M})}}}();var vf=(a,e,t)=>Math.max(e,Math.min(t,a)),Hi="myolab-weights-f32le-v1",Vi=a=>Math.round(vf(a*255,0,255));function me(a){throw new Error(a)}function _f(a){(a.byteLength<24||a.byteLength>180*1024*1024)&&me("Choose a self-contained GLB under 180 MB.");let e=new DataView(a),t=r=>e.getUint32(r,!0);(t(0)!==1179937895||t(4)!==2||t(8)!==a.byteLength||t(16)!==1313821514||t(12)>a.byteLength-20)&&me("This file is not a valid glTF 2.0 binary. Choose a .glb file.");let n=new TextDecoder().decode(new Uint8Array(a,20,t(12))),i=JSON.parse(n);for(let r of[...i.buffers||[],...i.images||[]])r.uri&&!/^data:(?:image\/(?:png|jpeg|webp|avif)|application\/(?:octet-stream|gltf-buffer));base64,/i.test(r.uri)&&me("External resources are disabled. Export a GLB with embedded images and buffers.");i.extensionsRequired?.includes("KHR_draco_mesh_compression")&&me("This GLB uses Draco compression. Export again with Draco turned off."),i.extensionsRequired?.includes("KHR_texture_basisu")&&me("Export with PNG or JPEG textures in place of KTX2."),i.meshes?.length||me("The GLB has no meshes.");for(let r of i.accessors||[])(!Number.isInteger(r.count)||r.count<0||r.count>6e6)&&me("One of the mesh buffers exceeds the editor limit.");let s=2166136261;for(let r of new Uint8Array(a))s=Math.imul(s^r,16777619);return a.byteLength+"-"+(s>>>0).toString(16)}function Mf(a){let e=[1/0,1/0,1/0],t=[-1/0,-1/0,-1/0];for(let n=0;n<a.length;n+=3)for(let i=0;i<3;i++){let s=a[n+i];Number.isFinite(s)||me("The rig contains invalid coordinates."),s<e[i]&&(e[i]=s),s>t[i]&&(t[i]=s)}return{center:e.map((n,i)=>(t[i]+n)*.5),size:e.map((n,i)=>t[i]-n)}}function Sf(a){let e=[],t=[],n=new Map,i=new Set,s=new Map,r=0,o=0,c=0,l=0,h=0;return a.updateMatrixWorld(!0),a.traverseVisible(d=>{if(!d.isMesh)return;d.isInstancedMesh&&me("Apply mesh instances to individual objects before exporting.");let u=d.geometry,p=u.attributes,f=p.position?.count||0,g=(u.index?.count??f)/3;if(!f||!g)return;Number.isInteger(g)||me("One of the primitives is not a triangle mesh.");let m=d.isSkinnedMesh?d.skeleton:null;m&&(!p.skinIndex||!p.skinWeight||!m.bones.length)&&me("Incomplete skin binding in "+d.name);let b=[];if(m){i.add(m);for(let M of m.bones)n.has(M)||(n.set(M,t.length),t.push(M)),b.push(n.get(M))}let y=d.material,v=y.map;if(v?.image&&p.uv&&!s.has(v)){let M=v.image,S=Math.min(1,2048/Math.max(M.width,M.height)),C=Math.max(1,Math.round(M.width*S)),w=Math.max(1,Math.round(M.height*S));if(l+C*w<=16777216){let I=document.createElement("canvas");I.width=C,I.height=w;let R=I.getContext("2d",{willReadFrequently:!0});R.drawImage(M,0,0,C,w);let k=new Uint32Array(R.getImageData(0,0,C,w).data.buffer);s.set(v,{data:k,w:C,h:w,begin:l}),l+=C*w,v.updateMatrix()}else h++}let x=d.userData.name||d.name||u.name||"Mesh "+(e.length+1),_=x+(y.name&&y.name!==x?" \xB7 "+y.name:"");e.some(M=>M.label===_)&&(_+=" ("+(e.length+1)+")"),e.push({mesh:d,material:y,name:x,label:_,skin:m,localBones:b,restMatrix:m?null:d.matrixWorld.clone(),slot:c,begin:r,first:o,v:f,faces:g,attr:p}),r+=f,o+=g,c+=m?b.length:1}),r||me("No visible triangle meshes were found in the default scene."),{parts:e,bones:t,rigged:i,textures:s,skipped:h,n:r,f:o,nMatrices:c,texels:l}}function wf(a,e){let{n:t,f:n,parts:i,nMatrices:s,texels:r}=e,o=a.ch_layout(t,n,i.length,s,r);(!o||o>510*1024*1024)&&me("This model is too large. Try a lower-detail GLB under 1 million vertices and 2 million triangles.");let c=Math.ceil((o-a.memory.buffer.byteLength)/65536);c>0&&a.memory.grow(c);let l=(p,f,g)=>new p(a.memory.buffer,a.ch_ptr(f),g),h=Float32Array,d=Int32Array,u=Uint32Array;return{input:l(h,0,3*t),indices:l(d,1,3*n),joints:l(d,2,4*t),weights:l(h,3,4*t),matrices:l(h,4,s*16),colors:l(u,5,t),uvs:l(h,6,t*2),meta:l(d,7,10*i.length),tex:l(u,8,r),mask:l(h,9,t),pose:l(h,10,3*t),world:l(h,11,3*t),rep:l(d,13,t),normals:l(h,20,3*t),activeIds:l(d,21,t),staging:l(h,29,t),strength:l(h,37,t),overlay:l(u,40,t),overlayVersion:0,accent:[61,249,181],previewIndices:a.ch_normals?l(u,30,3*n):null,previewRanges:a.ch_normals?l(d,31,2*i.length):null}}function Af(a,e){for(let{data:i,begin:s}of a.textures.values())e.tex.set(i,s);let t=new $,n=new ae;for(let i=0;i<a.parts.length;i++){let s=a.parts[i],{mesh:r,begin:o,v:c,first:l,faces:h,material:d,localBones:u,slot:p,attr:f}=s,g=r.geometry,m=d.map,b=a.textures.get(m),y=d.transparent?Math.max(.09,d.alphaTest||0):d.alphaTest||0;e.meta.set([l,h,b?.begin||0,b?.w||0,b?.h||0,Vi(y),1,o,c,d.side===2||r.matrixWorld.determinant()<0?1:0],i*10);for(let x=0;x<h*3;x++){let _=g.index?g.index.getX(x):x;(_<0||_>=c||!Number.isInteger(_))&&me("Out-of-range triangle index."),e.indices[l*3+x]=o+_}let v=new Map;for(let x=0;x<c;x++){let _=o+x,M=f.position,S=M.getX(x),C=M.getY(x),w=M.getZ(x);e.input[3*_]=S,e.input[3*_+1]=C,e.input[3*_+2]=w;let I=0;if(s.skin)for(let B=0;B<4;B++){let W=f.skinIndex.getComponent(x,B),N=f.skinWeight.getComponent(x,B);(!Number.isFinite(N)||N<0||N>1.001||!Number.isInteger(W)||W<0||N>0&&W>=u.length)&&me("Invalid bone index or skin weight in "+s.name),e.joints[_*4+B]=p+(N>0?W:0),e.weights[_*4+B]=N,I+=N}if(I<1e-7)e.joints[4*_]=p,e.weights[4*_]=1;else for(let B=0;B<4;B++)e.weights[_*4+B]/=I;let R=S+","+C+","+w;for(let B=4*_;B<4*_+4;B++)e.weights[B]>0&&(R+="|"+e.joints[B]+","+e.weights[B]);let k=v.get(R);e.rep[_]=k??_,k===void 0&&v.set(R,_),t.copy(d.color||new $(1,1,1));let P=d.opacity??1;f.color&&(t.r*=f.color.getX(x),t.g*=f.color.getY(x),t.b*=f.color.getZ(x),f.color.itemSize===4&&(P*=f.color.getW(x)));let D=t.getRGB({},xe);if(e.colors[_]=Vi(D.r)|Vi(D.g)<<8|Vi(D.b)<<16|Vi(P)<<24,b&&f.uv){let B=f["uv"+m.channel]||f.uv;n.set(B.getX(x),B.getY(x)),m.transformUv(n),Number.isFinite(n.x+n.y)||me("Invalid texture coordinates."),e.uvs[_*2]=n.x,e.uvs[_*2+1]=n.y}}g.morphAttributes.position?.length&&(s.morphs=g.morphAttributes.position)}}var er=class a{static async load(e,t,n){let i=_f(e),s=new Kn;s.setURLModifier(M=>(!M.startsWith("blob:")&&!M.startsWith("data:")&&me("This editor only opens embedded GLB assets."),M));let r=!1;s.onError=()=>{r=!0};let c=await new Qs(s).setMeshoptDecoder(Nc).parseAsync(e,""),l=Sf(c.scene),h=c.parser,d=new Map,u=async M=>{let S=h.json.nodes[M];S.mesh!==void 0&&d.set(await h.getDependency("node",M),M),await Promise.all((S.children||[]).map(u))};await Promise.all((h.json.scenes[h.json.scene??0]?.nodes||[]).map(u));for(let M of l.parts){let S=M.mesh;for(;S&&!d.has(S);)S=S.parent;M.nodeIndex=d.get(S),M.primitiveIndex=h.associations.get(M.mesh)?.primitives??0}let p=new WebAssembly.Instance(n,{}).exports;p._initialize?.();let f=wf(p,l);Af(l,f);let g=new a;Object.assign(g,l,f,{e:p,id:i,fileName:t,scene:c.scene,clips:c.animations,source:e,sourceAccessor:M=>h.getDependency("accessor",M),missingTexture:r}),g.mixer=new Bi(g.scene);let m=new Map;for(let M of g.parts)if(M.skin){let S=m.get(M.skin);S?M.paletteSource=S:(m.set(M.skin,M),M.paletteLeft=new j)}g.motion="rest",g.fit=new j,g.base=new j,g.poseAt(0);let{center:b,size:y}=Mf(f.pose),v=Math.max(y[1],y[0]*.63,y[2]*.63);v<1e-8&&me("The imported model has zero size.");let x=3.2/v;g.size=y.map(M=>M*x),g.fit.makeScale(x,x,x).setPosition(-b[0]*x,-b[1]*x,-b[2]*x),g.poseAt(0),p.ch_setup()||me("The mesh has invalid connectivity."),await Lc(g),g.totalSelected=0,g.soloIndex=-1,g.symmetry=!1,g.maskVersion=0,g.shapeVersion=0;let _=new Map;for(let M=0;M<l.bones.length;M++){let S=l.bones[M];_.set(S,M)}g.parents=l.bones.map(M=>_.get(M.parent)??-1);for(let M of g.textures.values())delete M.data;return g}poseAt(e,t=!1){this.action&&this.mixer.setTime(e),this.scene.updateMatrixWorld(!0);for(let s of this.rigged)s.update();if(this.base.copy(this.fit),this.motion==="sway"){let s=.105*Math.sin(e*4.2),r=(this.sway??(this.sway=new j)).makeRotationZ(s);r.setPosition(.13*Math.sin(4.2*e),.09*Math.sin(e*8.4),0),this.base.premultiply(r)}let n=this.left??(this.left=new j),i=this.matrix??(this.matrix=new j);for(let s of this.parts){let{mesh:r,skin:o,slot:c}=s;if(n.multiplyMatrices(this.base,r.matrixWorld),o){n.multiply(r.bindMatrixInverse);let l=s.paletteSource;if(l&&l.paletteLeft.equals(n)&&r.bindMatrix.equals(l.mesh.bindMatrix))this.matrices.copyWithin(c*16,l.slot*16,(l.slot+o.bones.length)*16);else{s.paletteLeft?.copy(n);for(let h=0;h<o.bones.length;h++)i.fromArray(o.boneMatrices,h*16).multiply(r.bindMatrix).premultiply(n),i.toArray(this.matrices,(c+h)*16)}}else n.toArray(this.matrices,c*16);if(s.morphs){let l=r.morphTargetInfluences;if(!s.lastWeights||l.some((h,d)=>h!==s.lastWeights[d])){let h=s.morphDest??(s.morphDest=this.input.subarray(s.begin*3,(s.begin+s.v)*3)),d=s.neutral??(s.neutral=h.slice());h.set(d);let u=r.geometry.morphTargetsRelative;for(let p=0;p<s.morphs.length;p++){let f=l[p];if(!f)continue;let g=s.morphs[p];if(!g.isInterleavedBufferAttribute&&!g.normalized&&g.itemSize===3&&u){let m=g.array;for(let b=0;b<h.length;++b)h[b]+=f*m[b]}else for(let m=0;m<s.v;++m)for(let b=0;b<3;b++){let y=m*3+b;h[y]+=f*(g.getComponent(m,b)-(u?0:d[y]))}}s.lastWeights=[...l]}}}for(let s=0;s<this.matrices.length;++s)Number.isFinite(this.matrices[s])||me("The skeleton contains an invalid transform.");t?this.e.ch_bake_skin():this.e.ch_skin()}changeMotion(e){this.mixer.stopAllAction(),this.action=null,this.motion=e,e.startsWith("clip-")&&(this.action=this.mixer.clipAction(this.clips[Number(e.slice(5))]).reset().play()),this.poseAt(0),this.e.ch_reset(),++this.shapeVersion}updateWeights(){if(this.regions){this.regions.commitMask(),++this.maskVersion;return}this.e.ch_apply(),++this.maskVersion,++this.shapeVersion,this.totalSelected=this.mask.reduce((e,t)=>e+(t>.001),0)}partWeights(e,t){let[n,i]=e.split(":"),s=Number(i);t==="replace"&&this.mask.fill(0);for(let r=0;r<this.parts.length;r++){let o=this.parts[r];if(!(n==="mesh"&&r!==s)&&!(n==="bone"&&!o.localBones.includes(s)))for(let c=o.begin;c<o.begin+o.v;c++){let l=1;if(n==="bone"){l=0;for(let h=4*c;h<4*c+4;h++)o.localBones[this.joints[h]-o.slot]===s&&(l+=this.weights[h])}t==="subtract"?this.mask[c]=Math.max(0,this.mask[c]-l):this.mask[c]=Math.max(this.mask[c],l)}}this.updateWeights()}setSymmetry(e){this.symmetry!==e&&(e&&(this.mirrorPairs??(this.mirrorPairs=kc(this))),this.symmetry=e,this.e.ch_symmetry(+e,this.soloIndex))}isolate(e){this.soloIndex=e,this.symmetry&&this.e.ch_symmetry(1,e),++this.shapeVersion;for(let t=0;t<this.parts.length;t++)this.meta[t*10+6]=+(e<0||e===t)}boneAt(e,t){return t.setFromMatrixPosition(this.bones[e].matrixWorld).applyMatrix4(this.base)}pack(e=this.mask){let t=new Uint8Array(this.n*4),n=new DataView(t.buffer);for(let s=0;s<this.n;s++)n.setFloat32(4*s,e[s],!0);let i="";for(let s=0;s<t.length;s+=8192)i+=String.fromCharCode(...t.subarray(s,s+8192));return btoa(i)}decodeMask(e){(e?.format!==Hi||e.id!==this.id||typeof e.data!="string")&&me("This setup belongs to a different GLB. Open the same file used when saving it.");let t=atob(e.data);(t.length!==4*this.n||e.vertices!==this.n)&&me("The saved vertex count does not match this model.");let n=new DataView(Uint8Array.from(t,s=>s.charCodeAt(0)).buffer),i=new Float32Array(this.n);for(let s=0;s<this.n;s++){let r=n.getFloat32(4*s,!0);(!Number.isFinite(r)||r<0||r>1)&&me("Invalid weight in setup."),i[s]=r}return i}unpack(e){this.mask.set(this.decodeMask(e)),this.updateWeights()}dispose(){this.mixer.stopAllAction(),this.mixer.uncacheRoot(this.scene);let e=new Set;for(let t of this.parts){t.mesh.geometry.dispose();for(let n of Object.values(t.material))n?.isTexture&&(e.add(n.image),n.dispose());t.material.dispose()}for(let t of e)t?.close?.()}};var ni=["#3df9b5","#ffa372","#ba99ff","#59caff","#ff82b8","#ffda62","#8be0f1","#a7ed6e","#fc7972","#799cff","#e3ae81","#e878fc","#78cc98","#d3ddf7","#ecbbfa","#c6cd61"],wt=ni.length,Uc="myolab-regions-v2",xn={brushSize:38,brushWeight:100,brushFalloff:40,brushSymmetry:!1,smoothStrength:50,rigStiffness:28,rigDamping:22,rigCohesion:48,rigGravity:.45,rigTravel:5},Fc={brushSize:[5,150],brushWeight:[1,100],brushFalloff:[0,100],smoothStrength:[0,100],rigStiffness:[0,100,.01],rigDamping:[0,100,.01],rigCohesion:[0,100,.01],rigGravity:[0,2,5e-4],rigTravel:[.5,15,.005]},_e=Object.keys(xn).filter(a=>a.startsWith("rig"));function nr(a,e){return a!=="rigGravity"?e+"%":(e===Number(e.toFixed(2))?e.toFixed(2):String(e))+" g"}function Vt(a){let e={};for(let t of _e){let n=a?.[t];if(!Bc(t,n))throw Error("Invalid or missing physics value for "+t+".");e[t]=n}return e}function Bc(a,e){let[t,n,i=1]=Fc[a];return Number.isFinite(e)&&e>=t&&e<=n&&Math.abs(e/i-Math.round(e/i))<=1e-5}function Ja(a){let e={...xn};if(a?.brushSymmetry!==void 0){if(typeof a.brushSymmetry!="boolean")throw Error("Invalid brush symmetry.");e.brushSymmetry=a.brushSymmetry}for(let t of Object.keys(Fc)){let n=a?.[t]??e[t];if(!Bc(t,n))throw Error("Invalid region settings.");e[t]=n}return e}function Qa(a,e,t="Region "+(e+1),n=new Float32Array(a)){return{name:t,color:ni[e],enabled:!0,count:0,values:n,parameters:{...xn},undo:[],redo:[]}}function eo(a,e){let t=0;for(let n=0;n<a.n;n++)e[n]=e[a.rep[n]],e[n]>.001&&t++;return t}function Za(a,e,t){let n=typeof a=="string"?a.trim():"";if(!n||n.length>40||/[\x00-\x1F]/.test(n))throw Error("Use a name with 1 to 40 characters.");if(e.some(i=>i!==t&&i.name.toLowerCase()===n.toLowerCase()))throw Error("Another region already has that name.");return n}function Dc(a){let e=parseInt(a.slice(1),16);return(e&255)<<16|e&65280|e>>16}function $a(a){if(typeof a!="string"||!/^[a-z]{1,24}$/.test(a))throw Error("Invalid preset target.");return a}function Ef(a,e){let{name:t,color:n,enabled:i,parameters:s,values:r}=e,o={name:t,color:n,enabled:i,parameters:{...s}};e.promoTarget&&(o.promoTarget=e.promoTarget),e.switchAs&&(o.switchAs=e.switchAs);let c=0;for(let u=0;u<r.length;u++)r[u]!==0&&c++;if(2*c>=r.length)return{...o,encoding:"full",data:a.pack(r)};let l=new Uint8Array(8*c),h=new DataView(l.buffer);for(let u=0,p=0;u<r.length;u++)r[u]!==0&&(h.setUint32(p,u,!0),h.setFloat32(p+4,r[u],!0),p+=8);let d="";for(let u=0;u<l.length;u+=8192)d+=String.fromCharCode(...l.subarray(u,u+8192));return{...o,encoding:"pairs",data:btoa(d)}}function Tf(a,e){if(typeof e.data!="string"||e.data.length>4*Math.ceil(4*a.n/3))throw Error("Invalid region weights.");if(e.encoding==="full")return a.decodeMask({format:Hi,id:a.id,vertices:a.n,data:e.data});if(e.encoding!=="pairs")throw Error("Unsupported weight encoding.");let t=atob(e.data);if(t.length%8!==0||t.length>4*a.n)throw Error("Invalid sparse region.");let n=new Float32Array(a.n),i=new DataView(Uint8Array.from(t,s=>s.charCodeAt(0)).buffer);for(let s=0,r=-1;s<t.length;s+=8){let o=i.getUint32(s,!0),c=i.getFloat32(s+4,!0);if(o>=a.n||o<=r||!(c>0&&c<=1))throw Error("Invalid region weight or vertex.");n[o]=c,r=o}return n}var tr=class{constructor(e){this.rig=e,this.items=[Qa(e.n,0)],this.blendTracks=[],this.bakeRecords=[],this.animated=null,this.index=0,this.clock=0,e.regions=this,this.commitMask()}get current(){return this.items[this.index]}get defaultLayer(){let e=this.current;return this.items.length===1&&e.enabled&&!e.promoTarget&&!e.switchAs&&e.name==="Region 1"&&Object.keys(xn).every(t=>e.parameters[t]===xn[t])}get hasWork(){return!!this.blendTracks.length||!this.defaultLayer||this.current.count>0}addPainted(e,t=!1){if(!e.length)return[];let n=this.current,s=this.defaultLayer&&!n.undo.length&&!n.redo.length&&(t||!n.values.some(Boolean))?[]:this.items.slice(),r=s.length,o=r+e.length-wt;if(o>0)throw Error("Free "+o+" more region slot"+(o===1?"":"s")+" to fit all matches. The limit is "+wt+". No changes made.");for(let{name:c,values:l,count:h,settings:d,target:u}of e){let p=ni.findIndex(g=>!s.some(m=>m.color===g)),f=Qa(this.rig.n,p,Za(c,s),l);f.count=h,f.parameters=Ja(d),f.promoTarget=u,s.push(f)}return this.lastBatch={items:this.items,index:this.index},this.items=s,this.select(r),s.slice(r)}undoBatch(){if(!this.lastBatch)return!1;let{items:e,index:t}=this.lastBatch;return this.lastBatch=null,this.items=e,this.select(t),!0}add(){if(this.items.length>=wt)throw Error("This setup already has "+wt+" regions.");let e=ni.findIndex(n=>!this.items.some(i=>i.color===n)),t=e+1;for(;this.items.some(n=>n.name.toLowerCase()==="region "+t);)t++;this.lastBatch=null,this.items.push(Qa(this.rig.n,e,"Region "+t)),this.select(this.items.length-1)}rename(e){this.current.name=Za(e,this.items,this.current),this.animated&&this.retune(),this.lastBatch=null,this.onChange?.()}remove(){if(this.items.length===1)throw Error("Keep at least one region.");this.lastBatch=null,this.items.splice(this.index,1),this.select(Math.min(this.index,this.items.length-1))}enable(e,t){this.lastBatch=null,this.items[e].enabled=!!t,this.compile(),this.onChange?.()}select(e){if(!Number.isInteger(e)||!this.items[e])throw Error("Unknown region.");this.index=e;let t=this.rig;t.setSymmetry(this.current.parameters.brushSymmetry),t.mask.set(this.current.values),t.totalSelected=this.current.count,++t.maskVersion,this.compile(),this.onChange?.()}commitMask(){this.lastBatch=null;let e=this.rig;e.totalSelected=this.current.count=e.e.ch_weld(),this.current.values.set(e.mask),this.current.paintRevision=(this.current.paintRevision||0)+1,this.compile(),this.onChange?.()}setParameters(e,t=this.current.switchAs??null){let n=Ja(e),i=this.current.parameters,s=t!==(this.current.switchAs??null);!s&&Object.keys(n).every(r=>n[r]===i[r])||(t===null?delete this.current.switchAs:this.current.switchAs=$a(t),this.lastBatch=null,this.rig.setSymmetry(n.brushSymmetry),this.current.parameters=n,this.onChange?.(),this.current.enabled&&this.current.count&&(this.animated&&s||Object.keys(n).some(r=>r.startsWith("rig")&&n[r]!==i[r]))&&this.retune())}setPhysics(e){let t=[],n=new Set;for(let{layer:i,settings:s}of e){if(!this.items.includes(i)||n.has(i))throw Error("Invalid region for preset switch.");n.add(i);let r=Vt(s);_e.some(o=>i.parameters[o]!==r[o])&&t.push({layer:i,values:r})}if(t.length){this.lastBatch=null;for(let{layer:i,values:s}of t)i.parameters={...i.parameters,...s};t.some(({layer:i})=>i.enabled&&i.count)&&this.retune(),this.onChange?.()}}response(e){return this.animated?.settings(e)??e.parameters}retune(){let{e,staging:t,activeIds:n}=this.rig,i=e.ch_retune_begin();for(let s of this.items){if(!s.enabled||!s.count)continue;let r=s.values,o=this.response(s);for(let c=0;c<i;c++)t[c]=r[n[c]];e.ch_retune_add(o.rigStiffness/100,o.rigDamping/100,o.rigGravity,o.rigCohesion/100,o.rigTravel*.032)}e.ch_retune_end(),++this.rig.shapeVersion}compile(){let e=this.rig,t=e.e,n=this.current.color;t.ch_regions_begin(Dc(n));for(let i of this.items){if(!i.enabled||!i.count)continue;let s=this.response(i);e.staging.set(i.values),t.ch_region_add(s.rigStiffness/100,s.rigDamping/100,s.rigGravity,s.rigCohesion/100,s.rigTravel*.032,i===this.current?0:Dc(i.color))}this.simulated=t.ch_regions_finish(),++e.shapeVersion,e.accent=[1,3,5].map(i=>parseInt(n.slice(i,i+2),16)),++e.overlayVersion}record(e){let t=this.current;t.redo.length=0,t.undo.push({values:e,time:++this.clock});let n=Math.min(30,Math.max(4,Math.floor(24e6/e.byteLength))),i=this.items.flatMap(s=>[s.undo,s.redo]);for(;i.reduce((s,r)=>s+r.length,0)>n;)i.filter(r=>r.length).sort((r,o)=>r[0].time-o[0].time)[0].shift()}history(e){let t=this.current,n=this.rig,[i,s]=e?[t.redo,t.undo]:[t.undo,t.redo];i.length&&(s.push({values:n.mask.slice(),time:++this.clock}),n.mask.set(i.pop().values),n.updateWeights())}save(){let e=this.rig,t=e.blenderLink?.target?.clips?.map(n=>n.id||null);return{format:Uc,file:e.fileName,id:e.id,vertices:e.n,active:this.index,...t&&{clipBindings:t},...this.blendTracks.length&&{blendTracks:Ct(this.blendTracks)},...this.bakeRecords.length&&{bakeRecords:ci(this.bakeRecords)},regions:this.items.map(n=>Ef(e,n))}}linkedDocument(e,t){let n={...this.save(),enabled:t};return delete n.id,delete n.file,delete n.clipBindings,{revision:e,layout:this.rig.parts.map(i=>[i.nodeIndex,i.primitiveIndex,i.v]),setup:n}}loadLinked({layout:e,setup:t}){let n=this.rig;if(e.length!==n.parts.length||t.vertices!==n.n)throw Error("Saved regions have a different mesh layout.");let i=new Map(n.parts.map(o=>[o.nodeIndex+"/"+o.primitiveIndex,o])),s=0,r=e.map(([o,c,l])=>{let h=o+"/"+c,d=i.get(h);if(!d||d.v!==l)throw Error("Cannot match a saved region to the exported mesh.");i.delete(h);let u=[s,s+l,d.begin];return s+=l,u});if(s!==n.n||i.size)throw Error("Incomplete vertex mapping.");this.load({...t,id:n.id},r)}load(e,t=null){let n=this.rig;if(!e||![Hi,Uc].includes(e.format))throw Error("Choose a SoftLab setup JSON.");if(e.id!==n.id||e.vertices!==n.n)throw Error("This setup belongs to a different GLB. Open the original file.");let i=e.format===Hi,s=i?[{...e,encoding:"full",name:"Region 1",color:ni[0],enabled:!0}]:e.regions,r=i?0:e.active;if(!Array.isArray(s)||!s.length||s.length>wt||!Number.isInteger(r)||r<0||r>=s.length)throw Error("Invalid region list.");let o=Ct(e.blendTracks),c=ci(e.bakeRecords);if(!t&&(e.clipBindings||n.blenderLink?.target)){let h=e.clipBindings;if(h&&(!Array.isArray(h)||h.length!==n.clips.length||h.some(u=>u!==null&&(typeof u!="string"||!/^(action:[a-f0-9]{24}:-?\d+|scene:timeline)$/.test(u)))))throw Error("Invalid clip links in this setup.");let d=new Map;n.clips.forEach((u,p)=>{let f=h?.[p]||"source:"+n.id+":"+p;if(d.has(f))throw Error("Duplicate clip links in this setup.");d.set(f,tt(n,"clip-"+p)?.id||f)});for(let u of[...o,...c])u.id=d.get(u.id)||u.id;Ct(o),ci(c)}let l=[];for(let h of s){if(!h||!ni.includes(h.color)||l.some(f=>f.color===h.color)||typeof h.enabled!="boolean")throw Error("Invalid region properties.");let d=Za(h.name,l),u=Tf(n,h);if(t){let f=new Float32Array(n.n);for(let[g,m,b]of t)f.set(u.subarray(g,m),b);u=f}let p=eo(n,u);l.push({name:d,...h.promoTarget!==void 0&&{promoTarget:$a(h.promoTarget)},...h.switchAs!==void 0&&{switchAs:$a(h.switchAs)},color:h.color,enabled:h.enabled,values:u,count:p,parameters:Ja(h.parameters),undo:[],redo:[]})}this.lastBatch=null,this.blendTracks=Eo(n,o),this.bakeRecords=c,this.animated=null,this.items=l,this.select(r),n.e.ch_reset()}};var Wi="softlab-physics-presets-v1",Oc="softlab.physics-presets.v1",zc=256,Gc=512*1024,ii={name:"SoftLab default",settings:Vt(xn)};function qe(a,e,t,n,i,s){return{name:a,settings:{rigStiffness:e,rigDamping:t,rigCohesion:n,rigGravity:i,rigTravel:s}}}var _n=[qe("Cheeks",68,52,76,.05,.5),qe("Shoulders",74,59,82,.1,1),qe("Upper arms",39,34,58,.3,2.5),qe("Pectorals",57,45,74,.2,2),qe("Chest \xB7 gentle",37,36,67,.35,3),qe("Chest \xB7 soft",19,23,54,.55,5.5),qe("Abdomen",21,30,46,.5,4.5),qe("Waist",36,38,61,.3,3),qe("Glutes",30,27,68,.4,4),qe("Thighs",43,32,64,.3,3),qe("Calves",62,44,75,.15,1.5)];function vn(a,...e){return{...qe("Promo \xB7 "+a,...e),body:a}}var Ht=[vn("Upper arms",14,15,51,.2,3.5),vn("Pectorals",19,17,62,.2,2.5),vn("Chest \xB7 soft",12,13,62,.25,2.5),vn("Abdomen",16,17,51,.25,3),vn("Glutes",14,16,54,.3,3),vn("Thighs",12,14,47,.3,4),vn("Calves",22,21,55,.15,2.5)],Vc=[ii,..._n],Hc=[...Vc,...Ht],sr=a=>_n.includes(a)?a.name:a.body,Oe=(a,e)=>_e.every(t=>a[t]===e[t]),ot=(a,e)=>a.find(t=>t.name.toLowerCase()===e.toLowerCase());function to(a){let e=typeof a=="string"?a.trim():"";if(!e||e.length>48||/[\x00-\x1f\x7f\ud800-\udfff]/u.test(e))throw Error("Enter a preset name with 1 to 48 characters.");if(ot(Vc,e)||e.toLowerCase()==="custom settings")throw Error("That name belongs to SoftLab. Choose another name.");return e}function ir(a){if(!Array.isArray(a))throw Error("Expected a list of physics presets.");if(a.length>zc)throw Error("My presets can hold up to "+zc+" entries.");let e=new Set;return a.map(t=>{let n=to(t?.name);if(e.has(n.toLowerCase()))throw Error("Two presets have the same name.");e.add(n.toLowerCase());let i=Vt(t.settings);if(Object.keys(t).length!==2||Object.keys(t.settings).length!==_e.length)throw Error("Presets can only contain a name and the five physics settings.");return{name:n,settings:i}})}var no=a=>({format:Wi,presets:ir(a)});function Wc(a,e){if(e?.format!==Wi||Object.keys(e).length!==2)throw Error("Choose a SoftLab preset export. Use Load setup for character weights.");let t=[...a],n=0;for(let i of ir(e.presets)){let s=i.name,r=ot(t,s),o=2;for(;r&&!Oe(r.settings,i.settings);){let c=" ("+o+++")",l=s.slice(0,48-c.length).replace(/[\ud800-\udbff]$/,"").trimEnd();i.name=l+c,r=ot(t,i.name)}r||(i.name!==s&&++n,t.push(i))}return{items:ir(t),added:t.length-a.length,renamed:n}}var ji=class{constructor({storage:e=null,link:t=null}={}){this.storage=e,this.link=t,this.items=[],this.revision=0}get temporary(){return!this.storage&&!this.link}readBrowser(){let e=this.storage.getItem(Oc);if(e===null)return{format:Wi,revision:0,presets:[]};try{return JSON.parse(e)}catch{throw Error("Cannot read the saved preset library. Existing data is protected.")}}async load(){if(this.temporary)return;let e=this.link?await this.link.presets():this.readBrowser();if(e?.format!==Wi||!Number.isSafeInteger(e.revision)||e.revision<0)throw Error("Cannot read this preset library. Existing data is protected.");this.items=ir(e.presets),this.revision=e.revision}async commit(e){let t={...no(e),revision:this.revision+1};if(this.link){if((await this.link.savePresets(t)).revision!==t.revision)throw Error("Could not confirm the preset save.")}else if(this.storage){let n=this.readBrowser();if(n?.format!==Wi||n.revision!==this.revision)throw Error("Presets changed in another tab. Check My presets and try again.");try{this.storage.setItem(Oc,JSON.stringify(t))}catch{throw Error("Browser storage is unavailable. Export your library before changing browsers.")}}this.items=t.presets,this.revision=t.revision}};var jt=new Map([["Cheeks","cheek"],["Shoulders","shoulder"],["Upper arms","arm"],["Pectorals","pec"],["Chest \xB7 gentle","chest"],["Chest \xB7 soft","chest"],["Abdomen","abdomen"],["Waist","waist"],["Glutes","glute"],["Thighs","thigh"],["Calves","calf"]]),ro=(a,e)=>String(a.userData?.name||a.name||"Bone "+(e+1)),Rf=[["cheek",/^(?:cheek(?:bone|puff|lower|upper|inner|outer)?|(?:lower|upper)cheek)s?$/],["deltoid",/^deltoids?$/],["arm",/^(?:(?:upper|up)?arm|shldr|humerus|biceps?|triceps?)$/],["shoulder",/^(?:shoulder|clavicle|collar(?:bone)?|clav)$/],["pec",/^(?:pectoral(?:is)?|pec)s?$/],["breast",/^(?:breast|bust|boob|mune|oppai)s?$/],["abdomen",/^(?:abdominals?|abs|belly|stomach|tummy|abdomen)$/],["waist",/^(?:waist|flanks?|lovehandles?)$/],["glute",/^(?:glut(?:e|eus|eusmaximus)|butt(?:ock)?|buttcheek|rearcheek)s?$/],["thigh",/^(?:thigh|upleg|upperleg|femur|quadriceps?)$/],["calf",/^(?:shin|calf|lowerleg|leg|knee|tibia)$/],["hip",/^(?:hips?|pelvis)$/],["spine",/^(?:spine|spn|ribs?|ribcage|torso|lowerback|upperbody|abdomenlower|abdomenupper)$/],["thorax",/^(?:chest(?:lower|upper)?|upperchest|thorax)$/],["neck",/^neck$/],["head",/^head$/],["eye",/^eye$/]];function Cf(a){let e=a.toLowerCase().split(/[:|/]/).pop().replace(/^(?:mixamorig\d*|bip(?:ed)?\d*|j[ _.-]*bip|cc[ _.-]*base|def|org|mch|valvebiped[_.-]*bip\d*|b|jnt|bone|j)[ _.-]+/,"").replace(/^mixamorig\d*/,"").replace(/(?:[._ -](?:jnt|bone|def))$/,"").replace(/[._ -]?\d+$/,""),t=0,n=e.match(/^(left|right|[lr](?=[._ -]))|(?:[._ -]([lr])|(left|right))$/);n&&(t=(n[1]||n[2]||n[3])[0]==="l"?1:-1,e=e.replace(n[0],"")),e=e.replace(/[._ -]/g,"").replace(/\d+/g,"");let i=e.replace(/(?:twist|roll|bend|deform|jiggle|soft|physics|spring|helper|joint)+$/,""),s=[[i,t]],r=o=>o==="l"?1:-1;!t&&/^[lr]/.test(i)&&s.push([i.slice(1),r(i[0])]),!t&&/[lr]$/.test(i)&&s.push([i.slice(0,-1),r(i.at(-1))]);for(let[o,c]of s){let l=Rf.find(([,d])=>d.test(o));if(!l)continue;let h=l[0];return o==="chest"&&c&&(h="breast"),o==="leg"&&!c&&(h=""),{role:h,side:c,helper:e!==i}}return{role:"",side:t}}var io=new WeakMap;function jc(a,e){if(io.has(a))return io.get(a);let t=new Set;for(let i=4*a.begin,s=i+4*a.v;i<s;i++)e.weights[i]>0&&t.add(e.joints[i]-a.slot);let n=a.localBones.map((i,s)=>{let r=ro(e.bones[i],i);return{name:r,index:i,...Cf(r),used:t.has(s)}});return io.set(a,n),n}var so=(a,e)=>a&&e&&a.clone().lerp(e,.5),At=(a,e,t)=>{let n=Math.max(0,Math.min(1,(t-a)/(e-a)));return n*n*(3-2*n)},Wt=(a,e,t,n,i)=>At(a,e,i)*At(n,t,i);function If(a,e){let t=(v,x=0)=>{let _=e.findIndex(M=>M.role===v&&M.side===x&&!M.helper);return _<0?null:new A().setFromMatrixPosition(a.boneInverses[_].clone().invert())},n=[t("thigh",1),t("thigh",-1)],i=[t("arm",1),t("arm",-1)],s=so(...n)||t("hip");if(!s)return;let r=so(...i),o=t("head"),c=so(t("eye",1),t("eye",-1)),l=t("neck")||r?.clone().lerp(s,-.1)||o?.clone().lerp(s,.18);if(!l)return;let h=l.clone().sub(s),d=h.length();if(!(d>1e-8))return;h.normalize();let[u,p]=r?i:n;if(!u||!p)return;let f=u.clone().sub(p),g=new A().crossVectors(f,h);if(g.length()<.07*d)return;g.normalize();let m=new A().crossVectors(h,g),b=1/d,y=v=>v.clone().sub(s).dot(h)*b;return{origin:s,up:h,front:g,lateral:m,scale:b,head:o,eyeY:c&&y(c),armY:r&&y(r),armX:r&&f.dot(m)*b*.5}}var Pf={chest:["thorax","spine"],pec:["thorax","spine"],waist:["spine","hip","abdomen"],abdomen:["waist","hip","spine","thorax"],glute:["hip","thigh","spine","waist"],cheek:["head"],shoulder:["arm","thorax","spine"]},kf={chest:["breast","pec"],pec:["pec","breast"],shoulder:["deltoid","shoulder"]};function Lf(a,e,t){t.sub(e.origin).multiplyScalar(e.scale);let n=Math.abs(t.dot(e.lateral)),i=t.dot(e.up),s=t.dot(e.front);switch(a){case"chest":case"pec":{let r=a==="pec";return Wt(r?.52:.46,.62,.74,r?.94:.87,i)*Wt(.004,.063,.21,.32,n)*At(.035,r?.145:.185,s)}case"abdomen":return Wt(.015,.19,.38,.59,i)*At(.255,.125,n)*At(.03,.18,s);case"waist":return Wt(.07,.21,.35,.49,i)*At(.36,.235,n);case"glute":return Wt(-.23,-.11,.035,.2,i)*Wt(.005,.075,.21,.36,n)*At(-.01,-.145,s);case"shoulder":return!e.armY||!e.armX?0:At(.22,.075,Math.hypot(n-e.armX,i-e.armY,s));case"cheek":return!e.head||!e.eyeY?0:Wt(.036,.069,.104,.145,n)*Wt(.012,.045,.075,.127,e.eyeY-i)*At(.045,.13,s);default:return 0}}function Nf(a,e,t){let n=a.parts.filter((r,o)=>r.skin&&(a.soloIndex<0||a.soloIndex===o));if(a.soloIndex>=0||t==="all")return n;if(t.startsWith("mesh:"))return n.filter(r=>r===a.parts[Number(t.slice(5))]);let i=n.filter(r=>!/hair|lashes|eyebrow|brows|teeth|tongue|eyeball|(?:^|[_. -])eyes?(?:$|[_. 0-9-])|beard|wig\b|helmet|visor|weapon|sword|antenna/i.test(r.name)),s=i.filter(r=>/body|skin|figure|genesis|base.?mesh|facemesh/i.test(r.label)||e==="cheek"&&/face|head/i.test(r.name));return s.length?s:i}function Xi(a,e,t="body"){let n=Nf(a,e,t),i=e.startsWith("bone:")?Number(e.slice(5)):null,s=new Set;for(let f of n)for(let g of jc(f,a))g.used&&s.add(g.role);let r=(kf[e]||[e]).find(f=>s.has(f)),o=i===null&&!r,c=o?Pf[e]:[r];if(!n.length||o&&!c)return null;let l=new Float32Array(a.n),h=new Set,d=new Set,u=new A,p=0;for(let f of n){let g=jc(f,a),m=g.map(_=>_.used&&(i!==null?_.index===i:c.includes(_.role)));if(!m.some(Boolean))continue;let b=o&&If(f.skin,g);if(o&&!b)continue;let y=o&&(f.neutral||a.input.subarray(3*f.begin,3*(f.begin+f.v))),v=_=>u.fromArray(y,_*3).applyMatrix4(f.mesh.bindMatrix),x=_=>{let M=0;for(let S=_*4;S<_*4+4;S++)m[a.joints[S]-f.slot]&&(M+=a.weights[S]);return Math.min(1,M)};if(o&&e==="cheek"&&b.head&&!b.eyeY){let _=-1/0;for(let M=0;M<f.v;++M)x(M+f.begin)>.5&&(_=Math.max(_,v(M).sub(b.origin).dot(b.up)*b.scale));if(_<1.23||_>1.95)continue;b.eyeY=_-.205}for(let _=0;_<f.v;_++){let M=f.begin+_,S=x(M);if(S&&(o&&(S*=Lf(e,b,v(_))),S>0&&(l[M]=S,!(S<=.001)))){p++,d.add(f.label);for(let C=M*4;C<M*4+4;C++){let w=a.joints[C]-f.slot;m[w]&&a.weights[C]>0&&h.add(g[w].name)}}}}return p?{values:l,count:p,estimated:o,bones:[...h],meshes:[...d]}:null}var si=Ht.map(a=>({id:jt.get(a.body),regular:_n.find(e=>e.name===a.body),exaggerated:a}));function ao(a,e){if(!Number.isInteger(e)||e<0||e>100)throw Error("Invalid preset blend.");return Xc(a,e)}function Xc(a,e){let t=a.regular.settings,n=a.exaggerated.settings,i={};for(let s of _e)i[s]=(Math.round(t[s]*100)*(100-e)+Math.round(n[s]*100)*e)/1e4;return i}function qi(a,e){if(!a)return null;let t=a.regular.settings.rigStiffness,n=a.exaggerated.settings.rigStiffness,i=Math.round((e.rigStiffness-t)*100/(n-t));return i>=0&&i<=100&&Oe(e,ao(a,i))?i||0:null}function Ne(a){let e=a.switchAs??a.promoTarget;if(e)return si.find(i=>i.id===e);let t=si.find(i=>qi(i,a.parameters)!==null);if(t||_n.some(i=>Oe(a.parameters,i.settings)))return t;let n=a.name.toLowerCase();return si.find(i=>i.regular.name.toLowerCase()===n||i.exaggerated.name.toLowerCase()===n)}function Ki(a){let e=[],t=[];for(let s of a){let r=Ne(s);r?e.push({layer:s,pair:r}):t.push(s)}let n=e.length?qi(e[0].pair,e[0].layer.parameters):null;return n!==null&&e.some(({layer:s,pair:r})=>qi(r,s.parameters)!==n)&&(n=null),{linked:e,skipped:t,mode:n===0?"regular":n===100?"exaggerated":null,percent:n}}function Et(a,e){if((a.animated?.percent??null)!==e){if(e===null)a.animated=null;else{let t=new Map;a.animated={percent:e,settings(n){let i=Ne(n);return i?(t.has(i)||t.set(i,Xc(i,e)),t.get(i)):n.parameters}}}a.retune()}}var fe=a=>document.getElementById(a),qc=(a,e)=>Math.max(0,Math.min(Math.round(a),e.ticks)),Mn=(a,e)=>qc(a%e.duration*120,e),Yi=(a,e)=>a===e.ticks?e.duration*(1-1e-10):a/120;function Kc(a){let e=fe("keyTime"),t=fe("keySeconds"),n=fe("keyGraph"),i=fe("keyMarkers"),s=fe("useKeys"),r=fe("keyMode"),o=fe("addKey"),c,l,h,d,u=()=>tt(a.rig),p=()=>Yt(a.rig),f=w=>d?.tracks===a.regions.blendTracks&&d.id===w.id;function g(w,I){if(w===c&&l===I.ticks)return;c=w,l=I.ticks,h=null,i.replaceChildren(),e.max=l,t.max=I.duration.toFixed(3),fe("keyEnd").textContent="/ "+I.duration.toFixed(2)+" s",n.classList.toggle("muted",!w?.enabled);let R=w?.keys||[],k=R.length?"M0 "+(100-R[0][1]):"",P=0,D=100-(R[0]?.[1]??0);for(let[B,W]of R){let N=B/l*100,X=100-W;if(w.interpolation==="smooth"){let Y=(N-P)/3;k+=" C"+(P+Y)+" "+D+" "+(N-Y)+" "+X+" "+N+" "+X}else w.interpolation==="hold"?k+=" H"+N+" V"+X:k+=" L"+N+" "+X;if(B>l)break;P=N,D=X;let V=document.createElement("button");V.type="button",V.tabIndex=-1,V.dataset.tick=B,V.title=Yi(B,I).toFixed(3)+" s \xB7 "+W+"%",V.setAttribute("aria-label",V.title),V.style.left=N+"%",V.style.top=X+"%",V.onclick=()=>x(B),i.append(V)}fe("keyCurve").setAttribute("d",k?k+" H100":"")}function m(w=u(),I=p()){if(!w||fe("blendKeys").hidden)return;let R=Mn(a.time,w),k=Yi(R,w).toFixed(3);e.value=R,e.setAttribute("aria-valuetext",k+" seconds"),document.activeElement!==t&&(t.value=k),n.style.setProperty("--play",R*100/w.ticks+"%");let P=I?.keys||[],D=En(P,R),B=P[D-1]?.[0]===R,W=B?i.children[D-1]:null;W!==h&&(h?.classList.remove("current"),W?.classList.add("current"),h=W),o.classList.toggle("onKey",B),fe("keyAction").textContent=B?"Update key":"Add key",fe("deleteKey").disabled=!B,fe("prevKey").disabled=!D||D===1&&B,fe("nextKey").disabled=!P[D]||P[D][0]>w.ticks}function b(w,I){let R=u(),k=p(),P=k?.keys.length||0,D=R&&f(R);fe("blendKeys").hidden=!w&&!k&&!D,fe("noKeyMotion").hidden=!!R,fe("keyEditor").hidden=!R,R&&(g(k,R),s.checked=!!k?.enabled,s.disabled=!P,fe("keyCount").textContent=P?"Use "+P+(P===1?" key":" keys"):"Use keys",r.value=k?.interpolation??"linear",fe("keyOptions").hidden=!P,fe("undoKey").disabled=!D,o.disabled=!w||I&&!k?.enabled,fe("keyHelp").textContent=w?o.disabled?"Choose a common blend before adding a key.":k?.enabled?"Moving the slider pauses playback and sets a key.":P?"Keys off. Preview and bake use static settings.":"Add the first key to animate the blend.":"Link a region with Switch as to use these keys.",m(R,k))}function y(){let w=p();Et(a.regions,w?.enabled?Jt(w,Mn(a.time,u())):null),a.showPhysics()}function v(){a.view.finish(),a.playing&&a.setPlaying(!1)}function x(w){a.presets.finishBlend(),v();let I=u();!I||!Number.isFinite(w)||(a.time=Yi(qc(w,I),I),a.acc=0,a.rig.poseAt(a.time),a.rig.e.ch_reset(),++a.rig.shapeVersion,y())}function _(w){v();let I=u(),R=a.regions,k=R.blendTracks,P=p();if(JSON.stringify(P)===JSON.stringify(w))return y();let D=k.filter(B=>B.id!==I.id);w&&D.push(w);try{Ct(D)}catch{return a.notify("Could not store the key. Check the clip name and the number of keys."),y()}d={before:k,tracks:D,id:I.id},R.blendTracks=D,M()}function M(){a.regions.lastBatch=null,y(),a.regions.onChange?.()}function S(w){let I=u();if(!I)return;let R=p()||{id:I.id,interpolation:"linear",keys:[]},k=w??a.regions.animated?.percent??Ki(a.regions.items).percent;k!==null&&_(To(R,Mn(a.time,I),Math.round(k)))}o.onclick=()=>S(),s.onchange=()=>_({...p(),enabled:s.checked}),r.onchange=()=>_({...p(),interpolation:r.value}),fe("clearKeys").onclick=()=>_(void 0),fe("undoKey").onclick=()=>{f(u())&&(v(),a.regions.blendTracks=d.before,d=null,M())},fe("deleteKey").onclick=()=>{let w=p(),I=Mn(a.time,u()),R=w.keys.filter(([k])=>k!==I);_(R.length?{...w,keys:R}:void 0)};for(let[w,I]of[["prevKey",-1],["nextKey",1]])fe(w).onclick=()=>{let R=p().keys,k=Mn(a.time,u()),P=I<0?En(R,k-1)-1:En(R,k);R[P]&&x(R[P][0])};e.oninput=()=>x(+e.value),t.onfocus=v,t.onchange=()=>{x(t.valueAsNumber*120),t.value=Yi(Mn(a.time,u()),u()).toFixed(3)},t.onkeydown=w=>{w.key==="Enter"&&t.blur()};function C(w,I){let R=p();if(!R?.enabled)return!1;let k=u(),P=a.rig,D=Mn(a.time,k);for(let B=1;B<=w;B++)++D>k.ticks&&(D=1),!(B<w&&!I)&&(a.time=Yi(D,k),Et(a.regions,Jt(R,D)),P.poseAt(a.time,B<w),I?B<w?P.e.ch_bake_step():P.e.ch_advance(1):P.e.ch_follow());return a.presets.reflectTime(),m(k,R),!0}return{render:b,position:m,sync:y,put:S,advance:C}}function rr(a,e){let t=0;for(let n=0;n<a.length;++n)t+=a[n]*e[n];return t}function Ji(a,e,t){for(let n=0;n<a.length;++n)a[n]+=t*e[n]}function oo(a){let e=rr(a,a);if(!Number.isFinite(e))throw Error("Non-finite displacements in the bake. Check the rig transforms.");return e}async function Uf(a,e){let t=a.length,n=a.map((s,r)=>{let o=new Float64Array(t);return o[r]=1,o}),i=Math.max(...a.map((s,r)=>s[r]))*1e-13;for(let s=0;s<32;s++){let r=!1;for(let o=0;o<t;++o){for(let c=o+1;c<t;++c){let l=a[o],h=a[c],d=l[c];if(Math.abs(d)<=i)continue;r=!0;let u=(h[c]-l[o])/(2*d),p=(u<0?-1:1)/(Math.abs(u)+Math.hypot(1,u)),f=1/Math.sqrt(1+p*p),g=p*f;l[o]-=p*d,h[c]+=p*d,h[o]=l[c]=0;for(let m=0;m<t;m++){if(m!==o&&m!==c){let v=l[m],x=h[m];a[m][o]=l[m]=f*v-g*x,a[m][c]=h[m]=g*v+f*x}let b=n[o][m],y=n[c][m];n[o][m]=f*b-g*y,n[c][m]=g*b+f*y}}(o&7)===7&&await e()}if(!r)break}return n.map((s,r)=>({axis:s,energy:a[r][r]})).sort((s,r)=>r.energy-s.energy)}var ri=8,ar=class{constructor(e,t,n){let i=[];for(let o of t)for(let c=o.begin;c<o.begin+o.v;++c)e.strength[c]>.001&&i.push(c*3);this.ids=new Uint32Array(i),this.count=n.frames,this.limit=n.modes,this.tolerance=n.tolerance,this.energy=0;let s=this.ids.length*3,r=Math.min(s,this.count,n.sketch);this.basis=Array.from({length:r},()=>new Float32Array(s)),this.scratch=new Float32Array(s),this.cache=n.cached?new Float32Array(s*this.count):null,this.seed=123456789}gather(e){let t=this.scratch,n=this.ids;for(let i=0,s=0;i<n.length;++i){let r=n[i];t[s++]=e[r],t[s++]=e[r+1],t[s++]=e[r+2]}return t}record(e,t){let n=this.gather(t),i=this.basis,s=i.length;if(this.energy+=oo(n),this.cache&&this.cache.set(n,e*n.length),this.count===s){i[e].set(n);return}let r=Math.min(4,s);for(let o=0;o<r;o++){let c=this.seed;c^=c<<13,c^=c>>>17,c^=c<<5,this.seed=c;let l=o+r*((c>>>1)%Math.ceil((s-o)/r));Ji(i[l],n,c&1?1:-1)}}async orthogonalize(e){let t=[],n=0;for(let i of this.basis){n=Math.max(n,oo(i));for(let r=0;r<2;++r)for(let o of t)Ji(i,o,-rr(i,o)),i.length>12e4&&await e();let s=oo(i);if(s>n*1e-12){let r=1/Math.sqrt(s);for(let o=0;o<i.length;++o)i[o]*=r;t.push(i)}await e()}this.basis=t,this.scores=t.map(()=>new Float32Array(this.count))}project(e,t){let n=this.scratch.length,i=this.cache?this.cache.subarray(e*n,(e+1)*n):this.gather(t);for(let s=0;s<this.basis.length;++s)this.scores[s][e]=rr(i,this.basis[s])}async solve(e){this.cache=null;let t=this.scores,n=t.map(()=>new Float64Array(t.length));for(let o=0;o<t.length;++o){for(let c=0;c<=o;++c)n[o][c]=n[c][o]=rr(t[o],t[c]);await e()}let i=await Uf(n,e),s=[],r=0;for(let{axis:o,energy:c}of i){if(s.length>=this.limit||c<=this.energy*1e-14)break;let l=new Float64Array(this.count);for(let u=0;u<o.length;++u)Ji(l,t[u],o[u]);let h=0,d=0;for(let u of l)h=Math.max(h,u),d=Math.min(d,u);if(-d>h){for(let u=0;u<o.length;++u)o[u]*=-1;for(let u=0;u<l.length;++u)l[u]*=-1;[h,d]=[-d,-h]}if(h>0&&s.push({axis:o,values:l,hi:h,lo:d}),r+=c,r>=this.energy*(1-this.tolerance**2))break;await e()}this.scores=null,this.blocks=[],this.shapes=Math.max(1,s.length);for(let o=0;o<s.length;o+=ri){let c=s.slice(o,o+ri),l=c.some(h=>h.lo<0);l&&this.shapes++,this.blocks.push({group:c,shift:l})}this.error=this.energy>0?Math.sqrt(Math.max(0,1-r/this.energy)):0}async emit(e,t,n,i,s,r){let o=s,c=this.ids,l=new Float32Array(this.scratch.length);function h(d,u){for(let p=0,f=0;p<c.length;++p){let g=c[p];e[g]=d[f++]*u,e[g+1]=d[f++]*u,e[g+2]=d[f++]*u}t(e)}for(let{group:d,shift:u}of this.blocks){let p=new Float64Array(this.count);for(let{values:f,lo:g}of d)if(g<0)for(let m=0;m<this.count;++m)p[m]=Math.max(p[m],f[m]/g);l.fill(0);for(let{axis:f,values:g,hi:m,lo:b}of d){let y=this.scratch;y.fill(0);for(let v=0;v<f.length;v++)Ji(y,this.basis[v],f[v]),y.length>12e4&&await r();b<0&&Ji(l,y,b),h(y,m-b);for(let v=0;v<this.count;++v)n[v*i+o]=Math.min(1,Math.max(0,(g[v]-b*p[v])/(m-b)));++o,await r()}if(u){h(l,1);for(let f=0;f<this.count;++f)n[f*i+o]=p[f];++o,await r()}}this.blocks.length||h(l,0),this.basis=this.blocks=this.scratch=null}};function co(a,e){if(!a)throw Error(e)}function Yc(a,e){let t=Array(e).fill(1/0),n=Array(e).fill(-1/0);for(let i=0;i<a.length;i++){let s=a[i],r=i%e;if(!Number.isFinite(s))throw Error("A non-finite value was found in the animation.");s<t[r]&&(t[r]=s),s>n[r]&&(n[r]=s)}return{min:t,max:n}}var or=class{constructor(e){let t=new DataView(e),n=t.getUint32(12,!0);this.doc=JSON.parse(new TextDecoder().decode(new Uint8Array(e,20,n)));let i=this.doc;co(i.buffers?.length===1&&!i.buffers[0].uri&&n+28<=e.byteLength&&t.getUint32(24+n,!0)===5130562,"Baking needs a self-contained GLB with one embedded binary buffer. Export it without compression.");let s=t.getUint32(20+n,!0);co(s>=i.buffers[0].byteLength&&s+n+28===e.byteLength&&!(s%4),"The GLB has an invalid or unsupported binary chunk."),this.chunks=[new Uint8Array(e,28+n,s)],this.size=s,i.bufferViews??(i.bufferViews=[]),i.animations??(i.animations=[]),this.empty=new Map}view(e){let t=this.doc,n={buffer:0,byteOffset:this.size,byteLength:e.byteLength};this.chunks.push(e),this.size+=e.byteLength;let i=(4-this.size%4)%4;return i&&(this.chunks.push(new Uint8Array(i)),this.size+=i),co(this.size<=384*1024*1024,"This bake exceeds the export memory budget. Reduce the sample rate or region size."),t.bufferViews.push(n)-1}floats(e,t=1){let n=["","SCALAR","VEC2","VEC3","VEC4"][t],i=Yc(e,t);return this.doc.accessors.push({bufferView:this.view(e),componentType:5126,count:e.length/t,type:n,...i})-1}vectorWriter(e,t){let n=e.length<t,i=n&&e.length?{bufferView:this.view(e),componentType:e.BYTES_PER_ELEMENT===2?5123:5125}:null;return s=>{if(!e.length&&this.empty.has(t))return this.empty.get(t);let{min:r,max:o}=Yc(s,3),c={componentType:5126,count:t,type:"VEC3",min:r,max:o};if(!n)c.bufferView=this.view(s);else{for(let h=0;h<3;h++)r[h]=Math.min(r[h],0),o[h]=Math.max(o[h],0);i&&(c.sparse={count:e.length,indices:i,values:{bufferView:this.view(s)}})}let l=this.doc.accessors.push(c)-1;return e.length||this.empty.set(t,l),l}}finish(){this.doc.buffers[0].byteLength=this.size;let e=new TextEncoder().encode(JSON.stringify(this.doc)),t=new Uint8Array((4-e.length%4)%4).fill(32),n=e.length+t.length,i=new Uint32Array([1179937895,2,28+n+this.size,n,1313821514]),s=new Uint32Array([this.size,5130562]);return new Blob([i,e,t,s,...this.chunks],{type:"model/gltf-binary"})}};function Jc(a,e,t,n){t.fill(0);for(let i=0;i<e.length;i+=3){let s=e[i],r=e[i+1],o=e[i+2],c=a[r]-a[s],l=a[r+1]-a[s+1],h=a[r+2]-a[s+2],d=a[o]-a[s],u=a[o+1]-a[s+1],p=a[o+2]-a[s+2],f=l*p-h*u,g=h*d-c*p,m=c*u-l*d;for(let b=i;b<i+3;b++){let y=e[b];t[y]+=f,t[y+1]+=g,t[y+2]+=m}}for(let i=0;i<t.length;i+=3){let s=Math.sqrt(t[i]*t[i]+t[i+1]*t[i+1]+t[i+2]*t[i+2]);n&&(n[i/3]=s>1e-18?1/s:0),s>0&&(t[i]/=s,t[i+1]/=s,t[i+2]/=s)}}function Df(a,e,t,n,i,s){n.fill(0);for(let r=0;r<e.length;r+=3){let o=e[r],c=e[r+1],l=e[r+2],h=a[c]-a[o],d=a[c+1]-a[o+1],u=a[c+2]-a[o+2],p=a[l]-a[o],f=a[l+1]-a[o+1],g=a[l+2]-a[o+2],m=t[c]-t[o],b=t[c+1]-t[o+1],y=t[c+2]-t[o+2],v=t[l]-t[o],x=t[l+1]-t[o+1],_=t[l+2]-t[o+2],M=b*g-y*f+d*_-u*x,S=y*p-m*g+u*v-h*_,C=m*f-b*p+h*x-d*v;for(let w=r;w<r+3;w++){let I=e[w];n[I]+=M,n[I+1]+=S,n[I+2]+=C}}for(let r=0;r<n.length;r+=3){let o=n[r]*i[r]+n[r+1]*i[r+1]+n[r+2]*i[r+2];for(let c=r;c<r+3;c++)n[c]=(n[c]-i[c]*o)*s[r/3]}}function Qc(a,e,t,n,i=!1){let{begin:s,v:r,first:o,faces:c,attr:l}=t,h=r>65535?Uint32Array:Uint16Array,d=[],u=new Uint8Array(r);for(let S=0;S<r;S++)e.strength[s+S]>.001&&(u[S]=1,d.push(S));let p=a.vectorWriter(new h(d),r),f=n.targets??(n.targets=[]),g,m,b,y,v,x,_,M;if(l.normal&&d.length){b=new Uint32Array(c*3);for(let S=0;S<b.length;S+=3){let C=3*o+S,w=e.indices[C]-s,I=e.indices[C+1]-s,R=e.indices[C+2]-s;b[S]=3*w,b[S+1]=3*I,b[S+2]=3*R,(u[w]===1||u[I]===1||u[R]===1)&&(u[w]||(u[w]=2),u[I]||(u[I]=2),u[R]||(u[R]=2))}x=[];for(let S=0;S<r;S++)u[S]&&x.push(S);_=a.vectorWriter(new h(x),r),g=new Float32Array(3*r);for(let S=0;S<r;S++)g[S*3]=l.position.getX(S),g[S*3+1]=l.position.getY(S),g[S*3+2]=l.position.getZ(S);m=g.slice(),y=new Float32Array(3*r),v=new Float32Array(3*r),i&&(M=new Float32Array(r),g.fill(0)),Jc(m,b,y,M)}return S=>{let C=new Float32Array(d.length*3);for(let I=0;I<d.length;I++){let R=d[I]*3,k=3*s+R;for(let P=0;P<3;P++)C[I*3+P]=S[k+P],g&&(g[R+P]=i?S[k+P]:m[R+P]+S[k+P])}let w={POSITION:p(C)};if(g){i?Df(m,b,g,v,y,M):Jc(g,b,v);let I=new Float32Array(x.length*3);for(let R=0;R<x.length;R++){let k=x[R],P=3*k;if(i){I[R*3]=v[P],I[R*3+1]=v[P+1],I[R*3+2]=v[P+2];continue}let D=l.normal.getX(k),B=l.normal.getY(k),W=l.normal.getZ(k),N=D+(v[P]-y[P]),X=B+(v[P+1]-y[P+1]),V=W+(v[P+2]-y[P+2]),Y=1/(Math.sqrt(N*N+X*X+V*V)||1);I[R*3]=N*Y-D,I[R*3+1]=X*Y-B,I[R*3+2]=V*Y-W}w.NORMAL=_(I)}f.push(w)}}var Zc=a=>JSON.parse(JSON.stringify(a)),Ff=Math.PI*2,Bf=1/120,Me=(a,e)=>{if(!a)throw Error(e)},Of=()=>new Promise(a=>setTimeout(a,0));function zf(a){return!!a?.duration&&Qi(a)===null}function Qi(a){for(let e of a.tracks){let t=e.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline,n=e.getValueSize()/(t?3:1),i=e.values,s=t?n:0,r=i.length-n-s,o=e.name.endsWith(".quaternion")&&i[s]*i[r]+i[s+1]*i[r+1]+i[s+2]*i[r+2]+i[s+3]*i[r+3]<0?-1:1;for(let c=0;c<n;c++)if(Math.abs(i[s+c]-o*i[r+c])>1e-4)return e.name||"pose"}return null}function Zi(a,e){let t=Yt(a,e),n=t?.enabled&&a.regions.items.some(s=>s.enabled&&s.count&&Ne(s))?t:null,i=!n||Jt(t,0)===Jt(t,tt(a,e).ticks);return{blendTrack:n,matchedEnds:i}}function lo(a){let e=new Set,t=0;for(let o of a.parts)for(let c=o.begin;c<o.begin+o.v;c++)a.strength[c]>.001&&(e.add(o.nodeIndex),t++);Me(e.size&&!e.has(void 0),"Could not map a selected part to a GLB node.");let n=0,i=new Map,s=new Map;for(let o of a.parts)if(e.has(o.nodeIndex)){n+=o.v,i.set(o.nodeIndex,o.mesh.morphTargetInfluences?.length||0);let c=o.nodeIndex;s.has(c)||s.set(c,{id:c,name:o.name||"Mesh "+c,vertices:0,old:i.get(c)}),s.get(c).vertices+=o.v}let r=[...i.values()].reduce((o,c)=>o+c,0);return{affected:e,active:t,expanded:n,previous:i,nodes:s,old:r}}function $i(a,{motion:e,fps:t,loop:n,compression:i="auto"},s){Me(a.regions?.simulated,"Paint a region or enable an existing region before baking."),Me([5,10,15,24,30,60].includes(t),"Choose an available sample rate.");let r=/^clip-\d+$/.test(e)?Number(e.slice(5)):-1,o=a.clips[r],c=e==="sway",l=e==="nudge";Me(o||c||l||e==="rest","Choose a motion to bake."),l&&Me(a.totalSelected&&a.regions.current.enabled,"Select a painted, enabled region for Nudge.");let h=o?o.duration:c?Ff/4.2:2;Me(Number.isFinite(h)&&h>=Bf,"Choose a clip with a nonzero duration.");let{blendTrack:d,matchedEnds:u}=Zi(a,e),p=!!n&&u&&(c||zf(o));Me(["auto","compressed","high","exact"].includes(i),"Choose a blend shape mode."),Me(h<=3600,"For clips over an hour, send a shorter Timeline range.");let f=Math.round(h*120),{affected:g,active:m,expanded:b,previous:y,nodes:v,old:x}=s||lo(a),_=Math.min(f,Math.max(1,Math.round(h*t))),M=_+(p?0:1),S=M<=360&&b*M<=18e6&&g.size*M*M<=12e6&&(x+M*g.size)*(_+1)<=12e6,C=i==="auto"?!S||M>90:i!=="exact";Me(C||S,"This clip is too large for Exact. Choose Compressed to keep the sample rate.");let w=C?Math.min(f,Math.max(1,Math.ceil(h*t-Math.max(1e-4,h*t*1e-7)))):_,I=w+1,R=I-(p?1:0),k=i==="high",P=0,D=0;if(C){let V=Math.floor(12e6/I),Y=Math.floor(6e6/I),U=Math.min(k?96:48,Math.max(2,R),Math.floor(18e6/b),Math.floor((V-x)/g.size),Y-Math.max(...y.values()));P=Math.floor(U*ri/(ri+1)),Me(P>0,"The combined weight tracks are too large. Use fewer meshes or a shorter Timeline range."),D=Math.min(2*P+8,Math.floor(192*1024**2/(12*m)),Math.floor(18e6/(R*g.size))),P=Math.min(P,D),Me(P>0,"Not enough space for compression. Use fewer meshes or shorten this clip.")}let B=C&&m*R*12<=48*1024**2,W=C?P+Math.ceil(P/ri):R,N=k?.0025:.01,X=o?o.name||"Animation_"+(r+1):c?"Sway":l?"Nudge":"Settle";return{idx:r,sourceName:X,outputName:ho(X+"_Baked",new Set(a.clips.map(V=>V.name))),meshStats:[...v.values()].map(V=>({...V,added:W})),blendTrack:d,closed:p,kick:l,sway:c,duration:h,ticks:f,intervals:w,shapes:W,affected:g,expanded:b,samples:I,frames:R,compressed:C,modes:P,sketch:D,cached:B,tolerance:N,fps:t}}function ho(a,e){let t=a;for(let n=2;e.has(t);n++)t=a+"_"+n;return e.add(t),t}function ai(a,e,t,n,i){let s=a.samplers.push({input:n,output:i,interpolation:"LINEAR"})-1;a.channels.push({sampler:s,target:{node:e,path:t}})}function $c(a,e){let t=[],n=new Map;a.channels=a.channels.filter(i=>!e(i));for(let i of a.channels)n.has(i.sampler)||n.set(i.sampler,t.push(a.samplers[i.sampler])-1),i.sampler=n.get(i.sampler);a.samplers=t}async function Gf(a,e,t){let n,i=new Map;for(let s of e.doc.animations){let r=new Map,o=new Set;for(let c of s.channels){let l=t.get(c.target.node);if(!l||c.target.path!=="weights")continue;o.add(c.target.node);let{old:h,width:d}=l,u=c.sampler+"-"+d;if(!r.has(u)){let p=s.samplers[c.sampler],f=await a.sourceAccessor(p.output);Me(h>0&&f.itemSize===1&&f.count%h===0,"Invalid source morph animation.");let g=f.count/h*d;Me(g<=12e6&&e.size+g*4<=384*1024*1024,"The source has a large morph animation. Lower the sample rate or use a shorter clip.");let m=new Float32Array(g);for(let b=0;b<f.count;b++)m[Math.floor(b/h)*d+b%h]=f.getX(b);r.set(u,s.samplers.push({...p,output:e.floats(m)})-1)}c.sampler=r.get(u)}r.size&&$c(s,()=>!1);for(let c of t.keys())if(!o.has(c)){let l=e.doc.nodes[c];n??(n=e.floats(new Float32Array([0]))),i.has(c)||i.set(c,e.floats(Float32Array.from(l.weights??e.doc.meshes[l.mesh].weights))),ai(s,c,"weights",n,i.get(c))}}}function Vf(a,e,t,n){let{doc:i}=a,s=i.nodes[t],r=s.mesh;i.nodes.some((m,b)=>b!==t&&m.mesh===r)&&(s.mesh=i.meshes.push(Zc(i.meshes[r]))-1);let o=i.meshes[s.mesh],c=e.parts.filter(m=>m.nodeIndex===t),l=o.primitives[0].targets?.length||0,h=o.primitives.map((m,b)=>{let y=c.find(v=>v.primitiveIndex===b);return Me(y&&i.accessors[m.attributes.POSITION].count===y.v&&(m.targets?.length||0)===l&&[4,5,6].includes(m.mode??4),"A selected mesh contains unsupported primitives. Export it as triangles with matching targets."),Me(m.attributes.JOINTS_1===void 0,"Export the selected mesh with at most four bone influences per vertex."),Qc(a,e,y,m,n.compressed)}),d=c.find(m=>m.mesh.morphTargetInfluences?.length===l),u=n.compressed?new ar(e,c,n):null,p=l&&u?new Float32Array(l*n.samples):null,f=m=>{for(let b of h)b(m)},g={old:l,fit:u,width:0,values:null,allocate(m){let b=this.width=l+m;Me(b*n.samples<=12e6,"Too many existing shapes for this weight track."),o.extras??(o.extras={});let y=Array.from({length:l},(_,M)=>o.extras.targetNames?.[M]??"Shape_"+(M+1)),v=new Set(y);for(let _=0;_<m;_++)y.push(ho("SoftLab_"+String(_+1).padStart(3,"0"),v));o.extras.targetNames=y;let x=_=>Array.from({length:b},(M,S)=>S<l?_?.[S]??0:0);o.weights=x(o.weights),s.weights&&(s.weights=x(s.weights)),this.values=new Float32Array(b*n.samples)},append(m,b){let y=m*(u?l:this.width),v=p||this.values;for(let _=0;_<l;_++)v[y+_]=d?.mesh.morphTargetInfluences[_]??s.weights?.[_]??o.weights?.[_]??0;let x=m===n.frames;u?x||u.record(m,b):(x||f(b),this.values[y+l+(x?0:m)]=1)},async compress(m,b){if(await u.solve(b),this.allocate(u.shapes),p)for(let y=0;y<n.samples;++y)for(let v=0;v<l;++v)this.values[y*this.width+v]=p[y*l+v];await u.emit(m,f,this.values,this.width,l,b),n.closed&&this.values.copyWithin(n.frames*this.width,0,this.width)}};return u||g.allocate(n.shapes),g}function Hf(a,e,t,n,i,s){let r=e.scenes[e.scene??0],o=e.nodes.push({name:"SoftLab_Sway",children:r.nodes})-1;r.nodes=[o];let c=new Float32Array(i.length*3),l=new Float32Array(i.length*4),h=new j,d=a.fit.clone().invert(),u=new A,p=new A,f=new we;for(let g=0;g<i.length;g++){let m=i[g];h.makeRotationZ(.105*Math.sin(4.2*m)),h.setPosition(.13*Math.sin(4.2*m),.09*Math.sin(8.4*m),0),h.premultiply(d).multiply(a.fit).decompose(u,f,p),u.toArray(c,g*3),f.toArray(l,g*4)}if(c.set(c.subarray(0,3),c.length-3),l.set(l.subarray(0,4),l.length-4),ai(t,o,"translation",s,n.floats(c,3)),ai(t,o,"rotation",s,n.floats(l,4)),e.animations.length){let g=n.floats(new Float32Array([0])),m=n.floats(new Float32Array([0,0,0]),3),b=n.floats(new Float32Array([0,0,0,1]),4);for(let y of e.animations)ai(y,o,"translation",g,m),ai(y,o,"rotation",g,b)}}async function cr(a,e={}){let{motion:t=a.motion,fps:n=30,loop:i=!1,signal:s,onProgress:r=()=>{},returnTime:o=0}=e,c=()=>{if(s?.aborted)throw new DOMException("Bake cancelled.","AbortError")};c();let l=$i(a,{motion:t,fps:n,loop:i,compression:e.compression}),{closed:h,duration:d,intervals:u,ticks:p,affected:f,idx:g}=l,m=new or(a.source),b=m.doc,y=g>=0?Zc(b.animations[g]):{channels:[],samplers:[]};y.name=ho(l.sourceName+"_Baked",new Set(b.animations.map(N=>N.name))),$c(y,N=>N.target.path==="weights"&&f.has(N.target.node));let v=new Float32Array(l.samples),x=new Int32Array(l.samples);for(let N=0;N<=u;++N){let X=N===u?p:l.compressed?Math.min(Math.round(N*120/n),p-(u-N)):Math.round(N*p/u);x[N]=X,v[N]=l.compressed&&N!==u?X/120:X*d/p}let _=m.floats(v),M=new Map;for(let N of f)M.set(N,Vf(m,a,N,l));let S=a.motion,C=a.regions.animated?.percent??null,w=h?Math.min(480,Math.max(150,p*2)):0,I=N=>{if(N===p)return g>=0?d*(1-1e-10):d;let X=N<0?(N%p+p)%p:N;return l.compressed?X/120:X*d/p},R=new Float32Array(a.e.memory.buffer,a.e.ch_ptr(19),a.n*3),k=performance.now(),P="Preparing the bake",D=0;async function B(N=!1){c(),!(!N&&performance.now()-k<30)&&(r(D,P),await Of(),c(),k=performance.now())}async function W(N,X,V){let Y=0;a.changeMotion(l.kick?"rest":t),a.poseAt(I(-w)),a.e.ch_reset(),l.blendTrack||Et(a.regions,null),l.kick&&a.e.ch_kick(1.12,3.38,.45);for(let U=-w;U<=p;U++){if(l.blendTrack){let H=U<0?(U%p+p)%p:U;Et(a.regions,Jt(l.blendTrack,H))}if(U>-w&&(a.motion!=="rest"&&a.poseAt(I(U),!0),a.e.ch_bake_step()),U===x[Y]){Me(a.e.ch_local_offsets()>=0,"A selected bone has a collapsed transform. Remove zero scales and bake again.");for(let H of M.values())N?Y<l.frames&&H.fit.project(Y,R):H.append(Y,R);Y++}performance.now()-k>=30&&(D=X+(U+w)/(p+w)*(V-X),P=U<0?"Warming up the loop":N?"Fitting motion":"Simulating motion",await B())}Me(Y===l.samples,"A simulation sample was missed.")}try{let N=l.cached?.65:.43;if(await W(!1,0,l.compressed?N:.96),l.compressed){P="Finding reusable shapes",D=N,await B(!0);for(let V of M.values())await V.fit.orthogonalize(B);if(l.cached){P="Fitting motion";for(let V=0;V<l.frames;++V){for(let Y of M.values())Y.fit.project(V);D=N+.22*V/l.frames,performance.now()-k>=30&&await B()}}else await W(!0,N,.87);P="Compressing blend shapes",D=.87,await B(!0),l.shapes=0,l.error=0,l.totalShapes=0;for(let V of M.values())await V.compress(R,B),l.error=Math.max(l.error,V.fit.error),l.shapes=Math.max(l.shapes,V.fit.shapes),l.totalShapes+=V.fit.shapes,D+=.095/M.size}P="Writing GLB",D=.97,await B(!0),await Gf(a,m,M),c(),l.sway&&Hf(a,b,y,m,v,_);for(let[V,Y]of M)ai(y,V,"weights",_,m.floats(Y.values));b.animations.unshift(y);for(let V of l.meshStats){let Y=M.get(V.id);V.added=Y.width-Y.old,V.error=Y.fit?.error}let X=m.finish();return r(1,"Ready"),{blob:X,clipName:y.name,plan:l}}finally{a.changeMotion(S),a.poseAt(o),a.e.ch_reset(),Et(a.regions,C),++a.shapeVersion}}function el(a){return a.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9_-]+/g,"-").slice(0,65).replace(/^-+|-+$/g,"")||"clip"}function uo(a,e,t){let n="SoftLab-"+el(a.replace(/\.glb$/i,""));return e==null?n+".zip":n+"-"+String(e+1).padStart(2,"0")+"-"+el(t)+".glb"}function tl(a,e){let t=a.regions.items.filter(o=>o.enabled&&o.count),n=Tn(["softlab-1.19.0",Io(a),...t.flatMap(o=>[o.values,_e.map(c=>o.parameters[c]),Ne(o)?.id||""])]),i,s;try{if(!e)throw Error("Turn on All physics in Regions before baking.");if(!a.regions.simulated)throw Error("Paint or enable at least one region before baking.");i=lo(a)}catch(o){s=o.message}let r=a.clips.map((o,c)=>{let l="clip-"+c,h=tt(a,l),d=a.blenderLink?.target?.clips?.[c],{matchedEnds:u,blendTrack:p}=Zi(a,l),f=u?Qi(o):"Blend keys differ",g=o.name||"Animation "+(c+1),m=h?.id,b=a.regions.blendTracks.some(_=>_.id.startsWith("clip:")&&_.id.replace(/^clip:[0-9]+:/,"")===o.name),y=!!d&&!d.id||b,v=a.regions.bakeRecords.find(_=>_.id===m),x=Tn([n,m,Co(o),p||null]);return{index:c,motion:l,id:m,unknown:y,label:g,duration:o.duration,mismatch:f,previous:v,signature:x,keys:p?.keys.length||0,filename:uo(a.fileName,c,g),dest:d,unassigned:b}});return{geometry:i,error:s,clips:r}}function nl(a,e,t,n,i,s){if(e.error)throw Error(e.error);let r=Object.freeze({motion:t.motion,fps:n,compression:i,loop:!!s&&!t.mismatch}),o=$i(a,r,e.geometry);if(!t.id)throw Error("Check the duration of this source animation.");let c=Tn([t.signature,n,i,o.closed]);return Object.freeze({index:t.index,label:t.label,id:t.id,options:r,recipe:c,filename:t.filename,samples:o.samples,shapes:o.shapes,compressed:o.compressed,expanded:o.expanded*o.shapes*24,closed:o.closed})}function il(a,e,t,n,i){if(!e||!e.id||a.unknown||i?.detached)return"Needs review";if(!t)return a.dest?.replacing||i?.staged?.includes(e.index)?"Needs review":"New";if(t.id!==e.id)return"Needs review";if(t.recipe!==e.recipe)return"Needs rebake";let s=n?.blob&&!n.failed&&n.job.recipe===e.recipe&&n.job.filename===t.result,r=i?.online&&(i.receipts?.[e.index]||a.dest?.applied)===t.result;return s||r?"Current":"Needs review"}function Wf(a){let e=a.items.map(t=>Object.freeze({...t,values:t.enabled&&t.count?t.values.slice():null,parameters:Object.freeze({...t.parameters}),undo:[],redo:[]}));return Object.assign(Object.create(Object.getPrototypeOf(a)),a,{items:e,blendTracks:Ct(a.blendTracks),animated:null,onChange:null,lastBatch:null})}async function sl(a,e,{send:t=!1,signal:n,returnTime:i=0,event:s=()=>{},before:r=async()=>{},bake:o=cr}={}){let c=Array.from(e),l=a.regions,h=a.motion,d={done:0,failed:0,stopped:0},u=Wf(l),p=a.blenderLink;async function f(g,m){let b=(S,C)=>s({job:g,number:m,type:"progress",value:S,stage:C});b(0,"Preparing");let{blob:y,plan:v,clipName:x}=await o(a,{...g.options,returnTime:i,signal:n,onProgress:b}),_={job:g,size:y.size,name:x,shapes:v.totalShapes??v.meshStats.reduce((S,C)=>S+C.added,0),rms:v.error,blob:y},M=g.filename;if(t&&!n?.aborted){b(1,"Sending to Blender");try{let S=await p.send(y,v.fps,v.closed,v.idx);M=S.id,p.staged=[...new Set([...p.staged||[],v.idx])],p.receipts={...p.receipts,[v.idx]:S.id},_.receipt=M,_.blob=null}catch(S){_.failed=!0,s({job:g,number:m,type:"failed",result:_,message:S.message+" Save the GLB or retry."}),d.failed++;return}}Ro(l,{id:g.id,recipe:g.recipe,loop:g.closed,fps:g.options.fps,quality:g.options.compression,result:M}),d.done++,s({job:g,number:m,type:"done",result:_})}try{t&&await p.sync?.flush(),a.regions=u,u.compile();for(let[g,m]of c.entries()){if(n?.aborted||(await r(m,g),n?.aborted))break;try{await f(m,g)}catch(b){if(n?.aborted)break;d.failed++,s({job:m,number:g,type:"failed",message:b.message||"Could not bake this clip."})}await new Promise(b=>setTimeout(b,0))}return d.stopped=c.length-d.done-d.failed,d}finally{a.regions=l,a.motion!==h&&a.changeMotion(h),a.poseAt(i),l.compile(),a.e.ch_reset(),t&&await p.sync?.flush()}}var jf=Uint32Array.from({length:256},(a,e)=>{for(let t=0;t<8;++t)e=e&1?e>>>1^3988292384:e>>>1;return e});function fo(a){return a.length>0&&a.length<65535&&a.reduce((e,t)=>e+t.blob.size+76+2*t.job.filename.length,22)<=134217728}async function rl(a,e,t=()=>{}){if(!fo(a))throw Error("Use the individual Save GLB buttons for this batch.");let n=new Set,i=[],s=[],r=0,o=0;for(let[h,{job:d,blob:u}]of a.entries()){if(!/^SoftLab-[a-zA-Z0-9_-]+\.glb$/.test(d.filename)||n.has(d.filename))throw Error("These files need distinct GLB filenames.");n.add(d.filename);let p=new TextEncoder().encode(d.filename),f=-1;for(let v=0,x=1024*1024;v<u.size;v+=x){let _=new Uint8Array(await u.slice(v,v+x).arrayBuffer());if(e?.aborted)throw new DOMException("Cancelled","AbortError");for(let M=0;M<_.length;++M)f=f>>>8^jf[(f^_[M])&255];t((h+Math.min(1,(v+x)/u.size))/a.length)}let g=new Uint8Array(30),m=new DataView(g.buffer);m.setUint32(0,67324752,!0),m.setUint16(4,20,!0),m.setUint16(12,33,!0),m.setUint32(14,~f,!0),m.setUint32(18,u.size,!0),m.setUint32(22,u.size,!0),m.setUint16(26,p.length,!0),i.push(g,p,u);let b=new Uint8Array(46),y=new DataView(b.buffer);y.setUint32(0,33639248,!0),y.setUint16(4,20,!0),b.set(g.subarray(4),6),y.setUint32(42,r,!0),s.push(b,p),o+=b.length+p.length,r+=g.length+p.length+u.size}let c=new Uint8Array(22),l=new DataView(c.buffer);return l.setUint32(0,101010256,!0),l.setUint16(8,a.length,!0),l.setUint16(10,a.length,!0),l.setUint32(12,o,!0),l.setUint32(16,r,!0),new Blob([...i,...s,c],{type:"application/zip"})}var le=a=>document.getElementById(a),po=a=>(a/1e6).toFixed(1)+" MB",Xf={auto:"Auto",compressed:"Compressed",high:"High detail",exact:"Exact"};function Ae(a,e,t=""){let n=document.createElement(a);return n.className=e,n.textContent=t,n}function ol(a,e){let t=document.createElement("a");t.download=e,t.href=URL.createObjectURL(a),t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),15e3)}function cl(a,e){let t=le("batchPanel"),n=le("bakeDialog"),i=le("batchList"),s=le("batchRate"),r=le("batchQuality"),o=le("batchStart"),c=le("batchStatus"),l=le("batchProgress"),h=le("batchClose"),d=le("batchRetry"),u=le("batchResume"),p=le("batchZip"),f=[],g,m,b,y,v=!1,x=new Map,_=new Map,M=new Map,S=()=>[...x.values()].filter(U=>U.blob),C=()=>!!(m||b),w=(globalThis.navigator?.deviceMemory||8)<=4?134217728/2:134217728;a.resetBakePrefs=()=>{_.clear(),M.clear(),s.value="30",r.value="auto"},a.releaseBakes=()=>{x.clear(),a.resetBakePrefs(),f=[],g=null,v=!1,i.replaceChildren()};for(let U of le("bakeRate").options)s.add(U.cloneNode(!0));s.value="30";let I=U=>{for(let[H,q]of Object.entries(Xf))U.add(new Option(q,H))};I(r);function R(U){let H=x.get(U.index);if(U.result.replaceChildren(),U.result.hidden=!H,!H)return;let q=H.job,se=[H.receipt?H.name:q.filename,q.options.fps+" fps",q.compressed?"Compressed":"Exact",q.closed?"Loop":"Once",H.shapes+" shapes",po(H.size)];H.rms!=null&&se.push((H.rms*100).toFixed(2)+"% RMS");let Se=Ae("span","",se.join(" \xB7 "));if(U.result.append(Se),H.blob){let T=Ae("button","secondary",H.saved?"Save again":"Save GLB");T.type="button",T.setAttribute("aria-label","Save GLB "+q.filename),T.onclick=()=>{ol(H.blob,q.filename),H.saved=!0,T.textContent="Save again",k()},U.result.append(T)}else U.result.append(Ae("strong","",H.receipt?"Sent":"Released"))}function k(){let U=S(),H=U.reduce((J,se)=>J+se.size,0),q=fo(U);le("batchSaves").hidden=U.length===0,p.hidden=U.length<2||!q,p.disabled=!!b||!!m&&!y,p.textContent=b?"Packing\u2026":"Download ZIP ("+U.length+")",le("batchSize").textContent=po(H)+(q?" \xB7 All available GLBs":" \xB7 Save each GLB separately"),u.hidden=!y,u.disabled=!!b||U.some(J=>!J.saved)}function P(){if(t.hidden||!g||C())return;let U=a.rig,H=U.blenderLink,q=0,J=0,se=0,Se=0,T=0,L=0;le("batchIntro").textContent=e()?H?.canApply&&!H.detached?"Each clip goes to the Blender sidebar. Review the targets there before choosing Apply Selected.":"Each clip goes to the Blender sidebar. Choose a result there to import as a new copy.":"Bake one GLB per clip. Save each result or download a ZIP of all available files up to 128 MiB.";for(let G of f){let{clip:O,pick:Z,mode:de,loop:oe,index:pe,detail:be,state:Ee,error:Xt}=G,is=de.value||r.value;_.set(pe,{checked:Z.checked,mode:de.value,loop:oe.checked});let qt=U.regions.bakeRecords.find(An=>An.id===O.id),ze=[O.duration.toFixed(2)+" s"];G.job=null;let Kt="";try{G.job=nl(U,g,O,Number(s.value),is,oe.checked);let An=G.job;ze.push(An.samples+" samples",An.compressed?"Compressed":"Exact"),O.keys&&ze.push(O.keys+" blend keys")}catch(An){Kt=An.message}if(O.mismatch&&ze.push("Once"),O.unassigned&&ze.push("Unassigned older blend keys"),e()&&O.dest&&(O.dest.kind==="AMBIGUOUS"?ze.push("Import copy only"):O.dest.kind==="ACTION"&&ze.push("Slot "+O.dest.slot),O.dest.replacing&&ze.push("Existing bake")),e()&&H?.staged?.includes(pe)&&ze.push("Pending in Blender"),G.current=il(O,G.job,qt,x.get(pe),H),Ee.textContent=Kt?"Blocked":G.failure?"Failed":G.current,Ee.dataset.kind=Kt||G.failure?"blocked":G.current==="Current"?"ok":"",Ee.title=G.current==="Needs review"?"The source or previous output could not be verified. Check this clip before baking.":"",be.textContent=ze.join(" \xB7 "),Xt.textContent=Kt||G.failure||"",G.retry.hidden=!G.failure||!G.job,G.failure&&G.job&&T++,!!Z.checked){if(q++,Kt){J++;continue}e()&&H?.staged?.includes(pe)&&L++,se+=G.job.samples,Se+=G.job.expanded}}le("batchCount").textContent=q+" of "+f.length+" selected";let F=q-J;le("batchEstimate").textContent=(F?F+" ready \xB7 "+se.toLocaleString()+" samples \xB7 Up to "+po(Se)+" expanded shapes on import.":"Select at least one ready clip.")+(J?" Skipping "+J+" blocked.":"")+(L?" Sending replaces "+L+" pending result(s).":""),o.disabled=!F,o.textContent="Bake selected ("+F+")",d.hidden=!T,d.textContent="Retry failed ("+T+")",k()}function D(){c.textContent="",l.hidden=!0,P()}function B(){let U=a.rig;g=tl(U,le("enableRig").checked);let H=g.clips.filter(q=>q.previous);!_.size&&H.length&&(s.value=String(H[0].previous.fps),r.value=H[0].previous.quality),f=g.clips.map(q=>{let J=q.index,se=_.get(J),Se=q.previous,T=Ae("div","batchRow"),L=Ae("label","batchSource"),F=Ae("input","batchPick");F.type="checkbox",F.checked=se?.checked??!0;let G=Ae("span","batchTitle"),O=Ae("strong","",J+1+" \xB7 "+q.label);O.title=q.label;let Z=Ae("span","batchDetail");G.append(O,Z),L.append(F,G);let de=Ae("div","batchOptions"),oe=Ae("span","batchState"),pe=Ae("label","batchLoop"),be=Ae("input","");be.type="checkbox",be.disabled=!!q.mismatch,be.checked=!be.disabled&&(se?.loop??Se?.loop??!0),be.setAttribute("aria-label","Loop "+O.textContent),pe.title=q.mismatch?"Loop unavailable \xB7 "+q.mismatch:"Seamless loop",pe.append(be,"Loop");let Ee=Ae("select","batchMode");Ee.setAttribute("aria-label","Quality for "+O.textContent),Ee.add(new Option("Default","")),I(Ee),Ee.value=se?.mode??(Se&&Se.quality!==r.value?Se.quality:"");for(let Kt of[F,be,Ee])Kt.onchange=D;let Xt=Ae("div","batchResult"),is=Ae("div","batchError"),qt=Ae("button","secondary","Retry");qt.type="button",qt.hidden=!0,de.append(oe,pe,Ee),T.append(L,de,is,qt,Xt);let ze={index:J,el:T,clip:q,pick:F,mode:Ee,loop:be,result:Xt,detail:Z,error:is,state:oe,retry:qt,failure:M.get(J)};return qt.onclick=()=>Y([ze]),R(ze),ze}),i.replaceChildren(...f.map(q=>q.el))}function W(U){C()||(v=U,n.classList.toggle("batchOpen",U),le("singleTab").setAttribute("aria-pressed",String(!U)),le("batchTab").setAttribute("aria-pressed",String(U)),le("singleBake").hidden=n.querySelector(".bakeSummary").hidden=U,t.hidden=!U,U&&!g&&B(),P())}function N(){let U=C();for(let H of["bakeToFile","bakeToBlender","singleTab","batchTab","batchAll","batchNone","batchChanged"])le(H).disabled=U;for(let H of f)H.pick.disabled=H.mode.disabled=H.retry.disabled=U,H.loop.disabled=U||!!H.clip.mismatch;s.disabled=r.disabled=U,d.disabled=U,o.hidden=U,h.textContent=U?"Stop":"Close",l.hidden=!U,a.baking=U,k()}function X(){return C()?b?(b.abort(),!0):(m?.abort(),c.textContent="Stopping\u2026 Completed results stay available.",y?.(),!0):!1}async function V(U){let q=S().reduce((J,se)=>J+se.size,0);!q||q+a.rig.source.byteLength<=w||(await new Promise(J=>{y=J,c.textContent="Paused before \u201C"+U.label+"\u201D to free memory. Save every available GLB, then choose Saved \xB7 Continue to release these files.",k()}),y=null,k())}u.onclick=()=>{if(!(!y||u.disabled)){for(let U of S())U.blob=null,R(f[U.job.index]);y()}};async function Y(U){if(C())return;P();let H=U.filter(J=>J.job).map(J=>J.job);if(!H.length)return;let q=e();m=new AbortController;for(let J of H){let se=f[J.index];se.failure=null,M.delete(J.index),se.state.dataset.kind=se.error.textContent="",se.state.textContent="Queued",se.retry.hidden=!0}l.value=0,c.textContent="Preparing "+H.length+" clips\u2026",N();try{let J=await sl(a.rig,H,{send:q,signal:m.signal,returnTime:a.time,before:V,event({job:se,number:Se,type:T,result:L,value:F,stage:G,message:O}){let Z=f[se.index];if(T==="progress"){Z.state.textContent=Math.round(F*100)+"%",l.value=(Se+F)/H.length,c.textContent=Se+1+" / "+H.length+" \xB7 "+se.label+" \xB7 "+G+" \xB7 "+Z.state.textContent;return}L&&(x.set(Z.index,L),R(Z),k()),Z.state.textContent=T==="done"?"Complete":"Failed",Z.state.dataset.kind=T==="done"?"ok":"blocked",O&&(Z.error.textContent=Z.failure=O,M.set(se.index,O),a.lastError=L?.failed?"SEND":"BAKE")}});c.textContent=J.done+" completed \xB7 "+J.failed+" failed \xB7 "+J.stopped+" stopped."+(J.done&&q?" Review returned clips in Blender.":"")+(S().length?" Save your GLBs before changing characters or closing the page.":"")}catch(J){c.textContent=J.message||"Batch stopped. Save the completed GLBs."}finally{m=null,y=null,N(),a.view.pickKey=null,a.view.dirty=!0,P()}}p.onclick=async()=>{if(p.disabled||b)return;let U=S(),H=l.value,q=c.textContent;b=new AbortController,N(),c.textContent="Packing GLBs\u2026";try{let J=await rl(U,b.signal,se=>{l.value=se});ol(J,uo(a.rig.fileName));for(let se of U)se.saved=!0;c.textContent=q}catch(J){c.textContent=y?q:J.name==="AbortError"?"ZIP cancelled. GLBs are still available.":"Could not create the ZIP. Save each GLB separately."}finally{l.value=H,b=null,N(),P()}},le("singleTab").onclick=()=>W(!1),le("batchTab").onclick=()=>W(!0);for(let U of["batchAll","batchNone","batchChanged"])le(U).onclick=()=>{for(let H of f)H.pick.checked=U==="batchAll"||U==="batchChanged"&&H.current!=="Current";D()};return s.onchange=r.onchange=D,o.onclick=()=>Y(f.filter(U=>U.pick.checked)),d.onclick=()=>Y(f.filter(U=>U.failure)),h.onclick=()=>{X()||n.close()},{refresh:P,stop:X,open(){let U=a.rig.clips.length;le("bakeTabs").hidden=!U,le("batchTab").textContent="Batch ("+U+")",c.textContent="",W(v&&!!U)},close(){g=null,f=[],i.replaceChildren()}}}var ie=a=>document.getElementById(a);function dl(a,e){let t=a.clips.length>1?"-"+e.replace(/[^a-zA-Z0-9._-]+/g,"-").slice(0,80):"-Baked";return a.fileName.replace(/\.glb$/i,"")+t+".glb"}function ll(a,e,t,n=t.outputName){if(!e)return dl(a,n)+" \xB7 Use Save setup separately to keep paint and settings editable.";let i=a.blenderLink,s=i.staged?.includes(t.idx<0?n:t.idx)?" Sending again replaces the pending result for this clip.":"";if(!i.canApply||i.detached)return(i.detached?"Scene changed. Resend the character or use ":"")+"Import as New Copy \xB7 "+n+"."+s;let r=i.target?.clips[t.idx];if(r?.kind==="AMBIGUOUS")return"Multiple slots match. Use Import as New Copy or resend with Timeline."+s;let o=r?.kind==="ACTION"?"Action "+r.label+" \xB7 Slot "+r.slot:r?.label||t.sourceName,c=r?.replacing||t.idx<0&&i.target?.tests?.includes(t.sourceName);return[i.target?.rig,o].filter(Boolean).join(" \xB7 ")+(c?" \xB7 Existing bake at launch. Apply replaces it.":" \xB7 Confirm the target in Blender before applying.")+s}function hl(a,e){let t=e!==void 0,n=a.meshStats,i=ie("bakeMeshes"),s=n.reduce((o,c)=>o+c.vertices*c.added*24,0)/1e6,r=n.reduce((o,c)=>o+c.added,0);ie("bakeChecks").hidden=!1,ie("bakeTotals").textContent=(t?"Exported":"Estimate")+" \xB7 "+n.length+(n.length===1?" mesh \xB7 ":" meshes \xB7 ")+(t?"+":"up to +")+r+(r===1?" shape \xB7 ":" shapes \xB7 ")+(t?(e/1e6).toFixed(2)+" MB GLB":Math.ceil(s)+" MB expanded"),ie("shapeHeader").textContent=t?"Added":"Max added",i.replaceChildren();for(let o of n){let c=i.insertRow(),l=o.error==null?"\u2014":o.error<1e-4?"<0.01%":(o.error*100).toFixed(2)+"%";for(let h of[o.name,o.old,o.added,l])c.insertCell().textContent=h}ie("bakeFootnote").textContent=a.fps+" fps \xB7 "+a.samples+" samples \xB7 "+Math.ceil(s)+" MB estimated for new shape positions and normals on import. "+(a.compressed?"RMS estimates motion error after compression.":"Exact samples use no compression.")}function ul(a){let e=ie("bakeDialog"),t=ie("bakeMotion"),n=ie("bakeRate"),i=ie("bakeCompression"),s=ie("bakeModeHint"),r=ie("bakeLoop"),o=ie("bakeStart"),c=ie("bakeCancel"),l=ie("bakeInfo"),h=ie("bakeProgress"),d=ie("bakeMessage"),u=ie("bakeDownload"),p=ie("bakeDestination"),f=ie("bakeToBlender"),g=ie("bakeToFile"),m=!1,b=!1,y=cl(a,()=>m);function v(R){m=R,f.setAttribute("aria-pressed",String(m)),g.setAttribute("aria-pressed",String(!m)),ie("bakeAction").textContent=m?"Bake for Blender":"Bake & export",e.querySelector(".bakeSummary").textContent=m?a.rig?.blenderLink?.canApply?"Send a single clip to Blender. Choose Batch to bake multiple actions and apply them together.":"Send the GLB to Blender to import as a new copy. You can also download it here.":"Export a new GLB with animated blend shapes. The rig and original clips stay in the file."}f.onclick=()=>{m||(v(!0),I(),y.refresh())},g.onclick=()=>{m&&(v(!1),I(),y.refresh())};let x=null,_=!1,M=null,S=()=>({motion:t.value,fps:Number(n.value),loop:r.checked,compression:i.value}),C=()=>{if(M){let R=M;setTimeout(()=>URL.revokeObjectURL(R),3e4)}M=null,u.hidden=!0,u.removeAttribute("href"),c.textContent="Cancel",o.hidden=!1,h.hidden=!0},w=R=>{d.classList.add("error"),d.textContent=R,o.disabled=!0};function I(R=!1){C();let k=a.rig,P=k.clips[Number(t.value.split("-")[1])],{matchedEnds:D}=Zi(k,t.value),B=P&&Qi(P),W=D&&(t.value==="sway"||P?.duration&&!B);r.disabled=!W,(R||!W)&&(r.checked=!!W),ie("bakeLoopHint").textContent=W?"Warm up the simulation and match the first and last shapes.":D?P?"The first and last poses differ. Match the end keys on "+(B||"the pose")+" to loop.":"This motion plays once from rest.":"The blend ends at a different value. Match the start and end to allow looping.",d.classList.remove("error"),o.disabled=!1,l.textContent=s.textContent=ie("bakeTarget").textContent="",ie("bakeChecks").hidden=!0;try{if(!ie("enableRig").checked)throw Error("Turn on All physics in the Regions panel before baking.");let N=$i(k,S());ie("bakeTarget").textContent=ll(k,m,N),hl(N);let X=a.regions.items.filter(U=>U.enabled&&U.count).length,V=i.value==="auto";s.textContent=N.compressed?(V?"Auto chose compression. ":"")+"Keep "+N.fps+" fps with up to "+N.shapes+" reusable shapes per mesh. "+(i.value==="high"?"High detail uses more memory.":"High detail can capture more complex motion."):(V?"Auto chose exact baking. ":"")+N.shapes+" new shapes per mesh, one per unique sample.",l.textContent=[N.duration.toFixed(2)+" s",N.samples+" samples",X+" region"+(X===1?"":"s"),N.blendTrack?N.blendTrack.keys.length+" blend key"+(N.blendTrack.keys.length===1?"":"s")+" ("+N.blendTrack.interpolation+")":"Static settings"].join(" \xB7 ");let Y=N.expanded*N.shapes*24/1e6;d.textContent=Y>110?"Large bake. Expanded shapes may use about "+Math.ceil(Y)+" MB on import. "+(N.compressed?"Fewer affected meshes use less memory.":"Try Compressed."):N.kick?"Nudge starts on "+a.regions.current.name+". All enabled regions are simulated.":"Bakes at normal speed and full mesh detail. Live mouse drags are excluded."}catch(N){w(N.message)}}ie("bakeGlb").onclick=()=>{if(!a.rig||a.baking)return;a.presets.finishBlend(),a.view.finish(),_=a.playing,a.setPlaying(!1);let R=a.rig;t.replaceChildren();let k=new Map([...ie("rigMotion").options].map(P=>[P.value,P.text]));R.clips.forEach((P,D)=>t.add(new Option(k.get("clip-"+D)||P.name||"Animation "+(D+1),"clip-"+D))),t.add(new Option("Test sway","sway")),t.add(new Option("Settle from rest","rest")),t.add(new Option("Nudge from rest","nudge")),t.value=R.motion==="rest"&&R.clips.length?"clip-0":R.motion,ie("bakeFile").textContent=R.fileName,n.value="30",i.value="auto",p.hidden=!R.blenderLink,v(!!R.blenderLink?.online),I(!0),y.open(),e.showModal()},t.onchange=()=>I(!0),r.onchange=i.onchange=n.onchange=()=>I(),e.oncancel=R=>{if(y.stop())return R.preventDefault();x&&(R.preventDefault(),b||x.abort())},c.onclick=()=>{x?x.abort():e.close()},e.onclose=()=>{y.close(),C(),a.setPlaying(_)},o.onclick=async()=>{if(x||o.disabled)return;x=new AbortController,ie("batchTab").disabled=ie("singleTab").disabled=!0,a.baking=!0,o.disabled=t.disabled=i.disabled=n.disabled=f.disabled=g.disabled=!0;let R=r.disabled;r.disabled=!0,c.textContent="Stop",d.textContent="Preparing the character\u2026",h.value=0,h.hidden=!1;try{await new Promise(W=>requestAnimationFrame(()=>setTimeout(W,0)));let{blob:k,clipName:P,plan:D}=await cr(a.rig,{...S(),returnTime:a.time,signal:x.signal,onProgress:(W,N)=>{h.value=W,d.textContent=N+" \xB7 "+Math.round(W*100)+"%"}}),B=dl(a.rig,P);if(hl(D,k.size),ie("bakeTarget").textContent=ll(a.rig,m,D,P),s.textContent="Exact \xB7 "+D.shapes+" new shapes per mesh.",D.compressed){let W=D.error*100;l.textContent=D.samples+" samples at "+D.fps+" fps \xB7 "+D.totalShapes+(D.totalShapes===1?" new shape":" new shapes")+" \xB7 "+(W<.01?"<0.01":W.toFixed(2))+"% RMS error",s.textContent="RMS compares compressed and simulated displacements on the least accurate mesh."+(W>5&&i.value!=="high"?" Try High detail for a closer match.":"")}if(u.download=B,u.href=M=URL.createObjectURL(k),u.hidden=!1,o.hidden=!0,c.textContent="Done",h.hidden=!0,m){u.textContent="Download GLB",d.textContent="Sending bake to Blender\u2026",b=!0,c.disabled=!0;try{await a.rig.blenderLink.sync?.flush();let W=await a.rig.blenderLink.send(k,Number(n.value),D.closed,D.idx),N=a.rig.blenderLink;D.idx>=0&&(N.receipts={...N.receipts,[D.idx]:W.id}),N.staged=[...new Set([...N.staged||[],D.idx<0?P:D.idx])];let X=N.canApply&&!N.detached&&N.target?.clips[D.idx]?.kind!=="AMBIGUOUS"?"Apply to Original or Import as New Copy":"Import as New Copy";d.textContent="\u201C"+P+"\u201D is ready. In Blender, choose SoftLab \u2192 "+X+"."}catch(W){a.lastError="SEND",d.classList.add("error"),d.textContent=W.message+" Download the GLB here to keep this bake."}}else u.textContent="Download again",d.textContent="Ready \xB7 "+(k.size/1e6).toFixed(1)+" MB. Choose \u201C"+P+"\u201D in Blender or Godot.",u.click()}catch(k){k.name==="AbortError"?(d.textContent="Bake cancelled. Your regions are unchanged.",h.hidden=!0,c.textContent="Close"):(h.hidden=!0,a.lastError="BAKE",w(k.message||"The GLB could not be baked."),c.textContent="Close")}finally{b=!1,ie("batchTab").disabled=ie("singleTab").disabled=!1,c.disabled=f.disabled=g.disabled=!1,x=null,a.baking=!1,a.view.pickKey=null,a.view.dirty=!0,r.disabled=R,o.disabled=t.disabled=i.disabled=n.disabled=!1}}}function fl(a,e=!1){let{rig:t,items:n}=a,i=[],s=[],r=[];for(let c of Ht){let{body:l,settings:h}=c,d=jt.get(l);if(n.some(f=>f.promoTarget===d||f.switchAs===d&&f.count)){s.push(l);continue}let u=Xi(t,d);if(u&&(u.count=eo(t,u.values)),!u?.count){r.push(l);continue}if(n.some(f=>!f.promoTarget&&f.count===u.count&&Oe(f.parameters,h)&&f.values.every((g,m)=>g===u.values[m]))){s.push(l);continue}let p=l;ot(n,p)&&(p=c.name);for(let f=2;ot(n,p);f++)p=c.name+" ("+f+")";i.push({name:p,target:d,settings:h,...u})}return{added:a.addPainted(i,e),kept:s,missing:r,results:i}}var ue=a=>document.getElementById(a),yo=a=>a.toLocaleString("en-US"),pl=(a,e)=>a.slice(0,e).join(", ")+(a.length>e?" +"+(a.length-e):""),mo=a=>(a.estimated?"Estimated":"Bone weights")+" \xB7 "+yo(a.count)+" vertices",go=a=>pl(a.bones,6)+"  \xB7  "+pl(a.meshes,3),bo=a=>a.count>0||a.values.some(e=>e>0);function ml(a){let e=ue("autoPaint"),t=ue("boneDialog"),n=ue("boneSource"),i=ue("boneScope"),s=ue("confirmBonePaint"),r=()=>a.regions.current,o=new WeakMap,c;function l(){let b=r(),y=o.get(b);return(!y||y.revision!==b.paintRevision)&&o.set(b,{revision:b.paintRevision,target:y?.target||b.promoTarget}),o.get(b)}function h(){let b=a.rig;if(!b||!a.regions)return;let y=r(),v=l(),x=b.bones.length>0;e.disabled=ue("fromBones").disabled=ue("applyExaggerated").disabled=!x,g();let _=ue("boneStatus"),M=v.message;x?!M&&y.count&&(M=yo(y.count)+" vertices"):M="No skin weights. Paint by hand.",_.textContent=M||"",_.title=v.detail||"",_.classList.toggle("warning",!!v.warning),ue("boneResult").hidden=!M,ue("refinePaint").textContent=y.count?"Refine":"Paint"}function d(b,y="",v=!1){Object.assign(l(),{message:b,detail:y,warning:v}),h()}function u(b,y,v,x){let _=a.rig,M=r(),S=v.startsWith("mesh:")?Number(v.slice(5)):_.soloIndex,C=_.parts[S],w=C?.begin??0,I=C?w+C.v:_.n,R=b.values.subarray(w,I),k=R.some((P,D)=>_.mask[w+D]!==P);k&&(a.commit(_.mask.slice()),_.mask.set(R,w),_.updateWeights()),o.set(M,{target:y,revision:M.paintRevision,automatic:x,solo:_.soloIndex,message:mo(b),detail:go(b)}),a.display(0),a.refreshCount(),a.notify(k?"Painted "+yo(b.count)+" vertices. Choose Refine to brush or Ctrl+Z to undo.":"Paint already matches these weights.")}function p(b){let y=a.rig,v=r(),x=jt.get(b);if(!x||!y.bones.length)return;let _=l();if(_.target=x,!e.checked){d("Auto-paint off. Settings applied.");return}if(bo(v)&&(!_.automatic||_.solo!==y.soloIndex)){d("Existing paint kept.","Choose From bones to replace paint, or add an empty region.");return}let M=Xi(y,x);if(!M){d("No matching weights. Try From bones.","Only the physics settings changed.",!0);return}u(M,x,"body",!0)}function f(){Object.assign(l(),{automatic:!0,example:!0,solo:-1})}function g(){ue("promoResult").hidden=!a.regions.lastBatch}ue("applyExaggerated").onclick=()=>{a.view.finish();let b=a.rig,y;try{y=fl(a.regions,l().example)}catch(w){a.notify(w.message);return}let{added:v,kept:x,missing:_,results:M}=y,S=b.soloIndex>=0,C=_.length?" No match for "+_.join(", ")+".":"";if(!v.length){a.notify(x.length?"Matching promo regions already exist. Edits kept."+C:S?"No matching weights on this mesh. Turn off Solo mesh and try again.":"No matching body weights. Try From bones to select individual bones.");return}v.forEach((w,I)=>{let R=M[I];o.set(w,{target:w.promoTarget,revision:w.paintRevision,message:mo(R),detail:go(R)})}),ue("promoStatus").textContent="Painted "+v.length+(v.length===1?" region":" regions")+(S?" on the solo mesh":"")+"."+(x.length?" Kept "+x.length+" existing.":"")+C,a.showRegion(),a.regionTab(!0),a.display(0),a.notify("Select a region to tune its physics, or choose Refine to adjust the paint.")},ue("undoExaggerated").onclick=()=>{a.view.finish(),a.regions.undoBatch()&&(a.showRegion(),a.display(0),ue("applyExaggerated").focus({preventScroll:!0}),a.notify("Previous regions restored."))};function m(){let b=a.rig,y=n.value,v=y&&Xi(b,y,i.value);c=v?{rig:b,layer:r(),revision:r().paintRevision,result:v,target:y,scope:i.value}:null,s.disabled=!c,ue("bonePreview").textContent=y?v?mo(v)+" on "+v.meshes.length+(v.meshes.length===1?" mesh":" meshes"):"No matching weights on these meshes. Try another bone or mesh.":"Choose a body part or an individual bone.",ue("boneMatches").hidden=!v,ue("boneMatches").textContent=v?go(v):"";let x=i.value.startsWith("mesh:"),_=bo(r());s.textContent=_?"Replace paint":"Paint region",ue("bonePrompt").textContent=(_?"Replace paint in \u201C":"Paint \u201C")+r().name+(x?"\u201D on this mesh only.":"\u201D.")+(_&&!x?" This clears the previous selection.":"")+" Physics settings stay the same."}return ue("fromBones").onclick=()=>{a.view.finish();let b=a.rig;n.replaceChildren(new Option("Choose weights\u2026",""));let y=document.createElement("optgroup"),v=document.createElement("optgroup");y.label="Body parts",v.label="Individual bones";let x=new Set;for(let[C,w]of jt)x.has(w)||(x.add(w),y.append(new Option(w==="chest"?"Chest":C,w)));b.bones.forEach((C,w)=>v.append(new Option(ro(C,w),"bone:"+w))),n.append(y,v);let _=ue("rigPart").value,M=ue("physicsPreset");n.value=l().target||jt.get(M.options[M.selectedIndex]?.dataset.body)||(_.startsWith("bone:")?_:""),i.replaceChildren();let S=b.soloIndex>=0;S||i.append(new Option("Body meshes (auto)","body"),new Option("All skinned meshes","all")),b.parts.forEach((C,w)=>{(S?b.soloIndex===w:C.skin)&&i.append(new Option((S?"Solo \xB7 ":"")+C.label,"mesh:"+w))}),i.disabled=S,m(),t.showModal(),(bo(r())?ue("cancelBonePaint"):n).focus()},n.onchange=i.onchange=m,ue("cancelBonePaint").onclick=()=>t.close(),t.addEventListener("close",()=>{c=null}),s.onclick=()=>{let b=c;if(!b||b.rig!==a.rig||b.layer!==r()||b.revision!==r().paintRevision||b.target!==n.value||b.scope!==i.value){t.close(),a.notify("Selection changed. Reopen From bones.");return}u(b.result,b.target,b.scope,!1),t.close()},e.onchange=()=>{d(e.checked?"Choose a body preset to auto-paint.":"Presets now change settings only.")},ue("refinePaint").onclick=()=>{a.selectTool("paint"),a.display(0),ue("rigScene").focus({preventScroll:!0})},{selected:p,refresh:h,refreshBatch:g,example:f}}var qf={robot:'<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M10 3h4M2 11v5m20-5v5M9 12v1m6-1v1m-5 4h4"/>',diamond:'<path d="m12 3 9 9-9 9-9-9Z"/>',prevKey:'<path d="M4 5v14m16-14L9 12l11 7Z"/>',nextKey:'<path d="M20 5v14M4 5l11 7-11 7Z"/>',mirror:'<path d="M12 2v20M8.5 5v14H2zM15.5 5v14H22z"/>',library:'<path d="M3 4h4v16H3zM10 4h3v16h-3zM15 5l3-1 4 15-3 1z"/>',layout:'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 8h20M15 8v13"/>',split:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 2v20M5 12h4m-2-2-2 2 2 2m12-2h-4m2-2 2 2-2 2"/>',eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>',grid:'<path d="M2 5h20M2 12h20M2 19h20M5 2v20M12 2v20M19 2v20"/>',layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',upload:'<path d="M12 15V3m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',pencil:'<path d="m14 5 5 5M4 15l-1 6 6-1L21 8a2 2 0 0 0 0-3l-2-2a2 2 0 0 0-3 0Z"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>',person:'<circle cx="12" cy="5" r="3"/><path d="M3 10h18m-13 0 1 5-2 7m9-12-1 5 2 7m-8-7h6"/>',bone:'<path d="M15 5a3 3 0 1 1 5 3 3 3 0 1 1-3 4l-5 5a3 3 0 1 1-4 3 3 3 0 1 1-3-5l7-7a3 3 0 0 1 3-3Z"/>',brush:'<path d="M12 16 21 4a2 2 0 0 0-2-2L8 13m4 3c0 5-5 6-10 5 3-1 1-6 6-8Z"/>',smooth:'<path d="M2 7 7 3l5 5 5-5 5 4M2 14q5-5 10-1t10-1M2 20h20"/>',erase:'<path d="m4 14 10-11a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3L11 21H8l-4-4a2 2 0 0 1 0-3ZM9 9l7 7M10 21h11"/>',undo:'<path d="m9 5-5 5 5 5M4 10h11a5 5 0 0 1 0 10h-2"/>',redo:'<path d="m15 5 5 5-5 5m5-5H9a5 5 0 0 0 0 10h2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 0 1 5.1.5c0 1.8-2.6 2-2.6 4m0 3h.01"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',surface:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" stroke="none" d="M7 18c7-2 10-6 11-12 5 6 1 17-11 12Z"/>',mesh:'<path d="m12 2 9 5v10l-9 5-9-5V7zm0 0L3 17h18zm0 20L3 7h18Z"/>',heat:'<path d="M3 6c5 0 4-4 9-2s4 5 9 4M3 12c5 0 5-5 10-2s3 6 8 5M3 18c5 0 5-5 10-2s3 5 8 5"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14m-7-7v14"/>',focus:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="3.4"/>',pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/>',play:'<path fill="currentColor" d="M6 4v16l13-8Z"/>',step:'<path fill="currentColor" d="M5 5v14l10-7Z"/><path d="M19 5v14" stroke-width="2.3"/>',restart:'<path d="M3.5 4v6h6M4 10A8.3 8.3 0 1 1 5 17" stroke-width="2"/>',reset:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>',chev:'<path d="m6 9 6 6 6-6"/>',pulse:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',sliders:'<path d="M4 6h7m5 0h4M4 12h3m5 0h8M4 18h9m5 0h2"/><circle cx="13.5" cy="6" r="2"/><circle cx="9.5" cy="12" r="2"/><circle cx="15.5" cy="18" r="2"/>',block:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12l9-5M3 7l9 5"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',orbit:'<ellipse cx="12" cy="12" rx="10" ry="4.7" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="2"/><path d="M4 9c4-7 12-7 16 0m-2 7c-3 4-9 6-13 0"/>',hand:'<path d="M7 12V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v6q0 7-6 7c-4 0-5-2-9-7-2-3 0-5 3-2Z"/>'};function oi(a){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+qf[a]+"</svg>"}function gl(){for(let a of document.querySelectorAll("[data-i]"))a.innerHTML=oi(a.dataset.i)}var K=a=>document.getElementById(a),Kf=["Stiffness","Damping","Surface cohesion","Gravity","Max travel"];function bl(a){let e=K("physicsPreset"),t=K("presetDialog"),n=K("presetName"),i=K("confirmPreset"),s=K("presetForm"),r=K("presetList"),o=new WeakMap,c=new WeakMap,l=()=>a.regions.current,h,d=!1,u=null,p="",f=T=>Hc.includes(T)?T:T.name,g=[],m=K("switchAs"),b={regular:K("regularAll"),exaggerated:K("exaggeratedAll")};for(let T of si)m.append(new Option(T.regular.name,T.id));let y=K("presetBlend"),v=null,x=null;function _(T){let L=T===null;+y.value!==(T??50)&&(y.value=T??50),y.style.setProperty("--fill",(T??0)+"%"),K("blendAmount").textContent=L?y.disabled?"\u2014":"Mixed":T+"%",y.setAttribute("aria-valuetext",L?y.disabled?"No linked regions":"Mixed settings":100-T+"% regular, "+T+"% exaggerated")}function M(){let T=a.regions.items,{linked:L,skipped:F,percent:G}=Ki(T),O=a.regions.animated,Z=O&&L.length?Math.round(O.percent):G,de=Z===0?"regular":Z===100?"exaggerated":null;x&&(x.items!==T||x.entries.some(({layer:pe,settings:be,pair:Ee})=>!T.includes(pe)||Ne(pe)!==Ee||!Oe(pe.parameters,be)))&&(x=null),y.disabled=!L.length,_(x?.pending??Z);let oe=K("switchStatus");m.value=Ne(l())?.id??"none",oe.textContent=L.length?L.length+(F.length?" of "+T.length:"")+" linked"+(Z===null?" \xB7 Mixed":""):"Link a region in Physics \u2192 Switch as",oe.title=F.length?"Unlinked regions \xB7 "+F.map(pe=>pe.name).join(", "):"All regions follow the switch, including muted regions.";for(let[pe,be]of Object.entries(b))be.disabled=!L.length,be.setAttribute("aria-pressed",String(de===pe));v&&!v.every(({layer:pe,settings:be})=>T.includes(pe)&&Oe(pe.parameters,be))&&(v=null),K("undoSwitch").hidden=!v||!!O,a.timeline.render(L.length,G===null)}let S=T=>({choice:c.get(T),settings:Vt(T.parameters),switchAs:T.switchAs??null});function C(){if(a.view.finish(),a.regions.animated)return a.playing&&a.setPlaying(!1),{keyed:!0,motion:a.rig.motion,items:a.regions.items,entries:[]};let{linked:T,skipped:L}=Ki(a.regions.items);return{items:a.regions.items,skipped:L,priorSwitch:v,pending:null,entries:T.map(({layer:F,pair:G})=>({layer:F,pair:G,before:S(F),prior:o.get(F),settings:F.parameters}))}}function w({layer:T,before:L,prior:F}){F?o.set(T,F):o.delete(T),c.set(T,L.choice)}function I(T,L){if(T.items!==a.regions.items)return!1;if(T.keyed)return T.motion!==a.rig.motion?!1:(Et(a.regions,L),T.keyValue=L,a.showPhysics(),!0);let{entries:F}=T;for(let O of F)O.settings=ao(O.pair,L);if(F.every(({layer:O,settings:Z})=>Oe(O.parameters,Z)))return!1;a.regions.setPhysics(F);let G=[];for(let O of F){let{layer:Z,pair:de,before:oe,settings:pe}=O;Oe(oe.settings,pe)?w(O):(o.set(Z,oe),c.set(Z,L===0?de.regular:L===100?de.exaggerated:void 0),G.push(O))}return v=G.length?G:T.priorSwitch,a.showPhysics(),!0}function R(){if(x?.pending==null)return;let T=x.pending;x.pending=null,I(x,T)}function k(){R();let T=x;x=null,T?.keyValue!=null&&T.items===a.regions.items&&T.motion===a.rig.motion&&a.timeline.put(T.keyValue)}y.addEventListener("pointerdown",T=>{T.button===0&&(k(),x={...C(),pointer:!0})}),y.oninput=()=>{let T=+y.value;x??(x=C()),x.pending=T,x.pointer?_(T):R()};for(let T of["change","pointerup","pointercancel","lostpointercapture","blur"])y.addEventListener(T,k);for(let[T,L]of Object.entries(b))L.onclick=()=>{if(k(),a.regions.animated)return a.timeline.put(T==="regular"?0:100);let F=C(),{entries:G,skipped:O}=F;I(F,T==="regular"?0:100)&&a.notify(L.textContent+" \xB7 "+G.length+(G.length===1?" region":" regions")+(O.length?" \xB7 "+O.length+" unlinked":"")+". Paint kept.")};K("undoSwitch").onclick=()=>{if(k(),a.view.finish(),!!v){a.regions.setPhysics(v.map(({layer:T,before:L})=>({layer:T,settings:L.settings})));for(let T of v)w(T);v=null,a.showPhysics(),a.notify("Previous physics settings restored. Paint kept.")}},m.onchange=()=>{a.view.finish();let T=l();a.regions.setParameters(T.parameters,m.value),o.has(T)&&(o.get(T).switchAs=m.value),a.showPhysics()};function P(){if(y.disabled)return;let T=Math.round(a.regions.animated.percent);+y.value!==T&&(_(T),b.regular.setAttribute("aria-pressed",String(T===0)),b.exaggerated.setAttribute("aria-pressed",String(T===100))),e.disabled&&a.readPhysics()}function D(){if(!a.regions)return;M();let T=l(),L=T.parameters,F=!!a.regions.animated&&!!Ne(T);for(let oe of[..._e,"resetRig","managePresets"])K(oe).disabled=F;if(K("savePreset").disabled=!!p||F,e.disabled=F,F){e.options[0].text="Keyframed \xB7 "+Ne(T).regular.name,e.selectedIndex=0,e.title="Turn off Use keys or unlink this region to edit static settings.",K("revertPreset").disabled=!0;return}let G=oe=>Oe(oe.settings,L),O=g.find(oe=>f(oe)===c.get(T)&&G(oe))||g.find(G),Z=Ne(T),de=qi(Z,L);e.options[0].text=de>0&&de<100?Z.regular.name+" \xB7 "+de+"% blend":"Custom settings",e.selectedIndex=g.indexOf(O)+1,e.title=e.options[e.selectedIndex]?.text||"Custom settings",K("revertPreset").disabled=!o.has(T)||Oe(o.get(T).settings,L)}function B(T,L,F){a.view.finish(),c.set(l(),L);for(let G of _e)K(G).value=T[G];a.parameters(F)}function W(T){let L=l();Oe(T.settings,L.parameters)||o.set(L,S(L));let F=si.find(O=>O.regular===T||O.exaggerated===T),G=!L.promoTarget&&sr(T)?F?.id??"none":void 0;B(T.settings,f(T),G)}e.onchange=()=>{let T=g[e.selectedIndex-1];if(!T)return;W(T);let L=sr(T);L&&a.bonePaint.selected(L)},K("revertPreset").onclick=()=>{let T=o.get(l());T&&(o.delete(l()),B(T.settings,T.choice,T.switchAs))};function N(){e.replaceChildren();let T=new Option("Custom settings","");T.disabled=!0,e.append(T,new Option(ii.name,ii.name)),g.length=0,g.push(ii);for(let[L,F]of[["Body parts",_n],["Exaggerated (promo)",Ht],["My presets",h.items]]){if(!F.length)continue;let G=document.createElement("optgroup");G.label=L;for(let O of F){let Z=F===h.items&&ot(Ht,O.name),de=new Option(O.name+(Z?" (saved)":""),O.name),oe=sr(O);oe&&(de.dataset.body=oe),g.push(O),G.append(de)}e.append(G)}K("myPresetsLabel").textContent=h.items.length?"My presets ("+h.items.length+")":"My presets",K("presetWarning").hidden=!p&&!h.temporary,K("presetWarning").textContent=p||"Session only. Use My presets \u2192 Export all before closing.",K("savePreset").disabled=!!p,D()}async function X(){try{await h.load(),p=""}catch(T){p=T.message}N()}function V(T="",L=!1){let F=K("presetMessage");F.hidden=!T,F.textContent=T,F.classList.toggle("error",L)}function Y(T,L){V(),K("presetTitle").textContent=T,K("presetManager").hidden=!L,s.hidden=L,t.open||t.showModal()}function U(T,L,F,G){let O=document.createElement("button");return O.type="button",O.title=L,O.setAttribute("aria-label",L),O.className="plain",O.innerHTML=oi(F),O.onclick=G,T.append(O),O}function H(){if(u=null,Y("My presets",!0),K("presetLocation").textContent=p||(h.temporary?"Available in this tab only. Export all to keep your presets.":h.link?"Saved in your Blender profile for all characters.":"Saved in this browser. Export a backup to use elsewhere."),r.replaceChildren(),!h.items.length){let T=document.createElement("p");T.textContent="Choose Save preset in Physics or import a SoftLab preset file.",r.append(T)}for(let T of h.items){let L=document.createElement("div");L.className="savedPreset";let F=document.createElement("button");F.type="button",F.className="applyPreset",F.title="Apply \u201C"+T.name+"\u201D to "+l().name,F.setAttribute("aria-label",F.title);let G=document.createElement("span"),O=document.createElement("span");G.textContent=T.name,O.textContent="Apply",F.append(G,O),F.onclick=()=>{W(T),t.close()},L.append(F),U(L,"Rename "+T.name,"pencil",()=>q("rename",T)).disabled=!!p,U(L,"Delete "+T.name,"trash",()=>q("delete",T)).disabled=!!p,r.append(L)}K("exportPresets").disabled=!h.items.length,K("importPresets").disabled=!!p}function q(T,L){let F=L?.settings||Vt(l().parameters);u={mode:T,item:L,settings:F,revision:h.revision};let G={save:["Save physics preset","Save the five values below for other characters. Paint and brush settings stay with this region.","Save preset"],rename:["Rename preset","Choose a new name for \u201C"+L?.name+"\u201D.","Rename"],delete:["Delete preset?","Remove \u201C"+L?.name+"\u201D from My presets? Applied settings on characters will stay the same.","Delete"],replace:["Replace preset?","Replace \u201C"+L?.name+"\u201D with these values? Existing regions keep their settings.","Replace"]},[O,Z,de]=G[T];Y(O,!1),K("presetPrompt").textContent=Z,n.disabled=n.hidden=T==="delete"||T==="replace",n.value=L?.name||"",i.textContent=de,i.classList.toggle("danger",T==="delete"||T==="replace");let oe=K("presetSummary");oe.replaceChildren();for(let[pe,be]of _e.entries()){let Ee=document.createElement("dt"),Xt=document.createElement("dd");Ee.textContent=Kf[pe],Xt.textContent=nr(be,F[be]),oe.append(Ee,Xt)}n.disabled?K("cancelPreset").focus():(n.focus(),n.select())}async function J(T){if(d)return;d=!0,t.setAttribute("aria-busy","true");let L=[...t.querySelectorAll("button:enabled,input:enabled")];for(let G of L)G.disabled=!0;let F;try{F=await T()}catch(G){V(G.message,!0)}finally{d=!1,t.removeAttribute("aria-busy");for(let G of L)G.disabled=!1}F&&F()}async function se(T){try{await h.commit(T.sort((L,F)=>L.name.localeCompare(F.name)))}catch(L){throw await X(),L}N()}K("managePresets").onclick=()=>{H(),J(async()=>(await X(),H))},K("savePreset").onclick=()=>{let T=g[e.selectedIndex-1],L=c.get(l())??(T&&f(T)),F=typeof L=="string"?ot(h.items,L):void 0;q("save",{name:F?.name||"",settings:Vt(l().parameters)})},K("cancelPreset").onclick=()=>{u.mode==="replace"?q("save",u.item):u.mode==="save"?t.close():H()},K("closePresets").onclick=()=>t.close(),t.addEventListener("cancel",T=>{d&&T.preventDefault()}),s.onsubmit=T=>{if(T.preventDefault(),!u||d)return;let{mode:L,item:F,settings:G}=u,O=h.items.slice(),Z;try{Z=L==="delete"||L==="replace"?F.name:to(n.value);let de=ot(O,Z);if(L!=="save"&&u.revision!==h.revision)throw Error("The library changed. Cancel and review My presets before editing.");if(L==="save"&&de){q("replace",{name:de.name,settings:G});return}if(L==="rename"&&de&&de!==F)throw Error("That name is already in use.");if(L==="save")O.push({name:Z,settings:G});else{let oe=L==="replace"?O.indexOf(de):O.indexOf(F);if(oe<0)throw Error("Reopen My presets to see the current list.");L==="delete"?O.splice(oe,1):O[oe]={name:Z,settings:G}}}catch(de){V(de.message,!0);return}J(async()=>(await se(O),()=>{L==="save"||L==="replace"?(c.set(l(),Z),D(),t.close(),a.notify(h.temporary?"Preset in this tab only. Export it from My presets.":"Saved \u201C"+Z+"\u201D.")):(L==="rename"&&c.get(l())===F.name&&c.set(l(),Z),D(),H())}))},K("exportPresets").onclick=()=>{let T=JSON.stringify(no(h.items),null,2),L=document.createElement("a");L.download="SoftLab-presets.json",L.href=URL.createObjectURL(new Blob([T],{type:"application/json"})),L.click(),setTimeout(()=>URL.revokeObjectURL(L.href),5e3)},K("importPresets").onclick=()=>K("presetFile").click(),K("presetFile").onchange=()=>{let T=K("presetFile").files[0];K("presetFile").value="",!(!T||!t.open||u)&&J(async()=>{if(T.size>Gc)throw Error("Choose a preset JSON file up to 512 KB.");let L;try{L=JSON.parse(await T.text())}catch{throw Error("Choose a valid SoftLab preset JSON file.")}let F=Wc(h.items,L);return F.added&&await se(F.items),()=>{H(),V(F.added?"Imported "+F.added+(F.added===1?" preset.":" presets.")+(F.renamed?" Kept both versions where names matched.":""):"No new presets. Your library is unchanged.")}})};let Se;try{Se=window.localStorage,Se.length}catch{Se=null}return h=new ji({storage:Se}),X(),{reflect:D,flushBlend:R,finishBlend:k,reflectTime:P,keepPair:()=>l().promoTarget?void 0:l().switchAs??Ne(l())?.id,reset:()=>W(ii),async connect(T){h=new ji({link:T}),await X()}}}var Yf=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 color;
layout(location=3) in vec2 uv;
layout(location=4) in float weight;
layout(location=5) in vec4 otherRegion;
uniform vec3 center, rightAxis, upAxis, eyeAxis;
uniform vec2 scale;
out vec3 vNormal;
out vec4 vColor;
out float vWeight;
out vec4 vOther;
out vec2 vUV;
void main() {
  vec3 p=position-center;
  gl_Position=vec4(vec2(dot(p,rightAxis),dot(p,upAxis))*scale,-dot(p,eyeAxis)/64.0,1.0);
  vNormal=vec3(dot(normal,rightAxis),dot(normal,upAxis),dot(normal,eyeAxis));
  vColor=color;
  vUV=uv;
  vWeight=weight;
  vOther=vec4(otherRegion.rgb*otherRegion.a,otherRegion.a);
}`,Jf=`#version 300 es
precision highp float;
in vec3 vNormal;
in vec4 vColor;
in vec2 vUV;
in float vWeight;
in vec4 vOther;
uniform vec3 accent;
uniform sampler2D albedo;
uniform float cutoff;
uniform int mode;
out vec4 result;
void main() {
  vec4 base=vColor*texture(albedo,vUV);
  if(base.a<cutoff)discard;
  if(mode==3){result=vec4(0.655,0.851,0.89,0.56);return;}
  vec3 n=vNormal*inversesqrt(max(dot(vNormal,vNormal),1e-15));
  if(n.z<0.0)n=-n;
  float light=0.52+0.47*max(0.0,dot(n,normalize(vec3(-0.49,0.75,0.59))))+0.12*max(0.0,n.x);
  float rim=1.0-clamp(n.z,0.0,1.0);
  rim*=rim;
  float spec=pow(max(0.0,dot(n,normalize(vec3(-0.32,0.39,1.0)))),16.0);
  vec3 shade=base.rgb*light+(vec3(28,42,58)*rim+vec3(24,23,23)*spec)/255.0;
  if(mode!=1){
    float gray=dot(shade,vec3(0.21,0.66,0.13));
    vec3 dull=shade*0.42+vec3(0.72,0.79,0.92)*(0.36*gray)+vec3(10,16,29)/255.0;
    dull=dull*(1.0-0.72*vOther.a)+vOther.rgb*light*0.72;
    vec3 tint=mix(vec3(22,127,191),accent,vWeight);
    shade=mix(dull,(tint*light+vec3(28,36,35)*rim)/255.0,clamp(vWeight*3.4,0.0,1.0));
  }
  result=vec4(shade,1.0);
}`;function Qf(a){let e=a.createProgram();try{for(let[t,n]of[[a.VERTEX_SHADER,Yf],[a.FRAGMENT_SHADER,Jf]]){let i=a.createShader(t);a.shaderSource(i,n),a.compileShader(i),a.attachShader(e,i),a.deleteShader(i)}if(a.linkProgram(e),!a.getProgramParameter(e,a.LINK_STATUS)){let t=a.getAttachedShaders(e).map(n=>a.getShaderInfoLog(n)).join(" ");throw Error("WebGL shader link: "+a.getProgramInfoLog(e)+" "+t)}return e}catch(t){throw a.deleteProgram(e),t}}var Sn=a=>new Uint8Array(a.buffer,a.byteOffset,a.byteLength),lr=class{constructor(e){this.gl=e,this.program=Qf(e),e.useProgram(this.program),this.u={};for(let t of["center","rightAxis","upAxis","eyeAxis","scale","mode","cutoff","albedo","accent"])this.u[t]=e.getUniformLocation(this.program,t);e.uniform1i(this.u.albedo,0),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.clearColor(0,0,0,0),this.buffers=[],this.maps=[]}release(){let e=this.gl;this.vao&&e.deleteVertexArray(this.vao),this.compactVAO&&e.deleteVertexArray(this.compactVAO),this.compactVAO=null;for(let t of this.buffers)e.deleteBuffer(t);for(let t of this.maps)e.deleteTexture(t);this.buffers=[],this.maps=[],this.vao=null,this.r=null}buffer(e,t,n=!1){let i=this.gl,s=i.createBuffer();return this.buffers.push(s),i.bindBuffer(e,s),i.bufferData(e,n?t.byteLength:t,n?i.DYNAMIC_DRAW:i.STATIC_DRAW),s}attribute(e,t,n,i=!1,s=!1){let r=this.gl,o=this.buffer(r.ARRAY_BUFFER,t,i);return r.enableVertexAttribArray(e),r.vertexAttribPointer(e,n,s?r.UNSIGNED_BYTE:r.FLOAT,s,0,0),o}texture(e,t,n){let i=this.gl,s=i.createTexture();return this.maps.push(s),i.bindTexture(i.TEXTURE_2D,s),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,e,t,0,i.RGBA,i.UNSIGNED_BYTE,n),s}attach(e){this.release(),this.r=e;let t=this.gl;if(this.vao=t.createVertexArray(),t.bindVertexArray(this.vao),this.position=this.attribute(0,e.world,3,!0),this.normal=this.attribute(1,e.normals,3,!0),this.attribute(2,Sn(e.colors),4,!1,!0),this.attribute(3,e.uvs,2),this.mask=this.attribute(4,e.mask,1,!0),this.overlays=this.attribute(5,Sn(e.overlay),4,!0,!0),this.overlayVersion=-1,this.previewOverlay=null,this.indices=[this.buffer(t.ELEMENT_ARRAY_BUFFER,e.indices)],e.compact){let s=e.compact;this.compactVAO=t.createVertexArray(),t.bindVertexArray(this.compactVAO),this.stream=this.buffer(t.ARRAY_BUFFER,s.stream,!0);for(let[r,o,c]of[[0,3,0],[1,3,12],[4,1,24]])t.enableVertexAttribArray(r),t.vertexAttribPointer(r,o,t.FLOAT,!1,28,c);this.attribute(2,Sn(s.colors),4,!1,!0),this.attribute(3,s.uvs,2),this.previewOverlay=new Uint32Array(s.ids.length),this.previewOverlayBuffer=this.attribute(5,Sn(this.previewOverlay),4,!0,!0)}e.previewFaces&&this.indices.push(this.buffer(t.ELEMENT_ARRAY_BUFFER,e.compact?.indices??e.previewIndices.subarray(0,e.previewFaces*3))),this.lines=[];let n=this.texture(1,1,new Uint8Array([255,255,255,255])),i=new Map;for(let{w:s,h:r,begin:o}of e.textures.values())i.set(o,this.texture(s,r,Sn(e.tex.subarray(o,o+s*r))));if(this.materials=e.parts.map((s,r)=>e.meta[10*r+3]?i.get(e.meta[r*10+2]):n),this.maskVersion=this.shapeVersion=-1,this.preview=-1,t.getError()!==t.NO_ERROR)throw Error("Insufficient graphics resources")}upload(e,t){let n=this.gl;n.bindBuffer(n.ARRAY_BUFFER,e),n.bufferSubData(n.ARRAY_BUFFER,0,t)}wireIndex(e){if(this.lines[e])return this.lines[e];let t=this.gl,n=this.r,i=e?n.compact?.indices??n.previewIndices.subarray(0,3*n.previewFaces):n.indices,s=new Uint32Array(i.length*2);for(let r=0,o=0;r<i.length;r+=3){let c=i[r],l=i[r+1],h=i[r+2];s[o++]=c,s[o++]=l,s[o++]=l,s[o++]=h,s[o++]=h,s[o++]=c}return this.lines[e]=this.buffer(t.ELEMENT_ARRAY_BUFFER,s)}pass(e,t){let n=this.gl,i=this.u,s=this.r,r=e===3;n.uniform1i(i.mode,e),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,r?this.wireIndex(t):this.indices[t]);let o=null,c=null;for(let l=0;l<s.parts.length;l++){let h=10*l;if(!s.meta[h+6])continue;let d=t?s.previewRanges[2*l]:s.meta[h],u=t?s.previewRanges[2*l+1]:s.meta[h+1];if(!u)continue;let p=this.materials[l];o!==p&&(n.bindTexture(n.TEXTURE_2D,p),o=p),n.uniform1f(i.cutoff,s.meta[h+5]/255),c!==s.meta[h+9]&&(c=s.meta[h+9],c?n.disable(n.CULL_FACE):n.enable(n.CULL_FACE));let f=r?6:3;n.drawElements(r?n.LINES:n.TRIANGLES,u*f,n.UNSIGNED_INT,d*f*4)}}draw(e,t,n,i){let s=this.gl,r=s.canvas,o=this.r,c=this.u;(r.width!==t||r.height!==n)&&(r.width=t,r.height=n),s.clear(s.COLOR_BUFFER_BIT|s.DEPTH_BUFFER_BIT),s.uniform3fv(c.center,e.camera),s.uniform3fv(c.rightAxis,e.right),s.uniform3fv(c.upAxis,e.up),s.uniform3fv(c.eyeAxis,e.eye);for(let l of e.panes){let h=Math.round(l.x*t/e.w);s.viewport(h,0,Math.round((l.x+l.width)*t/e.w)-h,n),s.uniform2f(c.scale,2*e.scale/l.width,2*e.scale/e.h),this.drawPane(e,i,l.original)}}drawPane(e,t,n){let i=this.gl,s=this.r,r=this.u,o=t&&s.compact;i.bindVertexArray(o?this.compactVAO:this.vao);let c=this.original!==n||this.shapeVersion!==s.shapeVersion||this.preview!==t;if(c&&s.e.ch_normals(t,+n),o?(c||this.previewMask!==s.maskVersion)&&(s.e.ch_stream(+n),this.upload(this.stream,o.stream),this.previewMask=s.maskVersion):(c&&(this.upload(this.position,n?s.pose:s.world),this.upload(this.normal,s.normals)),this.maskVersion!==s.maskVersion&&(this.upload(this.mask,s.mask),this.maskVersion=s.maskVersion)),this.overlayVersion!==s.overlayVersion){if(this.upload(this.overlays,Sn(s.overlay)),this.previewOverlay){let l=s.compact.ids;for(let h=0;h<l.length;h++)this.previewOverlay[h]=s.overlay[l[h]];this.upload(this.previewOverlayBuffer,Sn(this.previewOverlay))}i.uniform3fv(r.accent,s.accent),this.overlayVersion=s.overlayVersion}this.preview=t,this.shapeVersion=s.shapeVersion,this.original=n,e.mode===2&&(i.enable(i.POLYGON_OFFSET_FILL),i.polygonOffset(1,1)),this.pass(e.mode,t),e.mode===2&&(i.disable(i.POLYGON_OFFSET_FILL),i.enable(i.BLEND),i.depthMask(!1),this.pass(3,t),i.depthMask(!0),i.disable(i.BLEND))}};var xo=(a,e,t)=>Math.min(t,Math.max(e,a)),yl=(a,e)=>a[0]*e[0]+a[1]*e[1]+a[2]*e[2],xl=()=>document.createElement("canvas");function hr(a,e,t){a.moveTo(...e),a.lineTo(...t)}function vl(a,e,t,n,i){a.beginPath(),a.arc(e,t,n,0,Math.PI*2),a.fillStyle=i,a.fill()}var dr=class{constructor(e){this.el=e,this.g=e.getContext("2d"),this.layer=xl(),this.face=this.layer.getContext("2d"),this.floor=xl(),this.fg=this.floor.getContext("2d"),this.pointers=new Map,this.resize=new ResizeObserver(()=>{this.dirty=!0,this.floorKey=""}),this.resize.observe(e)}turn(e,t){this.yaw+=e;let n=this.blender?Math.PI/2:1.45;this.pitch=xo(this.pitch+t,-n,n),this.dirty=!0}project(e,t,n){let i=[e-this.camera[0],t-this.camera[1],n-this.camera[2]];return[(this.paneWidth??this.w)/2+yl(i,this.right)*this.scale,this.h/2-yl(i,this.up)*this.scale]}eachPane(e,t){for(let{x:n,width:i}of this.panes)e.save(),e.translate(n,0),e.beginPath(),e.rect(0,0,i,this.h),e.clip(),this.paneWidth=i,t(),this.paneWidth=null,e.restore()}updateFloor(){let e=this.fg,t=this.scale;this.floor.width=this.el.width,this.floor.height=this.el.height,e.setTransform(this.dpr,0,0,this.dpr,0,0),this.eachPane(e,()=>{this.grid&&this.gridPane(e,t),this.shadow(0,0,1.4,.94,.7,e)})}gridPane(e,t){if(this.blender){this.blenderFloor(e);return}let n=.52,i=e.createLinearGradient(0,0,0,this.h);i.addColorStop(0,"rgba(133,163,194,.015)"),i.addColorStop(.39,"rgba(133,163,194,.11)"),i.addColorStop(.72,"rgba(133,163,194,.17)"),i.addColorStop(1,"rgba(133,163,194,.025)");let s=Math.abs(Math.sin(this.pitch)),r=Math.min(140,Math.ceil(Math.max(this.w,this.h)/t/Math.max(.1,s)/n)+12),o=r*n;e.lineWidth=.8,e.strokeStyle=i,e.globalAlpha=xo(s*4,0,1),e.beginPath();for(let l=-r;l<=r;++l)hr(e,this.project(l*n,-1.72,-o),this.project(l*n,-1.72,o)),hr(e,this.project(-o,-1.72,l*n),this.project(o,-1.72,l*n));e.stroke(),e.globalAlpha=1;let c=e.createRadialGradient(this.paneWidth*.5,this.h*.56,0,this.paneWidth*.5,this.h*.56,Math.hypot(this.paneWidth,this.h)*.58);c.addColorStop(0,"#fff"),c.addColorStop(.55,"#fffd"),c.addColorStop(1,"#fff0"),e.globalCompositeOperation="destination-in",e.fillStyle=c,e.fillRect(0,0,this.paneWidth,this.h),e.globalCompositeOperation="source-over"}blenderFloor(e){let t=Math.abs(Math.sin(this.pitch)),n=.4*2**Math.round(Math.log2(70/this.scale)),i=t<.001&&Math.min(Math.abs(this.eye[0]),Math.abs(this.eye[2]))<.001,s=Math.abs(this.eye[0])>.99,r=Math.min(180,Math.ceil(Math.hypot(this.w,this.h)/(this.scale*n*(i?1:Math.max(.08,t))))+8),o=r*n,c=(l,h)=>{let d=u=>{if(!i)return this.project(h?u:l,-1.62,h?l:u);let p=h?u:l;return this.project(s?0:p,(h?l:u)-1.62,s?p:0)};hr(e,d(-o),d(o))};e.save(),e.lineWidth=1;for(let l of[!1,!0]){let h=l?"#191919":"#222222";if(!i&&t<.18){let d=this.project(0,-1.62,0)[1],u=e.createLinearGradient(0,d,0,d-o*this.scale*t);u.addColorStop(0,h),u.addColorStop(1,h+"00"),e.strokeStyle=u}else e.strokeStyle=h;if(e.globalAlpha=l?.45:i?.35:.45*xo((t*n*this.scale-2)/7,0,1),!!e.globalAlpha){e.beginPath();for(let d=-r;d<=r;++d)!d||d%5===0!==l||(c(d*n,!0),c(d*n,!1));e.stroke()}}e.globalAlpha=.78;for(let l of[!1,!0])e.strokeStyle=i&&!l?"#557dbe":l&&!(i&&s)?"#a64751":"#5e8c44",e.beginPath(),c(0,l),e.stroke();e.restore()}shadow(e,t,n,i,s,r=this.g){if(this.pitch<.04)return;let o=r,c=this.scale,l=this.project(e,-1.72,t);o.save(),o.transform(this.right[0]*c*n,-this.up[0]*c*n,this.right[2]*c*i,-this.up[2]*c*i,...l);let h=o.createRadialGradient(0,0,0,0,0,1);h.addColorStop(0,"rgba(0,3,8,"+s+")"),h.addColorStop(.44,"rgba(0,3,8,"+s*.72+")"),h.addColorStop(1,"rgba(0,3,8,0)"),o.fillStyle=h,o.fillRect(-1,-1,2,2),o.restore()}axes(){if(this.blender){let i=[[0,1],[2,-1],[1,1]];for(let[s,r]of this.axesButtons.entries()){let[o,c]=i[s],l=this.right[o]*c*32,h=-this.up[o]*c*32,d=this.eye[o]*c;r.style.transform="translate("+l+"px,"+h+"px)",r.style.zIndex=String(10+Math.round(d*8)),r.classList.toggle("axial",Math.abs(d)>.93),r.style.setProperty("--length",Math.hypot(l,h)+"px"),r.style.setProperty("--angle",Math.atan2(-h,-l)+"rad")}return}if(this.w<600||this.h<360)return;let e=this.g,t=60,n=this.h-53;e.save(),e.textAlign="center",e.textBaseline="middle",e.font="600 11px Inter, sans-serif";for(let[i,s,r]of[[2,"#79a8ff","Z"],[0,"#ff887f","X"],[1,"#60e4b6","Y"]]){let o=this.right[i],c=-this.up[i];Math.hypot(o,c)<.18||(e.lineWidth=1.4,e.strokeStyle=s,e.beginPath(),hr(e,[t,n],[t+o*32,n+c*32]),e.stroke(),vl(e,t+o*32,n+c*32,2,s),e.fillText(r,t+o*47,n+c*47))}vl(e,t,n,3,"#c1ced7"),e.restore()}};var Ue=a=>document.getElementById(a),vo=(a,e,t)=>Math.min(t,Math.max(e,a)),ur=class extends dr{constructor(e){super(Ue("rigScene")),this.owner=e,this.mode=0,this.bones=!1,this.grid=!0,this.cursor=Ue("brushCursor"),this.quality="auto",this.gpu=null,this.glCanvas=document.createElement("canvas");for(let t of[this.floor,this.layer,this.glCanvas])t.className="rigLayer",t.setAttribute("aria-hidden","true"),this.el.before(t);this.glCanvas.addEventListener("webglcontextlost",t=>{t.preventDefault(),this.gpu=null,this.useSoftware()}),this.glCanvas.addEventListener("webglcontextrestored",()=>{this.rig&&this.initGraphics()}),this.listen()}attach(e){this.rig=e,this.pointers.clear(),this.drag=null,this.image=this.originalImage=null,this.pickKey=this.overlayKey=null,this.owner.comparison.reset(),this.autoFast=e.f>5e5,this.initGraphics(),this.home()}home(){this.yaw=0,this.pitch=.062,this.zoom=1,this.camera=[0,0,0],this.dirty=!0}magnify(e,t,n=this.h/2){let i=this.zoom;if(this.zoom=vo(i*e,.3,22),this.scale&&t!==void 0){let s=t<this.splitX?this.splitX/2:(this.w+this.splitX)/2;this.pan((t-s)*(1-i/this.zoom),(n-this.h/2)*(1-i/this.zoom))}this.dirty=!0}focus(){let e=this.rig;if(!e.totalSelected)return;let t=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let s=0;s<e.n;++s)if(e.mask[s]>.001)for(let r=0;r<3;r++){let o=e.world[s*3+r];t[r]=Math.min(t[r],o),n[r]=Math.max(n[r],o)}this.camera=t.map((s,r)=>(s+n[r])*.5);let i=Math.max(.1,...n.map((s,r)=>s-t[r]));this.zoom=vo(Math.min(this.fitWidth,this.h)*.59/(i*this.baseScale),.35,16),this.dirty=!0}pan(e,t){this.scale&&(this.camera=this.camera.map((n,i)=>n-(e*this.right[i]-t*this.up[i])/this.scale),this.dirty=!0)}useSoftware(e){this.gpu&&(this.gpu.release(),this.gpu.gl.deleteProgram(this.gpu.program),this.gpu=null),e&&(this.owner.lastError="GRAPHICS",console.warn("Software viewport:",e)),this.glCanvas.hidden=!0,this.layer.hidden=!1,this.pickKey=null,this.dirty=!0}initGraphics(){try{if(!this.gpu){let e=this.glCanvas.getContext("webgl2",{alpha:!0,depth:!0,antialias:!1,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!0});if(!e||e.isContextLost()){this.useSoftware();return}this.gpu=new lr(e)}this.gpu.attach(this.rig),this.glCanvas.hidden=!1,this.layer.hidden=!0,this.dirty=!0}catch(e){this.useSoftware(e)}}draw(){let e=this.rig,t=this.g,n=this.el.clientWidth,i=this.el.clientHeight;if(!e||!n||!i)return;this.w=n,this.h=i,this.panes=this.owner.comparison.panes(n),this.splitX=this.panes[this.panes.length-1].x,this.fitWidth=Math.min(this.splitX||n,n-this.splitX);let s=this.dpr=Math.min(2,window.devicePixelRatio||1);(this.el.width!==Math.round(n*s)||this.el.height!==Math.round(i*s))&&(this.el.width=Math.round(n*s),this.el.height=Math.round(i*s));let r=Math.cos(this.yaw),o=Math.sin(this.yaw),c=Math.sin(this.pitch),l=Math.cos(this.pitch);this.right=[r,0,-o],this.up=[-o*c,l,-r*c],this.eye=[o*l,c,r*l];let h=this.blender?Math.min(164,Math.max(138,i*.2)):n<=540?154:Math.min(222,i*.354);this.baseScale=Math.min(this.fitWidth*.83/Math.max(1.7,e.size[0]),Math.max(40,i-h-(this.splitX?36:0))/Math.max(1.7,e.size[1])),this.scale=this.baseScale*this.zoom;let d=[n,i,this.splitX,s,this.yaw,this.pitch,this.scale,...this.camera].join(",");this.floorKey!==d&&(this.floorKey=d,this.updateFloor());let u=this.owner.playing||this.drag?.kind==="orbit"||this.drag?.kind==="pan"||this.pointers.size>1||this.owner.comparison.resizing,p=this.quality==="auto",f=u&&(this.quality==="fast"||p&&(!this.gpu||this.autoFast)),g=+(f&&e.previewFaces>0),m=n*i,b=f?280800:u?78e4:155e4;if(this.ratio=Math.min(1920/n,1200/i,u?1:Math.max(1.25,s),Math.sqrt((this.gpu?155e4:b)/m)),this.rw=Math.max(1,Math.round((n-this.splitX)*this.ratio)),this.rh=Math.max(1,Math.round(i*this.ratio)),this.projectionKey=d+","+e.shapeVersion+","+this.ratio,this.gpu){let x=Math.min(s,Math.sqrt((f?92e4:32e5)/m),4096/n,4096/i);try{this.gpu.draw(this,Math.max(1,Math.round(n*x)),Math.max(1,Math.round(i*x)),g)}catch(_){this.useSoftware(_),this.draw();return}}else{let x=this.splitX?Math.max(1,Math.round(this.splitX*this.ratio)):0,_=this.rw,M=this.rh;(this.layer.width!==x+_||this.layer.height!==M)&&(this.layer.width=x+_,this.layer.height=M);for(let S of this.panes){let C=S.original&&x?x:_,w=S.original?"originalImage":"image";(this[w]?.width!==C||this[w].height!==M)&&(this[w]=new ImageData(new Uint8ClampedArray(e.e.memory.buffer,e.e.ch_ptr(12),C*M*4),C,M)),e.e.ch_render(C,M,this.scale*this.ratio,this.yaw,this.pitch,...this.camera,this.mode,g,+S.original),this.face.putImageData(this[w],S.x?x:0,0)}this.pickKey=g||this.owner.comparison.holding?null:this.projectionKey,this.pickRatio=this.ratio}(this.bones||this.overlayKey!==d)&&(this.overlayKey=this.bones?null:d,t.setTransform(s,0,0,s,0,0),t.clearRect(0,0,n,i),this.bones&&this.eachPane(t,()=>this.skeleton()),(this.blender||n>740)&&this.axes());let y=e.soloIndex>=0?g?e.previewRanges[2*e.soloIndex+1]:e.parts[e.soloIndex].faces:g?e.previewFaces:e.f,v=(this.gpu?y:-y)*(this.splitX?2:1);this.info!==v&&(this.info=v,Ue("rigRenderer").textContent=(this.gpu?"WebGL 2":"Software")+" \xB7 "+(this.splitX?"2 \xD7 ":"")+y.toLocaleString("en-US")+" tris",Ue("rigRenderer").title=this.gpu?"WebGL 2 renders the character. The C++ solver runs in WebAssembly.":"WebGL 2 is unavailable. Enable hardware acceleration in your browser for faster playback."),this.dirty=!1}ensurePick(){this.pickKey!==this.projectionKey&&(this.rig.e.ch_render(this.rw,this.rh,this.scale*this.ratio,this.yaw,this.pitch,...this.camera,-1,0),this.pickKey=this.projectionKey,this.pickRatio=this.ratio)}skeleton(){let e=this.g,t=this.rig,n=new A,i=t.bones.map((r,o)=>(t.boneAt(o,n),this.project(n.x,n.y,n.z))),s=Ue("rigPart").value;e.save(),e.lineCap="round";for(let r=0;r<i.length;r++){let o=t.parents[r];o<0||(e.beginPath(),e.moveTo(...i[o]),e.lineTo(...i[r]),e.strokeStyle="#0b141fc9",e.lineWidth=5,e.stroke(),e.strokeStyle=s==="bone:"+r?"#ffbd71":"#c0e5ff",e.lineWidth=2,e.stroke())}for(let r=0;r<i.length;r++)e.beginPath(),e.arc(...i[r],s==="bone:"+r?6:3.1,0,2*Math.PI),e.fillStyle=s==="bone:"+r?"#ffbd71":"#86c8ef",e.fill(),e.lineWidth=1.5,e.strokeStyle="#171e28",e.stroke();e.restore()}hitFace(e,t){return this.owner.comparison.holding||e<this.splitX?-1:(this.ensurePick(),this.rig.e.ch_face(Math.floor((e-this.splitX)*this.ratio),Math.floor(t*this.ratio)))}cursorAt(e,t){this.cursorX=e,this.cursorY=t;let n=this.cursor,i=+Ue("brushSize").value;n.hidden=!1,this.splitX&&n.style.setProperty("--cursor-cut",this.splitX-e+i+"px"),n.style.width=n.style.height=2*i+"px",n.style.transform="translate("+(e-i)+"px,"+(t-i)+"px)";let s=!1;if(this.rig.symmetry&&!this.owner.tuning&&this.owner.tool!=="test"){let r=this.rig.e.ch_mirror_cursor(Math.floor((e-this.splitX)*this.ratio),Math.floor(t*this.ratio));if(r>=0){let o=((r&65535)+.5)/this.ratio-(e-this.splitX),c=((r>>>16)+.5)/this.ratio-t;s=Math.hypot(o,c)>2,n.style.setProperty("--mirrorX",o+"px"),n.style.setProperty("--mirrorY",c+"px")}}n.classList.toggle("mirrored",s)}stroke(e,t){if(e<this.splitX||this.owner.comparison.holding)return;let{e:n}=this.rig;this.ensurePick();let i=Math.floor((e-this.splitX)*this.ratio),s=Math.floor(t*this.ratio),r=+Ue("brushSize").value*this.ratio,o=+Ue("brushFalloff").value/100,c=this.drag.kind==="erase",l=this.drag.kind==="smooth"?n.ch_smooth_brush(i,s,r,+Ue("smoothStrength").value/100,o):n.ch_paint(i,s,r,c?1:+Ue("brushWeight").value/100,+c,o);this.rig.symmetry&&n.ch_mirror_hits()&&(this.drag.matched=!0),l&&(++this.rig.maskVersion,this.dirty=!0,this.drag.changed=!0)}finish(){this.drag&&(this.drag.changed&&(this.owner.commit(this.drag.before),this.rig.updateWeights(),this.owner.refreshCount(),this.rig.symmetry&&!this.drag.matched&&this.owner.notify(this.rig.soloIndex<0?"No opposite match here. Only the brushed side changed.":"No opposite match in this mesh. Turn off Solo mesh to include separate parts.")),this.rig.e.ch_end(),this.drag=null,this.cursor.hidden=!0,this.dirty=!0)}listen(){let e=this.el,t=this.pointers,n=r=>{let o=e.getBoundingClientRect();return[r.clientX-o.left,r.clientY-o.top]},i=()=>{let[r,o]=t.values();return[(r[0]+o[0])/2,(r[1]+o[1])/2,Math.max(1,Math.hypot(r[0]-o[0],r[1]-o[1]))]};e.addEventListener("contextmenu",r=>r.preventDefault()),e.addEventListener("pointerdown",r=>{if(!this.rig||this.owner.comparison.resizing||this.owner.comparison.holding)return;let[o,c]=n(r);if(!t.size&&this.dirty&&this.draw(),r.altKey&&r.button===0){let d=this.hitFace(o,c),u=this.rig.parts.findIndex(p=>d>=p.first&&d<p.first+p.faces);u!==-1&&(Ue("rigPart").value="mesh:"+u,this.owner.solo(),this.owner.notify(this.rig.parts[u].label+" \xB7 Use Select, Add or Remove."));return}if(e.setPointerCapture(r.pointerId),t.set(r.pointerId,[o,c]),t.size>1){this.finish(),this.pinch=i();return}let l=Ue("rigStage").dataset.tool;r.shiftKey||r.button===1?l="pan":(r.button===2||this.hitFace(o,c)<0)&&(l="orbit");let h=this.drag={x:o,y:c,kind:l};if(l==="paint"||l==="erase"||l==="smooth")this.owner.setPlaying(!1),h.before=this.rig.mask.slice(),l==="smooth"&&(h.spacing=Math.max(2,+Ue("brushSize").value*.25),h.untilDab=h.spacing),this.mode===1&&this.owner.display(0),this.stroke(o,c),this.cursorAt(o,c);else if(l==="test"){if(!this.owner.canTest()){this.drag=null;return}let d=this.ratio;this.rig.e.ch_begin((o-this.splitX)*d,c*d,Math.max(42,+Ue("brushSize").value)*d)?(this.owner.setPlaying(!0),this.cursorAt(o,c)):this.owner.tuning?h.kind="orbit":(this.owner.notify("Grab the selected region to pull it."),this.drag=null)}}),e.addEventListener("pointermove",r=>{if(!this.rig)return;this.dirty&&!t.size&&!this.owner.playing&&this.draw();let[o,c]=n(r),l=t.get(r.pointerId);if(e.classList.toggle("reference",o<this.splitX),!l){r.pointerType==="mouse"&&!this.owner.tuning&&this.owner.tool!=="test"&&!this.owner.playing&&this.hitFace(o,c)>=0&&!r.shiftKey?this.cursorAt(o,c):this.cursor.hidden=!0;return}if(t.set(r.pointerId,[o,c]),t.size>1){let u=i();this.pan(u[0]-this.pinch[0],u[1]-this.pinch[1]),this.magnify(u[2]/this.pinch[2],u[0],u[1]),this.pinch=u;return}if(!this.drag)return;if(o<this.splitX&&!["pan","orbit","test"].includes(this.drag.kind)){this.cursor.hidden=!0;return}let h=o-l[0],d=c-l[1];switch(this.drag.kind){case"pan":this.pan(h,d);break;case"orbit":this.turn(-h*.007,d*.007);break;case"test":this.rig.e.ch_pull((o-this.drag.x)*this.pickRatio,(c-this.drag.y)*this.pickRatio),this.cursorAt(o,c);break;case"smooth":{let u=Math.hypot(h,d),p=this.drag.untilDab;for(;p<=u;p+=this.drag.spacing)this.stroke(l[0]+h*p/u,l[1]+d*p/u);this.drag.untilDab=p-u,this.cursorAt(o,c);break}default:{let u=Math.min(24,Math.max(1,Math.ceil(Math.hypot(h,d)/Math.max(3,+Ue("brushSize").value*.38))));for(let p=1;p<=u;p++)this.stroke(l[0]+h*p/u,l[1]+d*p/u);this.cursorAt(o,c)}}});let s=r=>{t.delete(r.pointerId),this.finish()};for(let r of["pointerup","lostpointercapture","pointercancel"])e.addEventListener(r,s);e.addEventListener("pointerleave",()=>this.cursor.hidden=!0),window.addEventListener("blur",()=>{t.clear(),this.finish()}),e.addEventListener("wheel",r=>{r.preventDefault(),this.magnify(Math.exp(-vo(r.deltaY,-180,180)*.00165),...n(r))},{passive:!1})}};var es=a=>document.getElementById(a),_l="softlab.layout";function Ml(a){let e=document.documentElement,t=a.view,n=es("rigTools"),i=document.querySelectorAll("[data-switch-view]"),s=document.querySelector('meta[name="theme-color"]'),r=es("floorGrid"),o=es("motionClock"),c,l,h,d,u=Promise.resolve();try{l=window.localStorage.getItem(_l)}catch{}function p(){t.floorKey=t.overlayKey=t.pickKey=null,t.cursor.hidden=!0,t.dirty=!0,h=null}function f(g){let m=g!=="classic";t.blender=m,e.dataset.layout=m?"blender":"classic",s.content=m?"#232323":"#101419";for(let y of i){let v=m?"Classic view":"Blender view";y.querySelector("span").textContent=v,y.title="Switch to "+v}let b=es(m?"brushCursor":"selectedRow");b.parentElement.insertBefore(n,b),t.grid=!m||r.getAttribute("aria-pressed")==="true",a.rig&&a.updateHint(),p()}for(let g of i)g.addEventListener("click",()=>{t.finish();let m=t.blender?"classic":"blender";f(m);try{window.localStorage.setItem(_l,m)}catch{}c&&(u=u.then(()=>c.saveView(m)).catch(()=>{a.rig&&a.notify("View changed for this session. Could not save the layout preference.")}))});r.addEventListener("click",()=>{t.grid=!t.grid,r.setAttribute("aria-pressed",String(t.grid)),p()}),t.axesButtons=[...es("axisNav").querySelectorAll("button")];for(let[g,m]of t.axesButtons.entries())m.addEventListener("click",()=>{if(!t.eye)return;let b=[t.eye[0],-t.eye[2],t.eye[1]][g]>.9999?-1:1;t.yaw=g===0?b*Math.PI/2:g===1&&b>0?Math.PI:0,t.pitch=g===2?b*Math.PI/2:0,p()});return f(l),{connect(g,m){(m==="classic"||m==="blender")&&(c=g,f(m))},updateClock(){if(!t.blender)return;let m=a.rig.action?.getClip().duration||0,b=m?a.time%m:a.time,y=Math.floor(b*100);y===h&&m===d||(h=y,d=m,o.textContent=(y/100).toFixed(2)+(m?" / "+m.toFixed(2):"")+" s")}}}var E=a=>document.getElementById(a),he=(a,e)=>E(a).addEventListener("click",e),ts=["brushSize","brushWeight","brushFalloff","smoothStrength",..._e],wn=a=>a.toLocaleString("en-US");function Sl(a){let e=E(a),t=+e.value;e.style.setProperty("--fill",100*(t-e.min)/(e.max-e.min)+"%"),e.closest("label").querySelector("output").textContent=a==="brushSize"?t+" px":nr(a,t)}var wl=async a=>{let e=await fetch(a);if(!e.ok)throw new Error("Missing "+a+" in the add-on. Reinstall SoftLab from the ZIP.");return e.arrayBuffer()};function ns(a,e,t){let n=document.createElement("option");n.value=t,n.textContent=e,a.append(n)}function Al(a,e){let t=document.createElement("optgroup");return t.label=e,a.append(t),t}function Zf(a,e){for(let t of document.querySelectorAll("[data-"+a+"]"))t.setAttribute("aria-pressed",t.dataset[a]===String(e))}var fr=class{constructor(){this.busy=!1,this.view=new ur(this),this.comparison=So(this),Ao(this),this.bind(),this.layout=Ml(this),this.bonePaint=ml(this),this.timeline=Kc(this),this.presets=bl(this)}notify(e){let t=E("rigNotice");t.textContent=e,t.hidden=!1,clearTimeout(this.timer),this.timer=setTimeout(()=>t.hidden=!0,3600)}status(e,t=!1){E("importMessage").hidden=!e,E("importMessage").textContent=e,E("importMessage").classList.toggle("error",t)}open(e=!1){this.status(""),E("importBox").classList.toggle("opening",e),E("importTitle").textContent=e?"Opening character":"Import a character",E("dismissImport").hidden=!this.rig,E("replaceWarning").hidden=e||!this.regions?.hasWork,E("sampleLinkTip").hidden=e||!this.rig?.blenderLink,E("importBox").open||E("importBox").showModal()}async load(e,t=e?null:"mica"){let n=t==="mica",i=e?.name||"Mica.glb";if(this.busy)return;this.open(!0),this.busy=!0,E("pickGlb").disabled=E("sampleRig").disabled=!0;let s=this.token=Symbol();try{if(e&&!/\.glb$/i.test(e.name))throw new Error("Choose a binary .glb character file.");if(e?.size>180*1024*1024)throw new Error("Please use a file under 180 MB.");this.status("Reading meshes and skin weights\u2026");let[r,o]=await Promise.all([e?e.arrayBuffer():wl(i),this.module||wl("character.wasm").then(f=>WebAssembly.compile(f))]);this.module=o;let c=await er.load(r,i,o);if(s!==this.token||!E("importBox").open){c.dispose();return}let l;try{l=new tr(c)}catch(f){throw c.dispose(),f}this.rig?.blenderLink?.sync?.dispose(),this.releaseBakes?.(),this.rig?.dispose(),this.rig=c,this.timing=null,this.lastError=null,rs(c),document.title=c.fileName+" \xB7 SoftLab",E("fps").removeAttribute("title");for(let f of["characterApp","status","fps","guide","importGlb","saveSetup","bakeGlb","switchView"])E(f).hidden=!1;this.regions=l,this.tool="paint",this.view.attach(c),this.time=0,this.view.bones=!1,E("boneOverlay").disabled=!c.bones.length,E("boneOverlay").setAttribute("aria-pressed","false"),E("rigFileName").textContent=c.fileName,E("rigFileName").title=c.fileName,E("rigInfo").textContent=wn(c.n)+" vertices \xB7 "+wn(c.parts.length)+" meshes \xB7 "+wn(c.bones.length)+" bones";for(let f of ts)E(f).value=E(f).defaultValue;E("enableRig").checked=!0,E("soloPart").checked=!1,E("rigRate").value=1;let h=E("rigPart");h.replaceChildren();let d=Al(h,"Meshes");if(c.parts.forEach((f,g)=>ns(d,f.label,"mesh:"+g)),c.bones.length){let f=Al(h,"Bones \xB7 skin weights");c.bones.forEach((g,m)=>ns(f,g.userData.name||g.name||"Bone "+(m+1),"bone:"+m))}let u=E("rigMotion");u.replaceChildren(),ns(u,"Rest pose","rest"),ns(u,"Test sway","sway");let p=new Map;for(let f of c.clips)p.set(f.name,(p.get(f.name)||0)+1);for(let[f,g]of c.clips.entries()){let m=g.name||"Animation "+(f+1);ns(u,p.get(g.name)>1?f+1+" \xB7 "+m:m,"clip-"+f)}return n&&(h.value="mesh:2",c.partWeights("mesh:2","replace"),this.bonePaint.example()),this.solo(),this.showRegion(),this.regionTab(!1),this.selectTool("paint"),this.display(0),this.setPlaying(!1),E("rigPanel").scrollTop=0,E("importBox").close(),E("rigNotice").hidden=!0,n?this.notify("Mica\u2019s belly is selected. Choose Hop and press C to compare."):c.bones.length?c.skipped||c.missingTexture?this.notify("Some textures were unavailable. Using material colours for those parts."):this.notify("Try a body preset in Physics or paint your own region."):this.notify("No skin found. Paint the static surface and preview it with Test sway."),c}catch(r){this.token===s&&E("importBox").open&&(this.lastError="LOAD",this.open(),this.status("Could not open the character. "+r.message,!0))}finally{this.busy=!1,E("pickGlb").disabled=E("sampleRig").disabled=!1}}display(e){this.view.mode=e,Zf("display",e),E("weightKey").hidden=e===1,this.view.dirty=!0}selectTool(e){e==="test"&&!this.canTest()||(this.view.drag&&this.view.finish(),this.tool=e,(e!=="test"||this.view.blender)&&this.regionTab(!1),this.updateHint(),E("opacityRow").hidden=e!=="paint",E("smoothRow").hidden=e!=="smooth",E("falloffRow").hidden=E("symmetryRow").hidden=e==="test",E("toolTipText").hidden=e!=="test",E("radiusCaption").textContent=e==="test"?"Grab radius":"Brush radius",E("brushSize").setAttribute("aria-label",E("radiusCaption").textContent),e==="test"?(this.display(1),this.rig.totalSelected&&this.setPlaying(!0)):(this.setPlaying(!1),this.view.mode===1&&this.display(0)),this.view.cursor.hidden=!0,this.view.dirty=!0)}setPlaying(e){this.playing=e,this.acc=0,this.last=this.fpsSince=performance.now(),this.frames=0,this.simMs=0,this.viewMs=0,E("rigPlay").innerHTML=oi(e?"pause":"play"),E("rigPlay").setAttribute("aria-label",e?"Pause":"Play"),E("status").classList.toggle("paused",!e),this.view.dirty=!0,E("state").textContent=e?"Running":"Paused",E("fps").textContent="\u2014 FPS"}updateHint(){let e=this.rig.totalSelected&&this.regions.current.enabled&&E("enableRig").checked,t=this.tuning?e?"test":"orbit":this.tool;E("rigStage").dataset.tool=t;for(let s of E("rigTools").querySelectorAll("button"))s.setAttribute("aria-pressed",String(s.dataset.tool===(this.view.blender?t:this.tool))),s.dataset.tool===this.tool&&(E("toolName").textContent=s.textContent);let n={test:"Pull the selected region",paint:"Paint on the model",erase:"Erase on the model",smooth:"Brush over an edge to blend weights",orbit:"Drag to orbit"},i=this.rig.symmetry&&(t==="paint"||t==="erase"||t==="smooth");E("rigHint").textContent=(i?"X Symmetry  \xB7  ":"")+n[t]+(t==="orbit"?"":"  \xB7  Drag background to orbit")+"  \xB7  Shift + drag to pan",this.comparison.active&&(E("rigHint").textContent=t==="orbit"?"Orbit either view  \xB7  Shift + drag to pan  \xB7  C to close comparison":(i?"X Symmetry  \xB7  ":"")+n[t]+" on the right  \xB7  Orbit on the left  \xB7  C to exit"),this.comparison.holding&&(E("rigHint").textContent="Original animation  \xB7  Release to return")}regionTab(e){this.tuning=e,this.updateHint(),this.view.cursor.hidden=!0,E("regionSelection").hidden=e,E("regionPhysics").hidden=!e,E("editWeights").setAttribute("aria-pressed",String(!e)),E("editPhysics").setAttribute("aria-pressed",String(e))}showRegion(){let e=this.regions,t=e.current;E("brushSymmetry").checked=t.parameters.brushSymmetry;for(let o of ts)E(o).value=t.parameters[o];this.parameters(),E("characterApp").style.setProperty("--activeRegion",t.color),E("weightName").textContent=t.name,E("physicsName").textContent=t.name,E("physicsName").title=t.name;let n=E("regionList"),i=n.scrollTop;n.replaceChildren();for(let[o,c]of e.items.entries()){let l=e.index===o,h=document.createElement("div");h.className="regionRow"+(l?" chosen":""),h.style.setProperty("--swatch",c.color);let d=document.createElement("button");d.className="selectRegion",d.setAttribute("aria-pressed",String(l)),d.setAttribute("aria-label","Select "+c.name),d.title=c.name;let u=document.createElement("span"),p=document.createElement("span");if(u.className="regionLabel",u.textContent=c.name,p.className="regionCount",d.append(u,p),d.onclick=()=>{l||(this.view.finish(),e.select(o),!this.tuning&&this.tool==="test"&&(!c.enabled||!c.count)&&this.selectTool("paint"),this.showRegion(),n.querySelector(".chosen .selectRegion").focus({preventScroll:!0}))},h.append(d),l)for(let[m,b]of[["Rename","pencil"],["Delete","trash"]]){if(m==="Delete"&&e.items.length===1)continue;let y=document.createElement("button");y.className="regionAction region"+m,y.title=m+" region",y.setAttribute("aria-label",m+" region"),y.innerHTML=oi(b),y.onclick=()=>this.editRegion(m==="Delete"),h.append(y)}let f=document.createElement("label");f.className="toggle",f.title="Enable physics for "+c.name,f.innerHTML='<input type="checkbox" role="switch"><span class="track"></span>';let g=f.firstElementChild;g.setAttribute("aria-label",f.title),g.checked=c.enabled,g.onchange=()=>{if(this.view.finish(),e.enable(o,g.checked),l&&!c.enabled&&this.tool==="test"&&!this.tuning){let m=this.playing;this.selectTool("paint"),this.setPlaying(m)}this.refreshCount()},h.append(f),n.append(h)}n.scrollTop=i;let s=n.children[e.index],r=s.getBoundingClientRect().top-n.getBoundingClientRect().top;r<0?n.scrollTop+=r:r+s.offsetHeight>n.clientHeight&&(n.scrollTop+=r+s.offsetHeight-n.clientHeight),E("addRegion").disabled=e.items.length>=wt,E("addRegion").title="Create a new empty region (up to "+wt+")",this.refreshCount()}editRegion(e){this.view.finish();let t=this.regions.current;this.deleting=e,E("regionTitle").textContent=e?"Delete region?":"Rename region",E("regionPrompt").hidden=!e,E("regionPrompt").textContent="Remove \u201C"+t.name+"\u201D and its weights and settings? Other regions will be kept.",E("regionError").hidden=!0,E("confirmRegion").textContent=e?"Delete":"Rename",E("confirmRegion").classList.toggle("danger",e);let n=E("regionName");n.hidden=n.disabled=e,n.value=t.name,E("regionDialog").showModal(),e?E("cancelRegion").focus():n.select()}refreshCount(){let e=this.rig.totalSelected,t=this.regions,n=t.current;this.updateHint(),this.bonePaint.refresh(),E("selectionCount").textContent=wn(e)+" selected \xB7 "+(100*e/this.rig.n).toFixed(1)+"%",E("clearMask").disabled=E("smoothMask").disabled=E("frameMask").disabled=!e,E("undoMask").disabled=!n.undo.length,E("redoMask").disabled=!n.redo.length;let i=E("enableRig").checked;E("simulatedCount").textContent=i?wn(t.simulated)+" simulated":"Physics off",E("simulatedCount").title="Unique vertices with physics across all enabled regions",E("regionState").hidden=i&&n.enabled&&!!e,E("regionState").textContent=i?n.enabled?e?"":this.rig.bones.length?"Choose a body preset, or paint in Selection.":"Use Selection to paint this region.":"This region is muted. Use its switch to enable it.":"Turn on All physics to preview your settings.";for(let[s,r]of t.items.entries()){let o=E("regionList").children[s];o.classList.toggle("muted",!r.enabled);let c=o.querySelector(".regionCount");c.textContent=r.enabled?r.count?wn(r.count):"Empty":"Off",c.title=wn(r.count)+" selected vertices"}this.view.dirty=!0}commit(e){this.regions.record(e)}modify(e){this.view.finish(),this.setPlaying(!1);let t=this.rig,n=t.mask.slice(),i=t.maskVersion;e(),i===t.maskVersion&&t.updateWeights(),n.some((s,r)=>s!==t.mask[r])&&this.commit(n),this.tool==="test"&&this.selectTool("paint"),this.refreshCount(),this.view.mode===1&&this.display(0)}history(e){this.view.finish(),this.setPlaying(!1),this.regions.history(e),this.tool==="test"&&this.selectTool("paint"),this.refreshCount(),this.display(0)}solo(){let[e,t]=E("rigPart").value.split(":");E("soloPart").disabled=e!=="mesh",e!=="mesh"&&(E("soloPart").checked=!1),this.rig.isolate(E("soloPart").checked?Number(t):-1),this.view.dirty=!0}readPhysics(){let e=this.regions.response(this.regions.current);for(let t of _e){let n=E(t),i=+n.step;n.value=+(Math.round(e[t]/i)*i).toFixed(4),Sl(t)}}showPhysics(){this.readPhysics(),this.bonePaint.refreshBatch(),this.presets.reflect(),this.view.dirty=!0}parameters(e){for(let r of ts)Sl(r);let t=Object.fromEntries(ts.map(r=>[r,+E(r).value]));t.brushSymmetry=E("brushSymmetry").checked;let n=t.brushFalloff;E("characterApp").style.setProperty("--brushCore",100-n+"%"),E("brushFalloff").setAttribute("aria-valuetext",n===0?"0%, hard edge":n===100?"100%, soft from the centre":n+"% of the radius");let i=t.brushSize*n/100;this.view.cursor.classList.toggle("feathered",i>=3&&t.brushSize-i>=3);let s=this.regions.current;if(this.regions.animated&&Ne(s))for(let r of _e)t[r]=s.parameters[r];this.regions.setParameters(t,e),this.regions.animated&&this.readPhysics(),this.bonePaint.refreshBatch(),this.presets.reflect(),this.view.dirty=!0}restart(){this.presets.finishBlend(),this.time=0,this.acc=0,this.rig.changeMotion(E("rigMotion").value),this.timeline.sync(),this.view.dirty=!0}canTest(){return this.rig.totalSelected?this.regions.current.enabled?E("enableRig").checked?!0:(this.notify("Enable soft-body physics to test the selection."),!1):(this.notify("Turn on the selected region to test it."),!1):(this.notify("Paint a region or select a part first."),!1)}nudge(){this.canTest()&&(this.rig.e.ch_kick(1.12,3.38,.45),this.setPlaying(!0))}advance(e){let t=E("enableRig").checked;this.timeline.advance(e,t)||(this.time+=e/120,this.rig.motion!=="rest"&&this.rig.poseAt(this.time),t?this.rig.e.ch_advance(e):this.rig.e.ch_follow(),this.timeline.position()),++this.rig.shapeVersion,this.view.dirty=!0}frame(e){if(!this.baking)try{if(this.presets.flushBlend(),this.playing){this.acc=Math.min(20,this.acc+$f(e-this.last)*.12*+E("rigRate").value);let t=Math.min(20,Math.floor(this.acc));if(t>0){let n=performance.now();this.advance(t),this.simMs+=performance.now()-n,this.acc-=t}}if(this.last=e,this.view.dirty){let t=performance.now();this.view.draw(),this.layout.updateClock(),this.viewMs+=performance.now()-t,++this.frames}if(this.playing&&e-this.fpsSince>800){let t=this.frames*1e3/(e-this.fpsSince);this.frames&&(this.timing={fps:t,sim:this.simMs/this.frames,draw:this.viewMs/this.frames,panes:this.comparison.active?2:1}),E("fps").textContent=Math.round(t)+" FPS",this.frames&&(E("fps").title="CPU time per frame \xB7 Animation and physics "+(this.simMs/this.frames).toFixed(1)+" ms \xB7 Drawing and submission "+(this.viewMs/this.frames).toFixed(1)+" ms. GPU execution and display time are excluded.");let n=Math.min(46,90*+E("rigRate").value);this.view.quality==="auto"&&t<n&&(this.view.autoFast=!0),this.frames=0,this.simMs=0,this.viewMs=0,this.fpsSince=e}}catch(t){this.view.dirty=!1,this.setPlaying(!1),this.lastError="PREVIEW",this.notify("Preview stopped. "+t.message),console.error(t)}}save(){this.view.finish();let e=this.rig,t={...this.regions.save(),motion:e.motion,rate:E("rigRate").value,enabled:E("enableRig").checked},n=document.createElement("a");n.download=e.fileName.replace(/\.glb$/i,"")+".softlab.json",n.href=URL.createObjectURL(new Blob([JSON.stringify(t)],{type:"application/json"})),n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),5e3)}async restore(e){let t=this.rig;try{if(e.size>2097152+wt*4*Math.ceil(4*t.n/3))throw Error("Choose a SoftLab setup JSON.");let n=JSON.parse(await e.text());if(this.rig!==t||!t||E("bakeDialog").open)return;this.view.finish(),this.regions.load(n),this.resetBakePrefs?.(),this.showSetup(n),this.notify("Setup loaded. Press play to preview.")}catch(n){this.notify(n.message)}}showSetup(e){if(this.setPlaying(!1),this.selectTool("paint"),this.display(0),E("enableRig").checked=e.enabled!==!1,[...E("rigMotion").options].some(t=>t.value===e.motion))E("rigMotion").value=e.motion;else if(this.regions.blendTracks.length){let t=[...E("rigMotion").options],n=t.find(i=>i.value.startsWith("clip-")&&Yt(this.rig,i.value))||t.find(i=>Yt(this.rig,i.value));n&&(E("rigMotion").value=n.value)}[...E("rigRate").options].some(t=>t.value===e.rate)&&(E("rigRate").value=e.rate),E("soloPart").checked=!1,this.solo(),this.showRegion(),this.restart()}bind(){ul(this),he("editWeights",()=>{this.view.finish(),this.tool==="test"&&(!this.regions.current.enabled||!this.rig.totalSelected||!E("enableRig").checked)&&this.selectTool("paint"),this.regionTab(!1)}),he("editPhysics",()=>{this.view.finish(),this.regionTab(!0)}),he("regionGuide",()=>E("rigHelp").showModal()),he("addRegion",()=>{this.view.finish(),this.regions.add(),this.selectTool("paint"),this.showRegion(),this.notify("Choose a body preset in Physics to auto-paint, or use a brush.")}),he("cancelRegion",()=>E("regionDialog").close()),E("regionForm").onsubmit=t=>{t.preventDefault();try{this.deleting?this.regions.remove():this.regions.rename(E("regionName").value)}catch(n){E("regionError").textContent=n.message,E("regionError").hidden=!1;return}E("regionDialog").close(),!this.tuning&&this.tool==="test"&&(!this.regions.current.enabled||!this.regions.current.count)&&this.selectTool("paint"),this.showRegion()},E("rigQuality").onchange=()=>{this.view.quality=E("rigQuality").value,this.view.autoFast=this.rig.f>5e5,this.view.dirty=!0,this.frames=0,this.simMs=0,this.viewMs=0,this.fpsSince=performance.now()},he("importGlb",()=>this.open()),he("pickGlb",()=>E("glbFile").click()),he("sampleRig",()=>this.load(null,"mica")),he("dismissImport",()=>{this.rig&&E("importBox").close()}),E("importBox").addEventListener("cancel",t=>{this.rig||t.preventDefault()}),E("importBox").addEventListener("close",()=>this.token=null),E("glbFile").onchange=t=>{let n=t.target.files[0];t.target.value="",n&&this.load(n)},he("loadSetup",()=>E("jsonFile").click()),E("jsonFile").onchange=t=>{let n=t.target.files[0];t.target.value="",n&&this.restore(n)},he("saveSetup",()=>this.save()),he("guide",()=>E("rigHelp").showModal()),he("closeRigHelp",()=>E("rigHelp").close());for(let t of document.querySelectorAll("[data-tool]"))t.onclick=()=>this.selectTool(t.dataset.tool);for(let t of document.querySelectorAll("[data-display]"))t.onclick=()=>{this.comparison.chooseMode(),this.display(+t.dataset.display)};he("boneOverlay",()=>{this.view.bones=!this.view.bones,E("boneOverlay").setAttribute("aria-pressed",this.view.bones),this.view.dirty=!0}),he("rigFit",()=>this.view.home()),he("rigIn",()=>this.view.magnify(1.28)),he("rigOut",()=>this.view.magnify(1/1.28)),he("frameMask",()=>this.view.focus()),he("undoMask",()=>this.history(!1)),he("redoMask",()=>this.history(!0)),he("clearMask",()=>this.modify(()=>this.rig.mask.fill(0))),he("smoothMask",()=>this.modify(()=>this.rig.e.ch_smooth()));for(let[t,n]of[["replacePart","replace"],["addPart","add"],["removePart","subtract"]])he(t,()=>this.modify(()=>this.rig.partWeights(E("rigPart").value,n)));E("rigPart").onchange=E("soloPart").onchange=()=>this.solo(),E("rigMotion").onchange=()=>{this.restart(),this.setPlaying(!0)},E("enableRig").onchange=()=>{this.view.finish(),this.regions.onChange?.(),this.rig.e.ch_reset(),this.refreshCount(),++this.rig.shapeVersion,this.view.dirty=!0};for(let t of ts)E(t).oninput=()=>this.parameters(_e.includes(t)?this.presets.keepPair():void 0);E("brushSymmetry").onchange=()=>{this.view.finish(),this.parameters(),this.updateHint(),this.view.cursor.hidden||this.view.cursorAt(this.view.cursorX,this.view.cursorY),this.rig.symmetry&&!this.rig.mirrorPairs&&this.notify("No matching left and right vertices found. Strokes will stay on one side.")},he("rigPlay",()=>this.setPlaying(!this.playing)),he("rigStep",()=>{this.setPlaying(!1),this.advance(1)}),he("rigRestart",()=>this.restart()),he("nudge",()=>this.nudge()),he("resetRig",()=>{this.presets.reset(),this.notify("Physics reset for "+this.regions.current.name+".")}),document.addEventListener("dragover",t=>{t.dataTransfer.types.includes("Files")&&(t.preventDefault(),E("dropOverlay").hidden=!!document.querySelector("dialog[open]"),E("pickGlb").classList.add("dragging"))});let e=()=>{E("dropOverlay").hidden=!0,E("pickGlb").classList.remove("dragging")};document.addEventListener("dragleave",t=>{t.relatedTarget||e()}),document.addEventListener("drop",t=>{if(t.preventDefault(),e(),E("regionDialog").open||E("bakeDialog").open||E("presetDialog").open||E("boneDialog").open)return;let n=t.dataTransfer.files[0];if(n){if(this.rig&&/\.json$/i.test(n.name)){this.restore(n);return}if(this.regions?.hasWork&&!E("importBox").open){this.open(),this.status("Drop the new GLB here again to replace all current regions.");return}this.load(n)}}),window.addEventListener("keydown",t=>{if(!this.rig||document.querySelector("dialog[open]")||t.altKey||t.target===E("keySeconds"))return;let n=t.key.toLowerCase();if(t.ctrlKey||t.metaKey){(n==="z"||n==="y")&&(t.preventDefault(),E(n==="y"||t.shiftKey?"redoMask":"undoMask").click());return}let i=t.target===E("rigMotion")&&(n==="c"||n==="o");if(t.target.matches("select")&&!i||n===" "&&t.target.matches("button,input"))return;if(["c","o","escape"].includes(n)){t.preventDefault(),i&&E("rigScene").focus({preventScroll:!0}),this.comparison.key(t);return}["1","2","3"].includes(n)&&this.comparison.chooseMode();let s={b:()=>this.selectTool("paint"),e:()=>this.selectTool("erase"),s:()=>this.selectTool("smooth"),x:()=>{!t.repeat&&!this.tuning&&this.tool!=="test"&&!this.view.drag&&E("brushSymmetry").click()},t:()=>this.selectTool("test"),n:()=>this.nudge(),f:()=>this.view.home(),r:()=>this.restart()," ":()=>this.setPlaying(!this.playing),".":()=>E("rigStep").click(),1:()=>this.display(0),2:()=>this.display(1),3:()=>this.display(2),"?":()=>E("rigHelp").showModal(),"=":()=>this.view.magnify(1.2),"+":()=>this.view.magnify(1.2),"-":()=>this.view.magnify(1/1.2)}[n];s&&(t.preventDefault(),s())})}};function $f(a){return Math.min(100,Math.max(0,a))}gl();var Tt=new fr;function El(a){Tt.rig&&Tt.frame(a),requestAnimationFrame(El)}document.addEventListener("visibilitychange",()=>{Tt.last=Tt.fpsSince=performance.now(),Tt.frames=Tt.acc=0});requestAnimationFrame(El);Mo(Tt).catch(a=>{Tt.open(),Tt.status(a.message,!0)});})();
