/*! Licenses in THIRD_PARTY.txt */
(()=>{var fr=r=>document.getElementById(r);function al(r,e,t,n){let i=r.regions,s=fr("regionSync"),a=fr("syncNow");s.hidden=!1;let o=t.revision||0,c,l,h=!1,d=!1,u=!1,p=!1,f=!1,g=n.sync?.revision||0;function b(w,E=!1){u||(fr("syncStatus").textContent=w,s.classList.toggle("warning",E))}function m(w){p=!0,clearTimeout(c),clearTimeout(l),i.onChange=null,b(w,!0),a.hidden=!0}if(t.warning||n.detached){m(t.warning||"Send the character again to reconnect.");return}if(t.setup)try{i.loadLinked(t),r.showSetup(t.setup),r.notify("Regions restored from Blender.")}catch(w){m("Unable to restore regions. Previous setup protected. "+w.message);return}let y=()=>b("Regions synced \xB7 Save .blend");function _(w){if(!(u||p)){if(w.detached){m("Project changed. Send the character again.");return}h||d||f||w.sync?.revision>=o&&(clearTimeout(l),g=w.sync.revision,g>o?m("Another tab synced changes. Reopen before editing."):w.sync.error?b(w.sync.error,!0):o&&y())}}function x(){clearTimeout(l),!(u||p||f||g>=o)&&(l=setTimeout(async()=>{try{_(await e.info()),!h&&!d&&x()}catch{b("Sync unconfirmed. Retry or use Save setup.",!0)}},420))}async function v(){if(clearTimeout(c),!(!h||d||u||p)){d=!0,f=!1,h=!1,b("Syncing regions\u2026");try{let w=i.linkedDocument(o+1,fr("enableRig").checked);o=(await e.saveRegions(w)).revision,x()}catch(w){f=!0,b(w.message+" Use Save setup to keep a backup.",!0)}finally{d=!1,h&&v()}}}function M(){h=!0,b("Syncing regions\u2026"),clearTimeout(c),c=setTimeout(v,380)}function S(){document.hidden&&v()}function A(w){(h||d||f)&&(v(),w.preventDefault(),w.returnValue="")}a.hidden=!1,a.onclick=()=>{r.view.finish(),h=!0,v()},i.onChange=M,window.addEventListener("blur",v),window.addEventListener("beforeunload",A),document.addEventListener("visibilitychange",S),e.sync={flush:v,check:_,dispose(){v(),u=!0,clearTimeout(c),clearTimeout(l),window.removeEventListener("blur",v),window.removeEventListener("beforeunload",A),document.removeEventListener("visibilitychange",S),i.onChange=null,a.onclick=null}},o>g?(b("Syncing regions\u2026"),x()):n.sync?.error?b(n.sync.error,!0):t.setup?b("Regions restored"):b("Region sync ready")}var pr=r=>document.getElementById(r);function Yd(){if(location.hostname!=="127.0.0.1"||location.protocol!=="http:")return null;let r=location.hash.slice(1);try{return/^[A-Za-z0-9_-]{43}$/.test(r)&&(sessionStorage.setItem("softlab-session",r),history.replaceState(null,"",location.pathname)),sessionStorage.getItem("softlab-session")}catch{return r||null}}function mr(r){let e=r?.blenderLink,t=pr("blenderState");if(t.hidden=!e,!e){pr("regionSync").hidden=!0;return}t.classList.toggle("lost",!e.online),t.textContent=e.online?"Blender connected":"Blender offline \xB7 Download GLB available"}function Jd(r,e=fetch){async function t(n,i={}){let s;try{s=await e(n,{...i,cache:"no-store",mode:"same-origin",credentials:"omit",redirect:"error",headers:{...i.headers,"X-SoftLab-Session":r}})}catch{throw Error("Blender is unavailable. Reopen the editor from its SoftLab panel.")}if(!s.ok){let a=await s.json().catch(()=>({}));throw Error(a.error||"Could not reach the Blender session.")}return s}return{online:!0,async panel(){return(await t("/panel")).text()},async info(){return(await t("/session")).json()},async saveView(n){await t("/view",{method:"POST",headers:{"Content-Type":"text/plain"},body:n,keepalive:!0})},async presets(){return(await t("/presets")).json()},async savePresets(n){return(await t("/presets",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)})).json()},async source(){return(await t("/source.glb")).arrayBuffer()},async project(){return(await t("/project.softlab")).blob()},async recovery(n,i="",s){let a={"X-SoftLab-Revision":i||"empty"};return n==="read"?(await t("/recovery.softlab",{headers:a})).blob():n==="info"?(await t("/recovery")).json():(await t(n==="discard"?"/recovery/discard":"/recovery",{method:"POST",headers:{...a,"Content-Type":"application/octet-stream"},body:s})).json()},async regions(){return(await t("/regions")).json()},async saveRegions(n){return(await t("/regions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)})).json()},async send(n,i,s,a=null){return(await t("/bake",{method:"POST",headers:{"Content-Type":"model/gltf-binary","X-SoftLab-Fps":String(i),"X-SoftLab-Loop":s?"1":"0",...Number.isInteger(a)?{"X-SoftLab-Source":String(a)}:{}},body:n})).json()}}}function ol(){let r=Yd();return r?Jd(r):null}async function cl(r,e){r.open(!0),r.status("Connecting to Blender\u2026");try{let t=await e.info();if(!pr("importBox").open||r.busy||r.rig)return;r.layout.connect(e,t.layout),await r.projects.recovery.connect(e.recovery),await r.presets.connect(t.presets?e:null);let n=t.regions?await e.regions().catch(()=>({warning:"Setup unavailable. Reopen to sync regions."})):null,i=t.project?Object.assign(await e.project(),{name:t.name}):{name:t.name,size:t.size,arrayBuffer:()=>e.source()};if(r.rig||r.busy||!pr("importBox").open)return;let s=await r.load(i,t.sample);if(!s||r.rig!==s)return;document.title=t.name+" \xB7 SoftLab for Blender",e.canApply=t.canApply===!0,e.target=t.target,e.detached=!!t.detached,e.staged=t.staged||[],e.receipts=t.receipts||{},s.blenderLink=e,mr(s),n&&al(r,e,n,t),r.overrides.render(),r.playback.refreshFrames(),r.projects.recovery.available&&r.notify("A local recovery copy is available in Open.");let a=async()=>{if(r.rig?.blenderLink!==e){clearInterval(o),window.removeEventListener("focus",a);return}if(!document.hidden){try{let c=await e.info();e.detached=!!c.detached,e.staged=c.staged||[],e.receipts=c.receipts||{},e.sync?.check(c),e.online=!0}catch{e.online=!1}r.rig?.blenderLink===e&&mr(r.rig)}},o=setInterval(a,15e3);window.addEventListener("focus",a)}catch(t){!r.rig&&!r.busy&&(r.open(),r.status(t.message,!0))}}var Bt=r=>document.getElementById(r);function Qd(r,e,t,n){if(!t||n||r<2)return[{x:0,width:r,original:n}];let i=Math.min(r-1,Math.max(1,Math.round(r*e)));return[{x:0,width:i,original:!0},{x:i,width:r-i,original:!1}]}function ll(r){let e=r.view,t=Bt("rigStage"),n=Bt("splitHandle"),i=Bt("compareView"),s=Bt("holdOriginal"),a=Bt("physicsBadge"),o=!1,c=!1,l=.5,h=null,d=null,u=()=>!r.rig||r.baking||e.pointers.size||e.drag||document.querySelector("dialog[open]");function p(){e.pickKey=e.floorKey=e.overlayKey=null,e.cursor.hidden=!0,e.dirty=!0,t.classList.toggle("comparing",o&&!c),t.classList.toggle("peeking",c),i.setAttribute("aria-pressed",String(o)),s.setAttribute("aria-pressed",String(c)),Bt("compareLabels").hidden=!(o||c),n.hidden=a.hidden=!o||c,Bt("originalBadge").textContent=c?"Original \xB7 No physics":"Without physics",r.rig&&r.tool&&r.updateHint()}function f(x){let v=Math.min(70,Math.max(30,Math.round(x)));l=v/100,t.style.setProperty("--split",v+"%"),n.setAttribute("aria-valuenow",String(v)),n.setAttribute("aria-valuetext",v+"% original, "+(100-v)+"% simulation"),e.cursor.hidden=!0,e.dirty=!0}function g(){u()||c||d!==null||(o=!o,o?(h=e.mode,r.display(1)):(h!==null&&e.mode===1&&r.display(h),h=null),p())}function b(x){x===c||x&&(u()||d!==null)||(c=x,p())}i.addEventListener("click",x=>{g(),x.detail>0&&e.el.focus({preventScroll:!0})}),s.addEventListener("pointerdown",x=>{x.button===0&&(s.setPointerCapture(x.pointerId),b(!0))});for(let x of["lostpointercapture","pointercancel","pointerup","blur"])s.addEventListener(x,()=>b(!1));let m=x=>x.key===" "||x.key==="Enter";s.addEventListener("keydown",x=>{m(x)&&(x.preventDefault(),b(!0))}),s.addEventListener("keyup",x=>{m(x)&&b(!1)}),window.addEventListener("keyup",x=>{x.key.toLowerCase()==="o"&&b(!1)});let y=()=>{d!==null&&(e.dirty=!0),d=null,n.classList.remove("dragging"),b(!1)};window.addEventListener("blur",y),document.addEventListener("visibilitychange",y);let _=x=>{let v=e.el.getBoundingClientRect();v.width&&f((x.clientX-v.left)*100/v.width)};n.addEventListener("pointerdown",x=>{x.button!==0||u()||d!==null||(n.setPointerCapture(x.pointerId),d=x.pointerId,n.classList.add("dragging"),_(x))}),n.addEventListener("pointermove",x=>{x.pointerId===d&&_(x)});for(let x of["lostpointercapture","pointercancel","pointerup"])n.addEventListener(x,v=>{v.pointerId===d&&y()});return n.addEventListener("dblclick",()=>f(50)),n.addEventListener("keydown",x=>{let v=x.shiftKey?10:2,M={ArrowLeft:l*100-v,ArrowRight:l*100+v,Home:30,End:70,Enter:50}[x.key];M!==void 0&&(x.preventDefault(),f(M))}),{get active(){return o&&!c},get holding(){return c},get resizing(){return d!==null},snapshot(){return{compare:o,split:Math.round(l*100)}},restore(x){o=x.compare,c=!1,h=null,f(x.split),p()},panes(x){if(o&&!c){let v=Bt("enableRig").checked&&!!(r.regions.simulated||r.regions.surfaceStats?.loose||r.regions.surface?.contact?.mode==="correct"),M=v?"With physics":Bt("enableRig").checked?"No active region":"Physics off";a.textContent!==M&&(a.textContent=M,a.classList.toggle("inactive",!v))}return Qd(x,l,o,c)},key(x){x.repeat||(x.key.toLowerCase()==="o"?b(!0):x.key==="Escape"?c?b(!1):o&&g():g())},reset(){o=c=!1,h=d=null,n.classList.remove("dragging"),f(50),p()},chooseMode(){h=null}}}var Zd=Uint32Array.from({length:256},(r,e)=>{for(let t=0;t<8;++t)e=e&1?e>>>1^3988292384:e>>>1;return e});function Oa(r){return r.length>0&&r.length<65535&&r.reduce((e,t)=>e+t.blob.size+76+2*t.job.filename.length,22)<=134217728}async function hl(r,e,t=()=>{}){if(!Oa(r))throw Error("Use the individual Save GLB buttons for this batch.");let n=new Set;for(let{job:i}of r){if(!/^SoftLab-[a-zA-Z0-9_-]+\.glb$/.test(i.filename)||n.has(i.filename))throw Error("These files need distinct GLB filenames.");n.add(i.filename)}return Ga(r.map(({job:i,blob:s})=>[i.filename,s]),e,t)}function za(r,e){for(let t=0;t<e.length;++t)r=r>>>8^Zd[(r^e[t])&255];return r}async function Ga(r,e,t=()=>{}){let n=[],i=[],s=0,a=0;for(let[l,[h,d]]of r.entries()){let u=new TextEncoder().encode(h),p=-1;for(let y=0,_=1024*1024;y<d.size;y+=_){let x=new Uint8Array(await d.slice(y,y+_).arrayBuffer());if(e?.aborted)throw new DOMException("Cancelled","AbortError");p=za(p,x),t((l+Math.min(1,(y+_)/d.size))/r.length)}let f=new Uint8Array(30),g=new DataView(f.buffer);g.setUint32(0,67324752,!0),g.setUint16(4,20,!0),g.setUint16(12,33,!0),g.setUint32(14,~p,!0),g.setUint32(18,d.size,!0),g.setUint32(22,d.size,!0),g.setUint16(26,u.length,!0),n.push(f,u,d);let b=new Uint8Array(46),m=new DataView(b.buffer);m.setUint32(0,33639248,!0),m.setUint16(4,20,!0),b.set(f.subarray(4),6),m.setUint32(42,s,!0),i.push(b,u),a+=b.length+u.length,s+=f.length+u.length+d.size}let o=new Uint8Array(22),c=new DataView(o.buffer);return c.setUint32(0,101010256,!0),c.setUint16(8,r.length,!0),c.setUint16(10,r.length,!0),c.setUint32(12,a,!0),c.setUint32(16,s,!0),new Blob([...n,...i,o],{type:"application/zip"})}function Re(r,e=r.motion){let t,n;if(e==="sway")t=e,n=Math.PI*2/4.2;else{let i=/^clip-\d+$/.test(e)?Number(e.slice(5)):-1,s=r.clips[i];if(!s)return null;n=s.duration,t=r.blenderLink?.target?.clips?.[i]?.id||r.projectIds?.[i]||"source:"+r.id+":"+i}return n>=1/120&&n<=3600?{id:t,duration:n,ticks:Math.round(n*120)}:null}function dl(r,e,t=globalThis.prompt?.bind(globalThis)){let n=new Set(e.map(i=>i.id));for(let i of e){let s=/^clip:(\d+):([\s\S]*)$/.exec(i.id);if(!s)continue;let a=r.clips.map((c,l)=>({name:c.name||"",i:l,spec:Re(r,"clip-"+l)})).filter(c=>c.name===s[2]&&c.spec&&r.blenderLink?.target?.clips?.[c.i]?.kind!=="AMBIGUOUS"),o;if(a.length===1&&s[1]==="0"&&!e.some(c=>c.id!==i.id&&c.id.replace(/^clip:\d+:/,"")===s[2]))o=a[0];else if(a.length&&t){let c=a.filter(l=>!n.has(l.spec.id));if(c.length){let l=t("Choose the source number for the saved blend keys of \u201C"+s[2]+"\u201D (old take "+(Number(s[1])+1)+`). Cancel to keep the keys unassigned.
`+c.map(h=>h.i+1+" \xB7 "+h.name+" \xB7 "+h.spec.duration.toFixed(2)+" s").join(`
`));o=c.find(h=>String(h.i+1)===l?.trim())}}!o||n.has(o.spec.id)||(i.id=o.spec.id,n.add(i.id))}return e}function bt(r,e=r.motion){let t=Re(r,e);return t&&r.regions?.blendTracks?.find(n=>n.id===t.id)}function ln(r=[]){let e=new Set,t=0,n=i=>{if(!i)throw Error("Invalid preset blend keyframes.")};return n(Array.isArray(r)&&r.length<=256),r.map(i=>{n(i&&typeof i.id=="string"&&i.id.length&&i.id.length<=512&&!e.has(i.id));let{id:s,enabled:a,interpolation:o,keys:c}=i;e.add(s),n(typeof a=="boolean"&&["linear","smooth","hold"].includes(o)),n(Array.isArray(c)&&c.length&&(t+=c.length)<=16e3);let l=-1;return{id:s,enabled:a,interpolation:o,keys:c.map(h=>{n(Array.isArray(h)&&h.length===2);let[d,u]=h;return n(Number.isInteger(d)&&d>l&&d<=432e3),n(Number.isInteger(u)&&u>=0&&u<=100),l=d,[d,u]})}})}function li(r,e){let t=0,n=r.length;for(;t<n;){let i=t+n>>1;r[i][0]<=e?t=i+1:n=i}return t}function ul(r,e,t){let n=r.keys.slice(),i=li(n,e);return n[i-1]?.[0]===e?n[i-1]=[e,t]:n.splice(i,0,[e,t]),{...r,enabled:!0,keys:n}}function yt({keys:r,interpolation:e},t){let n=li(r,t);if(!n)return r[0][1];let[i,s]=r[n-1];if(n===r.length||t===i||e==="hold")return s;let[a,o]=r[n],c=(t-i)/(a-i);return s+(o-s)*(e==="smooth"?c*c*(3-2*c):c)}function is(r=[]){let e=new Set,t=n=>{if(!n)throw Error("Invalid bake history in setup.")};return t(Array.isArray(r)&&r.length<=256),r.map(n=>{t(n&&typeof n.id=="string"&&n.id.length&&n.id.length<=128&&!e.has(n.id));let{id:i,recipe:s,fps:a,loop:o,quality:c,result:l}=n;return e.add(i),t(typeof s=="string"&&/^[a-f0-9]{16}$/.test(s)&&[5,10,15,24,30,60].includes(a)&&typeof o=="boolean"&&["auto","compressed","high","exact"].includes(c)&&typeof l=="string"&&/^[a-zA-Z0-9_.-]{1,200}$/.test(l)),{id:i,recipe:s,fps:a,loop:o,quality:c,result:l}})}function gr(r,e){let[t]=is([e]);r.bakeRecords=r.bakeRecords.filter(n=>n.id!==t.id).slice(-255).concat(t),r.notifyChange()}var $d=new TextEncoder;function hn(r){let e=2166136261,t=5381;for(let n of r){let i=ArrayBuffer.isView(n)?new Uint8Array(n.buffer,n.byteOffset,n.byteLength):$d.encode(JSON.stringify(n));e^=i.length;for(let s=0;s<i.length;++s)e=Math.imul(e^i[s],16777619),t=Math.imul(t,33)^i[s]}return[e,t].map(n=>(n>>>0).toString(16).padStart(8,"0")).join("")}function fl(r){return hn([r.duration,...r.tracks.flatMap(e=>[e.name,e.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline?"cubic":e.getInterpolation(),e.times,e.values])])}function pl(r){let e=[r.indices,r.joints,r.weights,r.parents,r.fit.elements],t=n=>n.isInterleavedBufferAttribute?n.data.array:n.array;for(let n of r.parts){let i=n.mesh.geometry;e.push([n.nodeIndex,n.primitiveIndex,n.v],t(i.attributes.position));for(let s of n.morphs||[])e.push(t(s));n.skin?e.push(n.skin.bones.map(s=>s.name),n.skin.boneInverses.map(s=>s.elements)):e.push(n.restMatrix.elements)}return hn(e)}var To="176";var Mi=0,Jl=1,Ro=2;var po=1;var mo=100;var go=204,bo=205;var Co=0,Io=1,ko=2,ps=3,Po=4,Lo=5,No=6,Uo=7,Ql=0;var yo="attached",Zl="detached",Do=300;var Bn=1e3,Un=1001,ms=1002,wi=1003,Fo=1004;var Bo=1005;var Ni=1006,Oo=1007;var Ns=1008;var zo=1009;var aa=1015;var Go=1023;var $l=1028;var oa=2200,eh=2201,th=2202,On=2300,zn=2301,Gr=2302,Dn=2400,Fn=2401,gs=2402,ca=2500,nh=2501,Vo=0,Us=1,Ui=2;var ih=0;var Ho="",Pe="srgb",ct="srgb-linear",xo="linear",Vr="srgb";var Nn=7680;var vo=519;var Hr=35044;var yn=2e3,Wr=2001;var xn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let s=0,a=i.length;s<a;s++)i[s].call(this,e);e.target=null}}},He=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ml=1234567,us=Math.PI/180,Si=180/Math.PI;function wt(){let r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(He[r&255]+He[r>>8&255]+He[r>>16&255]+He[r>>24&255]+"-"+He[e&255]+He[e>>8&255]+"-"+He[e>>16&15|64]+He[e>>24&255]+"-"+He[t&63|128]+He[t>>8&255]+"-"+He[t>>16&255]+He[t>>24&255]+He[n&255]+He[n>>8&255]+He[n>>16&255]+He[n>>24&255]).toLowerCase()}function le(r,e,t){return Math.max(e,Math.min(t,r))}function Wo(r,e){return(r%e+e)%e}function eu(r,e,t,n,i){return n+(r-e)*(i-n)/(t-e)}function tu(r,e,t){return r!==e?(t-r)/(e-r):0}function fs(r,e,t){return(1-t)*r+t*e}function nu(r,e,t,n){return fs(r,e,1-Math.exp(-t*n))}function iu(r,e=1){return e-Math.abs(Wo(r,e*2)-e)}function su(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*(3-2*r))}function ru(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*r*(r*(r*6-15)+10))}function au(r,e){return r+Math.floor(Math.random()*(e-r+1))}function ou(r,e){return r+Math.random()*(e-r)}function cu(r){return r*(.5-Math.random())}function lu(r){r!==void 0&&(ml=r);let e=ml+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function hu(r){return r*us}function du(r){return r*Si}function uu(r){return(r&r-1)===0&&r!==0}function fu(r){return Math.pow(2,Math.ceil(Math.log(r)/Math.LN2))}function pu(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))}function mu(r,e,t,n,i){let s=Math.cos,a=Math.sin,o=s(t/2),c=a(t/2),l=s((e+n)/2),h=a((e+n)/2),d=s((e-n)/2),u=a((e-n)/2),p=s((n-e)/2),f=a((n-e)/2);switch(i){case"XYX":r.set(o*h,c*d,c*u,o*l);break;case"YZY":r.set(c*u,o*h,c*d,o*l);break;case"ZXZ":r.set(c*d,c*u,o*h,o*l);break;case"XZX":r.set(o*h,c*f,c*p,o*l);break;case"YXY":r.set(c*p,o*h,c*f,o*l);break;case"ZYZ":r.set(c*f,c*p,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Mt(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function me(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("Invalid component type.")}}var jo={DEG2RAD:us,RAD2DEG:Si,generateUUID:wt,clamp:le,euclideanModulo:Wo,mapLinear:eu,inverseLerp:tu,lerp:fs,damp:nu,pingpong:iu,smoothstep:su,smootherstep:ru,randInt:au,randFloat:ou,randFloatSpread:cu,seededRandom:lu,degToRad:hu,radToDeg:du,isPowerOfTwo:uu,ceilPowerOfTwo:fu,floorPowerOfTwo:pu,setQuaternionFromProperEuler:mu,normalize:me,denormalize:Mt},ge=class r{constructor(e=0,t=0){r.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=le(this.x,e.x,t.x),this.y=le(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=le(this.x,e,t),this.y=le(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(le(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(le(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*i+e.x,this.y=s*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},oe=class r{constructor(e,t,n,i,s,a,o,c,l){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,c,l)}set(e,t,n,i,s,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=s,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],p=n[5],f=n[8],g=i[0],b=i[3],m=i[6],y=i[1],_=i[4],x=i[7],v=i[2],M=i[5],S=i[8];return s[0]=a*g+o*y+c*v,s[3]=a*b+o*_+c*M,s[6]=a*m+o*x+c*S,s[1]=l*g+h*y+d*v,s[4]=l*b+h*_+d*M,s[7]=l*m+h*x+d*S,s[2]=u*g+p*y+f*v,s[5]=u*b+p*_+f*M,s[8]=u*m+p*x+f*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*s*h+n*o*c+i*s*l-i*a*c}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=h*a-o*l,u=o*c-h*s,p=l*s-a*c,f=t*d+n*u+i*p;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/f;return e[0]=d*g,e[1]=(i*l-h*n)*g,e[2]=(o*n-i*a)*g,e[3]=u*g,e[4]=(h*t-i*c)*g,e[5]=(i*s-o*t)*g,e[6]=p*g,e[7]=(n*c-l*t)*g,e[8]=(a*t-n*s)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,a,o){let c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-i*l,i*c,-i*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Va.makeScale(e,t)),this}rotate(e){return this.premultiply(Va.makeRotation(-e)),this}translate(e,t){return this.premultiply(Va.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Va=new oe;function sh(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function jr(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}var gl=new oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),bl=new oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function gu(){let r={enabled:!0,workingColorSpace:ct,spaces:{},convert:function(i,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===Vr&&(i.r=qt(i.r),i.g=qt(i.g),i.b=qt(i.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Vr&&(i.r=_i(i.r),i.g=_i(i.g),i.b=_i(i.b))),i},fromWorkingColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},toWorkingColorSpace:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Ho?xo:this.spaces[i].transfer},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,a){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[ct]:{primaries:e,whitePoint:n,transfer:xo,toXYZ:gl,fromXYZ:bl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Pe},outputColorSpaceConfig:{drawingBufferColorSpace:Pe}},[Pe]:{primaries:e,whitePoint:n,transfer:Vr,toXYZ:gl,fromXYZ:bl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Pe}}}),r}var Ye=gu();function qt(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function _i(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var hi,Xr=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{hi===void 0&&(hi=jr("canvas")),hi.width=e.width,hi.height=e.height;let i=hi.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=hi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=jr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let a=0;a<s.length;a++)s[a]=qt(s[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(qt(t[n]/255)*255):t[n]=qt(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},bu=0,qr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:bu++}),this.uuid=wt(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?s.push(Ha(i[a].image)):s.push(Ha(i[a]))}else s=Ha(i);n.url=s}return t||(e.images[this.uuid]=n),n}};function Ha(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?Xr.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var yu=0,St=class r extends xn{constructor(e=r.DEFAULT_IMAGE,t=r.DEFAULT_MAPPING,n=Un,i=Un,s=Ni,a=Ns,o=Go,c=zo,l=r.DEFAULT_ANISOTROPY,h=Ho){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:yu++}),this.uuid=wt(),this.name="",this.source=new qr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new ge(0,0),this.repeat=new ge(1,1),this.center=new ge(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new oe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isTextureArray=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isTextureArray=e.isTextureArray,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Do)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Bn:e.x=e.x-Math.floor(e.x);break;case Un:e.x=e.x<0?0:1;break;case ms:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Bn:e.y=e.y-Math.floor(e.y);break;case Un:e.y=e.y<0?0:1;break;case ms:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};St.DEFAULT_IMAGE=null;St.DEFAULT_MAPPING=Do;St.DEFAULT_ANISOTROPY=1;var je=class r{constructor(e=0,t=0,n=0,i=1){r.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*s,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*s,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*s,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s,c=e.elements,l=c[0],h=c[4],d=c[8],u=c[1],p=c[5],f=c[9],g=c[2],b=c[6],m=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-g)<.01&&Math.abs(f-b)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+g)<.1&&Math.abs(f+b)<.1&&Math.abs(l+p+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let _=(l+1)/2,x=(p+1)/2,v=(m+1)/2,M=(h+u)/4,S=(d+g)/4,A=(f+b)/4;return _>x&&_>v?_<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(_),i=M/n,s=S/n):x>v?x<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(x),n=M/i,s=A/i):v<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(v),n=S/s,i=A/s),this.set(n,i,s,t),this}let y=Math.sqrt((b-f)*(b-f)+(d-g)*(d-g)+(u-h)*(u-h));return Math.abs(y)<.001&&(y=1),this.x=(b-f)/y,this.y=(d-g)/y,this.z=(u-h)/y,this.w=Math.acos((l+p+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=le(this.x,e.x,t.x),this.y=le(this.y,e.y,t.y),this.z=le(this.z,e.z,t.z),this.w=le(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=le(this.x,e,t),this.y=le(this.y,e,t),this.z=le(this.z,e,t),this.w=le(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(le(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var ze=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,a,o){let c=n[i+0],l=n[i+1],h=n[i+2],d=n[i+3],u=s[a+0],p=s[a+1],f=s[a+2],g=s[a+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d;return}if(o===1){e[t+0]=u,e[t+1]=p,e[t+2]=f,e[t+3]=g;return}if(d!==g||c!==u||l!==p||h!==f){let b=1-o,m=c*u+l*p+h*f+d*g,y=m>=0?1:-1,_=1-m*m;if(_>Number.EPSILON){let v=Math.sqrt(_),M=Math.atan2(v,m*y);b=Math.sin(b*M)/v,o=Math.sin(o*M)/v}let x=o*y;if(c=c*b+u*x,l=l*b+p*x,h=h*b+f*x,d=d*b+g*x,b===1-o){let v=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=v,l*=v,h*=v,d*=v}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,i,s,a){let o=n[i],c=n[i+1],l=n[i+2],h=n[i+3],d=s[a],u=s[a+1],p=s[a+2],f=s[a+3];return e[t]=o*f+h*d+c*p-l*u,e[t+1]=c*f+h*u+l*d-o*p,e[t+2]=l*f+h*p+o*u-c*d,e[t+3]=h*f-o*d-c*u-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,s=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(i/2),d=o(s/2),u=c(n/2),p=c(i/2),f=c(s/2);switch(a){case"XYZ":this._x=u*h*d+l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d-u*p*f;break;case"YXZ":this._x=u*h*d+l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d+u*p*f;break;case"ZXY":this._x=u*h*d-l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d-u*p*f;break;case"ZYX":this._x=u*h*d-l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d+u*p*f;break;case"YZX":this._x=u*h*d+l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d-u*p*f;break;case"XZY":this._x=u*h*d-l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d+u*p*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-c)*p,this._y=(s-l)*p,this._z=(a-i)*p}else if(n>o&&n>d){let p=2*Math.sqrt(1+n-o-d);this._w=(h-c)/p,this._x=.25*p,this._y=(i+a)/p,this._z=(s+l)/p}else if(o>d){let p=2*Math.sqrt(1+o-n-d);this._w=(s-l)/p,this._x=(i+a)/p,this._y=.25*p,this._z=(c+h)/p}else{let p=2*Math.sqrt(1+d-n-o);this._w=(a-i)/p,this._x=(s+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(le(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,s=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+i*l-s*c,this._y=i*h+a*c+s*o-n*l,this._z=s*h+a*l+n*c-i*o,this._w=a*h-n*o-i*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,s=this._z,a=this._w,o=a*e._w+n*e._x+i*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=i,this._z=s,this;let c=1-o*o;if(c<=Number.EPSILON){let p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*i+t*this._y,this._z=p*s+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,o),d=Math.sin((1-t)*h)/l,u=Math.sin(t*h)/l;return this._w=a*d+this._w*u,this._x=n*d+this._x*u,this._y=i*d+this._y*u,this._z=s*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class r{constructor(e=0,t=0,n=0){r.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(yl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(yl.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*i-o*n),h=2*(o*t-s*i),d=2*(s*n-a*t);return this.x=t+c*l+a*d-o*h,this.y=n+c*h+o*l-s*d,this.z=i+c*d+s*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=le(this.x,e.x,t.x),this.y=le(this.y,e.y,t.y),this.z=le(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=le(this.x,e,t),this.y=le(this.y,e,t),this.z=le(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(le(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,s=e.z,a=t.x,o=t.y,c=t.z;return this.x=i*c-s*o,this.y=s*a-n*c,this.z=n*o-i*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Wa.copy(this).projectOnVector(e),this.sub(Wa)}reflect(e){return this.sub(Wa.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(le(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Wa=new L,yl=new ze,lt=class{constructor(e=new L(1/0,1/0,1/0),t=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(xt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(xt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=xt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,xt):xt.fromBufferAttribute(s,a),xt.applyMatrix4(e.matrixWorld),this.expandByPoint(xt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),br.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),br.copy(n.boundingBox)),br.applyMatrix4(e.matrixWorld),this.union(br)}let i=e.children;for(let s=0,a=i.length;s<a;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,xt),xt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ss),yr.subVectors(this.max,ss),di.subVectors(e.a,ss),ui.subVectors(e.b,ss),fi.subVectors(e.c,ss),dn.subVectors(ui,di),un.subVectors(fi,ui),In.subVectors(di,fi);let t=[0,-dn.z,dn.y,0,-un.z,un.y,0,-In.z,In.y,dn.z,0,-dn.x,un.z,0,-un.x,In.z,0,-In.x,-dn.y,dn.x,0,-un.y,un.x,0,-In.y,In.x,0];return!ja(t,di,ui,fi,yr)||(t=[1,0,0,0,1,0,0,0,1],!ja(t,di,ui,fi,yr))?!1:(xr.crossVectors(dn,un),t=[xr.x,xr.y,xr.z],ja(t,di,ui,fi,yr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,xt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(xt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ot[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ot[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ot[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ot[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ot[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ot[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ot[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ot[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ot),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Ot=[new L,new L,new L,new L,new L,new L,new L,new L],xt=new L,br=new lt,di=new L,ui=new L,fi=new L,dn=new L,un=new L,In=new L,ss=new L,yr=new L,xr=new L,kn=new L;function ja(r,e,t,n,i){for(let s=0,a=r.length-3;s<=a;s+=3){kn.fromArray(r,s);let o=i.x*Math.abs(kn.x)+i.y*Math.abs(kn.y)+i.z*Math.abs(kn.z),c=e.dot(kn),l=t.dot(kn),h=n.dot(kn);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var xu=new lt,rs=new L,Xa=new L,et=class{constructor(e=new L,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):xu.setFromPoints(e).getCenter(n);let i=0;for(let s=0,a=e.length;s<a;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;rs.subVectors(e,this.center);let t=rs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(rs,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Xa.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(rs.copy(e.center).add(Xa)),this.expandByPoint(rs.copy(e.center).sub(Xa))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},zt=new L,qa=new L,vr=new L,fn=new L,Ka=new L,_r=new L,Ya=new L,Gn=class{constructor(e=new L,t=new L(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,zt)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=zt.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(zt.copy(this.origin).addScaledVector(this.direction,t),zt.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){qa.copy(e).add(t).multiplyScalar(.5),vr.copy(t).sub(e).normalize(),fn.copy(this.origin).sub(qa);let s=e.distanceTo(t)*.5,a=-this.direction.dot(vr),o=fn.dot(this.direction),c=-fn.dot(vr),l=fn.lengthSq(),h=Math.abs(1-a*a),d,u,p,f;if(h>0)if(d=a*c-o,u=a*o-c,f=s*h,d>=0)if(u>=-f)if(u<=f){let g=1/h;d*=g,u*=g,p=d*(d+a*u+2*o)+u*(a*d+u+2*c)+l}else u=s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*c)+l;else u=-s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*c)+l;else u<=-f?(d=Math.max(0,-(-a*s+o)),u=d>0?-s:Math.min(Math.max(-s,-c),s),p=-d*d+u*(u+2*c)+l):u<=f?(d=0,u=Math.min(Math.max(-s,-c),s),p=u*(u+2*c)+l):(d=Math.max(0,-(a*s+o)),u=d>0?s:Math.min(Math.max(-s,-c),s),p=-d*d+u*(u+2*c)+l);else u=a>0?-s:s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(qa).addScaledVector(vr,u),p}intersectSphere(e,t){zt.subVectors(e.center,this.origin);let n=zt.dot(this.direction),i=zt.dot(zt)-n*n,s=e.radius*e.radius;if(i>s)return null;let a=Math.sqrt(s-i),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,a,o,c,l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(e.min.x-u.x)*l,i=(e.max.x-u.x)*l):(n=(e.max.x-u.x)*l,i=(e.min.x-u.x)*l),h>=0?(s=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(s=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||s>i||((s>n||isNaN(n))&&(n=s),(a<i||isNaN(i))&&(i=a),d>=0?(o=(e.min.z-u.z)*d,c=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,c=(e.min.z-u.z)*d),n>c||o>i)||((o>n||n!==n)&&(n=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,zt)!==null}intersectTriangle(e,t,n,i,s){Ka.subVectors(t,e),_r.subVectors(n,e),Ya.crossVectors(Ka,_r);let a=this.direction.dot(Ya),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;fn.subVectors(this.origin,e);let c=o*this.direction.dot(_r.crossVectors(fn,_r));if(c<0)return null;let l=o*this.direction.dot(Ka.cross(fn));if(l<0||c+l>a)return null;let h=-o*fn.dot(Ya);return h<0?null:this.at(h/a,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},te=class r{constructor(e,t,n,i,s,a,o,c,l,h,d,u,p,f,g,b){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,c,l,h,d,u,p,f,g,b)}set(e,t,n,i,s,a,o,c,l,h,d,u,p,f,g,b){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=i,m[1]=s,m[5]=a,m[9]=o,m[13]=c,m[2]=l,m[6]=h,m[10]=d,m[14]=u,m[3]=p,m[7]=f,m[11]=g,m[15]=b,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/pi.setFromMatrixColumn(e,0).length(),s=1/pi.setFromMatrixColumn(e,1).length(),a=1/pi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(s),d=Math.sin(s);if(e.order==="XYZ"){let u=a*h,p=a*d,f=o*h,g=o*d;t[0]=c*h,t[4]=-c*d,t[8]=l,t[1]=p+f*l,t[5]=u-g*l,t[9]=-o*c,t[2]=g-u*l,t[6]=f+p*l,t[10]=a*c}else if(e.order==="YXZ"){let u=c*h,p=c*d,f=l*h,g=l*d;t[0]=u+g*o,t[4]=f*o-p,t[8]=a*l,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=p*o-f,t[6]=g+u*o,t[10]=a*c}else if(e.order==="ZXY"){let u=c*h,p=c*d,f=l*h,g=l*d;t[0]=u-g*o,t[4]=-a*d,t[8]=f+p*o,t[1]=p+f*o,t[5]=a*h,t[9]=g-u*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let u=a*h,p=a*d,f=o*h,g=o*d;t[0]=c*h,t[4]=f*l-p,t[8]=u*l+g,t[1]=c*d,t[5]=g*l+u,t[9]=p*l-f,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let u=a*c,p=a*l,f=o*c,g=o*l;t[0]=c*h,t[4]=g-u*d,t[8]=f*d+p,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=p*d+f,t[10]=u-g*d}else if(e.order==="XZY"){let u=a*c,p=a*l,f=o*c,g=o*l;t[0]=c*h,t[4]=-d,t[8]=l*h,t[1]=u*d+g,t[5]=a*h,t[9]=p*d-f,t[2]=f*d-p,t[6]=o*h,t[10]=g*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(vu,e,_u)}lookAt(e,t,n){let i=this.elements;return at.subVectors(e,t),at.lengthSq()===0&&(at.z=1),at.normalize(),pn.crossVectors(n,at),pn.lengthSq()===0&&(Math.abs(n.z)===1?at.x+=1e-4:at.z+=1e-4,at.normalize(),pn.crossVectors(n,at)),pn.normalize(),Mr.crossVectors(at,pn),i[0]=pn.x,i[4]=Mr.x,i[8]=at.x,i[1]=pn.y,i[5]=Mr.y,i[9]=at.y,i[2]=pn.z,i[6]=Mr.z,i[10]=at.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],p=n[13],f=n[2],g=n[6],b=n[10],m=n[14],y=n[3],_=n[7],x=n[11],v=n[15],M=i[0],S=i[4],A=i[8],w=i[12],E=i[1],T=i[5],R=i[9],N=i[13],C=i[2],U=i[6],F=i[10],B=i[14],D=i[3],V=i[7],P=i[11],G=i[15];return s[0]=a*M+o*E+c*C+l*D,s[4]=a*S+o*T+c*U+l*V,s[8]=a*A+o*R+c*F+l*P,s[12]=a*w+o*N+c*B+l*G,s[1]=h*M+d*E+u*C+p*D,s[5]=h*S+d*T+u*U+p*V,s[9]=h*A+d*R+u*F+p*P,s[13]=h*w+d*N+u*B+p*G,s[2]=f*M+g*E+b*C+m*D,s[6]=f*S+g*T+b*U+m*V,s[10]=f*A+g*R+b*F+m*P,s[14]=f*w+g*N+b*B+m*G,s[3]=y*M+_*E+x*C+v*D,s[7]=y*S+_*T+x*U+v*V,s[11]=y*A+_*R+x*F+v*P,s[15]=y*w+_*N+x*B+v*G,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],d=e[6],u=e[10],p=e[14],f=e[3],g=e[7],b=e[11],m=e[15];return f*(+s*c*d-i*l*d-s*o*u+n*l*u+i*o*p-n*c*p)+g*(+t*c*p-t*l*u+s*a*u-i*a*p+i*l*h-s*c*h)+b*(+t*l*d-t*o*p-s*a*d+n*a*p+s*o*h-n*l*h)+m*(-i*o*h-t*c*d+t*o*u+i*a*d-n*a*u+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=e[9],u=e[10],p=e[11],f=e[12],g=e[13],b=e[14],m=e[15],y=d*b*l-g*u*l+g*c*p-o*b*p-d*c*m+o*u*m,_=f*u*l-h*b*l-f*c*p+a*b*p+h*c*m-a*u*m,x=h*g*l-f*d*l+f*o*p-a*g*p-h*o*m+a*d*m,v=f*d*c-h*g*c-f*o*u+a*g*u+h*o*b-a*d*b,M=t*y+n*_+i*x+s*v;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/M;return e[0]=y*S,e[1]=(g*u*s-d*b*s-g*i*p+n*b*p+d*i*m-n*u*m)*S,e[2]=(o*b*s-g*c*s+g*i*l-n*b*l-o*i*m+n*c*m)*S,e[3]=(d*c*s-o*u*s-d*i*l+n*u*l+o*i*p-n*c*p)*S,e[4]=_*S,e[5]=(h*b*s-f*u*s+f*i*p-t*b*p-h*i*m+t*u*m)*S,e[6]=(f*c*s-a*b*s-f*i*l+t*b*l+a*i*m-t*c*m)*S,e[7]=(a*u*s-h*c*s+h*i*l-t*u*l-a*i*p+t*c*p)*S,e[8]=x*S,e[9]=(f*d*s-h*g*s-f*n*p+t*g*p+h*n*m-t*d*m)*S,e[10]=(a*g*s-f*o*s+f*n*l-t*g*l-a*n*m+t*o*m)*S,e[11]=(h*o*s-a*d*s-h*n*l+t*d*l+a*n*p-t*o*p)*S,e[12]=v*S,e[13]=(h*g*i-f*d*i+f*n*u-t*g*u-h*n*b+t*d*b)*S,e[14]=(f*o*i-a*g*i-f*n*c+t*g*c+a*n*b-t*o*b)*S,e[15]=(a*d*i-h*o*i+h*n*c-t*d*c-a*n*u+t*o*u)*S,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,a=e.x,o=e.y,c=e.z,l=s*a,h=s*o;return this.set(l*a+n,l*o-i*c,l*c+i*o,0,l*o+i*c,h*o+n,h*c-i*a,0,l*c-i*o,h*c+i*a,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,a){return this.set(1,n,s,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,a=t._y,o=t._z,c=t._w,l=s+s,h=a+a,d=o+o,u=s*l,p=s*h,f=s*d,g=a*h,b=a*d,m=o*d,y=c*l,_=c*h,x=c*d,v=n.x,M=n.y,S=n.z;return i[0]=(1-(g+m))*v,i[1]=(p+x)*v,i[2]=(f-_)*v,i[3]=0,i[4]=(p-x)*M,i[5]=(1-(u+m))*M,i[6]=(b+y)*M,i[7]=0,i[8]=(f+_)*S,i[9]=(b-y)*S,i[10]=(1-(u+g))*S,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,s=pi.set(i[0],i[1],i[2]).length(),a=pi.set(i[4],i[5],i[6]).length(),o=pi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],vt.copy(this);let l=1/s,h=1/a,d=1/o;return vt.elements[0]*=l,vt.elements[1]*=l,vt.elements[2]*=l,vt.elements[4]*=h,vt.elements[5]*=h,vt.elements[6]*=h,vt.elements[8]*=d,vt.elements[9]*=d,vt.elements[10]*=d,t.setFromRotationMatrix(vt),n.x=s,n.y=a,n.z=o,this}makePerspective(e,t,n,i,s,a,o=yn){let c=this.elements,l=2*s/(t-e),h=2*s/(n-i),d=(t+e)/(t-e),u=(n+i)/(n-i),p,f;if(o===yn)p=-(a+s)/(a-s),f=-2*a*s/(a-s);else if(o===Wr)p=-a/(a-s),f=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=f,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,s,a,o=yn){let c=this.elements,l=1/(t-e),h=1/(n-i),d=1/(a-s),u=(t+e)*l,p=(n+i)*h,f,g;if(o===yn)f=(a+s)*d,g=-2*d;else if(o===Wr)f=s*d,g=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=g,c[14]=-f,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},pi=new L,vt=new te,vu=new L(0,0,0),_u=new L(1,1,1),pn=new L,Mr=new L,at=new L,xl=new te,vl=new ze,Vn=class r{constructor(e=0,t=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],a=i[4],o=i[8],c=i[1],l=i[5],h=i[9],d=i[2],u=i[6],p=i[10];switch(t){case"XYZ":this._y=Math.asin(le(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-le(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(le(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-le(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(le(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-le(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return xl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(xl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return vl.setFromEuler(this),this.setFromQuaternion(vl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Vn.DEFAULT_ORDER="XYZ";var Kr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Mu=0,_l=new L,mi=new ze,Gt=new te,wr=new L,as=new L,wu=new L,Su=new ze,Ml=new L(1,0,0),wl=new L(0,1,0),Sl=new L(0,0,1),Al={type:"added"},Au={type:"removed"},gi={type:"childadded",child:null},Ja={type:"childremoved",child:null},Ce=class r extends xn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Mu++}),this.uuid=wt(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let e=new L,t=new Vn,n=new ze,i=new L(1,1,1);function s(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new te},normalMatrix:{value:new oe}}),this.matrix=new te,this.matrixWorld=new te,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Kr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return mi.setFromAxisAngle(e,t),this.quaternion.multiply(mi),this}rotateOnWorldAxis(e,t){return mi.setFromAxisAngle(e,t),this.quaternion.premultiply(mi),this}rotateX(e){return this.rotateOnAxis(Ml,e)}rotateY(e){return this.rotateOnAxis(wl,e)}rotateZ(e){return this.rotateOnAxis(Sl,e)}translateOnAxis(e,t){return _l.copy(e).applyQuaternion(this.quaternion),this.position.add(_l.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ml,e)}translateY(e){return this.translateOnAxis(wl,e)}translateZ(e){return this.translateOnAxis(Sl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Gt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?wr.copy(e):wr.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),as.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Gt.lookAt(as,wr,this.up):Gt.lookAt(wr,as,this.up),this.quaternion.setFromRotationMatrix(Gt),i&&(Gt.extractRotation(i.matrixWorld),mi.setFromRotationMatrix(Gt),this.quaternion.premultiply(mi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Al),gi.child=e,this.dispatchEvent(gi),gi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Au),Ja.child=e,this.dispatchEvent(Ja),Ja.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Gt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Gt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Gt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Al),gi.child=e,this.dispatchEvent(gi),gi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(as,e,wu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(as,Su,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?{min:o.boundingBox.min.toArray(),max:o.boundingBox.max.toArray()}:void 0,boundingSphere:o.boundingSphere?{radius:o.boundingSphere.radius,center:o.boundingSphere.center.toArray()}:void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:this.boundingSphere.center.toArray(),radius:this.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:this.boundingBox.min.toArray(),max:this.boundingBox.max.toArray()}));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let d=c[l];s(e.shapes,d)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(e.materials,this.material[c]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];i.animations.push(s(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),p=a(e.animations),f=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),f.length>0&&(n.nodes=f)}return n.object=i,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};Ce.DEFAULT_UP=new L(0,1,0);Ce.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ce.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var _t=new L,Vt=new L,Qa=new L,Ht=new L,bi=new L,yi=new L,El=new L,Za=new L,$a=new L,eo=new L,to=new je,no=new je,io=new je,bn=class r{constructor(e=new L,t=new L,n=new L){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),_t.subVectors(e,t),i.cross(_t);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){_t.subVectors(i,t),Vt.subVectors(n,t),Qa.subVectors(e,t);let a=_t.dot(_t),o=_t.dot(Vt),c=_t.dot(Qa),l=Vt.dot(Vt),h=Vt.dot(Qa),d=a*l-o*o;if(d===0)return s.set(0,0,0),null;let u=1/d,p=(l*c-o*h)*u,f=(a*h-o*c)*u;return s.set(1-p-f,f,p)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Ht)===null?!1:Ht.x>=0&&Ht.y>=0&&Ht.x+Ht.y<=1}static getInterpolation(e,t,n,i,s,a,o,c){return this.getBarycoord(e,t,n,i,Ht)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,Ht.x),c.addScaledVector(a,Ht.y),c.addScaledVector(o,Ht.z),c)}static getInterpolatedAttribute(e,t,n,i,s,a){return to.setScalar(0),no.setScalar(0),io.setScalar(0),to.fromBufferAttribute(e,t),no.fromBufferAttribute(e,n),io.fromBufferAttribute(e,i),a.setScalar(0),a.addScaledVector(to,s.x),a.addScaledVector(no,s.y),a.addScaledVector(io,s.z),a}static isFrontFacing(e,t,n,i){return _t.subVectors(n,t),Vt.subVectors(e,t),_t.cross(Vt).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _t.subVectors(this.c,this.b),Vt.subVectors(this.a,this.b),_t.cross(Vt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return r.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return r.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return r.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return r.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return r.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,s=this.c,a,o;bi.subVectors(i,n),yi.subVectors(s,n),Za.subVectors(e,n);let c=bi.dot(Za),l=yi.dot(Za);if(c<=0&&l<=0)return t.copy(n);$a.subVectors(e,i);let h=bi.dot($a),d=yi.dot($a);if(h>=0&&d<=h)return t.copy(i);let u=c*d-h*l;if(u<=0&&c>=0&&h<=0)return a=c/(c-h),t.copy(n).addScaledVector(bi,a);eo.subVectors(e,s);let p=bi.dot(eo),f=yi.dot(eo);if(f>=0&&p<=f)return t.copy(s);let g=p*l-c*f;if(g<=0&&l>=0&&f<=0)return o=l/(l-f),t.copy(n).addScaledVector(yi,o);let b=h*f-p*d;if(b<=0&&d-h>=0&&p-f>=0)return El.subVectors(s,i),o=(d-h)/(d-h+(p-f)),t.copy(i).addScaledVector(El,o);let m=1/(b+g+u);return a=g*m,o=u*m,t.copy(n).addScaledVector(bi,a).addScaledVector(yi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},rh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},mn={h:0,s:0,l:0},Sr={h:0,s:0,l:0};function so(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+(e-r)*6*t:t<1/2?e:t<2/3?r+(e-r)*6*(2/3-t):r}var ce=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Pe){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ye.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=Ye.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ye.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=Ye.workingColorSpace){if(e=Wo(e,1),t=le(t,0,1),n=le(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=so(a,s,e+1/3),this.g=so(a,s,e),this.b=so(a,s,e-1/3)}return Ye.toWorkingColorSpace(this,i),this}setStyle(e,t=Pe){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Pe){let n=rh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=qt(e.r),this.g=qt(e.g),this.b=qt(e.b),this}copyLinearToSRGB(e){return this.r=_i(e.r),this.g=_i(e.g),this.b=_i(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Pe){return Ye.fromWorkingColorSpace(We.copy(this),e),Math.round(le(We.r*255,0,255))*65536+Math.round(le(We.g*255,0,255))*256+Math.round(le(We.b*255,0,255))}getHexString(e=Pe){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ye.workingColorSpace){Ye.fromWorkingColorSpace(We.copy(this),t);let n=We.r,i=We.g,s=We.b,a=Math.max(n,i,s),o=Math.min(n,i,s),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let d=a-o;switch(l=h<=.5?d/(a+o):d/(2-a-o),a){case n:c=(i-s)/d+(i<s?6:0);break;case i:c=(s-n)/d+2;break;case s:c=(n-i)/d+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=Ye.workingColorSpace){return Ye.fromWorkingColorSpace(We.copy(this),t),e.r=We.r,e.g=We.g,e.b=We.b,e}getStyle(e=Pe){Ye.fromWorkingColorSpace(We.copy(this),e);let t=We.r,n=We.g,i=We.b;return e!==Pe?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(mn),this.setHSL(mn.h+e,mn.s+t,mn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(mn),e.getHSL(Sr);let n=fs(mn.h,Sr.h,t),i=fs(mn.s,Sr.s,t),s=fs(mn.l,Sr.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},We=new ce;ce.NAMES=rh;var Eu=0,At=class extends xn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Eu++}),this.uuid=wt(),this.name="",this.type="Material",this.blending=po,this.side=Mi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=go,this.blendDst=bo,this.blendEquation=mo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ce(0,0,0),this.blendAlpha=0,this.depthFunc=ps,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=vo,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Nn,this.stencilZFail=Nn,this.stencilZPass=Nn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==po&&(n.blending=this.blending),this.side!==Mi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==go&&(n.blendSrc=this.blendSrc),this.blendDst!==bo&&(n.blendDst=this.blendDst),this.blendEquation!==mo&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ps&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==vo&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Nn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Nn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Nn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let a=[];for(let o in s){let c=s[o];delete c.metadata,a.push(c)}return a}if(t){let s=i(e.textures),a=i(e.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},kt=class extends At{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ce(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Vn,this.combine=Ql,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var ke=new L,Ar=new ge,Tu=0,Xe=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Tu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Hr,this.updateRanges=[],this.gpuType=aa,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ar.fromBufferAttribute(this,t),Ar.applyMatrix3(e),this.setXY(t,Ar.x,Ar.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ke.fromBufferAttribute(this,t),ke.applyMatrix3(e),this.setXYZ(t,ke.x,ke.y,ke.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ke.fromBufferAttribute(this,t),ke.applyMatrix4(e),this.setXYZ(t,ke.x,ke.y,ke.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ke.fromBufferAttribute(this,t),ke.applyNormalMatrix(e),this.setXYZ(t,ke.x,ke.y,ke.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ke.fromBufferAttribute(this,t),ke.transformDirection(e),this.setXYZ(t,ke.x,ke.y,ke.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Mt(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=me(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Mt(t,this.array)),t}setX(e,t){return this.normalized&&(t=me(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Mt(t,this.array)),t}setY(e,t){return this.normalized&&(t=me(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Mt(t,this.array)),t}setZ(e,t){return this.normalized&&(t=me(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Mt(t,this.array)),t}setW(e,t){return this.normalized&&(t=me(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=me(t,this.array),n=me(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=me(t,this.array),n=me(n,this.array),i=me(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=me(t,this.array),n=me(n,this.array),i=me(i,this.array),s=me(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Hr&&(e.usage=this.usage),e}};var Yr=class extends Xe{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Jr=class extends Xe{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Hn=class extends Xe{constructor(e,t,n){super(new Float32Array(e),t,n)}},Ru=0,ft=new te,ro=new Ce,xi=new L,ot=new lt,os=new lt,Fe=new L,Kt=class r extends xn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ru++}),this.uuid=wt(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(sh(e)?Jr:Yr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new oe().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return ft.makeRotationFromQuaternion(e),this.applyMatrix4(ft),this}rotateX(e){return ft.makeRotationX(e),this.applyMatrix4(ft),this}rotateY(e){return ft.makeRotationY(e),this.applyMatrix4(ft),this}rotateZ(e){return ft.makeRotationZ(e),this.applyMatrix4(ft),this}translate(e,t,n){return ft.makeTranslation(e,t,n),this.applyMatrix4(ft),this}scale(e,t,n){return ft.makeScale(e,t,n),this.applyMatrix4(ft),this}lookAt(e){return ro.lookAt(e),ro.updateMatrix(),this.applyMatrix4(ro.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(xi).negate(),this.translate(xi.x,xi.y,xi.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,s=e.length;i<s;i++){let a=e[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Hn(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new lt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let s=t[n];ot.setFromBufferAttribute(s),this.morphTargetsRelative?(Fe.addVectors(this.boundingBox.min,ot.min),this.boundingBox.expandByPoint(Fe),Fe.addVectors(this.boundingBox.max,ot.max),this.boundingBox.expandByPoint(Fe)):(this.boundingBox.expandByPoint(ot.min),this.boundingBox.expandByPoint(ot.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new et);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(e){let n=this.boundingSphere.center;if(ot.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){let o=t[s];os.setFromBufferAttribute(o),this.morphTargetsRelative?(Fe.addVectors(ot.min,os.min),ot.expandByPoint(Fe),Fe.addVectors(ot.max,os.max),ot.expandByPoint(Fe)):(ot.expandByPoint(os.min),ot.expandByPoint(os.max))}ot.getCenter(n);let i=0;for(let s=0,a=e.count;s<a;s++)Fe.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(Fe));if(t)for(let s=0,a=t.length;s<a;s++){let o=t[s],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Fe.fromBufferAttribute(o,l),c&&(xi.fromBufferAttribute(e,l),Fe.add(xi)),i=Math.max(i,n.distanceToSquared(Fe))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Xe(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let A=0;A<n.count;A++)o[A]=new L,c[A]=new L;let l=new L,h=new L,d=new L,u=new ge,p=new ge,f=new ge,g=new L,b=new L;function m(A,w,E){l.fromBufferAttribute(n,A),h.fromBufferAttribute(n,w),d.fromBufferAttribute(n,E),u.fromBufferAttribute(s,A),p.fromBufferAttribute(s,w),f.fromBufferAttribute(s,E),h.sub(l),d.sub(l),p.sub(u),f.sub(u);let T=1/(p.x*f.y-f.x*p.y);isFinite(T)&&(g.copy(h).multiplyScalar(f.y).addScaledVector(d,-p.y).multiplyScalar(T),b.copy(d).multiplyScalar(p.x).addScaledVector(h,-f.x).multiplyScalar(T),o[A].add(g),o[w].add(g),o[E].add(g),c[A].add(b),c[w].add(b),c[E].add(b))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let A=0,w=y.length;A<w;++A){let E=y[A],T=E.start,R=E.count;for(let N=T,C=T+R;N<C;N+=3)m(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let _=new L,x=new L,v=new L,M=new L;function S(A){v.fromBufferAttribute(i,A),M.copy(v);let w=o[A];_.copy(w),_.sub(v.multiplyScalar(v.dot(w))).normalize(),x.crossVectors(M,w);let T=x.dot(c[A])<0?-1:1;a.setXYZW(A,_.x,_.y,_.z,T)}for(let A=0,w=y.length;A<w;++A){let E=y[A],T=E.start,R=E.count;for(let N=T,C=T+R;N<C;N+=3)S(e.getX(N+0)),S(e.getX(N+1)),S(e.getX(N+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Xe(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);let i=new L,s=new L,a=new L,o=new L,c=new L,l=new L,h=new L,d=new L;if(e)for(let u=0,p=e.count;u<p;u+=3){let f=e.getX(u+0),g=e.getX(u+1),b=e.getX(u+2);i.fromBufferAttribute(t,f),s.fromBufferAttribute(t,g),a.fromBufferAttribute(t,b),h.subVectors(a,s),d.subVectors(i,s),h.cross(d),o.fromBufferAttribute(n,f),c.fromBufferAttribute(n,g),l.fromBufferAttribute(n,b),o.add(h),c.add(h),l.add(h),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(g,c.x,c.y,c.z),n.setXYZ(b,l.x,l.y,l.z)}else for(let u=0,p=t.count;u<p;u+=3)i.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,s),d.subVectors(i,s),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Fe.fromBufferAttribute(e,t),Fe.normalize(),e.setXYZ(t,Fe.x,Fe.y,Fe.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,d=o.normalized,u=new l.constructor(c.length*h),p=0,f=0;for(let g=0,b=c.length;g<b;g++){o.isInterleavedBufferAttribute?p=c[g]*o.data.stride+o.offset:p=c[g]*h;for(let m=0;m<h;m++)u[f++]=l[p++]}return new Xe(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new r,n=this.index.array,i=this.attributes;for(let o in i){let c=i[o],l=e(c,n);t.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let c=[],l=s[o];for(let h=0,d=l.length;h<d;h++){let u=l[h],p=e(u,n);c.push(p)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let i={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){let p=l[d];h.push(p.toJSON(e.data))}h.length>0&&(i[c]=h,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let l in i){let h=i[l];this.setAttribute(l,h.clone(t))}let s=e.morphAttributes;for(let l in s){let h=[],d=s[l];for(let u=0,p=d.length;u<p;u++)h.push(d[u].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let d=a[l];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Tl=new te,Pn=new Gn,Er=new et,Rl=new L,Tr=new L,Rr=new L,Cr=new L,ao=new L,Ir=new L,Cl=new L,kr=new L,vn=class extends Ce{constructor(e=new Kt,t=new kt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let o=this.morphTargetInfluences;if(s&&o){Ir.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let h=o[c],d=s[c];h!==0&&(ao.fromBufferAttribute(d,e),a?Ir.addScaledVector(ao,h):Ir.addScaledVector(ao.sub(t),h))}t.add(Ir)}return t}raycast(e,t){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Er.copy(n.boundingSphere),Er.applyMatrix4(s),Pn.copy(e.ray).recast(e.near),!(Er.containsPoint(Pn.origin)===!1&&(Pn.intersectSphere(Er,Rl)===null||Pn.origin.distanceToSquared(Rl)>(e.far-e.near)**2))&&(Tl.copy(s).invert(),Pn.copy(e.ray).applyMatrix4(Tl),!(n.boundingBox!==null&&Pn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Pn)))}_computeIntersections(e,t,n){let i,s=this.geometry,a=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,d=s.attributes.normal,u=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let f=0,g=u.length;f<g;f++){let b=u[f],m=a[b.materialIndex],y=Math.max(b.start,p.start),_=Math.min(o.count,Math.min(b.start+b.count,p.start+p.count));for(let x=y,v=_;x<v;x+=3){let M=o.getX(x),S=o.getX(x+1),A=o.getX(x+2);i=Pr(this,m,e,n,l,h,d,M,S,A),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=b.materialIndex,t.push(i))}}else{let f=Math.max(0,p.start),g=Math.min(o.count,p.start+p.count);for(let b=f,m=g;b<m;b+=3){let y=o.getX(b),_=o.getX(b+1),x=o.getX(b+2);i=Pr(this,a,e,n,l,h,d,y,_,x),i&&(i.faceIndex=Math.floor(b/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(a))for(let f=0,g=u.length;f<g;f++){let b=u[f],m=a[b.materialIndex],y=Math.max(b.start,p.start),_=Math.min(c.count,Math.min(b.start+b.count,p.start+p.count));for(let x=y,v=_;x<v;x+=3){let M=x,S=x+1,A=x+2;i=Pr(this,m,e,n,l,h,d,M,S,A),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=b.materialIndex,t.push(i))}}else{let f=Math.max(0,p.start),g=Math.min(c.count,p.start+p.count);for(let b=f,m=g;b<m;b+=3){let y=b,_=b+1,x=b+2;i=Pr(this,a,e,n,l,h,d,y,_,x),i&&(i.faceIndex=Math.floor(b/3),t.push(i))}}}};function Cu(r,e,t,n,i,s,a,o){let c;if(e.side===Jl?c=n.intersectTriangle(a,s,i,!0,o):c=n.intersectTriangle(i,s,a,e.side===Mi,o),c===null)return null;kr.copy(o),kr.applyMatrix4(r.matrixWorld);let l=t.ray.origin.distanceTo(kr);return l<t.near||l>t.far?null:{distance:l,point:kr.clone(),object:r}}function Pr(r,e,t,n,i,s,a,o,c,l){r.getVertexPosition(o,Tr),r.getVertexPosition(c,Rr),r.getVertexPosition(l,Cr);let h=Cu(r,e,t,n,Tr,Rr,Cr,Cl);if(h){let d=new L;bn.getBarycoord(Cl,Tr,Rr,Cr,d),i&&(h.uv=bn.getInterpolatedAttribute(i,o,c,l,d,new ge)),s&&(h.uv1=bn.getInterpolatedAttribute(s,o,c,l,d,new ge)),a&&(h.normal=bn.getInterpolatedAttribute(a,o,c,l,d,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:c,c:l,normal:new L,materialIndex:0};bn.getNormal(Tr,Rr,Cr,u.normal),h.face=u,h.barycoord=d}return h}function ah(r){let e={};for(let t in r){e[t]={};for(let n in r[t]){let i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Je(r){let e={};for(let t=0;t<r.length;t++){let n=ah(r[t]);for(let i in n)e[i]=n[i]}return e}var bs=class extends Ce{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new te,this.projectionMatrix=new te,this.projectionMatrixInverse=new te,this.coordinateSystem=yn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},gn=new L,Il=new ge,kl=new ge,Wn=class extends bs{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Si*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(us*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Si*2*Math.atan(Math.tan(us*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){gn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(gn.x,gn.y).multiplyScalar(-e/gn.z),gn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(gn.x,gn.y).multiplyScalar(-e/gn.z)}getViewSize(e,t){return this.getViewBounds(e,Il,kl),t.subVectors(kl,Il)}setViewOffset(e,t,n,i,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(us*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;s+=a.offsetX*i/c,t-=a.offsetY*n/l,i*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var jn=class extends Ce{constructor(){super(),this.isGroup=!0,this.type="Group"}};var Ai=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Hr,this.updateRanges=[],this.version=0,this.uuid=wt()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,s=this.stride;i<s;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=wt()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=wt()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Ke=new L,Ei=class r{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Ke.fromBufferAttribute(this,t),Ke.applyMatrix4(e),this.setXYZ(t,Ke.x,Ke.y,Ke.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ke.fromBufferAttribute(this,t),Ke.applyNormalMatrix(e),this.setXYZ(t,Ke.x,Ke.y,Ke.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ke.fromBufferAttribute(this,t),Ke.transformDirection(e),this.setXYZ(t,Ke.x,Ke.y,Ke.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Mt(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=me(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=me(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=me(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=me(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=me(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Mt(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Mt(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Mt(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Mt(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=me(t,this.array),n=me(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=me(t,this.array),n=me(n,this.array),i=me(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=me(t,this.array),n=me(n,this.array),i=me(i,this.array),s=me(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=s,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return new Xe(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new r(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var Pl=new L,Ll=new je,Nl=new je,Iu=new L,Ul=new te,Lr=new L,oo=new et,Dl=new te,co=new Gn,ys=class extends vn{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=yo,this.bindMatrix=new te,this.bindMatrixInverse=new te,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new lt),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Lr),this.boundingBox.expandByPoint(Lr)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new et),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Lr),this.boundingSphere.expandByPoint(Lr)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),oo.copy(this.boundingSphere),oo.applyMatrix4(i),e.ray.intersectsSphere(oo)!==!1&&(Dl.copy(i).invert(),co.copy(e.ray).applyMatrix4(Dl),!(this.boundingBox!==null&&co.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,co)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new je,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===yo?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Zl?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;Ll.fromBufferAttribute(i.attributes.skinIndex,e),Nl.fromBufferAttribute(i.attributes.skinWeight,e),Pl.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let s=0;s<4;s++){let a=Nl.getComponent(s);if(a!==0){let o=Ll.getComponent(s);Ul.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(Iu.copy(Pl).applyMatrix4(Ul),a)}}return t.applyMatrix4(this.bindMatrixInverse)}},Ti=class extends Ce{constructor(){super(),this.isBone=!0,this.type="Bone"}},xs=class extends St{constructor(e=null,t=1,n=1,i,s,a,o,c,l=wi,h=wi,d,u){super(null,a,o,c,l,h,i,s,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Fl=new te,ku=new te,vs=class r{constructor(e=[],t=[]){this.uuid=wt(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new te)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new te;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,a=e.length;s<a;s++){let o=e[s]?e[s].matrixWorld:ku;Fl.multiplyMatrices(o,t[s]),Fl.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new r(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new xs(t,e,e,Go,aa);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let s=e.bones[n],a=t[s];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),a=new Ti),this.bones.push(a),this.boneInverses.push(new te().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,s=t.length;i<s;i++){let a=t[i];e.bones.push(a.uuid);let o=n[i];e.boneInverses.push(o.toArray())}return e}},_n=class extends Xe{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},vi=new te,Bl=new te,Nr=[],Ol=new lt,Pu=new te,cs=new vn,ls=new et,_s=class extends vn{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new _n(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Pu)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new lt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,vi),Ol.copy(e.boundingBox).applyMatrix4(vi),this.boundingBox.union(Ol)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new et),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,vi),ls.copy(e.boundingSphere).applyMatrix4(vi),this.boundingSphere.union(ls)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,a=e*s+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(cs.geometry=this.geometry,cs.material=this.material,cs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ls.copy(this.boundingSphere),ls.applyMatrix4(n),e.ray.intersectsSphere(ls)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,vi),Bl.multiplyMatrices(n,vi),cs.matrixWorld=Bl,cs.raycast(e,Nr);for(let a=0,o=Nr.length;a<o;a++){let c=Nr[a];c.instanceId=s,c.object=this,t.push(c)}Nr.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new _n(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new xs(new Float32Array(i*this.count),i,this.count,$l,aa));let s=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=i*e;s[c]=o,s.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},lo=new L,Lu=new L,Nu=new oe,jt=class{constructor(e=new L(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=lo.subVectors(n,t).cross(Lu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(lo),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Nu.getNormalMatrix(e),i=this.coplanarPoint(lo).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ln=new et,Ur=new L,Qr=class{constructor(e=new jt,t=new jt,n=new jt,i=new jt,s=new jt,a=new jt){this.planes=[e,t,n,i,s,a]}set(e,t,n,i,s,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=yn){let n=this.planes,i=e.elements,s=i[0],a=i[1],o=i[2],c=i[3],l=i[4],h=i[5],d=i[6],u=i[7],p=i[8],f=i[9],g=i[10],b=i[11],m=i[12],y=i[13],_=i[14],x=i[15];if(n[0].setComponents(c-s,u-l,b-p,x-m).normalize(),n[1].setComponents(c+s,u+l,b+p,x+m).normalize(),n[2].setComponents(c+a,u+h,b+f,x+y).normalize(),n[3].setComponents(c-a,u-h,b-f,x-y).normalize(),n[4].setComponents(c-o,u-d,b-g,x-_).normalize(),t===yn)n[5].setComponents(c+o,u+d,b+g,x+_).normalize();else if(t===Wr)n[5].setComponents(o,d,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ln.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ln.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ln)}intersectsSprite(e){return Ln.center.set(0,0,0),Ln.radius=.7071067811865476,Ln.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ln)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(Ur.x=i.normal.x>0?e.max.x:e.min.x,Ur.y=i.normal.y>0?e.max.y:e.min.y,Ur.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Ur)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Ri=class extends At{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ce(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Zr=new L,$r=new L,zl=new te,hs=new Gn,Dr=new et,ho=new L,Gl=new L,Xn=class extends Ce{constructor(e=new Kt,t=new Ri){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)Zr.fromBufferAttribute(t,i-1),$r.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Zr.distanceTo($r);e.setAttribute("lineDistance",new Hn(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Dr.copy(n.boundingSphere),Dr.applyMatrix4(i),Dr.radius+=s,e.ray.intersectsSphere(Dr)===!1)return;zl.copy(i).invert(),hs.copy(e.ray).applyMatrix4(zl);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let p=Math.max(0,a.start),f=Math.min(h.count,a.start+a.count);for(let g=p,b=f-1;g<b;g+=l){let m=h.getX(g),y=h.getX(g+1),_=Fr(this,e,hs,c,m,y,g);_&&t.push(_)}if(this.isLineLoop){let g=h.getX(f-1),b=h.getX(p),m=Fr(this,e,hs,c,g,b,f-1);m&&t.push(m)}}else{let p=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let g=p,b=f-1;g<b;g+=l){let m=Fr(this,e,hs,c,g,g+1,g);m&&t.push(m)}if(this.isLineLoop){let g=Fr(this,e,hs,c,f-1,p,f-1);g&&t.push(g)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Fr(r,e,t,n,i,s,a){let o=r.geometry.attributes.position;if(Zr.fromBufferAttribute(o,i),$r.fromBufferAttribute(o,s),t.distanceSqToSegment(Zr,$r,ho,Gl)>n)return;ho.applyMatrix4(r.matrixWorld);let l=e.ray.origin.distanceTo(ho);if(!(l<e.near||l>e.far))return{distance:l,point:Gl.clone().applyMatrix4(r.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:r}}var Vl=new L,Hl=new L,Ms=class extends Xn{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)Vl.fromBufferAttribute(t,i),Hl.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Vl.distanceTo(Hl);e.setAttribute("lineDistance",new Hn(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},ws=class extends Xn{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Ci=class extends At{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ce(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Wl=new te,_o=new Gn,Br=new et,Or=new L,Ss=class extends Ce{constructor(e=new Kt,t=new Ci){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Br.copy(n.boundingSphere),Br.applyMatrix4(i),Br.radius+=s,e.ray.intersectsSphere(Br)===!1)return;Wl.copy(i).invert(),_o.copy(e.ray).applyMatrix4(Wl);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,d=n.attributes.position;if(l!==null){let u=Math.max(0,a.start),p=Math.min(l.count,a.start+a.count);for(let f=u,g=p;f<g;f++){let b=l.getX(f);Or.fromBufferAttribute(d,b),jl(Or,b,c,i,e,t,this)}}else{let u=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let f=u,g=p;f<g;f++)Or.fromBufferAttribute(d,f),jl(Or,f,c,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function jl(r,e,t,n,i,s,a){let o=_o.distanceSqToPoint(r);if(o<t){let c=new L;_o.closestPointToPoint(r,c),c.applyMatrix4(n);let l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;s.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var qn=class extends At{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ce(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ce(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ih,this.normalScale=new ge(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Vn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},tt=class extends qn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ge(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return le(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new ce(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new ce(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new ce(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};function zr(r,e){return!r||r.constructor===e?r:typeof e.BYTES_PER_ELEMENT=="number"?new e(r):Array.prototype.slice.call(r)}function Uu(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}function Du(r){function e(i,s){return r[i]-r[s]}let t=r.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function Xl(r,e,t){let n=r.length,i=new r.constructor(n);for(let s=0,a=0;a!==n;++s){let o=t[s]*e;for(let c=0;c!==e;++c)i[a++]=r[o+c]}return i}function oh(r,e,t,n){let i=1,s=r[0];for(;s!==void 0&&s[n]===void 0;)s=r[i++];if(s===void 0)return;let a=s[n];if(a!==void 0)if(Array.isArray(a))do a=s[n],a!==void 0&&(e.push(s.time),t.push(...a)),s=r[i++];while(s!==void 0);else if(a.toArray!==void 0)do a=s[n],a!==void 0&&(e.push(s.time),a.toArray(t,t.length)),s=r[i++];while(s!==void 0);else do a=s[n],a!==void 0&&(e.push(s.time),t.push(a)),s=r[i++];while(s!==void 0)}var Yt=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];e:{t:{let a;n:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=t[++n],e<i)break t}a=t.length;break n}if(!(e>=s)){let o=t[1];e<o&&(n=2,s=o);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=s,s=t[--n-1],e>=s)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let a=0;a!==i;++a)t[a]=n[s+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ea=class extends Yt{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Dn,endingEnd:Dn}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,a=e+1,o=i[s],c=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case Fn:s=e,o=2*t-n;break;case gs:s=i.length-2,o=t+i[s]-i[s+1];break;default:s=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Fn:a=e,c=2*n-t;break;case gs:a=1,c=n+i[1]-i[0];break;default:a=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,p=this._weightNext,f=(n-t)/(i-t),g=f*f,b=g*f,m=-u*b+2*u*g-u*f,y=(1+u)*b+(-1.5-2*u)*g+(-.5+u)*f+1,_=(-1-p)*b+(1.5+p)*g+.5*f,x=p*b-p*g;for(let v=0;v!==o;++v)s[v]=m*a[h+v]+y*a[l+v]+_*a[c+v]+x*a[d+v];return s}},As=class extends Yt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(i-t),d=1-h;for(let u=0;u!==o;++u)s[u]=a[l+u]*d+a[c+u]*h;return s}},ta=class extends Yt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},nt=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=zr(t,this.TimeBufferType),this.values=zr(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:zr(e.times,Array),values:zr(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ta(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new As(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ea(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case On:t=this.InterpolantFactoryMethodDiscrete;break;case zn:t=this.InterpolantFactoryMethodLinear;break;case Gr:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return On;case this.InterpolantFactoryMethodLinear:return zn;case this.InterpolantFactoryMethodSmooth:return Gr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,s=0,a=i-1;for(;s!==i&&n[s]<e;)++s;for(;a!==-1&&n[a]>t;)--a;if(++a,s!==0||a!==i){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=n.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==s;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(i!==void 0&&Uu(i))for(let o=0,c=i.length;o!==c;++o){let l=i[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Gr,s=e.length-1,a=1;for(let o=1;o<s;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(i)c=!0;else{let d=o*n,u=d-n,p=d+n;for(let f=0;f!==n;++f){let g=t[d+f];if(g!==t[u+f]||g!==t[p+f]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let d=o*n,u=a*n;for(let p=0;p!==n;++p)t[u+p]=t[d+p]}++a}}if(s>0){e[a]=e[s];for(let o=s*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};nt.prototype.ValueTypeName="";nt.prototype.TimeBufferType=Float32Array;nt.prototype.ValueBufferType=Float32Array;nt.prototype.DefaultInterpolation=zn;var Jt=class extends nt{constructor(e,t,n){super(e,t,n)}};Jt.prototype.ValueTypeName="bool";Jt.prototype.ValueBufferType=Array;Jt.prototype.DefaultInterpolation=On;Jt.prototype.InterpolantFactoryMethodLinear=void 0;Jt.prototype.InterpolantFactoryMethodSmooth=void 0;var Es=class extends nt{constructor(e,t,n,i){super(e,t,n,i)}};Es.prototype.ValueTypeName="color";var Pt=class extends nt{constructor(e,t,n,i){super(e,t,n,i)}};Pt.prototype.ValueTypeName="number";var na=class extends Yt{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(i-t),l=e*o;for(let h=l+o;l!==h;l+=4)ze.slerpFlat(s,0,a,l-o,a,l,c);return s}},Lt=class extends nt{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new na(this.times,this.values,this.getValueSize(),e)}};Lt.prototype.ValueTypeName="quaternion";Lt.prototype.InterpolantFactoryMethodSmooth=void 0;var Qt=class extends nt{constructor(e,t,n){super(e,t,n)}};Qt.prototype.ValueTypeName="string";Qt.prototype.ValueBufferType=Array;Qt.prototype.DefaultInterpolation=On;Qt.prototype.InterpolantFactoryMethodLinear=void 0;Qt.prototype.InterpolantFactoryMethodSmooth=void 0;var Nt=class extends nt{constructor(e,t,n,i){super(e,t,n,i)}};Nt.prototype.ValueTypeName="vector";var Kn=class{constructor(e="",t=-1,n=[],i=ca){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=wt(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(Bu(n[a]).scale(i));let s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let s=0,a=n.length;s!==a;++s)t.push(nt.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let s=t.length,a=[];for(let o=0;o<s;o++){let c=[],l=[];c.push((o+s-1)%s,o,(o+1)%s),l.push(0,1,0);let h=Du(c);c=Xl(c,1,h),l=Xl(l,1,h),!i&&c[0]===0&&(c.push(s),l.push(l[0])),a.push(new Pt(".morphTargetInfluences["+t[o].name+"]",c,l).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,c=e.length;o<c;o++){let l=e[o],h=l.name.match(s);if(h&&h.length>1){let d=h[1],u=i[d];u||(i[d]=u=[]),u.push(l)}}let a=[];for(let o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],t,n));return a}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(d,u,p,f,g){if(p.length!==0){let b=[],m=[];oh(p,b,m,f),b.length!==0&&g.push(new d(u,b,m))}},i=[],s=e.name||"default",a=e.fps||30,o=e.blendMode,c=e.length||-1,l=e.hierarchy||[];for(let d=0;d<l.length;d++){let u=l[d].keys;if(!(!u||u.length===0))if(u[0].morphTargets){let p={},f;for(f=0;f<u.length;f++)if(u[f].morphTargets)for(let g=0;g<u[f].morphTargets.length;g++)p[u[f].morphTargets[g]]=-1;for(let g in p){let b=[],m=[];for(let y=0;y!==u[f].morphTargets.length;++y){let _=u[f];b.push(_.time),m.push(_.morphTarget===g?1:0)}i.push(new Pt(".morphTargetInfluence["+g+"]",b,m))}c=p.length*a}else{let p=".bones["+t[d].name+"]";n(Nt,p+".position",u,"pos",i),n(Lt,p+".quaternion",u,"rot",i),n(Nt,p+".scale",u,"scl",i)}}return i.length===0?null:new this(s,c,i,o)}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let s=this.tracks[n];t=Math.max(t,s.times[s.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function Fu(r){switch(r.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Pt;case"vector":case"vector2":case"vector3":case"vector4":return Nt;case"color":return Es;case"quaternion":return Lt;case"bool":case"boolean":return Jt;case"string":return Qt}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+r)}function Bu(r){if(r.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Fu(r.type);if(r.times===void 0){let t=[],n=[];oh(r.keys,t,n,"value"),r.times=t,r.values=n}return e.parse!==void 0?e.parse(r):new e(r.name,r.times,r.values,r.interpolation)}var Xt={enabled:!1,files:{},add:function(r,e){this.enabled!==!1&&(this.files[r]=e)},get:function(r){if(this.enabled!==!1)return this.files[r]},remove:function(r){delete this.files[r]},clear:function(){this.files={}}},Ii=class{constructor(e,t,n){let i=this,s=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){o++,s===!1&&i.onStart!==void 0&&i.onStart(h,a,o),s=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return l.push(h,d),this},this.removeHandler=function(h){let d=l.indexOf(h);return d!==-1&&l.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=l.length;d<u;d+=2){let p=l[d],f=l[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return f}return null}}},ch=new Ii,Ut=class{constructor(e){this.manager=e!==void 0?e:ch,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};Ut.DEFAULT_MATERIAL_NAME="__DEFAULT";var Wt={},Mo=class extends Error{constructor(e,t){super(e),this.response=t}},ki=class extends Ut{constructor(e){super(e),this.mimeType="",this.responseType=""}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=Xt.get(e);if(s!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0),s;if(Wt[e]!==void 0){Wt[e].push({onLoad:t,onProgress:n,onError:i});return}Wt[e]=[],Wt[e].push({onLoad:t,onProgress:n,onError:i});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,c=this.responseType;fetch(a).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=Wt[e],d=l.body.getReader(),u=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),p=u?parseInt(u):0,f=p!==0,g=0,b=new ReadableStream({start(m){y();function y(){d.read().then(({done:_,value:x})=>{if(_)m.close();else{g+=x.byteLength;let v=new ProgressEvent("progress",{lengthComputable:f,loaded:g,total:p});for(let M=0,S=h.length;M<S;M++){let A=h[M];A.onProgress&&A.onProgress(v)}m.enqueue(x),y()}},_=>{m.error(_)})}}});return new Response(b)}else throw new Mo(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return l.json();default:if(o==="")return l.text();{let d=/charset="?([^;"\s]*)"?/i.exec(o),u=d&&d[1]?d[1].toLowerCase():void 0,p=new TextDecoder(u);return l.arrayBuffer().then(f=>p.decode(f))}}}).then(l=>{Xt.add(e,l);let h=Wt[e];delete Wt[e];for(let d=0,u=h.length;d<u;d++){let p=h[d];p.onLoad&&p.onLoad(l)}}).catch(l=>{let h=Wt[e];if(h===void 0)throw this.manager.itemError(e),l;delete Wt[e];for(let d=0,u=h.length;d<u;d++){let p=h[d];p.onError&&p.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var ia=class extends Ut{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,a=Xt.get(e);if(a!==void 0)return s.manager.itemStart(e),setTimeout(function(){t&&t(a),s.manager.itemEnd(e)},0),a;let o=jr("img");function c(){h(),Xt.add(e,this),t&&t(this),s.manager.itemEnd(e)}function l(d){h(),i&&i(d),s.manager.itemError(e),s.manager.itemEnd(e)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),s.manager.itemStart(e),o.src=e,o}};var Ts=class extends Ut{constructor(e){super(e)}load(e,t,n,i){let s=new St,a=new ia(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){s.image=o,s.needsUpdate=!0,t!==void 0&&t(s)},n,i),s}},Pi=class extends Ce{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ce(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}};var uo=new te,ql=new L,Kl=new L,Rs=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ge(512,512),this.mapType=zo,this.map=null,this.mapPass=null,this.matrix=new te,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Qr,this._frameExtents=new ge(1,1),this._viewportCount=1,this._viewports=[new je(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;ql.setFromMatrixPosition(e.matrixWorld),t.position.copy(ql),Kl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Kl),t.updateMatrixWorld(),uo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(uo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(uo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},wo=class extends Rs{constructor(){super(new Wn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=Si*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height,s=e.distance||t.far;(n!==t.fov||i!==t.aspect||s!==t.far)&&(t.fov=n,t.aspect=i,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Cs=class extends Pi{constructor(e,t,n=0,i=Math.PI/3,s=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ce.DEFAULT_UP),this.updateMatrix(),this.target=new Ce,this.distance=n,this.angle=i,this.penumbra=s,this.decay=a,this.map=null,this.shadow=new wo}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Yl=new te,ds=new L,fo=new L,So=class extends Rs{constructor(){super(new Wn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ge(4,2),this._viewportCount=6,this._viewports=[new je(2,1,1,1),new je(0,1,1,1),new je(3,1,1,1),new je(1,1,1,1),new je(3,0,1,1),new je(1,0,1,1)],this._cubeDirections=[new L(1,0,0),new L(-1,0,0),new L(0,0,1),new L(0,0,-1),new L(0,1,0),new L(0,-1,0)],this._cubeUps=[new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,0,1),new L(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,i=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),ds.setFromMatrixPosition(e.matrixWorld),n.position.copy(ds),fo.copy(n.position),fo.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(fo),n.updateMatrixWorld(),i.makeTranslation(-ds.x,-ds.y,-ds.z),Yl.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Yl)}},Is=class extends Pi{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new So}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Li=class extends bs{constructor(e=-1,t=1,n=1,i=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-e,a=n+e,o=i+t,c=i-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,a=s+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ao=class extends Rs{constructor(){super(new Li(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ks=class extends Pi{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ce.DEFAULT_UP),this.updateMatrix(),this.target=new Ce,this.shadow=new Ao}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Zt=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Ps=class extends Ut{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,a=Xt.get(e);if(a!==void 0){if(s.manager.itemStart(e),a.then){a.then(l=>{t&&t(l),s.manager.itemEnd(e)}).catch(l=>{i&&i(l)});return}return setTimeout(function(){t&&t(a),s.manager.itemEnd(e)},0),a}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;let c=fetch(e,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(l){return Xt.add(e,l),t&&t(l),s.manager.itemEnd(e),l}).catch(function(l){i&&i(l),Xt.remove(e),s.manager.itemError(e),s.manager.itemEnd(e)});Xt.add(e,c),s.manager.itemStart(e)}};var sa=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let i,s,a;switch(t){case"quaternion":i=this._slerp,s=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,s=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,s=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=s,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,i=this.valueSize,s=e*i+i,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==i;++o)n[s+o]=n[o];a=t}else{a+=t;let o=t/a;this._mixBufferRegion(n,s,0,o,i)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,i,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,i=e*t+t,s=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){let c=t*this._origIndex;this._mixBufferRegion(n,i,c,1-s,t)}a>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*t,1,t);for(let c=t,l=t+t;c!==l;++c)if(n[c]!==n[c+t]){o.setValue(n,i);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,i=n*this._origIndex;e.getValue(t,i);for(let s=n,a=i;s!==a;++s)t[s]=t[i+s%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,i,s){if(i>=.5)for(let a=0;a!==s;++a)e[t+a]=e[n+a]}_slerp(e,t,n,i){ze.slerpFlat(e,t,e,t,e,n,i)}_slerpAdditive(e,t,n,i,s){let a=this._workIndex*s;ze.multiplyQuaternionsFlat(e,a,e,t,e,n),ze.slerpFlat(e,t,e,t,e,a,i)}_lerp(e,t,n,i,s){let a=1-i;for(let o=0;o!==s;++o){let c=t+o;e[c]=e[c]*a+e[n+o]*i}}_lerpAdditive(e,t,n,i,s){for(let a=0;a!==s;++a){let o=t+a;e[o]=e[o]+e[n+a]*i}}},Xo="\\[\\]\\.:\\/",Ou=new RegExp("["+Xo+"]","g"),qo="[^"+Xo+"]",zu="[^"+Xo.replace("\\.","")+"]",Gu=/((?:WC+[\/:])*)/.source.replace("WC",qo),Vu=/(WCOD+)?/.source.replace("WCOD",zu),Hu=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",qo),Wu=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",qo),ju=new RegExp("^"+Gu+Vu+Hu+Wu+"$"),Xu=["material","materials","bones","map"],Eo=class{constructor(e,t,n){let i=n||xe.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},xe=class r{constructor(e,t,n){this.path=t,this.parsedPath=n||r.parseTrackName(t),this.node=r.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new r.Composite(e,t,n):new r(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ou,"")}static parseTrackName(e){let t=ju.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);Xu.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(e||(e=r.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[i];if(a===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};xe.Composite=Eo;xe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};xe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};xe.prototype.GetterByBindingType=[xe.prototype._getValue_direct,xe.prototype._getValue_array,xe.prototype._getValue_arrayElement,xe.prototype._getValue_toArray];xe.prototype.SetterByBindingTypeAndVersioning=[[xe.prototype._setValue_direct,xe.prototype._setValue_direct_setNeedsUpdate,xe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[xe.prototype._setValue_array,xe.prototype._setValue_array_setNeedsUpdate,xe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[xe.prototype._setValue_arrayElement,xe.prototype._setValue_arrayElement_setNeedsUpdate,xe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[xe.prototype._setValue_fromArray,xe.prototype._setValue_fromArray_setNeedsUpdate,xe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ra=class{constructor(e,t,n=null,i=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=i;let s=t.tracks,a=s.length,o=new Array(a),c={endingStart:Dn,endingEnd:Dn};for(let l=0;l!==a;++l){let h=s[l].createInterpolant(null);o[l]=h,h.settings=c}this._interpolantSettings=c,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=eh,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let i=this._clip.duration,s=e._clip.duration,a=s/i,o=i/s;e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let i=this._mixer,s=i.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let c=o.parameterPositions,l=o.sampleValues;return c[0]=s,c[1]=s+n,l[0]=e/a,l[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,i){if(!this.enabled){this._updateWeight(e);return}let s=this._startTime;if(s!==null){let c=(e-s)*n;c<0||n===0?t=0:(this._startTime=null,t=n*c)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let c=this._interpolants,l=this._propertyBindings;switch(this.blendMode){case nh:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(a),l[h].accumulateAdditive(o);break;case ca:default:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(a),l[h].accumulate(i,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,i=this.time+e,s=this._loopCount,a=n===th;if(e===0)return s===-1?i:a&&(s&1)===1?t-i:i;if(n===oa){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(i>=t)i=t;else if(i<0)i=0;else{this.time=i;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(s===-1&&(e>=0?(s=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),i>=t||i<0){let o=Math.floor(i/t);i-=t*o,s+=Math.abs(o);let c=this.repetitions-s;if(c<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=e>0?t:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(c===1){let l=e<0;this._setEndings(l,!l,a)}else this._setEndings(!1,!1,a);this._loopCount=s,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=i;if(a&&(s&1)===1)return t-i}return i}_setEndings(e,t,n){let i=this._interpolantSettings;n?(i.endingStart=Fn,i.endingEnd=Fn):(e?i.endingStart=this.zeroSlopeAtStart?Fn:Dn:i.endingStart=gs,t?i.endingEnd=this.zeroSlopeAtEnd?Fn:Dn:i.endingEnd=gs)}_scheduleFading(e,t,n){let i=this._mixer,s=i.time,a=this._weightInterpolant;a===null&&(a=i._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,c=a.sampleValues;return o[0]=s,c[0]=t,o[1]=s+e,c[1]=n,this}},qu=new Float32Array(1),Ls=class extends xn{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){let n=e._localRoot||this._root,i=e._clip.tracks,s=i.length,a=e._propertyBindings,o=e._interpolants,c=n.uuid,l=this._bindingsByRootAndName,h=l[c];h===void 0&&(h={},l[c]=h);for(let d=0;d!==s;++d){let u=i[d],p=u.name,f=h[p];if(f!==void 0)++f.referenceCount,a[d]=f;else{if(f=a[d],f!==void 0){f._cacheIndex===null&&(++f.referenceCount,this._addInactiveBinding(f,c,p));continue}let g=t&&t._propertyBindings[d].binding.parsedPath;f=new sa(xe.create(n,p,g),u.ValueTypeName,u.getValueSize()),++f.referenceCount,this._addInactiveBinding(f,c,p),a[d]=f}o[d].resultBuffer=f.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,i=e._clip.uuid,s=this._actionsByClip[i];this._bindAction(e,s&&s.knownActions[0]),this._addInactiveAction(e,i,n)}let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let i=this._actions,s=this._actionsByClip,a=s[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,s[t]=a;else{let o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=i.length,i.push(e),a.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],i=e._cacheIndex;n._cacheIndex=i,t[i]=n,t.pop(),e._cacheIndex=null;let s=e._clip.uuid,a=this._actionsByClip,o=a[s],c=o.knownActions,l=c[c.length-1],h=e._byClipCacheIndex;l._byClipCacheIndex=h,c[h]=l,c.pop(),e._byClipCacheIndex=null;let d=o.actionByRoot,u=(e._localRoot||this._root).uuid;delete d[u],c.length===0&&delete a[s],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,i=this._nActiveActions++,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,i=--this._nActiveActions,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_addInactiveBinding(e,t,n){let i=this._bindingsByRootAndName,s=this._bindings,a=i[t];a===void 0&&(a={},i[t]=a),a[n]=e,e._cacheIndex=s.length,s.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,i=n.rootNode.uuid,s=n.path,a=this._bindingsByRootAndName,o=a[i],c=t[t.length-1],l=e._cacheIndex;c._cacheIndex=l,t[l]=c,t.pop(),delete o[s],Object.keys(o).length===0&&delete a[i]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,i=this._nActiveBindings++,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,i=--this._nActiveBindings,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new As(new Float32Array(2),new Float32Array(2),1,qu),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,i=--this._nActiveControlInterpolants,s=t[i];e.__cacheIndex=i,t[i]=e,s.__cacheIndex=n,t[n]=s}clipAction(e,t,n){let i=t||this._root,s=i.uuid,a=typeof e=="string"?Kn.findByName(i,e):e,o=a!==null?a.uuid:e,c=this._actionsByClip[o],l=null;if(n===void 0&&(a!==null?n=a.blendMode:n=ca),c!==void 0){let d=c.actionByRoot[s];if(d!==void 0&&d.blendMode===n)return d;l=c.knownActions[0],a===null&&(a=l._clip)}if(a===null)return null;let h=new ra(this,a,t,n);return this._bindAction(h,l),this._addInactiveAction(h,o,s),h}existingAction(e,t){let n=t||this._root,i=n.uuid,s=typeof e=="string"?Kn.findByName(n,e):e,a=s?s.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[i]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,i=this.time+=e,s=Math.sign(e),a=this._accuIndex^=1;for(let l=0;l!==n;++l)t[l]._update(i,e,s,a);let o=this._bindings,c=this._nActiveBindings;for(let l=0;l!==c;++l)o[l].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,i=this._actionsByClip,s=i[n];if(s!==void 0){let a=s.knownActions;for(let o=0,c=a.length;o!==c;++o){let l=a[o];this._deactivateAction(l);let h=l._cacheIndex,d=t[t.length-1];l._cacheIndex=null,l._byClipCacheIndex=null,d._cacheIndex=h,t[h]=d,t.pop(),this._removeInactiveBindingsForAction(l)}delete i[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let a in n){let o=n[a].actionByRoot,c=o[t];c!==void 0&&(this._deactivateAction(c),this._removeInactiveAction(c))}let i=this._bindingsByRootAndName,s=i[t];if(s!==void 0)for(let a in s){let o=s[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:To}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=To);var Ku=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Yu=`#ifdef USE_ALPHAHASH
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
#endif`,Ju=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Qu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Zu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,$u=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ef=`#ifdef USE_AOMAP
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
#endif`,tf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,nf=`#ifdef USE_BATCHING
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
#endif`,sf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,rf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,af=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,of=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,cf=`#ifdef USE_IRIDESCENCE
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
#endif`,lf=`#ifdef USE_BUMPMAP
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
#endif`,hf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,df=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,uf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ff=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,pf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,mf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,gf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,bf=`#if defined( USE_COLOR_ALPHA )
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
#endif`,yf=`#define PI 3.141592653589793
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
} // validated`,xf=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,vf=`vec3 transformedNormal = objectNormal;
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
#endif`,_f=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Mf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,wf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Sf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Af="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ef=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Tf=`#ifdef USE_ENVMAP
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
#endif`,Rf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Cf=`#ifdef USE_ENVMAP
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
#endif`,If=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,kf=`#ifdef USE_ENVMAP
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
#endif`,Pf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Lf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Nf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Uf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Df=`#ifdef USE_GRADIENTMAP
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
}`,Ff=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Bf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Of=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,zf=`uniform bool receiveShadow;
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
#endif`,Gf=`#ifdef USE_ENVMAP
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
#endif`,Vf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Hf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Wf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,jf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Xf=`PhysicalMaterial material;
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
#endif`,qf=`struct PhysicalMaterial {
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
}`,Kf=`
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
#endif`,Yf=`#if defined( RE_IndirectDiffuse )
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
#endif`,Jf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Qf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Zf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,$f=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ep=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,tp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,np=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ip=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,sp=`#if defined( USE_POINTS_UV )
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
#endif`,rp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ap=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,op=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,cp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,lp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hp=`#ifdef USE_MORPHTARGETS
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
#endif`,dp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,up=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,fp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,pp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,mp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,gp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,bp=`#ifdef USE_NORMALMAP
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
#endif`,yp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,xp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,vp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,_p=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Mp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,wp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Sp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ap=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ep=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Tp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Rp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Cp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ip=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,kp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Pp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Lp=`float getShadowMask() {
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
}`,Np=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Up=`#ifdef USE_SKINNING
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
#endif`,Dp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Fp=`#ifdef USE_SKINNING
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
#endif`,Bp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Op=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,zp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Gp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Vp=`#ifdef USE_TRANSMISSION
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
#endif`,Hp=`#ifdef USE_TRANSMISSION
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
#endif`,Wp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,jp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Xp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,qp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Kp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Yp=`uniform sampler2D t2D;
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
}`,Jp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Qp=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Zp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$p=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,em=`#include <common>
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
}`,tm=`#if DEPTH_PACKING == 3200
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
}`,nm=`#define DISTANCE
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
}`,im=`#define DISTANCE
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
}`,sm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,rm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,am=`uniform float scale;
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
}`,om=`uniform vec3 diffuse;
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
}`,cm=`#include <common>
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
}`,lm=`uniform vec3 diffuse;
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
}`,hm=`#define LAMBERT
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
}`,dm=`#define LAMBERT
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
}`,um=`#define MATCAP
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
}`,fm=`#define MATCAP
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
}`,pm=`#define NORMAL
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
}`,mm=`#define NORMAL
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
}`,gm=`#define PHONG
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
}`,bm=`#define PHONG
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
}`,ym=`#define STANDARD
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
}`,xm=`#define STANDARD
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
}`,vm=`#define TOON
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
}`,_m=`#define TOON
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
}`,Mm=`uniform float size;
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
}`,wm=`uniform vec3 diffuse;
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
}`,Sm=`#include <common>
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
}`,Am=`uniform vec3 color;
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
}`,Em=`uniform float rotation;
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
}`,Tm=`uniform vec3 diffuse;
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
}`,de={alphahash_fragment:Ku,alphahash_pars_fragment:Yu,alphamap_fragment:Ju,alphamap_pars_fragment:Qu,alphatest_fragment:Zu,alphatest_pars_fragment:$u,aomap_fragment:ef,aomap_pars_fragment:tf,batching_pars_vertex:nf,batching_vertex:sf,begin_vertex:rf,beginnormal_vertex:af,bsdfs:of,iridescence_fragment:cf,bumpmap_pars_fragment:lf,clipping_planes_fragment:hf,clipping_planes_pars_fragment:df,clipping_planes_pars_vertex:uf,clipping_planes_vertex:ff,color_fragment:pf,color_pars_fragment:mf,color_pars_vertex:gf,color_vertex:bf,common:yf,cube_uv_reflection_fragment:xf,defaultnormal_vertex:vf,displacementmap_pars_vertex:_f,displacementmap_vertex:Mf,emissivemap_fragment:wf,emissivemap_pars_fragment:Sf,colorspace_fragment:Af,colorspace_pars_fragment:Ef,envmap_fragment:Tf,envmap_common_pars_fragment:Rf,envmap_pars_fragment:Cf,envmap_pars_vertex:If,envmap_physical_pars_fragment:Gf,envmap_vertex:kf,fog_vertex:Pf,fog_pars_vertex:Lf,fog_fragment:Nf,fog_pars_fragment:Uf,gradientmap_pars_fragment:Df,lightmap_pars_fragment:Ff,lights_lambert_fragment:Bf,lights_lambert_pars_fragment:Of,lights_pars_begin:zf,lights_toon_fragment:Vf,lights_toon_pars_fragment:Hf,lights_phong_fragment:Wf,lights_phong_pars_fragment:jf,lights_physical_fragment:Xf,lights_physical_pars_fragment:qf,lights_fragment_begin:Kf,lights_fragment_maps:Yf,lights_fragment_end:Jf,logdepthbuf_fragment:Qf,logdepthbuf_pars_fragment:Zf,logdepthbuf_pars_vertex:$f,logdepthbuf_vertex:ep,map_fragment:tp,map_pars_fragment:np,map_particle_fragment:ip,map_particle_pars_fragment:sp,metalnessmap_fragment:rp,metalnessmap_pars_fragment:ap,morphinstance_vertex:op,morphcolor_vertex:cp,morphnormal_vertex:lp,morphtarget_pars_vertex:hp,morphtarget_vertex:dp,normal_fragment_begin:up,normal_fragment_maps:fp,normal_pars_fragment:pp,normal_pars_vertex:mp,normal_vertex:gp,normalmap_pars_fragment:bp,clearcoat_normal_fragment_begin:yp,clearcoat_normal_fragment_maps:xp,clearcoat_pars_fragment:vp,iridescence_pars_fragment:_p,opaque_fragment:Mp,packing:wp,premultiplied_alpha_fragment:Sp,project_vertex:Ap,dithering_fragment:Ep,dithering_pars_fragment:Tp,roughnessmap_fragment:Rp,roughnessmap_pars_fragment:Cp,shadowmap_pars_fragment:Ip,shadowmap_pars_vertex:kp,shadowmap_vertex:Pp,shadowmask_pars_fragment:Lp,skinbase_vertex:Np,skinning_pars_vertex:Up,skinning_vertex:Dp,skinnormal_vertex:Fp,specularmap_fragment:Bp,specularmap_pars_fragment:Op,tonemapping_fragment:zp,tonemapping_pars_fragment:Gp,transmission_fragment:Vp,transmission_pars_fragment:Hp,uv_pars_fragment:Wp,uv_pars_vertex:jp,uv_vertex:Xp,worldpos_vertex:qp,background_vert:Kp,background_frag:Yp,backgroundCube_vert:Jp,backgroundCube_frag:Qp,cube_vert:Zp,cube_frag:$p,depth_vert:em,depth_frag:tm,distanceRGBA_vert:nm,distanceRGBA_frag:im,equirect_vert:sm,equirect_frag:rm,linedashed_vert:am,linedashed_frag:om,meshbasic_vert:cm,meshbasic_frag:lm,meshlambert_vert:hm,meshlambert_frag:dm,meshmatcap_vert:um,meshmatcap_frag:fm,meshnormal_vert:pm,meshnormal_frag:mm,meshphong_vert:gm,meshphong_frag:bm,meshphysical_vert:ym,meshphysical_frag:xm,meshtoon_vert:vm,meshtoon_frag:_m,points_vert:Mm,points_frag:wm,shadow_vert:Sm,shadow_frag:Am,sprite_vert:Em,sprite_frag:Tm},q={common:{diffuse:{value:new ce(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new oe},alphaMap:{value:null},alphaMapTransform:{value:new oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new oe}},envmap:{envMap:{value:null},envMapRotation:{value:new oe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new oe},normalScale:{value:new ge(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ce(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ce(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new oe},alphaTest:{value:0},uvTransform:{value:new oe}},sprite:{diffuse:{value:new ce(16777215)},opacity:{value:1},center:{value:new ge(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new oe},alphaMap:{value:null},alphaMapTransform:{value:new oe},alphaTest:{value:0}}},lh={basic:{uniforms:Je([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.fog]),vertexShader:de.meshbasic_vert,fragmentShader:de.meshbasic_frag},lambert:{uniforms:Je([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.fog,q.lights,{emissive:{value:new ce(0)}}]),vertexShader:de.meshlambert_vert,fragmentShader:de.meshlambert_frag},phong:{uniforms:Je([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.fog,q.lights,{emissive:{value:new ce(0)},specular:{value:new ce(1118481)},shininess:{value:30}}]),vertexShader:de.meshphong_vert,fragmentShader:de.meshphong_frag},standard:{uniforms:Je([q.common,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.roughnessmap,q.metalnessmap,q.fog,q.lights,{emissive:{value:new ce(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:de.meshphysical_vert,fragmentShader:de.meshphysical_frag},toon:{uniforms:Je([q.common,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.gradientmap,q.fog,q.lights,{emissive:{value:new ce(0)}}]),vertexShader:de.meshtoon_vert,fragmentShader:de.meshtoon_frag},matcap:{uniforms:Je([q.common,q.bumpmap,q.normalmap,q.displacementmap,q.fog,{matcap:{value:null}}]),vertexShader:de.meshmatcap_vert,fragmentShader:de.meshmatcap_frag},points:{uniforms:Je([q.points,q.fog]),vertexShader:de.points_vert,fragmentShader:de.points_frag},dashed:{uniforms:Je([q.common,q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:de.linedashed_vert,fragmentShader:de.linedashed_frag},depth:{uniforms:Je([q.common,q.displacementmap]),vertexShader:de.depth_vert,fragmentShader:de.depth_frag},normal:{uniforms:Je([q.common,q.bumpmap,q.normalmap,q.displacementmap,{opacity:{value:1}}]),vertexShader:de.meshnormal_vert,fragmentShader:de.meshnormal_frag},sprite:{uniforms:Je([q.sprite,q.fog]),vertexShader:de.sprite_vert,fragmentShader:de.sprite_frag},background:{uniforms:{uvTransform:{value:new oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:de.background_vert,fragmentShader:de.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new oe}},vertexShader:de.backgroundCube_vert,fragmentShader:de.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:de.cube_vert,fragmentShader:de.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:de.equirect_vert,fragmentShader:de.equirect_frag},distanceRGBA:{uniforms:Je([q.common,q.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:de.distanceRGBA_vert,fragmentShader:de.distanceRGBA_frag},shadow:{uniforms:Je([q.lights,q.fog,{color:{value:new ce(0)},opacity:{value:1}}]),vertexShader:de.shadow_vert,fragmentShader:de.shadow_frag}};lh.physical={uniforms:Je([lh.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new oe},clearcoatNormalScale:{value:new ge(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new oe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new oe},sheen:{value:0},sheenColor:{value:new ce(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new oe},transmissionSamplerSize:{value:new ge},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new oe},attenuationDistance:{value:0},attenuationColor:{value:new ce(0)},specularColor:{value:new ce(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new oe},anisotropyVector:{value:new ge},anisotropyMap:{value:null},anisotropyMapTransform:{value:new oe}}]),vertexShader:de.meshphysical_vert,fragmentShader:de.meshphysical_frag};var Yn=(1+Math.sqrt(5))/2,Di=1/Yn,s_=[new L(-Yn,Di,0),new L(Yn,Di,0),new L(-Di,0,Yn),new L(Di,0,Yn),new L(0,Yn,-Di),new L(0,Yn,Di),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)];var r_=new Float32Array(16),a_=new Float32Array(9),o_=new Float32Array(4);var c_={[Co]:Io,[ko]:No,[Po]:Uo,[ps]:Lo,[Io]:Co,[No]:ko,[Uo]:Po,[Lo]:ps};function Ko(r,e){if(e===Vo)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),r;if(e===Ui||e===Us){let t=r.getIndex();if(t===null){let a=[],o=r.getAttribute("position");if(o!==void 0){for(let c=0;c<o.count;c++)a.push(c);r.setIndex(a),t=r.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),r}let n=t.count-2,i=[];if(e===Ui)for(let a=1;a<=n;a++)i.push(t.getX(0)),i.push(t.getX(a)),i.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(i.push(t.getX(a)),i.push(t.getX(a+1)),i.push(t.getX(a+2))):(i.push(t.getX(a+2)),i.push(t.getX(a+1)),i.push(t.getX(a)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let s=r.clone();return s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),r}var la=class extends Ut{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new tc(t)}),this.register(function(t){return new nc(t)}),this.register(function(t){return new dc(t)}),this.register(function(t){return new uc(t)}),this.register(function(t){return new fc(t)}),this.register(function(t){return new sc(t)}),this.register(function(t){return new rc(t)}),this.register(function(t){return new ac(t)}),this.register(function(t){return new oc(t)}),this.register(function(t){return new ec(t)}),this.register(function(t){return new cc(t)}),this.register(function(t){return new ic(t)}),this.register(function(t){return new hc(t)}),this.register(function(t){return new lc(t)}),this.register(function(t){return new Zo(t)}),this.register(function(t){return new pc(t)}),this.register(function(t){return new mc(t)})}load(e,t,n,i){let s=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let l=Zt.extractUrlBase(e);a=Zt.resolveURL(l,this.path)}else a=Zt.extractUrlBase(e);this.manager.itemStart(e);let o=function(l){i?i(l):console.error(l),s.manager.itemError(e),s.manager.itemEnd(e)},c=new ki(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{s.parse(l,a,function(h){t(h),s.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let s,a={},o={},c=new TextDecoder;if(typeof e=="string")s=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===ph){try{a[he.KHR_BINARY_GLTF]=new gc(e)}catch(d){i&&i(d);return}s=JSON.parse(a[he.KHR_BINARY_GLTF].content)}else s=JSON.parse(c.decode(e));else s=e;if(s.asset===void 0||s.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new wc(s,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let d=this.pluginCallbacks[h](l);d.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[d.name]=d,a[d.name]=!0}if(s.extensionsUsed)for(let h=0;h<s.extensionsUsed.length;++h){let d=s.extensionsUsed[h],u=s.extensionsRequired||[];switch(d){case he.KHR_MATERIALS_UNLIT:a[d]=new $o;break;case he.KHR_DRACO_MESH_COMPRESSION:a[d]=new bc(s,this.dracoLoader);break;case he.KHR_TEXTURE_TRANSFORM:a[d]=new yc;break;case he.KHR_MESH_QUANTIZATION:a[d]=new xc;break;default:u.indexOf(d)>=0&&o[d]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+d+'".')}}l.setExtensions(a),l.setPlugins(o),l.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,s){n.parse(e,t,i,s)})}};function Rm(){let r={};return{get:function(e){return r[e]},add:function(e,t){r[e]=t},remove:function(e){delete r[e]},removeAll:function(){r={}}}}var he={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Zo=class{constructor(e){this.parser=e,this.name=he.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let s=t[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let s=t.json,c=((s.extensions&&s.extensions[this.name]||{}).lights||[])[e],l,h=new ce(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],ct);let d=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new ks(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Is(h),l.distance=d;break;case"spot":l=new Cs(h),l.distance=d,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),$t(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),i=Promise.resolve(l),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,s=n.json.nodes[e],o=(s.extensions&&s.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(c){return n._getNodeRef(t.cache,o,c)})}},$o=class{constructor(){this.name=he.KHR_MATERIALS_UNLIT}getMaterialType(){return kt}extendParams(e,t,n){let i=[];e.color=new ce(1,1,1),e.opacity=1;let s=t.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let a=s.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],ct),e.opacity=a[3]}s.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",s.baseColorTexture,Pe))}return Promise.all(i)}},ec=class{constructor(e){this.parser=e,this.name=he.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name].emissiveStrength;return s!==void 0&&(t.emissiveIntensity=s),Promise.resolve()}},tc=class{constructor(e){this.parser=e,this.name=he.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:tt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(s.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){let o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new ge(o,o)}return Promise.all(s)}},nc=class{constructor(e){this.parser=e,this.name=he.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:tt}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name];return t.dispersion=s.dispersion!==void 0?s.dispersion:0,Promise.resolve()}},ic=class{constructor(e){this.parser=e,this.name=he.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:tt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(s)}},sc=class{constructor(e){this.parser=e,this.name=he.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:tt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[];t.sheenColor=new ce(0,0,0),t.sheenRoughness=0,t.sheen=1;let a=i.extensions[this.name];if(a.sheenColorFactor!==void 0){let o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],ct)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&s.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,Pe)),a.sheenRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(s)}},rc=class{constructor(e){this.parser=e,this.name=he.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:tt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&s.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(s)}},ac=class{constructor(e){this.parser=e,this.name=he.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:tt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&s.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;let o=a.attenuationColor||[1,1,1];return t.attenuationColor=new ce().setRGB(o[0],o[1],o[2],ct),Promise.all(s)}},oc=class{constructor(e){this.parser=e,this.name=he.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:tt}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name];return t.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}},cc=class{constructor(e){this.parser=e,this.name=he.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:tt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&s.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));let o=a.specularColorFactor||[1,1,1];return t.specularColor=new ce().setRGB(o[0],o[1],o[2],ct),a.specularColorTexture!==void 0&&s.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,Pe)),Promise.all(s)}},lc=class{constructor(e){this.parser=e,this.name=he.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:tt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&s.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(s)}},hc=class{constructor(e){this.parser=e,this.name=he.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:tt}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],a=i.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&s.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(s)}},dc=class{constructor(e){this.parser=e,this.name=he.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let s=i.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,s.source,a)}},uc=class{constructor(e){this.parser=e,this.name=he.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let a=s.extensions[t],o=i.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,a.source,c)}},fc=class{constructor(e){this.parser=e,this.name=he.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let a=s.extensions[t],o=i.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,a.source,c)}},pc=class{constructor(e){this.name=he.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(o){let c=i.byteOffset||0,l=i.byteLength||0,h=i.count,d=i.byteStride,u=new Uint8Array(o,c,l);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,d,u,i.mode,i.filter).then(function(p){return p.buffer}):a.ready.then(function(){let p=new ArrayBuffer(h*d);return a.decodeGltfBuffer(new Uint8Array(p),h,d,u,i.mode,i.filter),p})})}else return null}},mc=class{constructor(e){this.name=he.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let l of i.primitives)if(l.mode!==pt.TRIANGLES&&l.mode!==pt.TRIANGLE_STRIP&&l.mode!==pt.TRIANGLE_FAN&&l.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],c={};for(let l in a)o.push(this.parser.getDependency("accessor",a[l]).then(h=>(c[l]=h,c[l])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(l=>{let h=l.pop(),d=h.isGroup?h.children:[h],u=l[0].count,p=[];for(let f of d){let g=new te,b=new L,m=new ze,y=new L(1,1,1),_=new _s(f.geometry,f.material,u);for(let x=0;x<u;x++)c.TRANSLATION&&b.fromBufferAttribute(c.TRANSLATION,x),c.ROTATION&&m.fromBufferAttribute(c.ROTATION,x),c.SCALE&&y.fromBufferAttribute(c.SCALE,x),_.setMatrixAt(x,g.compose(b,m,y));for(let x in c)if(x==="_COLOR_0"){let v=c[x];_.instanceColor=new _n(v.array,v.itemSize,v.normalized)}else x!=="TRANSLATION"&&x!=="ROTATION"&&x!=="SCALE"&&f.geometry.setAttribute(x,c[x]);Ce.prototype.copy.call(_,f),this.parser.assignFinalMaterial(_),p.push(_)}return h.isGroup?(h.clear(),h.add(...p),h):p[0]}))}},ph="glTF",Ds=12,hh={JSON:1313821514,BIN:5130562},gc=class{constructor(e){this.name=he.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Ds),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==ph)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-Ds,s=new DataView(e,Ds),a=0;for(;a<i;){let o=s.getUint32(a,!0);a+=4;let c=s.getUint32(a,!0);if(a+=4,c===hh.JSON){let l=new Uint8Array(e,Ds+a,o);this.content=n.decode(l)}else if(c===hh.BIN){let l=Ds+a;this.body=e.slice(l,l+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},bc=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=he.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,s=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},c={},l={};for(let h in a){let d=_c[h]||h.toLowerCase();o[d]=a[h]}for(let h in e.attributes){let d=_c[h]||h.toLowerCase();if(a[h]!==void 0){let u=n.accessors[e.attributes[h]],p=Fi[u.componentType];l[d]=p.name,c[d]=u.normalized===!0}}return t.getDependency("bufferView",s).then(function(h){return new Promise(function(d,u){i.decodeDracoFile(h,function(p){for(let f in p.attributes){let g=p.attributes[f],b=c[f];b!==void 0&&(g.normalized=b)}d(p)},o,l,ct,u)})})}},yc=class{constructor(){this.name=he.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},xc=class{constructor(){this.name=he.KHR_MESH_QUANTIZATION}},ha=class extends Yt{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i*3+i;for(let a=0;a!==i;a++)t[a]=n[s+a];return t}interpolate_(e,t,n,i){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=o*2,l=o*3,h=i-t,d=(n-t)/h,u=d*d,p=u*d,f=e*l,g=f-l,b=-2*p+3*u,m=p-u,y=1-b,_=m-u+d;for(let x=0;x!==o;x++){let v=a[g+x+o],M=a[g+x+c]*h,S=a[f+x+o],A=a[f+x]*h;s[x]=y*v+_*M+b*S+m*A}return s}},Cm=new ze,vc=class extends ha{interpolate_(e,t,n,i){let s=super.interpolate_(e,t,n,i);return Cm.fromArray(s).normalize().toArray(s),s}},pt={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Fi={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},dh={9728:wi,9729:Ni,9984:Fo,9985:Oo,9986:Bo,9987:Ns},uh={33071:Un,33648:ms,10497:Bn},Yo={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},_c={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Mn={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Im={CUBICSPLINE:void 0,LINEAR:zn,STEP:On},Jo={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function km(r){return r.DefaultMaterial===void 0&&(r.DefaultMaterial=new qn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Mi})),r.DefaultMaterial}function Jn(r,e,t){for(let n in t.extensions)r[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function $t(r,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(r.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Pm(r,e,t){let n=!1,i=!1,s=!1;for(let l=0,h=e.length;l<h;l++){let d=e[l];if(d.POSITION!==void 0&&(n=!0),d.NORMAL!==void 0&&(i=!0),d.COLOR_0!==void 0&&(s=!0),n&&i&&s)break}if(!n&&!i&&!s)return Promise.resolve(r);let a=[],o=[],c=[];for(let l=0,h=e.length;l<h;l++){let d=e[l];if(n){let u=d.POSITION!==void 0?t.getDependency("accessor",d.POSITION):r.attributes.position;a.push(u)}if(i){let u=d.NORMAL!==void 0?t.getDependency("accessor",d.NORMAL):r.attributes.normal;o.push(u)}if(s){let u=d.COLOR_0!==void 0?t.getDependency("accessor",d.COLOR_0):r.attributes.color;c.push(u)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c)]).then(function(l){let h=l[0],d=l[1],u=l[2];return n&&(r.morphAttributes.position=h),i&&(r.morphAttributes.normal=d),s&&(r.morphAttributes.color=u),r.morphTargetsRelative=!0,r})}function Lm(r,e){if(r.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)r.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(r.morphTargetInfluences.length===t.length){r.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)r.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Nm(r){let e,t=r.extensions&&r.extensions[he.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Qo(t.attributes):e=r.indices+":"+Qo(r.attributes)+":"+r.mode,r.targets!==void 0)for(let n=0,i=r.targets.length;n<i;n++)e+=":"+Qo(r.targets[n]);return e}function Qo(r){let e="",t=Object.keys(r).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+r[t[n]]+";";return e}function Mc(r){switch(r){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Um(r){return r.search(/\.jpe?g($|\?)/i)>0||r.search(/^data\:image\/jpeg/)===0?"image/jpeg":r.search(/\.webp($|\?)/i)>0||r.search(/^data\:image\/webp/)===0?"image/webp":r.search(/\.ktx2($|\?)/i)>0||r.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Dm=new te,wc=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Rm,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,s=!1,a=-1;if(typeof navigator<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let c=o.match(/Version\/(\d+)/);i=n&&c?parseInt(c[1],10):-1,s=o.indexOf("Firefox")>-1,a=s?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||s&&a<98?this.textureLoader=new Ts(this.options.manager):this.textureLoader=new Ps(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new ki(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][i.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:i.asset,parser:n,userData:{}};return Jn(s,o,i),$t(o,i),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(o)})).then(function(){for(let c of o.scenes)c.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=t.length;i<s;i++){let a=t[i].joints;for(let o=0,c=a.length;o<c;o++)e[a[o]].isBone=!0}for(let i=0,s=e.length;i<s;i++){let a=e[i];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),s=(a,o)=>{let c=this.associations.get(a);c!=null&&this.associations.set(o,c);for(let[l,h]of a.children.entries())s(h,o.children[l])};return s(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let s=e(t[i]);s&&n.push(s)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(t)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(s,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[he.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(s,a){n.load(Zt.resolveURL(t.uri,i.path),s,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,s=t.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let a=Yo[i.type],o=Fi[i.componentType],c=i.normalized===!0,l=new o(i.count*a);return Promise.resolve(new Xe(l,a,c))}let s=[];return i.bufferView!==void 0?s.push(this.getDependency("bufferView",i.bufferView)):s.push(null),i.sparse!==void 0&&(s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(s).then(function(a){let o=a[0],c=Yo[i.type],l=Fi[i.componentType],h=l.BYTES_PER_ELEMENT,d=h*c,u=i.byteOffset||0,p=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,f=i.normalized===!0,g,b;if(p&&p!==d){let m=Math.floor(u/p),y="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+m+":"+i.count,_=t.cache.get(y);_||(g=new l(o,m*p,i.count*p/h),_=new Ai(g,p/h),t.cache.add(y,_)),b=new Ei(_,c,u%p/h,f)}else o===null?g=new l(i.count*c):g=new l(o,u,i.count*c),b=new Xe(g,c,f);if(i.sparse!==void 0){let m=Yo.SCALAR,y=Fi[i.sparse.indices.componentType],_=i.sparse.indices.byteOffset||0,x=i.sparse.values.byteOffset||0,v=new y(a[1],_,i.sparse.count*m),M=new l(a[2],x,i.sparse.count*c);o!==null&&(b=new Xe(b.array.slice(),b.itemSize,b.normalized)),b.normalized=!1;for(let S=0,A=v.length;S<A;S++){let w=v[S];if(b.setX(w,M[S*c]),c>=2&&b.setY(w,M[S*c+1]),c>=3&&b.setZ(w,M[S*c+2]),c>=4&&b.setW(w,M[S*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}b.normalized=f}return b})}loadTexture(e){let t=this.json,n=this.options,s=t.textures[e].source,a=t.images[s],o=this.textureLoader;if(a.uri){let c=n.manager.getHandler(a.uri);c!==null&&(o=c)}return this.loadTextureImage(e,s,o)}loadTextureImage(e,t,n){let i=this,s=this.json,a=s.textures[e],o=s.images[t],c=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let u=(s.samplers||{})[a.sampler]||{};return h.magFilter=dh[u.magFilter]||Ni,h.minFilter=dh[u.minFilter]||Ns,h.wrapS=uh[u.wrapS]||Bn,h.wrapT=uh[u.wrapT]||Bn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==wi&&h.minFilter!==Ni,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,i=this.json,s=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let a=i.images[e],o=self.URL||self.webkitURL,c=a.uri||"",l=!1;if(a.bufferView!==void 0)c=n.getDependency("bufferView",a.bufferView).then(function(d){l=!0;let u=new Blob([d],{type:a.mimeType});return c=o.createObjectURL(u),c});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(c).then(function(d){return new Promise(function(u,p){let f=u;t.isImageBitmapLoader===!0&&(f=function(g){let b=new St(g);b.needsUpdate=!0,u(b)}),t.load(Zt.resolveURL(d,s.path),f,void 0,p)})}).then(function(d){return l===!0&&o.revokeObjectURL(c),$t(d,a),d.userData.mimeType=a.mimeType||Um(a.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),d});return this.sourceCache[e]=h,h}assignTexture(e,t,n,i){let s=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),s.extensions[he.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[he.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let c=s.associations.get(a);a=s.extensions[he.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),s.associations.set(a,c)}}return i!==void 0&&(a.colorSpace=i),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,s=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new Ci,At.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(o,c)),n=c}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new Ri,At.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(o,c)),n=c}if(i||s||a){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),s&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let c=this.cache.get(o);c||(c=n.clone(),s&&(c.vertexColors=!0),a&&(c.flatShading=!0),i&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(o,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return qn}loadMaterial(e){let t=this,n=this.json,i=this.extensions,s=n.materials[e],a,o={},c=s.extensions||{},l=[];if(c[he.KHR_MATERIALS_UNLIT]){let d=i[he.KHR_MATERIALS_UNLIT];a=d.getMaterialType(),l.push(d.extendParams(o,s,t))}else{let d=s.pbrMetallicRoughness||{};if(o.color=new ce(1,1,1),o.opacity=1,Array.isArray(d.baseColorFactor)){let u=d.baseColorFactor;o.color.setRGB(u[0],u[1],u[2],ct),o.opacity=u[3]}d.baseColorTexture!==void 0&&l.push(t.assignTexture(o,"map",d.baseColorTexture,Pe)),o.metalness=d.metallicFactor!==void 0?d.metallicFactor:1,o.roughness=d.roughnessFactor!==void 0?d.roughnessFactor:1,d.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(o,"metalnessMap",d.metallicRoughnessTexture)),l.push(t.assignTexture(o,"roughnessMap",d.metallicRoughnessTexture))),a=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,o)})))}s.doubleSided===!0&&(o.side=Ro);let h=s.alphaMode||Jo.OPAQUE;if(h===Jo.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===Jo.MASK&&(o.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&a!==kt&&(l.push(t.assignTexture(o,"normalMap",s.normalTexture)),o.normalScale=new ge(1,1),s.normalTexture.scale!==void 0)){let d=s.normalTexture.scale;o.normalScale.set(d,d)}if(s.occlusionTexture!==void 0&&a!==kt&&(l.push(t.assignTexture(o,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&a!==kt){let d=s.emissiveFactor;o.emissive=new ce().setRGB(d[0],d[1],d[2],ct)}return s.emissiveTexture!==void 0&&a!==kt&&l.push(t.assignTexture(o,"emissiveMap",s.emissiveTexture,Pe)),Promise.all(l).then(function(){let d=new a(o);return s.name&&(d.name=s.name),$t(d,s),t.associations.set(d,{materials:e}),s.extensions&&Jn(i,d,s),d})}createUniqueName(e){let t=xe.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function s(o){return n[he.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(c){return fh(c,o,t)})}let a=[];for(let o=0,c=e.length;o<c;o++){let l=e[o],h=Nm(l),d=i[h];if(d)a.push(d.promise);else{let u;l.extensions&&l.extensions[he.KHR_DRACO_MESH_COMPRESSION]?u=s(l):u=fh(new Kt,l,t),i[h]={primitive:l,promise:u},a.push(u)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,i=this.extensions,s=n.meshes[e],a=s.primitives,o=[];for(let c=0,l=a.length;c<l;c++){let h=a[c].material===void 0?km(this.cache):this.getDependency("material",a[c].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(c){let l=c.slice(0,c.length-1),h=c[c.length-1],d=[];for(let p=0,f=h.length;p<f;p++){let g=h[p],b=a[p],m,y=l[p];if(b.mode===pt.TRIANGLES||b.mode===pt.TRIANGLE_STRIP||b.mode===pt.TRIANGLE_FAN||b.mode===void 0)m=s.isSkinnedMesh===!0?new ys(g,y):new vn(g,y),m.isSkinnedMesh===!0&&m.normalizeSkinWeights(),b.mode===pt.TRIANGLE_STRIP?m.geometry=Ko(m.geometry,Us):b.mode===pt.TRIANGLE_FAN&&(m.geometry=Ko(m.geometry,Ui));else if(b.mode===pt.LINES)m=new Ms(g,y);else if(b.mode===pt.LINE_STRIP)m=new Xn(g,y);else if(b.mode===pt.LINE_LOOP)m=new ws(g,y);else if(b.mode===pt.POINTS)m=new Ss(g,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+b.mode);Object.keys(m.geometry.morphAttributes).length>0&&Lm(m,s),m.name=t.createUniqueName(s.name||"mesh_"+e),$t(m,s),b.extensions&&Jn(i,m,b),t.assignFinalMaterial(m),d.push(m)}for(let p=0,f=d.length;p<f;p++)t.associations.set(d[p],{meshes:e,primitives:p});if(d.length===1)return s.extensions&&Jn(i,d[0],s),d[0];let u=new jn;s.extensions&&Jn(i,u,s),t.associations.set(u,{meshes:e});for(let p=0,f=d.length;p<f;p++)u.add(d[p]);return u})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Wn(jo.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new Li(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),$t(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,s=t.joints.length;i<s;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let s=i.pop(),a=i,o=[],c=[];for(let l=0,h=a.length;l<h;l++){let d=a[l];if(d){o.push(d);let u=new te;s!==null&&u.fromArray(s.array,l*16),c.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new vs(o,c)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],s=i.name?i.name:"animation_"+e,a=[],o=[],c=[],l=[],h=[];for(let d=0,u=i.channels.length;d<u;d++){let p=i.channels[d],f=i.samplers[p.sampler],g=p.target,b=g.node,m=i.parameters!==void 0?i.parameters[f.input]:f.input,y=i.parameters!==void 0?i.parameters[f.output]:f.output;g.node!==void 0&&(a.push(this.getDependency("node",b)),o.push(this.getDependency("accessor",m)),c.push(this.getDependency("accessor",y)),l.push(f),h.push(g))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(d){let u=d[0],p=d[1],f=d[2],g=d[3],b=d[4],m=[];for(let y=0,_=u.length;y<_;y++){let x=u[y],v=p[y],M=f[y],S=g[y],A=b[y];if(x===void 0)continue;x.updateMatrix&&x.updateMatrix();let w=n._createAnimationTracks(x,v,M,S,A);if(w)for(let E=0;E<w.length;E++)m.push(w[E])}return new Kn(s,void 0,m)})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(s){let a=n._getNodeRef(n.meshCache,i.mesh,s);return i.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let c=0,l=i.weights.length;c<l;c++)o.morphTargetInfluences[c]=i.weights[c]}),a})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],s=n._loadNodeShallow(e),a=[],o=i.children||[];for(let l=0,h=o.length;l<h;l++)a.push(n.getDependency("node",o[l]));let c=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(a),c]).then(function(l){let h=l[0],d=l[1],u=l[2];u!==null&&h.traverse(function(p){p.isSkinnedMesh&&p.bind(u,Dm)});for(let p=0,f=d.length;p<f;p++)h.add(d[p]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let s=t.nodes[e],a=s.name?i.createUniqueName(s.name):"",o=[],c=i._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&o.push(c),s.camera!==void 0&&o.push(i.getDependency("camera",s.camera).then(function(l){return i._getNodeRef(i.cameraCache,s.camera,l)})),i._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){o.push(l)}),this.nodeCache[e]=Promise.all(o).then(function(l){let h;if(s.isBone===!0?h=new Ti:l.length>1?h=new jn:l.length===1?h=l[0]:h=new Ce,h!==l[0])for(let d=0,u=l.length;d<u;d++)h.add(l[d]);if(s.name&&(h.userData.name=s.name,h.name=a),$t(h,s),s.extensions&&Jn(n,h,s),s.matrix!==void 0){let d=new te;d.fromArray(s.matrix),h.applyMatrix4(d)}else s.translation!==void 0&&h.position.fromArray(s.translation),s.rotation!==void 0&&h.quaternion.fromArray(s.rotation),s.scale!==void 0&&h.scale.fromArray(s.scale);return i.associations.has(h)||i.associations.set(h,{}),i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,s=new jn;n.name&&(s.name=i.createUniqueName(n.name)),$t(s,n),n.extensions&&Jn(t,s,n);let a=n.nodes||[],o=[];for(let c=0,l=a.length;c<l;c++)o.push(i.getDependency("node",a[c]));return Promise.all(o).then(function(c){for(let h=0,d=c.length;h<d;h++)s.add(c[h]);let l=h=>{let d=new Map;for(let[u,p]of i.associations)(u instanceof At||u instanceof St)&&d.set(u,p);return h.traverse(u=>{let p=i.associations.get(u);p!=null&&d.set(u,p)}),d};return i.associations=l(s),s})}_createAnimationTracks(e,t,n,i,s){let a=[],o=e.name?e.name:e.uuid,c=[];Mn[s.path]===Mn.weights?e.traverse(function(u){u.morphTargetInfluences&&c.push(u.name?u.name:u.uuid)}):c.push(o);let l;switch(Mn[s.path]){case Mn.weights:l=Pt;break;case Mn.rotation:l=Lt;break;case Mn.translation:case Mn.scale:l=Nt;break;default:switch(n.itemSize){case 1:l=Pt;break;case 2:case 3:default:l=Nt;break}break}let h=i.interpolation!==void 0?Im[i.interpolation]:zn,d=this._getArrayFromAccessor(n);for(let u=0,p=c.length;u<p;u++){let f=new l(c[u]+"."+Mn[s.path],t.array,d,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(f),a.push(f)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Mc(t.constructor),i=new Float32Array(t.length);for(let s=0,a=t.length;s<a;s++)i[s]=t[s]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof Lt?vc:ha;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Fm(r,e,t){let n=e.attributes,i=new lt;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],c=o.min,l=o.max;if(c!==void 0&&l!==void 0){if(i.set(new L(c[0],c[1],c[2]),new L(l[0],l[1],l[2])),o.normalized){let h=Mc(Fi[o.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let s=e.targets;if(s!==void 0){let o=new L,c=new L;for(let l=0,h=s.length;l<h;l++){let d=s[l];if(d.POSITION!==void 0){let u=t.json.accessors[d.POSITION],p=u.min,f=u.max;if(p!==void 0&&f!==void 0){if(c.setX(Math.max(Math.abs(p[0]),Math.abs(f[0]))),c.setY(Math.max(Math.abs(p[1]),Math.abs(f[1]))),c.setZ(Math.max(Math.abs(p[2]),Math.abs(f[2]))),u.normalized){let g=Mc(Fi[u.componentType]);c.multiplyScalar(g)}o.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}r.boundingBox=i;let a=new et;i.getCenter(a.center),a.radius=i.min.distanceTo(i.max)/2,r.boundingSphere=a}function fh(r,e,t){let n=e.attributes,i=[];function s(a,o){return t.getDependency("accessor",a).then(function(c){r.setAttribute(o,c)})}for(let a in n){let o=_c[a]||a.toLowerCase();o in r.attributes||i.push(s(n[a],o))}if(e.indices!==void 0&&!r.index){let a=t.getDependency("accessor",e.indices).then(function(o){r.setIndex(o)});i.push(a)}return Ye.workingColorSpace!==ct&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ye.workingColorSpace}" not supported.`),$t(r,e),Fm(r,e,t),Promise.all(i).then(function(){return e.targets!==void 0?Pm(r,e.targets,t):r})}function Bm(r){if(!r)return;let e=r.bones.findIndex(t=>/(?:^|[_.: -])(?:hips?|pelvis)$/i.test(t.userData.name||t.name));if(e>=0)return r.boneInverses[e].clone().invert().elements[12]}function Om(r){let e=r.name.toLowerCase(),t=e.replace(/left|right|(^|[_. -])[lr](?=$|[_. -])/,"$1*");return t!==e?t+"/"+r.primitiveIndex:r.material.uuid+"/"+r.v+"/"+r.faces}function mh(r){let{e,parts:t,normals:n}=r,i=new te,s=new L,a=new Map,o=[],c=1/0,l=-1/0;for(let b of t){let m=3*b.begin,y=m+3*b.v,_=b.skin?b.mesh.bindMatrix:b.restMatrix,x=!_.equals(i);n.set(b.neutral||r.input.subarray(m,y),m);let v=1/0,M=-1/0;for(let S=m;S<y;S+=3)x&&s.fromArray(n,S).applyMatrix4(_).toArray(n,S),v=Math.min(v,n[S]),M=Math.max(M,n[S]);c=Math.min(c,v),l=Math.max(l,M),a.has(b.skin)||a.set(b.skin,Bm(b.skin)),o.push({lo:v,hi:M})}let h=l-c;if(!Number.isFinite(h)||!h)return e.ch_normals(0),0;let d=(c+l)*.5,u=Math.abs(d)<h*.001?0:d,p=h*1e-5,f=0,g=new Map;for(let[b,m]of t.entries()){let y=a.get(m.skin)??u,{lo:_,hi:x}=o[b];if(_<y-p&&x>y+p)f+=e.ch_mirror_map(b,b,y,h);else{let v=Om(m);g.has(v)||g.set(v,[]),g.get(v).push({i:b,plane:y,lo:_,hi:x})}}for(let b of g.values()){if(b.length!==2)continue;let[m,y]=b;Math.abs(m.plane-y.plane)>p||(m.hi+m.lo-2*m.plane)*(y.hi+y.lo-2*y.plane)>=0||Math.max(Math.abs(m.lo+y.hi-2*m.plane),Math.abs(m.hi+y.lo-2*m.plane))>h*.02||(f+=e.ch_mirror_map(m.i,y.i,m.plane,h))}return e.ch_normals(0),f}var da=function(){var r="b9H79Tebbbetm9Geueu9Geub9Gbb9Gsuuuuuuuuuuuu99uueu9Gvuuuuub9Gruuuuuuub9Gvuuuuue999Gvuuuuueu9Gquuuuuuu99uueu9Gwuuuuuu99ueu9Giuuue999Gluuuueu9GiuuueuiOHdilvorlwiDqkbxxbelve9Weiiviebeoweuec:G:Pdkr:Tewo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbz9TW79O9V9Wt9F79P9T9W29P9M95br8E9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9OcttV9P9I91tW7bwQ9TW79O9V9Wt9F79P9T9W29P9M959q9V9P9Ut7bDX9TW79O9V9Wt9F79P9T9W29P9M959t9J9H2Wbqa9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9Wbkl79IV9RbxDwebcekdzsq;B:xeHdbkM9Hi8Au8A99Au8Jjjjjbc;W;qb9Rgs8Kjjjjbcbhzascxfcbc;Kbz:ojjjb8AdnabaeSmbabaeadcdtz:njjjb8AkdndnamcdGmbascxfhHcbhOxekasalcrfci4gecbyd:m:jjjbHjjjjbbgABdxasceBd2aAcbaez:ojjjbhCcbhlcbhednadTmbcbhlabheadhAinaCaeydbgXci4fgQaQRbbgQceaXcrGgXtV86bbaQcu7aX4ceGalfhlaeclfheaAcufgAmbkcualcdtalcFFFFi0EhekascCfhHasaecbyd:m:jjjbHjjjjbbgOBdzascdBd2alcd4alfhXcehAinaAgecethAaeaX6mbkcdhzcbhLascuaecdtgAaecFFFFi0Ecbyd:m:jjjbHjjjjbbgXBdCasciBd2aXcFeaAz:ojjjbhKdnadTmbaecufhYcbh8AindndnaKabaLcdtfgEydbgQc:v;t;h;Ev2aYGgXcdtfgCydbgAcuSmbceheinaOaAcdtfydbaQSmdaXaefhAaecefheaKaAaYGgXcdtfgCydbgAcu9hmbkkaOa8AcdtfaQBdbaCa8ABdba8AhAa8Acefh8AkaEaABdbaLcefgLad9hmbkkaKcbyd1:jjjbH:bjjjbbascdBd2kcbh3aHcualcefgecdtaecFFFFi0Ecbyd:m:jjjbHjjjjbbg5Bdbasa5BdlasazceVgeBd2ascxfaecdtfcuadcitadcFFFFe0Ecbyd:m:jjjbHjjjjbbg8EBdbasa8EBdwasazcdfgeBd2asclfabadalcbz:cjjjbascxfaecdtfcualcdtgealcFFFFi0Eg8Fcbyd:m:jjjbHjjjjbbgABdbasazcifgXBd2ascxfaXcdtfa8Fcbyd:m:jjjbHjjjjbbgaBdbasazclVBd2aAaaaialavaOascxfz:djjjbalcbyd:m:jjjbHjjjjbbhCascxfasyd2ghcdtfaCBdbasahcefgXBd2ascxfaXcdtfa8Fcbyd:m:jjjbHjjjjbbgXBdbasahcdfgQBd2ascxfaQcdtfa8Fcbyd:m:jjjbHjjjjbbgQBdbasahcifggBd2aXcFeaez:ojjjbh8JaQcFeaez:ojjjbh8KdnalTmba8Ecwfh8Lindna5a3gQcefg3cdtfydbgKa5aQcdtgefydbgXSmbaKaX9Rhza8EaXcitfhHa8Kaefh8Ma8JaefhEcbhYindndnaHaYcitfydbg8AaQ9hmbaEaQBdba8MaQBdbxekdna5a8Acdtg8NfgeclfydbgXaeydbgeSmba8EaecitgKfydbaQSmeaXae9Rhyaecu7aXfhLa8LaKfhXcbheinaLaeSmeaecefheaXydbhKaXcwfhXaKaQ9hmbkaeay6meka8Ka8NfgeaQa8AaeydbcuSEBdbaEa8AaQaEydbcuSEBdbkaYcefgYaz9hmbkka3al9hmbkaAhXaahQa8KhKa8JhYcbheindndnaeaXydbg8A9hmbdnaeaQydbg8A9hmbaYydbh8AdnaKydbgLcu9hmba8Acu9hmbaCaefcb86bbxikaCaefhEdnaeaLSmbaea8ASmbaEce86bbxikaEcl86bbxdkdnaeaaa8AcdtgLfydb9hmbdnaKydbgEcuSmbaeaESmbaYydbgzcuSmbaeazSmba8KaLfydbgHcuSmbaHa8ASmba8JaLfydbgLcuSmbaLa8ASmbdnaAaEcdtfydbg8AaAaLcdtfydb9hmba8AaAazcdtfydbgLSmbaLaAaHcdtfydb9hmbaCaefcd86bbxlkaCaefcl86bbxikaCaefcl86bbxdkaCaefcl86bbxekaCaefaCa8AfRbb86bbkaXclfhXaQclfhQaKclfhKaYclfhYalaecefge9hmbkdnaqTmbdndnaOTmbaOheaAhXalhQindnaqaeydbfRbbTmbaCaXydbfcl86bbkaeclfheaXclfhXaQcufgQmbxdkkaAhealhXindnaqRbbTmbaCaeydbfcl86bbkaqcefhqaeclfheaXcufgXmbkkaAhealhQaChXindnaCaeydbfRbbcl9hmbaXcl86bbkaeclfheaXcefhXaQcufgQmbkkamceGTmbaChealhXindnaeRbbce9hmbaecl86bbkaecefheaXcufgXmbkkascxfagcdtfcualcx2alc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbg3BdbasahclfgHBd2a3aialavaOz:ejjjbh8PdndnaDmbcbhgcbh8Lxekcbh8LawhecbhXindnaeIdbJbbbb9ETmbasc;Wbfa8LcdtfaXBdba8Lcefh8LkaeclfheaDaXcefgX9hmbkascxfaHcdtfcua8Lal2gecdtaecFFFFi0Ecbyd:m:jjjbHjjjjbbggBdbasahcvfgHBd2alTmba8LTmbarcd4hEdnaOTmba8Lcdthzcbh8AaghLinaoaOa8AcdtfydbaE2cdtfhYasc;WbfheaLhXa8LhQinaXaYaeydbcdtgKfIdbawaKfIdbNUdbaeclfheaXclfhXaQcufgQmbkaLazfhLa8Acefg8Aal9hmbxdkka8Lcdthzcbh8AaghLinaoa8AaE2cdtfhYasc;WbfheaLhXa8LhQinaXaYaeydbcdtgKfIdbawaKfIdbNUdbaeclfheaXclfhXaQcufgQmbkaLazfhLa8Acefg8Aal9hmbkkascxfaHcdtfcualc8S2gealc;D;O;f8U0EgQcbyd:m:jjjbHjjjjbbgXBdbasaHcefgKBd2aXcbaez:ojjjbhqdndndna8LTmbascxfaKcdtfaQcbyd:m:jjjbHjjjjbbgvBdbasaHcdfgXBd2avcbaez:ojjjb8AascxfaXcdtfcua8Lal2gecltgXaecFFFFb0Ecbyd:m:jjjbHjjjjbbgiBdbasaHcifBd2aicbaXz:ojjjb8AadmexdkcbhvcbhiadTmekcbhYabhXindna3aXclfydbg8Acx2fgeIdba3aXydbgLcx2fgQIdbgI:tg8Ra3aXcwfydbgEcx2fgKIdlaQIdlg8S:tgRNaKIdbaI:tg8UaeIdla8S:tg8VN:tg8Wa8WNa8VaKIdwaQIdwg8X:tg8YNaRaeIdwa8X:tg8VN:tgRaRNa8Va8UNa8Ya8RN:tg8Ra8RNMM:rg8UJbbbb9ETmba8Wa8U:vh8Wa8Ra8U:vh8RaRa8U:vhRkaqaAaLcdtfydbc8S2fgeaRa8U:rg8UaRNNg8VaeIdbMUdbaea8Ra8Ua8RNg8ZNg8YaeIdlMUdlaea8Wa8Ua8WNg80Ng81aeIdwMUdwaea8ZaRNg8ZaeIdxMUdxaea80aRNgBaeIdzMUdzaea80a8RNg80aeIdCMUdCaeaRa8Ua8Wa8XNaRaINa8Sa8RNMM:mg8SNgINgRaeIdKMUdKaea8RaINg8RaeId3MUd3aea8WaINg8WaeIdaMUdaaeaIa8SNgIaeId8KMUd8Kaea8UaeIdyMUdyaqaAa8Acdtfydbc8S2fgea8VaeIdbMUdbaea8YaeIdlMUdlaea81aeIdwMUdwaea8ZaeIdxMUdxaeaBaeIdzMUdzaea80aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdyaqaAaEcdtfydbc8S2fgea8VaeIdbMUdbaea8YaeIdlMUdlaea81aeIdwMUdwaea8ZaeIdxMUdxaeaBaeIdzMUdzaea80aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdyaXcxfhXaYcifgYad6mbkcbhzabhLinabazcdtfh8AcbhXinaCa8AaXc;a1jjbfydbcdtfydbgQfRbbhedndnaCaLaXfydbgKfRbbgYc99fcFeGcpe0mbaec99fcFeGc;:e6mekdnaYcufcFeGce0mba8JaKcdtfydbaQ9hmekdnaecufcFeGce0mba8KaQcdtfydbaK9hmekdnaYcv2aefc:G1jjbfRbbTmbaAaQcdtfydbaAaKcdtfydb0mekJbbacJbbacJbbjZaecFeGceSEaYceSEh80dna3a8AaXc;e1jjbfydbcdtfydbcx2fgeIdwa3aKcx2fgYIdwg8S:tg8Wa3aQcx2fgEIdwa8S:tgRaRNaEIdbaYIdbg8X:tg8Ra8RNaEIdlaYIdlg8V:tg8Ua8UNMMgINa8WaRNaeIdba8X:tg81a8RNa8UaeIdla8V:tg8ZNMMg8YaRN:tg8Wa8WNa81aINa8Ya8RN:tgRaRNa8ZaINa8Ya8UN:tg8Ra8RNMM:rg8UJbbbb9ETmba8Wa8U:vh8Wa8Ra8U:vh8RaRa8U:vhRkaqaAaKcdtfydbc8S2fgeaRa80aI:rNg8UaRNNg8YaeIdbMUdbaea8Ra8Ua8RNg80Ng81aeIdlMUdlaea8Wa8Ua8WNgINg8ZaeIdwMUdwaea80aRNg80aeIdxMUdxaeaIaRNgBaeIdzMUdzaeaIa8RNg83aeIdCMUdCaeaRa8Ua8Wa8SNaRa8XNa8Va8RNMM:mg8SNgINgRaeIdKMUdKaea8RaINg8RaeId3MUd3aea8WaINg8WaeIdaMUdaaeaIa8SNgIaeId8KMUd8Kaea8UaeIdyMUdyaqaAaQcdtfydbc8S2fgea8YaeIdbMUdbaea81aeIdlMUdlaea8ZaeIdwMUdwaea80aeIdxMUdxaeaBaeIdzMUdzaea83aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdykaXclfgXcx9hmbkaLcxfhLazcifgzad6mbka8LTmbcbhLinJbbbbh8Xa3abaLcdtfgeclfydbgEcx2fgXIdwa3aeydbgzcx2fgQIdwg8Z:tg8Ra8RNaXIdbaQIdbgB:tg8Wa8WNaXIdlaQIdlg83:tg8Ua8UNMMg80a3aecwfydbgHcx2fgeIdwa8Z:tgINa8Ra8RaINa8WaeIdbaB:tg8SNa8UaeIdla83:tg8VNMMgRN:tJbbbbJbbjZa80aIaINa8Sa8SNa8Va8VNMMg81NaRaRN:tg8Y:va8YJbbbb9BEg8YNhUa81a8RNaIaRN:ta8YNh85a80a8VNa8UaRN:ta8YNh86a81a8UNa8VaRN:ta8YNh87a80a8SNa8WaRN:ta8YNh88a81a8WNa8SaRN:ta8YNh89a8Wa8VNa8Sa8UN:tgRaRNa8UaINa8Va8RN:tgRaRNa8Ra8SNaIa8WN:tgRaRNMM:rJbbbZNhRagaza8L2gwcdtfhXagaHa8L2g8NcdtfhQagaEa8L2g5cdtfhKa8Z:mh8:a83:mhZaB:mhncbhYa8Lh8AJbbbbh8VJbbbbh8YJbbbbh80Jbbbbh81Jbbbbh8ZJbbbbhBJbbbbh83JbbbbhcJbbbbh9cinasc;WbfaYfgecwfaRa85aKIdbaXIdbgI:tg8UNaUaQIdbaI:tg8SNMg8RNUdbaeclfaRa87a8UNa86a8SNMg8WNUdbaeaRa89a8UNa88a8SNMg8UNUdbaecxfaRa8:a8RNaZa8WNaIana8UNMMMgINUdbaRa8Ra8WNNa81Mh81aRa8Ra8UNNa8ZMh8ZaRa8Wa8UNNaBMhBaRaIaINNa8XMh8XaRa8RaINNa8VMh8VaRa8WaINNa8YMh8YaRa8UaINNa80Mh80aRa8Ra8RNNa83Mh83aRa8Wa8WNNacMhcaRa8Ua8UNNa9cMh9caXclfhXaKclfhKaQclfhQaYczfhYa8Acufg8Ambkavazc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyavaEc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyavaHc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyaiawcltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaia5cltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaia8Ncltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaLcifgLad6mbkkcbhQdndnamcwGgJmbJbbbbh8Vcbh9ecbhocbhhxekcbh9ea8Fcbyd:m:jjjbHjjjjbbhhascxfasyd2gecdtfahBdbasaecefgXBd2ascxfaXcdtfcuahalabadaAz:fjjjbgKcltaKcjjjjiGEcbyd:m:jjjbHjjjjbbgoBdbasaecdfBd2aoaKaha3alz:gjjjbJFFuuh8VaKTmbaoheaKhXinaeIdbgRa8Va8VaR9EEh8VaeclfheaXcufgXmbkaKh9ekasydlhTdnalTmbaTclfheaTydbhKaChXalhYcbhQincbaeydbg8AaK9RaXRbbcpeGEaQfhQaXcefhXaeclfhea8AhKaYcufgYmbkaQce4hQkcuadaQ9RcifgScx2aSc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbhDascxfasyd2g9hcdtfaDBdbasa9hcefgeBd2ascxfaecdtfcuaScdtaScFFFFi0Ecbyd:m:jjjbHjjjjbbgrBdbasa9hcdfgeBd2ascxfaecdtfa8Fcbyd:m:jjjbHjjjjbbgyBdbasa9hcifgeBd2ascxfaecdtfalcbyd:m:jjjbHjjjjbbg9iBdbasa9hclfg6Bd2axaxNa8PJbbjZamclGEgUaUN:vh9cJbbbbhcdnadak9nmbdnaSci6mba8Lclth9kaDcwfh0Jbbbbh83JbbbbhcinasclfabadalaAz:cjjjbabhzcbh8Ecbh8Finaba8FcdtfhHcbheindnaAazaefydbgQcdtgEfydbgYaAaHaec;q1jjbfydbcdtfydbgXcdtgwfydbg8ASmbaCaXfRbbgLcv2aCaQfRbbgKfc;G1jjbfRbbg5aKcv2aLfg8Nc;G1jjbfRbbg8MVcFeGTmbdna8AaY9nmba8Nc:G1jjbfRbbcFeGmekaKcufhYdnaKaL9hmbaYcFeGce0mba8JaEfydbaX9hmekdndnaKclSmbaLcl9hmekdnaYcFeGce0mba8JaEfydbaX9hmdkaLcufcFeGce0mba8KawfydbaQ9hmekaDa8Ecx2fgKaXaQa8McFeGgYEBdlaKaQaXaYEBdbaKaYa5Gcb9hBdwa8Ecefh8Ekaeclfgecx9hmbkdna8Fcifg8Fad9pmbazcxfhza8EcifaS9nmekka8ETmdcbhLinaqaAaDaLcx2fgKydbgYcdtgzfydbc8S2fgeIdwa3aKydlg8Acx2fgXIdwg8WNaeIdzaXIdbg8UNaeIdaMgRaRMMa8WNaeIdlaXIdlgINaeIdCa8WNaeId3MgRaRMMaINaeIdba8UNaeIdxaINaeIdKMgRaRMMa8UNaeId8KMMM:lhRJbbbbJbbjZaeIdyg8R:va8RJbbbb9BEh8RdndnaKydwgEmbJFFuuh8YxekJbbbbJbbjZaqaAa8Acdtfydbc8S2fgeIdyg8S:va8SJbbbb9BEaeIdwa3aYcx2fgXIdwg8SNaeIdzaXIdbg8XNaeIdaMg8Ya8YMMa8SNaeIdlaXIdlg8YNaeIdCa8SNaeId3Mg8Sa8SMMa8YNaeIdba8XNaeIdxa8YNaeIdKMg8Sa8SMMa8XNaeId8KMMM:lNh8Yka8RaRNh80dna8LTmbavaYc8S2fgQIdwa8WNaQIdza8UNaQIdaMgRaRMMa8WNaQIdlaINaQIdCa8WNaQId3MgRaRMMaINaQIdba8UNaQIdxaINaQIdKMgRaRMMa8UNaQId8KMMMhRaga8Aa8L2gHcdtfhXaiaYa8L2gwcltfheaQIdyh8Sa8LhQinaXIdbg8Ra8Ra8SNaecxfIdba8WaecwfIdbNa8UaeIdbNaIaeclfIdbNMMMg8Ra8RM:tNaRMhRaXclfhXaeczfheaQcufgQmbkdndnaEmbJbbbbh8Rxekava8Ac8S2fgQIdwa3aYcx2fgeIdwg8UNaQIdzaeIdbgINaQIdaMg8Ra8RMMa8UNaQIdlaeIdlg8SNaQIdCa8UNaQId3Mg8Ra8RMMa8SNaQIdbaINaQIdxa8SNaQIdKMg8Ra8RMMaINaQId8KMMMh8RagawcdtfhXaiaHcltfheaQIdyh8Xa8LhQinaXIdbg8Wa8Wa8XNaecxfIdba8UaecwfIdbNaIaeIdbNa8SaeclfIdbNMMMg8Wa8WM:tNa8RMh8RaXclfhXaeczfheaQcufgQmbka8R:lh8Rka80aR:lMh80a8Ya8RMh8YaCaYfRbbcd9hmbdna8Ka8Ja8Jazfydba8ASEaaazfydbgHcdtfydbgzcu9hmbaaa8AcdtfydbhzkavaHc8S2fgQIdwa3azcx2fgeIdwg8WNaQIdzaeIdbg8UNaQIdaMgRaRMMa8WNaQIdlaeIdlgINaQIdCa8WNaQId3MgRaRMMaINaQIdba8UNaQIdxaINaQIdKMgRaRMMa8UNaQId8KMMMhRagaza8L2gwcdtfhXaiaHa8L2g8NcltfheaQIdyh8Sa8LhQinaXIdbg8Ra8Ra8SNaecxfIdba8WaecwfIdbNa8UaeIdbNaIaeclfIdbNMMMg8Ra8RM:tNaRMhRaXclfhXaeczfheaQcufgQmbkdndnaEmbJbbbbh8Rxekavazc8S2fgQIdwa3aHcx2fgeIdwg8UNaQIdzaeIdbgINaQIdaMg8Ra8RMMa8UNaQIdlaeIdlg8SNaQIdCa8UNaQId3Mg8Ra8RMMa8SNaQIdbaINaQIdxa8SNaQIdKMg8Ra8RMMaINaQId8KMMMh8Raga8NcdtfhXaiawcltfheaQIdyh8Xa8LhQinaXIdbg8Wa8Wa8XNaecxfIdba8UaecwfIdbNaIaeIdbNa8SaeclfIdbNMMMg8Wa8WM:tNa8RMh8RaXclfhXaeczfheaQcufgQmbka8R:lh8Rka80aR:lMh80a8Ya8RMh8YkaKa80a8Ya80a8Y9FgeEUdwaKa8AaYaeaETVgeEBdlaKaYa8AaeEBdbaLcefgLa8E9hmbkasc;Wbfcbcj;qbz:ojjjb8Aa0hea8EhXinasc;WbfaeydbcA4cF8FGgQcFAaQcFA6EcdtfgQaQydbcefBdbaecxfheaXcufgXmbkcbhecbhXinasc;WbfaefgQydbhKaQaXBdbaKaXfhXaeclfgecj;qb9hmbkcbhea0hXinasc;WbfaXydbcA4cF8FGgQcFAaQcFA6EcdtfgQaQydbgQcefBdbaraQcdtfaeBdbaXcxfhXa8Eaecefge9hmbkadak9RgQci9Uh9mdnalTmbcbheayhXinaXaeBdbaXclfhXalaecefge9hmbkkcbh9na9icbalz:ojjjbh8FaQcO9Uh9oa9mce4h9pasydwh9qcbh8Mcbh5dninaDara5cdtfydbcx2fg8NIdwgRa9c9Emea8Ma9m9pmeJFFuuh8Rdna9pa8E9pmbaDara9pcdtfydbcx2fIdwJbb;aZNh8RkdnaRa8R9ETmbaRac9ETmba8Ma9o0mdkdna8FaAa8NydlgHcdtg9rfydbgKfg9sRbba8FaAa8Nydbgzcdtg9tfydbgefg9uRbbVmbaCazfRbbh9vdnaTaecdtfgXclfydbgQaXydbgXSmbaQaX9RhYa3aKcx2fhLa3aecx2fhEa9qaXcitfhecbhXcehwdnindnayaeydbcdtfydbgQaKSmbayaeclfydbcdtfydbg8AaKSmbaQa8ASmba3a8Acx2fg8AIdba3aQcx2fgQIdbg8W:tgRaEIdlaQIdlg8U:tg8XNaEIdba8W:tg8Ya8AIdla8U:tg8RN:tgIaRaLIdla8U:tg80NaLIdba8W:tg81a8RN:tg8UNa8RaEIdwaQIdwg8S:tg8ZNa8Xa8AIdwa8S:tg8WN:tg8Xa8RaLIdwa8S:tgBNa80a8WN:tg8RNa8Wa8YNa8ZaRN:tg8Sa8Wa81NaBaRN:tgRNMMaIaINa8Xa8XNa8Sa8SNMMa8Ua8UNa8Ra8RNaRaRNMMN:rJbbj8:N9FmdkaecwfheaXcefgXaY6hwaYaX9hmbkkawceGTmba9pcefh9pxekdndndndna9vc9:fPdebdkazheinayaecdtgefaHBdbaaaefydbgeaz9hmbxikkdna8Ka8Ja8Ja9tfydbaHSEaaa9tfydbgzcdtfydbgecu9hmbaaa9rfydbhekaya9tfaHBdbaehHkayazcdtfaHBdbka9uce86bba9sce86bba8NIdwgRacacaR9DEhca9ncefh9ncecda9vceSEa8Mfh8Mka5cefg5a8E9hmbkka9nTmddnalTmbcbh8AcbhEindnayaEcdtgefydbgQaESmbaAaQcdtfydbhzdnaEaAaefydb9hgHmbaqazc8S2fgeaqaEc8S2fgXIdbaeIdbMUdbaeaXIdlaeIdlMUdlaeaXIdwaeIdwMUdwaeaXIdxaeIdxMUdxaeaXIdzaeIdzMUdzaeaXIdCaeIdCMUdCaeaXIdKaeIdKMUdKaeaXId3aeId3MUd3aeaXIdaaeIdaMUdaaeaXId8KaeId8KMUd8KaeaXIdyaeIdyMUdyka8LTmbavaQc8S2fgeavaEc8S2gwfgXIdbaeIdbMUdbaeaXIdlaeIdlMUdlaeaXIdwaeIdwMUdwaeaXIdxaeIdxMUdxaeaXIdzaeIdzMUdzaeaXIdCaeIdCMUdCaeaXIdKaeIdKMUdKaeaXId3aeId3MUd3aeaXIdaaeIdaMUdaaeaXId8KaeId8KMUd8KaeaXIdyaeIdyMUdya9kaQ2hLaihXa8LhKinaXaLfgeaXa8AfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaHmbJbbbbJbbjZaqawfgeIdygR:vaRJbbbb9BEaeIdwa3azcx2fgXIdwgRNaeIdzaXIdbg8RNaeIdaMg8Wa8WMMaRNaeIdlaXIdlg8WNaeIdCaRNaeId3MgRaRMMa8WNaeIdba8RNaeIdxa8WNaeIdKMgRaRMMa8RNaeId8KMMM:lNgRa83a83aR9DEh83ka8Aa9kfh8AaEcefgEal9hmbkcbhXa8JheindnaeydbgQcuSmbdnaXayaQcdtgKfydbgQ9hmbcuhQa8JaKfydbgKcuSmbayaKcdtfydbhQkaeaQBdbkaeclfhealaXcefgX9hmbkcbhXa8KheindnaeydbgQcuSmbdnaXayaQcdtgKfydbgQ9hmbcuhQa8KaKfydbgKcuSmbayaKcdtfydbhQkaeaQBdbkaeclfhealaXcefgX9hmbkka83aca8LEh83cbhKabhecbhYindnayaeydbcdtfydbgXayaeclfydbcdtfydbgQSmbaXayaecwfydbcdtfydbg8ASmbaQa8ASmbabaKcdtfgLaXBdbaLcwfa8ABdbaLclfaQBdbaKcifhKkaecxfheaYcifgYad6mbkdndnaJTmbaKak9nmba8Va839FTmbcbhdabhecbhXindnaoahaeydbgQcdtfydbcdtfIdba839ETmbabadcdtfgYaQBdbaYclfaeclfydbBdbaYcwfaecwfydbBdbadcifhdkaecxfheaXcifgXaK6mbkJFFuuh8Va9eTmeaohea9ehXJFFuuhRinaeIdbg8RaRaRa8R9EEg8WaRa8Ra839EgQEhRa8Wa8VaQEh8VaeclfheaXcufgXmbxdkkaKhdkadak0mbxdkkasclfabadalaAz:cjjjbkdndnadak0mbadhXxekdnaJmbadhXxekdna8Va9c9FmbadhXxekina8VJbb;aZNgRa9caRa9c9DEh8WJbbbbhRdna9eTmbaohea9ehAinaeIdbg8RaRa8Ra8W9FEaRa8RaR9EEhRaeclfheaAcufgAmbkkcbhXabhecbhAindnaoahaeydbgQcdtfydbcdtfIdba8W9ETmbabaXcdtfgKaQBdbaKclfaeclfydbBdbaKcwfaecwfydbBdbaXcifhXkaecxfheaAcifgAad6mbkJFFuuh8Vdna9eTmbaohea9ehAJFFuuh8RinaeIdbg8Ua8Ra8Ra8U9EEgIa8Ra8Ua8W9EgQEh8RaIa8VaQEh8VaeclfheaAcufgAmbkkdnaXad9hmbadhXxdkaRacacaR9DEhcaXak9nmeaXhda8Va9c9FmbkkdnamcjjjjlGTmbaOmbaXTmbcbh8AabheinaCaeydbgKfRbbc3thLaecwfgEydbhAdndna8JaKcdtgHfydbaeclfgzydbgQSmbcbhYa8KaQcdtfydbaK9hmekcjjjj94hYkaeaLaYVaKVBdbaCaQfRbbc3thLdndna8JaQcdtfydbaASmbcbhYa8KaAcdtfydbaQ9hmekcjjjj94hYkazaLaYVaQVBdbaCaAfRbbc3thYdndna8JaAcdtfydbaKSmbcbhQa8KaHfydbaA9hmekcjjjj94hQkaEaYaQVaAVBdbaecxfhea8Acifg8AaX6mbkkdnaOTmbaXTmbaXheinabaOabydbcdtfydbBdbabclfhbaecufgembkkdnaPTmbaPaUac:rNUdbka9hcdtascxffcxfhednina6Tmeaeydbcbyd1:jjjbH:bjjjbbaec98fhea6cufh6xbkkasc;W;qbf8KjjjjbaXk;Yieouabydlhvabydbclfcbaicdtz:ojjjbhoadci9UhrdnadTmbdnalTmbaehwadhDinaoalawydbcdtfydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbxdkkaehwadhDinaoawydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbkkdnaiTmbcbhDaohwinawydbhqawaDBdbawclfhwaqaDfhDaicufgimbkkdnadci6mbinaecwfydbhwaeclfydbhDaeydbhidnalTmbalawcdtfydbhwalaDcdtfydbhDalaicdtfydbhikavaoaicdtfgqydbcitfaDBdbavaqydbcitfawBdlaqaqydbcefBdbavaoaDcdtfgqydbcitfawBdbavaqydbcitfaiBdlaqaqydbcefBdbavaoawcdtfgwydbcitfaiBdbavawydbcitfaDBdlawawydbcefBdbaecxfhearcufgrmbkkabydbcbBdbk:todDue99aicd4aifhrcehwinawgDcethwaDar6mbkcuaDcdtgraDcFFFFi0Ecbyd:m:jjjbHjjjjbbhwaoaoyd9GgqcefBd9GaoaqcdtfawBdbawcFearz:ojjjbhkdnaiTmbalcd4hlaDcufhxcbhminamhDdnavTmbavamcdtfydbhDkcbadaDal2cdtfgDydlgwawcjjjj94SEgwcH4aw7c:F:b:DD2cbaDydbgwawcjjjj94SEgwcH4aw7c;D;O:B8J27cbaDydwgDaDcjjjj94SEgDcH4aD7c:3F;N8N27axGhwamcdthPdndndnavTmbakawcdtfgrydbgDcuSmeadavaPfydbal2cdtfgsIdbhzcehqinaqhrdnadavaDcdtfydbal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmlkarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbxdkkakawcdtfgrydbgDcuSmbadamal2cdtfgsIdbhzcehqinaqhrdnadaDal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmikarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbkkaramBdbamhDkabaPfaDBdbamcefgmai9hmbkkakcbyd1:jjjbH:bjjjbbaoaoyd9GcufBd9GdnaeTmbaiTmbcbhDaehwinawaDBdbawclfhwaiaDcefgD9hmbkcbhDaehwindnaDabydbgrSmbawaearcdtfgrydbBdbaraDBdbkawclfhwabclfhbaiaDcefgD9hmbkkk;Qodvuv998Jjjjjbca9Rgvczfcwfcbyd11jjbBdbavcb8Pdj1jjb83izavcwfcbydN1jjbBdbavcb8Pd:m1jjb83ibdnadTmbaicd4hodnabmbdnalTmbcbhrinaealarcdtfydbao2cdtfhwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkarcefgrad9hmbxikkaocdthrcbhwincbhiinavczfaifgDaeaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkaearfheawcefgwad9hmbxdkkdnalTmbcbhrinabarcx2fgiaealarcdtfydbao2cdtfgwIdbUdbaiawIdlUdlaiawIdwUdwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkarcefgrad9hmbxdkkaocdthlcbhraehwinabarcx2fgiaearao2cdtfgDIdbUdbaiaDIdlUdlaiaDIdwUdwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkawalfhwarcefgrad9hmbkkJbbbbavIdbavIdzgk:tgqaqJbbbb9DEgqavIdlavIdCgx:tgmamaq9DEgqavIdwavIdKgm:tgPaPaq9DEhPdnabTmbadTmbJbbbbJbbjZaP:vaPJbbbb9BEhqinabaqabIdbak:tNUdbabclfgvaqavIdbax:tNUdbabcwfgvaqavIdbam:tNUdbabcxfhbadcufgdmbkkaPk:ZlewudnaeTmbcbhvabhoinaoavBdbaoclfhoaeavcefgv9hmbkkdnaiTmbcbhrinadarcdtfhwcbhDinalawaDcdtgvc;a1jjbfydbcdtfydbcdtfydbhodnabalawavfydbcdtfydbgqcdtfgkydbgvaqSmbinakabavgqcdtfgxydbgvBdbaxhkaqav9hmbkkdnabaocdtfgkydbgvaoSmbinakabavgocdtfgxydbgvBdbaxhkaoav9hmbkkdnaqaoSmbabaqaoaqao0Ecdtfaqaoaqao6EBdbkaDcefgDci9hmbkarcifgrai6mbkkdnaembcbskcbhxindnalaxcdtgvfydbax9hmbaxhodnabavfgDydbgvaxSmbaDhqinaqabavgocdtfgkydbgvBdbakhqaoav9hmbkkaDaoBdbkaxcefgxae9hmbkcbhvabhocbhkindndnavalydbgq9hmbdnavaoydbgq9hmbaoakBdbakcefhkxdkaoabaqcdtfydbBdbxekaoabaqcdtfydbBdbkaoclfhoalclfhlaeavcefgv9hmbkakk;Jiilud99duabcbaecltz:ojjjbhvdnalTmbadhoaihralhwinarcwfIdbhDarclfIdbhqavaoydbcltfgkarIdbakIdbMUdbakclfgxaqaxIdbMUdbakcwfgxaDaxIdbMUdbakcxfgkakIdbJbbjZMUdbaoclfhoarcxfhrawcufgwmbkkdnaeTmbavhraehkinarcxfgoIdbhDaocbBdbararIdbJbbbbJbbjZaD:vaDJbbbb9BEgDNUdbarclfgoaDaoIdbNUdbarcwfgoaDaoIdbNUdbarczfhrakcufgkmbkkdnalTmbinavadydbcltfgrcxfgkaicwfIdbarcwfIdb:tgDaDNaiIdbarIdb:tgDaDNaiclfIdbarclfIdb:tgDaDNMMgDakIdbgqaqaD9DEUdbadclfhdaicxfhialcufglmbkkdnaeTmbavcxfhrinabarIdbUdbarczfhrabclfhbaecufgembkkk8MbabaeadaialavcbcbcbcbcbaoarawaDz:bjjjbk8MbabaeadaialavaoarawaDaqakaxamaPz:bjjjbk:DCoDud99rue99iul998Jjjjjbc;Wb9Rgw8KjjjjbdndnarmbcbhDxekawcxfcbc;Kbz:ojjjb8Aawcuadcx2adc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbgqBdxawceBd2aqaeadaicbz:ejjjb8AawcuadcdtadcFFFFi0Egkcbyd:m:jjjbHjjjjbbgxBdzawcdBd2adcd4adfhmceheinaegicetheaiam6mbkcbhPawcuaicdtgsaicFFFFi0Ecbyd:m:jjjbHjjjjbbgzBdCawciBd2dndnar:ZgH:rJbbbZMgO:lJbbb9p9DTmbaO:Ohexekcjjjj94hekaicufhAc:bwhmcbhCadhXcbhQinaChLaeamgKcufaeaK9iEaPgDcefaeaD9kEhYdndnadTmbaYcuf:YhOaqhiaxheadhmindndnaiIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhCxekcjjjj94hCkaCcCthCdndnaiclfIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhExekcjjjj94hEkaEcqtaCVhCdndnaicwfIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhExekcjjjj94hEkaeaCaEVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:ojjjbh3cbh5cbhPindna3axaPcdtfydbgCcm4aC7c:v;t;h;Ev2gics4ai7aAGgmcdtfgEydbgecuSmbaeaCSmbcehiina3amaifaAGgmcdtfgEydbgecuSmeaicefhiaeaC9hmbkkaEaCBdba5aecuSfh5aPcefgPad9hmbxdkkazcFeasz:ojjjb8Acbh5kaDaYa5ar0giEhPaLa5aiEhCdna5arSmbaYaKaiEgmaP9Rcd9imbdndnaQcl0mbdnaX:ZgOaL:Zg8A:taY:Yg8EaD:Y:tg8Fa8EaK:Y:tgaa5:ZghaH:tNNNaOaH:taaNa8Aah:tNa8AaH:ta8FNahaO:tNM:va8EMJbbbZMgO:lJbbb9p9DTmbaO:Ohexdkcjjjj94hexekaPamfcd9Theka5aXaiEhXaQcefgQcs9hmekkdndnaCmbcihicbhDxekcbhiawakcbyd:m:jjjbHjjjjbbg5BdKawclBd2aPcuf:Yh8AdndnadTmbaqhiaxheadhmindndnaiIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhCxekcjjjj94hCkaCcCthCdndnaiclfIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhExekcjjjj94hEkaEcqtaCVhCdndnaicwfIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhExekcjjjj94hEkaeaCaEVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:ojjjbh3cbhDcbhYindndndna3axaYcdtgKfydbgCcm4aC7c:v;t;h;Ev2gics4ai7aAGgmcdtfgEydbgecuSmbcehiinaxaecdtgefydbaCSmdamaifheaicefhia3aeaAGgmcdtfgEydbgecu9hmbkkaEaYBdbaDhiaDcefhDxeka5aefydbhika5aKfaiBdbaYcefgYad9hmbkcuaDc32giaDc;j:KM;jb0EhexekazcFeasz:ojjjb8AcbhDcbhekawaecbyd:m:jjjbHjjjjbbgeBd3awcvBd2aecbaiz:ojjjbhEavcd4hKdnadTmbdnalTmbaKcdth3a5hCaqhealhmadhAinaEaCydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiamIdbaiIdxMUdxaiamclfIdbaiIdzMUdzaiamcwfIdbaiIdCMUdCaiaiIdKJbbjZMUdKaCclfhCaecxfheama3fhmaAcufgAmbxdkka5hmaqheadhCinaEamydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaiIdxJbbbbMUdxaiaiIdzJbbbbMUdzaiaiIdCJbbbbMUdCaiaiIdKJbbjZMUdKamclfhmaecxfheaCcufgCmbkkdnaDTmbaEhiaDheinaiaiIdbJbbbbJbbjZaicKfIdbgO:vaOJbbbb9BEgONUdbaiclfgmaOamIdbNUdbaicwfgmaOamIdbNUdbaicxfgmaOamIdbNUdbaiczfgmaOamIdbNUdbaicCfgmaOamIdbNUdbaic3fhiaecufgembkkcbhCawcuaDcdtgYaDcFFFFi0Egicbyd:m:jjjbHjjjjbbgeBdaawcoBd2awaicbyd:m:jjjbHjjjjbbg3Bd8KaecFeaYz:ojjjbhxdnadTmbJbbjZJbbjZa8A:vaPceSEaoNgOaONh8AaKcdthPalheina8Aaec;81jjbalEgmIdwaEa5ydbgAc32fgiIdC:tgOaONamIdbaiIdx:tgOaONamIdlaiIdz:tgOaONMMNaqcwfIdbaiIdw:tgOaONaqIdbaiIdb:tgOaONaqclfIdbaiIdl:tgOaONMMMhOdndnaxaAcdtgifgmydbcuSmba3aifIdbaO9ETmekamaCBdba3aifaOUdbka5clfh5aqcxfhqaeaPfheadaCcefgC9hmbkkabaxaYz:njjjb8AcrhikaicdthiinaiTmeaic98fgiawcxffydbcbyd1:jjjbH:bjjjbbxbkkawc;Wbf8KjjjjbaDk:Ydidui99ducbhi8Jjjjjbca9Rglczfcwfcbyd11jjbBdbalcb8Pdj1jjb83izalcwfcbydN1jjbBdbalcb8Pd:m1jjb83ibdndnaembJbbjFhvJbbjFhoJbbjFhrxekadcd4cdthwincbhdinalczfadfgDabadfIdbgvaDIdbgoaoav9EEUdbaladfgDavaDIdbgoaoav9DEUdbadclfgdcx9hmbkabawfhbaicefgiae9hmbkalIdwalIdK:thralIdlalIdC:thoalIdbalIdz:thvkJbbbbavavJbbbb9DEgvaoaoav9DEgvararav9DEk9DeeuabcFeaicdtz:ojjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk9teiucbcbyd:q:jjjbgeabcifc98GfgbBd:q:jjjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;teeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiaeydlBdlaiaeydwBdwaiaeydxBdxaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk:3eedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdxaialBdwaialBdlaialBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd:q:jjjbgeabcrfc94GfgbBd:q:jjjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik9:eiuZbhedndncbyd:q:jjjbgdaecztgi9nmbcuheadai9RcFFifcz4nbcuSmekadhekcbabae9Rcifc98Gcbyd:q:jjjbfgdBd:q:jjjbdnadZbcztge9nmbadae9RcFFifcz4nb8Akkk:Iedbcjwk1eFFuuFFuuFFuuFFuFFFuFFFuFbbbbbbbbeeebeebebbeeebebbbbbebebbbbbbbbbebbbdbbbbbbbebbbebbbdbbbbbbbbbbbeeeeebebbebbebebbbeebbbbbbbbbbbbbbbbbbbbbc1Dkxebbbdbbb:GNbb",e=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var t,n=WebAssembly.instantiate(i(r),{}).then(function(f){t=f.instance,t.exports.__wasm_call_ctors()});function i(f){for(var g=new Uint8Array(f.length),b=0;b<f.length;++b){var m=f.charCodeAt(b);g[b]=m>96?m-97:m>64?m-39:m+4}for(var y=0,b=0;b<f.length;++b)g[y++]=g[b]<60?e[g[b]]:(g[b]-60)*64+g[++b];return g.buffer.slice(0,y)}function s(f){if(!f)throw new Error("Assertion failed")}function a(f){return new Uint8Array(f.buffer,f.byteOffset,f.byteLength)}function o(f,g,b){var m=t.exports.sbrk,y=m(g.length*4),_=m(b*4),x=new Uint8Array(t.exports.memory.buffer),v=a(g);x.set(v,y);var M=f(_,y,g.length,b);x=new Uint8Array(t.exports.memory.buffer);var S=new Uint32Array(b);new Uint8Array(S.buffer).set(x.subarray(_,_+b*4)),v.set(x.subarray(y,y+g.length*4)),m(y-m(0));for(var A=0;A<g.length;++A)g[A]=S[g[A]];return[S,M]}function c(f){for(var g=0,b=0;b<f.length;++b){var m=f[b];g=g<m?m:g}return g}function l(f,g,b,m,y,_,x,v,M){var S=t.exports.sbrk,A=S(4),w=S(b*4),E=S(y*_),T=S(b*4),R=new Uint8Array(t.exports.memory.buffer);R.set(a(m),E),R.set(a(g),T);var N=f(w,T,b,E,y,_,x,v,M,A);R=new Uint8Array(t.exports.memory.buffer);var C=new Uint32Array(N);a(C).set(R.subarray(w,w+N*4));var U=new Float32Array(1);return a(U).set(R.subarray(A,A+4)),S(A-S(0)),[C,U[0]]}function h(f,g,b,m,y,_,x,v,M,S,A,w,E){var T=t.exports.sbrk,R=T(4),N=T(b*4),C=T(y*_),U=T(y*v),F=T(M.length*4),B=T(b*4),D=S?T(y):0,V=new Uint8Array(t.exports.memory.buffer);V.set(a(m),C),V.set(a(x),U),V.set(a(M),F),V.set(a(g),B),S&&V.set(a(S),D);var P=f(N,B,b,C,y,_,U,v,F,M.length,D,A,w,E,R);V=new Uint8Array(t.exports.memory.buffer);var G=new Uint32Array(P);a(G).set(V.subarray(N,N+P*4));var W=new Float32Array(1);return a(W).set(V.subarray(R,R+4)),T(R-T(0)),[G,W[0]]}function d(f,g,b,m){var y=t.exports.sbrk,_=y(b*m),x=new Uint8Array(t.exports.memory.buffer);x.set(a(g),_);var v=f(_,b,m);return y(_-y(0)),v}function u(f,g,b,m,y,_,x,v){var M=t.exports.sbrk,S=M(v*4),A=M(b*m),w=M(b*_),E=new Uint8Array(t.exports.memory.buffer);E.set(a(g),A),y&&E.set(a(y),w);var T=f(S,A,b,m,w,_,x,v);E=new Uint8Array(t.exports.memory.buffer);var R=new Uint32Array(T);return a(R).set(E.subarray(S,S+T*4)),M(S-M(0)),R}var p={LockBorder:1,Sparse:2,ErrorAbsolute:4,Prune:8,_InternalDebug:1<<30};return{ready:n,supported:!0,compactMesh:function(f){s(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),s(f.length%3==0);var g=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f);return o(t.exports.meshopt_optimizeVertexFetchRemap,g,c(f)+1)},simplify:function(f,g,b,m,y,_){s(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),s(f.length%3==0),s(g instanceof Float32Array),s(g.length%b==0),s(b>=3),s(m>=0&&m<=f.length),s(m%3==0),s(y>=0);for(var x=0,v=0;v<(_?_.length:0);++v)s(_[v]in p),x|=p[_[v]];var M=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f),S=l(t.exports.meshopt_simplify,M,f.length,g,g.length/b,b*4,m,y,x);return S[0]=f instanceof Uint32Array?S[0]:new f.constructor(S[0]),S},simplifyWithAttributes:function(f,g,b,m,y,_,x,v,M,S){s(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),s(f.length%3==0),s(g instanceof Float32Array),s(g.length%b==0),s(b>=3),s(m instanceof Float32Array),s(m.length%y==0),s(y>=0),s(x==null||x instanceof Uint8Array),s(x==null||x.length==g.length/b),s(v>=0&&v<=f.length),s(v%3==0),s(M>=0),s(Array.isArray(_)),s(y>=_.length),s(_.length<=32);for(var A=0;A<_.length;++A)s(_[A]>=0);for(var w=0,A=0;A<(S?S.length:0);++A)s(S[A]in p),w|=p[S[A]];var E=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f),T=h(t.exports.meshopt_simplifyWithAttributes,E,f.length,g,g.length/b,b*4,m,y*4,new Float32Array(_),x?new Uint8Array(x):null,v,M,w);return T[0]=f instanceof Uint32Array?T[0]:new f.constructor(T[0]),T},getScale:function(f,g){return s(f instanceof Float32Array),s(f.length%g==0),s(g>=3),d(t.exports.meshopt_simplifyScale,f,f.length/g,g*4)},simplifyPoints:function(f,g,b,m,y,_){return s(f instanceof Float32Array),s(f.length%g==0),s(g>=3),s(b>=0&&b<=f.length/g),m?(s(m instanceof Float32Array),s(m.length%y==0),s(y>=3),s(f.length/g==m.length/y),u(t.exports.meshopt_simplifyPoints,f,f.length/g,g*4,m,y*4,_,b)):u(t.exports.meshopt_simplifyPoints,f,f.length/g,g*4,void 0,0,0,b)}}}();async function gh(r){if(r.previewFaces=0,!(!r.previewIndices||r.f<65e3||!da.supported))try{await da.ready;let e=Math.min(.55,62e3/r.f),t=0;for(let n=0;n<r.parts.length;++n){let i=r.parts[n],s=r.indices.subarray(3*i.first,3*(i.first+i.faces)),a=Math.max(240,Math.round(i.faces*e)),o=s;if(a<i.faces*.82){let c=Uint32Array.from(s,d=>d-i.begin),l=r.pose.subarray(3*i.begin,3*(i.begin+i.v)),[h]=da.simplify(c,l,3,3*a,.009,["LockBorder"]);if(h.length>=3&&h.length%3===0&&h.length<s.length&&h.every(d=>d<i.v)){for(let d=0;d<h.length;d++)h[d]+=i.begin;o=h}}r.previewIndices.set(o,t*3),r.previewRanges[n*2]=t,r.previewRanges[n*2+1]=o.length/3,t+=o.length/3}t<r.f*.95&&(r.previewFaces=t,r.e.ch_compact&&(r.compact=zm(r)))}catch(e){console.warn("Using full-resolution topology.",e)}}function zm(r){let e=r.previewIndices.subarray(0,r.previewFaces*3),t=new Uint8Array(r.n);for(let h=0;h<e.length;h++)t[e[h]]=1;let n=0;for(let h=0;h<t.length;h++)n+=t[h];if(!n||n>Math.min(16e4,Math.floor(r.n/2)))return null;let i=new Int32Array(r.e.memory.buffer,r.e.ch_ptr(32),n),s=new Float32Array(r.e.memory.buffer,r.e.ch_ptr(33),n*7),a=new Uint32Array(n),o=new Float32Array(2*n),c=new Uint32Array(r.n);for(let h=0,d=0;h<r.n;++h)t[h]&&(i[d]=h,c[h]=d,a[d]=r.colors[h],o[2*d]=r.uvs[2*h],o[2*d+1]=r.uvs[2*h+1],++d);let l=e.map(h=>c[h]);return r.e.ch_compact(n)!==n?null:{ids:i,indices:l,stream:s,colors:a,uvs:o}}var bh=function(){"use strict";var r="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q;iekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq:P8Yqdbk;3sezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhDcbhqinaqae9pmeaDaeaq9RaqaDfae6Egkcsfgocl4cifcd4hxdndndndnaoc9WGgmTmbcbhPcehsawcjdfhzalhHinaraH9Rax6midnaraHaxfgl9RcK6mbczhoinawcj;cbfaogifgoc9WfhOdndndndndnaHaic9WfgAco4fRbbaAci4coG4ciGPlbedibkaO9cb83ibaOcwf9cb83ibxikaOalRblalRbbgAco4gCaCciSgCE86bbaocGfalclfaCfgORbbaAcl4ciGgCaCciSgCE86bbaocVfaOaCfgORbbaAcd4ciGgCaCciSgCE86bbaoc7faOaCfgORbbaAciGgAaAciSgAE86bbaoctfaOaAfgARbbalRbegOco4gCaCciSgCE86bbaoc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc93faAaCfgARbbaOciGgOaOciSgOE86bbaoc94faAaOfgARbbalRbdgOco4gCaCciSgCE86bbaoc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc97faAaCfgARbbaOciGgOaOciSgOE86bbaoc98faAaOfgORbbalRbiglco4gAaAciSgAE86bbaoc99faOaAfgORbbalcl4ciGgAaAciSgAE86bbaoc9:faOaAfgORbbalcd4ciGgAaAciSgAE86bbaocufaOaAfgoRbbalciGglalciSglE86bbaoalfhlxdkaOalRbwalRbbgAcl4gCaCcsSgCE86bbaocGfalcwfaCfgORbbaAcsGgAaAcsSgAE86bbaocVfaOaAfgORbbalRbegAcl4gCaCcsSgCE86bbaoc7faOaCfgORbbaAcsGgAaAcsSgAE86bbaoctfaOaAfgORbbalRbdgAcl4gCaCcsSgCE86bbaoc91faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc4faOaAfgORbbalRbigAcl4gCaCcsSgCE86bbaoc93faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc94faOaAfgORbbalRblgAcl4gCaCcsSgCE86bbaoc95faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc96faOaAfgORbbalRbvgAcl4gCaCcsSgCE86bbaoc97faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc98faOaAfgORbbalRbogAcl4gCaCcsSgCE86bbaoc99faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc9:faOaAfgORbbalRbrglcl4gAaAcsSgAE86bbaocufaOaAfgoRbbalcsGglalcsSglE86bbaoalfhlxekaOal8Pbb83bbaOcwfalcwf8Pbb83bbalczfhlkdnaiam9pmbaiczfhoaral9RcL0mekkaiam6mialTmidnakTmbawaPfRbbhOcbhoazhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkkazcefhzaPcefgPad6hsalhHaPad9hmexvkkcbhlasceGmdxikalaxad2fhCdnakTmbcbhHcehsawcjdfhminaral9Rax6mialTmdalaxfhlawaHfRbbhOcbhoamhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkamcefhmaHcefgHad6hsaHad9hmbkaChlxikcbhocehsinaral9Rax6mdalTmealaxfhlaocefgoad6hsadao9hmbkaChlxdkcbhlasceGTmekc9:hoxikabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqalmbkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;ebf8Kjjjjbaok;yzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;siliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabavcefciGaiVcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:Ohkxekcjjjj94hkkabavcdfciGaiVcetfak87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:Ohqxekcjjjj94hqkabavcufciGaiVcetfaq87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohqxekcjjjj94hqkabavciGaiVcetfaq87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2geTmbinababydbgdcwtcw91:Yadce91cjjj;8ifcjjj98G::NUdbabclfhbaecufgembkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaiczfhiaeczfheadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklz9Kbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q;Aekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq;t9tqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk;h8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhwcbhDinaDae9pmeawaeaD9RaDawfae6Egqcsfgoc9WGgkci2hxakcethmaocl4cifcd4hPabaDad2fhscbhzdnincehHalhOcbhAdninaraO9RaP6miavcj;cbfaAak2fhCaOaPfhlcbhidnakc;ab6mbaral9Rc;Gb6mbcbhoinaCaofhidndndndndnaOaoco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklbalczfhlkdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklzalczfhlkdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklaalczfhlkdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalclfaYpQbfaXc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalcwfaYpQbfaXc:q:yjjbfRbbfhlxekaialpbbbpkl8Walczfhlkaoc;abfhiaocjefak0meaihoaral9Rc;Fb0mbkkdndnaiak9pmbaici4hoinaral9RcK6mdaCaifhXdndndndndnaOaico4fRbbaocoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpklbxikaXalpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaXalpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaXalpbbbpklbalczfhlkaocdfhoaiczfgiak6mbkkalTmbaAci6hHalhOaAcefgohAaoclSmdxekkcbhlaHceGmdkdnakTmbavcjdfazfhiavazfpbdbhYcbhXinaiavcj;cbfaXfgopblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLaoakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEaoamfpblbg3cep9Ta3aQp9op9Hp9rg3aoaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfhiaXczfgXak6mbkkazclfgzad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfhDc9:hoalmexikkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk;uzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:EPliuo97eue978Jjjjjbca9Rhidndnadcl9hmbdnaec98GglTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalae9pmeaiaeciGgvcdtgdVcbczad9R;8kbaiabalcdtfglad;8qbbdnavTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkalaiad;8qbbskdnaec98GgxTmbcbhvabhdinadczfglalpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oawaopmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgvax6mbkkaxae9pmbaiaeciGgvcitgdfcbcaad9R;8kbaiabaxcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oawaopmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalae9pmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbhdabheinaeaepbbbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepkbbaeczfheadclfgdav6mbkkdnaval9pmbaialciGgdcdtgeVcbc;abae9R;8kbaiabavcdtfgvae;8qbbdnadTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepklbkavaiae;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz9Tbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var i=WebAssembly.validate(t)?e:r,s,a=WebAssembly.instantiate(o(i),{}).then(function(m){s=m.instance,s.exports.__wasm_call_ctors()});function o(m){for(var y=new Uint8Array(m.length),_=0;_<m.length;++_){var x=m.charCodeAt(_);y[_]=x>96?x-97:x>64?x-39:x+4}for(var v=0,_=0;_<m.length;++_)y[v++]=y[_]<60?n[y[_]]:(y[_]-60)*64+y[++_];return y.buffer.slice(0,v)}function c(m,y,_,x,v,M){var S=s.exports.sbrk,A=_+3&-4,w=S(A*x),E=S(v.length),T=new Uint8Array(s.exports.memory.buffer);T.set(v,E);var R=m(w,_,x,E,v.length);if(R==0&&M&&M(w,A,x),y.set(T.subarray(w,w+_*x)),S(w-S(0)),R!=0)throw new Error("Malformed buffer data: "+R)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},d=[],u=0;function p(m){var y={object:new Worker(m),pending:0,requests:{}};return y.object.onmessage=function(_){var x=_.data;y.pending-=x.count,y.requests[x.id][x.action](x.value),delete y.requests[x.id]},y}function f(m){for(var y="var instance; var ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(o(i))+"]), {}).then(function(result) { instance = result.instance; instance.exports.__wasm_call_ctors(); });self.onmessage = workerProcess;"+c.toString()+b.toString(),_=new Blob([y],{type:"text/javascript"}),x=URL.createObjectURL(_),v=0;v<m;++v)d[v]=p(x);URL.revokeObjectURL(x)}function g(m,y,_,x,v){for(var M=d[0],S=1;S<d.length;++S)d[S].pending<M.pending&&(M=d[S]);return new Promise(function(A,w){var E=new Uint8Array(_),T=u++;M.pending+=m,M.requests[T]={resolve:A,reject:w},M.object.postMessage({id:T,count:m,size:y,source:E,mode:x,filter:v},[E.buffer])})}function b(m){a.then(function(){var y=m.data;try{var _=new Uint8Array(y.count*y.size);c(s.exports[y.mode],_,y.count,y.size,y.source,s.exports[y.filter]),self.postMessage({id:y.id,count:y.count,action:"resolve",value:_},[_.buffer])}catch(x){self.postMessage({id:y.id,count:y.count,action:"reject",value:x})}})}return{ready:a,supported:!0,useWorkers:function(m){f(m)},decodeVertexBuffer:function(m,y,_,x,v){c(s.exports.meshopt_decodeVertexBuffer,m,y,_,x,s.exports[l[v]])},decodeIndexBuffer:function(m,y,_,x){c(s.exports.meshopt_decodeIndexBuffer,m,y,_,x)},decodeIndexSequence:function(m,y,_,x){c(s.exports.meshopt_decodeIndexSequence,m,y,_,x)},decodeGltfBuffer:function(m,y,_,x,v,M){c(s.exports[h[v]],m,y,_,x,s.exports[l[M]])},decodeGltfBufferAsync:function(m,y,_,x,v){return d.length>0?g(m,y,_,h[x],l[v]):a.then(function(){var M=new Uint8Array(m*y);return c(s.exports[h[x]],M,m,y,_,s.exports[l[v]]),M})}}}();var Gm=(r,e,t)=>Math.max(e,Math.min(t,r)),Bs="myolab-weights-f32le-v1",Fs=r=>Math.round(Gm(r*255,0,255));function Te(r){throw new Error(r)}function Vm(r){(r.byteLength<24||r.byteLength>180*1024*1024)&&Te("Choose a self-contained GLB under 180 MB.");let e=new DataView(r),t=a=>e.getUint32(a,!0);(t(0)!==1179937895||t(4)!==2||t(8)!==r.byteLength||t(16)!==1313821514||t(12)>r.byteLength-20)&&Te("This file is not a valid glTF 2.0 binary. Choose a .glb file.");let n=new TextDecoder().decode(new Uint8Array(r,20,t(12))),i=JSON.parse(n);for(let a of[...i.buffers||[],...i.images||[]])a.uri&&!/^data:(?:image\/(?:png|jpeg|webp|avif)|application\/(?:octet-stream|gltf-buffer));base64,/i.test(a.uri)&&Te("External resources are disabled. Export a GLB with embedded images and buffers.");i.extensionsRequired?.includes("KHR_draco_mesh_compression")&&Te("This GLB uses Draco compression. Export again with Draco turned off."),i.extensionsRequired?.includes("KHR_texture_basisu")&&Te("Export with PNG or JPEG textures in place of KTX2."),i.meshes?.length||Te("The GLB has no meshes.");for(let a of i.accessors||[])(!Number.isInteger(a.count)||a.count<0||a.count>6e6)&&Te("One of the mesh buffers exceeds the editor limit.");let s=2166136261;for(let a of new Uint8Array(r))s=Math.imul(s^a,16777619);return r.byteLength+"-"+(s>>>0).toString(16)}function Hm(r){let e=[1/0,1/0,1/0],t=[-1/0,-1/0,-1/0];for(let n=0;n<r.length;n+=3)for(let i=0;i<3;i++){let s=r[n+i];Number.isFinite(s)||Te("The rig contains invalid coordinates."),s<e[i]&&(e[i]=s),s>t[i]&&(t[i]=s)}return{center:e.map((n,i)=>(t[i]+n)*.5),size:e.map((n,i)=>t[i]-n)}}function Wm(r){let e=[],t=[],n=new Map,i=new Set,s=new Map,a=0,o=0,c=0,l=0,h=0;return r.updateMatrixWorld(!0),r.traverseVisible(d=>{if(!d.isMesh)return;d.isInstancedMesh&&Te("Apply mesh instances to individual objects before exporting.");let u=d.geometry,p=u.attributes,f=p.position?.count||0,g=(u.index?.count??f)/3;if(!f||!g)return;Number.isInteger(g)||Te("One of the primitives is not a triangle mesh.");let b=d.isSkinnedMesh?d.skeleton:null;b&&(!p.skinIndex||!p.skinWeight||!b.bones.length)&&Te("Incomplete skin binding in "+d.name);let m=[];if(b){i.add(b);for(let M of b.bones)n.has(M)||(n.set(M,t.length),t.push(M)),m.push(n.get(M))}let y=d.material,_=y.map;if(_?.image&&p.uv&&!s.has(_)){let M=_.image,S=Math.min(1,2048/Math.max(M.width,M.height)),A=Math.max(1,Math.round(M.width*S)),w=Math.max(1,Math.round(M.height*S));if(l+A*w<=16777216){let E=document.createElement("canvas");E.width=A,E.height=w;let T=E.getContext("2d",{willReadFrequently:!0});T.drawImage(M,0,0,A,w);let R=new Uint32Array(T.getImageData(0,0,A,w).data.buffer);s.set(_,{data:R,w:A,h:w,begin:l}),l+=A*w,_.updateMatrix()}else h++}let x=d.userData.name||d.name||u.name||"Mesh "+(e.length+1),v=x+(y.name&&y.name!==x?" \xB7 "+y.name:"");e.some(M=>M.label===v)&&(v+=" ("+(e.length+1)+")"),e.push({mesh:d,material:y,name:x,label:v,skin:b,localBones:m,restMatrix:b?null:d.matrixWorld.clone(),slot:c,begin:a,first:o,v:f,faces:g,attr:p}),a+=f,o+=g,c+=b?m.length:1}),a||Te("No visible triangle meshes were found in the default scene."),{parts:e,bones:t,rigged:i,textures:s,skipped:h,n:a,f:o,nMatrices:c,texels:l}}function jm(r,e){let{n:t,f:n,parts:i,nMatrices:s,texels:a}=e,o=r.ch_layout(t,n,i.length,s,a);(!o||o>510*1024*1024)&&Te("This model is too large. Try a lower-detail GLB under 1 million vertices and 2 million triangles.");let c=Math.ceil((o-r.memory.buffer.byteLength)/65536);c>0&&r.memory.grow(c);let l=(p,f,g)=>new p(r.memory.buffer,r.ch_ptr(f),g),h=Float32Array,d=Int32Array,u=Uint32Array;return{input:l(h,0,3*t),indices:l(d,1,3*n),joints:l(d,2,4*t),weights:l(h,3,4*t),matrices:l(h,4,s*16),colors:l(u,5,t),uvs:l(h,6,t*2),meta:l(d,7,10*i.length),tex:l(u,8,a),mask:l(h,9,t),pose:l(h,10,3*t),world:l(h,11,3*t),rep:l(d,13,t),normals:l(h,20,3*t),activeIds:l(d,21,t),staging:l(h,29,t),strength:l(h,37,t),overlay:l(u,40,t),overlayVersion:0,accent:[61,249,181],previewIndices:r.ch_normals?l(u,30,3*n):null,previewRanges:r.ch_normals?l(d,31,2*i.length):null}}function Xm(r,e){for(let{data:i,begin:s}of r.textures.values())e.tex.set(i,s);let t=new ce,n=new ge;for(let i=0;i<r.parts.length;i++){let s=r.parts[i],{mesh:a,begin:o,v:c,first:l,faces:h,material:d,localBones:u,slot:p,attr:f}=s,g=a.geometry,b=d.map,m=r.textures.get(b),y=d.transparent?Math.max(.09,d.alphaTest||0):d.alphaTest||0;e.meta.set([l,h,m?.begin||0,m?.w||0,m?.h||0,Fs(y),1,o,c,d.side===2||a.matrixWorld.determinant()<0?1:0],i*10);for(let x=0;x<h*3;x++){let v=g.index?g.index.getX(x):x;(v<0||v>=c||!Number.isInteger(v))&&Te("Out-of-range triangle index."),e.indices[l*3+x]=o+v}let _=new Map;for(let x=0;x<c;x++){let v=o+x,M=f.position,S=M.getX(x),A=M.getY(x),w=M.getZ(x);e.input[3*v]=S,e.input[3*v+1]=A,e.input[3*v+2]=w;let E=0;if(s.skin)for(let U=0;U<4;U++){let F=f.skinIndex.getComponent(x,U),B=f.skinWeight.getComponent(x,U);(!Number.isFinite(B)||B<0||B>1.001||!Number.isInteger(F)||F<0||B>0&&F>=u.length)&&Te("Invalid bone index or skin weight in "+s.name),e.joints[v*4+U]=p+(B>0?F:0),e.weights[v*4+U]=B,E+=B}if(E<1e-7)e.joints[4*v]=p,e.weights[4*v]=1;else for(let U=0;U<4;U++)e.weights[v*4+U]/=E;let T=S+","+A+","+w;for(let U=4*v;U<4*v+4;U++)e.weights[U]>0&&(T+="|"+e.joints[U]+","+e.weights[U]);let R=_.get(T);e.rep[v]=R??v,R===void 0&&_.set(T,v),t.copy(d.color||new ce(1,1,1));let N=d.opacity??1;f.color&&(t.r*=f.color.getX(x),t.g*=f.color.getY(x),t.b*=f.color.getZ(x),f.color.itemSize===4&&(N*=f.color.getW(x)));let C=t.getRGB({},Pe);if(e.colors[v]=Fs(C.r)|Fs(C.g)<<8|Fs(C.b)<<16|Fs(N)<<24,m&&f.uv){let U=f["uv"+b.channel]||f.uv;n.set(U.getX(x),U.getY(x)),b.transformUv(n),Number.isFinite(n.x+n.y)||Te("Invalid texture coordinates."),e.uvs[v*2]=n.x,e.uvs[v*2+1]=n.y}}g.morphAttributes.position?.length&&(s.morphs=g.morphAttributes.position)}}var Bi=class r{static async load(e,t,n){let i=Vm(e),s=new Ii;s.setURLModifier(M=>(!M.startsWith("blob:")&&!M.startsWith("data:")&&Te("This editor only opens embedded GLB assets."),M));let a=!1;s.onError=()=>{a=!0};let c=await new la(s).setMeshoptDecoder(bh).parseAsync(e,""),l=Wm(c.scene),h=c.parser,d=new Map,u=async M=>{let S=h.json.nodes[M];S.mesh!==void 0&&d.set(await h.getDependency("node",M),M),await Promise.all((S.children||[]).map(u))};await Promise.all((h.json.scenes[h.json.scene??0]?.nodes||[]).map(u));for(let M of l.parts){let S=M.mesh;for(;S&&!d.has(S);)S=S.parent;M.nodeIndex=d.get(S),M.primitiveIndex=h.associations.get(M.mesh)?.primitives??0}let p=new WebAssembly.Instance(n,{}).exports;p._initialize?.();let f=jm(p,l);Xm(l,f);let g=new r;Object.assign(g,l,f,{e:p,solverModule:n,id:i,fileName:t,scene:c.scene,clips:c.animations,source:e,licensed:Object.entries(h.json.asset.extras||{}).some(([M,S])=>/license$/i.test(M)&&typeof S=="string"&&/commercial license/i.test(S)),sourceAccessor:M=>h.getDependency("accessor",M),missingTexture:a}),g.mixer=new Ls(g.scene);let b=new Map;for(let M of g.parts)if(M.skin){let S=b.get(M.skin);S?M.paletteSource=S:(b.set(M.skin,M),M.paletteLeft=new te)}g.motion="rest",g.fit=new te,g.base=new te,g.poseAt(0);let{center:m,size:y}=Hm(f.pose),_=Math.max(y[1],y[0]*.63,y[2]*.63);_<1e-8&&Te("The imported model has zero size.");let x=3.2/_;g.size=y.map(M=>M*x),g.fit.makeScale(x,x,x).setPosition(-m[0]*x,-m[1]*x,-m[2]*x),g.poseAt(0),g.restPose=g.pose.slice();for(let M of g.parts)M.reflected=M.mesh.matrixWorld.determinant()<0;p.ch_setup()||Te("The mesh has invalid connectivity."),await gh(g),g.totalSelected=0,g.soloIndex=-1,g.symmetry=!1,g.maskVersion=0,g.shapeVersion=0;let v=new Map;for(let M=0;M<l.bones.length;M++){let S=l.bones[M];v.set(S,M)}g.parents=l.bones.map(M=>v.get(M.parent)??-1);for(let M of g.textures.values())delete M.data;return g}poseAt(e,t=!1){this.action&&this.mixer.setTime(e),this.scene.updateMatrixWorld(!0);for(let s of this.rigged)s.update();if(this.base.copy(this.fit),this.motion==="sway"){let s=.105*Math.sin(e*4.2),a=(this.sway??(this.sway=new te)).makeRotationZ(s);a.setPosition(.13*Math.sin(4.2*e),.09*Math.sin(e*8.4),0),this.base.premultiply(a)}let n=this.left??(this.left=new te),i=this.matrix??(this.matrix=new te);for(let s of this.parts){let{mesh:a,skin:o,slot:c}=s;if(n.multiplyMatrices(this.base,a.matrixWorld),o){n.multiply(a.bindMatrixInverse);let l=s.paletteSource;if(l&&l.paletteLeft.equals(n)&&a.bindMatrix.equals(l.mesh.bindMatrix))this.matrices.copyWithin(c*16,l.slot*16,(l.slot+o.bones.length)*16);else{s.paletteLeft?.copy(n);for(let h=0;h<o.bones.length;h++)i.fromArray(o.boneMatrices,h*16).multiply(a.bindMatrix).premultiply(n),i.toArray(this.matrices,(c+h)*16)}}else n.toArray(this.matrices,c*16);if(s.morphs){let l=a.morphTargetInfluences;if(!s.lastWeights||l.some((h,d)=>h!==s.lastWeights[d])){let h=s.morphDest??(s.morphDest=this.input.subarray(s.begin*3,(s.begin+s.v)*3)),d=s.neutral??(s.neutral=h.slice());h.set(d);let u=a.geometry.morphTargetsRelative;for(let p=0;p<s.morphs.length;p++){let f=l[p];if(!f)continue;let g=s.morphs[p];if(!g.isInterleavedBufferAttribute&&!g.normalized&&g.itemSize===3&&u){let b=g.array;for(let m=0;m<h.length;++m)h[m]+=f*b[m]}else for(let b=0;b<s.v;++b)for(let m=0;m<3;m++){let y=b*3+m;h[y]+=f*(g.getComponent(b,m)-(u?0:d[y]))}}s.lastWeights=[...l]}}}for(let s=0;s<this.matrices.length;++s)Number.isFinite(this.matrices[s])||Te("The skeleton contains an invalid transform.");t?this.e.ch_bake_skin():this.e.ch_skin()}changeMotion(e){this.motionRevision=(this.motionRevision||0)+1,this.mixer.stopAllAction(),this.action=null,this.motion=e,this.regions?.activateMotion?.(e),e.startsWith("clip-")&&(this.action=this.mixer.clipAction(this.clips[Number(e.slice(5))]).reset().play()),this.poseAt(0),this.e.ch_reset(),++this.shapeVersion}updateWeights(){if(this.regions){this.regions.commitMask(),++this.maskVersion;return}this.e.ch_apply(),++this.maskVersion,++this.shapeVersion,this.totalSelected=this.mask.reduce((e,t)=>e+(t>.001),0)}partWeights(e,t){let[n,i]=e.split(":"),s=Number(i);t==="replace"&&this.mask.fill(0);for(let a=0;a<this.parts.length;a++){let o=this.parts[a];if(!(n==="mesh"&&a!==s)&&!(n==="bone"&&!o.localBones.includes(s)))for(let c=o.begin;c<o.begin+o.v;c++){let l=1;if(n==="bone"){l=0;for(let h=4*c;h<4*c+4;h++)o.localBones[this.joints[h]-o.slot]===s&&(l+=this.weights[h])}t==="subtract"?this.mask[c]=Math.max(0,this.mask[c]-l):this.mask[c]=Math.max(this.mask[c],l)}}this.updateWeights()}setSymmetry(e){this.symmetry!==e&&(e&&(this.mirrorPairs??(this.mirrorPairs=mh(this))),this.symmetry=e,this.e.ch_symmetry(+e,this.soloIndex))}isolate(e){this.soloIndex=e,this.symmetry&&this.e.ch_symmetry(1,e),++this.shapeVersion;for(let t=0;t<this.parts.length;t++)this.meta[t*10+6]=+(e<0||e===t)}boneAt(e,t){return t.setFromMatrixPosition(this.bones[e].matrixWorld).applyMatrix4(this.base)}pack(e=this.mask){let t=new Uint8Array(this.n*4),n=new DataView(t.buffer);for(let s=0;s<this.n;s++)n.setFloat32(4*s,e[s],!0);let i="";for(let s=0;s<t.length;s+=8192)i+=String.fromCharCode(...t.subarray(s,s+8192));return btoa(i)}decodeMask(e){(e?.format!==Bs||e.id!==this.id||typeof e.data!="string")&&Te("This setup belongs to a different GLB. Open the same file used when saving it.");let t=atob(e.data);(t.length!==4*this.n||e.vertices!==this.n)&&Te("The saved vertex count does not match this model.");let n=new DataView(Uint8Array.from(t,s=>s.charCodeAt(0)).buffer),i=new Float32Array(this.n);for(let s=0;s<this.n;s++){let a=n.getFloat32(4*s,!0);(!Number.isFinite(a)||a<0||a>1)&&Te("Invalid weight in setup."),i[s]=a}return i}unpack(e){this.mask.set(this.decodeMask(e)),this.updateWeights()}dispose(){this.mixer.stopAllAction(),this.mixer.uncacheRoot(this.scene);let e=new Set;for(let t of this.parts){t.mesh.geometry.dispose();for(let n of Object.values(t.material))n?.isTexture&&(e.add(n.image),n.dispose());t.material.dispose()}for(let t of e)t?.close?.()}};var yh=["ignore","body","garment","detail","skirt","dress","cape"],Os={skirt:{pin:12,stiffness:74,damping:35,gravity:65,inertia:70,travel:170,wind:0},dress:{pin:43,stiffness:62,damping:42,gravity:65,inertia:58,travel:190,wind:0},cape:{pin:9,stiffness:44,damping:24,gravity:54,inertia:87,travel:320,wind:0}},zs={pin:["Pinned from top",0,95],stiffness:["Stiffness",0,100],damping:["Damping",0,100],gravity:["Gravity",0,200],inertia:["Inertia",0,100],travel:["Travel",5,600],wind:["Side wind",-100,100]},Et=r=>Object.hasOwn(Os,r),Qn=r=>!!r?.surfaceStats?.loose&&!r.surface?.muted,vh=r=>typeof r=="number"&&Number.isInteger(r*2)&&r>=0&&r<=30;function Oi(r,e){let t=Et(r);if(e===void 0)return t?{...Os[r]}:void 0;Be((t||r==="garment")&&e&&typeof e=="object"&&!Array.isArray(e)&&Object.keys(e).every(i=>i==="clearance"||t&&Object.hasOwn(zs,i)),"Invalid fabric settings.");let n={};if(t)for(let[i,[,s,a]]of Object.entries(zs)){let o=e[i]===void 0?Os[r][i]:e[i];Be(Number.isInteger(o)&&o>=s&&o<=a,"Invalid fabric setting for "+i+"."),n[i]=o}return e.clearance!==void 0&&(Be(vh(e.clearance),"Surface clearance must be 0\u201330 mm in half millimetres."),n.clearance=e.clearance),Object.keys(n).length?n:void 0}var xh=(r,e)=>r+"/"+e,Be=(r,e="Invalid clothing setup.")=>{if(!r)throw Error(e)},Sc=r=>!r?.surface?.muted&&r?.surface?.enabled&&r.surface.strength>0?r.surface:null,en=r=>!r?.surface?.muted&&r?.surface?.contact?.mode==="correct",Gs=Object.freeze({mode:"correct",clearance:2,limit:25});function Vs(r){return Be(r&&["off","detect","correct"].includes(r.mode)&&vh(r.clearance)&&Number.isInteger(r.limit)&&r.limit>=1&&r.limit<=60,"Invalid clothing collision settings."),{mode:r.mode,clearance:r.clearance,limit:r.limit}}function zi(r){let e=r.e.ch_contact_info;return{inside:e(0),near:e(1),moved:e(2),capped:e(3),invalid:e(4),depth:e(5),push:e(6),interior:e(7)}}function Ac(r){let e=r.surface;if(e?.muted)return["clothing-muted",e.parts.map(i=>i.slice(0,3))];if(r.pinKey)return["pins-1",r.pinKey,...Ac({...r,pinKey:""})];if(Qn(r))return["cloth-1",e.enabled?e.strength:0,e.gap,e.parts,en(r)?e.contact:null];if(en(r))return["contact-1",e.enabled?e.strength:0,e.gap,e.parts,e.contact];if(!Sc(r))return[];let{contact:t,...n}=e;return["follow-1",n]}function Ec(r){let e=r.parts.map((t,n)=>{let s=(t.name+" "+(t.material.name||"")).replace(/([a-z])([A-Z])/g,"$1 $2").toLowerCase().replace(/[_0-9.-]/g," "),a=0;for(let c=t.begin;c<t.begin+t.v;++c)r.strength[c]>.001&&++a;let o=t.v+a*20;return/\b(hair|brows?|eyebrows?|eyes?|lash(es)?|teeth|tongue|nails?|bows?|knots?|ties|shoelaces|necklace|weapon|shoes?|boots?|cord|jewel\w*)\b/.test(s)?{i:n,role:"ignore",score:0}:/\b(seams?|stitch(es|ing)?|topstitch\w*|piping|trim|rolled edges?|bound finish|embroid\w*|zippers?|edging)\b/.test(s)?{i:n,role:"detail",score:o}:/\b(skirts?|miniskirt|overskirt|petticoat|kilt)\b/.test(s)?{i:n,role:"skirt",score:o}:/\b(dress(es)?|gown|sundress|robe)\b/.test(s)?{i:n,role:"dress",score:o}:/\b(capes?|cloaks?|mantle)\b/.test(s)?{i:n,role:"cape",score:o}:/\b(garments?|clothes|clothing|shirts?|t ?shirts?|tank|top|bikini|sleeves?|vest|swim\w*|sweater|blouse|shorts|briefs?|bra|underwear|bodysuit|halter|pants|leggings|tights|jeans|hoodie|jersey|jacket|uniform|waistband|socks?)\b/.test(s)?{i:n,role:"garment",score:o}:/\b(body|skin|torso|figure|base|human|anatomy|genesis)\b/.test(s)?{i:n,role:"body",score:o}:{i:n,role:"ignore",score:o}});if(!e.some(t=>t.role==="body")){let t=e.filter(n=>n.role==="ignore"&&n.score).sort((n,i)=>i.score-n.score)[0];t&&(t.role="body")}return e.map(t=>t.role)}function Hs(r,e,t=20,n=100,i=!0,s,a=[]){let o=[];for(let[c,l]of r.parts.entries())if(e[c]&&e[c]!=="ignore"){let h=Oi(e[c],a[c]);o.push([l.nodeIndex,l.primitiveIndex,e[c],...h?[h]:[]])}return{version:1,enabled:i,gap:t,strength:n,parts:o,...s!==void 0&&{contact:Vs(s)}}}function Gi(r,e){if(e===void 0)return null;Be(e&&e.version===1&&typeof e.enabled=="boolean"&&Number.isInteger(e.gap)&&e.gap>=1&&e.gap<=250&&Number.isInteger(e.strength)&&e.strength>=0&&e.strength<=100&&Array.isArray(e.parts)&&e.parts.length<=r.parts.length);let t=new Map(r.parts.map((v,M)=>[xh(v.nodeIndex,v.primitiveIndex),M])),n=r.parts.map(()=>"ignore"),i=[];for(let v of e.parts){Be(Array.isArray(v)&&(v.length===3||v.length===4));let[M,S,A]=v,w=t.get(xh(M,S));Be(Number.isSafeInteger(M)&&M>=0&&Number.isSafeInteger(S)&&S>=0&&w!==void 0&&n[w]==="ignore"&&yh.indexOf(A)>0,"A clothing part is missing or assigned twice. Check the mesh layout."),n[w]=A,i[w]=Oi(A,v[3])}Be(n.includes("body")&&n.some(v=>v==="garment"||Et(v)),"Choose a Body and at least one fabric part.");let s=Hs(r,n,e.gap,e.strength,e.enabled,e.contact,i);Be(e.muted===void 0||typeof e.muted=="boolean"),e.muted&&(s.muted=!0);let a=r.parts.reduce((v,M,S)=>v+(Et(n[S])?M.v:0),0);Be(a<=r.e.ch_cloth_capacity(),"This character can simulate up to "+r.e.ch_cloth_capacity().toLocaleString("en-US")+" loose vertices. Reduce the fabric resolution or use Garment for fitted parts."),Be(r.e.ch_ptr(44)||!i.some(v=>v?.clearance!==void 0),"Reduce mesh size to use per-part clearance.");let o=r.e.ch_ptr(42);Be(o,"No space for clothing on this character. Reduce geometry or embedded textures.");let c=new WebAssembly.Instance(r.solverModule,{}).exports;c._initialize?.();let l=c.sl_bind_layout(r.n,r.f);Be(l>0);let h=Math.ceil((l-c.memory.buffer.byteLength)/65536);h>0&&c.memory.grow(h);let d=c.memory.buffer;new Float32Array(d,c.sl_bind_ptr(0),r.n*3).set(r.restPose),new Int32Array(d,c.sl_bind_ptr(1),r.f*3).set(r.indices);let u=new Uint8Array(d,c.sl_bind_ptr(2),r.n),p=0;for(let[v,M]of r.parts.entries()){let S=Math.min(4,yh.indexOf(n[v]));u.fill(S,M.begin,M.begin+M.v),S>=2&&(p+=M.v)}let f=c.sl_bind(e.gap*.001*r.fit.elements[0],+n.includes("detail"));Be(f!==-2,"No usable triangles on the selected body. Choose another mesh."),Be(f>=0,"Unable to read the rest pose. Check the source mesh.");let g=c.sl_bind_panels(),b=g+a;Be(b>0,"No garment points within "+e.gap+" mm. Check the body selection, fit or search distance.");let m=r.parts.map((v,M)=>{if(n[M]==="ignore"||n[M]==="body")return 0;let S=0;for(let A=v.begin;A<v.begin+v.v;A++)u[A]&128&&S++;return S}),y=c.sl_bind_ptr(3),_=c.sl_bind_count();if(Be(_>=f&&_<=r.n),r.parts.some(v=>v.reflected)){let v=new Uint8Array(r.f),M=new Int32Array(d,y,g*4);for(let S of r.parts)S.reflected&&v.fill(1,S.first,S.first+S.faces);for(let S=1;S<M.length;S+=4)v[M[S]]&&(M[S]=~M[S])}let x;if(a){x=new Uint8Array(r.n);let v=new Float32Array(d,y,_*4),M=g;for(let[S,A]of r.parts.entries()){if(n[S]==="body"&&x.fill(A.reflected?65:1,A.begin,A.begin+A.v),!Et(n[S]))continue;x.fill(4,A.begin,A.begin+A.v);let w=-1/0,E=1/0;for(let T=A.begin;T<A.begin+A.v;T++){let R=r.restPose[3*T+1];w=Math.max(w,R),E=Math.min(E,R)}Be(w-E>1e-6,"Loose clothing needs a top and bottom in the rest pose. Check "+A.name+".");for(let T=A.begin;T<A.begin+A.v;T++,M++)v[M*4+2]=(w-r.restPose[3*T+1])/(w-E),v[M*4+3]=S}}return{settings:s,stats:{panels:b,fitted:g,loose:a,total:f,requested:p,matched:m,roles:n,styles:i,probes:_-f},data:new Uint8Array(d,y,_*16).slice(),tags:x}}function Ws(r,e){let{e:t}=r.rig;if(e&&new Uint8Array(t.memory.buffer,t.ch_ptr(42),e.data.length).set(e.data),r.surface=e?.settings||null,r.surfaceStats=e?.stats||null,e?.tags){let n=r.rig;new Uint8Array(t.memory.buffer,t.ch_ptr(46),n.n).set(e.tags),new Float32Array(t.memory.buffer,t.ch_ptr(11),3*n.n).set(n.restPose)}Zn(r,!0)}function Zn(r,e=!1){let t=r.rig,n=r.surfaceStats,i=t.fit.elements[0]*.001;if(t.e.ch_pins(+(!!r.pins&&!r.surface?.muted)),r.surface?.muted){t.e.ch_surface(0,0,0,i),t.e.ch_cloth_install(0),t.e.ch_cache_show(),++t.shapeVersion;return}if(e&&n?.loose&&new Float32Array(t.e.memory.buffer,t.e.ch_ptr(11),3*t.n).set(t.restPose),t.e.ch_surface(n?.fitted||0,n?.total||0,(Sc(r)?.strength||0)/100,i),e&&(t.e.ch_cloth_install(n?.loose||0),n?.loose&&(r.clothRevision=(r.clothRevision||0)+1)),n)for(let[a,o]of t.parts.entries()){let c=n.styles[a];(n.roles[a]==="garment"||Et(n.roles[a]))&&t.e.ch_clearance(o.begin,o.begin+o.v,c?.clearance??-1),Et(n.roles[a])&&t.e.ch_style(a,c.pin*.01,c.stiffness*.01,c.damping*.01,c.gravity*.01,c.inertia*.01,c.travel,c.wind*.01)}n?.loose&&t.e.ch_cloth_tune(i);let s=r.surface?.contact;s&&s.mode!=="off"&&t.e.ch_contacts(s.mode==="detect"?1:2,n.probes,t.fit.elements[0]*.001,s.clearance,s.limit),t.e.ch_cache_show(),++t.shapeVersion}function _h(r,e){let t=en(r.regions)||Qn(r.regions)||!!r.regions.garments?.size||!!r.regions.pins||r.regions.surface?.muted;if(!t&&!Sc(r.regions))return e;let{total:n,panels:i}=r.regions.surfaceStats,s=e||Uint8Array.from(r.strength,c=>+(c>.001)),a=new Int32Array(r.e.memory.buffer,r.e.ch_ptr(42),n*4),o=new Uint8Array(r.n);for(let c=0;c<n;++c){let l=a[4*c],h=a[4*c+1],d=(h<0?~h:h)*3;if(t){s[l]=1;continue}for(let u=d;u<d+3;++u){let p=r.indices[u];if(c<i?s[r.rep[p]]:o[p]){o[l]=s[l]=1;break}}}return s}var Mh=256,Vi=r=>{if(!r)throw Error("Invalid animation overrides.")};function ua(r){Vi(r&&typeof r.enabled=="boolean");let e={enabled:r.enabled,parameters:Dt(r.parameters)};return r.switchAs!==void 0&&(Vi(typeof r.switchAs=="string"&&/^[a-z]{1,24}$/.test(r.switchAs)),e.switchAs=r.switchAs),e}function wh(r,e){return r.parameters={...r.parameters,...e.parameters},r.enabled=e.enabled,e.switchAs===void 0?delete r.switchAs:r.switchAs=e.switchAs,r}function Ie(r,e=r.motion){if(!/^clip-\d+$/.test(e))return null;let t=r.blenderLink?.target?.clips?.[+e.slice(5)];return t&&!t.id?null:Re(r,e)?.id||null}var $n=class{constructor(e,t=[]){this.base=new WeakMap,this.entries=new Map,this.active=null,Vi(Array.isArray(t)&&t.length<=Mh);let n=new Map(e.map(i=>[i.color,i]));for(let i of t){Vi(i&&typeof i.id=="string"&&i.id.length<=128&&/^(?:source:\d+-[a-f0-9]{1,8}:\d+|action:[0-9a-f]{24}:-?\d+|scene:timeline)$/.test(i.id)&&!this.entries.has(i.id)&&typeof i.enabled=="boolean"&&Array.isArray(i.regions)&&i.regions.length===e.length);let s=new WeakMap;for(let a of i.regions){let o=n.get(a?.color);Vi(o&&!s.has(o)),s.set(o,ua(a))}this.entries.set(i.id,{enabled:i.enabled,values:s})}this.capture(e)}capture(e){for(let t of e){let n=ua(t);if(!this.base.has(t)){for(let i of this.entries.values())i.values.has(t)||i.values.set(t,n);this.base.set(t,n)}(this.active?.values||this.base).set(t,n)}}forId(e){let t=this.entries.get(e);return t?.enabled?t:null}view(e,t){let n=this.forId(t);if(n===this.active)return e;let i=n?.values||this.base;return e.map(s=>wh({...s},i.get(s)))}activate(e,t){let n=this.forId(t);if(this.active===n)return!1;this.active=n;let i=n?.values||this.base;for(let s of e)wh(s,i.get(s));return!0}edit(e,t,n,i){if(!t)throw Error("Choose an identifiable animation to override.");let s=this.entries.get(t);if(n==="reset")this.entries.delete(t);else if(n==="off")s&&(s.enabled=!1);else if(n==="on"&&s)s.enabled=!0;else{if(Vi(n==="on"||n==="copy"&&i&&i!==t),!s&&this.entries.size>=Mh)throw Error("Reset an unused override first. The limit is 256.");let a=this.view(e,n==="copy"?i:null),o=new WeakMap;e.forEach((c,l)=>o.set(c,ua(a[l]))),this.entries.set(t,{enabled:!0,values:o})}this.activate(e,t)}save(e){return Array.from(this.entries,([t,n])=>({id:t,enabled:n.enabled,regions:e.map(i=>({color:i.color,...ua(n.values.get(i))}))}))}};var js=r=>{if(!r)throw Error("Invalid clothing override or mismatched fabric parts.")},qm=r=>r==="garment"||Et(r),Tc=r=>r.parts.filter(e=>qm(e[2])),Hi=r=>r[0]+"/"+r[1]+"/"+r[2],Sh=r=>new Map(Tc(r).map(e=>[Hi(e),e[3]])),Km=/^(source:\d+-[a-f0-9]{1,8}:\d+|action:[a-f0-9]{24}:-?\d+|scene:timeline)$/,Ah=(r,e)=>[...r.slice(0,3),...e?[{...e}]:[]];function Eh(r,e,t=[]){js(Array.isArray(t)&&t.length<=256&&(!t.length||r));let n=new Map;for(let i of t){js(i&&typeof i.id=="string"&&i.id.length<=128&&Km.test(i.id)&&!n.has(i.id)&&typeof i.enabled=="boolean"&&typeof i.follow=="boolean"&&typeof i.muted=="boolean"&&Number.isInteger(i.strength)&&i.strength>=0&&i.strength<=100&&Array.isArray(i.fabrics));let s=Tc(e);js(i.fabrics.length===s.length);let a=new Map(s.map((c,l)=>{let h=i.fabrics[l];return js(Array.isArray(h)&&h.length===2&&h[0]===c[2]),[Hi(c),Oi(c[2],h[1]===null?void 0:h[1])]})),o={...r,enabled:i.follow,strength:i.strength,parts:r.parts.map(c=>Ah(c,a.get(Hi(c))))};i.muted?o.muted=!0:delete o.muted,i.contact!==void 0?o.contact=Vs(i.contact):delete o.contact,n.set(i.id,{enabled:i.enabled,value:o})}return n}function Th(r){return Array.from(r.garments,([e,{enabled:t,value:n}])=>({id:e,enabled:t,follow:n.enabled,strength:n.strength,muted:!!n.muted,...n.contact&&{contact:{...n.contact}},fabrics:Tc(n).map(i=>[i[2],i[3]?{...i[3]}:null])}))}function pa(r,e=r.rig.motion){if(!r.garments?.size)return r.baseSurface??r.surface;let t=r.garments.get(Ie(r.rig,e));return t?.enabled?t.value:r.baseSurface}function Xs(r,e,t=!1){let n=pa(r,e);if(!r.surfaceStats||!t&&n===r.surface)return!1;let i=!!r.surface?.muted&&!n.muted;r.surface=n;let s=Sh(n),a=r.surfaceStats;return a.styles=r.rig.parts.map((o,c)=>s.get(Hi([o.nodeIndex,o.primitiveIndex,a.roles[c]]))),Zn(r,i),!0}function Rh(r,e,t){let n=Ie(r.rig);if(!n||!r.baseSurface)throw Error("Bind clothing and choose a uniquely linked animation first.");let i=r.garments.get(n);if(e==="reset")r.garments.delete(n);else if(e==="off")i&&(i.enabled=!1);else if(e==="on"&&i)i.enabled=!0;else{if(js(e==="on"||e==="copy"&&t&&Ie(r.rig,t)&&Ie(r.rig,t)!==n),!i&&r.garments.size>=256)throw Error("Reset an unused clothing override first. The limit is 256.");let s=e==="copy"?pa(r,t):r.baseSurface;r.garments.set(n,{enabled:!0,value:structuredClone(s)})}Xs(r,r.rig.motion),r.notifyChange()}function ma(r){let e=r.garments.size&&r.garments.get(Ie(r.rig));e?.enabled?e.value=r.surface:r.baseSurface=r.surface,Zn(r),r.notifyChange()}function Ch(r,e){if(!e){r.garments.clear();return}for(let t of r.garments.values()){let n=Sh(t.value);t.value={...t.value,gap:e.gap,parts:e.parts.map(i=>n.has(Hi(i))?Ah(i,n.get(Hi(i))):i.slice())}}}function wn(r){let e=r.e.ch_ptr(51);return e?new Float32Array(r.e.memory.buffer,e,r.n):null}function ga(r,e,t,n=!1,i=null){if(!t)return null;if(!e||!wn(r))throw Error("The clothing pins need a binding and enough free memory.");let s=i?new Int32Array(i.buffer,i.byteOffset,e.panels*4):new Int32Array(r.e.memory.buffer,r.e.ch_ptr(42),e.panels*4),a=new Float32Array(r.n),o=0;for(let c=0;c<e.panels;c++){let l=s[4*c],h=t[l];h>0&&(a[l]=h,++o)}if(n&&t.some((c,l)=>c!==a[l]))throw Error("Some pins no longer match the saved garment. Check the original geometry.");return o?a:null}function ba(r,e){r.pins=e,r.pinKey=e?hn([e]):"";let t=wn(r.rig);t&&(e?t.set(e):t.fill(0)),r.rig.e.ch_pins(+(!!e&&!r.surface?.muted))}function fa(r,e,t){let n=ga(r.rig,r.surfaceStats,wn(r.rig));if(t){r.pinRedo=r.pinRedo.filter(s=>s.index!==e),r.pinUndo.push({index:e,before:t});let i=0;for(let s=r.pinUndo.length-1;s>=0;--s)if(i+=r.pinUndo[s].before.byteLength,r.pinUndo.length-s>24||i>16*1024*1024){r.pinUndo.splice(0,s+1);break}for(;r.pinRedo.length&&(r.pinRedo.length+r.pinUndo.length>24||i+r.pinRedo.reduce((s,a)=>s+a.before.byteLength,0)>16*1024*1024);)r.pinRedo.shift()}ba(r,n),Zn(r),r.notifyChange()}function ya(r,e,t=!1,n=!1){let i=r.rig.parts[e],s=wn(r.rig);if(!(!s||!i))if(t){let a=s.slice(i.begin,i.begin+i.v);s.fill(0,i.begin,i.begin+i.v),fa(r,e,a)}else{let a=n?r.pinRedo:r.pinUndo,o=n?r.pinUndo:r.pinRedo,c=a.map(l=>l.index).lastIndexOf(e);if(c<0)return;o.push({index:e,before:s.slice(i.begin,i.begin+i.v)}),s.set(a.splice(c,1)[0].before,i.begin),fa(r,e)}}var Wi=["#3df9b5","#ffa372","#ba99ff","#59caff","#ff82b8","#ffda62","#8be0f1","#a7ed6e","#fc7972","#799cff","#e3ae81","#e878fc","#78cc98","#d3ddf7","#ecbbfa","#c6cd61"],tn=Wi.length,xa="myolab-regions-v2",ei={brushSize:38,brushWeight:100,brushFalloff:40,brushSymmetry:!1,smoothStrength:50,rigStiffness:28,rigDamping:22,rigCohesion:48,rigGravity:.45,rigTravel:5},Lh={brushSize:[5,150],brushWeight:[1,100],brushFalloff:[0,100],smoothStrength:[0,100],rigStiffness:[0,100,.01],rigDamping:[0,100,.01],rigCohesion:[0,100,.01],rigGravity:[0,2,5e-4],rigTravel:[.5,15,.005]},Le=Object.keys(ei).filter(r=>r.startsWith("rig"));function va(r,e){return r!=="rigGravity"?e+"%":(e===Number(e.toFixed(2))?e.toFixed(2):String(e))+" g"}function Dt(r){let e={};for(let t of Le){let n=r?.[t];if(!Nh(t,n))throw Error("Invalid or missing physics value for "+t+".");e[t]=n}return e}function Nh(r,e){let[t,n,i=1]=Lh[r];return Number.isFinite(e)&&e>=t&&e<=n&&Math.abs(e/i-Math.round(e/i))<=1e-5}function Rc(r){let e={...ei};if(r?.brushSymmetry!==void 0){if(typeof r.brushSymmetry!="boolean")throw Error("Invalid brush symmetry.");e.brushSymmetry=r.brushSymmetry}for(let t of Object.keys(Lh)){let n=r?.[t]??e[t];if(!Nh(t,n))throw Error("Invalid region settings.");e[t]=n}return e}function Cc(r,e,t="Region "+(e+1),n=new Float32Array(r)){return{name:t,color:Wi[e],enabled:!0,count:0,values:n,parameters:{...ei},undo:[],redo:[]}}function Pc(r,e){let t=0;for(let n=0;n<r.n;n++)e[n]=e[r.rep[n]],e[n]>.001&&t++;return t}function Ic(r,e,t){let n=typeof r=="string"?r.trim():"";if(!n||n.length>40||/[\x00-\x1F]/.test(n))throw Error("Use a name with 1 to 40 characters.");if(e.some(i=>i!==t&&i.name.toLowerCase()===n.toLowerCase()))throw Error("Another region already has that name.");return n}function Ih(r){let e=parseInt(r.slice(1),16);return(e&255)<<16|e&65280|e>>16}function kc(r){if(typeof r!="string"||!/^[a-z]{1,24}$/.test(r))throw Error("Invalid preset target.");return r}function kh(r,e){let{name:t,color:n,enabled:i,parameters:s,values:a}=e,o={name:t,color:n,enabled:i,parameters:{...s}};e.promoTarget&&(o.promoTarget=e.promoTarget),e.switchAs&&(o.switchAs=e.switchAs);let c=0;for(let u=0;u<a.length;u++)a[u]!==0&&c++;if(2*c>=a.length)return{...o,encoding:"full",data:r.pack(a)};let l=new Uint8Array(8*c),h=new DataView(l.buffer);for(let u=0,p=0;u<a.length;u++)a[u]!==0&&(h.setUint32(p,u,!0),h.setFloat32(p+4,a[u],!0),p+=8);let d="";for(let u=0;u<l.length;u+=8192)d+=String.fromCharCode(...l.subarray(u,u+8192));return{...o,encoding:"pairs",data:btoa(d)}}function Ph(r,e){if(typeof e.data!="string"||e.data.length>4*Math.ceil(4*r.n/3))throw Error("Invalid region weights.");if(e.encoding==="full")return r.decodeMask({format:Bs,id:r.id,vertices:r.n,data:e.data});if(e.encoding!=="pairs")throw Error("Unsupported weight encoding.");let t=atob(e.data);if(t.length%8!==0||t.length>4*r.n)throw Error("Invalid sparse region.");let n=new Float32Array(r.n),i=new DataView(Uint8Array.from(t,s=>s.charCodeAt(0)).buffer);for(let s=0,a=-1;s<t.length;s+=8){let o=i.getUint32(s,!0),c=i.getFloat32(s+4,!0);if(o>=r.n||o<=a||!(c>0&&c<=1))throw Error("Invalid region weight or vertex.");n[o]=c,a=o}return n}var ji=class{constructor(e){this.rig=e,this.editRevision=0,this.items=[Cc(e.n,0)],this.profiles=new $n(this.items),this.frameRate=0,this.surface=this.surfaceStats=null,this.baseSurface=null,this.garments=new Map,this.pins=null,this.pinKey="",this.pinUndo=[],this.pinRedo=[],this.blendTracks=[],this.bakeRecords=[],this.animated=null,this.index=0,this.clock=0,e.regions=this,this.commitMask()}get current(){return this.items[this.index]}notifyChange(){this.profiles.capture(this.items),++this.editRevision,this.onChange?.(),this.projectChanged?.()}get defaultLayer(){let e=this.current;return this.items.length===1&&e.enabled&&!e.promoTarget&&!e.switchAs&&e.name==="Region 1"&&Object.keys(ei).every(t=>e.parameters[t]===ei[t])}get hasWork(){return!!this.surface||!!this.profiles.entries.size||!!this.blendTracks.length||!this.defaultLayer||this.current.count>0}setSurface(e){let t=e&&ga(this.rig,e.stats,this.pins,!1,e.data);this.baseSurface=e?.settings||null,Ch(this,this.baseSurface),this.pinUndo=[],this.pinRedo=[],ba(this,t),Ws(this,e),Xs(this,this.rig.motion),this.notifyChange()}clothingFor(e){return pa(this,e)}overrideClothing(e,t){Rh(this,e,t)}muteClothing(e){if(!this.surface||!!this.surface.muted===e)return;this.surface={...this.surface},e?this.surface.muted=!0:delete this.surface.muted;let t=this.garments.get(Ie(this.rig));t?.enabled?t.value=this.surface:this.baseSurface=this.surface,Zn(this,!e),this.notifyChange()}tuneFabric(e,t){let n=this.surfaceStats,i=this.surface;if(!i||!Number.isInteger(e)||!n.matched[e])throw Error("Choose a linked fabric part.");let s=Oi(n.roles[e],t);if(JSON.stringify(s)===JSON.stringify(n.styles[e]))return;let a=n.styles.slice();a[e]=s,this.surface=Hs(this.rig,n.roles,i.gap,i.strength,i.enabled,i.contact,a),i.muted&&(this.surface.muted=!0),n.styles=a,ma(this)}tuneContact(e){if(!this.surface)throw Error("Bind clothing first.");let t=Vs(e);JSON.stringify(this.surface.contact)!==JSON.stringify(t)&&(this.surface={...this.surface,contact:t},ma(this))}tuneSurface(e,t){if(!this.surface||typeof e!="boolean"||!Number.isInteger(t)||t<0||t>100)throw Error("Check the Follow Surface settings.");this.surface.enabled===e&&this.surface.strength===t||(this.surface={...this.surface,enabled:e,strength:t},ma(this))}forMotion(e){return this.profiles.view(this.items,Ie(this.rig,e))}activateMotion(e){let t=Xs(this,e);return!this.profiles.activate(this.items,Ie(this.rig,e))&&!t?!1:(this.animated=null,this.compile(),++this.editRevision,!0)}override(e,t){let n=t?Ie(this.rig,t):null;this.profiles.edit(this.items,Ie(this.rig),e,n),this.animated=null,this.compile(),this.notifyChange()}setFrameRate(e){if(!Number.isFinite(e)||e!==0&&(e<1||e>120))throw Error("Choose a preview rate between 1 and 120 fps.");this.frameRate=e,this.notifyChange()}addPainted(e,t=!1){if(!e.length)return[];let n=this.current,s=!this.profiles.entries.size&&this.defaultLayer&&!n.undo.length&&!n.redo.length&&(t||!n.values.some(Boolean))?[]:this.items.slice(),a=s.length,o=a+e.length-tn;if(o>0)throw Error("Free "+o+" more region slot"+(o===1?"":"s")+" to fit all matches. The limit is "+tn+". No changes made.");for(let{name:c,values:l,count:h,settings:d,target:u}of e){let p=Wi.findIndex(g=>!s.some(b=>b.color===g)),f=Cc(this.rig.n,p,Ic(c,s),l);f.count=h,f.parameters=Rc(d),f.promoTarget=u,s.push(f)}return this.lastBatch={items:this.items,index:this.index},this.items=s,this.select(a),s.slice(a)}undoBatch(){if(!this.lastBatch)return!1;let{items:e,index:t}=this.lastBatch;return this.lastBatch=null,this.items=e,this.select(t),!0}add(){if(this.items.length>=tn)throw Error("This setup already has "+tn+" regions.");let e=Wi.findIndex(n=>!this.items.some(i=>i.color===n)),t=e+1;for(;this.items.some(n=>n.name.toLowerCase()==="region "+t);)t++;this.lastBatch=null,this.items.push(Cc(this.rig.n,e,"Region "+t)),this.select(this.items.length-1)}rename(e){this.current.name=Ic(e,this.items,this.current),this.animated&&this.retune(),this.lastBatch=null,this.notifyChange()}remove(){if(this.items.length===1)throw Error("Keep at least one region.");this.lastBatch=null,this.items.splice(this.index,1),this.select(Math.min(this.index,this.items.length-1))}enable(e,t){this.lastBatch=null,this.items[e].enabled=!!t,this.compile(),this.notifyChange()}select(e){if(!Number.isInteger(e)||!this.items[e])throw Error("Unknown region.");this.index=e;let t=this.rig;t.setSymmetry(this.current.parameters.brushSymmetry),t.mask.set(this.current.values),t.totalSelected=this.current.count,++t.maskVersion,this.compile(),this.notifyChange()}commitMask(){this.lastBatch=null;let e=this.rig;e.totalSelected=this.current.count=e.e.ch_weld(),this.current.values.set(e.mask),this.current.paintRevision=(this.current.paintRevision||0)+1,this.compile(),this.notifyChange()}setParameters(e,t=this.current.switchAs??null){let n=Rc(e),i=this.current.parameters,s=t!==(this.current.switchAs??null);!s&&Object.keys(n).every(a=>n[a]===i[a])||(t===null?delete this.current.switchAs:this.current.switchAs=kc(t),this.lastBatch=null,this.rig.setSymmetry(n.brushSymmetry),this.current.parameters=n,this.notifyChange(),this.current.enabled&&this.current.count&&(this.animated&&s||Object.keys(n).some(a=>a.startsWith("rig")&&n[a]!==i[a]))&&this.retune())}setPhysics(e){let t=[],n=new Set;for(let{layer:i,settings:s}of e){if(!this.items.includes(i)||n.has(i))throw Error("Invalid region for preset switch.");n.add(i);let a=Dt(s);Le.some(o=>i.parameters[o]!==a[o])&&t.push({layer:i,values:a})}if(t.length){this.lastBatch=null;for(let{layer:i,values:s}of t)i.parameters={...i.parameters,...s};t.some(({layer:i})=>i.enabled&&i.count)&&this.retune(),this.notifyChange()}}response(e){return this.animated?.settings(e)??e.parameters}retune(e=!1){let{e:t,staging:n,activeIds:i}=this.rig,s=t.ch_retune_begin();for(let a of this.items){if(!a.enabled||!a.count)continue;let o=a.values,c=this.response(a);for(let l=0;l<s;l++)n[l]=o[i[l]];t.ch_retune_add(c.rigStiffness/100,c.rigDamping/100,c.rigGravity,c.rigCohesion/100,c.rigTravel*.032)}t.ch_retune_end(),!e&&this.surface&&t.ch_cache_show(),++this.rig.shapeVersion}compile(){let e=this.rig,t=e.e,n=this.current.color;t.ch_regions_begin(Ih(n));for(let i of this.items){if(!i.enabled||!i.count)continue;let s=this.response(i);e.staging.set(i.values),t.ch_region_add(s.rigStiffness/100,s.rigDamping/100,s.rigGravity,s.rigCohesion/100,s.rigTravel*.032,i===this.current?0:Ih(i.color))}this.simulated=t.ch_regions_finish(),++e.shapeVersion,e.accent=[1,3,5].map(i=>parseInt(n.slice(i,i+2),16)),++e.overlayVersion}record(e){let t=this.current;t.redo.length=0,t.undo.push({values:e,time:++this.clock});let n=Math.min(30,Math.max(4,Math.floor(24e6/e.byteLength))),i=this.items.flatMap(s=>[s.undo,s.redo]);for(;i.reduce((s,a)=>s+a.length,0)>n;)i.filter(a=>a.length).sort((a,o)=>a[0].time-o[0].time)[0].shift()}history(e){let t=this.current,n=this.rig,[i,s]=e?[t.redo,t.undo]:[t.undo,t.redo];i.length&&(s.push({values:n.mask.slice(),time:++this.clock}),n.mask.set(i.pop().values),n.updateWeights())}save(){let e=this.rig,t=this.baseSurface||this.surface,n=this.pins&&kh(e,{values:this.pins}),i=e.blenderLink?.target?.clips?.map(s=>s?.id||null);return{format:xa,file:e.fileName,id:e.id,vertices:e.n,active:this.index,...i&&{clipBindings:i},...this.frameRate&&{frameRate:this.frameRate},...t&&{surface:structuredClone(t)},...n&&{clothingPins:{encoding:n.encoding,data:n.data}},...this.garments.size&&{clothingOverrides:Th(this)},...this.profiles.entries.size&&{overrides:this.profiles.save(this.items)},...this.blendTracks.length&&{blendTracks:ln(this.blendTracks)},...this.bakeRecords.length&&{bakeRecords:is(this.bakeRecords)},regions:this.profiles.view(this.items,null).map(s=>kh(e,s))}}linkedDocument(e,t){let n={...this.save(),enabled:t};return delete n.id,delete n.file,delete n.clipBindings,{revision:e,layout:this.rig.parts.map(i=>[i.nodeIndex,i.primitiveIndex,i.v]),setup:n}}loadLinked({layout:e,setup:t}){let n=this.rig;if(e.length!==n.parts.length||t.vertices!==n.n)throw Error("Saved regions have a different mesh layout.");let i=new Map(n.parts.map(o=>[o.nodeIndex+"/"+o.primitiveIndex,o])),s=0,a=e.map(([o,c,l])=>{let h=o+"/"+c,d=i.get(h);if(!d||d.v!==l)throw Error("Cannot match a saved region to the exported mesh.");i.delete(h);let u=[s,s+l,d.begin];return s+=l,u});if(s!==n.n||i.size)throw Error("Incomplete vertex mapping.");this.load({...t,id:n.id},a)}load(e,t=null){let n=this.rig;if(!e||![Bs,xa].includes(e.format))throw Error("Choose a SoftLab setup JSON.");if(e.id!==n.id||e.vertices!==n.n)throw Error("This setup belongs to a different GLB. Open the original file.");let i=e.format===Bs,s=i?[{...e,encoding:"full",name:"Region 1",color:Wi[0],enabled:!0}]:e.regions,a=i?0:e.active;if(!Array.isArray(s)||!s.length||s.length>tn||!Number.isInteger(a)||a<0||a>=s.length)throw Error("Invalid region list.");let o=ln(e.blendTracks),c=is(e.bakeRecords),l=e.frameRate===void 0?0:e.frameRate;if(!Number.isFinite(l)||l!==0&&(l<1||l>120))throw Error("Invalid preview frame rate.");if(e.overrides!==void 0&&(!Array.isArray(e.overrides)||e.overrides.length>256))throw Error("Invalid animation overrides.");let h=(e.overrides||[]).map(y=>({...y}));if(e.clothingOverrides!==void 0&&(!Array.isArray(e.clothingOverrides)||e.clothingOverrides.length>256))throw Error("Invalid clothing overrides.");let d=(e.clothingOverrides||[]).map(y=>({...y}));if(!t&&(e.clipBindings||n.blenderLink?.target)){let y=e.clipBindings;if(y&&(!Array.isArray(y)||y.length!==n.clips.length||y.some(x=>x!==null&&(typeof x!="string"||!/^(action:[a-f0-9]{24}:-?\d+|scene:timeline)$/.test(x)))))throw Error("Invalid clip links in this setup.");let _=new Map;n.clips.forEach((x,v)=>{let M=y?.[v]||"source:"+n.id+":"+v;if(_.has(M))throw Error("Duplicate clip links in this setup.");_.set(M,Re(n,"clip-"+v)?.id||M)});for(let x of[...o,...c,...h,...d])x.id=_.get(x.id)||x.id;ln(o),is(c)}let u=[];for(let y of s){if(!y||!Wi.includes(y.color)||u.some(M=>M.color===y.color)||typeof y.enabled!="boolean")throw Error("Invalid region properties.");let _=Ic(y.name,u),x=Ph(n,y);if(t){let M=new Float32Array(n.n);for(let[S,A,w]of t)M.set(x.subarray(S,A),w);x=M}let v=Pc(n,x);u.push({name:_,...y.promoTarget!==void 0&&{promoTarget:kc(y.promoTarget)},...y.switchAs!==void 0&&{switchAs:kc(y.switchAs)},color:y.color,enabled:y.enabled,values:x,count:v,parameters:Rc(y.parameters),undo:[],redo:[]})}let p=new $n(u,h),f=dl(n,o),g=Gi(n,e.surface),b=Eh(g?.settings,e.surface,d),m=null;if(e.clothingPins!==void 0){let y=Ph(n,e.clothingPins);if(t){let _=new Float32Array(n.n);for(let[x,v,M]of t)_.set(y.subarray(x,v),M);y=_}m=ga(n,g?.stats,y,!0,g?.data)}this.garments=b,this.baseSurface=g?.settings||null,this.pinUndo=[],this.pinRedo=[],(g||this.surface)&&(ba(this,m),Ws(this,g),Xs(this,n.motion)),this.lastBatch=null,this.blendTracks=f,this.profiles=p,this.frameRate=l,this.profiles.activate(u,Ie(n)),this.bakeRecords=c,this.animated=null,this.items=u,this.select(a),n.e.ch_reset()}};var _a={name:"softlab",version:"2.0.0-alpha.4",private:!0,type:"module",scripts:{build:"node scripts/build.mjs",web:"node scripts/build.mjs --web-only",test:"node tests/entry.mjs && node tests/project.mjs && node tests/compare.mjs && node tests/character.mjs && node tests/playback.mjs && node tests/playback-cache.mjs && node tests/overrides.mjs && node tests/surface.mjs && node tests/contact.mjs && node tests/cloth.mjs && node tests/clothing-actions.mjs && node tests/frames.mjs && node tests/regions.mjs && node tests/smooth.mjs && node tests/symmetry.mjs && node tests/presets.mjs && node tests/bone-paint.mjs && node tests/promo-regions.mjs && node tests/preset-pairs.mjs && node tests/blend.mjs && node tests/keys.mjs && node tests/bake.mjs && node tests/batch.mjs && node tests/combined.mjs && node tests/compression.mjs",bench:"node tests/bench.mjs"},devDependencies:{esbuild:"0.25.5"},dependencies:{meshoptimizer:"0.24.0",three:"0.176.0"}};var Xi=1024**2,Jm=180*Xi+96*Xi+1024,Fh="softlab-project",Bh=1,Lc=new TextDecoder("utf-8",{fatal:!0}),Ae=(r,e)=>{if(!r)throw Error(e||"Damaged or unsupported .softlab project. Choose a complete project file.")},Oh=r=>typeof r=="string"&&r.length<=512&&/^[^/\\:\0-\x1f]+\.glb$/i.test(r),Uh=[5,10,15,24,30,60],Nc=["auto","compressed","high","exact"],it=r=>typeof r=="boolean",nn=(r,e,t)=>Number.isFinite(r)&&r>=e&&r<=t,zh=(r,e)=>Number.isInteger(r)&&r>=0&&r<e,Dh=(r,e)=>typeof r=="string"&&(["rest","sway"].includes(r)||/^clip-(0|[1-9]\d*)$/.test(r)&&zh(+r.slice(5),e));function Gh(r){return(r.split(/[\\/]/).pop().replace(/\.(?:glb|softlab)$/i,"").replace(/[<>:"|?*\x00-\x1f]/g,"-").replace(/^\.+|[. ]+$/g,"").slice(0,150)||"Character")+".softlab"}function qi(r){Ae(r?.format===Fh),Ae(r.version===Bh,"Unsupported SoftLab project version. Use a compatible version of SoftLab.");let{setup:e,clips:t,view:n,bake:i}=r;Ae(e?.format===xa&&Oh(e.file)&&typeof e.id=="string"&&/^\d+-[a-f0-9]{1,8}$/.test(e.id)&&Number.isInteger(e.vertices)&&nn(e.vertices,1,1e6)&&!e.clipBindings),Ae(it(e.enabled)&&Array.isArray(t)&&t.length<=65535);let s=t.length;Ae(Dh(e.motion,s)&&[".25",".5","1","1.5"].includes(e.rate));let a=new Set(["sway"]);for(let[d,u]of t.entries())Ae(u&&u.index===d&&typeof u.name=="string"&&u.name.length<=4096&&nn(u.duration,0,Number.MAX_SAFE_INTEGER)&&typeof u.id=="string"&&/^source:\d+-[a-f0-9]{1,8}:\d+$/.test(u.id)&&!a.has(u.id)),a.add(u.id);for(let d of[e.blendTracks,e.bakeRecords,e.overrides,e.clothingOverrides])d!==void 0&&Ae(Array.isArray(d)&&d.every(u=>a.has(u?.id)));Ae(n&&["paint","erase","smooth","test"].includes(n.tool)&&[0,1,2].includes(n.mode)&&["auto","fast","full"].includes(n.quality)&&nn(n.time,0,Number.MAX_SAFE_INTEGER)&&it(n.solo)&&it(n.bones)&&it(n.grid)&&it(n.tuning)&&it(n.compare)&&nn(n.split,30,70)&&nn(n.zoom,.3,22)&&nn(n.yaw,-1e8,1e8)&&nn(n.pitch,-1.58,1.58)&&Array.isArray(n.camera)&&n.camera.length===3&&n.camera.every(d=>nn(d,-1e7,1e7))&&typeof n.part=="string"&&/^(mesh|bone):\d+$/.test(n.part),"Invalid project view settings.");let o=n.clothingView;o!==void 0&&Ae(e.surface&&o&&Number.isInteger(o.part)&&o.part>=0&&it(o.map)&&it(o.only)&&["before","after","points","pins"].includes(o.display),"Invalid clothing view."),Ae(i&&it(i.batchTab)&&(i.verifyClothing===void 0||it(i.verifyClothing)));let{single:c,batch:l}=i;c!==null&&Ae(c&&(Dh(c.motion,s)||c.motion==="nudge")&&it(c.loop)&&Uh.includes(c.fps)&&Nc.includes(c.compression)),Ae(l&&Uh.includes(l.fps)&&Nc.includes(l.quality)&&Array.isArray(l.rows)&&(l.rows.length===s||!l.rows.length));for(let d of l.rows)Ae(d&&it(d.checked)&&it(d.loop)&&(d.mode===""||Nc.includes(d.mode)));let h=l.combined;return h!==void 0&&Ae(h&&it(h.selected)&&Number.isInteger(h.cap)&&nn(h.cap,1,512)&&[1,2,5].includes(h.error),"Invalid combined export settings."),r}function Vh(r,e,t){let n=r.regions.save(),i=new Map([["sway","sway"]]),s=r.clips.map((d,u)=>{let p=r.projectIds?.[u]||"source:"+r.id+":"+u,f=Re(r,"clip-"+u)?.id;return f&&i.set(f,p),{index:u,id:p,name:d.name,duration:d.duration}});delete n.clipBindings,n.clothingOverrides&&(n.clothingOverrides=n.clothingOverrides.filter(d=>i.has(d.id)).map(d=>({...d,id:i.get(d.id)})));let a=r.blenderLink?.target?.fps;!n.frameRate&&Number.isFinite(a)&&a>=1&&a<=120&&(n.frameRate=a),n.overrides&&(n.overrides=n.overrides.filter(d=>i.has(d.id)).map(d=>({...d,id:i.get(d.id)}))),n.blendTracks&&(n.blendTracks=n.blendTracks.filter(d=>i.has(d.id)).map(d=>({...d,id:i.get(d.id)}))),n.bakeRecords&&(n.bakeRecords=n.bakeRecords.filter(d=>i.has(d.id)).map(d=>({...d,id:i.get(d.id),result:d.result.endsWith(".glb")?d.result:"previous-bake.glb"})));let{enabled:o,rate:c,...l}=e;n.file=Oh(r.fileName)?r.fileName:"Character.glb";let h={...n,motion:r.motion,rate:c,enabled:o};return qi({format:Fh,version:Bh,createdWith:_a.version,setup:h,clips:s,view:l,bake:t})}async function Hh(r,e,t){let n=new Blob([JSON.stringify(qi(e))],{type:"application/json"}),i=r instanceof Blob?r:new Blob([r],{type:"model/gltf-binary"});return Ae(n.size<=96*Xi&&i.size<=180*Xi,"The project exceeds the size limit. Save the setup separately."),Ga([["project.json",n],["source.glb",i]],void 0,t)}async function Wh(r){Ae(r&&r.size>=220&&r.size<=Jm,"Choose a complete .softlab project within the size limit.");let e=async(c,l)=>(Ae(c>=0&&l>=0&&c+l<=r.size),new Uint8Array(await r.slice(c,c+l).arrayBuffer())),t=0,n,i,s=[];for(let[c,l]of[["project.json",96*Xi],["source.glb",180*Xi]]){let h=t,d=await e(t,30+c.length),u=new DataView(d.buffer);Ae(u.getUint32(0,!0)===67324752&&u.getUint32(6,!0)===0&&u.getUint16(26,!0)===c.length&&!u.getUint16(28,!0)&&Lc.decode(d.subarray(30))===c);let p=u.getUint32(18,!0);Ae(p>0&&p<=l&&u.getUint32(22,!0)===p),t+=d.length;let f=await e(t,p);if(Ae(~za(-1,f)>>>0===u.getUint32(14,!0),"Project checksum failed. The file may be incomplete or damaged."),c==="project.json"){try{n=JSON.parse(Lc.decode(f))}catch{throw Error("The project settings are damaged.")}qi(n)}else i=f.buffer;s.push({name:c,start:h,header:d.subarray(4,30)}),t+=p}let a=t;for(let{name:c,start:l,header:h}of s){let d=await e(t,46+c.length),u=new DataView(d.buffer);Ae(u.getUint32(0,!0)===33639248&&h.every((p,f)=>d[6+f]===p)&&!u.getUint32(32,!0)&&!u.getUint16(36,!0)&&!u.getUint32(38,!0)&&u.getUint32(42,!0)===l&&Lc.decode(d.subarray(46))===c),t+=d.length}let o=new DataView((await e(t,22)).buffer);return Ae(o.getUint32(0,!0)===101010256&&!o.getUint32(4,!0)&&o.getUint16(8,!0)===2&&o.getUint16(10,!0)===2&&o.getUint32(12,!0)===t-a&&o.getUint32(16,!0)===a&&!o.getUint16(20,!0)&&t+22===r.size),{source:i,project:n}}function jh(r,e){qi(e);let{setup:t,clips:n,view:i}=e;Ae(r.id===t.id&&r.n===t.vertices&&n.length===r.clips.length&&n.every((c,l)=>c.name===r.clips[l].name&&c.duration===r.clips[l].duration),"The character and animation list do not match the saved project.");let[s,a]=i.part.split(":");Ae(zh(+a,s==="mesh"?r.parts.length:r.bones.length)),r.projectIds=n.map(c=>c.id);let o=new ji(r);if(o.load(t),i.clothingView){let c=i.clothingView.part,l=o.surfaceStats;Ae(l?.matched[c]&&l.roles[c]!=="detail","The selected fabric is missing.")}return r.changeMotion(t.motion),r.poseAt(i.time),r.e.ch_reset(),o}var Tt=r=>document.getElementById(r);function Xh(r,{archive:e,consent:t,download:n,saveFile:i}){let s=Tt("autoRecover"),a=Tt("recoveryState"),o=Tt("recoveryOffer"),c=Tt("backupNow"),l=[...o.querySelectorAll("button")],h,d,u,p,f=0,g=!1,b=0,m=w=>new Date(w).toLocaleString(void 0,{dateStyle:"short",timeStyle:"short"});function y(){o.hidden=!d;for(let w of l)w.disabled=g||!!u;Tt("recoveryDate").textContent=d?"Recovery copy \xB7 "+m(d.at):"",s.disabled=!h||g}function _(){++b,clearTimeout(p),s.checked=!1,c.hidden=!0,a.textContent=d?"Copy available in Open":"Off",y()}function x(){_(),a.textContent="Local copy unavailable",c.hidden=!1,r.rig&&r.notify("Recovery unavailable. Use Save project for a downloaded backup.")}async function v(w){let E=++f;h=w,g=!0,y();try{let T=await h("info");if(E!==f)return;d=T,_()}catch{E===f&&x()}finally{E===f&&(g=!1,y())}}function M(w=1800){s.checked&&(clearTimeout(p),a.textContent="Edits pending",p=setTimeout(S,w))}async function S(){if(!s.checked||!r.rig)return;if(u||r.view.drag||r.baking||r.busy)return M(800);let w=b,E=r.rig,T=d?.stamp||"";a.textContent="Saving\u2026",u=(async()=>{let R=await e();w!==b||E!==r.rig||(d=await h("save",T,R),w===b&&a.textContent==="Saving\u2026"&&(a.textContent="Saved "+m(d.at)),w!==b&&!s.checked&&(a.textContent="Copy available in Open"))})(),y();try{await u}catch{if(w===b){try{d=await h("info")}catch{}x()}}finally{u=null,y()}}s.onchange=()=>{if(!s.checked||!t()||d&&!window.confirm("Replace the existing local recovery copy with this project? Download the previous copy from Open to keep it."))return _();c.hidden=!0,M(0)},c.onclick=i;async function A(w){if(!d||g||u||w==="discard"&&!window.confirm("Discard the local recovery copy? Your open work and downloaded files will stay unchanged."))return;let E=s.checked;w!=="download"&&_(),g=!0,y();try{if(w==="discard")await h("discard",d.stamp),d=null,_(),r.status("Recovery copy discarded.");else{let T=await h("read",d.stamp);if(!T?.size)throw Error("No recovery copy available.");w==="download"?n(T,"SoftLab-recovery.softlab"):await r.load(Object.assign(T,{name:"SoftLab-recovery.softlab"}))?r.notify("Recovered a separate copy. Save project to keep it."):E&&(s.checked=!0,M())}}catch(T){try{d=await h("info")}catch{}r.status(T.message||"Recovery copy unavailable.",!0)}finally{g=!1,y()}}Tt("restoreRecovery").onclick=()=>A("restore"),Tt("downloadRecovery").onclick=()=>A("download"),Tt("discardRecovery").onclick=()=>A("discard"),Tt("characterApp").addEventListener("change",w=>{w.target!==s&&M()});for(let w of["pointerup","wheel"])Tt("rigStage").addEventListener(w,()=>M(),{passive:!0});for(let w of["floorGrid","boneOverlay","compareView","editWeights","editPhysics","rigPlay"])Tt(w).addEventListener("click",()=>M());return document.addEventListener("visibilitychange",()=>{document.hidden&&s.checked&&a.textContent==="Edits pending"&&M(0)}),y(),{connect:v,pause:_,edited:M,get available(){return!!d}}}var qe=r=>document.getElementById(r);function qh(r,e){let t=document.createElement("a");t.href=URL.createObjectURL(r),t.download=e,t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),6e4)}function Kh(r){let e=qe("saveProject"),t=qe("projectFile"),n=!1,i;function s(){let d=r.view;return Vh(r.rig,{enabled:qe("enableRig").checked,rate:qe("rigRate").value,tool:r.tool,mode:d.mode,time:r.playback.time,quality:d.quality,tuning:r.tuning,grid:qe("floorGrid").getAttribute("aria-pressed")==="true",part:qe("rigPart").value,solo:qe("soloPart").checked,bones:d.bones,yaw:d.yaw,pitch:d.pitch,zoom:d.zoom,camera:[...d.camera],...r.comparison.snapshot(),...r.regions.surface&&{clothingView:r.clothing.snapshot()}},r.projectBake.read())}function a(){return!r.rig.licensed||window.confirm("This project includes the licensed character and animation in "+r.rig.fileName+`. Keep the project private. Use Save setup to share settings without the model.

Continue with the full project?`)}let o;function c(){let d=s();return o??(o=new Blob([r.rig.source],{type:"model/gltf-binary"})),Hh(o,d)}async function l(){let d=r.rig;if(!d||n||r.busy||r.baking||!a())return;let u=i;n=e.disabled=!0,e.setAttribute("aria-busy","true");try{r.presets.finishBlend(),r.view.finish(),r.notify("Preparing "+u+"\u2026");let p=await c();qh(p,u),r.rig===d&&r.notify("Download requested for "+u+". Check your downloads.")}catch(p){r.notify("Could not save the project. "+p.message)}finally{n=e.disabled=!1,e.removeAttribute("aria-busy")}}e.onclick=l,qe("pickProject").onclick=()=>t.click(),qe("refreshGlb").onclick=()=>qe("animationFile").click(),qe("animationFile").onchange=d=>{let u=d.target.files[0];d.target.value="",u&&r.load(u,null,!0)},t.onchange=d=>{let u=d.target.files[0];d.target.value="",u&&r.load(u)};let h=Xh(r,{archive:c,consent:a,download:qh,saveFile:l});return{snapshot:s,save:l,recovery:h,edited:()=>h.edited(),activate(d,u,p){if(o=null,h.pause(),d.regions.projectChanged=()=>h.edited(),i=Gh(p||d.fileName),r.projectBake.restore(u?.bake),!u)return r.clothing.restore();let f=u.view,g=r.view;r.showSetup(u.setup),qe("rigPart").value=f.part,qe("soloPart").checked=f.solo,r.solo(),r.selectTool(f.tool),r.regionTab(f.tuning),qe("floorGrid").setAttribute("aria-pressed",String(f.grid)),g.grid=!g.blender||f.grid,r.display(f.mode),r.setPlaying(!1),g.quality=qe("rigQuality").value=f.quality,g.bones=f.bones,qe("boneOverlay").setAttribute("aria-pressed",String(f.bones)),g.yaw=f.yaw,g.pitch=f.pitch,g.zoom=f.zoom,g.camera=[...f.camera],r.time=f.time,r.playback.resume(),r.comparison.restore(f),r.clothing.restore(f.clothingView),g.dirty=!0}}}function Uc(r,e){if(!r)throw Error(e)}function Yh(r,e){let t=Array(e).fill(1/0),n=Array(e).fill(-1/0);for(let i=0;i<r.length;i++){let s=r[i],a=i%e;if(!Number.isFinite(s))throw Error("A non-finite value was found in the animation.");s<t[a]&&(t[a]=s),s>n[a]&&(n[a]=s)}return{min:t,max:n}}var sn=class{constructor(e){let t=new DataView(e),n=t.getUint32(12,!0);this.doc=JSON.parse(new TextDecoder().decode(new Uint8Array(e,20,n)));let i=this.doc;Uc(i.buffers?.length===1&&!i.buffers[0].uri&&n+28<=e.byteLength&&t.getUint32(24+n,!0)===5130562,"Baking needs a self-contained GLB with one embedded binary buffer. Export it without compression.");let s=t.getUint32(20+n,!0);Uc(s>=i.buffers[0].byteLength&&s+n+28===e.byteLength&&!(s%4),"The GLB has an invalid or unsupported binary chunk."),this.chunks=[new Uint8Array(e,28+n,s)],this.size=s,i.bufferViews??(i.bufferViews=[]),i.animations??(i.animations=[]),this.empty=new Map}view(e){let t=this.doc,n={buffer:0,byteOffset:this.size,byteLength:e.byteLength};this.chunks.push(e),this.size+=e.byteLength;let i=(4-this.size%4)%4;return i&&(this.chunks.push(new Uint8Array(i)),this.size+=i),Uc(this.size<=384*1024*1024,"This bake exceeds the export memory budget. Reduce the sample rate or region size."),t.bufferViews.push(n)-1}floats(e,t=1){let n=["","SCALAR","VEC2","VEC3","VEC4"][t],i=Yh(e,t);return this.doc.accessors.push({bufferView:this.view(e),componentType:5126,count:e.length/t,type:n,...i})-1}vectorWriter(e,t){let n=e.length<t,i=n&&e.length?{bufferView:this.view(e),componentType:e.BYTES_PER_ELEMENT===2?5123:5125}:null;return s=>{if(!e.length&&this.empty.has(t))return this.empty.get(t);let{min:a,max:o}=Yh(s,3),c={componentType:5126,count:t,type:"VEC3",min:a,max:o};if(!n)c.bufferView=this.view(s);else{for(let h=0;h<3;h++)a[h]=Math.min(a[h],0),o[h]=Math.max(o[h],0);i&&(c.sparse={count:e.length,indices:i,values:{bufferView:this.view(s)}})}let l=this.doc.accessors.push(c)-1;return e.length||this.empty.set(t,l),l}}finish(){this.doc.buffers[0].byteLength=this.size;let e=new TextEncoder().encode(JSON.stringify(this.doc)),t=new Uint8Array((4-e.length%4)%4).fill(32),n=e.length+t.length,i=new Uint32Array([1179937895,2,28+n+this.size,n,1313821514]),s=new Uint32Array([this.size,5130562]);return new Blob([i,e,t,s,...this.chunks],{type:"model/gltf-binary"})}};function Jh(r,e,t,n){t.fill(0);for(let i=0;i<e.length;i+=3){let s=e[i],a=e[i+1],o=e[i+2],c=r[a]-r[s],l=r[a+1]-r[s+1],h=r[a+2]-r[s+2],d=r[o]-r[s],u=r[o+1]-r[s+1],p=r[o+2]-r[s+2],f=l*p-h*u,g=h*d-c*p,b=c*u-l*d;for(let m=i;m<i+3;m++){let y=e[m];t[y]+=f,t[y+1]+=g,t[y+2]+=b}}for(let i=0;i<t.length;i+=3){let s=Math.sqrt(t[i]*t[i]+t[i+1]*t[i+1]+t[i+2]*t[i+2]);n&&(n[i/3]=s>1e-18?1/s:0),s>0&&(t[i]/=s,t[i+1]/=s,t[i+2]/=s)}}function Qm(r,e,t,n,i,s){n.fill(0);for(let a=0;a<e.length;a+=3){let o=e[a],c=e[a+1],l=e[a+2],h=r[c]-r[o],d=r[c+1]-r[o+1],u=r[c+2]-r[o+2],p=r[l]-r[o],f=r[l+1]-r[o+1],g=r[l+2]-r[o+2],b=t[c]-t[o],m=t[c+1]-t[o+1],y=t[c+2]-t[o+2],_=t[l]-t[o],x=t[l+1]-t[o+1],v=t[l+2]-t[o+2],M=m*g-y*f+d*v-u*x,S=y*p-b*g+u*_-h*v,A=b*f-m*p+h*x-d*_;for(let w=a;w<a+3;w++){let E=e[w];n[E]+=M,n[E+1]+=S,n[E+2]+=A}}for(let a=0;a<n.length;a+=3){let o=n[a]*i[a]+n[a+1]*i[a+1]+n[a+2]*i[a+2];for(let c=a;c<a+3;c++)n[c]=(n[c]-i[c]*o)*s[a/3]}}function Qh(r,e,t,n,i=!1,s){let{begin:a,v:o,first:c,faces:l,attr:h}=t,d=o>65535?Uint32Array:Uint16Array,u=[],p=new Uint8Array(o);for(let A=0;A<o;A++)(s||e.strength)[a+A]>.001&&(p[A]=1,u.push(A));let f=r.vectorWriter(new d(u),o),g=n.targets??(n.targets=[]),b,m,y,_,x,v,M,S;if(h.normal&&u.length){y=new Uint32Array(l*3);for(let A=0;A<y.length;A+=3){let w=3*c+A,E=e.indices[w]-a,T=e.indices[w+1]-a,R=e.indices[w+2]-a;y[A]=3*E,y[A+1]=3*T,y[A+2]=3*R,(p[E]===1||p[T]===1||p[R]===1)&&(p[E]||(p[E]=2),p[T]||(p[T]=2),p[R]||(p[R]=2))}v=[];for(let A=0;A<o;A++)p[A]&&v.push(A);M=r.vectorWriter(new d(v),o),b=new Float32Array(3*o);for(let A=0;A<o;A++)b[A*3]=h.position.getX(A),b[A*3+1]=h.position.getY(A),b[A*3+2]=h.position.getZ(A);m=b.slice(),_=new Float32Array(3*o),x=new Float32Array(3*o),i&&(S=new Float32Array(o),b.fill(0)),Jh(m,y,_,S)}return A=>{let w=new Float32Array(u.length*3);for(let T=0;T<u.length;T++){let R=u[T]*3,N=3*a+R;for(let C=0;C<3;C++)w[T*3+C]=A[N+C],b&&(b[R+C]=i?A[N+C]:m[R+C]+A[N+C])}let E={POSITION:f(w)};if(b){i?Qm(m,y,b,x,_,S):Jh(b,y,x);let T=new Float32Array(v.length*3);for(let R=0;R<v.length;R++){let N=v[R],C=3*N;if(i){T[R*3]=x[C],T[R*3+1]=x[C+1],T[R*3+2]=x[C+2];continue}let U=h.normal.getX(N),F=h.normal.getY(N),B=h.normal.getZ(N),D=U+(x[C]-_[C]),V=F+(x[C+1]-_[C+1]),P=B+(x[C+2]-_[C+2]),G=1/(Math.sqrt(D*D+V*V+P*P)||1);T[R*3]=D*G-U,T[R*3+1]=V*G-F,T[R*3+2]=P*G-B}E.NORMAL=M(T)}g.push(E)}}function qs(r,e){if(r===e)return!0;if(!r||!e||typeof r!="object"||typeof e!="object"||Array.isArray(r)!==Array.isArray(e))return!1;if(r instanceof Uint8Array||e instanceof Uint8Array){if(!(r instanceof Uint8Array&&e instanceof Uint8Array)||r.length!==e.length)return!1;for(let n=0;n<r.length;++n)if(r[n]!==e[n])return!1;return!0}let t=Object.keys(r);return t.length===Object.keys(e).length&&t.every(n=>Object.prototype.hasOwnProperty.call(e,n)&&qs(r[n],e[n]))}function Zh(r){let e=new sn(r),{animations:t,accessors:n,buffers:i,bufferViews:s,...a}=e.doc,o=()=>{throw Error("Cannot verify this GLB layout. Use the original project or open the file separately.")};a.extensionsUsed?.some(h=>!/^KHR_(materials_|texture_transform$|mesh_quantization$|lights_punctual$)/.test(h))&&o();function c(h){let d=s[h];(!d||d.buffer!==0||d.extensions)&&o();let{byteOffset:u=0,byteLength:p,...f}=d;return(![u,p].every(Number.isSafeInteger)||u<0||p<=0||u+p>e.chunks[0].length)&&o(),[f,e.chunks[0].subarray(u,u+p)]}function l(h){let d=n[h];(!d||d.extensions)&&o();let{bufferView:u,sparse:p,...f}=d,g=b=>({...b,bufferView:c(b.bufferView)});return[f,u===void 0?null:c(u),p&&[p.count,g(p.indices),g(p.values)]]}for(let h of a.meshes)for(let d of h.primitives){d.extensions&&o(),d.indices!==void 0&&(d.indices=l(d.indices));for(let u of[d.attributes,...d.targets||[]])for(let p of Object.keys(u))u[p]=l(u[p])}for(let h of a.skins||[])h.inverseBindMatrices!==void 0&&(h.inverseBindMatrices=l(h.inverseBindMatrices));for(let h of a.images||[])h.bufferView!==void 0&&(h.bufferView=c(h.bufferView));for(let h of t)for(let d of h.samplers)d.input=l(d.input),d.output=l(d.output);return{doc:a,animations:t}}function $h(r,e,t){if(qs(new Uint8Array(r.source),new Uint8Array(e.source)))return{same:!0};let i=Zh(r.source),s=Zh(e.source);if(r.n!==e.n||!qs(i.doc,s.doc)||!qs(r.parts.map(y=>[y.nodeIndex,y.primitiveIndex,y.v]),e.parts.map(y=>[y.nodeIndex,y.primitiveIndex,y.v])))throw Error("The mesh, vertex order, skin, rig or other model data changed. Only animation updates can reuse this paint.");if(i.animations.length!==r.clips.length||s.animations.length!==e.clips.length)throw Error("Cannot verify animation order.");let a=new Set,o=new Map([["sway","sway"]]),c=[],l=[],h=i.animations.map((y,_)=>{let x=s.animations.flatMap((A,w)=>A.name===y.name?[w]:[]),v=y.name&&x.length===1&&i.animations.filter(A=>A.name===y.name).length===1,M=v?x[0]:_,S=qs(y,s.animations[M]);if(a.has(M)||!S&&!v)throw Error("An existing clip is missing, renamed or ambiguous. Preserve all clip names or open this GLB separately.");return S||c.push(y.name),a.add(M),o.set(t.clips[_].id,"source:"+e.id+":"+M),M}),d=e.clips.map(({name:y,duration:_},x)=>(a.has(x)||l.push(y||"Clip "+(x+1)),{name:y,duration:_,index:x,id:"source:"+e.id+":"+x})),u=y=>y.startsWith("clip-")?"clip-"+h[+y.slice(5)]:y,p={...t.setup,id:e.id,file:e.fileName,motion:u(t.setup.motion)};for(let y of["blendTracks","bakeRecords","overrides","clothingOverrides"])p[y]&&(p[y]=p[y].map(_=>({..._,id:o.get(_.id)})));let{single:f,batch:g}=t.bake,b=g.rows.length?d.map(()=>({checked:!0,mode:"",loop:!0})):[];g.rows.forEach((y,_)=>{b[h[_]]={...y}});let m={...t.bake,batch:{...g,rows:b},single:f&&{...f,motion:u(f.motion)}};return{same:!1,changed:c,added:l,project:qi({...t,clips:d,setup:p,bake:m})}}function ed(r,e){let{changed:t,added:n,project:i}=r,s=a=>a.slice(0,4).map(o=>o.slice(0,60)).join(", ")+(a.length>4?" \u2026":"");return window.confirm(["Update animations from "+i.setup.file+"?","Mesh, vertex order and rig match. Keep all "+i.setup.regions.length+" regions and their blend keys.",n.length&&"New clips ("+n.length+") \xB7 "+s(n),t.length&&"Revised clips ("+t.length+") \xB7 "+s(t),t.length&&"Keys stay at their saved times. Review the keys if clip lengths changed.","This clears in-memory bakes. Save a new project to keep the update.",e&&"The updated character will be separate from Blender. Bakes will download as GLBs."].filter(Boolean).join(`

`))}var Qe=r=>Number.isFinite(r)&&r>=0?Math.round(r*10)/10:0,Ma=class{constructor(){this.samples=new Float64Array(300),this.reset()}reset(){this.last=null,this.total=0}draw(e,t,n,i){(t!==this.panes||n!==this.w||i!==this.h)&&(this.reset(),this.panes=t,this.w=n,this.h=i),this.last!==null&&e>this.last&&(this.samples[this.total++%this.samples.length]=e-this.last),this.last=e}summary(){let e=Math.min(this.total,this.samples.length);if(!e)return null;let t=this.samples.slice(0,e).sort();return{median:(t[e-1>>1]+t[e>>1])/2,p95:t[Math.ceil(e*.95)-1],samples:e,width:this.w,height:this.h}}};function Zm(r){let{rig:e,view:t,timing:n,lastError:i}=r;return["SoftLab "+_a.version,(t.gpu?"WebGL 2":"Software")+" \xB7 "+(r.comparison.active?2:1)+" viewport(s)",Qe(e.n)+" vertices \xB7 "+Qe(e.f)+" triangles",Qe(r.regions.items.length)+" regions \xB7 "+Qe(r.regions.simulated)+" active vertices",...r.regions.surfaceStats?["Clothing \xB7 "+Qe(r.regions.surfaceStats.fitted)+" fitted \xB7 "+Qe(r.regions.surfaceStats.loose)+" loose \xB7 "+(r.regions.surface.contact?.mode||"off")]:[],n?Qe(n.fps)+" fps \xB7 "+Qe(n.panes)+" viewport(s) at last measurement":"Play for one second to measure timing",n?"CPU per frame \xB7 "+Qe(n.sim)+" ms simulation \xB7 "+Qe(n.draw)+" ms drawing and submission":"",n?.window?"Frame intervals \xB7 "+Qe(n.window.median)+" ms median \xB7 "+Qe(n.window.p95)+" ms p95 \xB7 "+Qe(n.window.samples)+" samples \xB7 "+Qe(n.window.width)+" \xD7 "+Qe(n.window.height)+" canvas":"","Last error \xB7 "+(["LOAD","PREVIEW","BAKE","SEND","SETUP","GRAPHICS"].includes(i)?i:"none")].filter(Boolean).join(`
`)}function td(r){let e=s=>document.getElementById(s),t=e("support"),n=e("supportText"),i=e("copyResult");t.ontoggle=()=>{i.textContent="",t.open&&r.rig&&(n.value=Zm(r))},e("rigHelp").addEventListener("close",()=>{t.open=!1}),e("copyReport").onclick=async()=>{try{await navigator.clipboard.writeText(n.value),i.textContent="Copied"}catch{n.focus(),n.select(),i.textContent="Selected \xB7 Press Ctrl+C or \u2318C"}}}var Ks="softlab-physics-presets-v1",nd="softlab.physics-presets.v1",id=256,sd=512*1024,Ki={name:"SoftLab default",settings:Dt(ei)};function mt(r,e,t,n,i,s){return{name:r,settings:{rigStiffness:e,rigDamping:t,rigCohesion:n,rigGravity:i,rigTravel:s}}}var ni=[mt("Cheeks",68,52,76,.05,.5),mt("Shoulders",74,59,82,.1,1),mt("Upper arms",39,34,58,.3,2.5),mt("Pectorals",57,45,74,.2,2),mt("Chest \xB7 gentle",37,36,67,.35,3),mt("Chest \xB7 soft",19,23,54,.55,5.5),mt("Abdomen",21,30,46,.5,4.5),mt("Waist",36,38,61,.3,3),mt("Glutes",30,27,68,.4,4),mt("Thighs",43,32,64,.3,3),mt("Calves",62,44,75,.15,1.5)];function ti(r,...e){return{...mt("Promo \xB7 "+r,...e),body:r}}var Sn=[ti("Upper arms",14,15,51,.2,3.5),ti("Pectorals",19,17,62,.2,2.5),ti("Chest \xB7 soft",12,13,62,.25,2.5),ti("Abdomen",16,17,51,.25,3),ti("Glutes",14,16,54,.3,3),ti("Thighs",12,14,47,.3,4),ti("Calves",22,21,55,.15,2.5)],rd=[Ki,...ni],ad=[...rd,...Sn],Sa=r=>ni.includes(r)?r.name:r.body,st=(r,e)=>Le.every(t=>r[t]===e[t]),Ft=(r,e)=>r.find(t=>t.name.toLowerCase()===e.toLowerCase());function Dc(r){let e=typeof r=="string"?r.trim():"";if(!e||e.length>48||/[\x00-\x1f\x7f\ud800-\udfff]/u.test(e))throw Error("Enter a preset name with 1 to 48 characters.");if(Ft(rd,e)||e.toLowerCase()==="custom settings")throw Error("That name belongs to SoftLab. Choose another name.");return e}function wa(r){if(!Array.isArray(r))throw Error("Expected a list of physics presets.");if(r.length>id)throw Error("My presets can hold up to "+id+" entries.");let e=new Set;return r.map(t=>{let n=Dc(t?.name);if(e.has(n.toLowerCase()))throw Error("Two presets have the same name.");e.add(n.toLowerCase());let i=Dt(t.settings);if(Object.keys(t).length!==2||Object.keys(t.settings).length!==Le.length)throw Error("Presets can only contain a name and the five physics settings.");return{name:n,settings:i}})}var Fc=r=>({format:Ks,presets:wa(r)});function od(r,e){if(e?.format!==Ks||Object.keys(e).length!==2)throw Error("Choose a SoftLab preset export. Use Load setup for character weights.");let t=[...r],n=0;for(let i of wa(e.presets)){let s=i.name,a=Ft(t,s),o=2;for(;a&&!st(a.settings,i.settings);){let c=" ("+o+++")",l=s.slice(0,48-c.length).replace(/[\ud800-\udbff]$/,"").trimEnd();i.name=l+c,a=Ft(t,i.name)}a||(i.name!==s&&++n,t.push(i))}return{items:wa(t),added:t.length-r.length,renamed:n}}var Ys=class{constructor({storage:e=null,link:t=null}={}){this.storage=e,this.link=t,this.items=[],this.revision=0}get temporary(){return!this.storage&&!this.link}readBrowser(){let e=this.storage.getItem(nd);if(e===null)return{format:Ks,revision:0,presets:[]};try{return JSON.parse(e)}catch{throw Error("Cannot read the saved preset library. Existing data is protected.")}}async load(){if(this.temporary)return;let e=this.link?await this.link.presets():this.readBrowser();if(e?.format!==Ks||!Number.isSafeInteger(e.revision)||e.revision<0)throw Error("Cannot read this preset library. Existing data is protected.");this.items=wa(e.presets),this.revision=e.revision}async commit(e){let t={...Fc(e),revision:this.revision+1};if(this.link){if((await this.link.savePresets(t)).revision!==t.revision)throw Error("Could not confirm the preset save.")}else if(this.storage){let n=this.readBrowser();if(n?.format!==Ks||n.revision!==this.revision)throw Error("Presets changed in another tab. Check My presets and try again.");try{this.storage.setItem(nd,JSON.stringify(t))}catch{throw Error("Browser storage is unavailable. Export your library before changing browsers.")}}this.items=t.presets,this.revision=t.revision}};var En=new Map([["Cheeks","cheek"],["Shoulders","shoulder"],["Upper arms","arm"],["Pectorals","pec"],["Chest \xB7 gentle","chest"],["Chest \xB7 soft","chest"],["Abdomen","abdomen"],["Waist","waist"],["Glutes","glute"],["Thighs","thigh"],["Calves","calf"]]),zc=(r,e)=>String(r.userData?.name||r.name||"Bone "+(e+1)),$m=[["cheek",/^(?:cheek(?:bone|puff|lower|upper|inner|outer)?|(?:lower|upper)cheek)s?$/],["deltoid",/^deltoids?$/],["arm",/^(?:(?:upper|up)?arm|shldr|humerus|biceps?|triceps?)$/],["shoulder",/^(?:shoulder|clavicle|collar(?:bone)?|clav)$/],["pec",/^(?:pectoral(?:is)?|pec)s?$/],["breast",/^(?:breast|bust|boob|mune|oppai)s?$/],["abdomen",/^(?:abdominals?|abs|belly|stomach|tummy|abdomen)$/],["waist",/^(?:waist|flanks?|lovehandles?)$/],["glute",/^(?:glut(?:e|eus|eusmaximus)|butt(?:ock)?|buttcheek|rearcheek)s?$/],["thigh",/^(?:thigh|upleg|upperleg|femur|quadriceps?)$/],["calf",/^(?:shin|calf|lowerleg|leg|knee|tibia)$/],["hip",/^(?:hips?|pelvis)$/],["spine",/^(?:spine|spn|ribs?|ribcage|torso|lowerback|upperbody|abdomenlower|abdomenupper)$/],["thorax",/^(?:chest(?:lower|upper)?|upperchest|thorax)$/],["neck",/^neck$/],["head",/^head$/],["eye",/^eye$/]];function eg(r){let e=r.toLowerCase().split(/[:|/]/).pop().replace(/^(?:mixamorig\d*|bip(?:ed)?\d*|j[ _.-]*bip|cc[ _.-]*base|def|org|mch|valvebiped[_.-]*bip\d*|b|jnt|bone|j)[ _.-]+/,"").replace(/^mixamorig\d*/,"").replace(/(?:[._ -](?:jnt|bone|def))$/,"").replace(/[._ -]?\d+$/,""),t=0,n=e.match(/^(left|right|[lr](?=[._ -]))|(?:[._ -]([lr])|(left|right))$/);n&&(t=(n[1]||n[2]||n[3])[0]==="l"?1:-1,e=e.replace(n[0],"")),e=e.replace(/[._ -]/g,"").replace(/\d+/g,"");let i=e.replace(/(?:twist|roll|bend|deform|jiggle|soft|physics|spring|helper|joint)+$/,""),s=[[i,t]],a=o=>o==="l"?1:-1;!t&&/^[lr]/.test(i)&&s.push([i.slice(1),a(i[0])]),!t&&/[lr]$/.test(i)&&s.push([i.slice(0,-1),a(i.at(-1))]);for(let[o,c]of s){let l=$m.find(([,d])=>d.test(o));if(!l)continue;let h=l[0];return o==="chest"&&c&&(h="breast"),o==="leg"&&!c&&(h=""),{role:h,side:c,helper:e!==i}}return{role:"",side:t}}var Bc=new WeakMap;function cd(r,e){if(Bc.has(r))return Bc.get(r);let t=new Set;for(let i=4*r.begin,s=i+4*r.v;i<s;i++)e.weights[i]>0&&t.add(e.joints[i]-r.slot);let n=r.localBones.map((i,s)=>{let a=zc(e.bones[i],i);return{name:a,index:i,...eg(a),used:t.has(s)}});return Bc.set(r,n),n}var Oc=(r,e)=>r&&e&&r.clone().lerp(e,.5),rn=(r,e,t)=>{let n=Math.max(0,Math.min(1,(t-r)/(e-r)));return n*n*(3-2*n)},An=(r,e,t,n,i)=>rn(r,e,i)*rn(n,t,i);function tg(r,e){let t=(_,x=0)=>{let v=e.findIndex(M=>M.role===_&&M.side===x&&!M.helper);return v<0?null:new L().setFromMatrixPosition(r.boneInverses[v].clone().invert())},n=[t("thigh",1),t("thigh",-1)],i=[t("arm",1),t("arm",-1)],s=Oc(...n)||t("hip");if(!s)return;let a=Oc(...i),o=t("head"),c=Oc(t("eye",1),t("eye",-1)),l=t("neck")||a?.clone().lerp(s,-.1)||o?.clone().lerp(s,.18);if(!l)return;let h=l.clone().sub(s),d=h.length();if(!(d>1e-8))return;h.normalize();let[u,p]=a?i:n;if(!u||!p)return;let f=u.clone().sub(p),g=new L().crossVectors(f,h);if(g.length()<.07*d)return;g.normalize();let b=new L().crossVectors(h,g),m=1/d,y=_=>_.clone().sub(s).dot(h)*m;return{origin:s,up:h,front:g,lateral:b,scale:m,head:o,eyeY:c&&y(c),armY:a&&y(a),armX:a&&f.dot(b)*m*.5}}var ng={chest:["thorax","spine"],pec:["thorax","spine"],waist:["spine","hip","abdomen"],abdomen:["waist","hip","spine","thorax"],glute:["hip","thigh","spine","waist"],cheek:["head"],shoulder:["arm","thorax","spine"]},ig={chest:["breast","pec"],pec:["pec","breast"],shoulder:["deltoid","shoulder"]};function sg(r,e,t){t.sub(e.origin).multiplyScalar(e.scale);let n=Math.abs(t.dot(e.lateral)),i=t.dot(e.up),s=t.dot(e.front);switch(r){case"chest":case"pec":{let a=r==="pec";return An(a?.52:.46,.62,.74,a?.94:.87,i)*An(.004,.063,.21,.32,n)*rn(.035,a?.145:.185,s)}case"abdomen":return An(.015,.19,.38,.59,i)*rn(.255,.125,n)*rn(.03,.18,s);case"waist":return An(.07,.21,.35,.49,i)*rn(.36,.235,n);case"glute":return An(-.23,-.11,.035,.2,i)*An(.005,.075,.21,.36,n)*rn(-.01,-.145,s);case"shoulder":return!e.armY||!e.armX?0:rn(.22,.075,Math.hypot(n-e.armX,i-e.armY,s));case"cheek":return!e.head||!e.eyeY?0:An(.036,.069,.104,.145,n)*An(.012,.045,.075,.127,e.eyeY-i)*rn(.045,.13,s);default:return 0}}function rg(r,e,t){let n=r.parts.filter((a,o)=>a.skin&&(r.soloIndex<0||r.soloIndex===o));if(r.soloIndex>=0||t==="all")return n;if(t.startsWith("mesh:"))return n.filter(a=>a===r.parts[Number(t.slice(5))]);let i=n.filter(a=>!/hair|lashes|eyebrow|brows|teeth|tongue|eyeball|(?:^|[_. -])eyes?(?:$|[_. 0-9-])|beard|wig\b|helmet|visor|weapon|sword|antenna/i.test(a.name)),s=i.filter(a=>/body|skin|figure|genesis|base.?mesh|facemesh/i.test(a.label)||e==="cheek"&&/face|head/i.test(a.name));return s.length?s:i}function Js(r,e,t="body"){let n=rg(r,e,t),i=e.startsWith("bone:")?Number(e.slice(5)):null,s=new Set;for(let f of n)for(let g of cd(f,r))g.used&&s.add(g.role);let a=(ig[e]||[e]).find(f=>s.has(f)),o=i===null&&!a,c=o?ng[e]:[a];if(!n.length||o&&!c)return null;let l=new Float32Array(r.n),h=new Set,d=new Set,u=new L,p=0;for(let f of n){let g=cd(f,r),b=g.map(v=>v.used&&(i!==null?v.index===i:c.includes(v.role)));if(!b.some(Boolean))continue;let m=o&&tg(f.skin,g);if(o&&!m)continue;let y=o&&(f.neutral||r.input.subarray(3*f.begin,3*(f.begin+f.v))),_=v=>u.fromArray(y,v*3).applyMatrix4(f.mesh.bindMatrix),x=v=>{let M=0;for(let S=v*4;S<v*4+4;S++)b[r.joints[S]-f.slot]&&(M+=r.weights[S]);return Math.min(1,M)};if(o&&e==="cheek"&&m.head&&!m.eyeY){let v=-1/0;for(let M=0;M<f.v;++M)x(M+f.begin)>.5&&(v=Math.max(v,_(M).sub(m.origin).dot(m.up)*m.scale));if(v<1.23||v>1.95)continue;m.eyeY=v-.205}for(let v=0;v<f.v;v++){let M=f.begin+v,S=x(M);if(S&&(o&&(S*=sg(e,m,_(v))),S>0&&(l[M]=S,!(S<=.001)))){p++,d.add(f.label);for(let A=M*4;A<M*4+4;A++){let w=r.joints[A]-f.slot;b[w]&&r.weights[A]>0&&h.add(g[w].name)}}}}return p?{values:l,count:p,estimated:o,bones:[...h],meshes:[...d]}:null}var Yi=Sn.map(r=>({id:En.get(r.body),regular:ni.find(e=>e.name===r.body),exaggerated:r}));function Gc(r,e){if(!Number.isInteger(e)||e<0||e>100)throw Error("Invalid preset blend.");return ld(r,e)}function ld(r,e){let t=r.regular.settings,n=r.exaggerated.settings,i={};for(let s of Le)i[s]=(Math.round(t[s]*100)*(100-e)+Math.round(n[s]*100)*e)/1e4;return i}function Qs(r,e){if(!r)return null;let t=r.regular.settings.rigStiffness,n=r.exaggerated.settings.rigStiffness,i=Math.round((e.rigStiffness-t)*100/(n-t));return i>=0&&i<=100&&st(e,Gc(r,i))?i||0:null}function Ge(r){let e=r.switchAs??r.promoTarget;if(e)return Yi.find(i=>i.id===e);let t=Yi.find(i=>Qs(i,r.parameters)!==null);if(t||ni.some(i=>st(r.parameters,i.settings)))return t;let n=r.name.toLowerCase();return Yi.find(i=>i.regular.name.toLowerCase()===n||i.exaggerated.name.toLowerCase()===n)}function Zs(r){let e=[],t=[];for(let s of r){let a=Ge(s);a?e.push({layer:s,pair:a}):t.push(s)}let n=e.length?Qs(e[0].pair,e[0].layer.parameters):null;return n!==null&&e.some(({layer:s,pair:a})=>Qs(a,s.parameters)!==n)&&(n=null),{linked:e,skipped:t,mode:n===0?"regular":n===100?"exaggerated":null,percent:n}}function ht(r,e){if((r.animated?.percent??null)!==e){if(e===null)r.animated=null;else{let t=new Map;r.animated={percent:e,settings(n){let i=Ge(n);return i?(t.has(i)||t.set(i,ld(i,e)),t.get(i)):n.parameters}}}r.retune(!0)}}var er=(r,e)=>Math.max(0,Math.min(Math.round(r),e.ticks)),Ji=(r,e)=>{let t=r%e.duration;return t>=e.duration*(1-2e-10)?e.ticks:er(t*120,e)},Rt=(r,e)=>r===e.ticks?e.duration*(1-1e-10):r/120,$s=9,ag=1024**2,Vc=new WeakMap,og=0;function cg(r){return Vc.has(r)||Vc.set(r,++og),Vc.get(r)}function lg(r){return JSON.stringify(r.items.filter(e=>e.enabled&&e.count).map(e=>[cg(e),e.paintRevision,e.count,Ge(e)?.id,...Le.map(t=>e.parameters[t])]))}var Aa=class{constructor(e,t=64){this.rig=e;let n=e.e;this.capacity=n.ch_cache_capacity(),this.page=new Float32Array(n.memory.buffer,n.ch_cache_buffer(),$s*this.capacity),this.grid=new Map,this.nearby=new Map,this.setLimit(t),this.refresh()}setLimit(e){if(!Number.isFinite(e)||e<0||e>256)throw Error("Invalid physics cache limit.");this.limit=Math.floor(e*ag),this.clear()}get bytes(){return(this.grid.size+this.nearby.size)*this.frameBytes}clear(){this.grid.clear(),this.nearby.clear(),this.cursor=-1,this.through=0,this.count=this.rig.e.ch_cache_count(),this.frameBytes=$s*4*this.count;let e=this.spec?.ticks||0,t=this.frameBytes?Math.min(8192,Math.floor(this.limit/this.frameBytes)):0,n=t>=e?e:Math.max(1,Math.ceil(t*.7));this.stride=t?Math.ceil((e+1)/(n+1)):1/0,this.localSlots=t?Math.min(256,t-Math.floor(e/this.stride)):0,this.lowMemory=!1}detach(){this.cursor=-1}refresh(){let e=this.rig,t=e.regions,n=this.clothRevision!==t.clothRevision;(this.motionRevision!==e.motionRevision||n)&&(this.motionRevision=e.motionRevision,this.clothRevision=t.clothRevision,this.detach());let i=this.motion!==e.motion||this.layers!==t;if(!i&&this.revision===t.editRevision&&this.link===e.blenderLink&&this.projectIds===e.projectIds)return!1;let s=Re(e),a=lg(t)+(t.surfaceStats?.loose?JSON.stringify(t.surface)+(t.pinKey||""):""),o=bt(e),c=i||a!==this.key||o!==this.curve||s?.id!==this.spec?.id;return this.motion=e.motion,this.layers=t,this.link=e.blenderLink,this.projectIds=e.projectIds,this.key=a,this.curve=o,this.revision=t.editRevision,this.spec=s,c&&this.clear(),c||n}transfer(e,t){let n=this.rig.e;for(let i=0;i<this.count;i+=this.capacity){let s=Math.min(this.count-i,this.capacity),a=i*$s,o=s*$s;if(t&&this.page.set(e.subarray(a,a+o)),n.ch_cache_page(i,+t)!==s)throw Error("The painted area changed during playback.");t||e.set(this.page.subarray(0,o),a)}}remember(e,t){if(this.through=Math.max(this.through,e),!this.count||!Number.isFinite(this.stride))return;let n=e%this.stride===0;if(!n&&(t-e>=this.localSlots||!this.localSlots))return;let i=n?this.grid:this.nearby;if(i.has(e))return;let s;if(!n&&i.size>=this.localSlots){let a=i.keys().next().value;s=i.get(a),i.delete(a)}try{s??(s=new Float32Array(this.count*$s))}catch(a){if(!(a instanceof RangeError))throw a;this.grid.clear(),this.nearby.clear(),this.stride=1/0,this.lowMemory=!0;return}this.transfer(s,!1),i.set(e,s)}anchor(e){let t=this.cursor<=e?this.cursor:-1;if(t===e)return t;if(Number.isFinite(this.stride)){let n=Math.floor(Math.min(this.through,e)/this.stride)*this.stride;if(n>t&&this.grid.has(n)&&(t=n),this.nearby.has(e))return e;if(e>t+1)for(let i of this.nearby.keys())i>t&&i<=e&&(t=i)}return Math.max(0,t)}pose(e,t){let n=this.curve?.enabled?yt(this.curve,e):null;ht(this.layers,n),this.rig.poseAt(Rt(e,this.spec),t)}move(e,t=1/0){if(this.refresh(),!this.spec||!Number.isFinite(e))throw Error("Choose a motion before scrubbing.");let n=er(e,this.spec),i=this.rig,s=i.e,a=t===1/0?1/0:performance.now()+t;if(!this.count)this.pose(n,!1),this.layers.surface?.contact&&this.layers.surface.contact.mode!=="off"?s.ch_cache_show():s.ch_follow(),this.cursor=n;else{let o=this.anchor(n);for(this.cursor!==o&&(this.pose(o,o<n),o?this.transfer(this.grid.get(o)||this.nearby.get(o),!0):s.ch_reset(),this.cursor=o);this.cursor<n;){let c=this.cursor+1;if(this.pose(c,c<n),s.ch_bake_step(),this.remember(c,n),this.cursor=c,c<n&&a!==1/0&&performance.now()>=a){s.ch_skin();break}}s.ch_cache_show()}return++i.shapeVersion,this.cursor}};var Ee=r=>document.getElementById(r);function hd(r){let e=Ee("keyTime"),t=Ee("keySeconds"),n=Ee("keyGraph"),i=Ee("keyMarkers"),s=Ee("useKeys"),a=Ee("keyMode"),o=Ee("addKey"),c,l,h,d,u=()=>Re(r.rig),p=()=>bt(r.rig),f=E=>r.playback.target??Ji(r.time,E),g=E=>d?.tracks===r.regions.blendTracks&&d.id===E.id;function b(E,T){if(E===c&&l===T.ticks)return;c=E,l=T.ticks,h=null,i.replaceChildren(),e.max=l,t.max=T.duration.toFixed(3),Ee("keyEnd").textContent="/ "+T.duration.toFixed(2)+" s",n.classList.toggle("muted",!E?.enabled);let R=E?.keys||[],N=R.length?"M0 "+(100-R[0][1]):"",C=0,U=100-(R[0]?.[1]??0);for(let[F,B]of R){let D=F/l*100,V=100-B;if(E.interpolation==="smooth"){let G=(D-C)/3;N+=" C"+(C+G)+" "+U+" "+(D-G)+" "+V+" "+D+" "+V}else E.interpolation==="hold"?N+=" H"+D+" V"+V:N+=" L"+D+" "+V;if(F>l)break;C=D,U=V;let P=document.createElement("button");P.type="button",P.tabIndex=-1,P.dataset.tick=F,P.title=Rt(F,T).toFixed(3)+" s \xB7 "+B+"%",P.setAttribute("aria-label",P.title),P.style.left=D+"%",P.style.top=V+"%",P.onclick=()=>v(F),i.append(P)}Ee("keyCurve").setAttribute("d",N?N+" H100":"")}function m(E=u(),T=p()){if(!E||Ee("blendKeys").hidden)return;let R=f(E),N=Rt(R,E).toFixed(3);e.value=R,e.setAttribute("aria-valuetext",N+" seconds"),document.activeElement!==t&&(t.value=N),n.style.setProperty("--play",R*100/E.ticks+"%");let C=T?.keys||[],U=li(C,R),F=C[U-1]?.[0]===R,B=F?i.children[U-1]:null;B!==h&&(h?.classList.remove("current"),B?.classList.add("current"),h=B),o.classList.toggle("onKey",F),Ee("keyAction").textContent=F?"Update key":"Add key",Ee("deleteKey").disabled=!F,Ee("prevKey").disabled=!U||U===1&&F,Ee("nextKey").disabled=!C[U]||C[U][0]>E.ticks}function y(E,T){let R=u(),N=p(),C=N?.keys.length||0,U=R&&g(R);Ee("blendKeys").hidden=!E&&!N&&!U,Ee("noKeyMotion").hidden=!!R,Ee("keyEditor").hidden=!R,R&&(b(N,R),s.checked=!!N?.enabled,s.disabled=!C,Ee("keyCount").textContent=C?"Use "+C+(C===1?" key":" keys"):"Use keys",a.value=N?.interpolation??"linear",Ee("keyOptions").hidden=!C,Ee("undoKey").disabled=!U,o.disabled=!E||T&&!N?.enabled,Ee("keyHelp").textContent=E?o.disabled?"Choose a common blend before adding a key.":N?.enabled?"Moving the slider pauses playback and sets a key.":C?"Keys off. Preview and bake use static settings.":"Add the first key to animate the blend.":"Link a region with Switch as to use these keys.",m(R,N))}function _(){let E=p();ht(r.regions,E?.enabled?yt(E,Ji(r.time,u())):null),r.showPhysics()}function x(){r.view.finish(),r.playing&&r.setPlaying(!1)}function v(E){r.playback.seek(E)}function M(E){x();let T=u(),R=r.regions,N=R.blendTracks,C=p();if(JSON.stringify(C)===JSON.stringify(E))return _();let U=N.filter(F=>F.id!==T.id);E&&U.push(E);try{ln(U)}catch{return r.notify("Could not store the key. Check the clip name and the number of keys."),_()}d={before:N,tracks:U,id:T.id},R.blendTracks=U,S()}function S(){r.regions.lastBatch=null,_(),r.regions.notifyChange()}function A(E){let T=u();if(!T)return;let R=p()||{id:T.id,interpolation:"linear",keys:[]},N=E??r.regions.animated?.percent??Zs(r.regions.items).percent;N!==null&&M(ul(R,f(T),Math.round(N)))}o.onclick=()=>A(),s.onchange=()=>M({...p(),enabled:s.checked}),a.onchange=()=>M({...p(),interpolation:a.value}),Ee("clearKeys").onclick=()=>M(void 0),Ee("undoKey").onclick=()=>{g(u())&&(x(),r.regions.blendTracks=d.before,d=null,S())},Ee("deleteKey").onclick=()=>{let E=p(),T=f(u()),R=E.keys.filter(([N])=>N!==T);M(R.length?{...E,keys:R}:void 0)};for(let[E,T]of[["prevKey",-1],["nextKey",1]])Ee(E).onclick=()=>{let R=p().keys,N=f(u()),C=T<0?li(R,N-1)-1:li(R,N);R[C]&&v(R[C][0])};e.oninput=()=>v(+e.value),t.onfocus=x,t.onchange=()=>{v(t.valueAsNumber*120),t.value=Rt(f(u()),u()).toFixed(3)},t.onkeydown=E=>{E.key==="Enter"&&t.blur()};function w(E,T){let R=p();if(!R?.enabled)return!1;let N=u(),C=r.rig,U=Ji(r.time,N);for(let F=1;F<=E;F++)++U>N.ticks&&(U=1),!(F<E&&!T)&&(r.time=Rt(U,N),ht(r.regions,yt(R,U)),C.poseAt(r.time,F<E),T?F<E?C.e.ch_bake_step():C.e.ch_advance(1):C.e.ch_follow());return r.presets.reflectTime(),m(N,R),!0}return{render:y,position:m,sync:_,put:A,advance:w}}var hg=[24,25,30,48,50,60,100,120,23.976023976023978,29.97002997002997,59.94005994005994],Hc=new WeakMap;function dg(r){if(!r)return 0;if(Hc.has(r))return Hc.get(r);let e=0,t=0;for(let{times:n}of r.tracks){if(n.length<6||n.length<=t)continue;let i=n.length-1,s=i/(n[i]-n[0]),a=hg.reduce((o,c)=>Math.abs(s-o)<=Math.abs(s-c)?o:c);Math.abs(a-s)>.004||n.some((o,c)=>Math.abs(o-n[0]-c/a)>7e-4)||(e=a,t=n.length)}return Hc.set(r,e),e}function dd(r){let e=r.blenderLink?.target?.fps;if(e>=1&&e<=120&&Number.isFinite(e))return{fps:e,source:"Blender scene"};let t=/^clip-\d+$/.test(r.motion)?r.clips[+r.motion.slice(5)]:null,n=dg(t);return{fps:n||30,source:n?"Uniform animation samples":"Default"}}function ud(r,e){let{duration:t,ticks:n}=r,i=t*e,s=Math.min(n,Math.max(1,Math.ceil(i-Math.max(1e-4,i*1e-7))));Math.round((s-1)*120/e)>=n&&s--;let a=s+1;function o(h){let d=Math.max(1,Math.round(h));return d>=a?n:Math.min(n-1,Math.round((d-1)*120/e))}function c(h){return h>=n?a:Math.min(a-1,1+Math.round(h*e/120))}function l(h,d){let u=c(h),p=(o(u)-h)*d;return o(p>0?u:u+d)}return{end:a,tickOf:o,frameAt:c,step:l}}var ue=r=>document.getElementById(r),ug=1024**2;function fd(r){let e=ue("motionTimeline"),t=ue("motionScrub"),n=ue("previewTime"),i=ue("cacheMenu"),s=ue("cacheLimit"),a=ue("cacheState"),o=ue("reversePlay"),c=ue("frameNumber"),l=ue("previewFps"),h,d,u,p=null,f=1,g="",b=0,m=0,y,_,x=!0,v=()=>Ji(r.time,u),M=j=>Rt(j,u).toFixed(3),S=()=>p??v(),A=()=>ue("enableRig").checked&&!!d.count;function w(){if(!u)return;let j=dd(r.rig),$=r.regions.frameRate,Z=$||j.fps;h=ud(u,Z),l.value=+Z.toFixed(4),c.max=h.end,c.title="Frame 1 to "+h.end+" \xB7 Frame 1 starts at 0 s";let I=$?"Manual":j.source;l.title=I+" \xB7 Type a preview rate from 1 to 120 fps. Use Auto in the cache menu to reset.",ue("fpsSource").textContent=I,ue("autoFps").disabled=!$,T(!0)}function E(j){u&&F(h.step(S(),j))}function T(j=!1){if(!u)return;let $=S();($!==_||j)&&(_=$,t.value=$,t.setAttribute("aria-valuetext",M($)+" seconds"),(document.activeElement!==n||j)&&(n.value=M($)),(document.activeElement!==c||j)&&(c.value=h.frameAt($)),ue("prevFrame").disabled=$<=0,ue("nextFrame").disabled=$>=u.ticks);let Z=d.bytes&&A()?d.through/u.ticks:0,I=x?d.count?g==="test"?"Live test":g==="edit"?"Live edit":p!==null?"Seeking "+Math.floor(100*d.cursor/Math.max(1,p))+"%":d.limit?Number.isFinite(d.stride)?Z===1?"Cached":"Cache "+Math.floor(100*Z)+"%":"Replay":"Cache off":"No weights":"Physics off";(I!==y||j)&&(y=I,a.textContent=I,e.dataset.mode=p!==null?"seeking":Z===1?"ready":"normal"),t.style.setProperty("--cached",Z*100+"%"),e.setAttribute("aria-busy",String(p!==null)),o.setAttribute("aria-pressed",String(f<0&&r.playing)),o.title=f<0&&r.playing?"Pause reverse playback":"Play in reverse",(i.open||j)&&(ue("cacheMemory").textContent=(d.bytes/ug).toFixed(1)+" / "+s.value+" MiB",ue("cacheDetail").textContent=g?"Scrub to see the animation with your current settings.":A()?d.lowMemory?"Memory was low. Try a smaller limit or clear the cache.":Number.isFinite(d.stride)?d.stride>1?"SoftLab replays gaps between saved poses to fit the memory limit.":"Playback and scrubbing fill the cache automatically.":"No stored frames. Scrubbing replays from the start.":"Enable a painted region or bind loose fabric to cache motion.",ue("rangeReadout").textContent=M(b)+" \u2013 "+M(m)+" s",ue("rangeIn").disabled=$>=m,ue("rangeOut").disabled=$<=b,ue("fullRange").disabled=!b&&m===u.ticks,ue("clearCache").disabled=!d.bytes&&p===null&&!d.lowMemory)}function R(){t.style.setProperty("--in",100*b/u.ticks+"%"),t.style.setProperty("--out",100*m/u.ticks+"%"),e.classList.toggle("subrange",b>0||m<u.ticks),T(!0)}function N(j=!1){let $=u,Z=d.motion;d.refresh(),u=d.spec,d.detach(),x=ue("enableRig").checked,g="",p=null,f=1,i.open=!1,e.hidden=!u,ue("rigStage").classList.toggle("hasTimeline",!!u),u&&((j||Z!==d.motion||$?.id!==u.id)&&(b=0,m=u.ticks),t.max=u.ticks,n.max=M(u.ticks),ue("previewEnd").textContent="/ "+u.duration.toFixed(2)+" s",w(),R())}function C(){d=new Aa(r.rig,+s.value),N(!0)}function U(j,$=!1){let Z=r.rig;x=ue("enableRig").checked,j=er(j,u);let I=j;x?I=d.move(j,10):(d.detach(),ht(r.regions,d.curve?.enabled?yt(d.curve,j):null),Z.poseAt(Rt(j,u)),Z.e.ch_follow(),++Z.shapeVersion),p=I===j?null:j,r.time=Rt(I,u),r.view.dirty=!0,$?r.showPhysics():(r.regions.animated&&r.presets.reflectTime(),r.timeline.position()),T()}function F(j){if(!(!u||r.baking||!Number.isFinite(j))){if(r.presets.finishBlend(),r.view.finish(),r.setPlaying(!1),d.refresh(),u=d.spec,g="",r.acc=0,p!==null){p=er(j,u),r.timeline.position(),T();return}U(j,!0)}}function B(j){return u?(F(S()+j),!0):!1}function D(){u&&(d.detach(),f=1,p=null,g="test",T())}function V(j){if(!u||g==="test")return!1;let $=m-b,Z=v(),I=Z+f*j;if(Z<b||Z>m)g="",I=f>0?b:m;else if(g==="edit"){if(I<m)return!1;g="",I=b+(I-m)%$}return f>0&&I>m?I=A()&&Number.isFinite(d.stride)&&d.through<m&&Z<m?m:b+(I-m)%$:f<0&&I<b&&(I=m-(b-I)%$),U(Math.min(m,Math.max(b,I))),!0}function P(){if(!u||r.busy||ue("bakeDialog").open)return!1;let j=r.view.drag?.kind;if(["paint","erase","smooth","pin","unpin"].includes(j))return!1;let $=d.refresh();$&&(u=d.spec);let Z=x!==ue("enableRig").checked;return Z&&(x=ue("enableRig").checked),($||Z)&&(d.detach(),r.playing&&f>0&&p===null&&!Z?g="edit":(g="",p??(p=v())),T()),g==="edit"&&!r.playing&&(g="",p=v()),p===null?((g||!x)&&T(),!1):(U(p),!0)}function G(){u&&(d.refresh(),u=d.spec,d.detach(),g="",p??(p=v()),U(p,!0))}function W(j){j||(f=1),T()}function Q(){return p===null?!1:(p=null,r.setPlaying(!1),r.timeline.position(),T(!0),!0)}return t.oninput=()=>F(+t.value),c.onfocus=l.onfocus=()=>r.setPlaying(!1),c.onchange=()=>{Number.isFinite(c.valueAsNumber)&&F(h.tickOf(c.valueAsNumber)),T(!0)},c.onkeydown=l.onkeydown=j=>{j.key==="Enter"&&j.currentTarget.blur()},ue("nextFrame").onclick=()=>E(1),ue("prevFrame").onclick=()=>E(-1),l.onchange=()=>{let j=l.valueAsNumber;j>=1&&j<=120?r.regions.setFrameRate(j):r.notify("Enter a preview rate between 1 and 120 fps."),w()},ue("autoFps").onclick=()=>{r.regions.setFrameRate(0),w()},n.onfocus=()=>r.setPlaying(!1),n.onchange=()=>{F(n.valueAsNumber*120),T(!0)},n.onkeydown=j=>{j.key==="Enter"&&n.blur()},ue("stepBack").onclick=()=>B(-1),o.onclick=()=>{if(f<0&&r.playing)return r.setPlaying(!1);r.presets.finishBlend(),r.view.finish(),g&&F(S()),f=-1,r.setPlaying(!0),T()},i.ontoggle=()=>{i.open&&T(!0)},document.addEventListener("pointerdown",j=>{i.open&&!i.contains(j.target)&&(i.open=!1)}),s.onchange=()=>{d.setLimit(+s.value),T(!0)},ue("clearCache").onclick=()=>{r.setPlaying(!1),Q(),d.clear(),T(!0)},ue("rangeIn").onclick=()=>{b=S(),R()},ue("rangeOut").onclick=()=>{m=S(),R()},ue("fullRange").onclick=()=>{b=0,m=u.ticks,R()},{attach:C,restart:N,seek:F,step:B,stepFrame:E,refreshFrames:w,advance:V,interact:D,pump:P,playing:W,resume:G,cancel:Q,get target(){return p},get time(){return p!==null?Rt(p,u):r.time}}}var dt=r=>document.getElementById(r);function pd(r){let e=dt("clipSettings"),t=dt("clipOverride"),n=dt("copySource"),i=dt("copyOverride"),s=dt("resetOverride"),a=()=>dt("rigMotion").selectedOptions[0]?.textContent||"Animation";function o(){if(e.hidden)return;let h=r.regions,d=Ie(r.rig),p=(d?h.profiles.active?"Physics and region switches apply to this clip. Paint stays shared.":h.profiles.entries.has(d)?"Using character defaults. Turn on to restore your saved settings.":"Changes apply to all animations using character defaults.":"This action has no unique link. Send it separately or open its GLB.")+(bt(r.rig)?.enabled?" Turn off Use keys to edit linked sliders.":"");dt("overrideHint").textContent!==p&&(dt("overrideHint").textContent=p)}function c(){let h=r.rig,d=r.regions;if(e.hidden=!h.motion?.startsWith("clip-"),e.hidden)return;let u=Ie(h),p=!!d.profiles.forId(u);dt("clipLabel").textContent=dt("clipLabel").title=a(),dt("clipScope").textContent=p?"Override":"Character",e.classList.toggle("overridden",p),t.checked=p,t.disabled=!u;let f=n.value;n.replaceChildren(new Option("Copy settings from\u2026",""));for(let g of dt("rigMotion").options){let b=Ie(h,g.value);if(!b||b===u)continue;let m=d.profiles.forId(b)?" \xB7 Override":" \xB7 Character";n.add(new Option(g.textContent+m,g.value))}[...n.options].some(g=>g.value===f)&&(n.value=f),n.hidden=i.hidden=n.options.length===1,n.disabled=!u,i.disabled=!u||!n.value,s.disabled=!d.profiles.entries.has(u),dt("copyOptions").hidden=!u||n.hidden&&s.disabled,o()}function l(h){let d=r.rig,u=r.regions;if(!d||r.baking||r.busy)return;let p=u.profiles.entries.has(Ie(d));if((h==="reset"||h==="copy"&&p)&&!window.confirm((h==="reset"?"Discard the override for ":"Replace the saved settings for ")+a()+"? Paint and blend keys will stay unchanged."))return c();r.presets.finishBlend(),r.view.finish(),r.setPlaying(!1);try{u.override(h,n.value),r.presets.scopeChanged(),r.showRegion(),r.timeline.sync(),r.playback.resume(),r.updateHint(),h==="copy"&&r.notify("Physics copied to "+a()+". Paint and blend keys kept."),h==="reset"&&r.notify(a()+" now uses the character defaults.")}catch(f){r.notify(f.message)}c()}return n.onchange=()=>{i.disabled=!n.value},t.onchange=()=>l(t.checked?"on":"off"),s.onclick=()=>l("reset"),i.onclick=()=>l("copy"),{render:c,hint:o}}var be=r=>document.getElementById(r),md={points:[["Close","#ffcc54"],["Inside","#ff524e"],["At limit","#cc85ff"]],clearance:[["Inside","#ff593f"],["Close","#ffcb48"],["Clear","#44e49d"],["Far","#2793cb"]],pins:[["Pinned","#4784ff"],["Free","#3fefad"]]},Wc=r=>r[0].toUpperCase()+r.slice(1),gd=r=>"cloth"+Wc(r);function bd(r,e){let t=be("fabricPart"),n=be("partOverride"),i=be("partGap"),s=be("contactDisplay"),a=be("contactMap"),o=be("fabricOnly"),c=be("gapReadout"),l=null;function h(b,m,y){b.value=m,b.style.setProperty("--fill",100*(m-Number(b.min))/(Number(b.max)-Number(b.min))+"%"),be(b.id+"Value").value=m+y}function d(){return r.regions.surfaceStats.styles[+t.value]||{}}function u(b){r.busy||r.baking||!r.regions.surface||(r.regions.tuneFabric(+t.value,b),e())}for(let[b,[m,y,_]]of Object.entries(zs)){let x=document.createElement("label"),v=gd(b);x.className="slider",x.innerHTML='<span class="row"><span>'+m+'</span><output for="'+v+'" id="'+v+'Value"></output></span><input type="range" id="'+v+'" min="'+y+'" max="'+_+'" step="1" aria-label="'+m+'">',be("clothSliders").append(x),be(v).oninput=()=>u({...d(),[b]:be(v).valueAsNumber})}n.onchange=()=>{let b={...d()};n.checked?b.clearance=+be("contactGap").value:delete b.clearance,u(b)},i.oninput=()=>u({...d(),clearance:i.valueAsNumber}),be("clothReset").onclick=()=>{let b=r.regions.surfaceStats.roles[+t.value];u({...Os[b],clearance:d().clearance})};function p(){let b=r.regions.surfaceStats;if(!b)return;let m=r.regions.surface.contact,y=!!m&&m.mode!=="off";for(let x of s.options)x.disabled=x.value==="pins"?!r.rig.e.ch_ptr(51)&&!b.loose:!y||x.value!=="points"&&!r.rig.e.ch_ptr(50);s.selectedOptions[0]?.disabled&&(s.value=y?"points":"pins"),be("contactMapRow").hidden=!b.loose&&!y&&!r.pinTool&&!r.regions.pins||!r.rig.e.ch_ptr(43),be("mapSettings").hidden=be("contactLegend").hidden=!a.checked||be("contactMapRow").hidden,be("fabricOnlyRow").hidden=t.options.length<2;let _=md[s.value]||md.clearance;be("contactLegend").replaceChildren(..._.map(([x,v])=>{let M=document.createElement("span");return M.textContent=x,M.style.setProperty("--key",v),M})),r.view.dirty=!0}a.onchange=o.onchange=s.onchange=p,t.onchange=e;function f(b,m){l!==b&&(l=b,o.checked=!1,t.replaceChildren(...b.roles.flatMap((v,M)=>{if(!b.matched[M]||v==="detail")return[];let S=r.rig.parts[M];return[new Option((S.label||S.name)+" \xB7 "+Wc(v),String(M))]}))),be("surfaceEnabled").closest("label").hidden=be("surfaceStrength").closest("label").hidden=!b.fitted;let y=b.roles[+t.value],_=d(),x=Et(y);if(be("partClearance").hidden=m.mode==="off"||!r.rig.e.ch_ptr(44),n.checked=_.clearance!==void 0,be("partGapRow").hidden=!n.checked,h(i,_.clearance??m.clearance," mm"),be("loosePanel").hidden=!x,x){be("looseTitle").textContent=Wc(y)+" motion";for(let v of Object.keys(zs))h(be(gd(v)),_[v],v==="travel"?" mm":"%")}p()}function g(b){let m=r.rig,y=r.regions.surfaceStats;if(!m||!y||!m.e.ch_ptr(44))return;let _=m.parts[+t.value],x=m.fit.elements[0]*.001;if(!_||!be("enableRig").checked){c.textContent=be("pinWarning").textContent="";return}let v=new Float32Array(m.e.memory.buffer,m.e.ch_ptr(44),m.n*3),M=new Int32Array(m.e.memory.buffer,m.e.ch_ptr(42),y.panels*4),S=1/0,A=1/0,w=0,E=0,T=0,R=(d().clearance??b.clearance)*x;for(let C=0;C<y.panels;C++){let U=M[4*C];if(U<_.begin||U>=_.begin+_.v)continue;let F=v[U*3+1];S=Math.min(S,v[U*3]),A=Math.min(A,F),F<-.001*x&&++w,F<R-.001*x&&(++E,r.regions.pins?.[U]>=.999&&++T)}let N=C=>C>1e15?"far":(Math.abs(C/x)<.05?"0.0":(C/x).toFixed(1))+" mm";c.textContent=S>1e15&&!Et(y.roles[+t.value])?"No reliable gap samples.":"Min gap "+N(S)+(b.mode==="correct"?" \u2192 "+N(A):"")+" \xB7 "+w+" inside \xB7 "+E+" below target",c.classList.toggle("warning",!!w),be("pinWarning").textContent=T?T+" fully pinned below target. Check the fit or soften these pins.":""}return{render:f,report:g}}var fe=r=>document.getElementById(r);function yd(r,e){let t=fe("clothingScope"),n=fe("clothingOverride"),i=fe("clothingSource"),s=fe("copyClothing"),a=fe("resetClothing"),o=fe("clothingMute"),c=fe("fabricPart"),l=fe("contactMap"),h=fe("contactDisplay"),d=fe("fabricOnly"),u=()=>fe("rigMotion").selectedOptions[0]?.textContent||"Animation",p=()=>!r.rig||r.busy||r.baking,f=null,g,b,m;function y(w){for(let[E,T]of[["pinBrush","pin"],["pinErase","unpin"],["pinDone",""]])fe(E).setAttribute("aria-pressed",String(w===T))}function _(){r.pinTool&&(r.view.finish(),r.pinTool="",y(""),r.view.cursor.hidden=!0,m&&(l.checked=m.map,h.value=m.display,d.checked=m.only,m=null),r.rig&&r.regions?.surface&&(r.updateHint(),l.onchange()),r.view.dirty=!0)}function x(w){if(!(p()||!r.regions.surface||r.regions.surface.muted)){if(!fe("enableRig").checked)return r.notify("Turn on All physics to paint clothing pins.");r.view.finish(),r.setPlaying(!1),r.pinTool||(m=S()),r.pinTool=w,r.view.cursor.hidden=!0,y(w),d.checked=l.checked=!0,h.value="pins",r.updateHint(),l.onchange()}}fe("pinBrush").onclick=()=>x("pin"),fe("pinErase").onclick=()=>x("unpin"),fe("pinDone").onclick=_,fe("pinPanel").ontoggle=()=>{fe("pinPanel").open||_()};for(let w of["pinSize","pinPower","pinFalloff"]){let E=fe(w);E.oninput=()=>{fe(w+"Value").value=E.value+(w==="pinSize"?" px":"%"),E.style.setProperty("--fill",(E.value-E.min)/(E.max-E.min)*100+"%")},E.oninput()}function v(w,E=!1){if(!(p()||!r.regions.surface)){E||_(),r.view.finish(),r.setPlaying(!1);try{w(r.regions),r.playback.resume(),r.refreshCount()}catch(T){r.notify(T.message)}e()}}fe("undoPins").onclick=()=>v(w=>ya(w,+c.value),!0),fe("redoPins").onclick=()=>v(w=>ya(w,+c.value,!1,!0),!0),fe("clearPins").onclick=()=>v(w=>ya(w,+c.value,!0),!0),i.onchange=()=>{s.disabled=!i.value},n.onchange=()=>v(w=>w.overrideClothing(n.checked?"on":"off")),a.onclick=()=>{window.confirm("Remove the clothing override for "+u()+"? Shared pins and body settings will stay.")&&v(w=>w.overrideClothing("reset"))},s.onclick=()=>{!i.value||!a.disabled&&!window.confirm("Replace the clothing settings for "+u()+"?")||v(w=>w.overrideClothing("copy",i.value))},o.onchange=()=>v(w=>w.muteClothing(o.checked));function M(w){let E=r.rig;if((f!==w||g!==E.motion||!w.surface||w.surface.muted)&&_(),!w.surface){f=null;return}let T=Ie(E),R=w.garments.get(T);n.checked=!!R?.enabled,fe("clothingOptions").hidden=!T;let N=n.checked?u()+" \xB7 Clothing override":"Character defaults"+(R?" \xB7 Override paused":"");if(t.textContent=t.title=N,t.classList.toggle("custom",n.checked),o.checked=fe("garmentMotion").hidden=!!w.surface.muted,T&&(f!==w||g!==E.motion||b!==w.garments.size)){i.replaceChildren(new Option("Copy clothing from\u2026",""));for(let B of fe("rigMotion").options){let D=Ie(E,B.value);D&&D!==T&&i.add(new Option(B.textContent,B.value))}i.onchange(),i.hidden=s.hidden=i.options.length===1}a.disabled=!R,fe("copyClothingRow").hidden=i.hidden&&!R,f=w,g=E.motion,b=w.garments.size;let C=+c.value,U=E.parts[C];fe("pinPanel").hidden=!wn(E);let F=0;if(w.pins&&U)for(let B=U.begin;B<U.begin+U.v;B++)w.pins[B]>0&&++F;fe("pinCount").textContent=F?" \xB7 "+F.toLocaleString("en-US")+" painted":"",fe("undoPins").disabled=!w.pinUndo.some(B=>B.index===C),fe("redoPins").disabled=!w.pinRedo.some(B=>B.index===C),fe("clearPins").disabled=!F,fe("pinWarning").textContent=""}function S(){return{part:+c.value,...m?{map:m.map,display:m.display,only:m.only}:{map:l.checked,display:h.value,only:d.checked}}}function A(w){_(),r.regions?.surface&&(w&&(c.value=String(w.part)),l.checked=!!w?.map,d.checked=!!w?.only,h.value=w?.display||"points",e())}return{render:M,stop:_,snapshot:S,restore:A}}var pe=r=>document.getElementById(r),Ze=r=>r.toLocaleString("en-US"),fg={ignore:"Ignore",body:"Body",garment:"Garment",skirt:"Skirt",dress:"Dress",cape:"Cape",detail:"Detail"};function xd(r){let e=pe("surfaceDialog"),t=pe("surfaceList"),n=pe("surfaceSearch"),i=pe("surfaceGap"),s=pe("surfaceOnly"),a=pe("surfaceReport"),o=pe("bindSurface"),c=pe("applySurface"),l=pe("removeSurface"),h=pe("surfaceStrength"),d=pe("surfaceEnabled"),u=pe("contactMode"),p=pe("contactGap"),f=pe("contactLimit"),g=pe("contactStatus"),b=pe("contactNote"),m=bd(r,T),y=yd(r,T),_=-1/0;function x(D=1/0){let V=r.regions?.surface?.contact;if(!V||V.mode==="off"||!r.rig||r.regions.surface.muted||r.playing&&D-_<100)return;if(_=Number.isFinite(D)?D:-1/0,m.report(V),!pe("enableRig").checked){g.textContent="Turn on All physics to check clothing.",b.textContent="";return}let P=zi(r.rig),G=V.mode==="correct";g.textContent=Ze(P.inside)+" inside \xB7 "+Ze(P.near)+" below clearance";let W=[];G?W.push(Ze(P.moved)+" vertices pushed \xB7 "+P.push.toFixed(1)+" mm peak"):W.push(P.inside?"Deepest contact "+P.depth.toFixed(1)+" mm":"Checking only \xB7 Fabric unchanged"),P.capped&&W.push(Ze(P.capped)+" at limit"),P.invalid&&W.push(Ze(P.invalid)+" checks skipped"),b.textContent=W.join(" \xB7 "),b.classList.toggle("warning",!!(P.capped||P.invalid||!G&&P.inside))}let v,M,S=[],A=null,w=!1;function E(){let{surface:D,surfaceStats:V}=r.regions;if(pe("openSurface").textContent=D?"Edit binding":"Bind clothing",pe("surfaceControls").hidden=!D,!D)return y.render(r.regions);d.checked=D.enabled,h.disabled=!D.enabled,h.value=D.strength,pe("surfaceValue").value=D.strength+"%",h.style.setProperty("--fill",D.strength+"%");let P=V.requested-V.total;pe("surfaceCount").textContent=Ze(V.total)+" linked"+(P?" \xB7 "+Ze(P)+" unmatched":"")+" \xB7 Shared binding";let G=D.contact||{...Gs,mode:"off"};u.value=G.mode,m.render(V,G),y.render(r.regions),pe("contactPanel").hidden=G.mode==="off",pe("contactLimitRow").hidden=G.mode!=="correct";for(let[W,Q]of[[p,G.clearance],[f,G.limit]])W.value=Q,W.style.setProperty("--fill",(Q-Number(W.min))/(Number(W.max)-Number(W.min))*100+"%"),pe(W.id+"Value").value=Q+" mm";x()}function T(){pe("enableRig").checked||r.rig.e.ch_follow(),r.view.dirty=!0,E()}d.onchange=h.oninput=()=>{!r.regions.surface||r.busy||r.baking||(r.regions.tuneSurface(d.checked,Number(h.value)),T())},u.onchange=p.oninput=f.oninput=()=>{!r.regions?.surface||r.busy||r.baking||(r.regions.tuneContact({mode:u.value,clearance:p.valueAsNumber,limit:f.valueAsNumber}),T())};function R(){let D=n.value.toLowerCase().trim(),V=0;for(let P of S)P.hidden=s.checked&&M[P.index]==="ignore"||!P.term.includes(D),P.hidden||V++;t.classList.toggle("empty",!V)}function N(D){for(let V of S){let P=V.index,G=M[P],W=v.parts[P].v,Q=D&&G!=="ignore"&&G!=="body";V.stats.textContent=Q?Ze(D.matched[P])+" / "+Ze(W)+" linked":Ze(W)+" vertices",V.classList.toggle("missed",Q&&D.matched[P]<W)}}function C(){A=null,o.hidden=!1,c.hidden=!0;let D=["body","fabric","detail"].map(P=>M.filter(G=>P==="fabric"?!["body","detail","ignore"].includes(G):G===P).length);pe("surfaceSelection").textContent=D.map((P,G)=>["Body","Fabric","Detail"][G]+" "+P).join("  \xB7  ");let V=i.valueAsNumber>=1&&i.valueAsNumber<=250&&Number.isInteger(i.valueAsNumber);o.disabled=!V||!D[0]||!D[1],a.className="",a.textContent=V?v.parts.length<2?"This model has one mesh part. Export the body and fabric as separate meshes or material primitives.":o.disabled?"Assign Body and a separate fitted or loose fabric part.":"Auto bind checks the rest pose across the whole character. Your current setup stays unchanged until you apply.":"Choose a whole number from 1 to 250 mm.",N(null)}function U(D){M=D.slice(),t.replaceChildren(),n.value="",s.checked=!1;let V={body:0,garment:1,skirt:1,dress:1,cape:1,detail:2,ignore:3};S=v.parts.map((P,G)=>{let W=document.createElement("label"),Q=document.createElement("span"),j=document.createElement("strong"),$=document.createElement("small"),Z=document.createElement("select");j.textContent=P.label,j.title=P.label,Q.append(j,$),Z.setAttribute("aria-label","Role for "+P.label),Z.dataset.index=G;for(let[I,H]of Object.entries(fg))Z.add(new Option(H,I));return Z.value=M[G],W.dataset.role=M[G],Z.onchange=()=>{M[G]=W.dataset.role=Z.value,C(),R()},W.append(Q,Z),W.index=G,W.stats=$,W.term=P.label.toLowerCase(),W}).sort((P,G)=>V[M[P.index]]-V[M[G.index]]),t.append(...S),t.scrollTop=0,C(),R()}function F(D,V){let P=D.requested-D.total;a.className=P?"warn":"success",a.textContent=(V?"Current binding \xB7 ":"")+Ze(D.panels)+" fabric + "+Ze(D.total-D.panels)+" detail vertices linked. "+(D.loose?Ze(D.loose)+" loose. Adjust the top pins after binding. ":"")+(P?Ze(P)+" unmatched. These keep their own motion. ":"")+(V?"Change roles or distance to rebind.":"Applies to all clips. Only pins on linked fabric stay."),N(D)}pe("openSurface").onclick=()=>{if(!r.rig||r.busy||r.baking)return;r.presets.finishBlend(),y.stop(),r.view.finish(),r.setPlaying(!1),v=r.rig;let D=r.regions;i.value=D.surface?.gap??20,l.hidden=!D.surface,U(D.surfaceStats?.roles||Ec(v)),D.surface&&F(D.surfaceStats,!0),e.showModal()},n.oninput=s.onchange=R,i.oninput=C,pe("surfaceSuggest").onclick=()=>U(Ec(v)),pe("surfaceClear").onclick=()=>U(v.parts.map(()=>"ignore")),pe("closeSurface").onclick=()=>e.close(),e.oncancel=D=>{w&&D.preventDefault()},e.onclose=()=>{e.open||(A=null,S=[],M=v=null,t.replaceChildren())},o.onclick=async()=>{if(w||!v||r.rig!==v)return;let D=r.regions.baseSurface,V=Hs(v,M,i.valueAsNumber,D?.strength??100,D?.enabled??!0,D?D.contact:Gs,M.map((P,G)=>{let W=v.parts[G];return D?.parts.find(Q=>Q[0]===W.nodeIndex&&Q[1]===W.primitiveIndex&&Q[2]===P)?.[3]}));D?.muted&&(V.muted=!0),w=!0,e.setAttribute("aria-busy","true"),a.className="",a.textContent="Finding nearby triangles in the rest pose\u2026",e.querySelectorAll("button,select,input").forEach(P=>P.disabled=!0);try{if(await new Promise(P=>setTimeout(P,24)),!e.open||r.rig!==v)return;A=Gi(v,V),F(A.stats,!1),s.checked=!0,n.value="",R(),t.scrollTop=0,o.hidden=!0,c.hidden=!1}catch(P){a.className="warn",a.textContent=P.message}finally{w=!1,e.removeAttribute("aria-busy"),e.querySelectorAll("button,select,input").forEach(P=>P.disabled=!1)}};function B(D){if(w||!v||r.rig!==v)return;r.regions.setSurface(D),r.refreshCount(),T();let V=D&&v.parts.some((P,G)=>D.stats.roles[G]==="body"&&v.strength.subarray(P.begin,P.begin+P.v).some(W=>W>.001));e.close(),r.notify(D?D.stats.loose?"Bound loose fabric. Check Pins and free fabric in Clothing.":!V&&D.settings.contact?.mode!=="correct"?"Bound. Paint a Body mesh or enable its region to see motion.":"Follow Surface linked "+Ze(D.stats.total)+" vertices across all clips.":"Clothing unbound. Body paint retained.")}return c.onclick=()=>{A&&B(A)},l.onclick=()=>{window.confirm("Remove clothing links, pins and clothing overrides for this character? Body regions and paint will stay.")&&B(null)},{render:E,reportContacts:x,stop:y.stop,snapshot:y.snapshot,restore:y.restore}}function vd(r,e){let t=r.regions.surfaceStats,n=r.regions.surface?.contact;if(!t||r.regions.surface.muted||n?.mode!=="correct"||!r.e.ch_ptr(44))return;let i=t.matched.flatMap((u,p)=>u&&t.roles[p]!=="detail"?[p]:[]),s=i.length,a=s*e.times.length;if(!s||a>1e6)return;let o=new Float32Array(r.e.memory.buffer,r.e.ch_ptr(44),r.n*3),c=new Int32Array(r.e.memory.buffer,r.e.ch_ptr(42),t.panels*4),l=new Int32Array(r.n),h=r.fit.elements[0]*.001,d=e.clearance=new Float32Array(a).fill(1/0);for(let[u,p]of i.entries()){let f=r.parts[p];l.fill(u,f.begin,f.begin+f.v)}return u=>{if(e.plan.closed&&u===e.plan.frames){d.copyWithin(u*s,0,s);return}for(let p=0;p<t.panels;++p){let f=c[4*p],g=o[f*3+1],b=s*u+l[f];g<1e15&&g/h<d[b]&&(d[b]=g/h)}}}function pg(r,e){return e.map(t=>{let n=new Set,i=r.meshes[r.nodes[t.id].mesh];for(let a of i.primitives)for(let o of a.targets.slice(t.old))for(let c of Object.values(o)){let l=r.accessors[c];for(let h of[l.bufferView,l.sparse?.indices.bufferView,l.sparse?.values.bufferView])h!==void 0&&n.add(h)}let s=0;for(let a of n)s+=r.bufferViews[a].byteLength;return{name:t.name,id:t.id,added:t.added,bytes:s,expanded:t.vertices*t.added*24}})}var tr=r=>{if(r?.aborted)throw new DOMException("Check cancelled.","AbortError")};async function Ea(r,e,t,n,i,s){if(!s.verifyClothing||!r.regions?.surfaceStats)return;let{signal:a,onProgress:o=()=>{}}=s,c={bytes:e.size,clips:[],meshes:[]},l;try{if(tr(a),c.meshes=pg(t,i),e.size>180*1024**2||c.meshes.reduce((f,g)=>f+g.expanded,0)>256*1024**2)throw Error("This export is too large for a second preview. Check individual clips instead.");if(o(.99,"Reopening the exported GLB"),tr(a),l=await Bi.load(await e.arrayBuffer(),"Clothing-check.glb",r.solverModule),!l.e.ch_ptr(44)||l.n!==r.n||l.parts.some((f,g)=>f.begin!==r.parts[g]?.begin||f.v!==r.parts[g]?.v||f.nodeIndex!==r.parts[g]?.nodeIndex||f.primitiveIndex!==r.parts[g]?.primitiveIndex))throw Error("Unable to match the exported mesh parts.");let h=l.fit.elements[0]*.001,d=n.reduce((f,g)=>f+2*g.times.length-1,0),u=0,p=performance.now();for(let[f,{plan:g,animation:b,times:m,clearance:y}]of n.entries()){tr(a);let _=r.regions.clothingFor(g.motion),x=b.name,v={name:x,keys:m.length,midpoints:m.length-1,parts:[],invalid:0,inside:0};if(c.clips.push(v),_.muted){v.muted=!0,u+=2*m.length-1;continue}let M={..._.contact||Gs,mode:"detect"},S=Gi(l,{..._,contact:M,enabled:!1,strength:0}),A=S.stats;Ws({rig:l},S),l.changeMotion("clip-"+f),l.action.setLoop(oa,1),l.action.clampWhenFinished=!0;let w=new Float32Array(l.e.memory.buffer,l.e.ch_ptr(44),l.n*3),E=new Int32Array(l.e.memory.buffer,l.e.ch_ptr(42),A.panels*4),T=new Int32Array(l.n);for(let[U,F]of l.parts.entries())!A.matched[U]||A.roles[U]==="detail"||(T.fill(v.parts.length,F.begin,F.begin+F.v),v.parts.push({name:F.label||F.name,id:F.nodeIndex,role:A.roles[U],target:A.styles[U]?.clearance??M.clearance,linked:A.matched[U],keys:null,midpoints:null,worstTime:null,loss:0,inside:0,below:0,pinned:0,exportLoss:null}));let R=v.parts.length,N=new Float64Array(R),C=new Int32Array(R);for(let U=0;U<2*m.length-1;++U){tr(a);let F=U%2,B=U>>1,D=F?.5*(m[B]+m[B+1]):m[B];l.poseAt(D),l.e.ch_cache_show();let V=zi(l);v.invalid+=V.invalid,V.inside&&++v.inside,N.fill(1/0),C.fill(0);for(let P=0;P<A.panels;P++){let G=E[4*P],W=T[G],Q=w[G*3];if(!Number.isFinite(Q)||Q>1e15)continue;let j=Q/h;j<N[W]&&(N[W]=j),r.regions.pins?.[G]>=.999&&j<v.parts[W].target-.001&&++C[W]}for(let P=0;P<R;P++){let G=N[P],W=v.parts[P],Q=F?"midpoints":"keys";if(Number.isFinite(G)){if(W[Q]=Math.min(W[Q]??1/0,G),!F&&Number.isFinite(y?.[B*R+P])){let j=y[B*R+P]-G;j>(W.exportLoss??0)&&(W.exportTime=D),W.exportLoss=Math.max(W.exportLoss??0,j)}G<-.001&&++W.inside,G<W.target-.001&&++W.below,W.target-G>W.loss&&(W.loss=W.target-G,W.worstTime=D),W.pinned=Math.max(W.pinned,C[P])}}++u,performance.now()-p>36&&(o(.99+.009*u/d,"Checking "+x+" \xB7 "+(U+1)+" / "+(m.length*2-1)),await new Promise(P=>setTimeout(P,0)),p=performance.now())}}tr(a)}catch(h){if(h.name==="AbortError"||a?.aborted)throw new DOMException("Check cancelled.","AbortError");c.warning="Check incomplete. "+h.message}finally{l?.dispose()}return c}function Ra(r,e){let t=0;for(let n=0;n<r.length;++n)t+=r[n]*e[n];return t}function nr(r,e,t){for(let n=0;n<r.length;++n)r[n]+=t*e[n]}function Ta(r){let e=Ra(r,r);if(!Number.isFinite(e))throw Error("Non-finite displacements in the bake. Check the rig transforms.");return e}async function mg(r,e){let t=r.length,n=r.map((s,a)=>{let o=new Float64Array(t);return o[a]=1,o}),i=Math.max(...r.map((s,a)=>s[a]))*1e-13;for(let s=0;s<32;s++){let a=!1;for(let o=0;o<t;++o){for(let c=o+1;c<t;++c){let l=r[o],h=r[c],d=l[c];if(Math.abs(d)<=i)continue;a=!0;let u=(h[c]-l[o])/(2*d),p=(u<0?-1:1)/(Math.abs(u)+Math.hypot(1,u)),f=1/Math.sqrt(1+p*p),g=p*f;l[o]-=p*d,h[c]+=p*d,h[o]=l[c]=0;for(let b=0;b<t;b++){if(b!==o&&b!==c){let _=l[b],x=h[b];r[b][o]=l[b]=f*_-g*x,r[b][c]=h[b]=g*_+f*x}let m=n[o][b],y=n[c][b];n[o][b]=f*m-g*y,n[c][b]=g*m+f*y}}(o&7)===7&&await e()}if(!a)break}return n.map((s,a)=>({axis:s,energy:r[a][a]})).sort((s,a)=>a.energy-s.energy)}var an=8,Ca=class{constructor(e,t,n){let i=[];for(let o of t)for(let c=o.begin;c<o.begin+o.v;++c)(n.coverage||e.strength)[c]>.001&&i.push(c*3);this.ids=new Uint32Array(i),this.count=n.frames,this.limit=n.modes,this.tolerance=n.tolerance,this.ranges=n.ranges?.map(o=>({...o,energy:0,retained:0})),this.rangeIndex=0,this.energy=0;let s=this.ids.length*3,a=Math.min(s,this.count,n.sketch);this.basis=Array.from({length:a},()=>new Float32Array(s)),this.scratch=new Float32Array(s),this.cache=n.cached?new Float32Array(s*this.count):null,this.seed=123456789}gather(e){let t=this.scratch,n=this.ids;for(let i=0,s=0;i<n.length;++i){let a=n[i];t[s++]=e[a],t[s++]=e[a+1],t[s++]=e[a+2]}return t}record(e,t){let n=this.gather(t),i=this.basis,s=i.length,a=Ta(n);if(this.energy+=a,this.ranges){for(;e>=this.ranges[this.rangeIndex].end;)this.rangeIndex++;this.ranges[this.rangeIndex].energy+=a}if(this.cache&&this.cache.set(n,e*n.length),this.count===s){i[e].set(n);return}let o=Math.min(4,s);for(let c=0;c<o;c++){let l=this.seed;l^=l<<13,l^=l>>>17,l^=l<<5,this.seed=l;let h=c+o*((l>>>1)%Math.ceil((s-c)/o));nr(i[h],n,l&1?1:-1)}}async orthogonalize(e){let t=[],n=0;for(let i of this.basis){n=Math.max(n,Ta(i));for(let a=0;a<2;++a)for(let o of t)nr(i,o,-Ra(i,o)),i.length>12e4&&await e();let s=Ta(i);if(s>n*1e-12){let a=1/Math.sqrt(s);for(let o=0;o<i.length;++o)i[o]*=a;t.push(i)}await e()}this.basis=t,this.scores=t.map(()=>new Float32Array(this.count))}project(e,t){let n=this.scratch.length,i=this.cache?this.cache.subarray(e*n,(e+1)*n):this.gather(t);for(let s=0;s<this.basis.length;++s)this.scores[s][e]=Ra(i,this.basis[s])}async solve(e){this.cache=null;let t=this.scores,n=t.map(()=>new Float64Array(t.length));for(let o=0;o<t.length;++o){for(let c=0;c<=o;++c)n[o][c]=n[c][o]=Ra(t[o],t[c]);await e()}let i=await mg(n,e),s=[],a=0;for(let{axis:o,energy:c}of i){if(s.length>=this.limit||c<=this.energy*1e-14)break;let l=new Float64Array(this.count);for(let u=0;u<o.length;++u)nr(l,t[u],o[u]);let h=0,d=0;for(let u of l)h=Math.max(h,u),d=Math.min(d,u);if(-d>h){for(let u=0;u<o.length;++u)o[u]*=-1;for(let u=0;u<l.length;++u)l[u]*=-1;[h,d]=[-d,-h]}if(h>0&&s.push({axis:o,values:l,hi:h,lo:d}),a+=c,this.ranges){for(let u of this.ranges)u.retained+=Ta(l.subarray(u.start,u.end));if(this.ranges.every(u=>u.retained>=u.energy*(1-u.tolerance**2)))break}else if(a>=this.energy*(1-this.tolerance**2))break;await e()}this.scores=null,this.blocks=[],this.shapes=Math.max(1,s.length);for(let o=0;o<s.length;o+=an){let c=s.slice(o,o+an),l=c.some(h=>h.lo<0);l&&this.shapes++,this.blocks.push({group:c,shift:l})}this.error=this.energy>0?Math.sqrt(Math.max(0,1-a/this.energy)):0,this.errors=this.ranges?.map(o=>o.energy>0?Math.sqrt(Math.max(0,1-o.retained/o.energy)):0)}async emit(e,t,n,i,s,a){let o=s,c=this.ids,l=new Float32Array(this.scratch.length);function h(d,u){for(let p=0,f=0;p<c.length;++p){let g=c[p];e[g]=d[f++]*u,e[g+1]=d[f++]*u,e[g+2]=d[f++]*u}t(e)}for(let{group:d,shift:u}of this.blocks){let p=new Float64Array(this.count);for(let{values:f,lo:g}of d)if(g<0)for(let b=0;b<this.count;++b)p[b]=Math.max(p[b],f[b]/g);l.fill(0);for(let{axis:f,values:g,hi:b,lo:m}of d){let y=this.scratch;y.fill(0);for(let _=0;_<f.length;_++)nr(y,this.basis[_],f[_]),y.length>12e4&&await a();m<0&&nr(l,y,m),h(y,b-m);for(let _=0;_<this.count;++_)n[_*i+o]=Math.min(1,Math.max(0,(g[_]-m*p[_])/(b-m)));++o,await a()}if(u){h(l,1);for(let f=0;f<this.count;++f)n[f*i+o]=p[f];++o,await a()}}this.blocks.length||h(l,0),this.basis=this.blocks=this.scratch=null}};var _d=r=>JSON.parse(JSON.stringify(r)),gg=Math.PI*2,bg=1/120,Ue=(r,e)=>{if(!r)throw Error(e)},yg=()=>new Promise(r=>setTimeout(r,0));function xg(r){return!!r?.duration&&ir(r)===null}function ir(r){for(let e of r.tracks){let t=e.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline,n=e.getValueSize()/(t?3:1),i=e.values,s=t?n:0,a=i.length-n-s,o=e.name.endsWith(".quaternion")&&i[s]*i[a]+i[s+1]*i[a+1]+i[s+2]*i[a+2]+i[s+3]*i[a+3]<0?-1:1;for(let c=0;c<n;c++)if(Math.abs(i[s+c]-o*i[a+c])>1e-4)return e.name||"pose"}return null}function sr(r,e){let t=bt(r,e),n=t?.enabled&&r.regions.forMotion(e).some(s=>s.enabled&&s.count&&Ge(s))?t:null,i=!n||yt(t,0)===yt(t,Re(r,e).ticks);return{blendTrack:n,matchedEnds:i}}function ii(r,e){let t;if(e){t=new Uint8Array(r.n);for(let{values:h}of e)for(let d=0;d<r.n;++d)h[d]>.001&&(t[d]=1)}t=_h(r,t);let n=t||r.strength,i=new Set,s=0;for(let h of r.parts)for(let d=h.begin;d<h.begin+h.v;d++)n[d]>.001&&(i.add(h.nodeIndex),s++);Ue(i.size&&!i.has(void 0),"Could not map a selected part to a GLB node.");let a=0,o=new Map,c=new Map;for(let h of r.parts)if(i.has(h.nodeIndex)){a+=h.v,o.set(h.nodeIndex,h.mesh.morphTargetInfluences?.length||0);let d=h.nodeIndex;c.has(d)||c.set(d,{id:d,name:h.name||"Mesh "+d,vertices:0,old:o.get(d)}),c.get(d).vertices+=h.v}let l=[...o.values()].reduce((h,d)=>h+d,0);return{affected:i,active:s,expanded:a,previous:o,nodes:c,old:l,coverage:t}}function rr(r,e){let t=r.regions.forMotion(e),n=t.filter(i=>i.enabled&&i.count);return!n.length&&e?.startsWith("clip-")&&r.regions.profiles.entries.size?t.filter(i=>i.count):n}function si(r,{motion:e,fps:t,loop:n,compression:i="auto"},s){let a=rr(r,e),o=r.regions.clothingFor(e),c={surface:o,surfaceStats:r.regions.surfaceStats};Ue(a.length||en(c)||Qn(c)||o?.muted||r.regions.garments.size,"Paint a region, bind loose fabric or enable collision correction before baking."),Ue([5,10,15,24,30,60].includes(t),"Choose an available sample rate.");let l=/^clip-\d+$/.test(e)?Number(e.slice(5)):-1,h=r.clips[l],d=e==="sway",u=e==="nudge";Ue(h||d||u||e==="rest","Choose a motion to bake."),u&&Ue(r.totalSelected&&r.regions.forMotion(e)[r.regions.index].enabled,"Select a painted, enabled region for Nudge.");let p=h?h.duration:d?gg/4.2:2;Ue(Number.isFinite(p)&&p>=bg,"Choose a clip with a nonzero duration.");let{blendTrack:f,matchedEnds:g}=sr(r,e),b=!!n&&g&&(d||xg(h));Ue(["auto","compressed","high","exact"].includes(i),"Choose a blend shape mode."),Ue(p<=3600,"For clips over an hour, send a shorter Timeline range.");let m=Math.round(p*120),{affected:y,active:_,expanded:x,previous:v,nodes:M,old:S,coverage:A}=s||ii(r,r.regions.profiles.entries.size?a:null),w=Qn(c),E=Math.min(m,Math.max(1,Math.ceil(p*t-Math.max(1e-4,p*t*1e-7)))),T=w?E:Math.min(m,Math.max(1,Math.round(p*t))),R=T+(b?0:1),N=R<=360&&x*R<=18e6&&y.size*R*R<=12e6&&(S+R*y.size)*(T+1)<=12e6,C=i==="auto"?!N||R>90:i!=="exact";Ue(C||N,"This clip is too large for Exact. Choose Compressed to keep the sample rate.");let U=C?E:T,F=U+1,B=F-(b?1:0),D=i==="high",V=0,P=0;if(C){let $=Math.floor(12e6/F),Z=Math.floor(6e6/F),I=Math.min(D?96:48,Math.max(2,B),Math.floor(18e6/x),Math.floor(($-S)/y.size),Z-Math.max(...v.values()));V=Math.floor(I*an/(an+1)),Ue(V>0,"The combined weight tracks are too large. Use fewer meshes or a shorter Timeline range."),P=Math.min(2*V+8,Math.floor(192*1024**2/(12*_)),Math.floor(18e6/(B*y.size))),V=Math.min(V,P),Ue(V>0,"Not enough space for compression. Use fewer meshes or shorten this clip.")}let G=C&&_*B*12<=48*1024**2,W=C?V+Math.ceil(V/an):B,Q=en(c)||w?D?5e-4:.001:D?.0025:.01,j=h?h.name||"Animation_"+(l+1):d?"Sway":u?"Nudge":"Settle";return{idx:l,motion:e,sourceName:j,outputName:Qi(j+"_Baked",new Set(r.clips.map($=>$.name))),meshStats:[...M.values()].map($=>({...$,added:W})),coverage:A,maskKey:a.filter($=>$.enabled).map($=>$.color).join("")+(o?.muted?"|muted":""),garmentCount:o&&!o.muted?o.parts.filter($=>$[2]!=="body"&&$[2]!=="detail").length:0,garmentOverride:!!r.regions.garments.get(Re(r,e)?.id)?.enabled,garmentMuted:!!o?.muted,regionCount:a.filter($=>$.enabled).length,blendTrack:f,closed:b,kick:u,sway:d,duration:p,ticks:m,cloth:w,intervals:U,shapes:W,affected:y,expanded:x,samples:F,frames:B,compressed:C,modes:V,sketch:P,cached:G,tolerance:Q,fps:t}}function Qi(r,e){let t=r;for(let n=2;e.has(t);n++)t=r+"_"+n;return e.add(t),t}function on(r,e,t,n,i){let s=r.samplers.push({input:n,output:i,interpolation:"LINEAR"})-1;r.channels.push({sampler:s,target:{node:e,path:t}})}function Md(r,e){let t=[],n=new Map;r.channels=r.channels.filter(i=>!e(i));for(let i of r.channels)n.has(i.sampler)||n.set(i.sampler,t.push(r.samplers[i.sampler])-1),i.sampler=n.get(i.sampler);r.samplers=t}async function jc(r,e,t){let n,i=new Map;for(let s of e.doc.animations){let a=new Map,o=new Set;for(let c of s.channels){let l=t.get(c.target.node);if(!l||c.target.path!=="weights")continue;o.add(c.target.node);let{old:h,width:d}=l,u=c.sampler+"-"+h+"-"+d;if(!a.has(u)){let p=s.samplers[c.sampler],f=await r.sourceAccessor(p.output);Ue(h>0&&f.itemSize===1&&f.count%h===0,"Invalid source morph animation.");let g=f.count/h*d;Ue(g<=12e6&&e.size+g*4<=384*1024*1024,"The source has a large morph animation. Lower the sample rate or use a shorter clip.");let b=new Float32Array(g);for(let m=0;m<f.count;m++)b[Math.floor(m/h)*d+m%h]=f.getX(m);a.set(u,s.samplers.push({...p,output:e.floats(b)})-1)}c.sampler=a.get(u)}a.size&&Md(s,()=>!1);for(let c of t.keys())if(!o.has(c)){let l=e.doc.nodes[c];n??(n=e.floats(new Float32Array([0]))),i.has(c)||i.set(c,e.floats(Float32Array.from(l.weights??e.doc.meshes[l.mesh].weights))),on(s,c,"weights",n,i.get(c))}}}function vg(r,e,t,n){let{doc:i}=r,s=i.nodes[t],a=s.mesh;i.nodes.some((m,y)=>y!==t&&m.mesh===a)&&(s.mesh=i.meshes.push(_d(i.meshes[a]))-1);let o=i.meshes[s.mesh],c=e.parts.filter(m=>m.nodeIndex===t),l=o.primitives[0].targets?.length||0,h=n.originalCounts?.get(t)??l;Ue(l>=h,"The source blend shape counts do not match the character.");let d=o.primitives.map((m,y)=>{let _=c.find(x=>x.primitiveIndex===y);return Ue(_&&i.accessors[m.attributes.POSITION].count===_.v&&(m.targets?.length||0)===l&&[4,5,6].includes(m.mode??4),"A selected mesh contains unsupported primitives. Export it as triangles with matching targets."),Ue(m.attributes.JOINTS_1===void 0,"Export the selected mesh with at most four bone influences per vertex."),Qh(r,e,_,m,n.compressed,n.coverage)}),u=c.find(m=>m.mesh.morphTargetInfluences?.length===h),p=n.compressed?new Ca(e,c,n):null,f=h&&p?new Float32Array(h*n.samples):null,g=m=>{for(let y of d)y(m)},b={old:h,offset:l,fit:p,width:0,values:null,allocate(m){let y=this.width=h+m;Ue(y*n.samples<=12e6,"Too many existing shapes for this weight track."),o.extras??(o.extras={});let _=Array.from({length:l},(M,S)=>o.extras.targetNames?.[S]??"Shape_"+(S+1)),x=new Set(_);for(let M=0;M<m;M++)_.push(Qi("SoftLab_"+String(l-h+M+1).padStart(3,"0"),x));o.extras.targetNames=_;let v=M=>Array.from({length:l+m},(S,A)=>A<h?M?.[A]??0:0);o.weights=v(o.weights),s.weights&&(s.weights=v(s.weights)),this.values=new Float32Array(y*n.samples)},append(m,y){let _=m*(p?h:this.width),x=f||this.values;for(let M=0;M<h;M++)x[_+M]=u?.mesh.morphTargetInfluences[M]??s.weights?.[M]??o.weights?.[M]??0;let v=m===n.frames;p?v||p.record(m,y):(v||g(y),this.values[_+h+(v?0:m)]=1)},async compress(m,y){if(await p.solve(y),this.allocate(p.shapes),f)for(let _=0;_<n.samples;++_)for(let x=0;x<h;++x)this.values[_*this.width+x]=f[_*h+x];await p.emit(m,g,this.values,this.width,h,y),n.closed&&this.values.copyWithin(n.frames*this.width,0,this.width)}};return p||b.allocate(n.shapes),b}function _g(r,e,t,n,i,s){let a=e.scenes[e.scene??0],o=e.nodes.push({name:"SoftLab_Sway",children:a.nodes})-1;a.nodes=[o];let c=new Float32Array(i.length*3),l=new Float32Array(i.length*4),h=new te,d=r.fit.clone().invert(),u=new L,p=new L,f=new ze;for(let g=0;g<i.length;g++){let b=i[g];h.makeRotationZ(.105*Math.sin(4.2*b)),h.setPosition(.13*Math.sin(4.2*b),.09*Math.sin(8.4*b),0),h.premultiply(d).multiply(r.fit).decompose(u,f,p),u.toArray(c,g*3),f.toArray(l,g*4)}if(c.set(c.subarray(0,3),c.length-3),l.set(l.subarray(0,4),l.length-4),on(t,o,"translation",s,n.floats(c,3)),on(t,o,"rotation",s,n.floats(l,4)),e.animations.length){let g=n.floats(new Float32Array([0])),b=n.floats(new Float32Array([0,0,0]),3),m=n.floats(new Float32Array([0,0,0,1]),4);for(let y of e.animations)on(y,o,"translation",g,b),on(y,o,"rotation",g,m)}}function Mg(r,e,t){let{idx:n,duration:i,ticks:s,intervals:a,fps:o,affected:c}=e,l=r.doc,h=n>=0?_d(l.animations[n]):{channels:[],samplers:[]};h.name=Qi(e.sourceName+"_Baked",new Set(l.animations.map(f=>f.name))),Md(h,f=>f.target.path==="weights"&&c.has(f.target.node));let d=new Float32Array(e.samples),u=new Int32Array(e.samples);for(let f=0;f<=a;++f){let g=f===a?s:e.compressed||e.cloth?Math.min(Math.round(f*120/o),s-(a-f)):Math.round(f*s/a);u[f]=g,d[f]=(e.compressed||e.cloth)&&f!==a?g/120:g*i/s}let p=r.floats(d);return{plan:e,row:t,animation:h,input:p,times:d,keyTicks:u}}async function Xc(r,e,t,n,i={}){let{signal:s,onProgress:a=()=>{},returnTime:o=0}=i,c=()=>{if(s?.aborted)throw new DOMException("Bake cancelled.","AbortError")};c();let l=t.map((x,v)=>Mg(e,x,n.ranges?.[v].start||0)),h=new Map;for(let x of n.affected)h.set(x,vg(e,r,x,n));let d=r.motion,u=r.regions.animated?.percent??null,p=new Float32Array(r.e.memory.buffer,r.e.ch_ptr(19),r.n*3),f=performance.now(),g="Preparing the bake",b=0;async function m(x=!1){c(),!(!x&&performance.now()-f<30)&&(a(b,g),await yg(),c(),f=performance.now())}async function y(x,v,M,S){let{plan:A,keyTicks:w,row:E}=x,{motion:T,ticks:R,closed:N,duration:C,idx:U}=A,F=N?Math.min(480,Math.max(150,R*2)):0,B=P=>{if(P===R)return U>=0?C*(1-1e-10):C;let G=P<0?(P%R+R)%R:P;return A.compressed||A.cloth?G/120:G*C/R},D=0;n.ranges&&(g="Sampling "+A.sourceName,b=M,await m(!0)),r.changeMotion(A.kick?"rest":T);let V=!v&&i.verifyClothing?vd(r,x):null;n.coverage&&p.fill(0),r.poseAt(B(-F)),r.e.ch_reset(),A.blendTrack||ht(r.regions,null),A.kick&&r.e.ch_kick(1.12,3.38,.45);for(let P=-F;P<=R;P++){if(A.blendTrack){let G=P<0?(P%R+R)%R:P;ht(r.regions,yt(A.blendTrack,G))}if(P>-F&&(r.motion!=="rest"&&r.poseAt(B(P),!0),r.e.ch_bake_step()),P===w[D]){if(Ue(r.e.ch_local_offsets()>=0,"A selected bone has a collapsed transform. Remove zero scales and bake again."),!v&&en(r.regions)){V?.(D);let G=zi(r),W=A.contact??(A.contact={active:0,limited:0,invalid:0,peak:0});G.moved&&++W.active,G.capped&&++W.limited,G.invalid&&++W.invalid,W.peak=Math.max(W.peak,G.push)}for(let G of h.values())n.ranges&&D===A.frames||(v?D<A.frames&&G.fit.project(E+D,p):G.append(E+D,p));D++}performance.now()-f>=30&&(b=M+(P+F)/(R+F)*(S-M),g=P<0?"Warming up the loop":v?"Fitting motion":"Simulating motion",await m())}Ue(D===A.samples,"A simulation sample was missed.")}async function _(x,v,M){for(let[S,A]of l.entries()){let w=(M-v)/l.length;await y(A,x,v+S*w,v+(S+1)*w)}}try{let x=n.cached?.65:.43;if(await _(!1,0,n.compressed?x:.96),n.compressed){g="Finding reusable shapes",b=x,await m(!0);for(let v of h.values())await v.fit.orthogonalize(m);if(n.cached){g="Fitting motion";for(let v=0;v<n.frames;++v){for(let M of h.values())M.fit.project(v);b=x+.22*v/n.frames,performance.now()-f>=30&&await m()}}else await _(!0,x,.87);g="Compressing blend shapes",b=.87,await m(!0),n.shapes=0,n.error=0,n.totalShapes=0;for(let v of h.values())await v.compress(p,m),n.error=Math.max(n.error,v.fit.error),n.shapes=Math.max(n.shapes,v.fit.shapes),n.totalShapes+=v.fit.shapes,b+=.095/h.size}g="Writing GLB",b=.97,await m(!0);for(let[v,M]of l.entries()){M.tracks=new Map;for(let S of M.plan.meshStats){let A=h.get(S.id);S.added=A.width-A.old,S.error=A.fit?.errors?.[v]??A.fit?.error;let{offset:w,old:E,width:T,values:R}=A;M.tracks.set(S.id,{offset:w,old:E,width:T,values:R})}}return l}finally{r.changeMotion(d),r.poseAt(o),r.e.ch_reset(),ht(r.regions,u),++r.shapeVersion}}async function Ia(r,e={}){let{motion:t=r.motion,fps:n=30,loop:i=!1,signal:s}=e;if(s?.aborted)throw new DOMException("Bake cancelled.","AbortError");let a=si(r,{motion:t,fps:n,loop:i,compression:e.compression}),o=new sn(r.source),[c]=await Xc(r,o,[a],a,e),{animation:l,input:h,times:d,tracks:u}=c;if(await jc(r,o,u),s?.aborted)throw new DOMException("Bake cancelled.","AbortError");a.sway&&_g(r,o.doc,l,o,d,h);for(let[f,g]of u)on(l,f,"weights",h,o.floats(g.values));o.doc.animations.unshift(l);let p=o.finish();return a.fit=await Ea(r,p,o.doc,[c],a.meshStats,e),e.onProgress?.(1,"Ready"),{blob:p,clipName:l.name,plan:a}}function wd(r){return r.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9_-]+/g,"-").slice(0,65).replace(/^-+|-+$/g,"")||"clip"}function qc(r,e,t){let n="SoftLab-"+wd(r.replace(/\.glb$/i,""));return e==null?n+".zip":n+"-"+String(e+1).padStart(2,"0")+"-"+wd(t)+".glb"}function ka(r,e){let t=pl(r),n=new Map,i=new Map,s,a;try{if(!e)throw Error("Turn on All physics in Regions before baking.");if(!en(r.regions)&&!Qn(r.regions)&&!r.regions.garments.size&&!r.regions.surface?.muted&&!r.regions.items.some(c=>c.count&&(c.enabled||r.regions.profiles.entries.size)))throw Error("Paint or enable at least one region before baking.");r.regions.profiles.entries.size||(s=ii(r))}catch(c){a=c.message}let o=r.clips.map((c,l)=>{let h="clip-"+l,d=Re(r,h),u=r.blenderLink?.target?.clips?.[l],{matchedEnds:p,blendTrack:f}=sr(r,h),g=p?ir(c):"Blend keys differ",b=c.name||"Animation "+(l+1),m=d?.id,y=r.regions.blendTracks.some(C=>C.id.startsWith("clip:")&&C.id.replace(/^clip:[0-9]+:/,"")===c.name),_=!!u&&!u.id||y,x=r.regions.bakeRecords.find(C=>C.id===m),v=r.regions.profiles.forId(m),M=r.regions.forMotion(h).filter(C=>C.enabled&&C.count),S=M.map(C=>[Le.map(U=>C.parameters[U]),Ge(C)?.id||""]),A=r.regions.clothingFor(h),w=Ac({surface:A,surfaceStats:r.regions.surfaceStats,pinKey:r.regions.pinKey}),E=JSON.stringify([M.map(C=>C.color),S,w]);n.has(E)||n.set(E,hn(["softlab-1.21.0",t,...w,...M.flatMap((C,U)=>[C.values,...S[U]])]));let T=n.get(E),R=s;if(!R&&!a){let C=rr(r,h),U=C.map(F=>F.color).join("");if(!i.has(U)){let F=ii(r,C);delete F.coverage,i.set(U,F)}R=i.get(U)}let N=hn([T,m,fl(c),f||null]);return{index:l,motion:h,id:m,unknown:_,label:b,duration:c.duration,mismatch:g,previous:x,signature:N,clothing:A?A.muted?"Clothing muted":r.regions.garments.get(m)?.enabled?"Clothing override":"Clothing":"",overridden:!!v,activeRegions:M.length,geometry:R,keys:f?.keys.length||0,filename:qc(r.fileName,l,b),dest:u,unassigned:y}});return{geometry:s,error:a,clips:o}}function Pa(r,e,t,n,i,s){if(e.error)throw Error(e.error);let a=Object.freeze({motion:t.motion,fps:n,compression:i,loop:!!s&&!t.mismatch}),o=si(r,a,t.geometry||e.geometry);if(!t.id)throw Error("Check the duration of this source animation.");let c=hn([t.signature,n,i,o.closed]);return Object.freeze({index:t.index,label:t.label,id:t.id,options:a,recipe:c,filename:t.filename,samples:o.samples,shapes:o.shapes,compressed:o.compressed,expanded:o.expanded*o.shapes*24,closed:o.closed})}function Sd(r,e,t,n,i){if(!e||!e.id||r.unknown||i?.detached)return"Needs review";if(!t)return r.dest?.replacing||i?.staged?.includes(e.index)?"Needs review":"New";if(t.id!==e.id)return"Needs review";if(t.recipe!==e.recipe)return"Needs rebake";let s=n?.blob&&!n.failed&&n.job.recipe===e.recipe&&n.job.filename===t.result,a=i?.online&&(i.receipts?.[e.index]||r.dest?.applied)===t.result;return s||a?"Current":"Needs review"}function Kc(r){let e=r.profiles.view(r.items,null).map(i=>({...i,values:i.count?i.values.slice():null,parameters:Object.freeze({...i.parameters}),undo:[],redo:[]})),t=new $n(e,r.profiles.save(r.items)),n=Object.assign(Object.create(Object.getPrototypeOf(r)),r,{profiles:t,baseSurface:structuredClone(r.baseSurface),garments:structuredClone(r.garments),surfaceStats:r.surfaceStats&&{...r.surfaceStats,styles:structuredClone(r.surfaceStats.styles)},pins:r.pins?.slice(),pinUndo:[],pinRedo:[],items:e,blendTracks:ln(r.blendTracks),animated:null,onChange:null,projectChanged:null,lastBatch:null});return t.activate(e,Re(r.rig)?.id),n.surface=n.clothingFor(r.rig.motion),n}async function Ad(r,e,{send:t=!1,signal:n,returnTime:i=0,event:s=()=>{},before:a=async()=>{},bake:o=Ia,verifyClothing:c=!1}={}){let l=Array.from(e),h=r.regions,d=r.motion,u={done:0,failed:0,stopped:0},p=Kc(h),f=r.blenderLink;async function g(b,m){let y=(A,w)=>s({job:b,number:m,type:"progress",value:A,stage:w});y(0,"Preparing");let{blob:_,plan:x,clipName:v}=await o(r,{...b.options,returnTime:i,signal:n,onProgress:y,verifyClothing:c}),M={job:b,size:_.size,name:v,shapes:x.totalShapes??x.meshStats.reduce((A,w)=>A+w.added,0),rms:x.error,blob:_,fit:x.fit},S=b.filename;if(t&&!n?.aborted){y(1,"Sending to Blender");try{let A=await f.send(_,x.fps,x.closed,x.idx);S=A.id,f.staged=[...new Set([...f.staged||[],x.idx])],f.receipts={...f.receipts,[x.idx]:A.id},M.receipt=S,M.blob=null}catch(A){M.failed=!0,s({job:b,number:m,type:"failed",result:M,message:A.message+" Save the GLB or retry."}),u.failed++;return}}gr(h,{id:b.id,recipe:b.recipe,loop:b.closed,fps:b.options.fps,quality:b.options.compression,result:S}),u.done++,s({job:b,number:m,type:"done",result:M})}try{t&&await f.sync?.flush(),r.regions=p,p.compile();for(let[b,m]of l.entries()){if(n?.aborted||(await a(m,b),n?.aborted))break;try{await g(m,b)}catch(y){if(n?.aborted)break;u.failed++,s({job:m,number:b,type:"failed",message:y.message||"Could not bake this clip."})}await new Promise(y=>setTimeout(y,0))}return u.stopped=l.length-u.done-u.failed,u}finally{r.regions=h,r.motion!==d&&r.changeMotion(d),r.poseAt(i),h.compile(),r.e.ch_reset(),t&&await f.sync?.flush()}}async function Ed(r,e,t,n,i,s){let a=await r.sourceAccessor(e.input),o=await r.sourceAccessor(e.output),c=e.interpolation==="STEP",l=e.interpolation==="CUBICSPLINE",h=l?3:1;if(!t||a.itemSize!==1||o.itemSize!==1||!a.count||o.count!==a.count*t*h)throw Error("Invalid expression sampler on a selected mesh.");let d=m=>a.getX(m),u=new Set(n);for(let m=0;m<a.count;++m){let y=d(m);u.add(y),c&&m&&u.add(Math.fround(y-Math.min(1e-4,(y-d(m-1))/2)))}let p=Float32Array.from(u).sort(),f=new Float32Array(p.length*h*s),g=0,b=0;for(let m=0;m<p.length;++m){let y=p[m];for(;g+1<a.count&&d(g+1)<=y;)g++;for(;b+1<n.length&&n[b+1]<=y;)b++;let _=(m*h+(l?1:0))*s,x=Math.min(g+1,a.count-1),v=d(x)-d(g),M=!v||c?0:Math.max(0,(y-d(g))/v);for(let w=0;w<t;++w){let E=(g*h+(l?1:0))*t+w,T=E+h*t,R=o.getX(E);if(M===0){f[_+w]=R,l&&y===d(g)&&(g&&(f[_+w-s]=o.getX(E-t)),x!==g&&(f[_+w+s]=o.getX(E+t)));continue}let N=o.getX(T)-R;if(!l)f[_+w]=R+N*M;else{let C=v*o.getX(E+t),U=v*o.getX(T-t),F=3*N-2*C-U,B=C+U-2*N;f[_+w]=R+M*(C+M*(F+M*B));let D=(C+M*(2*F+3*M*B))/v;f[_+w-s]=f[_+w+s]=D}}let S=Math.min(b+1,n.length-1),A=S===b?0:(y-n[b])/(n[S]-n[b]);for(let w=t;w<s;++w){let E=i[b*s+w],T=i[S*s+w];if(f[_+w]=E+(T-E)*A,l&&m){let R=_+w-3*s,N=(f[_+w]-f[R])/(y-p[m-1]);f[_+w-s]=f[R+s]=N}}}return{times:p,values:f,interpolation:l?"CUBICSPLINE":"LINEAR"}}var Jc=1024**2,Yc=new WeakMap,ut=(r,e)=>{if(!r)throw Error(e)},Zi=r=>{if(r?.aborted)throw new DOMException("Combined bake cancelled.","AbortError")},ri={cap:64,error:2};function Qc(r){return"SoftLab-"+(r.split(/[\\/]/).pop().replace(/\.glb$/i,"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9_-]+/g,"-").slice(0,96).replace(/^-+|-+$/g,"")||"Character")+"-Combined.glb"}function wg(r){return Yc.has(r)||Yc.set(r,new sn(r.source).doc),Yc.get(r)}function Zc(r,e,t={},n){let{cap:i,error:s}={...ri,...t};if(ut(Number.isInteger(i)&&i>=1&&i<=512,"Choose 1\u2013512 new shapes per mesh."),ut([1,2,5].includes(s),"Choose an available RMS error limit."),ut(e.length>0,"Select at least one source animation."),r.regions.profiles.entries.size){let R=new Map;for(let N of e)for(let C of rr(r,N.options.motion))R.set(C.color,C);n=ii(r,R.values())}else n??(n=ii(r));let a=wg(r),o=new Set,c=e[0].options.fps,{expanded:l,nodes:h,affected:d,previous:u,old:p,active:f}=n,g=e.map(R=>{let N=si(r,R.options,n);return ut(N.idx===R.index&&N.idx>=0&&!o.has(N.idx)&&a.animations[N.idx]&&N.fps===c,"Choose distinct source animations at the same sample rate."),o.add(N.idx),N.exact=R.options.compression==="exact",N.originalCounts=u,N.expressions=new Map,N}),b=g.reduce((R,N)=>R+N.samples,0),m=g.reduce((R,N)=>R+(N.exact?N.shapes:0),0),y=g.reduce((R,N)=>R+N.shapes,0),_=g.reduce((R,N)=>R+(N.compressed?1:N.shapes),0),x=Math.max(...g.map(R=>R.samples)),v=b*d.size+a.animations.length*d.size,M=p*(b+a.animations.length),S=new Map(g.map(R=>[R.idx,R]));for(let[R,N]of a.animations.entries())for(let C of N.channels){if(C.target.path!=="weights"||!d.has(C.target.node))continue;let U=N.samplers[C.sampler],F=a.accessors[U.input].count,B=U.interpolation==="CUBICSPLINE"?3:1,D=F*B;v+=D-1,M+=(D-1)*u.get(C.target.node),x=Math.max(x,D);let V=S.get(R);if(V){let P=(V.samples+F*(U.interpolation==="STEP"?2:1))*B;v+=P-V.samples,M+=(P-V.samples)*u.get(C.target.node),x=Math.max(x,P),V.expressions.set(C.target.node,U)}}let A=Math.min(i,Math.floor(18e6/l),Math.floor((12e6-M)/v),Math.floor(6e6/x)-Math.max(...u.values()));ut(A>=1,"The combined mesh or animation tracks exceed the memory budget. Select fewer clips or bake separate GLBs.");let w=g.filter(R=>!R.exact);ut(m<=A&&(!w.length||m<A),"Exact clips need "+m+" new shapes per mesh. The available limit is "+A+". Choose Auto or Compressed, raise the cap or use separate GLBs.");let E=_>A;ut(!E||A-m>=2,"Allow at least two new shapes for shared compression or choose separate GLBs.");let T=Math.min(A,y);return{plans:g,flexible:w,geometry:n,active:f,fps:c,samples:b,cap:i,error:s,limit:A,exact:m,separate:y,fit:E,ceiling:T,meshStats:[...h.values()].map(R=>({...R,added:T})),expanded:T*l*24,tracks:(p+T*h.size)*(a.animations.length+e.length),originalClips:a.animations.length,old:p,maxValues:M+v*T}}function Sg(r){let{flexible:e,active:t,limit:n,exact:i,geometry:s}=r,a=0,o=e.map(d=>{let u=a;return a+=d.frames,{start:u,end:a,tolerance:d.tolerance}}),c=Math.min(192,n-i),l=Math.min(a,Math.floor(c*an/(an+1))),h=Math.min(l*2+8,Math.floor(192*Jc/(12*t)),Math.floor(18e6/(a*s.affected.size)));return l=Math.min(l,h),ut(l>0,"Not enough memory for shared compression. Select fewer clips or use separate GLBs."),{frames:a,samples:a,modes:l,sketch:h,ranges:o,cached:t*a*12<=48*Jc,compressed:!0,closed:!1,affected:s.affected,originalCounts:s.previous,coverage:s.coverage}}function Ag(r){let e=new Map;for(let s of r.flexible)e.has(s.maskKey)||e.set(s.maskKey,[]),e.get(s.maskKey).push(s);let t=r.plans.filter(s=>s.exact).map(s=>[[s],s]),n=r.limit-r.exact,i=e.size;for(let s of e.values()){let a=Math.floor(n/i--);ut(a>=2,"Raise the shape cap to keep different animation masks independent."),t.push([s,Sg({...r,flexible:s,limit:a,exact:0})]),n-=a}return t}function Eg(r,e){let t=new Set(["RESET"]);for(let[n,i]of r.animations.entries()){let s=(i.name||"").replace(/[\\/:,[\]\x00-\x1f]/g,"_").trim();i.name=Qi(s||"Animation_"+(n+1),t)}for(let n of e)n.animation.name=Qi(r.animations[n.plan.idx].name+"_Baked",t)}async function Td(r,e,t,n){let{signal:i,onProgress:s=()=>{},returnTime:a=0}=n,{plans:o,flexible:c,geometry:l,limit:h}=e,d=new sn(r.source),u=d.doc,p=t?Ag(e):o.map(E=>[[E],E]),f=new Map,g=new Map(l.previous),b=0;for(let[E,T]of p){Zi(i);let R=T.ranges?"Shared shapes":E[0].sourceName,N=(U,F)=>s(.92*(b+U*E.length)/o.length,R+" \xB7 "+F);N(0,"Preparing");let C=await Xc(r,d,E,T,{signal:i,onProgress:N,returnTime:a,verifyClothing:n.verifyClothing});for(let U of C)f.set(U.plan.idx,U);for(let[U,F]of C[0].tracks){let B=F.width-F.old;if(ut(g.get(U)===F.offset,"Unexpected mesh target order. Use separate GLBs."),F.offset-F.old+B>h){if(!t)return null;throw Error("The shared shapes exceed the available target budget.")}g.set(U,F.offset+B)}b+=C.length}let m=o.map(E=>f.get(E.idx));Eg(u,m);let y=null;for(let E of m)for(let T of E.plan.meshStats){let R=T.error??0;ut(Number.isFinite(R),"Unable to measure the compression error on "+T.name+"."),(!y||R>y.error)&&(y={name:E.animation.name,mesh:T.name,error:R})}ut(y.error<=e.error/100,y.name+" \xB7 "+y.mesh+" reached "+(y.error*100).toFixed(2)+"% RMS, over the "+e.error+"% limit. Raise the shape cap, use High detail or export separate GLBs.");let _=[...l.nodes.values()].map(E=>({...E,added:g.get(E.id)-E.old})),x=new Map(_.map(E=>[E.id,{old:E.old,width:g.get(E.id)}]));s(.93,"Preserving the source animations"),await jc(r,d,x),Zi(i);for(let[E,T]of m.entries()){let{plan:R,input:N,animation:C,tracks:U,row:F}=T;for(let[B,D]of U){let{old:V,width:P,offset:G,values:W}=D,Q=g.get(B),j=new Float32Array(Q*R.samples);for(let Z=0;Z<R.samples;++Z){let I=(F+(R.closed&&Z===R.frames?0:Z))*P;V&&j.set(W.subarray(I,I+V),Z*Q),j.set(W.subarray(I+V,I+P),Z*Q+G)}let $=R.expressions.get(B);if($){let Z=await Ed(r,$,V,T.times,j,Q);on(C,B,"weights",d.floats(Z.times),d.floats(Z.values)),C.samplers.at(-1).interpolation=Z.interpolation}else on(C,B,"weights",N,d.floats(j))}s(.94+.05*(E+1)/m.length,"Writing "+C.name),await new Promise(B=>setTimeout(B,0)),Zi(i)}u.animations=[...m.map(E=>E.animation),...u.animations];let v=d.finish();ut(v.size<=384*Jc,"The combined file exceeds 384 MiB. Export separate GLBs.");let M=m.map(({plan:E,animation:T,tracks:R})=>({index:E.idx,name:T.name,samples:E.samples,closed:E.closed,fps:E.fps,duration:E.duration,shared:t&&!E.exact,meshes:E.meshStats.map(N=>({...N,offset:R.get(N.id).offset}))})),S=_.reduce((E,T)=>E+T.vertices*T.added*24,0),A=_.reduce((E,T)=>E+T.added,0),w=await Ea(r,v,u,m,_,n);return{blob:v,filename:Qc(r.fileName),clips:M,meshStats:_,worst:y,shared:t,expanded:S,fit:w,originalClips:e.originalClips,tracks:(e.old+A)*u.animations.length}}async function Rd(r,e,t={}){Zi(t.signal);let n=r.regions,i=r.motion,s=t.returnTime??0,a=Kc(n);try{r.regions=a,a.compile();let o=Zc(r,e,t),c=null;return o.fit||(c=await Td(r,o,!1,t)),c||(Zi(t.signal),t.onProgress?.(0,"Fitting the selected clips into one shape budget"),c=await Td(r,o,!0,t)),Zi(t.signal),t.onProgress?.(1,"Ready"),c}finally{r.regions=n,r.motion!==i&&r.changeMotion(i),r.poseAt(s),n.compile(),r.e.ch_reset(),++r.shapeVersion}}var Tn=r=>document.getElementById(r),$c=r=>r>1e6?(r/1e6).toFixed(2)+" MB":(r/1e3).toFixed(1)+" kB",ar=r=>r===null?"out of range":r.toFixed(2)+" mm";function $i(){Tn("fitReport").hidden=!0,Tn("fitResults").replaceChildren(),Tn("fitResults").dataset.count="0",Tn("fitResults").dataset.warnings="0"}function or(r){if(!r)return;let e=Tn("fitResults"),t=(s,a="p",o=!1)=>{let c=document.createElement(a);c.textContent=s,c.classList.toggle("warning",o),e.append(c)},n=Number(e.dataset.warnings||0);r.warning&&(t(r.warning,"strong",!0),++n);for(let s of r.clips)if(t(s.name+(s.muted?" \xB7 Clothing muted, check skipped":" \xB7 "+s.keys+" keys + "+s.midpoints+" midpoints"),"strong"),!s.muted){(s.invalid||s.inside)&&t(s.inside+" poses with detected intersections \xB7 "+s.invalid+" checks skipped","p",!0),(s.inside||s.invalid||s.parts.some(a=>a.below))&&++n;for(let a of s.parts)t(a.name+" \xB7 Minimum gap at keys "+ar(a.keys)+" \xB7 Between "+ar(a.midpoints)+" \xB7 Target "+ar(a.target)+(a.inside?" \xB7 "+a.inside+" poses inside":"")+(a.below?" \xB7 "+a.below+" poses below target, up to "+ar(a.loss)+" short at "+a.worstTime.toFixed(3)+" s":"")+(a.exportLoss!==null?" \xB7 Largest drop in minimum gap from simulation "+ar(a.exportLoss)+(a.exportLoss>=.005?" at "+a.exportTime.toFixed(3)+" s":""):"")+(a.pinned?" \xB7 Up to "+a.pinned+" locked below target":""),"p",!!a.below)}t("GLB "+$c(r.bytes)+" \xB7 New shape data by mesh","strong");for(let s of r.meshes)t(s.name+" \xB7 "+s.added+" shapes \xB7 "+$c(s.bytes)+" stored \xB7 "+$c(s.expanded)+" expanded");t("Local samples can miss fast crossings and folds. Inspect the motion before delivery.");let i=1+Number(e.dataset.count||0);e.dataset.count=String(i),e.dataset.warnings=String(n),Tn("fitSummary").textContent="Clothing checks \xB7 "+i+" GLB"+(i===1?"":"s")+(n?" \xB7 Review gaps or skipped checks":""),Tn("fitReport").hidden=!1,Tn("fitReport").open=!!n}var J=r=>document.getElementById(r),ai=r=>(r/1e6).toFixed(1)+" MB",Tg={auto:"Auto",compressed:"Compressed",high:"High detail",exact:"Exact"};function Ne(r,e,t=""){let n=document.createElement(r);return n.className=e,n.textContent=t,n}function La(r,e){let t=document.createElement("a");t.download=e,t.href=URL.createObjectURL(r),t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),15e3)}function Id(r,e){let t=J("batchPanel"),n=J("bakeDialog"),i=J("batchList"),s=J("batchRate"),a=J("batchQuality"),o=J("batchStart"),c=J("batchStatus"),l=J("batchProgress"),h=J("batchClose"),d=J("batchRetry"),u=J("batchResume"),p=J("batchZip"),f=J("combinedCap"),g=J("combinedError"),b=J("combinedSave"),m=!1,y=null,_=ri.cap,x=()=>({cap:_,error:+g.value}),v=()=>S.filter(O=>O.pick.checked),M=O=>JSON.stringify([x(),O.map(z=>[z.index,z.recipe])]),S=[],A,w,E,T,R=!1,N=new Map,C=new Map,U=new Map,F=()=>[...N.values()].filter(O=>O.blob),B=()=>!!(w||E),D=(globalThis.navigator?.deviceMemory||8)<=4?134217728/2:134217728;r.resetBakePrefs=()=>{C.clear(),U.clear(),s.value="30",a.value="auto",m=!1,_=ri.cap,f.value=String(_),g.value=String(ri.error)},r.releaseBakes=()=>{N.clear(),y=null,J("combinedResult").hidden=!0,J("combinedNames").replaceChildren(),r.resetBakePrefs(),S=[],A=null,R=!1,i.replaceChildren()};for(let O of J("bakeRate").options)s.add(O.cloneNode(!0));s.value="30";let V=O=>{for(let[z,K]of Object.entries(Tg))O.add(new Option(K,z))};V(a),r.batchPrefs={read(){return{batchTab:R,batch:{fps:+s.value,quality:a.value,...(m||_!==ri.cap||+g.value!==ri.error)&&{combined:{selected:m,...x()}},rows:C.size?r.rig.clips.map((O,z)=>({...C.get(z)})):[]}}},restore(O){if(r.resetBakePrefs(),R=!!O?.batchTab,!!O){if(O.batch.combined){let z=O.batch.combined;m=z.selected&&R,_=z.cap,f.value=String(_),g.value=String(z.error)}s.value=String(O.batch.fps),a.value=O.batch.quality,O.batch.rows.forEach((z,K)=>C.set(K,{...z}))}}};function P(O){let z=N.get(O.index);if(O.result.replaceChildren(),O.result.hidden=m||!z,!z)return;let K=z.job,re=[z.receipt?z.name:K.filename,K.options.fps+" fps",K.compressed?"Compressed":"Exact",K.closed?"Loop":"Once",z.shapes+" shapes",ai(z.size)];z.rms!=null&&re.push((z.rms*100).toFixed(2)+"% RMS");let ae=Ne("span","",re.join(" \xB7 "));if(O.result.append(ae),z.blob){let De=Ne("button","secondary",z.saved?"Save again":"Save GLB");De.type="button",De.setAttribute("aria-label","Save GLB "+K.filename),De.onclick=()=>{La(z.blob,K.filename),z.saved=!0,De.textContent="Save again",G()},O.result.append(De)}else O.result.append(Ne("strong","",z.receipt?"Sent":"Released"))}function G(){let O=F(),z=O.reduce((Y,re)=>Y+re.size,0),K=Oa(O);J("batchSaves").hidden=m||O.length===0,p.hidden=O.length<2||!K,p.disabled=!!E||!!w&&!T,p.textContent=E?"Packing\u2026":"Download ZIP ("+O.length+")",J("batchSize").textContent=ai(z)+(K?" \xB7 All available GLBs":" \xB7 Save each GLB separately"),u.hidden=!T,u.disabled=!!E||O.some(Y=>!Y.saved)}function W(O){let z=v(),K=z.map(ae=>ae.job),Y=J("batchEstimate");J("combinedBudget").hidden=!0,o.textContent="Export one GLB ("+z.length+")",o.disabled=!0;let re=y&&!O&&y.key===M(K);if(y&&(J("combinedResult").dataset.old=String(!re),J("combinedSize").textContent=(re?"Exported":"Previous export")+" \xB7 "+y.filename+" \xB7 "+ai(y.blob.size)),!z.length){Y.textContent="Select the source animations to bake.";return}try{if(O)throw Error("Fix or uncheck the blocked clips. This file needs every selected clip.");if(!f.validity.valid||!f.value)throw Error("Choose 1\u2013512 new shapes per mesh.");let ae=Zc(r.rig,K,x(),A.geometry),De=ae.limit<_?" Memory limits the cap to "+ae.limit+".":"";Y.textContent=ae.samples.toLocaleString()+" samples \xB7 "+ae.originalClips+" original + "+z.length+" baked \xB7 "+(ae.fit?"Shared compression needed.":ae.separate>ae.limit?"Shared compression if needed.":"Separate shape ranges.")+De,J("combinedTotals").textContent="Estimate \xB7 up to +"+ae.ceiling+" shapes/mesh \xB7 "+ai(ae.expanded)+" expanded \xB7 "+ae.tracks.toLocaleString()+" shape tracks",J("combinedMeshes").replaceChildren(...ae.meshStats.map(Oe=>Ne("div","",Oe.name+" \xB7 "+Oe.old+" existing + up to "+Oe.added+" physics \xB7 "+ai(Oe.added*Oe.vertices*24)))),J("combinedBudget").hidden=!1,o.disabled=!1}catch(ae){Y.dataset.error="true",Y.textContent=ae.message+" Use Batch for individual files."}}function Q(){if(t.hidden||!A||B())return;let O=r.rig,z=O.blenderLink,K=0,Y=0,re=0,ae=0,De=0,Oe=0;J("batchEstimate").dataset.error="false",J("combinedResult").hidden=!m||!y,J("batchIntro").textContent=m?"Download "+Qc(O.fileName)+" with one rig, all source clips and a _Baked version of each checked clip. Play the baked clips in Godot\u2019s AnimationPlayer.":e()?z?.canApply&&!z.detached?"Each clip goes to the Blender sidebar. Review the targets there before choosing Apply Selected.":"Each clip goes to the Blender sidebar. Choose a result there to import as a new copy.":"Bake one GLB per clip. Save each result or download a ZIP of all available files up to 128 MiB.";for(let ye of S){let{clip:_e,pick:$e,mode:ts,loop:ns,index:Ct,detail:It,state:gt,error:dr}=ye,ur=ts.value||a.value;C.set(Ct,{checked:$e.checked,mode:ts.value,loop:ns.checked});let Rn=O.regions.bakeRecords.find(ci=>ci.id===_e.id),Ve=[_e.duration.toFixed(2)+" s"];_e.overridden&&Ve.push("Override"),_e.clothing&&Ve.push(_e.clothing),!_e.activeRegions&&!_e.clothing&&Ve.push("No active regions"),ye.job=null;let Cn="";try{ye.job=Pa(O,A,_e,Number(s.value),ur,ns.checked);let ci=ye.job;Ve.push(ci.samples+" samples",ci.compressed?"Compressed":"Exact"),_e.keys&&Ve.push(_e.keys+" blend keys")}catch(ci){Cn=ci.message}_e.mismatch&&Ve.push("Once"),_e.unassigned&&Ve.push("Unassigned older blend keys"),!m&&e()&&_e.dest&&(_e.dest.kind==="AMBIGUOUS"?Ve.push("Import copy only"):_e.dest.kind==="ACTION"&&Ve.push("Slot "+_e.dest.slot),_e.dest.replacing&&Ve.push("Existing bake")),!m&&e()&&z?.staged?.includes(Ct)&&Ve.push("Pending in Blender"),ye.current=Sd(_e,ye.job,Rn,N.get(Ct),z);let Kd=ye.job&&y?.recipes.get(Ct)===ye.job.recipe;if(m&&(ye.current=Kd?"Exported":"Ready"),ye.result.hidden=m||!N.has(Ct),gt.textContent=Cn?"Blocked":!m&&ye.failure?"Failed":ye.current,gt.dataset.kind=Cn||!m&&ye.failure?"blocked":["Current","Exported"].includes(ye.current)?"ok":"",gt.title=ye.current==="Needs review"?"The source or previous output could not be verified. Check this clip before baking.":"",It.textContent=Ve.join(" \xB7 "),dr.textContent=Cn||!m&&ye.failure||"",ye.retry.hidden=m||!ye.failure||!ye.job,ye.failure&&ye.job&&De++,!!$e.checked){if(K++,Cn){Y++;continue}e()&&z?.staged?.includes(Ct)&&Oe++,re+=ye.job.samples,ae+=ye.job.expanded}}J("batchCount").textContent=K+" of "+S.length+" selected";let rt=K-Y;J("batchEstimate").textContent=(rt?rt+" ready \xB7 "+re.toLocaleString()+" samples \xB7 Up to "+ai(ae)+" expanded shapes on import.":"Select at least one ready clip.")+(Y?" Skipping "+Y+" blocked.":"")+(Oe?" Sending replaces "+Oe+" pending result(s).":""),o.disabled=!rt,o.textContent="Bake selected ("+rt+")",d.hidden=m||!De,d.textContent="Retry failed ("+De+")",m&&W(Y),G()}function j(){c.textContent="",c.dataset.error="false",l.hidden=!0,Q()}function $(){let O=r.rig;A=ka(O,J("enableRig").checked);let z=A.clips.filter(K=>K.previous);!C.size&&z.length&&(s.value=String(z[0].previous.fps),a.value=z[0].previous.quality),S=A.clips.map(K=>{let Y=K.index,re=C.get(Y),ae=K.previous,De=Ne("div","batchRow"),Oe=Ne("label","batchSource"),rt=Ne("input","batchPick");rt.type="checkbox",rt.checked=re?.checked??!0;let ye=Ne("span","batchTitle"),_e=Ne("strong","",Y+1+" \xB7 "+K.label);_e.title=K.label;let $e=Ne("span","batchDetail");ye.append(_e,$e),Oe.append(rt,ye);let ts=Ne("div","batchOptions"),ns=Ne("span","batchState"),Ct=Ne("label","batchLoop"),It=Ne("input","");It.type="checkbox",It.disabled=!!K.mismatch,It.checked=!It.disabled&&(re?.loop??ae?.loop??!0),It.setAttribute("aria-label","Loop "+_e.textContent),Ct.title=K.mismatch?"Loop unavailable \xB7 "+K.mismatch:"Seamless loop",Ct.append(It,"Loop");let gt=Ne("select","batchMode");gt.setAttribute("aria-label","Quality for "+_e.textContent),gt.add(new Option("Default","")),V(gt),gt.value=re?.mode??(ae&&ae.quality!==a.value?ae.quality:"");for(let Cn of[rt,It,gt])Cn.onchange=j;let dr=Ne("div","batchResult"),ur=Ne("div","batchError"),Rn=Ne("button","secondary","Retry");Rn.type="button",Rn.hidden=!0,ts.append(ns,Ct,gt),De.append(Oe,ts,ur,Rn,dr);let Ve={index:Y,el:De,clip:K,pick:rt,mode:gt,loop:It,result:dr,detail:$e,error:ur,state:ns,retry:Rn,failure:U.get(Y)};return Rn.onclick=()=>ne([Ve]),P(Ve),Ve}),i.replaceChildren(...S.map(K=>K.el))}function Z(O,z=!1){B()||(R=O,m=O&&z,c.textContent="",c.dataset.error="false",J("bakeDestination").hidden=m||!r.rig.blenderLink,J("combinedOptions").hidden=!m,J("combinedBudget").hidden=!0,J("batchChanged").hidden=m,n.classList.toggle("combinedOpen",m),n.classList.toggle("batchOpen",O),J("singleTab").setAttribute("aria-pressed",String(!O)),J("batchTab").setAttribute("aria-pressed",String(O&&!m)),J("combinedTab").setAttribute("aria-pressed",String(m)),J("singleBake").hidden=n.querySelector(".bakeSummary").hidden=O,t.hidden=!O,O&&!A&&$(),Q())}function I(){let O=B();J("verifyClothing").disabled=O,J("combinedTab").disabled=b.disabled=f.disabled=g.disabled=O;for(let z of["bakeToFile","bakeToBlender","singleTab","batchTab","batchAll","batchNone","batchChanged"])J(z).disabled=O;for(let z of S)z.pick.disabled=z.mode.disabled=z.retry.disabled=O,z.loop.disabled=O||!!z.clip.mismatch;s.disabled=a.disabled=O,d.disabled=O,o.hidden=O,h.textContent=O?"Stop":"Close",l.hidden=!O,r.baking=O,G()}function H(){return B()?E?(E.abort(),!0):(w?.abort(),c.textContent=m?"Cancelling the combined file\u2026":"Stopping\u2026 Completed results stay available.",T?.(),!0):!1}async function X(O){let K=F().reduce((Y,re)=>Y+re.size,0);!K||K+r.rig.source.byteLength<=D||(await new Promise(Y=>{T=Y,c.textContent="Paused before \u201C"+O.label+"\u201D to free memory. Save every available GLB, then choose Saved \xB7 Continue to release these files.",G()}),T=null,G())}u.onclick=()=>{if(!(!T||u.disabled)){for(let O of F())O.blob=null,P(S[O.job.index]);T()}};async function ne(O){if(B())return;Q();let z=O.filter(Y=>Y.job).map(Y=>Y.job);if(!z.length)return;let K=e();w=new AbortController;for(let Y of z){let re=S[Y.index];re.failure=null,U.delete(Y.index),re.state.dataset.kind=re.error.textContent="",re.state.textContent="Queued",re.retry.hidden=!0}l.value=0,c.textContent="Preparing "+z.length+" clips\u2026",$i(),I();try{let Y=await Ad(r.rig,z,{verifyClothing:J("verifyClothing").checked,send:K,signal:w.signal,returnTime:r.time,before:X,event({job:re,number:ae,type:De,result:Oe,value:rt,stage:ye,message:_e}){let $e=S[re.index];if(De==="progress"){$e.state.textContent=Math.round(rt*100)+"%",l.value=(ae+rt)/z.length,c.textContent=ae+1+" / "+z.length+" \xB7 "+re.label+" \xB7 "+ye+" \xB7 "+$e.state.textContent;return}Oe&&(or(Oe.fit),N.set($e.index,Oe),P($e),G()),$e.state.textContent=De==="done"?"Complete":"Failed",$e.state.dataset.kind=De==="done"?"ok":"blocked",_e&&($e.error.textContent=$e.failure=_e,U.set(re.index,_e),r.lastError=Oe?.failed?"SEND":"BAKE")}});c.textContent=Y.done+" completed \xB7 "+Y.failed+" failed \xB7 "+Y.stopped+" stopped."+(Y.done&&K?" Review returned clips in Blender.":"")+(F().length?" Save your GLBs before changing characters or closing the page.":"")}catch(Y){c.textContent=Y.message||"Batch stopped. Save the completed GLBs."}finally{w=null,T=null,I(),r.view.pickKey=null,r.view.dirty=!0,Q()}}function ee(O){let{clips:z,meshStats:K,expanded:Y,worst:re}=O;J("combinedStats").textContent=z.length+" baked \xB7 "+O.originalClips+" original \xB7 "+(O.shared?"Shared compression":"Separate ranges")+" \xB7 "+ai(Y)+" expanded \xB7 "+O.tracks.toLocaleString()+" shape tracks \xB7 "+(re.error?"Largest RMS error "+(100*re.error).toFixed(2)+"% on "+re.name+" / "+re.mesh:"No compression error"),J("combinedNames").replaceChildren(...z.map(ae=>Ne("div","",ae.name+" \xB7 "+ae.fps+" fps \xB7 "+ae.samples+" samples \xB7 "+(ae.closed?"Loop":"Once"))),...K.map(ae=>Ne("div","",ae.name+" \xB7 "+ae.old+" existing + "+ae.added+" physics")))}async function we(){if(B()||(Q(),o.disabled))return;let O=v().map(z=>z.job);w=new AbortController,I(),l.value=0,c.dataset.error="false",c.textContent="Preparing the selected clips\u2026",$i();try{let z=await Rd(r.rig,O,{verifyClothing:J("verifyClothing").checked,...x(),signal:w.signal,returnTime:r.time,onProgress(K,Y){l.value=K,c.textContent=Y+" \xB7 "+Math.round(K*100)+"%"}});y={...z,key:M(O),recipes:new Map(O.map(K=>[K.index,K.recipe]))},ee(y),or(z.fit),La(z.blob,z.filename),c.textContent="Download requested. In Godot, play "+z.clips[0].name+" in AnimationPlayer."}catch(z){let K=z.name==="AbortError";c.dataset.error=String(!K),K||(r.lastError="BAKE"),c.textContent=K?"Export cancelled. No partial file was saved.":z.message+" Choose Batch to export separate files."}finally{w=null,I(),r.view.pickKey=null,r.view.dirty=!0,Q()}}b.onclick=()=>{y&&La(y.blob,y.filename)},f.oninput=()=>{f.validity.valid&&f.value&&(_=+f.value),j()},f.onchange=()=>{f.value=String(_),j()},g.onchange=j,p.onclick=async()=>{if(p.disabled||E)return;let O=F(),z=l.value,K=c.textContent;E=new AbortController,I(),c.textContent="Packing GLBs\u2026";try{let Y=await hl(O,E.signal,re=>{l.value=re});La(Y,qc(r.rig.fileName));for(let re of O)re.saved=!0;c.textContent=K}catch(Y){c.textContent=T?K:Y.name==="AbortError"?"ZIP cancelled. GLBs are still available.":"Could not create the ZIP. Save each GLB separately."}finally{l.value=z,E=null,I(),Q()}},J("singleTab").onclick=()=>Z(!1),J("batchTab").onclick=()=>Z(!0),J("combinedTab").onclick=()=>Z(!0,!0);for(let O of["batchAll","batchNone","batchChanged"])J(O).onclick=()=>{for(let z of S)z.pick.checked=O==="batchAll"||O==="batchChanged"&&z.current!=="Current";j()};return s.onchange=a.onchange=j,o.onclick=()=>m?we():ne(v()),d.onclick=()=>ne(S.filter(O=>O.failure)),h.onclick=()=>{H()||n.close()},{refresh:Q,stop:H,open(){let O=r.rig.clips.length;J("bakeTabs").hidden=!O,J("batchTab").textContent="Batch ("+O+")",c.textContent="",Z(R&&!!O,m)},close(){A=null,S=[],i.replaceChildren()}}}var ie=r=>document.getElementById(r);function Ld(r,e){let t=r.clips.length>1?"-"+e.replace(/[^a-zA-Z0-9._-]+/g,"-").slice(0,80):"-Baked";return r.fileName.replace(/\.glb$/i,"")+t+".glb"}function kd(r,e,t,n=t.outputName){if(!e)return Ld(r,n)+" \xB7 Use Save project to keep the character and paint editable.";let i=r.blenderLink,s=i.staged?.includes(t.idx<0?n:t.idx)?" Sending again replaces the pending result for this clip.":"";if(!i.canApply||i.detached)return(i.detached?"Scene changed. Resend the character or use ":"")+"Import as New Copy \xB7 "+n+"."+s;let a=i.target?.clips[t.idx];if(a?.kind==="AMBIGUOUS")return"Multiple slots match. Use Import as New Copy or resend with Timeline."+s;let o=a?.kind==="ACTION"?"Action "+a.label+" \xB7 Slot "+a.slot:a?.label||t.sourceName,c=a?.replacing||t.idx<0&&i.target?.tests?.includes(t.sourceName);return[i.target?.rig,o].filter(Boolean).join(" \xB7 ")+(c?" \xB7 Existing bake at launch. Apply replaces it.":" \xB7 Confirm the target in Blender before applying.")+s}function Pd(r,e){let t=e!==void 0,n=r.meshStats,i=ie("bakeMeshes"),s=n.reduce((o,c)=>o+c.vertices*c.added*24,0)/1e6,a=n.reduce((o,c)=>o+c.added,0);ie("bakeChecks").hidden=!1,ie("bakeTotals").textContent=(t?"Exported":"Estimate")+" \xB7 "+n.length+(n.length===1?" mesh \xB7 ":" meshes \xB7 ")+(t?"+":"up to +")+a+(a===1?" shape \xB7 ":" shapes \xB7 ")+(t?(e/1e6).toFixed(2)+" MB GLB":Math.ceil(s)+" MB expanded"),ie("shapeHeader").textContent=t?"Added":"Max added",i.replaceChildren();for(let o of n){let c=i.insertRow(),l=o.error==null?"\u2014":o.error<1e-4?"<0.01%":(o.error*100).toFixed(2)+"%";for(let h of[o.name,o.old,o.added,l])c.insertCell().textContent=h}if(ie("bakeFootnote").textContent=r.fps+" fps \xB7 "+r.samples+" samples \xB7 "+Math.ceil(s)+" MB estimated for new shape positions and normals on import. "+(r.compressed?"RMS estimates motion error after compression.":"Exact samples use no compression."),t&&r.contact){let o=r.contact;ie("bakeFootnote").textContent+=" Clothing moved in "+o.active+" samples. Peak push "+o.peak.toFixed(1)+" mm. "+o.limited+" samples hit the cap, "+o.invalid+" had skipped checks. Inspect the exported fit."}}function Nd(r){let e=ie("bakeDialog"),t=ie("bakeMotion"),n=ie("bakeRate"),i=ie("bakeCompression"),s=ie("bakeModeHint"),a=ie("bakeLoop"),o=ie("bakeStart"),c=ie("bakeCancel"),l=ie("bakeInfo"),h=ie("bakeProgress"),d=ie("bakeMessage"),u=ie("bakeDownload"),p=ie("bakeDestination"),f=ie("bakeToBlender"),g=ie("bakeToFile"),b=!1,m=!1,y=Id(r,()=>b),_=null,x,v;r.projectBake={read(){return{single:e.open?E():_,verifyClothing:ie("verifyClothing").checked,...r.batchPrefs.read()}},restore(C){_=C?.single||null,ie("verifyClothing").checked=!!C?.verifyClothing,x=r.rig.motion,r.batchPrefs.restore(C)}};function M(C){b=C,f.setAttribute("aria-pressed",String(b)),g.setAttribute("aria-pressed",String(!b)),ie("bakeAction").textContent=b?"Bake for Blender":"Bake & export",e.querySelector(".bakeSummary").textContent=b?r.rig?.blenderLink?.canApply?"Send a single clip to Blender. Choose Batch to bake multiple actions and apply them together.":"Send the GLB to Blender to import as a new copy. You can also download it here.":"Export a new GLB with animated blend shapes. The rig and original clips stay in the file."}f.onclick=()=>{b||(M(!0),N(),y.refresh())},g.onclick=()=>{b&&(M(!1),N(),y.refresh())};let S=null,A=!1,w=null,E=()=>({motion:t.value,fps:Number(n.value),loop:a.checked,compression:i.value}),T=()=>{if(w){let C=w;setTimeout(()=>URL.revokeObjectURL(C),3e4)}w=null,u.hidden=!0,u.removeAttribute("href"),c.textContent="Cancel",o.hidden=!1,h.hidden=!0},R=C=>{d.classList.add("error"),d.textContent=C,o.disabled=!0};function N(C=!1){T();let U=r.rig,F=U.clips[Number(t.value.split("-")[1])],{matchedEnds:B}=sr(U,t.value),D=F&&ir(F),V=B&&(t.value==="sway"||F?.duration&&!D);a.disabled=!V,(C||!V)&&(a.checked=!!V),ie("bakeLoopHint").textContent=V?"Warm up the simulation and match the first and last shapes.":B?F?"The first and last poses differ. Match the end keys on "+(D||"the pose")+" to loop.":"This motion plays once from rest.":"The blend ends at a different value. Match the start and end to allow looping.",d.classList.remove("error"),o.disabled=!1,l.textContent=s.textContent=ie("bakeTarget").textContent="",ie("bakeChecks").hidden=!0;try{if(!ie("enableRig").checked)throw Error("Turn on All physics in the Regions panel before baking.");let P=si(U,E());ie("bakeTarget").textContent=kd(U,b,P),Pd(P);let G=P.regionCount,W=i.value==="auto";s.textContent=P.compressed?(W?"Auto chose compression. ":"")+"Keep "+P.fps+" fps with up to "+P.shapes+" reusable shapes per mesh. "+(i.value==="high"?"High detail uses more memory.":"High detail can capture more complex motion."):(W?"Auto chose exact baking. ":"")+P.shapes+" new shapes per mesh, one per unique sample.",l.textContent=[P.duration.toFixed(2)+" s",P.samples+" samples",...G||!U.regions.surface?[G+" region"+(G===1?"":"s")]:[],...P.garmentMuted?["Clothing muted"]:P.garmentCount?[P.garmentCount+" fabric part"+(P.garmentCount===1?"":"s"),P.garmentOverride?"Clothing override":"Shared clothing"]:[],...U.regions.profiles.entries.size?[U.regions.profiles.forId(Re(U,t.value)?.id)?"Animation override":"Character defaults"]:[],P.blendTrack?P.blendTrack.keys.length+" blend key"+(P.blendTrack.keys.length===1?"":"s")+" ("+P.blendTrack.interpolation+")":"Static settings"].join(" \xB7 ");let Q=P.expanded*P.shapes*24/1e6;d.textContent=Q>110?"Large bake. Expanded shapes may use about "+Math.ceil(Q)+" MB on import. "+(P.compressed?"Fewer affected meshes use less memory.":"Try Compressed."):P.kick?"Nudge starts on "+r.regions.current.name+". All enabled regions are simulated.":"Bakes at normal speed and full mesh detail. Live mouse drags are excluded."}catch(P){R(P.message)}}ie("bakeGlb").onclick=()=>{if(!r.rig||r.baking)return;r.clothing.stop(),ie("fitChecks").hidden=!r.regions.surfaceStats,$i(),r.presets.finishBlend(),r.view.finish(),A=r.playing,r.setPlaying(!1);let C=r.rig;t.replaceChildren();let U=new Map([...ie("rigMotion").options].map(B=>[B.value,B.text]));C.clips.forEach((B,D)=>t.add(new Option(U.get("clip-"+D)||B.name||"Animation "+(D+1),"clip-"+D))),t.add(new Option("Test sway","sway")),t.add(new Option("Settle from rest","rest")),t.add(new Option("Nudge from rest","nudge")),v=C;let F=_&&x===C.motion;t.value=F?_.motion:C.motion==="rest"&&C.clips.length?"clip-0":C.motion,ie("bakeFile").textContent=C.fileName,n.value=String(_?.fps||30),i.value=_?.compression||"auto",p.hidden=!C.blenderLink,M(!!C.blenderLink?.online),N(!0),F&&!a.disabled&&(a.checked=_.loop,N()),y.open(),e.showModal()},t.onchange=()=>N(!0),a.onchange=i.onchange=n.onchange=()=>N(),e.oncancel=C=>{if(y.stop())return C.preventDefault();S&&(C.preventDefault(),m||S.abort())},c.onclick=()=>{S?S.abort():e.close()},e.onclose=()=>{r.rig===v&&(_=E(),x=r.rig.motion,y.close(),T(),r.playback.resume(),r.setPlaying(A),r.projects?.edited())},o.onclick=async()=>{if(S||o.disabled)return;S=new AbortController,ie("combinedTab").disabled=ie("batchTab").disabled=ie("singleTab").disabled=!0,r.baking=!0,o.disabled=t.disabled=i.disabled=n.disabled=f.disabled=g.disabled=!0;let C=a.disabled;a.disabled=!0,c.textContent="Stop",d.textContent="Preparing the character\u2026",$i(),ie("verifyClothing").disabled=!0,h.value=0,h.hidden=!1;try{let V=function(P){if(!(B.idx<0))try{let G=ka(r.rig,!0),W=G.clips[B.idx],Q=Pa(r.rig,G,W,B.fps,i.value,B.closed);gr(r.regions,{id:Q.id,recipe:Q.recipe,loop:Q.closed,fps:B.fps,quality:i.value,result:P||Q.filename})}catch{}};await new Promise(P=>requestAnimationFrame(()=>setTimeout(P,0)));let{blob:U,clipName:F,plan:B}=await Ia(r.rig,{...E(),verifyClothing:ie("verifyClothing").checked,returnTime:r.time,signal:S.signal,onProgress:(P,G)=>{h.value=P,d.textContent=G+" \xB7 "+Math.round(P*100)+"%"}}),D=Ld(r.rig,F);if(Pd(B,U.size),or(B.fit),ie("bakeTarget").textContent=kd(r.rig,b,B,F),s.textContent="Exact \xB7 "+B.shapes+" new shapes per mesh.",B.compressed){let P=B.error*100;l.textContent=B.samples+" samples at "+B.fps+" fps \xB7 "+B.totalShapes+(B.totalShapes===1?" new shape":" new shapes")+" \xB7 "+(P<.01?"<0.01":P.toFixed(2))+"% RMS error",s.textContent="RMS compares compressed and simulated displacements on the least accurate mesh."+(P>5&&i.value!=="high"?" Try High detail for a closer match.":"")}if(u.download=D,u.href=w=URL.createObjectURL(U),u.hidden=!1,o.hidden=!0,c.textContent="Done",h.hidden=!0,b){u.textContent="Download GLB",d.textContent="Sending bake to Blender\u2026",m=!0,c.disabled=!0;try{await r.rig.blenderLink.sync?.flush();let P=await r.rig.blenderLink.send(U,Number(n.value),B.closed,B.idx),G=r.rig.blenderLink;V(P.id),B.idx>=0&&(G.receipts={...G.receipts,[B.idx]:P.id}),G.staged=[...new Set([...G.staged||[],B.idx<0?F:B.idx])];let W=G.canApply&&!G.detached&&G.target?.clips[B.idx]?.kind!=="AMBIGUOUS"?"Apply to Original or Import as New Copy":"Import as New Copy";d.textContent="\u201C"+F+"\u201D is ready. In Blender, choose SoftLab \u2192 "+W+"."}catch(P){r.lastError="SEND",d.classList.add("error"),d.textContent=P.message+" Download the GLB here to keep this bake."}}else u.textContent="Download again",d.textContent="Ready \xB7 "+(U.size/1e6).toFixed(1)+" MB. Choose \u201C"+F+"\u201D in Blender or Godot.",u.click(),V(/^[a-zA-Z0-9_.-]{1,200}$/.test(D)?D:null)}catch(U){U.name==="AbortError"?(d.textContent="Bake cancelled. Your regions are unchanged.",h.hidden=!0,c.textContent="Close"):(h.hidden=!0,r.lastError="BAKE",R(U.message||"The GLB could not be baked."),c.textContent="Close")}finally{m=!1,ie("combinedTab").disabled=ie("batchTab").disabled=ie("singleTab").disabled=!1,ie("verifyClothing").disabled=!1,c.disabled=f.disabled=g.disabled=!1,S=null,r.baking=!1,r.view.pickKey=null,r.view.dirty=!0,a.disabled=C,o.disabled=t.disabled=i.disabled=n.disabled=!1}}}function Ud(r,e=!1){let{rig:t,items:n}=r,i=[],s=[],a=[];for(let c of Sn){let{body:l,settings:h}=c,d=En.get(l);if(n.some(f=>f.promoTarget===d||f.switchAs===d&&f.count)){s.push(l);continue}let u=Js(t,d);if(u&&(u.count=Pc(t,u.values)),!u?.count){a.push(l);continue}if(n.some(f=>!f.promoTarget&&f.count===u.count&&st(f.parameters,h)&&f.values.every((g,b)=>g===u.values[b]))){s.push(l);continue}let p=l;Ft(n,p)&&(p=c.name);for(let f=2;Ft(n,p);f++)p=c.name+" ("+f+")";i.push({name:p,target:d,settings:h,...u})}return{added:r.addPainted(i,e),kept:s,missing:a,results:i}}var Se=r=>document.getElementById(r),il=r=>r.toLocaleString("en-US"),Dd=(r,e)=>r.slice(0,e).join(", ")+(r.length>e?" +"+(r.length-e):""),el=r=>(r.estimated?"Estimated":"Bone weights")+" \xB7 "+il(r.count)+" vertices",tl=r=>Dd(r.bones,6)+"  \xB7  "+Dd(r.meshes,3),nl=r=>r.count>0||r.values.some(e=>e>0);function Fd(r){let e=Se("autoPaint"),t=Se("boneDialog"),n=Se("boneSource"),i=Se("boneScope"),s=Se("confirmBonePaint"),a=()=>r.regions.current,o=new WeakMap,c;function l(){let m=a(),y=o.get(m);return(!y||y.revision!==m.paintRevision)&&o.set(m,{revision:m.paintRevision,target:y?.target||m.promoTarget}),o.get(m)}function h(){let m=r.rig;if(!m||!r.regions)return;let y=a(),_=l(),x=m.bones.length>0;e.disabled=Se("fromBones").disabled=Se("applyExaggerated").disabled=!x,g();let v=Se("boneStatus"),M=_.message;x?!M&&y.count&&(M=il(y.count)+" vertices"):M="No skin weights. Paint by hand.",v.textContent=M||"",v.title=_.detail||"",v.classList.toggle("warning",!!_.warning),Se("boneResult").hidden=!M,Se("refinePaint").textContent=y.count?"Refine":"Paint"}function d(m,y="",_=!1){Object.assign(l(),{message:m,detail:y,warning:_}),h()}function u(m,y,_,x){let v=r.rig,M=a(),S=_.startsWith("mesh:")?Number(_.slice(5)):v.soloIndex,A=v.parts[S],w=A?.begin??0,E=A?w+A.v:v.n,T=m.values.subarray(w,E),R=T.some((N,C)=>v.mask[w+C]!==N);R&&(r.commit(v.mask.slice()),v.mask.set(T,w),v.updateWeights()),o.set(M,{target:y,revision:M.paintRevision,automatic:x,solo:v.soloIndex,message:el(m),detail:tl(m)}),r.display(0),r.refreshCount(),r.notify(R?"Painted "+il(m.count)+" vertices. Choose Refine to brush or Ctrl+Z to undo.":"Paint already matches these weights.")}function p(m){let y=r.rig,_=a(),x=En.get(m);if(!x||!y.bones.length)return;let v=l();if(v.target=x,!e.checked){d("Auto-paint off. Settings applied.");return}if(nl(_)&&(!v.automatic||v.solo!==y.soloIndex)){d("Existing paint kept.","Choose From bones to replace paint, or add an empty region.");return}let M=Js(y,x);if(!M){d("No matching weights. Try From bones.","Only the physics settings changed.",!0);return}u(M,x,"body",!0)}function f(){Object.assign(l(),{automatic:!0,example:!0,solo:-1})}function g(){Se("promoResult").hidden=!r.regions.lastBatch}Se("applyExaggerated").onclick=()=>{r.view.finish();let m=r.rig,y;try{y=Ud(r.regions,l().example)}catch(w){r.notify(w.message);return}let{added:_,kept:x,missing:v,results:M}=y,S=m.soloIndex>=0,A=v.length?" No match for "+v.join(", ")+".":"";if(!_.length){r.notify(x.length?"Matching promo regions already exist. Edits kept."+A:S?"No matching weights on this mesh. Turn off Solo mesh and try again.":"No matching body weights. Try From bones to select individual bones.");return}_.forEach((w,E)=>{let T=M[E];o.set(w,{target:w.promoTarget,revision:w.paintRevision,message:el(T),detail:tl(T)})}),Se("promoStatus").textContent="Painted "+_.length+(_.length===1?" region":" regions")+(S?" on the solo mesh":"")+"."+(x.length?" Kept "+x.length+" existing.":"")+A,r.showRegion(),r.regionTab(!0),r.display(0),r.notify("Select a region to tune its physics, or choose Refine to adjust the paint.")},Se("undoExaggerated").onclick=()=>{r.view.finish(),r.regions.undoBatch()&&(r.showRegion(),r.display(0),Se("applyExaggerated").focus({preventScroll:!0}),r.notify("Previous regions restored."))};function b(){let m=r.rig,y=n.value,_=y&&Js(m,y,i.value);c=_?{rig:m,layer:a(),revision:a().paintRevision,result:_,target:y,scope:i.value}:null,s.disabled=!c,Se("bonePreview").textContent=y?_?el(_)+" on "+_.meshes.length+(_.meshes.length===1?" mesh":" meshes"):"No matching weights on these meshes. Try another bone or mesh.":"Choose a body part or an individual bone.",Se("boneMatches").hidden=!_,Se("boneMatches").textContent=_?tl(_):"";let x=i.value.startsWith("mesh:"),v=nl(a());s.textContent=v?"Replace paint":"Paint region",Se("bonePrompt").textContent=(v?"Replace paint in \u201C":"Paint \u201C")+a().name+(x?"\u201D on this mesh only.":"\u201D.")+(v&&!x?" This clears the previous selection.":"")+" Physics settings stay the same."}return Se("fromBones").onclick=()=>{r.view.finish();let m=r.rig;n.replaceChildren(new Option("Choose weights\u2026",""));let y=document.createElement("optgroup"),_=document.createElement("optgroup");y.label="Body parts",_.label="Individual bones";let x=new Set;for(let[A,w]of En)x.has(w)||(x.add(w),y.append(new Option(w==="chest"?"Chest":A,w)));m.bones.forEach((A,w)=>_.append(new Option(zc(A,w),"bone:"+w))),n.append(y,_);let v=Se("rigPart").value,M=Se("physicsPreset");n.value=l().target||En.get(M.options[M.selectedIndex]?.dataset.body)||(v.startsWith("bone:")?v:""),i.replaceChildren();let S=m.soloIndex>=0;S||i.append(new Option("Body meshes (auto)","body"),new Option("All skinned meshes","all")),m.parts.forEach((A,w)=>{(S?m.soloIndex===w:A.skin)&&i.append(new Option((S?"Solo \xB7 ":"")+A.label,"mesh:"+w))}),i.disabled=S,b(),t.showModal(),(nl(a())?Se("cancelBonePaint"):n).focus()},n.onchange=i.onchange=b,Se("cancelBonePaint").onclick=()=>t.close(),t.addEventListener("close",()=>{c=null}),s.onclick=()=>{let m=c;if(!m||m.rig!==r.rig||m.layer!==a()||m.revision!==a().paintRevision||m.target!==n.value||m.scope!==i.value){t.close(),r.notify("Selection changed. Reopen From bones.");return}u(m.result,m.target,m.scope,!1),t.close()},e.onchange=()=>{d(e.checked?"Choose a body preset to auto-paint.":"Presets now change settings only.")},Se("refinePaint").onclick=()=>{r.selectTool("paint"),r.display(0),Se("rigScene").focus({preventScroll:!0})},{selected:p,refresh:h,refreshBatch:g,example:f}}var Rg={robot:'<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M10 3h4M2 11v5m20-5v5M9 12v1m6-1v1m-5 4h4"/>',diamond:'<path d="m12 3 9 9-9 9-9-9Z"/>',prevKey:'<path d="M4 5v14m16-14L9 12l11 7Z"/>',nextKey:'<path d="M20 5v14M4 5l11 7-11 7Z"/>',mirror:'<path d="M12 2v20M8.5 5v14H2zM15.5 5v14H22z"/>',library:'<path d="M3 4h4v16H3zM10 4h3v16h-3zM15 5l3-1 4 15-3 1z"/>',layout:'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 8h20M15 8v13"/>',split:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 2v20M5 12h4m-2-2-2 2 2 2m12-2h-4m2-2 2 2-2 2"/>',eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>',grid:'<path d="M2 5h20M2 12h20M2 19h20M5 2v20M12 2v20M19 2v20"/>',layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',upload:'<path d="M12 15V3m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',pencil:'<path d="m14 5 5 5M4 15l-1 6 6-1L21 8a2 2 0 0 0 0-3l-2-2a2 2 0 0 0-3 0Z"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>',person:'<circle cx="12" cy="5" r="3"/><path d="M3 10h18m-13 0 1 5-2 7m9-12-1 5 2 7m-8-7h6"/>',bone:'<path d="M15 5a3 3 0 1 1 5 3 3 3 0 1 1-3 4l-5 5a3 3 0 1 1-4 3 3 3 0 1 1-3-5l7-7a3 3 0 0 1 3-3Z"/>',brush:'<path d="M12 16 21 4a2 2 0 0 0-2-2L8 13m4 3c0 5-5 6-10 5 3-1 1-6 6-8Z"/>',smooth:'<path d="M2 7 7 3l5 5 5-5 5 4M2 14q5-5 10-1t10-1M2 20h20"/>',erase:'<path d="m4 14 10-11a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3L11 21H8l-4-4a2 2 0 0 1 0-3ZM9 9l7 7M10 21h11"/>',undo:'<path d="m9 5-5 5 5 5M4 10h11a5 5 0 0 1 0 10h-2"/>',redo:'<path d="m15 5 5 5-5 5m5-5H9a5 5 0 0 0 0 10h2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 0 1 5.1.5c0 1.8-2.6 2-2.6 4m0 3h.01"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',surface:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" stroke="none" d="M7 18c7-2 10-6 11-12 5 6 1 17-11 12Z"/>',mesh:'<path d="m12 2 9 5v10l-9 5-9-5V7zm0 0L3 17h18zm0 20L3 7h18Z"/>',heat:'<path d="M3 6c5 0 4-4 9-2s4 5 9 4M3 12c5 0 5-5 10-2s3 6 8 5M3 18c5 0 5-5 10-2s3 5 8 5"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14m-7-7v14"/>',focus:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="3.4"/>',pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/>',play:'<path fill="currentColor" d="M6 4v16l13-8Z"/>',step:'<path fill="currentColor" d="M5 5v14l10-7Z"/><path d="M19 5v14" stroke-width="2.3"/>',restart:'<path d="M3.5 4v6h6M4 10A8.3 8.3 0 1 1 5 17" stroke-width="2"/>',reset:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>',chev:'<path d="m6 9 6 6 6-6"/>',pulse:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',sliders:'<path d="M4 6h7m5 0h4M4 12h3m5 0h8M4 18h9m5 0h2"/><circle cx="13.5" cy="6" r="2"/><circle cx="9.5" cy="12" r="2"/><circle cx="15.5" cy="18" r="2"/>',block:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12l9-5M3 7l9 5"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',orbit:'<ellipse cx="12" cy="12" rx="10" ry="4.7" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="2"/><path d="M4 9c4-7 12-7 16 0m-2 7c-3 4-9 6-13 0"/>',hand:'<path d="M7 12V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v6q0 7-6 7c-4 0-5-2-9-7-2-3 0-5 3-2Z"/>'};function es(r){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+Rg[r]+"</svg>"}function Bd(){for(let r of document.querySelectorAll("[data-i]"))r.innerHTML=es(r.dataset.i)}var se=r=>document.getElementById(r),Cg=["Stiffness","Damping","Surface cohesion","Gravity","Max travel"];function Od(r){let e=se("physicsPreset"),t=se("presetDialog"),n=se("presetName"),i=se("confirmPreset"),s=se("presetForm"),a=se("presetList"),o=new WeakMap,c=new WeakMap,l=()=>r.regions.current,h,d=!1,u=null,p="",f=I=>ad.includes(I)?I:I.name,g=[],b=se("switchAs"),m={regular:se("regularAll"),exaggerated:se("exaggeratedAll")};for(let I of Yi)b.append(new Option(I.regular.name,I.id));let y=se("presetBlend"),_=null,x=null;function v(I){let H=I===null;+y.value!==(I??50)&&(y.value=I??50),y.style.setProperty("--fill",(I??0)+"%"),se("blendAmount").textContent=H?y.disabled?"\u2014":"Mixed":I+"%",y.setAttribute("aria-valuetext",H?y.disabled?"No linked regions":"Mixed settings":100-I+"% regular, "+I+"% exaggerated")}function M(){let I=r.regions.items,{linked:H,skipped:X,percent:ne}=Zs(I),ee=r.regions.animated,we=ee&&H.length?Math.round(ee.percent):ne,O=we===0?"regular":we===100?"exaggerated":null;x&&(x.items!==I||x.entries.some(({layer:K,settings:Y,pair:re})=>!I.includes(K)||Ge(K)!==re||!st(K.parameters,Y)))&&(x=null),y.disabled=!H.length,v(x?.pending??we);let z=se("switchStatus");b.value=Ge(l())?.id??"none",z.textContent=H.length?H.length+(X.length?" of "+I.length:"")+" linked"+(we===null?" \xB7 Mixed":""):"Link a region in Physics \u2192 Switch as",z.title=X.length?"Unlinked regions \xB7 "+X.map(K=>K.name).join(", "):"All regions follow the switch, including muted regions.";for(let[K,Y]of Object.entries(m))Y.disabled=!H.length,Y.setAttribute("aria-pressed",String(O===K));_&&!_.every(({layer:K,settings:Y})=>I.includes(K)&&st(K.parameters,Y))&&(_=null),se("undoSwitch").hidden=!_||!!ee,r.timeline.render(H.length,ne===null)}let S=I=>({choice:c.get(I),settings:Dt(I.parameters),switchAs:I.switchAs??null});function A(){if(r.view.finish(),r.regions.animated)return r.playing&&r.setPlaying(!1),{keyed:!0,motion:r.rig.motion,items:r.regions.items,entries:[]};let{linked:I,skipped:H}=Zs(r.regions.items);return{items:r.regions.items,skipped:H,priorSwitch:_,pending:null,entries:I.map(({layer:X,pair:ne})=>({layer:X,pair:ne,before:S(X),prior:o.get(X),settings:X.parameters}))}}function w({layer:I,before:H,prior:X}){X?o.set(I,X):o.delete(I),c.set(I,H.choice)}function E(I,H){if(I.items!==r.regions.items)return!1;if(I.keyed)return I.motion!==r.rig.motion?!1:(ht(r.regions,H),I.keyValue=H,r.showPhysics(),!0);let{entries:X}=I;for(let ee of X)ee.settings=Gc(ee.pair,H);if(X.every(({layer:ee,settings:we})=>st(ee.parameters,we)))return!1;r.regions.setPhysics(X);let ne=[];for(let ee of X){let{layer:we,pair:O,before:z,settings:K}=ee;st(z.settings,K)?w(ee):(o.set(we,z),c.set(we,H===0?O.regular:H===100?O.exaggerated:void 0),ne.push(ee))}return _=ne.length?ne:I.priorSwitch,r.showPhysics(),!0}function T(){if(x?.pending==null)return;let I=x.pending;x.pending=null,E(x,I)}function R(){T();let I=x;x=null,I?.keyValue!=null&&I.items===r.regions.items&&I.motion===r.rig.motion&&r.timeline.put(I.keyValue)}y.addEventListener("pointerdown",I=>{I.button===0&&(R(),x={...A(),pointer:!0})}),y.oninput=()=>{let I=+y.value;x??(x=A()),x.pending=I,x.pointer?v(I):T()};for(let I of["change","pointerup","pointercancel","lostpointercapture","blur"])y.addEventListener(I,R);for(let[I,H]of Object.entries(m))H.onclick=()=>{if(R(),r.regions.animated)return r.timeline.put(I==="regular"?0:100);let X=A(),{entries:ne,skipped:ee}=X;E(X,I==="regular"?0:100)&&r.notify(H.textContent+" \xB7 "+ne.length+(ne.length===1?" region":" regions")+(ee.length?" \xB7 "+ee.length+" unlinked":"")+". Paint kept.")};se("undoSwitch").onclick=()=>{if(R(),r.view.finish(),!!_){r.regions.setPhysics(_.map(({layer:I,before:H})=>({layer:I,settings:H.settings})));for(let I of _)w(I);_=null,r.showPhysics(),r.notify("Previous physics settings restored. Paint kept.")}},b.onchange=()=>{r.view.finish();let I=l();r.regions.setParameters(I.parameters,b.value),o.has(I)&&(o.get(I).switchAs=b.value),r.showPhysics()};function N(){if(y.disabled)return;let I=Math.round(r.regions.animated.percent);+y.value!==I&&(v(I),m.regular.setAttribute("aria-pressed",String(I===0)),m.exaggerated.setAttribute("aria-pressed",String(I===100))),e.disabled&&r.readPhysics()}function C(){if(!r.regions)return;r.overrides.hint(),M();let I=l(),H=I.parameters,X=!!r.regions.animated&&!!Ge(I);for(let z of[...Le,"resetRig","managePresets"])se(z).disabled=X;if(se("savePreset").disabled=!!p||X,e.disabled=X,X){e.options[0].text="Keyframed \xB7 "+Ge(I).regular.name,e.selectedIndex=0,e.title="Turn off Use keys or unlink this region to edit static settings.",se("revertPreset").disabled=!0;return}let ne=z=>st(z.settings,H),ee=g.find(z=>f(z)===c.get(I)&&ne(z))||g.find(ne),we=Ge(I),O=Qs(we,H);e.options[0].text=O>0&&O<100?we.regular.name+" \xB7 "+O+"% blend":"Custom settings",e.selectedIndex=g.indexOf(ee)+1,e.title=e.options[e.selectedIndex]?.text||"Custom settings",se("revertPreset").disabled=!o.has(I)||st(o.get(I).settings,H)}function U(I,H,X){r.view.finish(),c.set(l(),H);for(let ne of Le)se(ne).value=I[ne];r.parameters(X)}function F(I){let H=l();st(I.settings,H.parameters)||o.set(H,S(H));let X=Yi.find(ee=>ee.regular===I||ee.exaggerated===I),ne=!H.promoTarget&&Sa(I)?X?.id??"none":void 0;U(I.settings,f(I),ne)}e.onchange=()=>{let I=g[e.selectedIndex-1];if(!I)return;F(I);let H=Sa(I);H&&r.bonePaint.selected(H)},se("revertPreset").onclick=()=>{let I=o.get(l());I&&(o.delete(l()),U(I.settings,I.choice,I.switchAs))};function B(){e.replaceChildren();let I=new Option("Custom settings","");I.disabled=!0,e.append(I,new Option(Ki.name,Ki.name)),g.length=0,g.push(Ki);for(let[H,X]of[["Body parts",ni],["Exaggerated (promo)",Sn],["My presets",h.items]]){if(!X.length)continue;let ne=document.createElement("optgroup");ne.label=H;for(let ee of X){let we=X===h.items&&Ft(Sn,ee.name),O=new Option(ee.name+(we?" (saved)":""),ee.name),z=Sa(ee);z&&(O.dataset.body=z),g.push(ee),ne.append(O)}e.append(ne)}se("myPresetsLabel").textContent=h.items.length?"My presets ("+h.items.length+")":"My presets",se("presetWarning").hidden=!p&&!h.temporary,se("presetWarning").textContent=p||"Session only. Use My presets \u2192 Export all before closing.",se("savePreset").disabled=!!p,C()}async function D(){try{await h.load(),p=""}catch(I){p=I.message}B()}function V(I="",H=!1){let X=se("presetMessage");X.hidden=!I,X.textContent=I,X.classList.toggle("error",H)}function P(I,H){V(),se("presetTitle").textContent=I,se("presetManager").hidden=!H,s.hidden=H,t.open||t.showModal()}function G(I,H,X,ne){let ee=document.createElement("button");return ee.type="button",ee.title=H,ee.setAttribute("aria-label",H),ee.className="plain",ee.innerHTML=es(X),ee.onclick=ne,I.append(ee),ee}function W(){if(u=null,P("My presets",!0),se("presetLocation").textContent=p||(h.temporary?"Available in this tab only. Export all to keep your presets.":h.link?"Saved in your Blender profile for all characters.":"Saved in this browser. Export a backup to use elsewhere."),a.replaceChildren(),!h.items.length){let I=document.createElement("p");I.textContent="Choose Save preset in Physics or import a SoftLab preset file.",a.append(I)}for(let I of h.items){let H=document.createElement("div");H.className="savedPreset";let X=document.createElement("button");X.type="button",X.className="applyPreset",X.title="Apply \u201C"+I.name+"\u201D to "+l().name,X.setAttribute("aria-label",X.title);let ne=document.createElement("span"),ee=document.createElement("span");ne.textContent=I.name,ee.textContent="Apply",X.append(ne,ee),X.onclick=()=>{F(I),t.close()},H.append(X),G(H,"Rename "+I.name,"pencil",()=>Q("rename",I)).disabled=!!p,G(H,"Delete "+I.name,"trash",()=>Q("delete",I)).disabled=!!p,a.append(H)}se("exportPresets").disabled=!h.items.length,se("importPresets").disabled=!!p}function Q(I,H){let X=H?.settings||Dt(l().parameters);u={mode:I,item:H,settings:X,revision:h.revision};let ne={save:["Save physics preset","Save the five values below for other characters. Paint and brush settings stay with this region.","Save preset"],rename:["Rename preset","Choose a new name for \u201C"+H?.name+"\u201D.","Rename"],delete:["Delete preset?","Remove \u201C"+H?.name+"\u201D from My presets? Applied settings on characters will stay the same.","Delete"],replace:["Replace preset?","Replace \u201C"+H?.name+"\u201D with these values? Existing regions keep their settings.","Replace"]},[ee,we,O]=ne[I];P(ee,!1),se("presetPrompt").textContent=we,n.disabled=n.hidden=I==="delete"||I==="replace",n.value=H?.name||"",i.textContent=O,i.classList.toggle("danger",I==="delete"||I==="replace");let z=se("presetSummary");z.replaceChildren();for(let[K,Y]of Le.entries()){let re=document.createElement("dt"),ae=document.createElement("dd");re.textContent=Cg[K],ae.textContent=va(Y,X[Y]),z.append(re,ae)}n.disabled?se("cancelPreset").focus():(n.focus(),n.select())}async function j(I){if(d)return;d=!0,t.setAttribute("aria-busy","true");let H=[...t.querySelectorAll("button:enabled,input:enabled")];for(let ne of H)ne.disabled=!0;let X;try{X=await I()}catch(ne){V(ne.message,!0)}finally{d=!1,t.removeAttribute("aria-busy");for(let ne of H)ne.disabled=!1}X&&X()}async function $(I){try{await h.commit(I.sort((H,X)=>H.name.localeCompare(X.name)))}catch(H){throw await D(),H}B()}se("managePresets").onclick=()=>{W(),j(async()=>(await D(),W))},se("savePreset").onclick=()=>{let I=g[e.selectedIndex-1],H=c.get(l())??(I&&f(I)),X=typeof H=="string"?Ft(h.items,H):void 0;Q("save",{name:X?.name||"",settings:Dt(l().parameters)})},se("cancelPreset").onclick=()=>{u.mode==="replace"?Q("save",u.item):u.mode==="save"?t.close():W()},se("closePresets").onclick=()=>t.close(),t.addEventListener("cancel",I=>{d&&I.preventDefault()}),s.onsubmit=I=>{if(I.preventDefault(),!u||d)return;let{mode:H,item:X,settings:ne}=u,ee=h.items.slice(),we;try{we=H==="delete"||H==="replace"?X.name:Dc(n.value);let O=Ft(ee,we);if(H!=="save"&&u.revision!==h.revision)throw Error("The library changed. Cancel and review My presets before editing.");if(H==="save"&&O){Q("replace",{name:O.name,settings:ne});return}if(H==="rename"&&O&&O!==X)throw Error("That name is already in use.");if(H==="save")ee.push({name:we,settings:ne});else{let z=H==="replace"?ee.indexOf(O):ee.indexOf(X);if(z<0)throw Error("Reopen My presets to see the current list.");H==="delete"?ee.splice(z,1):ee[z]={name:we,settings:ne}}}catch(O){V(O.message,!0);return}j(async()=>(await $(ee),()=>{H==="save"||H==="replace"?(c.set(l(),we),C(),t.close(),r.notify(h.temporary?"Preset in this tab only. Export it from My presets.":"Saved \u201C"+we+"\u201D.")):(H==="rename"&&c.get(l())===X.name&&c.set(l(),we),C(),W())}))},se("exportPresets").onclick=()=>{let I=JSON.stringify(Fc(h.items),null,2),H=document.createElement("a");H.download="SoftLab-presets.json",H.href=URL.createObjectURL(new Blob([I],{type:"application/json"})),H.click(),setTimeout(()=>URL.revokeObjectURL(H.href),5e3)},se("importPresets").onclick=()=>se("presetFile").click(),se("presetFile").onchange=()=>{let I=se("presetFile").files[0];se("presetFile").value="",!(!I||!t.open||u)&&j(async()=>{if(I.size>sd)throw Error("Choose a preset JSON file up to 512 KB.");let H;try{H=JSON.parse(await I.text())}catch{throw Error("Choose a valid SoftLab preset JSON file.")}let X=od(h.items,H);return X.added&&await $(X.items),()=>{W(),V(X.added?"Imported "+X.added+(X.added===1?" preset.":" presets.")+(X.renamed?" Kept both versions where names matched.":""):"No new presets. Your library is unchanged.")}})};let Z;try{Z=window.localStorage,Z.length}catch{Z=null}return h=new Ys({storage:Z}),D(),{reflect:C,scopeChanged(){o=new WeakMap,c=new WeakMap,x=_=null},flushBlend:T,finishBlend:R,reflectTime:N,keepPair:()=>l().promoTarget?void 0:l().switchAs??Ge(l())?.id,reset:()=>F(Ki),async connect(I){h=new Ys({link:I}),await D()}}}var Ig=`#version 300 es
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
}`,kg=`#version 300 es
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
}`;function Pg(r){let e=r.createProgram();try{for(let[t,n]of[[r.VERTEX_SHADER,Ig],[r.FRAGMENT_SHADER,kg]]){let i=r.createShader(t);r.shaderSource(i,n),r.compileShader(i),r.attachShader(e,i),r.deleteShader(i)}if(r.linkProgram(e),!r.getProgramParameter(e,r.LINK_STATUS)){let t=r.getAttachedShaders(e).map(n=>r.getShaderInfoLog(n)).join(" ");throw Error("WebGL shader link: "+r.getProgramInfoLog(e)+" "+t)}return e}catch(t){throw r.deleteProgram(e),t}}var oi=r=>new Uint8Array(r.buffer,r.byteOffset,r.byteLength),Na=class{constructor(e){this.gl=e,this.program=Pg(e),e.useProgram(this.program),this.u={};for(let t of["center","rightAxis","upAxis","eyeAxis","scale","mode","cutoff","albedo","accent"])this.u[t]=e.getUniformLocation(this.program,t);e.uniform1i(this.u.albedo,0),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.clearColor(0,0,0,0),this.buffers=[],this.maps=[]}release(){let e=this.gl;this.vao&&e.deleteVertexArray(this.vao),this.compactVAO&&e.deleteVertexArray(this.compactVAO),this.compactVAO=null;for(let t of this.buffers)e.deleteBuffer(t);for(let t of this.maps)e.deleteTexture(t);this.buffers=[],this.maps=[],this.vao=null,this.r=null}buffer(e,t,n=!1){let i=this.gl,s=i.createBuffer();return this.buffers.push(s),i.bindBuffer(e,s),i.bufferData(e,n?t.byteLength:t,n?i.DYNAMIC_DRAW:i.STATIC_DRAW),s}attribute(e,t,n,i=!1,s=!1){let a=this.gl,o=this.buffer(a.ARRAY_BUFFER,t,i);return a.enableVertexAttribArray(e),a.vertexAttribPointer(e,n,s?a.UNSIGNED_BYTE:a.FLOAT,s,0,0),o}texture(e,t,n){let i=this.gl,s=i.createTexture();return this.maps.push(s),i.bindTexture(i.TEXTURE_2D,s),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,e,t,0,i.RGBA,i.UNSIGNED_BYTE,n),s}attach(e){this.release(),this.r=e;let t=this.gl;if(this.vao=t.createVertexArray(),t.bindVertexArray(this.vao),this.position=this.attribute(0,e.world,3,!0),this.normal=this.attribute(1,e.normals,3,!0),this.attribute(2,oi(e.colors),4,!1,!0),this.attribute(3,e.uvs,2),this.mask=this.attribute(4,e.mask,1,!0),this.overlays=this.attribute(5,oi(e.overlay),4,!0,!0),this.overlayVersion=-1,this.previewOverlay=null,this.indices=[this.buffer(t.ELEMENT_ARRAY_BUFFER,e.indices)],e.compact){let s=e.compact;this.compactVAO=t.createVertexArray(),t.bindVertexArray(this.compactVAO),this.stream=this.buffer(t.ARRAY_BUFFER,s.stream,!0);for(let[a,o,c]of[[0,3,0],[1,3,12],[4,1,24]])t.enableVertexAttribArray(a),t.vertexAttribPointer(a,o,t.FLOAT,!1,28,c);this.attribute(2,oi(s.colors),4,!1,!0),this.attribute(3,s.uvs,2),this.previewOverlay=new Uint32Array(s.ids.length),this.previewOverlayBuffer=this.attribute(5,oi(this.previewOverlay),4,!0,!0)}e.previewFaces&&this.indices.push(this.buffer(t.ELEMENT_ARRAY_BUFFER,e.compact?.indices??e.previewIndices.subarray(0,e.previewFaces*3))),this.lines=[];let n=this.texture(1,1,new Uint8Array([255,255,255,255])),i=new Map;for(let{w:s,h:a,begin:o}of e.textures.values())i.set(o,this.texture(s,a,oi(e.tex.subarray(o,o+s*a))));if(this.materials=e.parts.map((s,a)=>e.meta[10*a+3]?i.get(e.meta[a*10+2]):n),this.maskVersion=this.shapeVersion=-1,this.preview=-1,t.getError()!==t.NO_ERROR)throw Error("Insufficient graphics resources")}upload(e,t){let n=this.gl;n.bindBuffer(n.ARRAY_BUFFER,e),n.bufferSubData(n.ARRAY_BUFFER,0,t)}wireIndex(e){if(this.lines[e])return this.lines[e];let t=this.gl,n=this.r,i=e?n.compact?.indices??n.previewIndices.subarray(0,3*n.previewFaces):n.indices,s=new Uint32Array(i.length*2);for(let a=0,o=0;a<i.length;a+=3){let c=i[a],l=i[a+1],h=i[a+2];s[o++]=c,s[o++]=l,s[o++]=l,s[o++]=h,s[o++]=h,s[o++]=c}return this.lines[e]=this.buffer(t.ELEMENT_ARRAY_BUFFER,s)}pass(e,t){let n=this.gl,i=this.u,s=this.r,a=e===3;n.uniform1i(i.mode,e),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,a?this.wireIndex(t):this.indices[t]);let o=null,c=null;for(let l=0;l<s.parts.length;l++){let h=10*l;if(!s.meta[h+6])continue;let d=t?s.previewRanges[2*l]:s.meta[h],u=t?s.previewRanges[2*l+1]:s.meta[h+1];if(!u)continue;let p=this.materials[l];o!==p&&(n.bindTexture(n.TEXTURE_2D,p),o=p),n.uniform1f(i.cutoff,s.meta[h+5]/255),c!==s.meta[h+9]&&(c=s.meta[h+9],c?n.disable(n.CULL_FACE):n.enable(n.CULL_FACE));let f=a?6:3;n.drawElements(a?n.LINES:n.TRIANGLES,u*f,n.UNSIGNED_INT,d*f*4)}}draw(e,t,n,i){let s=this.gl,a=s.canvas,o=this.r,c=this.u;(a.width!==t||a.height!==n)&&(a.width=t,a.height=n),s.clear(s.COLOR_BUFFER_BIT|s.DEPTH_BUFFER_BIT),s.uniform3fv(c.center,e.camera),s.uniform3fv(c.rightAxis,e.right),s.uniform3fv(c.upAxis,e.up),s.uniform3fv(c.eyeAxis,e.eye);for(let l of e.panes){let h=Math.round(l.x*t/e.w);s.viewport(h,0,Math.round((l.x+l.width)*t/e.w)-h,n),s.uniform2f(c.scale,2*e.scale/l.width,2*e.scale/e.h),this.drawPane(e,i,l.original)}}drawPane(e,t,n){let i=this.gl,s=this.r,a=this.u,o=t&&s.compact;i.bindVertexArray(o?this.compactVAO:this.vao);let c=this.original!==n||this.shapeVersion!==s.shapeVersion||this.preview!==t;c&&s.e.ch_normals(t,+n),o?(c||this.previewMask!==s.maskVersion)&&(s.e.ch_stream(+n),this.upload(this.stream,o.stream),this.previewMask=s.maskVersion):(c&&(this.upload(this.position,n?s.pose:s.world),this.upload(this.normal,s.normals)),this.maskVersion!==s.maskVersion&&(this.upload(this.mask,s.mask),this.maskVersion=s.maskVersion));let l=!n&&e.fabricHeat,h=l?4:e.mode;if(l||this.overlayVersion!==s.overlayVersion){let d=l||s.overlay;if(this.upload(this.overlays,oi(d)),this.previewOverlay){let u=s.compact.ids;for(let p=0;p<u.length;p++)this.previewOverlay[p]=d[u[p]];this.upload(this.previewOverlayBuffer,oi(this.previewOverlay))}i.uniform3fv(a.accent,s.accent),this.overlayVersion=l?-1:s.overlayVersion}this.preview=t,this.shapeVersion=s.shapeVersion,this.original=n,h===2&&(i.enable(i.POLYGON_OFFSET_FILL),i.polygonOffset(1,1)),this.pass(h,t),h===2&&(i.disable(i.POLYGON_OFFSET_FILL),i.enable(i.BLEND),i.depthMask(!1),this.pass(3,t),i.depthMask(!0),i.disable(i.BLEND))}};var sl=(r,e,t)=>Math.min(t,Math.max(e,r)),zd=(r,e)=>r[0]*e[0]+r[1]*e[1]+r[2]*e[2],Gd=()=>document.createElement("canvas");function Ua(r,e,t){r.moveTo(...e),r.lineTo(...t)}function Vd(r,e,t,n,i){r.beginPath(),r.arc(e,t,n,0,Math.PI*2),r.fillStyle=i,r.fill()}var Da=class{constructor(e){this.el=e,this.g=e.getContext("2d"),this.layer=Gd(),this.face=this.layer.getContext("2d"),this.floor=Gd(),this.fg=this.floor.getContext("2d"),this.pointers=new Map,this.resize=new ResizeObserver(()=>{this.dirty=!0,this.floorKey=""}),this.resize.observe(e)}turn(e,t){this.yaw+=e;let n=this.blender?Math.PI/2:1.45;this.pitch=sl(this.pitch+t,-n,n),this.dirty=!0}project(e,t,n){let i=[e-this.camera[0],t-this.camera[1],n-this.camera[2]];return[(this.paneWidth??this.w)/2+zd(i,this.right)*this.scale,this.h/2-zd(i,this.up)*this.scale]}eachPane(e,t){for(let{x:n,width:i}of this.panes)e.save(),e.translate(n,0),e.beginPath(),e.rect(0,0,i,this.h),e.clip(),this.paneWidth=i,t(),this.paneWidth=null,e.restore()}updateFloor(){let e=this.fg,t=this.scale;this.floor.width=this.el.width,this.floor.height=this.el.height,e.setTransform(this.dpr,0,0,this.dpr,0,0),this.eachPane(e,()=>{this.grid&&this.gridPane(e,t),this.shadow(0,0,1.4,.94,.7,e)})}gridPane(e,t){if(this.blender){this.blenderFloor(e);return}let n=.52,i=e.createLinearGradient(0,0,0,this.h);i.addColorStop(0,"rgba(133,163,194,.015)"),i.addColorStop(.39,"rgba(133,163,194,.11)"),i.addColorStop(.72,"rgba(133,163,194,.17)"),i.addColorStop(1,"rgba(133,163,194,.025)");let s=Math.abs(Math.sin(this.pitch)),a=Math.min(140,Math.ceil(Math.max(this.w,this.h)/t/Math.max(.1,s)/n)+12),o=a*n;e.lineWidth=.8,e.strokeStyle=i,e.globalAlpha=sl(s*4,0,1),e.beginPath();for(let l=-a;l<=a;++l)Ua(e,this.project(l*n,-1.72,-o),this.project(l*n,-1.72,o)),Ua(e,this.project(-o,-1.72,l*n),this.project(o,-1.72,l*n));e.stroke(),e.globalAlpha=1;let c=e.createRadialGradient(this.paneWidth*.5,this.h*.56,0,this.paneWidth*.5,this.h*.56,Math.hypot(this.paneWidth,this.h)*.58);c.addColorStop(0,"#fff"),c.addColorStop(.55,"#fffd"),c.addColorStop(1,"#fff0"),e.globalCompositeOperation="destination-in",e.fillStyle=c,e.fillRect(0,0,this.paneWidth,this.h),e.globalCompositeOperation="source-over"}blenderFloor(e){let t=Math.abs(Math.sin(this.pitch)),n=.4*2**Math.round(Math.log2(70/this.scale)),i=t<.001&&Math.min(Math.abs(this.eye[0]),Math.abs(this.eye[2]))<.001,s=Math.abs(this.eye[0])>.99,a=Math.min(180,Math.ceil(Math.hypot(this.w,this.h)/(this.scale*n*(i?1:Math.max(.08,t))))+8),o=a*n,c=(l,h)=>{let d=u=>{if(!i)return this.project(h?u:l,-1.62,h?l:u);let p=h?u:l;return this.project(s?0:p,(h?l:u)-1.62,s?p:0)};Ua(e,d(-o),d(o))};e.save(),e.lineWidth=1;for(let l of[!1,!0]){let h=l?"#191919":"#222222";if(!i&&t<.18){let d=this.project(0,-1.62,0)[1],u=e.createLinearGradient(0,d,0,d-o*this.scale*t);u.addColorStop(0,h),u.addColorStop(1,h+"00"),e.strokeStyle=u}else e.strokeStyle=h;if(e.globalAlpha=l?.45:i?.35:.45*sl((t*n*this.scale-2)/7,0,1),!!e.globalAlpha){e.beginPath();for(let d=-a;d<=a;++d)!d||d%5===0!==l||(c(d*n,!0),c(d*n,!1));e.stroke()}}e.globalAlpha=.78;for(let l of[!1,!0])e.strokeStyle=i&&!l?"#557dbe":l&&!(i&&s)?"#a64751":"#5e8c44",e.beginPath(),c(0,l),e.stroke();e.restore()}shadow(e,t,n,i,s,a=this.g){if(this.pitch<.04)return;let o=a,c=this.scale,l=this.project(e,-1.72,t);o.save(),o.transform(this.right[0]*c*n,-this.up[0]*c*n,this.right[2]*c*i,-this.up[2]*c*i,...l);let h=o.createRadialGradient(0,0,0,0,0,1);h.addColorStop(0,"rgba(0,3,8,"+s+")"),h.addColorStop(.44,"rgba(0,3,8,"+s*.72+")"),h.addColorStop(1,"rgba(0,3,8,0)"),o.fillStyle=h,o.fillRect(-1,-1,2,2),o.restore()}axes(){if(this.blender){let i=[[0,1],[2,-1],[1,1]];for(let[s,a]of this.axesButtons.entries()){let[o,c]=i[s],l=this.right[o]*c*32,h=-this.up[o]*c*32,d=this.eye[o]*c;a.style.transform="translate("+l+"px,"+h+"px)",a.style.zIndex=String(10+Math.round(d*8)),a.classList.toggle("axial",Math.abs(d)>.93),a.style.setProperty("--length",Math.hypot(l,h)+"px"),a.style.setProperty("--angle",Math.atan2(-h,-l)+"rad")}return}if(this.w<600||this.h<360)return;let e=this.g,t=60,n=this.h-53;e.save(),e.textAlign="center",e.textBaseline="middle",e.font="600 11px Inter, sans-serif";for(let[i,s,a]of[[2,"#79a8ff","Z"],[0,"#ff887f","X"],[1,"#60e4b6","Y"]]){let o=this.right[i],c=-this.up[i];Math.hypot(o,c)<.18||(e.lineWidth=1.4,e.strokeStyle=s,e.beginPath(),Ua(e,[t,n],[t+o*32,n+c*32]),e.stroke(),Vd(e,t+o*32,n+c*32,2,s),e.fillText(a,t+o*47,n+c*47))}Vd(e,t,n,3,"#c1ced7"),e.restore()}};var Me=r=>document.getElementById(r),rl=(r,e,t)=>Math.min(t,Math.max(e,r)),Fa=class extends Da{constructor(e){super(Me("rigScene")),this.owner=e,this.mode=0,this.bones=!1,this.grid=!0,this.cursor=Me("brushCursor"),this.quality="auto",this.gpu=null,this.glCanvas=document.createElement("canvas");for(let t of[this.floor,this.layer,this.glCanvas])t.className="rigLayer",t.setAttribute("aria-hidden","true"),this.el.before(t);this.glCanvas.addEventListener("webglcontextlost",t=>{t.preventDefault(),this.gpu=null,this.useSoftware()}),this.glCanvas.addEventListener("webglcontextrestored",()=>{this.rig&&this.initGraphics()}),this.listen()}attach(e){this.rig=e,this.pointers.clear(),this.drag=null,this.image=this.originalImage=null,this.pickKey=this.overlayKey=null,this.owner.comparison.reset(),this.autoFast=e.f>5e5,this.initGraphics(),this.home()}home(){this.yaw=0,this.pitch=.062,this.zoom=1,this.camera=[0,0,0],this.dirty=!0}magnify(e,t,n=this.h/2){let i=this.zoom;if(this.zoom=rl(i*e,.3,22),this.scale&&t!==void 0){let s=t<this.splitX?this.splitX/2:(this.w+this.splitX)/2;this.pan((t-s)*(1-i/this.zoom),(n-this.h/2)*(1-i/this.zoom))}this.dirty=!0}focus(){let e=this.rig;if(!e.totalSelected)return;let t=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let s=0;s<e.n;++s)if(e.mask[s]>.001)for(let a=0;a<3;a++){let o=e.world[s*3+a];t[a]=Math.min(t[a],o),n[a]=Math.max(n[a],o)}this.camera=t.map((s,a)=>(s+n[a])*.5);let i=Math.max(.1,...n.map((s,a)=>s-t[a]));this.zoom=rl(Math.min(this.fitWidth,this.h)*.59/(i*this.baseScale),.35,16),this.dirty=!0}pan(e,t){this.scale&&(this.camera=this.camera.map((n,i)=>n-(e*this.right[i]-t*this.up[i])/this.scale),this.dirty=!0)}useSoftware(e){this.gpu&&(this.gpu.release(),this.gpu.gl.deleteProgram(this.gpu.program),this.gpu=null),e&&(this.owner.lastError="GRAPHICS",console.warn("Software viewport:",e)),this.glCanvas.hidden=!0,this.layer.hidden=!1,this.pickKey=null,this.dirty=!0}initGraphics(){try{if(!this.gpu){let e=this.glCanvas.getContext("webgl2",{alpha:!0,depth:!0,antialias:!1,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!0});if(!e||e.isContextLost()){this.useSoftware();return}this.gpu=new Na(e)}this.gpu.attach(this.rig),this.glCanvas.hidden=!1,this.layer.hidden=!0,this.dirty=!0}catch(e){this.useSoftware(e)}}draw(){let e=this.rig,t=this.g,n=this.el.clientWidth,i=this.el.clientHeight;if(!e||!n||!i)return;this.w=n,this.h=i,this.panes=this.owner.comparison.panes(n),this.splitX=this.panes[this.panes.length-1].x,this.fitWidth=Math.min(this.splitX||n,n-this.splitX);let s=this.dpr=Math.min(2,window.devicePixelRatio||1);(this.el.width!==Math.round(n*s)||this.el.height!==Math.round(i*s))&&(this.el.width=Math.round(n*s),this.el.height=Math.round(i*s));let a=Math.cos(this.yaw),o=Math.sin(this.yaw),c=Math.sin(this.pitch),l=Math.cos(this.pitch);this.right=[a,0,-o],this.up=[-o*c,l,-a*c],this.eye=[o*l,c,a*l];let h=this.blender?Math.min(164,Math.max(138,i*.2)):n<=540?154:Math.min(222,i*.354);this.baseScale=Math.min(this.fitWidth*.83/Math.max(1.7,e.size[0]),Math.max(40,i-h-(this.splitX?36:0))/Math.max(1.7,e.size[1])),this.scale=this.baseScale*this.zoom;let d=[n,i,this.splitX,s,this.yaw,this.pitch,this.scale,...this.camera].join(",");this.floorKey!==d&&(this.floorKey=d,this.updateFloor());let u=this.owner.playing||this.drag?.kind==="orbit"||this.drag?.kind==="pan"||this.pointers.size>1||this.owner.comparison.resizing,p=this.quality==="auto",f=u&&(this.quality==="fast"||p&&(!this.gpu||this.autoFast)),g=+(f&&e.previewFaces>0),b=e.regions?.surface,m=b&&!b.muted&&!Me("contactMapRow").hidden&&Me("contactMap").checked&&Me("enableRig").checked,y=b?.contact&&b.contact.mode!=="off",_=m&&Me("contactDisplay").value;if(this.fabricHeat=null,_&&_!=="points"&&(_==="pins"?e.e.ch_ptr(51)||e.regions.surfaceStats.loose:y)&&e.e.ch_ptr(50)){let w=Me("fabricOnly").checked&&e.parts[+Me("fabricPart").value];e.e.ch_heatmap(_==="pins"?3:_==="after"?2:1,w?w.begin:0,w?w.begin+w.v:e.n),this.fabricHeat=new Uint32Array(e.e.memory.buffer,e.e.ch_ptr(50),e.n)}let x=n*i,v=f?280800:u?78e4:155e4;if(this.ratio=Math.min(1920/n,1200/i,u?1:Math.max(1.25,s),Math.sqrt((this.gpu?155e4:v)/x)),this.rw=Math.max(1,Math.round((n-this.splitX)*this.ratio)),this.rh=Math.max(1,Math.round(i*this.ratio)),this.projectionKey=d+","+e.shapeVersion+","+this.ratio,this.gpu){let w=Math.min(s,Math.sqrt((f?92e4:32e5)/x),4096/n,4096/i);try{this.gpu.draw(this,Math.max(1,Math.round(n*w)),Math.max(1,Math.round(i*w)),g)}catch(E){this.useSoftware(E),this.draw();return}}else{let w=this.splitX?Math.max(1,Math.round(this.splitX*this.ratio)):0,E=this.rw,T=this.rh;(this.layer.width!==w+E||this.layer.height!==T)&&(this.layer.width=w+E,this.layer.height=T);for(let R of this.panes){let N=R.original&&w?w:E,C=R.original?"originalImage":"image";(this[C]?.width!==N||this[C].height!==T)&&(this[C]=new ImageData(new Uint8ClampedArray(e.e.memory.buffer,e.e.ch_ptr(12),N*T*4),N,T)),e.e.ch_render(N,T,this.scale*this.ratio,this.yaw,this.pitch,...this.camera,!R.original&&this.fabricHeat?4:this.mode,g,+R.original),this.face.putImageData(this[C],R.x?w:0,0)}this.pickKey=g||this.owner.comparison.holding?null:this.projectionKey,this.pickRatio=this.ratio}let M=y&&_==="points"&&e.e.ch_ptr(43);(M||this.bones||this.overlayKey!==d)&&(this.overlayKey=this.bones||M?null:d,t.setTransform(s,0,0,s,0,0),t.clearRect(0,0,n,i),M&&this.contactPoints(M),this.bones&&this.eachPane(t,()=>this.skeleton()),(this.blender||n>740)&&this.axes());let S=e.soloIndex>=0?g?e.previewRanges[2*e.soloIndex+1]:e.parts[e.soloIndex].faces:g?e.previewFaces:e.f,A=(this.gpu?S:-S)*(this.splitX?2:1);this.info!==A&&(this.info=A,Me("rigRenderer").textContent=(this.gpu?"WebGL 2":"Software")+" \xB7 "+(this.splitX?"2 \xD7 ":"")+S.toLocaleString("en-US")+" tris",Me("rigRenderer").title=this.gpu?"WebGL 2 renders the character. The C++ solver runs in WebAssembly.":"WebGL 2 is unavailable. Enable hardware acceleration in your browser for faster playback."),this.dirty=!1}contactPoints(e){let t=this.panes.find(S=>!S.original);if(!t)return;let n=this.rig,i=this.g,{panels:s}=n.regions.surfaceStats,a=new Uint8Array(n.e.memory.buffer,e,n.n),o=new Int32Array(n.e.memory.buffer,n.e.ch_ptr(42),s*4),c=n.parts[n.soloIndex],l=n.world,h=Me("fabricOnly").checked&&n.parts[+Me("fabricPart").value],d=4,u=Math.ceil(t.width/d),p=Math.ceil(this.h/d);this.dots?.length!==u*p&&(this.dots=new Uint8Array(u*p)),this.dots.fill(0);let[f,g,b]=this.camera,[m,,y]=this.right,[_,x,v]=this.up;for(let S=0;S<s;S++){let A=o[S*4],w=a[A];if(!w||c&&(A<c.begin||A>=c.begin+c.v)||h&&(A<h.begin||A>=h.begin+h.v))continue;let E=l[A*3]-f,T=l[A*3+1]-g,R=l[A*3+2]-b,N=Math.floor((t.width*.5+this.scale*(E*m+R*y))/d),C=Math.floor((this.h*.5-this.scale*(E*_+T*x+R*v))/d);N>=0&&N<u&&C>=0&&C<p&&(this.dots[C*u+N]=Math.max(this.dots[C*u+N],w))}i.save(),i.beginPath(),i.rect(t.x,0,t.width,this.h),i.clip();let M=["","#ffcc54","#ff524e","#cc85ff"];for(let S=0;S<this.dots.length;S++)this.dots[S]&&(i.fillStyle=M[this.dots[S]],i.fillRect(t.x+S%u*d,Math.floor(S/u)*d,3,3));i.restore()}ensurePick(){this.pickKey!==this.projectionKey&&(this.rig.e.ch_render(this.rw,this.rh,this.scale*this.ratio,this.yaw,this.pitch,...this.camera,-1,0),this.pickKey=this.projectionKey,this.pickRatio=this.ratio)}skeleton(){let e=this.g,t=this.rig,n=new L,i=t.bones.map((a,o)=>(t.boneAt(o,n),this.project(n.x,n.y,n.z))),s=Me("rigPart").value;e.save(),e.lineCap="round";for(let a=0;a<i.length;a++){let o=t.parents[a];o<0||(e.beginPath(),e.moveTo(...i[o]),e.lineTo(...i[a]),e.strokeStyle="#0b141fc9",e.lineWidth=5,e.stroke(),e.strokeStyle=s==="bone:"+a?"#ffbd71":"#c0e5ff",e.lineWidth=2,e.stroke())}for(let a=0;a<i.length;a++)e.beginPath(),e.arc(...i[a],s==="bone:"+a?6:3.1,0,2*Math.PI),e.fillStyle=s==="bone:"+a?"#ffbd71":"#86c8ef",e.fill(),e.lineWidth=1.5,e.strokeStyle="#171e28",e.stroke();e.restore()}hitFace(e,t){return this.owner.comparison.holding||e<this.splitX?-1:(this.ensurePick(),this.rig.e.ch_face(Math.floor((e-this.splitX)*this.ratio),Math.floor(t*this.ratio)))}cursorAt(e,t){this.cursorX=e,this.cursorY=t;let n=this.cursor,i=+Me(this.owner.pinTool?"pinSize":"brushSize").value;n.hidden=!1,this.splitX&&n.style.setProperty("--cursor-cut",this.splitX-e+i+"px"),n.style.width=n.style.height=2*i+"px",n.style.transform="translate("+(e-i)+"px,"+(t-i)+"px)";let s=!1;if(!this.owner.pinTool&&this.rig.symmetry&&!this.owner.tuning&&this.owner.tool!=="test"){let a=this.rig.e.ch_mirror_cursor(Math.floor((e-this.splitX)*this.ratio),Math.floor(t*this.ratio));if(a>=0){let o=((a&65535)+.5)/this.ratio-(e-this.splitX),c=((a>>>16)+.5)/this.ratio-t;s=Math.hypot(o,c)>2,n.style.setProperty("--mirrorX",o+"px"),n.style.setProperty("--mirrorY",c+"px")}}n.classList.toggle("mirrored",s)}stroke(e,t){if(e<this.splitX||this.owner.comparison.holding)return;let{e:n}=this.rig;this.ensurePick();let i=Math.floor((e-this.splitX)*this.ratio),s=Math.floor(t*this.ratio),a=+Me("brushSize").value*this.ratio,o=+Me("brushFalloff").value/100,c=this.drag.kind==="erase";if(this.drag.pinIndex!==void 0){let h=this.rig.parts[this.drag.pinIndex];n.ch_pin_dab(i,s,+Me("pinSize").value*this.ratio,+Me("pinPower").value/100,+(this.drag.kind==="unpin"),+Me("pinFalloff").value/100,h.begin,h.begin+h.v)&&(this.drag.changed=this.dirty=!0);return}let l=this.drag.kind==="smooth"?n.ch_smooth_brush(i,s,a,+Me("smoothStrength").value/100,o):n.ch_paint(i,s,a,c?1:+Me("brushWeight").value/100,+c,o);this.rig.symmetry&&n.ch_mirror_hits()&&(this.drag.matched=!0),l&&(++this.rig.maskVersion,this.dirty=!0,this.drag.changed=!0)}finish(){this.drag&&(this.drag.changed&&this.drag.pinIndex!==void 0?(fa(this.rig.regions,this.drag.pinIndex,this.drag.before),this.owner.clothing.render()):this.drag.changed&&(this.owner.commit(this.drag.before),this.rig.updateWeights(),this.owner.refreshCount(),this.rig.symmetry&&!this.drag.matched&&this.owner.notify(this.rig.soloIndex<0?"No opposite match here. Only the brushed side changed.":"No opposite match in this mesh. Turn off Solo mesh to include separate parts.")),this.rig.e.ch_end(),this.drag=null,this.cursor.hidden=!0,this.dirty=!0)}listen(){let e=this.el,t=this.pointers,n=a=>{let o=e.getBoundingClientRect();return[a.clientX-o.left,a.clientY-o.top]},i=()=>{let[a,o]=t.values();return[(a[0]+o[0])/2,(a[1]+o[1])/2,Math.max(1,Math.hypot(a[0]-o[0],a[1]-o[1]))]};e.addEventListener("contextmenu",a=>a.preventDefault()),e.addEventListener("pointerdown",a=>{if(!this.rig||this.owner.comparison.resizing||this.owner.comparison.holding)return;let[o,c]=n(a);if(!t.size&&this.dirty&&this.draw(),a.altKey&&a.button===0){let d=this.hitFace(o,c),u=this.rig.parts.findIndex(p=>d>=p.first&&d<p.first+p.faces);u!==-1&&(Me("rigPart").value="mesh:"+u,this.owner.solo(),this.owner.notify(this.rig.parts[u].label+" \xB7 Use Select, Add or Remove."));return}if(e.setPointerCapture(a.pointerId),t.set(a.pointerId,[o,c]),t.size>1){this.finish(),this.pinch=i();return}let l=this.owner.pinTool||Me("rigStage").dataset.tool;a.shiftKey||a.button===1?l="pan":(a.button===2||this.hitFace(o,c)<0)&&(l="orbit");let h=this.drag={x:o,y:c,kind:l};if(l==="pin"||l==="unpin"){this.owner.setPlaying(!1),h.pinIndex=+Me("fabricPart").value;let d=this.rig.parts[h.pinIndex];h.before=wn(this.rig).slice(d.begin,d.begin+d.v),this.stroke(o,c),this.cursorAt(o,c)}else if(l==="paint"||l==="erase"||l==="smooth")this.owner.setPlaying(!1),h.before=this.rig.mask.slice(),l==="smooth"&&(h.spacing=Math.max(2,+Me("brushSize").value*.25),h.untilDab=h.spacing),this.mode===1&&this.owner.display(0),this.stroke(o,c),this.cursorAt(o,c);else if(l==="test"){if(!this.owner.canTest()){this.drag=null;return}let d=this.ratio;this.rig.e.ch_begin((o-this.splitX)*d,c*d,Math.max(42,+Me("brushSize").value)*d)?(this.owner.playback.interact(),this.owner.setPlaying(!0),this.cursorAt(o,c)):this.owner.tuning?h.kind="orbit":(this.owner.notify("Grab the selected region to pull it."),this.drag=null)}}),e.addEventListener("pointermove",a=>{if(!this.rig)return;this.dirty&&!t.size&&!this.owner.playing&&this.draw();let[o,c]=n(a),l=t.get(a.pointerId);if(e.classList.toggle("reference",o<this.splitX),!l){a.pointerType==="mouse"&&(this.owner.pinTool||!this.owner.tuning&&this.owner.tool!=="test")&&!this.owner.playing&&this.hitFace(o,c)>=0&&!a.shiftKey?this.cursorAt(o,c):this.cursor.hidden=!0;return}if(t.set(a.pointerId,[o,c]),t.size>1){let u=i();this.pan(u[0]-this.pinch[0],u[1]-this.pinch[1]),this.magnify(u[2]/this.pinch[2],u[0],u[1]),this.pinch=u;return}if(!this.drag)return;if(o<this.splitX&&!["pan","orbit","test"].includes(this.drag.kind)){this.cursor.hidden=!0;return}let h=o-l[0],d=c-l[1];switch(this.drag.kind){case"pan":this.pan(h,d);break;case"orbit":this.turn(-h*.007,d*.007);break;case"test":this.rig.e.ch_pull((o-this.drag.x)*this.pickRatio,(c-this.drag.y)*this.pickRatio),this.cursorAt(o,c);break;case"smooth":{let u=Math.hypot(h,d),p=this.drag.untilDab;for(;p<=u;p+=this.drag.spacing)this.stroke(l[0]+h*p/u,l[1]+d*p/u);this.drag.untilDab=p-u,this.cursorAt(o,c);break}default:{let u=Math.min(24,Math.max(1,Math.ceil(Math.hypot(h,d)/Math.max(3,+Me(this.owner.pinTool?"pinSize":"brushSize").value*.38))));for(let p=1;p<=u;p++)this.stroke(l[0]+h*p/u,l[1]+d*p/u);this.cursorAt(o,c)}}});let s=a=>{t.delete(a.pointerId),this.finish()};for(let a of["pointerup","lostpointercapture","pointercancel"])e.addEventListener(a,s);e.addEventListener("pointerleave",()=>this.cursor.hidden=!0),window.addEventListener("blur",()=>{t.clear(),this.finish()}),e.addEventListener("wheel",a=>{a.preventDefault(),this.magnify(Math.exp(-rl(a.deltaY,-180,180)*.00165),...n(a))},{passive:!1})}};var cr=r=>document.getElementById(r),Hd="softlab.layout";function Wd(r){let e=document.documentElement,t=r.view,n=cr("rigTools"),i=document.querySelectorAll("[data-switch-view]"),s=document.querySelector('meta[name="theme-color"]'),a=cr("floorGrid"),o=cr("motionClock"),c,l,h,d,u=Promise.resolve();try{l=window.localStorage.getItem(Hd)}catch{}function p(){t.floorKey=t.overlayKey=t.pickKey=null,t.cursor.hidden=!0,t.dirty=!0,h=null}function f(g){let b=g!=="classic";t.blender=b,e.dataset.layout=b?"blender":"classic",s.content=b?"#232323":"#101419";for(let y of i){let _=b?"Classic view":"Blender view";y.querySelector("span").textContent=_,y.title="Switch to "+_}let m=cr(b?"brushCursor":"selectedRow");m.parentElement.insertBefore(n,m),t.grid=!b||a.getAttribute("aria-pressed")==="true",r.rig&&r.updateHint(),p()}for(let g of i)g.addEventListener("click",()=>{t.finish();let b=t.blender?"classic":"blender";f(b);try{window.localStorage.setItem(Hd,b)}catch{}c&&(u=u.then(()=>c.saveView(b)).catch(()=>{r.rig&&r.notify("View changed for this session. Could not save the layout preference.")}))});a.addEventListener("click",()=>{t.grid=!t.grid,a.setAttribute("aria-pressed",String(t.grid)),p()}),t.axesButtons=[...cr("axisNav").querySelectorAll("button")];for(let[g,b]of t.axesButtons.entries())b.addEventListener("click",()=>{if(!t.eye)return;let m=[t.eye[0],-t.eye[2],t.eye[1]][g]>.9999?-1:1;t.yaw=g===0?m*Math.PI/2:g===1&&m>0?Math.PI:0,t.pitch=g===2?m*Math.PI/2:0,p()});return f(l),{connect(g,b){(b==="classic"||b==="blender")&&(c=g,f(b))},updateClock(){if(!t.blender)return;let b=r.rig.action?.getClip().duration||0,m=b?r.time%b:r.time,y=Math.floor(m*100);y===h&&b===d||(h=y,d=b,o.textContent=(y/100).toFixed(2)+(b?" / "+b.toFixed(2):"")+" s")}}}var k=r=>document.getElementById(r),ve=(r,e)=>k(r).addEventListener("click",e),lr=["brushSize","brushWeight","brushFalloff","smoothStrength",...Le],cn=r=>r.toLocaleString("en-US");function jd(r){let e=k(r),t=+e.value;e.style.setProperty("--fill",100*(t-e.min)/(e.max-e.min)+"%"),e.closest("label").querySelector("output").textContent=r==="brushSize"?t+" px":va(r,t)}var Xd=async r=>{let e=await fetch(r);if(!e.ok)throw new Error("Missing "+r+" in the add-on. Reinstall SoftLab from the ZIP.");return e.arrayBuffer()};function hr(r,e,t){let n=document.createElement("option");n.value=t,n.textContent=e,r.append(n)}function qd(r,e){let t=document.createElement("optgroup");return t.label=e,r.append(t),t}function Lg(r,e){for(let t of document.querySelectorAll("[data-"+r+"]"))t.setAttribute("aria-pressed",t.dataset[r]===String(e))}var Ba=class{constructor(){this.busy=!1,this.view=new Fa(this),this.comparison=ll(this),td(this),this.bind(),this.layout=Wd(this),this.bonePaint=Fd(this),this.timeline=hd(this),this.playback=fd(this),this.overrides=pd(this),this.clothing=xd(this),this.presets=Od(this),this.projects=Kh(this)}notify(e){let t=k("rigNotice");t.textContent=e,t.hidden=!1,clearTimeout(this.timer),this.timer=setTimeout(()=>t.hidden=!0,3600)}status(e,t=!1){k("importMessage").hidden=!e,k("importMessage").textContent=e,k("importMessage").classList.toggle("error",t)}open(e=!1){this.status(""),k("importBox").classList.toggle("opening",e),k("importTitle").textContent=e?"Opening in SoftLab":"Open in SoftLab",k("dismissImport").hidden=!this.rig,k("replaceWarning").hidden=e||!this.regions?.hasWork,k("sampleLinkTip").hidden=e||!this.rig?.blenderLink,k("refreshGlb").hidden=e||!this.rig,k("importBox").open||k("importBox").showModal()}async load(e,t=e?null:"mica",n=!1){let i=t==="mica",s=e?.name||"Mica.glb";if(this.busy)return;this.open(!0),this.busy=!0,k("pickGlb").disabled=k("sampleRig").disabled=!0;let a=this.token=Symbol();try{let o,c;if(n&&(!this.rig||!/\.glb$/i.test(s)))throw Error("Choose the same character re-exported with new animations as a GLB.");if(e&&/\.softlab$/i.test(s)){this.status("Checking project and embedded character\u2026");let m=await Wh(e);if(a!==this.token||!k("importBox").open)return;o=m.project,c=s,s=o.setup.file,e={name:s,size:m.source.byteLength,arrayBuffer:async()=>m.source}}if(e&&!/\.glb$/i.test(e.name))throw new Error("Choose a .glb character or a .softlab project.");if(e?.size>180*1024*1024)throw new Error("Please use a file under 180 MB.");this.status("Reading meshes and skin weights\u2026");let[l,h]=await Promise.all([e?e.arrayBuffer():Xd(s),this.module||Xd("character.wasm").then(m=>WebAssembly.compile(m))]);this.module=h;let d=await Bi.load(l,s,h);if(a!==this.token||!k("importBox").open){d.dispose();return}let u;try{if(n){let m=$h(this.rig,d,this.projects.snapshot());if(m.same){d.dispose(),this.open(),this.status("This GLB is identical. All regions and bakes are already current.");return}if(!ed(m,!!this.rig.blenderLink)){d.dispose(),this.open(),this.status("Animation update cancelled. Your current project is unchanged.");return}o=m.project}u=o?jh(d,o):new ji(d)}catch(m){throw d.dispose(),m}this.rig?.blenderLink?.sync?.dispose(),this.releaseBakes?.(),this.rig?.dispose(),this.rig=d,this.timing=null,this.lastError=null,mr(d),document.title=d.fileName+" \xB7 SoftLab",k("fps").removeAttribute("title");for(let m of["characterApp","status","fps","guide","importGlb","saveProject","bakeGlb","switchView"])k(m).hidden=!1;this.regions=u,this.tool="paint",this.view.attach(d),this.time=0,this.playback.attach(),this.view.bones=!1,k("boneOverlay").disabled=!d.bones.length,k("boneOverlay").setAttribute("aria-pressed","false"),k("rigFileName").textContent=d.fileName,k("rigFileName").title=d.fileName,k("rigInfo").textContent=cn(d.n)+" vertices \xB7 "+cn(d.parts.length)+" meshes \xB7 "+cn(d.bones.length)+" bones";for(let m of lr)k(m).value=k(m).defaultValue;k("enableRig").checked=!0,k("soloPart").checked=!1,k("rigRate").value=1;let p=k("rigPart");p.replaceChildren();let f=qd(p,"Meshes");if(d.parts.forEach((m,y)=>hr(f,m.label,"mesh:"+y)),d.bones.length){let m=qd(p,"Bones \xB7 skin weights");d.bones.forEach((y,_)=>hr(m,y.userData.name||y.name||"Bone "+(_+1),"bone:"+_))}let g=k("rigMotion");g.replaceChildren(),hr(g,"Rest pose","rest"),hr(g,"Test sway","sway");let b=new Map;for(let m of d.clips)b.set(m.name,(b.get(m.name)||0)+1);for(let[m,y]of d.clips.entries()){let _=y.name||"Animation "+(m+1);hr(g,b.get(y.name)>1?m+1+" \xB7 "+_:_,"clip-"+m)}return i&&(p.value="mesh:2",d.partWeights("mesh:2","replace"),this.bonePaint.example()),this.solo(),this.showRegion(),this.overrides.render(),this.regionTab(!1),this.selectTool("paint"),this.display(0),this.setPlaying(!1),this.projects.activate(d,o,c),k("rigPanel").scrollTop=0,k("importBox").close(),k("rigNotice").hidden=!0,i?this.notify("Mica\u2019s belly is selected. Choose Hop and press C to compare."):d.bones.length?d.skipped||d.missingTexture?this.notify("Some textures were unavailable. Using material colours for those parts."):this.notify("Try a body preset in Physics or paint your own region."):this.notify("No skin found. Paint the static surface and preview it with Test sway."),o&&this.notify(n?"Animations updated. Save a new project to keep your changes.":"Project opened. Press Play to resume from the saved pose."),d}catch(o){this.token===a&&k("importBox").open&&(this.lastError="LOAD",this.open(),this.status("Could not open the file. "+o.message,!0))}finally{this.busy=!1,k("pickGlb").disabled=k("sampleRig").disabled=!1}}display(e){this.view.mode=e,Lg("display",e),k("weightKey").hidden=e===1,this.view.dirty=!0}selectTool(e){this.clothing.stop(),!(e==="test"&&!this.canTest())&&(this.view.drag&&this.view.finish(),this.tool=e,(e!=="test"||this.view.blender)&&this.regionTab(!1),this.updateHint(),k("opacityRow").hidden=e!=="paint",k("smoothRow").hidden=e!=="smooth",k("falloffRow").hidden=k("symmetryRow").hidden=e==="test",k("toolTipText").hidden=e!=="test",k("radiusCaption").textContent=e==="test"?"Grab radius":"Brush radius",k("brushSize").setAttribute("aria-label",k("radiusCaption").textContent),e==="test"?(this.display(1),this.rig.totalSelected&&this.setPlaying(!0)):(this.setPlaying(!1),this.view.mode===1&&this.display(0)),this.view.cursor.hidden=!0,this.view.dirty=!0)}setPlaying(e){e&&this.clothing.stop(),e&&(this.frameWindow??(this.frameWindow=new Ma)).reset(),this.playing=e,this.playback?.playing(e),this.acc=0,this.last=this.fpsSince=performance.now(),this.frames=0,this.simMs=0,this.viewMs=0,k("rigPlay").innerHTML=es(e?"pause":"play"),k("rigPlay").setAttribute("aria-label",e?"Pause":"Play"),k("status").classList.toggle("paused",!e),this.view.dirty=!0,k("state").textContent=e?"Running":"Paused",k("fps").textContent="\u2014 FPS"}updateHint(){let e=this.rig.totalSelected&&this.regions.current.enabled&&k("enableRig").checked,t=this.tuning?e?"test":"orbit":this.tool;k("rigStage").dataset.tool=t;for(let s of k("rigTools").querySelectorAll("button"))s.setAttribute("aria-pressed",String(s.dataset.tool===(this.view.blender?t:this.tool))),s.dataset.tool===this.tool&&(k("toolName").textContent=s.textContent);let n={test:"Pull the selected region",paint:"Paint on the model",erase:"Erase on the model",smooth:"Brush over an edge to blend weights",orbit:"Drag to orbit"},i=this.rig.symmetry&&(t==="paint"||t==="erase"||t==="smooth");k("rigHint").textContent=(i?"X Symmetry  \xB7  ":"")+n[t]+(t==="orbit"?"":"  \xB7  Drag background to orbit")+"  \xB7  Shift + drag to pan",this.comparison.active&&(k("rigHint").textContent=t==="orbit"?"Orbit either view  \xB7  Shift + drag to pan  \xB7  C to close comparison":(i?"X Symmetry  \xB7  ":"")+n[t]+" on the right  \xB7  Orbit on the left  \xB7  C to exit"),this.pinTool&&(k("rigHint").textContent=(this.pinTool==="pin"?"Paint":"Erase")+" pins on the selected fabric"+(this.comparison.active?" on the right":"")+"  \xB7  Shared across clips  \xB7  Right-drag to orbit"),this.comparison.holding&&(k("rigHint").textContent="Original animation  \xB7  Release to return")}regionTab(e){this.tuning=e,this.updateHint(),this.view.cursor.hidden=!0,k("regionSelection").hidden=e,k("regionPhysics").hidden=!e,k("editWeights").setAttribute("aria-pressed",String(!e)),k("editPhysics").setAttribute("aria-pressed",String(e))}showRegion(){this.clothing.render();let e=this.regions,t=e.current;k("brushSymmetry").checked=t.parameters.brushSymmetry;for(let o of lr)k(o).value=t.parameters[o];this.parameters(),k("characterApp").style.setProperty("--activeRegion",t.color),k("weightName").textContent=t.name,k("physicsName").textContent=t.name,k("physicsName").title=t.name;let n=k("regionList"),i=n.scrollTop;n.replaceChildren();for(let[o,c]of e.items.entries()){let l=e.index===o,h=document.createElement("div");h.className="regionRow"+(l?" chosen":""),h.style.setProperty("--swatch",c.color);let d=document.createElement("button");d.className="selectRegion",d.setAttribute("aria-pressed",String(l)),d.setAttribute("aria-label","Select "+c.name),d.title=c.name;let u=document.createElement("span"),p=document.createElement("span");if(u.className="regionLabel",u.textContent=c.name,p.className="regionCount",d.append(u,p),d.onclick=()=>{l||(this.view.finish(),e.select(o),!this.tuning&&this.tool==="test"&&(!c.enabled||!c.count)&&this.selectTool("paint"),this.showRegion(),n.querySelector(".chosen .selectRegion").focus({preventScroll:!0}))},h.append(d),l)for(let[b,m]of[["Rename","pencil"],["Delete","trash"]]){if(b==="Delete"&&e.items.length===1)continue;let y=document.createElement("button");y.className="regionAction region"+b,y.title=b+" region",y.setAttribute("aria-label",b+" region"),y.innerHTML=es(m),y.onclick=()=>this.editRegion(b==="Delete"),h.append(y)}let f=document.createElement("label");f.className="toggle",f.title="Enable physics for "+c.name,f.innerHTML='<input type="checkbox" role="switch"><span class="track"></span>';let g=f.firstElementChild;g.setAttribute("aria-label",f.title),g.checked=c.enabled,g.onchange=()=>{if(this.view.finish(),e.enable(o,g.checked),l&&!c.enabled&&this.tool==="test"&&!this.tuning){let b=this.playing;this.selectTool("paint"),this.setPlaying(b)}this.refreshCount()},h.append(f),n.append(h)}n.scrollTop=i;let s=n.children[e.index],a=s.getBoundingClientRect().top-n.getBoundingClientRect().top;a<0?n.scrollTop+=a:a+s.offsetHeight>n.clientHeight&&(n.scrollTop+=a+s.offsetHeight-n.clientHeight),k("addRegion").disabled=e.items.length>=tn,k("addRegion").title="Create a new empty region (up to "+tn+")",this.refreshCount()}editRegion(e){this.view.finish();let t=this.regions.current;this.deleting=e,k("regionTitle").textContent=e?"Delete region?":"Rename region",k("regionPrompt").hidden=!e,k("regionPrompt").textContent="Remove \u201C"+t.name+"\u201D and its weights and settings? Other regions will be kept.",k("regionError").hidden=!0,k("confirmRegion").textContent=e?"Delete":"Rename",k("confirmRegion").classList.toggle("danger",e);let n=k("regionName");n.hidden=n.disabled=e,n.value=t.name,k("regionDialog").showModal(),e?k("cancelRegion").focus():n.select()}refreshCount(){let e=this.rig.totalSelected,t=this.regions,n=t.current;this.updateHint(),this.bonePaint.refresh(),k("selectionCount").textContent=cn(e)+" selected \xB7 "+(100*e/this.rig.n).toFixed(1)+"%",k("clearMask").disabled=k("smoothMask").disabled=k("frameMask").disabled=!e,k("undoMask").disabled=!n.undo.length,k("redoMask").disabled=!n.redo.length;let i=k("enableRig").checked,s=!t.surface?.muted&&t.surfaceStats?.loose;k("simulatedCount").textContent=i?s?cn(t.simulated)+" painted \xB7 "+cn(s)+" cloth":cn(t.simulated)+" simulated":"Physics off",k("simulatedCount").title="Painted and loose vertex counts can overlap",k("regionState").hidden=i&&n.enabled&&!!e,k("regionState").textContent=i?n.enabled?e?"":s?"Clothing runs without paint. Paint this region to add body motion.":this.rig.bones.length?"Choose a body preset, or paint in Selection.":"Use Selection to paint this region.":"This region is muted. Use its switch to enable it.":"Turn on All physics to preview your settings.";for(let[a,o]of t.items.entries()){let c=k("regionList").children[a];c.classList.toggle("muted",!o.enabled);let l=c.querySelector(".regionCount");l.textContent=o.enabled?o.count?cn(o.count):"Empty":"Off",l.title=cn(o.count)+" selected vertices"}this.view.dirty=!0}commit(e){this.regions.record(e)}modify(e){this.view.finish(),this.setPlaying(!1);let t=this.rig,n=t.mask.slice(),i=t.maskVersion;e(),i===t.maskVersion&&t.updateWeights(),n.some((s,a)=>s!==t.mask[a])&&this.commit(n),this.tool==="test"&&this.selectTool("paint"),this.refreshCount(),this.view.mode===1&&this.display(0)}history(e){this.view.finish(),this.setPlaying(!1),this.regions.history(e),this.tool==="test"&&this.selectTool("paint"),this.refreshCount(),this.display(0)}solo(){let[e,t]=k("rigPart").value.split(":");k("soloPart").disabled=e!=="mesh",e!=="mesh"&&(k("soloPart").checked=!1),this.rig.isolate(k("soloPart").checked?Number(t):-1),this.view.dirty=!0}readPhysics(){let e=this.regions.response(this.regions.current);for(let t of Le){let n=k(t),i=+n.step;n.value=+(Math.round(e[t]/i)*i).toFixed(4),jd(t)}}showPhysics(){this.readPhysics(),this.bonePaint.refreshBatch(),this.presets.reflect(),this.view.dirty=!0}parameters(e){for(let a of lr)jd(a);let t=Object.fromEntries(lr.map(a=>[a,+k(a).value]));t.brushSymmetry=k("brushSymmetry").checked;let n=t.brushFalloff;k("characterApp").style.setProperty("--brushCore",100-n+"%"),k("brushFalloff").setAttribute("aria-valuetext",n===0?"0%, hard edge":n===100?"100%, soft from the centre":n+"% of the radius");let i=t.brushSize*n/100;this.view.cursor.classList.toggle("feathered",i>=3&&t.brushSize-i>=3);let s=this.regions.current;if(this.regions.animated&&Ge(s))for(let a of Le)t[a]=s.parameters[a];this.regions.setParameters(t,e),this.regions.animated&&this.readPhysics(),this.bonePaint.refreshBatch(),this.presets.reflect(),this.view.dirty=!0}restart(){this.clothing.stop(),this.frameWindow?.reset(),this.presets.finishBlend();let e=this.regions.profiles.active;this.time=0,this.acc=0,this.rig.changeMotion(k("rigMotion").value),this.clothing.render(),this.refreshCount(),this.playback.restart(),e!==this.regions.profiles.active&&(this.presets.scopeChanged(),this.showRegion()),this.timeline.sync(),this.overrides.render(),this.updateHint(),this.view.dirty=!0}canTest(){return this.rig.totalSelected?this.regions.current.enabled?k("enableRig").checked?!0:(this.notify("Enable soft-body physics to test the selection."),!1):(this.notify("Turn on the selected region to test it."),!1):(this.notify(this.regions.surfaceStats?.loose?"Play or scrub to test clothing. Pull and Nudge need a painted region.":"Paint a region or select a part first."),!1)}nudge(){this.canTest()&&(this.playback.interact(),this.rig.e.ch_kick(1.12,3.38,.45),this.setPlaying(!0))}advance(e){if(this.playback.advance(e))return;let t=k("enableRig").checked;if(!this.timeline.advance(e,t)){if(t&&!this.regions.surface?.muted&&this.regions.surfaceStats?.loose&&e>1){for(let n=1;n<e;++n)this.time+=1/120,this.rig.motion!=="rest"&&this.rig.poseAt(this.time,!0),this.rig.e.ch_bake_step();e=1}this.time+=e/120,this.rig.motion!=="rest"&&this.rig.poseAt(this.time),t?this.rig.e.ch_advance(e):this.rig.e.ch_follow(),this.timeline.position()}++this.rig.shapeVersion,this.view.dirty=!0}frame(e){if(!this.baking)try{if(this.presets.flushBlend(),this.playback.pump())this.acc=0;else if(this.playing){this.acc=Math.min(20,this.acc+Ng(e-this.last)*.12*+k("rigRate").value);let t=Math.min(20,Math.floor(this.acc));if(t>0){let n=performance.now();this.advance(t),this.simMs+=performance.now()-n,this.acc-=t}}if(this.last=e,this.view.dirty){let t=performance.now();if(this.regions?.surface?.contact&&!k("enableRig").checked&&this.rig.e.ch_follow(),this.view.draw(),this.playing){let n=this.view.el;document.hidden?this.frameWindow?.reset():this.frameWindow?.draw(e,this.comparison.active?2:1,n.width,n.height)}this.clothing.reportContacts(e),this.layout.updateClock(),this.viewMs+=performance.now()-t,++this.frames}if(this.playing&&e-this.fpsSince>800){let t=this.frames*1e3/(e-this.fpsSince);this.frames&&(this.timing={fps:t,sim:this.simMs/this.frames,draw:this.viewMs/this.frames,panes:this.comparison.active?2:1,window:this.frameWindow?.summary()}),k("fps").textContent=Math.round(t)+" FPS",this.frames&&(k("fps").title="CPU time per frame \xB7 Animation and physics "+(this.simMs/this.frames).toFixed(1)+" ms \xB7 Drawing and submission "+(this.viewMs/this.frames).toFixed(1)+" ms. GPU execution and display time are excluded.");let n=Math.min(46,90*+k("rigRate").value);this.view.quality==="auto"&&t<n&&(this.view.autoFast=!0),this.frames=0,this.simMs=0,this.viewMs=0,this.fpsSince=e}}catch(t){this.view.dirty=!1,this.playback.cancel(),this.setPlaying(!1),this.lastError="PREVIEW",this.notify("Preview stopped. "+t.message),console.error(t)}}save(){this.view.finish();let e=this.rig,t={...this.regions.save(),motion:e.motion,rate:k("rigRate").value,enabled:k("enableRig").checked},n=document.createElement("a");n.download=e.fileName.replace(/\.glb$/i,"")+".softlab.json",n.href=URL.createObjectURL(new Blob([JSON.stringify(t)],{type:"application/json"})),n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),5e3)}async restore(e){let t=this.rig;try{if(e.size>2097152+tn*4*Math.ceil(4*t.n/3))throw Error("Choose a SoftLab setup JSON.");let n=JSON.parse(await e.text());if(this.rig!==t||!t||k("bakeDialog").open)return;this.view.finish(),this.regions.load(n),this.projectBake.restore(null),this.showSetup(n),this.projects.edited(),this.notify("Setup loaded. Press play to preview.")}catch(n){this.notify(n.message)}}showSetup(e){if(this.setPlaying(!1),this.selectTool("paint"),this.display(0),k("enableRig").checked=e.enabled!==!1,[...k("rigMotion").options].some(t=>t.value===e.motion))k("rigMotion").value=e.motion;else if(this.regions.blendTracks.length||this.regions.profiles.entries.size){let t=[...k("rigMotion").options],n=t.find(i=>i.value.startsWith("clip-")&&this.regions.profiles.forId(Re(this.rig,i.value)?.id))||t.find(i=>i.value.startsWith("clip-")&&bt(this.rig,i.value))||t.find(i=>bt(this.rig,i.value));n&&(k("rigMotion").value=n.value)}[...k("rigRate").options].some(t=>t.value===e.rate)&&(k("rigRate").value=e.rate),k("soloPart").checked=!1,this.solo(),this.showRegion(),this.restart()}bind(){Nd(this),ve("editWeights",()=>{this.view.finish(),this.tool==="test"&&(!this.regions.current.enabled||!this.rig.totalSelected||!k("enableRig").checked)&&this.selectTool("paint"),this.regionTab(!1)}),ve("editPhysics",()=>{this.view.finish(),this.regionTab(!0)}),ve("regionGuide",()=>k("rigHelp").showModal()),ve("addRegion",()=>{this.view.finish(),this.regions.add(),this.selectTool("paint"),this.showRegion(),this.notify("Choose a body preset in Physics to auto-paint, or use a brush.")}),ve("cancelRegion",()=>k("regionDialog").close()),k("regionForm").onsubmit=t=>{t.preventDefault();try{this.deleting?this.regions.remove():this.regions.rename(k("regionName").value)}catch(n){k("regionError").textContent=n.message,k("regionError").hidden=!1;return}k("regionDialog").close(),!this.tuning&&this.tool==="test"&&(!this.regions.current.enabled||!this.regions.current.count)&&this.selectTool("paint"),this.showRegion()},k("rigQuality").onchange=()=>{this.view.quality=k("rigQuality").value,this.view.autoFast=this.rig.f>5e5,this.view.dirty=!0,this.frames=0,this.simMs=0,this.viewMs=0,this.fpsSince=performance.now()},ve("importGlb",()=>this.open()),ve("pickGlb",()=>k("glbFile").click()),ve("sampleRig",()=>this.load(null,"mica")),ve("dismissImport",()=>{this.rig&&k("importBox").close()}),k("importBox").addEventListener("cancel",t=>{this.rig||t.preventDefault()}),k("importBox").addEventListener("close",()=>this.token=null),k("glbFile").onchange=t=>{let n=t.target.files[0];t.target.value="",n&&this.load(n)},ve("loadSetup",()=>k("jsonFile").click()),k("jsonFile").onchange=t=>{let n=t.target.files[0];t.target.value="",n&&this.restore(n)},ve("saveSetup",()=>this.save()),ve("guide",()=>k("rigHelp").showModal()),ve("closeRigHelp",()=>k("rigHelp").close());for(let t of document.querySelectorAll("[data-tool]"))t.onclick=()=>this.selectTool(t.dataset.tool);for(let t of document.querySelectorAll("[data-display]"))t.onclick=()=>{this.comparison.chooseMode(),this.display(+t.dataset.display)};ve("boneOverlay",()=>{this.view.bones=!this.view.bones,k("boneOverlay").setAttribute("aria-pressed",this.view.bones),this.view.dirty=!0}),ve("rigFit",()=>this.view.home()),ve("rigIn",()=>this.view.magnify(1.28)),ve("rigOut",()=>this.view.magnify(1/1.28)),ve("frameMask",()=>this.view.focus()),ve("undoMask",()=>this.history(!1)),ve("redoMask",()=>this.history(!0)),ve("clearMask",()=>this.modify(()=>this.rig.mask.fill(0))),ve("smoothMask",()=>this.modify(()=>this.rig.e.ch_smooth()));for(let[t,n]of[["replacePart","replace"],["addPart","add"],["removePart","subtract"]])ve(t,()=>this.modify(()=>this.rig.partWeights(k("rigPart").value,n)));k("rigPart").onchange=k("soloPart").onchange=()=>this.solo(),k("rigMotion").onchange=()=>{this.restart(),this.setPlaying(!0)},k("enableRig").onchange=()=>{this.clothing.stop(),this.view.finish(),this.regions.notifyChange(),this.rig.e.ch_reset(),k("enableRig").checked||this.rig.e.ch_follow(),this.playback.resume(),this.refreshCount(),++this.rig.shapeVersion,this.view.dirty=!0};for(let t of lr)k(t).oninput=()=>this.parameters(Le.includes(t)?this.presets.keepPair():void 0);k("brushSymmetry").onchange=()=>{this.view.finish(),this.parameters(),this.updateHint(),this.view.cursor.hidden||this.view.cursorAt(this.view.cursorX,this.view.cursorY),this.rig.symmetry&&!this.rig.mirrorPairs&&this.notify("No matching left and right vertices found. Strokes will stay on one side.")},ve("rigPlay",()=>this.setPlaying(!this.playing)),ve("rigStep",()=>{this.playback.step(1)||(this.setPlaying(!1),this.advance(1))}),ve("rigRestart",()=>this.restart()),ve("nudge",()=>this.nudge()),ve("resetRig",()=>{this.presets.reset(),this.notify("Physics reset for "+this.regions.current.name+".")}),document.addEventListener("dragover",t=>{t.dataTransfer.types.includes("Files")&&(t.preventDefault(),k("dropOverlay").hidden=!!document.querySelector("dialog[open]"),k("pickGlb").classList.add("dragging"))});let e=()=>{k("dropOverlay").hidden=!0,k("pickGlb").classList.remove("dragging")};document.addEventListener("dragleave",t=>{t.relatedTarget||e()}),document.addEventListener("drop",t=>{if(t.preventDefault(),e(),k("regionDialog").open||k("bakeDialog").open||k("presetDialog").open||k("boneDialog").open)return;let n=t.dataTransfer.files[0];if(n){if(this.rig&&/\.json$/i.test(n.name)){this.restore(n);return}if(this.regions?.hasWork&&!k("importBox").open){this.open(),this.status("Drop the file here again to replace the current project.");return}this.load(n)}}),window.addEventListener("keydown",t=>{if(!this.rig||document.querySelector("dialog[open]")||t.altKey||t.target===k("keySeconds")||t.target===k("previewTime")||t.target===k("frameNumber")||t.target===k("previewFps"))return;let n=t.key.toLowerCase();if(this.pinTool&&n==="escape"){t.preventDefault(),this.clothing.stop();return}if(n==="escape"&&this.playback.cancel()){t.preventDefault();return}if(t.ctrlKey||t.metaKey){if(n==="s"||n==="o"){t.preventDefault(),t.repeat||k(n==="s"?"saveProject":"importGlb").click();return}if(n==="z"||n==="y"){t.preventDefault();let a=n==="y"||t.shiftKey;k(this.pinTool?a?"redoPins":"undoPins":a?"redoMask":"undoMask").click()}return}let i=t.target===k("rigMotion")&&(n==="c"||n==="o");if(t.target.matches("select")&&!i||n===" "&&t.target.matches("button,input,summary")&&t.target!==k("motionScrub")&&t.target!==k("keyTime"))return;if(["c","o","escape"].includes(n)){t.preventDefault(),i&&k("rigScene").focus({preventScroll:!0}),this.comparison.key(t);return}["1","2","3"].includes(n)&&this.comparison.chooseMode();let s={b:()=>this.selectTool("paint"),e:()=>this.selectTool("erase"),s:()=>this.selectTool("smooth"),x:()=>{!t.repeat&&!this.tuning&&this.tool!=="test"&&!this.view.drag&&k("brushSymmetry").click()},t:()=>this.selectTool("test"),n:()=>this.nudge(),f:()=>this.view.home(),r:()=>this.restart()," ":()=>this.setPlaying(!this.playing),".":()=>k("rigStep").click(),",":()=>this.playback.step(-1),"[":()=>this.playback.stepFrame(-1),"]":()=>this.playback.stepFrame(1),1:()=>this.display(0),2:()=>this.display(1),3:()=>this.display(2),"?":()=>k("rigHelp").showModal(),"=":()=>this.view.magnify(1.2),"+":()=>this.view.magnify(1.2),"-":()=>this.view.magnify(1/1.2)}[n];s&&(t.preventDefault(),s())})}};function Ng(r){return Math.min(100,Math.max(0,r))}async function Ug(){let r=ol();if(!r)return;let e=document.getElementById("blenderLaunch");e.textContent="Connecting to Blender\u2026";try{let i=document.createElement("template");if(i.innerHTML=await r.panel(),!i.content.querySelector("#characterApp")||i.content.querySelector("script,iframe,object"))throw Error("Invalid editor panel. Reinstall the Blender add-on.");e.replaceWith(i.content)}catch(i){e.textContent=i.message;return}Bd();let t=new Ba;function n(i){t.rig&&t.frame(i),requestAnimationFrame(n)}document.addEventListener("visibilitychange",()=>{t.last=t.fpsSince=performance.now(),t.frames=t.acc=0}),requestAnimationFrame(n),await cl(t,r)}Ug();})();
