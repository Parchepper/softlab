/*! Licenses in THIRD_PARTY.txt */
(()=>{var xr=s=>document.getElementById(s);function fl(s,e,t,n){let i=s.regions,r=xr("regionSync"),a=xr("syncNow");r.hidden=!1;let o=t.revision||0,c,l,h=!1,d=!1,u=!1,p=!1,f=!1,g=n.sync?.revision||0;function b(w,M=!1){u||(xr("syncStatus").textContent=w,r.classList.toggle("warning",M))}function m(w){p=!0,clearTimeout(c),clearTimeout(l),i.onChange=null,b(w,!0),a.hidden=!0}if(t.warning||n.detached){m(t.warning||"Send the character again to reconnect.");return}if(t.setup)try{i.loadLinked(t),s.showSetup(t.setup),s.notify("Regions restored from Blender.")}catch(w){m("Unable to restore regions. Previous setup protected. "+w.message);return}let y=()=>b("Regions synced \xB7 Save .blend");function v(w){if(!(u||p)){if(w.detached){m("Project changed. Send the character again.");return}h||d||f||w.sync?.revision>=o&&(clearTimeout(l),g=w.sync.revision,g>o?m("Another tab synced changes. Reopen before editing."):w.sync.error?b(w.sync.error,!0):o&&y())}}function x(){clearTimeout(l),!(u||p||f||g>=o)&&(l=setTimeout(async()=>{try{v(await e.info()),!h&&!d&&x()}catch{b("Sync unconfirmed. Retry or use Save setup.",!0)}},420))}async function _(){if(clearTimeout(c),!(!h||d||u||p)){d=!0,f=!1,h=!1,b("Syncing regions\u2026");try{let w=i.linkedDocument(o+1,xr("enableRig").checked);o=(await e.saveRegions(w)).revision,x()}catch(w){f=!0,b(w.message+" Use Save setup to keep a backup.",!0)}finally{d=!1,h&&_()}}}function S(){h=!0,b("Syncing regions\u2026"),clearTimeout(c),c=setTimeout(_,380)}function E(){document.hidden&&_()}function A(w){(h||d||f)&&(_(),w.preventDefault(),w.returnValue="")}a.hidden=!1,a.onclick=()=>{s.view.finish(),h=!0,_()},i.onChange=S,window.addEventListener("blur",_),window.addEventListener("beforeunload",A),document.addEventListener("visibilitychange",E),e.sync={flush:_,check:v,dispose(){_(),u=!0,clearTimeout(c),clearTimeout(l),window.removeEventListener("blur",_),window.removeEventListener("beforeunload",A),document.removeEventListener("visibilitychange",E),i.onChange=null,a.onclick=null}},o>g?(b("Syncing regions\u2026"),x()):n.sync?.error?b(n.sync.error,!0):t.setup?b("Regions restored"):b("Region sync ready")}var vr=s=>document.getElementById(s);function su(){if(location.hostname!=="127.0.0.1"||location.protocol!=="http:")return null;let s=location.hash.slice(1);try{return/^[A-Za-z0-9_-]{43}$/.test(s)&&(sessionStorage.setItem("softlab-session",s),history.replaceState(null,"",location.pathname)),sessionStorage.getItem("softlab-session")}catch{return s||null}}function _r(s){let e=s?.blenderLink,t=vr("blenderState");if(t.hidden=!e,!e){vr("regionSync").hidden=!0;return}t.classList.toggle("lost",!e.online),t.textContent=e.online?"Blender connected":"Blender offline \xB7 Download GLB available"}function ru(s,e=fetch){async function t(n,i={}){let r;try{r=await e(n,{...i,cache:"no-store",mode:"same-origin",credentials:"omit",redirect:"error",headers:{...i.headers,"X-SoftLab-Session":s}})}catch{throw Error("Blender is unavailable. Reopen the editor from its SoftLab panel.")}if(!r.ok){let a=await r.json().catch(()=>({}));throw Error(a.error||"Could not reach the Blender session.")}return r}return{online:!0,async panel(){return(await t("/panel")).text()},async info(){return(await t("/session")).json()},async saveView(n){await t("/view",{method:"POST",headers:{"Content-Type":"text/plain"},body:n,keepalive:!0})},async presets(){return(await t("/presets")).json()},async savePresets(n){return(await t("/presets",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)})).json()},async source(){return(await t("/source.glb")).arrayBuffer()},async project(){return(await t("/project.softlab")).blob()},async recovery(n,i="",r){let a={"X-SoftLab-Revision":i||"empty"};return n==="read"?(await t("/recovery.softlab",{headers:a})).blob():n==="info"?(await t("/recovery")).json():(await t(n==="discard"?"/recovery/discard":"/recovery",{method:"POST",headers:{...a,"Content-Type":"application/octet-stream"},body:r})).json()},async regions(){return(await t("/regions")).json()},async saveRegions(n){return(await t("/regions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)})).json()},async send(n,i,r,a=null){return(await t("/bake",{method:"POST",headers:{"Content-Type":"model/gltf-binary","X-SoftLab-Fps":String(i),"X-SoftLab-Loop":r?"1":"0",...Number.isInteger(a)?{"X-SoftLab-Source":String(a)}:{}},body:n})).json()}}}function pl(){let s=su();return s?ru(s):null}async function ml(s,e){s.open(!0),s.status("Connecting to Blender\u2026");try{let t=await e.info();if(!vr("importBox").open||s.busy||s.rig)return;s.layout.connect(e,t.layout),await s.projects.recovery.connect(e.recovery),await s.presets.connect(t.presets?e:null);let n=t.regions?await e.regions().catch(()=>({warning:"Setup unavailable. Reopen to sync regions."})):null,i=t.project?Object.assign(await e.project(),{name:t.name}):{name:t.name,size:t.size,arrayBuffer:()=>e.source()};if(s.rig||s.busy||!vr("importBox").open)return;let r=await s.load(i,t.sample);if(!r||s.rig!==r)return;document.title=t.name+" \xB7 SoftLab for Blender",e.canApply=t.canApply===!0,e.target=t.target,e.detached=!!t.detached,e.staged=t.staged||[],e.receipts=t.receipts||{},r.blenderLink=e,_r(r),n&&fl(s,e,n,t),s.overrides.render(),s.playback.refreshFrames(),s.projects.recovery.available&&s.notify("A local recovery copy is available in Open.");let a=async()=>{if(s.rig?.blenderLink!==e){clearInterval(o),window.removeEventListener("focus",a);return}if(!document.hidden){try{let c=await e.info();e.detached=!!c.detached,e.staged=c.staged||[],e.receipts=c.receipts||{},e.sync?.check(c),e.online=!0}catch{e.online=!1}s.rig?.blenderLink===e&&_r(s.rig)}},o=setInterval(a,15e3);window.addEventListener("focus",a)}catch(t){!s.rig&&!s.busy&&(s.open(),s.status(t.message,!0))}}var zt=s=>document.getElementById(s);function au(s,e,t,n){if(!t||n||s<2)return[{x:0,width:s,original:n}];let i=Math.min(s-1,Math.max(1,Math.round(s*e)));return[{x:0,width:i,original:!0},{x:i,width:s-i,original:!1}]}function gl(s){let e=s.view,t=zt("rigStage"),n=zt("splitHandle"),i=zt("compareView"),r=zt("holdOriginal"),a=zt("physicsBadge"),o=!1,c=!1,l=.5,h=null,d=null,u=()=>!s.rig||s.baking||e.pointers.size||e.drag||document.querySelector("dialog[open]");function p(){e.pickKey=e.floorKey=e.overlayKey=null,e.cursor.hidden=!0,e.dirty=!0,t.classList.toggle("comparing",o&&!c),t.classList.toggle("peeking",c),i.setAttribute("aria-pressed",String(o)),r.setAttribute("aria-pressed",String(c)),zt("compareLabels").hidden=!(o||c),n.hidden=a.hidden=!o||c,zt("originalBadge").textContent=c?"Original \xB7 No physics":"Without physics",s.rig&&s.tool&&s.updateHint()}function f(x){let _=Math.min(70,Math.max(30,Math.round(x)));l=_/100,t.style.setProperty("--split",_+"%"),n.setAttribute("aria-valuenow",String(_)),n.setAttribute("aria-valuetext",_+"% original, "+(100-_)+"% simulation"),e.cursor.hidden=!0,e.dirty=!0}function g(){u()||c||d!==null||(o=!o,o?(h=e.mode,s.display(1)):(h!==null&&e.mode===1&&s.display(h),h=null),p())}function b(x){x===c||x&&(u()||d!==null)||(c=x,p())}i.addEventListener("click",x=>{g(),x.detail>0&&e.el.focus({preventScroll:!0})}),r.addEventListener("pointerdown",x=>{x.button===0&&(r.setPointerCapture(x.pointerId),b(!0))});for(let x of["lostpointercapture","pointercancel","pointerup","blur"])r.addEventListener(x,()=>b(!1));let m=x=>x.key===" "||x.key==="Enter";r.addEventListener("keydown",x=>{m(x)&&(x.preventDefault(),b(!0))}),r.addEventListener("keyup",x=>{m(x)&&b(!1)}),window.addEventListener("keyup",x=>{x.key.toLowerCase()==="o"&&b(!1)});let y=()=>{d!==null&&(e.dirty=!0),d=null,n.classList.remove("dragging"),b(!1)};window.addEventListener("blur",y),document.addEventListener("visibilitychange",y);let v=x=>{let _=e.el.getBoundingClientRect();_.width&&f((x.clientX-_.left)*100/_.width)};n.addEventListener("pointerdown",x=>{x.button!==0||u()||d!==null||(n.setPointerCapture(x.pointerId),d=x.pointerId,n.classList.add("dragging"),v(x))}),n.addEventListener("pointermove",x=>{x.pointerId===d&&v(x)});for(let x of["lostpointercapture","pointercancel","pointerup"])n.addEventListener(x,_=>{_.pointerId===d&&y()});return n.addEventListener("dblclick",()=>f(50)),n.addEventListener("keydown",x=>{let _=x.shiftKey?10:2,S={ArrowLeft:l*100-_,ArrowRight:l*100+_,Home:30,End:70,Enter:50}[x.key];S!==void 0&&(x.preventDefault(),f(S))}),{get active(){return o&&!c},get holding(){return c},get resizing(){return d!==null},snapshot(){return{compare:o,split:Math.round(l*100)}},restore(x){o=x.compare,c=!1,h=null,f(x.split),p()},panes(x){if(o&&!c){let _=zt("enableRig").checked&&!!(s.regions.simulated||s.regions.surfaceStats?.loose||s.regions.surface?.contact?.mode==="correct"),S=_?"With physics":zt("enableRig").checked?"No active region":"Physics off";a.textContent!==S&&(a.textContent=S,a.classList.toggle("inactive",!_))}return au(x,l,o,c)},key(x){x.repeat||(x.key.toLowerCase()==="o"?b(!0):x.key==="Escape"?c?b(!1):o&&g():g())},reset(){o=c=!1,h=d=null,n.classList.remove("dragging"),f(50),p()},chooseMode(){h=null}}}var ou=Uint32Array.from({length:256},(s,e)=>{for(let t=0;t<8;++t)e=e&1?e>>>1^3988292384:e>>>1;return e});function Xa(s){return s.length>0&&s.length<65535&&s.reduce((e,t)=>e+t.blob.size+76+2*t.job.filename.length,22)<=134217728}async function bl(s,e,t=()=>{}){if(!Xa(s))throw Error("Use the individual Save GLB buttons for this batch.");let n=new Set;for(let{job:i}of s){if(!/^SoftLab-[a-zA-Z0-9_-]+\.glb$/.test(i.filename)||n.has(i.filename))throw Error("These files need distinct GLB filenames.");n.add(i.filename)}return Ka(s.map(({job:i,blob:r})=>[i.filename,r]),e,t)}function qa(s,e){for(let t=0;t<e.length;++t)s=s>>>8^ou[(s^e[t])&255];return s}async function Ka(s,e,t=()=>{}){let n=[],i=[],r=0,a=0;for(let[l,[h,d]]of s.entries()){let u=new TextEncoder().encode(h),p=-1;for(let y=0,v=1024*1024;y<d.size;y+=v){let x=new Uint8Array(await d.slice(y,y+v).arrayBuffer());if(e?.aborted)throw new DOMException("Cancelled","AbortError");p=qa(p,x),t((l+Math.min(1,(y+v)/d.size))/s.length)}let f=new Uint8Array(30),g=new DataView(f.buffer);g.setUint32(0,67324752,!0),g.setUint16(4,20,!0),g.setUint16(12,33,!0),g.setUint32(14,~p,!0),g.setUint32(18,d.size,!0),g.setUint32(22,d.size,!0),g.setUint16(26,u.length,!0),n.push(f,u,d);let b=new Uint8Array(46),m=new DataView(b.buffer);m.setUint32(0,33639248,!0),m.setUint16(4,20,!0),b.set(f.subarray(4),6),m.setUint32(42,r,!0),i.push(b,u),a+=b.length+u.length,r+=f.length+u.length+d.size}let o=new Uint8Array(22),c=new DataView(o.buffer);return c.setUint32(0,101010256,!0),c.setUint16(8,s.length,!0),c.setUint16(10,s.length,!0),c.setUint32(12,a,!0),c.setUint32(16,r,!0),new Blob([...n,...i,o],{type:"application/zip"})}function Ie(s,e=s.motion){let t,n;if(e==="sway")t=e,n=Math.PI*2/4.2;else{let i=/^clip-\d+$/.test(e)?Number(e.slice(5)):-1,r=s.clips[i];if(!r)return null;n=r.duration,t=s.blenderLink?.target?.clips?.[i]?.id||s.projectIds?.[i]||"source:"+s.id+":"+i}return n>=1/120&&n<=3600?{id:t,duration:n,ticks:Math.round(n*120)}:null}function yl(s,e,t=globalThis.prompt?.bind(globalThis)){let n=new Set(e.map(i=>i.id));for(let i of e){let r=/^clip:(\d+):([\s\S]*)$/.exec(i.id);if(!r)continue;let a=s.clips.map((c,l)=>({name:c.name||"",i:l,spec:Ie(s,"clip-"+l)})).filter(c=>c.name===r[2]&&c.spec&&s.blenderLink?.target?.clips?.[c.i]?.kind!=="AMBIGUOUS"),o;if(a.length===1&&r[1]==="0"&&!e.some(c=>c.id!==i.id&&c.id.replace(/^clip:\d+:/,"")===r[2]))o=a[0];else if(a.length&&t){let c=a.filter(l=>!n.has(l.spec.id));if(c.length){let l=t("Choose the source number for the saved blend keys of \u201C"+r[2]+"\u201D (old take "+(Number(r[1])+1)+`). Cancel to keep the keys unassigned.
`+c.map(h=>h.i+1+" \xB7 "+h.name+" \xB7 "+h.spec.duration.toFixed(2)+" s").join(`
`));o=c.find(h=>String(h.i+1)===l?.trim())}}!o||n.has(o.spec.id)||(i.id=o.spec.id,n.add(i.id))}return e}function xt(s,e=s.motion){let t=Ie(s,e);return t&&s.regions?.blendTracks?.find(n=>n.id===t.id)}function hn(s=[]){let e=new Set,t=0,n=i=>{if(!i)throw Error("Invalid preset blend keyframes.")};return n(Array.isArray(s)&&s.length<=256),s.map(i=>{n(i&&typeof i.id=="string"&&i.id.length&&i.id.length<=512&&!e.has(i.id));let{id:r,enabled:a,interpolation:o,keys:c}=i;e.add(r),n(typeof a=="boolean"&&["linear","smooth","hold"].includes(o)),n(Array.isArray(c)&&c.length&&(t+=c.length)<=16e3);let l=-1;return{id:r,enabled:a,interpolation:o,keys:c.map(h=>{n(Array.isArray(h)&&h.length===2);let[d,u]=h;return n(Number.isInteger(d)&&d>l&&d<=432e3),n(Number.isInteger(u)&&u>=0&&u<=100),l=d,[d,u]})}})}function fi(s,e){let t=0,n=s.length;for(;t<n;){let i=t+n>>1;s[i][0]<=e?t=i+1:n=i}return t}function xl(s,e,t){let n=s.keys.slice(),i=fi(n,e);return n[i-1]?.[0]===e?n[i-1]=[e,t]:n.splice(i,0,[e,t]),{...s,enabled:!0,keys:n}}function vt({keys:s,interpolation:e},t){let n=fi(s,t);if(!n)return s[0][1];let[i,r]=s[n-1];if(n===s.length||t===i||e==="hold")return r;let[a,o]=s[n],c=(t-i)/(a-i);return r+(o-r)*(e==="smooth"?c*c*(3-2*c):c)}function hs(s=[]){let e=new Set,t=n=>{if(!n)throw Error("Invalid bake history in setup.")};return t(Array.isArray(s)&&s.length<=256),s.map(n=>{t(n&&typeof n.id=="string"&&n.id.length&&n.id.length<=128&&!e.has(n.id));let{id:i,recipe:r,fps:a,loop:o,quality:c,result:l}=n;return e.add(i),t(typeof r=="string"&&/^[a-f0-9]{16}$/.test(r)&&[5,10,15,24,30,60].includes(a)&&typeof o=="boolean"&&["auto","compressed","high","exact"].includes(c)&&typeof l=="string"&&/^[a-zA-Z0-9_.-]{1,200}$/.test(l)),{id:i,recipe:r,fps:a,loop:o,quality:c,result:l}})}function wr(s,e){let[t]=hs([e]);s.bakeRecords=s.bakeRecords.filter(n=>n.id!==t.id).slice(-255).concat(t),s.notifyChange()}var cu=new TextEncoder;function dn(s){let e=2166136261,t=5381;for(let n of s){let i=ArrayBuffer.isView(n)?new Uint8Array(n.buffer,n.byteOffset,n.byteLength):cu.encode(JSON.stringify(n));e^=i.length;for(let r=0;r<i.length;++r)e=Math.imul(e^i[r],16777619),t=Math.imul(t,33)^i[r]}return[e,t].map(n=>(n>>>0).toString(16).padStart(8,"0")).join("")}function vl(s){return dn([s.duration,...s.tracks.flatMap(e=>[e.name,e.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline?"cubic":e.getInterpolation(),e.times,e.values])])}function _l(s){let e=[s.indices,s.joints,s.weights,s.parents,s.fit.elements],t=n=>n.isInterleavedBufferAttribute?n.data.array:n.array;for(let n of s.parts){let i=n.mesh.geometry;e.push([n.nodeIndex,n.primitiveIndex,n.v],t(i.attributes.position));for(let r of n.morphs||[])e.push(t(r));n.skin?e.push(n.skin.bones.map(r=>r.name),n.skin.boneInverses.map(r=>r.elements)):e.push(n.restMatrix.elements)}return dn(e)}var No="176";var Ei=0,ih=1,Uo=2;var _o=1;var wo=100;var Mo=204,So=205;var Fo=0,Do=1,Bo=2,_s=3,Oo=4,zo=5,Go=6,Vo=7,sh=0;var Ao="attached",rh="detached",Ho=300;var Gn=1e3,Bn=1001,ws=1002,Ti=1003,jo=1004;var Wo=1005;var Bi=1006,Xo=1007;var Gs=1008;var qo=1009;var ua=1015;var Ko=1023;var ah=1028;var fa=2200,oh=2201,ch=2202,Vn=2300,Hn=2301,qr=2302,On=2400,zn=2401,Ms=2402,pa=2500,lh=2501,Yo=0,Vs=1,Oi=2;var hh=0;var Jo="",Ne="srgb",lt="srgb-linear",Eo="linear",Kr="srgb";var Dn=7680;var To=519;var Yr=35044;var xn=2e3,Jr=2001;var vn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,e);e.target=null}}},je=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],wl=1234567,xs=Math.PI/180,Ri=180/Math.PI;function At(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(je[s&255]+je[s>>8&255]+je[s>>16&255]+je[s>>24&255]+"-"+je[e&255]+je[e>>8&255]+"-"+je[e>>16&15|64]+je[e>>24&255]+"-"+je[t&63|128]+je[t>>8&255]+"-"+je[t>>16&255]+je[t>>24&255]+je[n&255]+je[n>>8&255]+je[n>>16&255]+je[n>>24&255]).toLowerCase()}function he(s,e,t){return Math.max(e,Math.min(t,s))}function Qo(s,e){return(s%e+e)%e}function lu(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function hu(s,e,t){return s!==e?(t-s)/(e-s):0}function vs(s,e,t){return(1-t)*s+t*e}function du(s,e,t,n){return vs(s,e,1-Math.exp(-t*n))}function uu(s,e=1){return e-Math.abs(Qo(s,e*2)-e)}function fu(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function pu(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function mu(s,e){return s+Math.floor(Math.random()*(e-s+1))}function gu(s,e){return s+Math.random()*(e-s)}function bu(s){return s*(.5-Math.random())}function yu(s){s!==void 0&&(wl=s);let e=wl+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function xu(s){return s*xs}function vu(s){return s*Ri}function _u(s){return(s&s-1)===0&&s!==0}function wu(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Mu(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Su(s,e,t,n,i){let r=Math.cos,a=Math.sin,o=r(t/2),c=a(t/2),l=r((e+n)/2),h=a((e+n)/2),d=r((e-n)/2),u=a((e-n)/2),p=r((n-e)/2),f=a((n-e)/2);switch(i){case"XYX":s.set(o*h,c*d,c*u,o*l);break;case"YZY":s.set(c*u,o*h,c*d,o*l);break;case"ZXZ":s.set(c*d,c*u,o*h,o*l);break;case"XZX":s.set(o*h,c*f,c*p,o*l);break;case"YXY":s.set(c*p,o*h,c*f,o*l);break;case"ZYZ":s.set(c*f,c*p,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function St(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function ge(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}var Zo={DEG2RAD:xs,RAD2DEG:Ri,generateUUID:At,clamp:he,euclideanModulo:Qo,mapLinear:lu,inverseLerp:hu,lerp:vs,damp:du,pingpong:uu,smoothstep:fu,smootherstep:pu,randInt:mu,randFloat:gu,randFloatSpread:bu,seededRandom:yu,degToRad:xu,radToDeg:vu,isPowerOfTwo:_u,ceilPowerOfTwo:wu,floorPowerOfTwo:Mu,setQuaternionFromProperEuler:Su,normalize:ge,denormalize:St},be=class s{constructor(e=0,t=0){s.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=he(this.x,e.x,t.x),this.y=he(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=he(this.x,e,t),this.y=he(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(he(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*i+e.x,this.y=r*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ce=class s{constructor(e,t,n,i,r,a,o,c,l){s.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,c,l)}set(e,t,n,i,r,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],p=n[5],f=n[8],g=i[0],b=i[3],m=i[6],y=i[1],v=i[4],x=i[7],_=i[2],S=i[5],E=i[8];return r[0]=a*g+o*y+c*_,r[3]=a*b+o*v+c*S,r[6]=a*m+o*x+c*E,r[1]=l*g+h*y+d*_,r[4]=l*b+h*v+d*S,r[7]=l*m+h*x+d*E,r[2]=u*g+p*y+f*_,r[5]=u*b+p*v+f*S,r[8]=u*m+p*x+f*E,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*r*h+n*o*c+i*r*l-i*a*c}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=h*a-o*l,u=o*c-h*r,p=l*r-a*c,f=t*d+n*u+i*p;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/f;return e[0]=d*g,e[1]=(i*l-h*n)*g,e[2]=(o*n-i*a)*g,e[3]=u*g,e[4]=(h*t-i*c)*g,e[5]=(i*r-o*t)*g,e[6]=p*g,e[7]=(n*c-l*t)*g,e[8]=(a*t-n*r)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-i*l,i*c,-i*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Ya.makeScale(e,t)),this}rotate(e){return this.premultiply(Ya.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ya.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ya=new ce;function dh(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function Qr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}var Ml=new ce().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Sl=new ce().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Au(){let s={enabled:!0,workingColorSpace:lt,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Kr&&(i.r=Yt(i.r),i.g=Yt(i.g),i.b=Yt(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Kr&&(i.r=Ai(i.r),i.g=Ai(i.g),i.b=Ai(i.b))),i},fromWorkingColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},toWorkingColorSpace:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Jo?Eo:this.spaces[i].transfer},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[lt]:{primaries:e,whitePoint:n,transfer:Eo,toXYZ:Ml,fromXYZ:Sl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ne},outputColorSpaceConfig:{drawingBufferColorSpace:Ne}},[Ne]:{primaries:e,whitePoint:n,transfer:Kr,toXYZ:Ml,fromXYZ:Sl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ne}}}),s}var Je=Au();function Yt(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ai(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var pi,Zr=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{pi===void 0&&(pi=Qr("canvas")),pi.width=e.width,pi.height=e.height;let i=pi.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=pi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Qr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Yt(r[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Yt(t[n]/255)*255):t[n]=Yt(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Eu=0,$r=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Eu++}),this.uuid=At(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(Ja(i[a].image)):r.push(Ja(i[a]))}else r=Ja(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function Ja(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Zr.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Tu=0,Et=class s extends vn{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,n=Bn,i=Bn,r=Bi,a=Gs,o=Ko,c=qo,l=s.DEFAULT_ANISOTROPY,h=Jo){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Tu++}),this.uuid=At(),this.name="",this.source=new $r(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new be(0,0),this.repeat=new be(1,1),this.center=new be(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ce,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isTextureArray=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isTextureArray=e.isTextureArray,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Ho)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Gn:e.x=e.x-Math.floor(e.x);break;case Bn:e.x=e.x<0?0:1;break;case ws:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Gn:e.y=e.y-Math.floor(e.y);break;case Bn:e.y=e.y<0?0:1;break;case ws:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Et.DEFAULT_IMAGE=null;Et.DEFAULT_MAPPING=Ho;Et.DEFAULT_ANISOTROPY=1;var Xe=class s{constructor(e=0,t=0,n=0,i=1){s.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r,c=e.elements,l=c[0],h=c[4],d=c[8],u=c[1],p=c[5],f=c[9],g=c[2],b=c[6],m=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-g)<.01&&Math.abs(f-b)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+g)<.1&&Math.abs(f+b)<.1&&Math.abs(l+p+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(l+1)/2,x=(p+1)/2,_=(m+1)/2,S=(h+u)/4,E=(d+g)/4,A=(f+b)/4;return v>x&&v>_?v<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(v),i=S/n,r=E/n):x>_?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=S/i,r=A/i):_<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(_),n=E/r,i=A/r),this.set(n,i,r,t),this}let y=Math.sqrt((b-f)*(b-f)+(d-g)*(d-g)+(u-h)*(u-h));return Math.abs(y)<.001&&(y=1),this.x=(b-f)/y,this.y=(d-g)/y,this.z=(u-h)/y,this.w=Math.acos((l+p+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=he(this.x,e.x,t.x),this.y=he(this.y,e.y,t.y),this.z=he(this.z,e.z,t.z),this.w=he(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=he(this.x,e,t),this.y=he(this.y,e,t),this.z=he(this.z,e,t),this.w=he(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var Ge=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,a,o){let c=n[i+0],l=n[i+1],h=n[i+2],d=n[i+3],u=r[a+0],p=r[a+1],f=r[a+2],g=r[a+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d;return}if(o===1){e[t+0]=u,e[t+1]=p,e[t+2]=f,e[t+3]=g;return}if(d!==g||c!==u||l!==p||h!==f){let b=1-o,m=c*u+l*p+h*f+d*g,y=m>=0?1:-1,v=1-m*m;if(v>Number.EPSILON){let _=Math.sqrt(v),S=Math.atan2(_,m*y);b=Math.sin(b*S)/_,o=Math.sin(o*S)/_}let x=o*y;if(c=c*b+u*x,l=l*b+p*x,h=h*b+f*x,d=d*b+g*x,b===1-o){let _=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=_,l*=_,h*=_,d*=_}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,i,r,a){let o=n[i],c=n[i+1],l=n[i+2],h=n[i+3],d=r[a],u=r[a+1],p=r[a+2],f=r[a+3];return e[t]=o*f+h*d+c*p-l*u,e[t+1]=c*f+h*u+l*d-o*p,e[t+2]=l*f+h*p+o*u-c*d,e[t+3]=h*f-o*d-c*u-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(i/2),d=o(r/2),u=c(n/2),p=c(i/2),f=c(r/2);switch(a){case"XYZ":this._x=u*h*d+l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d-u*p*f;break;case"YXZ":this._x=u*h*d+l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d+u*p*f;break;case"ZXY":this._x=u*h*d-l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d-u*p*f;break;case"ZYX":this._x=u*h*d-l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d+u*p*f;break;case"YZX":this._x=u*h*d+l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d-u*p*f;break;case"XZY":this._x=u*h*d-l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d+u*p*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-c)*p,this._y=(r-l)*p,this._z=(a-i)*p}else if(n>o&&n>d){let p=2*Math.sqrt(1+n-o-d);this._w=(h-c)/p,this._x=.25*p,this._y=(i+a)/p,this._z=(r+l)/p}else if(o>d){let p=2*Math.sqrt(1+o-n-d);this._w=(r-l)/p,this._x=(i+a)/p,this._y=.25*p,this._z=(c+h)/p}else{let p=2*Math.sqrt(1+d-n-o);this._w=(a-i)/p,this._x=(r+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(he(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+i*l-r*c,this._y=i*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-i*o,this._w=a*h-n*o-i*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+i*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;let c=1-o*o;if(c<=Number.EPSILON){let p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*i+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,o),d=Math.sin((1-t)*h)/l,u=Math.sin(t*h)/l;return this._w=a*d+this._w*u,this._x=n*d+this._x*u,this._y=i*d+this._y*u,this._z=r*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class s{constructor(e=0,t=0,n=0){s.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Al.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Al.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*i-o*n),h=2*(o*t-r*i),d=2*(r*n-a*t);return this.x=t+c*l+a*d-o*h,this.y=n+c*h+o*l-r*d,this.z=i+c*d+r*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=he(this.x,e.x,t.x),this.y=he(this.y,e.y,t.y),this.z=he(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=he(this.x,e,t),this.y=he(this.y,e,t),this.z=he(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=i*c-r*o,this.y=r*a-n*c,this.z=n*o-i*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Qa.copy(this).projectOnVector(e),this.sub(Qa)}reflect(e){return this.sub(Qa.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(he(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Qa=new N,Al=new Ge,ht=class{constructor(e=new N(1/0,1/0,1/0),t=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(_t.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(_t.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=_t.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,_t):_t.fromBufferAttribute(r,a),_t.applyMatrix4(e.matrixWorld),this.expandByPoint(_t);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Mr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Mr.copy(n.boundingBox)),Mr.applyMatrix4(e.matrixWorld),this.union(Mr)}let i=e.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,_t),_t.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ds),Sr.subVectors(this.max,ds),mi.subVectors(e.a,ds),gi.subVectors(e.b,ds),bi.subVectors(e.c,ds),un.subVectors(gi,mi),fn.subVectors(bi,gi),Ln.subVectors(mi,bi);let t=[0,-un.z,un.y,0,-fn.z,fn.y,0,-Ln.z,Ln.y,un.z,0,-un.x,fn.z,0,-fn.x,Ln.z,0,-Ln.x,-un.y,un.x,0,-fn.y,fn.x,0,-Ln.y,Ln.x,0];return!Za(t,mi,gi,bi,Sr)||(t=[1,0,0,0,1,0,0,0,1],!Za(t,mi,gi,bi,Sr))?!1:(Ar.crossVectors(un,fn),t=[Ar.x,Ar.y,Ar.z],Za(t,mi,gi,bi,Sr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,_t).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(_t).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Gt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Gt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Gt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Gt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Gt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Gt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Gt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Gt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Gt),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Gt=[new N,new N,new N,new N,new N,new N,new N,new N],_t=new N,Mr=new ht,mi=new N,gi=new N,bi=new N,un=new N,fn=new N,Ln=new N,ds=new N,Sr=new N,Ar=new N,Nn=new N;function Za(s,e,t,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Nn.fromArray(s,r);let o=i.x*Math.abs(Nn.x)+i.y*Math.abs(Nn.y)+i.z*Math.abs(Nn.z),c=e.dot(Nn),l=t.dot(Nn),h=n.dot(Nn);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var Ru=new ht,us=new N,$a=new N,tt=class{constructor(e=new N,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Ru.setFromPoints(e).getCenter(n);let i=0;for(let r=0,a=e.length;r<a;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;us.subVectors(e,this.center);let t=us.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(us,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):($a.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(us.copy(e.center).add($a)),this.expandByPoint(us.copy(e.center).sub($a))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Vt=new N,eo=new N,Er=new N,pn=new N,to=new N,Tr=new N,no=new N,jn=class{constructor(e=new N,t=new N(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Vt)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Vt.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Vt.copy(this.origin).addScaledVector(this.direction,t),Vt.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){eo.copy(e).add(t).multiplyScalar(.5),Er.copy(t).sub(e).normalize(),pn.copy(this.origin).sub(eo);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Er),o=pn.dot(this.direction),c=-pn.dot(Er),l=pn.lengthSq(),h=Math.abs(1-a*a),d,u,p,f;if(h>0)if(d=a*c-o,u=a*o-c,f=r*h,d>=0)if(u>=-f)if(u<=f){let g=1/h;d*=g,u*=g,p=d*(d+a*u+2*o)+u*(a*d+u+2*c)+l}else u=r,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*c)+l;else u=-r,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*c)+l;else u<=-f?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-c),r),p=-d*d+u*(u+2*c)+l):u<=f?(d=0,u=Math.min(Math.max(-r,-c),r),p=u*(u+2*c)+l):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-c),r),p=-d*d+u*(u+2*c)+l);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(eo).addScaledVector(Er,u),p}intersectSphere(e,t){Vt.subVectors(e.center,this.origin);let n=Vt.dot(this.direction),i=Vt.dot(Vt)-n*n,r=e.radius*e.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(e.min.x-u.x)*l,i=(e.max.x-u.x)*l):(n=(e.max.x-u.x)*l,i=(e.min.x-u.x)*l),h>=0?(r=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),d>=0?(o=(e.min.z-u.z)*d,c=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,c=(e.min.z-u.z)*d),n>c||o>i)||((o>n||n!==n)&&(n=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Vt)!==null}intersectTriangle(e,t,n,i,r){to.subVectors(t,e),Tr.subVectors(n,e),no.crossVectors(to,Tr);let a=this.direction.dot(no),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;pn.subVectors(this.origin,e);let c=o*this.direction.dot(Tr.crossVectors(pn,Tr));if(c<0)return null;let l=o*this.direction.dot(to.cross(pn));if(l<0||c+l>a)return null;let h=-o*pn.dot(no);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},re=class s{constructor(e,t,n,i,r,a,o,c,l,h,d,u,p,f,g,b){s.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,c,l,h,d,u,p,f,g,b)}set(e,t,n,i,r,a,o,c,l,h,d,u,p,f,g,b){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=i,m[1]=r,m[5]=a,m[9]=o,m[13]=c,m[2]=l,m[6]=h,m[10]=d,m[14]=u,m[3]=p,m[7]=f,m[11]=g,m[15]=b,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/yi.setFromMatrixColumn(e,0).length(),r=1/yi.setFromMatrixColumn(e,1).length(),a=1/yi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let u=a*h,p=a*d,f=o*h,g=o*d;t[0]=c*h,t[4]=-c*d,t[8]=l,t[1]=p+f*l,t[5]=u-g*l,t[9]=-o*c,t[2]=g-u*l,t[6]=f+p*l,t[10]=a*c}else if(e.order==="YXZ"){let u=c*h,p=c*d,f=l*h,g=l*d;t[0]=u+g*o,t[4]=f*o-p,t[8]=a*l,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=p*o-f,t[6]=g+u*o,t[10]=a*c}else if(e.order==="ZXY"){let u=c*h,p=c*d,f=l*h,g=l*d;t[0]=u-g*o,t[4]=-a*d,t[8]=f+p*o,t[1]=p+f*o,t[5]=a*h,t[9]=g-u*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let u=a*h,p=a*d,f=o*h,g=o*d;t[0]=c*h,t[4]=f*l-p,t[8]=u*l+g,t[1]=c*d,t[5]=g*l+u,t[9]=p*l-f,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let u=a*c,p=a*l,f=o*c,g=o*l;t[0]=c*h,t[4]=g-u*d,t[8]=f*d+p,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=p*d+f,t[10]=u-g*d}else if(e.order==="XZY"){let u=a*c,p=a*l,f=o*c,g=o*l;t[0]=c*h,t[4]=-d,t[8]=l*h,t[1]=u*d+g,t[5]=a*h,t[9]=p*d-f,t[2]=f*d-p,t[6]=o*h,t[10]=g*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Cu,e,Iu)}lookAt(e,t,n){let i=this.elements;return ot.subVectors(e,t),ot.lengthSq()===0&&(ot.z=1),ot.normalize(),mn.crossVectors(n,ot),mn.lengthSq()===0&&(Math.abs(n.z)===1?ot.x+=1e-4:ot.z+=1e-4,ot.normalize(),mn.crossVectors(n,ot)),mn.normalize(),Rr.crossVectors(ot,mn),i[0]=mn.x,i[4]=Rr.x,i[8]=ot.x,i[1]=mn.y,i[5]=Rr.y,i[9]=ot.y,i[2]=mn.z,i[6]=Rr.z,i[10]=ot.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],p=n[13],f=n[2],g=n[6],b=n[10],m=n[14],y=n[3],v=n[7],x=n[11],_=n[15],S=i[0],E=i[4],A=i[8],w=i[12],M=i[1],T=i[5],R=i[9],k=i[13],I=i[2],P=i[6],B=i[10],F=i[14],X=i[3],q=i[7],G=i[11],K=i[15];return r[0]=a*S+o*M+c*I+l*X,r[4]=a*E+o*T+c*P+l*q,r[8]=a*A+o*R+c*B+l*G,r[12]=a*w+o*k+c*F+l*K,r[1]=h*S+d*M+u*I+p*X,r[5]=h*E+d*T+u*P+p*q,r[9]=h*A+d*R+u*B+p*G,r[13]=h*w+d*k+u*F+p*K,r[2]=f*S+g*M+b*I+m*X,r[6]=f*E+g*T+b*P+m*q,r[10]=f*A+g*R+b*B+m*G,r[14]=f*w+g*k+b*F+m*K,r[3]=y*S+v*M+x*I+_*X,r[7]=y*E+v*T+x*P+_*q,r[11]=y*A+v*R+x*B+_*G,r[15]=y*w+v*k+x*F+_*K,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],d=e[6],u=e[10],p=e[14],f=e[3],g=e[7],b=e[11],m=e[15];return f*(+r*c*d-i*l*d-r*o*u+n*l*u+i*o*p-n*c*p)+g*(+t*c*p-t*l*u+r*a*u-i*a*p+i*l*h-r*c*h)+b*(+t*l*d-t*o*p-r*a*d+n*a*p+r*o*h-n*l*h)+m*(-i*o*h-t*c*d+t*o*u+i*a*d-n*a*u+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=e[9],u=e[10],p=e[11],f=e[12],g=e[13],b=e[14],m=e[15],y=d*b*l-g*u*l+g*c*p-o*b*p-d*c*m+o*u*m,v=f*u*l-h*b*l-f*c*p+a*b*p+h*c*m-a*u*m,x=h*g*l-f*d*l+f*o*p-a*g*p-h*o*m+a*d*m,_=f*d*c-h*g*c-f*o*u+a*g*u+h*o*b-a*d*b,S=t*y+n*v+i*x+r*_;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/S;return e[0]=y*E,e[1]=(g*u*r-d*b*r-g*i*p+n*b*p+d*i*m-n*u*m)*E,e[2]=(o*b*r-g*c*r+g*i*l-n*b*l-o*i*m+n*c*m)*E,e[3]=(d*c*r-o*u*r-d*i*l+n*u*l+o*i*p-n*c*p)*E,e[4]=v*E,e[5]=(h*b*r-f*u*r+f*i*p-t*b*p-h*i*m+t*u*m)*E,e[6]=(f*c*r-a*b*r-f*i*l+t*b*l+a*i*m-t*c*m)*E,e[7]=(a*u*r-h*c*r+h*i*l-t*u*l-a*i*p+t*c*p)*E,e[8]=x*E,e[9]=(f*d*r-h*g*r-f*n*p+t*g*p+h*n*m-t*d*m)*E,e[10]=(a*g*r-f*o*r+f*n*l-t*g*l-a*n*m+t*o*m)*E,e[11]=(h*o*r-a*d*r-h*n*l+t*d*l+a*n*p-t*o*p)*E,e[12]=_*E,e[13]=(h*g*i-f*d*i+f*n*u-t*g*u-h*n*b+t*d*b)*E,e[14]=(f*o*i-a*g*i-f*n*c+t*g*c+a*n*b-t*o*b)*E,e[15]=(a*d*i-h*o*i+h*n*c-t*d*c-a*n*u+t*o*u)*E,this}scale(e){let t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-i*c,l*c+i*o,0,l*o+i*c,h*o+n,h*c-i*a,0,l*c-i*o,h*c+i*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,a){return this.set(1,n,r,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,h=a+a,d=o+o,u=r*l,p=r*h,f=r*d,g=a*h,b=a*d,m=o*d,y=c*l,v=c*h,x=c*d,_=n.x,S=n.y,E=n.z;return i[0]=(1-(g+m))*_,i[1]=(p+x)*_,i[2]=(f-v)*_,i[3]=0,i[4]=(p-x)*S,i[5]=(1-(u+m))*S,i[6]=(b+y)*S,i[7]=0,i[8]=(f+v)*E,i[9]=(b-y)*E,i[10]=(1-(u+g))*E,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,r=yi.set(i[0],i[1],i[2]).length(),a=yi.set(i[4],i[5],i[6]).length(),o=yi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),e.x=i[12],e.y=i[13],e.z=i[14],wt.copy(this);let l=1/r,h=1/a,d=1/o;return wt.elements[0]*=l,wt.elements[1]*=l,wt.elements[2]*=l,wt.elements[4]*=h,wt.elements[5]*=h,wt.elements[6]*=h,wt.elements[8]*=d,wt.elements[9]*=d,wt.elements[10]*=d,t.setFromRotationMatrix(wt),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,i,r,a,o=xn){let c=this.elements,l=2*r/(t-e),h=2*r/(n-i),d=(t+e)/(t-e),u=(n+i)/(n-i),p,f;if(o===xn)p=-(a+r)/(a-r),f=-2*a*r/(a-r);else if(o===Jr)p=-a/(a-r),f=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=f,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,r,a,o=xn){let c=this.elements,l=1/(t-e),h=1/(n-i),d=1/(a-r),u=(t+e)*l,p=(n+i)*h,f,g;if(o===xn)f=(a+r)*d,g=-2*d;else if(o===Jr)f=r*d,g=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=g,c[14]=-f,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},yi=new N,wt=new re,Cu=new N(0,0,0),Iu=new N(1,1,1),mn=new N,Rr=new N,ot=new N,El=new re,Tl=new Ge,Wn=class s{constructor(e=0,t=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,r=i[0],a=i[4],o=i[8],c=i[1],l=i[5],h=i[9],d=i[2],u=i[6],p=i[10];switch(t){case"XYZ":this._y=Math.asin(he(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-he(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(he(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-he(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(he(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-he(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return El.makeRotationFromQuaternion(e),this.setFromRotationMatrix(El,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Tl.setFromEuler(this),this.setFromQuaternion(Tl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Wn.DEFAULT_ORDER="XYZ";var ea=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},ku=0,Rl=new N,xi=new Ge,Ht=new re,Cr=new N,fs=new N,Pu=new N,Lu=new Ge,Cl=new N(1,0,0),Il=new N(0,1,0),kl=new N(0,0,1),Pl={type:"added"},Nu={type:"removed"},vi={type:"childadded",child:null},io={type:"childremoved",child:null},ke=class s extends vn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ku++}),this.uuid=At(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new N,t=new Wn,n=new Ge,i=new N(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new re},normalMatrix:{value:new ce}}),this.matrix=new re,this.matrixWorld=new re,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ea,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return xi.setFromAxisAngle(e,t),this.quaternion.multiply(xi),this}rotateOnWorldAxis(e,t){return xi.setFromAxisAngle(e,t),this.quaternion.premultiply(xi),this}rotateX(e){return this.rotateOnAxis(Cl,e)}rotateY(e){return this.rotateOnAxis(Il,e)}rotateZ(e){return this.rotateOnAxis(kl,e)}translateOnAxis(e,t){return Rl.copy(e).applyQuaternion(this.quaternion),this.position.add(Rl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Cl,e)}translateY(e){return this.translateOnAxis(Il,e)}translateZ(e){return this.translateOnAxis(kl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ht.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Cr.copy(e):Cr.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),fs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ht.lookAt(fs,Cr,this.up):Ht.lookAt(Cr,fs,this.up),this.quaternion.setFromRotationMatrix(Ht),i&&(Ht.extractRotation(i.matrixWorld),xi.setFromRotationMatrix(Ht),this.quaternion.premultiply(xi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Pl),vi.child=e,this.dispatchEvent(vi),vi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Nu),io.child=e,this.dispatchEvent(io),io.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ht.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ht.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ht),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Pl),vi.child=e,this.dispatchEvent(vi),vi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fs,e,Pu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fs,Lu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?{min:o.boundingBox.min.toArray(),max:o.boundingBox.max.toArray()}:void 0,boundingSphere:o.boundingSphere?{radius:o.boundingSphere.radius,center:o.boundingSphere.center.toArray()}:void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:this.boundingSphere.center.toArray(),radius:this.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:this.boundingBox.min.toArray(),max:this.boundingBox.max.toArray()}));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let d=c[l];r(e.shapes,d)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));i.material=o}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];i.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),p=a(e.animations),f=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),f.length>0&&(n.nodes=f)}return n.object=i,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};ke.DEFAULT_UP=new N(0,1,0);ke.DEFAULT_MATRIX_AUTO_UPDATE=!0;ke.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Mt=new N,jt=new N,so=new N,Wt=new N,_i=new N,wi=new N,Ll=new N,ro=new N,ao=new N,oo=new N,co=new Xe,lo=new Xe,ho=new Xe,yn=class s{constructor(e=new N,t=new N,n=new N){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Mt.subVectors(e,t),i.cross(Mt);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){Mt.subVectors(i,t),jt.subVectors(n,t),so.subVectors(e,t);let a=Mt.dot(Mt),o=Mt.dot(jt),c=Mt.dot(so),l=jt.dot(jt),h=jt.dot(so),d=a*l-o*o;if(d===0)return r.set(0,0,0),null;let u=1/d,p=(l*c-o*h)*u,f=(a*h-o*c)*u;return r.set(1-p-f,f,p)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Wt)===null?!1:Wt.x>=0&&Wt.y>=0&&Wt.x+Wt.y<=1}static getInterpolation(e,t,n,i,r,a,o,c){return this.getBarycoord(e,t,n,i,Wt)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Wt.x),c.addScaledVector(a,Wt.y),c.addScaledVector(o,Wt.z),c)}static getInterpolatedAttribute(e,t,n,i,r,a){return co.setScalar(0),lo.setScalar(0),ho.setScalar(0),co.fromBufferAttribute(e,t),lo.fromBufferAttribute(e,n),ho.fromBufferAttribute(e,i),a.setScalar(0),a.addScaledVector(co,r.x),a.addScaledVector(lo,r.y),a.addScaledVector(ho,r.z),a}static isFrontFacing(e,t,n,i){return Mt.subVectors(n,t),jt.subVectors(e,t),Mt.cross(jt).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Mt.subVectors(this.c,this.b),jt.subVectors(this.a,this.b),Mt.cross(jt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return s.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,r=this.c,a,o;_i.subVectors(i,n),wi.subVectors(r,n),ro.subVectors(e,n);let c=_i.dot(ro),l=wi.dot(ro);if(c<=0&&l<=0)return t.copy(n);ao.subVectors(e,i);let h=_i.dot(ao),d=wi.dot(ao);if(h>=0&&d<=h)return t.copy(i);let u=c*d-h*l;if(u<=0&&c>=0&&h<=0)return a=c/(c-h),t.copy(n).addScaledVector(_i,a);oo.subVectors(e,r);let p=_i.dot(oo),f=wi.dot(oo);if(f>=0&&p<=f)return t.copy(r);let g=p*l-c*f;if(g<=0&&l>=0&&f<=0)return o=l/(l-f),t.copy(n).addScaledVector(wi,o);let b=h*f-p*d;if(b<=0&&d-h>=0&&p-f>=0)return Ll.subVectors(r,i),o=(d-h)/(d-h+(p-f)),t.copy(i).addScaledVector(Ll,o);let m=1/(b+g+u);return a=g*m,o=u*m,t.copy(n).addScaledVector(_i,a).addScaledVector(wi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},uh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},gn={h:0,s:0,l:0},Ir={h:0,s:0,l:0};function uo(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var le=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ne){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Je.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=Je.workingColorSpace){return this.r=e,this.g=t,this.b=n,Je.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=Je.workingColorSpace){if(e=Qo(e,1),t=he(t,0,1),n=he(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=uo(a,r,e+1/3),this.g=uo(a,r,e),this.b=uo(a,r,e-1/3)}return Je.toWorkingColorSpace(this,i),this}setStyle(e,t=Ne){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ne){let n=uh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Yt(e.r),this.g=Yt(e.g),this.b=Yt(e.b),this}copyLinearToSRGB(e){return this.r=Ai(e.r),this.g=Ai(e.g),this.b=Ai(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ne){return Je.fromWorkingColorSpace(We.copy(this),e),Math.round(he(We.r*255,0,255))*65536+Math.round(he(We.g*255,0,255))*256+Math.round(he(We.b*255,0,255))}getHexString(e=Ne){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Je.workingColorSpace){Je.fromWorkingColorSpace(We.copy(this),t);let n=We.r,i=We.g,r=We.b,a=Math.max(n,i,r),o=Math.min(n,i,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let d=a-o;switch(l=h<=.5?d/(a+o):d/(2-a-o),a){case n:c=(i-r)/d+(i<r?6:0);break;case i:c=(r-n)/d+2;break;case r:c=(n-i)/d+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=Je.workingColorSpace){return Je.fromWorkingColorSpace(We.copy(this),t),e.r=We.r,e.g=We.g,e.b=We.b,e}getStyle(e=Ne){Je.fromWorkingColorSpace(We.copy(this),e);let t=We.r,n=We.g,i=We.b;return e!==Ne?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(gn),this.setHSL(gn.h+e,gn.s+t,gn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(gn),e.getHSL(Ir);let n=vs(gn.h,Ir.h,t),i=vs(gn.s,Ir.s,t),r=vs(gn.l,Ir.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},We=new le;le.NAMES=uh;var Uu=0,Tt=class extends vn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Uu++}),this.uuid=At(),this.name="",this.type="Material",this.blending=_o,this.side=Ei,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Mo,this.blendDst=So,this.blendEquation=wo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new le(0,0,0),this.blendAlpha=0,this.depthFunc=_s,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=To,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Dn,this.stencilZFail=Dn,this.stencilZPass=Dn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==_o&&(n.blending=this.blending),this.side!==Ei&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Mo&&(n.blendSrc=this.blendSrc),this.blendDst!==So&&(n.blendDst=this.blendDst),this.blendEquation!==wo&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==_s&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==To&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Dn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Dn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Dn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=i(e.textures),a=i(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Lt=class extends Tt{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new le(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wn,this.combine=sh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Le=new N,kr=new be,Fu=0,qe=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Fu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Yr,this.updateRanges=[],this.gpuType=ua,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)kr.fromBufferAttribute(this,t),kr.applyMatrix3(e),this.setXY(t,kr.x,kr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Le.fromBufferAttribute(this,t),Le.applyMatrix3(e),this.setXYZ(t,Le.x,Le.y,Le.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Le.fromBufferAttribute(this,t),Le.applyMatrix4(e),this.setXYZ(t,Le.x,Le.y,Le.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Le.fromBufferAttribute(this,t),Le.applyNormalMatrix(e),this.setXYZ(t,Le.x,Le.y,Le.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Le.fromBufferAttribute(this,t),Le.transformDirection(e),this.setXYZ(t,Le.x,Le.y,Le.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=St(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ge(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=St(t,this.array)),t}setX(e,t){return this.normalized&&(t=ge(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=St(t,this.array)),t}setY(e,t){return this.normalized&&(t=ge(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=St(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ge(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=St(t,this.array)),t}setW(e,t){return this.normalized&&(t=ge(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=ge(t,this.array),n=ge(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=ge(t,this.array),n=ge(n,this.array),i=ge(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=ge(t,this.array),n=ge(n,this.array),i=ge(i,this.array),r=ge(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Yr&&(e.usage=this.usage),e}};var ta=class extends qe{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var na=class extends qe{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Xn=class extends qe{constructor(e,t,n){super(new Float32Array(e),t,n)}},Du=0,pt=new re,fo=new ke,Mi=new N,ct=new ht,ps=new ht,Oe=new N,Jt=class s extends vn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Du++}),this.uuid=At(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(dh(e)?na:ta)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ce().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return pt.makeRotationFromQuaternion(e),this.applyMatrix4(pt),this}rotateX(e){return pt.makeRotationX(e),this.applyMatrix4(pt),this}rotateY(e){return pt.makeRotationY(e),this.applyMatrix4(pt),this}rotateZ(e){return pt.makeRotationZ(e),this.applyMatrix4(pt),this}translate(e,t,n){return pt.makeTranslation(e,t,n),this.applyMatrix4(pt),this}scale(e,t,n){return pt.makeScale(e,t,n),this.applyMatrix4(pt),this}lookAt(e){return fo.lookAt(e),fo.updateMatrix(),this.applyMatrix4(fo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Mi).negate(),this.translate(Mi.x,Mi.y,Mi.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,r=e.length;i<r;i++){let a=e[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Xn(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ht);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let r=t[n];ct.setFromBufferAttribute(r),this.morphTargetsRelative?(Oe.addVectors(this.boundingBox.min,ct.min),this.boundingBox.expandByPoint(Oe),Oe.addVectors(this.boundingBox.max,ct.max),this.boundingBox.expandByPoint(Oe)):(this.boundingBox.expandByPoint(ct.min),this.boundingBox.expandByPoint(ct.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new tt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(e){let n=this.boundingSphere.center;if(ct.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];ps.setFromBufferAttribute(o),this.morphTargetsRelative?(Oe.addVectors(ct.min,ps.min),ct.expandByPoint(Oe),Oe.addVectors(ct.max,ps.max),ct.expandByPoint(Oe)):(ct.expandByPoint(ps.min),ct.expandByPoint(ps.max))}ct.getCenter(n);let i=0;for(let r=0,a=e.count;r<a;r++)Oe.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(Oe));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Oe.fromBufferAttribute(o,l),c&&(Mi.fromBufferAttribute(e,l),Oe.add(Mi)),i=Math.max(i,n.distanceToSquared(Oe))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new qe(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let A=0;A<n.count;A++)o[A]=new N,c[A]=new N;let l=new N,h=new N,d=new N,u=new be,p=new be,f=new be,g=new N,b=new N;function m(A,w,M){l.fromBufferAttribute(n,A),h.fromBufferAttribute(n,w),d.fromBufferAttribute(n,M),u.fromBufferAttribute(r,A),p.fromBufferAttribute(r,w),f.fromBufferAttribute(r,M),h.sub(l),d.sub(l),p.sub(u),f.sub(u);let T=1/(p.x*f.y-f.x*p.y);isFinite(T)&&(g.copy(h).multiplyScalar(f.y).addScaledVector(d,-p.y).multiplyScalar(T),b.copy(d).multiplyScalar(p.x).addScaledVector(h,-f.x).multiplyScalar(T),o[A].add(g),o[w].add(g),o[M].add(g),c[A].add(b),c[w].add(b),c[M].add(b))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let A=0,w=y.length;A<w;++A){let M=y[A],T=M.start,R=M.count;for(let k=T,I=T+R;k<I;k+=3)m(e.getX(k+0),e.getX(k+1),e.getX(k+2))}let v=new N,x=new N,_=new N,S=new N;function E(A){_.fromBufferAttribute(i,A),S.copy(_);let w=o[A];v.copy(w),v.sub(_.multiplyScalar(_.dot(w))).normalize(),x.crossVectors(S,w);let T=x.dot(c[A])<0?-1:1;a.setXYZW(A,v.x,v.y,v.z,T)}for(let A=0,w=y.length;A<w;++A){let M=y[A],T=M.start,R=M.count;for(let k=T,I=T+R;k<I;k+=3)E(e.getX(k+0)),E(e.getX(k+1)),E(e.getX(k+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new qe(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);let i=new N,r=new N,a=new N,o=new N,c=new N,l=new N,h=new N,d=new N;if(e)for(let u=0,p=e.count;u<p;u+=3){let f=e.getX(u+0),g=e.getX(u+1),b=e.getX(u+2);i.fromBufferAttribute(t,f),r.fromBufferAttribute(t,g),a.fromBufferAttribute(t,b),h.subVectors(a,r),d.subVectors(i,r),h.cross(d),o.fromBufferAttribute(n,f),c.fromBufferAttribute(n,g),l.fromBufferAttribute(n,b),o.add(h),c.add(h),l.add(h),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(g,c.x,c.y,c.z),n.setXYZ(b,l.x,l.y,l.z)}else for(let u=0,p=t.count;u<p;u+=3)i.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,r),d.subVectors(i,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Oe.fromBufferAttribute(e,t),Oe.normalize(),e.setXYZ(t,Oe.x,Oe.y,Oe.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,d=o.normalized,u=new l.constructor(c.length*h),p=0,f=0;for(let g=0,b=c.length;g<b;g++){o.isInterleavedBufferAttribute?p=c[g]*o.data.stride+o.offset:p=c[g]*h;for(let m=0;m<h;m++)u[f++]=l[p++]}return new qe(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,n=this.index.array,i=this.attributes;for(let o in i){let c=i[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,d=l.length;h<d;h++){let u=l[h],p=e(u,n);c.push(p)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let i={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){let p=l[d];h.push(p.toJSON(e.data))}h.length>0&&(i[c]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let l in i){let h=i[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],d=r[l];for(let u=0,p=d.length;u<p;u++)h.push(d[u].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let d=a[l];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Nl=new re,Un=new jn,Pr=new tt,Ul=new N,Lr=new N,Nr=new N,Ur=new N,po=new N,Fr=new N,Fl=new N,Dr=new N,_n=class extends ke{constructor(e=new Jt,t=new Lt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let o=this.morphTargetInfluences;if(r&&o){Fr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],d=r[c];h!==0&&(po.fromBufferAttribute(d,e),a?Fr.addScaledVector(po,h):Fr.addScaledVector(po.sub(t),h))}t.add(Fr)}return t}raycast(e,t){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Pr.copy(n.boundingSphere),Pr.applyMatrix4(r),Un.copy(e.ray).recast(e.near),!(Pr.containsPoint(Un.origin)===!1&&(Un.intersectSphere(Pr,Ul)===null||Un.origin.distanceToSquared(Ul)>(e.far-e.near)**2))&&(Nl.copy(r).invert(),Un.copy(e.ray).applyMatrix4(Nl),!(n.boundingBox!==null&&Un.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Un)))}_computeIntersections(e,t,n){let i,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let f=0,g=u.length;f<g;f++){let b=u[f],m=a[b.materialIndex],y=Math.max(b.start,p.start),v=Math.min(o.count,Math.min(b.start+b.count,p.start+p.count));for(let x=y,_=v;x<_;x+=3){let S=o.getX(x),E=o.getX(x+1),A=o.getX(x+2);i=Br(this,m,e,n,l,h,d,S,E,A),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=b.materialIndex,t.push(i))}}else{let f=Math.max(0,p.start),g=Math.min(o.count,p.start+p.count);for(let b=f,m=g;b<m;b+=3){let y=o.getX(b),v=o.getX(b+1),x=o.getX(b+2);i=Br(this,a,e,n,l,h,d,y,v,x),i&&(i.faceIndex=Math.floor(b/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(a))for(let f=0,g=u.length;f<g;f++){let b=u[f],m=a[b.materialIndex],y=Math.max(b.start,p.start),v=Math.min(c.count,Math.min(b.start+b.count,p.start+p.count));for(let x=y,_=v;x<_;x+=3){let S=x,E=x+1,A=x+2;i=Br(this,m,e,n,l,h,d,S,E,A),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=b.materialIndex,t.push(i))}}else{let f=Math.max(0,p.start),g=Math.min(c.count,p.start+p.count);for(let b=f,m=g;b<m;b+=3){let y=b,v=b+1,x=b+2;i=Br(this,a,e,n,l,h,d,y,v,x),i&&(i.faceIndex=Math.floor(b/3),t.push(i))}}}};function Bu(s,e,t,n,i,r,a,o){let c;if(e.side===ih?c=n.intersectTriangle(a,r,i,!0,o):c=n.intersectTriangle(i,r,a,e.side===Ei,o),c===null)return null;Dr.copy(o),Dr.applyMatrix4(s.matrixWorld);let l=t.ray.origin.distanceTo(Dr);return l<t.near||l>t.far?null:{distance:l,point:Dr.clone(),object:s}}function Br(s,e,t,n,i,r,a,o,c,l){s.getVertexPosition(o,Lr),s.getVertexPosition(c,Nr),s.getVertexPosition(l,Ur);let h=Bu(s,e,t,n,Lr,Nr,Ur,Fl);if(h){let d=new N;yn.getBarycoord(Fl,Lr,Nr,Ur,d),i&&(h.uv=yn.getInterpolatedAttribute(i,o,c,l,d,new be)),r&&(h.uv1=yn.getInterpolatedAttribute(r,o,c,l,d,new be)),a&&(h.normal=yn.getInterpolatedAttribute(a,o,c,l,d,new N),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:c,c:l,normal:new N,materialIndex:0};yn.getNormal(Lr,Nr,Ur,u.normal),h.face=u,h.barycoord=d}return h}function fh(s){let e={};for(let t in s){e[t]={};for(let n in s[t]){let i=s[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Qe(s){let e={};for(let t=0;t<s.length;t++){let n=fh(s[t]);for(let i in n)e[i]=n[i]}return e}var Ss=class extends ke{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new re,this.projectionMatrix=new re,this.projectionMatrixInverse=new re,this.coordinateSystem=xn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},bn=new N,Dl=new be,Bl=new be,qn=class extends Ss{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ri*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(xs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ri*2*Math.atan(Math.tan(xs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){bn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(bn.x,bn.y).multiplyScalar(-e/bn.z),bn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(bn.x,bn.y).multiplyScalar(-e/bn.z)}getViewSize(e,t){return this.getViewBounds(e,Dl,Bl),t.subVectors(Bl,Dl)}setViewOffset(e,t,n,i,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(xs*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*i/c,t-=a.offsetY*n/l,i*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Kn=class extends ke{constructor(){super(),this.isGroup=!0,this.type="Group"}};var Ci=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Yr,this.updateRanges=[],this.version=0,this.uuid=At()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=At()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=At()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Ye=new N,Ii=class s{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Ye.fromBufferAttribute(this,t),Ye.applyMatrix4(e),this.setXYZ(t,Ye.x,Ye.y,Ye.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ye.fromBufferAttribute(this,t),Ye.applyNormalMatrix(e),this.setXYZ(t,Ye.x,Ye.y,Ye.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ye.fromBufferAttribute(this,t),Ye.transformDirection(e),this.setXYZ(t,Ye.x,Ye.y,Ye.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=St(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ge(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=ge(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=ge(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=ge(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=ge(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=St(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=St(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=St(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=St(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=ge(t,this.array),n=ge(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=ge(t,this.array),n=ge(n,this.array),i=ge(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=ge(t,this.array),n=ge(n,this.array),i=ge(i,this.array),r=ge(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new qe(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var Ol=new N,zl=new Xe,Gl=new Xe,Ou=new N,Vl=new re,Or=new N,mo=new tt,Hl=new re,go=new jn,As=class extends _n{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Ao,this.bindMatrix=new re,this.bindMatrixInverse=new re,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new ht),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Or),this.boundingBox.expandByPoint(Or)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new tt),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Or),this.boundingSphere.expandByPoint(Or)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),mo.copy(this.boundingSphere),mo.applyMatrix4(i),e.ray.intersectsSphere(mo)!==!1&&(Hl.copy(i).invert(),go.copy(e.ray).applyMatrix4(Hl),!(this.boundingBox!==null&&go.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,go)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Xe,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Ao?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===rh?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;zl.fromBufferAttribute(i.attributes.skinIndex,e),Gl.fromBufferAttribute(i.attributes.skinWeight,e),Ol.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let a=Gl.getComponent(r);if(a!==0){let o=zl.getComponent(r);Vl.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(Ou.copy(Ol).applyMatrix4(Vl),a)}}return t.applyMatrix4(this.bindMatrixInverse)}},ki=class extends ke{constructor(){super(),this.isBone=!0,this.type="Bone"}},Es=class extends Et{constructor(e=null,t=1,n=1,i,r,a,o,c,l=Ti,h=Ti,d,u){super(null,a,o,c,l,h,i,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},jl=new re,zu=new re,Ts=class s{constructor(e=[],t=[]){this.uuid=At(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new re)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new re;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:zu;jl.multiplyMatrices(o,t[r]),jl.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Es(t,e,e,Ko,ua);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let r=e.bones[n],a=t[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new ki),this.bones.push(a),this.boneInverses.push(new re().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,r=t.length;i<r;i++){let a=t[i];e.bones.push(a.uuid);let o=n[i];e.boneInverses.push(o.toArray())}return e}},wn=class extends qe{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Si=new re,Wl=new re,zr=[],Xl=new ht,Gu=new re,ms=new _n,gs=new tt,Rs=class extends _n{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new wn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Gu)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ht),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Si),Xl.copy(e.boundingBox).applyMatrix4(Si),this.boundingBox.union(Xl)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new tt),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Si),gs.copy(e.boundingSphere).applyMatrix4(Si),this.boundingSphere.union(gs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(ms.geometry=this.geometry,ms.material=this.material,ms.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),gs.copy(this.boundingSphere),gs.applyMatrix4(n),e.ray.intersectsSphere(gs)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Si),Wl.multiplyMatrices(n,Si),ms.matrixWorld=Wl,ms.raycast(e,zr);for(let a=0,o=zr.length;a<o;a++){let c=zr[a];c.instanceId=r,c.object=this,t.push(c)}zr.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new wn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Es(new Float32Array(i*this.count),i,this.count,ah,ua));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=i*e;r[c]=o,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},bo=new N,Vu=new N,Hu=new ce,qt=class{constructor(e=new N(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=bo.subVectors(n,t).cross(Vu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(bo),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Hu.getNormalMatrix(e),i=this.coplanarPoint(bo).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Fn=new tt,Gr=new N,ia=class{constructor(e=new qt,t=new qt,n=new qt,i=new qt,r=new qt,a=new qt){this.planes=[e,t,n,i,r,a]}set(e,t,n,i,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=xn){let n=this.planes,i=e.elements,r=i[0],a=i[1],o=i[2],c=i[3],l=i[4],h=i[5],d=i[6],u=i[7],p=i[8],f=i[9],g=i[10],b=i[11],m=i[12],y=i[13],v=i[14],x=i[15];if(n[0].setComponents(c-r,u-l,b-p,x-m).normalize(),n[1].setComponents(c+r,u+l,b+p,x+m).normalize(),n[2].setComponents(c+a,u+h,b+f,x+y).normalize(),n[3].setComponents(c-a,u-h,b-f,x-y).normalize(),n[4].setComponents(c-o,u-d,b-g,x-v).normalize(),t===xn)n[5].setComponents(c+o,u+d,b+g,x+v).normalize();else if(t===Jr)n[5].setComponents(o,d,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Fn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Fn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Fn)}intersectsSprite(e){return Fn.center.set(0,0,0),Fn.radius=.7071067811865476,Fn.applyMatrix4(e.matrixWorld),this.intersectsSphere(Fn)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(Gr.x=i.normal.x>0?e.max.x:e.min.x,Gr.y=i.normal.y>0?e.max.y:e.min.y,Gr.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Gr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Pi=class extends Tt{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new le(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},sa=new N,ra=new N,ql=new re,bs=new jn,Vr=new tt,yo=new N,Kl=new N,Yn=class extends ke{constructor(e=new Jt,t=new Pi){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)sa.fromBufferAttribute(t,i-1),ra.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=sa.distanceTo(ra);e.setAttribute("lineDistance",new Xn(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Vr.copy(n.boundingSphere),Vr.applyMatrix4(i),Vr.radius+=r,e.ray.intersectsSphere(Vr)===!1)return;ql.copy(i).invert(),bs.copy(e.ray).applyMatrix4(ql);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let p=Math.max(0,a.start),f=Math.min(h.count,a.start+a.count);for(let g=p,b=f-1;g<b;g+=l){let m=h.getX(g),y=h.getX(g+1),v=Hr(this,e,bs,c,m,y,g);v&&t.push(v)}if(this.isLineLoop){let g=h.getX(f-1),b=h.getX(p),m=Hr(this,e,bs,c,g,b,f-1);m&&t.push(m)}}else{let p=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let g=p,b=f-1;g<b;g+=l){let m=Hr(this,e,bs,c,g,g+1,g);m&&t.push(m)}if(this.isLineLoop){let g=Hr(this,e,bs,c,f-1,p,f-1);g&&t.push(g)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Hr(s,e,t,n,i,r,a){let o=s.geometry.attributes.position;if(sa.fromBufferAttribute(o,i),ra.fromBufferAttribute(o,r),t.distanceSqToSegment(sa,ra,yo,Kl)>n)return;yo.applyMatrix4(s.matrixWorld);let l=e.ray.origin.distanceTo(yo);if(!(l<e.near||l>e.far))return{distance:l,point:Kl.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var Yl=new N,Jl=new N,Cs=class extends Yn{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,r=t.count;i<r;i+=2)Yl.fromBufferAttribute(t,i),Jl.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Yl.distanceTo(Jl);e.setAttribute("lineDistance",new Xn(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Is=class extends Yn{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Li=class extends Tt{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new le(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ql=new re,Ro=new jn,jr=new tt,Wr=new N,ks=class extends ke{constructor(e=new Jt,t=new Li){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),jr.copy(n.boundingSphere),jr.applyMatrix4(i),jr.radius+=r,e.ray.intersectsSphere(jr)===!1)return;Ql.copy(i).invert(),Ro.copy(e.ray).applyMatrix4(Ql);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,d=n.attributes.position;if(l!==null){let u=Math.max(0,a.start),p=Math.min(l.count,a.start+a.count);for(let f=u,g=p;f<g;f++){let b=l.getX(f);Wr.fromBufferAttribute(d,b),Zl(Wr,b,c,i,e,t,this)}}else{let u=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let f=u,g=p;f<g;f++)Wr.fromBufferAttribute(d,f),Zl(Wr,f,c,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Zl(s,e,t,n,i,r,a){let o=Ro.distanceSqToPoint(s);if(o<t){let c=new N;Ro.closestPointToPoint(s,c),c.applyMatrix4(n);let l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Jn=class extends Tt{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new le(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new le(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=hh,this.normalScale=new be(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Wn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},nt=class extends Jn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new be(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return he(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new le(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new le(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new le(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};function Xr(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function ju(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Wu(s){function e(i,r){return s[i]-s[r]}let t=s.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function $l(s,e,t){let n=s.length,i=new s.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let c=0;c!==e;++c)i[a++]=s[o+c]}return i}function ph(s,e,t,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=s[i++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=s[i++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=s[i++];while(r!==void 0)}var Qt=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],r=t[n-1];e:{t:{let a;n:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=t[++n],e<i)break t}a=t.length;break n}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=r,r=t[--n-1],e>=r)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let a=0;a!==i;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},aa=class extends Qt{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:On,endingEnd:On}}intervalChanged_(e,t,n){let i=this.parameterPositions,r=e-2,a=e+1,o=i[r],c=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case zn:r=e,o=2*t-n;break;case Ms:r=i.length-2,o=t+i[r]-i[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case zn:a=e,c=2*n-t;break;case Ms:a=1,c=n+i[1]-i[0];break;default:a=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,p=this._weightNext,f=(n-t)/(i-t),g=f*f,b=g*f,m=-u*b+2*u*g-u*f,y=(1+u)*b+(-1.5-2*u)*g+(-.5+u)*f+1,v=(-1-p)*b+(1.5+p)*g+.5*f,x=p*b-p*g;for(let _=0;_!==o;++_)r[_]=m*a[h+_]+y*a[l+_]+v*a[c+_]+x*a[d+_];return r}},Ps=class extends Qt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(i-t),d=1-h;for(let u=0;u!==o;++u)r[u]=a[l+u]*d+a[c+u]*h;return r}},oa=class extends Qt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},it=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Xr(t,this.TimeBufferType),this.values=Xr(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Xr(e.times,Array),values:Xr(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new oa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ps(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new aa(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Vn:t=this.InterpolantFactoryMethodDiscrete;break;case Hn:t=this.InterpolantFactoryMethodLinear;break;case qr:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vn;case this.InterpolantFactoryMethodLinear:return Hn;case this.InterpolantFactoryMethodSmooth:return qr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(i!==void 0&&ju(i))for(let o=0,c=i.length;o!==c;++o){let l=i[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===qr,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(i)c=!0;else{let d=o*n,u=d-n,p=d+n;for(let f=0;f!==n;++f){let g=t[d+f];if(g!==t[u+f]||g!==t[p+f]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let d=o*n,u=a*n;for(let p=0;p!==n;++p)t[u+p]=t[d+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};it.prototype.ValueTypeName="";it.prototype.TimeBufferType=Float32Array;it.prototype.ValueBufferType=Float32Array;it.prototype.DefaultInterpolation=Hn;var Zt=class extends it{constructor(e,t,n){super(e,t,n)}};Zt.prototype.ValueTypeName="bool";Zt.prototype.ValueBufferType=Array;Zt.prototype.DefaultInterpolation=Vn;Zt.prototype.InterpolantFactoryMethodLinear=void 0;Zt.prototype.InterpolantFactoryMethodSmooth=void 0;var Ls=class extends it{constructor(e,t,n,i){super(e,t,n,i)}};Ls.prototype.ValueTypeName="color";var Nt=class extends it{constructor(e,t,n,i){super(e,t,n,i)}};Nt.prototype.ValueTypeName="number";var ca=class extends Qt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(i-t),l=e*o;for(let h=l+o;l!==h;l+=4)Ge.slerpFlat(r,0,a,l-o,a,l,c);return r}},Ut=class extends it{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new ca(this.times,this.values,this.getValueSize(),e)}};Ut.prototype.ValueTypeName="quaternion";Ut.prototype.InterpolantFactoryMethodSmooth=void 0;var $t=class extends it{constructor(e,t,n){super(e,t,n)}};$t.prototype.ValueTypeName="string";$t.prototype.ValueBufferType=Array;$t.prototype.DefaultInterpolation=Vn;$t.prototype.InterpolantFactoryMethodLinear=void 0;$t.prototype.InterpolantFactoryMethodSmooth=void 0;var Ft=class extends it{constructor(e,t,n,i){super(e,t,n,i)}};Ft.prototype.ValueTypeName="vector";var Qn=class{constructor(e="",t=-1,n=[],i=pa){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=At(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(qu(n[a]).scale(i));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,a=n.length;r!==a;++r)t.push(it.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let r=t.length,a=[];for(let o=0;o<r;o++){let c=[],l=[];c.push((o+r-1)%r,o,(o+1)%r),l.push(0,1,0);let h=Wu(c);c=$l(c,1,h),l=$l(l,1,h),!i&&c[0]===0&&(c.push(r),l.push(l[0])),a.push(new Nt(".morphTargetInfluences["+t[o].name+"]",c,l).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,c=e.length;o<c;o++){let l=e[o],h=l.name.match(r);if(h&&h.length>1){let d=h[1],u=i[d];u||(i[d]=u=[]),u.push(l)}}let a=[];for(let o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],t,n));return a}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(d,u,p,f,g){if(p.length!==0){let b=[],m=[];ph(p,b,m,f),b.length!==0&&g.push(new d(u,b,m))}},i=[],r=e.name||"default",a=e.fps||30,o=e.blendMode,c=e.length||-1,l=e.hierarchy||[];for(let d=0;d<l.length;d++){let u=l[d].keys;if(!(!u||u.length===0))if(u[0].morphTargets){let p={},f;for(f=0;f<u.length;f++)if(u[f].morphTargets)for(let g=0;g<u[f].morphTargets.length;g++)p[u[f].morphTargets[g]]=-1;for(let g in p){let b=[],m=[];for(let y=0;y!==u[f].morphTargets.length;++y){let v=u[f];b.push(v.time),m.push(v.morphTarget===g?1:0)}i.push(new Nt(".morphTargetInfluence["+g+"]",b,m))}c=p.length*a}else{let p=".bones["+t[d].name+"]";n(Ft,p+".position",u,"pos",i),n(Ut,p+".quaternion",u,"rot",i),n(Ft,p+".scale",u,"scl",i)}}return i.length===0?null:new this(r,c,i,o)}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function Xu(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Nt;case"vector":case"vector2":case"vector3":case"vector4":return Ft;case"color":return Ls;case"quaternion":return Ut;case"bool":case"boolean":return Zt;case"string":return $t}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function qu(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Xu(s.type);if(s.times===void 0){let t=[],n=[];ph(s.keys,t,n,"value"),s.times=t,s.values=n}return e.parse!==void 0?e.parse(s):new e(s.name,s.times,s.values,s.interpolation)}var Kt={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(this.files[s]=e)},get:function(s){if(this.enabled!==!1)return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}},Ni=class{constructor(e,t,n){let i=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return l.push(h,d),this},this.removeHandler=function(h){let d=l.indexOf(h);return d!==-1&&l.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=l.length;d<u;d+=2){let p=l[d],f=l[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return f}return null}}},mh=new Ni,Dt=class{constructor(e){this.manager=e!==void 0?e:mh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};Dt.DEFAULT_MATERIAL_NAME="__DEFAULT";var Xt={},Co=class extends Error{constructor(e,t){super(e),this.response=t}},Ui=class extends Dt{constructor(e){super(e),this.mimeType="",this.responseType=""}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Kt.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(Xt[e]!==void 0){Xt[e].push({onLoad:t,onProgress:n,onError:i});return}Xt[e]=[],Xt[e].push({onLoad:t,onProgress:n,onError:i});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,c=this.responseType;fetch(a).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=Xt[e],d=l.body.getReader(),u=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),p=u?parseInt(u):0,f=p!==0,g=0,b=new ReadableStream({start(m){y();function y(){d.read().then(({done:v,value:x})=>{if(v)m.close();else{g+=x.byteLength;let _=new ProgressEvent("progress",{lengthComputable:f,loaded:g,total:p});for(let S=0,E=h.length;S<E;S++){let A=h[S];A.onProgress&&A.onProgress(_)}m.enqueue(x),y()}},v=>{m.error(v)})}}});return new Response(b)}else throw new Co(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return l.json();default:if(o==="")return l.text();{let d=/charset="?([^;"\s]*)"?/i.exec(o),u=d&&d[1]?d[1].toLowerCase():void 0,p=new TextDecoder(u);return l.arrayBuffer().then(f=>p.decode(f))}}}).then(l=>{Kt.add(e,l);let h=Xt[e];delete Xt[e];for(let d=0,u=h.length;d<u;d++){let p=h[d];p.onLoad&&p.onLoad(l)}}).catch(l=>{let h=Xt[e];if(h===void 0)throw this.manager.itemError(e),l;delete Xt[e];for(let d=0,u=h.length;d<u;d++){let p=h[d];p.onError&&p.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var la=class extends Dt{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Kt.get(e);if(a!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a;let o=Qr("img");function c(){h(),Kt.add(e,this),t&&t(this),r.manager.itemEnd(e)}function l(d){h(),i&&i(d),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(e),o.src=e,o}};var Ns=class extends Dt{constructor(e){super(e)}load(e,t,n,i){let r=new Et,a=new la(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}},Fi=class extends ke{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new le(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}};var xo=new re,eh=new N,th=new N,Us=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new be(512,512),this.mapType=qo,this.map=null,this.mapPass=null,this.matrix=new re,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ia,this._frameExtents=new be(1,1),this._viewportCount=1,this._viewports=[new Xe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;eh.setFromMatrixPosition(e.matrixWorld),t.position.copy(eh),th.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(th),t.updateMatrixWorld(),xo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(xo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(xo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Io=class extends Us{constructor(){super(new qn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=Ri*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||i!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=i,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Fs=class extends Fi{constructor(e,t,n=0,i=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(ke.DEFAULT_UP),this.updateMatrix(),this.target=new ke,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Io}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},nh=new re,ys=new N,vo=new N,ko=class extends Us{constructor(){super(new qn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new be(4,2),this._viewportCount=6,this._viewports=[new Xe(2,1,1,1),new Xe(0,1,1,1),new Xe(3,1,1,1),new Xe(1,1,1,1),new Xe(3,0,1,1),new Xe(1,0,1,1)],this._cubeDirections=[new N(1,0,0),new N(-1,0,0),new N(0,0,1),new N(0,0,-1),new N(0,1,0),new N(0,-1,0)],this._cubeUps=[new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,0,1),new N(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,i=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),ys.setFromMatrixPosition(e.matrixWorld),n.position.copy(ys),vo.copy(n.position),vo.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(vo),n.updateMatrixWorld(),i.makeTranslation(-ys.x,-ys.y,-ys.z),nh.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(nh)}},Ds=class extends Fi{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new ko}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Di=class extends Ss{constructor(e=-1,t=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-e,a=n+e,o=i+t,c=i-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Po=class extends Us{constructor(){super(new Di(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Bs=class extends Fi{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ke.DEFAULT_UP),this.updateMatrix(),this.target=new ke,this.shadow=new Po}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var en=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Os=class extends Dt{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Kt.get(e);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(l=>{t&&t(l),r.manager.itemEnd(e)}).catch(l=>{i&&i(l)});return}return setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;let c=fetch(e,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(l){return Kt.add(e,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){i&&i(l),Kt.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});Kt.add(e,c),r.manager.itemStart(e)}};var ha=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let i,r,a;switch(t){case"quaternion":i=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,i=this.valueSize,r=e*i+i,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==i;++o)n[r+o]=n[o];a=t}else{a+=t;let o=t/a;this._mixBufferRegion(n,r,0,o,i)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,i,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,i=e*t+t,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let c=t*this._origIndex;this._mixBufferRegion(n,i,c,1-r,t)}a>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*t,1,t);for(let c=t,l=t+t;c!==l;++c)if(n[c]!==n[c+t]){o.setValue(n,i);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,i=n*this._origIndex;e.getValue(t,i);for(let r=n,a=i;r!==a;++r)t[r]=t[i+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,i,r){if(i>=.5)for(let a=0;a!==r;++a)e[t+a]=e[n+a]}_slerp(e,t,n,i){Ge.slerpFlat(e,t,e,t,e,n,i)}_slerpAdditive(e,t,n,i,r){let a=this._workIndex*r;Ge.multiplyQuaternionsFlat(e,a,e,t,e,n),Ge.slerpFlat(e,t,e,t,e,a,i)}_lerp(e,t,n,i,r){let a=1-i;for(let o=0;o!==r;++o){let c=t+o;e[c]=e[c]*a+e[n+o]*i}}_lerpAdditive(e,t,n,i,r){for(let a=0;a!==r;++a){let o=t+a;e[o]=e[o]+e[n+a]*i}}},$o="\\[\\]\\.:\\/",Ku=new RegExp("["+$o+"]","g"),ec="[^"+$o+"]",Yu="[^"+$o.replace("\\.","")+"]",Ju=/((?:WC+[\/:])*)/.source.replace("WC",ec),Qu=/(WCOD+)?/.source.replace("WCOD",Yu),Zu=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ec),$u=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ec),ef=new RegExp("^"+Ju+Qu+Zu+$u+"$"),tf=["material","materials","bones","map"],Lo=class{constructor(e,t,n){let i=n||ve.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ve=class s{constructor(e,t,n){this.path=t,this.parsedPath=n||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,n):new s(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ku,"")}static parseTrackName(e){let t=ef.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);tf.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[i];if(a===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ve.Composite=Lo;ve.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ve.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ve.prototype.GetterByBindingType=[ve.prototype._getValue_direct,ve.prototype._getValue_array,ve.prototype._getValue_arrayElement,ve.prototype._getValue_toArray];ve.prototype.SetterByBindingTypeAndVersioning=[[ve.prototype._setValue_direct,ve.prototype._setValue_direct_setNeedsUpdate,ve.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_array,ve.prototype._setValue_array_setNeedsUpdate,ve.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_arrayElement,ve.prototype._setValue_arrayElement_setNeedsUpdate,ve.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_fromArray,ve.prototype._setValue_fromArray_setNeedsUpdate,ve.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var da=class{constructor(e,t,n=null,i=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=i;let r=t.tracks,a=r.length,o=new Array(a),c={endingStart:On,endingEnd:On};for(let l=0;l!==a;++l){let h=r[l].createInterpolant(null);o[l]=h,h.settings=c}this._interpolantSettings=c,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=oh,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let i=this._clip.duration,r=e._clip.duration,a=r/i,o=i/r;e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let i=this._mixer,r=i.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let c=o.parameterPositions,l=o.sampleValues;return c[0]=r,c[1]=r+n,l[0]=e/a,l[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,i){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let c=(e-r)*n;c<0||n===0?t=0:(this._startTime=null,t=n*c)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let c=this._interpolants,l=this._propertyBindings;switch(this.blendMode){case lh:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(a),l[h].accumulateAdditive(o);break;case pa:default:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(a),l[h].accumulate(i,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,i=this.time+e,r=this._loopCount,a=n===ch;if(e===0)return r===-1?i:a&&(r&1)===1?t-i:i;if(n===fa){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(i>=t)i=t;else if(i<0)i=0;else{this.time=i;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),i>=t||i<0){let o=Math.floor(i/t);i-=t*o,r+=Math.abs(o);let c=this.repetitions-r;if(c<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=e>0?t:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(c===1){let l=e<0;this._setEndings(l,!l,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=i;if(a&&(r&1)===1)return t-i}return i}_setEndings(e,t,n){let i=this._interpolantSettings;n?(i.endingStart=zn,i.endingEnd=zn):(e?i.endingStart=this.zeroSlopeAtStart?zn:On:i.endingStart=Ms,t?i.endingEnd=this.zeroSlopeAtEnd?zn:On:i.endingEnd=Ms)}_scheduleFading(e,t,n){let i=this._mixer,r=i.time,a=this._weightInterpolant;a===null&&(a=i._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,c=a.sampleValues;return o[0]=r,c[0]=t,o[1]=r+e,c[1]=n,this}},nf=new Float32Array(1),zs=class extends vn{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){let n=e._localRoot||this._root,i=e._clip.tracks,r=i.length,a=e._propertyBindings,o=e._interpolants,c=n.uuid,l=this._bindingsByRootAndName,h=l[c];h===void 0&&(h={},l[c]=h);for(let d=0;d!==r;++d){let u=i[d],p=u.name,f=h[p];if(f!==void 0)++f.referenceCount,a[d]=f;else{if(f=a[d],f!==void 0){f._cacheIndex===null&&(++f.referenceCount,this._addInactiveBinding(f,c,p));continue}let g=t&&t._propertyBindings[d].binding.parsedPath;f=new ha(ve.create(n,p,g),u.ValueTypeName,u.getValueSize()),++f.referenceCount,this._addInactiveBinding(f,c,p),a[d]=f}o[d].resultBuffer=f.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,i=e._clip.uuid,r=this._actionsByClip[i];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,i,n)}let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let i=this._actions,r=this._actionsByClip,a=r[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=a;else{let o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=i.length,i.push(e),a.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],i=e._cacheIndex;n._cacheIndex=i,t[i]=n,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,a=this._actionsByClip,o=a[r],c=o.knownActions,l=c[c.length-1],h=e._byClipCacheIndex;l._byClipCacheIndex=h,c[h]=l,c.pop(),e._byClipCacheIndex=null;let d=o.actionByRoot,u=(e._localRoot||this._root).uuid;delete d[u],c.length===0&&delete a[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,i=this._nActiveActions++,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,i=--this._nActiveActions,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){let i=this._bindingsByRootAndName,r=this._bindings,a=i[t];a===void 0&&(a={},i[t]=a),a[n]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,i=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a[i],c=t[t.length-1],l=e._cacheIndex;c._cacheIndex=l,t[l]=c,t.pop(),delete o[r],Object.keys(o).length===0&&delete a[i]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,i=this._nActiveBindings++,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,i=--this._nActiveBindings,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new Ps(new Float32Array(2),new Float32Array(2),1,nf),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,i=--this._nActiveControlInterpolants,r=t[i];e.__cacheIndex=i,t[i]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){let i=t||this._root,r=i.uuid,a=typeof e=="string"?Qn.findByName(i,e):e,o=a!==null?a.uuid:e,c=this._actionsByClip[o],l=null;if(n===void 0&&(a!==null?n=a.blendMode:n=pa),c!==void 0){let d=c.actionByRoot[r];if(d!==void 0&&d.blendMode===n)return d;l=c.knownActions[0],a===null&&(a=l._clip)}if(a===null)return null;let h=new da(this,a,t,n);return this._bindAction(h,l),this._addInactiveAction(h,o,r),h}existingAction(e,t){let n=t||this._root,i=n.uuid,r=typeof e=="string"?Qn.findByName(n,e):e,a=r?r.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[i]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,i=this.time+=e,r=Math.sign(e),a=this._accuIndex^=1;for(let l=0;l!==n;++l)t[l]._update(i,e,r,a);let o=this._bindings,c=this._nActiveBindings;for(let l=0;l!==c;++l)o[l].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,i=this._actionsByClip,r=i[n];if(r!==void 0){let a=r.knownActions;for(let o=0,c=a.length;o!==c;++o){let l=a[o];this._deactivateAction(l);let h=l._cacheIndex,d=t[t.length-1];l._cacheIndex=null,l._byClipCacheIndex=null,d._cacheIndex=h,t[h]=d,t.pop(),this._removeInactiveBindingsForAction(l)}delete i[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let a in n){let o=n[a].actionByRoot,c=o[t];c!==void 0&&(this._deactivateAction(c),this._removeInactiveAction(c))}let i=this._bindingsByRootAndName,r=i[t];if(r!==void 0)for(let a in r){let o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:No}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=No);var sf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,rf=`#ifdef USE_ALPHAHASH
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
#endif`,af=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,of=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,cf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,lf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,hf=`#ifdef USE_AOMAP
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
#endif`,df=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,uf=`#ifdef USE_BATCHING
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
#endif`,ff=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,pf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,mf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,gf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,bf=`#ifdef USE_IRIDESCENCE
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
#endif`,yf=`#ifdef USE_BUMPMAP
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
#endif`,xf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,vf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,_f=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,wf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Mf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Sf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Af=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ef=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Tf=`#define PI 3.141592653589793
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
} // validated`,Rf=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Cf=`vec3 transformedNormal = objectNormal;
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
#endif`,If=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,kf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Pf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Lf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Nf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Uf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ff=`#ifdef USE_ENVMAP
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
#endif`,Df=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Bf=`#ifdef USE_ENVMAP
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
#endif`,Of=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,zf=`#ifdef USE_ENVMAP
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
#endif`,Gf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Vf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Hf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,jf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Wf=`#ifdef USE_GRADIENTMAP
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
}`,Xf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,qf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Kf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Yf=`uniform bool receiveShadow;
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
#endif`,Jf=`#ifdef USE_ENVMAP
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
#endif`,Qf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Zf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,$f=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ep=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,tp=`PhysicalMaterial material;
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
#endif`,np=`struct PhysicalMaterial {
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
}`,ip=`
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
#endif`,sp=`#if defined( RE_IndirectDiffuse )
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
#endif`,rp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ap=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,op=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,cp=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,lp=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,hp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,dp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,up=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,fp=`#if defined( USE_POINTS_UV )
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
#endif`,pp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,mp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,gp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,bp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,yp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,xp=`#ifdef USE_MORPHTARGETS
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
#endif`,vp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,_p=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,wp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Mp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Sp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ap=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ep=`#ifdef USE_NORMALMAP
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
#endif`,Tp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Rp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Cp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ip=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,kp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Pp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Lp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Np=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Up=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Fp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Dp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Bp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Op=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,zp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Gp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Vp=`float getShadowMask() {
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
}`,Hp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,jp=`#ifdef USE_SKINNING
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
#endif`,Wp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Xp=`#ifdef USE_SKINNING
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
#endif`,qp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Kp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Yp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Jp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Qp=`#ifdef USE_TRANSMISSION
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
#endif`,Zp=`#ifdef USE_TRANSMISSION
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
#endif`,$p=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,em=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,tm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,nm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,im=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,sm=`uniform sampler2D t2D;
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
}`,rm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,am=`#ifdef ENVMAP_TYPE_CUBE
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
}`,om=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lm=`#include <common>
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
}`,hm=`#if DEPTH_PACKING == 3200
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
}`,dm=`#define DISTANCE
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
}`,um=`#define DISTANCE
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
}`,fm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,pm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mm=`uniform float scale;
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
}`,gm=`uniform vec3 diffuse;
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
}`,bm=`#include <common>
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
}`,ym=`uniform vec3 diffuse;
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
}`,xm=`#define LAMBERT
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
}`,vm=`#define LAMBERT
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
}`,_m=`#define MATCAP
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
}`,wm=`#define MATCAP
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
}`,Mm=`#define NORMAL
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
}`,Sm=`#define NORMAL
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
}`,Am=`#define PHONG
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
}`,Em=`#define PHONG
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
}`,Tm=`#define STANDARD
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
}`,Rm=`#define STANDARD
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
}`,Cm=`#define TOON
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
}`,Im=`#define TOON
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
}`,km=`uniform float size;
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
}`,Pm=`uniform vec3 diffuse;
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
}`,Lm=`#include <common>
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
}`,Nm=`uniform vec3 color;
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
}`,Um=`uniform float rotation;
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
}`,Fm=`uniform vec3 diffuse;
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
}`,fe={alphahash_fragment:sf,alphahash_pars_fragment:rf,alphamap_fragment:af,alphamap_pars_fragment:of,alphatest_fragment:cf,alphatest_pars_fragment:lf,aomap_fragment:hf,aomap_pars_fragment:df,batching_pars_vertex:uf,batching_vertex:ff,begin_vertex:pf,beginnormal_vertex:mf,bsdfs:gf,iridescence_fragment:bf,bumpmap_pars_fragment:yf,clipping_planes_fragment:xf,clipping_planes_pars_fragment:vf,clipping_planes_pars_vertex:_f,clipping_planes_vertex:wf,color_fragment:Mf,color_pars_fragment:Sf,color_pars_vertex:Af,color_vertex:Ef,common:Tf,cube_uv_reflection_fragment:Rf,defaultnormal_vertex:Cf,displacementmap_pars_vertex:If,displacementmap_vertex:kf,emissivemap_fragment:Pf,emissivemap_pars_fragment:Lf,colorspace_fragment:Nf,colorspace_pars_fragment:Uf,envmap_fragment:Ff,envmap_common_pars_fragment:Df,envmap_pars_fragment:Bf,envmap_pars_vertex:Of,envmap_physical_pars_fragment:Jf,envmap_vertex:zf,fog_vertex:Gf,fog_pars_vertex:Vf,fog_fragment:Hf,fog_pars_fragment:jf,gradientmap_pars_fragment:Wf,lightmap_pars_fragment:Xf,lights_lambert_fragment:qf,lights_lambert_pars_fragment:Kf,lights_pars_begin:Yf,lights_toon_fragment:Qf,lights_toon_pars_fragment:Zf,lights_phong_fragment:$f,lights_phong_pars_fragment:ep,lights_physical_fragment:tp,lights_physical_pars_fragment:np,lights_fragment_begin:ip,lights_fragment_maps:sp,lights_fragment_end:rp,logdepthbuf_fragment:ap,logdepthbuf_pars_fragment:op,logdepthbuf_pars_vertex:cp,logdepthbuf_vertex:lp,map_fragment:hp,map_pars_fragment:dp,map_particle_fragment:up,map_particle_pars_fragment:fp,metalnessmap_fragment:pp,metalnessmap_pars_fragment:mp,morphinstance_vertex:gp,morphcolor_vertex:bp,morphnormal_vertex:yp,morphtarget_pars_vertex:xp,morphtarget_vertex:vp,normal_fragment_begin:_p,normal_fragment_maps:wp,normal_pars_fragment:Mp,normal_pars_vertex:Sp,normal_vertex:Ap,normalmap_pars_fragment:Ep,clearcoat_normal_fragment_begin:Tp,clearcoat_normal_fragment_maps:Rp,clearcoat_pars_fragment:Cp,iridescence_pars_fragment:Ip,opaque_fragment:kp,packing:Pp,premultiplied_alpha_fragment:Lp,project_vertex:Np,dithering_fragment:Up,dithering_pars_fragment:Fp,roughnessmap_fragment:Dp,roughnessmap_pars_fragment:Bp,shadowmap_pars_fragment:Op,shadowmap_pars_vertex:zp,shadowmap_vertex:Gp,shadowmask_pars_fragment:Vp,skinbase_vertex:Hp,skinning_pars_vertex:jp,skinning_vertex:Wp,skinnormal_vertex:Xp,specularmap_fragment:qp,specularmap_pars_fragment:Kp,tonemapping_fragment:Yp,tonemapping_pars_fragment:Jp,transmission_fragment:Qp,transmission_pars_fragment:Zp,uv_pars_fragment:$p,uv_pars_vertex:em,uv_vertex:tm,worldpos_vertex:nm,background_vert:im,background_frag:sm,backgroundCube_vert:rm,backgroundCube_frag:am,cube_vert:om,cube_frag:cm,depth_vert:lm,depth_frag:hm,distanceRGBA_vert:dm,distanceRGBA_frag:um,equirect_vert:fm,equirect_frag:pm,linedashed_vert:mm,linedashed_frag:gm,meshbasic_vert:bm,meshbasic_frag:ym,meshlambert_vert:xm,meshlambert_frag:vm,meshmatcap_vert:_m,meshmatcap_frag:wm,meshnormal_vert:Mm,meshnormal_frag:Sm,meshphong_vert:Am,meshphong_frag:Em,meshphysical_vert:Tm,meshphysical_frag:Rm,meshtoon_vert:Cm,meshtoon_frag:Im,points_vert:km,points_frag:Pm,shadow_vert:Lm,shadow_frag:Nm,sprite_vert:Um,sprite_frag:Fm},J={common:{diffuse:{value:new le(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ce},alphaMap:{value:null},alphaMapTransform:{value:new ce},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ce}},envmap:{envMap:{value:null},envMapRotation:{value:new ce},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ce}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ce}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ce},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ce},normalScale:{value:new be(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ce},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ce}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ce}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ce}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new le(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new le(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ce},alphaTest:{value:0},uvTransform:{value:new ce}},sprite:{diffuse:{value:new le(16777215)},opacity:{value:1},center:{value:new be(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ce},alphaMap:{value:null},alphaMapTransform:{value:new ce},alphaTest:{value:0}}},gh={basic:{uniforms:Qe([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.fog]),vertexShader:fe.meshbasic_vert,fragmentShader:fe.meshbasic_frag},lambert:{uniforms:Qe([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new le(0)}}]),vertexShader:fe.meshlambert_vert,fragmentShader:fe.meshlambert_frag},phong:{uniforms:Qe([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new le(0)},specular:{value:new le(1118481)},shininess:{value:30}}]),vertexShader:fe.meshphong_vert,fragmentShader:fe.meshphong_frag},standard:{uniforms:Qe([J.common,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.roughnessmap,J.metalnessmap,J.fog,J.lights,{emissive:{value:new le(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag},toon:{uniforms:Qe([J.common,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.gradientmap,J.fog,J.lights,{emissive:{value:new le(0)}}]),vertexShader:fe.meshtoon_vert,fragmentShader:fe.meshtoon_frag},matcap:{uniforms:Qe([J.common,J.bumpmap,J.normalmap,J.displacementmap,J.fog,{matcap:{value:null}}]),vertexShader:fe.meshmatcap_vert,fragmentShader:fe.meshmatcap_frag},points:{uniforms:Qe([J.points,J.fog]),vertexShader:fe.points_vert,fragmentShader:fe.points_frag},dashed:{uniforms:Qe([J.common,J.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:fe.linedashed_vert,fragmentShader:fe.linedashed_frag},depth:{uniforms:Qe([J.common,J.displacementmap]),vertexShader:fe.depth_vert,fragmentShader:fe.depth_frag},normal:{uniforms:Qe([J.common,J.bumpmap,J.normalmap,J.displacementmap,{opacity:{value:1}}]),vertexShader:fe.meshnormal_vert,fragmentShader:fe.meshnormal_frag},sprite:{uniforms:Qe([J.sprite,J.fog]),vertexShader:fe.sprite_vert,fragmentShader:fe.sprite_frag},background:{uniforms:{uvTransform:{value:new ce},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:fe.background_vert,fragmentShader:fe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ce}},vertexShader:fe.backgroundCube_vert,fragmentShader:fe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:fe.cube_vert,fragmentShader:fe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:fe.equirect_vert,fragmentShader:fe.equirect_frag},distanceRGBA:{uniforms:Qe([J.common,J.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:fe.distanceRGBA_vert,fragmentShader:fe.distanceRGBA_frag},shadow:{uniforms:Qe([J.lights,J.fog,{color:{value:new le(0)},opacity:{value:1}}]),vertexShader:fe.shadow_vert,fragmentShader:fe.shadow_frag}};gh.physical={uniforms:Qe([gh.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ce},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ce},clearcoatNormalScale:{value:new be(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ce},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ce},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ce},sheen:{value:0},sheenColor:{value:new le(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ce},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ce},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ce},transmissionSamplerSize:{value:new be},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ce},attenuationDistance:{value:0},attenuationColor:{value:new le(0)},specularColor:{value:new le(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ce},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ce},anisotropyVector:{value:new be},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ce}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag};var Zn=(1+Math.sqrt(5))/2,zi=1/Zn,p_=[new N(-Zn,zi,0),new N(Zn,zi,0),new N(-zi,0,Zn),new N(zi,0,Zn),new N(0,Zn,-zi),new N(0,Zn,zi),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)];var m_=new Float32Array(16),g_=new Float32Array(9),b_=new Float32Array(4);var y_={[Fo]:Do,[Bo]:Go,[Oo]:Vo,[_s]:zo,[Do]:Fo,[Go]:Bo,[Vo]:Oo,[zo]:_s};function tc(s,e){if(e===Yo)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===Oi||e===Vs){let t=s.getIndex();if(t===null){let a=[],o=s.getAttribute("position");if(o!==void 0){for(let c=0;c<o.count;c++)a.push(c);s.setIndex(a),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let n=t.count-2,i=[];if(e===Oi)for(let a=1;a<=n;a++)i.push(t.getX(0)),i.push(t.getX(a)),i.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(i.push(t.getX(a)),i.push(t.getX(a+1)),i.push(t.getX(a+2))):(i.push(t.getX(a+2)),i.push(t.getX(a+1)),i.push(t.getX(a)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=s.clone();return r.setIndex(i),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}var ma=class extends Dt{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new cc(t)}),this.register(function(t){return new lc(t)}),this.register(function(t){return new yc(t)}),this.register(function(t){return new xc(t)}),this.register(function(t){return new vc(t)}),this.register(function(t){return new dc(t)}),this.register(function(t){return new uc(t)}),this.register(function(t){return new fc(t)}),this.register(function(t){return new pc(t)}),this.register(function(t){return new oc(t)}),this.register(function(t){return new mc(t)}),this.register(function(t){return new hc(t)}),this.register(function(t){return new bc(t)}),this.register(function(t){return new gc(t)}),this.register(function(t){return new rc(t)}),this.register(function(t){return new _c(t)}),this.register(function(t){return new wc(t)})}load(e,t,n,i){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let l=en.extractUrlBase(e);a=en.resolveURL(l,this.path)}else a=en.extractUrlBase(e);this.manager.itemStart(e);let o=function(l){i?i(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new Ui(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let r,a={},o={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===_h){try{a[de.KHR_BINARY_GLTF]=new Mc(e)}catch(d){i&&i(d);return}r=JSON.parse(a[de.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new Ic(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let d=this.pluginCallbacks[h](l);d.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[d.name]=d,a[d.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let d=r.extensionsUsed[h],u=r.extensionsRequired||[];switch(d){case de.KHR_MATERIALS_UNLIT:a[d]=new ac;break;case de.KHR_DRACO_MESH_COMPRESSION:a[d]=new Sc(r,this.dracoLoader);break;case de.KHR_TEXTURE_TRANSFORM:a[d]=new Ac;break;case de.KHR_MESH_QUANTIZATION:a[d]=new Ec;break;default:u.indexOf(d)>=0&&o[d]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+d+'".')}}l.setExtensions(a),l.setPlugins(o),l.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,r){n.parse(e,t,i,r)})}};function Dm(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}var de={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},rc=class{constructor(e){this.parser=e,this.name=de.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,h=new le(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],lt);let d=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new Bs(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Ds(h),l.distance=d;break;case"spot":l=new Fs(h),l.distance=d,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),tn(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),i=Promise.resolve(l),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(c){return n._getNodeRef(t.cache,o,c)})}},ac=class{constructor(){this.name=de.KHR_MATERIALS_UNLIT}getMaterialType(){return Lt}extendParams(e,t,n){let i=[];e.color=new le(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],lt),e.opacity=a[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",r.baseColorTexture,Ne))}return Promise.all(i)}},oc=class{constructor(e){this.parser=e,this.name=de.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=i.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},cc=class{constructor(e){this.parser=e,this.name=de.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:nt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){let o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new be(o,o)}return Promise.all(r)}},lc=class{constructor(e){this.parser=e,this.name=de.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:nt}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=i.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},hc=class{constructor(e){this.parser=e,this.name=de.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:nt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(r)}},dc=class{constructor(e){this.parser=e,this.name=de.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:nt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new le(0,0,0),t.sheenRoughness=0,t.sheen=1;let a=i.extensions[this.name];if(a.sheenColorFactor!==void 0){let o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],lt)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,Ne)),a.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(r)}},uc=class{constructor(e){this.parser=e,this.name=de.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:nt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(r)}},fc=class{constructor(e){this.parser=e,this.name=de.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:nt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;let o=a.attenuationColor||[1,1,1];return t.attenuationColor=new le().setRGB(o[0],o[1],o[2],lt),Promise.all(r)}},pc=class{constructor(e){this.parser=e,this.name=de.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:nt}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=i.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},mc=class{constructor(e){this.parser=e,this.name=de.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:nt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));let o=a.specularColorFactor||[1,1,1];return t.specularColor=new le().setRGB(o[0],o[1],o[2],lt),a.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,Ne)),Promise.all(r)}},gc=class{constructor(e){this.parser=e,this.name=de.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:nt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(r)}},bc=class{constructor(e){this.parser=e,this.name=de.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:nt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let r=[],a=i.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(r)}},yc=class{constructor(e){this.parser=e,this.name=de.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let r=i.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},xc=class{constructor(e){this.parser=e,this.name=de.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=i.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,a.source,c)}},vc=class{constructor(e){this.parser=e,this.name=de.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=i.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,a.source,c)}},_c=class{constructor(e){this.name=de.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let c=i.byteOffset||0,l=i.byteLength||0,h=i.count,d=i.byteStride,u=new Uint8Array(o,c,l);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,d,u,i.mode,i.filter).then(function(p){return p.buffer}):a.ready.then(function(){let p=new ArrayBuffer(h*d);return a.decodeGltfBuffer(new Uint8Array(p),h,d,u,i.mode,i.filter),p})})}else return null}},wc=class{constructor(e){this.name=de.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let l of i.primitives)if(l.mode!==mt.TRIANGLES&&l.mode!==mt.TRIANGLE_STRIP&&l.mode!==mt.TRIANGLE_FAN&&l.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],c={};for(let l in a)o.push(this.parser.getDependency("accessor",a[l]).then(h=>(c[l]=h,c[l])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(l=>{let h=l.pop(),d=h.isGroup?h.children:[h],u=l[0].count,p=[];for(let f of d){let g=new re,b=new N,m=new Ge,y=new N(1,1,1),v=new Rs(f.geometry,f.material,u);for(let x=0;x<u;x++)c.TRANSLATION&&b.fromBufferAttribute(c.TRANSLATION,x),c.ROTATION&&m.fromBufferAttribute(c.ROTATION,x),c.SCALE&&y.fromBufferAttribute(c.SCALE,x),v.setMatrixAt(x,g.compose(b,m,y));for(let x in c)if(x==="_COLOR_0"){let _=c[x];v.instanceColor=new wn(_.array,_.itemSize,_.normalized)}else x!=="TRANSLATION"&&x!=="ROTATION"&&x!=="SCALE"&&f.geometry.setAttribute(x,c[x]);ke.prototype.copy.call(v,f),this.parser.assignFinalMaterial(v),p.push(v)}return h.isGroup?(h.clear(),h.add(...p),h):p[0]}))}},_h="glTF",Hs=12,bh={JSON:1313821514,BIN:5130562},Mc=class{constructor(e){this.name=de.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Hs),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==_h)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-Hs,r=new DataView(e,Hs),a=0;for(;a<i;){let o=r.getUint32(a,!0);a+=4;let c=r.getUint32(a,!0);if(a+=4,c===bh.JSON){let l=new Uint8Array(e,Hs+a,o);this.content=n.decode(l)}else if(c===bh.BIN){let l=Hs+a;this.body=e.slice(l,l+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Sc=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=de.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},c={},l={};for(let h in a){let d=Rc[h]||h.toLowerCase();o[d]=a[h]}for(let h in e.attributes){let d=Rc[h]||h.toLowerCase();if(a[h]!==void 0){let u=n.accessors[e.attributes[h]],p=Gi[u.componentType];l[d]=p.name,c[d]=u.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(d,u){i.decodeDracoFile(h,function(p){for(let f in p.attributes){let g=p.attributes[f],b=c[f];b!==void 0&&(g.normalized=b)}d(p)},o,l,lt,u)})})}},Ac=class{constructor(){this.name=de.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},Ec=class{constructor(){this.name=de.KHR_MESH_QUANTIZATION}},ga=class extends Qt{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i*3+i;for(let a=0;a!==i;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=o*2,l=o*3,h=i-t,d=(n-t)/h,u=d*d,p=u*d,f=e*l,g=f-l,b=-2*p+3*u,m=p-u,y=1-b,v=m-u+d;for(let x=0;x!==o;x++){let _=a[g+x+o],S=a[g+x+c]*h,E=a[f+x+o],A=a[f+x]*h;r[x]=y*_+v*S+b*E+m*A}return r}},Bm=new Ge,Tc=class extends ga{interpolate_(e,t,n,i){let r=super.interpolate_(e,t,n,i);return Bm.fromArray(r).normalize().toArray(r),r}},mt={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Gi={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},yh={9728:Ti,9729:Bi,9984:jo,9985:Xo,9986:Wo,9987:Gs},xh={33071:Bn,33648:ws,10497:Gn},nc={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Rc={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Mn={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Om={CUBICSPLINE:void 0,LINEAR:Hn,STEP:Vn},ic={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function zm(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new Jn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Ei})),s.DefaultMaterial}function $n(s,e,t){for(let n in t.extensions)s[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function tn(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Gm(s,e,t){let n=!1,i=!1,r=!1;for(let l=0,h=e.length;l<h;l++){let d=e[l];if(d.POSITION!==void 0&&(n=!0),d.NORMAL!==void 0&&(i=!0),d.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(s);let a=[],o=[],c=[];for(let l=0,h=e.length;l<h;l++){let d=e[l];if(n){let u=d.POSITION!==void 0?t.getDependency("accessor",d.POSITION):s.attributes.position;a.push(u)}if(i){let u=d.NORMAL!==void 0?t.getDependency("accessor",d.NORMAL):s.attributes.normal;o.push(u)}if(r){let u=d.COLOR_0!==void 0?t.getDependency("accessor",d.COLOR_0):s.attributes.color;c.push(u)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c)]).then(function(l){let h=l[0],d=l[1],u=l[2];return n&&(s.morphAttributes.position=h),i&&(s.morphAttributes.normal=d),r&&(s.morphAttributes.color=u),s.morphTargetsRelative=!0,s})}function Vm(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)s.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Hm(s){let e,t=s.extensions&&s.extensions[de.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+sc(t.attributes):e=s.indices+":"+sc(s.attributes)+":"+s.mode,s.targets!==void 0)for(let n=0,i=s.targets.length;n<i;n++)e+=":"+sc(s.targets[n]);return e}function sc(s){let e="",t=Object.keys(s).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+s[t[n]]+";";return e}function Cc(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function jm(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Wm=new re,Ic=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Dm,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,r=!1,a=-1;if(typeof navigator<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let c=o.match(/Version\/(\d+)/);i=n&&c?parseInt(c[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||r&&a<98?this.textureLoader=new Ns(this.options.manager):this.textureLoader=new Os(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Ui(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][i.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:i.asset,parser:n,userData:{}};return $n(r,o,i),tn(o,i),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(o)})).then(function(){for(let c of o.scenes)c.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=t.length;i<r;i++){let a=t[i].joints;for(let o=0,c=a.length;o<c;o++)e[a[o]].isBone=!0}for(let i=0,r=e.length;i<r;i++){let a=e[i];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),r=(a,o)=>{let c=this.associations.get(a);c!=null&&this.associations.set(o,c);for(let[l,h]of a.children.entries())r(h,o.children[l])};return r(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let r=e(t[i]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[de.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(r,a){n.load(en.resolveURL(t.uri,i.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let a=nc[i.type],o=Gi[i.componentType],c=i.normalized===!0,l=new o(i.count*a);return Promise.resolve(new qe(l,a,c))}let r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],c=nc[i.type],l=Gi[i.componentType],h=l.BYTES_PER_ELEMENT,d=h*c,u=i.byteOffset||0,p=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,f=i.normalized===!0,g,b;if(p&&p!==d){let m=Math.floor(u/p),y="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+m+":"+i.count,v=t.cache.get(y);v||(g=new l(o,m*p,i.count*p/h),v=new Ci(g,p/h),t.cache.add(y,v)),b=new Ii(v,c,u%p/h,f)}else o===null?g=new l(i.count*c):g=new l(o,u,i.count*c),b=new qe(g,c,f);if(i.sparse!==void 0){let m=nc.SCALAR,y=Gi[i.sparse.indices.componentType],v=i.sparse.indices.byteOffset||0,x=i.sparse.values.byteOffset||0,_=new y(a[1],v,i.sparse.count*m),S=new l(a[2],x,i.sparse.count*c);o!==null&&(b=new qe(b.array.slice(),b.itemSize,b.normalized)),b.normalized=!1;for(let E=0,A=_.length;E<A;E++){let w=_[E];if(b.setX(w,S[E*c]),c>=2&&b.setY(w,S[E*c+1]),c>=3&&b.setZ(w,S[E*c+2]),c>=4&&b.setW(w,S[E*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}b.normalized=f}return b})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let c=n.manager.getHandler(a.uri);c!==null&&(o=c)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let i=this,r=this.json,a=r.textures[e],o=r.images[t],c=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let u=(r.samplers||{})[a.sampler]||{};return h.magFilter=yh[u.magFilter]||Bi,h.minFilter=yh[u.minFilter]||Gs,h.wrapS=xh[u.wrapS]||Gn,h.wrapT=xh[u.wrapT]||Gn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Ti&&h.minFilter!==Bi,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,i=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let a=i.images[e],o=self.URL||self.webkitURL,c=a.uri||"",l=!1;if(a.bufferView!==void 0)c=n.getDependency("bufferView",a.bufferView).then(function(d){l=!0;let u=new Blob([d],{type:a.mimeType});return c=o.createObjectURL(u),c});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(c).then(function(d){return new Promise(function(u,p){let f=u;t.isImageBitmapLoader===!0&&(f=function(g){let b=new Et(g);b.needsUpdate=!0,u(b)}),t.load(en.resolveURL(d,r.path),f,void 0,p)})}).then(function(d){return l===!0&&o.revokeObjectURL(c),tn(d,a),d.userData.mimeType=a.mimeType||jm(a.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),d});return this.sourceCache[e]=h,h}assignTexture(e,t,n,i){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[de.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[de.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let c=r.associations.get(a);a=r.extensions[de.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,c)}}return i!==void 0&&(a.colorSpace=i),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new Li,Tt.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(o,c)),n=c}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new Pi,Tt.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(o,c)),n=c}if(i||r||a){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let c=this.cache.get(o);c||(c=n.clone(),r&&(c.vertexColors=!0),a&&(c.flatShading=!0),i&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(o,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return Jn}loadMaterial(e){let t=this,n=this.json,i=this.extensions,r=n.materials[e],a,o={},c=r.extensions||{},l=[];if(c[de.KHR_MATERIALS_UNLIT]){let d=i[de.KHR_MATERIALS_UNLIT];a=d.getMaterialType(),l.push(d.extendParams(o,r,t))}else{let d=r.pbrMetallicRoughness||{};if(o.color=new le(1,1,1),o.opacity=1,Array.isArray(d.baseColorFactor)){let u=d.baseColorFactor;o.color.setRGB(u[0],u[1],u[2],lt),o.opacity=u[3]}d.baseColorTexture!==void 0&&l.push(t.assignTexture(o,"map",d.baseColorTexture,Ne)),o.metalness=d.metallicFactor!==void 0?d.metallicFactor:1,o.roughness=d.roughnessFactor!==void 0?d.roughnessFactor:1,d.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(o,"metalnessMap",d.metallicRoughnessTexture)),l.push(t.assignTexture(o,"roughnessMap",d.metallicRoughnessTexture))),a=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Uo);let h=r.alphaMode||ic.OPAQUE;if(h===ic.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===ic.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==Lt&&(l.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new be(1,1),r.normalTexture.scale!==void 0)){let d=r.normalTexture.scale;o.normalScale.set(d,d)}if(r.occlusionTexture!==void 0&&a!==Lt&&(l.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==Lt){let d=r.emissiveFactor;o.emissive=new le().setRGB(d[0],d[1],d[2],lt)}return r.emissiveTexture!==void 0&&a!==Lt&&l.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Ne)),Promise.all(l).then(function(){let d=new a(o);return r.name&&(d.name=r.name),tn(d,r),t.associations.set(d,{materials:e}),r.extensions&&$n(i,d,r),d})}createUniqueName(e){let t=ve.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function r(o){return n[de.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(c){return vh(c,o,t)})}let a=[];for(let o=0,c=e.length;o<c;o++){let l=e[o],h=Hm(l),d=i[h];if(d)a.push(d.promise);else{let u;l.extensions&&l.extensions[de.KHR_DRACO_MESH_COMPRESSION]?u=r(l):u=vh(new Jt,l,t),i[h]={primitive:l,promise:u},a.push(u)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,i=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let c=0,l=a.length;c<l;c++){let h=a[c].material===void 0?zm(this.cache):this.getDependency("material",a[c].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(c){let l=c.slice(0,c.length-1),h=c[c.length-1],d=[];for(let p=0,f=h.length;p<f;p++){let g=h[p],b=a[p],m,y=l[p];if(b.mode===mt.TRIANGLES||b.mode===mt.TRIANGLE_STRIP||b.mode===mt.TRIANGLE_FAN||b.mode===void 0)m=r.isSkinnedMesh===!0?new As(g,y):new _n(g,y),m.isSkinnedMesh===!0&&m.normalizeSkinWeights(),b.mode===mt.TRIANGLE_STRIP?m.geometry=tc(m.geometry,Vs):b.mode===mt.TRIANGLE_FAN&&(m.geometry=tc(m.geometry,Oi));else if(b.mode===mt.LINES)m=new Cs(g,y);else if(b.mode===mt.LINE_STRIP)m=new Yn(g,y);else if(b.mode===mt.LINE_LOOP)m=new Is(g,y);else if(b.mode===mt.POINTS)m=new ks(g,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+b.mode);Object.keys(m.geometry.morphAttributes).length>0&&Vm(m,r),m.name=t.createUniqueName(r.name||"mesh_"+e),tn(m,r),b.extensions&&$n(i,m,b),t.assignFinalMaterial(m),d.push(m)}for(let p=0,f=d.length;p<f;p++)t.associations.set(d[p],{meshes:e,primitives:p});if(d.length===1)return r.extensions&&$n(i,d[0],r),d[0];let u=new Kn;r.extensions&&$n(i,u,r),t.associations.set(u,{meshes:e});for(let p=0,f=d.length;p<f;p++)u.add(d[p]);return u})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new qn(Zo.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new Di(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),tn(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,r=t.joints.length;i<r;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let r=i.pop(),a=i,o=[],c=[];for(let l=0,h=a.length;l<h;l++){let d=a[l];if(d){o.push(d);let u=new re;r!==null&&u.fromArray(r.array,l*16),c.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new Ts(o,c)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],r=i.name?i.name:"animation_"+e,a=[],o=[],c=[],l=[],h=[];for(let d=0,u=i.channels.length;d<u;d++){let p=i.channels[d],f=i.samplers[p.sampler],g=p.target,b=g.node,m=i.parameters!==void 0?i.parameters[f.input]:f.input,y=i.parameters!==void 0?i.parameters[f.output]:f.output;g.node!==void 0&&(a.push(this.getDependency("node",b)),o.push(this.getDependency("accessor",m)),c.push(this.getDependency("accessor",y)),l.push(f),h.push(g))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(d){let u=d[0],p=d[1],f=d[2],g=d[3],b=d[4],m=[];for(let y=0,v=u.length;y<v;y++){let x=u[y],_=p[y],S=f[y],E=g[y],A=b[y];if(x===void 0)continue;x.updateMatrix&&x.updateMatrix();let w=n._createAnimationTracks(x,_,S,E,A);if(w)for(let M=0;M<w.length;M++)m.push(w[M])}return new Qn(r,void 0,m)})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let c=0,l=i.weights.length;c<l;c++)o.morphTargetInfluences[c]=i.weights[c]}),a})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=i.children||[];for(let l=0,h=o.length;l<h;l++)a.push(n.getDependency("node",o[l]));let c=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(a),c]).then(function(l){let h=l[0],d=l[1],u=l[2];u!==null&&h.traverse(function(p){p.isSkinnedMesh&&p.bind(u,Wm)});for(let p=0,f=d.length;p<f;p++)h.add(d[p]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?i.createUniqueName(r.name):"",o=[],c=i._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&o.push(c),r.camera!==void 0&&o.push(i.getDependency("camera",r.camera).then(function(l){return i._getNodeRef(i.cameraCache,r.camera,l)})),i._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){o.push(l)}),this.nodeCache[e]=Promise.all(o).then(function(l){let h;if(r.isBone===!0?h=new ki:l.length>1?h=new Kn:l.length===1?h=l[0]:h=new ke,h!==l[0])for(let d=0,u=l.length;d<u;d++)h.add(l[d]);if(r.name&&(h.userData.name=r.name,h.name=a),tn(h,r),r.extensions&&$n(n,h,r),r.matrix!==void 0){let d=new re;d.fromArray(r.matrix),h.applyMatrix4(d)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);return i.associations.has(h)||i.associations.set(h,{}),i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,r=new Kn;n.name&&(r.name=i.createUniqueName(n.name)),tn(r,n),n.extensions&&$n(t,r,n);let a=n.nodes||[],o=[];for(let c=0,l=a.length;c<l;c++)o.push(i.getDependency("node",a[c]));return Promise.all(o).then(function(c){for(let h=0,d=c.length;h<d;h++)r.add(c[h]);let l=h=>{let d=new Map;for(let[u,p]of i.associations)(u instanceof Tt||u instanceof Et)&&d.set(u,p);return h.traverse(u=>{let p=i.associations.get(u);p!=null&&d.set(u,p)}),d};return i.associations=l(r),r})}_createAnimationTracks(e,t,n,i,r){let a=[],o=e.name?e.name:e.uuid,c=[];Mn[r.path]===Mn.weights?e.traverse(function(u){u.morphTargetInfluences&&c.push(u.name?u.name:u.uuid)}):c.push(o);let l;switch(Mn[r.path]){case Mn.weights:l=Nt;break;case Mn.rotation:l=Ut;break;case Mn.translation:case Mn.scale:l=Ft;break;default:switch(n.itemSize){case 1:l=Nt;break;case 2:case 3:default:l=Ft;break}break}let h=i.interpolation!==void 0?Om[i.interpolation]:Hn,d=this._getArrayFromAccessor(n);for(let u=0,p=c.length;u<p;u++){let f=new l(c[u]+"."+Mn[r.path],t.array,d,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(f),a.push(f)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Cc(t.constructor),i=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)i[r]=t[r]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof Ut?Tc:ga;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Xm(s,e,t){let n=e.attributes,i=new ht;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],c=o.min,l=o.max;if(c!==void 0&&l!==void 0){if(i.set(new N(c[0],c[1],c[2]),new N(l[0],l[1],l[2])),o.normalized){let h=Cc(Gi[o.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new N,c=new N;for(let l=0,h=r.length;l<h;l++){let d=r[l];if(d.POSITION!==void 0){let u=t.json.accessors[d.POSITION],p=u.min,f=u.max;if(p!==void 0&&f!==void 0){if(c.setX(Math.max(Math.abs(p[0]),Math.abs(f[0]))),c.setY(Math.max(Math.abs(p[1]),Math.abs(f[1]))),c.setZ(Math.max(Math.abs(p[2]),Math.abs(f[2]))),u.normalized){let g=Cc(Gi[u.componentType]);c.multiplyScalar(g)}o.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}s.boundingBox=i;let a=new tt;i.getCenter(a.center),a.radius=i.min.distanceTo(i.max)/2,s.boundingSphere=a}function vh(s,e,t){let n=e.attributes,i=[];function r(a,o){return t.getDependency("accessor",a).then(function(c){s.setAttribute(o,c)})}for(let a in n){let o=Rc[a]||a.toLowerCase();o in s.attributes||i.push(r(n[a],o))}if(e.indices!==void 0&&!s.index){let a=t.getDependency("accessor",e.indices).then(function(o){s.setIndex(o)});i.push(a)}return Je.workingColorSpace!==lt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Je.workingColorSpace}" not supported.`),tn(s,e),Xm(s,e,t),Promise.all(i).then(function(){return e.targets!==void 0?Gm(s,e.targets,t):s})}function qm(s){if(!s)return;let e=s.bones.findIndex(t=>/(?:^|[_.: -])(?:hips?|pelvis)$/i.test(t.userData.name||t.name));if(e>=0)return s.boneInverses[e].clone().invert().elements[12]}function Km(s){let e=s.name.toLowerCase(),t=e.replace(/left|right|(^|[_. -])[lr](?=$|[_. -])/,"$1*");return t!==e?t+"/"+s.primitiveIndex:s.material.uuid+"/"+s.v+"/"+s.faces}function wh(s){let{e,parts:t,normals:n}=s,i=new re,r=new N,a=new Map,o=[],c=1/0,l=-1/0;for(let b of t){let m=3*b.begin,y=m+3*b.v,v=b.skin?b.mesh.bindMatrix:b.restMatrix,x=!v.equals(i);n.set(b.neutral||s.input.subarray(m,y),m);let _=1/0,S=-1/0;for(let E=m;E<y;E+=3)x&&r.fromArray(n,E).applyMatrix4(v).toArray(n,E),_=Math.min(_,n[E]),S=Math.max(S,n[E]);c=Math.min(c,_),l=Math.max(l,S),a.has(b.skin)||a.set(b.skin,qm(b.skin)),o.push({lo:_,hi:S})}let h=l-c;if(!Number.isFinite(h)||!h)return e.ch_normals(0),0;let d=(c+l)*.5,u=Math.abs(d)<h*.001?0:d,p=h*1e-5,f=0,g=new Map;for(let[b,m]of t.entries()){let y=a.get(m.skin)??u,{lo:v,hi:x}=o[b];if(v<y-p&&x>y+p)f+=e.ch_mirror_map(b,b,y,h);else{let _=Km(m);g.has(_)||g.set(_,[]),g.get(_).push({i:b,plane:y,lo:v,hi:x})}}for(let b of g.values()){if(b.length!==2)continue;let[m,y]=b;Math.abs(m.plane-y.plane)>p||(m.hi+m.lo-2*m.plane)*(y.hi+y.lo-2*y.plane)>=0||Math.max(Math.abs(m.lo+y.hi-2*m.plane),Math.abs(m.hi+y.lo-2*m.plane))>h*.02||(f+=e.ch_mirror_map(m.i,y.i,m.plane,h))}return e.ch_normals(0),f}var ba=function(){var s="b9H79Tebbbetm9Geueu9Geub9Gbb9Gsuuuuuuuuuuuu99uueu9Gvuuuuub9Gruuuuuuub9Gvuuuuue999Gvuuuuueu9Gquuuuuuu99uueu9Gwuuuuuu99ueu9Giuuue999Gluuuueu9GiuuueuiOHdilvorlwiDqkbxxbelve9Weiiviebeoweuec:G:Pdkr:Tewo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbz9TW79O9V9Wt9F79P9T9W29P9M95br8E9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9OcttV9P9I91tW7bwQ9TW79O9V9Wt9F79P9T9W29P9M959q9V9P9Ut7bDX9TW79O9V9Wt9F79P9T9W29P9M959t9J9H2Wbqa9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9Wbkl79IV9RbxDwebcekdzsq;B:xeHdbkM9Hi8Au8A99Au8Jjjjjbc;W;qb9Rgs8Kjjjjbcbhzascxfcbc;Kbz:ojjjb8AdnabaeSmbabaeadcdtz:njjjb8AkdndnamcdGmbascxfhHcbhOxekasalcrfci4gecbyd:m:jjjbHjjjjbbgABdxasceBd2aAcbaez:ojjjbhCcbhlcbhednadTmbcbhlabheadhAinaCaeydbgXci4fgQaQRbbgQceaXcrGgXtV86bbaQcu7aX4ceGalfhlaeclfheaAcufgAmbkcualcdtalcFFFFi0EhekascCfhHasaecbyd:m:jjjbHjjjjbbgOBdzascdBd2alcd4alfhXcehAinaAgecethAaeaX6mbkcdhzcbhLascuaecdtgAaecFFFFi0Ecbyd:m:jjjbHjjjjbbgXBdCasciBd2aXcFeaAz:ojjjbhKdnadTmbaecufhYcbh8AindndnaKabaLcdtfgEydbgQc:v;t;h;Ev2aYGgXcdtfgCydbgAcuSmbceheinaOaAcdtfydbaQSmdaXaefhAaecefheaKaAaYGgXcdtfgCydbgAcu9hmbkkaOa8AcdtfaQBdbaCa8ABdba8AhAa8Acefh8AkaEaABdbaLcefgLad9hmbkkaKcbyd1:jjjbH:bjjjbbascdBd2kcbh3aHcualcefgecdtaecFFFFi0Ecbyd:m:jjjbHjjjjbbg5Bdbasa5BdlasazceVgeBd2ascxfaecdtfcuadcitadcFFFFe0Ecbyd:m:jjjbHjjjjbbg8EBdbasa8EBdwasazcdfgeBd2asclfabadalcbz:cjjjbascxfaecdtfcualcdtgealcFFFFi0Eg8Fcbyd:m:jjjbHjjjjbbgABdbasazcifgXBd2ascxfaXcdtfa8Fcbyd:m:jjjbHjjjjbbgaBdbasazclVBd2aAaaaialavaOascxfz:djjjbalcbyd:m:jjjbHjjjjbbhCascxfasyd2ghcdtfaCBdbasahcefgXBd2ascxfaXcdtfa8Fcbyd:m:jjjbHjjjjbbgXBdbasahcdfgQBd2ascxfaQcdtfa8Fcbyd:m:jjjbHjjjjbbgQBdbasahcifggBd2aXcFeaez:ojjjbh8JaQcFeaez:ojjjbh8KdnalTmba8Ecwfh8Lindna5a3gQcefg3cdtfydbgKa5aQcdtgefydbgXSmbaKaX9Rhza8EaXcitfhHa8Kaefh8Ma8JaefhEcbhYindndnaHaYcitfydbg8AaQ9hmbaEaQBdba8MaQBdbxekdna5a8Acdtg8NfgeclfydbgXaeydbgeSmba8EaecitgKfydbaQSmeaXae9Rhyaecu7aXfhLa8LaKfhXcbheinaLaeSmeaecefheaXydbhKaXcwfhXaKaQ9hmbkaeay6meka8Ka8NfgeaQa8AaeydbcuSEBdbaEa8AaQaEydbcuSEBdbkaYcefgYaz9hmbkka3al9hmbkaAhXaahQa8KhKa8JhYcbheindndnaeaXydbg8A9hmbdnaeaQydbg8A9hmbaYydbh8AdnaKydbgLcu9hmba8Acu9hmbaCaefcb86bbxikaCaefhEdnaeaLSmbaea8ASmbaEce86bbxikaEcl86bbxdkdnaeaaa8AcdtgLfydb9hmbdnaKydbgEcuSmbaeaESmbaYydbgzcuSmbaeazSmba8KaLfydbgHcuSmbaHa8ASmba8JaLfydbgLcuSmbaLa8ASmbdnaAaEcdtfydbg8AaAaLcdtfydb9hmba8AaAazcdtfydbgLSmbaLaAaHcdtfydb9hmbaCaefcd86bbxlkaCaefcl86bbxikaCaefcl86bbxdkaCaefcl86bbxekaCaefaCa8AfRbb86bbkaXclfhXaQclfhQaKclfhKaYclfhYalaecefge9hmbkdnaqTmbdndnaOTmbaOheaAhXalhQindnaqaeydbfRbbTmbaCaXydbfcl86bbkaeclfheaXclfhXaQcufgQmbxdkkaAhealhXindnaqRbbTmbaCaeydbfcl86bbkaqcefhqaeclfheaXcufgXmbkkaAhealhQaChXindnaCaeydbfRbbcl9hmbaXcl86bbkaeclfheaXcefhXaQcufgQmbkkamceGTmbaChealhXindnaeRbbce9hmbaecl86bbkaecefheaXcufgXmbkkascxfagcdtfcualcx2alc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbg3BdbasahclfgHBd2a3aialavaOz:ejjjbh8PdndnaDmbcbhgcbh8Lxekcbh8LawhecbhXindnaeIdbJbbbb9ETmbasc;Wbfa8LcdtfaXBdba8Lcefh8LkaeclfheaDaXcefgX9hmbkascxfaHcdtfcua8Lal2gecdtaecFFFFi0Ecbyd:m:jjjbHjjjjbbggBdbasahcvfgHBd2alTmba8LTmbarcd4hEdnaOTmba8Lcdthzcbh8AaghLinaoaOa8AcdtfydbaE2cdtfhYasc;WbfheaLhXa8LhQinaXaYaeydbcdtgKfIdbawaKfIdbNUdbaeclfheaXclfhXaQcufgQmbkaLazfhLa8Acefg8Aal9hmbxdkka8Lcdthzcbh8AaghLinaoa8AaE2cdtfhYasc;WbfheaLhXa8LhQinaXaYaeydbcdtgKfIdbawaKfIdbNUdbaeclfheaXclfhXaQcufgQmbkaLazfhLa8Acefg8Aal9hmbkkascxfaHcdtfcualc8S2gealc;D;O;f8U0EgQcbyd:m:jjjbHjjjjbbgXBdbasaHcefgKBd2aXcbaez:ojjjbhqdndndna8LTmbascxfaKcdtfaQcbyd:m:jjjbHjjjjbbgvBdbasaHcdfgXBd2avcbaez:ojjjb8AascxfaXcdtfcua8Lal2gecltgXaecFFFFb0Ecbyd:m:jjjbHjjjjbbgiBdbasaHcifBd2aicbaXz:ojjjb8AadmexdkcbhvcbhiadTmekcbhYabhXindna3aXclfydbg8Acx2fgeIdba3aXydbgLcx2fgQIdbgI:tg8Ra3aXcwfydbgEcx2fgKIdlaQIdlg8S:tgRNaKIdbaI:tg8UaeIdla8S:tg8VN:tg8Wa8WNa8VaKIdwaQIdwg8X:tg8YNaRaeIdwa8X:tg8VN:tgRaRNa8Va8UNa8Ya8RN:tg8Ra8RNMM:rg8UJbbbb9ETmba8Wa8U:vh8Wa8Ra8U:vh8RaRa8U:vhRkaqaAaLcdtfydbc8S2fgeaRa8U:rg8UaRNNg8VaeIdbMUdbaea8Ra8Ua8RNg8ZNg8YaeIdlMUdlaea8Wa8Ua8WNg80Ng81aeIdwMUdwaea8ZaRNg8ZaeIdxMUdxaea80aRNgBaeIdzMUdzaea80a8RNg80aeIdCMUdCaeaRa8Ua8Wa8XNaRaINa8Sa8RNMM:mg8SNgINgRaeIdKMUdKaea8RaINg8RaeId3MUd3aea8WaINg8WaeIdaMUdaaeaIa8SNgIaeId8KMUd8Kaea8UaeIdyMUdyaqaAa8Acdtfydbc8S2fgea8VaeIdbMUdbaea8YaeIdlMUdlaea81aeIdwMUdwaea8ZaeIdxMUdxaeaBaeIdzMUdzaea80aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdyaqaAaEcdtfydbc8S2fgea8VaeIdbMUdbaea8YaeIdlMUdlaea81aeIdwMUdwaea8ZaeIdxMUdxaeaBaeIdzMUdzaea80aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdyaXcxfhXaYcifgYad6mbkcbhzabhLinabazcdtfh8AcbhXinaCa8AaXc;a1jjbfydbcdtfydbgQfRbbhedndnaCaLaXfydbgKfRbbgYc99fcFeGcpe0mbaec99fcFeGc;:e6mekdnaYcufcFeGce0mba8JaKcdtfydbaQ9hmekdnaecufcFeGce0mba8KaQcdtfydbaK9hmekdnaYcv2aefc:G1jjbfRbbTmbaAaQcdtfydbaAaKcdtfydb0mekJbbacJbbacJbbjZaecFeGceSEaYceSEh80dna3a8AaXc;e1jjbfydbcdtfydbcx2fgeIdwa3aKcx2fgYIdwg8S:tg8Wa3aQcx2fgEIdwa8S:tgRaRNaEIdbaYIdbg8X:tg8Ra8RNaEIdlaYIdlg8V:tg8Ua8UNMMgINa8WaRNaeIdba8X:tg81a8RNa8UaeIdla8V:tg8ZNMMg8YaRN:tg8Wa8WNa81aINa8Ya8RN:tgRaRNa8ZaINa8Ya8UN:tg8Ra8RNMM:rg8UJbbbb9ETmba8Wa8U:vh8Wa8Ra8U:vh8RaRa8U:vhRkaqaAaKcdtfydbc8S2fgeaRa80aI:rNg8UaRNNg8YaeIdbMUdbaea8Ra8Ua8RNg80Ng81aeIdlMUdlaea8Wa8Ua8WNgINg8ZaeIdwMUdwaea80aRNg80aeIdxMUdxaeaIaRNgBaeIdzMUdzaeaIa8RNg83aeIdCMUdCaeaRa8Ua8Wa8SNaRa8XNa8Va8RNMM:mg8SNgINgRaeIdKMUdKaea8RaINg8RaeId3MUd3aea8WaINg8WaeIdaMUdaaeaIa8SNgIaeId8KMUd8Kaea8UaeIdyMUdyaqaAaQcdtfydbc8S2fgea8YaeIdbMUdbaea81aeIdlMUdlaea8ZaeIdwMUdwaea80aeIdxMUdxaeaBaeIdzMUdzaea83aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdykaXclfgXcx9hmbkaLcxfhLazcifgzad6mbka8LTmbcbhLinJbbbbh8Xa3abaLcdtfgeclfydbgEcx2fgXIdwa3aeydbgzcx2fgQIdwg8Z:tg8Ra8RNaXIdbaQIdbgB:tg8Wa8WNaXIdlaQIdlg83:tg8Ua8UNMMg80a3aecwfydbgHcx2fgeIdwa8Z:tgINa8Ra8RaINa8WaeIdbaB:tg8SNa8UaeIdla83:tg8VNMMgRN:tJbbbbJbbjZa80aIaINa8Sa8SNa8Va8VNMMg81NaRaRN:tg8Y:va8YJbbbb9BEg8YNhUa81a8RNaIaRN:ta8YNh85a80a8VNa8UaRN:ta8YNh86a81a8UNa8VaRN:ta8YNh87a80a8SNa8WaRN:ta8YNh88a81a8WNa8SaRN:ta8YNh89a8Wa8VNa8Sa8UN:tgRaRNa8UaINa8Va8RN:tgRaRNa8Ra8SNaIa8WN:tgRaRNMM:rJbbbZNhRagaza8L2gwcdtfhXagaHa8L2g8NcdtfhQagaEa8L2g5cdtfhKa8Z:mh8:a83:mhZaB:mhncbhYa8Lh8AJbbbbh8VJbbbbh8YJbbbbh80Jbbbbh81Jbbbbh8ZJbbbbhBJbbbbh83JbbbbhcJbbbbh9cinasc;WbfaYfgecwfaRa85aKIdbaXIdbgI:tg8UNaUaQIdbaI:tg8SNMg8RNUdbaeclfaRa87a8UNa86a8SNMg8WNUdbaeaRa89a8UNa88a8SNMg8UNUdbaecxfaRa8:a8RNaZa8WNaIana8UNMMMgINUdbaRa8Ra8WNNa81Mh81aRa8Ra8UNNa8ZMh8ZaRa8Wa8UNNaBMhBaRaIaINNa8XMh8XaRa8RaINNa8VMh8VaRa8WaINNa8YMh8YaRa8UaINNa80Mh80aRa8Ra8RNNa83Mh83aRa8Wa8WNNacMhcaRa8Ua8UNNa9cMh9caXclfhXaKclfhKaQclfhQaYczfhYa8Acufg8Ambkavazc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyavaEc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyavaHc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyaiawcltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaia5cltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaia8Ncltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaLcifgLad6mbkkcbhQdndnamcwGgJmbJbbbbh8Vcbh9ecbhocbhhxekcbh9ea8Fcbyd:m:jjjbHjjjjbbhhascxfasyd2gecdtfahBdbasaecefgXBd2ascxfaXcdtfcuahalabadaAz:fjjjbgKcltaKcjjjjiGEcbyd:m:jjjbHjjjjbbgoBdbasaecdfBd2aoaKaha3alz:gjjjbJFFuuh8VaKTmbaoheaKhXinaeIdbgRa8Va8VaR9EEh8VaeclfheaXcufgXmbkaKh9ekasydlhTdnalTmbaTclfheaTydbhKaChXalhYcbhQincbaeydbg8AaK9RaXRbbcpeGEaQfhQaXcefhXaeclfhea8AhKaYcufgYmbkaQce4hQkcuadaQ9RcifgScx2aSc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbhDascxfasyd2g9hcdtfaDBdbasa9hcefgeBd2ascxfaecdtfcuaScdtaScFFFFi0Ecbyd:m:jjjbHjjjjbbgrBdbasa9hcdfgeBd2ascxfaecdtfa8Fcbyd:m:jjjbHjjjjbbgyBdbasa9hcifgeBd2ascxfaecdtfalcbyd:m:jjjbHjjjjbbg9iBdbasa9hclfg6Bd2axaxNa8PJbbjZamclGEgUaUN:vh9cJbbbbhcdnadak9nmbdnaSci6mba8Lclth9kaDcwfh0Jbbbbh83JbbbbhcinasclfabadalaAz:cjjjbabhzcbh8Ecbh8Finaba8FcdtfhHcbheindnaAazaefydbgQcdtgEfydbgYaAaHaec;q1jjbfydbcdtfydbgXcdtgwfydbg8ASmbaCaXfRbbgLcv2aCaQfRbbgKfc;G1jjbfRbbg5aKcv2aLfg8Nc;G1jjbfRbbg8MVcFeGTmbdna8AaY9nmba8Nc:G1jjbfRbbcFeGmekaKcufhYdnaKaL9hmbaYcFeGce0mba8JaEfydbaX9hmekdndnaKclSmbaLcl9hmekdnaYcFeGce0mba8JaEfydbaX9hmdkaLcufcFeGce0mba8KawfydbaQ9hmekaDa8Ecx2fgKaXaQa8McFeGgYEBdlaKaQaXaYEBdbaKaYa5Gcb9hBdwa8Ecefh8Ekaeclfgecx9hmbkdna8Fcifg8Fad9pmbazcxfhza8EcifaS9nmekka8ETmdcbhLinaqaAaDaLcx2fgKydbgYcdtgzfydbc8S2fgeIdwa3aKydlg8Acx2fgXIdwg8WNaeIdzaXIdbg8UNaeIdaMgRaRMMa8WNaeIdlaXIdlgINaeIdCa8WNaeId3MgRaRMMaINaeIdba8UNaeIdxaINaeIdKMgRaRMMa8UNaeId8KMMM:lhRJbbbbJbbjZaeIdyg8R:va8RJbbbb9BEh8RdndnaKydwgEmbJFFuuh8YxekJbbbbJbbjZaqaAa8Acdtfydbc8S2fgeIdyg8S:va8SJbbbb9BEaeIdwa3aYcx2fgXIdwg8SNaeIdzaXIdbg8XNaeIdaMg8Ya8YMMa8SNaeIdlaXIdlg8YNaeIdCa8SNaeId3Mg8Sa8SMMa8YNaeIdba8XNaeIdxa8YNaeIdKMg8Sa8SMMa8XNaeId8KMMM:lNh8Yka8RaRNh80dna8LTmbavaYc8S2fgQIdwa8WNaQIdza8UNaQIdaMgRaRMMa8WNaQIdlaINaQIdCa8WNaQId3MgRaRMMaINaQIdba8UNaQIdxaINaQIdKMgRaRMMa8UNaQId8KMMMhRaga8Aa8L2gHcdtfhXaiaYa8L2gwcltfheaQIdyh8Sa8LhQinaXIdbg8Ra8Ra8SNaecxfIdba8WaecwfIdbNa8UaeIdbNaIaeclfIdbNMMMg8Ra8RM:tNaRMhRaXclfhXaeczfheaQcufgQmbkdndnaEmbJbbbbh8Rxekava8Ac8S2fgQIdwa3aYcx2fgeIdwg8UNaQIdzaeIdbgINaQIdaMg8Ra8RMMa8UNaQIdlaeIdlg8SNaQIdCa8UNaQId3Mg8Ra8RMMa8SNaQIdbaINaQIdxa8SNaQIdKMg8Ra8RMMaINaQId8KMMMh8RagawcdtfhXaiaHcltfheaQIdyh8Xa8LhQinaXIdbg8Wa8Wa8XNaecxfIdba8UaecwfIdbNaIaeIdbNa8SaeclfIdbNMMMg8Wa8WM:tNa8RMh8RaXclfhXaeczfheaQcufgQmbka8R:lh8Rka80aR:lMh80a8Ya8RMh8YaCaYfRbbcd9hmbdna8Ka8Ja8Jazfydba8ASEaaazfydbgHcdtfydbgzcu9hmbaaa8AcdtfydbhzkavaHc8S2fgQIdwa3azcx2fgeIdwg8WNaQIdzaeIdbg8UNaQIdaMgRaRMMa8WNaQIdlaeIdlgINaQIdCa8WNaQId3MgRaRMMaINaQIdba8UNaQIdxaINaQIdKMgRaRMMa8UNaQId8KMMMhRagaza8L2gwcdtfhXaiaHa8L2g8NcltfheaQIdyh8Sa8LhQinaXIdbg8Ra8Ra8SNaecxfIdba8WaecwfIdbNa8UaeIdbNaIaeclfIdbNMMMg8Ra8RM:tNaRMhRaXclfhXaeczfheaQcufgQmbkdndnaEmbJbbbbh8Rxekavazc8S2fgQIdwa3aHcx2fgeIdwg8UNaQIdzaeIdbgINaQIdaMg8Ra8RMMa8UNaQIdlaeIdlg8SNaQIdCa8UNaQId3Mg8Ra8RMMa8SNaQIdbaINaQIdxa8SNaQIdKMg8Ra8RMMaINaQId8KMMMh8Raga8NcdtfhXaiawcltfheaQIdyh8Xa8LhQinaXIdbg8Wa8Wa8XNaecxfIdba8UaecwfIdbNaIaeIdbNa8SaeclfIdbNMMMg8Wa8WM:tNa8RMh8RaXclfhXaeczfheaQcufgQmbka8R:lh8Rka80aR:lMh80a8Ya8RMh8YkaKa80a8Ya80a8Y9FgeEUdwaKa8AaYaeaETVgeEBdlaKaYa8AaeEBdbaLcefgLa8E9hmbkasc;Wbfcbcj;qbz:ojjjb8Aa0hea8EhXinasc;WbfaeydbcA4cF8FGgQcFAaQcFA6EcdtfgQaQydbcefBdbaecxfheaXcufgXmbkcbhecbhXinasc;WbfaefgQydbhKaQaXBdbaKaXfhXaeclfgecj;qb9hmbkcbhea0hXinasc;WbfaXydbcA4cF8FGgQcFAaQcFA6EcdtfgQaQydbgQcefBdbaraQcdtfaeBdbaXcxfhXa8Eaecefge9hmbkadak9RgQci9Uh9mdnalTmbcbheayhXinaXaeBdbaXclfhXalaecefge9hmbkkcbh9na9icbalz:ojjjbh8FaQcO9Uh9oa9mce4h9pasydwh9qcbh8Mcbh5dninaDara5cdtfydbcx2fg8NIdwgRa9c9Emea8Ma9m9pmeJFFuuh8Rdna9pa8E9pmbaDara9pcdtfydbcx2fIdwJbb;aZNh8RkdnaRa8R9ETmbaRac9ETmba8Ma9o0mdkdna8FaAa8NydlgHcdtg9rfydbgKfg9sRbba8FaAa8Nydbgzcdtg9tfydbgefg9uRbbVmbaCazfRbbh9vdnaTaecdtfgXclfydbgQaXydbgXSmbaQaX9RhYa3aKcx2fhLa3aecx2fhEa9qaXcitfhecbhXcehwdnindnayaeydbcdtfydbgQaKSmbayaeclfydbcdtfydbg8AaKSmbaQa8ASmba3a8Acx2fg8AIdba3aQcx2fgQIdbg8W:tgRaEIdlaQIdlg8U:tg8XNaEIdba8W:tg8Ya8AIdla8U:tg8RN:tgIaRaLIdla8U:tg80NaLIdba8W:tg81a8RN:tg8UNa8RaEIdwaQIdwg8S:tg8ZNa8Xa8AIdwa8S:tg8WN:tg8Xa8RaLIdwa8S:tgBNa80a8WN:tg8RNa8Wa8YNa8ZaRN:tg8Sa8Wa81NaBaRN:tgRNMMaIaINa8Xa8XNa8Sa8SNMMa8Ua8UNa8Ra8RNaRaRNMMN:rJbbj8:N9FmdkaecwfheaXcefgXaY6hwaYaX9hmbkkawceGTmba9pcefh9pxekdndndndna9vc9:fPdebdkazheinayaecdtgefaHBdbaaaefydbgeaz9hmbxikkdna8Ka8Ja8Ja9tfydbaHSEaaa9tfydbgzcdtfydbgecu9hmbaaa9rfydbhekaya9tfaHBdbaehHkayazcdtfaHBdbka9uce86bba9sce86bba8NIdwgRacacaR9DEhca9ncefh9ncecda9vceSEa8Mfh8Mka5cefg5a8E9hmbkka9nTmddnalTmbcbh8AcbhEindnayaEcdtgefydbgQaESmbaAaQcdtfydbhzdnaEaAaefydb9hgHmbaqazc8S2fgeaqaEc8S2fgXIdbaeIdbMUdbaeaXIdlaeIdlMUdlaeaXIdwaeIdwMUdwaeaXIdxaeIdxMUdxaeaXIdzaeIdzMUdzaeaXIdCaeIdCMUdCaeaXIdKaeIdKMUdKaeaXId3aeId3MUd3aeaXIdaaeIdaMUdaaeaXId8KaeId8KMUd8KaeaXIdyaeIdyMUdyka8LTmbavaQc8S2fgeavaEc8S2gwfgXIdbaeIdbMUdbaeaXIdlaeIdlMUdlaeaXIdwaeIdwMUdwaeaXIdxaeIdxMUdxaeaXIdzaeIdzMUdzaeaXIdCaeIdCMUdCaeaXIdKaeIdKMUdKaeaXId3aeId3MUd3aeaXIdaaeIdaMUdaaeaXId8KaeId8KMUd8KaeaXIdyaeIdyMUdya9kaQ2hLaihXa8LhKinaXaLfgeaXa8AfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaHmbJbbbbJbbjZaqawfgeIdygR:vaRJbbbb9BEaeIdwa3azcx2fgXIdwgRNaeIdzaXIdbg8RNaeIdaMg8Wa8WMMaRNaeIdlaXIdlg8WNaeIdCaRNaeId3MgRaRMMa8WNaeIdba8RNaeIdxa8WNaeIdKMgRaRMMa8RNaeId8KMMM:lNgRa83a83aR9DEh83ka8Aa9kfh8AaEcefgEal9hmbkcbhXa8JheindnaeydbgQcuSmbdnaXayaQcdtgKfydbgQ9hmbcuhQa8JaKfydbgKcuSmbayaKcdtfydbhQkaeaQBdbkaeclfhealaXcefgX9hmbkcbhXa8KheindnaeydbgQcuSmbdnaXayaQcdtgKfydbgQ9hmbcuhQa8KaKfydbgKcuSmbayaKcdtfydbhQkaeaQBdbkaeclfhealaXcefgX9hmbkka83aca8LEh83cbhKabhecbhYindnayaeydbcdtfydbgXayaeclfydbcdtfydbgQSmbaXayaecwfydbcdtfydbg8ASmbaQa8ASmbabaKcdtfgLaXBdbaLcwfa8ABdbaLclfaQBdbaKcifhKkaecxfheaYcifgYad6mbkdndnaJTmbaKak9nmba8Va839FTmbcbhdabhecbhXindnaoahaeydbgQcdtfydbcdtfIdba839ETmbabadcdtfgYaQBdbaYclfaeclfydbBdbaYcwfaecwfydbBdbadcifhdkaecxfheaXcifgXaK6mbkJFFuuh8Va9eTmeaohea9ehXJFFuuhRinaeIdbg8RaRaRa8R9EEg8WaRa8Ra839EgQEhRa8Wa8VaQEh8VaeclfheaXcufgXmbxdkkaKhdkadak0mbxdkkasclfabadalaAz:cjjjbkdndnadak0mbadhXxekdnaJmbadhXxekdna8Va9c9FmbadhXxekina8VJbb;aZNgRa9caRa9c9DEh8WJbbbbhRdna9eTmbaohea9ehAinaeIdbg8RaRa8Ra8W9FEaRa8RaR9EEhRaeclfheaAcufgAmbkkcbhXabhecbhAindnaoahaeydbgQcdtfydbcdtfIdba8W9ETmbabaXcdtfgKaQBdbaKclfaeclfydbBdbaKcwfaecwfydbBdbaXcifhXkaecxfheaAcifgAad6mbkJFFuuh8Vdna9eTmbaohea9ehAJFFuuh8RinaeIdbg8Ua8Ra8Ra8U9EEgIa8Ra8Ua8W9EgQEh8RaIa8VaQEh8VaeclfheaAcufgAmbkkdnaXad9hmbadhXxdkaRacacaR9DEhcaXak9nmeaXhda8Va9c9FmbkkdnamcjjjjlGTmbaOmbaXTmbcbh8AabheinaCaeydbgKfRbbc3thLaecwfgEydbhAdndna8JaKcdtgHfydbaeclfgzydbgQSmbcbhYa8KaQcdtfydbaK9hmekcjjjj94hYkaeaLaYVaKVBdbaCaQfRbbc3thLdndna8JaQcdtfydbaASmbcbhYa8KaAcdtfydbaQ9hmekcjjjj94hYkazaLaYVaQVBdbaCaAfRbbc3thYdndna8JaAcdtfydbaKSmbcbhQa8KaHfydbaA9hmekcjjjj94hQkaEaYaQVaAVBdbaecxfhea8Acifg8AaX6mbkkdnaOTmbaXTmbaXheinabaOabydbcdtfydbBdbabclfhbaecufgembkkdnaPTmbaPaUac:rNUdbka9hcdtascxffcxfhednina6Tmeaeydbcbyd1:jjjbH:bjjjbbaec98fhea6cufh6xbkkasc;W;qbf8KjjjjbaXk;Yieouabydlhvabydbclfcbaicdtz:ojjjbhoadci9UhrdnadTmbdnalTmbaehwadhDinaoalawydbcdtfydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbxdkkaehwadhDinaoawydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbkkdnaiTmbcbhDaohwinawydbhqawaDBdbawclfhwaqaDfhDaicufgimbkkdnadci6mbinaecwfydbhwaeclfydbhDaeydbhidnalTmbalawcdtfydbhwalaDcdtfydbhDalaicdtfydbhikavaoaicdtfgqydbcitfaDBdbavaqydbcitfawBdlaqaqydbcefBdbavaoaDcdtfgqydbcitfawBdbavaqydbcitfaiBdlaqaqydbcefBdbavaoawcdtfgwydbcitfaiBdbavawydbcitfaDBdlawawydbcefBdbaecxfhearcufgrmbkkabydbcbBdbk:todDue99aicd4aifhrcehwinawgDcethwaDar6mbkcuaDcdtgraDcFFFFi0Ecbyd:m:jjjbHjjjjbbhwaoaoyd9GgqcefBd9GaoaqcdtfawBdbawcFearz:ojjjbhkdnaiTmbalcd4hlaDcufhxcbhminamhDdnavTmbavamcdtfydbhDkcbadaDal2cdtfgDydlgwawcjjjj94SEgwcH4aw7c:F:b:DD2cbaDydbgwawcjjjj94SEgwcH4aw7c;D;O:B8J27cbaDydwgDaDcjjjj94SEgDcH4aD7c:3F;N8N27axGhwamcdthPdndndnavTmbakawcdtfgrydbgDcuSmeadavaPfydbal2cdtfgsIdbhzcehqinaqhrdnadavaDcdtfydbal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmlkarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbxdkkakawcdtfgrydbgDcuSmbadamal2cdtfgsIdbhzcehqinaqhrdnadaDal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmikarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbkkaramBdbamhDkabaPfaDBdbamcefgmai9hmbkkakcbyd1:jjjbH:bjjjbbaoaoyd9GcufBd9GdnaeTmbaiTmbcbhDaehwinawaDBdbawclfhwaiaDcefgD9hmbkcbhDaehwindnaDabydbgrSmbawaearcdtfgrydbBdbaraDBdbkawclfhwabclfhbaiaDcefgD9hmbkkk;Qodvuv998Jjjjjbca9Rgvczfcwfcbyd11jjbBdbavcb8Pdj1jjb83izavcwfcbydN1jjbBdbavcb8Pd:m1jjb83ibdnadTmbaicd4hodnabmbdnalTmbcbhrinaealarcdtfydbao2cdtfhwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkarcefgrad9hmbxikkaocdthrcbhwincbhiinavczfaifgDaeaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkaearfheawcefgwad9hmbxdkkdnalTmbcbhrinabarcx2fgiaealarcdtfydbao2cdtfgwIdbUdbaiawIdlUdlaiawIdwUdwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkarcefgrad9hmbxdkkaocdthlcbhraehwinabarcx2fgiaearao2cdtfgDIdbUdbaiaDIdlUdlaiaDIdwUdwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkawalfhwarcefgrad9hmbkkJbbbbavIdbavIdzgk:tgqaqJbbbb9DEgqavIdlavIdCgx:tgmamaq9DEgqavIdwavIdKgm:tgPaPaq9DEhPdnabTmbadTmbJbbbbJbbjZaP:vaPJbbbb9BEhqinabaqabIdbak:tNUdbabclfgvaqavIdbax:tNUdbabcwfgvaqavIdbam:tNUdbabcxfhbadcufgdmbkkaPk:ZlewudnaeTmbcbhvabhoinaoavBdbaoclfhoaeavcefgv9hmbkkdnaiTmbcbhrinadarcdtfhwcbhDinalawaDcdtgvc;a1jjbfydbcdtfydbcdtfydbhodnabalawavfydbcdtfydbgqcdtfgkydbgvaqSmbinakabavgqcdtfgxydbgvBdbaxhkaqav9hmbkkdnabaocdtfgkydbgvaoSmbinakabavgocdtfgxydbgvBdbaxhkaoav9hmbkkdnaqaoSmbabaqaoaqao0Ecdtfaqaoaqao6EBdbkaDcefgDci9hmbkarcifgrai6mbkkdnaembcbskcbhxindnalaxcdtgvfydbax9hmbaxhodnabavfgDydbgvaxSmbaDhqinaqabavgocdtfgkydbgvBdbakhqaoav9hmbkkaDaoBdbkaxcefgxae9hmbkcbhvabhocbhkindndnavalydbgq9hmbdnavaoydbgq9hmbaoakBdbakcefhkxdkaoabaqcdtfydbBdbxekaoabaqcdtfydbBdbkaoclfhoalclfhlaeavcefgv9hmbkakk;Jiilud99duabcbaecltz:ojjjbhvdnalTmbadhoaihralhwinarcwfIdbhDarclfIdbhqavaoydbcltfgkarIdbakIdbMUdbakclfgxaqaxIdbMUdbakcwfgxaDaxIdbMUdbakcxfgkakIdbJbbjZMUdbaoclfhoarcxfhrawcufgwmbkkdnaeTmbavhraehkinarcxfgoIdbhDaocbBdbararIdbJbbbbJbbjZaD:vaDJbbbb9BEgDNUdbarclfgoaDaoIdbNUdbarcwfgoaDaoIdbNUdbarczfhrakcufgkmbkkdnalTmbinavadydbcltfgrcxfgkaicwfIdbarcwfIdb:tgDaDNaiIdbarIdb:tgDaDNaiclfIdbarclfIdb:tgDaDNMMgDakIdbgqaqaD9DEUdbadclfhdaicxfhialcufglmbkkdnaeTmbavcxfhrinabarIdbUdbarczfhrabclfhbaecufgembkkk8MbabaeadaialavcbcbcbcbcbaoarawaDz:bjjjbk8MbabaeadaialavaoarawaDaqakaxamaPz:bjjjbk:DCoDud99rue99iul998Jjjjjbc;Wb9Rgw8KjjjjbdndnarmbcbhDxekawcxfcbc;Kbz:ojjjb8Aawcuadcx2adc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbgqBdxawceBd2aqaeadaicbz:ejjjb8AawcuadcdtadcFFFFi0Egkcbyd:m:jjjbHjjjjbbgxBdzawcdBd2adcd4adfhmceheinaegicetheaiam6mbkcbhPawcuaicdtgsaicFFFFi0Ecbyd:m:jjjbHjjjjbbgzBdCawciBd2dndnar:ZgH:rJbbbZMgO:lJbbb9p9DTmbaO:Ohexekcjjjj94hekaicufhAc:bwhmcbhCadhXcbhQinaChLaeamgKcufaeaK9iEaPgDcefaeaD9kEhYdndnadTmbaYcuf:YhOaqhiaxheadhmindndnaiIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhCxekcjjjj94hCkaCcCthCdndnaiclfIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhExekcjjjj94hEkaEcqtaCVhCdndnaicwfIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhExekcjjjj94hEkaeaCaEVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:ojjjbh3cbh5cbhPindna3axaPcdtfydbgCcm4aC7c:v;t;h;Ev2gics4ai7aAGgmcdtfgEydbgecuSmbaeaCSmbcehiina3amaifaAGgmcdtfgEydbgecuSmeaicefhiaeaC9hmbkkaEaCBdba5aecuSfh5aPcefgPad9hmbxdkkazcFeasz:ojjjb8Acbh5kaDaYa5ar0giEhPaLa5aiEhCdna5arSmbaYaKaiEgmaP9Rcd9imbdndnaQcl0mbdnaX:ZgOaL:Zg8A:taY:Yg8EaD:Y:tg8Fa8EaK:Y:tgaa5:ZghaH:tNNNaOaH:taaNa8Aah:tNa8AaH:ta8FNahaO:tNM:va8EMJbbbZMgO:lJbbb9p9DTmbaO:Ohexdkcjjjj94hexekaPamfcd9Theka5aXaiEhXaQcefgQcs9hmekkdndnaCmbcihicbhDxekcbhiawakcbyd:m:jjjbHjjjjbbg5BdKawclBd2aPcuf:Yh8AdndnadTmbaqhiaxheadhmindndnaiIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhCxekcjjjj94hCkaCcCthCdndnaiclfIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhExekcjjjj94hEkaEcqtaCVhCdndnaicwfIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhExekcjjjj94hEkaeaCaEVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:ojjjbh3cbhDcbhYindndndna3axaYcdtgKfydbgCcm4aC7c:v;t;h;Ev2gics4ai7aAGgmcdtfgEydbgecuSmbcehiinaxaecdtgefydbaCSmdamaifheaicefhia3aeaAGgmcdtfgEydbgecu9hmbkkaEaYBdbaDhiaDcefhDxeka5aefydbhika5aKfaiBdbaYcefgYad9hmbkcuaDc32giaDc;j:KM;jb0EhexekazcFeasz:ojjjb8AcbhDcbhekawaecbyd:m:jjjbHjjjjbbgeBd3awcvBd2aecbaiz:ojjjbhEavcd4hKdnadTmbdnalTmbaKcdth3a5hCaqhealhmadhAinaEaCydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiamIdbaiIdxMUdxaiamclfIdbaiIdzMUdzaiamcwfIdbaiIdCMUdCaiaiIdKJbbjZMUdKaCclfhCaecxfheama3fhmaAcufgAmbxdkka5hmaqheadhCinaEamydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaiIdxJbbbbMUdxaiaiIdzJbbbbMUdzaiaiIdCJbbbbMUdCaiaiIdKJbbjZMUdKamclfhmaecxfheaCcufgCmbkkdnaDTmbaEhiaDheinaiaiIdbJbbbbJbbjZaicKfIdbgO:vaOJbbbb9BEgONUdbaiclfgmaOamIdbNUdbaicwfgmaOamIdbNUdbaicxfgmaOamIdbNUdbaiczfgmaOamIdbNUdbaicCfgmaOamIdbNUdbaic3fhiaecufgembkkcbhCawcuaDcdtgYaDcFFFFi0Egicbyd:m:jjjbHjjjjbbgeBdaawcoBd2awaicbyd:m:jjjbHjjjjbbg3Bd8KaecFeaYz:ojjjbhxdnadTmbJbbjZJbbjZa8A:vaPceSEaoNgOaONh8AaKcdthPalheina8Aaec;81jjbalEgmIdwaEa5ydbgAc32fgiIdC:tgOaONamIdbaiIdx:tgOaONamIdlaiIdz:tgOaONMMNaqcwfIdbaiIdw:tgOaONaqIdbaiIdb:tgOaONaqclfIdbaiIdl:tgOaONMMMhOdndnaxaAcdtgifgmydbcuSmba3aifIdbaO9ETmekamaCBdba3aifaOUdbka5clfh5aqcxfhqaeaPfheadaCcefgC9hmbkkabaxaYz:njjjb8AcrhikaicdthiinaiTmeaic98fgiawcxffydbcbyd1:jjjbH:bjjjbbxbkkawc;Wbf8KjjjjbaDk:Ydidui99ducbhi8Jjjjjbca9Rglczfcwfcbyd11jjbBdbalcb8Pdj1jjb83izalcwfcbydN1jjbBdbalcb8Pd:m1jjb83ibdndnaembJbbjFhvJbbjFhoJbbjFhrxekadcd4cdthwincbhdinalczfadfgDabadfIdbgvaDIdbgoaoav9EEUdbaladfgDavaDIdbgoaoav9DEUdbadclfgdcx9hmbkabawfhbaicefgiae9hmbkalIdwalIdK:thralIdlalIdC:thoalIdbalIdz:thvkJbbbbavavJbbbb9DEgvaoaoav9DEgvararav9DEk9DeeuabcFeaicdtz:ojjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk9teiucbcbyd:q:jjjbgeabcifc98GfgbBd:q:jjjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;teeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiaeydlBdlaiaeydwBdwaiaeydxBdxaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk:3eedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdxaialBdwaialBdlaialBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd:q:jjjbgeabcrfc94GfgbBd:q:jjjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik9:eiuZbhedndncbyd:q:jjjbgdaecztgi9nmbcuheadai9RcFFifcz4nbcuSmekadhekcbabae9Rcifc98Gcbyd:q:jjjbfgdBd:q:jjjbdnadZbcztge9nmbadae9RcFFifcz4nb8Akkk:Iedbcjwk1eFFuuFFuuFFuuFFuFFFuFFFuFbbbbbbbbeeebeebebbeeebebbbbbebebbbbbbbbbebbbdbbbbbbbebbbebbbdbbbbbbbbbbbeeeeebebbebbebebbbeebbbbbbbbbbbbbbbbbbbbbc1Dkxebbbdbbb:GNbb",e=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var t,n=WebAssembly.instantiate(i(s),{}).then(function(f){t=f.instance,t.exports.__wasm_call_ctors()});function i(f){for(var g=new Uint8Array(f.length),b=0;b<f.length;++b){var m=f.charCodeAt(b);g[b]=m>96?m-97:m>64?m-39:m+4}for(var y=0,b=0;b<f.length;++b)g[y++]=g[b]<60?e[g[b]]:(g[b]-60)*64+g[++b];return g.buffer.slice(0,y)}function r(f){if(!f)throw new Error("Assertion failed")}function a(f){return new Uint8Array(f.buffer,f.byteOffset,f.byteLength)}function o(f,g,b){var m=t.exports.sbrk,y=m(g.length*4),v=m(b*4),x=new Uint8Array(t.exports.memory.buffer),_=a(g);x.set(_,y);var S=f(v,y,g.length,b);x=new Uint8Array(t.exports.memory.buffer);var E=new Uint32Array(b);new Uint8Array(E.buffer).set(x.subarray(v,v+b*4)),_.set(x.subarray(y,y+g.length*4)),m(y-m(0));for(var A=0;A<g.length;++A)g[A]=E[g[A]];return[E,S]}function c(f){for(var g=0,b=0;b<f.length;++b){var m=f[b];g=g<m?m:g}return g}function l(f,g,b,m,y,v,x,_,S){var E=t.exports.sbrk,A=E(4),w=E(b*4),M=E(y*v),T=E(b*4),R=new Uint8Array(t.exports.memory.buffer);R.set(a(m),M),R.set(a(g),T);var k=f(w,T,b,M,y,v,x,_,S,A);R=new Uint8Array(t.exports.memory.buffer);var I=new Uint32Array(k);a(I).set(R.subarray(w,w+k*4));var P=new Float32Array(1);return a(P).set(R.subarray(A,A+4)),E(A-E(0)),[I,P[0]]}function h(f,g,b,m,y,v,x,_,S,E,A,w,M){var T=t.exports.sbrk,R=T(4),k=T(b*4),I=T(y*v),P=T(y*_),B=T(S.length*4),F=T(b*4),X=E?T(y):0,q=new Uint8Array(t.exports.memory.buffer);q.set(a(m),I),q.set(a(x),P),q.set(a(S),B),q.set(a(g),F),E&&q.set(a(E),X);var G=f(k,F,b,I,y,v,P,_,B,S.length,X,A,w,M,R);q=new Uint8Array(t.exports.memory.buffer);var K=new Uint32Array(G);a(K).set(q.subarray(k,k+G*4));var D=new Float32Array(1);return a(D).set(q.subarray(R,R+4)),T(R-T(0)),[K,D[0]]}function d(f,g,b,m){var y=t.exports.sbrk,v=y(b*m),x=new Uint8Array(t.exports.memory.buffer);x.set(a(g),v);var _=f(v,b,m);return y(v-y(0)),_}function u(f,g,b,m,y,v,x,_){var S=t.exports.sbrk,E=S(_*4),A=S(b*m),w=S(b*v),M=new Uint8Array(t.exports.memory.buffer);M.set(a(g),A),y&&M.set(a(y),w);var T=f(E,A,b,m,w,v,x,_);M=new Uint8Array(t.exports.memory.buffer);var R=new Uint32Array(T);return a(R).set(M.subarray(E,E+T*4)),S(E-S(0)),R}var p={LockBorder:1,Sparse:2,ErrorAbsolute:4,Prune:8,_InternalDebug:1<<30};return{ready:n,supported:!0,compactMesh:function(f){r(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),r(f.length%3==0);var g=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f);return o(t.exports.meshopt_optimizeVertexFetchRemap,g,c(f)+1)},simplify:function(f,g,b,m,y,v){r(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),r(f.length%3==0),r(g instanceof Float32Array),r(g.length%b==0),r(b>=3),r(m>=0&&m<=f.length),r(m%3==0),r(y>=0);for(var x=0,_=0;_<(v?v.length:0);++_)r(v[_]in p),x|=p[v[_]];var S=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f),E=l(t.exports.meshopt_simplify,S,f.length,g,g.length/b,b*4,m,y,x);return E[0]=f instanceof Uint32Array?E[0]:new f.constructor(E[0]),E},simplifyWithAttributes:function(f,g,b,m,y,v,x,_,S,E){r(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),r(f.length%3==0),r(g instanceof Float32Array),r(g.length%b==0),r(b>=3),r(m instanceof Float32Array),r(m.length%y==0),r(y>=0),r(x==null||x instanceof Uint8Array),r(x==null||x.length==g.length/b),r(_>=0&&_<=f.length),r(_%3==0),r(S>=0),r(Array.isArray(v)),r(y>=v.length),r(v.length<=32);for(var A=0;A<v.length;++A)r(v[A]>=0);for(var w=0,A=0;A<(E?E.length:0);++A)r(E[A]in p),w|=p[E[A]];var M=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f),T=h(t.exports.meshopt_simplifyWithAttributes,M,f.length,g,g.length/b,b*4,m,y*4,new Float32Array(v),x?new Uint8Array(x):null,_,S,w);return T[0]=f instanceof Uint32Array?T[0]:new f.constructor(T[0]),T},getScale:function(f,g){return r(f instanceof Float32Array),r(f.length%g==0),r(g>=3),d(t.exports.meshopt_simplifyScale,f,f.length/g,g*4)},simplifyPoints:function(f,g,b,m,y,v){return r(f instanceof Float32Array),r(f.length%g==0),r(g>=3),r(b>=0&&b<=f.length/g),m?(r(m instanceof Float32Array),r(m.length%y==0),r(y>=3),r(f.length/g==m.length/y),u(t.exports.meshopt_simplifyPoints,f,f.length/g,g*4,m,y*4,v,b)):u(t.exports.meshopt_simplifyPoints,f,f.length/g,g*4,void 0,0,0,b)}}}();async function Mh(s){if(s.previewFaces=0,!(!s.previewIndices||s.f<65e3||!ba.supported))try{await ba.ready;let e=Math.min(.55,62e3/s.f),t=0;for(let n=0;n<s.parts.length;++n){let i=s.parts[n],r=s.indices.subarray(3*i.first,3*(i.first+i.faces)),a=Math.max(240,Math.round(i.faces*e)),o=r;if(a<i.faces*.82){let c=Uint32Array.from(r,d=>d-i.begin),l=s.pose.subarray(3*i.begin,3*(i.begin+i.v)),[h]=ba.simplify(c,l,3,3*a,.009,["LockBorder"]);if(h.length>=3&&h.length%3===0&&h.length<r.length&&h.every(d=>d<i.v)){for(let d=0;d<h.length;d++)h[d]+=i.begin;o=h}}s.previewIndices.set(o,t*3),s.previewRanges[n*2]=t,s.previewRanges[n*2+1]=o.length/3,t+=o.length/3}t<s.f*.95&&(s.previewFaces=t,s.e.ch_compact&&(s.compact=Ym(s)))}catch(e){console.warn("Using full-resolution topology.",e)}}function Ym(s){let e=s.previewIndices.subarray(0,s.previewFaces*3),t=new Uint8Array(s.n);for(let h=0;h<e.length;h++)t[e[h]]=1;let n=0;for(let h=0;h<t.length;h++)n+=t[h];if(!n||n>Math.min(16e4,Math.floor(s.n/2)))return null;let i=new Int32Array(s.e.memory.buffer,s.e.ch_ptr(32),n),r=new Float32Array(s.e.memory.buffer,s.e.ch_ptr(33),n*7),a=new Uint32Array(n),o=new Float32Array(2*n),c=new Uint32Array(s.n);for(let h=0,d=0;h<s.n;++h)t[h]&&(i[d]=h,c[h]=d,a[d]=s.colors[h],o[2*d]=s.uvs[2*h],o[2*d+1]=s.uvs[2*h+1],++d);let l=e.map(h=>c[h]);return s.e.ch_compact(n)!==n?null:{ids:i,indices:l,stream:r,colors:a,uvs:o}}var Sh=function(){"use strict";var s="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q;iekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq:P8Yqdbk;3sezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhDcbhqinaqae9pmeaDaeaq9RaqaDfae6Egkcsfgocl4cifcd4hxdndndndnaoc9WGgmTmbcbhPcehsawcjdfhzalhHinaraH9Rax6midnaraHaxfgl9RcK6mbczhoinawcj;cbfaogifgoc9WfhOdndndndndnaHaic9WfgAco4fRbbaAci4coG4ciGPlbedibkaO9cb83ibaOcwf9cb83ibxikaOalRblalRbbgAco4gCaCciSgCE86bbaocGfalclfaCfgORbbaAcl4ciGgCaCciSgCE86bbaocVfaOaCfgORbbaAcd4ciGgCaCciSgCE86bbaoc7faOaCfgORbbaAciGgAaAciSgAE86bbaoctfaOaAfgARbbalRbegOco4gCaCciSgCE86bbaoc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc93faAaCfgARbbaOciGgOaOciSgOE86bbaoc94faAaOfgARbbalRbdgOco4gCaCciSgCE86bbaoc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc97faAaCfgARbbaOciGgOaOciSgOE86bbaoc98faAaOfgORbbalRbiglco4gAaAciSgAE86bbaoc99faOaAfgORbbalcl4ciGgAaAciSgAE86bbaoc9:faOaAfgORbbalcd4ciGgAaAciSgAE86bbaocufaOaAfgoRbbalciGglalciSglE86bbaoalfhlxdkaOalRbwalRbbgAcl4gCaCcsSgCE86bbaocGfalcwfaCfgORbbaAcsGgAaAcsSgAE86bbaocVfaOaAfgORbbalRbegAcl4gCaCcsSgCE86bbaoc7faOaCfgORbbaAcsGgAaAcsSgAE86bbaoctfaOaAfgORbbalRbdgAcl4gCaCcsSgCE86bbaoc91faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc4faOaAfgORbbalRbigAcl4gCaCcsSgCE86bbaoc93faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc94faOaAfgORbbalRblgAcl4gCaCcsSgCE86bbaoc95faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc96faOaAfgORbbalRbvgAcl4gCaCcsSgCE86bbaoc97faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc98faOaAfgORbbalRbogAcl4gCaCcsSgCE86bbaoc99faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc9:faOaAfgORbbalRbrglcl4gAaAcsSgAE86bbaocufaOaAfgoRbbalcsGglalcsSglE86bbaoalfhlxekaOal8Pbb83bbaOcwfalcwf8Pbb83bbalczfhlkdnaiam9pmbaiczfhoaral9RcL0mekkaiam6mialTmidnakTmbawaPfRbbhOcbhoazhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkkazcefhzaPcefgPad6hsalhHaPad9hmexvkkcbhlasceGmdxikalaxad2fhCdnakTmbcbhHcehsawcjdfhminaral9Rax6mialTmdalaxfhlawaHfRbbhOcbhoamhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkamcefhmaHcefgHad6hsaHad9hmbkaChlxikcbhocehsinaral9Rax6mdalTmealaxfhlaocefgoad6hsadao9hmbkaChlxdkcbhlasceGTmekc9:hoxikabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqalmbkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;ebf8Kjjjjbaok;yzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;siliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabavcefciGaiVcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:Ohkxekcjjjj94hkkabavcdfciGaiVcetfak87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:Ohqxekcjjjj94hqkabavcufciGaiVcetfaq87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohqxekcjjjj94hqkabavciGaiVcetfaq87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2geTmbinababydbgdcwtcw91:Yadce91cjjj;8ifcjjj98G::NUdbabclfhbaecufgembkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaiczfhiaeczfheadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklz9Kbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q;Aekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq;t9tqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk;h8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhwcbhDinaDae9pmeawaeaD9RaDawfae6Egqcsfgoc9WGgkci2hxakcethmaocl4cifcd4hPabaDad2fhscbhzdnincehHalhOcbhAdninaraO9RaP6miavcj;cbfaAak2fhCaOaPfhlcbhidnakc;ab6mbaral9Rc;Gb6mbcbhoinaCaofhidndndndndnaOaoco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklbalczfhlkdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklzalczfhlkdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklaalczfhlkdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalclfaYpQbfaXc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalcwfaYpQbfaXc:q:yjjbfRbbfhlxekaialpbbbpkl8Walczfhlkaoc;abfhiaocjefak0meaihoaral9Rc;Fb0mbkkdndnaiak9pmbaici4hoinaral9RcK6mdaCaifhXdndndndndnaOaico4fRbbaocoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpklbxikaXalpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaXalpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaXalpbbbpklbalczfhlkaocdfhoaiczfgiak6mbkkalTmbaAci6hHalhOaAcefgohAaoclSmdxekkcbhlaHceGmdkdnakTmbavcjdfazfhiavazfpbdbhYcbhXinaiavcj;cbfaXfgopblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLaoakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEaoamfpblbg3cep9Ta3aQp9op9Hp9rg3aoaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfhiaXczfgXak6mbkkazclfgzad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfhDc9:hoalmexikkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk;uzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:EPliuo97eue978Jjjjjbca9Rhidndnadcl9hmbdnaec98GglTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalae9pmeaiaeciGgvcdtgdVcbczad9R;8kbaiabalcdtfglad;8qbbdnavTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkalaiad;8qbbskdnaec98GgxTmbcbhvabhdinadczfglalpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oawaopmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgvax6mbkkaxae9pmbaiaeciGgvcitgdfcbcaad9R;8kbaiabaxcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oawaopmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalae9pmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbhdabheinaeaepbbbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepkbbaeczfheadclfgdav6mbkkdnaval9pmbaialciGgdcdtgeVcbc;abae9R;8kbaiabavcdtfgvae;8qbbdnadTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepklbkavaiae;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz9Tbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var i=WebAssembly.validate(t)?e:s,r,a=WebAssembly.instantiate(o(i),{}).then(function(m){r=m.instance,r.exports.__wasm_call_ctors()});function o(m){for(var y=new Uint8Array(m.length),v=0;v<m.length;++v){var x=m.charCodeAt(v);y[v]=x>96?x-97:x>64?x-39:x+4}for(var _=0,v=0;v<m.length;++v)y[_++]=y[v]<60?n[y[v]]:(y[v]-60)*64+y[++v];return y.buffer.slice(0,_)}function c(m,y,v,x,_,S){var E=r.exports.sbrk,A=v+3&-4,w=E(A*x),M=E(_.length),T=new Uint8Array(r.exports.memory.buffer);T.set(_,M);var R=m(w,v,x,M,_.length);if(R==0&&S&&S(w,A,x),y.set(T.subarray(w,w+v*x)),E(w-E(0)),R!=0)throw new Error("Malformed buffer data: "+R)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},d=[],u=0;function p(m){var y={object:new Worker(m),pending:0,requests:{}};return y.object.onmessage=function(v){var x=v.data;y.pending-=x.count,y.requests[x.id][x.action](x.value),delete y.requests[x.id]},y}function f(m){for(var y="var instance; var ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(o(i))+"]), {}).then(function(result) { instance = result.instance; instance.exports.__wasm_call_ctors(); });self.onmessage = workerProcess;"+c.toString()+b.toString(),v=new Blob([y],{type:"text/javascript"}),x=URL.createObjectURL(v),_=0;_<m;++_)d[_]=p(x);URL.revokeObjectURL(x)}function g(m,y,v,x,_){for(var S=d[0],E=1;E<d.length;++E)d[E].pending<S.pending&&(S=d[E]);return new Promise(function(A,w){var M=new Uint8Array(v),T=u++;S.pending+=m,S.requests[T]={resolve:A,reject:w},S.object.postMessage({id:T,count:m,size:y,source:M,mode:x,filter:_},[M.buffer])})}function b(m){a.then(function(){var y=m.data;try{var v=new Uint8Array(y.count*y.size);c(r.exports[y.mode],v,y.count,y.size,y.source,r.exports[y.filter]),self.postMessage({id:y.id,count:y.count,action:"resolve",value:v},[v.buffer])}catch(x){self.postMessage({id:y.id,count:y.count,action:"reject",value:x})}})}return{ready:a,supported:!0,useWorkers:function(m){f(m)},decodeVertexBuffer:function(m,y,v,x,_){c(r.exports.meshopt_decodeVertexBuffer,m,y,v,x,r.exports[l[_]])},decodeIndexBuffer:function(m,y,v,x){c(r.exports.meshopt_decodeIndexBuffer,m,y,v,x)},decodeIndexSequence:function(m,y,v,x){c(r.exports.meshopt_decodeIndexSequence,m,y,v,x)},decodeGltfBuffer:function(m,y,v,x,_,S){c(r.exports[h[_]],m,y,v,x,r.exports[l[S]])},decodeGltfBufferAsync:function(m,y,v,x,_){return d.length>0?g(m,y,v,h[x],l[_]):a.then(function(){var S=new Uint8Array(m*y);return c(r.exports[h[x]],S,m,y,v,r.exports[l[_]]),S})}}}();var Jm=(s,e,t)=>Math.max(e,Math.min(t,s)),Ws="myolab-weights-f32le-v1",js=s=>Math.round(Jm(s*255,0,255));function Ce(s){throw new Error(s)}function Qm(s){(s.byteLength<24||s.byteLength>180*1024*1024)&&Ce("Choose a self-contained GLB under 180 MB.");let e=new DataView(s),t=a=>e.getUint32(a,!0);(t(0)!==1179937895||t(4)!==2||t(8)!==s.byteLength||t(16)!==1313821514||t(12)>s.byteLength-20)&&Ce("This file is not a valid glTF 2.0 binary. Choose a .glb file.");let n=new TextDecoder().decode(new Uint8Array(s,20,t(12))),i=JSON.parse(n);for(let a of[...i.buffers||[],...i.images||[]])a.uri&&!/^data:(?:image\/(?:png|jpeg|webp|avif)|application\/(?:octet-stream|gltf-buffer));base64,/i.test(a.uri)&&Ce("External resources are disabled. Export a GLB with embedded images and buffers.");i.extensionsRequired?.includes("KHR_draco_mesh_compression")&&Ce("This GLB uses Draco compression. Export again with Draco turned off."),i.extensionsRequired?.includes("KHR_texture_basisu")&&Ce("Export with PNG or JPEG textures in place of KTX2."),i.meshes?.length||Ce("The GLB has no meshes.");for(let a of i.accessors||[])(!Number.isInteger(a.count)||a.count<0||a.count>6e6)&&Ce("One of the mesh buffers exceeds the editor limit.");let r=2166136261;for(let a of new Uint8Array(s))r=Math.imul(r^a,16777619);return s.byteLength+"-"+(r>>>0).toString(16)}function Zm(s){let e=[1/0,1/0,1/0],t=[-1/0,-1/0,-1/0];for(let n=0;n<s.length;n+=3)for(let i=0;i<3;i++){let r=s[n+i];Number.isFinite(r)||Ce("The rig contains invalid coordinates."),r<e[i]&&(e[i]=r),r>t[i]&&(t[i]=r)}return{center:e.map((n,i)=>(t[i]+n)*.5),size:e.map((n,i)=>t[i]-n)}}function $m(s){let e=[],t=[],n=new Map,i=new Set,r=new Map,a=0,o=0,c=0,l=0,h=0;return s.updateMatrixWorld(!0),s.traverseVisible(d=>{if(!d.isMesh)return;d.isInstancedMesh&&Ce("Apply mesh instances to individual objects before exporting.");let u=d.geometry,p=u.attributes,f=p.position?.count||0,g=(u.index?.count??f)/3;if(!f||!g)return;Number.isInteger(g)||Ce("One of the primitives is not a triangle mesh.");let b=d.isSkinnedMesh?d.skeleton:null;b&&(!p.skinIndex||!p.skinWeight||!b.bones.length)&&Ce("Incomplete skin binding in "+d.name);let m=[];if(b){i.add(b);for(let S of b.bones)n.has(S)||(n.set(S,t.length),t.push(S)),m.push(n.get(S))}let y=d.material,v=y.map;if(v?.image&&p.uv&&!r.has(v)){let S=v.image,E=Math.min(1,2048/Math.max(S.width,S.height)),A=Math.max(1,Math.round(S.width*E)),w=Math.max(1,Math.round(S.height*E));if(l+A*w<=16777216){let M=document.createElement("canvas");M.width=A,M.height=w;let T=M.getContext("2d",{willReadFrequently:!0});T.drawImage(S,0,0,A,w);let R=new Uint32Array(T.getImageData(0,0,A,w).data.buffer);r.set(v,{data:R,w:A,h:w,begin:l}),l+=A*w,v.updateMatrix()}else h++}let x=d.userData.name||d.name||u.name||"Mesh "+(e.length+1),_=x+(y.name&&y.name!==x?" \xB7 "+y.name:"");e.some(S=>S.label===_)&&(_+=" ("+(e.length+1)+")"),e.push({mesh:d,material:y,name:x,label:_,skin:b,localBones:m,restMatrix:b?null:d.matrixWorld.clone(),slot:c,begin:a,first:o,v:f,faces:g,attr:p}),a+=f,o+=g,c+=b?m.length:1}),a||Ce("No visible triangle meshes were found in the default scene."),{parts:e,bones:t,rigged:i,textures:r,skipped:h,n:a,f:o,nMatrices:c,texels:l}}function eg(s,e){let{n:t,f:n,parts:i,nMatrices:r,texels:a}=e,o=s.ch_layout(t,n,i.length,r,a);(!o||o>510*1024*1024)&&Ce("This model is too large. Try a lower-detail GLB under 1 million vertices and 2 million triangles.");let c=Math.ceil((o-s.memory.buffer.byteLength)/65536);c>0&&s.memory.grow(c);let l=(p,f,g)=>new p(s.memory.buffer,s.ch_ptr(f),g),h=Float32Array,d=Int32Array,u=Uint32Array;return{input:l(h,0,3*t),indices:l(d,1,3*n),joints:l(d,2,4*t),weights:l(h,3,4*t),matrices:l(h,4,r*16),colors:l(u,5,t),uvs:l(h,6,t*2),meta:l(d,7,10*i.length),tex:l(u,8,a),mask:l(h,9,t),pose:l(h,10,3*t),world:l(h,11,3*t),rep:l(d,13,t),normals:l(h,20,3*t),activeIds:l(d,21,t),staging:l(h,29,t),strength:l(h,37,t),overlay:l(u,40,t),overlayVersion:0,accent:[61,249,181],previewIndices:s.ch_normals?l(u,30,3*n):null,previewRanges:s.ch_normals?l(d,31,2*i.length):null}}function tg(s,e){for(let{data:i,begin:r}of s.textures.values())e.tex.set(i,r);let t=new le,n=new be;for(let i=0;i<s.parts.length;i++){let r=s.parts[i],{mesh:a,begin:o,v:c,first:l,faces:h,material:d,localBones:u,slot:p,attr:f}=r,g=a.geometry,b=d.map,m=s.textures.get(b),y=d.transparent?Math.max(.09,d.alphaTest||0):d.alphaTest||0;e.meta.set([l,h,m?.begin||0,m?.w||0,m?.h||0,js(y),1,o,c,d.side===2||a.matrixWorld.determinant()<0?1:0],i*10);for(let x=0;x<h*3;x++){let _=g.index?g.index.getX(x):x;(_<0||_>=c||!Number.isInteger(_))&&Ce("Out-of-range triangle index."),e.indices[l*3+x]=o+_}let v=new Map;for(let x=0;x<c;x++){let _=o+x,S=f.position,E=S.getX(x),A=S.getY(x),w=S.getZ(x);e.input[3*_]=E,e.input[3*_+1]=A,e.input[3*_+2]=w;let M=0;if(r.skin)for(let P=0;P<4;P++){let B=f.skinIndex.getComponent(x,P),F=f.skinWeight.getComponent(x,P);(!Number.isFinite(F)||F<0||F>1.001||!Number.isInteger(B)||B<0||F>0&&B>=u.length)&&Ce("Invalid bone index or skin weight in "+r.name),e.joints[_*4+P]=p+(F>0?B:0),e.weights[_*4+P]=F,M+=F}if(M<1e-7)r.skin&&(r.unweighted??(r.unweighted=new Set)).add(_),e.joints[4*_]=p,e.weights[4*_]=1;else for(let P=0;P<4;P++)e.weights[_*4+P]/=M;let T=E+","+A+","+w;for(let P=4*_;P<4*_+4;P++)e.weights[P]>0&&(T+="|"+e.joints[P]+","+e.weights[P]);let R=v.get(T);e.rep[_]=R??_,R===void 0&&v.set(T,_),t.copy(d.color||new le(1,1,1));let k=d.opacity??1;f.color&&(t.r*=f.color.getX(x),t.g*=f.color.getY(x),t.b*=f.color.getZ(x),f.color.itemSize===4&&(k*=f.color.getW(x)));let I=t.getRGB({},Ne);if(e.colors[_]=js(I.r)|js(I.g)<<8|js(I.b)<<16|js(k)<<24,m&&f.uv){let P=f["uv"+b.channel]||f.uv;n.set(P.getX(x),P.getY(x)),b.transformUv(n),Number.isFinite(n.x+n.y)||Ce("Invalid texture coordinates."),e.uvs[_*2]=n.x,e.uvs[_*2+1]=n.y}}g.morphAttributes.position?.length&&(r.morphs=g.morphAttributes.position)}}var Vi=class s{static async load(e,t,n){let i=Qm(e),r=new Ni;r.setURLModifier(S=>(!S.startsWith("blob:")&&!S.startsWith("data:")&&Ce("This editor only opens embedded GLB assets."),S));let a=!1;r.onError=()=>{a=!0};let c=await new ma(r).setMeshoptDecoder(Sh).parseAsync(e,""),l=$m(c.scene),h=c.parser,d=new Map,u=async S=>{let E=h.json.nodes[S];E.mesh!==void 0&&d.set(await h.getDependency("node",S),S),await Promise.all((E.children||[]).map(u))};await Promise.all((h.json.scenes[h.json.scene??0]?.nodes||[]).map(u));for(let S of l.parts){let E=S.mesh;for(;E&&!d.has(E);)E=E.parent;S.nodeIndex=d.get(E),S.primitiveIndex=h.associations.get(S.mesh)?.primitives??0}let p=new WebAssembly.Instance(n,{}).exports;p._initialize?.();let f=eg(p,l);tg(l,f);let g=new s;Object.assign(g,l,f,{e:p,solverModule:n,id:i,fileName:t,scene:c.scene,clips:c.animations,source:e,licensed:Object.entries(h.json.asset.extras||{}).some(([S,E])=>/license$/i.test(S)&&typeof E=="string"&&/commercial license/i.test(E)),sourceAccessor:S=>h.getDependency("accessor",S),missingTexture:a}),g.mixer=new zs(g.scene);let b=new Map;for(let S of g.parts)if(S.skin){let E=b.get(S.skin);E?S.paletteSource=E:(b.set(S.skin,S),S.paletteLeft=new re)}g.motion="rest",g.fit=new re,g.base=new re,g.poseAt(0);let{center:m,size:y}=Zm(f.pose),v=Math.max(y[1],y[0]*.63,y[2]*.63);v<1e-8&&Ce("The imported model has zero size.");let x=3.2/v;g.size=y.map(S=>S*x),g.fit.makeScale(x,x,x).setPosition(-m[0]*x,-m[1]*x,-m[2]*x),g.poseAt(0),g.restPose=g.pose.slice();for(let S of g.parts)S.reflected=S.mesh.matrixWorld.determinant()<0;p.ch_setup()||Ce("The mesh has invalid connectivity."),await Mh(g),g.totalSelected=0,g.soloIndex=-1,g.symmetry=!1,g.maskVersion=0,g.shapeVersion=0;let _=new Map;for(let S=0;S<l.bones.length;S++){let E=l.bones[S];_.set(E,S)}g.parents=l.bones.map(S=>_.get(S.parent)??-1);for(let S of g.textures.values())delete S.data;return g}poseAt(e,t=!1){this.action&&this.mixer.setTime(e),this.scene.updateMatrixWorld(!0);for(let r of this.rigged)r.update();if(this.base.copy(this.fit),this.motion==="sway"){let r=.105*Math.sin(e*4.2),a=(this.sway??(this.sway=new re)).makeRotationZ(r);a.setPosition(.13*Math.sin(4.2*e),.09*Math.sin(e*8.4),0),this.base.premultiply(a)}let n=this.left??(this.left=new re),i=this.matrix??(this.matrix=new re);for(let r of this.parts){let{mesh:a,skin:o,slot:c}=r;if(n.multiplyMatrices(this.base,a.matrixWorld),o){n.multiply(a.bindMatrixInverse);let l=r.paletteSource;if(l&&l.paletteLeft.equals(n)&&a.bindMatrix.equals(l.mesh.bindMatrix))this.matrices.copyWithin(c*16,l.slot*16,(l.slot+o.bones.length)*16);else{r.paletteLeft?.copy(n);for(let h=0;h<o.bones.length;h++)i.fromArray(o.boneMatrices,h*16).multiply(a.bindMatrix).premultiply(n),i.toArray(this.matrices,(c+h)*16)}}else n.toArray(this.matrices,c*16);if(r.morphs){let l=a.morphTargetInfluences;if(!r.lastWeights||l.some((h,d)=>h!==r.lastWeights[d])){let h=r.morphDest??(r.morphDest=this.input.subarray(r.begin*3,(r.begin+r.v)*3)),d=r.neutral??(r.neutral=h.slice());h.set(d);let u=a.geometry.morphTargetsRelative;for(let p=0;p<r.morphs.length;p++){let f=l[p];if(!f)continue;let g=r.morphs[p];if(!g.isInterleavedBufferAttribute&&!g.normalized&&g.itemSize===3&&u){let b=g.array;for(let m=0;m<h.length;++m)h[m]+=f*b[m]}else for(let b=0;b<r.v;++b)for(let m=0;m<3;m++){let y=b*3+m;h[y]+=f*(g.getComponent(b,m)-(u?0:d[y]))}}r.lastWeights=[...l]}}}for(let r=0;r<this.matrices.length;++r)Number.isFinite(this.matrices[r])||Ce("The skeleton contains an invalid transform.");t?this.e.ch_bake_skin():this.e.ch_skin()}changeMotion(e){this.motionRevision=(this.motionRevision||0)+1,this.mixer.stopAllAction(),this.action=null,this.motion=e,this.regions?.activateMotion?.(e),e.startsWith("clip-")&&(this.action=this.mixer.clipAction(this.clips[Number(e.slice(5))]).reset().play()),this.poseAt(0),this.e.ch_reset(),++this.shapeVersion}updateWeights(){if(this.regions){this.regions.commitMask(),++this.maskVersion;return}this.e.ch_apply(),++this.maskVersion,++this.shapeVersion,this.totalSelected=this.mask.reduce((e,t)=>e+(t>.001),0)}partWeights(e,t){let[n,i]=e.split(":"),r=Number(i);t==="replace"&&this.mask.fill(0);for(let a=0;a<this.parts.length;a++){let o=this.parts[a];if(!(n==="mesh"&&a!==r)&&!(n==="bone"&&!o.localBones.includes(r)))for(let c=o.begin;c<o.begin+o.v;c++){let l=1;if(n==="bone"){l=0;for(let h=4*c;h<4*c+4;h++)o.localBones[this.joints[h]-o.slot]===r&&(l+=this.weights[h])}t==="subtract"?this.mask[c]=Math.max(0,this.mask[c]-l):this.mask[c]=Math.max(this.mask[c],l)}}this.updateWeights()}setSymmetry(e){this.symmetry!==e&&(e&&(this.mirrorPairs??(this.mirrorPairs=wh(this))),this.symmetry=e,this.e.ch_symmetry(+e,this.soloIndex))}isolate(e){this.soloIndex=e,this.symmetry&&this.e.ch_symmetry(1,e),++this.shapeVersion;for(let t=0;t<this.parts.length;t++)this.meta[t*10+6]=+(e<0||e===t)}boneAt(e,t){return t.setFromMatrixPosition(this.bones[e].matrixWorld).applyMatrix4(this.base)}pack(e=this.mask){let t=new Uint8Array(this.n*4),n=new DataView(t.buffer);for(let r=0;r<this.n;r++)n.setFloat32(4*r,e[r],!0);let i="";for(let r=0;r<t.length;r+=8192)i+=String.fromCharCode(...t.subarray(r,r+8192));return btoa(i)}decodeMask(e){(e?.format!==Ws||e.id!==this.id||typeof e.data!="string")&&Ce("This setup belongs to a different GLB. Open the same file used when saving it.");let t=atob(e.data);(t.length!==4*this.n||e.vertices!==this.n)&&Ce("The saved vertex count does not match this model.");let n=new DataView(Uint8Array.from(t,r=>r.charCodeAt(0)).buffer),i=new Float32Array(this.n);for(let r=0;r<this.n;r++){let a=n.getFloat32(4*r,!0);(!Number.isFinite(a)||a<0||a>1)&&Ce("Invalid weight in setup."),i[r]=a}return i}unpack(e){this.mask.set(this.decodeMask(e)),this.updateWeights()}dispose(){this.mixer.stopAllAction(),this.mixer.uncacheRoot(this.scene);let e=new Set;for(let t of this.parts){t.mesh.geometry.dispose();for(let n of Object.values(t.material))n?.isTexture&&(e.add(n.image),n.dispose());t.material.dispose()}for(let t of e)t?.close?.()}};var Ah=["ignore","body","garment","detail","skirt","dress","cape"],qs={skirt:{pin:12,stiffness:74,damping:35,gravity:65,inertia:70,travel:170,wind:0},dress:{pin:43,stiffness:62,damping:42,gravity:65,inertia:58,travel:190,wind:0},cape:{pin:9,stiffness:44,damping:24,gravity:54,inertia:87,travel:320,wind:0}},Ks={pin:["Pinned from top",0,95],stiffness:["Stiffness",0,100],damping:["Damping",0,100],gravity:["Gravity",0,200],inertia:["Inertia",0,100],travel:["Travel",5,600],wind:["Side wind",-100,100]},gt=s=>Object.hasOwn(qs,s),Hi=s=>!!s?.surface?.contact?.swept&&s.surface.contact.mode!=="off"&&!s.surface.muted,kc=Object.freeze({mode:"off",self:!0,between:!0,gap:4,passes:3,limit:20});function Ze(s){let e=s?.surface?.contact?.fabric;return!!e&&e.mode!=="off"&&(e.self||e.between)&&!s.surface.muted}var An=s=>!!s?.surface?.contact?.skinFriction&&s.surface.contact.mode==="correct"&&!s.surface.muted,ei=s=>Ze(s)&&s.surface.contact.fabric.mode==="correct";function ji(s){let e=s.e.ch_fabric_info;return{self:e(0),between:e(1),blocked:e(2),capped:e(3),crossed:e(4),moved:e(5),peak:e(6),faces:e(7),dragged:e(9),gripped:e(10),original:e(11)}}var Th=s=>s===void 0||Number.isInteger(s)&&s>=0&&s<=100,Rh=["full","balanced","fast"];function ng(s){return _e(s&&typeof s=="object"&&!Array.isArray(s)&&["off","detect","correct"].includes(s.mode)&&typeof s.self=="boolean"&&typeof s.between=="boolean"&&Pc(s.gap)&&s.gap>=.5&&s.gap<=20&&Number.isInteger(s.passes)&&s.passes>=1&&s.passes<=5&&Number.isInteger(s.limit)&&s.limit>=1&&s.limit<=60,"Invalid fabric collision settings."),_e(Th(s.friction)&&(s.detail===void 0||Rh.includes(s.detail)),"Check fabric friction and collision detail."),{mode:s.mode,self:s.self,between:s.between,gap:s.gap,passes:s.passes,limit:s.limit,...s.friction&&{friction:s.friction},...s.detail&&s.detail!=="full"&&{detail:s.detail}}}var Sn=s=>!!s?.surfaceStats?.loose&&!s.surface?.muted,Pc=s=>typeof s=="number"&&Number.isInteger(s*2)&&s>=0&&s<=30;function Wi(s,e){let t=gt(s);if(e===void 0)return t?{...qs[s]}:void 0;_e((t||s==="garment")&&e&&typeof e=="object"&&!Array.isArray(e)&&Object.keys(e).every(i=>i==="clearance"||i==="layer"||t&&Object.hasOwn(Ks,i)),"Invalid fabric settings.");let n={};if(t)for(let[i,[,r,a]]of Object.entries(Ks)){let o=e[i]===void 0?qs[s][i]:e[i];_e(Number.isInteger(o)&&o>=r&&o<=a,"Invalid fabric setting for "+i+"."),n[i]=o}return e.layer!==void 0&&(_e(Number.isInteger(e.layer)&&e.layer>=0&&e.layer<=4,"Choose a collision layer from 0 to 4."),n.layer=e.layer),e.clearance!==void 0&&(_e(Pc(e.clearance),"Surface clearance must be 0\u201330 mm in half millimetres."),n.clearance=e.clearance),Object.keys(n).length?n:void 0}var Eh=(s,e)=>s+"/"+e,_e=(s,e="Invalid clothing setup.")=>{if(!s)throw Error(e)},ya=s=>!s?.surface?.muted&&s?.surface?.enabled&&s.surface.strength>0?s.surface:null,Rt=s=>!s?.surface?.muted&&s?.surface?.contact?.mode==="correct",ti=Object.freeze({mode:"correct",clearance:2,limit:25});function Ys(s){return _e(s&&["off","detect","correct"].includes(s.mode)&&Pc(s.clearance)&&Number.isInteger(s.limit)&&s.limit>=1&&s.limit<=60,"Invalid clothing collision settings."),_e(s.swept===void 0||typeof s.swept=="boolean","Invalid swept collision mode."),_e(s.threshold===void 0||Number.isInteger(s.threshold)&&s.threshold>=0&&s.threshold<=30,"Choose a sweep threshold from 0 to 30 mm per solver tick."),_e(Th(s.skinFriction),"Choose skin friction from 0 to 100%."),{mode:s.mode,clearance:s.clearance,limit:s.limit,...s.skinFriction&&{skinFriction:s.skinFriction},...s.swept&&{swept:!0,threshold:s.threshold??4},...s.fabric!==void 0&&{fabric:ng(s.fabric)}}}function Ch(s){let e=s.e.ch_sweep_info;return{crossings:e(0),moved:e(1),capped:e(2),pinned:e(3),push:e(4)}}function Xi(s){let e=s.e.ch_contact_info;return{inside:e(0),near:e(1),moved:e(2),capped:e(3),invalid:e(4),depth:e(5),push:e(6),interior:e(7)}}function Xs(s){let e=s.surface;if(e?.muted)return["clothing-muted",e.parts.map(i=>i.slice(0,3))];if(s.pinKey)return["pins-1",s.pinKey,...Xs({...s,pinKey:""})];if(e?.contact?.fabric||e?.parts?.some(i=>i[3]?.layer!==void 0)){let{fabric:i,...r}=e.contact||{},a=e.parts.map(c=>{if(c[3]?.layer===void 0)return c;let{layer:l,...h}=c[3];return Object.keys(h).length?[...c.slice(0,3),h]:c.slice(0,3)}),o=Xs({...s,surface:{...e,parts:a,contact:e.contact&&r}});return ei(s)?["fabric-1",i,e.parts,e.binding,e.gap,...o]:o}if(e?.binding&&(Sn(s)||Rt(s)||ya(s))){let{binding:i,...r}=e;return["binding-1",i,...Xs({...s,surface:r})]}if(Sn(s))return["cloth-1",e.enabled?e.strength:0,e.gap,e.parts,Rt(s)?e.contact:null];if(Rt(s))return["contact-1",e.enabled?e.strength:0,e.gap,e.parts,e.contact];if(!ya(s))return[];let{contact:t,...n}=e;return["follow-1",n]}function Lc(s){let e=s.parts.map((t,n)=>{let r=(t.name+" "+(t.material.name||"")).replace(/([a-z])([A-Z])/g,"$1 $2").toLowerCase().replace(/[_0-9.-]/g," "),a=0;for(let c=t.begin;c<t.begin+t.v;++c)s.strength[c]>.001&&++a;let o=t.v+a*20;return/\b(hair|brows?|eyebrows?|eyes?|lash(es)?|teeth|tongue|nails?|bows?|knots?|ties|shoelaces|necklace|weapon|shoes?|boots?|cord|jewel\w*)\b/.test(r)?{i:n,role:"ignore",score:0}:/\b(seams?|stitch(es|ing)?|topstitch\w*|piping|trim|rolled edges?|bound finish|embroid\w*|zippers?|edging)\b/.test(r)?{i:n,role:"detail",score:o}:/\b(skirts?|miniskirt|overskirt|petticoat|kilt)\b/.test(r)?{i:n,role:"skirt",score:o}:/\b(dress(es)?|gown|sundress|robe)\b/.test(r)?{i:n,role:"dress",score:o}:/\b(capes?|cloaks?|mantle)\b/.test(r)?{i:n,role:"cape",score:o}:/\b(garments?|clothes|clothing|shirts?|t ?shirts?|tank|top|bikini|sleeves?|vest|swim\w*|sweater|blouse|shorts|briefs?|bra|underwear|bodysuit|halter|pants|leggings|tights|jeans|hoodie|jersey|jacket|uniform|waistband|socks?)\b/.test(r)?{i:n,role:"garment",score:o}:/\b(body|skin|torso|figure|base|human|anatomy|genesis)\b/.test(r)?{i:n,role:"body",score:o}:{i:n,role:"ignore",score:o}});if(!e.some(t=>t.role==="body")){let t=e.filter(n=>n.role==="ignore"&&n.score).sort((n,i)=>i.score-n.score)[0];t&&(t.role="body")}return e.map(t=>t.role)}function Js(s,e,t=20,n=100,i=!0,r,a=[],o="distance"){_e(["distance","prefer","strict"].includes(o),"Invalid garment binding mode.");let c=[];for(let[l,h]of s.parts.entries())if(e[l]&&e[l]!=="ignore"){let d=Wi(e[l],a[l]);c.push([h.nodeIndex,h.primitiveIndex,e[l],...d?[d]:[]])}return{version:1,enabled:i,gap:t,strength:n,parts:c,...o!=="distance"&&{binding:o},...r!==void 0&&{contact:Ys(r)}}}function qi(s,e){if(e===void 0)return null;_e(e&&e.version===1&&typeof e.enabled=="boolean"&&Number.isInteger(e.gap)&&e.gap>=1&&e.gap<=250&&Number.isInteger(e.strength)&&e.strength>=0&&e.strength<=100&&Array.isArray(e.parts)&&e.parts.length<=s.parts.length);let t=new Map(s.parts.map((E,A)=>[Eh(E.nodeIndex,E.primitiveIndex),A])),n=s.parts.map(()=>"ignore"),i=[];for(let E of e.parts){_e(Array.isArray(E)&&(E.length===3||E.length===4));let[A,w,M]=E,T=t.get(Eh(A,w));_e(Number.isSafeInteger(A)&&A>=0&&Number.isSafeInteger(w)&&w>=0&&T!==void 0&&n[T]==="ignore"&&Ah.indexOf(M)>0,"A clothing part is missing or assigned twice. Check the mesh layout."),n[T]=M,i[T]=Wi(M,E[3])}_e(n.includes("body")&&n.some(E=>E==="garment"||gt(E)),"Choose a Body and at least one fabric part.");let r=Js(s,n,e.gap,e.strength,e.enabled,e.contact,i,e.binding);_e(e.muted===void 0||typeof e.muted=="boolean"),e.muted&&(r.muted=!0);let a=s.parts.reduce((E,A,w)=>E+(gt(n[w])?A.v:0),0);_e(a<=s.e.ch_cloth_capacity(),"This character can simulate up to "+s.e.ch_cloth_capacity().toLocaleString("en-US")+" loose vertices. Reduce the fabric resolution or use Garment for fitted parts."),_e(s.e.ch_ptr(44)||!i.some(E=>E?.clearance!==void 0),"Reduce mesh size to use per-part clearance.");let o=s.e.ch_ptr(42);_e(o,"No space for clothing on this character. Reduce geometry or embedded textures.");let c=new WebAssembly.Instance(s.solverModule,{}).exports;c._initialize?.();let l=c.sl_bind_layout(s.n,s.f);l&&r.binding&&(l=c.sl_bind_weights(r.binding==="strict"?2:1,s.fit.elements[0]*.001)),_e(!(Ze({surface:r})||An({surface:r}))||s.e.ch_fabric_available(),"Reduce mesh size to enable fabric collisions."),_e(!r.contact?.swept||s.e.ch_sweep_available(),"Reduce mesh size to enable swept collisions."),_e(l>0);let h=Math.ceil((l-c.memory.buffer.byteLength)/65536);h>0&&c.memory.grow(h);let d=c.memory.buffer;new Float32Array(d,c.sl_bind_ptr(0),s.n*3).set(s.restPose),new Int32Array(d,c.sl_bind_ptr(1),s.f*3).set(s.indices);let u=new Uint8Array(d,c.sl_bind_ptr(2),s.n),p=r.binding&&new Int32Array(d,c.sl_bind_ptr(6),4*s.n).fill(-1);p&&new Float32Array(d,c.sl_bind_ptr(7),4*s.n).set(s.weights);let f=0;for(let[E,A]of s.parts.entries()){let w=Math.min(4,Ah.indexOf(n[E]));if(u.fill(w,A.begin,A.begin+A.v),p&&A.skin&&w){for(let M=A.begin;M<A.begin+A.v;M++)if(!A.unweighted?.has(M))for(let T=4*M;T<4*M+4;T++)p[T]=A.localBones[s.joints[T]-A.slot]}w>=2&&(f+=A.v)}let g=c.sl_bind(e.gap*.001*s.fit.elements[0],+n.includes("detail"));_e(g!==-2,"No usable triangles on the selected body. Choose another mesh."),_e(g>=0,"Unable to read the rest pose. Check the source mesh.");let b=c.sl_bind_panels(),m=b+a,y={changed:0,weak:0,missing:0,rejected:0,parts:[]};if(p){let E=new Uint8Array(d,c.sl_bind_ptr(8),s.n);for(let[A,w]of s.parts.entries())if(["garment","detail"].includes(n[A])){let M=y.parts[A]={changed:0,weak:0,missing:0,rejected:0};for(let T=w.begin;T<w.begin+w.v;++T)if(E[T]){let R=E[T]&8?"rejected":E[T]&4?"missing":E[T]&2?"weak":"changed";M[R]++,y[R]++}}}_e(m||!y.rejected,"No fitted points share enough bone weight. Try Prefer matching bones or check the rig."),_e(m>0,"No garment points within "+e.gap+" mm. Check the body selection, fit or search distance.");let v=s.parts.map((E,A)=>{if(n[A]==="ignore"||n[A]==="body")return 0;let w=0;for(let M=E.begin;M<E.begin+E.v;M++)u[M]&128&&w++;return w}),x=c.sl_bind_ptr(3),_=c.sl_bind_count();if(_e(_>=g&&_<=s.n),s.parts.some(E=>E.reflected)){let E=new Uint8Array(s.f),A=new Int32Array(d,x,b*4);for(let w of s.parts)w.reflected&&E.fill(1,w.first,w.first+w.faces);for(let w=1;w<A.length;w+=4)E[A[w]]&&(A[w]=~A[w])}let S;if(a||s.e.ch_sweep_available()||s.e.ch_fabric_available()){S=new Uint8Array(s.n);let E=new Float32Array(d,x,_*4),A=b;for(let[w,M]of s.parts.entries()){if(n[w]==="body"&&S.fill(M.reflected?65:1,M.begin,M.begin+M.v),n[w]==="garment"&&S.fill(2,M.begin,M.begin+M.v),!gt(n[w]))continue;S.fill(4,M.begin,M.begin+M.v);let T=-1/0,R=1/0;for(let k=M.begin;k<M.begin+M.v;k++){let I=s.restPose[3*k+1];T=Math.max(T,I),R=Math.min(R,I)}_e(T-R>1e-6,"Loose clothing needs a top and bottom in the rest pose. Check "+M.name+".");for(let k=M.begin;k<M.begin+M.v;k++,A++)E[A*4+2]=(T-s.restPose[3*k+1])/(T-R),E[A*4+3]=w}}return{settings:r,stats:{panels:m,fitted:b,loose:a,total:g,audit:y,requested:f,matched:v,roles:n,styles:i,probes:_-g},data:new Uint8Array(d,x,_*16).slice(),tags:S}}function Qs(s,e){let{e:t}=s.rig;if(e&&new Uint8Array(t.memory.buffer,t.ch_ptr(42),e.data.length).set(e.data),s.surface=e?.settings||null,s.surfaceStats=e?.stats||null,e?.tags){let n=s.rig;new Uint8Array(t.memory.buffer,t.ch_ptr(46),n.n).set(e.tags),new Float32Array(t.memory.buffer,t.ch_ptr(11),3*n.n).set(n.restPose)}ni(s,!0)}function ni(s,e=!1){let t=s.rig,n=s.surfaceStats,i=t.fit.elements[0]*.001;t.e.ch_pins(+(!!s.pins&&!s.surface?.muted));let r=Hi(s),a=s.surface?.contact,o=r?JSON.stringify([s.surface,s.pinKey]):"",c=e||o!==s.sweepKey;s.sweepKey=o;let l=Ze(s),h=An(s),d=a?.fabric||kc,u=l||h?JSON.stringify([s.surface,s.pinKey]):"",p=e||u!==s.fabricKey;if(p&&(l||h||s.fabricKey)&&(s.clothRevision=(s.clothRevision||0)+1),s.fabricKey=u,s.surface?.muted){t.e.ch_fabric_set(0,0,0,0,0,0,1,0,0,0),t.e.ch_sweep_set(0,0,1),t.e.ch_surface(0,0,0,i),t.e.ch_cloth_install(0),t.e.ch_cache_show(),++t.shapeVersion;return}if((l&&p||e&&n?.loose||r&&c&&!n.loose)&&new Float32Array(t.e.memory.buffer,t.e.ch_ptr(11),3*t.n).set(t.restPose),t.e.ch_surface(n?.fitted||0,n?.total||0,(ya(s)?.strength||0)/100,i),e&&(t.e.ch_cloth_install(n?.loose||0),n?.loose&&(s.clothRevision=(s.clothRevision||0)+1)),n)for(let[g,b]of t.parts.entries()){let m=n.styles[g];(n.roles[g]==="garment"||gt(n.roles[g]))&&(t.e.ch_clearance(b.begin,b.begin+b.v,m?.clearance??-1),l&&p&&t.e.ch_fabric_part(b.begin,b.begin+b.v,g,m?.layer??1)),gt(n.roles[g])&&t.e.ch_style(g,m.pin*.01,m.stiffness*.01,m.damping*.01,m.gravity*.01,m.inertia*.01,m.travel,m.wind*.01)}n?.loose&&t.e.ch_cloth_tune(i);let f=s.surface?.contact;f&&f.mode!=="off"&&t.e.ch_contacts(f.mode==="detect"?1:2,n.probes,t.fit.elements[0]*.001,f.clearance,f.limit),t.e.ch_sweep_set(+r,a?.threshold??4,+c),t.e.ch_fabric_set(l?d.mode==="correct"?2:1:0,+d.self,+d.between,d.gap,d.passes,d.limit,+p,d.friction||0,Rh.indexOf(d.detail||"full"),h?a.skinFriction:0),r&&c&&(s.clothRevision=(s.clothRevision||0)+1),t.e.ch_cache_show(),++t.shapeVersion}function Ih(s,e){let t=ei(s.regions)||Rt(s.regions)||Sn(s.regions)||!!s.regions.garments?.size||!!s.regions.pins||s.regions.surface?.muted;if(!t&&!ya(s.regions))return e;let{total:n,panels:i}=s.regions.surfaceStats,r=e||Uint8Array.from(s.strength,c=>+(c>.001)),a=new Int32Array(s.e.memory.buffer,s.e.ch_ptr(42),n*4),o=new Uint8Array(s.n);for(let c=0;c<n;++c){let l=a[4*c],h=a[4*c+1],d=(h<0?~h:h)*3;if(t){r[l]=1;continue}for(let u=d;u<d+3;++u){let p=s.indices[u];if(c<i?r[s.rep[p]]:o[p]){o[l]=r[l]=1;break}}}return r}var kh=256,Ki=s=>{if(!s)throw Error("Invalid animation overrides.")};function xa(s){Ki(s&&typeof s.enabled=="boolean");let e={enabled:s.enabled,parameters:Bt(s.parameters)};return s.switchAs!==void 0&&(Ki(typeof s.switchAs=="string"&&/^[a-z]{1,24}$/.test(s.switchAs)),e.switchAs=s.switchAs),e}function Ph(s,e){return s.parameters={...s.parameters,...e.parameters},s.enabled=e.enabled,e.switchAs===void 0?delete s.switchAs:s.switchAs=e.switchAs,s}function Pe(s,e=s.motion){if(!/^clip-\d+$/.test(e))return null;let t=s.blenderLink?.target?.clips?.[+e.slice(5)];return t&&!t.id?null:Ie(s,e)?.id||null}var ii=class{constructor(e,t=[]){this.base=new WeakMap,this.entries=new Map,this.active=null,Ki(Array.isArray(t)&&t.length<=kh);let n=new Map(e.map(i=>[i.color,i]));for(let i of t){Ki(i&&typeof i.id=="string"&&i.id.length<=128&&/^(?:source:\d+-[a-f0-9]{1,8}:\d+|action:[0-9a-f]{24}:-?\d+|scene:timeline)$/.test(i.id)&&!this.entries.has(i.id)&&typeof i.enabled=="boolean"&&Array.isArray(i.regions)&&i.regions.length===e.length);let r=new WeakMap;for(let a of i.regions){let o=n.get(a?.color);Ki(o&&!r.has(o)),r.set(o,xa(a))}this.entries.set(i.id,{enabled:i.enabled,values:r})}this.capture(e)}capture(e){for(let t of e){let n=xa(t);if(!this.base.has(t)){for(let i of this.entries.values())i.values.has(t)||i.values.set(t,n);this.base.set(t,n)}(this.active?.values||this.base).set(t,n)}}forId(e){let t=this.entries.get(e);return t?.enabled?t:null}view(e,t){let n=this.forId(t);if(n===this.active)return e;let i=n?.values||this.base;return e.map(r=>Ph({...r},i.get(r)))}activate(e,t){let n=this.forId(t);if(this.active===n)return!1;this.active=n;let i=n?.values||this.base;for(let r of e)Ph(r,i.get(r));return!0}edit(e,t,n,i){if(!t)throw Error("Choose an identifiable animation to override.");let r=this.entries.get(t);if(n==="reset")this.entries.delete(t);else if(n==="off")r&&(r.enabled=!1);else if(n==="on"&&r)r.enabled=!0;else{if(Ki(n==="on"||n==="copy"&&i&&i!==t),!r&&this.entries.size>=kh)throw Error("Reset an unused override first. The limit is 256.");let a=this.view(e,n==="copy"?i:null),o=new WeakMap;e.forEach((c,l)=>o.set(c,xa(a[l]))),this.entries.set(t,{enabled:!0,values:o})}this.activate(e,t)}save(e){return Array.from(this.entries,([t,n])=>({id:t,enabled:n.enabled,regions:e.map(i=>({color:i.color,...xa(n.values.get(i))}))}))}};var Zs=s=>{if(!s)throw Error("Invalid clothing override or mismatched fabric parts.")},ig=s=>s==="garment"||gt(s),Nc=s=>s.parts.filter(e=>ig(e[2])),Yi=s=>s[0]+"/"+s[1]+"/"+s[2],Lh=s=>new Map(Nc(s).map(e=>[Yi(e),e[3]])),sg=/^(source:\d+-[a-f0-9]{1,8}:\d+|action:[a-f0-9]{24}:-?\d+|scene:timeline)$/,Nh=(s,e)=>[...s.slice(0,3),...e?[{...e}]:[]];function Uh(s,e,t=[]){Zs(Array.isArray(t)&&t.length<=256&&(!t.length||s));let n=new Map;for(let i of t){Zs(i&&typeof i.id=="string"&&i.id.length<=128&&sg.test(i.id)&&!n.has(i.id)&&typeof i.enabled=="boolean"&&typeof i.follow=="boolean"&&typeof i.muted=="boolean"&&Number.isInteger(i.strength)&&i.strength>=0&&i.strength<=100&&Array.isArray(i.fabrics));let r=Nc(e);Zs(i.fabrics.length===r.length);let a=new Map(r.map((c,l)=>{let h=i.fabrics[l];return Zs(Array.isArray(h)&&h.length===2&&h[0]===c[2]),[Yi(c),Wi(c[2],h[1]===null?void 0:h[1])]})),o={...s,enabled:i.follow,strength:i.strength,parts:s.parts.map(c=>Nh(c,a.get(Yi(c))))};i.muted?o.muted=!0:delete o.muted,i.contact!==void 0?o.contact=Ys(i.contact):delete o.contact,n.set(i.id,{enabled:i.enabled,value:o})}return n}function Fh(s){return Array.from(s.garments,([e,{enabled:t,value:n}])=>({id:e,enabled:t,follow:n.enabled,strength:n.strength,muted:!!n.muted,...n.contact&&{contact:{...n.contact}},fabrics:Nc(n).map(i=>[i[2],i[3]?{...i[3]}:null])}))}function _a(s,e=s.rig.motion){if(!s.garments?.size)return s.baseSurface??s.surface;let t=s.garments.get(Pe(s.rig,e));return t?.enabled?t.value:s.baseSurface}function $s(s,e,t=!1){let n=_a(s,e);if(!s.surfaceStats||!t&&n===s.surface)return!1;let i=!!s.surface?.muted&&!n.muted;s.surface=n;let r=Lh(n),a=s.surfaceStats;return a.styles=s.rig.parts.map((o,c)=>r.get(Yi([o.nodeIndex,o.primitiveIndex,a.roles[c]]))),ni(s,i),!0}function Dh(s,e,t){let n=Pe(s.rig);if(!n||!s.baseSurface)throw Error("Bind clothing and choose a uniquely linked animation first.");let i=s.garments.get(n);if(e==="reset")s.garments.delete(n);else if(e==="off")i&&(i.enabled=!1);else if(e==="on"&&i)i.enabled=!0;else{if(Zs(e==="on"||e==="copy"&&t&&Pe(s.rig,t)&&Pe(s.rig,t)!==n),!i&&s.garments.size>=256)throw Error("Reset an unused clothing override first. The limit is 256.");let r=e==="copy"?_a(s,t):s.baseSurface;s.garments.set(n,{enabled:!0,value:structuredClone(r)})}$s(s,s.rig.motion),s.notifyChange()}function wa(s){let e=s.garments.size&&s.garments.get(Pe(s.rig));e?.enabled?e.value=s.surface:s.baseSurface=s.surface,ni(s),s.notifyChange()}function Bh(s,e){if(!e){s.garments.clear();return}for(let t of s.garments.values()){let n=Lh(t.value);e.binding?t.value.binding=e.binding:delete t.value.binding,t.value={...t.value,gap:e.gap,parts:e.parts.map(i=>n.has(Yi(i))?Nh(i,n.get(Yi(i))):i.slice())}}}function En(s){let e=s.e.ch_ptr(51);return e?new Float32Array(s.e.memory.buffer,e,s.n):null}function Ma(s,e,t,n=!1,i=null){if(!t)return null;if(!e||!En(s))throw Error("The clothing pins need a binding and enough free memory.");let r=i?new Int32Array(i.buffer,i.byteOffset,e.panels*4):new Int32Array(s.e.memory.buffer,s.e.ch_ptr(42),e.panels*4),a=new Float32Array(s.n),o=0;for(let c=0;c<e.panels;c++){let l=r[4*c],h=t[l];h>0&&(a[l]=h,++o)}if(n&&t.some((c,l)=>c!==a[l]))throw Error("Some pins no longer match the saved garment. Check the original geometry.");return o?a:null}function Sa(s,e){s.pins=e,s.pinKey=e?dn([e]):"";let t=En(s.rig);t&&(e?t.set(e):t.fill(0)),s.rig.e.ch_pins(+(!!e&&!s.surface?.muted))}function va(s,e,t){let n=Ma(s.rig,s.surfaceStats,En(s.rig));if(t){s.pinRedo=s.pinRedo.filter(r=>r.index!==e),s.pinUndo.push({index:e,before:t});let i=0;for(let r=s.pinUndo.length-1;r>=0;--r)if(i+=s.pinUndo[r].before.byteLength,s.pinUndo.length-r>24||i>16*1024*1024){s.pinUndo.splice(0,r+1);break}for(;s.pinRedo.length&&(s.pinRedo.length+s.pinUndo.length>24||i+s.pinRedo.reduce((r,a)=>r+a.before.byteLength,0)>16*1024*1024);)s.pinRedo.shift()}Sa(s,n),ni(s),s.notifyChange()}function Aa(s,e,t=!1,n=!1){let i=s.rig.parts[e],r=En(s.rig);if(!(!r||!i))if(t){let a=r.slice(i.begin,i.begin+i.v);r.fill(0,i.begin,i.begin+i.v),va(s,e,a)}else{let a=n?s.pinRedo:s.pinUndo,o=n?s.pinUndo:s.pinRedo,c=a.map(l=>l.index).lastIndexOf(e);if(c<0)return;o.push({index:e,before:r.slice(i.begin,i.begin+i.v)}),r.set(a.splice(c,1)[0].before,i.begin),va(s,e)}}var Ji=["#3df9b5","#ffa372","#ba99ff","#59caff","#ff82b8","#ffda62","#8be0f1","#a7ed6e","#fc7972","#799cff","#e3ae81","#e878fc","#78cc98","#d3ddf7","#ecbbfa","#c6cd61"],nn=Ji.length,Ea="myolab-regions-v2",si={brushSize:38,brushWeight:100,brushFalloff:40,brushSymmetry:!1,smoothStrength:50,rigStiffness:28,rigDamping:22,rigCohesion:48,rigGravity:.45,rigTravel:5},Vh={brushSize:[5,150],brushWeight:[1,100],brushFalloff:[0,100],smoothStrength:[0,100],rigStiffness:[0,100,.01],rigDamping:[0,100,.01],rigCohesion:[0,100,.01],rigGravity:[0,2,5e-4],rigTravel:[.5,15,.005]},Ue=Object.keys(si).filter(s=>s.startsWith("rig"));function Ta(s,e){return s!=="rigGravity"?e+"%":(e===Number(e.toFixed(2))?e.toFixed(2):String(e))+" g"}function Bt(s){let e={};for(let t of Ue){let n=s?.[t];if(!Hh(t,n))throw Error("Invalid or missing physics value for "+t+".");e[t]=n}return e}function Hh(s,e){let[t,n,i=1]=Vh[s];return Number.isFinite(e)&&e>=t&&e<=n&&Math.abs(e/i-Math.round(e/i))<=1e-5}function Uc(s){let e={...si};if(s?.brushSymmetry!==void 0){if(typeof s.brushSymmetry!="boolean")throw Error("Invalid brush symmetry.");e.brushSymmetry=s.brushSymmetry}for(let t of Object.keys(Vh)){let n=s?.[t]??e[t];if(!Hh(t,n))throw Error("Invalid region settings.");e[t]=n}return e}function Fc(s,e,t="Region "+(e+1),n=new Float32Array(s)){return{name:t,color:Ji[e],enabled:!0,count:0,values:n,parameters:{...si},undo:[],redo:[]}}function Oc(s,e){let t=0;for(let n=0;n<s.n;n++)e[n]=e[s.rep[n]],e[n]>.001&&t++;return t}function Dc(s,e,t){let n=typeof s=="string"?s.trim():"";if(!n||n.length>40||/[\x00-\x1F]/.test(n))throw Error("Use a name with 1 to 40 characters.");if(e.some(i=>i!==t&&i.name.toLowerCase()===n.toLowerCase()))throw Error("Another region already has that name.");return n}function Oh(s){let e=parseInt(s.slice(1),16);return(e&255)<<16|e&65280|e>>16}function Bc(s){if(typeof s!="string"||!/^[a-z]{1,24}$/.test(s))throw Error("Invalid preset target.");return s}function zh(s,e){let{name:t,color:n,enabled:i,parameters:r,values:a}=e,o={name:t,color:n,enabled:i,parameters:{...r}};e.promoTarget&&(o.promoTarget=e.promoTarget),e.switchAs&&(o.switchAs=e.switchAs);let c=0;for(let u=0;u<a.length;u++)a[u]!==0&&c++;if(2*c>=a.length)return{...o,encoding:"full",data:s.pack(a)};let l=new Uint8Array(8*c),h=new DataView(l.buffer);for(let u=0,p=0;u<a.length;u++)a[u]!==0&&(h.setUint32(p,u,!0),h.setFloat32(p+4,a[u],!0),p+=8);let d="";for(let u=0;u<l.length;u+=8192)d+=String.fromCharCode(...l.subarray(u,u+8192));return{...o,encoding:"pairs",data:btoa(d)}}function Gh(s,e){if(typeof e.data!="string"||e.data.length>4*Math.ceil(4*s.n/3))throw Error("Invalid region weights.");if(e.encoding==="full")return s.decodeMask({format:Ws,id:s.id,vertices:s.n,data:e.data});if(e.encoding!=="pairs")throw Error("Unsupported weight encoding.");let t=atob(e.data);if(t.length%8!==0||t.length>4*s.n)throw Error("Invalid sparse region.");let n=new Float32Array(s.n),i=new DataView(Uint8Array.from(t,r=>r.charCodeAt(0)).buffer);for(let r=0,a=-1;r<t.length;r+=8){let o=i.getUint32(r,!0),c=i.getFloat32(r+4,!0);if(o>=s.n||o<=a||!(c>0&&c<=1))throw Error("Invalid region weight or vertex.");n[o]=c,a=o}return n}var Qi=class{constructor(e){this.rig=e,this.editRevision=0,this.items=[Fc(e.n,0)],this.profiles=new ii(this.items),this.frameRate=0,this.surface=this.surfaceStats=null,this.baseSurface=null,this.garments=new Map,this.pins=null,this.pinKey="",this.pinUndo=[],this.pinRedo=[],this.blendTracks=[],this.bakeRecords=[],this.animated=null,this.index=0,this.clock=0,e.regions=this,this.commitMask()}get current(){return this.items[this.index]}notifyChange(){this.profiles.capture(this.items),++this.editRevision,this.onChange?.(),this.projectChanged?.()}get defaultLayer(){let e=this.current;return this.items.length===1&&e.enabled&&!e.promoTarget&&!e.switchAs&&e.name==="Region 1"&&Object.keys(si).every(t=>e.parameters[t]===si[t])}get hasWork(){return!!this.surface||!!this.profiles.entries.size||!!this.blendTracks.length||!this.defaultLayer||this.current.count>0}setSurface(e){let t=e&&Ma(this.rig,e.stats,this.pins,!1,e.data);this.baseSurface=e?.settings||null,Bh(this,this.baseSurface),this.pinUndo=[],this.pinRedo=[],Sa(this,t),Qs(this,e),$s(this,this.rig.motion),this.notifyChange()}clothingFor(e){return _a(this,e)}overrideClothing(e,t){Dh(this,e,t)}muteClothing(e){if(!this.surface||!!this.surface.muted===e)return;this.surface={...this.surface},e?this.surface.muted=!0:delete this.surface.muted;let t=this.garments.get(Pe(this.rig));t?.enabled?t.value=this.surface:this.baseSurface=this.surface,ni(this,!e),this.notifyChange()}tuneFabric(e,t){let n=this.surfaceStats,i=this.surface;if(!i||!Number.isInteger(e)||!n.matched[e])throw Error("Choose a linked fabric part.");let r=Wi(n.roles[e],t);if(JSON.stringify(r)===JSON.stringify(n.styles[e]))return;let a=n.styles.slice();a[e]=r,this.surface=Js(this.rig,n.roles,i.gap,i.strength,i.enabled,i.contact,a,i.binding),i.muted&&(this.surface.muted=!0),n.styles=a,wa(this)}tuneContact(e){if(!this.surface)throw Error("Bind clothing first.");let t=Ys(e);if((t.fabric&&t.fabric.mode!=="off"||t.skinFriction&&t.mode==="correct")&&!this.rig.e.ch_fabric_available())throw Error("Too little memory for fabric collisions.");if(t.swept&&!this.rig.e.ch_sweep_available())throw Error("Too little memory for swept collisions.");JSON.stringify(this.surface.contact)!==JSON.stringify(t)&&(this.surface={...this.surface,contact:t},wa(this))}tuneSurface(e,t){if(!this.surface||typeof e!="boolean"||!Number.isInteger(t)||t<0||t>100)throw Error("Check the Follow Surface settings.");this.surface.enabled===e&&this.surface.strength===t||(this.surface={...this.surface,enabled:e,strength:t},wa(this))}forMotion(e){return this.profiles.view(this.items,Pe(this.rig,e))}activateMotion(e){let t=$s(this,e);return!this.profiles.activate(this.items,Pe(this.rig,e))&&!t?!1:(this.animated=null,this.compile(),++this.editRevision,!0)}override(e,t){let n=t?Pe(this.rig,t):null;this.profiles.edit(this.items,Pe(this.rig),e,n),this.animated=null,this.compile(),this.notifyChange()}setFrameRate(e){if(!Number.isFinite(e)||e!==0&&(e<1||e>120))throw Error("Choose a preview rate between 1 and 120 fps.");this.frameRate=e,this.notifyChange()}addPainted(e,t=!1){if(!e.length)return[];let n=this.current,r=!this.profiles.entries.size&&this.defaultLayer&&!n.undo.length&&!n.redo.length&&(t||!n.values.some(Boolean))?[]:this.items.slice(),a=r.length,o=a+e.length-nn;if(o>0)throw Error("Free "+o+" more region slot"+(o===1?"":"s")+" to fit all matches. The limit is "+nn+". No changes made.");for(let{name:c,values:l,count:h,settings:d,target:u}of e){let p=Ji.findIndex(g=>!r.some(b=>b.color===g)),f=Fc(this.rig.n,p,Dc(c,r),l);f.count=h,f.parameters=Uc(d),f.promoTarget=u,r.push(f)}return this.lastBatch={items:this.items,index:this.index},this.items=r,this.select(a),r.slice(a)}undoBatch(){if(!this.lastBatch)return!1;let{items:e,index:t}=this.lastBatch;return this.lastBatch=null,this.items=e,this.select(t),!0}add(){if(this.items.length>=nn)throw Error("This setup already has "+nn+" regions.");let e=Ji.findIndex(n=>!this.items.some(i=>i.color===n)),t=e+1;for(;this.items.some(n=>n.name.toLowerCase()==="region "+t);)t++;this.lastBatch=null,this.items.push(Fc(this.rig.n,e,"Region "+t)),this.select(this.items.length-1)}rename(e){this.current.name=Dc(e,this.items,this.current),this.animated&&this.retune(),this.lastBatch=null,this.notifyChange()}remove(){if(this.items.length===1)throw Error("Keep at least one region.");this.lastBatch=null,this.items.splice(this.index,1),this.select(Math.min(this.index,this.items.length-1))}enable(e,t){this.lastBatch=null,this.items[e].enabled=!!t,this.compile(),this.notifyChange()}select(e){if(!Number.isInteger(e)||!this.items[e])throw Error("Unknown region.");this.index=e;let t=this.rig;t.setSymmetry(this.current.parameters.brushSymmetry),t.mask.set(this.current.values),t.totalSelected=this.current.count,++t.maskVersion,this.compile(),this.notifyChange()}commitMask(){this.lastBatch=null;let e=this.rig;e.totalSelected=this.current.count=e.e.ch_weld(),this.current.values.set(e.mask),this.current.paintRevision=(this.current.paintRevision||0)+1,this.compile(),this.notifyChange()}setParameters(e,t=this.current.switchAs??null){let n=Uc(e),i=this.current.parameters,r=t!==(this.current.switchAs??null);!r&&Object.keys(n).every(a=>n[a]===i[a])||(t===null?delete this.current.switchAs:this.current.switchAs=Bc(t),this.lastBatch=null,this.rig.setSymmetry(n.brushSymmetry),this.current.parameters=n,this.notifyChange(),this.current.enabled&&this.current.count&&(this.animated&&r||Object.keys(n).some(a=>a.startsWith("rig")&&n[a]!==i[a]))&&this.retune())}setPhysics(e){let t=[],n=new Set;for(let{layer:i,settings:r}of e){if(!this.items.includes(i)||n.has(i))throw Error("Invalid region for preset switch.");n.add(i);let a=Bt(r);Ue.some(o=>i.parameters[o]!==a[o])&&t.push({layer:i,values:a})}if(t.length){this.lastBatch=null;for(let{layer:i,values:r}of t)i.parameters={...i.parameters,...r};t.some(({layer:i})=>i.enabled&&i.count)&&this.retune(),this.notifyChange()}}response(e){return this.animated?.settings(e)??e.parameters}retune(e=!1){let{e:t,staging:n,activeIds:i}=this.rig,r=t.ch_retune_begin();for(let a of this.items){if(!a.enabled||!a.count)continue;let o=a.values,c=this.response(a);for(let l=0;l<r;l++)n[l]=o[i[l]];t.ch_retune_add(c.rigStiffness/100,c.rigDamping/100,c.rigGravity,c.rigCohesion/100,c.rigTravel*.032)}t.ch_retune_end(),!e&&this.surface&&t.ch_cache_show(),++this.rig.shapeVersion}compile(){let e=this.rig,t=e.e,n=this.current.color;t.ch_regions_begin(Oh(n));for(let i of this.items){if(!i.enabled||!i.count)continue;let r=this.response(i);e.staging.set(i.values),t.ch_region_add(r.rigStiffness/100,r.rigDamping/100,r.rigGravity,r.rigCohesion/100,r.rigTravel*.032,i===this.current?0:Oh(i.color))}this.simulated=t.ch_regions_finish(),++e.shapeVersion,e.accent=[1,3,5].map(i=>parseInt(n.slice(i,i+2),16)),++e.overlayVersion}record(e){let t=this.current;t.redo.length=0,t.undo.push({values:e,time:++this.clock});let n=Math.min(30,Math.max(4,Math.floor(24e6/e.byteLength))),i=this.items.flatMap(r=>[r.undo,r.redo]);for(;i.reduce((r,a)=>r+a.length,0)>n;)i.filter(a=>a.length).sort((a,o)=>a[0].time-o[0].time)[0].shift()}history(e){let t=this.current,n=this.rig,[i,r]=e?[t.redo,t.undo]:[t.undo,t.redo];i.length&&(r.push({values:n.mask.slice(),time:++this.clock}),n.mask.set(i.pop().values),n.updateWeights())}save(){let e=this.rig,t=this.baseSurface||this.surface,n=this.pins&&zh(e,{values:this.pins}),i=e.blenderLink?.target?.clips?.map(r=>r?.id||null);return{format:Ea,file:e.fileName,id:e.id,vertices:e.n,active:this.index,...i&&{clipBindings:i},...this.frameRate&&{frameRate:this.frameRate},...t&&{surface:structuredClone(t)},...n&&{clothingPins:{encoding:n.encoding,data:n.data}},...this.garments.size&&{clothingOverrides:Fh(this)},...this.profiles.entries.size&&{overrides:this.profiles.save(this.items)},...this.blendTracks.length&&{blendTracks:hn(this.blendTracks)},...this.bakeRecords.length&&{bakeRecords:hs(this.bakeRecords)},regions:this.profiles.view(this.items,null).map(r=>zh(e,r))}}linkedDocument(e,t){let n={...this.save(),enabled:t};return delete n.id,delete n.file,delete n.clipBindings,{revision:e,layout:this.rig.parts.map(i=>[i.nodeIndex,i.primitiveIndex,i.v]),setup:n}}loadLinked({layout:e,setup:t}){let n=this.rig;if(e.length!==n.parts.length||t.vertices!==n.n)throw Error("Saved regions have a different mesh layout.");let i=new Map(n.parts.map(o=>[o.nodeIndex+"/"+o.primitiveIndex,o])),r=0,a=e.map(([o,c,l])=>{let h=o+"/"+c,d=i.get(h);if(!d||d.v!==l)throw Error("Cannot match a saved region to the exported mesh.");i.delete(h);let u=[r,r+l,d.begin];return r+=l,u});if(r!==n.n||i.size)throw Error("Incomplete vertex mapping.");this.load({...t,id:n.id},a)}load(e,t=null){let n=this.rig;if(!e||![Ws,Ea].includes(e.format))throw Error("Choose a SoftLab setup JSON.");if(e.id!==n.id||e.vertices!==n.n)throw Error("This setup belongs to a different GLB. Open the original file.");let i=e.format===Ws,r=i?[{...e,encoding:"full",name:"Region 1",color:Ji[0],enabled:!0}]:e.regions,a=i?0:e.active;if(!Array.isArray(r)||!r.length||r.length>nn||!Number.isInteger(a)||a<0||a>=r.length)throw Error("Invalid region list.");let o=hn(e.blendTracks),c=hs(e.bakeRecords),l=e.frameRate===void 0?0:e.frameRate;if(!Number.isFinite(l)||l!==0&&(l<1||l>120))throw Error("Invalid preview frame rate.");if(e.overrides!==void 0&&(!Array.isArray(e.overrides)||e.overrides.length>256))throw Error("Invalid animation overrides.");let h=(e.overrides||[]).map(y=>({...y}));if(e.clothingOverrides!==void 0&&(!Array.isArray(e.clothingOverrides)||e.clothingOverrides.length>256))throw Error("Invalid clothing overrides.");let d=(e.clothingOverrides||[]).map(y=>({...y}));if(!t&&(e.clipBindings||n.blenderLink?.target)){let y=e.clipBindings;if(y&&(!Array.isArray(y)||y.length!==n.clips.length||y.some(x=>x!==null&&(typeof x!="string"||!/^(action:[a-f0-9]{24}:-?\d+|scene:timeline)$/.test(x)))))throw Error("Invalid clip links in this setup.");let v=new Map;n.clips.forEach((x,_)=>{let S=y?.[_]||"source:"+n.id+":"+_;if(v.has(S))throw Error("Duplicate clip links in this setup.");v.set(S,Ie(n,"clip-"+_)?.id||S)});for(let x of[...o,...c,...h,...d])x.id=v.get(x.id)||x.id;hn(o),hs(c)}let u=[];for(let y of r){if(!y||!Ji.includes(y.color)||u.some(S=>S.color===y.color)||typeof y.enabled!="boolean")throw Error("Invalid region properties.");let v=Dc(y.name,u),x=Gh(n,y);if(t){let S=new Float32Array(n.n);for(let[E,A,w]of t)S.set(x.subarray(E,A),w);x=S}let _=Oc(n,x);u.push({name:v,...y.promoTarget!==void 0&&{promoTarget:Bc(y.promoTarget)},...y.switchAs!==void 0&&{switchAs:Bc(y.switchAs)},color:y.color,enabled:y.enabled,values:x,count:_,parameters:Uc(y.parameters),undo:[],redo:[]})}let p=new ii(u,h),f=yl(n,o),g=qi(n,e.surface),b=Uh(g?.settings,e.surface,d),m=null;if(!n.e.ch_fabric_available()&&[...b.values()].some(y=>y.value.contact?.fabric&&y.value.contact.fabric.mode!=="off"||y.value.contact?.skinFriction&&y.value.contact.mode==="correct"))throw Error("Reduce mesh size to restore fabric collisions.");if(!n.e.ch_sweep_available()&&[...b.values()].some(y=>y.value.contact?.swept))throw Error("Reduce mesh size to restore swept collisions.");if(e.clothingPins!==void 0){let y=Gh(n,e.clothingPins);if(t){let v=new Float32Array(n.n);for(let[x,_,S]of t)v.set(y.subarray(x,_),S);y=v}m=Ma(n,g?.stats,y,!0,g?.data)}this.garments=b,this.baseSurface=g?.settings||null,this.pinUndo=[],this.pinRedo=[],(g||this.surface)&&(Sa(this,m),Qs(this,g),$s(this,n.motion)),this.lastBatch=null,this.blendTracks=f,this.profiles=p,this.frameRate=l,this.profiles.activate(u,Pe(n)),this.bakeRecords=c,this.animated=null,this.items=u,this.select(a),n.e.ch_reset()}};var Ra={name:"softlab",version:"2.0.0-alpha.7",private:!0,type:"module",scripts:{build:"node scripts/build.mjs",web:"node scripts/build.mjs --web-only",test:"node tests/entry.mjs && node tests/project.mjs && node tests/compare.mjs && node tests/character.mjs && node tests/playback.mjs && node tests/playback-cache.mjs && node tests/overrides.mjs && node tests/surface.mjs && node tests/contact.mjs && node tests/cloth.mjs && node tests/clothing-actions.mjs && node tests/fast-limbs.mjs && node tests/fabric.mjs && node tests/dense.mjs && node tests/frames.mjs && node tests/regions.mjs && node tests/smooth.mjs && node tests/symmetry.mjs && node tests/presets.mjs && node tests/bone-paint.mjs && node tests/promo-regions.mjs && node tests/preset-pairs.mjs && node tests/blend.mjs && node tests/keys.mjs && node tests/bake.mjs && node tests/batch.mjs && node tests/combined.mjs && node tests/compression.mjs",bench:"node tests/bench.mjs"},devDependencies:{esbuild:"0.25.5"},dependencies:{meshoptimizer:"0.24.0",three:"0.176.0"}};var Zi=1024**2,ag=180*Zi+96*Zi+1024,Xh="softlab-project",qh=1,zc=new TextDecoder("utf-8",{fatal:!0}),Te=(s,e)=>{if(!s)throw Error(e||"Damaged or unsupported .softlab project. Choose a complete project file.")},Kh=s=>typeof s=="string"&&s.length<=512&&/^[^/\\:\0-\x1f]+\.glb$/i.test(s),jh=[5,10,15,24,30,60],Gc=["auto","compressed","high","exact"],st=s=>typeof s=="boolean",sn=(s,e,t)=>Number.isFinite(s)&&s>=e&&s<=t,Yh=(s,e)=>Number.isInteger(s)&&s>=0&&s<e,Wh=(s,e)=>typeof s=="string"&&(["rest","sway"].includes(s)||/^clip-(0|[1-9]\d*)$/.test(s)&&Yh(+s.slice(5),e));function Jh(s){return(s.split(/[\\/]/).pop().replace(/\.(?:glb|softlab)$/i,"").replace(/[<>:"|?*\x00-\x1f]/g,"-").replace(/^\.+|[. ]+$/g,"").slice(0,150)||"Character")+".softlab"}function $i(s){Te(s?.format===Xh),Te(s.version===qh,"Unsupported SoftLab project version. Use a compatible version of SoftLab.");let{setup:e,clips:t,view:n,bake:i}=s;Te(e?.format===Ea&&Kh(e.file)&&typeof e.id=="string"&&/^\d+-[a-f0-9]{1,8}$/.test(e.id)&&Number.isInteger(e.vertices)&&sn(e.vertices,1,1e6)&&!e.clipBindings),Te(st(e.enabled)&&Array.isArray(t)&&t.length<=65535);let r=t.length;Te(Wh(e.motion,r)&&[".25",".5","1","1.5"].includes(e.rate));let a=new Set(["sway"]);for(let[d,u]of t.entries())Te(u&&u.index===d&&typeof u.name=="string"&&u.name.length<=4096&&sn(u.duration,0,Number.MAX_SAFE_INTEGER)&&typeof u.id=="string"&&/^source:\d+-[a-f0-9]{1,8}:\d+$/.test(u.id)&&!a.has(u.id)),a.add(u.id);for(let d of[e.blendTracks,e.bakeRecords,e.overrides,e.clothingOverrides])d!==void 0&&Te(Array.isArray(d)&&d.every(u=>a.has(u?.id)));Te(n&&["paint","erase","smooth","test"].includes(n.tool)&&[0,1,2].includes(n.mode)&&["auto","fast","full"].includes(n.quality)&&sn(n.time,0,Number.MAX_SAFE_INTEGER)&&st(n.solo)&&st(n.bones)&&st(n.grid)&&st(n.tuning)&&st(n.compare)&&sn(n.split,30,70)&&sn(n.zoom,.3,22)&&sn(n.yaw,-1e8,1e8)&&sn(n.pitch,-1.58,1.58)&&Array.isArray(n.camera)&&n.camera.length===3&&n.camera.every(d=>sn(d,-1e7,1e7))&&typeof n.part=="string"&&/^(mesh|bone):\d+$/.test(n.part),"Invalid project view settings.");let o=n.clothingView;o!==void 0&&Te(e.surface&&o&&Number.isInteger(o.part)&&o.part>=0&&st(o.map)&&st(o.only)&&["before","after","points","pins","sweeps","fabric"].includes(o.display),"Invalid clothing view."),Te(i&&st(i.batchTab)&&(i.verifyClothing===void 0||st(i.verifyClothing)));let{single:c,batch:l}=i;c!==null&&Te(c&&(Wh(c.motion,r)||c.motion==="nudge")&&st(c.loop)&&jh.includes(c.fps)&&Gc.includes(c.compression)),Te(l&&jh.includes(l.fps)&&Gc.includes(l.quality)&&Array.isArray(l.rows)&&(l.rows.length===r||!l.rows.length));for(let d of l.rows)Te(d&&st(d.checked)&&st(d.loop)&&(d.mode===""||Gc.includes(d.mode)));let h=l.combined;return h!==void 0&&Te(h&&st(h.selected)&&Number.isInteger(h.cap)&&sn(h.cap,1,512)&&[1,2,5].includes(h.error),"Invalid combined export settings."),s}function Qh(s,e,t){let n=s.regions.save(),i=new Map([["sway","sway"]]),r=s.clips.map((d,u)=>{let p=s.projectIds?.[u]||"source:"+s.id+":"+u,f=Ie(s,"clip-"+u)?.id;return f&&i.set(f,p),{index:u,id:p,name:d.name,duration:d.duration}});delete n.clipBindings,n.clothingOverrides&&(n.clothingOverrides=n.clothingOverrides.filter(d=>i.has(d.id)).map(d=>({...d,id:i.get(d.id)})));let a=s.blenderLink?.target?.fps;!n.frameRate&&Number.isFinite(a)&&a>=1&&a<=120&&(n.frameRate=a),n.overrides&&(n.overrides=n.overrides.filter(d=>i.has(d.id)).map(d=>({...d,id:i.get(d.id)}))),n.blendTracks&&(n.blendTracks=n.blendTracks.filter(d=>i.has(d.id)).map(d=>({...d,id:i.get(d.id)}))),n.bakeRecords&&(n.bakeRecords=n.bakeRecords.filter(d=>i.has(d.id)).map(d=>({...d,id:i.get(d.id),result:d.result.endsWith(".glb")?d.result:"previous-bake.glb"})));let{enabled:o,rate:c,...l}=e;n.file=Kh(s.fileName)?s.fileName:"Character.glb";let h={...n,motion:s.motion,rate:c,enabled:o};return $i({format:Xh,version:qh,createdWith:Ra.version,setup:h,clips:r,view:l,bake:t})}async function Zh(s,e,t){let n=new Blob([JSON.stringify($i(e))],{type:"application/json"}),i=s instanceof Blob?s:new Blob([s],{type:"model/gltf-binary"});return Te(n.size<=96*Zi&&i.size<=180*Zi,"The project exceeds the size limit. Save the setup separately."),Ka([["project.json",n],["source.glb",i]],void 0,t)}async function $h(s){Te(s&&s.size>=220&&s.size<=ag,"Choose a complete .softlab project within the size limit.");let e=async(c,l)=>(Te(c>=0&&l>=0&&c+l<=s.size),new Uint8Array(await s.slice(c,c+l).arrayBuffer())),t=0,n,i,r=[];for(let[c,l]of[["project.json",96*Zi],["source.glb",180*Zi]]){let h=t,d=await e(t,30+c.length),u=new DataView(d.buffer);Te(u.getUint32(0,!0)===67324752&&u.getUint32(6,!0)===0&&u.getUint16(26,!0)===c.length&&!u.getUint16(28,!0)&&zc.decode(d.subarray(30))===c);let p=u.getUint32(18,!0);Te(p>0&&p<=l&&u.getUint32(22,!0)===p),t+=d.length;let f=await e(t,p);if(Te(~qa(-1,f)>>>0===u.getUint32(14,!0),"Project checksum failed. The file may be incomplete or damaged."),c==="project.json"){try{n=JSON.parse(zc.decode(f))}catch{throw Error("The project settings are damaged.")}$i(n)}else i=f.buffer;r.push({name:c,start:h,header:d.subarray(4,30)}),t+=p}let a=t;for(let{name:c,start:l,header:h}of r){let d=await e(t,46+c.length),u=new DataView(d.buffer);Te(u.getUint32(0,!0)===33639248&&h.every((p,f)=>d[6+f]===p)&&!u.getUint32(32,!0)&&!u.getUint16(36,!0)&&!u.getUint32(38,!0)&&u.getUint32(42,!0)===l&&zc.decode(d.subarray(46))===c),t+=d.length}let o=new DataView((await e(t,22)).buffer);return Te(o.getUint32(0,!0)===101010256&&!o.getUint32(4,!0)&&o.getUint16(8,!0)===2&&o.getUint16(10,!0)===2&&o.getUint32(12,!0)===t-a&&o.getUint32(16,!0)===a&&!o.getUint16(20,!0)&&t+22===s.size),{source:i,project:n}}function ed(s,e){$i(e);let{setup:t,clips:n,view:i}=e;Te(s.id===t.id&&s.n===t.vertices&&n.length===s.clips.length&&n.every((c,l)=>c.name===s.clips[l].name&&c.duration===s.clips[l].duration),"The character and animation list do not match the saved project.");let[r,a]=i.part.split(":");Te(Yh(+a,r==="mesh"?s.parts.length:s.bones.length)),s.projectIds=n.map(c=>c.id);let o=new Qi(s);if(o.load(t),i.clothingView){let c=i.clothingView.part,l=o.surfaceStats;Te(l?.matched[c]&&l.roles[c]!=="detail","The selected fabric is missing.")}return s.changeMotion(t.motion),s.poseAt(i.time),s.e.ch_reset(),o}var Ct=s=>document.getElementById(s);function td(s,{archive:e,consent:t,download:n,saveFile:i}){let r=Ct("autoRecover"),a=Ct("recoveryState"),o=Ct("recoveryOffer"),c=Ct("backupNow"),l=[...o.querySelectorAll("button")],h,d,u,p,f=0,g=!1,b=0,m=w=>new Date(w).toLocaleString(void 0,{dateStyle:"short",timeStyle:"short"});function y(){o.hidden=!d;for(let w of l)w.disabled=g||!!u;Ct("recoveryDate").textContent=d?"Recovery copy \xB7 "+m(d.at):"",r.disabled=!h||g}function v(){++b,clearTimeout(p),r.checked=!1,c.hidden=!0,a.textContent=d?"Copy available in Open":"Off",y()}function x(){v(),a.textContent="Local copy unavailable",c.hidden=!1,s.rig&&s.notify("Recovery unavailable. Use Save project for a downloaded backup.")}async function _(w){let M=++f;h=w,g=!0,y();try{let T=await h("info");if(M!==f)return;d=T,v()}catch{M===f&&x()}finally{M===f&&(g=!1,y())}}function S(w=1800){r.checked&&(clearTimeout(p),a.textContent="Edits pending",p=setTimeout(E,w))}async function E(){if(!r.checked||!s.rig)return;if(u||s.view.drag||s.baking||s.busy)return S(800);let w=b,M=s.rig,T=d?.stamp||"";a.textContent="Saving\u2026",u=(async()=>{let R=await e();w!==b||M!==s.rig||(d=await h("save",T,R),w===b&&a.textContent==="Saving\u2026"&&(a.textContent="Saved "+m(d.at)),w!==b&&!r.checked&&(a.textContent="Copy available in Open"))})(),y();try{await u}catch{if(w===b){try{d=await h("info")}catch{}x()}}finally{u=null,y()}}r.onchange=()=>{if(!r.checked||!t()||d&&!window.confirm("Replace the existing local recovery copy with this project? Download the previous copy from Open to keep it."))return v();c.hidden=!0,S(0)},c.onclick=i;async function A(w){if(!d||g||u||w==="discard"&&!window.confirm("Discard the local recovery copy? Your open work and downloaded files will stay unchanged."))return;let M=r.checked;w!=="download"&&v(),g=!0,y();try{if(w==="discard")await h("discard",d.stamp),d=null,v(),s.status("Recovery copy discarded.");else{let T=await h("read",d.stamp);if(!T?.size)throw Error("No recovery copy available.");w==="download"?n(T,"SoftLab-recovery.softlab"):await s.load(Object.assign(T,{name:"SoftLab-recovery.softlab"}))?s.notify("Recovered a separate copy. Save project to keep it."):M&&(r.checked=!0,S())}}catch(T){try{d=await h("info")}catch{}s.status(T.message||"Recovery copy unavailable.",!0)}finally{g=!1,y()}}Ct("restoreRecovery").onclick=()=>A("restore"),Ct("downloadRecovery").onclick=()=>A("download"),Ct("discardRecovery").onclick=()=>A("discard"),Ct("characterApp").addEventListener("change",w=>{w.target!==r&&S()});for(let w of["pointerup","wheel"])Ct("rigStage").addEventListener(w,()=>S(),{passive:!0});for(let w of["floorGrid","boneOverlay","compareView","editWeights","editPhysics","rigPlay"])Ct(w).addEventListener("click",()=>S());return document.addEventListener("visibilitychange",()=>{document.hidden&&r.checked&&a.textContent==="Edits pending"&&S(0)}),y(),{connect:_,pause:v,edited:S,get available(){return!!d}}}var Ke=s=>document.getElementById(s);function nd(s,e){let t=document.createElement("a");t.href=URL.createObjectURL(s),t.download=e,t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),6e4)}function id(s){let e=Ke("saveProject"),t=Ke("projectFile"),n=!1,i;function r(){let d=s.view;return Qh(s.rig,{enabled:Ke("enableRig").checked,rate:Ke("rigRate").value,tool:s.tool,mode:d.mode,time:s.playback.time,quality:d.quality,tuning:s.tuning,grid:Ke("floorGrid").getAttribute("aria-pressed")==="true",part:Ke("rigPart").value,solo:Ke("soloPart").checked,bones:d.bones,yaw:d.yaw,pitch:d.pitch,zoom:d.zoom,camera:[...d.camera],...s.comparison.snapshot(),...s.regions.surface&&{clothingView:s.clothing.snapshot()}},s.projectBake.read())}function a(){return!s.rig.licensed||window.confirm("This project includes the licensed character and animation in "+s.rig.fileName+`. Keep the project private. Use Save setup to share settings without the model.

Continue with the full project?`)}let o;function c(){let d=r();return o??(o=new Blob([s.rig.source],{type:"model/gltf-binary"})),Zh(o,d)}async function l(){let d=s.rig;if(!d||n||s.busy||s.baking||!a())return;let u=i;n=e.disabled=!0,e.setAttribute("aria-busy","true");try{s.presets.finishBlend(),s.view.finish(),s.notify("Preparing "+u+"\u2026");let p=await c();nd(p,u),s.rig===d&&s.notify("Download requested for "+u+". Check your downloads.")}catch(p){s.notify("Could not save the project. "+p.message)}finally{n=e.disabled=!1,e.removeAttribute("aria-busy")}}e.onclick=l,Ke("pickProject").onclick=()=>t.click(),Ke("refreshGlb").onclick=()=>Ke("animationFile").click(),Ke("animationFile").onchange=d=>{let u=d.target.files[0];d.target.value="",u&&s.load(u,null,!0)},t.onchange=d=>{let u=d.target.files[0];d.target.value="",u&&s.load(u)};let h=td(s,{archive:c,consent:a,download:nd,saveFile:l});return{snapshot:r,save:l,recovery:h,edited:()=>h.edited(),activate(d,u,p){if(o=null,h.pause(),d.regions.projectChanged=()=>h.edited(),i=Jh(p||d.fileName),s.projectBake.restore(u?.bake),!u)return s.clothing.restore();let f=u.view,g=s.view;s.showSetup(u.setup),Ke("rigPart").value=f.part,Ke("soloPart").checked=f.solo,s.solo(),s.selectTool(f.tool),s.regionTab(f.tuning),Ke("floorGrid").setAttribute("aria-pressed",String(f.grid)),g.grid=!g.blender||f.grid,s.display(f.mode),s.setPlaying(!1),g.quality=Ke("rigQuality").value=f.quality,g.bones=f.bones,Ke("boneOverlay").setAttribute("aria-pressed",String(f.bones)),g.yaw=f.yaw,g.pitch=f.pitch,g.zoom=f.zoom,g.camera=[...f.camera],s.time=f.time,s.playback.resume(),s.comparison.restore(f),s.clothing.restore(f.clothingView),g.dirty=!0}}}function Vc(s,e){if(!s)throw Error(e)}function sd(s,e){let t=Array(e).fill(1/0),n=Array(e).fill(-1/0);for(let i=0;i<s.length;i++){let r=s[i],a=i%e;if(!Number.isFinite(r))throw Error("A non-finite value was found in the animation.");r<t[a]&&(t[a]=r),r>n[a]&&(n[a]=r)}return{min:t,max:n}}var rn=class{constructor(e){let t=new DataView(e),n=t.getUint32(12,!0);this.doc=JSON.parse(new TextDecoder().decode(new Uint8Array(e,20,n)));let i=this.doc;Vc(i.buffers?.length===1&&!i.buffers[0].uri&&n+28<=e.byteLength&&t.getUint32(24+n,!0)===5130562,"Baking needs a self-contained GLB with one embedded binary buffer. Export it without compression.");let r=t.getUint32(20+n,!0);Vc(r>=i.buffers[0].byteLength&&r+n+28===e.byteLength&&!(r%4),"The GLB has an invalid or unsupported binary chunk."),this.chunks=[new Uint8Array(e,28+n,r)],this.size=r,i.bufferViews??(i.bufferViews=[]),i.animations??(i.animations=[]),this.empty=new Map}view(e){let t=this.doc,n={buffer:0,byteOffset:this.size,byteLength:e.byteLength};this.chunks.push(e),this.size+=e.byteLength;let i=(4-this.size%4)%4;return i&&(this.chunks.push(new Uint8Array(i)),this.size+=i),Vc(this.size<=384*1024*1024,"This bake exceeds the export memory budget. Reduce the sample rate or region size."),t.bufferViews.push(n)-1}floats(e,t=1){let n=["","SCALAR","VEC2","VEC3","VEC4"][t],i=sd(e,t);return this.doc.accessors.push({bufferView:this.view(e),componentType:5126,count:e.length/t,type:n,...i})-1}vectorWriter(e,t){let n=e.length<t,i=n&&e.length?{bufferView:this.view(e),componentType:e.BYTES_PER_ELEMENT===2?5123:5125}:null;return r=>{if(!e.length&&this.empty.has(t))return this.empty.get(t);let{min:a,max:o}=sd(r,3),c={componentType:5126,count:t,type:"VEC3",min:a,max:o};if(!n)c.bufferView=this.view(r);else{for(let h=0;h<3;h++)a[h]=Math.min(a[h],0),o[h]=Math.max(o[h],0);i&&(c.sparse={count:e.length,indices:i,values:{bufferView:this.view(r)}})}let l=this.doc.accessors.push(c)-1;return e.length||this.empty.set(t,l),l}}finish(){this.doc.buffers[0].byteLength=this.size;let e=new TextEncoder().encode(JSON.stringify(this.doc)),t=new Uint8Array((4-e.length%4)%4).fill(32),n=e.length+t.length,i=new Uint32Array([1179937895,2,28+n+this.size,n,1313821514]),r=new Uint32Array([this.size,5130562]);return new Blob([i,e,t,r,...this.chunks],{type:"model/gltf-binary"})}};function rd(s,e,t,n){t.fill(0);for(let i=0;i<e.length;i+=3){let r=e[i],a=e[i+1],o=e[i+2],c=s[a]-s[r],l=s[a+1]-s[r+1],h=s[a+2]-s[r+2],d=s[o]-s[r],u=s[o+1]-s[r+1],p=s[o+2]-s[r+2],f=l*p-h*u,g=h*d-c*p,b=c*u-l*d;for(let m=i;m<i+3;m++){let y=e[m];t[y]+=f,t[y+1]+=g,t[y+2]+=b}}for(let i=0;i<t.length;i+=3){let r=Math.sqrt(t[i]*t[i]+t[i+1]*t[i+1]+t[i+2]*t[i+2]);n&&(n[i/3]=r>1e-18?1/r:0),r>0&&(t[i]/=r,t[i+1]/=r,t[i+2]/=r)}}function og(s,e,t,n,i,r){n.fill(0);for(let a=0;a<e.length;a+=3){let o=e[a],c=e[a+1],l=e[a+2],h=s[c]-s[o],d=s[c+1]-s[o+1],u=s[c+2]-s[o+2],p=s[l]-s[o],f=s[l+1]-s[o+1],g=s[l+2]-s[o+2],b=t[c]-t[o],m=t[c+1]-t[o+1],y=t[c+2]-t[o+2],v=t[l]-t[o],x=t[l+1]-t[o+1],_=t[l+2]-t[o+2],S=m*g-y*f+d*_-u*x,E=y*p-b*g+u*v-h*_,A=b*f-m*p+h*x-d*v;for(let w=a;w<a+3;w++){let M=e[w];n[M]+=S,n[M+1]+=E,n[M+2]+=A}}for(let a=0;a<n.length;a+=3){let o=n[a]*i[a]+n[a+1]*i[a+1]+n[a+2]*i[a+2];for(let c=a;c<a+3;c++)n[c]=(n[c]-i[c]*o)*r[a/3]}}function ad(s,e,t,n,i=!1,r){let{begin:a,v:o,first:c,faces:l,attr:h}=t,d=o>65535?Uint32Array:Uint16Array,u=[],p=new Uint8Array(o);for(let A=0;A<o;A++)(r||e.strength)[a+A]>.001&&(p[A]=1,u.push(A));let f=s.vectorWriter(new d(u),o),g=n.targets??(n.targets=[]),b,m,y,v,x,_,S,E;if(h.normal&&u.length){y=new Uint32Array(l*3);for(let A=0;A<y.length;A+=3){let w=3*c+A,M=e.indices[w]-a,T=e.indices[w+1]-a,R=e.indices[w+2]-a;y[A]=3*M,y[A+1]=3*T,y[A+2]=3*R,(p[M]===1||p[T]===1||p[R]===1)&&(p[M]||(p[M]=2),p[T]||(p[T]=2),p[R]||(p[R]=2))}_=[];for(let A=0;A<o;A++)p[A]&&_.push(A);S=s.vectorWriter(new d(_),o),b=new Float32Array(3*o);for(let A=0;A<o;A++)b[A*3]=h.position.getX(A),b[A*3+1]=h.position.getY(A),b[A*3+2]=h.position.getZ(A);m=b.slice(),v=new Float32Array(3*o),x=new Float32Array(3*o),i&&(E=new Float32Array(o),b.fill(0)),rd(m,y,v,E)}return A=>{let w=new Float32Array(u.length*3);for(let T=0;T<u.length;T++){let R=u[T]*3,k=3*a+R;for(let I=0;I<3;I++)w[T*3+I]=A[k+I],b&&(b[R+I]=i?A[k+I]:m[R+I]+A[k+I])}let M={POSITION:f(w)};if(b){i?og(m,y,b,x,v,E):rd(b,y,x);let T=new Float32Array(_.length*3);for(let R=0;R<_.length;R++){let k=_[R],I=3*k;if(i){T[R*3]=x[I],T[R*3+1]=x[I+1],T[R*3+2]=x[I+2];continue}let P=h.normal.getX(k),B=h.normal.getY(k),F=h.normal.getZ(k),X=P+(x[I]-v[I]),q=B+(x[I+1]-v[I+1]),G=F+(x[I+2]-v[I+2]),K=1/(Math.sqrt(X*X+q*q+G*G)||1);T[R*3]=X*K-P,T[R*3+1]=q*K-B,T[R*3+2]=G*K-F}M.NORMAL=S(T)}g.push(M)}}function er(s,e){if(s===e)return!0;if(!s||!e||typeof s!="object"||typeof e!="object"||Array.isArray(s)!==Array.isArray(e))return!1;if(s instanceof Uint8Array||e instanceof Uint8Array){if(!(s instanceof Uint8Array&&e instanceof Uint8Array)||s.length!==e.length)return!1;for(let n=0;n<s.length;++n)if(s[n]!==e[n])return!1;return!0}let t=Object.keys(s);return t.length===Object.keys(e).length&&t.every(n=>Object.prototype.hasOwnProperty.call(e,n)&&er(s[n],e[n]))}function od(s){let e=new rn(s),{animations:t,accessors:n,buffers:i,bufferViews:r,...a}=e.doc,o=()=>{throw Error("Cannot verify this GLB layout. Use the original project or open the file separately.")};a.extensionsUsed?.some(h=>!/^KHR_(materials_|texture_transform$|mesh_quantization$|lights_punctual$)/.test(h))&&o();function c(h){let d=r[h];(!d||d.buffer!==0||d.extensions)&&o();let{byteOffset:u=0,byteLength:p,...f}=d;return(![u,p].every(Number.isSafeInteger)||u<0||p<=0||u+p>e.chunks[0].length)&&o(),[f,e.chunks[0].subarray(u,u+p)]}function l(h){let d=n[h];(!d||d.extensions)&&o();let{bufferView:u,sparse:p,...f}=d,g=b=>({...b,bufferView:c(b.bufferView)});return[f,u===void 0?null:c(u),p&&[p.count,g(p.indices),g(p.values)]]}for(let h of a.meshes)for(let d of h.primitives){d.extensions&&o(),d.indices!==void 0&&(d.indices=l(d.indices));for(let u of[d.attributes,...d.targets||[]])for(let p of Object.keys(u))u[p]=l(u[p])}for(let h of a.skins||[])h.inverseBindMatrices!==void 0&&(h.inverseBindMatrices=l(h.inverseBindMatrices));for(let h of a.images||[])h.bufferView!==void 0&&(h.bufferView=c(h.bufferView));for(let h of t)for(let d of h.samplers)d.input=l(d.input),d.output=l(d.output);return{doc:a,animations:t}}function cd(s,e,t){if(er(new Uint8Array(s.source),new Uint8Array(e.source)))return{same:!0};let i=od(s.source),r=od(e.source);if(s.n!==e.n||!er(i.doc,r.doc)||!er(s.parts.map(y=>[y.nodeIndex,y.primitiveIndex,y.v]),e.parts.map(y=>[y.nodeIndex,y.primitiveIndex,y.v])))throw Error("The mesh, vertex order, skin, rig or other model data changed. Only animation updates can reuse this paint.");if(i.animations.length!==s.clips.length||r.animations.length!==e.clips.length)throw Error("Cannot verify animation order.");let a=new Set,o=new Map([["sway","sway"]]),c=[],l=[],h=i.animations.map((y,v)=>{let x=r.animations.flatMap((A,w)=>A.name===y.name?[w]:[]),_=y.name&&x.length===1&&i.animations.filter(A=>A.name===y.name).length===1,S=_?x[0]:v,E=er(y,r.animations[S]);if(a.has(S)||!E&&!_)throw Error("An existing clip is missing, renamed or ambiguous. Preserve all clip names or open this GLB separately.");return E||c.push(y.name),a.add(S),o.set(t.clips[v].id,"source:"+e.id+":"+S),S}),d=e.clips.map(({name:y,duration:v},x)=>(a.has(x)||l.push(y||"Clip "+(x+1)),{name:y,duration:v,index:x,id:"source:"+e.id+":"+x})),u=y=>y.startsWith("clip-")?"clip-"+h[+y.slice(5)]:y,p={...t.setup,id:e.id,file:e.fileName,motion:u(t.setup.motion)};for(let y of["blendTracks","bakeRecords","overrides","clothingOverrides"])p[y]&&(p[y]=p[y].map(v=>({...v,id:o.get(v.id)})));let{single:f,batch:g}=t.bake,b=g.rows.length?d.map(()=>({checked:!0,mode:"",loop:!0})):[];g.rows.forEach((y,v)=>{b[h[v]]={...y}});let m={...t.bake,batch:{...g,rows:b},single:f&&{...f,motion:u(f.motion)}};return{same:!1,changed:c,added:l,project:$i({...t,clips:d,setup:p,bake:m})}}function ld(s,e){let{changed:t,added:n,project:i}=s,r=a=>a.slice(0,4).map(o=>o.slice(0,60)).join(", ")+(a.length>4?" \u2026":"");return window.confirm(["Update animations from "+i.setup.file+"?","Mesh, vertex order and rig match. Keep all "+i.setup.regions.length+" regions and their blend keys.",n.length&&"New clips ("+n.length+") \xB7 "+r(n),t.length&&"Revised clips ("+t.length+") \xB7 "+r(t),t.length&&"Keys stay at their saved times. Review the keys if clip lengths changed.","This clears in-memory bakes. Save a new project to keep the update.",e&&"The updated character will be separate from Blender. Bakes will download as GLBs."].filter(Boolean).join(`

`))}var $e=s=>Number.isFinite(s)&&s>=0?Math.round(s*10)/10:0,Ca=class{constructor(){this.samples=new Float64Array(300),this.reset()}reset(){this.last=null,this.total=0}draw(e,t,n,i){(t!==this.panes||n!==this.w||i!==this.h)&&(this.reset(),this.panes=t,this.w=n,this.h=i),this.last!==null&&e>this.last&&(this.samples[this.total++%this.samples.length]=e-this.last),this.last=e}summary(){let e=Math.min(this.total,this.samples.length);if(!e)return null;let t=this.samples.slice(0,e).sort();return{median:(t[e-1>>1]+t[e>>1])/2,p95:t[Math.ceil(e*.95)-1],samples:e,width:this.w,height:this.h}}};function cg(s){let{rig:e,view:t,timing:n,lastError:i}=s;return["SoftLab "+Ra.version,(t.gpu?"WebGL 2":"Software")+" \xB7 "+(s.comparison.active?2:1)+" viewport(s)",$e(e.n)+" vertices \xB7 "+$e(e.f)+" triangles",$e(s.regions.items.length)+" regions \xB7 "+$e(s.regions.simulated)+" active vertices",...s.regions.surfaceStats?["Clothing \xB7 "+$e(s.regions.surfaceStats.fitted)+" fitted \xB7 "+$e(s.regions.surfaceStats.loose)+" loose \xB7 "+(s.regions.surface.contact?.mode||"off")+" \xB7 "+(s.regions.surface.binding||"distance")+(s.regions.surface.contact?.fabric?" \xB7 Fabric "+s.regions.surface.contact.fabric.mode+" \xB7 "+s.regions.surface.contact.fabric.gap+" mm \xB7 "+s.regions.surface.contact.fabric.passes+" passes \xB7 "+(s.regions.surface.contact.fabric.friction||0)+"% fabric friction \xB7 "+(s.regions.surface.contact.fabric.detail||"full"):"")+" \xB7 "+(s.regions.surface.contact?.skinFriction||0)+"% skin friction"+(s.regions.surface.contact?.swept?" \xB7 sweeps \u2265 "+s.regions.surface.contact.threshold+" mm/tick":"")]:[],n?$e(n.fps)+" fps \xB7 "+$e(n.panes)+" viewport(s) at last measurement":"Play for one second to measure timing",n?"CPU per frame \xB7 "+$e(n.sim)+" ms simulation \xB7 "+$e(n.draw)+" ms drawing and submission":"",n?.window?"Frame intervals \xB7 "+$e(n.window.median)+" ms median \xB7 "+$e(n.window.p95)+" ms p95 \xB7 "+$e(n.window.samples)+" samples \xB7 "+$e(n.window.width)+" \xD7 "+$e(n.window.height)+" canvas":"","Last error \xB7 "+(["LOAD","PREVIEW","BAKE","SEND","SETUP","GRAPHICS"].includes(i)?i:"none")].filter(Boolean).join(`
`)}function hd(s){let e=r=>document.getElementById(r),t=e("support"),n=e("supportText"),i=e("copyResult");t.ontoggle=()=>{i.textContent="",t.open&&s.rig&&(n.value=cg(s))},e("rigHelp").addEventListener("close",()=>{t.open=!1}),e("copyReport").onclick=async()=>{try{await navigator.clipboard.writeText(n.value),i.textContent="Copied"}catch{n.focus(),n.select(),i.textContent="Selected \xB7 Press Ctrl+C or \u2318C"}}}var tr="softlab-physics-presets-v1",dd="softlab.physics-presets.v1",ud=256,fd=512*1024,es={name:"SoftLab default",settings:Bt(si)};function bt(s,e,t,n,i,r){return{name:s,settings:{rigStiffness:e,rigDamping:t,rigCohesion:n,rigGravity:i,rigTravel:r}}}var ai=[bt("Cheeks",68,52,76,.05,.5),bt("Shoulders",74,59,82,.1,1),bt("Upper arms",39,34,58,.3,2.5),bt("Pectorals",57,45,74,.2,2),bt("Chest \xB7 gentle",37,36,67,.35,3),bt("Chest \xB7 soft",19,23,54,.55,5.5),bt("Abdomen",21,30,46,.5,4.5),bt("Waist",36,38,61,.3,3),bt("Glutes",30,27,68,.4,4),bt("Thighs",43,32,64,.3,3),bt("Calves",62,44,75,.15,1.5)];function ri(s,...e){return{...bt("Promo \xB7 "+s,...e),body:s}}var Tn=[ri("Upper arms",14,15,51,.2,3.5),ri("Pectorals",19,17,62,.2,2.5),ri("Chest \xB7 soft",12,13,62,.25,2.5),ri("Abdomen",16,17,51,.25,3),ri("Glutes",14,16,54,.3,3),ri("Thighs",12,14,47,.3,4),ri("Calves",22,21,55,.15,2.5)],pd=[es,...ai],md=[...pd,...Tn],ka=s=>ai.includes(s)?s.name:s.body,rt=(s,e)=>Ue.every(t=>s[t]===e[t]),Ot=(s,e)=>s.find(t=>t.name.toLowerCase()===e.toLowerCase());function Hc(s){let e=typeof s=="string"?s.trim():"";if(!e||e.length>48||/[\x00-\x1f\x7f\ud800-\udfff]/u.test(e))throw Error("Enter a preset name with 1 to 48 characters.");if(Ot(pd,e)||e.toLowerCase()==="custom settings")throw Error("That name belongs to SoftLab. Choose another name.");return e}function Ia(s){if(!Array.isArray(s))throw Error("Expected a list of physics presets.");if(s.length>ud)throw Error("My presets can hold up to "+ud+" entries.");let e=new Set;return s.map(t=>{let n=Hc(t?.name);if(e.has(n.toLowerCase()))throw Error("Two presets have the same name.");e.add(n.toLowerCase());let i=Bt(t.settings);if(Object.keys(t).length!==2||Object.keys(t.settings).length!==Ue.length)throw Error("Presets can only contain a name and the five physics settings.");return{name:n,settings:i}})}var jc=s=>({format:tr,presets:Ia(s)});function gd(s,e){if(e?.format!==tr||Object.keys(e).length!==2)throw Error("Choose a SoftLab preset export. Use Load setup for character weights.");let t=[...s],n=0;for(let i of Ia(e.presets)){let r=i.name,a=Ot(t,r),o=2;for(;a&&!rt(a.settings,i.settings);){let c=" ("+o+++")",l=r.slice(0,48-c.length).replace(/[\ud800-\udbff]$/,"").trimEnd();i.name=l+c,a=Ot(t,i.name)}a||(i.name!==r&&++n,t.push(i))}return{items:Ia(t),added:t.length-s.length,renamed:n}}var nr=class{constructor({storage:e=null,link:t=null}={}){this.storage=e,this.link=t,this.items=[],this.revision=0}get temporary(){return!this.storage&&!this.link}readBrowser(){let e=this.storage.getItem(dd);if(e===null)return{format:tr,revision:0,presets:[]};try{return JSON.parse(e)}catch{throw Error("Cannot read the saved preset library. Existing data is protected.")}}async load(){if(this.temporary)return;let e=this.link?await this.link.presets():this.readBrowser();if(e?.format!==tr||!Number.isSafeInteger(e.revision)||e.revision<0)throw Error("Cannot read this preset library. Existing data is protected.");this.items=Ia(e.presets),this.revision=e.revision}async commit(e){let t={...jc(e),revision:this.revision+1};if(this.link){if((await this.link.savePresets(t)).revision!==t.revision)throw Error("Could not confirm the preset save.")}else if(this.storage){let n=this.readBrowser();if(n?.format!==tr||n.revision!==this.revision)throw Error("Presets changed in another tab. Check My presets and try again.");try{this.storage.setItem(dd,JSON.stringify(t))}catch{throw Error("Browser storage is unavailable. Export your library before changing browsers.")}}this.items=t.presets,this.revision=t.revision}};var Cn=new Map([["Cheeks","cheek"],["Shoulders","shoulder"],["Upper arms","arm"],["Pectorals","pec"],["Chest \xB7 gentle","chest"],["Chest \xB7 soft","chest"],["Abdomen","abdomen"],["Waist","waist"],["Glutes","glute"],["Thighs","thigh"],["Calves","calf"]]),qc=(s,e)=>String(s.userData?.name||s.name||"Bone "+(e+1)),lg=[["cheek",/^(?:cheek(?:bone|puff|lower|upper|inner|outer)?|(?:lower|upper)cheek)s?$/],["deltoid",/^deltoids?$/],["arm",/^(?:(?:upper|up)?arm|shldr|humerus|biceps?|triceps?)$/],["shoulder",/^(?:shoulder|clavicle|collar(?:bone)?|clav)$/],["pec",/^(?:pectoral(?:is)?|pec)s?$/],["breast",/^(?:breast|bust|boob|mune|oppai)s?$/],["abdomen",/^(?:abdominals?|abs|belly|stomach|tummy|abdomen)$/],["waist",/^(?:waist|flanks?|lovehandles?)$/],["glute",/^(?:glut(?:e|eus|eusmaximus)|butt(?:ock)?|buttcheek|rearcheek)s?$/],["thigh",/^(?:thigh|upleg|upperleg|femur|quadriceps?)$/],["calf",/^(?:shin|calf|lowerleg|leg|knee|tibia)$/],["hip",/^(?:hips?|pelvis)$/],["spine",/^(?:spine|spn|ribs?|ribcage|torso|lowerback|upperbody|abdomenlower|abdomenupper)$/],["thorax",/^(?:chest(?:lower|upper)?|upperchest|thorax)$/],["neck",/^neck$/],["head",/^head$/],["eye",/^eye$/]];function hg(s){let e=s.toLowerCase().split(/[:|/]/).pop().replace(/^(?:mixamorig\d*|bip(?:ed)?\d*|j[ _.-]*bip|cc[ _.-]*base|def|org|mch|valvebiped[_.-]*bip\d*|b|jnt|bone|j)[ _.-]+/,"").replace(/^mixamorig\d*/,"").replace(/(?:[._ -](?:jnt|bone|def))$/,"").replace(/[._ -]?\d+$/,""),t=0,n=e.match(/^(left|right|[lr](?=[._ -]))|(?:[._ -]([lr])|(left|right))$/);n&&(t=(n[1]||n[2]||n[3])[0]==="l"?1:-1,e=e.replace(n[0],"")),e=e.replace(/[._ -]/g,"").replace(/\d+/g,"");let i=e.replace(/(?:twist|roll|bend|deform|jiggle|soft|physics|spring|helper|joint)+$/,""),r=[[i,t]],a=o=>o==="l"?1:-1;!t&&/^[lr]/.test(i)&&r.push([i.slice(1),a(i[0])]),!t&&/[lr]$/.test(i)&&r.push([i.slice(0,-1),a(i.at(-1))]);for(let[o,c]of r){let l=lg.find(([,d])=>d.test(o));if(!l)continue;let h=l[0];return o==="chest"&&c&&(h="breast"),o==="leg"&&!c&&(h=""),{role:h,side:c,helper:e!==i}}return{role:"",side:t}}var Wc=new WeakMap;function bd(s,e){if(Wc.has(s))return Wc.get(s);let t=new Set;for(let i=4*s.begin,r=i+4*s.v;i<r;i++)e.weights[i]>0&&t.add(e.joints[i]-s.slot);let n=s.localBones.map((i,r)=>{let a=qc(e.bones[i],i);return{name:a,index:i,...hg(a),used:t.has(r)}});return Wc.set(s,n),n}var Xc=(s,e)=>s&&e&&s.clone().lerp(e,.5),an=(s,e,t)=>{let n=Math.max(0,Math.min(1,(t-s)/(e-s)));return n*n*(3-2*n)},Rn=(s,e,t,n,i)=>an(s,e,i)*an(n,t,i);function dg(s,e){let t=(v,x=0)=>{let _=e.findIndex(S=>S.role===v&&S.side===x&&!S.helper);return _<0?null:new N().setFromMatrixPosition(s.boneInverses[_].clone().invert())},n=[t("thigh",1),t("thigh",-1)],i=[t("arm",1),t("arm",-1)],r=Xc(...n)||t("hip");if(!r)return;let a=Xc(...i),o=t("head"),c=Xc(t("eye",1),t("eye",-1)),l=t("neck")||a?.clone().lerp(r,-.1)||o?.clone().lerp(r,.18);if(!l)return;let h=l.clone().sub(r),d=h.length();if(!(d>1e-8))return;h.normalize();let[u,p]=a?i:n;if(!u||!p)return;let f=u.clone().sub(p),g=new N().crossVectors(f,h);if(g.length()<.07*d)return;g.normalize();let b=new N().crossVectors(h,g),m=1/d,y=v=>v.clone().sub(r).dot(h)*m;return{origin:r,up:h,front:g,lateral:b,scale:m,head:o,eyeY:c&&y(c),armY:a&&y(a),armX:a&&f.dot(b)*m*.5}}var ug={chest:["thorax","spine"],pec:["thorax","spine"],waist:["spine","hip","abdomen"],abdomen:["waist","hip","spine","thorax"],glute:["hip","thigh","spine","waist"],cheek:["head"],shoulder:["arm","thorax","spine"]},fg={chest:["breast","pec"],pec:["pec","breast"],shoulder:["deltoid","shoulder"]};function pg(s,e,t){t.sub(e.origin).multiplyScalar(e.scale);let n=Math.abs(t.dot(e.lateral)),i=t.dot(e.up),r=t.dot(e.front);switch(s){case"chest":case"pec":{let a=s==="pec";return Rn(a?.52:.46,.62,.74,a?.94:.87,i)*Rn(.004,.063,.21,.32,n)*an(.035,a?.145:.185,r)}case"abdomen":return Rn(.015,.19,.38,.59,i)*an(.255,.125,n)*an(.03,.18,r);case"waist":return Rn(.07,.21,.35,.49,i)*an(.36,.235,n);case"glute":return Rn(-.23,-.11,.035,.2,i)*Rn(.005,.075,.21,.36,n)*an(-.01,-.145,r);case"shoulder":return!e.armY||!e.armX?0:an(.22,.075,Math.hypot(n-e.armX,i-e.armY,r));case"cheek":return!e.head||!e.eyeY?0:Rn(.036,.069,.104,.145,n)*Rn(.012,.045,.075,.127,e.eyeY-i)*an(.045,.13,r);default:return 0}}function mg(s,e,t){let n=s.parts.filter((a,o)=>a.skin&&(s.soloIndex<0||s.soloIndex===o));if(s.soloIndex>=0||t==="all")return n;if(t.startsWith("mesh:"))return n.filter(a=>a===s.parts[Number(t.slice(5))]);let i=n.filter(a=>!/hair|lashes|eyebrow|brows|teeth|tongue|eyeball|(?:^|[_. -])eyes?(?:$|[_. 0-9-])|beard|wig\b|helmet|visor|weapon|sword|antenna/i.test(a.name)),r=i.filter(a=>/body|skin|figure|genesis|base.?mesh|facemesh/i.test(a.label)||e==="cheek"&&/face|head/i.test(a.name));return r.length?r:i}function ir(s,e,t="body"){let n=mg(s,e,t),i=e.startsWith("bone:")?Number(e.slice(5)):null,r=new Set;for(let f of n)for(let g of bd(f,s))g.used&&r.add(g.role);let a=(fg[e]||[e]).find(f=>r.has(f)),o=i===null&&!a,c=o?ug[e]:[a];if(!n.length||o&&!c)return null;let l=new Float32Array(s.n),h=new Set,d=new Set,u=new N,p=0;for(let f of n){let g=bd(f,s),b=g.map(_=>_.used&&(i!==null?_.index===i:c.includes(_.role)));if(!b.some(Boolean))continue;let m=o&&dg(f.skin,g);if(o&&!m)continue;let y=o&&(f.neutral||s.input.subarray(3*f.begin,3*(f.begin+f.v))),v=_=>u.fromArray(y,_*3).applyMatrix4(f.mesh.bindMatrix),x=_=>{let S=0;for(let E=_*4;E<_*4+4;E++)b[s.joints[E]-f.slot]&&(S+=s.weights[E]);return Math.min(1,S)};if(o&&e==="cheek"&&m.head&&!m.eyeY){let _=-1/0;for(let S=0;S<f.v;++S)x(S+f.begin)>.5&&(_=Math.max(_,v(S).sub(m.origin).dot(m.up)*m.scale));if(_<1.23||_>1.95)continue;m.eyeY=_-.205}for(let _=0;_<f.v;_++){let S=f.begin+_,E=x(S);if(E&&(o&&(E*=pg(e,m,v(_))),E>0&&(l[S]=E,!(E<=.001)))){p++,d.add(f.label);for(let A=S*4;A<S*4+4;A++){let w=s.joints[A]-f.slot;b[w]&&s.weights[A]>0&&h.add(g[w].name)}}}}return p?{values:l,count:p,estimated:o,bones:[...h],meshes:[...d]}:null}var ts=Tn.map(s=>({id:Cn.get(s.body),regular:ai.find(e=>e.name===s.body),exaggerated:s}));function Kc(s,e){if(!Number.isInteger(e)||e<0||e>100)throw Error("Invalid preset blend.");return yd(s,e)}function yd(s,e){let t=s.regular.settings,n=s.exaggerated.settings,i={};for(let r of Ue)i[r]=(Math.round(t[r]*100)*(100-e)+Math.round(n[r]*100)*e)/1e4;return i}function sr(s,e){if(!s)return null;let t=s.regular.settings.rigStiffness,n=s.exaggerated.settings.rigStiffness,i=Math.round((e.rigStiffness-t)*100/(n-t));return i>=0&&i<=100&&rt(e,Kc(s,i))?i||0:null}function Ve(s){let e=s.switchAs??s.promoTarget;if(e)return ts.find(i=>i.id===e);let t=ts.find(i=>sr(i,s.parameters)!==null);if(t||ai.some(i=>rt(s.parameters,i.settings)))return t;let n=s.name.toLowerCase();return ts.find(i=>i.regular.name.toLowerCase()===n||i.exaggerated.name.toLowerCase()===n)}function rr(s){let e=[],t=[];for(let r of s){let a=Ve(r);a?e.push({layer:r,pair:a}):t.push(r)}let n=e.length?sr(e[0].pair,e[0].layer.parameters):null;return n!==null&&e.some(({layer:r,pair:a})=>sr(a,r.parameters)!==n)&&(n=null),{linked:e,skipped:t,mode:n===0?"regular":n===100?"exaggerated":null,percent:n}}function dt(s,e){if((s.animated?.percent??null)!==e){if(e===null)s.animated=null;else{let t=new Map;s.animated={percent:e,settings(n){let i=Ve(n);return i?(t.has(i)||t.set(i,yd(i,e)),t.get(i)):n.parameters}}}s.retune(!0)}}var or=(s,e)=>Math.max(0,Math.min(Math.round(s),e.ticks)),ns=(s,e)=>{let t=s%e.duration;return t>=e.duration*(1-2e-10)?e.ticks:or(t*120,e)},It=(s,e)=>s===e.ticks?e.duration*(1-1e-10):s/120,ar=9,gg=1024**2,Yc=new WeakMap,bg=0;function yg(s){return Yc.has(s)||Yc.set(s,++bg),Yc.get(s)}function xg(s){return JSON.stringify(s.items.filter(e=>e.enabled&&e.count).map(e=>[yg(e),e.paintRevision,e.count,Ve(e)?.id,...Ue.map(t=>e.parameters[t])]))}var Pa=class{constructor(e,t=64){this.rig=e;let n=e.e;this.capacity=n.ch_cache_capacity(),this.page=new Float32Array(n.memory.buffer,n.ch_cache_buffer(),ar*this.capacity),this.grid=new Map,this.nearby=new Map,this.setLimit(t),this.refresh()}setLimit(e){if(!Number.isFinite(e)||e<0||e>256)throw Error("Invalid physics cache limit.");this.limit=Math.floor(e*gg),this.clear()}get bytes(){return(this.grid.size+this.nearby.size)*this.frameBytes}clear(){this.grid.clear(),this.nearby.clear(),this.cursor=-1,this.through=0,this.count=this.rig.e.ch_cache_count(),this.frameBytes=ar*4*this.count;let e=this.spec?.ticks||0,t=this.frameBytes?Math.min(8192,Math.floor(this.limit/this.frameBytes)):0,n=t>=e?e:Math.max(1,Math.ceil(t*.7));this.stride=t?Math.ceil((e+1)/(n+1)):1/0,this.localSlots=t?Math.min(256,t-Math.floor(e/this.stride)):0,this.lowMemory=!1}detach(){this.cursor=-1}refresh(){let e=this.rig,t=e.regions,n=this.clothRevision!==t.clothRevision;(this.motionRevision!==e.motionRevision||n)&&(this.motionRevision=e.motionRevision,this.clothRevision=t.clothRevision,this.detach());let i=this.motion!==e.motion||this.layers!==t;if(!i&&this.revision===t.editRevision&&this.link===e.blenderLink&&this.projectIds===e.projectIds)return!1;let r=Ie(e),a=xg(t)+(t.surfaceStats?.loose||Hi(t)||Ze(t)||An(t)?JSON.stringify(t.surface)+(t.pinKey||""):""),o=xt(e),c=i||a!==this.key||o!==this.curve||r?.id!==this.spec?.id;return this.motion=e.motion,this.layers=t,this.link=e.blenderLink,this.projectIds=e.projectIds,this.key=a,this.curve=o,this.revision=t.editRevision,this.spec=r,c&&this.clear(),c||n}transfer(e,t){let n=this.rig.e;for(let i=0;i<this.count;i+=this.capacity){let r=Math.min(this.count-i,this.capacity),a=i*ar,o=r*ar;if(t&&this.page.set(e.subarray(a,a+o)),n.ch_cache_page(i,+t)!==r)throw Error("The painted area changed during playback.");t||e.set(this.page.subarray(0,o),a)}}remember(e,t){if(this.through=Math.max(this.through,e),!this.count||!Number.isFinite(this.stride))return;let n=e%this.stride===0;if(!n&&(t-e>=this.localSlots||!this.localSlots))return;let i=n?this.grid:this.nearby;if(i.has(e))return;let r;if(!n&&i.size>=this.localSlots){let a=i.keys().next().value;r=i.get(a),i.delete(a)}try{r??(r=new Float32Array(this.count*ar))}catch(a){if(!(a instanceof RangeError))throw a;this.grid.clear(),this.nearby.clear(),this.stride=1/0,this.lowMemory=!0;return}this.transfer(r,!1),i.set(e,r)}anchor(e){let t=this.cursor<=e?this.cursor:-1;if(t===e)return t;if(Number.isFinite(this.stride)){let n=Math.floor(Math.min(this.through,e)/this.stride)*this.stride;if(n>t&&this.grid.has(n)&&(t=n),this.nearby.has(e))return e;if(e>t+1)for(let i of this.nearby.keys())i>t&&i<=e&&(t=i)}return Math.max(0,t)}pose(e,t){let n=this.curve?.enabled?vt(this.curve,e):null;dt(this.layers,n),this.rig.poseAt(It(e,this.spec),t)}move(e,t=1/0){if(this.refresh(),!this.spec||!Number.isFinite(e))throw Error("Choose a motion before scrubbing.");let n=or(e,this.spec),i=this.rig,r=i.e,a=t===1/0?1/0:performance.now()+t;if(!this.count)this.pose(n,!1),Ze(this.layers)||this.layers.surface?.contact&&this.layers.surface.contact.mode!=="off"?r.ch_cache_show():r.ch_follow(),this.cursor=n;else{let o=this.anchor(n);for(this.cursor!==o&&(this.pose(o,o<n),o?this.transfer(this.grid.get(o)||this.nearby.get(o),!0):r.ch_reset(),this.cursor=o);this.cursor<n;){let c=this.cursor+1;if(this.pose(c,c<n),r.ch_bake_step(),this.remember(c,n),this.cursor=c,c<n&&a!==1/0&&performance.now()>=a){r.ch_skin();break}}r.ch_cache_show()}return++i.shapeVersion,this.cursor}};var Re=s=>document.getElementById(s);function xd(s){let e=Re("keyTime"),t=Re("keySeconds"),n=Re("keyGraph"),i=Re("keyMarkers"),r=Re("useKeys"),a=Re("keyMode"),o=Re("addKey"),c,l,h,d,u=()=>Ie(s.rig),p=()=>xt(s.rig),f=M=>s.playback.target??ns(s.time,M),g=M=>d?.tracks===s.regions.blendTracks&&d.id===M.id;function b(M,T){if(M===c&&l===T.ticks)return;c=M,l=T.ticks,h=null,i.replaceChildren(),e.max=l,t.max=T.duration.toFixed(3),Re("keyEnd").textContent="/ "+T.duration.toFixed(2)+" s",n.classList.toggle("muted",!M?.enabled);let R=M?.keys||[],k=R.length?"M0 "+(100-R[0][1]):"",I=0,P=100-(R[0]?.[1]??0);for(let[B,F]of R){let X=B/l*100,q=100-F;if(M.interpolation==="smooth"){let K=(X-I)/3;k+=" C"+(I+K)+" "+P+" "+(X-K)+" "+q+" "+X+" "+q}else M.interpolation==="hold"?k+=" H"+X+" V"+q:k+=" L"+X+" "+q;if(B>l)break;I=X,P=q;let G=document.createElement("button");G.type="button",G.tabIndex=-1,G.dataset.tick=B,G.title=It(B,T).toFixed(3)+" s \xB7 "+F+"%",G.setAttribute("aria-label",G.title),G.style.left=X+"%",G.style.top=q+"%",G.onclick=()=>_(B),i.append(G)}Re("keyCurve").setAttribute("d",k?k+" H100":"")}function m(M=u(),T=p()){if(!M||Re("blendKeys").hidden)return;let R=f(M),k=It(R,M).toFixed(3);e.value=R,e.setAttribute("aria-valuetext",k+" seconds"),document.activeElement!==t&&(t.value=k),n.style.setProperty("--play",R*100/M.ticks+"%");let I=T?.keys||[],P=fi(I,R),B=I[P-1]?.[0]===R,F=B?i.children[P-1]:null;F!==h&&(h?.classList.remove("current"),F?.classList.add("current"),h=F),o.classList.toggle("onKey",B),Re("keyAction").textContent=B?"Update key":"Add key",Re("deleteKey").disabled=!B,Re("prevKey").disabled=!P||P===1&&B,Re("nextKey").disabled=!I[P]||I[P][0]>M.ticks}function y(M,T){let R=u(),k=p(),I=k?.keys.length||0,P=R&&g(R);Re("blendKeys").hidden=!M&&!k&&!P,Re("noKeyMotion").hidden=!!R,Re("keyEditor").hidden=!R,R&&(b(k,R),r.checked=!!k?.enabled,r.disabled=!I,Re("keyCount").textContent=I?"Use "+I+(I===1?" key":" keys"):"Use keys",a.value=k?.interpolation??"linear",Re("keyOptions").hidden=!I,Re("undoKey").disabled=!P,o.disabled=!M||T&&!k?.enabled,Re("keyHelp").textContent=M?o.disabled?"Choose a common blend before adding a key.":k?.enabled?"Moving the slider pauses playback and sets a key.":I?"Keys off. Preview and bake use static settings.":"Add the first key to animate the blend.":"Link a region with Switch as to use these keys.",m(R,k))}function v(){let M=p();dt(s.regions,M?.enabled?vt(M,ns(s.time,u())):null),s.showPhysics()}function x(){s.view.finish(),s.playing&&s.setPlaying(!1)}function _(M){s.playback.seek(M)}function S(M){x();let T=u(),R=s.regions,k=R.blendTracks,I=p();if(JSON.stringify(I)===JSON.stringify(M))return v();let P=k.filter(B=>B.id!==T.id);M&&P.push(M);try{hn(P)}catch{return s.notify("Could not store the key. Check the clip name and the number of keys."),v()}d={before:k,tracks:P,id:T.id},R.blendTracks=P,E()}function E(){s.regions.lastBatch=null,v(),s.regions.notifyChange()}function A(M){let T=u();if(!T)return;let R=p()||{id:T.id,interpolation:"linear",keys:[]},k=M??s.regions.animated?.percent??rr(s.regions.items).percent;k!==null&&S(xl(R,f(T),Math.round(k)))}o.onclick=()=>A(),r.onchange=()=>S({...p(),enabled:r.checked}),a.onchange=()=>S({...p(),interpolation:a.value}),Re("clearKeys").onclick=()=>S(void 0),Re("undoKey").onclick=()=>{g(u())&&(x(),s.regions.blendTracks=d.before,d=null,E())},Re("deleteKey").onclick=()=>{let M=p(),T=f(u()),R=M.keys.filter(([k])=>k!==T);S(R.length?{...M,keys:R}:void 0)};for(let[M,T]of[["prevKey",-1],["nextKey",1]])Re(M).onclick=()=>{let R=p().keys,k=f(u()),I=T<0?fi(R,k-1)-1:fi(R,k);R[I]&&_(R[I][0])};e.oninput=()=>_(+e.value),t.onfocus=x,t.onchange=()=>{_(t.valueAsNumber*120),t.value=It(f(u()),u()).toFixed(3)},t.onkeydown=M=>{M.key==="Enter"&&t.blur()};function w(M,T){let R=p();if(!R?.enabled)return!1;let k=u(),I=s.rig,P=ns(s.time,k);for(let B=1;B<=M;B++)++P>k.ticks&&(P=1),!(B<M&&!T)&&(s.time=It(P,k),dt(s.regions,vt(R,P)),I.poseAt(s.time,B<M),T?B<M?I.e.ch_bake_step():I.e.ch_advance(1):I.e.ch_follow());return s.presets.reflectTime(),m(k,R),!0}return{render:y,position:m,sync:v,put:A,advance:w}}var vg=[24,25,30,48,50,60,100,120,23.976023976023978,29.97002997002997,59.94005994005994],Jc=new WeakMap;function _g(s){if(!s)return 0;if(Jc.has(s))return Jc.get(s);let e=0,t=0;for(let{times:n}of s.tracks){if(n.length<6||n.length<=t)continue;let i=n.length-1,r=i/(n[i]-n[0]),a=vg.reduce((o,c)=>Math.abs(r-o)<=Math.abs(r-c)?o:c);Math.abs(a-r)>.004||n.some((o,c)=>Math.abs(o-n[0]-c/a)>7e-4)||(e=a,t=n.length)}return Jc.set(s,e),e}function vd(s){let e=s.blenderLink?.target?.fps;if(e>=1&&e<=120&&Number.isFinite(e))return{fps:e,source:"Blender scene"};let t=/^clip-\d+$/.test(s.motion)?s.clips[+s.motion.slice(5)]:null,n=_g(t);return{fps:n||30,source:n?"Uniform animation samples":"Default"}}function _d(s,e){let{duration:t,ticks:n}=s,i=t*e,r=Math.min(n,Math.max(1,Math.ceil(i-Math.max(1e-4,i*1e-7))));Math.round((r-1)*120/e)>=n&&r--;let a=r+1;function o(h){let d=Math.max(1,Math.round(h));return d>=a?n:Math.min(n-1,Math.round((d-1)*120/e))}function c(h){return h>=n?a:Math.min(a-1,1+Math.round(h*e/120))}function l(h,d){let u=c(h),p=(o(u)-h)*d;return o(p>0?u:u+d)}return{end:a,tickOf:o,frameAt:c,step:l}}var pe=s=>document.getElementById(s),wg=1024**2;function wd(s){let e=pe("motionTimeline"),t=pe("motionScrub"),n=pe("previewTime"),i=pe("cacheMenu"),r=pe("cacheLimit"),a=pe("cacheState"),o=pe("reversePlay"),c=pe("frameNumber"),l=pe("previewFps"),h,d,u,p=null,f=1,g="",b=0,m=0,y,v,x=!0,_=()=>ns(s.time,u),S=U=>It(U,u).toFixed(3),E=()=>p??_(),A=()=>pe("enableRig").checked&&!!d.count;function w(){if(!u)return;let U=vd(s.rig),H=s.regions.frameRate,W=H||U.fps;h=_d(u,W),l.value=+W.toFixed(4),c.max=h.end,c.title="Frame 1 to "+h.end+" \xB7 Frame 1 starts at 0 s";let C=H?"Manual":U.source;l.title=C+" \xB7 Type a preview rate from 1 to 120 fps. Use Auto in the cache menu to reset.",pe("fpsSource").textContent=C,pe("autoFps").disabled=!H,T(!0)}function M(U){u&&B(h.step(E(),U))}function T(U=!1){if(!u)return;let H=E();(H!==v||U)&&(v=H,t.value=H,t.setAttribute("aria-valuetext",S(H)+" seconds"),(document.activeElement!==n||U)&&(n.value=S(H)),(document.activeElement!==c||U)&&(c.value=h.frameAt(H)),pe("prevFrame").disabled=H<=0,pe("nextFrame").disabled=H>=u.ticks);let W=d.bytes&&A()?d.through/u.ticks:0,C=x?d.count?g==="test"?"Live test":g==="edit"?"Live edit":p!==null?"Seeking "+Math.floor(100*d.cursor/Math.max(1,p))+"%":d.limit?Number.isFinite(d.stride)?W===1?"Cached":"Cache "+Math.floor(100*W)+"%":"Replay":"Cache off":"No weights":"Physics off";(C!==y||U)&&(y=C,a.textContent=C,e.dataset.mode=p!==null?"seeking":W===1?"ready":"normal"),t.style.setProperty("--cached",W*100+"%"),e.setAttribute("aria-busy",String(p!==null)),o.setAttribute("aria-pressed",String(f<0&&s.playing)),o.title=f<0&&s.playing?"Pause reverse playback":"Play in reverse",(i.open||U)&&(pe("cacheMemory").textContent=(d.bytes/wg).toFixed(1)+" / "+r.value+" MiB",pe("cacheDetail").textContent=g?"Scrub to see the animation with your current settings.":A()?d.lowMemory?"Memory was low. Try a smaller limit or clear the cache.":Number.isFinite(d.stride)?d.stride>1?"SoftLab replays gaps between saved poses to fit the memory limit.":"Playback and scrubbing fill the cache automatically.":"No stored frames. Scrubbing replays from the start.":"Enable a painted region or bind loose fabric to cache motion.",pe("rangeReadout").textContent=S(b)+" \u2013 "+S(m)+" s",pe("rangeIn").disabled=H>=m,pe("rangeOut").disabled=H<=b,pe("fullRange").disabled=!b&&m===u.ticks,pe("clearCache").disabled=!d.bytes&&p===null&&!d.lowMemory)}function R(){t.style.setProperty("--in",100*b/u.ticks+"%"),t.style.setProperty("--out",100*m/u.ticks+"%"),e.classList.toggle("subrange",b>0||m<u.ticks),T(!0)}function k(U=!1){let H=u,W=d.motion;d.refresh(),u=d.spec,d.detach(),x=pe("enableRig").checked,g="",p=null,f=1,i.open=!1,e.hidden=!u,pe("rigStage").classList.toggle("hasTimeline",!!u),u&&((U||W!==d.motion||H?.id!==u.id)&&(b=0,m=u.ticks),t.max=u.ticks,n.max=S(u.ticks),pe("previewEnd").textContent="/ "+u.duration.toFixed(2)+" s",w(),R())}function I(){d=new Pa(s.rig,+r.value),k(!0)}function P(U,H=!1){let W=s.rig;x=pe("enableRig").checked,U=or(U,u);let C=U;x?C=d.move(U,10):(d.detach(),dt(s.regions,d.curve?.enabled?vt(d.curve,U):null),W.poseAt(It(U,u)),W.e.ch_follow(),++W.shapeVersion),p=C===U?null:U,s.time=It(C,u),s.view.dirty=!0,H?s.showPhysics():(s.regions.animated&&s.presets.reflectTime(),s.timeline.position()),T()}function B(U){if(!(!u||s.baking||!Number.isFinite(U))){if(s.presets.finishBlend(),s.view.finish(),s.setPlaying(!1),d.refresh(),u=d.spec,g="",s.acc=0,p!==null){p=or(U,u),s.timeline.position(),T();return}P(U,!0)}}function F(U){return u?(B(E()+U),!0):!1}function X(){u&&(d.detach(),f=1,p=null,g="test",T())}function q(U){if(!u||g==="test")return!1;let H=m-b,W=_(),C=W+f*U;if(W<b||W>m)g="",C=f>0?b:m;else if(g==="edit"){if(C<m)return!1;g="",C=b+(C-m)%H}return f>0&&C>m?C=A()&&Number.isFinite(d.stride)&&d.through<m&&W<m?m:b+(C-m)%H:f<0&&C<b&&(C=m-(b-C)%H),P(Math.min(m,Math.max(b,C))),!0}function G(){if(!u||s.busy||pe("bakeDialog").open)return!1;let U=s.view.drag?.kind;if(["paint","erase","smooth","pin","unpin"].includes(U))return!1;let H=d.refresh();H&&(u=d.spec);let W=x!==pe("enableRig").checked;return W&&(x=pe("enableRig").checked),(H||W)&&(d.detach(),s.playing&&f>0&&p===null&&!W?g="edit":(g="",p??(p=_())),T()),g==="edit"&&!s.playing&&(g="",p=_()),p===null?((g||!x)&&T(),!1):(P(p),!0)}function K(){u&&(d.refresh(),u=d.spec,d.detach(),g="",p??(p=_()),P(p,!0))}function D(U){U||(f=1),T()}function j(){return p===null?!1:(p=null,s.setPlaying(!1),s.timeline.position(),T(!0),!0)}return t.oninput=()=>B(+t.value),c.onfocus=l.onfocus=()=>s.setPlaying(!1),c.onchange=()=>{Number.isFinite(c.valueAsNumber)&&B(h.tickOf(c.valueAsNumber)),T(!0)},c.onkeydown=l.onkeydown=U=>{U.key==="Enter"&&U.currentTarget.blur()},pe("nextFrame").onclick=()=>M(1),pe("prevFrame").onclick=()=>M(-1),l.onchange=()=>{let U=l.valueAsNumber;U>=1&&U<=120?s.regions.setFrameRate(U):s.notify("Enter a preview rate between 1 and 120 fps."),w()},pe("autoFps").onclick=()=>{s.regions.setFrameRate(0),w()},n.onfocus=()=>s.setPlaying(!1),n.onchange=()=>{B(n.valueAsNumber*120),T(!0)},n.onkeydown=U=>{U.key==="Enter"&&n.blur()},pe("stepBack").onclick=()=>F(-1),o.onclick=()=>{if(f<0&&s.playing)return s.setPlaying(!1);s.presets.finishBlend(),s.view.finish(),g&&B(E()),f=-1,s.setPlaying(!0),T()},i.ontoggle=()=>{i.open&&T(!0)},document.addEventListener("pointerdown",U=>{i.open&&!i.contains(U.target)&&(i.open=!1)}),r.onchange=()=>{d.setLimit(+r.value),T(!0)},pe("clearCache").onclick=()=>{s.setPlaying(!1),j(),d.clear(),T(!0)},pe("rangeIn").onclick=()=>{b=E(),R()},pe("rangeOut").onclick=()=>{m=E(),R()},pe("fullRange").onclick=()=>{b=0,m=u.ticks,R()},{attach:I,restart:k,seek:B,step:F,stepFrame:M,refreshFrames:w,advance:q,interact:X,pump:G,playing:D,resume:K,cancel:j,get target(){return p},get time(){return p!==null?It(p,u):s.time}}}var ut=s=>document.getElementById(s);function Md(s){let e=ut("clipSettings"),t=ut("clipOverride"),n=ut("copySource"),i=ut("copyOverride"),r=ut("resetOverride"),a=()=>ut("rigMotion").selectedOptions[0]?.textContent||"Animation";function o(){if(e.hidden)return;let h=s.regions,d=Pe(s.rig),p=(d?h.profiles.active?"Physics and region switches apply to this clip. Paint stays shared.":h.profiles.entries.has(d)?"Using character defaults. Turn on to restore your saved settings.":"Changes apply to all animations using character defaults.":"This action has no unique link. Send it separately or open its GLB.")+(xt(s.rig)?.enabled?" Turn off Use keys to edit linked sliders.":"");ut("overrideHint").textContent!==p&&(ut("overrideHint").textContent=p)}function c(){let h=s.rig,d=s.regions;if(e.hidden=!h.motion?.startsWith("clip-"),e.hidden)return;let u=Pe(h),p=!!d.profiles.forId(u);ut("clipLabel").textContent=ut("clipLabel").title=a(),ut("clipScope").textContent=p?"Override":"Character",e.classList.toggle("overridden",p),t.checked=p,t.disabled=!u;let f=n.value;n.replaceChildren(new Option("Copy settings from\u2026",""));for(let g of ut("rigMotion").options){let b=Pe(h,g.value);if(!b||b===u)continue;let m=d.profiles.forId(b)?" \xB7 Override":" \xB7 Character";n.add(new Option(g.textContent+m,g.value))}[...n.options].some(g=>g.value===f)&&(n.value=f),n.hidden=i.hidden=n.options.length===1,n.disabled=!u,i.disabled=!u||!n.value,r.disabled=!d.profiles.entries.has(u),ut("copyOptions").hidden=!u||n.hidden&&r.disabled,o()}function l(h){let d=s.rig,u=s.regions;if(!d||s.baking||s.busy)return;let p=u.profiles.entries.has(Pe(d));if((h==="reset"||h==="copy"&&p)&&!window.confirm((h==="reset"?"Discard the override for ":"Replace the saved settings for ")+a()+"? Paint and blend keys will stay unchanged."))return c();s.presets.finishBlend(),s.view.finish(),s.setPlaying(!1);try{u.override(h,n.value),s.presets.scopeChanged(),s.showRegion(),s.timeline.sync(),s.playback.resume(),s.updateHint(),h==="copy"&&s.notify("Physics copied to "+a()+". Paint and blend keys kept."),h==="reset"&&s.notify(a()+" now uses the character defaults.")}catch(f){s.notify(f.message)}c()}return n.onchange=()=>{i.disabled=!n.value},t.onchange=()=>l(t.checked?"on":"off"),r.onclick=()=>l("reset"),i.onclick=()=>l("copy"),{render:c,hint:o}}var ie=s=>document.getElementById(s),Sd={fabric:[["Self","#b87cff"],["Between","#2aeee0"],["Blocked","#ffc541"],["At limit","#ff642e"]],sweeps:[["Crossed","#2aeee0"],["At limit","#ff562e"],["Pinned","#ffc541"]],points:[["Close","#ffcc54"],["Inside","#ff524e"],["At limit","#cc85ff"]],clearance:[["Inside","#ff593f"],["Close","#ffcb48"],["Clear","#44e49d"],["Far","#2793cb"]],pins:[["Pinned","#4784ff"],["Free","#3fefad"]]},Qc=s=>s[0].toUpperCase()+s.slice(1),Ad=s=>"cloth"+Qc(s);function Ed(s,e){let t=ie("fabricPart"),n=ie("partOverride"),i=ie("partGap"),r=ie("contactDisplay"),a=ie("contactMap"),o=ie("fabricOnly"),c=ie("fabricMode"),l=ie("fabricSelf"),h=ie("fabricBetween"),d=ie("fabricLayer"),u=ie("fabricGap"),p=ie("fabricPasses"),f=ie("fabricLimit"),g=ie("gapReadout"),b=ie("fabricFriction"),m=ie("fabricDetail"),y=null;function v(M,T,R){M.value=T,M.style.setProperty("--fill",100*(T-Number(M.min))/(Number(M.max)-Number(M.min))+"%"),ie(M.id+"Value").value=T+R}function x(){return s.regions.surfaceStats.styles[+t.value]||{}}function _(M){s.busy||s.baking||!s.regions.surface||(s.regions.tuneFabric(+t.value,M),e())}for(let[M,[T,R,k]]of Object.entries(Ks)){let I=document.createElement("label"),P=Ad(M);I.className="slider",I.innerHTML='<span class="row"><span>'+T+'</span><output for="'+P+'" id="'+P+'Value"></output></span><input type="range" id="'+P+'" min="'+R+'" max="'+k+'" step="1" aria-label="'+T+'">',ie("clothSliders").append(I),ie(P).oninput=()=>_({...x(),[M]:ie(P).valueAsNumber})}d.onchange=()=>_({...x(),layer:Number(d.value)}),m.onchange=b.oninput=c.onchange=l.onchange=h.onchange=u.oninput=p.oninput=f.oninput=()=>{if(s.busy||s.baking||!s.regions.surface)return;let M=s.regions.surface.contact||{...ti,mode:"off"};s.regions.tuneContact({...M,fabric:{mode:c.value,self:l.checked,between:h.checked,friction:b.valueAsNumber,detail:m.value,gap:u.valueAsNumber,passes:p.valueAsNumber,limit:f.valueAsNumber}}),e()};function S(M){let T=M.fabric;if(!T||T.mode==="off")return;let R=ji(s.rig),k=[],I=Ze(s.regions),P=s.regions.surfaceStats,B=P.roles.filter((F,X)=>(F==="garment"||gt(F))&&P.matched[X]&&P.styles[X]?.layer!==0).length;if(ie("fabricStatus").textContent=ie("enableRig").checked?I?R.faces?"Vertices \xB7 "+R.self+" self \xB7 "+R.between+" between":"No complete fabric triangles on the selected layers.":"Enable one or both collision checks.":"Turn on All physics to check fabric.",I&&ie("enableRig").checked&&R.faces){let F=R.faces.toLocaleString("en-US");R.faces<R.original?k.push(F+" of "+R.original.toLocaleString("en-US")+" triangles \xB7 Approximate"):k.push(F+" triangles \xB7 "+(T.detail?"Full mesh retained":"Full mesh")),T.mode==="correct"&&T.friction&&k.push(R.dragged+" with friction"),T.between&&B<2&&k.push("Include a second part for garment contact"),T.mode==="correct"?k.push(R.moved+" moved",R.peak.toFixed(1)+" mm peak"):k.push("Checking only"),R.crossed&&k.push(R.crossed+" crossed"),R.blocked&&k.push(R.blocked+" blocked"),R.capped&&k.push(R.capped+" at limit")}ie("fabricNote").textContent=k.join(" \xB7 "),ie("fabricNote").classList.toggle("warning",!!(R.blocked||R.capped))}n.onchange=()=>{let M={...x()};n.checked?M.clearance=+ie("contactGap").value:delete M.clearance,_(M)},i.oninput=()=>_({...x(),clearance:i.valueAsNumber}),ie("clothReset").onclick=()=>{let M=s.regions.surfaceStats.roles[+t.value];_({...qs[M],clearance:x().clearance,layer:x().layer})};function E(){let M=s.regions.surfaceStats;if(!M)return;let T=s.regions.surface.contact,R=!!T&&T.mode!=="off",k=Ze(s.regions);for(let P of r.options){if(P.value==="fabric"){P.disabled=!k;continue}P.disabled=P.value==="pins"?!s.rig.e.ch_ptr(51)&&!M.loose:!R||P.value==="sweeps"&&!T.swept||P.value!=="points"&&!s.rig.e.ch_ptr(50)}r.selectedOptions[0]?.disabled&&(r.value=k?"fabric":R?"points":"pins"),ie("contactMapRow").hidden=!M.loose&&!k&&!R&&!s.pinTool&&!s.regions.pins||!s.rig.e.ch_ptr(43),ie("mapSettings").hidden=ie("contactLegend").hidden=!a.checked||ie("contactMapRow").hidden,ie("fabricOnlyRow").hidden=t.options.length<2;let I=Sd[r.value]||Sd.clearance;ie("contactLegend").replaceChildren(...I.map(([P,B])=>{let F=document.createElement("span");return F.textContent=P,F.style.setProperty("--key",B),F})),s.view.dirty=!0}a.onchange=o.onchange=r.onchange=E,t.onchange=e;function A(M,T){y!==M&&(y=M,o.checked=!1,t.replaceChildren(...M.roles.flatMap((F,X)=>{if(!M.matched[X]||F==="detail")return[];let q=s.rig.parts[X];return[new Option((q.label||q.name)+" \xB7 "+Qc(F),String(X))]}))),ie("surfaceEnabled").closest("label").hidden=ie("surfaceStrength").closest("label").hidden=!M.fitted;let R=M.roles[+t.value],k=x(),I=gt(R),P=T.fabric||kc;c.value=P.mode,m.value=P.detail||"full",m.disabled=!s.rig.e.ch_proxy_available(),ie("fabricDetailRow").hidden=M.panels<1024&&P.mode==="off"&&!P.detail,v(b,P.friction||0,"%"),c.disabled=!s.rig.e.ch_fabric_available(),c.parentElement.title=c.disabled?"Reduce mesh resolution to enable fabric collisions.":"Check folds and separate clothing parts.",l.checked=P.self,h.checked=P.between;let B=P.mode==="off"&&M.panels>=1e4&&!c.disabled;if(ie("fabricContactPanel").hidden=ie("fabricLayerRow").hidden=P.mode==="off"&&!B,ie("fabricFrictionRow").hidden=ie("fabricPassesRow").hidden=ie("fabricLimitRow").hidden=P.mode!=="correct"&&!B,B&&(ie("fabricStatus").textContent=M.panels.toLocaleString("en-US")+" fabric vertices \xB7 Checks off",ie("fabricNote").textContent=(m.value==="full"&&!m.disabled?"Try Fast or Balanced for dense cloth. ":"")+"Start with one pass and exclude unneeded parts.",ie("fabricNote").classList.add("warning")),d.value=String(k.layer??1),v(u,P.gap," mm"),v(p,P.passes,""),v(f,P.limit," mm"),ie("partClearance").hidden=T.mode==="off"||!s.rig.e.ch_ptr(44),n.checked=k.clearance!==void 0,ie("partGapRow").hidden=!n.checked,v(i,k.clearance??T.clearance," mm"),ie("loosePanel").hidden=!I,I){ie("looseTitle").textContent=Qc(R)+" motion";for(let F of Object.keys(Ks))v(ie(Ad(F)),k[F],F==="travel"?" mm":"%")}E()}function w(M){let T=s.rig,R=s.regions.surfaceStats;if(!T||!R||!T.e.ch_ptr(44))return;let k=T.parts[+t.value],I=T.fit.elements[0]*.001;if(!k||!ie("enableRig").checked){g.textContent=ie("pinWarning").textContent="";return}let P=new Float32Array(T.e.memory.buffer,T.e.ch_ptr(44),T.n*3),B=new Int32Array(T.e.memory.buffer,T.e.ch_ptr(42),R.panels*4),F=1/0,X=1/0,q=0,G=0,K=0,D=(x().clearance??M.clearance)*I;for(let U=0;U<R.panels;U++){let H=B[4*U];if(H<k.begin||H>=k.begin+k.v)continue;let W=P[H*3+1];F=Math.min(F,P[H*3]),X=Math.min(X,W),W<-.001*I&&++q,W<D-.001*I&&(++G,s.regions.pins?.[H]>=.999&&++K)}let j=U=>U>1e15?"far":(Math.abs(U/I)<.05?"0.0":(U/I).toFixed(1))+" mm";g.textContent=F>1e15&&!gt(R.roles[+t.value])?"No reliable gap samples.":"Min gap "+j(F)+(M.mode==="correct"?" \u2192 "+j(X):"")+" \xB7 "+q+" inside \xB7 "+G+" below target",g.classList.toggle("warning",!!q),ie("pinWarning").textContent=K?K+" fully pinned below target. Check the fit or soften these pins.":""}return{render:A,report:w,reportContacts:S}}var me=s=>document.getElementById(s);function Td(s,e){let t=me("clothingScope"),n=me("clothingOverride"),i=me("clothingSource"),r=me("copyClothing"),a=me("resetClothing"),o=me("clothingMute"),c=me("fabricPart"),l=me("contactMap"),h=me("contactDisplay"),d=me("fabricOnly"),u=()=>me("rigMotion").selectedOptions[0]?.textContent||"Animation",p=()=>!s.rig||s.busy||s.baking,f=null,g,b,m;function y(w){for(let[M,T]of[["pinBrush","pin"],["pinErase","unpin"],["pinDone",""]])me(M).setAttribute("aria-pressed",String(w===T))}function v(){s.pinTool&&(s.view.finish(),s.pinTool="",y(""),s.view.cursor.hidden=!0,m&&(l.checked=m.map,h.value=m.display,d.checked=m.only,m=null),s.rig&&s.regions?.surface&&(s.updateHint(),l.onchange()),s.view.dirty=!0)}function x(w){if(!(p()||!s.regions.surface||s.regions.surface.muted)){if(!me("enableRig").checked)return s.notify("Turn on All physics to paint clothing pins.");s.view.finish(),s.setPlaying(!1),s.pinTool||(m=E()),s.pinTool=w,s.view.cursor.hidden=!0,y(w),d.checked=l.checked=!0,h.value="pins",s.updateHint(),l.onchange()}}me("pinBrush").onclick=()=>x("pin"),me("pinErase").onclick=()=>x("unpin"),me("pinDone").onclick=v,me("pinPanel").ontoggle=()=>{me("pinPanel").open||v()};for(let w of["pinSize","pinPower","pinFalloff"]){let M=me(w);M.oninput=()=>{me(w+"Value").value=M.value+(w==="pinSize"?" px":"%"),M.style.setProperty("--fill",(M.value-M.min)/(M.max-M.min)*100+"%")},M.oninput()}function _(w,M=!1){if(!(p()||!s.regions.surface)){M||v(),s.view.finish(),s.setPlaying(!1);try{w(s.regions),s.playback.resume(),s.refreshCount()}catch(T){s.notify(T.message)}e()}}me("undoPins").onclick=()=>_(w=>Aa(w,+c.value),!0),me("redoPins").onclick=()=>_(w=>Aa(w,+c.value,!1,!0),!0),me("clearPins").onclick=()=>_(w=>Aa(w,+c.value,!0),!0),i.onchange=()=>{r.disabled=!i.value},n.onchange=()=>_(w=>w.overrideClothing(n.checked?"on":"off")),a.onclick=()=>{window.confirm("Remove the clothing override for "+u()+"? Shared pins and body settings will stay.")&&_(w=>w.overrideClothing("reset"))},r.onclick=()=>{!i.value||!a.disabled&&!window.confirm("Replace the clothing settings for "+u()+"?")||_(w=>w.overrideClothing("copy",i.value))},o.onchange=()=>_(w=>w.muteClothing(o.checked));function S(w){let M=s.rig;if((f!==w||g!==M.motion||!w.surface||w.surface.muted)&&v(),!w.surface){f=null;return}let T=Pe(M),R=w.garments.get(T);n.checked=!!R?.enabled,me("clothingOptions").hidden=!T;let k=n.checked?u()+" \xB7 Clothing override":"Character defaults"+(R?" \xB7 Override paused":"");if(t.textContent=t.title=k,t.classList.toggle("custom",n.checked),o.checked=me("garmentMotion").hidden=!!w.surface.muted,T&&(f!==w||g!==M.motion||b!==w.garments.size)){i.replaceChildren(new Option("Copy clothing from\u2026",""));for(let F of me("rigMotion").options){let X=Pe(M,F.value);X&&X!==T&&i.add(new Option(F.textContent,F.value))}i.onchange(),i.hidden=r.hidden=i.options.length===1}a.disabled=!R,me("copyClothingRow").hidden=i.hidden&&!R,f=w,g=M.motion,b=w.garments.size;let I=+c.value,P=M.parts[I];me("pinPanel").hidden=!En(M);let B=0;if(w.pins&&P)for(let F=P.begin;F<P.begin+P.v;F++)w.pins[F]>0&&++B;me("pinCount").textContent=B?" \xB7 "+B.toLocaleString("en-US")+" painted":"",me("undoPins").disabled=!w.pinUndo.some(F=>F.index===I),me("redoPins").disabled=!w.pinRedo.some(F=>F.index===I),me("clearPins").disabled=!B,me("pinWarning").textContent=""}function E(){return{part:+c.value,...m?{map:m.map,display:m.display,only:m.only}:{map:l.checked,display:h.value,only:d.checked}}}function A(w){v(),s.regions?.surface&&(w&&(c.value=String(w.part)),l.checked=!!w?.map,d.checked=!!w?.only,h.value=w?.display||"points",e())}return{render:S,stop:v,snapshot:E,restore:A}}var ue=s=>document.getElementById(s),Se=s=>s.toLocaleString("en-US"),Mg={ignore:"Ignore",body:"Body",garment:"Garment",skirt:"Skirt",dress:"Dress",cape:"Cape",detail:"Detail"};function Rd(s){let e=ue("surfaceDialog"),t=ue("surfaceList"),n=ue("surfaceSearch"),i=ue("surfaceGap"),r=ue("surfaceOnly"),a=ue("surfaceReport"),o=ue("bindSurface"),c=ue("applySurface"),l=ue("removeSurface"),h=ue("surfaceStrength"),d=ue("surfaceEnabled"),u=ue("contactMode"),p=ue("contactGap"),f=ue("contactLimit"),g=ue("surfaceBinding"),b=ue("sweepEnabled"),m=ue("sweepThreshold"),y=ue("skinFriction"),v=ue("contactStatus"),x=ue("contactNote"),_=Ed(s,P),S=Td(s,P),E=-1/0;function A(D=1/0){let j=s.regions?.surface?.contact;if(!j||!s.rig||s.regions.surface.muted||s.playing&&D-E<100||(E=Number.isFinite(D)?D:-1/0,_.reportContacts(j),j.mode==="off"))return;if(_.report(j),!ue("enableRig").checked){v.textContent="Turn on All physics to check clothing.",x.textContent="";return}let U=Xi(s.rig),H=j.mode==="correct";v.textContent=Se(U.inside)+" inside \xB7 "+Se(U.near)+" below clearance";let W=[];H?W.push(Se(U.moved)+" vertices pushed \xB7 "+U.push.toFixed(1)+" mm peak"):W.push(U.inside?"Deepest contact "+U.depth.toFixed(1)+" mm":"Checking body contacts only"),H&&j.skinFriction&&W.push(Se(s.rig.e.ch_fabric_info(10))+" with skin friction"),U.capped&&W.push(Se(U.capped)+" at limit"),U.invalid&&W.push(Se(U.invalid)+" checks skipped");let C=j.swept&&Ch(s.rig);C&&(W.push(Se(C.crossings)+" swept in 50 ms"),C.capped&&W.push(Se(C.capped)+" sweep limited"),C.pinned&&W.push(Se(C.pinned)+" sweep pinned"),C.push&&W.push(C.push.toFixed(1)+" mm sweep push")),x.textContent=W.join(" \xB7 "),x.classList.toggle("warning",!!(C?.capped||C?.pinned||U.capped||U.invalid||!H&&U.inside))}let w,M,T=[],R=null,k=!1;function I(){let{surface:D,surfaceStats:j}=s.regions;if(ue("openSurface").textContent=D?"Edit binding":"Bind clothing",ue("surfaceControls").hidden=!D,!D)return S.render(s.regions);d.checked=D.enabled,h.disabled=!D.enabled,h.value=D.strength,ue("surfaceValue").value=D.strength+"%",h.style.setProperty("--fill",D.strength+"%");let U=j.requested-j.total;ue("surfaceCount").textContent=Se(j.total)+" linked"+(U?" \xB7 "+Se(U)+" unmatched":"")+" \xB7 Shared binding"+(D.binding?" \xB7 "+Se(j.audit.changed)+" redirected by weights":"");let H=D.contact||{...ti,mode:"off"};u.value=H.mode,b.checked=!!H.swept,b.disabled=!s.rig.e.ch_sweep_available(),b.parentElement.title=b.disabled?"Reduce mesh resolution to use sweeps.":"Check fast motion between poses at 120 Hz. Adds playback and bake cost.",ue("sweepThresholdRow").hidden=!H.swept,_.render(j,H),S.render(s.regions),ue("contactPanel").hidden=H.mode==="off",ue("contactLimitRow").hidden=ue("skinFrictionRow").hidden=H.mode!=="correct",y.disabled=!s.rig.e.ch_fabric_available(),y.title=y.disabled?"Reduce mesh resolution to enable skin friction.":"Slide freely at 0%. Increase for more grip.",y.value=H.skinFriction||0,y.style.setProperty("--fill",y.value+"%"),ue("skinFrictionValue").value=y.value+"%";for(let[W,C]of[[p,H.clearance],[f,H.limit],[m,H.threshold??4]])W.value=C,W.style.setProperty("--fill",(C-Number(W.min))/(Number(W.max)-Number(W.min))*100+"%"),ue(W.id+"Value").value=C+" mm";A()}function P(){ue("enableRig").checked||s.rig.e.ch_follow(),s.view.dirty=!0,I()}d.onchange=h.oninput=()=>{!s.regions.surface||s.busy||s.baking||(s.regions.tuneSurface(d.checked,Number(h.value)),P())},y.oninput=b.onchange=m.oninput=u.onchange=p.oninput=f.oninput=()=>{!s.regions?.surface||s.busy||s.baking||(s.regions.tuneContact({...s.regions.surface.contact,mode:u.value,clearance:p.valueAsNumber,limit:f.valueAsNumber,skinFriction:y.valueAsNumber,swept:b.checked,threshold:m.valueAsNumber}),P())};function B(){let D=n.value.toLowerCase().trim(),j=0;for(let U of T)U.hidden=r.checked&&M[U.index]==="ignore"||!U.term.includes(D),U.hidden||j++;t.classList.toggle("empty",!j)}function F(D){for(let j of T){let U=j.index,H=M[U],W=w.parts[U].v,C=D&&H!=="ignore"&&H!=="body";j.stats.textContent=C?Se(D.matched[U])+" / "+Se(W)+" linked":Se(W)+" vertices";let V=C&&D.audit?.parts[U];V?.changed&&(j.stats.textContent+=" \xB7 "+Se(V.changed)+" redirected"),(V?.weak||V?.missing)&&(j.stats.textContent+=" \xB7 "+Se(V.weak+V.missing)+" fallback"),V?.rejected&&(j.stats.textContent+=" \xB7 "+Se(V.rejected)+" rejected"),j.classList.toggle("missed",C&&(D.matched[U]<W||V?.weak||V?.missing))}}function X(){R=null,o.hidden=!1,c.hidden=!0;let D=["body","fabric","detail"].map(U=>M.filter(H=>U==="fabric"?!["body","detail","ignore"].includes(H):H===U).length);ue("surfaceSelection").textContent=D.map((U,H)=>["Body","Fabric","Detail"][H]+" "+U).join("  \xB7  ");let j=i.valueAsNumber>=1&&i.valueAsNumber<=250&&Number.isInteger(i.valueAsNumber);o.disabled=!j||!D[0]||!D[1],a.className="",a.textContent=j?w.parts.length<2?"This model has one mesh part. Export the body and fabric as separate meshes or material primitives.":o.disabled?"Assign Body and a separate fitted or loose fabric part.":g.value==="strict"?"Require at least 25% shared weight. Points without a match stay on their original rig.":g.value==="prefer"?"Compare skin weights within the search distance. If no good match exists, use the nearest surface. Loose fabric keeps its own rig.":"Use the nearest surface in the rest pose. The current binding stays unchanged until you apply.":"Choose a whole number from 1 to 250 mm.",F(null)}function q(D){M=D.slice(),t.replaceChildren(),n.value="",r.checked=!1;let j={body:0,garment:1,skirt:1,dress:1,cape:1,detail:2,ignore:3};T=w.parts.map((U,H)=>{let W=document.createElement("label"),C=document.createElement("span"),V=document.createElement("strong"),Y=document.createElement("small"),ee=document.createElement("select");V.textContent=U.label,V.title=U.label,C.append(V,Y),ee.setAttribute("aria-label","Role for "+U.label),ee.dataset.index=H;for(let[te,ye]of Object.entries(Mg))ee.add(new Option(ye,te));return ee.value=M[H],W.dataset.role=M[H],ee.onchange=()=>{M[H]=W.dataset.role=ee.value,X(),B()},W.append(C,ee),W.index=H,W.stats=Y,W.term=U.label.toLowerCase(),W}).sort((U,H)=>j[M[U.index]]-j[M[H.index]]),t.append(...T),t.scrollTop=0,X(),B()}function G(D,j){let U=D.requested-D.total,H=D.audit;a.className=U||H.weak||H.missing?"warn":"success",a.textContent=(j?"Current binding \xB7 ":"")+Se(D.panels)+" fabric + "+Se(D.total-D.panels)+" detail vertices linked. "+(D.loose?Se(D.loose)+" loose. Adjust the top pins after binding. ":"")+(U?Se(U)+" unmatched. These keep their own motion. ":"")+(H.changed?Se(H.changed)+" redirected by bone weights. ":"")+(H.weak?Se(H.weak)+" weak matches. ":"")+(H.missing?Se(H.missing)+" without weights used distance. ":"")+(H.rejected?Se(H.rejected)+" rejected by weight check. ":"")+(j?"Change roles, distance or binding to rebind.":"Applies to all clips. Only pins on linked fabric stay."),F(D)}ue("openSurface").onclick=()=>{if(!s.rig||s.busy||s.baking)return;s.presets.finishBlend(),S.stop(),s.view.finish(),s.setPlaying(!1),w=s.rig;let D=s.regions;i.value=D.surface?.gap??20,g.value=D.surface?D.surface.binding||"distance":"prefer",l.hidden=!D.surface,q(D.surfaceStats?.roles||Lc(w)),D.surface&&G(D.surfaceStats,!0),e.showModal()},n.oninput=r.onchange=B,i.oninput=g.onchange=X,ue("surfaceSuggest").onclick=()=>q(Lc(w)),ue("surfaceClear").onclick=()=>q(w.parts.map(()=>"ignore")),ue("closeSurface").onclick=()=>e.close(),e.oncancel=D=>{k&&D.preventDefault()},e.onclose=()=>{e.open||(R=null,T=[],M=w=null,t.replaceChildren())},o.onclick=async()=>{if(k||!w||s.rig!==w)return;let D=s.regions.baseSurface,j=Js(w,M,i.valueAsNumber,D?.strength??100,D?.enabled??!0,D?D.contact:ti,M.map((U,H)=>{let W=w.parts[H];return D?.parts.find(C=>C[0]===W.nodeIndex&&C[1]===W.primitiveIndex&&C[2]===U)?.[3]}),g.value);D?.muted&&(j.muted=!0),k=!0,e.setAttribute("aria-busy","true"),a.className="",a.textContent="Finding nearby triangles in the rest pose\u2026",e.querySelectorAll("button,select,input").forEach(U=>U.disabled=!0);try{if(await new Promise(U=>setTimeout(U,24)),!e.open||s.rig!==w)return;R=qi(w,j),G(R.stats,!1),r.checked=!0,n.value="",B(),t.scrollTop=0,o.hidden=!0,c.hidden=!1}catch(U){a.className="warn",a.textContent=U.message}finally{k=!1,e.removeAttribute("aria-busy"),e.querySelectorAll("button,select,input").forEach(U=>U.disabled=!1)}};function K(D){if(k||!w||s.rig!==w)return;s.regions.setSurface(D),s.refreshCount(),P();let j=D&&w.parts.some((U,H)=>D.stats.roles[H]==="body"&&w.strength.subarray(U.begin,U.begin+U.v).some(W=>W>.001));e.close(),s.notify(D?D.stats.loose?"Bound loose fabric. Check Pins and free fabric in Clothing.":!j&&D.settings.contact?.mode!=="correct"?"Bound. Paint a Body mesh or enable its region to see motion.":"Follow Surface linked "+Se(D.stats.total)+" vertices across all clips.":"Clothing unbound. Body paint retained.")}return c.onclick=()=>{R&&K(R)},l.onclick=()=>{window.confirm("Remove clothing links, pins and clothing overrides for this character? Body regions and paint will stay.")&&K(null)},{render:I,reportContacts:A,stop:S.stop,snapshot:S.snapshot,restore:S.restore}}function Cd(s,e){let t=s.regions.surfaceStats,n=s.regions.surface?.contact;if(!t||s.regions.surface.muted||n?.mode!=="correct"||!s.e.ch_ptr(44))return;let i=t.matched.flatMap((u,p)=>u&&t.roles[p]!=="detail"?[p]:[]),r=i.length,a=r*e.times.length;if(!r||a>1e6)return;let o=new Float32Array(s.e.memory.buffer,s.e.ch_ptr(44),s.n*3),c=new Int32Array(s.e.memory.buffer,s.e.ch_ptr(42),t.panels*4),l=new Int32Array(s.n),h=s.fit.elements[0]*.001,d=e.clearance=new Float32Array(a).fill(1/0);for(let[u,p]of i.entries()){let f=s.parts[p];l.fill(u,f.begin,f.begin+f.v)}return u=>{if(e.plan.closed&&u===e.plan.frames){d.copyWithin(u*r,0,r);return}for(let p=0;p<t.panels;++p){let f=c[4*p],g=o[f*3+1],b=r*u+l[f];g<1e15&&g/h<d[b]&&(d[b]=g/h)}}}function Sg(s,e){return e.map(t=>{let n=new Set,i=s.meshes[s.nodes[t.id].mesh];for(let a of i.primitives)for(let o of a.targets.slice(t.old))for(let c of Object.values(o)){let l=s.accessors[c];for(let h of[l.bufferView,l.sparse?.indices.bufferView,l.sparse?.values.bufferView])h!==void 0&&n.add(h)}let r=0;for(let a of n)r+=s.bufferViews[a].byteLength;return{name:t.name,id:t.id,added:t.added,bytes:r,expanded:t.vertices*t.added*24}})}var cr=s=>{if(s?.aborted)throw new DOMException("Check cancelled.","AbortError")};async function La(s,e,t,n,i,r){if(!r.verifyClothing||!s.regions?.surfaceStats)return;let{signal:a,onProgress:o=()=>{}}=r,c={bytes:e.size,clips:[],meshes:[]},l;try{if(cr(a),c.meshes=Sg(t,i),e.size>180*1024**2||c.meshes.reduce((f,g)=>f+g.expanded,0)>256*1024**2)throw Error("This export is too large for a second preview. Check individual clips instead.");if(o(.99,"Reopening the exported GLB"),cr(a),l=await Vi.load(await e.arrayBuffer(),"Clothing-check.glb",s.solverModule),!l.e.ch_ptr(44)||l.n!==s.n||l.parts.some((f,g)=>f.begin!==s.parts[g]?.begin||f.v!==s.parts[g]?.v||f.nodeIndex!==s.parts[g]?.nodeIndex||f.primitiveIndex!==s.parts[g]?.primitiveIndex))throw Error("Unable to match the exported mesh parts.");let h=l.fit.elements[0]*.001,d=n.reduce((f,g)=>f+2*g.times.length-1,0),u=0,p=performance.now();for(let[f,{plan:g,animation:b,times:m,clearance:y}]of n.entries()){cr(a);let v=s.regions.clothingFor(g.motion),x=b.name,_={name:x,keys:m.length,midpoints:m.length-1,parts:[],invalid:0,inside:0};if(c.clips.push(_),v.muted){_.muted=!0,u+=2*m.length-1;continue}let S={...v.contact||ti,mode:"detect",swept:!1};Ze({surface:v})&&(S.fabric={...S.fabric,mode:"detect",detail:"full"},_.fabric={keys:0,midpoints:0,self:0,between:0,gap:S.fabric.gap,minimum:null,at:null});let E=qi(l,{...v,contact:S,enabled:!1,strength:0}),A=E.stats;Qs({rig:l},E),l.changeMotion("clip-"+f),l.action.setLoop(fa,1),l.action.clampWhenFinished=!0;let w=new Float32Array(l.e.memory.buffer,l.e.ch_ptr(44),l.n*3),M=new Int32Array(l.e.memory.buffer,l.e.ch_ptr(42),A.panels*4),T=new Int32Array(l.n);for(let[P,B]of l.parts.entries())!A.matched[P]||A.roles[P]==="detail"||(T.fill(_.parts.length,B.begin,B.begin+B.v),_.parts.push({name:B.label||B.name,id:B.nodeIndex,role:A.roles[P],target:A.styles[P]?.clearance??S.clearance,linked:A.matched[P],keys:null,midpoints:null,worstTime:null,loss:0,inside:0,below:0,pinned:0,exportLoss:null}));let R=_.parts.length,k=new Float64Array(R),I=new Int32Array(R);for(let P=0;P<2*m.length-1;++P){cr(a);let B=P%2,F=P>>1,X=B?.5*(m[F]+m[F+1]):m[F];if(l.poseAt(X),_.fabric&&l.e.ch_fabric_inspect(),l.e.ch_cache_show(),_.fabric){let G=ji(l),K=_.fabric;if(G.self||G.between){++K[B?"midpoints":"keys"];let D=l.e.ch_fabric_info(8);(K.minimum===null||D<K.minimum)&&(K.minimum=D,K.at=X)}G.self&&++K.self,G.between&&++K.between}let q=Xi(l);_.invalid+=q.invalid,q.inside&&++_.inside,k.fill(1/0),I.fill(0);for(let G=0;G<A.panels;G++){let K=M[4*G],D=T[K],j=w[K*3];if(!Number.isFinite(j)||j>1e15)continue;let U=j/h;U<k[D]&&(k[D]=U),s.regions.pins?.[K]>=.999&&U<_.parts[D].target-.001&&++I[D]}for(let G=0;G<R;G++){let K=k[G],D=_.parts[G],j=B?"midpoints":"keys";if(Number.isFinite(K)){if(D[j]=Math.min(D[j]??1/0,K),!B&&Number.isFinite(y?.[F*R+G])){let U=y[F*R+G]-K;U>(D.exportLoss??0)&&(D.exportTime=X),D.exportLoss=Math.max(D.exportLoss??0,U)}K<-.001&&++D.inside,K<D.target-.001&&++D.below,D.target-K>D.loss&&(D.loss=D.target-K,D.worstTime=X),D.pinned=Math.max(D.pinned,I[G])}}++u,performance.now()-p>36&&(o(.99+.009*u/d,"Checking "+x+" \xB7 "+(P+1)+" / "+(m.length*2-1)),await new Promise(G=>setTimeout(G,0)),p=performance.now())}}cr(a)}catch(h){if(h.name==="AbortError"||a?.aborted)throw new DOMException("Check cancelled.","AbortError");c.warning="Check incomplete. "+h.message}finally{l?.dispose()}return c}function Ua(s,e){let t=0;for(let n=0;n<s.length;++n)t+=s[n]*e[n];return t}function lr(s,e,t){for(let n=0;n<s.length;++n)s[n]+=t*e[n]}function Na(s){let e=Ua(s,s);if(!Number.isFinite(e))throw Error("Non-finite displacements in the bake. Check the rig transforms.");return e}async function Ag(s,e){let t=s.length,n=s.map((r,a)=>{let o=new Float64Array(t);return o[a]=1,o}),i=Math.max(...s.map((r,a)=>r[a]))*1e-13;for(let r=0;r<32;r++){let a=!1;for(let o=0;o<t;++o){for(let c=o+1;c<t;++c){let l=s[o],h=s[c],d=l[c];if(Math.abs(d)<=i)continue;a=!0;let u=(h[c]-l[o])/(2*d),p=(u<0?-1:1)/(Math.abs(u)+Math.hypot(1,u)),f=1/Math.sqrt(1+p*p),g=p*f;l[o]-=p*d,h[c]+=p*d,h[o]=l[c]=0;for(let b=0;b<t;b++){if(b!==o&&b!==c){let v=l[b],x=h[b];s[b][o]=l[b]=f*v-g*x,s[b][c]=h[b]=g*v+f*x}let m=n[o][b],y=n[c][b];n[o][b]=f*m-g*y,n[c][b]=g*m+f*y}}(o&7)===7&&await e()}if(!a)break}return n.map((r,a)=>({axis:r,energy:s[a][a]})).sort((r,a)=>a.energy-r.energy)}var on=8,Fa=class{constructor(e,t,n){let i=[];for(let o of t)for(let c=o.begin;c<o.begin+o.v;++c)(n.coverage||e.strength)[c]>.001&&i.push(c*3);this.ids=new Uint32Array(i),this.count=n.frames,this.limit=n.modes,this.tolerance=n.tolerance,this.ranges=n.ranges?.map(o=>({...o,energy:0,retained:0})),this.rangeIndex=0,this.energy=0;let r=this.ids.length*3,a=Math.min(r,this.count,n.sketch);this.basis=Array.from({length:a},()=>new Float32Array(r)),this.scratch=new Float32Array(r),this.cache=n.cached?new Float32Array(r*this.count):null,this.seed=123456789}gather(e){let t=this.scratch,n=this.ids;for(let i=0,r=0;i<n.length;++i){let a=n[i];t[r++]=e[a],t[r++]=e[a+1],t[r++]=e[a+2]}return t}record(e,t){let n=this.gather(t),i=this.basis,r=i.length,a=Na(n);if(this.energy+=a,this.ranges){for(;e>=this.ranges[this.rangeIndex].end;)this.rangeIndex++;this.ranges[this.rangeIndex].energy+=a}if(this.cache&&this.cache.set(n,e*n.length),this.count===r){i[e].set(n);return}let o=Math.min(4,r);for(let c=0;c<o;c++){let l=this.seed;l^=l<<13,l^=l>>>17,l^=l<<5,this.seed=l;let h=c+o*((l>>>1)%Math.ceil((r-c)/o));lr(i[h],n,l&1?1:-1)}}async orthogonalize(e){let t=[],n=0;for(let i of this.basis){n=Math.max(n,Na(i));for(let a=0;a<2;++a)for(let o of t)lr(i,o,-Ua(i,o)),i.length>12e4&&await e();let r=Na(i);if(r>n*1e-12){let a=1/Math.sqrt(r);for(let o=0;o<i.length;++o)i[o]*=a;t.push(i)}await e()}this.basis=t,this.scores=t.map(()=>new Float32Array(this.count))}project(e,t){let n=this.scratch.length,i=this.cache?this.cache.subarray(e*n,(e+1)*n):this.gather(t);for(let r=0;r<this.basis.length;++r)this.scores[r][e]=Ua(i,this.basis[r])}async solve(e){this.cache=null;let t=this.scores,n=t.map(()=>new Float64Array(t.length));for(let o=0;o<t.length;++o){for(let c=0;c<=o;++c)n[o][c]=n[c][o]=Ua(t[o],t[c]);await e()}let i=await Ag(n,e),r=[],a=0;for(let{axis:o,energy:c}of i){if(r.length>=this.limit||c<=this.energy*1e-14)break;let l=new Float64Array(this.count);for(let u=0;u<o.length;++u)lr(l,t[u],o[u]);let h=0,d=0;for(let u of l)h=Math.max(h,u),d=Math.min(d,u);if(-d>h){for(let u=0;u<o.length;++u)o[u]*=-1;for(let u=0;u<l.length;++u)l[u]*=-1;[h,d]=[-d,-h]}if(h>0&&r.push({axis:o,values:l,hi:h,lo:d}),a+=c,this.ranges){for(let u of this.ranges)u.retained+=Na(l.subarray(u.start,u.end));if(this.ranges.every(u=>u.retained>=u.energy*(1-u.tolerance**2)))break}else if(a>=this.energy*(1-this.tolerance**2))break;await e()}this.scores=null,this.blocks=[],this.shapes=Math.max(1,r.length);for(let o=0;o<r.length;o+=on){let c=r.slice(o,o+on),l=c.some(h=>h.lo<0);l&&this.shapes++,this.blocks.push({group:c,shift:l})}this.error=this.energy>0?Math.sqrt(Math.max(0,1-a/this.energy)):0,this.errors=this.ranges?.map(o=>o.energy>0?Math.sqrt(Math.max(0,1-o.retained/o.energy)):0)}async emit(e,t,n,i,r,a){let o=r,c=this.ids,l=new Float32Array(this.scratch.length);function h(d,u){for(let p=0,f=0;p<c.length;++p){let g=c[p];e[g]=d[f++]*u,e[g+1]=d[f++]*u,e[g+2]=d[f++]*u}t(e)}for(let{group:d,shift:u}of this.blocks){let p=new Float64Array(this.count);for(let{values:f,lo:g}of d)if(g<0)for(let b=0;b<this.count;++b)p[b]=Math.max(p[b],f[b]/g);l.fill(0);for(let{axis:f,values:g,hi:b,lo:m}of d){let y=this.scratch;y.fill(0);for(let v=0;v<f.length;v++)lr(y,this.basis[v],f[v]),y.length>12e4&&await a();m<0&&lr(l,y,m),h(y,b-m);for(let v=0;v<this.count;++v)n[v*i+o]=Math.min(1,Math.max(0,(g[v]-m*p[v])/(b-m)));++o,await a()}if(u){h(l,1);for(let f=0;f<this.count;++f)n[f*i+o]=p[f];++o,await a()}}this.blocks.length||h(l,0),this.basis=this.blocks=this.scratch=null}};var Id=s=>JSON.parse(JSON.stringify(s)),Eg=Math.PI*2,Tg=1/120,De=(s,e)=>{if(!s)throw Error(e)},Rg=()=>new Promise(s=>setTimeout(s,0));function Cg(s){return!!s?.duration&&hr(s)===null}function hr(s){for(let e of s.tracks){let t=e.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline,n=e.getValueSize()/(t?3:1),i=e.values,r=t?n:0,a=i.length-n-r,o=e.name.endsWith(".quaternion")&&i[r]*i[a]+i[r+1]*i[a+1]+i[r+2]*i[a+2]+i[r+3]*i[a+3]<0?-1:1;for(let c=0;c<n;c++)if(Math.abs(i[r+c]-o*i[a+c])>1e-4)return e.name||"pose"}return null}function dr(s,e){let t=xt(s,e),n=t?.enabled&&s.regions.forMotion(e).some(r=>r.enabled&&r.count&&Ve(r))?t:null,i=!n||vt(t,0)===vt(t,Ie(s,e).ticks);return{blendTrack:n,matchedEnds:i}}function oi(s,e){let t;if(e){t=new Uint8Array(s.n);for(let{values:h}of e)for(let d=0;d<s.n;++d)h[d]>.001&&(t[d]=1)}t=Ih(s,t);let n=t||s.strength,i=new Set,r=0;for(let h of s.parts)for(let d=h.begin;d<h.begin+h.v;d++)n[d]>.001&&(i.add(h.nodeIndex),r++);De(i.size&&!i.has(void 0),"Could not map a selected part to a GLB node.");let a=0,o=new Map,c=new Map;for(let h of s.parts)if(i.has(h.nodeIndex)){a+=h.v,o.set(h.nodeIndex,h.mesh.morphTargetInfluences?.length||0);let d=h.nodeIndex;c.has(d)||c.set(d,{id:d,name:h.name||"Mesh "+d,vertices:0,old:o.get(d)}),c.get(d).vertices+=h.v}let l=[...o.values()].reduce((h,d)=>h+d,0);return{affected:i,active:r,expanded:a,previous:o,nodes:c,old:l,coverage:t}}function ur(s,e){let t=s.regions.forMotion(e),n=t.filter(i=>i.enabled&&i.count);return!n.length&&e?.startsWith("clip-")&&s.regions.profiles.entries.size?t.filter(i=>i.count):n}function ci(s,{motion:e,fps:t,loop:n,compression:i="auto"},r){let a=ur(s,e),o=s.regions.clothingFor(e),c={surface:o,surfaceStats:s.regions.surfaceStats};De(a.length||ei(c)||Rt(c)||Sn(c)||o?.muted||s.regions.garments.size,"Paint a region, bind loose fabric or enable collision correction before baking."),De([5,10,15,24,30,60].includes(t),"Choose an available sample rate.");let l=/^clip-\d+$/.test(e)?Number(e.slice(5)):-1,h=s.clips[l],d=e==="sway",u=e==="nudge";De(h||d||u||e==="rest","Choose a motion to bake."),u&&De(s.totalSelected&&s.regions.forMotion(e)[s.regions.index].enabled,"Select a painted, enabled region for Nudge.");let p=h?h.duration:d?Eg/4.2:2;De(Number.isFinite(p)&&p>=Tg,"Choose a clip with a nonzero duration.");let{blendTrack:f,matchedEnds:g}=dr(s,e),b=!!n&&g&&(d||Cg(h));De(["auto","compressed","high","exact"].includes(i),"Choose a blend shape mode."),De(p<=3600,"For clips over an hour, send a shorter Timeline range.");let m=Math.round(p*120),{affected:y,active:v,expanded:x,previous:_,nodes:S,old:E,coverage:A}=r||oi(s,s.regions.profiles.entries.size?a:null),w=ei(c)||An(c)||Sn(c)||Rt(c)&&Hi(c),M=Math.min(m,Math.max(1,Math.ceil(p*t-Math.max(1e-4,p*t*1e-7)))),T=w?M:Math.min(m,Math.max(1,Math.round(p*t))),R=T+(b?0:1),k=R<=360&&x*R<=18e6&&y.size*R*R<=12e6&&(E+R*y.size)*(T+1)<=12e6,I=i==="auto"?!k||R>90:i!=="exact";De(I||k,"This clip is too large for Exact. Choose Compressed to keep the sample rate.");let P=I?M:T,B=P+1,F=B-(b?1:0),X=i==="high",q=0,G=0;if(I){let H=Math.floor(12e6/B),W=Math.floor(6e6/B),C=Math.min(X?96:48,Math.max(2,F),Math.floor(18e6/x),Math.floor((H-E)/y.size),W-Math.max(..._.values()));q=Math.floor(C*on/(on+1)),De(q>0,"The combined weight tracks are too large. Use fewer meshes or a shorter Timeline range."),G=Math.min(2*q+8,Math.floor(192*1024**2/(12*v)),Math.floor(18e6/(F*y.size))),q=Math.min(q,G),De(q>0,"Not enough space for compression. Use fewer meshes or shorten this clip.")}let K=I&&v*F*12<=48*1024**2,D=I?q+Math.ceil(q/on):F,j=Rt(c)||w?X?5e-4:.001:X?.0025:.01,U=h?h.name||"Animation_"+(l+1):d?"Sway":u?"Nudge":"Settle";return{idx:l,motion:e,sourceName:U,outputName:is(U+"_Baked",new Set(s.clips.map(H=>H.name))),meshStats:[...S.values()].map(H=>({...H,added:D})),coverage:A,maskKey:a.filter(H=>H.enabled).map(H=>H.color).join("")+(o?.muted?"|muted":""),garmentCount:o&&!o.muted?o.parts.filter(H=>H[2]!=="body"&&H[2]!=="detail").length:0,garmentOverride:!!s.regions.garments.get(Ie(s,e)?.id)?.enabled,garmentMuted:!!o?.muted,regionCount:a.filter(H=>H.enabled).length,blendTrack:f,closed:b,kick:u,sway:d,duration:p,ticks:m,cloth:w,intervals:P,shapes:D,affected:y,expanded:x,samples:B,frames:F,compressed:I,modes:q,sketch:G,cached:K,tolerance:j,fps:t}}function is(s,e){let t=s;for(let n=2;e.has(t);n++)t=s+"_"+n;return e.add(t),t}function cn(s,e,t,n,i){let r=s.samplers.push({input:n,output:i,interpolation:"LINEAR"})-1;s.channels.push({sampler:r,target:{node:e,path:t}})}function kd(s,e){let t=[],n=new Map;s.channels=s.channels.filter(i=>!e(i));for(let i of s.channels)n.has(i.sampler)||n.set(i.sampler,t.push(s.samplers[i.sampler])-1),i.sampler=n.get(i.sampler);s.samplers=t}async function Zc(s,e,t){let n,i=new Map;for(let r of e.doc.animations){let a=new Map,o=new Set;for(let c of r.channels){let l=t.get(c.target.node);if(!l||c.target.path!=="weights")continue;o.add(c.target.node);let{old:h,width:d}=l,u=c.sampler+"-"+h+"-"+d;if(!a.has(u)){let p=r.samplers[c.sampler],f=await s.sourceAccessor(p.output);De(h>0&&f.itemSize===1&&f.count%h===0,"Invalid source morph animation.");let g=f.count/h*d;De(g<=12e6&&e.size+g*4<=384*1024*1024,"The source has a large morph animation. Lower the sample rate or use a shorter clip.");let b=new Float32Array(g);for(let m=0;m<f.count;m++)b[Math.floor(m/h)*d+m%h]=f.getX(m);a.set(u,r.samplers.push({...p,output:e.floats(b)})-1)}c.sampler=a.get(u)}a.size&&kd(r,()=>!1);for(let c of t.keys())if(!o.has(c)){let l=e.doc.nodes[c];n??(n=e.floats(new Float32Array([0]))),i.has(c)||i.set(c,e.floats(Float32Array.from(l.weights??e.doc.meshes[l.mesh].weights))),cn(r,c,"weights",n,i.get(c))}}}function Ig(s,e,t,n){let{doc:i}=s,r=i.nodes[t],a=r.mesh;i.nodes.some((m,y)=>y!==t&&m.mesh===a)&&(r.mesh=i.meshes.push(Id(i.meshes[a]))-1);let o=i.meshes[r.mesh],c=e.parts.filter(m=>m.nodeIndex===t),l=o.primitives[0].targets?.length||0,h=n.originalCounts?.get(t)??l;De(l>=h,"The source blend shape counts do not match the character.");let d=o.primitives.map((m,y)=>{let v=c.find(x=>x.primitiveIndex===y);return De(v&&i.accessors[m.attributes.POSITION].count===v.v&&(m.targets?.length||0)===l&&[4,5,6].includes(m.mode??4),"A selected mesh contains unsupported primitives. Export it as triangles with matching targets."),De(m.attributes.JOINTS_1===void 0,"Export the selected mesh with at most four bone influences per vertex."),ad(s,e,v,m,n.compressed,n.coverage)}),u=c.find(m=>m.mesh.morphTargetInfluences?.length===h),p=n.compressed?new Fa(e,c,n):null,f=h&&p?new Float32Array(h*n.samples):null,g=m=>{for(let y of d)y(m)},b={old:h,offset:l,fit:p,width:0,values:null,allocate(m){let y=this.width=h+m;De(y*n.samples<=12e6,"Too many existing shapes for this weight track."),o.extras??(o.extras={});let v=Array.from({length:l},(S,E)=>o.extras.targetNames?.[E]??"Shape_"+(E+1)),x=new Set(v);for(let S=0;S<m;S++)v.push(is("SoftLab_"+String(l-h+S+1).padStart(3,"0"),x));o.extras.targetNames=v;let _=S=>Array.from({length:l+m},(E,A)=>A<h?S?.[A]??0:0);o.weights=_(o.weights),r.weights&&(r.weights=_(r.weights)),this.values=new Float32Array(y*n.samples)},append(m,y){let v=m*(p?h:this.width),x=f||this.values;for(let S=0;S<h;S++)x[v+S]=u?.mesh.morphTargetInfluences[S]??r.weights?.[S]??o.weights?.[S]??0;let _=m===n.frames;p?_||p.record(m,y):(_||g(y),this.values[v+h+(_?0:m)]=1)},async compress(m,y){if(await p.solve(y),this.allocate(p.shapes),f)for(let v=0;v<n.samples;++v)for(let x=0;x<h;++x)this.values[v*this.width+x]=f[v*h+x];await p.emit(m,g,this.values,this.width,h,y),n.closed&&this.values.copyWithin(n.frames*this.width,0,this.width)}};return p||b.allocate(n.shapes),b}function kg(s,e,t,n,i,r){let a=e.scenes[e.scene??0],o=e.nodes.push({name:"SoftLab_Sway",children:a.nodes})-1;a.nodes=[o];let c=new Float32Array(i.length*3),l=new Float32Array(i.length*4),h=new re,d=s.fit.clone().invert(),u=new N,p=new N,f=new Ge;for(let g=0;g<i.length;g++){let b=i[g];h.makeRotationZ(.105*Math.sin(4.2*b)),h.setPosition(.13*Math.sin(4.2*b),.09*Math.sin(8.4*b),0),h.premultiply(d).multiply(s.fit).decompose(u,f,p),u.toArray(c,g*3),f.toArray(l,g*4)}if(c.set(c.subarray(0,3),c.length-3),l.set(l.subarray(0,4),l.length-4),cn(t,o,"translation",r,n.floats(c,3)),cn(t,o,"rotation",r,n.floats(l,4)),e.animations.length){let g=n.floats(new Float32Array([0])),b=n.floats(new Float32Array([0,0,0]),3),m=n.floats(new Float32Array([0,0,0,1]),4);for(let y of e.animations)cn(y,o,"translation",g,b),cn(y,o,"rotation",g,m)}}function Pg(s,e,t){let{idx:n,duration:i,ticks:r,intervals:a,fps:o,affected:c}=e,l=s.doc,h=n>=0?Id(l.animations[n]):{channels:[],samplers:[]};h.name=is(e.sourceName+"_Baked",new Set(l.animations.map(f=>f.name))),kd(h,f=>f.target.path==="weights"&&c.has(f.target.node));let d=new Float32Array(e.samples),u=new Int32Array(e.samples);for(let f=0;f<=a;++f){let g=f===a?r:e.compressed||e.cloth?Math.min(Math.round(f*120/o),r-(a-f)):Math.round(f*r/a);u[f]=g,d[f]=(e.compressed||e.cloth)&&f!==a?g/120:g*i/r}let p=s.floats(d);return{plan:e,row:t,animation:h,input:p,times:d,keyTicks:u}}async function $c(s,e,t,n,i={}){let{signal:r,onProgress:a=()=>{},returnTime:o=0}=i,c=()=>{if(r?.aborted)throw new DOMException("Bake cancelled.","AbortError")};c();let l=t.map((x,_)=>Pg(e,x,n.ranges?.[_].start||0)),h=new Map;for(let x of n.affected)h.set(x,Ig(e,s,x,n));let d=s.motion,u=s.regions.animated?.percent??null,p=new Float32Array(s.e.memory.buffer,s.e.ch_ptr(19),s.n*3),f=performance.now(),g="Preparing the bake",b=0;async function m(x=!1){c(),!(!x&&performance.now()-f<30)&&(a(b,g),await Rg(),c(),f=performance.now())}async function y(x,_,S,E){let{plan:A,keyTicks:w,row:M}=x,{motion:T,ticks:R,closed:k,duration:I,idx:P}=A,B=k?Math.min(480,Math.max(150,R*2)):0,F=D=>{if(D===R)return P>=0?I*(1-1e-10):I;let j=D<0?(D%R+R)%R:D;return A.compressed||A.cloth?j/120:j*I/R},X=0;n.ranges&&(g="Sampling "+A.sourceName,b=S,await m(!0)),s.changeMotion(A.kick?"rest":T);let q=!_&&Hi(s.regions),G=!_&&Ze(s.regions);G&&(A.fabric={self:0,between:0,blocked:0,capped:0,peak:0,dragged:0,detail:s.regions.surface.contact.fabric.detail||"full"}),q&&(A.sweep={ticks:0,crossings:0,capped:0});let K=!_&&i.verifyClothing?Cd(s,x):null;n.coverage&&p.fill(0),s.poseAt(F(-B)),s.e.ch_reset(),A.blendTrack||dt(s.regions,null),A.kick&&s.e.ch_kick(1.12,3.38,.45);for(let D=-B;D<=R;D++){if(A.blendTrack){let j=D<0?(D%R+R)%R:D;dt(s.regions,vt(A.blendTrack,j))}if(D>-B&&(s.motion!=="rest"&&s.poseAt(F(D),!0),s.e.ch_bake_step(),q&&D>=0)){let j=s.e.ch_sweep_info(5);j&&++A.sweep.ticks,A.sweep.crossings+=j,A.sweep.capped+=s.e.ch_sweep_info(6)}if(G&&D>=0){let j=ji(s),U=A.fabric;for(let H of["self","between","blocked","capped","dragged"])j[H]&&++U[H];U.peak=Math.max(U.peak,j.peak),U.faces=j.faces,U.original=j.original}if(D===w[X]){if(De(s.e.ch_local_offsets()>=0,"A selected bone has a collapsed transform. Remove zero scales and bake again."),!_&&Rt(s.regions)){K?.(X);let j=Xi(s),U=A.contact??(A.contact={active:0,limited:0,invalid:0,peak:0});j.moved&&++U.active,s.e.ch_fabric_info(10)&&(U.gripped=(U.gripped||0)+1),j.capped&&++U.limited,j.invalid&&++U.invalid,U.peak=Math.max(U.peak,j.push)}for(let j of h.values())n.ranges&&X===A.frames||(_?X<A.frames&&j.fit.project(M+X,p):j.append(M+X,p));X++}performance.now()-f>=30&&(b=S+(D+B)/(R+B)*(E-S),g=D<0?"Warming up the loop":_?"Fitting motion":"Simulating motion",await m())}De(X===A.samples,"A simulation sample was missed.")}async function v(x,_,S){for(let[E,A]of l.entries()){let w=(S-_)/l.length;await y(A,x,_+E*w,_+(E+1)*w)}}try{let x=n.cached?.65:.43;if(await v(!1,0,n.compressed?x:.96),n.compressed){g="Finding reusable shapes",b=x,await m(!0);for(let _ of h.values())await _.fit.orthogonalize(m);if(n.cached){g="Fitting motion";for(let _=0;_<n.frames;++_){for(let S of h.values())S.fit.project(_);b=x+.22*_/n.frames,performance.now()-f>=30&&await m()}}else await v(!0,x,.87);g="Compressing blend shapes",b=.87,await m(!0),n.shapes=0,n.error=0,n.totalShapes=0;for(let _ of h.values())await _.compress(p,m),n.error=Math.max(n.error,_.fit.error),n.shapes=Math.max(n.shapes,_.fit.shapes),n.totalShapes+=_.fit.shapes,b+=.095/h.size}g="Writing GLB",b=.97,await m(!0);for(let[_,S]of l.entries()){S.tracks=new Map;for(let E of S.plan.meshStats){let A=h.get(E.id);E.added=A.width-A.old,E.error=A.fit?.errors?.[_]??A.fit?.error;let{offset:w,old:M,width:T,values:R}=A;S.tracks.set(E.id,{offset:w,old:M,width:T,values:R})}}return l}finally{s.changeMotion(d),s.poseAt(o),s.e.ch_reset(),dt(s.regions,u),++s.shapeVersion}}async function Da(s,e={}){let{motion:t=s.motion,fps:n=30,loop:i=!1,signal:r}=e;if(r?.aborted)throw new DOMException("Bake cancelled.","AbortError");let a=ci(s,{motion:t,fps:n,loop:i,compression:e.compression}),o=new rn(s.source),[c]=await $c(s,o,[a],a,e),{animation:l,input:h,times:d,tracks:u}=c;if(await Zc(s,o,u),r?.aborted)throw new DOMException("Bake cancelled.","AbortError");a.sway&&kg(s,o.doc,l,o,d,h);for(let[f,g]of u)cn(l,f,"weights",h,o.floats(g.values));o.doc.animations.unshift(l);let p=o.finish();return a.fit=await La(s,p,o.doc,[c],a.meshStats,e),e.onProgress?.(1,"Ready"),{blob:p,clipName:l.name,plan:a}}function Pd(s){return s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9_-]+/g,"-").slice(0,65).replace(/^-+|-+$/g,"")||"clip"}function el(s,e,t){let n="SoftLab-"+Pd(s.replace(/\.glb$/i,""));return e==null?n+".zip":n+"-"+String(e+1).padStart(2,"0")+"-"+Pd(t)+".glb"}function Ba(s,e){let t=_l(s),n=new Map,i=new Map,r,a;try{if(!e)throw Error("Turn on All physics in Regions before baking.");if(!ei(s.regions)&&!Rt(s.regions)&&!Sn(s.regions)&&!s.regions.garments.size&&!s.regions.surface?.muted&&!s.regions.items.some(c=>c.count&&(c.enabled||s.regions.profiles.entries.size)))throw Error("Paint or enable at least one region before baking.");s.regions.profiles.entries.size||(r=oi(s))}catch(c){a=c.message}let o=s.clips.map((c,l)=>{let h="clip-"+l,d=Ie(s,h),u=s.blenderLink?.target?.clips?.[l],{matchedEnds:p,blendTrack:f}=dr(s,h),g=p?hr(c):"Blend keys differ",b=c.name||"Animation "+(l+1),m=d?.id,y=s.regions.blendTracks.some(I=>I.id.startsWith("clip:")&&I.id.replace(/^clip:[0-9]+:/,"")===c.name),v=!!u&&!u.id||y,x=s.regions.bakeRecords.find(I=>I.id===m),_=s.regions.profiles.forId(m),S=s.regions.forMotion(h).filter(I=>I.enabled&&I.count),E=S.map(I=>[Ue.map(P=>I.parameters[P]),Ve(I)?.id||""]),A=s.regions.clothingFor(h),w=Xs({surface:A,surfaceStats:s.regions.surfaceStats,pinKey:s.regions.pinKey}),M=JSON.stringify([S.map(I=>I.color),E,w]);n.has(M)||n.set(M,dn(["softlab-1.21.0",t,...w,...S.flatMap((I,P)=>[I.values,...E[P]])]));let T=n.get(M),R=r;if(!R&&!a){let I=ur(s,h),P=I.map(B=>B.color).join("");if(!i.has(P)){let B=oi(s,I);delete B.coverage,i.set(P,B)}R=i.get(P)}let k=dn([T,m,vl(c),f||null]);return{index:l,motion:h,id:m,unknown:v,label:b,duration:c.duration,mismatch:g,previous:x,signature:k,clothing:A?A.muted?"Clothing muted":s.regions.garments.get(m)?.enabled?"Clothing override":"Clothing":"",overridden:!!_,activeRegions:S.length,geometry:R,keys:f?.keys.length||0,filename:el(s.fileName,l,b),dest:u,unassigned:y}});return{geometry:r,error:a,clips:o}}function Oa(s,e,t,n,i,r){if(e.error)throw Error(e.error);let a=Object.freeze({motion:t.motion,fps:n,compression:i,loop:!!r&&!t.mismatch}),o=ci(s,a,t.geometry||e.geometry);if(!t.id)throw Error("Check the duration of this source animation.");let c=dn([t.signature,n,i,o.closed]);return Object.freeze({index:t.index,label:t.label,id:t.id,options:a,recipe:c,filename:t.filename,samples:o.samples,shapes:o.shapes,compressed:o.compressed,expanded:o.expanded*o.shapes*24,closed:o.closed})}function Ld(s,e,t,n,i){if(!e||!e.id||s.unknown||i?.detached)return"Needs review";if(!t)return s.dest?.replacing||i?.staged?.includes(e.index)?"Needs review":"New";if(t.id!==e.id)return"Needs review";if(t.recipe!==e.recipe)return"Needs rebake";let r=n?.blob&&!n.failed&&n.job.recipe===e.recipe&&n.job.filename===t.result,a=i?.online&&(i.receipts?.[e.index]||s.dest?.applied)===t.result;return r||a?"Current":"Needs review"}function tl(s){let e=s.profiles.view(s.items,null).map(i=>({...i,values:i.count?i.values.slice():null,parameters:Object.freeze({...i.parameters}),undo:[],redo:[]})),t=new ii(e,s.profiles.save(s.items)),n=Object.assign(Object.create(Object.getPrototypeOf(s)),s,{profiles:t,baseSurface:structuredClone(s.baseSurface),garments:structuredClone(s.garments),surfaceStats:s.surfaceStats&&{...s.surfaceStats,styles:structuredClone(s.surfaceStats.styles)},pins:s.pins?.slice(),pinUndo:[],pinRedo:[],items:e,blendTracks:hn(s.blendTracks),animated:null,onChange:null,projectChanged:null,lastBatch:null});return t.activate(e,Ie(s.rig)?.id),n.surface=n.clothingFor(s.rig.motion),n}async function Nd(s,e,{send:t=!1,signal:n,returnTime:i=0,event:r=()=>{},before:a=async()=>{},bake:o=Da,verifyClothing:c=!1}={}){let l=Array.from(e),h=s.regions,d=s.motion,u={done:0,failed:0,stopped:0},p=tl(h),f=s.blenderLink;async function g(b,m){let y=(A,w)=>r({job:b,number:m,type:"progress",value:A,stage:w});y(0,"Preparing");let{blob:v,plan:x,clipName:_}=await o(s,{...b.options,returnTime:i,signal:n,onProgress:y,verifyClothing:c}),S={job:b,size:v.size,name:_,shapes:x.totalShapes??x.meshStats.reduce((A,w)=>A+w.added,0),rms:x.error,blob:v,fit:x.fit,...x.sweep&&{sweep:x.sweep},...x.fabric&&{fabric:x.fabric}},E=b.filename;if(t&&!n?.aborted){y(1,"Sending to Blender");try{let A=await f.send(v,x.fps,x.closed,x.idx);E=A.id,f.staged=[...new Set([...f.staged||[],x.idx])],f.receipts={...f.receipts,[x.idx]:A.id},S.receipt=E,S.blob=null}catch(A){S.failed=!0,r({job:b,number:m,type:"failed",result:S,message:A.message+" Save the GLB or retry."}),u.failed++;return}}wr(h,{id:b.id,recipe:b.recipe,loop:b.closed,fps:b.options.fps,quality:b.options.compression,result:E}),u.done++,r({job:b,number:m,type:"done",result:S})}try{t&&await f.sync?.flush(),s.regions=p,p.compile();for(let[b,m]of l.entries()){if(n?.aborted||(await a(m,b),n?.aborted))break;try{await g(m,b)}catch(y){if(n?.aborted)break;u.failed++,r({job:m,number:b,type:"failed",message:y.message||"Could not bake this clip."})}await new Promise(y=>setTimeout(y,0))}return u.stopped=l.length-u.done-u.failed,u}finally{s.regions=h,s.motion!==d&&s.changeMotion(d),s.poseAt(i),h.compile(),s.e.ch_reset(),t&&await f.sync?.flush()}}async function Ud(s,e,t,n,i,r){let a=await s.sourceAccessor(e.input),o=await s.sourceAccessor(e.output),c=e.interpolation==="STEP",l=e.interpolation==="CUBICSPLINE",h=l?3:1;if(!t||a.itemSize!==1||o.itemSize!==1||!a.count||o.count!==a.count*t*h)throw Error("Invalid expression sampler on a selected mesh.");let d=m=>a.getX(m),u=new Set(n);for(let m=0;m<a.count;++m){let y=d(m);u.add(y),c&&m&&u.add(Math.fround(y-Math.min(1e-4,(y-d(m-1))/2)))}let p=Float32Array.from(u).sort(),f=new Float32Array(p.length*h*r),g=0,b=0;for(let m=0;m<p.length;++m){let y=p[m];for(;g+1<a.count&&d(g+1)<=y;)g++;for(;b+1<n.length&&n[b+1]<=y;)b++;let v=(m*h+(l?1:0))*r,x=Math.min(g+1,a.count-1),_=d(x)-d(g),S=!_||c?0:Math.max(0,(y-d(g))/_);for(let w=0;w<t;++w){let M=(g*h+(l?1:0))*t+w,T=M+h*t,R=o.getX(M);if(S===0){f[v+w]=R,l&&y===d(g)&&(g&&(f[v+w-r]=o.getX(M-t)),x!==g&&(f[v+w+r]=o.getX(M+t)));continue}let k=o.getX(T)-R;if(!l)f[v+w]=R+k*S;else{let I=_*o.getX(M+t),P=_*o.getX(T-t),B=3*k-2*I-P,F=I+P-2*k;f[v+w]=R+S*(I+S*(B+S*F));let X=(I+S*(2*B+3*S*F))/_;f[v+w-r]=f[v+w+r]=X}}let E=Math.min(b+1,n.length-1),A=E===b?0:(y-n[b])/(n[E]-n[b]);for(let w=t;w<r;++w){let M=i[b*r+w],T=i[E*r+w];if(f[v+w]=M+(T-M)*A,l&&m){let R=v+w-3*r,k=(f[v+w]-f[R])/(y-p[m-1]);f[v+w-r]=f[R+r]=k}}}return{times:p,values:f,interpolation:l?"CUBICSPLINE":"LINEAR"}}var il=1024**2,nl=new WeakMap,ft=(s,e)=>{if(!s)throw Error(e)},ss=s=>{if(s?.aborted)throw new DOMException("Combined bake cancelled.","AbortError")},li={cap:64,error:2};function sl(s){return"SoftLab-"+(s.split(/[\\/]/).pop().replace(/\.glb$/i,"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9_-]+/g,"-").slice(0,96).replace(/^-+|-+$/g,"")||"Character")+"-Combined.glb"}function Lg(s){return nl.has(s)||nl.set(s,new rn(s.source).doc),nl.get(s)}function rl(s,e,t={},n){let{cap:i,error:r}={...li,...t};if(ft(Number.isInteger(i)&&i>=1&&i<=512,"Choose 1\u2013512 new shapes per mesh."),ft([1,2,5].includes(r),"Choose an available RMS error limit."),ft(e.length>0,"Select at least one source animation."),s.regions.profiles.entries.size){let R=new Map;for(let k of e)for(let I of ur(s,k.options.motion))R.set(I.color,I);n=oi(s,R.values())}else n??(n=oi(s));let a=Lg(s),o=new Set,c=e[0].options.fps,{expanded:l,nodes:h,affected:d,previous:u,old:p,active:f}=n,g=e.map(R=>{let k=ci(s,R.options,n);return ft(k.idx===R.index&&k.idx>=0&&!o.has(k.idx)&&a.animations[k.idx]&&k.fps===c,"Choose distinct source animations at the same sample rate."),o.add(k.idx),k.exact=R.options.compression==="exact",k.originalCounts=u,k.expressions=new Map,k}),b=g.reduce((R,k)=>R+k.samples,0),m=g.reduce((R,k)=>R+(k.exact?k.shapes:0),0),y=g.reduce((R,k)=>R+k.shapes,0),v=g.reduce((R,k)=>R+(k.compressed?1:k.shapes),0),x=Math.max(...g.map(R=>R.samples)),_=b*d.size+a.animations.length*d.size,S=p*(b+a.animations.length),E=new Map(g.map(R=>[R.idx,R]));for(let[R,k]of a.animations.entries())for(let I of k.channels){if(I.target.path!=="weights"||!d.has(I.target.node))continue;let P=k.samplers[I.sampler],B=a.accessors[P.input].count,F=P.interpolation==="CUBICSPLINE"?3:1,X=B*F;_+=X-1,S+=(X-1)*u.get(I.target.node),x=Math.max(x,X);let q=E.get(R);if(q){let G=(q.samples+B*(P.interpolation==="STEP"?2:1))*F;_+=G-q.samples,S+=(G-q.samples)*u.get(I.target.node),x=Math.max(x,G),q.expressions.set(I.target.node,P)}}let A=Math.min(i,Math.floor(18e6/l),Math.floor((12e6-S)/_),Math.floor(6e6/x)-Math.max(...u.values()));ft(A>=1,"The combined mesh or animation tracks exceed the memory budget. Select fewer clips or bake separate GLBs.");let w=g.filter(R=>!R.exact);ft(m<=A&&(!w.length||m<A),"Exact clips need "+m+" new shapes per mesh. The available limit is "+A+". Choose Auto or Compressed, raise the cap or use separate GLBs.");let M=v>A;ft(!M||A-m>=2,"Allow at least two new shapes for shared compression or choose separate GLBs.");let T=Math.min(A,y);return{plans:g,flexible:w,geometry:n,active:f,fps:c,samples:b,cap:i,error:r,limit:A,exact:m,separate:y,fit:M,ceiling:T,meshStats:[...h.values()].map(R=>({...R,added:T})),expanded:T*l*24,tracks:(p+T*h.size)*(a.animations.length+e.length),originalClips:a.animations.length,old:p,maxValues:S+_*T}}function Ng(s){let{flexible:e,active:t,limit:n,exact:i,geometry:r}=s,a=0,o=e.map(d=>{let u=a;return a+=d.frames,{start:u,end:a,tolerance:d.tolerance}}),c=Math.min(192,n-i),l=Math.min(a,Math.floor(c*on/(on+1))),h=Math.min(l*2+8,Math.floor(192*il/(12*t)),Math.floor(18e6/(a*r.affected.size)));return l=Math.min(l,h),ft(l>0,"Not enough memory for shared compression. Select fewer clips or use separate GLBs."),{frames:a,samples:a,modes:l,sketch:h,ranges:o,cached:t*a*12<=48*il,compressed:!0,closed:!1,affected:r.affected,originalCounts:r.previous,coverage:r.coverage}}function Ug(s){let e=new Map;for(let r of s.flexible)e.has(r.maskKey)||e.set(r.maskKey,[]),e.get(r.maskKey).push(r);let t=s.plans.filter(r=>r.exact).map(r=>[[r],r]),n=s.limit-s.exact,i=e.size;for(let r of e.values()){let a=Math.floor(n/i--);ft(a>=2,"Raise the shape cap to keep different animation masks independent."),t.push([r,Ng({...s,flexible:r,limit:a,exact:0})]),n-=a}return t}function Fg(s,e){let t=new Set(["RESET"]);for(let[n,i]of s.animations.entries()){let r=(i.name||"").replace(/[\\/:,[\]\x00-\x1f]/g,"_").trim();i.name=is(r||"Animation_"+(n+1),t)}for(let n of e)n.animation.name=is(s.animations[n.plan.idx].name+"_Baked",t)}async function Fd(s,e,t,n){let{signal:i,onProgress:r=()=>{},returnTime:a=0}=n,{plans:o,flexible:c,geometry:l,limit:h}=e,d=new rn(s.source),u=d.doc,p=t?Ug(e):o.map(M=>[[M],M]),f=new Map,g=new Map(l.previous),b=0;for(let[M,T]of p){ss(i);let R=T.ranges?"Shared shapes":M[0].sourceName,k=(P,B)=>r(.92*(b+P*M.length)/o.length,R+" \xB7 "+B);k(0,"Preparing");let I=await $c(s,d,M,T,{signal:i,onProgress:k,returnTime:a,verifyClothing:n.verifyClothing});for(let P of I)f.set(P.plan.idx,P);for(let[P,B]of I[0].tracks){let F=B.width-B.old;if(ft(g.get(P)===B.offset,"Unexpected mesh target order. Use separate GLBs."),B.offset-B.old+F>h){if(!t)return null;throw Error("The shared shapes exceed the available target budget.")}g.set(P,B.offset+F)}b+=I.length}let m=o.map(M=>f.get(M.idx));Fg(u,m);let y=null;for(let M of m)for(let T of M.plan.meshStats){let R=T.error??0;ft(Number.isFinite(R),"Unable to measure the compression error on "+T.name+"."),(!y||R>y.error)&&(y={name:M.animation.name,mesh:T.name,error:R})}ft(y.error<=e.error/100,y.name+" \xB7 "+y.mesh+" reached "+(y.error*100).toFixed(2)+"% RMS, over the "+e.error+"% limit. Raise the shape cap, use High detail or export separate GLBs.");let v=[...l.nodes.values()].map(M=>({...M,added:g.get(M.id)-M.old})),x=new Map(v.map(M=>[M.id,{old:M.old,width:g.get(M.id)}]));r(.93,"Preserving the source animations"),await Zc(s,d,x),ss(i);for(let[M,T]of m.entries()){let{plan:R,input:k,animation:I,tracks:P,row:B}=T;for(let[F,X]of P){let{old:q,width:G,offset:K,values:D}=X,j=g.get(F),U=new Float32Array(j*R.samples);for(let W=0;W<R.samples;++W){let C=(B+(R.closed&&W===R.frames?0:W))*G;q&&U.set(D.subarray(C,C+q),W*j),U.set(D.subarray(C+q,C+G),W*j+K)}let H=R.expressions.get(F);if(H){let W=await Ud(s,H,q,T.times,U,j);cn(I,F,"weights",d.floats(W.times),d.floats(W.values)),I.samplers.at(-1).interpolation=W.interpolation}else cn(I,F,"weights",k,d.floats(U))}r(.94+.05*(M+1)/m.length,"Writing "+I.name),await new Promise(F=>setTimeout(F,0)),ss(i)}u.animations=[...m.map(M=>M.animation),...u.animations];let _=d.finish();ft(_.size<=384*il,"The combined file exceeds 384 MiB. Export separate GLBs.");let S=m.map(({plan:M,animation:T,tracks:R})=>({...M.sweep&&{sweep:M.sweep},...M.fabric&&{fabric:M.fabric},index:M.idx,name:T.name,samples:M.samples,closed:M.closed,fps:M.fps,duration:M.duration,shared:t&&!M.exact,meshes:M.meshStats.map(k=>({...k,offset:R.get(k.id).offset}))})),E=v.reduce((M,T)=>M+T.vertices*T.added*24,0),A=v.reduce((M,T)=>M+T.added,0),w=await La(s,_,u,m,v,n);return{blob:_,filename:sl(s.fileName),clips:S,meshStats:v,worst:y,shared:t,expanded:E,fit:w,originalClips:e.originalClips,tracks:(e.old+A)*u.animations.length}}async function Dd(s,e,t={}){ss(t.signal);let n=s.regions,i=s.motion,r=t.returnTime??0,a=tl(n);try{s.regions=a,a.compile();let o=rl(s,e,t),c=null;return o.fit||(c=await Fd(s,o,!1,t)),c||(ss(t.signal),t.onProgress?.(0,"Fitting the selected clips into one shape budget"),c=await Fd(s,o,!0,t)),ss(t.signal),t.onProgress?.(1,"Ready"),c}finally{s.regions=n,s.motion!==i&&s.changeMotion(i),s.poseAt(r),n.compile(),s.e.ch_reset(),++s.shapeVersion}}var In=s=>document.getElementById(s),al=s=>s>1e6?(s/1e6).toFixed(2)+" MB":(s/1e3).toFixed(1)+" kB",rs=s=>s===null?"out of range":s.toFixed(2)+" mm";function as(){In("fitReport").hidden=!0,In("fitResults").replaceChildren(),In("fitResults").dataset.count="0",In("fitResults").dataset.warnings="0"}function fr(s){if(!s)return;let e=In("fitResults"),t=(r,a="p",o=!1)=>{let c=document.createElement(a);c.textContent=r,c.classList.toggle("warning",o),e.append(c)},n=Number(e.dataset.warnings||0);s.warning&&(t(s.warning,"strong",!0),++n);for(let r of s.clips)if(t(r.name+(r.muted?" \xB7 Clothing muted, check skipped":" \xB7 "+r.keys+" keys + "+r.midpoints+" midpoints"),"strong"),!r.muted){if(r.fabric){let a=r.fabric,o=!!(a.keys||a.midpoints);t("Fabric below "+a.gap+" mm at "+a.keys+" keys and "+a.midpoints+" midpoints \xB7 "+a.self+" poses within a part \xB7 "+a.between+" between garments"+(a.minimum===null?"":" \xB7 Smallest gap "+rs(a.minimum)+" at "+a.at.toFixed(3)+" s"),"p",o),o&&++n}(r.invalid||r.inside)&&t(r.inside+" poses with detected intersections \xB7 "+r.invalid+" checks skipped","p",!0),(r.inside||r.invalid||r.parts.some(a=>a.below))&&++n;for(let a of r.parts)t(a.name+" \xB7 Minimum gap at keys "+rs(a.keys)+" \xB7 Between "+rs(a.midpoints)+" \xB7 Target "+rs(a.target)+(a.inside?" \xB7 "+a.inside+" poses inside":"")+(a.below?" \xB7 "+a.below+" poses below target, up to "+rs(a.loss)+" short at "+a.worstTime.toFixed(3)+" s":"")+(a.exportLoss!==null?" \xB7 Largest drop in minimum gap from simulation "+rs(a.exportLoss)+(a.exportLoss>=.005?" at "+a.exportTime.toFixed(3)+" s":""):"")+(a.pinned?" \xB7 Up to "+a.pinned+" locked below target":""),"p",!!a.below)}t("GLB "+al(s.bytes)+" \xB7 New shape data by mesh","strong");for(let r of s.meshes)t(r.name+" \xB7 "+r.added+" shapes \xB7 "+al(r.bytes)+" stored \xB7 "+al(r.expanded)+" expanded");t("Local samples can miss fast crossings and folds. Inspect the motion before delivery.");let i=1+Number(e.dataset.count||0);e.dataset.count=String(i),e.dataset.warnings=String(n),In("fitSummary").textContent="Clothing checks \xB7 "+i+" GLB"+(i===1?"":"s")+(n?" \xB7 Review gaps or skipped checks":""),In("fitReport").hidden=!1,In("fitReport").open=!!n}var $=s=>document.getElementById(s),hi=s=>(s/1e6).toFixed(1)+" MB",Dg={auto:"Auto",compressed:"Compressed",high:"High detail",exact:"Exact"};function Fe(s,e,t=""){let n=document.createElement(s);return n.className=e,n.textContent=t,n}function za(s,e){let t=document.createElement("a");t.download=e,t.href=URL.createObjectURL(s),t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),15e3)}function Od(s,e){let t=$("batchPanel"),n=$("bakeDialog"),i=$("batchList"),r=$("batchRate"),a=$("batchQuality"),o=$("batchStart"),c=$("batchStatus"),l=$("batchProgress"),h=$("batchClose"),d=$("batchRetry"),u=$("batchResume"),p=$("batchZip"),f=$("combinedCap"),g=$("combinedError"),b=$("combinedSave"),m=!1,y=null,v=li.cap,x=()=>({cap:v,error:+g.value}),_=()=>E.filter(z=>z.pick.checked),S=z=>JSON.stringify([x(),z.map(O=>[O.index,O.recipe])]),E=[],A,w,M,T,R=!1,k=new Map,I=new Map,P=new Map,B=()=>[...k.values()].filter(z=>z.blob),F=()=>!!(w||M),X=(globalThis.navigator?.deviceMemory||8)<=4?134217728/2:134217728;s.resetBakePrefs=()=>{I.clear(),P.clear(),r.value="30",a.value="auto",m=!1,v=li.cap,f.value=String(v),g.value=String(li.error)},s.releaseBakes=()=>{k.clear(),y=null,$("combinedResult").hidden=!0,$("combinedNames").replaceChildren(),s.resetBakePrefs(),E=[],A=null,R=!1,i.replaceChildren()};for(let z of $("bakeRate").options)r.add(z.cloneNode(!0));r.value="30";let q=z=>{for(let[O,Q]of Object.entries(Dg))z.add(new Option(Q,O))};q(a),s.batchPrefs={read(){return{batchTab:R,batch:{fps:+r.value,quality:a.value,...(m||v!==li.cap||+g.value!==li.error)&&{combined:{selected:m,...x()}},rows:I.size?s.rig.clips.map((z,O)=>({...I.get(O)})):[]}}},restore(z){if(s.resetBakePrefs(),R=!!z?.batchTab,!!z){if(z.batch.combined){let O=z.batch.combined;m=O.selected&&R,v=O.cap,f.value=String(v),g.value=String(O.error)}r.value=String(z.batch.fps),a.value=z.batch.quality,z.batch.rows.forEach((O,Q)=>I.set(Q,{...O}))}}};function G(z){let O=k.get(z.index);if(z.result.replaceChildren(),z.result.hidden=m||!O,!O)return;let Q=O.job,oe=[O.receipt?O.name:Q.filename,Q.options.fps+" fps",Q.compressed?"Compressed":"Exact",Q.closed?"Loop":"Once",O.shapes+" shapes",hi(O.size)];O.fabric&&oe.push("Fabric ticks \xB7 "+O.fabric.self+" self, "+O.fabric.between+" between, "+O.fabric.blocked+" blocked, "+O.fabric.capped+" limited, "+O.fabric.dragged+" with friction"+(O.fabric.faces<O.fabric.original?" \xB7 "+O.fabric.detail+" proxy":"")),O.sweep&&oe.push(O.sweep.crossings+" swept crossings, "+O.sweep.capped+" limited"),O.rms!=null&&oe.push((O.rms*100).toFixed(2)+"% RMS");let ne=Fe("span","",oe.join(" \xB7 "));if(z.result.append(ne),O.blob){let Be=Fe("button","secondary",O.saved?"Save again":"Save GLB");Be.type="button",Be.setAttribute("aria-label","Save GLB "+Q.filename),Be.onclick=()=>{za(O.blob,Q.filename),O.saved=!0,Be.textContent="Save again",K()},z.result.append(Be)}else z.result.append(Fe("strong","",O.receipt?"Sent":"Released"))}function K(){let z=B(),O=z.reduce((Z,oe)=>Z+oe.size,0),Q=Xa(z);$("batchSaves").hidden=m||z.length===0,p.hidden=z.length<2||!Q,p.disabled=!!M||!!w&&!T,p.textContent=M?"Packing\u2026":"Download ZIP ("+z.length+")",$("batchSize").textContent=hi(O)+(Q?" \xB7 All available GLBs":" \xB7 Save each GLB separately"),u.hidden=!T,u.disabled=!!M||z.some(Z=>!Z.saved)}function D(z){let O=_(),Q=O.map(ne=>ne.job),Z=$("batchEstimate");$("combinedBudget").hidden=!0,o.textContent="Export one GLB ("+O.length+")",o.disabled=!0;let oe=y&&!z&&y.key===S(Q);if(y&&($("combinedResult").dataset.old=String(!oe),$("combinedSize").textContent=(oe?"Exported":"Previous export")+" \xB7 "+y.filename+" \xB7 "+hi(y.blob.size)),!O.length){Z.textContent="Select the source animations to bake.";return}try{if(z)throw Error("Fix or uncheck the blocked clips. This file needs every selected clip.");if(!f.validity.valid||!f.value)throw Error("Choose 1\u2013512 new shapes per mesh.");let ne=rl(s.rig,Q,x(),A.geometry),Be=ne.limit<v?" Memory limits the cap to "+ne.limit+".":"";Z.textContent=ne.samples.toLocaleString()+" samples \xB7 "+ne.originalClips+" original + "+O.length+" baked \xB7 "+(ne.fit?"Shared compression needed.":ne.separate>ne.limit?"Shared compression if needed.":"Separate shape ranges.")+Be,$("combinedTotals").textContent="Estimate \xB7 up to +"+ne.ceiling+" shapes/mesh \xB7 "+hi(ne.expanded)+" expanded \xB7 "+ne.tracks.toLocaleString()+" shape tracks",$("combinedMeshes").replaceChildren(...ne.meshStats.map(ze=>Fe("div","",ze.name+" \xB7 "+ze.old+" existing + up to "+ze.added+" physics \xB7 "+hi(ze.added*ze.vertices*24)))),$("combinedBudget").hidden=!1,o.disabled=!1}catch(ne){Z.dataset.error="true",Z.textContent=ne.message+" Use Batch for individual files."}}function j(){if(t.hidden||!A||F())return;let z=s.rig,O=z.blenderLink,Q=0,Z=0,oe=0,ne=0,Be=0,ze=0;$("batchEstimate").dataset.error="false",$("combinedResult").hidden=!m||!y,$("batchIntro").textContent=m?"Download "+sl(z.fileName)+" with one rig, all source clips and a _Baked version of each checked clip. Play the baked clips in Godot\u2019s AnimationPlayer.":e()?O?.canApply&&!O.detached?"Each clip goes to the Blender sidebar. Review the targets there before choosing Apply Selected.":"Each clip goes to the Blender sidebar. Choose a result there to import as a new copy.":"Bake one GLB per clip. Save each result or download a ZIP of all available files up to 128 MiB.";for(let xe of E){let{clip:Me,pick:et,mode:cs,loop:ls,index:kt,detail:Pt,state:yt,error:br}=xe,yr=cs.value||a.value;I.set(kt,{checked:et.checked,mode:cs.value,loop:ls.checked});let kn=z.regions.bakeRecords.find(ui=>ui.id===Me.id),He=[Me.duration.toFixed(2)+" s"];Me.overridden&&He.push("Override"),Me.clothing&&He.push(Me.clothing),!Me.activeRegions&&!Me.clothing&&He.push("No active regions"),xe.job=null;let Pn="";try{xe.job=Oa(z,A,Me,Number(r.value),yr,ls.checked);let ui=xe.job;He.push(ui.samples+" samples",ui.compressed?"Compressed":"Exact"),Me.keys&&He.push(Me.keys+" blend keys")}catch(ui){Pn=ui.message}Me.mismatch&&He.push("Once"),Me.unassigned&&He.push("Unassigned older blend keys"),!m&&e()&&Me.dest&&(Me.dest.kind==="AMBIGUOUS"?He.push("Import copy only"):Me.dest.kind==="ACTION"&&He.push("Slot "+Me.dest.slot),Me.dest.replacing&&He.push("Existing bake")),!m&&e()&&O?.staged?.includes(kt)&&He.push("Pending in Blender"),xe.current=Ld(Me,xe.job,kn,k.get(kt),O);let iu=xe.job&&y?.recipes.get(kt)===xe.job.recipe;if(m&&(xe.current=iu?"Exported":"Ready"),xe.result.hidden=m||!k.has(kt),yt.textContent=Pn?"Blocked":!m&&xe.failure?"Failed":xe.current,yt.dataset.kind=Pn||!m&&xe.failure?"blocked":["Current","Exported"].includes(xe.current)?"ok":"",yt.title=xe.current==="Needs review"?"The source or previous output could not be verified. Check this clip before baking.":"",Pt.textContent=He.join(" \xB7 "),br.textContent=Pn||!m&&xe.failure||"",xe.retry.hidden=m||!xe.failure||!xe.job,xe.failure&&xe.job&&Be++,!!et.checked){if(Q++,Pn){Z++;continue}e()&&O?.staged?.includes(kt)&&ze++,oe+=xe.job.samples,ne+=xe.job.expanded}}$("batchCount").textContent=Q+" of "+E.length+" selected";let at=Q-Z;$("batchEstimate").textContent=(at?at+" ready \xB7 "+oe.toLocaleString()+" samples \xB7 Up to "+hi(ne)+" expanded shapes on import.":"Select at least one ready clip.")+(Z?" Skipping "+Z+" blocked.":"")+(ze?" Sending replaces "+ze+" pending result(s).":""),o.disabled=!at,o.textContent="Bake selected ("+at+")",d.hidden=m||!Be,d.textContent="Retry failed ("+Be+")",m&&D(Z),K()}function U(){c.textContent="",c.dataset.error="false",l.hidden=!0,j()}function H(){let z=s.rig;A=Ba(z,$("enableRig").checked);let O=A.clips.filter(Q=>Q.previous);!I.size&&O.length&&(r.value=String(O[0].previous.fps),a.value=O[0].previous.quality),E=A.clips.map(Q=>{let Z=Q.index,oe=I.get(Z),ne=Q.previous,Be=Fe("div","batchRow"),ze=Fe("label","batchSource"),at=Fe("input","batchPick");at.type="checkbox",at.checked=oe?.checked??!0;let xe=Fe("span","batchTitle"),Me=Fe("strong","",Z+1+" \xB7 "+Q.label);Me.title=Q.label;let et=Fe("span","batchDetail");xe.append(Me,et),ze.append(at,xe);let cs=Fe("div","batchOptions"),ls=Fe("span","batchState"),kt=Fe("label","batchLoop"),Pt=Fe("input","");Pt.type="checkbox",Pt.disabled=!!Q.mismatch,Pt.checked=!Pt.disabled&&(oe?.loop??ne?.loop??!0),Pt.setAttribute("aria-label","Loop "+Me.textContent),kt.title=Q.mismatch?"Loop unavailable \xB7 "+Q.mismatch:"Seamless loop",kt.append(Pt,"Loop");let yt=Fe("select","batchMode");yt.setAttribute("aria-label","Quality for "+Me.textContent),yt.add(new Option("Default","")),q(yt),yt.value=oe?.mode??(ne&&ne.quality!==a.value?ne.quality:"");for(let Pn of[at,Pt,yt])Pn.onchange=U;let br=Fe("div","batchResult"),yr=Fe("div","batchError"),kn=Fe("button","secondary","Retry");kn.type="button",kn.hidden=!0,cs.append(ls,kt,yt),Be.append(ze,cs,yr,kn,br);let He={index:Z,el:Be,clip:Q,pick:at,mode:yt,loop:Pt,result:br,detail:et,error:yr,state:ls,retry:kn,failure:P.get(Z)};return kn.onclick=()=>ee([He]),G(He),He}),i.replaceChildren(...E.map(Q=>Q.el))}function W(z,O=!1){F()||(R=z,m=z&&O,c.textContent="",c.dataset.error="false",$("bakeDestination").hidden=m||!s.rig.blenderLink,$("combinedOptions").hidden=!m,$("combinedBudget").hidden=!0,$("batchChanged").hidden=m,n.classList.toggle("combinedOpen",m),n.classList.toggle("batchOpen",z),$("singleTab").setAttribute("aria-pressed",String(!z)),$("batchTab").setAttribute("aria-pressed",String(z&&!m)),$("combinedTab").setAttribute("aria-pressed",String(m)),$("singleBake").hidden=n.querySelector(".bakeSummary").hidden=z,t.hidden=!z,z&&!A&&H(),j())}function C(){let z=F();$("verifyClothing").disabled=z,$("combinedTab").disabled=b.disabled=f.disabled=g.disabled=z;for(let O of["bakeToFile","bakeToBlender","singleTab","batchTab","batchAll","batchNone","batchChanged"])$(O).disabled=z;for(let O of E)O.pick.disabled=O.mode.disabled=O.retry.disabled=z,O.loop.disabled=z||!!O.clip.mismatch;r.disabled=a.disabled=z,d.disabled=z,o.hidden=z,h.textContent=z?"Stop":"Close",l.hidden=!z,s.baking=z,K()}function V(){return F()?M?(M.abort(),!0):(w?.abort(),c.textContent=m?"Cancelling the combined file\u2026":"Stopping\u2026 Completed results stay available.",T?.(),!0):!1}async function Y(z){let Q=B().reduce((Z,oe)=>Z+oe.size,0);!Q||Q+s.rig.source.byteLength<=X||(await new Promise(Z=>{T=Z,c.textContent="Paused before \u201C"+z.label+"\u201D to free memory. Save every available GLB, then choose Saved \xB7 Continue to release these files.",K()}),T=null,K())}u.onclick=()=>{if(!(!T||u.disabled)){for(let z of B())z.blob=null,G(E[z.job.index]);T()}};async function ee(z){if(F())return;j();let O=z.filter(Z=>Z.job).map(Z=>Z.job);if(!O.length)return;let Q=e();w=new AbortController;for(let Z of O){let oe=E[Z.index];oe.failure=null,P.delete(Z.index),oe.state.dataset.kind=oe.error.textContent="",oe.state.textContent="Queued",oe.retry.hidden=!0}l.value=0,c.textContent="Preparing "+O.length+" clips\u2026",as(),C();try{let Z=await Nd(s.rig,O,{verifyClothing:$("verifyClothing").checked,send:Q,signal:w.signal,returnTime:s.time,before:Y,event({job:oe,number:ne,type:Be,result:ze,value:at,stage:xe,message:Me}){let et=E[oe.index];if(Be==="progress"){et.state.textContent=Math.round(at*100)+"%",l.value=(ne+at)/O.length,c.textContent=ne+1+" / "+O.length+" \xB7 "+oe.label+" \xB7 "+xe+" \xB7 "+et.state.textContent;return}ze&&(fr(ze.fit),k.set(et.index,ze),G(et),K()),et.state.textContent=Be==="done"?"Complete":"Failed",et.state.dataset.kind=Be==="done"?"ok":"blocked",Me&&(et.error.textContent=et.failure=Me,P.set(oe.index,Me),s.lastError=ze?.failed?"SEND":"BAKE")}});c.textContent=Z.done+" completed \xB7 "+Z.failed+" failed \xB7 "+Z.stopped+" stopped."+(Z.done&&Q?" Review returned clips in Blender.":"")+(B().length?" Save your GLBs before changing characters or closing the page.":"")}catch(Z){c.textContent=Z.message||"Batch stopped. Save the completed GLBs."}finally{w=null,T=null,C(),s.view.pickKey=null,s.view.dirty=!0,j()}}function te(z){let{clips:O,meshStats:Q,expanded:Z,worst:oe}=z;$("combinedStats").textContent=O.length+" baked \xB7 "+z.originalClips+" original \xB7 "+(z.shared?"Shared compression":"Separate ranges")+" \xB7 "+hi(Z)+" expanded \xB7 "+z.tracks.toLocaleString()+" shape tracks \xB7 "+(oe.error?"Largest RMS error "+(100*oe.error).toFixed(2)+"% on "+oe.name+" / "+oe.mesh:"No compression error"),$("combinedNames").replaceChildren(...O.map(ne=>Fe("div","",ne.name+" \xB7 "+ne.fps+" fps \xB7 "+ne.samples+" samples \xB7 "+(ne.closed?"Loop":"Once")+(ne.fabric?" \xB7 Fabric ticks \xB7 "+ne.fabric.self+" self, "+ne.fabric.between+" between, "+ne.fabric.blocked+" blocked, "+ne.fabric.capped+" limited, "+ne.fabric.dragged+" with friction"+(ne.fabric.faces<ne.fabric.original?" \xB7 "+ne.fabric.detail+" proxy":""):"")+(ne.sweep?" \xB7 "+ne.sweep.crossings+" swept crossings, "+ne.sweep.capped+" limited":""))),...Q.map(ne=>Fe("div","",ne.name+" \xB7 "+ne.old+" existing + "+ne.added+" physics")))}async function ye(){if(F()||(j(),o.disabled))return;let z=_().map(O=>O.job);w=new AbortController,C(),l.value=0,c.dataset.error="false",c.textContent="Preparing the selected clips\u2026",as();try{let O=await Dd(s.rig,z,{verifyClothing:$("verifyClothing").checked,...x(),signal:w.signal,returnTime:s.time,onProgress(Q,Z){l.value=Q,c.textContent=Z+" \xB7 "+Math.round(Q*100)+"%"}});y={...O,key:S(z),recipes:new Map(z.map(Q=>[Q.index,Q.recipe]))},te(y),fr(O.fit),za(O.blob,O.filename),c.textContent="Download requested. In Godot, play "+O.clips[0].name+" in AnimationPlayer."}catch(O){let Q=O.name==="AbortError";c.dataset.error=String(!Q),Q||(s.lastError="BAKE"),c.textContent=Q?"Export cancelled. No partial file was saved.":O.message+" Choose Batch to export separate files."}finally{w=null,C(),s.view.pickKey=null,s.view.dirty=!0,j()}}b.onclick=()=>{y&&za(y.blob,y.filename)},f.oninput=()=>{f.validity.valid&&f.value&&(v=+f.value),U()},f.onchange=()=>{f.value=String(v),U()},g.onchange=U,p.onclick=async()=>{if(p.disabled||M)return;let z=B(),O=l.value,Q=c.textContent;M=new AbortController,C(),c.textContent="Packing GLBs\u2026";try{let Z=await bl(z,M.signal,oe=>{l.value=oe});za(Z,el(s.rig.fileName));for(let oe of z)oe.saved=!0;c.textContent=Q}catch(Z){c.textContent=T?Q:Z.name==="AbortError"?"ZIP cancelled. GLBs are still available.":"Could not create the ZIP. Save each GLB separately."}finally{l.value=O,M=null,C(),j()}},$("singleTab").onclick=()=>W(!1),$("batchTab").onclick=()=>W(!0),$("combinedTab").onclick=()=>W(!0,!0);for(let z of["batchAll","batchNone","batchChanged"])$(z).onclick=()=>{for(let O of E)O.pick.checked=z==="batchAll"||z==="batchChanged"&&O.current!=="Current";U()};return r.onchange=a.onchange=U,o.onclick=()=>m?ye():ee(_()),d.onclick=()=>ee(E.filter(z=>z.failure)),h.onclick=()=>{V()||n.close()},{refresh:j,stop:V,open(){let z=s.rig.clips.length;$("bakeTabs").hidden=!z,$("batchTab").textContent="Batch ("+z+")",c.textContent="",W(R&&!!z,m)},close(){A=null,E=[],i.replaceChildren()}}}var se=s=>document.getElementById(s);function Vd(s,e){let t=s.clips.length>1?"-"+e.replace(/[^a-zA-Z0-9._-]+/g,"-").slice(0,80):"-Baked";return s.fileName.replace(/\.glb$/i,"")+t+".glb"}function zd(s,e,t,n=t.outputName){if(!e)return Vd(s,n)+" \xB7 Use Save project to keep the character and paint editable.";let i=s.blenderLink,r=i.staged?.includes(t.idx<0?n:t.idx)?" Sending again replaces the pending result for this clip.":"";if(!i.canApply||i.detached)return(i.detached?"Scene changed. Resend the character or use ":"")+"Import as New Copy \xB7 "+n+"."+r;let a=i.target?.clips[t.idx];if(a?.kind==="AMBIGUOUS")return"Multiple slots match. Use Import as New Copy or resend with Timeline."+r;let o=a?.kind==="ACTION"?"Action "+a.label+" \xB7 Slot "+a.slot:a?.label||t.sourceName,c=a?.replacing||t.idx<0&&i.target?.tests?.includes(t.sourceName);return[i.target?.rig,o].filter(Boolean).join(" \xB7 ")+(c?" \xB7 Existing bake at launch. Apply replaces it.":" \xB7 Confirm the target in Blender before applying.")+r}function Gd(s,e){let t=e!==void 0,n=s.meshStats,i=se("bakeMeshes"),r=n.reduce((o,c)=>o+c.vertices*c.added*24,0)/1e6,a=n.reduce((o,c)=>o+c.added,0);se("bakeChecks").hidden=!1,se("bakeTotals").textContent=(t?"Exported":"Estimate")+" \xB7 "+n.length+(n.length===1?" mesh \xB7 ":" meshes \xB7 ")+(t?"+":"up to +")+a+(a===1?" shape \xB7 ":" shapes \xB7 ")+(t?(e/1e6).toFixed(2)+" MB GLB":Math.ceil(r)+" MB expanded"),se("shapeHeader").textContent=t?"Added":"Max added",i.replaceChildren();for(let o of n){let c=i.insertRow(),l=o.error==null?"\u2014":o.error<1e-4?"<0.01%":(o.error*100).toFixed(2)+"%";for(let h of[o.name,o.old,o.added,l])c.insertCell().textContent=h}if(se("bakeFootnote").textContent=s.fps+" fps \xB7 "+s.samples+" samples \xB7 "+Math.ceil(r)+" MB estimated for new shape positions and normals on import. "+(s.compressed?"RMS estimates motion error after compression.":"Exact samples use no compression."),t){let o=s.sweep?[s.sweep]:[];if(o.length){let c=l=>o.reduce((h,d)=>h+d[l],0);se("bakeFootnote").textContent+=" Swept collisions found "+c("crossings")+" vertex crossings over "+c("ticks")+" solver ticks. "+c("capped")+" at the push limit. Check fast motion at the export frame rate."}}if(t&&s.fabric){let o=s.fabric;o.faces<o.original&&(se("bakeFootnote").textContent+=" Approximate fabric contacts used "+o.faces+" of "+o.original+" triangles."),o.dragged&&(se("bakeFootnote").textContent+=" Fabric friction acted on "+o.dragged+" ticks."),se("bakeFootnote").textContent+=" Fabric contact in "+o.self+" solver ticks within parts and "+o.between+" between garments. Peak push "+o.peak.toFixed(1)+" mm. "+o.blocked+" ticks blocked, "+o.capped+" at the limit."}if(t&&s.contact){let o=s.contact;o.gripped&&(se("bakeFootnote").textContent+=" Skin friction acted on "+o.gripped+" samples."),se("bakeFootnote").textContent+=" Clothing moved in "+o.active+" samples. Peak push "+o.peak.toFixed(1)+" mm. "+o.limited+" samples hit the cap, "+o.invalid+" had skipped checks. Inspect the exported fit."}}function Hd(s){let e=se("bakeDialog"),t=se("bakeMotion"),n=se("bakeRate"),i=se("bakeCompression"),r=se("bakeModeHint"),a=se("bakeLoop"),o=se("bakeStart"),c=se("bakeCancel"),l=se("bakeInfo"),h=se("bakeProgress"),d=se("bakeMessage"),u=se("bakeDownload"),p=se("bakeDestination"),f=se("bakeToBlender"),g=se("bakeToFile"),b=!1,m=!1,y=Od(s,()=>b),v=null,x,_;s.projectBake={read(){return{single:e.open?M():v,verifyClothing:se("verifyClothing").checked,...s.batchPrefs.read()}},restore(I){v=I?.single||null,se("verifyClothing").checked=!!I?.verifyClothing,x=s.rig.motion,s.batchPrefs.restore(I)}};function S(I){b=I,f.setAttribute("aria-pressed",String(b)),g.setAttribute("aria-pressed",String(!b)),se("bakeAction").textContent=b?"Bake for Blender":"Bake & export",e.querySelector(".bakeSummary").textContent=b?s.rig?.blenderLink?.canApply?"Send a single clip to Blender. Choose Batch to bake multiple actions and apply them together.":"Send the GLB to Blender to import as a new copy. You can also download it here.":"Export a new GLB with animated blend shapes. The rig and original clips stay in the file."}f.onclick=()=>{b||(S(!0),k(),y.refresh())},g.onclick=()=>{b&&(S(!1),k(),y.refresh())};let E=null,A=!1,w=null,M=()=>({motion:t.value,fps:Number(n.value),loop:a.checked,compression:i.value}),T=()=>{if(w){let I=w;setTimeout(()=>URL.revokeObjectURL(I),3e4)}w=null,u.hidden=!0,u.removeAttribute("href"),c.textContent="Cancel",o.hidden=!1,h.hidden=!0},R=I=>{d.classList.add("error"),d.textContent=I,o.disabled=!0};function k(I=!1){T();let P=s.rig,B=P.clips[Number(t.value.split("-")[1])],{matchedEnds:F}=dr(P,t.value),X=B&&hr(B),q=F&&(t.value==="sway"||B?.duration&&!X);a.disabled=!q,(I||!q)&&(a.checked=!!q),se("bakeLoopHint").textContent=q?"Warm up the simulation and match the first and last shapes.":F?B?"The first and last poses differ. Match the end keys on "+(X||"the pose")+" to loop.":"This motion plays once from rest.":"The blend ends at a different value. Match the start and end to allow looping.",d.classList.remove("error"),o.disabled=!1,l.textContent=r.textContent=se("bakeTarget").textContent="",se("bakeChecks").hidden=!0;try{if(!se("enableRig").checked)throw Error("Turn on All physics in the Regions panel before baking.");let G=ci(P,M());se("bakeTarget").textContent=zd(P,b,G),Gd(G);let K=G.regionCount,D=i.value==="auto";r.textContent=G.compressed?(D?"Auto chose compression. ":"")+"Keep "+G.fps+" fps with up to "+G.shapes+" reusable shapes per mesh. "+(i.value==="high"?"High detail uses more memory.":"High detail can capture more complex motion."):(D?"Auto chose exact baking. ":"")+G.shapes+" new shapes per mesh, one per unique sample.",l.textContent=[G.duration.toFixed(2)+" s",G.samples+" samples",...K||!P.regions.surface?[K+" region"+(K===1?"":"s")]:[],...G.garmentMuted?["Clothing muted"]:G.garmentCount?[G.garmentCount+" fabric part"+(G.garmentCount===1?"":"s"),G.garmentOverride?"Clothing override":"Shared clothing"]:[],...P.regions.profiles.entries.size?[P.regions.profiles.forId(Ie(P,t.value)?.id)?"Animation override":"Character defaults"]:[],G.blendTrack?G.blendTrack.keys.length+" blend key"+(G.blendTrack.keys.length===1?"":"s")+" ("+G.blendTrack.interpolation+")":"Static settings"].join(" \xB7 ");let j=G.expanded*G.shapes*24/1e6;d.textContent=j>110?"Large bake. Expanded shapes may use about "+Math.ceil(j)+" MB on import. "+(G.compressed?"Fewer affected meshes use less memory.":"Try Compressed."):G.kick?"Nudge starts on "+s.regions.current.name+". All enabled regions are simulated.":"Bakes at normal speed and full mesh detail. Live mouse drags are excluded."}catch(G){R(G.message)}}se("bakeGlb").onclick=()=>{if(!s.rig||s.baking)return;s.clothing.stop(),se("fitChecks").hidden=!s.regions.surfaceStats,as(),s.presets.finishBlend(),s.view.finish(),A=s.playing,s.setPlaying(!1);let I=s.rig;t.replaceChildren();let P=new Map([...se("rigMotion").options].map(F=>[F.value,F.text]));I.clips.forEach((F,X)=>t.add(new Option(P.get("clip-"+X)||F.name||"Animation "+(X+1),"clip-"+X))),t.add(new Option("Test sway","sway")),t.add(new Option("Settle from rest","rest")),t.add(new Option("Nudge from rest","nudge")),_=I;let B=v&&x===I.motion;t.value=B?v.motion:I.motion==="rest"&&I.clips.length?"clip-0":I.motion,se("bakeFile").textContent=I.fileName,n.value=String(v?.fps||30),i.value=v?.compression||"auto",p.hidden=!I.blenderLink,S(!!I.blenderLink?.online),k(!0),B&&!a.disabled&&(a.checked=v.loop,k()),y.open(),e.showModal()},t.onchange=()=>k(!0),a.onchange=i.onchange=n.onchange=()=>k(),e.oncancel=I=>{if(y.stop())return I.preventDefault();E&&(I.preventDefault(),m||E.abort())},c.onclick=()=>{E?E.abort():e.close()},e.onclose=()=>{s.rig===_&&(v=M(),x=s.rig.motion,y.close(),T(),s.playback.resume(),s.setPlaying(A),s.projects?.edited())},o.onclick=async()=>{if(E||o.disabled)return;E=new AbortController,se("combinedTab").disabled=se("batchTab").disabled=se("singleTab").disabled=!0,s.baking=!0,o.disabled=t.disabled=i.disabled=n.disabled=f.disabled=g.disabled=!0;let I=a.disabled;a.disabled=!0,c.textContent="Stop",d.textContent="Preparing the character\u2026",as(),se("verifyClothing").disabled=!0,h.value=0,h.hidden=!1;try{let q=function(G){if(!(F.idx<0))try{let K=Ba(s.rig,!0),D=K.clips[F.idx],j=Oa(s.rig,K,D,F.fps,i.value,F.closed);wr(s.regions,{id:j.id,recipe:j.recipe,loop:j.closed,fps:F.fps,quality:i.value,result:G||j.filename})}catch{}};await new Promise(G=>requestAnimationFrame(()=>setTimeout(G,0)));let{blob:P,clipName:B,plan:F}=await Da(s.rig,{...M(),verifyClothing:se("verifyClothing").checked,returnTime:s.time,signal:E.signal,onProgress:(G,K)=>{h.value=G,d.textContent=K+" \xB7 "+Math.round(G*100)+"%"}}),X=Vd(s.rig,B);if(Gd(F,P.size),fr(F.fit),se("bakeTarget").textContent=zd(s.rig,b,F,B),r.textContent="Exact \xB7 "+F.shapes+" new shapes per mesh.",F.compressed){let G=F.error*100;l.textContent=F.samples+" samples at "+F.fps+" fps \xB7 "+F.totalShapes+(F.totalShapes===1?" new shape":" new shapes")+" \xB7 "+(G<.01?"<0.01":G.toFixed(2))+"% RMS error",r.textContent="RMS compares compressed and simulated displacements on the least accurate mesh."+(G>5&&i.value!=="high"?" Try High detail for a closer match.":"")}if(u.download=X,u.href=w=URL.createObjectURL(P),u.hidden=!1,o.hidden=!0,c.textContent="Done",h.hidden=!0,b){u.textContent="Download GLB",d.textContent="Sending bake to Blender\u2026",m=!0,c.disabled=!0;try{await s.rig.blenderLink.sync?.flush();let G=await s.rig.blenderLink.send(P,Number(n.value),F.closed,F.idx),K=s.rig.blenderLink;q(G.id),F.idx>=0&&(K.receipts={...K.receipts,[F.idx]:G.id}),K.staged=[...new Set([...K.staged||[],F.idx<0?B:F.idx])];let D=K.canApply&&!K.detached&&K.target?.clips[F.idx]?.kind!=="AMBIGUOUS"?"Apply to Original or Import as New Copy":"Import as New Copy";d.textContent="\u201C"+B+"\u201D is ready. In Blender, choose SoftLab \u2192 "+D+"."}catch(G){s.lastError="SEND",d.classList.add("error"),d.textContent=G.message+" Download the GLB here to keep this bake."}}else u.textContent="Download again",d.textContent="Ready \xB7 "+(P.size/1e6).toFixed(1)+" MB. Choose \u201C"+B+"\u201D in Blender or Godot.",u.click(),q(/^[a-zA-Z0-9_.-]{1,200}$/.test(X)?X:null)}catch(P){P.name==="AbortError"?(d.textContent="Bake cancelled. Your regions are unchanged.",h.hidden=!0,c.textContent="Close"):(h.hidden=!0,s.lastError="BAKE",R(P.message||"The GLB could not be baked."),c.textContent="Close")}finally{m=!1,se("combinedTab").disabled=se("batchTab").disabled=se("singleTab").disabled=!1,se("verifyClothing").disabled=!1,c.disabled=f.disabled=g.disabled=!1,E=null,s.baking=!1,s.view.pickKey=null,s.view.dirty=!0,a.disabled=I,o.disabled=t.disabled=i.disabled=n.disabled=!1}}}function jd(s,e=!1){let{rig:t,items:n}=s,i=[],r=[],a=[];for(let c of Tn){let{body:l,settings:h}=c,d=Cn.get(l);if(n.some(f=>f.promoTarget===d||f.switchAs===d&&f.count)){r.push(l);continue}let u=ir(t,d);if(u&&(u.count=Oc(t,u.values)),!u?.count){a.push(l);continue}if(n.some(f=>!f.promoTarget&&f.count===u.count&&rt(f.parameters,h)&&f.values.every((g,b)=>g===u.values[b]))){r.push(l);continue}let p=l;Ot(n,p)&&(p=c.name);for(let f=2;Ot(n,p);f++)p=c.name+" ("+f+")";i.push({name:p,target:d,settings:h,...u})}return{added:s.addPainted(i,e),kept:r,missing:a,results:i}}var Ee=s=>document.getElementById(s),hl=s=>s.toLocaleString("en-US"),Wd=(s,e)=>s.slice(0,e).join(", ")+(s.length>e?" +"+(s.length-e):""),ol=s=>(s.estimated?"Estimated":"Bone weights")+" \xB7 "+hl(s.count)+" vertices",cl=s=>Wd(s.bones,6)+"  \xB7  "+Wd(s.meshes,3),ll=s=>s.count>0||s.values.some(e=>e>0);function Xd(s){let e=Ee("autoPaint"),t=Ee("boneDialog"),n=Ee("boneSource"),i=Ee("boneScope"),r=Ee("confirmBonePaint"),a=()=>s.regions.current,o=new WeakMap,c;function l(){let m=a(),y=o.get(m);return(!y||y.revision!==m.paintRevision)&&o.set(m,{revision:m.paintRevision,target:y?.target||m.promoTarget}),o.get(m)}function h(){let m=s.rig;if(!m||!s.regions)return;let y=a(),v=l(),x=m.bones.length>0;e.disabled=Ee("fromBones").disabled=Ee("applyExaggerated").disabled=!x,g();let _=Ee("boneStatus"),S=v.message;x?!S&&y.count&&(S=hl(y.count)+" vertices"):S="No skin weights. Paint by hand.",_.textContent=S||"",_.title=v.detail||"",_.classList.toggle("warning",!!v.warning),Ee("boneResult").hidden=!S,Ee("refinePaint").textContent=y.count?"Refine":"Paint"}function d(m,y="",v=!1){Object.assign(l(),{message:m,detail:y,warning:v}),h()}function u(m,y,v,x){let _=s.rig,S=a(),E=v.startsWith("mesh:")?Number(v.slice(5)):_.soloIndex,A=_.parts[E],w=A?.begin??0,M=A?w+A.v:_.n,T=m.values.subarray(w,M),R=T.some((k,I)=>_.mask[w+I]!==k);R&&(s.commit(_.mask.slice()),_.mask.set(T,w),_.updateWeights()),o.set(S,{target:y,revision:S.paintRevision,automatic:x,solo:_.soloIndex,message:ol(m),detail:cl(m)}),s.display(0),s.refreshCount(),s.notify(R?"Painted "+hl(m.count)+" vertices. Choose Refine to brush or Ctrl+Z to undo.":"Paint already matches these weights.")}function p(m){let y=s.rig,v=a(),x=Cn.get(m);if(!x||!y.bones.length)return;let _=l();if(_.target=x,!e.checked){d("Auto-paint off. Settings applied.");return}if(ll(v)&&(!_.automatic||_.solo!==y.soloIndex)){d("Existing paint kept.","Choose From bones to replace paint, or add an empty region.");return}let S=ir(y,x);if(!S){d("No matching weights. Try From bones.","Only the physics settings changed.",!0);return}u(S,x,"body",!0)}function f(){Object.assign(l(),{automatic:!0,example:!0,solo:-1})}function g(){Ee("promoResult").hidden=!s.regions.lastBatch}Ee("applyExaggerated").onclick=()=>{s.view.finish();let m=s.rig,y;try{y=jd(s.regions,l().example)}catch(w){s.notify(w.message);return}let{added:v,kept:x,missing:_,results:S}=y,E=m.soloIndex>=0,A=_.length?" No match for "+_.join(", ")+".":"";if(!v.length){s.notify(x.length?"Matching promo regions already exist. Edits kept."+A:E?"No matching weights on this mesh. Turn off Solo mesh and try again.":"No matching body weights. Try From bones to select individual bones.");return}v.forEach((w,M)=>{let T=S[M];o.set(w,{target:w.promoTarget,revision:w.paintRevision,message:ol(T),detail:cl(T)})}),Ee("promoStatus").textContent="Painted "+v.length+(v.length===1?" region":" regions")+(E?" on the solo mesh":"")+"."+(x.length?" Kept "+x.length+" existing.":"")+A,s.showRegion(),s.regionTab(!0),s.display(0),s.notify("Select a region to tune its physics, or choose Refine to adjust the paint.")},Ee("undoExaggerated").onclick=()=>{s.view.finish(),s.regions.undoBatch()&&(s.showRegion(),s.display(0),Ee("applyExaggerated").focus({preventScroll:!0}),s.notify("Previous regions restored."))};function b(){let m=s.rig,y=n.value,v=y&&ir(m,y,i.value);c=v?{rig:m,layer:a(),revision:a().paintRevision,result:v,target:y,scope:i.value}:null,r.disabled=!c,Ee("bonePreview").textContent=y?v?ol(v)+" on "+v.meshes.length+(v.meshes.length===1?" mesh":" meshes"):"No matching weights on these meshes. Try another bone or mesh.":"Choose a body part or an individual bone.",Ee("boneMatches").hidden=!v,Ee("boneMatches").textContent=v?cl(v):"";let x=i.value.startsWith("mesh:"),_=ll(a());r.textContent=_?"Replace paint":"Paint region",Ee("bonePrompt").textContent=(_?"Replace paint in \u201C":"Paint \u201C")+a().name+(x?"\u201D on this mesh only.":"\u201D.")+(_&&!x?" This clears the previous selection.":"")+" Physics settings stay the same."}return Ee("fromBones").onclick=()=>{s.view.finish();let m=s.rig;n.replaceChildren(new Option("Choose weights\u2026",""));let y=document.createElement("optgroup"),v=document.createElement("optgroup");y.label="Body parts",v.label="Individual bones";let x=new Set;for(let[A,w]of Cn)x.has(w)||(x.add(w),y.append(new Option(w==="chest"?"Chest":A,w)));m.bones.forEach((A,w)=>v.append(new Option(qc(A,w),"bone:"+w))),n.append(y,v);let _=Ee("rigPart").value,S=Ee("physicsPreset");n.value=l().target||Cn.get(S.options[S.selectedIndex]?.dataset.body)||(_.startsWith("bone:")?_:""),i.replaceChildren();let E=m.soloIndex>=0;E||i.append(new Option("Body meshes (auto)","body"),new Option("All skinned meshes","all")),m.parts.forEach((A,w)=>{(E?m.soloIndex===w:A.skin)&&i.append(new Option((E?"Solo \xB7 ":"")+A.label,"mesh:"+w))}),i.disabled=E,b(),t.showModal(),(ll(a())?Ee("cancelBonePaint"):n).focus()},n.onchange=i.onchange=b,Ee("cancelBonePaint").onclick=()=>t.close(),t.addEventListener("close",()=>{c=null}),r.onclick=()=>{let m=c;if(!m||m.rig!==s.rig||m.layer!==a()||m.revision!==a().paintRevision||m.target!==n.value||m.scope!==i.value){t.close(),s.notify("Selection changed. Reopen From bones.");return}u(m.result,m.target,m.scope,!1),t.close()},e.onchange=()=>{d(e.checked?"Choose a body preset to auto-paint.":"Presets now change settings only.")},Ee("refinePaint").onclick=()=>{s.selectTool("paint"),s.display(0),Ee("rigScene").focus({preventScroll:!0})},{selected:p,refresh:h,refreshBatch:g,example:f}}var Bg={robot:'<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M10 3h4M2 11v5m20-5v5M9 12v1m6-1v1m-5 4h4"/>',diamond:'<path d="m12 3 9 9-9 9-9-9Z"/>',prevKey:'<path d="M4 5v14m16-14L9 12l11 7Z"/>',nextKey:'<path d="M20 5v14M4 5l11 7-11 7Z"/>',mirror:'<path d="M12 2v20M8.5 5v14H2zM15.5 5v14H22z"/>',library:'<path d="M3 4h4v16H3zM10 4h3v16h-3zM15 5l3-1 4 15-3 1z"/>',layout:'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 8h20M15 8v13"/>',split:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 2v20M5 12h4m-2-2-2 2 2 2m12-2h-4m2-2 2 2-2 2"/>',eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>',grid:'<path d="M2 5h20M2 12h20M2 19h20M5 2v20M12 2v20M19 2v20"/>',layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',upload:'<path d="M12 15V3m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',pencil:'<path d="m14 5 5 5M4 15l-1 6 6-1L21 8a2 2 0 0 0 0-3l-2-2a2 2 0 0 0-3 0Z"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>',person:'<circle cx="12" cy="5" r="3"/><path d="M3 10h18m-13 0 1 5-2 7m9-12-1 5 2 7m-8-7h6"/>',bone:'<path d="M15 5a3 3 0 1 1 5 3 3 3 0 1 1-3 4l-5 5a3 3 0 1 1-4 3 3 3 0 1 1-3-5l7-7a3 3 0 0 1 3-3Z"/>',brush:'<path d="M12 16 21 4a2 2 0 0 0-2-2L8 13m4 3c0 5-5 6-10 5 3-1 1-6 6-8Z"/>',smooth:'<path d="M2 7 7 3l5 5 5-5 5 4M2 14q5-5 10-1t10-1M2 20h20"/>',erase:'<path d="m4 14 10-11a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3L11 21H8l-4-4a2 2 0 0 1 0-3ZM9 9l7 7M10 21h11"/>',undo:'<path d="m9 5-5 5 5 5M4 10h11a5 5 0 0 1 0 10h-2"/>',redo:'<path d="m15 5 5 5-5 5m5-5H9a5 5 0 0 0 0 10h2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 0 1 5.1.5c0 1.8-2.6 2-2.6 4m0 3h.01"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',surface:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" stroke="none" d="M7 18c7-2 10-6 11-12 5 6 1 17-11 12Z"/>',mesh:'<path d="m12 2 9 5v10l-9 5-9-5V7zm0 0L3 17h18zm0 20L3 7h18Z"/>',heat:'<path d="M3 6c5 0 4-4 9-2s4 5 9 4M3 12c5 0 5-5 10-2s3 6 8 5M3 18c5 0 5-5 10-2s3 5 8 5"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14m-7-7v14"/>',focus:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="3.4"/>',pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/>',play:'<path fill="currentColor" d="M6 4v16l13-8Z"/>',step:'<path fill="currentColor" d="M5 5v14l10-7Z"/><path d="M19 5v14" stroke-width="2.3"/>',restart:'<path d="M3.5 4v6h6M4 10A8.3 8.3 0 1 1 5 17" stroke-width="2"/>',reset:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>',chev:'<path d="m6 9 6 6 6-6"/>',pulse:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',sliders:'<path d="M4 6h7m5 0h4M4 12h3m5 0h8M4 18h9m5 0h2"/><circle cx="13.5" cy="6" r="2"/><circle cx="9.5" cy="12" r="2"/><circle cx="15.5" cy="18" r="2"/>',block:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12l9-5M3 7l9 5"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',orbit:'<ellipse cx="12" cy="12" rx="10" ry="4.7" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="2"/><path d="M4 9c4-7 12-7 16 0m-2 7c-3 4-9 6-13 0"/>',hand:'<path d="M7 12V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v6q0 7-6 7c-4 0-5-2-9-7-2-3 0-5 3-2Z"/>'};function os(s){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+Bg[s]+"</svg>"}function qd(){for(let s of document.querySelectorAll("[data-i]"))s.innerHTML=os(s.dataset.i)}var ae=s=>document.getElementById(s),Og=["Stiffness","Damping","Surface cohesion","Gravity","Max travel"];function Kd(s){let e=ae("physicsPreset"),t=ae("presetDialog"),n=ae("presetName"),i=ae("confirmPreset"),r=ae("presetForm"),a=ae("presetList"),o=new WeakMap,c=new WeakMap,l=()=>s.regions.current,h,d=!1,u=null,p="",f=C=>md.includes(C)?C:C.name,g=[],b=ae("switchAs"),m={regular:ae("regularAll"),exaggerated:ae("exaggeratedAll")};for(let C of ts)b.append(new Option(C.regular.name,C.id));let y=ae("presetBlend"),v=null,x=null;function _(C){let V=C===null;+y.value!==(C??50)&&(y.value=C??50),y.style.setProperty("--fill",(C??0)+"%"),ae("blendAmount").textContent=V?y.disabled?"\u2014":"Mixed":C+"%",y.setAttribute("aria-valuetext",V?y.disabled?"No linked regions":"Mixed settings":100-C+"% regular, "+C+"% exaggerated")}function S(){let C=s.regions.items,{linked:V,skipped:Y,percent:ee}=rr(C),te=s.regions.animated,ye=te&&V.length?Math.round(te.percent):ee,z=ye===0?"regular":ye===100?"exaggerated":null;x&&(x.items!==C||x.entries.some(({layer:Q,settings:Z,pair:oe})=>!C.includes(Q)||Ve(Q)!==oe||!rt(Q.parameters,Z)))&&(x=null),y.disabled=!V.length,_(x?.pending??ye);let O=ae("switchStatus");b.value=Ve(l())?.id??"none",O.textContent=V.length?V.length+(Y.length?" of "+C.length:"")+" linked"+(ye===null?" \xB7 Mixed":""):"Link a region in Physics \u2192 Switch as",O.title=Y.length?"Unlinked regions \xB7 "+Y.map(Q=>Q.name).join(", "):"All regions follow the switch, including muted regions.";for(let[Q,Z]of Object.entries(m))Z.disabled=!V.length,Z.setAttribute("aria-pressed",String(z===Q));v&&!v.every(({layer:Q,settings:Z})=>C.includes(Q)&&rt(Q.parameters,Z))&&(v=null),ae("undoSwitch").hidden=!v||!!te,s.timeline.render(V.length,ee===null)}let E=C=>({choice:c.get(C),settings:Bt(C.parameters),switchAs:C.switchAs??null});function A(){if(s.view.finish(),s.regions.animated)return s.playing&&s.setPlaying(!1),{keyed:!0,motion:s.rig.motion,items:s.regions.items,entries:[]};let{linked:C,skipped:V}=rr(s.regions.items);return{items:s.regions.items,skipped:V,priorSwitch:v,pending:null,entries:C.map(({layer:Y,pair:ee})=>({layer:Y,pair:ee,before:E(Y),prior:o.get(Y),settings:Y.parameters}))}}function w({layer:C,before:V,prior:Y}){Y?o.set(C,Y):o.delete(C),c.set(C,V.choice)}function M(C,V){if(C.items!==s.regions.items)return!1;if(C.keyed)return C.motion!==s.rig.motion?!1:(dt(s.regions,V),C.keyValue=V,s.showPhysics(),!0);let{entries:Y}=C;for(let te of Y)te.settings=Kc(te.pair,V);if(Y.every(({layer:te,settings:ye})=>rt(te.parameters,ye)))return!1;s.regions.setPhysics(Y);let ee=[];for(let te of Y){let{layer:ye,pair:z,before:O,settings:Q}=te;rt(O.settings,Q)?w(te):(o.set(ye,O),c.set(ye,V===0?z.regular:V===100?z.exaggerated:void 0),ee.push(te))}return v=ee.length?ee:C.priorSwitch,s.showPhysics(),!0}function T(){if(x?.pending==null)return;let C=x.pending;x.pending=null,M(x,C)}function R(){T();let C=x;x=null,C?.keyValue!=null&&C.items===s.regions.items&&C.motion===s.rig.motion&&s.timeline.put(C.keyValue)}y.addEventListener("pointerdown",C=>{C.button===0&&(R(),x={...A(),pointer:!0})}),y.oninput=()=>{let C=+y.value;x??(x=A()),x.pending=C,x.pointer?_(C):T()};for(let C of["change","pointerup","pointercancel","lostpointercapture","blur"])y.addEventListener(C,R);for(let[C,V]of Object.entries(m))V.onclick=()=>{if(R(),s.regions.animated)return s.timeline.put(C==="regular"?0:100);let Y=A(),{entries:ee,skipped:te}=Y;M(Y,C==="regular"?0:100)&&s.notify(V.textContent+" \xB7 "+ee.length+(ee.length===1?" region":" regions")+(te.length?" \xB7 "+te.length+" unlinked":"")+". Paint kept.")};ae("undoSwitch").onclick=()=>{if(R(),s.view.finish(),!!v){s.regions.setPhysics(v.map(({layer:C,before:V})=>({layer:C,settings:V.settings})));for(let C of v)w(C);v=null,s.showPhysics(),s.notify("Previous physics settings restored. Paint kept.")}},b.onchange=()=>{s.view.finish();let C=l();s.regions.setParameters(C.parameters,b.value),o.has(C)&&(o.get(C).switchAs=b.value),s.showPhysics()};function k(){if(y.disabled)return;let C=Math.round(s.regions.animated.percent);+y.value!==C&&(_(C),m.regular.setAttribute("aria-pressed",String(C===0)),m.exaggerated.setAttribute("aria-pressed",String(C===100))),e.disabled&&s.readPhysics()}function I(){if(!s.regions)return;s.overrides.hint(),S();let C=l(),V=C.parameters,Y=!!s.regions.animated&&!!Ve(C);for(let O of[...Ue,"resetRig","managePresets"])ae(O).disabled=Y;if(ae("savePreset").disabled=!!p||Y,e.disabled=Y,Y){e.options[0].text="Keyframed \xB7 "+Ve(C).regular.name,e.selectedIndex=0,e.title="Turn off Use keys or unlink this region to edit static settings.",ae("revertPreset").disabled=!0;return}let ee=O=>rt(O.settings,V),te=g.find(O=>f(O)===c.get(C)&&ee(O))||g.find(ee),ye=Ve(C),z=sr(ye,V);e.options[0].text=z>0&&z<100?ye.regular.name+" \xB7 "+z+"% blend":"Custom settings",e.selectedIndex=g.indexOf(te)+1,e.title=e.options[e.selectedIndex]?.text||"Custom settings",ae("revertPreset").disabled=!o.has(C)||rt(o.get(C).settings,V)}function P(C,V,Y){s.view.finish(),c.set(l(),V);for(let ee of Ue)ae(ee).value=C[ee];s.parameters(Y)}function B(C){let V=l();rt(C.settings,V.parameters)||o.set(V,E(V));let Y=ts.find(te=>te.regular===C||te.exaggerated===C),ee=!V.promoTarget&&ka(C)?Y?.id??"none":void 0;P(C.settings,f(C),ee)}e.onchange=()=>{let C=g[e.selectedIndex-1];if(!C)return;B(C);let V=ka(C);V&&s.bonePaint.selected(V)},ae("revertPreset").onclick=()=>{let C=o.get(l());C&&(o.delete(l()),P(C.settings,C.choice,C.switchAs))};function F(){e.replaceChildren();let C=new Option("Custom settings","");C.disabled=!0,e.append(C,new Option(es.name,es.name)),g.length=0,g.push(es);for(let[V,Y]of[["Body parts",ai],["Exaggerated (promo)",Tn],["My presets",h.items]]){if(!Y.length)continue;let ee=document.createElement("optgroup");ee.label=V;for(let te of Y){let ye=Y===h.items&&Ot(Tn,te.name),z=new Option(te.name+(ye?" (saved)":""),te.name),O=ka(te);O&&(z.dataset.body=O),g.push(te),ee.append(z)}e.append(ee)}ae("myPresetsLabel").textContent=h.items.length?"My presets ("+h.items.length+")":"My presets",ae("presetWarning").hidden=!p&&!h.temporary,ae("presetWarning").textContent=p||"Session only. Use My presets \u2192 Export all before closing.",ae("savePreset").disabled=!!p,I()}async function X(){try{await h.load(),p=""}catch(C){p=C.message}F()}function q(C="",V=!1){let Y=ae("presetMessage");Y.hidden=!C,Y.textContent=C,Y.classList.toggle("error",V)}function G(C,V){q(),ae("presetTitle").textContent=C,ae("presetManager").hidden=!V,r.hidden=V,t.open||t.showModal()}function K(C,V,Y,ee){let te=document.createElement("button");return te.type="button",te.title=V,te.setAttribute("aria-label",V),te.className="plain",te.innerHTML=os(Y),te.onclick=ee,C.append(te),te}function D(){if(u=null,G("My presets",!0),ae("presetLocation").textContent=p||(h.temporary?"Available in this tab only. Export all to keep your presets.":h.link?"Saved in your Blender profile for all characters.":"Saved in this browser. Export a backup to use elsewhere."),a.replaceChildren(),!h.items.length){let C=document.createElement("p");C.textContent="Choose Save preset in Physics or import a SoftLab preset file.",a.append(C)}for(let C of h.items){let V=document.createElement("div");V.className="savedPreset";let Y=document.createElement("button");Y.type="button",Y.className="applyPreset",Y.title="Apply \u201C"+C.name+"\u201D to "+l().name,Y.setAttribute("aria-label",Y.title);let ee=document.createElement("span"),te=document.createElement("span");ee.textContent=C.name,te.textContent="Apply",Y.append(ee,te),Y.onclick=()=>{B(C),t.close()},V.append(Y),K(V,"Rename "+C.name,"pencil",()=>j("rename",C)).disabled=!!p,K(V,"Delete "+C.name,"trash",()=>j("delete",C)).disabled=!!p,a.append(V)}ae("exportPresets").disabled=!h.items.length,ae("importPresets").disabled=!!p}function j(C,V){let Y=V?.settings||Bt(l().parameters);u={mode:C,item:V,settings:Y,revision:h.revision};let ee={save:["Save physics preset","Save the five values below for other characters. Paint and brush settings stay with this region.","Save preset"],rename:["Rename preset","Choose a new name for \u201C"+V?.name+"\u201D.","Rename"],delete:["Delete preset?","Remove \u201C"+V?.name+"\u201D from My presets? Applied settings on characters will stay the same.","Delete"],replace:["Replace preset?","Replace \u201C"+V?.name+"\u201D with these values? Existing regions keep their settings.","Replace"]},[te,ye,z]=ee[C];G(te,!1),ae("presetPrompt").textContent=ye,n.disabled=n.hidden=C==="delete"||C==="replace",n.value=V?.name||"",i.textContent=z,i.classList.toggle("danger",C==="delete"||C==="replace");let O=ae("presetSummary");O.replaceChildren();for(let[Q,Z]of Ue.entries()){let oe=document.createElement("dt"),ne=document.createElement("dd");oe.textContent=Og[Q],ne.textContent=Ta(Z,Y[Z]),O.append(oe,ne)}n.disabled?ae("cancelPreset").focus():(n.focus(),n.select())}async function U(C){if(d)return;d=!0,t.setAttribute("aria-busy","true");let V=[...t.querySelectorAll("button:enabled,input:enabled")];for(let ee of V)ee.disabled=!0;let Y;try{Y=await C()}catch(ee){q(ee.message,!0)}finally{d=!1,t.removeAttribute("aria-busy");for(let ee of V)ee.disabled=!1}Y&&Y()}async function H(C){try{await h.commit(C.sort((V,Y)=>V.name.localeCompare(Y.name)))}catch(V){throw await X(),V}F()}ae("managePresets").onclick=()=>{D(),U(async()=>(await X(),D))},ae("savePreset").onclick=()=>{let C=g[e.selectedIndex-1],V=c.get(l())??(C&&f(C)),Y=typeof V=="string"?Ot(h.items,V):void 0;j("save",{name:Y?.name||"",settings:Bt(l().parameters)})},ae("cancelPreset").onclick=()=>{u.mode==="replace"?j("save",u.item):u.mode==="save"?t.close():D()},ae("closePresets").onclick=()=>t.close(),t.addEventListener("cancel",C=>{d&&C.preventDefault()}),r.onsubmit=C=>{if(C.preventDefault(),!u||d)return;let{mode:V,item:Y,settings:ee}=u,te=h.items.slice(),ye;try{ye=V==="delete"||V==="replace"?Y.name:Hc(n.value);let z=Ot(te,ye);if(V!=="save"&&u.revision!==h.revision)throw Error("The library changed. Cancel and review My presets before editing.");if(V==="save"&&z){j("replace",{name:z.name,settings:ee});return}if(V==="rename"&&z&&z!==Y)throw Error("That name is already in use.");if(V==="save")te.push({name:ye,settings:ee});else{let O=V==="replace"?te.indexOf(z):te.indexOf(Y);if(O<0)throw Error("Reopen My presets to see the current list.");V==="delete"?te.splice(O,1):te[O]={name:ye,settings:ee}}}catch(z){q(z.message,!0);return}U(async()=>(await H(te),()=>{V==="save"||V==="replace"?(c.set(l(),ye),I(),t.close(),s.notify(h.temporary?"Preset in this tab only. Export it from My presets.":"Saved \u201C"+ye+"\u201D.")):(V==="rename"&&c.get(l())===Y.name&&c.set(l(),ye),I(),D())}))},ae("exportPresets").onclick=()=>{let C=JSON.stringify(jc(h.items),null,2),V=document.createElement("a");V.download="SoftLab-presets.json",V.href=URL.createObjectURL(new Blob([C],{type:"application/json"})),V.click(),setTimeout(()=>URL.revokeObjectURL(V.href),5e3)},ae("importPresets").onclick=()=>ae("presetFile").click(),ae("presetFile").onchange=()=>{let C=ae("presetFile").files[0];ae("presetFile").value="",!(!C||!t.open||u)&&U(async()=>{if(C.size>fd)throw Error("Choose a preset JSON file up to 512 KB.");let V;try{V=JSON.parse(await C.text())}catch{throw Error("Choose a valid SoftLab preset JSON file.")}let Y=gd(h.items,V);return Y.added&&await H(Y.items),()=>{D(),q(Y.added?"Imported "+Y.added+(Y.added===1?" preset.":" presets.")+(Y.renamed?" Kept both versions where names matched.":""):"No new presets. Your library is unchanged.")}})};let W;try{W=window.localStorage,W.length}catch{W=null}return h=new nr({storage:W}),X(),{reflect:I,scopeChanged(){o=new WeakMap,c=new WeakMap,x=v=null},flushBlend:T,finishBlend:R,reflectTime:k,keepPair:()=>l().promoTarget?void 0:l().switchAs??Ve(l())?.id,reset:()=>B(es),async connect(C){h=new nr({link:C}),await X()}}}var zg=`#version 300 es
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
}`,Gg=`#version 300 es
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
  if(mode==4) {
    shade=shade*(1.0-vOther.a)+vOther.rgb*(0.56+0.44*light);
  } else if(mode!=1){
    float gray=dot(shade,vec3(0.21,0.66,0.13));
    vec3 dull=shade*0.42+vec3(0.72,0.79,0.92)*(0.36*gray)+vec3(10,16,29)/255.0;
    dull=dull*(1.0-0.72*vOther.a)+vOther.rgb*light*0.72;
    vec3 tint=mix(vec3(22,127,191),accent,vWeight);
    shade=mix(dull,(tint*light+vec3(28,36,35)*rim)/255.0,clamp(vWeight*3.4,0.0,1.0));
  }
  result=vec4(shade,1.0);
}`;function Vg(s){let e=s.createProgram();try{for(let[t,n]of[[s.VERTEX_SHADER,zg],[s.FRAGMENT_SHADER,Gg]]){let i=s.createShader(t);s.shaderSource(i,n),s.compileShader(i),s.attachShader(e,i),s.deleteShader(i)}if(s.linkProgram(e),!s.getProgramParameter(e,s.LINK_STATUS)){let t=s.getAttachedShaders(e).map(n=>s.getShaderInfoLog(n)).join(" ");throw Error("WebGL shader link: "+s.getProgramInfoLog(e)+" "+t)}return e}catch(t){throw s.deleteProgram(e),t}}var di=s=>new Uint8Array(s.buffer,s.byteOffset,s.byteLength),Ga=class{constructor(e){this.gl=e,this.program=Vg(e),e.useProgram(this.program),this.u={};for(let t of["center","rightAxis","upAxis","eyeAxis","scale","mode","cutoff","albedo","accent"])this.u[t]=e.getUniformLocation(this.program,t);e.uniform1i(this.u.albedo,0),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.clearColor(0,0,0,0),this.buffers=[],this.maps=[]}release(){let e=this.gl;this.vao&&e.deleteVertexArray(this.vao),this.compactVAO&&e.deleteVertexArray(this.compactVAO),this.compactVAO=null;for(let t of this.buffers)e.deleteBuffer(t);for(let t of this.maps)e.deleteTexture(t);this.buffers=[],this.maps=[],this.vao=null,this.r=null}buffer(e,t,n=!1){let i=this.gl,r=i.createBuffer();return this.buffers.push(r),i.bindBuffer(e,r),i.bufferData(e,n?t.byteLength:t,n?i.DYNAMIC_DRAW:i.STATIC_DRAW),r}attribute(e,t,n,i=!1,r=!1){let a=this.gl,o=this.buffer(a.ARRAY_BUFFER,t,i);return a.enableVertexAttribArray(e),a.vertexAttribPointer(e,n,r?a.UNSIGNED_BYTE:a.FLOAT,r,0,0),o}texture(e,t,n){let i=this.gl,r=i.createTexture();return this.maps.push(r),i.bindTexture(i.TEXTURE_2D,r),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,e,t,0,i.RGBA,i.UNSIGNED_BYTE,n),r}attach(e){this.release(),this.r=e;let t=this.gl;if(this.vao=t.createVertexArray(),t.bindVertexArray(this.vao),this.position=this.attribute(0,e.world,3,!0),this.normal=this.attribute(1,e.normals,3,!0),this.attribute(2,di(e.colors),4,!1,!0),this.attribute(3,e.uvs,2),this.mask=this.attribute(4,e.mask,1,!0),this.overlays=this.attribute(5,di(e.overlay),4,!0,!0),this.overlayVersion=-1,this.previewOverlay=null,this.indices=[this.buffer(t.ELEMENT_ARRAY_BUFFER,e.indices)],e.compact){let r=e.compact;this.compactVAO=t.createVertexArray(),t.bindVertexArray(this.compactVAO),this.stream=this.buffer(t.ARRAY_BUFFER,r.stream,!0);for(let[a,o,c]of[[0,3,0],[1,3,12],[4,1,24]])t.enableVertexAttribArray(a),t.vertexAttribPointer(a,o,t.FLOAT,!1,28,c);this.attribute(2,di(r.colors),4,!1,!0),this.attribute(3,r.uvs,2),this.previewOverlay=new Uint32Array(r.ids.length),this.previewOverlayBuffer=this.attribute(5,di(this.previewOverlay),4,!0,!0)}e.previewFaces&&this.indices.push(this.buffer(t.ELEMENT_ARRAY_BUFFER,e.compact?.indices??e.previewIndices.subarray(0,e.previewFaces*3))),this.lines=[];let n=this.texture(1,1,new Uint8Array([255,255,255,255])),i=new Map;for(let{w:r,h:a,begin:o}of e.textures.values())i.set(o,this.texture(r,a,di(e.tex.subarray(o,o+r*a))));if(this.materials=e.parts.map((r,a)=>e.meta[10*a+3]?i.get(e.meta[a*10+2]):n),this.maskVersion=this.shapeVersion=-1,this.preview=-1,t.getError()!==t.NO_ERROR)throw Error("Insufficient graphics resources")}upload(e,t){let n=this.gl;n.bindBuffer(n.ARRAY_BUFFER,e),n.bufferSubData(n.ARRAY_BUFFER,0,t)}wireIndex(e){if(this.lines[e])return this.lines[e];let t=this.gl,n=this.r,i=e?n.compact?.indices??n.previewIndices.subarray(0,3*n.previewFaces):n.indices,r=new Uint32Array(i.length*2);for(let a=0,o=0;a<i.length;a+=3){let c=i[a],l=i[a+1],h=i[a+2];r[o++]=c,r[o++]=l,r[o++]=l,r[o++]=h,r[o++]=h,r[o++]=c}return this.lines[e]=this.buffer(t.ELEMENT_ARRAY_BUFFER,r)}pass(e,t){let n=this.gl,i=this.u,r=this.r,a=e===3;n.uniform1i(i.mode,e),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,a?this.wireIndex(t):this.indices[t]);let o=null,c=null;for(let l=0;l<r.parts.length;l++){let h=10*l;if(!r.meta[h+6])continue;let d=t?r.previewRanges[2*l]:r.meta[h],u=t?r.previewRanges[2*l+1]:r.meta[h+1];if(!u)continue;let p=this.materials[l];o!==p&&(n.bindTexture(n.TEXTURE_2D,p),o=p),n.uniform1f(i.cutoff,r.meta[h+5]/255),c!==r.meta[h+9]&&(c=r.meta[h+9],c?n.disable(n.CULL_FACE):n.enable(n.CULL_FACE));let f=a?6:3;n.drawElements(a?n.LINES:n.TRIANGLES,u*f,n.UNSIGNED_INT,d*f*4)}}draw(e,t,n,i){let r=this.gl,a=r.canvas,o=this.r,c=this.u;(a.width!==t||a.height!==n)&&(a.width=t,a.height=n),r.clear(r.COLOR_BUFFER_BIT|r.DEPTH_BUFFER_BIT),r.uniform3fv(c.center,e.camera),r.uniform3fv(c.rightAxis,e.right),r.uniform3fv(c.upAxis,e.up),r.uniform3fv(c.eyeAxis,e.eye);for(let l of e.panes){let h=Math.round(l.x*t/e.w);r.viewport(h,0,Math.round((l.x+l.width)*t/e.w)-h,n),r.uniform2f(c.scale,2*e.scale/l.width,2*e.scale/e.h),this.drawPane(e,i,l.original)}}drawPane(e,t,n){let i=this.gl,r=this.r,a=this.u,o=t&&r.compact;i.bindVertexArray(o?this.compactVAO:this.vao);let c=this.original!==n||this.shapeVersion!==r.shapeVersion||this.preview!==t;c&&r.e.ch_normals(t,+n),o?(c||this.previewMask!==r.maskVersion)&&(r.e.ch_stream(+n),this.upload(this.stream,o.stream),this.previewMask=r.maskVersion):(c&&(this.upload(this.position,n?r.pose:r.world),this.upload(this.normal,r.normals)),this.maskVersion!==r.maskVersion&&(this.upload(this.mask,r.mask),this.maskVersion=r.maskVersion));let l=!n&&e.fabricHeat,h=l?4:e.mode;if(l||this.overlayVersion!==r.overlayVersion){let d=l||r.overlay;if(this.upload(this.overlays,di(d)),this.previewOverlay){let u=r.compact.ids;for(let p=0;p<u.length;p++)this.previewOverlay[p]=d[u[p]];this.upload(this.previewOverlayBuffer,di(this.previewOverlay))}i.uniform3fv(a.accent,r.accent),this.overlayVersion=l?-1:r.overlayVersion}this.preview=t,this.shapeVersion=r.shapeVersion,this.original=n,h===2&&(i.enable(i.POLYGON_OFFSET_FILL),i.polygonOffset(1,1)),this.pass(h,t),h===2&&(i.disable(i.POLYGON_OFFSET_FILL),i.enable(i.BLEND),i.depthMask(!1),this.pass(3,t),i.depthMask(!0),i.disable(i.BLEND))}};var dl=(s,e,t)=>Math.min(t,Math.max(e,s)),Yd=(s,e)=>s[0]*e[0]+s[1]*e[1]+s[2]*e[2],Jd=()=>document.createElement("canvas");function Va(s,e,t){s.moveTo(...e),s.lineTo(...t)}function Qd(s,e,t,n,i){s.beginPath(),s.arc(e,t,n,0,Math.PI*2),s.fillStyle=i,s.fill()}var Ha=class{constructor(e){this.el=e,this.g=e.getContext("2d"),this.layer=Jd(),this.face=this.layer.getContext("2d"),this.floor=Jd(),this.fg=this.floor.getContext("2d"),this.pointers=new Map,this.resize=new ResizeObserver(()=>{this.dirty=!0,this.floorKey=""}),this.resize.observe(e)}turn(e,t){this.yaw+=e;let n=this.blender?Math.PI/2:1.45;this.pitch=dl(this.pitch+t,-n,n),this.dirty=!0}project(e,t,n){let i=[e-this.camera[0],t-this.camera[1],n-this.camera[2]];return[(this.paneWidth??this.w)/2+Yd(i,this.right)*this.scale,this.h/2-Yd(i,this.up)*this.scale]}eachPane(e,t){for(let{x:n,width:i}of this.panes)e.save(),e.translate(n,0),e.beginPath(),e.rect(0,0,i,this.h),e.clip(),this.paneWidth=i,t(),this.paneWidth=null,e.restore()}updateFloor(){let e=this.fg,t=this.scale;this.floor.width=this.el.width,this.floor.height=this.el.height,e.setTransform(this.dpr,0,0,this.dpr,0,0),this.eachPane(e,()=>{this.grid&&this.gridPane(e,t),this.shadow(0,0,1.4,.94,.7,e)})}gridPane(e,t){if(this.blender){this.blenderFloor(e);return}let n=.52,i=e.createLinearGradient(0,0,0,this.h);i.addColorStop(0,"rgba(133,163,194,.015)"),i.addColorStop(.39,"rgba(133,163,194,.11)"),i.addColorStop(.72,"rgba(133,163,194,.17)"),i.addColorStop(1,"rgba(133,163,194,.025)");let r=Math.abs(Math.sin(this.pitch)),a=Math.min(140,Math.ceil(Math.max(this.w,this.h)/t/Math.max(.1,r)/n)+12),o=a*n;e.lineWidth=.8,e.strokeStyle=i,e.globalAlpha=dl(r*4,0,1),e.beginPath();for(let l=-a;l<=a;++l)Va(e,this.project(l*n,-1.72,-o),this.project(l*n,-1.72,o)),Va(e,this.project(-o,-1.72,l*n),this.project(o,-1.72,l*n));e.stroke(),e.globalAlpha=1;let c=e.createRadialGradient(this.paneWidth*.5,this.h*.56,0,this.paneWidth*.5,this.h*.56,Math.hypot(this.paneWidth,this.h)*.58);c.addColorStop(0,"#fff"),c.addColorStop(.55,"#fffd"),c.addColorStop(1,"#fff0"),e.globalCompositeOperation="destination-in",e.fillStyle=c,e.fillRect(0,0,this.paneWidth,this.h),e.globalCompositeOperation="source-over"}blenderFloor(e){let t=Math.abs(Math.sin(this.pitch)),n=.4*2**Math.round(Math.log2(70/this.scale)),i=t<.001&&Math.min(Math.abs(this.eye[0]),Math.abs(this.eye[2]))<.001,r=Math.abs(this.eye[0])>.99,a=Math.min(180,Math.ceil(Math.hypot(this.w,this.h)/(this.scale*n*(i?1:Math.max(.08,t))))+8),o=a*n,c=(l,h)=>{let d=u=>{if(!i)return this.project(h?u:l,-1.62,h?l:u);let p=h?u:l;return this.project(r?0:p,(h?l:u)-1.62,r?p:0)};Va(e,d(-o),d(o))};e.save(),e.lineWidth=1;for(let l of[!1,!0]){let h=l?"#191919":"#222222";if(!i&&t<.18){let d=this.project(0,-1.62,0)[1],u=e.createLinearGradient(0,d,0,d-o*this.scale*t);u.addColorStop(0,h),u.addColorStop(1,h+"00"),e.strokeStyle=u}else e.strokeStyle=h;if(e.globalAlpha=l?.45:i?.35:.45*dl((t*n*this.scale-2)/7,0,1),!!e.globalAlpha){e.beginPath();for(let d=-a;d<=a;++d)!d||d%5===0!==l||(c(d*n,!0),c(d*n,!1));e.stroke()}}e.globalAlpha=.78;for(let l of[!1,!0])e.strokeStyle=i&&!l?"#557dbe":l&&!(i&&r)?"#a64751":"#5e8c44",e.beginPath(),c(0,l),e.stroke();e.restore()}shadow(e,t,n,i,r,a=this.g){if(this.pitch<.04)return;let o=a,c=this.scale,l=this.project(e,-1.72,t);o.save(),o.transform(this.right[0]*c*n,-this.up[0]*c*n,this.right[2]*c*i,-this.up[2]*c*i,...l);let h=o.createRadialGradient(0,0,0,0,0,1);h.addColorStop(0,"rgba(0,3,8,"+r+")"),h.addColorStop(.44,"rgba(0,3,8,"+r*.72+")"),h.addColorStop(1,"rgba(0,3,8,0)"),o.fillStyle=h,o.fillRect(-1,-1,2,2),o.restore()}axes(){if(this.blender){let i=[[0,1],[2,-1],[1,1]];for(let[r,a]of this.axesButtons.entries()){let[o,c]=i[r],l=this.right[o]*c*32,h=-this.up[o]*c*32,d=this.eye[o]*c;a.style.transform="translate("+l+"px,"+h+"px)",a.style.zIndex=String(10+Math.round(d*8)),a.classList.toggle("axial",Math.abs(d)>.93),a.style.setProperty("--length",Math.hypot(l,h)+"px"),a.style.setProperty("--angle",Math.atan2(-h,-l)+"rad")}return}if(this.w<600||this.h<360)return;let e=this.g,t=60,n=this.h-53;e.save(),e.textAlign="center",e.textBaseline="middle",e.font="600 11px Inter, sans-serif";for(let[i,r,a]of[[2,"#79a8ff","Z"],[0,"#ff887f","X"],[1,"#60e4b6","Y"]]){let o=this.right[i],c=-this.up[i];Math.hypot(o,c)<.18||(e.lineWidth=1.4,e.strokeStyle=r,e.beginPath(),Va(e,[t,n],[t+o*32,n+c*32]),e.stroke(),Qd(e,t+o*32,n+c*32,2,r),e.fillText(a,t+o*47,n+c*47))}Qd(e,t,n,3,"#c1ced7"),e.restore()}};var Ae=s=>document.getElementById(s),ul=(s,e,t)=>Math.min(t,Math.max(e,s)),ja=class extends Ha{constructor(e){super(Ae("rigScene")),this.owner=e,this.mode=0,this.bones=!1,this.grid=!0,this.cursor=Ae("brushCursor"),this.quality="auto",this.gpu=null,this.glCanvas=document.createElement("canvas");for(let t of[this.floor,this.layer,this.glCanvas])t.className="rigLayer",t.setAttribute("aria-hidden","true"),this.el.before(t);this.glCanvas.addEventListener("webglcontextlost",t=>{t.preventDefault(),this.gpu=null,this.useSoftware()}),this.glCanvas.addEventListener("webglcontextrestored",()=>{this.rig&&this.initGraphics()}),this.listen()}attach(e){this.rig=e,this.pointers.clear(),this.drag=null,this.image=this.originalImage=null,this.pickKey=this.overlayKey=null,this.owner.comparison.reset(),this.autoFast=e.f>5e5,this.initGraphics(),this.home()}home(){this.yaw=0,this.pitch=.062,this.zoom=1,this.camera=[0,0,0],this.dirty=!0}magnify(e,t,n=this.h/2){let i=this.zoom;if(this.zoom=ul(i*e,.3,22),this.scale&&t!==void 0){let r=t<this.splitX?this.splitX/2:(this.w+this.splitX)/2;this.pan((t-r)*(1-i/this.zoom),(n-this.h/2)*(1-i/this.zoom))}this.dirty=!0}focus(){let e=this.rig;if(!e.totalSelected)return;let t=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let r=0;r<e.n;++r)if(e.mask[r]>.001)for(let a=0;a<3;a++){let o=e.world[r*3+a];t[a]=Math.min(t[a],o),n[a]=Math.max(n[a],o)}this.camera=t.map((r,a)=>(r+n[a])*.5);let i=Math.max(.1,...n.map((r,a)=>r-t[a]));this.zoom=ul(Math.min(this.fitWidth,this.h)*.59/(i*this.baseScale),.35,16),this.dirty=!0}pan(e,t){this.scale&&(this.camera=this.camera.map((n,i)=>n-(e*this.right[i]-t*this.up[i])/this.scale),this.dirty=!0)}useSoftware(e){this.gpu&&(this.gpu.release(),this.gpu.gl.deleteProgram(this.gpu.program),this.gpu=null),e&&(this.owner.lastError="GRAPHICS",console.warn("Software viewport:",e)),this.glCanvas.hidden=!0,this.layer.hidden=!1,this.pickKey=null,this.dirty=!0}initGraphics(){try{if(!this.gpu){let e=this.glCanvas.getContext("webgl2",{alpha:!0,depth:!0,antialias:!1,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!0});if(!e||e.isContextLost()){this.useSoftware();return}this.gpu=new Ga(e)}this.gpu.attach(this.rig),this.glCanvas.hidden=!1,this.layer.hidden=!0,this.dirty=!0}catch(e){this.useSoftware(e)}}draw(){let e=this.rig,t=this.g,n=this.el.clientWidth,i=this.el.clientHeight;if(!e||!n||!i)return;this.w=n,this.h=i,this.panes=this.owner.comparison.panes(n),this.splitX=this.panes[this.panes.length-1].x,this.fitWidth=Math.min(this.splitX||n,n-this.splitX);let r=this.dpr=Math.min(2,window.devicePixelRatio||1);(this.el.width!==Math.round(n*r)||this.el.height!==Math.round(i*r))&&(this.el.width=Math.round(n*r),this.el.height=Math.round(i*r));let a=Math.cos(this.yaw),o=Math.sin(this.yaw),c=Math.sin(this.pitch),l=Math.cos(this.pitch);this.right=[a,0,-o],this.up=[-o*c,l,-a*c],this.eye=[o*l,c,a*l];let h=this.blender?Math.min(164,Math.max(138,i*.2)):n<=540?154:Math.min(222,i*.354);this.baseScale=Math.min(this.fitWidth*.83/Math.max(1.7,e.size[0]),Math.max(40,i-h-(this.splitX?36:0))/Math.max(1.7,e.size[1])),this.scale=this.baseScale*this.zoom;let d=[n,i,this.splitX,r,this.yaw,this.pitch,this.scale,...this.camera].join(",");this.floorKey!==d&&(this.floorKey=d,this.updateFloor());let u=this.owner.playing||this.drag?.kind==="orbit"||this.drag?.kind==="pan"||this.pointers.size>1||this.owner.comparison.resizing,p=this.quality==="auto",f=u&&(this.quality==="fast"||p&&(!this.gpu||this.autoFast)),g=+(f&&e.previewFaces>0),b=e.regions?.surface,m=b&&!b.muted&&!Ae("contactMapRow").hidden&&Ae("contactMap").checked&&Ae("enableRig").checked,y=b?.contact&&b.contact.mode!=="off",v=m&&Ae("contactDisplay").value;if(this.fabricHeat=null,v&&v!=="points"&&(v==="pins"?e.e.ch_ptr(51)||e.regions.surfaceStats.loose:v==="fabric"||y)&&e.e.ch_ptr(50)){let w=Ae("fabricOnly").checked&&e.parts[+Ae("fabricPart").value];e.e.ch_heatmap(v==="fabric"?5:v==="sweeps"?4:v==="pins"?3:v==="after"?2:1,w?w.begin:0,w?w.begin+w.v:e.n),this.fabricHeat=new Uint32Array(e.e.memory.buffer,e.e.ch_ptr(50),e.n)}let x=n*i,_=f?280800:u?78e4:155e4;if(this.ratio=Math.min(1920/n,1200/i,u?1:Math.max(1.25,r),Math.sqrt((this.gpu?155e4:_)/x)),this.rw=Math.max(1,Math.round((n-this.splitX)*this.ratio)),this.rh=Math.max(1,Math.round(i*this.ratio)),this.projectionKey=d+","+e.shapeVersion+","+this.ratio,this.gpu){let w=Math.min(r,Math.sqrt((f?92e4:32e5)/x),4096/n,4096/i);try{this.gpu.draw(this,Math.max(1,Math.round(n*w)),Math.max(1,Math.round(i*w)),g)}catch(M){this.useSoftware(M),this.draw();return}}else{let w=this.splitX?Math.max(1,Math.round(this.splitX*this.ratio)):0,M=this.rw,T=this.rh;(this.layer.width!==w+M||this.layer.height!==T)&&(this.layer.width=w+M,this.layer.height=T);for(let R of this.panes){let k=R.original&&w?w:M,I=R.original?"originalImage":"image";(this[I]?.width!==k||this[I].height!==T)&&(this[I]=new ImageData(new Uint8ClampedArray(e.e.memory.buffer,e.e.ch_ptr(12),k*T*4),k,T)),e.e.ch_render(k,T,this.scale*this.ratio,this.yaw,this.pitch,...this.camera,!R.original&&this.fabricHeat?4:this.mode,g,+R.original),this.face.putImageData(this[I],R.x?w:0,0)}this.pickKey=g||this.owner.comparison.holding?null:this.projectionKey,this.pickRatio=this.ratio}let S=y&&v==="points"&&e.e.ch_ptr(43);(S||this.bones||this.overlayKey!==d)&&(this.overlayKey=this.bones||S?null:d,t.setTransform(r,0,0,r,0,0),t.clearRect(0,0,n,i),S&&this.contactPoints(S),this.bones&&this.eachPane(t,()=>this.skeleton()),(this.blender||n>740)&&this.axes());let E=e.soloIndex>=0?g?e.previewRanges[2*e.soloIndex+1]:e.parts[e.soloIndex].faces:g?e.previewFaces:e.f,A=(this.gpu?E:-E)*(this.splitX?2:1);this.info!==A&&(this.info=A,Ae("rigRenderer").textContent=(this.gpu?"WebGL 2":"Software")+" \xB7 "+(this.splitX?"2 \xD7 ":"")+E.toLocaleString("en-US")+" tris",Ae("rigRenderer").title=this.gpu?"WebGL 2 renders the character. The C++ solver runs in WebAssembly.":"WebGL 2 is unavailable. Enable hardware acceleration in your browser for faster playback."),this.dirty=!1}contactPoints(e){let t=this.panes.find(E=>!E.original);if(!t)return;let n=this.rig,i=this.g,{panels:r}=n.regions.surfaceStats,a=new Uint8Array(n.e.memory.buffer,e,n.n),o=new Int32Array(n.e.memory.buffer,n.e.ch_ptr(42),r*4),c=n.parts[n.soloIndex],l=n.world,h=Ae("fabricOnly").checked&&n.parts[+Ae("fabricPart").value],d=4,u=Math.ceil(t.width/d),p=Math.ceil(this.h/d);this.dots?.length!==u*p&&(this.dots=new Uint8Array(u*p)),this.dots.fill(0);let[f,g,b]=this.camera,[m,,y]=this.right,[v,x,_]=this.up;for(let E=0;E<r;E++){let A=o[E*4],w=a[A];if(!w||c&&(A<c.begin||A>=c.begin+c.v)||h&&(A<h.begin||A>=h.begin+h.v))continue;let M=l[A*3]-f,T=l[A*3+1]-g,R=l[A*3+2]-b,k=Math.floor((t.width*.5+this.scale*(M*m+R*y))/d),I=Math.floor((this.h*.5-this.scale*(M*v+T*x+R*_))/d);k>=0&&k<u&&I>=0&&I<p&&(this.dots[I*u+k]=Math.max(this.dots[I*u+k],w))}i.save(),i.beginPath(),i.rect(t.x,0,t.width,this.h),i.clip();let S=["","#ffcc54","#ff524e","#cc85ff"];for(let E=0;E<this.dots.length;E++)this.dots[E]&&(i.fillStyle=S[this.dots[E]],i.fillRect(t.x+E%u*d,Math.floor(E/u)*d,3,3));i.restore()}ensurePick(){this.pickKey!==this.projectionKey&&(this.rig.e.ch_render(this.rw,this.rh,this.scale*this.ratio,this.yaw,this.pitch,...this.camera,-1,0),this.pickKey=this.projectionKey,this.pickRatio=this.ratio)}skeleton(){let e=this.g,t=this.rig,n=new N,i=t.bones.map((a,o)=>(t.boneAt(o,n),this.project(n.x,n.y,n.z))),r=Ae("rigPart").value;e.save(),e.lineCap="round";for(let a=0;a<i.length;a++){let o=t.parents[a];o<0||(e.beginPath(),e.moveTo(...i[o]),e.lineTo(...i[a]),e.strokeStyle="#0b141fc9",e.lineWidth=5,e.stroke(),e.strokeStyle=r==="bone:"+a?"#ffbd71":"#c0e5ff",e.lineWidth=2,e.stroke())}for(let a=0;a<i.length;a++)e.beginPath(),e.arc(...i[a],r==="bone:"+a?6:3.1,0,2*Math.PI),e.fillStyle=r==="bone:"+a?"#ffbd71":"#86c8ef",e.fill(),e.lineWidth=1.5,e.strokeStyle="#171e28",e.stroke();e.restore()}hitFace(e,t){return this.owner.comparison.holding||e<this.splitX?-1:(this.ensurePick(),this.rig.e.ch_face(Math.floor((e-this.splitX)*this.ratio),Math.floor(t*this.ratio)))}cursorAt(e,t){this.cursorX=e,this.cursorY=t;let n=this.cursor,i=+Ae(this.owner.pinTool?"pinSize":"brushSize").value;n.hidden=!1,this.splitX&&n.style.setProperty("--cursor-cut",this.splitX-e+i+"px"),n.style.width=n.style.height=2*i+"px",n.style.transform="translate("+(e-i)+"px,"+(t-i)+"px)";let r=!1;if(!this.owner.pinTool&&this.rig.symmetry&&!this.owner.tuning&&this.owner.tool!=="test"){let a=this.rig.e.ch_mirror_cursor(Math.floor((e-this.splitX)*this.ratio),Math.floor(t*this.ratio));if(a>=0){let o=((a&65535)+.5)/this.ratio-(e-this.splitX),c=((a>>>16)+.5)/this.ratio-t;r=Math.hypot(o,c)>2,n.style.setProperty("--mirrorX",o+"px"),n.style.setProperty("--mirrorY",c+"px")}}n.classList.toggle("mirrored",r)}stroke(e,t){if(e<this.splitX||this.owner.comparison.holding)return;let{e:n}=this.rig;this.ensurePick();let i=Math.floor((e-this.splitX)*this.ratio),r=Math.floor(t*this.ratio),a=+Ae("brushSize").value*this.ratio,o=+Ae("brushFalloff").value/100,c=this.drag.kind==="erase";if(this.drag.pinIndex!==void 0){let h=this.rig.parts[this.drag.pinIndex];n.ch_pin_dab(i,r,+Ae("pinSize").value*this.ratio,+Ae("pinPower").value/100,+(this.drag.kind==="unpin"),+Ae("pinFalloff").value/100,h.begin,h.begin+h.v)&&(this.drag.changed=this.dirty=!0);return}let l=this.drag.kind==="smooth"?n.ch_smooth_brush(i,r,a,+Ae("smoothStrength").value/100,o):n.ch_paint(i,r,a,c?1:+Ae("brushWeight").value/100,+c,o);this.rig.symmetry&&n.ch_mirror_hits()&&(this.drag.matched=!0),l&&(++this.rig.maskVersion,this.dirty=!0,this.drag.changed=!0)}finish(){this.drag&&(this.drag.changed&&this.drag.pinIndex!==void 0?(va(this.rig.regions,this.drag.pinIndex,this.drag.before),this.owner.clothing.render()):this.drag.changed&&(this.owner.commit(this.drag.before),this.rig.updateWeights(),this.owner.refreshCount(),this.rig.symmetry&&!this.drag.matched&&this.owner.notify(this.rig.soloIndex<0?"No opposite match here. Only the brushed side changed.":"No opposite match in this mesh. Turn off Solo mesh to include separate parts.")),this.rig.e.ch_end(),this.drag=null,this.cursor.hidden=!0,this.dirty=!0)}listen(){let e=this.el,t=this.pointers,n=a=>{let o=e.getBoundingClientRect();return[a.clientX-o.left,a.clientY-o.top]},i=()=>{let[a,o]=t.values();return[(a[0]+o[0])/2,(a[1]+o[1])/2,Math.max(1,Math.hypot(a[0]-o[0],a[1]-o[1]))]};e.addEventListener("contextmenu",a=>a.preventDefault()),e.addEventListener("pointerdown",a=>{if(!this.rig||this.owner.comparison.resizing||this.owner.comparison.holding)return;let[o,c]=n(a);if(!t.size&&this.dirty&&this.draw(),a.altKey&&a.button===0){let d=this.hitFace(o,c),u=this.rig.parts.findIndex(p=>d>=p.first&&d<p.first+p.faces);u!==-1&&(Ae("rigPart").value="mesh:"+u,this.owner.solo(),this.owner.notify(this.rig.parts[u].label+" \xB7 Use Select, Add or Remove."));return}if(e.setPointerCapture(a.pointerId),t.set(a.pointerId,[o,c]),t.size>1){this.finish(),this.pinch=i();return}let l=this.owner.pinTool||Ae("rigStage").dataset.tool;a.shiftKey||a.button===1?l="pan":(a.button===2||this.hitFace(o,c)<0)&&(l="orbit");let h=this.drag={x:o,y:c,kind:l};if(l==="pin"||l==="unpin"){this.owner.setPlaying(!1),h.pinIndex=+Ae("fabricPart").value;let d=this.rig.parts[h.pinIndex];h.before=En(this.rig).slice(d.begin,d.begin+d.v),this.stroke(o,c),this.cursorAt(o,c)}else if(l==="paint"||l==="erase"||l==="smooth")this.owner.setPlaying(!1),h.before=this.rig.mask.slice(),l==="smooth"&&(h.spacing=Math.max(2,+Ae("brushSize").value*.25),h.untilDab=h.spacing),this.mode===1&&this.owner.display(0),this.stroke(o,c),this.cursorAt(o,c);else if(l==="test"){if(!this.owner.canTest()){this.drag=null;return}let d=this.ratio;this.rig.e.ch_begin((o-this.splitX)*d,c*d,Math.max(42,+Ae("brushSize").value)*d)?(this.owner.playback.interact(),this.owner.setPlaying(!0),this.cursorAt(o,c)):this.owner.tuning?h.kind="orbit":(this.owner.notify("Grab the selected region to pull it."),this.drag=null)}}),e.addEventListener("pointermove",a=>{if(!this.rig)return;this.dirty&&!t.size&&!this.owner.playing&&this.draw();let[o,c]=n(a),l=t.get(a.pointerId);if(e.classList.toggle("reference",o<this.splitX),!l){a.pointerType==="mouse"&&(this.owner.pinTool||!this.owner.tuning&&this.owner.tool!=="test")&&!this.owner.playing&&this.hitFace(o,c)>=0&&!a.shiftKey?this.cursorAt(o,c):this.cursor.hidden=!0;return}if(t.set(a.pointerId,[o,c]),t.size>1){let u=i();this.pan(u[0]-this.pinch[0],u[1]-this.pinch[1]),this.magnify(u[2]/this.pinch[2],u[0],u[1]),this.pinch=u;return}if(!this.drag)return;if(o<this.splitX&&!["pan","orbit","test"].includes(this.drag.kind)){this.cursor.hidden=!0;return}let h=o-l[0],d=c-l[1];switch(this.drag.kind){case"pan":this.pan(h,d);break;case"orbit":this.turn(-h*.007,d*.007);break;case"test":this.rig.e.ch_pull((o-this.drag.x)*this.pickRatio,(c-this.drag.y)*this.pickRatio),this.cursorAt(o,c);break;case"smooth":{let u=Math.hypot(h,d),p=this.drag.untilDab;for(;p<=u;p+=this.drag.spacing)this.stroke(l[0]+h*p/u,l[1]+d*p/u);this.drag.untilDab=p-u,this.cursorAt(o,c);break}default:{let u=Math.min(24,Math.max(1,Math.ceil(Math.hypot(h,d)/Math.max(3,+Ae(this.owner.pinTool?"pinSize":"brushSize").value*.38))));for(let p=1;p<=u;p++)this.stroke(l[0]+h*p/u,l[1]+d*p/u);this.cursorAt(o,c)}}});let r=a=>{t.delete(a.pointerId),this.finish()};for(let a of["pointerup","lostpointercapture","pointercancel"])e.addEventListener(a,r);e.addEventListener("pointerleave",()=>this.cursor.hidden=!0),window.addEventListener("blur",()=>{t.clear(),this.finish()}),e.addEventListener("wheel",a=>{a.preventDefault(),this.magnify(Math.exp(-ul(a.deltaY,-180,180)*.00165),...n(a))},{passive:!1})}};var pr=s=>document.getElementById(s),Zd="softlab.layout";function $d(s){let e=document.documentElement,t=s.view,n=pr("rigTools"),i=document.querySelectorAll("[data-switch-view]"),r=document.querySelector('meta[name="theme-color"]'),a=pr("floorGrid"),o=pr("motionClock"),c,l,h,d,u=Promise.resolve();try{l=window.localStorage.getItem(Zd)}catch{}function p(){t.floorKey=t.overlayKey=t.pickKey=null,t.cursor.hidden=!0,t.dirty=!0,h=null}function f(g){let b=g!=="classic";t.blender=b,e.dataset.layout=b?"blender":"classic",r.content=b?"#232323":"#101419";for(let y of i){let v=b?"Classic view":"Blender view";y.querySelector("span").textContent=v,y.title="Switch to "+v}let m=pr(b?"brushCursor":"selectedRow");m.parentElement.insertBefore(n,m),t.grid=!b||a.getAttribute("aria-pressed")==="true",s.rig&&s.updateHint(),p()}for(let g of i)g.addEventListener("click",()=>{t.finish();let b=t.blender?"classic":"blender";f(b);try{window.localStorage.setItem(Zd,b)}catch{}c&&(u=u.then(()=>c.saveView(b)).catch(()=>{s.rig&&s.notify("View changed for this session. Could not save the layout preference.")}))});a.addEventListener("click",()=>{t.grid=!t.grid,a.setAttribute("aria-pressed",String(t.grid)),p()}),t.axesButtons=[...pr("axisNav").querySelectorAll("button")];for(let[g,b]of t.axesButtons.entries())b.addEventListener("click",()=>{if(!t.eye)return;let m=[t.eye[0],-t.eye[2],t.eye[1]][g]>.9999?-1:1;t.yaw=g===0?m*Math.PI/2:g===1&&m>0?Math.PI:0,t.pitch=g===2?m*Math.PI/2:0,p()});return f(l),{connect(g,b){(b==="classic"||b==="blender")&&(c=g,f(b))},updateClock(){if(!t.blender)return;let b=s.rig.action?.getClip().duration||0,m=b?s.time%b:s.time,y=Math.floor(m*100);y===h&&b===d||(h=y,d=b,o.textContent=(y/100).toFixed(2)+(b?" / "+b.toFixed(2):"")+" s")}}}var L=s=>document.getElementById(s),we=(s,e)=>L(s).addEventListener("click",e),mr=["brushSize","brushWeight","brushFalloff","smoothStrength",...Ue],ln=s=>s.toLocaleString("en-US");function eu(s){let e=L(s),t=+e.value;e.style.setProperty("--fill",100*(t-e.min)/(e.max-e.min)+"%"),e.closest("label").querySelector("output").textContent=s==="brushSize"?t+" px":Ta(s,t)}var tu=async s=>{let e=await fetch(s);if(!e.ok)throw new Error("Missing "+s+" in the add-on. Reinstall SoftLab from the ZIP.");return e.arrayBuffer()};function gr(s,e,t){let n=document.createElement("option");n.value=t,n.textContent=e,s.append(n)}function nu(s,e){let t=document.createElement("optgroup");return t.label=e,s.append(t),t}function Hg(s,e){for(let t of document.querySelectorAll("[data-"+s+"]"))t.setAttribute("aria-pressed",t.dataset[s]===String(e))}var Wa=class{constructor(){this.busy=!1,this.view=new ja(this),this.comparison=gl(this),hd(this),this.bind(),this.layout=$d(this),this.bonePaint=Xd(this),this.timeline=xd(this),this.playback=wd(this),this.overrides=Md(this),this.clothing=Rd(this),this.presets=Kd(this),this.projects=id(this)}notify(e){let t=L("rigNotice");t.textContent=e,t.hidden=!1,clearTimeout(this.timer),this.timer=setTimeout(()=>t.hidden=!0,3600)}status(e,t=!1){L("importMessage").hidden=!e,L("importMessage").textContent=e,L("importMessage").classList.toggle("error",t)}open(e=!1){this.status(""),L("importBox").classList.toggle("opening",e),L("importTitle").textContent=e?"Opening in SoftLab":"Open in SoftLab",L("dismissImport").hidden=!this.rig,L("replaceWarning").hidden=e||!this.regions?.hasWork,L("sampleLinkTip").hidden=e||!this.rig?.blenderLink,L("refreshGlb").hidden=e||!this.rig,L("importBox").open||L("importBox").showModal()}async load(e,t=e?null:"mica",n=!1){let i=t==="mica",r=e?.name||"Mica.glb";if(this.busy)return;this.open(!0),this.busy=!0,L("pickGlb").disabled=L("sampleRig").disabled=!0;let a=this.token=Symbol();try{let o,c;if(n&&(!this.rig||!/\.glb$/i.test(r)))throw Error("Choose the same character re-exported with new animations as a GLB.");if(e&&/\.softlab$/i.test(r)){this.status("Checking project and embedded character\u2026");let m=await $h(e);if(a!==this.token||!L("importBox").open)return;o=m.project,c=r,r=o.setup.file,e={name:r,size:m.source.byteLength,arrayBuffer:async()=>m.source}}if(e&&!/\.glb$/i.test(e.name))throw new Error("Choose a .glb character or a .softlab project.");if(e?.size>180*1024*1024)throw new Error("Please use a file under 180 MB.");this.status("Reading meshes and skin weights\u2026");let[l,h]=await Promise.all([e?e.arrayBuffer():tu(r),this.module||tu("character.wasm").then(m=>WebAssembly.compile(m))]);this.module=h;let d=await Vi.load(l,r,h);if(a!==this.token||!L("importBox").open){d.dispose();return}let u;try{if(n){let m=cd(this.rig,d,this.projects.snapshot());if(m.same){d.dispose(),this.open(),this.status("This GLB is identical. All regions and bakes are already current.");return}if(!ld(m,!!this.rig.blenderLink)){d.dispose(),this.open(),this.status("Animation update cancelled. Your current project is unchanged.");return}o=m.project}u=o?ed(d,o):new Qi(d)}catch(m){throw d.dispose(),m}this.rig?.blenderLink?.sync?.dispose(),this.releaseBakes?.(),this.rig?.dispose(),this.rig=d,this.timing=null,this.lastError=null,_r(d),document.title=d.fileName+" \xB7 SoftLab",L("fps").removeAttribute("title");for(let m of["characterApp","status","fps","guide","importGlb","saveProject","bakeGlb","switchView"])L(m).hidden=!1;this.regions=u,this.tool="paint",this.view.attach(d),this.time=0,this.playback.attach(),this.view.bones=!1,L("boneOverlay").disabled=!d.bones.length,L("boneOverlay").setAttribute("aria-pressed","false"),L("rigFileName").textContent=d.fileName,L("rigFileName").title=d.fileName,L("rigInfo").textContent=ln(d.n)+" vertices \xB7 "+ln(d.parts.length)+" meshes \xB7 "+ln(d.bones.length)+" bones";for(let m of mr)L(m).value=L(m).defaultValue;L("enableRig").checked=!0,L("soloPart").checked=!1,L("rigRate").value=1;let p=L("rigPart");p.replaceChildren();let f=nu(p,"Meshes");if(d.parts.forEach((m,y)=>gr(f,m.label,"mesh:"+y)),d.bones.length){let m=nu(p,"Bones \xB7 skin weights");d.bones.forEach((y,v)=>gr(m,y.userData.name||y.name||"Bone "+(v+1),"bone:"+v))}let g=L("rigMotion");g.replaceChildren(),gr(g,"Rest pose","rest"),gr(g,"Test sway","sway");let b=new Map;for(let m of d.clips)b.set(m.name,(b.get(m.name)||0)+1);for(let[m,y]of d.clips.entries()){let v=y.name||"Animation "+(m+1);gr(g,b.get(y.name)>1?m+1+" \xB7 "+v:v,"clip-"+m)}return i&&(p.value="mesh:2",d.partWeights("mesh:2","replace"),this.bonePaint.example()),this.solo(),this.showRegion(),this.overrides.render(),this.regionTab(!1),this.selectTool("paint"),this.display(0),this.setPlaying(!1),this.projects.activate(d,o,c),L("rigPanel").scrollTop=0,L("importBox").close(),L("rigNotice").hidden=!0,i?this.notify("Mica\u2019s belly is selected. Choose Hop and press C to compare."):d.bones.length?d.skipped||d.missingTexture?this.notify("Some textures were unavailable. Using material colours for those parts."):this.notify("Try a body preset in Physics or paint your own region."):this.notify("No skin found. Paint the static surface and preview it with Test sway."),o&&this.notify(n?"Animations updated. Save a new project to keep your changes.":"Project opened. Press Play to resume from the saved pose."),d}catch(o){this.token===a&&L("importBox").open&&(this.lastError="LOAD",this.open(),this.status("Could not open the file. "+o.message,!0))}finally{this.busy=!1,L("pickGlb").disabled=L("sampleRig").disabled=!1}}display(e){this.view.mode=e,Hg("display",e),L("weightKey").hidden=e===1,this.view.dirty=!0}selectTool(e){this.clothing.stop(),!(e==="test"&&!this.canTest())&&(this.view.drag&&this.view.finish(),this.tool=e,(e!=="test"||this.view.blender)&&this.regionTab(!1),this.updateHint(),L("opacityRow").hidden=e!=="paint",L("smoothRow").hidden=e!=="smooth",L("falloffRow").hidden=L("symmetryRow").hidden=e==="test",L("toolTipText").hidden=e!=="test",L("radiusCaption").textContent=e==="test"?"Grab radius":"Brush radius",L("brushSize").setAttribute("aria-label",L("radiusCaption").textContent),e==="test"?(this.display(1),this.rig.totalSelected&&this.setPlaying(!0)):(this.setPlaying(!1),this.view.mode===1&&this.display(0)),this.view.cursor.hidden=!0,this.view.dirty=!0)}setPlaying(e){e&&this.clothing.stop(),e&&(this.frameWindow??(this.frameWindow=new Ca)).reset(),this.playing=e,this.playback?.playing(e),this.acc=0,this.last=this.fpsSince=performance.now(),this.frames=0,this.simMs=0,this.viewMs=0,L("rigPlay").innerHTML=os(e?"pause":"play"),L("rigPlay").setAttribute("aria-label",e?"Pause":"Play"),L("status").classList.toggle("paused",!e),this.view.dirty=!0,L("state").textContent=e?"Running":"Paused",L("fps").textContent="\u2014 FPS"}updateHint(){let e=this.rig.totalSelected&&this.regions.current.enabled&&L("enableRig").checked,t=this.tuning?e?"test":"orbit":this.tool;L("rigStage").dataset.tool=t;for(let r of L("rigTools").querySelectorAll("button"))r.setAttribute("aria-pressed",String(r.dataset.tool===(this.view.blender?t:this.tool))),r.dataset.tool===this.tool&&(L("toolName").textContent=r.textContent);let n={test:"Pull the selected region",paint:"Paint on the model",erase:"Erase on the model",smooth:"Brush over an edge to blend weights",orbit:"Drag to orbit"},i=this.rig.symmetry&&(t==="paint"||t==="erase"||t==="smooth");L("rigHint").textContent=(i?"X Symmetry  \xB7  ":"")+n[t]+(t==="orbit"?"":"  \xB7  Drag background to orbit")+"  \xB7  Shift + drag to pan",this.comparison.active&&(L("rigHint").textContent=t==="orbit"?"Orbit either view  \xB7  Shift + drag to pan  \xB7  C to close comparison":(i?"X Symmetry  \xB7  ":"")+n[t]+" on the right  \xB7  Orbit on the left  \xB7  C to exit"),this.pinTool&&(L("rigHint").textContent=(this.pinTool==="pin"?"Paint":"Erase")+" pins on the selected fabric"+(this.comparison.active?" on the right":"")+"  \xB7  Shared across clips  \xB7  Right-drag to orbit"),this.comparison.holding&&(L("rigHint").textContent="Original animation  \xB7  Release to return")}regionTab(e){this.tuning=e,this.updateHint(),this.view.cursor.hidden=!0,L("regionSelection").hidden=e,L("regionPhysics").hidden=!e,L("editWeights").setAttribute("aria-pressed",String(!e)),L("editPhysics").setAttribute("aria-pressed",String(e))}showRegion(){this.clothing.render();let e=this.regions,t=e.current;L("brushSymmetry").checked=t.parameters.brushSymmetry;for(let o of mr)L(o).value=t.parameters[o];this.parameters(),L("characterApp").style.setProperty("--activeRegion",t.color),L("weightName").textContent=t.name,L("physicsName").textContent=t.name,L("physicsName").title=t.name;let n=L("regionList"),i=n.scrollTop;n.replaceChildren();for(let[o,c]of e.items.entries()){let l=e.index===o,h=document.createElement("div");h.className="regionRow"+(l?" chosen":""),h.style.setProperty("--swatch",c.color);let d=document.createElement("button");d.className="selectRegion",d.setAttribute("aria-pressed",String(l)),d.setAttribute("aria-label","Select "+c.name),d.title=c.name;let u=document.createElement("span"),p=document.createElement("span");if(u.className="regionLabel",u.textContent=c.name,p.className="regionCount",d.append(u,p),d.onclick=()=>{l||(this.view.finish(),e.select(o),!this.tuning&&this.tool==="test"&&(!c.enabled||!c.count)&&this.selectTool("paint"),this.showRegion(),n.querySelector(".chosen .selectRegion").focus({preventScroll:!0}))},h.append(d),l)for(let[b,m]of[["Rename","pencil"],["Delete","trash"]]){if(b==="Delete"&&e.items.length===1)continue;let y=document.createElement("button");y.className="regionAction region"+b,y.title=b+" region",y.setAttribute("aria-label",b+" region"),y.innerHTML=os(m),y.onclick=()=>this.editRegion(b==="Delete"),h.append(y)}let f=document.createElement("label");f.className="toggle",f.title="Enable physics for "+c.name,f.innerHTML='<input type="checkbox" role="switch"><span class="track"></span>';let g=f.firstElementChild;g.setAttribute("aria-label",f.title),g.checked=c.enabled,g.onchange=()=>{if(this.view.finish(),e.enable(o,g.checked),l&&!c.enabled&&this.tool==="test"&&!this.tuning){let b=this.playing;this.selectTool("paint"),this.setPlaying(b)}this.refreshCount()},h.append(f),n.append(h)}n.scrollTop=i;let r=n.children[e.index],a=r.getBoundingClientRect().top-n.getBoundingClientRect().top;a<0?n.scrollTop+=a:a+r.offsetHeight>n.clientHeight&&(n.scrollTop+=a+r.offsetHeight-n.clientHeight),L("addRegion").disabled=e.items.length>=nn,L("addRegion").title="Create a new empty region (up to "+nn+")",this.refreshCount()}editRegion(e){this.view.finish();let t=this.regions.current;this.deleting=e,L("regionTitle").textContent=e?"Delete region?":"Rename region",L("regionPrompt").hidden=!e,L("regionPrompt").textContent="Remove \u201C"+t.name+"\u201D and its weights and settings? Other regions will be kept.",L("regionError").hidden=!0,L("confirmRegion").textContent=e?"Delete":"Rename",L("confirmRegion").classList.toggle("danger",e);let n=L("regionName");n.hidden=n.disabled=e,n.value=t.name,L("regionDialog").showModal(),e?L("cancelRegion").focus():n.select()}refreshCount(){let e=this.rig.totalSelected,t=this.regions,n=t.current;this.updateHint(),this.bonePaint.refresh(),L("selectionCount").textContent=ln(e)+" selected \xB7 "+(100*e/this.rig.n).toFixed(1)+"%",L("clearMask").disabled=L("smoothMask").disabled=L("frameMask").disabled=!e,L("undoMask").disabled=!n.undo.length,L("redoMask").disabled=!n.redo.length;let i=L("enableRig").checked,r=!t.surface?.muted&&t.surfaceStats?.loose;L("simulatedCount").textContent=i?r?ln(t.simulated)+" painted \xB7 "+ln(r)+" cloth":ln(t.simulated)+" simulated":"Physics off",L("simulatedCount").title="Painted and loose vertex counts can overlap",L("regionState").hidden=i&&n.enabled&&!!e,L("regionState").textContent=i?n.enabled?e?"":r?"Clothing runs without paint. Paint this region to add body motion.":this.rig.bones.length?"Choose a body preset, or paint in Selection.":"Use Selection to paint this region.":"This region is muted. Use its switch to enable it.":"Turn on All physics to preview your settings.";for(let[a,o]of t.items.entries()){let c=L("regionList").children[a];c.classList.toggle("muted",!o.enabled);let l=c.querySelector(".regionCount");l.textContent=o.enabled?o.count?ln(o.count):"Empty":"Off",l.title=ln(o.count)+" selected vertices"}this.view.dirty=!0}commit(e){this.regions.record(e)}modify(e){this.view.finish(),this.setPlaying(!1);let t=this.rig,n=t.mask.slice(),i=t.maskVersion;e(),i===t.maskVersion&&t.updateWeights(),n.some((r,a)=>r!==t.mask[a])&&this.commit(n),this.tool==="test"&&this.selectTool("paint"),this.refreshCount(),this.view.mode===1&&this.display(0)}history(e){this.view.finish(),this.setPlaying(!1),this.regions.history(e),this.tool==="test"&&this.selectTool("paint"),this.refreshCount(),this.display(0)}solo(){let[e,t]=L("rigPart").value.split(":");L("soloPart").disabled=e!=="mesh",e!=="mesh"&&(L("soloPart").checked=!1),this.rig.isolate(L("soloPart").checked?Number(t):-1),this.view.dirty=!0}readPhysics(){let e=this.regions.response(this.regions.current);for(let t of Ue){let n=L(t),i=+n.step;n.value=+(Math.round(e[t]/i)*i).toFixed(4),eu(t)}}showPhysics(){this.readPhysics(),this.bonePaint.refreshBatch(),this.presets.reflect(),this.view.dirty=!0}parameters(e){for(let a of mr)eu(a);let t=Object.fromEntries(mr.map(a=>[a,+L(a).value]));t.brushSymmetry=L("brushSymmetry").checked;let n=t.brushFalloff;L("characterApp").style.setProperty("--brushCore",100-n+"%"),L("brushFalloff").setAttribute("aria-valuetext",n===0?"0%, hard edge":n===100?"100%, soft from the centre":n+"% of the radius");let i=t.brushSize*n/100;this.view.cursor.classList.toggle("feathered",i>=3&&t.brushSize-i>=3);let r=this.regions.current;if(this.regions.animated&&Ve(r))for(let a of Ue)t[a]=r.parameters[a];this.regions.setParameters(t,e),this.regions.animated&&this.readPhysics(),this.bonePaint.refreshBatch(),this.presets.reflect(),this.view.dirty=!0}restart(){this.clothing.stop(),this.frameWindow?.reset(),this.presets.finishBlend();let e=this.regions.profiles.active;this.time=0,this.acc=0,this.rig.changeMotion(L("rigMotion").value),this.clothing.render(),this.refreshCount(),this.playback.restart(),e!==this.regions.profiles.active&&(this.presets.scopeChanged(),this.showRegion()),this.timeline.sync(),this.overrides.render(),this.updateHint(),this.view.dirty=!0}canTest(){return this.rig.totalSelected?this.regions.current.enabled?L("enableRig").checked?!0:(this.notify("Enable soft-body physics to test the selection."),!1):(this.notify("Turn on the selected region to test it."),!1):(this.notify(this.regions.surfaceStats?.loose?"Play or scrub to test clothing. Pull and Nudge need a painted region.":"Paint a region or select a part first."),!1)}nudge(){this.canTest()&&(this.playback.interact(),this.rig.e.ch_kick(1.12,3.38,.45),this.setPlaying(!0))}advance(e){if(this.playback.advance(e))return;let t=L("enableRig").checked;if(!this.timeline.advance(e,t)){if(t&&!this.regions.surface?.muted&&(Ze(this.regions)||An(this.regions)||this.regions.surfaceStats?.loose||this.regions.surface?.contact?.swept&&this.regions.surface.contact.mode!=="off")&&e>1){for(let n=1;n<e;++n)this.time+=1/120,this.rig.motion!=="rest"&&this.rig.poseAt(this.time,!0),this.rig.e.ch_bake_step();e=1}this.time+=e/120,this.rig.motion!=="rest"&&this.rig.poseAt(this.time),t?this.rig.e.ch_advance(e):this.rig.e.ch_follow(),this.timeline.position()}++this.rig.shapeVersion,this.view.dirty=!0}frame(e){if(!this.baking)try{if(this.presets.flushBlend(),this.playback.pump())this.acc=0;else if(this.playing){this.acc=Math.min(20,this.acc+jg(e-this.last)*.12*+L("rigRate").value);let t=Math.min(20,Math.floor(this.acc));if(t>0){let n=performance.now();this.advance(t),this.simMs+=performance.now()-n,this.acc-=t}}if(this.last=e,this.view.dirty){let t=performance.now();if(this.regions?.surface?.contact&&!L("enableRig").checked&&this.rig.e.ch_follow(),this.view.draw(),this.playing){let n=this.view.el;document.hidden?this.frameWindow?.reset():this.frameWindow?.draw(e,this.comparison.active?2:1,n.width,n.height)}this.clothing.reportContacts(e),this.layout.updateClock(),this.viewMs+=performance.now()-t,++this.frames}if(this.playing&&e-this.fpsSince>800){let t=this.frames*1e3/(e-this.fpsSince);this.frames&&(this.timing={fps:t,sim:this.simMs/this.frames,draw:this.viewMs/this.frames,panes:this.comparison.active?2:1,window:this.frameWindow?.summary()}),L("fps").textContent=Math.round(t)+" FPS",this.frames&&(L("fps").title="CPU time per frame \xB7 Animation and physics "+(this.simMs/this.frames).toFixed(1)+" ms \xB7 Drawing and submission "+(this.viewMs/this.frames).toFixed(1)+" ms. GPU execution and display time are excluded.");let n=Math.min(46,90*+L("rigRate").value);this.view.quality==="auto"&&t<n&&(this.view.autoFast=!0),this.frames=0,this.simMs=0,this.viewMs=0,this.fpsSince=e}}catch(t){this.view.dirty=!1,this.playback.cancel(),this.setPlaying(!1),this.lastError="PREVIEW",this.notify("Preview stopped. "+t.message),console.error(t)}}save(){this.view.finish();let e=this.rig,t={...this.regions.save(),motion:e.motion,rate:L("rigRate").value,enabled:L("enableRig").checked},n=document.createElement("a");n.download=e.fileName.replace(/\.glb$/i,"")+".softlab.json",n.href=URL.createObjectURL(new Blob([JSON.stringify(t)],{type:"application/json"})),n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),5e3)}async restore(e){let t=this.rig;try{if(e.size>2097152+nn*4*Math.ceil(4*t.n/3))throw Error("Choose a SoftLab setup JSON.");let n=JSON.parse(await e.text());if(this.rig!==t||!t||L("bakeDialog").open)return;this.view.finish(),this.regions.load(n),this.projectBake.restore(null),this.showSetup(n),this.projects.edited(),this.notify("Setup loaded. Press play to preview.")}catch(n){this.notify(n.message)}}showSetup(e){if(this.setPlaying(!1),this.selectTool("paint"),this.display(0),L("enableRig").checked=e.enabled!==!1,[...L("rigMotion").options].some(t=>t.value===e.motion))L("rigMotion").value=e.motion;else if(this.regions.blendTracks.length||this.regions.profiles.entries.size){let t=[...L("rigMotion").options],n=t.find(i=>i.value.startsWith("clip-")&&this.regions.profiles.forId(Ie(this.rig,i.value)?.id))||t.find(i=>i.value.startsWith("clip-")&&xt(this.rig,i.value))||t.find(i=>xt(this.rig,i.value));n&&(L("rigMotion").value=n.value)}[...L("rigRate").options].some(t=>t.value===e.rate)&&(L("rigRate").value=e.rate),L("soloPart").checked=!1,this.solo(),this.showRegion(),this.restart()}bind(){Hd(this),we("editWeights",()=>{this.view.finish(),this.tool==="test"&&(!this.regions.current.enabled||!this.rig.totalSelected||!L("enableRig").checked)&&this.selectTool("paint"),this.regionTab(!1)}),we("editPhysics",()=>{this.view.finish(),this.regionTab(!0)}),we("regionGuide",()=>L("rigHelp").showModal()),we("addRegion",()=>{this.view.finish(),this.regions.add(),this.selectTool("paint"),this.showRegion(),this.notify("Choose a body preset in Physics to auto-paint, or use a brush.")}),we("cancelRegion",()=>L("regionDialog").close()),L("regionForm").onsubmit=t=>{t.preventDefault();try{this.deleting?this.regions.remove():this.regions.rename(L("regionName").value)}catch(n){L("regionError").textContent=n.message,L("regionError").hidden=!1;return}L("regionDialog").close(),!this.tuning&&this.tool==="test"&&(!this.regions.current.enabled||!this.regions.current.count)&&this.selectTool("paint"),this.showRegion()},L("rigQuality").onchange=()=>{this.view.quality=L("rigQuality").value,this.view.autoFast=this.rig.f>5e5,this.view.dirty=!0,this.frames=0,this.simMs=0,this.viewMs=0,this.fpsSince=performance.now()},we("importGlb",()=>this.open()),we("pickGlb",()=>L("glbFile").click()),we("sampleRig",()=>this.load(null,"mica")),we("dismissImport",()=>{this.rig&&L("importBox").close()}),L("importBox").addEventListener("cancel",t=>{this.rig||t.preventDefault()}),L("importBox").addEventListener("close",()=>this.token=null),L("glbFile").onchange=t=>{let n=t.target.files[0];t.target.value="",n&&this.load(n)},we("loadSetup",()=>L("jsonFile").click()),L("jsonFile").onchange=t=>{let n=t.target.files[0];t.target.value="",n&&this.restore(n)},we("saveSetup",()=>this.save()),we("guide",()=>L("rigHelp").showModal()),we("closeRigHelp",()=>L("rigHelp").close());for(let t of document.querySelectorAll("[data-tool]"))t.onclick=()=>this.selectTool(t.dataset.tool);for(let t of document.querySelectorAll("[data-display]"))t.onclick=()=>{this.comparison.chooseMode(),this.display(+t.dataset.display)};we("boneOverlay",()=>{this.view.bones=!this.view.bones,L("boneOverlay").setAttribute("aria-pressed",this.view.bones),this.view.dirty=!0}),we("rigFit",()=>this.view.home()),we("rigIn",()=>this.view.magnify(1.28)),we("rigOut",()=>this.view.magnify(1/1.28)),we("frameMask",()=>this.view.focus()),we("undoMask",()=>this.history(!1)),we("redoMask",()=>this.history(!0)),we("clearMask",()=>this.modify(()=>this.rig.mask.fill(0))),we("smoothMask",()=>this.modify(()=>this.rig.e.ch_smooth()));for(let[t,n]of[["replacePart","replace"],["addPart","add"],["removePart","subtract"]])we(t,()=>this.modify(()=>this.rig.partWeights(L("rigPart").value,n)));L("rigPart").onchange=L("soloPart").onchange=()=>this.solo(),L("rigMotion").onchange=()=>{this.restart(),this.setPlaying(!0)},L("enableRig").onchange=()=>{this.clothing.stop(),this.view.finish(),this.regions.notifyChange(),this.rig.e.ch_reset(),L("enableRig").checked||this.rig.e.ch_follow(),this.playback.resume(),this.refreshCount(),++this.rig.shapeVersion,this.view.dirty=!0};for(let t of mr)L(t).oninput=()=>this.parameters(Ue.includes(t)?this.presets.keepPair():void 0);L("brushSymmetry").onchange=()=>{this.view.finish(),this.parameters(),this.updateHint(),this.view.cursor.hidden||this.view.cursorAt(this.view.cursorX,this.view.cursorY),this.rig.symmetry&&!this.rig.mirrorPairs&&this.notify("No matching left and right vertices found. Strokes will stay on one side.")},we("rigPlay",()=>this.setPlaying(!this.playing)),we("rigStep",()=>{this.playback.step(1)||(this.setPlaying(!1),this.advance(1))}),we("rigRestart",()=>this.restart()),we("nudge",()=>this.nudge()),we("resetRig",()=>{this.presets.reset(),this.notify("Physics reset for "+this.regions.current.name+".")}),document.addEventListener("dragover",t=>{t.dataTransfer.types.includes("Files")&&(t.preventDefault(),L("dropOverlay").hidden=!!document.querySelector("dialog[open]"),L("pickGlb").classList.add("dragging"))});let e=()=>{L("dropOverlay").hidden=!0,L("pickGlb").classList.remove("dragging")};document.addEventListener("dragleave",t=>{t.relatedTarget||e()}),document.addEventListener("drop",t=>{if(t.preventDefault(),e(),L("regionDialog").open||L("bakeDialog").open||L("presetDialog").open||L("boneDialog").open)return;let n=t.dataTransfer.files[0];if(n){if(this.rig&&/\.json$/i.test(n.name)){this.restore(n);return}if(this.regions?.hasWork&&!L("importBox").open){this.open(),this.status("Drop the file here again to replace the current project.");return}this.load(n)}}),window.addEventListener("keydown",t=>{if(!this.rig||document.querySelector("dialog[open]")||t.altKey||t.target===L("keySeconds")||t.target===L("previewTime")||t.target===L("frameNumber")||t.target===L("previewFps"))return;let n=t.key.toLowerCase();if(this.pinTool&&n==="escape"){t.preventDefault(),this.clothing.stop();return}if(n==="escape"&&this.playback.cancel()){t.preventDefault();return}if(t.ctrlKey||t.metaKey){if(n==="s"||n==="o"){t.preventDefault(),t.repeat||L(n==="s"?"saveProject":"importGlb").click();return}if(n==="z"||n==="y"){t.preventDefault();let a=n==="y"||t.shiftKey;L(this.pinTool?a?"redoPins":"undoPins":a?"redoMask":"undoMask").click()}return}let i=t.target===L("rigMotion")&&(n==="c"||n==="o");if(t.target.matches("select")&&!i||n===" "&&t.target.matches("button,input,summary")&&t.target!==L("motionScrub")&&t.target!==L("keyTime"))return;if(["c","o","escape"].includes(n)){t.preventDefault(),i&&L("rigScene").focus({preventScroll:!0}),this.comparison.key(t);return}["1","2","3"].includes(n)&&this.comparison.chooseMode();let r={b:()=>this.selectTool("paint"),e:()=>this.selectTool("erase"),s:()=>this.selectTool("smooth"),x:()=>{!t.repeat&&!this.tuning&&this.tool!=="test"&&!this.view.drag&&L("brushSymmetry").click()},t:()=>this.selectTool("test"),n:()=>this.nudge(),f:()=>this.view.home(),r:()=>this.restart()," ":()=>this.setPlaying(!this.playing),".":()=>L("rigStep").click(),",":()=>this.playback.step(-1),"[":()=>this.playback.stepFrame(-1),"]":()=>this.playback.stepFrame(1),1:()=>this.display(0),2:()=>this.display(1),3:()=>this.display(2),"?":()=>L("rigHelp").showModal(),"=":()=>this.view.magnify(1.2),"+":()=>this.view.magnify(1.2),"-":()=>this.view.magnify(1/1.2)}[n];r&&(t.preventDefault(),r())})}};function jg(s){return Math.min(100,Math.max(0,s))}async function Wg(){let s=pl();if(!s)return;let e=document.getElementById("blenderLaunch");e.textContent="Connecting to Blender\u2026";try{let i=document.createElement("template");if(i.innerHTML=await s.panel(),!i.content.querySelector("#characterApp")||i.content.querySelector("script,iframe,object"))throw Error("Invalid editor panel. Reinstall the Blender add-on.");e.replaceWith(i.content)}catch(i){e.textContent=i.message;return}qd();let t=new Wa;function n(i){t.rig&&t.frame(i),requestAnimationFrame(n)}document.addEventListener("visibilitychange",()=>{t.last=t.fpsSince=performance.now(),t.frames=t.acc=0}),requestAnimationFrame(n),await ml(t,s)}Wg();})();
