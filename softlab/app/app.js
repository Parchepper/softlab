/*! Licenses in THIRD_PARTY.txt */
(()=>{var Us=a=>document.getElementById(a);function lc(a,e,t,n){let i=a.regions,s=Us("regionSync"),r=Us("syncNow");s.hidden=!1;let o=t.revision||0,c,l,h=!1,d=!1,u=!1,p=!1,f=!1,m=n.sync?.revision||0;function b(S,E=!1){u||(Us("syncStatus").textContent=S,s.classList.toggle("warning",E))}function g(S){p=!0,clearTimeout(c),clearTimeout(l),i.onChange=null,b(S,!0),r.hidden=!0}if(t.warning||n.detached){g(t.warning||"Send the character again to reconnect.");return}if(t.setup)try{i.loadLinked(t),a.showSetup(t.setup),a.notify("Regions restored from Blender.")}catch(S){g("Unable to restore regions. Previous setup protected. "+S.message);return}let y=()=>b("Regions synced \xB7 Save .blend");function v(S){if(!(u||p)){if(S.detached){g("Project changed. Send the character again.");return}h||d||f||S.sync?.revision>=o&&(clearTimeout(l),m=S.sync.revision,m>o?g("Another tab synced changes. Reopen before editing."):S.sync.error?b(S.sync.error,!0):o&&y())}}function x(){clearTimeout(l),!(u||p||f||m>=o)&&(l=setTimeout(async()=>{try{v(await e.info()),!h&&!d&&x()}catch{b("Sync unconfirmed. Retry or use Save setup.",!0)}},420))}async function _(){if(clearTimeout(c),!(!h||d||u||p)){d=!0,f=!1,h=!1,b("Syncing regions\u2026");try{let S=i.linkedDocument(o+1,Us("enableRig").checked);o=(await e.saveRegions(S)).revision,x()}catch(S){f=!0,b(S.message+" Use Save setup to keep a backup.",!0)}finally{d=!1,h&&_()}}}function M(){h=!0,b("Syncing regions\u2026"),clearTimeout(c),c=setTimeout(_,380)}function w(){document.hidden&&_()}function A(S){(h||d||f)&&(_(),S.preventDefault(),S.returnValue="")}r.hidden=!1,r.onclick=()=>{a.view.finish(),h=!0,_()},i.onChange=M,window.addEventListener("blur",_),window.addEventListener("beforeunload",A),document.addEventListener("visibilitychange",w),e.sync={flush:_,check:v,dispose(){_(),u=!0,clearTimeout(c),clearTimeout(l),window.removeEventListener("blur",_),window.removeEventListener("beforeunload",A),document.removeEventListener("visibilitychange",w),i.onChange=null,r.onclick=null}},o>m?(b("Syncing regions\u2026"),x()):n.sync?.error?b(n.sync.error,!0):t.setup?b("Regions restored"):b("Region sync ready")}var ct=a=>document.getElementById(a),Nh="The recovery copy changed in another tab. Check it in Open.";function hc(){let a;function e(){return a||(a=new Promise((n,i)=>{let s=window.indexedDB.open("SoftLabRecovery",1);s.onupgradeneeded=()=>s.result.createObjectStore("project"),s.onsuccess=()=>n(s.result),s.onerror=s.onblocked=()=>i(Error("Browser storage unavailable."))})),a}async function t(n,i,s){let r=await e();return new Promise((o,c)=>{let l,h,d=n==="save"||n==="discard",u=r.transaction("project",d?"readwrite":"readonly"),p=u.objectStore("project");u.oncomplete=()=>o(l),u.onabort=()=>c(h||u.error||Error("Could not access recovery storage."));let f=p.get("meta");f.onsuccess=()=>{try{let m=f.result||null;if(n==="info"){l=m;return}if((m?.stamp||"")!==i)throw Error(Nh);if(n==="read"){let b=p.get("archive");b.onsuccess=()=>{l=b.result}}else if(n==="discard")p.clear(),l=null;else{let b=Date.now();l={at:b,stamp:b+"-"+Math.random().toString(36).slice(2)},p.put(s,"archive"),p.put(l,"meta")}}catch(m){h=m,u.abort()}}})}return t}function dc(a,{archive:e,consent:t,download:n,saveFile:i}){let s=ct("autoRecover"),r=ct("recoveryState"),o=ct("recoveryOffer"),c=ct("backupNow"),l=[...o.querySelectorAll("button")],h,d,u,p,f=0,m=!1,b=0,g=S=>new Date(S).toLocaleString(void 0,{dateStyle:"short",timeStyle:"short"});function y(){o.hidden=!d;for(let S of l)S.disabled=m||!!u;ct("recoveryDate").textContent=d?"Recovery copy \xB7 "+g(d.at):"",s.disabled=!h||m}function v(){++b,clearTimeout(p),s.checked=!1,c.hidden=!0,r.textContent=d?"Copy available in Open":"Off",y()}function x(){v(),r.textContent="Local copy unavailable",c.hidden=!1,a.rig&&a.notify("Recovery unavailable. Use Save project for a downloaded backup.")}async function _(S){let E=++f;h=S,m=!0,y();try{let T=await h("info");if(E!==f)return;d=T,v()}catch{E===f&&x()}finally{E===f&&(m=!1,y())}}function M(S=1800){s.checked&&(clearTimeout(p),r.textContent="Edits pending",p=setTimeout(w,S))}async function w(){if(!s.checked||!a.rig)return;if(u||a.view.drag||a.baking||a.busy)return M(800);let S=b,E=a.rig,T=d?.stamp||"";r.textContent="Saving\u2026",u=(async()=>{let I=await e();S!==b||E!==a.rig||(d=await h("save",T,I),S===b&&r.textContent==="Saving\u2026"&&(r.textContent="Saved "+g(d.at)),S!==b&&!s.checked&&(r.textContent="Copy available in Open"))})(),y();try{await u}catch{if(S===b){try{d=await h("info")}catch{}x()}}finally{u=null,y()}}s.onchange=()=>{if(!s.checked||!t()||d&&!window.confirm("Replace the existing local recovery copy with this project? Download the previous copy from Open to keep it."))return v();c.hidden=!0,M(0)},c.onclick=i;async function A(S){if(!d||m||u||S==="discard"&&!window.confirm("Discard the local recovery copy? Your open work and downloaded files will stay unchanged."))return;let E=s.checked;S!=="download"&&v(),m=!0,y();try{if(S==="discard")await h("discard",d.stamp),d=null,v(),a.status("Recovery copy discarded.");else{let T=await h("read",d.stamp);if(!T?.size)throw Error("No recovery copy available.");S==="download"?n(T,"SoftLab-recovery.softlab"):await a.load(Object.assign(T,{name:"SoftLab-recovery.softlab"}))?a.notify("Recovered a separate copy. Save project to keep it."):E&&(s.checked=!0,M())}}catch(T){try{d=await h("info")}catch{}a.status(T.message||"Recovery copy unavailable.",!0)}finally{m=!1,y()}}ct("restoreRecovery").onclick=()=>A("restore"),ct("downloadRecovery").onclick=()=>A("download"),ct("discardRecovery").onclick=()=>A("discard"),ct("characterApp").addEventListener("change",S=>{S.target!==s&&M()});for(let S of["pointerup","wheel"])ct("rigStage").addEventListener(S,()=>M(),{passive:!0});for(let S of["floorGrid","boneOverlay","compareView","editWeights","editPhysics","rigPlay"])ct(S).addEventListener("click",()=>M());return document.addEventListener("visibilitychange",()=>{document.hidden&&s.checked&&r.textContent==="Edits pending"&&M(0)}),y(),{connect:_,pause:v,edited:M,get available(){return!!d}}}var Ds=a=>document.getElementById(a);function Uh(){if(location.hostname!=="127.0.0.1"||location.protocol!=="http:")return null;let a=location.hash.slice(1);try{return/^[A-Za-z0-9_-]{43}$/.test(a)&&(sessionStorage.setItem("softlab-session",a),history.replaceState(null,"",location.pathname)),sessionStorage.getItem("softlab-session")}catch{return a||null}}function Fs(a){let e=a?.blenderLink,t=Ds("blenderState");if(t.hidden=!e,!e){Ds("regionSync").hidden=!0;return}t.classList.toggle("lost",!e.online),t.textContent=e.online?"Blender connected":"Blender offline \xB7 Download GLB available"}function Dh(a,e=fetch){async function t(n,i={}){let s;try{s=await e(n,{...i,cache:"no-store",mode:"same-origin",credentials:"omit",redirect:"error",headers:{...i.headers,"X-SoftLab-Session":a}})}catch{throw Error("Blender is unavailable. Reopen the editor from its SoftLab panel.")}if(!s.ok){let r=await s.json().catch(()=>({}));throw Error(r.error||"Could not reach the Blender session.")}return s}return{online:!0,async info(){return(await t("/session")).json()},async saveView(n){await t("/view",{method:"POST",headers:{"Content-Type":"text/plain"},body:n,keepalive:!0})},async presets(){return(await t("/presets")).json()},async savePresets(n){return(await t("/presets",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)})).json()},async source(){return(await t("/source.glb")).arrayBuffer()},async project(){return(await t("/project.softlab")).blob()},async recovery(n,i="",s){let r={"X-SoftLab-Revision":i||"empty"};return n==="read"?(await t("/recovery.softlab",{headers:r})).blob():n==="info"?(await t("/recovery")).json():(await t(n==="discard"?"/recovery/discard":"/recovery",{method:"POST",headers:{...r,"Content-Type":"application/octet-stream"},body:s})).json()},async regions(){return(await t("/regions")).json()},async saveRegions(n){return(await t("/regions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)})).json()},async send(n,i,s,r=null){return(await t("/bake",{method:"POST",headers:{"Content-Type":"model/gltf-binary","X-SoftLab-Fps":String(i),"X-SoftLab-Loop":s?"1":"0",...Number.isInteger(r)?{"X-SoftLab-Source":String(r)}:{}},body:n})).json()}}}async function uc(a){let e=Uh();if(!e)return a.projects.recovery.connect(hc()),a.open();let t=Dh(e);a.open(!0),a.status("Connecting to Blender\u2026");try{let n=await t.info();if(!Ds("importBox").open||a.busy||a.rig)return;a.layout.connect(t,n.layout),await a.projects.recovery.connect(t.recovery),await a.presets.connect(n.presets?t:null);let i=n.regions?await t.regions().catch(()=>({warning:"Setup unavailable. Reopen to sync regions."})):null,s=n.project?Object.assign(await t.project(),{name:n.name}):{name:n.name,size:n.size,arrayBuffer:()=>t.source()};if(a.rig||a.busy||!Ds("importBox").open)return;let r=await a.load(s,n.sample);if(!r||a.rig!==r)return;document.title=n.name+" \xB7 SoftLab for Blender",t.canApply=n.canApply===!0,t.target=n.target,t.detached=!!n.detached,t.staged=n.staged||[],t.receipts=n.receipts||{},r.blenderLink=t,Fs(r),i&&lc(a,t,i,n),a.projects.recovery.available&&a.notify("A local recovery copy is available in Open.");let o=async()=>{if(a.rig?.blenderLink!==t){clearInterval(c),window.removeEventListener("focus",o);return}if(!document.hidden){try{let l=await t.info();t.detached=!!l.detached,t.staged=l.staged||[],t.receipts=l.receipts||{},t.sync?.check(l),t.online=!0}catch{t.online=!1}a.rig?.blenderLink===t&&Fs(a.rig)}},c=setInterval(o,15e3);window.addEventListener("focus",o)}catch(n){!a.rig&&!a.busy&&(a.open(),a.status(n.message,!0))}}var Tt=a=>document.getElementById(a);function Fh(a,e,t,n){if(!t||n||a<2)return[{x:0,width:a,original:n}];let i=Math.min(a-1,Math.max(1,Math.round(a*e)));return[{x:0,width:i,original:!0},{x:i,width:a-i,original:!1}]}function fc(a){let e=a.view,t=Tt("rigStage"),n=Tt("splitHandle"),i=Tt("compareView"),s=Tt("holdOriginal"),r=Tt("physicsBadge"),o=!1,c=!1,l=.5,h=null,d=null,u=()=>!a.rig||a.baking||e.pointers.size||e.drag||document.querySelector("dialog[open]");function p(){e.pickKey=e.floorKey=e.overlayKey=null,e.cursor.hidden=!0,e.dirty=!0,t.classList.toggle("comparing",o&&!c),t.classList.toggle("peeking",c),i.setAttribute("aria-pressed",String(o)),s.setAttribute("aria-pressed",String(c)),Tt("compareLabels").hidden=!(o||c),n.hidden=r.hidden=!o||c,Tt("originalBadge").textContent=c?"Original \xB7 No physics":"Without physics",a.rig&&a.tool&&a.updateHint()}function f(x){let _=Math.min(70,Math.max(30,Math.round(x)));l=_/100,t.style.setProperty("--split",_+"%"),n.setAttribute("aria-valuenow",String(_)),n.setAttribute("aria-valuetext",_+"% original, "+(100-_)+"% simulation"),e.cursor.hidden=!0,e.dirty=!0}function m(){u()||c||d!==null||(o=!o,o?(h=e.mode,a.display(1)):(h!==null&&e.mode===1&&a.display(h),h=null),p())}function b(x){x===c||x&&(u()||d!==null)||(c=x,p())}i.addEventListener("click",x=>{m(),x.detail>0&&e.el.focus({preventScroll:!0})}),s.addEventListener("pointerdown",x=>{x.button===0&&(s.setPointerCapture(x.pointerId),b(!0))});for(let x of["lostpointercapture","pointercancel","pointerup","blur"])s.addEventListener(x,()=>b(!1));let g=x=>x.key===" "||x.key==="Enter";s.addEventListener("keydown",x=>{g(x)&&(x.preventDefault(),b(!0))}),s.addEventListener("keyup",x=>{g(x)&&b(!1)}),window.addEventListener("keyup",x=>{x.key.toLowerCase()==="o"&&b(!1)});let y=()=>{d!==null&&(e.dirty=!0),d=null,n.classList.remove("dragging"),b(!1)};window.addEventListener("blur",y),document.addEventListener("visibilitychange",y);let v=x=>{let _=e.el.getBoundingClientRect();_.width&&f((x.clientX-_.left)*100/_.width)};n.addEventListener("pointerdown",x=>{x.button!==0||u()||d!==null||(n.setPointerCapture(x.pointerId),d=x.pointerId,n.classList.add("dragging"),v(x))}),n.addEventListener("pointermove",x=>{x.pointerId===d&&v(x)});for(let x of["lostpointercapture","pointercancel","pointerup"])n.addEventListener(x,_=>{_.pointerId===d&&y()});return n.addEventListener("dblclick",()=>f(50)),n.addEventListener("keydown",x=>{let _=x.shiftKey?10:2,M={ArrowLeft:l*100-_,ArrowRight:l*100+_,Home:30,End:70,Enter:50}[x.key];M!==void 0&&(x.preventDefault(),f(M))}),{get active(){return o&&!c},get holding(){return c},get resizing(){return d!==null},snapshot(){return{compare:o,split:Math.round(l*100)}},restore(x){o=x.compare,c=!1,h=null,f(x.split),p()},panes(x){if(o&&!c){let _=Tt("enableRig").checked&&!!a.regions.simulated,M=_?"With physics":Tt("enableRig").checked?"No active region":"Physics off";r.textContent!==M&&(r.textContent=M,r.classList.toggle("inactive",!_))}return Fh(x,l,o,c)},key(x){x.repeat||(x.key.toLowerCase()==="o"?b(!0):x.key==="Escape"?c?b(!1):o&&m():m())},reset(){o=c=!1,h=d=null,n.classList.remove("dragging"),f(50),p()},chooseMode(){h=null}}}var Bh=Uint32Array.from({length:256},(a,e)=>{for(let t=0;t<8;++t)e=e&1?e>>>1^3988292384:e>>>1;return e});function Yr(a){return a.length>0&&a.length<65535&&a.reduce((e,t)=>e+t.blob.size+76+2*t.job.filename.length,22)<=134217728}async function pc(a,e,t=()=>{}){if(!Yr(a))throw Error("Use the individual Save GLB buttons for this batch.");let n=new Set;for(let{job:i}of a){if(!/^SoftLab-[a-zA-Z0-9_-]+\.glb$/.test(i.filename)||n.has(i.filename))throw Error("These files need distinct GLB filenames.");n.add(i.filename)}return Qr(a.map(({job:i,blob:s})=>[i.filename,s]),e,t)}function Jr(a,e){for(let t=0;t<e.length;++t)a=a>>>8^Bh[(a^e[t])&255];return a}async function Qr(a,e,t=()=>{}){let n=[],i=[],s=0,r=0;for(let[l,[h,d]]of a.entries()){let u=new TextEncoder().encode(h),p=-1;for(let y=0,v=1024*1024;y<d.size;y+=v){let x=new Uint8Array(await d.slice(y,y+v).arrayBuffer());if(e?.aborted)throw new DOMException("Cancelled","AbortError");p=Jr(p,x),t((l+Math.min(1,(y+v)/d.size))/a.length)}let f=new Uint8Array(30),m=new DataView(f.buffer);m.setUint32(0,67324752,!0),m.setUint16(4,20,!0),m.setUint16(12,33,!0),m.setUint32(14,~p,!0),m.setUint32(18,d.size,!0),m.setUint32(22,d.size,!0),m.setUint16(26,u.length,!0),n.push(f,u,d);let b=new Uint8Array(46),g=new DataView(b.buffer);g.setUint32(0,33639248,!0),g.setUint16(4,20,!0),b.set(f.subarray(4),6),g.setUint32(42,s,!0),i.push(b,u),r+=b.length+u.length,s+=f.length+u.length+d.size}let o=new Uint8Array(22),c=new DataView(o.buffer);return c.setUint32(0,101010256,!0),c.setUint16(8,a.length,!0),c.setUint16(10,a.length,!0),c.setUint32(12,r,!0),c.setUint32(16,s,!0),new Blob([...n,...i,o],{type:"application/zip"})}function je(a,e=a.motion){let t,n;if(e==="sway")t=e,n=Math.PI*2/4.2;else{let i=/^clip-\d+$/.test(e)?Number(e.slice(5)):-1,s=a.clips[i];if(!s)return null;n=s.duration,t=a.blenderLink?.target?.clips?.[i]?.id||a.projectIds?.[i]||"source:"+a.id+":"+i}return n>=1/120&&n<=3600?{id:t,duration:n,ticks:Math.round(n*120)}:null}function mc(a,e,t=globalThis.prompt?.bind(globalThis)){let n=new Set(e.map(i=>i.id));for(let i of e){let s=/^clip:(\d+):([\s\S]*)$/.exec(i.id);if(!s)continue;let r=a.clips.map((c,l)=>({name:c.name||"",i:l,spec:je(a,"clip-"+l)})).filter(c=>c.name===s[2]&&c.spec&&a.blenderLink?.target?.clips?.[c.i]?.kind!=="AMBIGUOUS"),o;if(r.length===1&&s[1]==="0"&&!e.some(c=>c.id!==i.id&&c.id.replace(/^clip:\d+:/,"")===s[2]))o=r[0];else if(r.length&&t){let c=r.filter(l=>!n.has(l.spec.id));if(c.length){let l=t("Choose the source number for the saved blend keys of \u201C"+s[2]+"\u201D (old take "+(Number(s[1])+1)+`). Cancel to keep the keys unassigned.
`+c.map(h=>h.i+1+" \xB7 "+h.name+" \xB7 "+h.spec.duration.toFixed(2)+" s").join(`
`));o=c.find(h=>String(h.i+1)===l?.trim())}}!o||n.has(o.spec.id)||(i.id=o.spec.id,n.add(i.id))}return e}function Rt(a,e=a.motion){let t=je(a,e);return t&&a.regions?.blendTracks?.find(n=>n.id===t.id)}function Qt(a=[]){let e=new Set,t=0,n=i=>{if(!i)throw Error("Invalid preset blend keyframes.")};return n(Array.isArray(a)&&a.length<=256),a.map(i=>{n(i&&typeof i.id=="string"&&i.id.length&&i.id.length<=512&&!e.has(i.id));let{id:s,enabled:r,interpolation:o,keys:c}=i;e.add(s),n(typeof r=="boolean"&&["linear","smooth","hold"].includes(o)),n(Array.isArray(c)&&c.length&&(t+=c.length)<=16e3);let l=-1;return{id:s,enabled:r,interpolation:o,keys:c.map(h=>{n(Array.isArray(h)&&h.length===2);let[d,u]=h;return n(Number.isInteger(d)&&d>l&&d<=432e3),n(Number.isInteger(u)&&u>=0&&u<=100),l=d,[d,u]})}})}function Kn(a,e){let t=0,n=a.length;for(;t<n;){let i=t+n>>1;a[i][0]<=e?t=i+1:n=i}return t}function gc(a,e,t){let n=a.keys.slice(),i=Kn(n,e);return n[i-1]?.[0]===e?n[i-1]=[e,t]:n.splice(i,0,[e,t]),{...a,enabled:!0,keys:n}}function lt({keys:a,interpolation:e},t){let n=Kn(a,t);if(!n)return a[0][1];let[i,s]=a[n-1];if(n===a.length||t===i||e==="hold")return s;let[r,o]=a[n],c=(t-i)/(r-i);return s+(o-s)*(e==="smooth"?c*c*(3-2*c):c)}function Di(a=[]){let e=new Set,t=n=>{if(!n)throw Error("Invalid bake history in setup.")};return t(Array.isArray(a)&&a.length<=256),a.map(n=>{t(n&&typeof n.id=="string"&&n.id.length&&n.id.length<=128&&!e.has(n.id));let{id:i,recipe:s,fps:r,loop:o,quality:c,result:l}=n;return e.add(i),t(typeof s=="string"&&/^[a-f0-9]{16}$/.test(s)&&[5,10,15,24,30,60].includes(r)&&typeof o=="boolean"&&["auto","compressed","high","exact"].includes(c)&&typeof l=="string"&&/^[a-zA-Z0-9_.-]{1,200}$/.test(l)),{id:i,recipe:s,fps:r,loop:o,quality:c,result:l}})}function bc(a,e){let[t]=Di([e]);a.bakeRecords=a.bakeRecords.filter(n=>n.id!==t.id).slice(-255).concat(t),a.notifyChange()}var Oh=new TextEncoder;function Yn(a){let e=2166136261,t=5381;for(let n of a){let i=ArrayBuffer.isView(n)?new Uint8Array(n.buffer,n.byteOffset,n.byteLength):Oh.encode(JSON.stringify(n));e^=i.length;for(let s=0;s<i.length;++s)e=Math.imul(e^i[s],16777619),t=Math.imul(t,33)^i[s]}return[e,t].map(n=>(n>>>0).toString(16).padStart(8,"0")).join("")}function yc(a){return Yn([a.duration,...a.tracks.flatMap(e=>[e.name,e.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline?"cubic":e.getInterpolation(),e.times,e.values])])}function xc(a){let e=[a.indices,a.joints,a.weights,a.parents,a.fit.elements],t=n=>n.isInterleavedBufferAttribute?n.data.array:n.array;for(let n of a.parts){let i=n.mesh.geometry;e.push([n.nodeIndex,n.primitiveIndex,n.v],t(i.attributes.position));for(let s of n.morphs||[])e.push(t(s));n.skin?e.push(n.skin.bones.map(s=>s.name),n.skin.boneInverses.map(s=>s.elements)):e.push(n.restMatrix.elements)}return Yn(e)}var Da="176";var ci=0,tl=1,Fa=2;var wa=1;var Sa=100;var Aa=204,Ea=205;var Ba=0,Oa=1,za=2,qi=3,Ga=4,Va=5,Ha=6,Wa=7,nl=0;var Ta="attached",il="detached",ja=300;var En=1e3,wn=1001,Ki=1002,li=1003,Xa=1004;var qa=1005;var vi=1006,Ka=1007;var fs=1008;var Ya=1009;var Tr=1015;var Ja=1023;var sl=1028;var rl=2200,al=2201,ol=2202,Tn=2300,Rn=2301,cr=2302,Sn=2400,An=2401,Yi=2402,Rr=2500,cl=2501,Qa=0,ps=1,_i=2;var ll=0;var Za="",we="srgb",et="srgb-linear",Ra="linear",lr="srgb";var Mn=7680;var Ca=519;var hr=35044;var an=2e3,dr=2001;var on=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,e);e.target=null}}},Le=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],vc=1234567,ji=Math.PI/180,hi=180/Math.PI;function pt(){let a=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Le[a&255]+Le[a>>8&255]+Le[a>>16&255]+Le[a>>24&255]+"-"+Le[e&255]+Le[e>>8&255]+"-"+Le[e>>16&15|64]+Le[e>>24&255]+"-"+Le[t&63|128]+Le[t>>8&255]+"-"+Le[t>>16&255]+Le[t>>24&255]+Le[n&255]+Le[n>>8&255]+Le[n>>16&255]+Le[n>>24&255]).toLowerCase()}function se(a,e,t){return Math.max(e,Math.min(t,a))}function $a(a,e){return(a%e+e)%e}function zh(a,e,t,n,i){return n+(a-e)*(i-n)/(t-e)}function Gh(a,e,t){return a!==e?(t-a)/(e-a):0}function Xi(a,e,t){return(1-t)*a+t*e}function Vh(a,e,t,n){return Xi(a,e,1-Math.exp(-t*n))}function Hh(a,e=1){return e-Math.abs($a(a,e*2)-e)}function Wh(a,e,t){return a<=e?0:a>=t?1:(a=(a-e)/(t-e),a*a*(3-2*a))}function jh(a,e,t){return a<=e?0:a>=t?1:(a=(a-e)/(t-e),a*a*a*(a*(a*6-15)+10))}function Xh(a,e){return a+Math.floor(Math.random()*(e-a+1))}function qh(a,e){return a+Math.random()*(e-a)}function Kh(a){return a*(.5-Math.random())}function Yh(a){a!==void 0&&(vc=a);let e=vc+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Jh(a){return a*ji}function Qh(a){return a*hi}function Zh(a){return(a&a-1)===0&&a!==0}function $h(a){return Math.pow(2,Math.ceil(Math.log(a)/Math.LN2))}function ed(a){return Math.pow(2,Math.floor(Math.log(a)/Math.LN2))}function td(a,e,t,n,i){let s=Math.cos,r=Math.sin,o=s(t/2),c=r(t/2),l=s((e+n)/2),h=r((e+n)/2),d=s((e-n)/2),u=r((e-n)/2),p=s((n-e)/2),f=r((n-e)/2);switch(i){case"XYX":a.set(o*h,c*d,c*u,o*l);break;case"YZY":a.set(c*u,o*h,c*d,o*l);break;case"ZXZ":a.set(c*d,c*u,o*h,o*l);break;case"XZX":a.set(o*h,c*f,c*p,o*l);break;case"YXY":a.set(c*p,o*h,c*f,o*l);break;case"ZYZ":a.set(c*f,c*p,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function ft(a,e){switch(e.constructor){case Float32Array:return a;case Uint32Array:return a/4294967295;case Uint16Array:return a/65535;case Uint8Array:return a/255;case Int32Array:return Math.max(a/2147483647,-1);case Int16Array:return Math.max(a/32767,-1);case Int8Array:return Math.max(a/127,-1);default:throw new Error("Invalid component type.")}}function ce(a,e){switch(e.constructor){case Float32Array:return a;case Uint32Array:return Math.round(a*4294967295);case Uint16Array:return Math.round(a*65535);case Uint8Array:return Math.round(a*255);case Int32Array:return Math.round(a*2147483647);case Int16Array:return Math.round(a*32767);case Int8Array:return Math.round(a*127);default:throw new Error("Invalid component type.")}}var eo={DEG2RAD:ji,RAD2DEG:hi,generateUUID:pt,clamp:se,euclideanModulo:$a,mapLinear:zh,inverseLerp:Gh,lerp:Xi,damp:Vh,pingpong:Hh,smoothstep:Wh,smootherstep:jh,randInt:Xh,randFloat:qh,randFloatSpread:Kh,seededRandom:Yh,degToRad:Jh,radToDeg:Qh,isPowerOfTwo:Zh,ceilPowerOfTwo:$h,floorPowerOfTwo:ed,setQuaternionFromProperEuler:td,normalize:ce,denormalize:ft},le=class a{constructor(e=0,t=0){a.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=se(this.x,e.x,t.x),this.y=se(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=se(this.x,e,t),this.y=se(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(se(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,r=this.y-e.y;return this.x=s*n-r*i+e.x,this.y=s*i+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},te=class a{constructor(e,t,n,i,s,r,o,c,l){a.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,r,o,c,l)}set(e,t,n,i,s,r,o,c,l){let h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=s,h[5]=c,h[6]=n,h[7]=r,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],o=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],p=n[5],f=n[8],m=i[0],b=i[3],g=i[6],y=i[1],v=i[4],x=i[7],_=i[2],M=i[5],w=i[8];return s[0]=r*m+o*y+c*_,s[3]=r*b+o*v+c*M,s[6]=r*g+o*x+c*w,s[1]=l*m+h*y+d*_,s[4]=l*b+h*v+d*M,s[7]=l*g+h*x+d*w,s[2]=u*m+p*y+f*_,s[5]=u*b+p*v+f*M,s[8]=u*g+p*x+f*w,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*r*h-t*o*l-n*s*h+n*o*c+i*s*l-i*r*c}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=h*r-o*l,u=o*c-h*s,p=l*s-r*c,f=t*d+n*u+i*p;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/f;return e[0]=d*m,e[1]=(i*l-h*n)*m,e[2]=(o*n-i*r)*m,e[3]=u*m,e[4]=(h*t-i*c)*m,e[5]=(i*s-o*t)*m,e[6]=p*m,e[7]=(n*c-l*t)*m,e[8]=(r*t-n*s)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,r,o){let c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*r+l*o)+r+e,-i*l,i*c,-i*(-l*r+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Zr.makeScale(e,t)),this}rotate(e){return this.premultiply(Zr.makeRotation(-e)),this}translate(e,t){return this.premultiply(Zr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Zr=new te;function hl(a){for(let e=a.length-1;e>=0;--e)if(a[e]>=65535)return!0;return!1}function ur(a){return document.createElementNS("http://www.w3.org/1999/xhtml",a)}var _c=new te().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Mc=new te().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function nd(){let a={enabled:!0,workingColorSpace:et,spaces:{},convert:function(i,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===lr&&(i.r=Ft(i.r),i.g=Ft(i.g),i.b=Ft(i.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===lr&&(i.r=oi(i.r),i.g=oi(i.g),i.b=oi(i.b))),i},fromWorkingColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},toWorkingColorSpace:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Za?Ra:this.spaces[i].transfer},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,r){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return a.define({[et]:{primaries:e,whitePoint:n,transfer:Ra,toXYZ:_c,fromXYZ:Mc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:we},outputColorSpaceConfig:{drawingBufferColorSpace:we}},[we]:{primaries:e,whitePoint:n,transfer:lr,toXYZ:_c,fromXYZ:Mc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:we}}}),a}var ze=nd();function Ft(a){return a<.04045?a*.0773993808:Math.pow(a*.9478672986+.0521327014,2.4)}function oi(a){return a<.0031308?a*12.92:1.055*Math.pow(a,.41666)-.055}var Jn,fr=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Jn===void 0&&(Jn=ur("canvas")),Jn.width=e.width,Jn.height=e.height;let i=Jn.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Jn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ur("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=Ft(s[r]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ft(t[n]/255)*255):t[n]=Ft(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},id=0,pr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:id++}),this.uuid=pt(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,o=i.length;r<o;r++)i[r].isDataTexture?s.push($r(i[r].image)):s.push($r(i[r]))}else s=$r(i);n.url=s}return t||(e.images[this.uuid]=n),n}};function $r(a){return typeof HTMLImageElement<"u"&&a instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&a instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&a instanceof ImageBitmap?fr.getDataURL(a):a.data?{data:Array.from(a.data),width:a.width,height:a.height,type:a.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var sd=0,mt=class a extends on{constructor(e=a.DEFAULT_IMAGE,t=a.DEFAULT_MAPPING,n=wn,i=wn,s=vi,r=fs,o=Ja,c=Ya,l=a.DEFAULT_ANISOTROPY,h=Za){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:sd++}),this.uuid=pt(),this.name="",this.source=new pr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new le(0,0),this.repeat=new le(1,1),this.center=new le(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new te,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isTextureArray=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isTextureArray=e.isTextureArray,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ja)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case En:e.x=e.x-Math.floor(e.x);break;case wn:e.x=e.x<0?0:1;break;case Ki:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case En:e.y=e.y-Math.floor(e.y);break;case wn:e.y=e.y<0?0:1;break;case Ki:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};mt.DEFAULT_IMAGE=null;mt.DEFAULT_MAPPING=ja;mt.DEFAULT_ANISOTROPY=1;var Ue=class a{constructor(e=0,t=0,n=0,i=1){a.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*t+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*t+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*t+r[7]*n+r[11]*i+r[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s,c=e.elements,l=c[0],h=c[4],d=c[8],u=c[1],p=c[5],f=c[9],m=c[2],b=c[6],g=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-m)<.01&&Math.abs(f-b)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+m)<.1&&Math.abs(f+b)<.1&&Math.abs(l+p+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(l+1)/2,x=(p+1)/2,_=(g+1)/2,M=(h+u)/4,w=(d+m)/4,A=(f+b)/4;return v>x&&v>_?v<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(v),i=M/n,s=w/n):x>_?x<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(x),n=M/i,s=A/i):_<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(_),n=w/s,i=A/s),this.set(n,i,s,t),this}let y=Math.sqrt((b-f)*(b-f)+(d-m)*(d-m)+(u-h)*(u-h));return Math.abs(y)<.001&&(y=1),this.x=(b-f)/y,this.y=(d-m)/y,this.z=(u-h)/y,this.w=Math.acos((l+p+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=se(this.x,e.x,t.x),this.y=se(this.y,e.y,t.y),this.z=se(this.z,e.z,t.z),this.w=se(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=se(this.x,e,t),this.y=se(this.y,e,t),this.z=se(this.z,e,t),this.w=se(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var Ce=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,r,o){let c=n[i+0],l=n[i+1],h=n[i+2],d=n[i+3],u=s[r+0],p=s[r+1],f=s[r+2],m=s[r+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d;return}if(o===1){e[t+0]=u,e[t+1]=p,e[t+2]=f,e[t+3]=m;return}if(d!==m||c!==u||l!==p||h!==f){let b=1-o,g=c*u+l*p+h*f+d*m,y=g>=0?1:-1,v=1-g*g;if(v>Number.EPSILON){let _=Math.sqrt(v),M=Math.atan2(_,g*y);b=Math.sin(b*M)/_,o=Math.sin(o*M)/_}let x=o*y;if(c=c*b+u*x,l=l*b+p*x,h=h*b+f*x,d=d*b+m*x,b===1-o){let _=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=_,l*=_,h*=_,d*=_}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,i,s,r){let o=n[i],c=n[i+1],l=n[i+2],h=n[i+3],d=s[r],u=s[r+1],p=s[r+2],f=s[r+3];return e[t]=o*f+h*d+c*p-l*u,e[t+1]=c*f+h*u+l*d-o*p,e[t+2]=l*f+h*p+o*u-c*d,e[t+3]=h*f-o*d-c*u-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,s=e._z,r=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(i/2),d=o(s/2),u=c(n/2),p=c(i/2),f=c(s/2);switch(r){case"XYZ":this._x=u*h*d+l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d-u*p*f;break;case"YXZ":this._x=u*h*d+l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d+u*p*f;break;case"ZXY":this._x=u*h*d-l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d-u*p*f;break;case"ZYX":this._x=u*h*d-l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d+u*p*f;break;case"YZX":this._x=u*h*d+l*p*f,this._y=l*p*d+u*h*f,this._z=l*h*f-u*p*d,this._w=l*h*d-u*p*f;break;case"XZY":this._x=u*h*d-l*p*f,this._y=l*p*d-u*h*f,this._z=l*h*f+u*p*d,this._w=l*h*d+u*p*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],r=t[1],o=t[5],c=t[9],l=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-c)*p,this._y=(s-l)*p,this._z=(r-i)*p}else if(n>o&&n>d){let p=2*Math.sqrt(1+n-o-d);this._w=(h-c)/p,this._x=.25*p,this._y=(i+r)/p,this._z=(s+l)/p}else if(o>d){let p=2*Math.sqrt(1+o-n-d);this._w=(s-l)/p,this._x=(i+r)/p,this._y=.25*p,this._z=(c+h)/p}else{let p=2*Math.sqrt(1+d-n-o);this._w=(r-i)/p,this._x=(s+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(se(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,s=e._z,r=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+r*o+i*l-s*c,this._y=i*h+r*c+s*o-n*l,this._z=s*h+r*l+n*c-i*o,this._w=r*h-n*o-i*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,s=this._z,r=this._w,o=r*e._w+n*e._x+i*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=r,this._x=n,this._y=i,this._z=s,this;let c=1-o*o;if(c<=Number.EPSILON){let p=1-t;return this._w=p*r+t*this._w,this._x=p*n+t*this._x,this._y=p*i+t*this._y,this._z=p*s+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,o),d=Math.sin((1-t)*h)/l,u=Math.sin(t*h)/l;return this._w=r*d+this._w*u,this._x=n*d+this._x*u,this._y=i*d+this._y*u,this._z=s*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class a{constructor(e=0,t=0,n=0){a.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(wc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(wc.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,r=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,r=e.y,o=e.z,c=e.w,l=2*(r*i-o*n),h=2*(o*t-s*i),d=2*(s*n-r*t);return this.x=t+c*l+r*d-o*h,this.y=n+c*h+o*l-s*d,this.z=i+c*d+s*h-r*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=se(this.x,e.x,t.x),this.y=se(this.y,e.y,t.y),this.z=se(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=se(this.x,e,t),this.y=se(this.y,e,t),this.z=se(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,s=e.z,r=t.x,o=t.y,c=t.z;return this.x=i*c-s*o,this.y=s*r-n*c,this.z=n*o-i*r,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ea.copy(this).projectOnVector(e),this.sub(ea)}reflect(e){return this.sub(ea.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(se(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ea=new C,wc=new Ce,tt=class{constructor(e=new C(1/0,1/0,1/0),t=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ht.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ht.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ht.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,ht):ht.fromBufferAttribute(s,r),ht.applyMatrix4(e.matrixWorld),this.expandByPoint(ht);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Bs.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Bs.copy(n.boundingBox)),Bs.applyMatrix4(e.matrixWorld),this.union(Bs)}let i=e.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ht),ht.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Fi),Os.subVectors(this.max,Fi),Qn.subVectors(e.a,Fi),Zn.subVectors(e.b,Fi),$n.subVectors(e.c,Fi),Zt.subVectors(Zn,Qn),$t.subVectors($n,Zn),yn.subVectors(Qn,$n);let t=[0,-Zt.z,Zt.y,0,-$t.z,$t.y,0,-yn.z,yn.y,Zt.z,0,-Zt.x,$t.z,0,-$t.x,yn.z,0,-yn.x,-Zt.y,Zt.x,0,-$t.y,$t.x,0,-yn.y,yn.x,0];return!ta(t,Qn,Zn,$n,Os)||(t=[1,0,0,0,1,0,0,0,1],!ta(t,Qn,Zn,$n,Os))?!1:(zs.crossVectors(Zt,$t),t=[zs.x,zs.y,zs.z],ta(t,Qn,Zn,$n,Os))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ht).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ht).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ct[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ct[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ct[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ct[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ct[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ct[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ct[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ct[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ct),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Ct=[new C,new C,new C,new C,new C,new C,new C,new C],ht=new C,Bs=new tt,Qn=new C,Zn=new C,$n=new C,Zt=new C,$t=new C,yn=new C,Fi=new C,Os=new C,zs=new C,xn=new C;function ta(a,e,t,n,i){for(let s=0,r=a.length-3;s<=r;s+=3){xn.fromArray(a,s);let o=i.x*Math.abs(xn.x)+i.y*Math.abs(xn.y)+i.z*Math.abs(xn.z),c=e.dot(xn),l=t.dot(xn),h=n.dot(xn);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var rd=new tt,Bi=new C,na=new C,Xe=class{constructor(e=new C,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):rd.setFromPoints(e).getCenter(n);let i=0;for(let s=0,r=e.length;s<r;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Bi.subVectors(e,this.center);let t=Bi.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Bi,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(na.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Bi.copy(e.center).add(na)),this.expandByPoint(Bi.copy(e.center).sub(na))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},It=new C,ia=new C,Gs=new C,en=new C,sa=new C,Vs=new C,ra=new C,Cn=class{constructor(e=new C,t=new C(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,It)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=It.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(It.copy(this.origin).addScaledVector(this.direction,t),It.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){ia.copy(e).add(t).multiplyScalar(.5),Gs.copy(t).sub(e).normalize(),en.copy(this.origin).sub(ia);let s=e.distanceTo(t)*.5,r=-this.direction.dot(Gs),o=en.dot(this.direction),c=-en.dot(Gs),l=en.lengthSq(),h=Math.abs(1-r*r),d,u,p,f;if(h>0)if(d=r*c-o,u=r*o-c,f=s*h,d>=0)if(u>=-f)if(u<=f){let m=1/h;d*=m,u*=m,p=d*(d+r*u+2*o)+u*(r*d+u+2*c)+l}else u=s,d=Math.max(0,-(r*u+o)),p=-d*d+u*(u+2*c)+l;else u=-s,d=Math.max(0,-(r*u+o)),p=-d*d+u*(u+2*c)+l;else u<=-f?(d=Math.max(0,-(-r*s+o)),u=d>0?-s:Math.min(Math.max(-s,-c),s),p=-d*d+u*(u+2*c)+l):u<=f?(d=0,u=Math.min(Math.max(-s,-c),s),p=u*(u+2*c)+l):(d=Math.max(0,-(r*s+o)),u=d>0?s:Math.min(Math.max(-s,-c),s),p=-d*d+u*(u+2*c)+l);else u=r>0?-s:s,d=Math.max(0,-(r*u+o)),p=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(ia).addScaledVector(Gs,u),p}intersectSphere(e,t){It.subVectors(e.center,this.origin);let n=It.dot(this.direction),i=It.dot(It)-n*n,s=e.radius*e.radius;if(i>s)return null;let r=Math.sqrt(s-i),o=n-r,c=n+r;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,r,o,c,l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(e.min.x-u.x)*l,i=(e.max.x-u.x)*l):(n=(e.max.x-u.x)*l,i=(e.min.x-u.x)*l),h>=0?(s=(e.min.y-u.y)*h,r=(e.max.y-u.y)*h):(s=(e.max.y-u.y)*h,r=(e.min.y-u.y)*h),n>r||s>i||((s>n||isNaN(n))&&(n=s),(r<i||isNaN(i))&&(i=r),d>=0?(o=(e.min.z-u.z)*d,c=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,c=(e.min.z-u.z)*d),n>c||o>i)||((o>n||n!==n)&&(n=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,It)!==null}intersectTriangle(e,t,n,i,s){sa.subVectors(t,e),Vs.subVectors(n,e),ra.crossVectors(sa,Vs);let r=this.direction.dot(ra),o;if(r>0){if(i)return null;o=1}else if(r<0)o=-1,r=-r;else return null;en.subVectors(this.origin,e);let c=o*this.direction.dot(Vs.crossVectors(en,Vs));if(c<0)return null;let l=o*this.direction.dot(sa.cross(en));if(l<0||c+l>r)return null;let h=-o*en.dot(ra);return h<0?null:this.at(h/r,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},J=class a{constructor(e,t,n,i,s,r,o,c,l,h,d,u,p,f,m,b){a.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,r,o,c,l,h,d,u,p,f,m,b)}set(e,t,n,i,s,r,o,c,l,h,d,u,p,f,m,b){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=i,g[1]=s,g[5]=r,g[9]=o,g[13]=c,g[2]=l,g[6]=h,g[10]=d,g[14]=u,g[3]=p,g[7]=f,g[11]=m,g[15]=b,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new a().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/ei.setFromMatrixColumn(e,0).length(),s=1/ei.setFromMatrixColumn(e,1).length(),r=1/ei.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,r=Math.cos(n),o=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(s),d=Math.sin(s);if(e.order==="XYZ"){let u=r*h,p=r*d,f=o*h,m=o*d;t[0]=c*h,t[4]=-c*d,t[8]=l,t[1]=p+f*l,t[5]=u-m*l,t[9]=-o*c,t[2]=m-u*l,t[6]=f+p*l,t[10]=r*c}else if(e.order==="YXZ"){let u=c*h,p=c*d,f=l*h,m=l*d;t[0]=u+m*o,t[4]=f*o-p,t[8]=r*l,t[1]=r*d,t[5]=r*h,t[9]=-o,t[2]=p*o-f,t[6]=m+u*o,t[10]=r*c}else if(e.order==="ZXY"){let u=c*h,p=c*d,f=l*h,m=l*d;t[0]=u-m*o,t[4]=-r*d,t[8]=f+p*o,t[1]=p+f*o,t[5]=r*h,t[9]=m-u*o,t[2]=-r*l,t[6]=o,t[10]=r*c}else if(e.order==="ZYX"){let u=r*h,p=r*d,f=o*h,m=o*d;t[0]=c*h,t[4]=f*l-p,t[8]=u*l+m,t[1]=c*d,t[5]=m*l+u,t[9]=p*l-f,t[2]=-l,t[6]=o*c,t[10]=r*c}else if(e.order==="YZX"){let u=r*c,p=r*l,f=o*c,m=o*l;t[0]=c*h,t[4]=m-u*d,t[8]=f*d+p,t[1]=d,t[5]=r*h,t[9]=-o*h,t[2]=-l*h,t[6]=p*d+f,t[10]=u-m*d}else if(e.order==="XZY"){let u=r*c,p=r*l,f=o*c,m=o*l;t[0]=c*h,t[4]=-d,t[8]=l*h,t[1]=u*d+m,t[5]=r*h,t[9]=p*d-f,t[2]=f*d-p,t[6]=o*h,t[10]=m*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ad,e,od)}lookAt(e,t,n){let i=this.elements;return Ze.subVectors(e,t),Ze.lengthSq()===0&&(Ze.z=1),Ze.normalize(),tn.crossVectors(n,Ze),tn.lengthSq()===0&&(Math.abs(n.z)===1?Ze.x+=1e-4:Ze.z+=1e-4,Ze.normalize(),tn.crossVectors(n,Ze)),tn.normalize(),Hs.crossVectors(Ze,tn),i[0]=tn.x,i[4]=Hs.x,i[8]=Ze.x,i[1]=tn.y,i[5]=Hs.y,i[9]=Ze.y,i[2]=tn.z,i[6]=Hs.z,i[10]=Ze.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],o=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],p=n[13],f=n[2],m=n[6],b=n[10],g=n[14],y=n[3],v=n[7],x=n[11],_=n[15],M=i[0],w=i[4],A=i[8],S=i[12],E=i[1],T=i[5],I=i[9],P=i[13],L=i[2],D=i[6],z=i[10],G=i[14],j=i[3],N=i[7],O=i[11],K=i[15];return s[0]=r*M+o*E+c*L+l*j,s[4]=r*w+o*T+c*D+l*N,s[8]=r*A+o*I+c*z+l*O,s[12]=r*S+o*P+c*G+l*K,s[1]=h*M+d*E+u*L+p*j,s[5]=h*w+d*T+u*D+p*N,s[9]=h*A+d*I+u*z+p*O,s[13]=h*S+d*P+u*G+p*K,s[2]=f*M+m*E+b*L+g*j,s[6]=f*w+m*T+b*D+g*N,s[10]=f*A+m*I+b*z+g*O,s[14]=f*S+m*P+b*G+g*K,s[3]=y*M+v*E+x*L+_*j,s[7]=y*w+v*T+x*D+_*N,s[11]=y*A+v*I+x*z+_*O,s[15]=y*S+v*P+x*G+_*K,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],r=e[1],o=e[5],c=e[9],l=e[13],h=e[2],d=e[6],u=e[10],p=e[14],f=e[3],m=e[7],b=e[11],g=e[15];return f*(+s*c*d-i*l*d-s*o*u+n*l*u+i*o*p-n*c*p)+m*(+t*c*p-t*l*u+s*r*u-i*r*p+i*l*h-s*c*h)+b*(+t*l*d-t*o*p-s*r*d+n*r*p+s*o*h-n*l*h)+g*(-i*o*h-t*c*d+t*o*u+i*r*d-n*r*u+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=e[9],u=e[10],p=e[11],f=e[12],m=e[13],b=e[14],g=e[15],y=d*b*l-m*u*l+m*c*p-o*b*p-d*c*g+o*u*g,v=f*u*l-h*b*l-f*c*p+r*b*p+h*c*g-r*u*g,x=h*m*l-f*d*l+f*o*p-r*m*p-h*o*g+r*d*g,_=f*d*c-h*m*c-f*o*u+r*m*u+h*o*b-r*d*b,M=t*y+n*v+i*x+s*_;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let w=1/M;return e[0]=y*w,e[1]=(m*u*s-d*b*s-m*i*p+n*b*p+d*i*g-n*u*g)*w,e[2]=(o*b*s-m*c*s+m*i*l-n*b*l-o*i*g+n*c*g)*w,e[3]=(d*c*s-o*u*s-d*i*l+n*u*l+o*i*p-n*c*p)*w,e[4]=v*w,e[5]=(h*b*s-f*u*s+f*i*p-t*b*p-h*i*g+t*u*g)*w,e[6]=(f*c*s-r*b*s-f*i*l+t*b*l+r*i*g-t*c*g)*w,e[7]=(r*u*s-h*c*s+h*i*l-t*u*l-r*i*p+t*c*p)*w,e[8]=x*w,e[9]=(f*d*s-h*m*s-f*n*p+t*m*p+h*n*g-t*d*g)*w,e[10]=(r*m*s-f*o*s+f*n*l-t*m*l-r*n*g+t*o*g)*w,e[11]=(h*o*s-r*d*s-h*n*l+t*d*l+r*n*p-t*o*p)*w,e[12]=_*w,e[13]=(h*m*i-f*d*i+f*n*u-t*m*u-h*n*b+t*d*b)*w,e[14]=(f*o*i-r*m*i-f*n*c+t*m*c+r*n*b-t*o*b)*w,e[15]=(r*d*i-h*o*i+h*n*c-t*d*c-r*n*u+t*o*u)*w,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,r=e.x,o=e.y,c=e.z,l=s*r,h=s*o;return this.set(l*r+n,l*o-i*c,l*c+i*o,0,l*o+i*c,h*o+n,h*c-i*r,0,l*c-i*o,h*c+i*r,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,r){return this.set(1,n,s,0,e,1,r,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,r=t._y,o=t._z,c=t._w,l=s+s,h=r+r,d=o+o,u=s*l,p=s*h,f=s*d,m=r*h,b=r*d,g=o*d,y=c*l,v=c*h,x=c*d,_=n.x,M=n.y,w=n.z;return i[0]=(1-(m+g))*_,i[1]=(p+x)*_,i[2]=(f-v)*_,i[3]=0,i[4]=(p-x)*M,i[5]=(1-(u+g))*M,i[6]=(b+y)*M,i[7]=0,i[8]=(f+v)*w,i[9]=(b-y)*w,i[10]=(1-(u+m))*w,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,s=ei.set(i[0],i[1],i[2]).length(),r=ei.set(i[4],i[5],i[6]).length(),o=ei.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],dt.copy(this);let l=1/s,h=1/r,d=1/o;return dt.elements[0]*=l,dt.elements[1]*=l,dt.elements[2]*=l,dt.elements[4]*=h,dt.elements[5]*=h,dt.elements[6]*=h,dt.elements[8]*=d,dt.elements[9]*=d,dt.elements[10]*=d,t.setFromRotationMatrix(dt),n.x=s,n.y=r,n.z=o,this}makePerspective(e,t,n,i,s,r,o=an){let c=this.elements,l=2*s/(t-e),h=2*s/(n-i),d=(t+e)/(t-e),u=(n+i)/(n-i),p,f;if(o===an)p=-(r+s)/(r-s),f=-2*r*s/(r-s);else if(o===dr)p=-r/(r-s),f=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=f,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,s,r,o=an){let c=this.elements,l=1/(t-e),h=1/(n-i),d=1/(r-s),u=(t+e)*l,p=(n+i)*h,f,m;if(o===an)f=(r+s)*d,m=-2*d;else if(o===dr)f=s*d,m=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=m,c[14]=-f,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ei=new C,dt=new J,ad=new C(0,0,0),od=new C(1,1,1),tn=new C,Hs=new C,Ze=new C,Sc=new J,Ac=new Ce,In=class a{constructor(e=0,t=0,n=0,i=a.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],r=i[4],o=i[8],c=i[1],l=i[5],h=i[9],d=i[2],u=i[6],p=i[10];switch(t){case"XYZ":this._y=Math.asin(se(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-se(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(se(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-se(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(se(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-se(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Sc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Sc,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ac.setFromEuler(this),this.setFromQuaternion(Ac,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};In.DEFAULT_ORDER="XYZ";var mr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},cd=0,Ec=new C,ti=new Ce,Pt=new J,Ws=new C,Oi=new C,ld=new C,hd=new Ce,Tc=new C(1,0,0),Rc=new C(0,1,0),Cc=new C(0,0,1),Ic={type:"added"},dd={type:"removed"},ni={type:"childadded",child:null},aa={type:"childremoved",child:null},_e=class a extends on{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cd++}),this.uuid=pt(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=a.DEFAULT_UP.clone();let e=new C,t=new In,n=new Ce,i=new C(1,1,1);function s(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new J},normalMatrix:{value:new te}}),this.matrix=new J,this.matrixWorld=new J,this.matrixAutoUpdate=a.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=a.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new mr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ti.setFromAxisAngle(e,t),this.quaternion.multiply(ti),this}rotateOnWorldAxis(e,t){return ti.setFromAxisAngle(e,t),this.quaternion.premultiply(ti),this}rotateX(e){return this.rotateOnAxis(Tc,e)}rotateY(e){return this.rotateOnAxis(Rc,e)}rotateZ(e){return this.rotateOnAxis(Cc,e)}translateOnAxis(e,t){return Ec.copy(e).applyQuaternion(this.quaternion),this.position.add(Ec.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Tc,e)}translateY(e){return this.translateOnAxis(Rc,e)}translateZ(e){return this.translateOnAxis(Cc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Pt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ws.copy(e):Ws.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Oi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Pt.lookAt(Oi,Ws,this.up):Pt.lookAt(Ws,Oi,this.up),this.quaternion.setFromRotationMatrix(Pt),i&&(Pt.extractRotation(i.matrixWorld),ti.setFromRotationMatrix(Pt),this.quaternion.premultiply(ti.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ic),ni.child=e,this.dispatchEvent(ni),ni.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(dd),aa.child=e,this.dispatchEvent(aa),aa.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Pt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Pt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Pt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ic),ni.child=e,this.dispatchEvent(ni),ni.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Oi,e,ld),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Oi,hd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?{min:o.boundingBox.min.toArray(),max:o.boundingBox.max.toArray()}:void 0,boundingSphere:o.boundingSphere?{radius:o.boundingSphere.radius,center:o.boundingSphere.center.toArray()}:void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:this.boundingSphere.center.toArray(),radius:this.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:this.boundingBox.min.toArray(),max:this.boundingBox.max.toArray()}));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let d=c[l];s(e.shapes,d)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(e.materials,this.material[c]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];i.animations.push(s(e.animations,c))}}if(t){let o=r(e.geometries),c=r(e.materials),l=r(e.textures),h=r(e.images),d=r(e.shapes),u=r(e.skeletons),p=r(e.animations),f=r(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),f.length>0&&(n.nodes=f)}return n.object=i,n;function r(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};_e.DEFAULT_UP=new C(0,1,0);_e.DEFAULT_MATRIX_AUTO_UPDATE=!0;_e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ut=new C,kt=new C,oa=new C,Lt=new C,ii=new C,si=new C,Pc=new C,ca=new C,la=new C,ha=new C,da=new Ue,ua=new Ue,fa=new Ue,rn=class a{constructor(e=new C,t=new C,n=new C){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),ut.subVectors(e,t),i.cross(ut);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){ut.subVectors(i,t),kt.subVectors(n,t),oa.subVectors(e,t);let r=ut.dot(ut),o=ut.dot(kt),c=ut.dot(oa),l=kt.dot(kt),h=kt.dot(oa),d=r*l-o*o;if(d===0)return s.set(0,0,0),null;let u=1/d,p=(l*c-o*h)*u,f=(r*h-o*c)*u;return s.set(1-p-f,f,p)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Lt)===null?!1:Lt.x>=0&&Lt.y>=0&&Lt.x+Lt.y<=1}static getInterpolation(e,t,n,i,s,r,o,c){return this.getBarycoord(e,t,n,i,Lt)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,Lt.x),c.addScaledVector(r,Lt.y),c.addScaledVector(o,Lt.z),c)}static getInterpolatedAttribute(e,t,n,i,s,r){return da.setScalar(0),ua.setScalar(0),fa.setScalar(0),da.fromBufferAttribute(e,t),ua.fromBufferAttribute(e,n),fa.fromBufferAttribute(e,i),r.setScalar(0),r.addScaledVector(da,s.x),r.addScaledVector(ua,s.y),r.addScaledVector(fa,s.z),r}static isFrontFacing(e,t,n,i){return ut.subVectors(n,t),kt.subVectors(e,t),ut.cross(kt).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ut.subVectors(this.c,this.b),kt.subVectors(this.a,this.b),ut.cross(kt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return a.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return a.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return a.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return a.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return a.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,s=this.c,r,o;ii.subVectors(i,n),si.subVectors(s,n),ca.subVectors(e,n);let c=ii.dot(ca),l=si.dot(ca);if(c<=0&&l<=0)return t.copy(n);la.subVectors(e,i);let h=ii.dot(la),d=si.dot(la);if(h>=0&&d<=h)return t.copy(i);let u=c*d-h*l;if(u<=0&&c>=0&&h<=0)return r=c/(c-h),t.copy(n).addScaledVector(ii,r);ha.subVectors(e,s);let p=ii.dot(ha),f=si.dot(ha);if(f>=0&&p<=f)return t.copy(s);let m=p*l-c*f;if(m<=0&&l>=0&&f<=0)return o=l/(l-f),t.copy(n).addScaledVector(si,o);let b=h*f-p*d;if(b<=0&&d-h>=0&&p-f>=0)return Pc.subVectors(s,i),o=(d-h)/(d-h+(p-f)),t.copy(i).addScaledVector(Pc,o);let g=1/(b+m+u);return r=m*g,o=u*g,t.copy(n).addScaledVector(ii,r).addScaledVector(si,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},dl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},nn={h:0,s:0,l:0},js={h:0,s:0,l:0};function pa(a,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?a+(e-a)*6*t:t<1/2?e:t<2/3?a+(e-a)*6*(2/3-t):a}var ne=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=we){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ze.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=ze.workingColorSpace){return this.r=e,this.g=t,this.b=n,ze.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=ze.workingColorSpace){if(e=$a(e,1),t=se(t,0,1),n=se(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,r=2*n-s;this.r=pa(r,s,e+1/3),this.g=pa(r,s,e),this.b=pa(r,s,e-1/3)}return ze.toWorkingColorSpace(this,i),this}setStyle(e,t=we){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,r=i[1],o=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=we){let n=dl[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ft(e.r),this.g=Ft(e.g),this.b=Ft(e.b),this}copyLinearToSRGB(e){return this.r=oi(e.r),this.g=oi(e.g),this.b=oi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=we){return ze.fromWorkingColorSpace(Ne.copy(this),e),Math.round(se(Ne.r*255,0,255))*65536+Math.round(se(Ne.g*255,0,255))*256+Math.round(se(Ne.b*255,0,255))}getHexString(e=we){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ze.workingColorSpace){ze.fromWorkingColorSpace(Ne.copy(this),t);let n=Ne.r,i=Ne.g,s=Ne.b,r=Math.max(n,i,s),o=Math.min(n,i,s),c,l,h=(o+r)/2;if(o===r)c=0,l=0;else{let d=r-o;switch(l=h<=.5?d/(r+o):d/(2-r-o),r){case n:c=(i-s)/d+(i<s?6:0);break;case i:c=(s-n)/d+2;break;case s:c=(n-i)/d+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=ze.workingColorSpace){return ze.fromWorkingColorSpace(Ne.copy(this),t),e.r=Ne.r,e.g=Ne.g,e.b=Ne.b,e}getStyle(e=we){ze.fromWorkingColorSpace(Ne.copy(this),e);let t=Ne.r,n=Ne.g,i=Ne.b;return e!==we?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(nn),this.setHSL(nn.h+e,nn.s+t,nn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(nn),e.getHSL(js);let n=Xi(nn.h,js.h,t),i=Xi(nn.s,js.s,t),s=Xi(nn.l,js.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ne=new ne;ne.NAMES=dl;var ud=0,gt=class extends on{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ud++}),this.uuid=pt(),this.name="",this.type="Material",this.blending=wa,this.side=ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Aa,this.blendDst=Ea,this.blendEquation=Sa,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ne(0,0,0),this.blendAlpha=0,this.depthFunc=qi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ca,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Mn,this.stencilZFail=Mn,this.stencilZPass=Mn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==wa&&(n.blending=this.blending),this.side!==ci&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Aa&&(n.blendSrc=this.blendSrc),this.blendDst!==Ea&&(n.blendDst=this.blendDst),this.blendEquation!==Sa&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==qi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ca&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Mn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Mn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Mn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let r=[];for(let o in s){let c=s[o];delete c.metadata,r.push(c)}return r}if(t){let s=i(e.textures),r=i(e.images);s.length>0&&(n.textures=s),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},_t=class extends gt{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ne(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new In,this.combine=nl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Me=new C,Xs=new le,fd=0,De=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:fd++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=hr,this.updateRanges=[],this.gpuType=Tr,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Xs.fromBufferAttribute(this,t),Xs.applyMatrix3(e),this.setXY(t,Xs.x,Xs.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Me.fromBufferAttribute(this,t),Me.applyMatrix3(e),this.setXYZ(t,Me.x,Me.y,Me.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Me.fromBufferAttribute(this,t),Me.applyMatrix4(e),this.setXYZ(t,Me.x,Me.y,Me.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Me.fromBufferAttribute(this,t),Me.applyNormalMatrix(e),this.setXYZ(t,Me.x,Me.y,Me.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Me.fromBufferAttribute(this,t),Me.transformDirection(e),this.setXYZ(t,Me.x,Me.y,Me.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ft(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ce(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ft(t,this.array)),t}setX(e,t){return this.normalized&&(t=ce(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ft(t,this.array)),t}setY(e,t){return this.normalized&&(t=ce(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ft(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ce(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ft(t,this.array)),t}setW(e,t){return this.normalized&&(t=ce(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=ce(t,this.array),n=ce(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=ce(t,this.array),n=ce(n,this.array),i=ce(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=ce(t,this.array),n=ce(n,this.array),i=ce(i,this.array),s=ce(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==hr&&(e.usage=this.usage),e}};var gr=class extends De{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var br=class extends De{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Pn=class extends De{constructor(e,t,n){super(new Float32Array(e),t,n)}},pd=0,it=new J,ma=new _e,ri=new C,$e=new tt,zi=new tt,Re=new C,Bt=class a extends on{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pd++}),this.uuid=pt(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(hl(e)?br:gr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new te().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return it.makeRotationFromQuaternion(e),this.applyMatrix4(it),this}rotateX(e){return it.makeRotationX(e),this.applyMatrix4(it),this}rotateY(e){return it.makeRotationY(e),this.applyMatrix4(it),this}rotateZ(e){return it.makeRotationZ(e),this.applyMatrix4(it),this}translate(e,t,n){return it.makeTranslation(e,t,n),this.applyMatrix4(it),this}scale(e,t,n){return it.makeScale(e,t,n),this.applyMatrix4(it),this}lookAt(e){return ma.lookAt(e),ma.updateMatrix(),this.applyMatrix4(ma.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ri).negate(),this.translate(ri.x,ri.y,ri.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,s=e.length;i<s;i++){let r=e[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Pn(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new tt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let s=t[n];$e.setFromBufferAttribute(s),this.morphTargetsRelative?(Re.addVectors(this.boundingBox.min,$e.min),this.boundingBox.expandByPoint(Re),Re.addVectors(this.boundingBox.max,$e.max),this.boundingBox.expandByPoint(Re)):(this.boundingBox.expandByPoint($e.min),this.boundingBox.expandByPoint($e.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Xe);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(e){let n=this.boundingSphere.center;if($e.setFromBufferAttribute(e),t)for(let s=0,r=t.length;s<r;s++){let o=t[s];zi.setFromBufferAttribute(o),this.morphTargetsRelative?(Re.addVectors($e.min,zi.min),$e.expandByPoint(Re),Re.addVectors($e.max,zi.max),$e.expandByPoint(Re)):($e.expandByPoint(zi.min),$e.expandByPoint(zi.max))}$e.getCenter(n);let i=0;for(let s=0,r=e.count;s<r;s++)Re.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(Re));if(t)for(let s=0,r=t.length;s<r;s++){let o=t[s],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Re.fromBufferAttribute(o,l),c&&(ri.fromBufferAttribute(e,l),Re.add(ri)),i=Math.max(i,n.distanceToSquared(Re))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new De(new Float32Array(4*n.count),4));let r=this.getAttribute("tangent"),o=[],c=[];for(let A=0;A<n.count;A++)o[A]=new C,c[A]=new C;let l=new C,h=new C,d=new C,u=new le,p=new le,f=new le,m=new C,b=new C;function g(A,S,E){l.fromBufferAttribute(n,A),h.fromBufferAttribute(n,S),d.fromBufferAttribute(n,E),u.fromBufferAttribute(s,A),p.fromBufferAttribute(s,S),f.fromBufferAttribute(s,E),h.sub(l),d.sub(l),p.sub(u),f.sub(u);let T=1/(p.x*f.y-f.x*p.y);isFinite(T)&&(m.copy(h).multiplyScalar(f.y).addScaledVector(d,-p.y).multiplyScalar(T),b.copy(d).multiplyScalar(p.x).addScaledVector(h,-f.x).multiplyScalar(T),o[A].add(m),o[S].add(m),o[E].add(m),c[A].add(b),c[S].add(b),c[E].add(b))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let A=0,S=y.length;A<S;++A){let E=y[A],T=E.start,I=E.count;for(let P=T,L=T+I;P<L;P+=3)g(e.getX(P+0),e.getX(P+1),e.getX(P+2))}let v=new C,x=new C,_=new C,M=new C;function w(A){_.fromBufferAttribute(i,A),M.copy(_);let S=o[A];v.copy(S),v.sub(_.multiplyScalar(_.dot(S))).normalize(),x.crossVectors(M,S);let T=x.dot(c[A])<0?-1:1;r.setXYZW(A,v.x,v.y,v.z,T)}for(let A=0,S=y.length;A<S;++A){let E=y[A],T=E.start,I=E.count;for(let P=T,L=T+I;P<L;P+=3)w(e.getX(P+0)),w(e.getX(P+1)),w(e.getX(P+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new De(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);let i=new C,s=new C,r=new C,o=new C,c=new C,l=new C,h=new C,d=new C;if(e)for(let u=0,p=e.count;u<p;u+=3){let f=e.getX(u+0),m=e.getX(u+1),b=e.getX(u+2);i.fromBufferAttribute(t,f),s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,b),h.subVectors(r,s),d.subVectors(i,s),h.cross(d),o.fromBufferAttribute(n,f),c.fromBufferAttribute(n,m),l.fromBufferAttribute(n,b),o.add(h),c.add(h),l.add(h),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(m,c.x,c.y,c.z),n.setXYZ(b,l.x,l.y,l.z)}else for(let u=0,p=t.count;u<p;u+=3)i.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),r.fromBufferAttribute(t,u+2),h.subVectors(r,s),d.subVectors(i,s),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Re.fromBufferAttribute(e,t),Re.normalize(),e.setXYZ(t,Re.x,Re.y,Re.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,d=o.normalized,u=new l.constructor(c.length*h),p=0,f=0;for(let m=0,b=c.length;m<b;m++){o.isInterleavedBufferAttribute?p=c[m]*o.data.stride+o.offset:p=c[m]*h;for(let g=0;g<h;g++)u[f++]=l[p++]}return new De(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new a,n=this.index.array,i=this.attributes;for(let o in i){let c=i[o],l=e(c,n);t.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let c=[],l=s[o];for(let h=0,d=l.length;h<d;h++){let u=l[h],p=e(u,n);c.push(p)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,c=r.length;o<c;o++){let l=r[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let i={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){let p=l[d];h.push(p.toJSON(e.data))}h.length>0&&(i[c]=h,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let l in i){let h=i[l];this.setAttribute(l,h.clone(t))}let s=e.morphAttributes;for(let l in s){let h=[],d=s[l];for(let u=0,p=d.length;u<p;u++)h.push(d[u].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let r=e.groups;for(let l=0,h=r.length;l<h;l++){let d=r[l];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},kc=new J,vn=new Cn,qs=new Xe,Lc=new C,Ks=new C,Ys=new C,Js=new C,ga=new C,Qs=new C,Nc=new C,Zs=new C,cn=class extends _e{constructor(e=new Bt,t=new _t){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,r=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let o=this.morphTargetInfluences;if(s&&o){Qs.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let h=o[c],d=s[c];h!==0&&(ga.fromBufferAttribute(d,e),r?Qs.addScaledVector(ga,h):Qs.addScaledVector(ga.sub(t),h))}t.add(Qs)}return t}raycast(e,t){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),qs.copy(n.boundingSphere),qs.applyMatrix4(s),vn.copy(e.ray).recast(e.near),!(qs.containsPoint(vn.origin)===!1&&(vn.intersectSphere(qs,Lc)===null||vn.origin.distanceToSquared(Lc)>(e.far-e.near)**2))&&(kc.copy(s).invert(),vn.copy(e.ray).applyMatrix4(kc),!(n.boundingBox!==null&&vn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,vn)))}_computeIntersections(e,t,n){let i,s=this.geometry,r=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,d=s.attributes.normal,u=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(r))for(let f=0,m=u.length;f<m;f++){let b=u[f],g=r[b.materialIndex],y=Math.max(b.start,p.start),v=Math.min(o.count,Math.min(b.start+b.count,p.start+p.count));for(let x=y,_=v;x<_;x+=3){let M=o.getX(x),w=o.getX(x+1),A=o.getX(x+2);i=$s(this,g,e,n,l,h,d,M,w,A),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=b.materialIndex,t.push(i))}}else{let f=Math.max(0,p.start),m=Math.min(o.count,p.start+p.count);for(let b=f,g=m;b<g;b+=3){let y=o.getX(b),v=o.getX(b+1),x=o.getX(b+2);i=$s(this,r,e,n,l,h,d,y,v,x),i&&(i.faceIndex=Math.floor(b/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(r))for(let f=0,m=u.length;f<m;f++){let b=u[f],g=r[b.materialIndex],y=Math.max(b.start,p.start),v=Math.min(c.count,Math.min(b.start+b.count,p.start+p.count));for(let x=y,_=v;x<_;x+=3){let M=x,w=x+1,A=x+2;i=$s(this,g,e,n,l,h,d,M,w,A),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=b.materialIndex,t.push(i))}}else{let f=Math.max(0,p.start),m=Math.min(c.count,p.start+p.count);for(let b=f,g=m;b<g;b+=3){let y=b,v=b+1,x=b+2;i=$s(this,r,e,n,l,h,d,y,v,x),i&&(i.faceIndex=Math.floor(b/3),t.push(i))}}}};function md(a,e,t,n,i,s,r,o){let c;if(e.side===tl?c=n.intersectTriangle(r,s,i,!0,o):c=n.intersectTriangle(i,s,r,e.side===ci,o),c===null)return null;Zs.copy(o),Zs.applyMatrix4(a.matrixWorld);let l=t.ray.origin.distanceTo(Zs);return l<t.near||l>t.far?null:{distance:l,point:Zs.clone(),object:a}}function $s(a,e,t,n,i,s,r,o,c,l){a.getVertexPosition(o,Ks),a.getVertexPosition(c,Ys),a.getVertexPosition(l,Js);let h=md(a,e,t,n,Ks,Ys,Js,Nc);if(h){let d=new C;rn.getBarycoord(Nc,Ks,Ys,Js,d),i&&(h.uv=rn.getInterpolatedAttribute(i,o,c,l,d,new le)),s&&(h.uv1=rn.getInterpolatedAttribute(s,o,c,l,d,new le)),r&&(h.normal=rn.getInterpolatedAttribute(r,o,c,l,d,new C),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:c,c:l,normal:new C,materialIndex:0};rn.getNormal(Ks,Ys,Js,u.normal),h.face=u,h.barycoord=d}return h}function ul(a){let e={};for(let t in a){e[t]={};for(let n in a[t]){let i=a[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Ge(a){let e={};for(let t=0;t<a.length;t++){let n=ul(a[t]);for(let i in n)e[i]=n[i]}return e}var Ji=class extends _e{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new J,this.projectionMatrix=new J,this.projectionMatrixInverse=new J,this.coordinateSystem=an}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},sn=new C,Uc=new le,Dc=new le,kn=class extends Ji{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=hi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ji*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return hi*2*Math.atan(Math.tan(ji*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){sn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(sn.x,sn.y).multiplyScalar(-e/sn.z),sn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(sn.x,sn.y).multiplyScalar(-e/sn.z)}getViewSize(e,t){return this.getViewBounds(e,Uc,Dc),t.subVectors(Dc,Uc)}setViewOffset(e,t,n,i,s,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ji*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i,r=this.view;if(this.view!==null&&this.view.enabled){let c=r.fullWidth,l=r.fullHeight;s+=r.offsetX*i/c,t-=r.offsetY*n/l,i*=r.width/c,n*=r.height/l}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Ln=class extends _e{constructor(){super(),this.isGroup=!0,this.type="Group"}};var di=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=hr,this.updateRanges=[],this.version=0,this.uuid=pt()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,s=this.stride;i<s;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=pt()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=pt()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Oe=new C,ui=class a{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Oe.fromBufferAttribute(this,t),Oe.applyMatrix4(e),this.setXYZ(t,Oe.x,Oe.y,Oe.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Oe.fromBufferAttribute(this,t),Oe.applyNormalMatrix(e),this.setXYZ(t,Oe.x,Oe.y,Oe.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Oe.fromBufferAttribute(this,t),Oe.transformDirection(e),this.setXYZ(t,Oe.x,Oe.y,Oe.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=ft(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ce(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=ce(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=ce(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=ce(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=ce(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=ft(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=ft(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=ft(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=ft(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=ce(t,this.array),n=ce(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=ce(t,this.array),n=ce(n,this.array),i=ce(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=ce(t,this.array),n=ce(n,this.array),i=ce(i,this.array),s=ce(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=s,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return new De(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new a(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var Fc=new C,Bc=new Ue,Oc=new Ue,gd=new C,zc=new J,er=new C,ba=new Xe,Gc=new J,ya=new Cn,Qi=class extends cn{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Ta,this.bindMatrix=new J,this.bindMatrixInverse=new J,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new tt),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,er),this.boundingBox.expandByPoint(er)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Xe),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,er),this.boundingSphere.expandByPoint(er)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ba.copy(this.boundingSphere),ba.applyMatrix4(i),e.ray.intersectsSphere(ba)!==!1&&(Gc.copy(i).invert(),ya.copy(e.ray).applyMatrix4(Gc),!(this.boundingBox!==null&&ya.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,ya)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Ue,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Ta?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===il?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;Bc.fromBufferAttribute(i.attributes.skinIndex,e),Oc.fromBufferAttribute(i.attributes.skinWeight,e),Fc.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let s=0;s<4;s++){let r=Oc.getComponent(s);if(r!==0){let o=Bc.getComponent(s);zc.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(gd.copy(Fc).applyMatrix4(zc),r)}}return t.applyMatrix4(this.bindMatrixInverse)}},fi=class extends _e{constructor(){super(),this.isBone=!0,this.type="Bone"}},Zi=class extends mt{constructor(e=null,t=1,n=1,i,s,r,o,c,l=li,h=li,d,u){super(null,r,o,c,l,h,i,s,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Vc=new J,bd=new J,$i=class a{constructor(e=[],t=[]){this.uuid=pt(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new J)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new J;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,r=e.length;s<r;s++){let o=e[s]?e[s].matrixWorld:bd;Vc.multiplyMatrices(o,t[s]),Vc.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new a(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Zi(t,e,e,Ja,Tr);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let s=e.bones[n],r=t[s];r===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),r=new fi),this.bones.push(r),this.boneInverses.push(new J().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,s=t.length;i<s;i++){let r=t[i];e.bones.push(r.uuid);let o=n[i];e.boneInverses.push(o.toArray())}return e}},ln=class extends De{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ai=new J,Hc=new J,tr=[],Wc=new tt,yd=new J,Gi=new cn,Vi=new Xe,es=class extends cn{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ln(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,yd)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new tt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ai),Wc.copy(e.boundingBox).applyMatrix4(ai),this.boundingBox.union(Wc)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Xe),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ai),Vi.copy(e.boundingSphere).applyMatrix4(ai),this.boundingSphere.union(Vi)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,r=e*s+1;for(let o=0;o<n.length;o++)n[o]=i[r+o]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(Gi.geometry=this.geometry,Gi.material=this.material,Gi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Vi.copy(this.boundingSphere),Vi.applyMatrix4(n),e.ray.intersectsSphere(Vi)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,ai),Hc.multiplyMatrices(n,ai),Gi.matrixWorld=Hc,Gi.raycast(e,tr);for(let r=0,o=tr.length;r<o;r++){let c=tr[r];c.instanceId=s,c.object=this,t.push(c)}tr.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new ln(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Zi(new Float32Array(i*this.count),i,this.count,sl,Tr));let s=this.morphTexture.source.data.data,r=0;for(let l=0;l<n.length;l++)r+=n[l];let o=this.geometry.morphTargetsRelative?1:1-r,c=i*e;s[c]=o,s.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},xa=new C,xd=new C,vd=new te,Ut=class{constructor(e=new C(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=xa.subVectors(n,t).cross(xd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(xa),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||vd.getNormalMatrix(e),i=this.coplanarPoint(xa).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},_n=new Xe,nr=new C,yr=class{constructor(e=new Ut,t=new Ut,n=new Ut,i=new Ut,s=new Ut,r=new Ut){this.planes=[e,t,n,i,s,r]}set(e,t,n,i,s,r){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(r),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=an){let n=this.planes,i=e.elements,s=i[0],r=i[1],o=i[2],c=i[3],l=i[4],h=i[5],d=i[6],u=i[7],p=i[8],f=i[9],m=i[10],b=i[11],g=i[12],y=i[13],v=i[14],x=i[15];if(n[0].setComponents(c-s,u-l,b-p,x-g).normalize(),n[1].setComponents(c+s,u+l,b+p,x+g).normalize(),n[2].setComponents(c+r,u+h,b+f,x+y).normalize(),n[3].setComponents(c-r,u-h,b-f,x-y).normalize(),n[4].setComponents(c-o,u-d,b-m,x-v).normalize(),t===an)n[5].setComponents(c+o,u+d,b+m,x+v).normalize();else if(t===dr)n[5].setComponents(o,d,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),_n.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),_n.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(_n)}intersectsSprite(e){return _n.center.set(0,0,0),_n.radius=.7071067811865476,_n.applyMatrix4(e.matrixWorld),this.intersectsSphere(_n)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(nr.x=i.normal.x>0?e.max.x:e.min.x,nr.y=i.normal.y>0?e.max.y:e.min.y,nr.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(nr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var pi=class extends gt{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ne(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},xr=new C,vr=new C,jc=new J,Hi=new Cn,ir=new Xe,va=new C,Xc=new C,Nn=class extends _e{constructor(e=new Bt,t=new pi){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)xr.fromBufferAttribute(t,i-1),vr.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=xr.distanceTo(vr);e.setAttribute("lineDistance",new Pn(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ir.copy(n.boundingSphere),ir.applyMatrix4(i),ir.radius+=s,e.ray.intersectsSphere(ir)===!1)return;jc.copy(i).invert(),Hi.copy(e.ray).applyMatrix4(jc);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let p=Math.max(0,r.start),f=Math.min(h.count,r.start+r.count);for(let m=p,b=f-1;m<b;m+=l){let g=h.getX(m),y=h.getX(m+1),v=sr(this,e,Hi,c,g,y,m);v&&t.push(v)}if(this.isLineLoop){let m=h.getX(f-1),b=h.getX(p),g=sr(this,e,Hi,c,m,b,f-1);g&&t.push(g)}}else{let p=Math.max(0,r.start),f=Math.min(u.count,r.start+r.count);for(let m=p,b=f-1;m<b;m+=l){let g=sr(this,e,Hi,c,m,m+1,m);g&&t.push(g)}if(this.isLineLoop){let m=sr(this,e,Hi,c,f-1,p,f-1);m&&t.push(m)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function sr(a,e,t,n,i,s,r){let o=a.geometry.attributes.position;if(xr.fromBufferAttribute(o,i),vr.fromBufferAttribute(o,s),t.distanceSqToSegment(xr,vr,va,Xc)>n)return;va.applyMatrix4(a.matrixWorld);let l=e.ray.origin.distanceTo(va);if(!(l<e.near||l>e.far))return{distance:l,point:Xc.clone().applyMatrix4(a.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:a}}var qc=new C,Kc=new C,ts=class extends Nn{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)qc.fromBufferAttribute(t,i),Kc.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+qc.distanceTo(Kc);e.setAttribute("lineDistance",new Pn(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},ns=class extends Nn{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},mi=class extends gt{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ne(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Yc=new J,Ia=new Cn,rr=new Xe,ar=new C,is=class extends _e{constructor(e=new Bt,t=new mi){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),rr.copy(n.boundingSphere),rr.applyMatrix4(i),rr.radius+=s,e.ray.intersectsSphere(rr)===!1)return;Yc.copy(i).invert(),Ia.copy(e.ray).applyMatrix4(Yc);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,d=n.attributes.position;if(l!==null){let u=Math.max(0,r.start),p=Math.min(l.count,r.start+r.count);for(let f=u,m=p;f<m;f++){let b=l.getX(f);ar.fromBufferAttribute(d,b),Jc(ar,b,c,i,e,t,this)}}else{let u=Math.max(0,r.start),p=Math.min(d.count,r.start+r.count);for(let f=u,m=p;f<m;f++)ar.fromBufferAttribute(d,f),Jc(ar,f,c,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Jc(a,e,t,n,i,s,r){let o=Ia.distanceSqToPoint(a);if(o<t){let c=new C;Ia.closestPointToPoint(a,c),c.applyMatrix4(n);let l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;s.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:r})}}var Un=class extends gt{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ne(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ne(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ll,this.normalScale=new le(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new In,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},qe=class extends Un{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new le(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return se(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new ne(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new ne(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new ne(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};function or(a,e){return!a||a.constructor===e?a:typeof e.BYTES_PER_ELEMENT=="number"?new e(a):Array.prototype.slice.call(a)}function _d(a){return ArrayBuffer.isView(a)&&!(a instanceof DataView)}function Md(a){function e(i,s){return a[i]-a[s]}let t=a.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function Qc(a,e,t){let n=a.length,i=new a.constructor(n);for(let s=0,r=0;r!==n;++s){let o=t[s]*e;for(let c=0;c!==e;++c)i[r++]=a[o+c]}return i}function fl(a,e,t,n){let i=1,s=a[0];for(;s!==void 0&&s[n]===void 0;)s=a[i++];if(s===void 0)return;let r=s[n];if(r!==void 0)if(Array.isArray(r))do r=s[n],r!==void 0&&(e.push(s.time),t.push(...r)),s=a[i++];while(s!==void 0);else if(r.toArray!==void 0)do r=s[n],r!==void 0&&(e.push(s.time),r.toArray(t,t.length)),s=a[i++];while(s!==void 0);else do r=s[n],r!==void 0&&(e.push(s.time),t.push(r)),s=a[i++];while(s!==void 0)}var Ot=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];e:{t:{let r;n:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=t[++n],e<i)break t}r=t.length;break n}if(!(e>=s)){let o=t[1];e<o&&(n=2,s=o);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=s,s=t[--n-1],e>=s)break t}r=n,n=0;break n}break e}for(;n<r;){let o=n+r>>>1;e<t[o]?r=o:n=o+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let r=0;r!==i;++r)t[r]=n[s+r];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},_r=class extends Ot{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Sn,endingEnd:Sn}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,r=e+1,o=i[s],c=i[r];if(o===void 0)switch(this.getSettings_().endingStart){case An:s=e,o=2*t-n;break;case Yi:s=i.length-2,o=t+i[s]-i[s+1];break;default:s=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case An:r=e,c=2*n-t;break;case Yi:r=1,c=n+i[1]-i[0];break;default:r=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=s*h,this._offsetNext=r*h}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,p=this._weightNext,f=(n-t)/(i-t),m=f*f,b=m*f,g=-u*b+2*u*m-u*f,y=(1+u)*b+(-1.5-2*u)*m+(-.5+u)*f+1,v=(-1-p)*b+(1.5+p)*m+.5*f,x=p*b-p*m;for(let _=0;_!==o;++_)s[_]=g*r[h+_]+y*r[l+_]+v*r[c+_]+x*r[d+_];return s}},ss=class extends Ot{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(i-t),d=1-h;for(let u=0;u!==o;++u)s[u]=r[l+u]*d+r[c+u]*h;return s}},Mr=class extends Ot{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},Ke=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=or(t,this.TimeBufferType),this.values=or(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:or(e.times,Array),values:or(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Mr(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ss(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new _r(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Tn:t=this.InterpolantFactoryMethodDiscrete;break;case Rn:t=this.InterpolantFactoryMethodLinear;break;case cr:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Tn;case this.InterpolantFactoryMethodLinear:return Rn;case this.InterpolantFactoryMethodSmooth:return cr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,s=0,r=i-1;for(;s!==i&&n[s]<e;)++s;for(;r!==-1&&n[r]>t;)--r;if(++r,s!==0||r!==i){s>=r&&(r=Math.max(r,1),s=r-1);let o=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let r=null;for(let o=0;o!==s;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(r!==null&&r>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,r),e=!1;break}r=c}if(i!==void 0&&_d(i))for(let o=0,c=i.length;o!==c;++o){let l=i[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===cr,s=e.length-1,r=1;for(let o=1;o<s;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(i)c=!0;else{let d=o*n,u=d-n,p=d+n;for(let f=0;f!==n;++f){let m=t[d+f];if(m!==t[u+f]||m!==t[p+f]){c=!0;break}}}if(c){if(o!==r){e[r]=e[o];let d=o*n,u=r*n;for(let p=0;p!==n;++p)t[u+p]=t[d+p]}++r}}if(s>0){e[r]=e[s];for(let o=s*n,c=r*n,l=0;l!==n;++l)t[c+l]=t[o+l];++r}return r!==e.length?(this.times=e.slice(0,r),this.values=t.slice(0,r*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};Ke.prototype.ValueTypeName="";Ke.prototype.TimeBufferType=Float32Array;Ke.prototype.ValueBufferType=Float32Array;Ke.prototype.DefaultInterpolation=Rn;var zt=class extends Ke{constructor(e,t,n){super(e,t,n)}};zt.prototype.ValueTypeName="bool";zt.prototype.ValueBufferType=Array;zt.prototype.DefaultInterpolation=Tn;zt.prototype.InterpolantFactoryMethodLinear=void 0;zt.prototype.InterpolantFactoryMethodSmooth=void 0;var rs=class extends Ke{constructor(e,t,n,i){super(e,t,n,i)}};rs.prototype.ValueTypeName="color";var Mt=class extends Ke{constructor(e,t,n,i){super(e,t,n,i)}};Mt.prototype.ValueTypeName="number";var wr=class extends Ot{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=(n-t)/(i-t),l=e*o;for(let h=l+o;l!==h;l+=4)Ce.slerpFlat(s,0,r,l-o,r,l,c);return s}},wt=class extends Ke{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new wr(this.times,this.values,this.getValueSize(),e)}};wt.prototype.ValueTypeName="quaternion";wt.prototype.InterpolantFactoryMethodSmooth=void 0;var Gt=class extends Ke{constructor(e,t,n){super(e,t,n)}};Gt.prototype.ValueTypeName="string";Gt.prototype.ValueBufferType=Array;Gt.prototype.DefaultInterpolation=Tn;Gt.prototype.InterpolantFactoryMethodLinear=void 0;Gt.prototype.InterpolantFactoryMethodSmooth=void 0;var St=class extends Ke{constructor(e,t,n,i){super(e,t,n,i)}};St.prototype.ValueTypeName="vector";var Dn=class{constructor(e="",t=-1,n=[],i=Rr){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=pt(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let r=0,o=n.length;r!==o;++r)t.push(Sd(n[r]).scale(i));let s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let s=0,r=n.length;s!==r;++s)t.push(Ke.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let s=t.length,r=[];for(let o=0;o<s;o++){let c=[],l=[];c.push((o+s-1)%s,o,(o+1)%s),l.push(0,1,0);let h=Md(c);c=Qc(c,1,h),l=Qc(l,1,h),!i&&c[0]===0&&(c.push(s),l.push(l[0])),r.push(new Mt(".morphTargetInfluences["+t[o].name+"]",c,l).scale(1/n))}return new this(e,-1,r)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,c=e.length;o<c;o++){let l=e[o],h=l.name.match(s);if(h&&h.length>1){let d=h[1],u=i[d];u||(i[d]=u=[]),u.push(l)}}let r=[];for(let o in i)r.push(this.CreateFromMorphTargetSequence(o,i[o],t,n));return r}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(d,u,p,f,m){if(p.length!==0){let b=[],g=[];fl(p,b,g,f),b.length!==0&&m.push(new d(u,b,g))}},i=[],s=e.name||"default",r=e.fps||30,o=e.blendMode,c=e.length||-1,l=e.hierarchy||[];for(let d=0;d<l.length;d++){let u=l[d].keys;if(!(!u||u.length===0))if(u[0].morphTargets){let p={},f;for(f=0;f<u.length;f++)if(u[f].morphTargets)for(let m=0;m<u[f].morphTargets.length;m++)p[u[f].morphTargets[m]]=-1;for(let m in p){let b=[],g=[];for(let y=0;y!==u[f].morphTargets.length;++y){let v=u[f];b.push(v.time),g.push(v.morphTarget===m?1:0)}i.push(new Mt(".morphTargetInfluence["+m+"]",b,g))}c=p.length*r}else{let p=".bones["+t[d].name+"]";n(St,p+".position",u,"pos",i),n(wt,p+".quaternion",u,"rot",i),n(St,p+".scale",u,"scl",i)}}return i.length===0?null:new this(s,c,i,o)}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let s=this.tracks[n];t=Math.max(t,s.times[s.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function wd(a){switch(a.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Mt;case"vector":case"vector2":case"vector3":case"vector4":return St;case"color":return rs;case"quaternion":return wt;case"bool":case"boolean":return zt;case"string":return Gt}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+a)}function Sd(a){if(a.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=wd(a.type);if(a.times===void 0){let t=[],n=[];fl(a.keys,t,n,"value"),a.times=t,a.values=n}return e.parse!==void 0?e.parse(a):new e(a.name,a.times,a.values,a.interpolation)}var Dt={enabled:!1,files:{},add:function(a,e){this.enabled!==!1&&(this.files[a]=e)},get:function(a){if(this.enabled!==!1)return this.files[a]},remove:function(a){delete this.files[a]},clear:function(){this.files={}}},gi=class{constructor(e,t,n){let i=this,s=!1,r=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){o++,s===!1&&i.onStart!==void 0&&i.onStart(h,r,o),s=!0},this.itemEnd=function(h){r++,i.onProgress!==void 0&&i.onProgress(h,r,o),r===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return l.push(h,d),this},this.removeHandler=function(h){let d=l.indexOf(h);return d!==-1&&l.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=l.length;d<u;d+=2){let p=l[d],f=l[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return f}return null}}},pl=new gi,At=class{constructor(e){this.manager=e!==void 0?e:pl,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};At.DEFAULT_MATERIAL_NAME="__DEFAULT";var Nt={},Pa=class extends Error{constructor(e,t){super(e),this.response=t}},bi=class extends At{constructor(e){super(e),this.mimeType="",this.responseType=""}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=Dt.get(e);if(s!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0),s;if(Nt[e]!==void 0){Nt[e].push({onLoad:t,onProgress:n,onError:i});return}Nt[e]=[],Nt[e].push({onLoad:t,onProgress:n,onError:i});let r=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,c=this.responseType;fetch(r).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=Nt[e],d=l.body.getReader(),u=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),p=u?parseInt(u):0,f=p!==0,m=0,b=new ReadableStream({start(g){y();function y(){d.read().then(({done:v,value:x})=>{if(v)g.close();else{m+=x.byteLength;let _=new ProgressEvent("progress",{lengthComputable:f,loaded:m,total:p});for(let M=0,w=h.length;M<w;M++){let A=h[M];A.onProgress&&A.onProgress(_)}g.enqueue(x),y()}},v=>{g.error(v)})}}});return new Response(b)}else throw new Pa(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return l.json();default:if(o==="")return l.text();{let d=/charset="?([^;"\s]*)"?/i.exec(o),u=d&&d[1]?d[1].toLowerCase():void 0,p=new TextDecoder(u);return l.arrayBuffer().then(f=>p.decode(f))}}}).then(l=>{Dt.add(e,l);let h=Nt[e];delete Nt[e];for(let d=0,u=h.length;d<u;d++){let p=h[d];p.onLoad&&p.onLoad(l)}}).catch(l=>{let h=Nt[e];if(h===void 0)throw this.manager.itemError(e),l;delete Nt[e];for(let d=0,u=h.length;d<u;d++){let p=h[d];p.onError&&p.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var Sr=class extends At{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,r=Dt.get(e);if(r!==void 0)return s.manager.itemStart(e),setTimeout(function(){t&&t(r),s.manager.itemEnd(e)},0),r;let o=ur("img");function c(){h(),Dt.add(e,this),t&&t(this),s.manager.itemEnd(e)}function l(d){h(),i&&i(d),s.manager.itemError(e),s.manager.itemEnd(e)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),s.manager.itemStart(e),o.src=e,o}};var as=class extends At{constructor(e){super(e)}load(e,t,n,i){let s=new mt,r=new Sr(this.manager);return r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(e,function(o){s.image=o,s.needsUpdate=!0,t!==void 0&&t(s)},n,i),s}},yi=class extends _e{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ne(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}};var _a=new J,Zc=new C,$c=new C,os=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new le(512,512),this.mapType=Ya,this.map=null,this.mapPass=null,this.matrix=new J,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yr,this._frameExtents=new le(1,1),this._viewportCount=1,this._viewports=[new Ue(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Zc.setFromMatrixPosition(e.matrixWorld),t.position.copy(Zc),$c.setFromMatrixPosition(e.target.matrixWorld),t.lookAt($c),t.updateMatrixWorld(),_a.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(_a),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(_a)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ka=class extends os{constructor(){super(new kn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=hi*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height,s=e.distance||t.far;(n!==t.fov||i!==t.aspect||s!==t.far)&&(t.fov=n,t.aspect=i,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},cs=class extends yi{constructor(e,t,n=0,i=Math.PI/3,s=0,r=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(_e.DEFAULT_UP),this.updateMatrix(),this.target=new _e,this.distance=n,this.angle=i,this.penumbra=s,this.decay=r,this.map=null,this.shadow=new ka}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},el=new J,Wi=new C,Ma=new C,La=class extends os{constructor(){super(new kn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new le(4,2),this._viewportCount=6,this._viewports=[new Ue(2,1,1,1),new Ue(0,1,1,1),new Ue(3,1,1,1),new Ue(1,1,1,1),new Ue(3,0,1,1),new Ue(1,0,1,1)],this._cubeDirections=[new C(1,0,0),new C(-1,0,0),new C(0,0,1),new C(0,0,-1),new C(0,1,0),new C(0,-1,0)],this._cubeUps=[new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,0,1),new C(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,i=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),Wi.setFromMatrixPosition(e.matrixWorld),n.position.copy(Wi),Ma.copy(n.position),Ma.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Ma),n.updateMatrixWorld(),i.makeTranslation(-Wi.x,-Wi.y,-Wi.z),el.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(el)}},ls=class extends yi{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new La}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},xi=class extends Ji{constructor(e=-1,t=1,n=1,i=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-e,r=n+e,o=i+t,c=i-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Na=class extends os{constructor(){super(new xi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},hs=class extends yi{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(_e.DEFAULT_UP),this.updateMatrix(),this.target=new _e,this.shadow=new Na}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Vt=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var ds=class extends At{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,r=Dt.get(e);if(r!==void 0){if(s.manager.itemStart(e),r.then){r.then(l=>{t&&t(l),s.manager.itemEnd(e)}).catch(l=>{i&&i(l)});return}return setTimeout(function(){t&&t(r),s.manager.itemEnd(e)},0),r}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;let c=fetch(e,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(l){return Dt.add(e,l),t&&t(l),s.manager.itemEnd(e),l}).catch(function(l){i&&i(l),Dt.remove(e),s.manager.itemError(e),s.manager.itemEnd(e)});Dt.add(e,c),s.manager.itemStart(e)}};var Ar=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let i,s,r;switch(t){case"quaternion":i=this._slerp,s=this._slerpAdditive,r=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,s=this._select,r=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,s=this._lerpAdditive,r=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=s,this._setIdentity=r,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,i=this.valueSize,s=e*i+i,r=this.cumulativeWeight;if(r===0){for(let o=0;o!==i;++o)n[s+o]=n[o];r=t}else{r+=t;let o=t/r;this._mixBufferRegion(n,s,0,o,i)}this.cumulativeWeight=r}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,i,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,i=e*t+t,s=this.cumulativeWeight,r=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){let c=t*this._origIndex;this._mixBufferRegion(n,i,c,1-s,t)}r>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*t,1,t);for(let c=t,l=t+t;c!==l;++c)if(n[c]!==n[c+t]){o.setValue(n,i);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,i=n*this._origIndex;e.getValue(t,i);for(let s=n,r=i;s!==r;++s)t[s]=t[i+s%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,i,s){if(i>=.5)for(let r=0;r!==s;++r)e[t+r]=e[n+r]}_slerp(e,t,n,i){Ce.slerpFlat(e,t,e,t,e,n,i)}_slerpAdditive(e,t,n,i,s){let r=this._workIndex*s;Ce.multiplyQuaternionsFlat(e,r,e,t,e,n),Ce.slerpFlat(e,t,e,t,e,r,i)}_lerp(e,t,n,i,s){let r=1-i;for(let o=0;o!==s;++o){let c=t+o;e[c]=e[c]*r+e[n+o]*i}}_lerpAdditive(e,t,n,i,s){for(let r=0;r!==s;++r){let o=t+r;e[o]=e[o]+e[n+r]*i}}},to="\\[\\]\\.:\\/",Ad=new RegExp("["+to+"]","g"),no="[^"+to+"]",Ed="[^"+to.replace("\\.","")+"]",Td=/((?:WC+[\/:])*)/.source.replace("WC",no),Rd=/(WCOD+)?/.source.replace("WCOD",Ed),Cd=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",no),Id=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",no),Pd=new RegExp("^"+Td+Rd+Cd+Id+"$"),kd=["material","materials","bones","map"],Ua=class{constructor(e,t,n){let i=n||de.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},de=class a{constructor(e,t,n){this.path=t,this.parsedPath=n||a.parseTrackName(t),this.node=a.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new a.Composite(e,t,n):new a(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ad,"")}static parseTrackName(e){let t=Pd.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);kd.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(e||(e=a.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let r=e[i];if(r===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(c=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};de.Composite=Ua;de.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};de.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};de.prototype.GetterByBindingType=[de.prototype._getValue_direct,de.prototype._getValue_array,de.prototype._getValue_arrayElement,de.prototype._getValue_toArray];de.prototype.SetterByBindingTypeAndVersioning=[[de.prototype._setValue_direct,de.prototype._setValue_direct_setNeedsUpdate,de.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[de.prototype._setValue_array,de.prototype._setValue_array_setNeedsUpdate,de.prototype._setValue_array_setMatrixWorldNeedsUpdate],[de.prototype._setValue_arrayElement,de.prototype._setValue_arrayElement_setNeedsUpdate,de.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[de.prototype._setValue_fromArray,de.prototype._setValue_fromArray_setNeedsUpdate,de.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Er=class{constructor(e,t,n=null,i=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=i;let s=t.tracks,r=s.length,o=new Array(r),c={endingStart:Sn,endingEnd:Sn};for(let l=0;l!==r;++l){let h=s[l].createInterpolant(null);o[l]=h,h.settings=c}this._interpolantSettings=c,this._interpolants=o,this._propertyBindings=new Array(r),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=al,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let i=this._clip.duration,s=e._clip.duration,r=s/i,o=i/s;e.warp(1,r,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let i=this._mixer,s=i.time,r=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let c=o.parameterPositions,l=o.sampleValues;return c[0]=s,c[1]=s+n,l[0]=e/r,l[1]=t/r,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,i){if(!this.enabled){this._updateWeight(e);return}let s=this._startTime;if(s!==null){let c=(e-s)*n;c<0||n===0?t=0:(this._startTime=null,t=n*c)}t*=this._updateTimeScale(e);let r=this._updateTime(t),o=this._updateWeight(e);if(o>0){let c=this._interpolants,l=this._propertyBindings;switch(this.blendMode){case cl:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(r),l[h].accumulateAdditive(o);break;case Rr:default:for(let h=0,d=c.length;h!==d;++h)c[h].evaluate(r),l[h].accumulate(i,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,i=this.time+e,s=this._loopCount,r=n===ol;if(e===0)return s===-1?i:r&&(s&1)===1?t-i:i;if(n===rl){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(i>=t)i=t;else if(i<0)i=0;else{this.time=i;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(s===-1&&(e>=0?(s=0,this._setEndings(!0,this.repetitions===0,r)):this._setEndings(this.repetitions===0,!0,r)),i>=t||i<0){let o=Math.floor(i/t);i-=t*o,s+=Math.abs(o);let c=this.repetitions-s;if(c<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=e>0?t:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(c===1){let l=e<0;this._setEndings(l,!l,r)}else this._setEndings(!1,!1,r);this._loopCount=s,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=i;if(r&&(s&1)===1)return t-i}return i}_setEndings(e,t,n){let i=this._interpolantSettings;n?(i.endingStart=An,i.endingEnd=An):(e?i.endingStart=this.zeroSlopeAtStart?An:Sn:i.endingStart=Yi,t?i.endingEnd=this.zeroSlopeAtEnd?An:Sn:i.endingEnd=Yi)}_scheduleFading(e,t,n){let i=this._mixer,s=i.time,r=this._weightInterpolant;r===null&&(r=i._lendControlInterpolant(),this._weightInterpolant=r);let o=r.parameterPositions,c=r.sampleValues;return o[0]=s,c[0]=t,o[1]=s+e,c[1]=n,this}},Ld=new Float32Array(1),us=class extends on{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){let n=e._localRoot||this._root,i=e._clip.tracks,s=i.length,r=e._propertyBindings,o=e._interpolants,c=n.uuid,l=this._bindingsByRootAndName,h=l[c];h===void 0&&(h={},l[c]=h);for(let d=0;d!==s;++d){let u=i[d],p=u.name,f=h[p];if(f!==void 0)++f.referenceCount,r[d]=f;else{if(f=r[d],f!==void 0){f._cacheIndex===null&&(++f.referenceCount,this._addInactiveBinding(f,c,p));continue}let m=t&&t._propertyBindings[d].binding.parsedPath;f=new Ar(de.create(n,p,m),u.ValueTypeName,u.getValueSize()),++f.referenceCount,this._addInactiveBinding(f,c,p),r[d]=f}o[d].resultBuffer=f.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,i=e._clip.uuid,s=this._actionsByClip[i];this._bindAction(e,s&&s.knownActions[0]),this._addInactiveAction(e,i,n)}let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let i=this._actions,s=this._actionsByClip,r=s[t];if(r===void 0)r={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,s[t]=r;else{let o=r.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=i.length,i.push(e),r.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],i=e._cacheIndex;n._cacheIndex=i,t[i]=n,t.pop(),e._cacheIndex=null;let s=e._clip.uuid,r=this._actionsByClip,o=r[s],c=o.knownActions,l=c[c.length-1],h=e._byClipCacheIndex;l._byClipCacheIndex=h,c[h]=l,c.pop(),e._byClipCacheIndex=null;let d=o.actionByRoot,u=(e._localRoot||this._root).uuid;delete d[u],c.length===0&&delete r[s],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let s=t[n];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,i=this._nActiveActions++,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,i=--this._nActiveActions,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_addInactiveBinding(e,t,n){let i=this._bindingsByRootAndName,s=this._bindings,r=i[t];r===void 0&&(r={},i[t]=r),r[n]=e,e._cacheIndex=s.length,s.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,i=n.rootNode.uuid,s=n.path,r=this._bindingsByRootAndName,o=r[i],c=t[t.length-1],l=e._cacheIndex;c._cacheIndex=l,t[l]=c,t.pop(),delete o[s],Object.keys(o).length===0&&delete r[i]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,i=this._nActiveBindings++,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,i=--this._nActiveBindings,s=t[i];e._cacheIndex=i,t[i]=e,s._cacheIndex=n,t[n]=s}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new ss(new Float32Array(2),new Float32Array(2),1,Ld),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,i=--this._nActiveControlInterpolants,s=t[i];e.__cacheIndex=i,t[i]=e,s.__cacheIndex=n,t[n]=s}clipAction(e,t,n){let i=t||this._root,s=i.uuid,r=typeof e=="string"?Dn.findByName(i,e):e,o=r!==null?r.uuid:e,c=this._actionsByClip[o],l=null;if(n===void 0&&(r!==null?n=r.blendMode:n=Rr),c!==void 0){let d=c.actionByRoot[s];if(d!==void 0&&d.blendMode===n)return d;l=c.knownActions[0],r===null&&(r=l._clip)}if(r===null)return null;let h=new Er(this,r,t,n);return this._bindAction(h,l),this._addInactiveAction(h,o,s),h}existingAction(e,t){let n=t||this._root,i=n.uuid,s=typeof e=="string"?Dn.findByName(n,e):e,r=s?s.uuid:e,o=this._actionsByClip[r];return o!==void 0&&o.actionByRoot[i]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,i=this.time+=e,s=Math.sign(e),r=this._accuIndex^=1;for(let l=0;l!==n;++l)t[l]._update(i,e,s,r);let o=this._bindings,c=this._nActiveBindings;for(let l=0;l!==c;++l)o[l].apply(r);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,i=this._actionsByClip,s=i[n];if(s!==void 0){let r=s.knownActions;for(let o=0,c=r.length;o!==c;++o){let l=r[o];this._deactivateAction(l);let h=l._cacheIndex,d=t[t.length-1];l._cacheIndex=null,l._byClipCacheIndex=null,d._cacheIndex=h,t[h]=d,t.pop(),this._removeInactiveBindingsForAction(l)}delete i[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let r in n){let o=n[r].actionByRoot,c=o[t];c!==void 0&&(this._deactivateAction(c),this._removeInactiveAction(c))}let i=this._bindingsByRootAndName,s=i[t];if(s!==void 0)for(let r in s){let o=s[r];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Da}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Da);var Nd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ud=`#ifdef USE_ALPHAHASH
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
#endif`,Dd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Fd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Od=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,zd=`#ifdef USE_AOMAP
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
#endif`,Gd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Vd=`#ifdef USE_BATCHING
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
#endif`,Hd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Wd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,jd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Xd=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,qd=`#ifdef USE_IRIDESCENCE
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
#endif`,Kd=`#ifdef USE_BUMPMAP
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
#endif`,Yd=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Jd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Qd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Zd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,$d=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,eu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,tu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,nu=`#if defined( USE_COLOR_ALPHA )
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
#endif`,iu=`#define PI 3.141592653589793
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
} // validated`,su=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,ru=`vec3 transformedNormal = objectNormal;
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
#endif`,au=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ou=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,cu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,lu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,hu="gl_FragColor = linearToOutputTexel( gl_FragColor );",du=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,uu=`#ifdef USE_ENVMAP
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
#endif`,fu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,pu=`#ifdef USE_ENVMAP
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
#endif`,mu=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,gu=`#ifdef USE_ENVMAP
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
#endif`,bu=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,yu=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,xu=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,vu=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,_u=`#ifdef USE_GRADIENTMAP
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
}`,Mu=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,wu=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Su=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Au=`uniform bool receiveShadow;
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
#endif`,Eu=`#ifdef USE_ENVMAP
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
#endif`,Tu=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ru=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Cu=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Iu=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Pu=`PhysicalMaterial material;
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
#endif`,ku=`struct PhysicalMaterial {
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
}`,Lu=`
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
#endif`,Nu=`#if defined( RE_IndirectDiffuse )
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
#endif`,Uu=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Du=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Fu=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Bu=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ou=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,zu=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Gu=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Vu=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Hu=`#if defined( USE_POINTS_UV )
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
#endif`,Wu=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ju=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Xu=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,qu=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ku=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Yu=`#ifdef USE_MORPHTARGETS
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
#endif`,Ju=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qu=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Zu=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,$u=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ef=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,tf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,nf=`#ifdef USE_NORMALMAP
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
#endif`,sf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,rf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,af=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,of=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,cf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,lf=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,hf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,df=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,uf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ff=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,pf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,mf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,gf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,bf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,yf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,xf=`float getShadowMask() {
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
}`,vf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,_f=`#ifdef USE_SKINNING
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
#endif`,Mf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,wf=`#ifdef USE_SKINNING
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
#endif`,Sf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Af=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ef=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Tf=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Rf=`#ifdef USE_TRANSMISSION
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
#endif`,Cf=`#ifdef USE_TRANSMISSION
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
#endif`,If=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Pf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,kf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Lf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Nf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Uf=`uniform sampler2D t2D;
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
}`,Df=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ff=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Bf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Of=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zf=`#include <common>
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
}`,Gf=`#if DEPTH_PACKING == 3200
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
}`,Vf=`#define DISTANCE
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
}`,Hf=`#define DISTANCE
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
}`,Wf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,jf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xf=`uniform float scale;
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
}`,qf=`uniform vec3 diffuse;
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
}`,Kf=`#include <common>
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
}`,Yf=`uniform vec3 diffuse;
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
}`,Jf=`#define LAMBERT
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
}`,Qf=`#define LAMBERT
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
}`,Zf=`#define MATCAP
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
}`,$f=`#define MATCAP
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
}`,ep=`#define NORMAL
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
}`,tp=`#define NORMAL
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
}`,np=`#define PHONG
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
}`,ip=`#define PHONG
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
}`,sp=`#define STANDARD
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
}`,rp=`#define STANDARD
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
}`,ap=`#define TOON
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
}`,op=`#define TOON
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
}`,cp=`uniform float size;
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
}`,lp=`uniform vec3 diffuse;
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
}`,hp=`#include <common>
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
}`,dp=`uniform vec3 color;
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
}`,up=`uniform float rotation;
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
}`,fp=`uniform vec3 diffuse;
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
}`,ae={alphahash_fragment:Nd,alphahash_pars_fragment:Ud,alphamap_fragment:Dd,alphamap_pars_fragment:Fd,alphatest_fragment:Bd,alphatest_pars_fragment:Od,aomap_fragment:zd,aomap_pars_fragment:Gd,batching_pars_vertex:Vd,batching_vertex:Hd,begin_vertex:Wd,beginnormal_vertex:jd,bsdfs:Xd,iridescence_fragment:qd,bumpmap_pars_fragment:Kd,clipping_planes_fragment:Yd,clipping_planes_pars_fragment:Jd,clipping_planes_pars_vertex:Qd,clipping_planes_vertex:Zd,color_fragment:$d,color_pars_fragment:eu,color_pars_vertex:tu,color_vertex:nu,common:iu,cube_uv_reflection_fragment:su,defaultnormal_vertex:ru,displacementmap_pars_vertex:au,displacementmap_vertex:ou,emissivemap_fragment:cu,emissivemap_pars_fragment:lu,colorspace_fragment:hu,colorspace_pars_fragment:du,envmap_fragment:uu,envmap_common_pars_fragment:fu,envmap_pars_fragment:pu,envmap_pars_vertex:mu,envmap_physical_pars_fragment:Eu,envmap_vertex:gu,fog_vertex:bu,fog_pars_vertex:yu,fog_fragment:xu,fog_pars_fragment:vu,gradientmap_pars_fragment:_u,lightmap_pars_fragment:Mu,lights_lambert_fragment:wu,lights_lambert_pars_fragment:Su,lights_pars_begin:Au,lights_toon_fragment:Tu,lights_toon_pars_fragment:Ru,lights_phong_fragment:Cu,lights_phong_pars_fragment:Iu,lights_physical_fragment:Pu,lights_physical_pars_fragment:ku,lights_fragment_begin:Lu,lights_fragment_maps:Nu,lights_fragment_end:Uu,logdepthbuf_fragment:Du,logdepthbuf_pars_fragment:Fu,logdepthbuf_pars_vertex:Bu,logdepthbuf_vertex:Ou,map_fragment:zu,map_pars_fragment:Gu,map_particle_fragment:Vu,map_particle_pars_fragment:Hu,metalnessmap_fragment:Wu,metalnessmap_pars_fragment:ju,morphinstance_vertex:Xu,morphcolor_vertex:qu,morphnormal_vertex:Ku,morphtarget_pars_vertex:Yu,morphtarget_vertex:Ju,normal_fragment_begin:Qu,normal_fragment_maps:Zu,normal_pars_fragment:$u,normal_pars_vertex:ef,normal_vertex:tf,normalmap_pars_fragment:nf,clearcoat_normal_fragment_begin:sf,clearcoat_normal_fragment_maps:rf,clearcoat_pars_fragment:af,iridescence_pars_fragment:of,opaque_fragment:cf,packing:lf,premultiplied_alpha_fragment:hf,project_vertex:df,dithering_fragment:uf,dithering_pars_fragment:ff,roughnessmap_fragment:pf,roughnessmap_pars_fragment:mf,shadowmap_pars_fragment:gf,shadowmap_pars_vertex:bf,shadowmap_vertex:yf,shadowmask_pars_fragment:xf,skinbase_vertex:vf,skinning_pars_vertex:_f,skinning_vertex:Mf,skinnormal_vertex:wf,specularmap_fragment:Sf,specularmap_pars_fragment:Af,tonemapping_fragment:Ef,tonemapping_pars_fragment:Tf,transmission_fragment:Rf,transmission_pars_fragment:Cf,uv_pars_fragment:If,uv_pars_vertex:Pf,uv_vertex:kf,worldpos_vertex:Lf,background_vert:Nf,background_frag:Uf,backgroundCube_vert:Df,backgroundCube_frag:Ff,cube_vert:Bf,cube_frag:Of,depth_vert:zf,depth_frag:Gf,distanceRGBA_vert:Vf,distanceRGBA_frag:Hf,equirect_vert:Wf,equirect_frag:jf,linedashed_vert:Xf,linedashed_frag:qf,meshbasic_vert:Kf,meshbasic_frag:Yf,meshlambert_vert:Jf,meshlambert_frag:Qf,meshmatcap_vert:Zf,meshmatcap_frag:$f,meshnormal_vert:ep,meshnormal_frag:tp,meshphong_vert:np,meshphong_frag:ip,meshphysical_vert:sp,meshphysical_frag:rp,meshtoon_vert:ap,meshtoon_frag:op,points_vert:cp,points_frag:lp,shadow_vert:hp,shadow_frag:dp,sprite_vert:up,sprite_frag:fp},H={common:{diffuse:{value:new ne(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new te}},envmap:{envMap:{value:null},envMapRotation:{value:new te},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new te}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new te}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new te},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new te},normalScale:{value:new le(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new te},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new te}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new te}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new te}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ne(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ne(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0},uvTransform:{value:new te}},sprite:{diffuse:{value:new ne(16777215)},opacity:{value:1},center:{value:new le(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}}},ml={basic:{uniforms:Ge([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.fog]),vertexShader:ae.meshbasic_vert,fragmentShader:ae.meshbasic_frag},lambert:{uniforms:Ge([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new ne(0)}}]),vertexShader:ae.meshlambert_vert,fragmentShader:ae.meshlambert_frag},phong:{uniforms:Ge([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new ne(0)},specular:{value:new ne(1118481)},shininess:{value:30}}]),vertexShader:ae.meshphong_vert,fragmentShader:ae.meshphong_frag},standard:{uniforms:Ge([H.common,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.roughnessmap,H.metalnessmap,H.fog,H.lights,{emissive:{value:new ne(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ae.meshphysical_vert,fragmentShader:ae.meshphysical_frag},toon:{uniforms:Ge([H.common,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.gradientmap,H.fog,H.lights,{emissive:{value:new ne(0)}}]),vertexShader:ae.meshtoon_vert,fragmentShader:ae.meshtoon_frag},matcap:{uniforms:Ge([H.common,H.bumpmap,H.normalmap,H.displacementmap,H.fog,{matcap:{value:null}}]),vertexShader:ae.meshmatcap_vert,fragmentShader:ae.meshmatcap_frag},points:{uniforms:Ge([H.points,H.fog]),vertexShader:ae.points_vert,fragmentShader:ae.points_frag},dashed:{uniforms:Ge([H.common,H.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ae.linedashed_vert,fragmentShader:ae.linedashed_frag},depth:{uniforms:Ge([H.common,H.displacementmap]),vertexShader:ae.depth_vert,fragmentShader:ae.depth_frag},normal:{uniforms:Ge([H.common,H.bumpmap,H.normalmap,H.displacementmap,{opacity:{value:1}}]),vertexShader:ae.meshnormal_vert,fragmentShader:ae.meshnormal_frag},sprite:{uniforms:Ge([H.sprite,H.fog]),vertexShader:ae.sprite_vert,fragmentShader:ae.sprite_frag},background:{uniforms:{uvTransform:{value:new te},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ae.background_vert,fragmentShader:ae.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new te}},vertexShader:ae.backgroundCube_vert,fragmentShader:ae.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ae.cube_vert,fragmentShader:ae.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ae.equirect_vert,fragmentShader:ae.equirect_frag},distanceRGBA:{uniforms:Ge([H.common,H.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ae.distanceRGBA_vert,fragmentShader:ae.distanceRGBA_frag},shadow:{uniforms:Ge([H.lights,H.fog,{color:{value:new ne(0)},opacity:{value:1}}]),vertexShader:ae.shadow_vert,fragmentShader:ae.shadow_frag}};ml.physical={uniforms:Ge([ml.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new te},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new te},clearcoatNormalScale:{value:new le(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new te},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new te},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new te},sheen:{value:0},sheenColor:{value:new ne(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new te},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new te},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new te},transmissionSamplerSize:{value:new le},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new te},attenuationDistance:{value:0},attenuationColor:{value:new ne(0)},specularColor:{value:new ne(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new te},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new te},anisotropyVector:{value:new le},anisotropyMap:{value:null},anisotropyMapTransform:{value:new te}}]),vertexShader:ae.meshphysical_vert,fragmentShader:ae.meshphysical_frag};var Fn=(1+Math.sqrt(5))/2,Mi=1/Fn,zx=[new C(-Fn,Mi,0),new C(Fn,Mi,0),new C(-Mi,0,Fn),new C(Mi,0,Fn),new C(0,Fn,-Mi),new C(0,Fn,Mi),new C(-1,1,-1),new C(1,1,-1),new C(-1,1,1),new C(1,1,1)];var Gx=new Float32Array(16),Vx=new Float32Array(9),Hx=new Float32Array(4);var Wx={[Ba]:Oa,[za]:Ha,[Ga]:Wa,[qi]:Va,[Oa]:Ba,[Ha]:za,[Wa]:Ga,[Va]:qi};function io(a,e){if(e===Qa)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),a;if(e===_i||e===ps){let t=a.getIndex();if(t===null){let r=[],o=a.getAttribute("position");if(o!==void 0){for(let c=0;c<o.count;c++)r.push(c);a.setIndex(r),t=a.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),a}let n=t.count-2,i=[];if(e===_i)for(let r=1;r<=n;r++)i.push(t.getX(0)),i.push(t.getX(r)),i.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(t.getX(r)),i.push(t.getX(r+1)),i.push(t.getX(r+2))):(i.push(t.getX(r+2)),i.push(t.getX(r+1)),i.push(t.getX(r)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let s=a.clone();return s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),a}var Cr=class extends At{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new ho(t)}),this.register(function(t){return new uo(t)}),this.register(function(t){return new _o(t)}),this.register(function(t){return new Mo(t)}),this.register(function(t){return new wo(t)}),this.register(function(t){return new po(t)}),this.register(function(t){return new mo(t)}),this.register(function(t){return new go(t)}),this.register(function(t){return new bo(t)}),this.register(function(t){return new lo(t)}),this.register(function(t){return new yo(t)}),this.register(function(t){return new fo(t)}),this.register(function(t){return new vo(t)}),this.register(function(t){return new xo(t)}),this.register(function(t){return new oo(t)}),this.register(function(t){return new So(t)}),this.register(function(t){return new Ao(t)})}load(e,t,n,i){let s=this,r;if(this.resourcePath!=="")r=this.resourcePath;else if(this.path!==""){let l=Vt.extractUrlBase(e);r=Vt.resolveURL(l,this.path)}else r=Vt.extractUrlBase(e);this.manager.itemStart(e);let o=function(l){i?i(l):console.error(l),s.manager.itemError(e),s.manager.itemEnd(e)},c=new bi(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{s.parse(l,r,function(h){t(h),s.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let s,r={},o={},c=new TextDecoder;if(typeof e=="string")s=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===vl){try{r[re.KHR_BINARY_GLTF]=new Eo(e)}catch(d){i&&i(d);return}s=JSON.parse(r[re.KHR_BINARY_GLTF].content)}else s=JSON.parse(c.decode(e));else s=e;if(s.asset===void 0||s.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new Lo(s,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let d=this.pluginCallbacks[h](l);d.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[d.name]=d,r[d.name]=!0}if(s.extensionsUsed)for(let h=0;h<s.extensionsUsed.length;++h){let d=s.extensionsUsed[h],u=s.extensionsRequired||[];switch(d){case re.KHR_MATERIALS_UNLIT:r[d]=new co;break;case re.KHR_DRACO_MESH_COMPRESSION:r[d]=new To(s,this.dracoLoader);break;case re.KHR_TEXTURE_TRANSFORM:r[d]=new Ro;break;case re.KHR_MESH_QUANTIZATION:r[d]=new Co;break;default:u.indexOf(d)>=0&&o[d]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+d+'".')}}l.setExtensions(r),l.setPlugins(o),l.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,s){n.parse(e,t,i,s)})}};function pp(){let a={};return{get:function(e){return a[e]},add:function(e,t){a[e]=t},remove:function(e){delete a[e]},removeAll:function(){a={}}}}var re={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},oo=class{constructor(e){this.parser=e,this.name=re.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let s=t[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let s=t.json,c=((s.extensions&&s.extensions[this.name]||{}).lights||[])[e],l,h=new ne(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],et);let d=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new hs(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new ls(h),l.distance=d;break;case"spot":l=new cs(h),l.distance=d,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),Ht(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),i=Promise.resolve(l),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,s=n.json.nodes[e],o=(s.extensions&&s.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(c){return n._getNodeRef(t.cache,o,c)})}},co=class{constructor(){this.name=re.KHR_MATERIALS_UNLIT}getMaterialType(){return _t}extendParams(e,t,n){let i=[];e.color=new ne(1,1,1),e.opacity=1;let s=t.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let r=s.baseColorFactor;e.color.setRGB(r[0],r[1],r[2],et),e.opacity=r[3]}s.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",s.baseColorTexture,we))}return Promise.all(i)}},lo=class{constructor(e){this.parser=e,this.name=re.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name].emissiveStrength;return s!==void 0&&(t.emissiveIntensity=s),Promise.resolve()}},ho=class{constructor(e){this.parser=e,this.name=re.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:qe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];if(r.clearcoatFactor!==void 0&&(t.clearcoat=r.clearcoatFactor),r.clearcoatTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatMap",r.clearcoatTexture)),r.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=r.clearcoatRoughnessFactor),r.clearcoatRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatRoughnessMap",r.clearcoatRoughnessTexture)),r.clearcoatNormalTexture!==void 0&&(s.push(n.assignTexture(t,"clearcoatNormalMap",r.clearcoatNormalTexture)),r.clearcoatNormalTexture.scale!==void 0)){let o=r.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new le(o,o)}return Promise.all(s)}},uo=class{constructor(e){this.parser=e,this.name=re.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:qe}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name];return t.dispersion=s.dispersion!==void 0?s.dispersion:0,Promise.resolve()}},fo=class{constructor(e){this.parser=e,this.name=re.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:qe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.iridescenceFactor!==void 0&&(t.iridescence=r.iridescenceFactor),r.iridescenceTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceMap",r.iridescenceTexture)),r.iridescenceIor!==void 0&&(t.iridescenceIOR=r.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),r.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=r.iridescenceThicknessMinimum),r.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=r.iridescenceThicknessMaximum),r.iridescenceThicknessTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceThicknessMap",r.iridescenceThicknessTexture)),Promise.all(s)}},po=class{constructor(e){this.parser=e,this.name=re.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:qe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[];t.sheenColor=new ne(0,0,0),t.sheenRoughness=0,t.sheen=1;let r=i.extensions[this.name];if(r.sheenColorFactor!==void 0){let o=r.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],et)}return r.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=r.sheenRoughnessFactor),r.sheenColorTexture!==void 0&&s.push(n.assignTexture(t,"sheenColorMap",r.sheenColorTexture,we)),r.sheenRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"sheenRoughnessMap",r.sheenRoughnessTexture)),Promise.all(s)}},mo=class{constructor(e){this.parser=e,this.name=re.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:qe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.transmissionFactor!==void 0&&(t.transmission=r.transmissionFactor),r.transmissionTexture!==void 0&&s.push(n.assignTexture(t,"transmissionMap",r.transmissionTexture)),Promise.all(s)}},go=class{constructor(e){this.parser=e,this.name=re.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:qe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];t.thickness=r.thicknessFactor!==void 0?r.thicknessFactor:0,r.thicknessTexture!==void 0&&s.push(n.assignTexture(t,"thicknessMap",r.thicknessTexture)),t.attenuationDistance=r.attenuationDistance||1/0;let o=r.attenuationColor||[1,1,1];return t.attenuationColor=new ne().setRGB(o[0],o[1],o[2],et),Promise.all(s)}},bo=class{constructor(e){this.parser=e,this.name=re.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:qe}extendMaterialParams(e,t){let i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=i.extensions[this.name];return t.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}},yo=class{constructor(e){this.parser=e,this.name=re.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:qe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];t.specularIntensity=r.specularFactor!==void 0?r.specularFactor:1,r.specularTexture!==void 0&&s.push(n.assignTexture(t,"specularIntensityMap",r.specularTexture));let o=r.specularColorFactor||[1,1,1];return t.specularColor=new ne().setRGB(o[0],o[1],o[2],et),r.specularColorTexture!==void 0&&s.push(n.assignTexture(t,"specularColorMap",r.specularColorTexture,we)),Promise.all(s)}},xo=class{constructor(e){this.parser=e,this.name=re.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:qe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return t.bumpScale=r.bumpFactor!==void 0?r.bumpFactor:1,r.bumpTexture!==void 0&&s.push(n.assignTexture(t,"bumpMap",r.bumpTexture)),Promise.all(s)}},vo=class{constructor(e){this.parser=e,this.name=re.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:qe}extendMaterialParams(e,t){let n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();let s=[],r=i.extensions[this.name];return r.anisotropyStrength!==void 0&&(t.anisotropy=r.anisotropyStrength),r.anisotropyRotation!==void 0&&(t.anisotropyRotation=r.anisotropyRotation),r.anisotropyTexture!==void 0&&s.push(n.assignTexture(t,"anisotropyMap",r.anisotropyTexture)),Promise.all(s)}},_o=class{constructor(e){this.parser=e,this.name=re.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let s=i.extensions[this.name],r=t.options.ktx2Loader;if(!r){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,s.source,r)}},Mo=class{constructor(e){this.parser=e,this.name=re.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let r=s.extensions[t],o=i.images[r.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,r.source,c)}},wo=class{constructor(e){this.parser=e,this.name=re.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let r=s.extensions[t],o=i.images[r.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,r.source,c)}},So=class{constructor(e){this.name=re.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),r=this.parser.options.meshoptDecoder;if(!r||!r.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(o){let c=i.byteOffset||0,l=i.byteLength||0,h=i.count,d=i.byteStride,u=new Uint8Array(o,c,l);return r.decodeGltfBufferAsync?r.decodeGltfBufferAsync(h,d,u,i.mode,i.filter).then(function(p){return p.buffer}):r.ready.then(function(){let p=new ArrayBuffer(h*d);return r.decodeGltfBuffer(new Uint8Array(p),h,d,u,i.mode,i.filter),p})})}else return null}},Ao=class{constructor(e){this.name=re.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let l of i.primitives)if(l.mode!==st.TRIANGLES&&l.mode!==st.TRIANGLE_STRIP&&l.mode!==st.TRIANGLE_FAN&&l.mode!==void 0)return null;let r=n.extensions[this.name].attributes,o=[],c={};for(let l in r)o.push(this.parser.getDependency("accessor",r[l]).then(h=>(c[l]=h,c[l])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(l=>{let h=l.pop(),d=h.isGroup?h.children:[h],u=l[0].count,p=[];for(let f of d){let m=new J,b=new C,g=new Ce,y=new C(1,1,1),v=new es(f.geometry,f.material,u);for(let x=0;x<u;x++)c.TRANSLATION&&b.fromBufferAttribute(c.TRANSLATION,x),c.ROTATION&&g.fromBufferAttribute(c.ROTATION,x),c.SCALE&&y.fromBufferAttribute(c.SCALE,x),v.setMatrixAt(x,m.compose(b,g,y));for(let x in c)if(x==="_COLOR_0"){let _=c[x];v.instanceColor=new ln(_.array,_.itemSize,_.normalized)}else x!=="TRANSLATION"&&x!=="ROTATION"&&x!=="SCALE"&&f.geometry.setAttribute(x,c[x]);_e.prototype.copy.call(v,f),this.parser.assignFinalMaterial(v),p.push(v)}return h.isGroup?(h.clear(),h.add(...p),h):p[0]}))}},vl="glTF",ms=12,gl={JSON:1313821514,BIN:5130562},Eo=class{constructor(e){this.name=re.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,ms),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==vl)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-ms,s=new DataView(e,ms),r=0;for(;r<i;){let o=s.getUint32(r,!0);r+=4;let c=s.getUint32(r,!0);if(r+=4,c===gl.JSON){let l=new Uint8Array(e,ms+r,o);this.content=n.decode(l)}else if(c===gl.BIN){let l=ms+r;this.body=e.slice(l,l+o)}r+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},To=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=re.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,s=e.extensions[this.name].bufferView,r=e.extensions[this.name].attributes,o={},c={},l={};for(let h in r){let d=Po[h]||h.toLowerCase();o[d]=r[h]}for(let h in e.attributes){let d=Po[h]||h.toLowerCase();if(r[h]!==void 0){let u=n.accessors[e.attributes[h]],p=wi[u.componentType];l[d]=p.name,c[d]=u.normalized===!0}}return t.getDependency("bufferView",s).then(function(h){return new Promise(function(d,u){i.decodeDracoFile(h,function(p){for(let f in p.attributes){let m=p.attributes[f],b=c[f];b!==void 0&&(m.normalized=b)}d(p)},o,l,et,u)})})}},Ro=class{constructor(){this.name=re.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},Co=class{constructor(){this.name=re.KHR_MESH_QUANTIZATION}},Ir=class extends Ot{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i*3+i;for(let r=0;r!==i;r++)t[r]=n[s+r];return t}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=o*2,l=o*3,h=i-t,d=(n-t)/h,u=d*d,p=u*d,f=e*l,m=f-l,b=-2*p+3*u,g=p-u,y=1-b,v=g-u+d;for(let x=0;x!==o;x++){let _=r[m+x+o],M=r[m+x+c]*h,w=r[f+x+o],A=r[f+x]*h;s[x]=y*_+v*M+b*w+g*A}return s}},mp=new Ce,Io=class extends Ir{interpolate_(e,t,n,i){let s=super.interpolate_(e,t,n,i);return mp.fromArray(s).normalize().toArray(s),s}},st={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},wi={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},bl={9728:li,9729:vi,9984:Xa,9985:Ka,9986:qa,9987:fs},yl={33071:wn,33648:Ki,10497:En},so={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Po={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},hn={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},gp={CUBICSPLINE:void 0,LINEAR:Rn,STEP:Tn},ro={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function bp(a){return a.DefaultMaterial===void 0&&(a.DefaultMaterial=new Un({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:ci})),a.DefaultMaterial}function Bn(a,e,t){for(let n in t.extensions)a[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Ht(a,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(a.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function yp(a,e,t){let n=!1,i=!1,s=!1;for(let l=0,h=e.length;l<h;l++){let d=e[l];if(d.POSITION!==void 0&&(n=!0),d.NORMAL!==void 0&&(i=!0),d.COLOR_0!==void 0&&(s=!0),n&&i&&s)break}if(!n&&!i&&!s)return Promise.resolve(a);let r=[],o=[],c=[];for(let l=0,h=e.length;l<h;l++){let d=e[l];if(n){let u=d.POSITION!==void 0?t.getDependency("accessor",d.POSITION):a.attributes.position;r.push(u)}if(i){let u=d.NORMAL!==void 0?t.getDependency("accessor",d.NORMAL):a.attributes.normal;o.push(u)}if(s){let u=d.COLOR_0!==void 0?t.getDependency("accessor",d.COLOR_0):a.attributes.color;c.push(u)}}return Promise.all([Promise.all(r),Promise.all(o),Promise.all(c)]).then(function(l){let h=l[0],d=l[1],u=l[2];return n&&(a.morphAttributes.position=h),i&&(a.morphAttributes.normal=d),s&&(a.morphAttributes.color=u),a.morphTargetsRelative=!0,a})}function xp(a,e){if(a.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)a.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(a.morphTargetInfluences.length===t.length){a.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)a.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function vp(a){let e,t=a.extensions&&a.extensions[re.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+ao(t.attributes):e=a.indices+":"+ao(a.attributes)+":"+a.mode,a.targets!==void 0)for(let n=0,i=a.targets.length;n<i;n++)e+=":"+ao(a.targets[n]);return e}function ao(a){let e="",t=Object.keys(a).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+a[t[n]]+";";return e}function ko(a){switch(a){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function _p(a){return a.search(/\.jpe?g($|\?)/i)>0||a.search(/^data\:image\/jpeg/)===0?"image/jpeg":a.search(/\.webp($|\?)/i)>0||a.search(/^data\:image\/webp/)===0?"image/webp":a.search(/\.ktx2($|\?)/i)>0||a.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Mp=new J,Lo=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new pp,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,s=!1,r=-1;if(typeof navigator<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let c=o.match(/Version\/(\d+)/);i=n&&c?parseInt(c[1],10):-1,s=o.indexOf("Firefox")>-1,r=s?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||s&&r<98?this.textureLoader=new as(this.options.manager):this.textureLoader=new ds(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new bi(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(r){return r._markDefs&&r._markDefs()}),Promise.all(this._invokeAll(function(r){return r.beforeRoot&&r.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(r){let o={scene:r[0][i.scene||0],scenes:r[0],animations:r[1],cameras:r[2],asset:i.asset,parser:n,userData:{}};return Bn(s,o,i),Ht(o,i),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(o)})).then(function(){for(let c of o.scenes)c.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=t.length;i<s;i++){let r=t[i].joints;for(let o=0,c=r.length;o<c;o++)e[r[o]].isBone=!0}for(let i=0,s=e.length;i<s;i++){let r=e[i];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),s=(r,o)=>{let c=this.associations.get(r);c!=null&&this.associations.set(o,c);for(let[l,h]of r.children.entries())s(h,o.children[l])};return s(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let s=e(t[i]);s&&n.push(s)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(t)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(s,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[re.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(s,r){n.load(Vt.resolveURL(t.uri,i.path),s,void 0,function(){r(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,s=t.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let r=so[i.type],o=wi[i.componentType],c=i.normalized===!0,l=new o(i.count*r);return Promise.resolve(new De(l,r,c))}let s=[];return i.bufferView!==void 0?s.push(this.getDependency("bufferView",i.bufferView)):s.push(null),i.sparse!==void 0&&(s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(s).then(function(r){let o=r[0],c=so[i.type],l=wi[i.componentType],h=l.BYTES_PER_ELEMENT,d=h*c,u=i.byteOffset||0,p=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,f=i.normalized===!0,m,b;if(p&&p!==d){let g=Math.floor(u/p),y="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+g+":"+i.count,v=t.cache.get(y);v||(m=new l(o,g*p,i.count*p/h),v=new di(m,p/h),t.cache.add(y,v)),b=new ui(v,c,u%p/h,f)}else o===null?m=new l(i.count*c):m=new l(o,u,i.count*c),b=new De(m,c,f);if(i.sparse!==void 0){let g=so.SCALAR,y=wi[i.sparse.indices.componentType],v=i.sparse.indices.byteOffset||0,x=i.sparse.values.byteOffset||0,_=new y(r[1],v,i.sparse.count*g),M=new l(r[2],x,i.sparse.count*c);o!==null&&(b=new De(b.array.slice(),b.itemSize,b.normalized)),b.normalized=!1;for(let w=0,A=_.length;w<A;w++){let S=_[w];if(b.setX(S,M[w*c]),c>=2&&b.setY(S,M[w*c+1]),c>=3&&b.setZ(S,M[w*c+2]),c>=4&&b.setW(S,M[w*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}b.normalized=f}return b})}loadTexture(e){let t=this.json,n=this.options,s=t.textures[e].source,r=t.images[s],o=this.textureLoader;if(r.uri){let c=n.manager.getHandler(r.uri);c!==null&&(o=c)}return this.loadTextureImage(e,s,o)}loadTextureImage(e,t,n){let i=this,s=this.json,r=s.textures[e],o=s.images[t],c=(o.uri||o.bufferView)+":"+r.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=r.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let u=(s.samplers||{})[r.sampler]||{};return h.magFilter=bl[u.magFilter]||vi,h.minFilter=bl[u.minFilter]||fs,h.wrapS=yl[u.wrapS]||En,h.wrapT=yl[u.wrapT]||En,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==li&&h.minFilter!==vi,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,i=this.json,s=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let r=i.images[e],o=self.URL||self.webkitURL,c=r.uri||"",l=!1;if(r.bufferView!==void 0)c=n.getDependency("bufferView",r.bufferView).then(function(d){l=!0;let u=new Blob([d],{type:r.mimeType});return c=o.createObjectURL(u),c});else if(r.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(c).then(function(d){return new Promise(function(u,p){let f=u;t.isImageBitmapLoader===!0&&(f=function(m){let b=new mt(m);b.needsUpdate=!0,u(b)}),t.load(Vt.resolveURL(d,s.path),f,void 0,p)})}).then(function(d){return l===!0&&o.revokeObjectURL(c),Ht(d,r),d.userData.mimeType=r.mimeType||_p(r.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),d});return this.sourceCache[e]=h,h}assignTexture(e,t,n,i){let s=this;return this.getDependency("texture",n.index).then(function(r){if(!r)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(r=r.clone(),r.channel=n.texCoord),s.extensions[re.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[re.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let c=s.associations.get(r);r=s.extensions[re.KHR_TEXTURE_TRANSFORM].extendTexture(r,o),s.associations.set(r,c)}}return i!==void 0&&(r.colorSpace=i),e[t]=r,r})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,s=t.attributes.color!==void 0,r=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new mi,gt.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(o,c)),n=c}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new pi,gt.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(o,c)),n=c}if(i||s||r){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),s&&(o+="vertex-colors:"),r&&(o+="flat-shading:");let c=this.cache.get(o);c||(c=n.clone(),s&&(c.vertexColors=!0),r&&(c.flatShading=!0),i&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(o,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return Un}loadMaterial(e){let t=this,n=this.json,i=this.extensions,s=n.materials[e],r,o={},c=s.extensions||{},l=[];if(c[re.KHR_MATERIALS_UNLIT]){let d=i[re.KHR_MATERIALS_UNLIT];r=d.getMaterialType(),l.push(d.extendParams(o,s,t))}else{let d=s.pbrMetallicRoughness||{};if(o.color=new ne(1,1,1),o.opacity=1,Array.isArray(d.baseColorFactor)){let u=d.baseColorFactor;o.color.setRGB(u[0],u[1],u[2],et),o.opacity=u[3]}d.baseColorTexture!==void 0&&l.push(t.assignTexture(o,"map",d.baseColorTexture,we)),o.metalness=d.metallicFactor!==void 0?d.metallicFactor:1,o.roughness=d.roughnessFactor!==void 0?d.roughnessFactor:1,d.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(o,"metalnessMap",d.metallicRoughnessTexture)),l.push(t.assignTexture(o,"roughnessMap",d.metallicRoughnessTexture))),r=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,o)})))}s.doubleSided===!0&&(o.side=Fa);let h=s.alphaMode||ro.OPAQUE;if(h===ro.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===ro.MASK&&(o.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&r!==_t&&(l.push(t.assignTexture(o,"normalMap",s.normalTexture)),o.normalScale=new le(1,1),s.normalTexture.scale!==void 0)){let d=s.normalTexture.scale;o.normalScale.set(d,d)}if(s.occlusionTexture!==void 0&&r!==_t&&(l.push(t.assignTexture(o,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&r!==_t){let d=s.emissiveFactor;o.emissive=new ne().setRGB(d[0],d[1],d[2],et)}return s.emissiveTexture!==void 0&&r!==_t&&l.push(t.assignTexture(o,"emissiveMap",s.emissiveTexture,we)),Promise.all(l).then(function(){let d=new r(o);return s.name&&(d.name=s.name),Ht(d,s),t.associations.set(d,{materials:e}),s.extensions&&Bn(i,d,s),d})}createUniqueName(e){let t=de.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function s(o){return n[re.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(c){return xl(c,o,t)})}let r=[];for(let o=0,c=e.length;o<c;o++){let l=e[o],h=vp(l),d=i[h];if(d)r.push(d.promise);else{let u;l.extensions&&l.extensions[re.KHR_DRACO_MESH_COMPRESSION]?u=s(l):u=xl(new Bt,l,t),i[h]={primitive:l,promise:u},r.push(u)}}return Promise.all(r)}loadMesh(e){let t=this,n=this.json,i=this.extensions,s=n.meshes[e],r=s.primitives,o=[];for(let c=0,l=r.length;c<l;c++){let h=r[c].material===void 0?bp(this.cache):this.getDependency("material",r[c].material);o.push(h)}return o.push(t.loadGeometries(r)),Promise.all(o).then(function(c){let l=c.slice(0,c.length-1),h=c[c.length-1],d=[];for(let p=0,f=h.length;p<f;p++){let m=h[p],b=r[p],g,y=l[p];if(b.mode===st.TRIANGLES||b.mode===st.TRIANGLE_STRIP||b.mode===st.TRIANGLE_FAN||b.mode===void 0)g=s.isSkinnedMesh===!0?new Qi(m,y):new cn(m,y),g.isSkinnedMesh===!0&&g.normalizeSkinWeights(),b.mode===st.TRIANGLE_STRIP?g.geometry=io(g.geometry,ps):b.mode===st.TRIANGLE_FAN&&(g.geometry=io(g.geometry,_i));else if(b.mode===st.LINES)g=new ts(m,y);else if(b.mode===st.LINE_STRIP)g=new Nn(m,y);else if(b.mode===st.LINE_LOOP)g=new ns(m,y);else if(b.mode===st.POINTS)g=new is(m,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+b.mode);Object.keys(g.geometry.morphAttributes).length>0&&xp(g,s),g.name=t.createUniqueName(s.name||"mesh_"+e),Ht(g,s),b.extensions&&Bn(i,g,b),t.assignFinalMaterial(g),d.push(g)}for(let p=0,f=d.length;p<f;p++)t.associations.set(d[p],{meshes:e,primitives:p});if(d.length===1)return s.extensions&&Bn(i,d[0],s),d[0];let u=new Ln;s.extensions&&Bn(i,u,s),t.associations.set(u,{meshes:e});for(let p=0,f=d.length;p<f;p++)u.add(d[p]);return u})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new kn(eo.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new xi(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Ht(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,s=t.joints.length;i<s;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let s=i.pop(),r=i,o=[],c=[];for(let l=0,h=r.length;l<h;l++){let d=r[l];if(d){o.push(d);let u=new J;s!==null&&u.fromArray(s.array,l*16),c.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new $i(o,c)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],s=i.name?i.name:"animation_"+e,r=[],o=[],c=[],l=[],h=[];for(let d=0,u=i.channels.length;d<u;d++){let p=i.channels[d],f=i.samplers[p.sampler],m=p.target,b=m.node,g=i.parameters!==void 0?i.parameters[f.input]:f.input,y=i.parameters!==void 0?i.parameters[f.output]:f.output;m.node!==void 0&&(r.push(this.getDependency("node",b)),o.push(this.getDependency("accessor",g)),c.push(this.getDependency("accessor",y)),l.push(f),h.push(m))}return Promise.all([Promise.all(r),Promise.all(o),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(d){let u=d[0],p=d[1],f=d[2],m=d[3],b=d[4],g=[];for(let y=0,v=u.length;y<v;y++){let x=u[y],_=p[y],M=f[y],w=m[y],A=b[y];if(x===void 0)continue;x.updateMatrix&&x.updateMatrix();let S=n._createAnimationTracks(x,_,M,w,A);if(S)for(let E=0;E<S.length;E++)g.push(S[E])}return new Dn(s,void 0,g)})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(s){let r=n._getNodeRef(n.meshCache,i.mesh,s);return i.weights!==void 0&&r.traverse(function(o){if(o.isMesh)for(let c=0,l=i.weights.length;c<l;c++)o.morphTargetInfluences[c]=i.weights[c]}),r})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],s=n._loadNodeShallow(e),r=[],o=i.children||[];for(let l=0,h=o.length;l<h;l++)r.push(n.getDependency("node",o[l]));let c=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(r),c]).then(function(l){let h=l[0],d=l[1],u=l[2];u!==null&&h.traverse(function(p){p.isSkinnedMesh&&p.bind(u,Mp)});for(let p=0,f=d.length;p<f;p++)h.add(d[p]);return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let s=t.nodes[e],r=s.name?i.createUniqueName(s.name):"",o=[],c=i._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&o.push(c),s.camera!==void 0&&o.push(i.getDependency("camera",s.camera).then(function(l){return i._getNodeRef(i.cameraCache,s.camera,l)})),i._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){o.push(l)}),this.nodeCache[e]=Promise.all(o).then(function(l){let h;if(s.isBone===!0?h=new fi:l.length>1?h=new Ln:l.length===1?h=l[0]:h=new _e,h!==l[0])for(let d=0,u=l.length;d<u;d++)h.add(l[d]);if(s.name&&(h.userData.name=s.name,h.name=r),Ht(h,s),s.extensions&&Bn(n,h,s),s.matrix!==void 0){let d=new J;d.fromArray(s.matrix),h.applyMatrix4(d)}else s.translation!==void 0&&h.position.fromArray(s.translation),s.rotation!==void 0&&h.quaternion.fromArray(s.rotation),s.scale!==void 0&&h.scale.fromArray(s.scale);return i.associations.has(h)||i.associations.set(h,{}),i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,s=new Ln;n.name&&(s.name=i.createUniqueName(n.name)),Ht(s,n),n.extensions&&Bn(t,s,n);let r=n.nodes||[],o=[];for(let c=0,l=r.length;c<l;c++)o.push(i.getDependency("node",r[c]));return Promise.all(o).then(function(c){for(let h=0,d=c.length;h<d;h++)s.add(c[h]);let l=h=>{let d=new Map;for(let[u,p]of i.associations)(u instanceof gt||u instanceof mt)&&d.set(u,p);return h.traverse(u=>{let p=i.associations.get(u);p!=null&&d.set(u,p)}),d};return i.associations=l(s),s})}_createAnimationTracks(e,t,n,i,s){let r=[],o=e.name?e.name:e.uuid,c=[];hn[s.path]===hn.weights?e.traverse(function(u){u.morphTargetInfluences&&c.push(u.name?u.name:u.uuid)}):c.push(o);let l;switch(hn[s.path]){case hn.weights:l=Mt;break;case hn.rotation:l=wt;break;case hn.translation:case hn.scale:l=St;break;default:switch(n.itemSize){case 1:l=Mt;break;case 2:case 3:default:l=St;break}break}let h=i.interpolation!==void 0?gp[i.interpolation]:Rn,d=this._getArrayFromAccessor(n);for(let u=0,p=c.length;u<p;u++){let f=new l(c[u]+"."+hn[s.path],t.array,d,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(f),r.push(f)}return r}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=ko(t.constructor),i=new Float32Array(t.length);for(let s=0,r=t.length;s<r;s++)i[s]=t[s]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof wt?Io:Ir;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function wp(a,e,t){let n=e.attributes,i=new tt;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],c=o.min,l=o.max;if(c!==void 0&&l!==void 0){if(i.set(new C(c[0],c[1],c[2]),new C(l[0],l[1],l[2])),o.normalized){let h=ko(wi[o.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let s=e.targets;if(s!==void 0){let o=new C,c=new C;for(let l=0,h=s.length;l<h;l++){let d=s[l];if(d.POSITION!==void 0){let u=t.json.accessors[d.POSITION],p=u.min,f=u.max;if(p!==void 0&&f!==void 0){if(c.setX(Math.max(Math.abs(p[0]),Math.abs(f[0]))),c.setY(Math.max(Math.abs(p[1]),Math.abs(f[1]))),c.setZ(Math.max(Math.abs(p[2]),Math.abs(f[2]))),u.normalized){let m=ko(wi[u.componentType]);c.multiplyScalar(m)}o.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}a.boundingBox=i;let r=new Xe;i.getCenter(r.center),r.radius=i.min.distanceTo(i.max)/2,a.boundingSphere=r}function xl(a,e,t){let n=e.attributes,i=[];function s(r,o){return t.getDependency("accessor",r).then(function(c){a.setAttribute(o,c)})}for(let r in n){let o=Po[r]||r.toLowerCase();o in a.attributes||i.push(s(n[r],o))}if(e.indices!==void 0&&!a.index){let r=t.getDependency("accessor",e.indices).then(function(o){a.setIndex(o)});i.push(r)}return ze.workingColorSpace!==et&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ze.workingColorSpace}" not supported.`),Ht(a,e),wp(a,e,t),Promise.all(i).then(function(){return e.targets!==void 0?yp(a,e.targets,t):a})}function Sp(a){if(!a)return;let e=a.bones.findIndex(t=>/(?:^|[_.: -])(?:hips?|pelvis)$/i.test(t.userData.name||t.name));if(e>=0)return a.boneInverses[e].clone().invert().elements[12]}function Ap(a){let e=a.name.toLowerCase(),t=e.replace(/left|right|(^|[_. -])[lr](?=$|[_. -])/,"$1*");return t!==e?t+"/"+a.primitiveIndex:a.material.uuid+"/"+a.v+"/"+a.faces}function _l(a){let{e,parts:t,normals:n}=a,i=new J,s=new C,r=new Map,o=[],c=1/0,l=-1/0;for(let b of t){let g=3*b.begin,y=g+3*b.v,v=b.skin?b.mesh.bindMatrix:b.restMatrix,x=!v.equals(i);n.set(b.neutral||a.input.subarray(g,y),g);let _=1/0,M=-1/0;for(let w=g;w<y;w+=3)x&&s.fromArray(n,w).applyMatrix4(v).toArray(n,w),_=Math.min(_,n[w]),M=Math.max(M,n[w]);c=Math.min(c,_),l=Math.max(l,M),r.has(b.skin)||r.set(b.skin,Sp(b.skin)),o.push({lo:_,hi:M})}let h=l-c;if(!Number.isFinite(h)||!h)return e.ch_normals(0),0;let d=(c+l)*.5,u=Math.abs(d)<h*.001?0:d,p=h*1e-5,f=0,m=new Map;for(let[b,g]of t.entries()){let y=r.get(g.skin)??u,{lo:v,hi:x}=o[b];if(v<y-p&&x>y+p)f+=e.ch_mirror_map(b,b,y,h);else{let _=Ap(g);m.has(_)||m.set(_,[]),m.get(_).push({i:b,plane:y,lo:v,hi:x})}}for(let b of m.values()){if(b.length!==2)continue;let[g,y]=b;Math.abs(g.plane-y.plane)>p||(g.hi+g.lo-2*g.plane)*(y.hi+y.lo-2*y.plane)>=0||Math.max(Math.abs(g.lo+y.hi-2*g.plane),Math.abs(g.hi+y.lo-2*g.plane))>h*.02||(f+=e.ch_mirror_map(g.i,y.i,g.plane,h))}return e.ch_normals(0),f}var Pr=function(){var a="b9H79Tebbbetm9Geueu9Geub9Gbb9Gsuuuuuuuuuuuu99uueu9Gvuuuuub9Gruuuuuuub9Gvuuuuue999Gvuuuuueu9Gquuuuuuu99uueu9Gwuuuuuu99ueu9Giuuue999Gluuuueu9GiuuueuiOHdilvorlwiDqkbxxbelve9Weiiviebeoweuec:G:Pdkr:Tewo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbz9TW79O9V9Wt9F79P9T9W29P9M95br8E9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9OcttV9P9I91tW7bwQ9TW79O9V9Wt9F79P9T9W29P9M959q9V9P9Ut7bDX9TW79O9V9Wt9F79P9T9W29P9M959t9J9H2Wbqa9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9Wbkl79IV9RbxDwebcekdzsq;B:xeHdbkM9Hi8Au8A99Au8Jjjjjbc;W;qb9Rgs8Kjjjjbcbhzascxfcbc;Kbz:ojjjb8AdnabaeSmbabaeadcdtz:njjjb8AkdndnamcdGmbascxfhHcbhOxekasalcrfci4gecbyd:m:jjjbHjjjjbbgABdxasceBd2aAcbaez:ojjjbhCcbhlcbhednadTmbcbhlabheadhAinaCaeydbgXci4fgQaQRbbgQceaXcrGgXtV86bbaQcu7aX4ceGalfhlaeclfheaAcufgAmbkcualcdtalcFFFFi0EhekascCfhHasaecbyd:m:jjjbHjjjjbbgOBdzascdBd2alcd4alfhXcehAinaAgecethAaeaX6mbkcdhzcbhLascuaecdtgAaecFFFFi0Ecbyd:m:jjjbHjjjjbbgXBdCasciBd2aXcFeaAz:ojjjbhKdnadTmbaecufhYcbh8AindndnaKabaLcdtfgEydbgQc:v;t;h;Ev2aYGgXcdtfgCydbgAcuSmbceheinaOaAcdtfydbaQSmdaXaefhAaecefheaKaAaYGgXcdtfgCydbgAcu9hmbkkaOa8AcdtfaQBdbaCa8ABdba8AhAa8Acefh8AkaEaABdbaLcefgLad9hmbkkaKcbyd1:jjjbH:bjjjbbascdBd2kcbh3aHcualcefgecdtaecFFFFi0Ecbyd:m:jjjbHjjjjbbg5Bdbasa5BdlasazceVgeBd2ascxfaecdtfcuadcitadcFFFFe0Ecbyd:m:jjjbHjjjjbbg8EBdbasa8EBdwasazcdfgeBd2asclfabadalcbz:cjjjbascxfaecdtfcualcdtgealcFFFFi0Eg8Fcbyd:m:jjjbHjjjjbbgABdbasazcifgXBd2ascxfaXcdtfa8Fcbyd:m:jjjbHjjjjbbgaBdbasazclVBd2aAaaaialavaOascxfz:djjjbalcbyd:m:jjjbHjjjjbbhCascxfasyd2ghcdtfaCBdbasahcefgXBd2ascxfaXcdtfa8Fcbyd:m:jjjbHjjjjbbgXBdbasahcdfgQBd2ascxfaQcdtfa8Fcbyd:m:jjjbHjjjjbbgQBdbasahcifggBd2aXcFeaez:ojjjbh8JaQcFeaez:ojjjbh8KdnalTmba8Ecwfh8Lindna5a3gQcefg3cdtfydbgKa5aQcdtgefydbgXSmbaKaX9Rhza8EaXcitfhHa8Kaefh8Ma8JaefhEcbhYindndnaHaYcitfydbg8AaQ9hmbaEaQBdba8MaQBdbxekdna5a8Acdtg8NfgeclfydbgXaeydbgeSmba8EaecitgKfydbaQSmeaXae9Rhyaecu7aXfhLa8LaKfhXcbheinaLaeSmeaecefheaXydbhKaXcwfhXaKaQ9hmbkaeay6meka8Ka8NfgeaQa8AaeydbcuSEBdbaEa8AaQaEydbcuSEBdbkaYcefgYaz9hmbkka3al9hmbkaAhXaahQa8KhKa8JhYcbheindndnaeaXydbg8A9hmbdnaeaQydbg8A9hmbaYydbh8AdnaKydbgLcu9hmba8Acu9hmbaCaefcb86bbxikaCaefhEdnaeaLSmbaea8ASmbaEce86bbxikaEcl86bbxdkdnaeaaa8AcdtgLfydb9hmbdnaKydbgEcuSmbaeaESmbaYydbgzcuSmbaeazSmba8KaLfydbgHcuSmbaHa8ASmba8JaLfydbgLcuSmbaLa8ASmbdnaAaEcdtfydbg8AaAaLcdtfydb9hmba8AaAazcdtfydbgLSmbaLaAaHcdtfydb9hmbaCaefcd86bbxlkaCaefcl86bbxikaCaefcl86bbxdkaCaefcl86bbxekaCaefaCa8AfRbb86bbkaXclfhXaQclfhQaKclfhKaYclfhYalaecefge9hmbkdnaqTmbdndnaOTmbaOheaAhXalhQindnaqaeydbfRbbTmbaCaXydbfcl86bbkaeclfheaXclfhXaQcufgQmbxdkkaAhealhXindnaqRbbTmbaCaeydbfcl86bbkaqcefhqaeclfheaXcufgXmbkkaAhealhQaChXindnaCaeydbfRbbcl9hmbaXcl86bbkaeclfheaXcefhXaQcufgQmbkkamceGTmbaChealhXindnaeRbbce9hmbaecl86bbkaecefheaXcufgXmbkkascxfagcdtfcualcx2alc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbg3BdbasahclfgHBd2a3aialavaOz:ejjjbh8PdndnaDmbcbhgcbh8Lxekcbh8LawhecbhXindnaeIdbJbbbb9ETmbasc;Wbfa8LcdtfaXBdba8Lcefh8LkaeclfheaDaXcefgX9hmbkascxfaHcdtfcua8Lal2gecdtaecFFFFi0Ecbyd:m:jjjbHjjjjbbggBdbasahcvfgHBd2alTmba8LTmbarcd4hEdnaOTmba8Lcdthzcbh8AaghLinaoaOa8AcdtfydbaE2cdtfhYasc;WbfheaLhXa8LhQinaXaYaeydbcdtgKfIdbawaKfIdbNUdbaeclfheaXclfhXaQcufgQmbkaLazfhLa8Acefg8Aal9hmbxdkka8Lcdthzcbh8AaghLinaoa8AaE2cdtfhYasc;WbfheaLhXa8LhQinaXaYaeydbcdtgKfIdbawaKfIdbNUdbaeclfheaXclfhXaQcufgQmbkaLazfhLa8Acefg8Aal9hmbkkascxfaHcdtfcualc8S2gealc;D;O;f8U0EgQcbyd:m:jjjbHjjjjbbgXBdbasaHcefgKBd2aXcbaez:ojjjbhqdndndna8LTmbascxfaKcdtfaQcbyd:m:jjjbHjjjjbbgvBdbasaHcdfgXBd2avcbaez:ojjjb8AascxfaXcdtfcua8Lal2gecltgXaecFFFFb0Ecbyd:m:jjjbHjjjjbbgiBdbasaHcifBd2aicbaXz:ojjjb8AadmexdkcbhvcbhiadTmekcbhYabhXindna3aXclfydbg8Acx2fgeIdba3aXydbgLcx2fgQIdbgI:tg8Ra3aXcwfydbgEcx2fgKIdlaQIdlg8S:tgRNaKIdbaI:tg8UaeIdla8S:tg8VN:tg8Wa8WNa8VaKIdwaQIdwg8X:tg8YNaRaeIdwa8X:tg8VN:tgRaRNa8Va8UNa8Ya8RN:tg8Ra8RNMM:rg8UJbbbb9ETmba8Wa8U:vh8Wa8Ra8U:vh8RaRa8U:vhRkaqaAaLcdtfydbc8S2fgeaRa8U:rg8UaRNNg8VaeIdbMUdbaea8Ra8Ua8RNg8ZNg8YaeIdlMUdlaea8Wa8Ua8WNg80Ng81aeIdwMUdwaea8ZaRNg8ZaeIdxMUdxaea80aRNgBaeIdzMUdzaea80a8RNg80aeIdCMUdCaeaRa8Ua8Wa8XNaRaINa8Sa8RNMM:mg8SNgINgRaeIdKMUdKaea8RaINg8RaeId3MUd3aea8WaINg8WaeIdaMUdaaeaIa8SNgIaeId8KMUd8Kaea8UaeIdyMUdyaqaAa8Acdtfydbc8S2fgea8VaeIdbMUdbaea8YaeIdlMUdlaea81aeIdwMUdwaea8ZaeIdxMUdxaeaBaeIdzMUdzaea80aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdyaqaAaEcdtfydbc8S2fgea8VaeIdbMUdbaea8YaeIdlMUdlaea81aeIdwMUdwaea8ZaeIdxMUdxaeaBaeIdzMUdzaea80aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdyaXcxfhXaYcifgYad6mbkcbhzabhLinabazcdtfh8AcbhXinaCa8AaXc;a1jjbfydbcdtfydbgQfRbbhedndnaCaLaXfydbgKfRbbgYc99fcFeGcpe0mbaec99fcFeGc;:e6mekdnaYcufcFeGce0mba8JaKcdtfydbaQ9hmekdnaecufcFeGce0mba8KaQcdtfydbaK9hmekdnaYcv2aefc:G1jjbfRbbTmbaAaQcdtfydbaAaKcdtfydb0mekJbbacJbbacJbbjZaecFeGceSEaYceSEh80dna3a8AaXc;e1jjbfydbcdtfydbcx2fgeIdwa3aKcx2fgYIdwg8S:tg8Wa3aQcx2fgEIdwa8S:tgRaRNaEIdbaYIdbg8X:tg8Ra8RNaEIdlaYIdlg8V:tg8Ua8UNMMgINa8WaRNaeIdba8X:tg81a8RNa8UaeIdla8V:tg8ZNMMg8YaRN:tg8Wa8WNa81aINa8Ya8RN:tgRaRNa8ZaINa8Ya8UN:tg8Ra8RNMM:rg8UJbbbb9ETmba8Wa8U:vh8Wa8Ra8U:vh8RaRa8U:vhRkaqaAaKcdtfydbc8S2fgeaRa80aI:rNg8UaRNNg8YaeIdbMUdbaea8Ra8Ua8RNg80Ng81aeIdlMUdlaea8Wa8Ua8WNgINg8ZaeIdwMUdwaea80aRNg80aeIdxMUdxaeaIaRNgBaeIdzMUdzaeaIa8RNg83aeIdCMUdCaeaRa8Ua8Wa8SNaRa8XNa8Va8RNMM:mg8SNgINgRaeIdKMUdKaea8RaINg8RaeId3MUd3aea8WaINg8WaeIdaMUdaaeaIa8SNgIaeId8KMUd8Kaea8UaeIdyMUdyaqaAaQcdtfydbc8S2fgea8YaeIdbMUdbaea81aeIdlMUdlaea8ZaeIdwMUdwaea80aeIdxMUdxaeaBaeIdzMUdzaea83aeIdCMUdCaeaRaeIdKMUdKaea8RaeId3MUd3aea8WaeIdaMUdaaeaIaeId8KMUd8Kaea8UaeIdyMUdykaXclfgXcx9hmbkaLcxfhLazcifgzad6mbka8LTmbcbhLinJbbbbh8Xa3abaLcdtfgeclfydbgEcx2fgXIdwa3aeydbgzcx2fgQIdwg8Z:tg8Ra8RNaXIdbaQIdbgB:tg8Wa8WNaXIdlaQIdlg83:tg8Ua8UNMMg80a3aecwfydbgHcx2fgeIdwa8Z:tgINa8Ra8RaINa8WaeIdbaB:tg8SNa8UaeIdla83:tg8VNMMgRN:tJbbbbJbbjZa80aIaINa8Sa8SNa8Va8VNMMg81NaRaRN:tg8Y:va8YJbbbb9BEg8YNhUa81a8RNaIaRN:ta8YNh85a80a8VNa8UaRN:ta8YNh86a81a8UNa8VaRN:ta8YNh87a80a8SNa8WaRN:ta8YNh88a81a8WNa8SaRN:ta8YNh89a8Wa8VNa8Sa8UN:tgRaRNa8UaINa8Va8RN:tgRaRNa8Ra8SNaIa8WN:tgRaRNMM:rJbbbZNhRagaza8L2gwcdtfhXagaHa8L2g8NcdtfhQagaEa8L2g5cdtfhKa8Z:mh8:a83:mhZaB:mhncbhYa8Lh8AJbbbbh8VJbbbbh8YJbbbbh80Jbbbbh81Jbbbbh8ZJbbbbhBJbbbbh83JbbbbhcJbbbbh9cinasc;WbfaYfgecwfaRa85aKIdbaXIdbgI:tg8UNaUaQIdbaI:tg8SNMg8RNUdbaeclfaRa87a8UNa86a8SNMg8WNUdbaeaRa89a8UNa88a8SNMg8UNUdbaecxfaRa8:a8RNaZa8WNaIana8UNMMMgINUdbaRa8Ra8WNNa81Mh81aRa8Ra8UNNa8ZMh8ZaRa8Wa8UNNaBMhBaRaIaINNa8XMh8XaRa8RaINNa8VMh8VaRa8WaINNa8YMh8YaRa8UaINNa80Mh80aRa8Ra8RNNa83Mh83aRa8Wa8WNNacMhcaRa8Ua8UNNa9cMh9caXclfhXaKclfhKaQclfhQaYczfhYa8Acufg8Ambkavazc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyavaEc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyavaHc8S2fgea9caeIdbMUdbaeacaeIdlMUdlaea83aeIdwMUdwaeaBaeIdxMUdxaea8ZaeIdzMUdzaea81aeIdCMUdCaea80aeIdKMUdKaea8YaeId3MUd3aea8VaeIdaMUdaaea8XaeId8KMUd8KaeaRaeIdyMUdyaiawcltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaia5cltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaia8Ncltfh8AcbhXa8LhKina8AaXfgeasc;WbfaXfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaLcifgLad6mbkkcbhQdndnamcwGgJmbJbbbbh8Vcbh9ecbhocbhhxekcbh9ea8Fcbyd:m:jjjbHjjjjbbhhascxfasyd2gecdtfahBdbasaecefgXBd2ascxfaXcdtfcuahalabadaAz:fjjjbgKcltaKcjjjjiGEcbyd:m:jjjbHjjjjbbgoBdbasaecdfBd2aoaKaha3alz:gjjjbJFFuuh8VaKTmbaoheaKhXinaeIdbgRa8Va8VaR9EEh8VaeclfheaXcufgXmbkaKh9ekasydlhTdnalTmbaTclfheaTydbhKaChXalhYcbhQincbaeydbg8AaK9RaXRbbcpeGEaQfhQaXcefhXaeclfhea8AhKaYcufgYmbkaQce4hQkcuadaQ9RcifgScx2aSc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbhDascxfasyd2g9hcdtfaDBdbasa9hcefgeBd2ascxfaecdtfcuaScdtaScFFFFi0Ecbyd:m:jjjbHjjjjbbgrBdbasa9hcdfgeBd2ascxfaecdtfa8Fcbyd:m:jjjbHjjjjbbgyBdbasa9hcifgeBd2ascxfaecdtfalcbyd:m:jjjbHjjjjbbg9iBdbasa9hclfg6Bd2axaxNa8PJbbjZamclGEgUaUN:vh9cJbbbbhcdnadak9nmbdnaSci6mba8Lclth9kaDcwfh0Jbbbbh83JbbbbhcinasclfabadalaAz:cjjjbabhzcbh8Ecbh8Finaba8FcdtfhHcbheindnaAazaefydbgQcdtgEfydbgYaAaHaec;q1jjbfydbcdtfydbgXcdtgwfydbg8ASmbaCaXfRbbgLcv2aCaQfRbbgKfc;G1jjbfRbbg5aKcv2aLfg8Nc;G1jjbfRbbg8MVcFeGTmbdna8AaY9nmba8Nc:G1jjbfRbbcFeGmekaKcufhYdnaKaL9hmbaYcFeGce0mba8JaEfydbaX9hmekdndnaKclSmbaLcl9hmekdnaYcFeGce0mba8JaEfydbaX9hmdkaLcufcFeGce0mba8KawfydbaQ9hmekaDa8Ecx2fgKaXaQa8McFeGgYEBdlaKaQaXaYEBdbaKaYa5Gcb9hBdwa8Ecefh8Ekaeclfgecx9hmbkdna8Fcifg8Fad9pmbazcxfhza8EcifaS9nmekka8ETmdcbhLinaqaAaDaLcx2fgKydbgYcdtgzfydbc8S2fgeIdwa3aKydlg8Acx2fgXIdwg8WNaeIdzaXIdbg8UNaeIdaMgRaRMMa8WNaeIdlaXIdlgINaeIdCa8WNaeId3MgRaRMMaINaeIdba8UNaeIdxaINaeIdKMgRaRMMa8UNaeId8KMMM:lhRJbbbbJbbjZaeIdyg8R:va8RJbbbb9BEh8RdndnaKydwgEmbJFFuuh8YxekJbbbbJbbjZaqaAa8Acdtfydbc8S2fgeIdyg8S:va8SJbbbb9BEaeIdwa3aYcx2fgXIdwg8SNaeIdzaXIdbg8XNaeIdaMg8Ya8YMMa8SNaeIdlaXIdlg8YNaeIdCa8SNaeId3Mg8Sa8SMMa8YNaeIdba8XNaeIdxa8YNaeIdKMg8Sa8SMMa8XNaeId8KMMM:lNh8Yka8RaRNh80dna8LTmbavaYc8S2fgQIdwa8WNaQIdza8UNaQIdaMgRaRMMa8WNaQIdlaINaQIdCa8WNaQId3MgRaRMMaINaQIdba8UNaQIdxaINaQIdKMgRaRMMa8UNaQId8KMMMhRaga8Aa8L2gHcdtfhXaiaYa8L2gwcltfheaQIdyh8Sa8LhQinaXIdbg8Ra8Ra8SNaecxfIdba8WaecwfIdbNa8UaeIdbNaIaeclfIdbNMMMg8Ra8RM:tNaRMhRaXclfhXaeczfheaQcufgQmbkdndnaEmbJbbbbh8Rxekava8Ac8S2fgQIdwa3aYcx2fgeIdwg8UNaQIdzaeIdbgINaQIdaMg8Ra8RMMa8UNaQIdlaeIdlg8SNaQIdCa8UNaQId3Mg8Ra8RMMa8SNaQIdbaINaQIdxa8SNaQIdKMg8Ra8RMMaINaQId8KMMMh8RagawcdtfhXaiaHcltfheaQIdyh8Xa8LhQinaXIdbg8Wa8Wa8XNaecxfIdba8UaecwfIdbNaIaeIdbNa8SaeclfIdbNMMMg8Wa8WM:tNa8RMh8RaXclfhXaeczfheaQcufgQmbka8R:lh8Rka80aR:lMh80a8Ya8RMh8YaCaYfRbbcd9hmbdna8Ka8Ja8Jazfydba8ASEaaazfydbgHcdtfydbgzcu9hmbaaa8AcdtfydbhzkavaHc8S2fgQIdwa3azcx2fgeIdwg8WNaQIdzaeIdbg8UNaQIdaMgRaRMMa8WNaQIdlaeIdlgINaQIdCa8WNaQId3MgRaRMMaINaQIdba8UNaQIdxaINaQIdKMgRaRMMa8UNaQId8KMMMhRagaza8L2gwcdtfhXaiaHa8L2g8NcltfheaQIdyh8Sa8LhQinaXIdbg8Ra8Ra8SNaecxfIdba8WaecwfIdbNa8UaeIdbNaIaeclfIdbNMMMg8Ra8RM:tNaRMhRaXclfhXaeczfheaQcufgQmbkdndnaEmbJbbbbh8Rxekavazc8S2fgQIdwa3aHcx2fgeIdwg8UNaQIdzaeIdbgINaQIdaMg8Ra8RMMa8UNaQIdlaeIdlg8SNaQIdCa8UNaQId3Mg8Ra8RMMa8SNaQIdbaINaQIdxa8SNaQIdKMg8Ra8RMMaINaQId8KMMMh8Raga8NcdtfhXaiawcltfheaQIdyh8Xa8LhQinaXIdbg8Wa8Wa8XNaecxfIdba8UaecwfIdbNaIaeIdbNa8SaeclfIdbNMMMg8Wa8WM:tNa8RMh8RaXclfhXaeczfheaQcufgQmbka8R:lh8Rka80aR:lMh80a8Ya8RMh8YkaKa80a8Ya80a8Y9FgeEUdwaKa8AaYaeaETVgeEBdlaKaYa8AaeEBdbaLcefgLa8E9hmbkasc;Wbfcbcj;qbz:ojjjb8Aa0hea8EhXinasc;WbfaeydbcA4cF8FGgQcFAaQcFA6EcdtfgQaQydbcefBdbaecxfheaXcufgXmbkcbhecbhXinasc;WbfaefgQydbhKaQaXBdbaKaXfhXaeclfgecj;qb9hmbkcbhea0hXinasc;WbfaXydbcA4cF8FGgQcFAaQcFA6EcdtfgQaQydbgQcefBdbaraQcdtfaeBdbaXcxfhXa8Eaecefge9hmbkadak9RgQci9Uh9mdnalTmbcbheayhXinaXaeBdbaXclfhXalaecefge9hmbkkcbh9na9icbalz:ojjjbh8FaQcO9Uh9oa9mce4h9pasydwh9qcbh8Mcbh5dninaDara5cdtfydbcx2fg8NIdwgRa9c9Emea8Ma9m9pmeJFFuuh8Rdna9pa8E9pmbaDara9pcdtfydbcx2fIdwJbb;aZNh8RkdnaRa8R9ETmbaRac9ETmba8Ma9o0mdkdna8FaAa8NydlgHcdtg9rfydbgKfg9sRbba8FaAa8Nydbgzcdtg9tfydbgefg9uRbbVmbaCazfRbbh9vdnaTaecdtfgXclfydbgQaXydbgXSmbaQaX9RhYa3aKcx2fhLa3aecx2fhEa9qaXcitfhecbhXcehwdnindnayaeydbcdtfydbgQaKSmbayaeclfydbcdtfydbg8AaKSmbaQa8ASmba3a8Acx2fg8AIdba3aQcx2fgQIdbg8W:tgRaEIdlaQIdlg8U:tg8XNaEIdba8W:tg8Ya8AIdla8U:tg8RN:tgIaRaLIdla8U:tg80NaLIdba8W:tg81a8RN:tg8UNa8RaEIdwaQIdwg8S:tg8ZNa8Xa8AIdwa8S:tg8WN:tg8Xa8RaLIdwa8S:tgBNa80a8WN:tg8RNa8Wa8YNa8ZaRN:tg8Sa8Wa81NaBaRN:tgRNMMaIaINa8Xa8XNa8Sa8SNMMa8Ua8UNa8Ra8RNaRaRNMMN:rJbbj8:N9FmdkaecwfheaXcefgXaY6hwaYaX9hmbkkawceGTmba9pcefh9pxekdndndndna9vc9:fPdebdkazheinayaecdtgefaHBdbaaaefydbgeaz9hmbxikkdna8Ka8Ja8Ja9tfydbaHSEaaa9tfydbgzcdtfydbgecu9hmbaaa9rfydbhekaya9tfaHBdbaehHkayazcdtfaHBdbka9uce86bba9sce86bba8NIdwgRacacaR9DEhca9ncefh9ncecda9vceSEa8Mfh8Mka5cefg5a8E9hmbkka9nTmddnalTmbcbh8AcbhEindnayaEcdtgefydbgQaESmbaAaQcdtfydbhzdnaEaAaefydb9hgHmbaqazc8S2fgeaqaEc8S2fgXIdbaeIdbMUdbaeaXIdlaeIdlMUdlaeaXIdwaeIdwMUdwaeaXIdxaeIdxMUdxaeaXIdzaeIdzMUdzaeaXIdCaeIdCMUdCaeaXIdKaeIdKMUdKaeaXId3aeId3MUd3aeaXIdaaeIdaMUdaaeaXId8KaeId8KMUd8KaeaXIdyaeIdyMUdyka8LTmbavaQc8S2fgeavaEc8S2gwfgXIdbaeIdbMUdbaeaXIdlaeIdlMUdlaeaXIdwaeIdwMUdwaeaXIdxaeIdxMUdxaeaXIdzaeIdzMUdzaeaXIdCaeIdCMUdCaeaXIdKaeIdKMUdKaeaXId3aeId3MUd3aeaXIdaaeIdaMUdaaeaXId8KaeId8KMUd8KaeaXIdyaeIdyMUdya9kaQ2hLaihXa8LhKinaXaLfgeaXa8AfgQIdbaeIdbMUdbaeclfgYaQclfIdbaYIdbMUdbaecwfgYaQcwfIdbaYIdbMUdbaecxfgeaQcxfIdbaeIdbMUdbaXczfhXaKcufgKmbkaHmbJbbbbJbbjZaqawfgeIdygR:vaRJbbbb9BEaeIdwa3azcx2fgXIdwgRNaeIdzaXIdbg8RNaeIdaMg8Wa8WMMaRNaeIdlaXIdlg8WNaeIdCaRNaeId3MgRaRMMa8WNaeIdba8RNaeIdxa8WNaeIdKMgRaRMMa8RNaeId8KMMM:lNgRa83a83aR9DEh83ka8Aa9kfh8AaEcefgEal9hmbkcbhXa8JheindnaeydbgQcuSmbdnaXayaQcdtgKfydbgQ9hmbcuhQa8JaKfydbgKcuSmbayaKcdtfydbhQkaeaQBdbkaeclfhealaXcefgX9hmbkcbhXa8KheindnaeydbgQcuSmbdnaXayaQcdtgKfydbgQ9hmbcuhQa8KaKfydbgKcuSmbayaKcdtfydbhQkaeaQBdbkaeclfhealaXcefgX9hmbkka83aca8LEh83cbhKabhecbhYindnayaeydbcdtfydbgXayaeclfydbcdtfydbgQSmbaXayaecwfydbcdtfydbg8ASmbaQa8ASmbabaKcdtfgLaXBdbaLcwfa8ABdbaLclfaQBdbaKcifhKkaecxfheaYcifgYad6mbkdndnaJTmbaKak9nmba8Va839FTmbcbhdabhecbhXindnaoahaeydbgQcdtfydbcdtfIdba839ETmbabadcdtfgYaQBdbaYclfaeclfydbBdbaYcwfaecwfydbBdbadcifhdkaecxfheaXcifgXaK6mbkJFFuuh8Va9eTmeaohea9ehXJFFuuhRinaeIdbg8RaRaRa8R9EEg8WaRa8Ra839EgQEhRa8Wa8VaQEh8VaeclfheaXcufgXmbxdkkaKhdkadak0mbxdkkasclfabadalaAz:cjjjbkdndnadak0mbadhXxekdnaJmbadhXxekdna8Va9c9FmbadhXxekina8VJbb;aZNgRa9caRa9c9DEh8WJbbbbhRdna9eTmbaohea9ehAinaeIdbg8RaRa8Ra8W9FEaRa8RaR9EEhRaeclfheaAcufgAmbkkcbhXabhecbhAindnaoahaeydbgQcdtfydbcdtfIdba8W9ETmbabaXcdtfgKaQBdbaKclfaeclfydbBdbaKcwfaecwfydbBdbaXcifhXkaecxfheaAcifgAad6mbkJFFuuh8Vdna9eTmbaohea9ehAJFFuuh8RinaeIdbg8Ua8Ra8Ra8U9EEgIa8Ra8Ua8W9EgQEh8RaIa8VaQEh8VaeclfheaAcufgAmbkkdnaXad9hmbadhXxdkaRacacaR9DEhcaXak9nmeaXhda8Va9c9FmbkkdnamcjjjjlGTmbaOmbaXTmbcbh8AabheinaCaeydbgKfRbbc3thLaecwfgEydbhAdndna8JaKcdtgHfydbaeclfgzydbgQSmbcbhYa8KaQcdtfydbaK9hmekcjjjj94hYkaeaLaYVaKVBdbaCaQfRbbc3thLdndna8JaQcdtfydbaASmbcbhYa8KaAcdtfydbaQ9hmekcjjjj94hYkazaLaYVaQVBdbaCaAfRbbc3thYdndna8JaAcdtfydbaKSmbcbhQa8KaHfydbaA9hmekcjjjj94hQkaEaYaQVaAVBdbaecxfhea8Acifg8AaX6mbkkdnaOTmbaXTmbaXheinabaOabydbcdtfydbBdbabclfhbaecufgembkkdnaPTmbaPaUac:rNUdbka9hcdtascxffcxfhednina6Tmeaeydbcbyd1:jjjbH:bjjjbbaec98fhea6cufh6xbkkasc;W;qbf8KjjjjbaXk;Yieouabydlhvabydbclfcbaicdtz:ojjjbhoadci9UhrdnadTmbdnalTmbaehwadhDinaoalawydbcdtfydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbxdkkaehwadhDinaoawydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbkkdnaiTmbcbhDaohwinawydbhqawaDBdbawclfhwaqaDfhDaicufgimbkkdnadci6mbinaecwfydbhwaeclfydbhDaeydbhidnalTmbalawcdtfydbhwalaDcdtfydbhDalaicdtfydbhikavaoaicdtfgqydbcitfaDBdbavaqydbcitfawBdlaqaqydbcefBdbavaoaDcdtfgqydbcitfawBdbavaqydbcitfaiBdlaqaqydbcefBdbavaoawcdtfgwydbcitfaiBdbavawydbcitfaDBdlawawydbcefBdbaecxfhearcufgrmbkkabydbcbBdbk:todDue99aicd4aifhrcehwinawgDcethwaDar6mbkcuaDcdtgraDcFFFFi0Ecbyd:m:jjjbHjjjjbbhwaoaoyd9GgqcefBd9GaoaqcdtfawBdbawcFearz:ojjjbhkdnaiTmbalcd4hlaDcufhxcbhminamhDdnavTmbavamcdtfydbhDkcbadaDal2cdtfgDydlgwawcjjjj94SEgwcH4aw7c:F:b:DD2cbaDydbgwawcjjjj94SEgwcH4aw7c;D;O:B8J27cbaDydwgDaDcjjjj94SEgDcH4aD7c:3F;N8N27axGhwamcdthPdndndnavTmbakawcdtfgrydbgDcuSmeadavaPfydbal2cdtfgsIdbhzcehqinaqhrdnadavaDcdtfydbal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmlkarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbxdkkakawcdtfgrydbgDcuSmbadamal2cdtfgsIdbhzcehqinaqhrdnadaDal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmikarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbkkaramBdbamhDkabaPfaDBdbamcefgmai9hmbkkakcbyd1:jjjbH:bjjjbbaoaoyd9GcufBd9GdnaeTmbaiTmbcbhDaehwinawaDBdbawclfhwaiaDcefgD9hmbkcbhDaehwindnaDabydbgrSmbawaearcdtfgrydbBdbaraDBdbkawclfhwabclfhbaiaDcefgD9hmbkkk;Qodvuv998Jjjjjbca9Rgvczfcwfcbyd11jjbBdbavcb8Pdj1jjb83izavcwfcbydN1jjbBdbavcb8Pd:m1jjb83ibdnadTmbaicd4hodnabmbdnalTmbcbhrinaealarcdtfydbao2cdtfhwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkarcefgrad9hmbxikkaocdthrcbhwincbhiinavczfaifgDaeaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkaearfheawcefgwad9hmbxdkkdnalTmbcbhrinabarcx2fgiaealarcdtfydbao2cdtfgwIdbUdbaiawIdlUdlaiawIdwUdwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkarcefgrad9hmbxdkkaocdthlcbhraehwinabarcx2fgiaearao2cdtfgDIdbUdbaiaDIdlUdlaiaDIdwUdwcbhiinavczfaifgDawaifIdbgqaDIdbgkakaq9EEUdbavaifgDaqaDIdbgkakaq9DEUdbaiclfgicx9hmbkawalfhwarcefgrad9hmbkkJbbbbavIdbavIdzgk:tgqaqJbbbb9DEgqavIdlavIdCgx:tgmamaq9DEgqavIdwavIdKgm:tgPaPaq9DEhPdnabTmbadTmbJbbbbJbbjZaP:vaPJbbbb9BEhqinabaqabIdbak:tNUdbabclfgvaqavIdbax:tNUdbabcwfgvaqavIdbam:tNUdbabcxfhbadcufgdmbkkaPk:ZlewudnaeTmbcbhvabhoinaoavBdbaoclfhoaeavcefgv9hmbkkdnaiTmbcbhrinadarcdtfhwcbhDinalawaDcdtgvc;a1jjbfydbcdtfydbcdtfydbhodnabalawavfydbcdtfydbgqcdtfgkydbgvaqSmbinakabavgqcdtfgxydbgvBdbaxhkaqav9hmbkkdnabaocdtfgkydbgvaoSmbinakabavgocdtfgxydbgvBdbaxhkaoav9hmbkkdnaqaoSmbabaqaoaqao0Ecdtfaqaoaqao6EBdbkaDcefgDci9hmbkarcifgrai6mbkkdnaembcbskcbhxindnalaxcdtgvfydbax9hmbaxhodnabavfgDydbgvaxSmbaDhqinaqabavgocdtfgkydbgvBdbakhqaoav9hmbkkaDaoBdbkaxcefgxae9hmbkcbhvabhocbhkindndnavalydbgq9hmbdnavaoydbgq9hmbaoakBdbakcefhkxdkaoabaqcdtfydbBdbxekaoabaqcdtfydbBdbkaoclfhoalclfhlaeavcefgv9hmbkakk;Jiilud99duabcbaecltz:ojjjbhvdnalTmbadhoaihralhwinarcwfIdbhDarclfIdbhqavaoydbcltfgkarIdbakIdbMUdbakclfgxaqaxIdbMUdbakcwfgxaDaxIdbMUdbakcxfgkakIdbJbbjZMUdbaoclfhoarcxfhrawcufgwmbkkdnaeTmbavhraehkinarcxfgoIdbhDaocbBdbararIdbJbbbbJbbjZaD:vaDJbbbb9BEgDNUdbarclfgoaDaoIdbNUdbarcwfgoaDaoIdbNUdbarczfhrakcufgkmbkkdnalTmbinavadydbcltfgrcxfgkaicwfIdbarcwfIdb:tgDaDNaiIdbarIdb:tgDaDNaiclfIdbarclfIdb:tgDaDNMMgDakIdbgqaqaD9DEUdbadclfhdaicxfhialcufglmbkkdnaeTmbavcxfhrinabarIdbUdbarczfhrabclfhbaecufgembkkk8MbabaeadaialavcbcbcbcbcbaoarawaDz:bjjjbk8MbabaeadaialavaoarawaDaqakaxamaPz:bjjjbk:DCoDud99rue99iul998Jjjjjbc;Wb9Rgw8KjjjjbdndnarmbcbhDxekawcxfcbc;Kbz:ojjjb8Aawcuadcx2adc;v:Q;v:Qe0Ecbyd:m:jjjbHjjjjbbgqBdxawceBd2aqaeadaicbz:ejjjb8AawcuadcdtadcFFFFi0Egkcbyd:m:jjjbHjjjjbbgxBdzawcdBd2adcd4adfhmceheinaegicetheaiam6mbkcbhPawcuaicdtgsaicFFFFi0Ecbyd:m:jjjbHjjjjbbgzBdCawciBd2dndnar:ZgH:rJbbbZMgO:lJbbb9p9DTmbaO:Ohexekcjjjj94hekaicufhAc:bwhmcbhCadhXcbhQinaChLaeamgKcufaeaK9iEaPgDcefaeaD9kEhYdndnadTmbaYcuf:YhOaqhiaxheadhmindndnaiIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhCxekcjjjj94hCkaCcCthCdndnaiclfIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhExekcjjjj94hEkaEcqtaCVhCdndnaicwfIdbaONJbbbZMg8A:lJbbb9p9DTmba8A:OhExekcjjjj94hEkaeaCaEVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:ojjjbh3cbh5cbhPindna3axaPcdtfydbgCcm4aC7c:v;t;h;Ev2gics4ai7aAGgmcdtfgEydbgecuSmbaeaCSmbcehiina3amaifaAGgmcdtfgEydbgecuSmeaicefhiaeaC9hmbkkaEaCBdba5aecuSfh5aPcefgPad9hmbxdkkazcFeasz:ojjjb8Acbh5kaDaYa5ar0giEhPaLa5aiEhCdna5arSmbaYaKaiEgmaP9Rcd9imbdndnaQcl0mbdnaX:ZgOaL:Zg8A:taY:Yg8EaD:Y:tg8Fa8EaK:Y:tgaa5:ZghaH:tNNNaOaH:taaNa8Aah:tNa8AaH:ta8FNahaO:tNM:va8EMJbbbZMgO:lJbbb9p9DTmbaO:Ohexdkcjjjj94hexekaPamfcd9Theka5aXaiEhXaQcefgQcs9hmekkdndnaCmbcihicbhDxekcbhiawakcbyd:m:jjjbHjjjjbbg5BdKawclBd2aPcuf:Yh8AdndnadTmbaqhiaxheadhmindndnaiIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhCxekcjjjj94hCkaCcCthCdndnaiclfIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhExekcjjjj94hEkaEcqtaCVhCdndnaicwfIdba8ANJbbbZMgO:lJbbb9p9DTmbaO:OhExekcjjjj94hEkaeaCaEVBdbaicxfhiaeclfheamcufgmmbkazcFeasz:ojjjbh3cbhDcbhYindndndna3axaYcdtgKfydbgCcm4aC7c:v;t;h;Ev2gics4ai7aAGgmcdtfgEydbgecuSmbcehiinaxaecdtgefydbaCSmdamaifheaicefhia3aeaAGgmcdtfgEydbgecu9hmbkkaEaYBdbaDhiaDcefhDxeka5aefydbhika5aKfaiBdbaYcefgYad9hmbkcuaDc32giaDc;j:KM;jb0EhexekazcFeasz:ojjjb8AcbhDcbhekawaecbyd:m:jjjbHjjjjbbgeBd3awcvBd2aecbaiz:ojjjbhEavcd4hKdnadTmbdnalTmbaKcdth3a5hCaqhealhmadhAinaEaCydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiamIdbaiIdxMUdxaiamclfIdbaiIdzMUdzaiamcwfIdbaiIdCMUdCaiaiIdKJbbjZMUdKaCclfhCaecxfheama3fhmaAcufgAmbxdkka5hmaqheadhCinaEamydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaiIdxJbbbbMUdxaiaiIdzJbbbbMUdzaiaiIdCJbbbbMUdCaiaiIdKJbbjZMUdKamclfhmaecxfheaCcufgCmbkkdnaDTmbaEhiaDheinaiaiIdbJbbbbJbbjZaicKfIdbgO:vaOJbbbb9BEgONUdbaiclfgmaOamIdbNUdbaicwfgmaOamIdbNUdbaicxfgmaOamIdbNUdbaiczfgmaOamIdbNUdbaicCfgmaOamIdbNUdbaic3fhiaecufgembkkcbhCawcuaDcdtgYaDcFFFFi0Egicbyd:m:jjjbHjjjjbbgeBdaawcoBd2awaicbyd:m:jjjbHjjjjbbg3Bd8KaecFeaYz:ojjjbhxdnadTmbJbbjZJbbjZa8A:vaPceSEaoNgOaONh8AaKcdthPalheina8Aaec;81jjbalEgmIdwaEa5ydbgAc32fgiIdC:tgOaONamIdbaiIdx:tgOaONamIdlaiIdz:tgOaONMMNaqcwfIdbaiIdw:tgOaONaqIdbaiIdb:tgOaONaqclfIdbaiIdl:tgOaONMMMhOdndnaxaAcdtgifgmydbcuSmba3aifIdbaO9ETmekamaCBdba3aifaOUdbka5clfh5aqcxfhqaeaPfheadaCcefgC9hmbkkabaxaYz:njjjb8AcrhikaicdthiinaiTmeaic98fgiawcxffydbcbyd1:jjjbH:bjjjbbxbkkawc;Wbf8KjjjjbaDk:Ydidui99ducbhi8Jjjjjbca9Rglczfcwfcbyd11jjbBdbalcb8Pdj1jjb83izalcwfcbydN1jjbBdbalcb8Pd:m1jjb83ibdndnaembJbbjFhvJbbjFhoJbbjFhrxekadcd4cdthwincbhdinalczfadfgDabadfIdbgvaDIdbgoaoav9EEUdbaladfgDavaDIdbgoaoav9DEUdbadclfgdcx9hmbkabawfhbaicefgiae9hmbkalIdwalIdK:thralIdlalIdC:thoalIdbalIdz:thvkJbbbbavavJbbbb9DEgvaoaoav9DEgvararav9DEk9DeeuabcFeaicdtz:ojjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk9teiucbcbyd:q:jjjbgeabcifc98GfgbBd:q:jjjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;teeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiaeydlBdlaiaeydwBdwaiaeydxBdxaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk:3eedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdxaialBdwaialBdlaialBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd:q:jjjbgeabcrfc94GfgbBd:q:jjjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik9:eiuZbhedndncbyd:q:jjjbgdaecztgi9nmbcuheadai9RcFFifcz4nbcuSmekadhekcbabae9Rcifc98Gcbyd:q:jjjbfgdBd:q:jjjbdnadZbcztge9nmbadae9RcFFifcz4nb8Akkk:Iedbcjwk1eFFuuFFuuFFuuFFuFFFuFFFuFbbbbbbbbeeebeebebbeeebebbbbbebebbbbbbbbbebbbdbbbbbbbebbbebbbdbbbbbbbbbbbeeeeebebbebbebebbbeebbbbbbbbbbbbbbbbbbbbbc1Dkxebbbdbbb:GNbb",e=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var t,n=WebAssembly.instantiate(i(a),{}).then(function(f){t=f.instance,t.exports.__wasm_call_ctors()});function i(f){for(var m=new Uint8Array(f.length),b=0;b<f.length;++b){var g=f.charCodeAt(b);m[b]=g>96?g-97:g>64?g-39:g+4}for(var y=0,b=0;b<f.length;++b)m[y++]=m[b]<60?e[m[b]]:(m[b]-60)*64+m[++b];return m.buffer.slice(0,y)}function s(f){if(!f)throw new Error("Assertion failed")}function r(f){return new Uint8Array(f.buffer,f.byteOffset,f.byteLength)}function o(f,m,b){var g=t.exports.sbrk,y=g(m.length*4),v=g(b*4),x=new Uint8Array(t.exports.memory.buffer),_=r(m);x.set(_,y);var M=f(v,y,m.length,b);x=new Uint8Array(t.exports.memory.buffer);var w=new Uint32Array(b);new Uint8Array(w.buffer).set(x.subarray(v,v+b*4)),_.set(x.subarray(y,y+m.length*4)),g(y-g(0));for(var A=0;A<m.length;++A)m[A]=w[m[A]];return[w,M]}function c(f){for(var m=0,b=0;b<f.length;++b){var g=f[b];m=m<g?g:m}return m}function l(f,m,b,g,y,v,x,_,M){var w=t.exports.sbrk,A=w(4),S=w(b*4),E=w(y*v),T=w(b*4),I=new Uint8Array(t.exports.memory.buffer);I.set(r(g),E),I.set(r(m),T);var P=f(S,T,b,E,y,v,x,_,M,A);I=new Uint8Array(t.exports.memory.buffer);var L=new Uint32Array(P);r(L).set(I.subarray(S,S+P*4));var D=new Float32Array(1);return r(D).set(I.subarray(A,A+4)),w(A-w(0)),[L,D[0]]}function h(f,m,b,g,y,v,x,_,M,w,A,S,E){var T=t.exports.sbrk,I=T(4),P=T(b*4),L=T(y*v),D=T(y*_),z=T(M.length*4),G=T(b*4),j=w?T(y):0,N=new Uint8Array(t.exports.memory.buffer);N.set(r(g),L),N.set(r(x),D),N.set(r(M),z),N.set(r(m),G),w&&N.set(r(w),j);var O=f(P,G,b,L,y,v,D,_,z,M.length,j,A,S,E,I);N=new Uint8Array(t.exports.memory.buffer);var K=new Uint32Array(O);r(K).set(N.subarray(P,P+O*4));var ie=new Float32Array(1);return r(ie).set(N.subarray(I,I+4)),T(I-T(0)),[K,ie[0]]}function d(f,m,b,g){var y=t.exports.sbrk,v=y(b*g),x=new Uint8Array(t.exports.memory.buffer);x.set(r(m),v);var _=f(v,b,g);return y(v-y(0)),_}function u(f,m,b,g,y,v,x,_){var M=t.exports.sbrk,w=M(_*4),A=M(b*g),S=M(b*v),E=new Uint8Array(t.exports.memory.buffer);E.set(r(m),A),y&&E.set(r(y),S);var T=f(w,A,b,g,S,v,x,_);E=new Uint8Array(t.exports.memory.buffer);var I=new Uint32Array(T);return r(I).set(E.subarray(w,w+T*4)),M(w-M(0)),I}var p={LockBorder:1,Sparse:2,ErrorAbsolute:4,Prune:8,_InternalDebug:1<<30};return{ready:n,supported:!0,compactMesh:function(f){s(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),s(f.length%3==0);var m=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f);return o(t.exports.meshopt_optimizeVertexFetchRemap,m,c(f)+1)},simplify:function(f,m,b,g,y,v){s(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),s(f.length%3==0),s(m instanceof Float32Array),s(m.length%b==0),s(b>=3),s(g>=0&&g<=f.length),s(g%3==0),s(y>=0);for(var x=0,_=0;_<(v?v.length:0);++_)s(v[_]in p),x|=p[v[_]];var M=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f),w=l(t.exports.meshopt_simplify,M,f.length,m,m.length/b,b*4,g,y,x);return w[0]=f instanceof Uint32Array?w[0]:new f.constructor(w[0]),w},simplifyWithAttributes:function(f,m,b,g,y,v,x,_,M,w){s(f instanceof Uint32Array||f instanceof Int32Array||f instanceof Uint16Array||f instanceof Int16Array),s(f.length%3==0),s(m instanceof Float32Array),s(m.length%b==0),s(b>=3),s(g instanceof Float32Array),s(g.length%y==0),s(y>=0),s(x==null||x instanceof Uint8Array),s(x==null||x.length==m.length/b),s(_>=0&&_<=f.length),s(_%3==0),s(M>=0),s(Array.isArray(v)),s(y>=v.length),s(v.length<=32);for(var A=0;A<v.length;++A)s(v[A]>=0);for(var S=0,A=0;A<(w?w.length:0);++A)s(w[A]in p),S|=p[w[A]];var E=f.BYTES_PER_ELEMENT==4?f:new Uint32Array(f),T=h(t.exports.meshopt_simplifyWithAttributes,E,f.length,m,m.length/b,b*4,g,y*4,new Float32Array(v),x?new Uint8Array(x):null,_,M,S);return T[0]=f instanceof Uint32Array?T[0]:new f.constructor(T[0]),T},getScale:function(f,m){return s(f instanceof Float32Array),s(f.length%m==0),s(m>=3),d(t.exports.meshopt_simplifyScale,f,f.length/m,m*4)},simplifyPoints:function(f,m,b,g,y,v){return s(f instanceof Float32Array),s(f.length%m==0),s(m>=3),s(b>=0&&b<=f.length/m),g?(s(g instanceof Float32Array),s(g.length%y==0),s(y>=3),s(f.length/m==g.length/y),u(t.exports.meshopt_simplifyPoints,f,f.length/m,m*4,g,y*4,v,b)):u(t.exports.meshopt_simplifyPoints,f,f.length/m,m*4,void 0,0,0,b)}}}();async function Ml(a){if(a.previewFaces=0,!(!a.previewIndices||a.f<65e3||!Pr.supported))try{await Pr.ready;let e=Math.min(.55,62e3/a.f),t=0;for(let n=0;n<a.parts.length;++n){let i=a.parts[n],s=a.indices.subarray(3*i.first,3*(i.first+i.faces)),r=Math.max(240,Math.round(i.faces*e)),o=s;if(r<i.faces*.82){let c=Uint32Array.from(s,d=>d-i.begin),l=a.pose.subarray(3*i.begin,3*(i.begin+i.v)),[h]=Pr.simplify(c,l,3,3*r,.009,["LockBorder"]);if(h.length>=3&&h.length%3===0&&h.length<s.length&&h.every(d=>d<i.v)){for(let d=0;d<h.length;d++)h[d]+=i.begin;o=h}}a.previewIndices.set(o,t*3),a.previewRanges[n*2]=t,a.previewRanges[n*2+1]=o.length/3,t+=o.length/3}t<a.f*.95&&(a.previewFaces=t,a.e.ch_compact&&(a.compact=Ep(a)))}catch(e){console.warn("Using full-resolution topology.",e)}}function Ep(a){let e=a.previewIndices.subarray(0,a.previewFaces*3),t=new Uint8Array(a.n);for(let h=0;h<e.length;h++)t[e[h]]=1;let n=0;for(let h=0;h<t.length;h++)n+=t[h];if(!n||n>Math.min(16e4,Math.floor(a.n/2)))return null;let i=new Int32Array(a.e.memory.buffer,a.e.ch_ptr(32),n),s=new Float32Array(a.e.memory.buffer,a.e.ch_ptr(33),n*7),r=new Uint32Array(n),o=new Float32Array(2*n),c=new Uint32Array(a.n);for(let h=0,d=0;h<a.n;++h)t[h]&&(i[d]=h,c[h]=d,r[d]=a.colors[h],o[2*d]=a.uvs[2*h],o[2*d+1]=a.uvs[2*h+1],++d);let l=e.map(h=>c[h]);return a.e.ch_compact(n)!==n?null:{ids:i,indices:l,stream:s,colors:r,uvs:o}}var wl=function(){"use strict";var a="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q;iekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq:P8Yqdbk;3sezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhDcbhqinaqae9pmeaDaeaq9RaqaDfae6Egkcsfgocl4cifcd4hxdndndndnaoc9WGgmTmbcbhPcehsawcjdfhzalhHinaraH9Rax6midnaraHaxfgl9RcK6mbczhoinawcj;cbfaogifgoc9WfhOdndndndndnaHaic9WfgAco4fRbbaAci4coG4ciGPlbedibkaO9cb83ibaOcwf9cb83ibxikaOalRblalRbbgAco4gCaCciSgCE86bbaocGfalclfaCfgORbbaAcl4ciGgCaCciSgCE86bbaocVfaOaCfgORbbaAcd4ciGgCaCciSgCE86bbaoc7faOaCfgORbbaAciGgAaAciSgAE86bbaoctfaOaAfgARbbalRbegOco4gCaCciSgCE86bbaoc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc93faAaCfgARbbaOciGgOaOciSgOE86bbaoc94faAaOfgARbbalRbdgOco4gCaCciSgCE86bbaoc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc97faAaCfgARbbaOciGgOaOciSgOE86bbaoc98faAaOfgORbbalRbiglco4gAaAciSgAE86bbaoc99faOaAfgORbbalcl4ciGgAaAciSgAE86bbaoc9:faOaAfgORbbalcd4ciGgAaAciSgAE86bbaocufaOaAfgoRbbalciGglalciSglE86bbaoalfhlxdkaOalRbwalRbbgAcl4gCaCcsSgCE86bbaocGfalcwfaCfgORbbaAcsGgAaAcsSgAE86bbaocVfaOaAfgORbbalRbegAcl4gCaCcsSgCE86bbaoc7faOaCfgORbbaAcsGgAaAcsSgAE86bbaoctfaOaAfgORbbalRbdgAcl4gCaCcsSgCE86bbaoc91faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc4faOaAfgORbbalRbigAcl4gCaCcsSgCE86bbaoc93faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc94faOaAfgORbbalRblgAcl4gCaCcsSgCE86bbaoc95faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc96faOaAfgORbbalRbvgAcl4gCaCcsSgCE86bbaoc97faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc98faOaAfgORbbalRbogAcl4gCaCcsSgCE86bbaoc99faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc9:faOaAfgORbbalRbrglcl4gAaAcsSgAE86bbaocufaOaAfgoRbbalcsGglalcsSglE86bbaoalfhlxekaOal8Pbb83bbaOcwfalcwf8Pbb83bbalczfhlkdnaiam9pmbaiczfhoaral9RcL0mekkaiam6mialTmidnakTmbawaPfRbbhOcbhoazhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkkazcefhzaPcefgPad6hsalhHaPad9hmexvkkcbhlasceGmdxikalaxad2fhCdnakTmbcbhHcehsawcjdfhminaral9Rax6mialTmdalaxfhlawaHfRbbhOcbhoamhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkamcefhmaHcefgHad6hsaHad9hmbkaChlxikcbhocehsinaral9Rax6mdalTmealaxfhlaocefgoad6hsadao9hmbkaChlxdkcbhlasceGTmekc9:hoxikabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqalmbkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;ebf8Kjjjjbaok;yzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;siliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabavcefciGaiVcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:Ohkxekcjjjj94hkkabavcdfciGaiVcetfak87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:Ohqxekcjjjj94hqkabavcufciGaiVcetfaq87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohqxekcjjjj94hqkabavciGaiVcetfaq87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2geTmbinababydbgdcwtcw91:Yadce91cjjj;8ifcjjj98G::NUdbabclfhbaecufgembkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaiczfhiaeczfheadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklz9Kbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q;Aekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq;t9tqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk;h8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhwcbhDinaDae9pmeawaeaD9RaDawfae6Egqcsfgoc9WGgkci2hxakcethmaocl4cifcd4hPabaDad2fhscbhzdnincehHalhOcbhAdninaraO9RaP6miavcj;cbfaAak2fhCaOaPfhlcbhidnakc;ab6mbaral9Rc;Gb6mbcbhoinaCaofhidndndndndnaOaoco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklbalczfhlkdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklzalczfhlkdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklaalczfhlkdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalclfaYpQbfaXc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalcwfaYpQbfaXc:q:yjjbfRbbfhlxekaialpbbbpkl8Walczfhlkaoc;abfhiaocjefak0meaihoaral9Rc;Fb0mbkkdndnaiak9pmbaici4hoinaral9RcK6mdaCaifhXdndndndndnaOaico4fRbbaocoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpklbxikaXalpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaXalpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaXalpbbbpklbalczfhlkaocdfhoaiczfgiak6mbkkalTmbaAci6hHalhOaAcefgohAaoclSmdxekkcbhlaHceGmdkdnakTmbavcjdfazfhiavazfpbdbhYcbhXinaiavcj;cbfaXfgopblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLaoakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEaoamfpblbg3cep9Ta3aQp9op9Hp9rg3aoaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfhiaXczfgXak6mbkkazclfgzad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfhDc9:hoalmexikkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk;uzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:EPliuo97eue978Jjjjjbca9Rhidndnadcl9hmbdnaec98GglTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalae9pmeaiaeciGgvcdtgdVcbczad9R;8kbaiabalcdtfglad;8qbbdnavTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkalaiad;8qbbskdnaec98GgxTmbcbhvabhdinadczfglalpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oawaopmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgvax6mbkkaxae9pmbaiaeciGgvcitgdfcbcaad9R;8kbaiabaxcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oawaopmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalae9pmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbhdabheinaeaepbbbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepkbbaeczfheadclfgdav6mbkkdnaval9pmbaialciGgdcdtgeVcbc;abae9R;8kbaiabavcdtfgvae;8qbbdnadTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepklbkavaiae;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz9Tbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var i=WebAssembly.validate(t)?e:a,s,r=WebAssembly.instantiate(o(i),{}).then(function(g){s=g.instance,s.exports.__wasm_call_ctors()});function o(g){for(var y=new Uint8Array(g.length),v=0;v<g.length;++v){var x=g.charCodeAt(v);y[v]=x>96?x-97:x>64?x-39:x+4}for(var _=0,v=0;v<g.length;++v)y[_++]=y[v]<60?n[y[v]]:(y[v]-60)*64+y[++v];return y.buffer.slice(0,_)}function c(g,y,v,x,_,M){var w=s.exports.sbrk,A=v+3&-4,S=w(A*x),E=w(_.length),T=new Uint8Array(s.exports.memory.buffer);T.set(_,E);var I=g(S,v,x,E,_.length);if(I==0&&M&&M(S,A,x),y.set(T.subarray(S,S+v*x)),w(S-w(0)),I!=0)throw new Error("Malformed buffer data: "+I)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},d=[],u=0;function p(g){var y={object:new Worker(g),pending:0,requests:{}};return y.object.onmessage=function(v){var x=v.data;y.pending-=x.count,y.requests[x.id][x.action](x.value),delete y.requests[x.id]},y}function f(g){for(var y="var instance; var ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(o(i))+"]), {}).then(function(result) { instance = result.instance; instance.exports.__wasm_call_ctors(); });self.onmessage = workerProcess;"+c.toString()+b.toString(),v=new Blob([y],{type:"text/javascript"}),x=URL.createObjectURL(v),_=0;_<g;++_)d[_]=p(x);URL.revokeObjectURL(x)}function m(g,y,v,x,_){for(var M=d[0],w=1;w<d.length;++w)d[w].pending<M.pending&&(M=d[w]);return new Promise(function(A,S){var E=new Uint8Array(v),T=u++;M.pending+=g,M.requests[T]={resolve:A,reject:S},M.object.postMessage({id:T,count:g,size:y,source:E,mode:x,filter:_},[E.buffer])})}function b(g){r.then(function(){var y=g.data;try{var v=new Uint8Array(y.count*y.size);c(s.exports[y.mode],v,y.count,y.size,y.source,s.exports[y.filter]),self.postMessage({id:y.id,count:y.count,action:"resolve",value:v},[v.buffer])}catch(x){self.postMessage({id:y.id,count:y.count,action:"reject",value:x})}})}return{ready:r,supported:!0,useWorkers:function(g){f(g)},decodeVertexBuffer:function(g,y,v,x,_){c(s.exports.meshopt_decodeVertexBuffer,g,y,v,x,s.exports[l[_]])},decodeIndexBuffer:function(g,y,v,x){c(s.exports.meshopt_decodeIndexBuffer,g,y,v,x)},decodeIndexSequence:function(g,y,v,x){c(s.exports.meshopt_decodeIndexSequence,g,y,v,x)},decodeGltfBuffer:function(g,y,v,x,_,M){c(s.exports[h[_]],g,y,v,x,s.exports[l[M]])},decodeGltfBufferAsync:function(g,y,v,x,_){return d.length>0?m(g,y,v,h[x],l[_]):r.then(function(){var M=new Uint8Array(g*y);return c(s.exports[h[x]],M,g,y,v,s.exports[l[_]]),M})}}}();var Tp=(a,e,t)=>Math.max(e,Math.min(t,a)),bs="myolab-weights-f32le-v1",gs=a=>Math.round(Tp(a*255,0,255));function ye(a){throw new Error(a)}function Rp(a){(a.byteLength<24||a.byteLength>180*1024*1024)&&ye("Choose a self-contained GLB under 180 MB.");let e=new DataView(a),t=r=>e.getUint32(r,!0);(t(0)!==1179937895||t(4)!==2||t(8)!==a.byteLength||t(16)!==1313821514||t(12)>a.byteLength-20)&&ye("This file is not a valid glTF 2.0 binary. Choose a .glb file.");let n=new TextDecoder().decode(new Uint8Array(a,20,t(12))),i=JSON.parse(n);for(let r of[...i.buffers||[],...i.images||[]])r.uri&&!/^data:(?:image\/(?:png|jpeg|webp|avif)|application\/(?:octet-stream|gltf-buffer));base64,/i.test(r.uri)&&ye("External resources are disabled. Export a GLB with embedded images and buffers.");i.extensionsRequired?.includes("KHR_draco_mesh_compression")&&ye("This GLB uses Draco compression. Export again with Draco turned off."),i.extensionsRequired?.includes("KHR_texture_basisu")&&ye("Export with PNG or JPEG textures in place of KTX2."),i.meshes?.length||ye("The GLB has no meshes.");for(let r of i.accessors||[])(!Number.isInteger(r.count)||r.count<0||r.count>6e6)&&ye("One of the mesh buffers exceeds the editor limit.");let s=2166136261;for(let r of new Uint8Array(a))s=Math.imul(s^r,16777619);return a.byteLength+"-"+(s>>>0).toString(16)}function Cp(a){let e=[1/0,1/0,1/0],t=[-1/0,-1/0,-1/0];for(let n=0;n<a.length;n+=3)for(let i=0;i<3;i++){let s=a[n+i];Number.isFinite(s)||ye("The rig contains invalid coordinates."),s<e[i]&&(e[i]=s),s>t[i]&&(t[i]=s)}return{center:e.map((n,i)=>(t[i]+n)*.5),size:e.map((n,i)=>t[i]-n)}}function Ip(a){let e=[],t=[],n=new Map,i=new Set,s=new Map,r=0,o=0,c=0,l=0,h=0;return a.updateMatrixWorld(!0),a.traverseVisible(d=>{if(!d.isMesh)return;d.isInstancedMesh&&ye("Apply mesh instances to individual objects before exporting.");let u=d.geometry,p=u.attributes,f=p.position?.count||0,m=(u.index?.count??f)/3;if(!f||!m)return;Number.isInteger(m)||ye("One of the primitives is not a triangle mesh.");let b=d.isSkinnedMesh?d.skeleton:null;b&&(!p.skinIndex||!p.skinWeight||!b.bones.length)&&ye("Incomplete skin binding in "+d.name);let g=[];if(b){i.add(b);for(let M of b.bones)n.has(M)||(n.set(M,t.length),t.push(M)),g.push(n.get(M))}let y=d.material,v=y.map;if(v?.image&&p.uv&&!s.has(v)){let M=v.image,w=Math.min(1,2048/Math.max(M.width,M.height)),A=Math.max(1,Math.round(M.width*w)),S=Math.max(1,Math.round(M.height*w));if(l+A*S<=16777216){let E=document.createElement("canvas");E.width=A,E.height=S;let T=E.getContext("2d",{willReadFrequently:!0});T.drawImage(M,0,0,A,S);let I=new Uint32Array(T.getImageData(0,0,A,S).data.buffer);s.set(v,{data:I,w:A,h:S,begin:l}),l+=A*S,v.updateMatrix()}else h++}let x=d.userData.name||d.name||u.name||"Mesh "+(e.length+1),_=x+(y.name&&y.name!==x?" \xB7 "+y.name:"");e.some(M=>M.label===_)&&(_+=" ("+(e.length+1)+")"),e.push({mesh:d,material:y,name:x,label:_,skin:b,localBones:g,restMatrix:b?null:d.matrixWorld.clone(),slot:c,begin:r,first:o,v:f,faces:m,attr:p}),r+=f,o+=m,c+=b?g.length:1}),r||ye("No visible triangle meshes were found in the default scene."),{parts:e,bones:t,rigged:i,textures:s,skipped:h,n:r,f:o,nMatrices:c,texels:l}}function Pp(a,e){let{n:t,f:n,parts:i,nMatrices:s,texels:r}=e,o=a.ch_layout(t,n,i.length,s,r);(!o||o>510*1024*1024)&&ye("This model is too large. Try a lower-detail GLB under 1 million vertices and 2 million triangles.");let c=Math.ceil((o-a.memory.buffer.byteLength)/65536);c>0&&a.memory.grow(c);let l=(p,f,m)=>new p(a.memory.buffer,a.ch_ptr(f),m),h=Float32Array,d=Int32Array,u=Uint32Array;return{input:l(h,0,3*t),indices:l(d,1,3*n),joints:l(d,2,4*t),weights:l(h,3,4*t),matrices:l(h,4,s*16),colors:l(u,5,t),uvs:l(h,6,t*2),meta:l(d,7,10*i.length),tex:l(u,8,r),mask:l(h,9,t),pose:l(h,10,3*t),world:l(h,11,3*t),rep:l(d,13,t),normals:l(h,20,3*t),activeIds:l(d,21,t),staging:l(h,29,t),strength:l(h,37,t),overlay:l(u,40,t),overlayVersion:0,accent:[61,249,181],previewIndices:a.ch_normals?l(u,30,3*n):null,previewRanges:a.ch_normals?l(d,31,2*i.length):null}}function kp(a,e){for(let{data:i,begin:s}of a.textures.values())e.tex.set(i,s);let t=new ne,n=new le;for(let i=0;i<a.parts.length;i++){let s=a.parts[i],{mesh:r,begin:o,v:c,first:l,faces:h,material:d,localBones:u,slot:p,attr:f}=s,m=r.geometry,b=d.map,g=a.textures.get(b),y=d.transparent?Math.max(.09,d.alphaTest||0):d.alphaTest||0;e.meta.set([l,h,g?.begin||0,g?.w||0,g?.h||0,gs(y),1,o,c,d.side===2||r.matrixWorld.determinant()<0?1:0],i*10);for(let x=0;x<h*3;x++){let _=m.index?m.index.getX(x):x;(_<0||_>=c||!Number.isInteger(_))&&ye("Out-of-range triangle index."),e.indices[l*3+x]=o+_}let v=new Map;for(let x=0;x<c;x++){let _=o+x,M=f.position,w=M.getX(x),A=M.getY(x),S=M.getZ(x);e.input[3*_]=w,e.input[3*_+1]=A,e.input[3*_+2]=S;let E=0;if(s.skin)for(let D=0;D<4;D++){let z=f.skinIndex.getComponent(x,D),G=f.skinWeight.getComponent(x,D);(!Number.isFinite(G)||G<0||G>1.001||!Number.isInteger(z)||z<0||G>0&&z>=u.length)&&ye("Invalid bone index or skin weight in "+s.name),e.joints[_*4+D]=p+(G>0?z:0),e.weights[_*4+D]=G,E+=G}if(E<1e-7)e.joints[4*_]=p,e.weights[4*_]=1;else for(let D=0;D<4;D++)e.weights[_*4+D]/=E;let T=w+","+A+","+S;for(let D=4*_;D<4*_+4;D++)e.weights[D]>0&&(T+="|"+e.joints[D]+","+e.weights[D]);let I=v.get(T);e.rep[_]=I??_,I===void 0&&v.set(T,_),t.copy(d.color||new ne(1,1,1));let P=d.opacity??1;f.color&&(t.r*=f.color.getX(x),t.g*=f.color.getY(x),t.b*=f.color.getZ(x),f.color.itemSize===4&&(P*=f.color.getW(x)));let L=t.getRGB({},we);if(e.colors[_]=gs(L.r)|gs(L.g)<<8|gs(L.b)<<16|gs(P)<<24,g&&f.uv){let D=f["uv"+b.channel]||f.uv;n.set(D.getX(x),D.getY(x)),b.transformUv(n),Number.isFinite(n.x+n.y)||ye("Invalid texture coordinates."),e.uvs[_*2]=n.x,e.uvs[_*2+1]=n.y}}m.morphAttributes.position?.length&&(s.morphs=m.morphAttributes.position)}}var kr=class a{static async load(e,t,n){let i=Rp(e),s=new gi;s.setURLModifier(M=>(!M.startsWith("blob:")&&!M.startsWith("data:")&&ye("This editor only opens embedded GLB assets."),M));let r=!1;s.onError=()=>{r=!0};let c=await new Cr(s).setMeshoptDecoder(wl).parseAsync(e,""),l=Ip(c.scene),h=c.parser,d=new Map,u=async M=>{let w=h.json.nodes[M];w.mesh!==void 0&&d.set(await h.getDependency("node",M),M),await Promise.all((w.children||[]).map(u))};await Promise.all((h.json.scenes[h.json.scene??0]?.nodes||[]).map(u));for(let M of l.parts){let w=M.mesh;for(;w&&!d.has(w);)w=w.parent;M.nodeIndex=d.get(w),M.primitiveIndex=h.associations.get(M.mesh)?.primitives??0}let p=new WebAssembly.Instance(n,{}).exports;p._initialize?.();let f=Pp(p,l);kp(l,f);let m=new a;Object.assign(m,l,f,{e:p,id:i,fileName:t,scene:c.scene,clips:c.animations,source:e,licensed:Object.entries(h.json.asset.extras||{}).some(([M,w])=>/license$/i.test(M)&&typeof w=="string"&&/commercial license/i.test(w)),sourceAccessor:M=>h.getDependency("accessor",M),missingTexture:r}),m.mixer=new us(m.scene);let b=new Map;for(let M of m.parts)if(M.skin){let w=b.get(M.skin);w?M.paletteSource=w:(b.set(M.skin,M),M.paletteLeft=new J)}m.motion="rest",m.fit=new J,m.base=new J,m.poseAt(0);let{center:g,size:y}=Cp(f.pose),v=Math.max(y[1],y[0]*.63,y[2]*.63);v<1e-8&&ye("The imported model has zero size.");let x=3.2/v;m.size=y.map(M=>M*x),m.fit.makeScale(x,x,x).setPosition(-g[0]*x,-g[1]*x,-g[2]*x),m.poseAt(0),p.ch_setup()||ye("The mesh has invalid connectivity."),await Ml(m),m.totalSelected=0,m.soloIndex=-1,m.symmetry=!1,m.maskVersion=0,m.shapeVersion=0;let _=new Map;for(let M=0;M<l.bones.length;M++){let w=l.bones[M];_.set(w,M)}m.parents=l.bones.map(M=>_.get(M.parent)??-1);for(let M of m.textures.values())delete M.data;return m}poseAt(e,t=!1){this.action&&this.mixer.setTime(e),this.scene.updateMatrixWorld(!0);for(let s of this.rigged)s.update();if(this.base.copy(this.fit),this.motion==="sway"){let s=.105*Math.sin(e*4.2),r=(this.sway??(this.sway=new J)).makeRotationZ(s);r.setPosition(.13*Math.sin(4.2*e),.09*Math.sin(e*8.4),0),this.base.premultiply(r)}let n=this.left??(this.left=new J),i=this.matrix??(this.matrix=new J);for(let s of this.parts){let{mesh:r,skin:o,slot:c}=s;if(n.multiplyMatrices(this.base,r.matrixWorld),o){n.multiply(r.bindMatrixInverse);let l=s.paletteSource;if(l&&l.paletteLeft.equals(n)&&r.bindMatrix.equals(l.mesh.bindMatrix))this.matrices.copyWithin(c*16,l.slot*16,(l.slot+o.bones.length)*16);else{s.paletteLeft?.copy(n);for(let h=0;h<o.bones.length;h++)i.fromArray(o.boneMatrices,h*16).multiply(r.bindMatrix).premultiply(n),i.toArray(this.matrices,(c+h)*16)}}else n.toArray(this.matrices,c*16);if(s.morphs){let l=r.morphTargetInfluences;if(!s.lastWeights||l.some((h,d)=>h!==s.lastWeights[d])){let h=s.morphDest??(s.morphDest=this.input.subarray(s.begin*3,(s.begin+s.v)*3)),d=s.neutral??(s.neutral=h.slice());h.set(d);let u=r.geometry.morphTargetsRelative;for(let p=0;p<s.morphs.length;p++){let f=l[p];if(!f)continue;let m=s.morphs[p];if(!m.isInterleavedBufferAttribute&&!m.normalized&&m.itemSize===3&&u){let b=m.array;for(let g=0;g<h.length;++g)h[g]+=f*b[g]}else for(let b=0;b<s.v;++b)for(let g=0;g<3;g++){let y=b*3+g;h[y]+=f*(m.getComponent(b,g)-(u?0:d[y]))}}s.lastWeights=[...l]}}}for(let s=0;s<this.matrices.length;++s)Number.isFinite(this.matrices[s])||ye("The skeleton contains an invalid transform.");t?this.e.ch_bake_skin():this.e.ch_skin()}changeMotion(e){this.mixer.stopAllAction(),this.action=null,this.motion=e,e.startsWith("clip-")&&(this.action=this.mixer.clipAction(this.clips[Number(e.slice(5))]).reset().play()),this.poseAt(0),this.e.ch_reset(),++this.shapeVersion}updateWeights(){if(this.regions){this.regions.commitMask(),++this.maskVersion;return}this.e.ch_apply(),++this.maskVersion,++this.shapeVersion,this.totalSelected=this.mask.reduce((e,t)=>e+(t>.001),0)}partWeights(e,t){let[n,i]=e.split(":"),s=Number(i);t==="replace"&&this.mask.fill(0);for(let r=0;r<this.parts.length;r++){let o=this.parts[r];if(!(n==="mesh"&&r!==s)&&!(n==="bone"&&!o.localBones.includes(s)))for(let c=o.begin;c<o.begin+o.v;c++){let l=1;if(n==="bone"){l=0;for(let h=4*c;h<4*c+4;h++)o.localBones[this.joints[h]-o.slot]===s&&(l+=this.weights[h])}t==="subtract"?this.mask[c]=Math.max(0,this.mask[c]-l):this.mask[c]=Math.max(this.mask[c],l)}}this.updateWeights()}setSymmetry(e){this.symmetry!==e&&(e&&(this.mirrorPairs??(this.mirrorPairs=_l(this))),this.symmetry=e,this.e.ch_symmetry(+e,this.soloIndex))}isolate(e){this.soloIndex=e,this.symmetry&&this.e.ch_symmetry(1,e),++this.shapeVersion;for(let t=0;t<this.parts.length;t++)this.meta[t*10+6]=+(e<0||e===t)}boneAt(e,t){return t.setFromMatrixPosition(this.bones[e].matrixWorld).applyMatrix4(this.base)}pack(e=this.mask){let t=new Uint8Array(this.n*4),n=new DataView(t.buffer);for(let s=0;s<this.n;s++)n.setFloat32(4*s,e[s],!0);let i="";for(let s=0;s<t.length;s+=8192)i+=String.fromCharCode(...t.subarray(s,s+8192));return btoa(i)}decodeMask(e){(e?.format!==bs||e.id!==this.id||typeof e.data!="string")&&ye("This setup belongs to a different GLB. Open the same file used when saving it.");let t=atob(e.data);(t.length!==4*this.n||e.vertices!==this.n)&&ye("The saved vertex count does not match this model.");let n=new DataView(Uint8Array.from(t,s=>s.charCodeAt(0)).buffer),i=new Float32Array(this.n);for(let s=0;s<this.n;s++){let r=n.getFloat32(4*s,!0);(!Number.isFinite(r)||r<0||r>1)&&ye("Invalid weight in setup."),i[s]=r}return i}unpack(e){this.mask.set(this.decodeMask(e)),this.updateWeights()}dispose(){this.mixer.stopAllAction(),this.mixer.uncacheRoot(this.scene);let e=new Set;for(let t of this.parts){t.mesh.geometry.dispose();for(let n of Object.values(t.material))n?.isTexture&&(e.add(n.image),n.dispose());t.material.dispose()}for(let t of e)t?.close?.()}};var Si=["#3df9b5","#ffa372","#ba99ff","#59caff","#ff82b8","#ffda62","#8be0f1","#a7ed6e","#fc7972","#799cff","#e3ae81","#e878fc","#78cc98","#d3ddf7","#ecbbfa","#c6cd61"],Wt=Si.length,Lr="myolab-regions-v2",On={brushSize:38,brushWeight:100,brushFalloff:40,brushSymmetry:!1,smoothStrength:50,rigStiffness:28,rigDamping:22,rigCohesion:48,rigGravity:.45,rigTravel:5},Al={brushSize:[5,150],brushWeight:[1,100],brushFalloff:[0,100],smoothStrength:[0,100],rigStiffness:[0,100,.01],rigDamping:[0,100,.01],rigCohesion:[0,100,.01],rigGravity:[0,2,5e-4],rigTravel:[.5,15,.005]},Se=Object.keys(On).filter(a=>a.startsWith("rig"));function Nr(a,e){return a!=="rigGravity"?e+"%":(e===Number(e.toFixed(2))?e.toFixed(2):String(e))+" g"}function dn(a){let e={};for(let t of Se){let n=a?.[t];if(!El(t,n))throw Error("Invalid or missing physics value for "+t+".");e[t]=n}return e}function El(a,e){let[t,n,i=1]=Al[a];return Number.isFinite(e)&&e>=t&&e<=n&&Math.abs(e/i-Math.round(e/i))<=1e-5}function No(a){let e={...On};if(a?.brushSymmetry!==void 0){if(typeof a.brushSymmetry!="boolean")throw Error("Invalid brush symmetry.");e.brushSymmetry=a.brushSymmetry}for(let t of Object.keys(Al)){let n=a?.[t]??e[t];if(!El(t,n))throw Error("Invalid region settings.");e[t]=n}return e}function Uo(a,e,t="Region "+(e+1),n=new Float32Array(a)){return{name:t,color:Si[e],enabled:!0,count:0,values:n,parameters:{...On},undo:[],redo:[]}}function Bo(a,e){let t=0;for(let n=0;n<a.n;n++)e[n]=e[a.rep[n]],e[n]>.001&&t++;return t}function Do(a,e,t){let n=typeof a=="string"?a.trim():"";if(!n||n.length>40||/[\x00-\x1F]/.test(n))throw Error("Use a name with 1 to 40 characters.");if(e.some(i=>i!==t&&i.name.toLowerCase()===n.toLowerCase()))throw Error("Another region already has that name.");return n}function Sl(a){let e=parseInt(a.slice(1),16);return(e&255)<<16|e&65280|e>>16}function Fo(a){if(typeof a!="string"||!/^[a-z]{1,24}$/.test(a))throw Error("Invalid preset target.");return a}function Lp(a,e){let{name:t,color:n,enabled:i,parameters:s,values:r}=e,o={name:t,color:n,enabled:i,parameters:{...s}};e.promoTarget&&(o.promoTarget=e.promoTarget),e.switchAs&&(o.switchAs=e.switchAs);let c=0;for(let u=0;u<r.length;u++)r[u]!==0&&c++;if(2*c>=r.length)return{...o,encoding:"full",data:a.pack(r)};let l=new Uint8Array(8*c),h=new DataView(l.buffer);for(let u=0,p=0;u<r.length;u++)r[u]!==0&&(h.setUint32(p,u,!0),h.setFloat32(p+4,r[u],!0),p+=8);let d="";for(let u=0;u<l.length;u+=8192)d+=String.fromCharCode(...l.subarray(u,u+8192));return{...o,encoding:"pairs",data:btoa(d)}}function Np(a,e){if(typeof e.data!="string"||e.data.length>4*Math.ceil(4*a.n/3))throw Error("Invalid region weights.");if(e.encoding==="full")return a.decodeMask({format:bs,id:a.id,vertices:a.n,data:e.data});if(e.encoding!=="pairs")throw Error("Unsupported weight encoding.");let t=atob(e.data);if(t.length%8!==0||t.length>4*a.n)throw Error("Invalid sparse region.");let n=new Float32Array(a.n),i=new DataView(Uint8Array.from(t,s=>s.charCodeAt(0)).buffer);for(let s=0,r=-1;s<t.length;s+=8){let o=i.getUint32(s,!0),c=i.getFloat32(s+4,!0);if(o>=a.n||o<=r||!(c>0&&c<=1))throw Error("Invalid region weight or vertex.");n[o]=c,r=o}return n}var Ai=class{constructor(e){this.rig=e,this.editRevision=0,this.items=[Uo(e.n,0)],this.blendTracks=[],this.bakeRecords=[],this.animated=null,this.index=0,this.clock=0,e.regions=this,this.commitMask()}get current(){return this.items[this.index]}notifyChange(){++this.editRevision,this.onChange?.(),this.projectChanged?.()}get defaultLayer(){let e=this.current;return this.items.length===1&&e.enabled&&!e.promoTarget&&!e.switchAs&&e.name==="Region 1"&&Object.keys(On).every(t=>e.parameters[t]===On[t])}get hasWork(){return!!this.blendTracks.length||!this.defaultLayer||this.current.count>0}addPainted(e,t=!1){if(!e.length)return[];let n=this.current,s=this.defaultLayer&&!n.undo.length&&!n.redo.length&&(t||!n.values.some(Boolean))?[]:this.items.slice(),r=s.length,o=r+e.length-Wt;if(o>0)throw Error("Free "+o+" more region slot"+(o===1?"":"s")+" to fit all matches. The limit is "+Wt+". No changes made.");for(let{name:c,values:l,count:h,settings:d,target:u}of e){let p=Si.findIndex(m=>!s.some(b=>b.color===m)),f=Uo(this.rig.n,p,Do(c,s),l);f.count=h,f.parameters=No(d),f.promoTarget=u,s.push(f)}return this.lastBatch={items:this.items,index:this.index},this.items=s,this.select(r),s.slice(r)}undoBatch(){if(!this.lastBatch)return!1;let{items:e,index:t}=this.lastBatch;return this.lastBatch=null,this.items=e,this.select(t),!0}add(){if(this.items.length>=Wt)throw Error("This setup already has "+Wt+" regions.");let e=Si.findIndex(n=>!this.items.some(i=>i.color===n)),t=e+1;for(;this.items.some(n=>n.name.toLowerCase()==="region "+t);)t++;this.lastBatch=null,this.items.push(Uo(this.rig.n,e,"Region "+t)),this.select(this.items.length-1)}rename(e){this.current.name=Do(e,this.items,this.current),this.animated&&this.retune(),this.lastBatch=null,this.notifyChange()}remove(){if(this.items.length===1)throw Error("Keep at least one region.");this.lastBatch=null,this.items.splice(this.index,1),this.select(Math.min(this.index,this.items.length-1))}enable(e,t){this.lastBatch=null,this.items[e].enabled=!!t,this.compile(),this.notifyChange()}select(e){if(!Number.isInteger(e)||!this.items[e])throw Error("Unknown region.");this.index=e;let t=this.rig;t.setSymmetry(this.current.parameters.brushSymmetry),t.mask.set(this.current.values),t.totalSelected=this.current.count,++t.maskVersion,this.compile(),this.notifyChange()}commitMask(){this.lastBatch=null;let e=this.rig;e.totalSelected=this.current.count=e.e.ch_weld(),this.current.values.set(e.mask),this.current.paintRevision=(this.current.paintRevision||0)+1,this.compile(),this.notifyChange()}setParameters(e,t=this.current.switchAs??null){let n=No(e),i=this.current.parameters,s=t!==(this.current.switchAs??null);!s&&Object.keys(n).every(r=>n[r]===i[r])||(t===null?delete this.current.switchAs:this.current.switchAs=Fo(t),this.lastBatch=null,this.rig.setSymmetry(n.brushSymmetry),this.current.parameters=n,this.notifyChange(),this.current.enabled&&this.current.count&&(this.animated&&s||Object.keys(n).some(r=>r.startsWith("rig")&&n[r]!==i[r]))&&this.retune())}setPhysics(e){let t=[],n=new Set;for(let{layer:i,settings:s}of e){if(!this.items.includes(i)||n.has(i))throw Error("Invalid region for preset switch.");n.add(i);let r=dn(s);Se.some(o=>i.parameters[o]!==r[o])&&t.push({layer:i,values:r})}if(t.length){this.lastBatch=null;for(let{layer:i,values:s}of t)i.parameters={...i.parameters,...s};t.some(({layer:i})=>i.enabled&&i.count)&&this.retune(),this.notifyChange()}}response(e){return this.animated?.settings(e)??e.parameters}retune(){let{e,staging:t,activeIds:n}=this.rig,i=e.ch_retune_begin();for(let s of this.items){if(!s.enabled||!s.count)continue;let r=s.values,o=this.response(s);for(let c=0;c<i;c++)t[c]=r[n[c]];e.ch_retune_add(o.rigStiffness/100,o.rigDamping/100,o.rigGravity,o.rigCohesion/100,o.rigTravel*.032)}e.ch_retune_end(),++this.rig.shapeVersion}compile(){let e=this.rig,t=e.e,n=this.current.color;t.ch_regions_begin(Sl(n));for(let i of this.items){if(!i.enabled||!i.count)continue;let s=this.response(i);e.staging.set(i.values),t.ch_region_add(s.rigStiffness/100,s.rigDamping/100,s.rigGravity,s.rigCohesion/100,s.rigTravel*.032,i===this.current?0:Sl(i.color))}this.simulated=t.ch_regions_finish(),++e.shapeVersion,e.accent=[1,3,5].map(i=>parseInt(n.slice(i,i+2),16)),++e.overlayVersion}record(e){let t=this.current;t.redo.length=0,t.undo.push({values:e,time:++this.clock});let n=Math.min(30,Math.max(4,Math.floor(24e6/e.byteLength))),i=this.items.flatMap(s=>[s.undo,s.redo]);for(;i.reduce((s,r)=>s+r.length,0)>n;)i.filter(r=>r.length).sort((r,o)=>r[0].time-o[0].time)[0].shift()}history(e){let t=this.current,n=this.rig,[i,s]=e?[t.redo,t.undo]:[t.undo,t.redo];i.length&&(s.push({values:n.mask.slice(),time:++this.clock}),n.mask.set(i.pop().values),n.updateWeights())}save(){let e=this.rig,t=e.blenderLink?.target?.clips?.map(n=>n?.id||null);return{format:Lr,file:e.fileName,id:e.id,vertices:e.n,active:this.index,...t&&{clipBindings:t},...this.blendTracks.length&&{blendTracks:Qt(this.blendTracks)},...this.bakeRecords.length&&{bakeRecords:Di(this.bakeRecords)},regions:this.items.map(n=>Lp(e,n))}}linkedDocument(e,t){let n={...this.save(),enabled:t};return delete n.id,delete n.file,delete n.clipBindings,{revision:e,layout:this.rig.parts.map(i=>[i.nodeIndex,i.primitiveIndex,i.v]),setup:n}}loadLinked({layout:e,setup:t}){let n=this.rig;if(e.length!==n.parts.length||t.vertices!==n.n)throw Error("Saved regions have a different mesh layout.");let i=new Map(n.parts.map(o=>[o.nodeIndex+"/"+o.primitiveIndex,o])),s=0,r=e.map(([o,c,l])=>{let h=o+"/"+c,d=i.get(h);if(!d||d.v!==l)throw Error("Cannot match a saved region to the exported mesh.");i.delete(h);let u=[s,s+l,d.begin];return s+=l,u});if(s!==n.n||i.size)throw Error("Incomplete vertex mapping.");this.load({...t,id:n.id},r)}load(e,t=null){let n=this.rig;if(!e||![bs,Lr].includes(e.format))throw Error("Choose a SoftLab setup JSON.");if(e.id!==n.id||e.vertices!==n.n)throw Error("This setup belongs to a different GLB. Open the original file.");let i=e.format===bs,s=i?[{...e,encoding:"full",name:"Region 1",color:Si[0],enabled:!0}]:e.regions,r=i?0:e.active;if(!Array.isArray(s)||!s.length||s.length>Wt||!Number.isInteger(r)||r<0||r>=s.length)throw Error("Invalid region list.");let o=Qt(e.blendTracks),c=Di(e.bakeRecords);if(!t&&(e.clipBindings||n.blenderLink?.target)){let h=e.clipBindings;if(h&&(!Array.isArray(h)||h.length!==n.clips.length||h.some(u=>u!==null&&(typeof u!="string"||!/^(action:[a-f0-9]{24}:-?\d+|scene:timeline)$/.test(u)))))throw Error("Invalid clip links in this setup.");let d=new Map;n.clips.forEach((u,p)=>{let f=h?.[p]||"source:"+n.id+":"+p;if(d.has(f))throw Error("Duplicate clip links in this setup.");d.set(f,je(n,"clip-"+p)?.id||f)});for(let u of[...o,...c])u.id=d.get(u.id)||u.id;Qt(o),Di(c)}let l=[];for(let h of s){if(!h||!Si.includes(h.color)||l.some(f=>f.color===h.color)||typeof h.enabled!="boolean")throw Error("Invalid region properties.");let d=Do(h.name,l),u=Np(n,h);if(t){let f=new Float32Array(n.n);for(let[m,b,g]of t)f.set(u.subarray(m,b),g);u=f}let p=Bo(n,u);l.push({name:d,...h.promoTarget!==void 0&&{promoTarget:Fo(h.promoTarget)},...h.switchAs!==void 0&&{switchAs:Fo(h.switchAs)},color:h.color,enabled:h.enabled,values:u,count:p,parameters:No(h.parameters),undo:[],redo:[]})}this.lastBatch=null,this.blendTracks=mc(n,o),this.bakeRecords=c,this.animated=null,this.items=l,this.select(r),n.e.ch_reset()}};var Ur={name:"softlab",version:"1.22.0",private:!0,type:"module",scripts:{build:"node scripts/build.mjs",web:"node scripts/build.mjs --web-only",test:"node tests/entry.mjs && node tests/project.mjs && node tests/compare.mjs && node tests/character.mjs && node tests/playback.mjs && node tests/playback-cache.mjs && node tests/regions.mjs && node tests/smooth.mjs && node tests/symmetry.mjs && node tests/presets.mjs && node tests/bone-paint.mjs && node tests/promo-regions.mjs && node tests/preset-pairs.mjs && node tests/blend.mjs && node tests/keys.mjs && node tests/bake.mjs && node tests/batch.mjs && node tests/combined.mjs && node tests/compression.mjs",bench:"node tests/bench.mjs"},devDependencies:{esbuild:"0.25.5"},dependencies:{meshoptimizer:"0.24.0",three:"0.176.0"}};var Ei=1024**2,Dp=180*Ei+96*Ei+1024,Cl="softlab-project",Il=1,Oo=new TextDecoder("utf-8",{fatal:!0}),xe=(a,e)=>{if(!a)throw Error(e||"Damaged or unsupported .softlab project. Choose a complete project file.")},Pl=a=>typeof a=="string"&&a.length<=512&&/^[^/\\:\0-\x1f]+\.glb$/i.test(a),Tl=[5,10,15,24,30,60],zo=["auto","compressed","high","exact"],bt=a=>typeof a=="boolean",jt=(a,e,t)=>Number.isFinite(a)&&a>=e&&a<=t,kl=(a,e)=>Number.isInteger(a)&&a>=0&&a<e,Rl=(a,e)=>typeof a=="string"&&(["rest","sway"].includes(a)||/^clip-(0|[1-9]\d*)$/.test(a)&&kl(+a.slice(5),e));function Ll(a){return(a.split(/[\\/]/).pop().replace(/\.(?:glb|softlab)$/i,"").replace(/[<>:"|?*\x00-\x1f]/g,"-").replace(/^\.+|[. ]+$/g,"").slice(0,150)||"Character")+".softlab"}function Ti(a){xe(a?.format===Cl),xe(a.version===Il,"Unsupported SoftLab project version. Use a compatible version of SoftLab.");let{setup:e,clips:t,view:n,bake:i}=a;xe(e?.format===Lr&&Pl(e.file)&&typeof e.id=="string"&&/^\d+-[a-f0-9]{1,8}$/.test(e.id)&&Number.isInteger(e.vertices)&&jt(e.vertices,1,1e6)&&!e.clipBindings),xe(bt(e.enabled)&&Array.isArray(t)&&t.length<=65535);let s=t.length;xe(Rl(e.motion,s)&&[".25",".5","1","1.5"].includes(e.rate));let r=new Set(["sway"]);for(let[h,d]of t.entries())xe(d&&d.index===h&&typeof d.name=="string"&&d.name.length<=4096&&jt(d.duration,0,Number.MAX_SAFE_INTEGER)&&typeof d.id=="string"&&/^source:\d+-[a-f0-9]{1,8}:\d+$/.test(d.id)&&!r.has(d.id)),r.add(d.id);for(let h of[e.blendTracks,e.bakeRecords])h!==void 0&&xe(Array.isArray(h)&&h.every(d=>r.has(d?.id)));xe(n&&["paint","erase","smooth","test"].includes(n.tool)&&[0,1,2].includes(n.mode)&&["auto","fast","full"].includes(n.quality)&&jt(n.time,0,Number.MAX_SAFE_INTEGER)&&bt(n.solo)&&bt(n.bones)&&bt(n.grid)&&bt(n.tuning)&&bt(n.compare)&&jt(n.split,30,70)&&jt(n.zoom,.3,22)&&jt(n.yaw,-1e8,1e8)&&jt(n.pitch,-1.58,1.58)&&Array.isArray(n.camera)&&n.camera.length===3&&n.camera.every(h=>jt(h,-1e7,1e7))&&typeof n.part=="string"&&/^(mesh|bone):\d+$/.test(n.part),"Invalid project view settings."),xe(i&&bt(i.batchTab));let{single:o,batch:c}=i;o!==null&&xe(o&&(Rl(o.motion,s)||o.motion==="nudge")&&bt(o.loop)&&Tl.includes(o.fps)&&zo.includes(o.compression)),xe(c&&Tl.includes(c.fps)&&zo.includes(c.quality)&&Array.isArray(c.rows)&&(c.rows.length===s||!c.rows.length));for(let h of c.rows)xe(h&&bt(h.checked)&&bt(h.loop)&&(h.mode===""||zo.includes(h.mode)));let l=c.combined;return l!==void 0&&xe(l&&bt(l.selected)&&Number.isInteger(l.cap)&&jt(l.cap,1,512)&&[1,2,5].includes(l.error),"Invalid combined export settings."),a}function Nl(a,e,t){let n=a.regions.save(),i=new Map([["sway","sway"]]),s=a.clips.map((h,d)=>{let u=a.projectIds?.[d]||"source:"+a.id+":"+d,p=je(a,"clip-"+d)?.id;return p&&i.set(p,u),{index:d,id:u,name:h.name,duration:h.duration}});delete n.clipBindings,n.blendTracks&&(n.blendTracks=n.blendTracks.filter(h=>i.has(h.id)).map(h=>({...h,id:i.get(h.id)}))),n.bakeRecords&&(n.bakeRecords=n.bakeRecords.filter(h=>i.has(h.id)).map(h=>({...h,id:i.get(h.id),result:h.result.endsWith(".glb")?h.result:"previous-bake.glb"})));let{enabled:r,rate:o,...c}=e;n.file=Pl(a.fileName)?a.fileName:"Character.glb";let l={...n,motion:a.motion,rate:o,enabled:r};return Ti({format:Cl,version:Il,createdWith:Ur.version,setup:l,clips:s,view:c,bake:t})}async function Ul(a,e,t){let n=new Blob([JSON.stringify(Ti(e))],{type:"application/json"}),i=a instanceof Blob?a:new Blob([a],{type:"model/gltf-binary"});return xe(n.size<=96*Ei&&i.size<=180*Ei,"The project exceeds the size limit. Save the setup separately."),Qr([["project.json",n],["source.glb",i]],void 0,t)}async function Dl(a){xe(a&&a.size>=220&&a.size<=Dp,"Choose a complete .softlab project within the size limit.");let e=async(c,l)=>(xe(c>=0&&l>=0&&c+l<=a.size),new Uint8Array(await a.slice(c,c+l).arrayBuffer())),t=0,n,i,s=[];for(let[c,l]of[["project.json",96*Ei],["source.glb",180*Ei]]){let h=t,d=await e(t,30+c.length),u=new DataView(d.buffer);xe(u.getUint32(0,!0)===67324752&&u.getUint32(6,!0)===0&&u.getUint16(26,!0)===c.length&&!u.getUint16(28,!0)&&Oo.decode(d.subarray(30))===c);let p=u.getUint32(18,!0);xe(p>0&&p<=l&&u.getUint32(22,!0)===p),t+=d.length;let f=await e(t,p);if(xe(~Jr(-1,f)>>>0===u.getUint32(14,!0),"Project checksum failed. The file may be incomplete or damaged."),c==="project.json"){try{n=JSON.parse(Oo.decode(f))}catch{throw Error("The project settings are damaged.")}Ti(n)}else i=f.buffer;s.push({name:c,start:h,header:d.subarray(4,30)}),t+=p}let r=t;for(let{name:c,start:l,header:h}of s){let d=await e(t,46+c.length),u=new DataView(d.buffer);xe(u.getUint32(0,!0)===33639248&&h.every((p,f)=>d[6+f]===p)&&!u.getUint32(32,!0)&&!u.getUint16(36,!0)&&!u.getUint32(38,!0)&&u.getUint32(42,!0)===l&&Oo.decode(d.subarray(46))===c),t+=d.length}let o=new DataView((await e(t,22)).buffer);return xe(o.getUint32(0,!0)===101010256&&!o.getUint32(4,!0)&&o.getUint16(8,!0)===2&&o.getUint16(10,!0)===2&&o.getUint32(12,!0)===t-r&&o.getUint32(16,!0)===r&&!o.getUint16(20,!0)&&t+22===a.size),{source:i,project:n}}function Fl(a,e){Ti(e);let{setup:t,clips:n,view:i}=e;xe(a.id===t.id&&a.n===t.vertices&&n.length===a.clips.length&&n.every((c,l)=>c.name===a.clips[l].name&&c.duration===a.clips[l].duration),"The character and animation list do not match the saved project.");let[s,r]=i.part.split(":");xe(kl(+r,s==="mesh"?a.parts.length:a.bones.length)),a.projectIds=n.map(c=>c.id);let o=new Ai(a);return o.load(t),a.changeMotion(t.motion),a.poseAt(i.time),a.e.ch_reset(),o}var Fe=a=>document.getElementById(a);function Bl(a,e){let t=document.createElement("a");t.href=URL.createObjectURL(a),t.download=e,t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),6e4)}function Ol(a){let e=Fe("saveProject"),t=Fe("projectFile"),n=!1,i;function s(){let d=a.view;return Nl(a.rig,{enabled:Fe("enableRig").checked,rate:Fe("rigRate").value,tool:a.tool,mode:d.mode,time:a.playback.time,quality:d.quality,tuning:a.tuning,grid:Fe("floorGrid").getAttribute("aria-pressed")==="true",part:Fe("rigPart").value,solo:Fe("soloPart").checked,bones:d.bones,yaw:d.yaw,pitch:d.pitch,zoom:d.zoom,camera:[...d.camera],...a.comparison.snapshot()},a.projectBake.read())}function r(){return!a.rig.licensed||window.confirm("This project includes the licensed character and animation in "+a.rig.fileName+`. Keep the project private. Use Save setup to share settings without the model.

Continue with the full project?`)}let o;function c(){let d=s();return o??(o=new Blob([a.rig.source],{type:"model/gltf-binary"})),Ul(o,d)}async function l(){let d=a.rig;if(!d||n||a.busy||a.baking||!r())return;let u=i;n=e.disabled=!0,e.setAttribute("aria-busy","true");try{a.presets.finishBlend(),a.view.finish(),a.notify("Preparing "+u+"\u2026");let p=await c();Bl(p,u),a.rig===d&&a.notify("Download requested for "+u+". Check your downloads.")}catch(p){a.notify("Could not save the project. "+p.message)}finally{n=e.disabled=!1,e.removeAttribute("aria-busy")}}e.onclick=l,Fe("pickProject").onclick=()=>t.click(),Fe("refreshGlb").onclick=()=>Fe("animationFile").click(),Fe("animationFile").onchange=d=>{let u=d.target.files[0];d.target.value="",u&&a.load(u,null,!0)},t.onchange=d=>{let u=d.target.files[0];d.target.value="",u&&a.load(u)};let h=dc(a,{archive:c,consent:r,download:Bl,saveFile:l});return{snapshot:s,save:l,recovery:h,edited:()=>h.edited(),activate(d,u,p){if(o=null,h.pause(),d.regions.projectChanged=()=>h.edited(),i=Ll(p||d.fileName),a.projectBake.restore(u?.bake),!u)return;let f=u.view,m=a.view;a.showSetup(u.setup),Fe("rigPart").value=f.part,Fe("soloPart").checked=f.solo,a.solo(),a.selectTool(f.tool),a.regionTab(f.tuning),Fe("floorGrid").setAttribute("aria-pressed",String(f.grid)),m.grid=!m.blender||f.grid,a.display(f.mode),a.setPlaying(!1),m.quality=Fe("rigQuality").value=f.quality,m.bones=f.bones,Fe("boneOverlay").setAttribute("aria-pressed",String(f.bones)),m.yaw=f.yaw,m.pitch=f.pitch,m.zoom=f.zoom,m.camera=[...f.camera],a.time=f.time,a.playback.resume(),a.comparison.restore(f),m.dirty=!0}}}function Go(a,e){if(!a)throw Error(e)}function zl(a,e){let t=Array(e).fill(1/0),n=Array(e).fill(-1/0);for(let i=0;i<a.length;i++){let s=a[i],r=i%e;if(!Number.isFinite(s))throw Error("A non-finite value was found in the animation.");s<t[r]&&(t[r]=s),s>n[r]&&(n[r]=s)}return{min:t,max:n}}var Xt=class{constructor(e){let t=new DataView(e),n=t.getUint32(12,!0);this.doc=JSON.parse(new TextDecoder().decode(new Uint8Array(e,20,n)));let i=this.doc;Go(i.buffers?.length===1&&!i.buffers[0].uri&&n+28<=e.byteLength&&t.getUint32(24+n,!0)===5130562,"Baking needs a self-contained GLB with one embedded binary buffer. Export it without compression.");let s=t.getUint32(20+n,!0);Go(s>=i.buffers[0].byteLength&&s+n+28===e.byteLength&&!(s%4),"The GLB has an invalid or unsupported binary chunk."),this.chunks=[new Uint8Array(e,28+n,s)],this.size=s,i.bufferViews??(i.bufferViews=[]),i.animations??(i.animations=[]),this.empty=new Map}view(e){let t=this.doc,n={buffer:0,byteOffset:this.size,byteLength:e.byteLength};this.chunks.push(e),this.size+=e.byteLength;let i=(4-this.size%4)%4;return i&&(this.chunks.push(new Uint8Array(i)),this.size+=i),Go(this.size<=384*1024*1024,"This bake exceeds the export memory budget. Reduce the sample rate or region size."),t.bufferViews.push(n)-1}floats(e,t=1){let n=["","SCALAR","VEC2","VEC3","VEC4"][t],i=zl(e,t);return this.doc.accessors.push({bufferView:this.view(e),componentType:5126,count:e.length/t,type:n,...i})-1}vectorWriter(e,t){let n=e.length<t,i=n&&e.length?{bufferView:this.view(e),componentType:e.BYTES_PER_ELEMENT===2?5123:5125}:null;return s=>{if(!e.length&&this.empty.has(t))return this.empty.get(t);let{min:r,max:o}=zl(s,3),c={componentType:5126,count:t,type:"VEC3",min:r,max:o};if(!n)c.bufferView=this.view(s);else{for(let h=0;h<3;h++)r[h]=Math.min(r[h],0),o[h]=Math.max(o[h],0);i&&(c.sparse={count:e.length,indices:i,values:{bufferView:this.view(s)}})}let l=this.doc.accessors.push(c)-1;return e.length||this.empty.set(t,l),l}}finish(){this.doc.buffers[0].byteLength=this.size;let e=new TextEncoder().encode(JSON.stringify(this.doc)),t=new Uint8Array((4-e.length%4)%4).fill(32),n=e.length+t.length,i=new Uint32Array([1179937895,2,28+n+this.size,n,1313821514]),s=new Uint32Array([this.size,5130562]);return new Blob([i,e,t,s,...this.chunks],{type:"model/gltf-binary"})}};function Gl(a,e,t,n){t.fill(0);for(let i=0;i<e.length;i+=3){let s=e[i],r=e[i+1],o=e[i+2],c=a[r]-a[s],l=a[r+1]-a[s+1],h=a[r+2]-a[s+2],d=a[o]-a[s],u=a[o+1]-a[s+1],p=a[o+2]-a[s+2],f=l*p-h*u,m=h*d-c*p,b=c*u-l*d;for(let g=i;g<i+3;g++){let y=e[g];t[y]+=f,t[y+1]+=m,t[y+2]+=b}}for(let i=0;i<t.length;i+=3){let s=Math.sqrt(t[i]*t[i]+t[i+1]*t[i+1]+t[i+2]*t[i+2]);n&&(n[i/3]=s>1e-18?1/s:0),s>0&&(t[i]/=s,t[i+1]/=s,t[i+2]/=s)}}function Fp(a,e,t,n,i,s){n.fill(0);for(let r=0;r<e.length;r+=3){let o=e[r],c=e[r+1],l=e[r+2],h=a[c]-a[o],d=a[c+1]-a[o+1],u=a[c+2]-a[o+2],p=a[l]-a[o],f=a[l+1]-a[o+1],m=a[l+2]-a[o+2],b=t[c]-t[o],g=t[c+1]-t[o+1],y=t[c+2]-t[o+2],v=t[l]-t[o],x=t[l+1]-t[o+1],_=t[l+2]-t[o+2],M=g*m-y*f+d*_-u*x,w=y*p-b*m+u*v-h*_,A=b*f-g*p+h*x-d*v;for(let S=r;S<r+3;S++){let E=e[S];n[E]+=M,n[E+1]+=w,n[E+2]+=A}}for(let r=0;r<n.length;r+=3){let o=n[r]*i[r]+n[r+1]*i[r+1]+n[r+2]*i[r+2];for(let c=r;c<r+3;c++)n[c]=(n[c]-i[c]*o)*s[r/3]}}function Vl(a,e,t,n,i=!1){let{begin:s,v:r,first:o,faces:c,attr:l}=t,h=r>65535?Uint32Array:Uint16Array,d=[],u=new Uint8Array(r);for(let w=0;w<r;w++)e.strength[s+w]>.001&&(u[w]=1,d.push(w));let p=a.vectorWriter(new h(d),r),f=n.targets??(n.targets=[]),m,b,g,y,v,x,_,M;if(l.normal&&d.length){g=new Uint32Array(c*3);for(let w=0;w<g.length;w+=3){let A=3*o+w,S=e.indices[A]-s,E=e.indices[A+1]-s,T=e.indices[A+2]-s;g[w]=3*S,g[w+1]=3*E,g[w+2]=3*T,(u[S]===1||u[E]===1||u[T]===1)&&(u[S]||(u[S]=2),u[E]||(u[E]=2),u[T]||(u[T]=2))}x=[];for(let w=0;w<r;w++)u[w]&&x.push(w);_=a.vectorWriter(new h(x),r),m=new Float32Array(3*r);for(let w=0;w<r;w++)m[w*3]=l.position.getX(w),m[w*3+1]=l.position.getY(w),m[w*3+2]=l.position.getZ(w);b=m.slice(),y=new Float32Array(3*r),v=new Float32Array(3*r),i&&(M=new Float32Array(r),m.fill(0)),Gl(b,g,y,M)}return w=>{let A=new Float32Array(d.length*3);for(let E=0;E<d.length;E++){let T=d[E]*3,I=3*s+T;for(let P=0;P<3;P++)A[E*3+P]=w[I+P],m&&(m[T+P]=i?w[I+P]:b[T+P]+w[I+P])}let S={POSITION:p(A)};if(m){i?Fp(b,g,m,v,y,M):Gl(m,g,v);let E=new Float32Array(x.length*3);for(let T=0;T<x.length;T++){let I=x[T],P=3*I;if(i){E[T*3]=v[P],E[T*3+1]=v[P+1],E[T*3+2]=v[P+2];continue}let L=l.normal.getX(I),D=l.normal.getY(I),z=l.normal.getZ(I),G=L+(v[P]-y[P]),j=D+(v[P+1]-y[P+1]),N=z+(v[P+2]-y[P+2]),O=1/(Math.sqrt(G*G+j*j+N*N)||1);E[T*3]=G*O-L,E[T*3+1]=j*O-D,E[T*3+2]=N*O-z}S.NORMAL=_(E)}f.push(S)}}function ys(a,e){if(a===e)return!0;if(!a||!e||typeof a!="object"||typeof e!="object"||Array.isArray(a)!==Array.isArray(e))return!1;if(a instanceof Uint8Array||e instanceof Uint8Array){if(!(a instanceof Uint8Array&&e instanceof Uint8Array)||a.length!==e.length)return!1;for(let n=0;n<a.length;++n)if(a[n]!==e[n])return!1;return!0}let t=Object.keys(a);return t.length===Object.keys(e).length&&t.every(n=>Object.prototype.hasOwnProperty.call(e,n)&&ys(a[n],e[n]))}function Hl(a){let e=new Xt(a),{animations:t,accessors:n,buffers:i,bufferViews:s,...r}=e.doc,o=()=>{throw Error("Cannot verify this GLB layout. Use the original project or open the file separately.")};r.extensionsUsed?.some(h=>!/^KHR_(materials_|texture_transform$|mesh_quantization$|lights_punctual$)/.test(h))&&o();function c(h){let d=s[h];(!d||d.buffer!==0||d.extensions)&&o();let{byteOffset:u=0,byteLength:p,...f}=d;return(![u,p].every(Number.isSafeInteger)||u<0||p<=0||u+p>e.chunks[0].length)&&o(),[f,e.chunks[0].subarray(u,u+p)]}function l(h){let d=n[h];(!d||d.extensions)&&o();let{bufferView:u,sparse:p,...f}=d,m=b=>({...b,bufferView:c(b.bufferView)});return[f,u===void 0?null:c(u),p&&[p.count,m(p.indices),m(p.values)]]}for(let h of r.meshes)for(let d of h.primitives){d.extensions&&o(),d.indices!==void 0&&(d.indices=l(d.indices));for(let u of[d.attributes,...d.targets||[]])for(let p of Object.keys(u))u[p]=l(u[p])}for(let h of r.skins||[])h.inverseBindMatrices!==void 0&&(h.inverseBindMatrices=l(h.inverseBindMatrices));for(let h of r.images||[])h.bufferView!==void 0&&(h.bufferView=c(h.bufferView));for(let h of t)for(let d of h.samplers)d.input=l(d.input),d.output=l(d.output);return{doc:r,animations:t}}function Wl(a,e,t){if(ys(new Uint8Array(a.source),new Uint8Array(e.source)))return{same:!0};let i=Hl(a.source),s=Hl(e.source);if(a.n!==e.n||!ys(i.doc,s.doc)||!ys(a.parts.map(y=>[y.nodeIndex,y.primitiveIndex,y.v]),e.parts.map(y=>[y.nodeIndex,y.primitiveIndex,y.v])))throw Error("The mesh, vertex order, skin, rig or other model data changed. Only animation updates can reuse this paint.");if(i.animations.length!==a.clips.length||s.animations.length!==e.clips.length)throw Error("Cannot verify animation order.");let r=new Set,o=new Map([["sway","sway"]]),c=[],l=[],h=i.animations.map((y,v)=>{let x=s.animations.flatMap((A,S)=>A.name===y.name?[S]:[]),_=y.name&&x.length===1&&i.animations.filter(A=>A.name===y.name).length===1,M=_?x[0]:v,w=ys(y,s.animations[M]);if(r.has(M)||!w&&!_)throw Error("An existing clip is missing, renamed or ambiguous. Preserve all clip names or open this GLB separately.");return w||c.push(y.name),r.add(M),o.set(t.clips[v].id,"source:"+e.id+":"+M),M}),d=e.clips.map(({name:y,duration:v},x)=>(r.has(x)||l.push(y||"Clip "+(x+1)),{name:y,duration:v,index:x,id:"source:"+e.id+":"+x})),u=y=>y.startsWith("clip-")?"clip-"+h[+y.slice(5)]:y,p={...t.setup,id:e.id,file:e.fileName,motion:u(t.setup.motion)};for(let y of["blendTracks","bakeRecords"])p[y]&&(p[y]=p[y].map(v=>({...v,id:o.get(v.id)})));let{single:f,batch:m}=t.bake,b=m.rows.length?d.map(()=>({checked:!0,mode:"",loop:!0})):[];m.rows.forEach((y,v)=>{b[h[v]]={...y}});let g={batchTab:t.bake.batchTab,batch:{...m,rows:b},single:f&&{...f,motion:u(f.motion)}};return{same:!1,changed:c,added:l,project:Ti({...t,clips:d,setup:p,bake:g})}}function jl(a,e){let{changed:t,added:n,project:i}=a,s=r=>r.slice(0,4).map(o=>o.slice(0,60)).join(", ")+(r.length>4?" \u2026":"");return window.confirm(["Update animations from "+i.setup.file+"?","Mesh, vertex order and rig match. Keep all "+i.setup.regions.length+" regions and their blend keys.",n.length&&"New clips ("+n.length+") \xB7 "+s(n),t.length&&"Revised clips ("+t.length+") \xB7 "+s(t),t.length&&"Keys stay at their saved times. Review the keys if clip lengths changed.","This clears in-memory bakes. Save a new project to keep the update.",e&&"The updated character will be separate from Blender. Bakes will download as GLBs."].filter(Boolean).join(`

`))}var un=a=>Number.isFinite(a)&&a>=0?Math.round(a*10)/10:0;function Bp(a){let{rig:e,view:t,timing:n,lastError:i}=a;return["SoftLab "+Ur.version,(t.gpu?"WebGL 2":"Software")+" \xB7 "+(a.comparison.active?2:1)+" viewport(s)",un(e.n)+" vertices \xB7 "+un(e.f)+" triangles",un(a.regions.items.length)+" regions \xB7 "+un(a.regions.simulated)+" active vertices",n?un(n.fps)+" fps \xB7 "+un(n.panes)+" viewport(s) at last measurement":"Play for one second to measure timing",n?"CPU per frame \xB7 "+un(n.sim)+" ms simulation \xB7 "+un(n.draw)+" ms drawing and submission":"","Last error \xB7 "+(["LOAD","PREVIEW","BAKE","SEND","SETUP","GRAPHICS"].includes(i)?i:"none")].filter(Boolean).join(`
`)}function Xl(a){let e=s=>document.getElementById(s),t=e("support"),n=e("supportText"),i=e("copyResult");t.ontoggle=()=>{i.textContent="",t.open&&a.rig&&(n.value=Bp(a))},e("rigHelp").addEventListener("close",()=>{t.open=!1}),e("copyReport").onclick=async()=>{try{await navigator.clipboard.writeText(n.value),i.textContent="Copied"}catch{n.focus(),n.select(),i.textContent="Selected \xB7 Press Ctrl+C or \u2318C"}}}var xs="softlab-physics-presets-v1",ql="softlab.physics-presets.v1",Kl=256,Yl=512*1024,Ri={name:"SoftLab default",settings:dn(On)};function rt(a,e,t,n,i,s){return{name:a,settings:{rigStiffness:e,rigDamping:t,rigCohesion:n,rigGravity:i,rigTravel:s}}}var Gn=[rt("Cheeks",68,52,76,.05,.5),rt("Shoulders",74,59,82,.1,1),rt("Upper arms",39,34,58,.3,2.5),rt("Pectorals",57,45,74,.2,2),rt("Chest \xB7 gentle",37,36,67,.35,3),rt("Chest \xB7 soft",19,23,54,.55,5.5),rt("Abdomen",21,30,46,.5,4.5),rt("Waist",36,38,61,.3,3),rt("Glutes",30,27,68,.4,4),rt("Thighs",43,32,64,.3,3),rt("Calves",62,44,75,.15,1.5)];function zn(a,...e){return{...rt("Promo \xB7 "+a,...e),body:a}}var fn=[zn("Upper arms",14,15,51,.2,3.5),zn("Pectorals",19,17,62,.2,2.5),zn("Chest \xB7 soft",12,13,62,.25,2.5),zn("Abdomen",16,17,51,.25,3),zn("Glutes",14,16,54,.3,3),zn("Thighs",12,14,47,.3,4),zn("Calves",22,21,55,.15,2.5)],Jl=[Ri,...Gn],Ql=[...Jl,...fn],Fr=a=>Gn.includes(a)?a.name:a.body,Ye=(a,e)=>Se.every(t=>a[t]===e[t]),Et=(a,e)=>a.find(t=>t.name.toLowerCase()===e.toLowerCase());function Vo(a){let e=typeof a=="string"?a.trim():"";if(!e||e.length>48||/[\x00-\x1f\x7f\ud800-\udfff]/u.test(e))throw Error("Enter a preset name with 1 to 48 characters.");if(Et(Jl,e)||e.toLowerCase()==="custom settings")throw Error("That name belongs to SoftLab. Choose another name.");return e}function Dr(a){if(!Array.isArray(a))throw Error("Expected a list of physics presets.");if(a.length>Kl)throw Error("My presets can hold up to "+Kl+" entries.");let e=new Set;return a.map(t=>{let n=Vo(t?.name);if(e.has(n.toLowerCase()))throw Error("Two presets have the same name.");e.add(n.toLowerCase());let i=dn(t.settings);if(Object.keys(t).length!==2||Object.keys(t.settings).length!==Se.length)throw Error("Presets can only contain a name and the five physics settings.");return{name:n,settings:i}})}var Ho=a=>({format:xs,presets:Dr(a)});function Zl(a,e){if(e?.format!==xs||Object.keys(e).length!==2)throw Error("Choose a SoftLab preset export. Use Load setup for character weights.");let t=[...a],n=0;for(let i of Dr(e.presets)){let s=i.name,r=Et(t,s),o=2;for(;r&&!Ye(r.settings,i.settings);){let c=" ("+o+++")",l=s.slice(0,48-c.length).replace(/[\ud800-\udbff]$/,"").trimEnd();i.name=l+c,r=Et(t,i.name)}r||(i.name!==s&&++n,t.push(i))}return{items:Dr(t),added:t.length-a.length,renamed:n}}var vs=class{constructor({storage:e=null,link:t=null}={}){this.storage=e,this.link=t,this.items=[],this.revision=0}get temporary(){return!this.storage&&!this.link}readBrowser(){let e=this.storage.getItem(ql);if(e===null)return{format:xs,revision:0,presets:[]};try{return JSON.parse(e)}catch{throw Error("Cannot read the saved preset library. Existing data is protected.")}}async load(){if(this.temporary)return;let e=this.link?await this.link.presets():this.readBrowser();if(e?.format!==xs||!Number.isSafeInteger(e.revision)||e.revision<0)throw Error("Cannot read this preset library. Existing data is protected.");this.items=Dr(e.presets),this.revision=e.revision}async commit(e){let t={...Ho(e),revision:this.revision+1};if(this.link){if((await this.link.savePresets(t)).revision!==t.revision)throw Error("Could not confirm the preset save.")}else if(this.storage){let n=this.readBrowser();if(n?.format!==xs||n.revision!==this.revision)throw Error("Presets changed in another tab. Check My presets and try again.");try{this.storage.setItem(ql,JSON.stringify(t))}catch{throw Error("Browser storage is unavailable. Export your library before changing browsers.")}}this.items=t.presets,this.revision=t.revision}};var mn=new Map([["Cheeks","cheek"],["Shoulders","shoulder"],["Upper arms","arm"],["Pectorals","pec"],["Chest \xB7 gentle","chest"],["Chest \xB7 soft","chest"],["Abdomen","abdomen"],["Waist","waist"],["Glutes","glute"],["Thighs","thigh"],["Calves","calf"]]),Xo=(a,e)=>String(a.userData?.name||a.name||"Bone "+(e+1)),Op=[["cheek",/^(?:cheek(?:bone|puff|lower|upper|inner|outer)?|(?:lower|upper)cheek)s?$/],["deltoid",/^deltoids?$/],["arm",/^(?:(?:upper|up)?arm|shldr|humerus|biceps?|triceps?)$/],["shoulder",/^(?:shoulder|clavicle|collar(?:bone)?|clav)$/],["pec",/^(?:pectoral(?:is)?|pec)s?$/],["breast",/^(?:breast|bust|boob|mune|oppai)s?$/],["abdomen",/^(?:abdominals?|abs|belly|stomach|tummy|abdomen)$/],["waist",/^(?:waist|flanks?|lovehandles?)$/],["glute",/^(?:glut(?:e|eus|eusmaximus)|butt(?:ock)?|buttcheek|rearcheek)s?$/],["thigh",/^(?:thigh|upleg|upperleg|femur|quadriceps?)$/],["calf",/^(?:shin|calf|lowerleg|leg|knee|tibia)$/],["hip",/^(?:hips?|pelvis)$/],["spine",/^(?:spine|spn|ribs?|ribcage|torso|lowerback|upperbody|abdomenlower|abdomenupper)$/],["thorax",/^(?:chest(?:lower|upper)?|upperchest|thorax)$/],["neck",/^neck$/],["head",/^head$/],["eye",/^eye$/]];function zp(a){let e=a.toLowerCase().split(/[:|/]/).pop().replace(/^(?:mixamorig\d*|bip(?:ed)?\d*|j[ _.-]*bip|cc[ _.-]*base|def|org|mch|valvebiped[_.-]*bip\d*|b|jnt|bone|j)[ _.-]+/,"").replace(/^mixamorig\d*/,"").replace(/(?:[._ -](?:jnt|bone|def))$/,"").replace(/[._ -]?\d+$/,""),t=0,n=e.match(/^(left|right|[lr](?=[._ -]))|(?:[._ -]([lr])|(left|right))$/);n&&(t=(n[1]||n[2]||n[3])[0]==="l"?1:-1,e=e.replace(n[0],"")),e=e.replace(/[._ -]/g,"").replace(/\d+/g,"");let i=e.replace(/(?:twist|roll|bend|deform|jiggle|soft|physics|spring|helper|joint)+$/,""),s=[[i,t]],r=o=>o==="l"?1:-1;!t&&/^[lr]/.test(i)&&s.push([i.slice(1),r(i[0])]),!t&&/[lr]$/.test(i)&&s.push([i.slice(0,-1),r(i.at(-1))]);for(let[o,c]of s){let l=Op.find(([,d])=>d.test(o));if(!l)continue;let h=l[0];return o==="chest"&&c&&(h="breast"),o==="leg"&&!c&&(h=""),{role:h,side:c,helper:e!==i}}return{role:"",side:t}}var Wo=new WeakMap;function $l(a,e){if(Wo.has(a))return Wo.get(a);let t=new Set;for(let i=4*a.begin,s=i+4*a.v;i<s;i++)e.weights[i]>0&&t.add(e.joints[i]-a.slot);let n=a.localBones.map((i,s)=>{let r=Xo(e.bones[i],i);return{name:r,index:i,...zp(r),used:t.has(s)}});return Wo.set(a,n),n}var jo=(a,e)=>a&&e&&a.clone().lerp(e,.5),qt=(a,e,t)=>{let n=Math.max(0,Math.min(1,(t-a)/(e-a)));return n*n*(3-2*n)},pn=(a,e,t,n,i)=>qt(a,e,i)*qt(n,t,i);function Gp(a,e){let t=(v,x=0)=>{let _=e.findIndex(M=>M.role===v&&M.side===x&&!M.helper);return _<0?null:new C().setFromMatrixPosition(a.boneInverses[_].clone().invert())},n=[t("thigh",1),t("thigh",-1)],i=[t("arm",1),t("arm",-1)],s=jo(...n)||t("hip");if(!s)return;let r=jo(...i),o=t("head"),c=jo(t("eye",1),t("eye",-1)),l=t("neck")||r?.clone().lerp(s,-.1)||o?.clone().lerp(s,.18);if(!l)return;let h=l.clone().sub(s),d=h.length();if(!(d>1e-8))return;h.normalize();let[u,p]=r?i:n;if(!u||!p)return;let f=u.clone().sub(p),m=new C().crossVectors(f,h);if(m.length()<.07*d)return;m.normalize();let b=new C().crossVectors(h,m),g=1/d,y=v=>v.clone().sub(s).dot(h)*g;return{origin:s,up:h,front:m,lateral:b,scale:g,head:o,eyeY:c&&y(c),armY:r&&y(r),armX:r&&f.dot(b)*g*.5}}var Vp={chest:["thorax","spine"],pec:["thorax","spine"],waist:["spine","hip","abdomen"],abdomen:["waist","hip","spine","thorax"],glute:["hip","thigh","spine","waist"],cheek:["head"],shoulder:["arm","thorax","spine"]},Hp={chest:["breast","pec"],pec:["pec","breast"],shoulder:["deltoid","shoulder"]};function Wp(a,e,t){t.sub(e.origin).multiplyScalar(e.scale);let n=Math.abs(t.dot(e.lateral)),i=t.dot(e.up),s=t.dot(e.front);switch(a){case"chest":case"pec":{let r=a==="pec";return pn(r?.52:.46,.62,.74,r?.94:.87,i)*pn(.004,.063,.21,.32,n)*qt(.035,r?.145:.185,s)}case"abdomen":return pn(.015,.19,.38,.59,i)*qt(.255,.125,n)*qt(.03,.18,s);case"waist":return pn(.07,.21,.35,.49,i)*qt(.36,.235,n);case"glute":return pn(-.23,-.11,.035,.2,i)*pn(.005,.075,.21,.36,n)*qt(-.01,-.145,s);case"shoulder":return!e.armY||!e.armX?0:qt(.22,.075,Math.hypot(n-e.armX,i-e.armY,s));case"cheek":return!e.head||!e.eyeY?0:pn(.036,.069,.104,.145,n)*pn(.012,.045,.075,.127,e.eyeY-i)*qt(.045,.13,s);default:return 0}}function jp(a,e,t){let n=a.parts.filter((r,o)=>r.skin&&(a.soloIndex<0||a.soloIndex===o));if(a.soloIndex>=0||t==="all")return n;if(t.startsWith("mesh:"))return n.filter(r=>r===a.parts[Number(t.slice(5))]);let i=n.filter(r=>!/hair|lashes|eyebrow|brows|teeth|tongue|eyeball|(?:^|[_. -])eyes?(?:$|[_. 0-9-])|beard|wig\b|helmet|visor|weapon|sword|antenna/i.test(r.name)),s=i.filter(r=>/body|skin|figure|genesis|base.?mesh|facemesh/i.test(r.label)||e==="cheek"&&/face|head/i.test(r.name));return s.length?s:i}function _s(a,e,t="body"){let n=jp(a,e,t),i=e.startsWith("bone:")?Number(e.slice(5)):null,s=new Set;for(let f of n)for(let m of $l(f,a))m.used&&s.add(m.role);let r=(Hp[e]||[e]).find(f=>s.has(f)),o=i===null&&!r,c=o?Vp[e]:[r];if(!n.length||o&&!c)return null;let l=new Float32Array(a.n),h=new Set,d=new Set,u=new C,p=0;for(let f of n){let m=$l(f,a),b=m.map(_=>_.used&&(i!==null?_.index===i:c.includes(_.role)));if(!b.some(Boolean))continue;let g=o&&Gp(f.skin,m);if(o&&!g)continue;let y=o&&(f.neutral||a.input.subarray(3*f.begin,3*(f.begin+f.v))),v=_=>u.fromArray(y,_*3).applyMatrix4(f.mesh.bindMatrix),x=_=>{let M=0;for(let w=_*4;w<_*4+4;w++)b[a.joints[w]-f.slot]&&(M+=a.weights[w]);return Math.min(1,M)};if(o&&e==="cheek"&&g.head&&!g.eyeY){let _=-1/0;for(let M=0;M<f.v;++M)x(M+f.begin)>.5&&(_=Math.max(_,v(M).sub(g.origin).dot(g.up)*g.scale));if(_<1.23||_>1.95)continue;g.eyeY=_-.205}for(let _=0;_<f.v;_++){let M=f.begin+_,w=x(M);if(w&&(o&&(w*=Wp(e,g,v(_))),w>0&&(l[M]=w,!(w<=.001)))){p++,d.add(f.label);for(let A=M*4;A<M*4+4;A++){let S=a.joints[A]-f.slot;b[S]&&a.weights[A]>0&&h.add(m[S].name)}}}}return p?{values:l,count:p,estimated:o,bones:[...h],meshes:[...d]}:null}var Ci=fn.map(a=>({id:mn.get(a.body),regular:Gn.find(e=>e.name===a.body),exaggerated:a}));function qo(a,e){if(!Number.isInteger(e)||e<0||e>100)throw Error("Invalid preset blend.");return eh(a,e)}function eh(a,e){let t=a.regular.settings,n=a.exaggerated.settings,i={};for(let s of Se)i[s]=(Math.round(t[s]*100)*(100-e)+Math.round(n[s]*100)*e)/1e4;return i}function Ms(a,e){if(!a)return null;let t=a.regular.settings.rigStiffness,n=a.exaggerated.settings.rigStiffness,i=Math.round((e.rigStiffness-t)*100/(n-t));return i>=0&&i<=100&&Ye(e,qo(a,i))?i||0:null}function Ie(a){let e=a.switchAs??a.promoTarget;if(e)return Ci.find(i=>i.id===e);let t=Ci.find(i=>Ms(i,a.parameters)!==null);if(t||Gn.some(i=>Ye(a.parameters,i.settings)))return t;let n=a.name.toLowerCase();return Ci.find(i=>i.regular.name.toLowerCase()===n||i.exaggerated.name.toLowerCase()===n)}function ws(a){let e=[],t=[];for(let s of a){let r=Ie(s);r?e.push({layer:s,pair:r}):t.push(s)}let n=e.length?Ms(e[0].pair,e[0].layer.parameters):null;return n!==null&&e.some(({layer:s,pair:r})=>Ms(r,s.parameters)!==n)&&(n=null),{linked:e,skipped:t,mode:n===0?"regular":n===100?"exaggerated":null,percent:n}}function nt(a,e){if((a.animated?.percent??null)!==e){if(e===null)a.animated=null;else{let t=new Map;a.animated={percent:e,settings(n){let i=Ie(n);return i?(t.has(i)||t.set(i,eh(i,e)),t.get(i)):n.parameters}}}a.retune()}}var As=(a,e)=>Math.max(0,Math.min(Math.round(a),e.ticks)),Ii=(a,e)=>{let t=a%e.duration;return t>=e.duration*(1-2e-10)?e.ticks:As(t*120,e)},yt=(a,e)=>a===e.ticks?e.duration*(1-1e-10):a/120,Ss=9,Xp=1024**2,Ko=new WeakMap,qp=0;function Kp(a){return Ko.has(a)||Ko.set(a,++qp),Ko.get(a)}function Yp(a){return JSON.stringify(a.items.filter(e=>e.enabled&&e.count).map(e=>[Kp(e),e.paintRevision,e.count,Ie(e)?.id,...Se.map(t=>e.parameters[t])]))}var Br=class{constructor(e,t=64){this.rig=e;let n=e.e;this.capacity=n.ch_cache_capacity(),this.page=new Float32Array(n.memory.buffer,n.ch_cache_buffer(),Ss*this.capacity),this.grid=new Map,this.nearby=new Map,this.setLimit(t),this.refresh()}setLimit(e){if(!Number.isFinite(e)||e<0||e>256)throw Error("Invalid physics cache limit.");this.limit=Math.floor(e*Xp),this.clear()}get bytes(){return(this.grid.size+this.nearby.size)*this.frameBytes}clear(){this.grid.clear(),this.nearby.clear(),this.cursor=-1,this.through=0,this.count=this.rig.e.ch_cache_count(),this.frameBytes=Ss*4*this.count;let e=this.spec?.ticks||0,t=this.frameBytes?Math.min(8192,Math.floor(this.limit/this.frameBytes)):0,n=t>=e?e:Math.max(1,Math.ceil(t*.7));this.stride=t?Math.ceil((e+1)/(n+1)):1/0,this.localSlots=t?Math.min(256,t-Math.floor(e/this.stride)):0,this.lowMemory=!1}detach(){this.cursor=-1}refresh(){let e=this.rig,t=e.regions,n=this.motion!==e.motion||this.layers!==t;if(!n&&this.revision===t.editRevision&&this.link===e.blenderLink&&this.projectIds===e.projectIds)return!1;let i=je(e),s=Yp(t),r=Rt(e),o=n||s!==this.key||r!==this.curve||i?.id!==this.spec?.id;return this.motion=e.motion,this.layers=t,this.link=e.blenderLink,this.projectIds=e.projectIds,this.key=s,this.curve=r,this.revision=t.editRevision,this.spec=i,o&&this.clear(),o}transfer(e,t){let n=this.rig.e;for(let i=0;i<this.count;i+=this.capacity){let s=Math.min(this.count-i,this.capacity),r=i*Ss,o=s*Ss;if(t&&this.page.set(e.subarray(r,r+o)),n.ch_cache_page(i,+t)!==s)throw Error("The painted area changed during playback.");t||e.set(this.page.subarray(0,o),r)}}remember(e,t){if(this.through=Math.max(this.through,e),!this.count||!Number.isFinite(this.stride))return;let n=e%this.stride===0;if(!n&&(t-e>=this.localSlots||!this.localSlots))return;let i=n?this.grid:this.nearby;if(i.has(e))return;let s;if(!n&&i.size>=this.localSlots){let r=i.keys().next().value;s=i.get(r),i.delete(r)}try{s??(s=new Float32Array(this.count*Ss))}catch(r){if(!(r instanceof RangeError))throw r;this.grid.clear(),this.nearby.clear(),this.stride=1/0,this.lowMemory=!0;return}this.transfer(s,!1),i.set(e,s)}anchor(e){let t=this.cursor<=e?this.cursor:-1;if(t===e)return t;if(Number.isFinite(this.stride)){let n=Math.floor(Math.min(this.through,e)/this.stride)*this.stride;if(n>t&&this.grid.has(n)&&(t=n),this.nearby.has(e))return e;if(e>t+1)for(let i of this.nearby.keys())i>t&&i<=e&&(t=i)}return Math.max(0,t)}pose(e,t){let n=this.curve?.enabled?lt(this.curve,e):null;nt(this.layers,n),this.rig.poseAt(yt(e,this.spec),t)}move(e,t=1/0){if(this.refresh(),!this.spec||!Number.isFinite(e))throw Error("Choose a motion before scrubbing.");let n=As(e,this.spec),i=this.rig,s=i.e,r=t===1/0?1/0:performance.now()+t;if(!this.count)this.pose(n,!1),s.ch_follow(),this.cursor=n;else{let o=this.anchor(n);for(this.cursor!==o&&(this.pose(o,o<n),o?this.transfer(this.grid.get(o)||this.nearby.get(o),!0):s.ch_reset(),this.cursor=o);this.cursor<n;){let c=this.cursor+1;if(this.pose(c,c<n),s.ch_bake_step(),this.remember(c,n),this.cursor=c,c<n&&r!==1/0&&performance.now()>=r){s.ch_skin();break}}s.ch_cache_show()}return++i.shapeVersion,this.cursor}};var ge=a=>document.getElementById(a);function th(a){let e=ge("keyTime"),t=ge("keySeconds"),n=ge("keyGraph"),i=ge("keyMarkers"),s=ge("useKeys"),r=ge("keyMode"),o=ge("addKey"),c,l,h,d,u=()=>je(a.rig),p=()=>Rt(a.rig),f=E=>a.playback.target??Ii(a.time,E),m=E=>d?.tracks===a.regions.blendTracks&&d.id===E.id;function b(E,T){if(E===c&&l===T.ticks)return;c=E,l=T.ticks,h=null,i.replaceChildren(),e.max=l,t.max=T.duration.toFixed(3),ge("keyEnd").textContent="/ "+T.duration.toFixed(2)+" s",n.classList.toggle("muted",!E?.enabled);let I=E?.keys||[],P=I.length?"M0 "+(100-I[0][1]):"",L=0,D=100-(I[0]?.[1]??0);for(let[z,G]of I){let j=z/l*100,N=100-G;if(E.interpolation==="smooth"){let K=(j-L)/3;P+=" C"+(L+K)+" "+D+" "+(j-K)+" "+N+" "+j+" "+N}else E.interpolation==="hold"?P+=" H"+j+" V"+N:P+=" L"+j+" "+N;if(z>l)break;L=j,D=N;let O=document.createElement("button");O.type="button",O.tabIndex=-1,O.dataset.tick=z,O.title=yt(z,T).toFixed(3)+" s \xB7 "+G+"%",O.setAttribute("aria-label",O.title),O.style.left=j+"%",O.style.top=N+"%",O.onclick=()=>_(z),i.append(O)}ge("keyCurve").setAttribute("d",P?P+" H100":"")}function g(E=u(),T=p()){if(!E||ge("blendKeys").hidden)return;let I=f(E),P=yt(I,E).toFixed(3);e.value=I,e.setAttribute("aria-valuetext",P+" seconds"),document.activeElement!==t&&(t.value=P),n.style.setProperty("--play",I*100/E.ticks+"%");let L=T?.keys||[],D=Kn(L,I),z=L[D-1]?.[0]===I,G=z?i.children[D-1]:null;G!==h&&(h?.classList.remove("current"),G?.classList.add("current"),h=G),o.classList.toggle("onKey",z),ge("keyAction").textContent=z?"Update key":"Add key",ge("deleteKey").disabled=!z,ge("prevKey").disabled=!D||D===1&&z,ge("nextKey").disabled=!L[D]||L[D][0]>E.ticks}function y(E,T){let I=u(),P=p(),L=P?.keys.length||0,D=I&&m(I);ge("blendKeys").hidden=!E&&!P&&!D,ge("noKeyMotion").hidden=!!I,ge("keyEditor").hidden=!I,I&&(b(P,I),s.checked=!!P?.enabled,s.disabled=!L,ge("keyCount").textContent=L?"Use "+L+(L===1?" key":" keys"):"Use keys",r.value=P?.interpolation??"linear",ge("keyOptions").hidden=!L,ge("undoKey").disabled=!D,o.disabled=!E||T&&!P?.enabled,ge("keyHelp").textContent=E?o.disabled?"Choose a common blend before adding a key.":P?.enabled?"Moving the slider pauses playback and sets a key.":L?"Keys off. Preview and bake use static settings.":"Add the first key to animate the blend.":"Link a region with Switch as to use these keys.",g(I,P))}function v(){let E=p();nt(a.regions,E?.enabled?lt(E,Ii(a.time,u())):null),a.showPhysics()}function x(){a.view.finish(),a.playing&&a.setPlaying(!1)}function _(E){a.playback.seek(E)}function M(E){x();let T=u(),I=a.regions,P=I.blendTracks,L=p();if(JSON.stringify(L)===JSON.stringify(E))return v();let D=P.filter(z=>z.id!==T.id);E&&D.push(E);try{Qt(D)}catch{return a.notify("Could not store the key. Check the clip name and the number of keys."),v()}d={before:P,tracks:D,id:T.id},I.blendTracks=D,w()}function w(){a.regions.lastBatch=null,v(),a.regions.notifyChange()}function A(E){let T=u();if(!T)return;let I=p()||{id:T.id,interpolation:"linear",keys:[]},P=E??a.regions.animated?.percent??ws(a.regions.items).percent;P!==null&&M(gc(I,f(T),Math.round(P)))}o.onclick=()=>A(),s.onchange=()=>M({...p(),enabled:s.checked}),r.onchange=()=>M({...p(),interpolation:r.value}),ge("clearKeys").onclick=()=>M(void 0),ge("undoKey").onclick=()=>{m(u())&&(x(),a.regions.blendTracks=d.before,d=null,w())},ge("deleteKey").onclick=()=>{let E=p(),T=f(u()),I=E.keys.filter(([P])=>P!==T);M(I.length?{...E,keys:I}:void 0)};for(let[E,T]of[["prevKey",-1],["nextKey",1]])ge(E).onclick=()=>{let I=p().keys,P=f(u()),L=T<0?Kn(I,P-1)-1:Kn(I,P);I[L]&&_(I[L][0])};e.oninput=()=>_(+e.value),t.onfocus=x,t.onchange=()=>{_(t.valueAsNumber*120),t.value=yt(f(u()),u()).toFixed(3)},t.onkeydown=E=>{E.key==="Enter"&&t.blur()};function S(E,T){let I=p();if(!I?.enabled)return!1;let P=u(),L=a.rig,D=Ii(a.time,P);for(let z=1;z<=E;z++)++D>P.ticks&&(D=1),!(z<E&&!T)&&(a.time=yt(D,P),nt(a.regions,lt(I,D)),L.poseAt(a.time,z<E),T?z<E?L.e.ch_bake_step():L.e.ch_advance(1):L.e.ch_follow());return a.presets.reflectTime(),g(P,I),!0}return{render:y,position:g,sync:v,put:A,advance:S}}var fe=a=>document.getElementById(a),Jp=1024**2;function nh(a){let e=fe("motionTimeline"),t=fe("motionScrub"),n=fe("previewTime"),i=fe("cacheMenu"),s=fe("cacheLimit"),r=fe("cacheState"),o=fe("reversePlay"),c,l,h=null,d=1,u="",p=0,f=0,m,b,g=!0,y=()=>Ii(a.time,l),v=N=>yt(N,l).toFixed(3),x=()=>h??y(),_=()=>fe("enableRig").checked&&!!c.count;function M(N=!1){if(!l)return;let O=x();(O!==b||N)&&(b=O,t.value=O,t.setAttribute("aria-valuetext",v(O)+" seconds"),(document.activeElement!==n||N)&&(n.value=v(O)));let K=c.bytes&&_()?c.through/l.ticks:0,ie=g?c.count?u==="test"?"Live test":u==="edit"?"Live edit":h!==null?"Seeking "+Math.floor(100*c.cursor/Math.max(1,h))+"%":c.limit?Number.isFinite(c.stride)?K===1?"Cached":"Cache "+Math.floor(100*K)+"%":"Replay":"Cache off":"No weights":"Physics off";(ie!==m||N)&&(m=ie,r.textContent=ie,e.dataset.mode=h!==null?"seeking":K===1?"ready":"normal"),t.style.setProperty("--cached",K*100+"%"),e.setAttribute("aria-busy",String(h!==null)),o.setAttribute("aria-pressed",String(d<0&&a.playing)),o.title=d<0&&a.playing?"Pause reverse playback":"Play in reverse",(i.open||N)&&(fe("cacheMemory").textContent=(c.bytes/Jp).toFixed(1)+" / "+s.value+" MiB",fe("cacheDetail").textContent=u?"Scrub to see the animation with your current settings.":_()?c.lowMemory?"Memory was low. Try a smaller limit or clear the cache.":Number.isFinite(c.stride)?c.stride>1?"SoftLab replays gaps between saved poses to fit the memory limit.":"Playback and scrubbing fill the cache automatically.":"No stored frames. Scrubbing replays from the start.":"Enable physics on a painted region to cache motion.",fe("rangeReadout").textContent=v(p)+" \u2013 "+v(f)+" s",fe("rangeIn").disabled=O>=f,fe("rangeOut").disabled=O<=p,fe("fullRange").disabled=!p&&f===l.ticks,fe("clearCache").disabled=!c.bytes&&h===null&&!c.lowMemory)}function w(){t.style.setProperty("--in",100*p/l.ticks+"%"),t.style.setProperty("--out",100*f/l.ticks+"%"),e.classList.toggle("subrange",p>0||f<l.ticks),M(!0)}function A(N=!1){let O=l,K=c.motion;c.refresh(),l=c.spec,c.detach(),g=fe("enableRig").checked,u="",h=null,d=1,i.open=!1,e.hidden=!l,fe("rigStage").classList.toggle("hasTimeline",!!l),l&&((N||K!==c.motion||O?.id!==l.id)&&(p=0,f=l.ticks),t.max=l.ticks,n.max=v(l.ticks),fe("previewEnd").textContent="/ "+l.duration.toFixed(2)+" s",w())}function S(){c=new Br(a.rig,+s.value),A(!0)}function E(N,O=!1){let K=a.rig;g=fe("enableRig").checked,N=As(N,l);let ie=N;g?ie=c.move(N,10):(c.detach(),nt(a.regions,c.curve?.enabled?lt(c.curve,N):null),K.poseAt(yt(N,l)),K.e.ch_follow(),++K.shapeVersion),h=ie===N?null:N,a.time=yt(ie,l),a.view.dirty=!0,O?a.showPhysics():(a.regions.animated&&a.presets.reflectTime(),a.timeline.position()),M()}function T(N){if(!(!l||a.baking||!Number.isFinite(N))){if(a.presets.finishBlend(),a.view.finish(),a.setPlaying(!1),c.refresh(),l=c.spec,u="",a.acc=0,h!==null){h=As(N,l),a.timeline.position(),M();return}E(N,!0)}}function I(N){return l?(T(x()+N),!0):!1}function P(){l&&(c.detach(),d=1,h=null,u="test",M())}function L(N){if(!l||u==="test")return!1;let O=f-p,K=y(),ie=K+d*N;if(K<p||K>f)u="",ie=d>0?p:f;else if(u==="edit"){if(ie<f)return!1;u="",ie=p+(ie-f)%O}return d>0&&ie>f?ie=_()&&Number.isFinite(c.stride)&&c.through<f&&K<f?f:p+(ie-f)%O:d<0&&ie<p&&(ie=f-(p-ie)%O),E(Math.min(f,Math.max(p,ie))),!0}function D(){if(!l||a.busy||fe("bakeDialog").open)return!1;let N=a.view.drag?.kind;if(N==="paint"||N==="erase"||N==="smooth")return!1;let O=c.refresh();O&&(l=c.spec);let K=g!==fe("enableRig").checked;return K&&(g=fe("enableRig").checked),(O||K)&&(c.detach(),a.playing&&d>0&&h===null&&!K?u="edit":(u="",h??(h=y())),M()),u==="edit"&&!a.playing&&(u="",h=y()),h===null?((u||!g)&&M(),!1):(E(h),!0)}function z(){l&&(c.refresh(),l=c.spec,c.detach(),u="",h??(h=y()),E(h,!0))}function G(N){N||(d=1),M()}function j(){return h===null?!1:(h=null,a.setPlaying(!1),a.timeline.position(),M(!0),!0)}return t.oninput=()=>T(+t.value),n.onfocus=()=>a.setPlaying(!1),n.onchange=()=>{T(n.valueAsNumber*120),M(!0)},n.onkeydown=N=>{N.key==="Enter"&&n.blur()},fe("stepBack").onclick=()=>I(-1),o.onclick=()=>{if(d<0&&a.playing)return a.setPlaying(!1);a.presets.finishBlend(),a.view.finish(),u&&T(x()),d=-1,a.setPlaying(!0),M()},i.ontoggle=()=>{i.open&&M(!0)},document.addEventListener("pointerdown",N=>{i.open&&!i.contains(N.target)&&(i.open=!1)}),s.onchange=()=>{c.setLimit(+s.value),M(!0)},fe("clearCache").onclick=()=>{a.setPlaying(!1),j(),c.clear(),M(!0)},fe("rangeIn").onclick=()=>{p=x(),w()},fe("rangeOut").onclick=()=>{f=x(),w()},fe("fullRange").onclick=()=>{p=0,f=l.ticks,w()},{attach:S,restart:A,seek:T,step:I,advance:L,interact:P,pump:D,playing:G,resume:z,cancel:j,get target(){return h},get time(){return h!==null?yt(h,l):a.time}}}function zr(a,e){let t=0;for(let n=0;n<a.length;++n)t+=a[n]*e[n];return t}function Es(a,e,t){for(let n=0;n<a.length;++n)a[n]+=t*e[n]}function Or(a){let e=zr(a,a);if(!Number.isFinite(e))throw Error("Non-finite displacements in the bake. Check the rig transforms.");return e}async function Qp(a,e){let t=a.length,n=a.map((s,r)=>{let o=new Float64Array(t);return o[r]=1,o}),i=Math.max(...a.map((s,r)=>s[r]))*1e-13;for(let s=0;s<32;s++){let r=!1;for(let o=0;o<t;++o){for(let c=o+1;c<t;++c){let l=a[o],h=a[c],d=l[c];if(Math.abs(d)<=i)continue;r=!0;let u=(h[c]-l[o])/(2*d),p=(u<0?-1:1)/(Math.abs(u)+Math.hypot(1,u)),f=1/Math.sqrt(1+p*p),m=p*f;l[o]-=p*d,h[c]+=p*d,h[o]=l[c]=0;for(let b=0;b<t;b++){if(b!==o&&b!==c){let v=l[b],x=h[b];a[b][o]=l[b]=f*v-m*x,a[b][c]=h[b]=m*v+f*x}let g=n[o][b],y=n[c][b];n[o][b]=f*g-m*y,n[c][b]=m*g+f*y}}(o&7)===7&&await e()}if(!r)break}return n.map((s,r)=>({axis:s,energy:a[r][r]})).sort((s,r)=>r.energy-s.energy)}var Kt=8,Gr=class{constructor(e,t,n){let i=[];for(let o of t)for(let c=o.begin;c<o.begin+o.v;++c)e.strength[c]>.001&&i.push(c*3);this.ids=new Uint32Array(i),this.count=n.frames,this.limit=n.modes,this.tolerance=n.tolerance,this.ranges=n.ranges?.map(o=>({...o,energy:0,retained:0})),this.rangeIndex=0,this.energy=0;let s=this.ids.length*3,r=Math.min(s,this.count,n.sketch);this.basis=Array.from({length:r},()=>new Float32Array(s)),this.scratch=new Float32Array(s),this.cache=n.cached?new Float32Array(s*this.count):null,this.seed=123456789}gather(e){let t=this.scratch,n=this.ids;for(let i=0,s=0;i<n.length;++i){let r=n[i];t[s++]=e[r],t[s++]=e[r+1],t[s++]=e[r+2]}return t}record(e,t){let n=this.gather(t),i=this.basis,s=i.length,r=Or(n);if(this.energy+=r,this.ranges){for(;e>=this.ranges[this.rangeIndex].end;)this.rangeIndex++;this.ranges[this.rangeIndex].energy+=r}if(this.cache&&this.cache.set(n,e*n.length),this.count===s){i[e].set(n);return}let o=Math.min(4,s);for(let c=0;c<o;c++){let l=this.seed;l^=l<<13,l^=l>>>17,l^=l<<5,this.seed=l;let h=c+o*((l>>>1)%Math.ceil((s-c)/o));Es(i[h],n,l&1?1:-1)}}async orthogonalize(e){let t=[],n=0;for(let i of this.basis){n=Math.max(n,Or(i));for(let r=0;r<2;++r)for(let o of t)Es(i,o,-zr(i,o)),i.length>12e4&&await e();let s=Or(i);if(s>n*1e-12){let r=1/Math.sqrt(s);for(let o=0;o<i.length;++o)i[o]*=r;t.push(i)}await e()}this.basis=t,this.scores=t.map(()=>new Float32Array(this.count))}project(e,t){let n=this.scratch.length,i=this.cache?this.cache.subarray(e*n,(e+1)*n):this.gather(t);for(let s=0;s<this.basis.length;++s)this.scores[s][e]=zr(i,this.basis[s])}async solve(e){this.cache=null;let t=this.scores,n=t.map(()=>new Float64Array(t.length));for(let o=0;o<t.length;++o){for(let c=0;c<=o;++c)n[o][c]=n[c][o]=zr(t[o],t[c]);await e()}let i=await Qp(n,e),s=[],r=0;for(let{axis:o,energy:c}of i){if(s.length>=this.limit||c<=this.energy*1e-14)break;let l=new Float64Array(this.count);for(let u=0;u<o.length;++u)Es(l,t[u],o[u]);let h=0,d=0;for(let u of l)h=Math.max(h,u),d=Math.min(d,u);if(-d>h){for(let u=0;u<o.length;++u)o[u]*=-1;for(let u=0;u<l.length;++u)l[u]*=-1;[h,d]=[-d,-h]}if(h>0&&s.push({axis:o,values:l,hi:h,lo:d}),r+=c,this.ranges){for(let u of this.ranges)u.retained+=Or(l.subarray(u.start,u.end));if(this.ranges.every(u=>u.retained>=u.energy*(1-u.tolerance**2)))break}else if(r>=this.energy*(1-this.tolerance**2))break;await e()}this.scores=null,this.blocks=[],this.shapes=Math.max(1,s.length);for(let o=0;o<s.length;o+=Kt){let c=s.slice(o,o+Kt),l=c.some(h=>h.lo<0);l&&this.shapes++,this.blocks.push({group:c,shift:l})}this.error=this.energy>0?Math.sqrt(Math.max(0,1-r/this.energy)):0,this.errors=this.ranges?.map(o=>o.energy>0?Math.sqrt(Math.max(0,1-o.retained/o.energy)):0)}async emit(e,t,n,i,s,r){let o=s,c=this.ids,l=new Float32Array(this.scratch.length);function h(d,u){for(let p=0,f=0;p<c.length;++p){let m=c[p];e[m]=d[f++]*u,e[m+1]=d[f++]*u,e[m+2]=d[f++]*u}t(e)}for(let{group:d,shift:u}of this.blocks){let p=new Float64Array(this.count);for(let{values:f,lo:m}of d)if(m<0)for(let b=0;b<this.count;++b)p[b]=Math.max(p[b],f[b]/m);l.fill(0);for(let{axis:f,values:m,hi:b,lo:g}of d){let y=this.scratch;y.fill(0);for(let v=0;v<f.length;v++)Es(y,this.basis[v],f[v]),y.length>12e4&&await r();g<0&&Es(l,y,g),h(y,b-g);for(let v=0;v<this.count;++v)n[v*i+o]=Math.min(1,Math.max(0,(m[v]-g*p[v])/(b-g)));++o,await r()}if(u){h(l,1);for(let f=0;f<this.count;++f)n[f*i+o]=p[f];++o,await r()}}this.blocks.length||h(l,0),this.basis=this.blocks=this.scratch=null}};var ih=a=>JSON.parse(JSON.stringify(a)),Zp=Math.PI*2,$p=1/120,Ee=(a,e)=>{if(!a)throw Error(e)},em=()=>new Promise(a=>setTimeout(a,0));function tm(a){return!!a?.duration&&Ts(a)===null}function Ts(a){for(let e of a.tracks){let t=e.createInterpolant?.isInterpolantFactoryMethodGLTFCubicSpline,n=e.getValueSize()/(t?3:1),i=e.values,s=t?n:0,r=i.length-n-s,o=e.name.endsWith(".quaternion")&&i[s]*i[r]+i[s+1]*i[r+1]+i[s+2]*i[r+2]+i[s+3]*i[r+3]<0?-1:1;for(let c=0;c<n;c++)if(Math.abs(i[s+c]-o*i[r+c])>1e-4)return e.name||"pose"}return null}function Rs(a,e){let t=Rt(a,e),n=t?.enabled&&a.regions.items.some(s=>s.enabled&&s.count&&Ie(s))?t:null,i=!n||lt(t,0)===lt(t,je(a,e).ticks);return{blendTrack:n,matchedEnds:i}}function Cs(a){let e=new Set,t=0;for(let o of a.parts)for(let c=o.begin;c<o.begin+o.v;c++)a.strength[c]>.001&&(e.add(o.nodeIndex),t++);Ee(e.size&&!e.has(void 0),"Could not map a selected part to a GLB node.");let n=0,i=new Map,s=new Map;for(let o of a.parts)if(e.has(o.nodeIndex)){n+=o.v,i.set(o.nodeIndex,o.mesh.morphTargetInfluences?.length||0);let c=o.nodeIndex;s.has(c)||s.set(c,{id:c,name:o.name||"Mesh "+c,vertices:0,old:i.get(c)}),s.get(c).vertices+=o.v}let r=[...i.values()].reduce((o,c)=>o+c,0);return{affected:e,active:t,expanded:n,previous:i,nodes:s,old:r}}function Vn(a,{motion:e,fps:t,loop:n,compression:i="auto"},s){Ee(a.regions?.simulated,"Paint a region or enable an existing region before baking."),Ee([5,10,15,24,30,60].includes(t),"Choose an available sample rate.");let r=/^clip-\d+$/.test(e)?Number(e.slice(5)):-1,o=a.clips[r],c=e==="sway",l=e==="nudge";Ee(o||c||l||e==="rest","Choose a motion to bake."),l&&Ee(a.totalSelected&&a.regions.current.enabled,"Select a painted, enabled region for Nudge.");let h=o?o.duration:c?Zp/4.2:2;Ee(Number.isFinite(h)&&h>=$p,"Choose a clip with a nonzero duration.");let{blendTrack:d,matchedEnds:u}=Rs(a,e),p=!!n&&u&&(c||tm(o));Ee(["auto","compressed","high","exact"].includes(i),"Choose a blend shape mode."),Ee(h<=3600,"For clips over an hour, send a shorter Timeline range.");let f=Math.round(h*120),{affected:m,active:b,expanded:g,previous:y,nodes:v,old:x}=s||Cs(a),_=Math.min(f,Math.max(1,Math.round(h*t))),M=_+(p?0:1),w=M<=360&&g*M<=18e6&&m.size*M*M<=12e6&&(x+M*m.size)*(_+1)<=12e6,A=i==="auto"?!w||M>90:i!=="exact";Ee(A||w,"This clip is too large for Exact. Choose Compressed to keep the sample rate.");let S=A?Math.min(f,Math.max(1,Math.ceil(h*t-Math.max(1e-4,h*t*1e-7)))):_,E=S+1,T=E-(p?1:0),I=i==="high",P=0,L=0;if(A){let N=Math.floor(12e6/E),O=Math.floor(6e6/E),K=Math.min(I?96:48,Math.max(2,T),Math.floor(18e6/g),Math.floor((N-x)/m.size),O-Math.max(...y.values()));P=Math.floor(K*Kt/(Kt+1)),Ee(P>0,"The combined weight tracks are too large. Use fewer meshes or a shorter Timeline range."),L=Math.min(2*P+8,Math.floor(192*1024**2/(12*b)),Math.floor(18e6/(T*m.size))),P=Math.min(P,L),Ee(P>0,"Not enough space for compression. Use fewer meshes or shorten this clip.")}let D=A&&b*T*12<=48*1024**2,z=A?P+Math.ceil(P/Kt):T,G=I?.0025:.01,j=o?o.name||"Animation_"+(r+1):c?"Sway":l?"Nudge":"Settle";return{idx:r,motion:e,sourceName:j,outputName:Pi(j+"_Baked",new Set(a.clips.map(N=>N.name))),meshStats:[...v.values()].map(N=>({...N,added:z})),blendTrack:d,closed:p,kick:l,sway:c,duration:h,ticks:f,intervals:S,shapes:z,affected:m,expanded:g,samples:E,frames:T,compressed:A,modes:P,sketch:L,cached:D,tolerance:G,fps:t}}function Pi(a,e){let t=a;for(let n=2;e.has(t);n++)t=a+"_"+n;return e.add(t),t}function Yt(a,e,t,n,i){let s=a.samplers.push({input:n,output:i,interpolation:"LINEAR"})-1;a.channels.push({sampler:s,target:{node:e,path:t}})}function sh(a,e){let t=[],n=new Map;a.channels=a.channels.filter(i=>!e(i));for(let i of a.channels)n.has(i.sampler)||n.set(i.sampler,t.push(a.samplers[i.sampler])-1),i.sampler=n.get(i.sampler);a.samplers=t}async function Yo(a,e,t){let n,i=new Map;for(let s of e.doc.animations){let r=new Map,o=new Set;for(let c of s.channels){let l=t.get(c.target.node);if(!l||c.target.path!=="weights")continue;o.add(c.target.node);let{old:h,width:d}=l,u=c.sampler+"-"+h+"-"+d;if(!r.has(u)){let p=s.samplers[c.sampler],f=await a.sourceAccessor(p.output);Ee(h>0&&f.itemSize===1&&f.count%h===0,"Invalid source morph animation.");let m=f.count/h*d;Ee(m<=12e6&&e.size+m*4<=384*1024*1024,"The source has a large morph animation. Lower the sample rate or use a shorter clip.");let b=new Float32Array(m);for(let g=0;g<f.count;g++)b[Math.floor(g/h)*d+g%h]=f.getX(g);r.set(u,s.samplers.push({...p,output:e.floats(b)})-1)}c.sampler=r.get(u)}r.size&&sh(s,()=>!1);for(let c of t.keys())if(!o.has(c)){let l=e.doc.nodes[c];n??(n=e.floats(new Float32Array([0]))),i.has(c)||i.set(c,e.floats(Float32Array.from(l.weights??e.doc.meshes[l.mesh].weights))),Yt(s,c,"weights",n,i.get(c))}}}function nm(a,e,t,n){let{doc:i}=a,s=i.nodes[t],r=s.mesh;i.nodes.some((g,y)=>y!==t&&g.mesh===r)&&(s.mesh=i.meshes.push(ih(i.meshes[r]))-1);let o=i.meshes[s.mesh],c=e.parts.filter(g=>g.nodeIndex===t),l=o.primitives[0].targets?.length||0,h=n.originalCounts?.get(t)??l;Ee(l>=h,"The source blend shape counts do not match the character.");let d=o.primitives.map((g,y)=>{let v=c.find(x=>x.primitiveIndex===y);return Ee(v&&i.accessors[g.attributes.POSITION].count===v.v&&(g.targets?.length||0)===l&&[4,5,6].includes(g.mode??4),"A selected mesh contains unsupported primitives. Export it as triangles with matching targets."),Ee(g.attributes.JOINTS_1===void 0,"Export the selected mesh with at most four bone influences per vertex."),Vl(a,e,v,g,n.compressed)}),u=c.find(g=>g.mesh.morphTargetInfluences?.length===h),p=n.compressed?new Gr(e,c,n):null,f=h&&p?new Float32Array(h*n.samples):null,m=g=>{for(let y of d)y(g)},b={old:h,offset:l,fit:p,width:0,values:null,allocate(g){let y=this.width=h+g;Ee(y*n.samples<=12e6,"Too many existing shapes for this weight track."),o.extras??(o.extras={});let v=Array.from({length:l},(M,w)=>o.extras.targetNames?.[w]??"Shape_"+(w+1)),x=new Set(v);for(let M=0;M<g;M++)v.push(Pi("SoftLab_"+String(l-h+M+1).padStart(3,"0"),x));o.extras.targetNames=v;let _=M=>Array.from({length:l+g},(w,A)=>A<h?M?.[A]??0:0);o.weights=_(o.weights),s.weights&&(s.weights=_(s.weights)),this.values=new Float32Array(y*n.samples)},append(g,y){let v=g*(p?h:this.width),x=f||this.values;for(let M=0;M<h;M++)x[v+M]=u?.mesh.morphTargetInfluences[M]??s.weights?.[M]??o.weights?.[M]??0;let _=g===n.frames;p?_||p.record(g,y):(_||m(y),this.values[v+h+(_?0:g)]=1)},async compress(g,y){if(await p.solve(y),this.allocate(p.shapes),f)for(let v=0;v<n.samples;++v)for(let x=0;x<h;++x)this.values[v*this.width+x]=f[v*h+x];await p.emit(g,m,this.values,this.width,h,y),n.closed&&this.values.copyWithin(n.frames*this.width,0,this.width)}};return p||b.allocate(n.shapes),b}function im(a,e,t,n,i,s){let r=e.scenes[e.scene??0],o=e.nodes.push({name:"SoftLab_Sway",children:r.nodes})-1;r.nodes=[o];let c=new Float32Array(i.length*3),l=new Float32Array(i.length*4),h=new J,d=a.fit.clone().invert(),u=new C,p=new C,f=new Ce;for(let m=0;m<i.length;m++){let b=i[m];h.makeRotationZ(.105*Math.sin(4.2*b)),h.setPosition(.13*Math.sin(4.2*b),.09*Math.sin(8.4*b),0),h.premultiply(d).multiply(a.fit).decompose(u,f,p),u.toArray(c,m*3),f.toArray(l,m*4)}if(c.set(c.subarray(0,3),c.length-3),l.set(l.subarray(0,4),l.length-4),Yt(t,o,"translation",s,n.floats(c,3)),Yt(t,o,"rotation",s,n.floats(l,4)),e.animations.length){let m=n.floats(new Float32Array([0])),b=n.floats(new Float32Array([0,0,0]),3),g=n.floats(new Float32Array([0,0,0,1]),4);for(let y of e.animations)Yt(y,o,"translation",m,b),Yt(y,o,"rotation",m,g)}}function sm(a,e,t){let{idx:n,duration:i,ticks:s,intervals:r,fps:o,affected:c}=e,l=a.doc,h=n>=0?ih(l.animations[n]):{channels:[],samplers:[]};h.name=Pi(e.sourceName+"_Baked",new Set(l.animations.map(f=>f.name))),sh(h,f=>f.target.path==="weights"&&c.has(f.target.node));let d=new Float32Array(e.samples),u=new Int32Array(e.samples);for(let f=0;f<=r;++f){let m=f===r?s:e.compressed?Math.min(Math.round(f*120/o),s-(r-f)):Math.round(f*s/r);u[f]=m,d[f]=e.compressed&&f!==r?m/120:m*i/s}let p=a.floats(d);return{plan:e,row:t,animation:h,input:p,times:d,keyTicks:u}}async function Jo(a,e,t,n,i={}){let{signal:s,onProgress:r=()=>{},returnTime:o=0}=i,c=()=>{if(s?.aborted)throw new DOMException("Bake cancelled.","AbortError")};c();let l=t.map((x,_)=>sm(e,x,n.ranges?.[_].start||0)),h=new Map;for(let x of n.affected)h.set(x,nm(e,a,x,n));let d=a.motion,u=a.regions.animated?.percent??null,p=new Float32Array(a.e.memory.buffer,a.e.ch_ptr(19),a.n*3),f=performance.now(),m="Preparing the bake",b=0;async function g(x=!1){c(),!(!x&&performance.now()-f<30)&&(r(b,m),await em(),c(),f=performance.now())}async function y(x,_,M,w){let{plan:A,keyTicks:S,row:E}=x,{motion:T,ticks:I,closed:P,duration:L,idx:D}=A,z=P?Math.min(480,Math.max(150,I*2)):0,G=N=>{if(N===I)return D>=0?L*(1-1e-10):L;let O=N<0?(N%I+I)%I:N;return A.compressed?O/120:O*L/I},j=0;n.ranges&&(m="Sampling "+A.sourceName,b=M,await g(!0)),a.changeMotion(A.kick?"rest":T),a.poseAt(G(-z)),a.e.ch_reset(),A.blendTrack||nt(a.regions,null),A.kick&&a.e.ch_kick(1.12,3.38,.45);for(let N=-z;N<=I;N++){if(A.blendTrack){let O=N<0?(N%I+I)%I:N;nt(a.regions,lt(A.blendTrack,O))}if(N>-z&&(a.motion!=="rest"&&a.poseAt(G(N),!0),a.e.ch_bake_step()),N===S[j]){Ee(a.e.ch_local_offsets()>=0,"A selected bone has a collapsed transform. Remove zero scales and bake again.");for(let O of h.values())n.ranges&&j===A.frames||(_?j<A.frames&&O.fit.project(E+j,p):O.append(E+j,p));j++}performance.now()-f>=30&&(b=M+(N+z)/(I+z)*(w-M),m=N<0?"Warming up the loop":_?"Fitting motion":"Simulating motion",await g())}Ee(j===A.samples,"A simulation sample was missed.")}async function v(x,_,M){for(let[w,A]of l.entries()){let S=(M-_)/l.length;await y(A,x,_+w*S,_+(w+1)*S)}}try{let x=n.cached?.65:.43;if(await v(!1,0,n.compressed?x:.96),n.compressed){m="Finding reusable shapes",b=x,await g(!0);for(let _ of h.values())await _.fit.orthogonalize(g);if(n.cached){m="Fitting motion";for(let _=0;_<n.frames;++_){for(let M of h.values())M.fit.project(_);b=x+.22*_/n.frames,performance.now()-f>=30&&await g()}}else await v(!0,x,.87);m="Compressing blend shapes",b=.87,await g(!0),n.shapes=0,n.error=0,n.totalShapes=0;for(let _ of h.values())await _.compress(p,g),n.error=Math.max(n.error,_.fit.error),n.shapes=Math.max(n.shapes,_.fit.shapes),n.totalShapes+=_.fit.shapes,b+=.095/h.size}m="Writing GLB",b=.97,await g(!0);for(let[_,M]of l.entries()){M.tracks=new Map;for(let w of M.plan.meshStats){let A=h.get(w.id);w.added=A.width-A.old,w.error=A.fit?.errors?.[_]??A.fit?.error;let{offset:S,old:E,width:T,values:I}=A;M.tracks.set(w.id,{offset:S,old:E,width:T,values:I})}}return l}finally{a.changeMotion(d),a.poseAt(o),a.e.ch_reset(),nt(a.regions,u),++a.shapeVersion}}async function Vr(a,e={}){let{motion:t=a.motion,fps:n=30,loop:i=!1,signal:s}=e;if(s?.aborted)throw new DOMException("Bake cancelled.","AbortError");let r=Vn(a,{motion:t,fps:n,loop:i,compression:e.compression}),o=new Xt(a.source),[c]=await Jo(a,o,[r],r,e),{animation:l,input:h,times:d,tracks:u}=c;if(await Yo(a,o,u),s?.aborted)throw new DOMException("Bake cancelled.","AbortError");r.sway&&im(a,o.doc,l,o,d,h);for(let[f,m]of u)Yt(l,f,"weights",h,o.floats(m.values));o.doc.animations.unshift(l);let p=o.finish();return e.onProgress?.(1,"Ready"),{blob:p,clipName:l.name,plan:r}}function rh(a){return a.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9_-]+/g,"-").slice(0,65).replace(/^-+|-+$/g,"")||"clip"}function Qo(a,e,t){let n="SoftLab-"+rh(a.replace(/\.glb$/i,""));return e==null?n+".zip":n+"-"+String(e+1).padStart(2,"0")+"-"+rh(t)+".glb"}function ah(a,e){let t=a.regions.items.filter(o=>o.enabled&&o.count),n=Yn(["softlab-1.21.0",xc(a),...t.flatMap(o=>[o.values,Se.map(c=>o.parameters[c]),Ie(o)?.id||""])]),i,s;try{if(!e)throw Error("Turn on All physics in Regions before baking.");if(!a.regions.simulated)throw Error("Paint or enable at least one region before baking.");i=Cs(a)}catch(o){s=o.message}let r=a.clips.map((o,c)=>{let l="clip-"+c,h=je(a,l),d=a.blenderLink?.target?.clips?.[c],{matchedEnds:u,blendTrack:p}=Rs(a,l),f=u?Ts(o):"Blend keys differ",m=o.name||"Animation "+(c+1),b=h?.id,g=a.regions.blendTracks.some(_=>_.id.startsWith("clip:")&&_.id.replace(/^clip:[0-9]+:/,"")===o.name),y=!!d&&!d.id||g,v=a.regions.bakeRecords.find(_=>_.id===b),x=Yn([n,b,yc(o),p||null]);return{index:c,motion:l,id:b,unknown:y,label:m,duration:o.duration,mismatch:f,previous:v,signature:x,keys:p?.keys.length||0,filename:Qo(a.fileName,c,m),dest:d,unassigned:g}});return{geometry:i,error:s,clips:r}}function oh(a,e,t,n,i,s){if(e.error)throw Error(e.error);let r=Object.freeze({motion:t.motion,fps:n,compression:i,loop:!!s&&!t.mismatch}),o=Vn(a,r,e.geometry);if(!t.id)throw Error("Check the duration of this source animation.");let c=Yn([t.signature,n,i,o.closed]);return Object.freeze({index:t.index,label:t.label,id:t.id,options:r,recipe:c,filename:t.filename,samples:o.samples,shapes:o.shapes,compressed:o.compressed,expanded:o.expanded*o.shapes*24,closed:o.closed})}function ch(a,e,t,n,i){if(!e||!e.id||a.unknown||i?.detached)return"Needs review";if(!t)return a.dest?.replacing||i?.staged?.includes(e.index)?"Needs review":"New";if(t.id!==e.id)return"Needs review";if(t.recipe!==e.recipe)return"Needs rebake";let s=n?.blob&&!n.failed&&n.job.recipe===e.recipe&&n.job.filename===t.result,r=i?.online&&(i.receipts?.[e.index]||a.dest?.applied)===t.result;return s||r?"Current":"Needs review"}function Zo(a){let e=a.items.map(t=>Object.freeze({...t,values:t.enabled&&t.count?t.values.slice():null,parameters:Object.freeze({...t.parameters}),undo:[],redo:[]}));return Object.assign(Object.create(Object.getPrototypeOf(a)),a,{items:e,blendTracks:Qt(a.blendTracks),animated:null,onChange:null,projectChanged:null,lastBatch:null})}async function lh(a,e,{send:t=!1,signal:n,returnTime:i=0,event:s=()=>{},before:r=async()=>{},bake:o=Vr}={}){let c=Array.from(e),l=a.regions,h=a.motion,d={done:0,failed:0,stopped:0},u=Zo(l),p=a.blenderLink;async function f(m,b){let g=(w,A)=>s({job:m,number:b,type:"progress",value:w,stage:A});g(0,"Preparing");let{blob:y,plan:v,clipName:x}=await o(a,{...m.options,returnTime:i,signal:n,onProgress:g}),_={job:m,size:y.size,name:x,shapes:v.totalShapes??v.meshStats.reduce((w,A)=>w+A.added,0),rms:v.error,blob:y},M=m.filename;if(t&&!n?.aborted){g(1,"Sending to Blender");try{let w=await p.send(y,v.fps,v.closed,v.idx);M=w.id,p.staged=[...new Set([...p.staged||[],v.idx])],p.receipts={...p.receipts,[v.idx]:w.id},_.receipt=M,_.blob=null}catch(w){_.failed=!0,s({job:m,number:b,type:"failed",result:_,message:w.message+" Save the GLB or retry."}),d.failed++;return}}bc(l,{id:m.id,recipe:m.recipe,loop:m.closed,fps:m.options.fps,quality:m.options.compression,result:M}),d.done++,s({job:m,number:b,type:"done",result:_})}try{t&&await p.sync?.flush(),a.regions=u,u.compile();for(let[m,b]of c.entries()){if(n?.aborted||(await r(b,m),n?.aborted))break;try{await f(b,m)}catch(g){if(n?.aborted)break;d.failed++,s({job:b,number:m,type:"failed",message:g.message||"Could not bake this clip."})}await new Promise(g=>setTimeout(g,0))}return d.stopped=c.length-d.done-d.failed,d}finally{a.regions=l,a.motion!==h&&a.changeMotion(h),a.poseAt(i),l.compile(),a.e.ch_reset(),t&&await p.sync?.flush()}}async function hh(a,e,t,n,i,s){let r=await a.sourceAccessor(e.input),o=await a.sourceAccessor(e.output),c=e.interpolation==="STEP",l=e.interpolation==="CUBICSPLINE",h=l?3:1;if(!t||r.itemSize!==1||o.itemSize!==1||!r.count||o.count!==r.count*t*h)throw Error("Invalid expression sampler on a selected mesh.");let d=g=>r.getX(g),u=new Set(n);for(let g=0;g<r.count;++g){let y=d(g);u.add(y),c&&g&&u.add(Math.fround(y-Math.min(1e-4,(y-d(g-1))/2)))}let p=Float32Array.from(u).sort(),f=new Float32Array(p.length*h*s),m=0,b=0;for(let g=0;g<p.length;++g){let y=p[g];for(;m+1<r.count&&d(m+1)<=y;)m++;for(;b+1<n.length&&n[b+1]<=y;)b++;let v=(g*h+(l?1:0))*s,x=Math.min(m+1,r.count-1),_=d(x)-d(m),M=!_||c?0:Math.max(0,(y-d(m))/_);for(let S=0;S<t;++S){let E=(m*h+(l?1:0))*t+S,T=E+h*t,I=o.getX(E);if(M===0){f[v+S]=I,l&&y===d(m)&&(m&&(f[v+S-s]=o.getX(E-t)),x!==m&&(f[v+S+s]=o.getX(E+t)));continue}let P=o.getX(T)-I;if(!l)f[v+S]=I+P*M;else{let L=_*o.getX(E+t),D=_*o.getX(T-t),z=3*P-2*L-D,G=L+D-2*P;f[v+S]=I+M*(L+M*(z+M*G));let j=(L+M*(2*z+3*M*G))/_;f[v+S-s]=f[v+S+s]=j}}let w=Math.min(b+1,n.length-1),A=w===b?0:(y-n[b])/(n[w]-n[b]);for(let S=t;S<s;++S){let E=i[b*s+S],T=i[w*s+S];if(f[v+S]=E+(T-E)*A,l&&g){let I=v+S-3*s,P=(f[v+S]-f[I])/(y-p[g-1]);f[v+S-s]=f[I+s]=P}}}return{times:p,values:f,interpolation:l?"CUBICSPLINE":"LINEAR"}}var ec=1024**2,$o=new WeakMap,at=(a,e)=>{if(!a)throw Error(e)},ki=a=>{if(a?.aborted)throw new DOMException("Combined bake cancelled.","AbortError")},Hn={cap:64,error:2};function tc(a){return"SoftLab-"+(a.split(/[\\/]/).pop().replace(/\.glb$/i,"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9_-]+/g,"-").slice(0,96).replace(/^-+|-+$/g,"")||"Character")+"-Combined.glb"}function rm(a){return $o.has(a)||$o.set(a,new Xt(a.source).doc),$o.get(a)}function nc(a,e,t={},n=Cs(a)){let{cap:i,error:s}={...Hn,...t};at(Number.isInteger(i)&&i>=1&&i<=512,"Choose 1\u2013512 new shapes per mesh."),at([1,2,5].includes(s),"Choose an available RMS error limit."),at(e.length>0,"Select at least one source animation.");let r=rm(a),o=new Set,c=e[0].options.fps,{expanded:l,nodes:h,affected:d,previous:u,old:p,active:f}=n,m=e.map(I=>{let P=Vn(a,I.options,n);return at(P.idx===I.index&&P.idx>=0&&!o.has(P.idx)&&r.animations[P.idx]&&P.fps===c,"Choose distinct source animations at the same sample rate."),o.add(P.idx),P.exact=I.options.compression==="exact",P.originalCounts=u,P.expressions=new Map,P}),b=m.reduce((I,P)=>I+P.samples,0),g=m.reduce((I,P)=>I+(P.exact?P.shapes:0),0),y=m.reduce((I,P)=>I+P.shapes,0),v=m.reduce((I,P)=>I+(P.compressed?1:P.shapes),0),x=Math.max(...m.map(I=>I.samples)),_=b*d.size+r.animations.length*d.size,M=p*(b+r.animations.length),w=new Map(m.map(I=>[I.idx,I]));for(let[I,P]of r.animations.entries())for(let L of P.channels){if(L.target.path!=="weights"||!d.has(L.target.node))continue;let D=P.samplers[L.sampler],z=r.accessors[D.input].count,G=D.interpolation==="CUBICSPLINE"?3:1,j=z*G;_+=j-1,M+=(j-1)*u.get(L.target.node),x=Math.max(x,j);let N=w.get(I);if(N){let O=(N.samples+z*(D.interpolation==="STEP"?2:1))*G;_+=O-N.samples,M+=(O-N.samples)*u.get(L.target.node),x=Math.max(x,O),N.expressions.set(L.target.node,D)}}let A=Math.min(i,Math.floor(18e6/l),Math.floor((12e6-M)/_),Math.floor(6e6/x)-Math.max(...u.values()));at(A>=1,"The combined mesh or animation tracks exceed the memory budget. Select fewer clips or bake separate GLBs.");let S=m.filter(I=>!I.exact);at(g<=A&&(!S.length||g<A),"Exact clips need "+g+" new shapes per mesh. The available limit is "+A+". Choose Auto or Compressed, raise the cap or use separate GLBs.");let E=v>A;at(!E||A-g>=2,"Allow at least two new shapes for shared compression or choose separate GLBs.");let T=Math.min(A,y);return{plans:m,flexible:S,geometry:n,active:f,fps:c,samples:b,cap:i,error:s,limit:A,exact:g,separate:y,fit:E,ceiling:T,meshStats:[...h.values()].map(I=>({...I,added:T})),expanded:T*l*24,tracks:(p+T*h.size)*(r.animations.length+e.length),originalClips:r.animations.length,old:p,maxValues:M+_*T}}function am(a){let{flexible:e,active:t,limit:n,exact:i,geometry:s}=a,r=0,o=e.map(d=>{let u=r;return r+=d.frames,{start:u,end:r,tolerance:d.tolerance}}),c=Math.min(192,n-i),l=Math.min(r,Math.floor(c*Kt/(Kt+1))),h=Math.min(l*2+8,Math.floor(192*ec/(12*t)),Math.floor(18e6/(r*s.affected.size)));return l=Math.min(l,h),at(l>0,"Not enough memory for shared compression. Select fewer clips or use separate GLBs."),{frames:r,samples:r,modes:l,sketch:h,ranges:o,cached:t*r*12<=48*ec,compressed:!0,closed:!1,affected:s.affected,originalCounts:s.previous}}function om(a,e){let t=new Set(["RESET"]);for(let[n,i]of a.animations.entries()){let s=(i.name||"").replace(/[\\/:,[\]\x00-\x1f]/g,"_").trim();i.name=Pi(s||"Animation_"+(n+1),t)}for(let n of e)n.animation.name=Pi(a.animations[n.plan.idx].name+"_Baked",t)}async function dh(a,e,t,n){let{signal:i,onProgress:s=()=>{},returnTime:r=0}=n,{plans:o,flexible:c,geometry:l,limit:h}=e,d=new Xt(a.source),u=d.doc,p=t?[...o.filter(S=>S.exact).map(S=>[[S],S]),[c,am(e)]]:o.map(S=>[[S],S]),f=new Map,m=new Map(l.previous),b=0;for(let[S,E]of p){ki(i);let T=E.ranges?"Shared shapes":S[0].sourceName,I=(L,D)=>s(.92*(b+L*S.length)/o.length,T+" \xB7 "+D);I(0,"Preparing");let P=await Jo(a,d,S,E,{signal:i,onProgress:I,returnTime:r});for(let L of P)f.set(L.plan.idx,L);for(let[L,D]of P[0].tracks){let z=D.width-D.old;if(at(m.get(L)===D.offset,"Unexpected mesh target order. Use separate GLBs."),D.offset-D.old+z>h){if(!t)return null;throw Error("The shared shapes exceed the available target budget.")}m.set(L,D.offset+z)}b+=P.length}let g=o.map(S=>f.get(S.idx));om(u,g);let y=null;for(let S of g)for(let E of S.plan.meshStats){let T=E.error??0;at(Number.isFinite(T),"Unable to measure the compression error on "+E.name+"."),(!y||T>y.error)&&(y={name:S.animation.name,mesh:E.name,error:T})}at(y.error<=e.error/100,y.name+" \xB7 "+y.mesh+" reached "+(y.error*100).toFixed(2)+"% RMS, over the "+e.error+"% limit. Raise the shape cap, use High detail or export separate GLBs.");let v=[...l.nodes.values()].map(S=>({...S,added:m.get(S.id)-S.old})),x=new Map(v.map(S=>[S.id,{old:S.old,width:m.get(S.id)}]));s(.93,"Preserving the source animations"),await Yo(a,d,x),ki(i);for(let[S,E]of g.entries()){let{plan:T,input:I,animation:P,tracks:L,row:D}=E;for(let[z,G]of L){let{old:j,width:N,offset:O,values:K}=G,ie=m.get(z),be=new Float32Array(ie*T.samples);for(let Be=0;Be<T.samples;++Be){let He=(D+(T.closed&&Be===T.frames?0:Be))*N;j&&be.set(K.subarray(He,He+j),Be*ie),be.set(K.subarray(He+j,He+N),Be*ie+O)}let Pe=T.expressions.get(z);if(Pe){let Be=await hh(a,Pe,j,E.times,be,ie);Yt(P,z,"weights",d.floats(Be.times),d.floats(Be.values)),P.samplers.at(-1).interpolation=Be.interpolation}else Yt(P,z,"weights",I,d.floats(be))}s(.94+.05*(S+1)/g.length,"Writing "+P.name),await new Promise(z=>setTimeout(z,0)),ki(i)}u.animations=[...g.map(S=>S.animation),...u.animations];let _=d.finish();at(_.size<=384*ec,"The combined file exceeds 384 MiB. Export separate GLBs.");let M=g.map(({plan:S,animation:E,tracks:T})=>({index:S.idx,name:E.name,samples:S.samples,closed:S.closed,fps:S.fps,duration:S.duration,shared:t&&!S.exact,meshes:S.meshStats.map(I=>({...I,offset:T.get(I.id).offset}))})),w=v.reduce((S,E)=>S+E.vertices*E.added*24,0),A=v.reduce((S,E)=>S+E.added,0);return{blob:_,filename:tc(a.fileName),clips:M,meshStats:v,worst:y,shared:t,expanded:w,originalClips:e.originalClips,tracks:(e.old+A)*u.animations.length}}async function uh(a,e,t={}){ki(t.signal);let n=a.regions,i=a.motion,s=t.returnTime??0,r=Zo(n);try{a.regions=r,r.compile();let o=nc(a,e,t),c=null;return o.fit||(c=await dh(a,o,!1,t)),c||(ki(t.signal),t.onProgress?.(0,"Fitting the selected clips into one shape budget"),c=await dh(a,o,!0,t)),ki(t.signal),t.onProgress?.(1,"Ready"),c}finally{a.regions=n,a.motion!==i&&a.changeMotion(i),a.poseAt(s),n.compile(),a.e.ch_reset(),++a.shapeVersion}}var q=a=>document.getElementById(a),Wn=a=>(a/1e6).toFixed(1)+" MB",cm={auto:"Auto",compressed:"Compressed",high:"High detail",exact:"Exact"};function Ae(a,e,t=""){let n=document.createElement(a);return n.className=e,n.textContent=t,n}function Hr(a,e){let t=document.createElement("a");t.download=e,t.href=URL.createObjectURL(a),t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),15e3)}function ph(a,e){let t=q("batchPanel"),n=q("bakeDialog"),i=q("batchList"),s=q("batchRate"),r=q("batchQuality"),o=q("batchStart"),c=q("batchStatus"),l=q("batchProgress"),h=q("batchClose"),d=q("batchRetry"),u=q("batchResume"),p=q("batchZip"),f=q("combinedCap"),m=q("combinedError"),b=q("combinedSave"),g=!1,y=null,v=Hn.cap,x=()=>({cap:v,error:+m.value}),_=()=>w.filter(U=>U.pick.checked),M=U=>JSON.stringify([x(),U.map(F=>[F.index,F.recipe])]),w=[],A,S,E,T,I=!1,P=new Map,L=new Map,D=new Map,z=()=>[...P.values()].filter(U=>U.blob),G=()=>!!(S||E),j=(globalThis.navigator?.deviceMemory||8)<=4?134217728/2:134217728;a.resetBakePrefs=()=>{L.clear(),D.clear(),s.value="30",r.value="auto",g=!1,v=Hn.cap,f.value=String(v),m.value=String(Hn.error)},a.releaseBakes=()=>{P.clear(),y=null,q("combinedResult").hidden=!0,q("combinedNames").replaceChildren(),a.resetBakePrefs(),w=[],A=null,I=!1,i.replaceChildren()};for(let U of q("bakeRate").options)s.add(U.cloneNode(!0));s.value="30";let N=U=>{for(let[F,W]of Object.entries(cm))U.add(new Option(W,F))};N(r),a.batchPrefs={read(){return{batchTab:I,batch:{fps:+s.value,quality:r.value,...(g||v!==Hn.cap||+m.value!==Hn.error)&&{combined:{selected:g,...x()}},rows:L.size?a.rig.clips.map((U,F)=>({...L.get(F)})):[]}}},restore(U){if(a.resetBakePrefs(),I=!!U?.batchTab,!!U){if(U.batch.combined){let F=U.batch.combined;g=F.selected&&I,v=F.cap,f.value=String(v),m.value=String(F.error)}s.value=String(U.batch.fps),r.value=U.batch.quality,U.batch.rows.forEach((F,W)=>L.set(W,{...F}))}}};function O(U){let F=P.get(U.index);if(U.result.replaceChildren(),U.result.hidden=g||!F,!F)return;let W=F.job,$=[F.receipt?F.name:W.filename,W.options.fps+" fps",W.compressed?"Compressed":"Exact",W.closed?"Loop":"Once",F.shapes+" shapes",Wn(F.size)];F.rms!=null&&$.push((F.rms*100).toFixed(2)+"% RMS");let ee=Ae("span","",$.join(" \xB7 "));if(U.result.append(ee),F.blob){let Te=Ae("button","secondary",F.saved?"Save again":"Save GLB");Te.type="button",Te.setAttribute("aria-label","Save GLB "+W.filename),Te.onclick=()=>{Hr(F.blob,W.filename),F.saved=!0,Te.textContent="Save again",K()},U.result.append(Te)}else U.result.append(Ae("strong","",F.receipt?"Sent":"Released"))}function K(){let U=z(),F=U.reduce((X,$)=>X+$.size,0),W=Yr(U);q("batchSaves").hidden=g||U.length===0,p.hidden=U.length<2||!W,p.disabled=!!E||!!S&&!T,p.textContent=E?"Packing\u2026":"Download ZIP ("+U.length+")",q("batchSize").textContent=Wn(F)+(W?" \xB7 All available GLBs":" \xB7 Save each GLB separately"),u.hidden=!T,u.disabled=!!E||U.some(X=>!X.saved)}function ie(U){let F=_(),W=F.map(ee=>ee.job),X=q("batchEstimate");q("combinedBudget").hidden=!0,o.textContent="Export one GLB ("+F.length+")",o.disabled=!0;let $=y&&!U&&y.key===M(W);if(y&&(q("combinedResult").dataset.old=String(!$),q("combinedSize").textContent=($?"Exported":"Previous export")+" \xB7 "+y.filename+" \xB7 "+Wn(y.blob.size)),!F.length){X.textContent="Select the source animations to bake.";return}try{if(U)throw Error("Fix or uncheck the blocked clips. This file needs every selected clip.");if(!f.validity.valid||!f.value)throw Error("Choose 1\u2013512 new shapes per mesh.");let ee=nc(a.rig,W,x(),A.geometry),Te=ee.limit<v?" Memory limits the cap to "+ee.limit+".":"";X.textContent=ee.samples.toLocaleString()+" samples \xB7 "+ee.originalClips+" original + "+F.length+" baked \xB7 "+(ee.fit?"Shared compression needed.":ee.separate>ee.limit?"Shared compression if needed.":"Separate shape ranges.")+Te,q("combinedTotals").textContent="Estimate \xB7 up to +"+ee.ceiling+" shapes/mesh \xB7 "+Wn(ee.expanded)+" expanded \xB7 "+ee.tracks.toLocaleString()+" shape tracks",q("combinedMeshes").replaceChildren(...ee.meshStats.map(ke=>Ae("div","",ke.name+" \xB7 "+ke.old+" existing + up to "+ke.added+" physics \xB7 "+Wn(ke.added*ke.vertices*24)))),q("combinedBudget").hidden=!1,o.disabled=!1}catch(ee){X.dataset.error="true",X.textContent=ee.message+" Use Batch for individual files."}}function be(){if(t.hidden||!A||G())return;let U=a.rig,F=U.blenderLink,W=0,X=0,$=0,ee=0,Te=0,ke=0;q("batchEstimate").dataset.error="false",q("combinedResult").hidden=!g||!y,q("batchIntro").textContent=g?"Download "+tc(U.fileName)+" with one rig, all source clips and a _Baked version of each checked clip. Play the baked clips in Godot\u2019s AnimationPlayer.":e()?F?.canApply&&!F.detached?"Each clip goes to the Blender sidebar. Review the targets there before choosing Apply Selected.":"Each clip goes to the Blender sidebar. Choose a result there to import as a new copy.":"Bake one GLB per clip. Save each result or download a ZIP of all available files up to 128 MiB.";for(let he of w){let{clip:ve,pick:We,mode:Ni,loop:Ui,index:xt,detail:vt,state:ot,error:Ls}=he,Ns=Ni.value||r.value;L.set(xt,{checked:We.checked,mode:Ni.value,loop:Ui.checked});let gn=U.regions.bakeRecords.find(qn=>qn.id===ve.id),Qe=[ve.duration.toFixed(2)+" s"];he.job=null;let bn="";try{he.job=oh(U,A,ve,Number(s.value),Ns,Ui.checked);let qn=he.job;Qe.push(qn.samples+" samples",qn.compressed?"Compressed":"Exact"),ve.keys&&Qe.push(ve.keys+" blend keys")}catch(qn){bn=qn.message}ve.mismatch&&Qe.push("Once"),ve.unassigned&&Qe.push("Unassigned older blend keys"),!g&&e()&&ve.dest&&(ve.dest.kind==="AMBIGUOUS"?Qe.push("Import copy only"):ve.dest.kind==="ACTION"&&Qe.push("Slot "+ve.dest.slot),ve.dest.replacing&&Qe.push("Existing bake")),!g&&e()&&F?.staged?.includes(xt)&&Qe.push("Pending in Blender"),he.current=ch(ve,he.job,gn,P.get(xt),F);let Lh=he.job&&y?.recipes.get(xt)===he.job.recipe;if(g&&(he.current=Lh?"Exported":"Ready"),he.result.hidden=g||!P.has(xt),ot.textContent=bn?"Blocked":!g&&he.failure?"Failed":he.current,ot.dataset.kind=bn||!g&&he.failure?"blocked":["Current","Exported"].includes(he.current)?"ok":"",ot.title=he.current==="Needs review"?"The source or previous output could not be verified. Check this clip before baking.":"",vt.textContent=Qe.join(" \xB7 "),Ls.textContent=bn||!g&&he.failure||"",he.retry.hidden=g||!he.failure||!he.job,he.failure&&he.job&&Te++,!!We.checked){if(W++,bn){X++;continue}e()&&F?.staged?.includes(xt)&&ke++,$+=he.job.samples,ee+=he.job.expanded}}q("batchCount").textContent=W+" of "+w.length+" selected";let Je=W-X;q("batchEstimate").textContent=(Je?Je+" ready \xB7 "+$.toLocaleString()+" samples \xB7 Up to "+Wn(ee)+" expanded shapes on import.":"Select at least one ready clip.")+(X?" Skipping "+X+" blocked.":"")+(ke?" Sending replaces "+ke+" pending result(s).":""),o.disabled=!Je,o.textContent="Bake selected ("+Je+")",d.hidden=g||!Te,d.textContent="Retry failed ("+Te+")",g&&ie(X),K()}function Pe(){c.textContent="",c.dataset.error="false",l.hidden=!0,be()}function Be(){let U=a.rig;A=ah(U,q("enableRig").checked);let F=A.clips.filter(W=>W.previous);!L.size&&F.length&&(s.value=String(F[0].previous.fps),r.value=F[0].previous.quality),w=A.clips.map(W=>{let X=W.index,$=L.get(X),ee=W.previous,Te=Ae("div","batchRow"),ke=Ae("label","batchSource"),Je=Ae("input","batchPick");Je.type="checkbox",Je.checked=$?.checked??!0;let he=Ae("span","batchTitle"),ve=Ae("strong","",X+1+" \xB7 "+W.label);ve.title=W.label;let We=Ae("span","batchDetail");he.append(ve,We),ke.append(Je,he);let Ni=Ae("div","batchOptions"),Ui=Ae("span","batchState"),xt=Ae("label","batchLoop"),vt=Ae("input","");vt.type="checkbox",vt.disabled=!!W.mismatch,vt.checked=!vt.disabled&&($?.loop??ee?.loop??!0),vt.setAttribute("aria-label","Loop "+ve.textContent),xt.title=W.mismatch?"Loop unavailable \xB7 "+W.mismatch:"Seamless loop",xt.append(vt,"Loop");let ot=Ae("select","batchMode");ot.setAttribute("aria-label","Quality for "+ve.textContent),ot.add(new Option("Default","")),N(ot),ot.value=$?.mode??(ee&&ee.quality!==r.value?ee.quality:"");for(let bn of[Je,vt,ot])bn.onchange=Pe;let Ls=Ae("div","batchResult"),Ns=Ae("div","batchError"),gn=Ae("button","secondary","Retry");gn.type="button",gn.hidden=!0,Ni.append(Ui,xt,ot),Te.append(ke,Ni,Ns,gn,Ls);let Qe={index:X,el:Te,clip:W,pick:Je,mode:ot,loop:vt,result:Ls,detail:We,error:Ns,state:Ui,retry:gn,failure:D.get(X)};return gn.onclick=()=>Q([Qe]),O(Qe),Qe}),i.replaceChildren(...w.map(W=>W.el))}function He(U,F=!1){G()||(I=U,g=U&&F,c.textContent="",c.dataset.error="false",q("bakeDestination").hidden=g||!a.rig.blenderLink,q("combinedOptions").hidden=!g,q("combinedBudget").hidden=!0,q("batchChanged").hidden=g,n.classList.toggle("combinedOpen",g),n.classList.toggle("batchOpen",U),q("singleTab").setAttribute("aria-pressed",String(!U)),q("batchTab").setAttribute("aria-pressed",String(U&&!g)),q("combinedTab").setAttribute("aria-pressed",String(g)),q("singleBake").hidden=n.querySelector(".bakeSummary").hidden=U,t.hidden=!U,U&&!A&&Be(),be())}function k(){let U=G();q("combinedTab").disabled=b.disabled=f.disabled=m.disabled=U;for(let F of["bakeToFile","bakeToBlender","singleTab","batchTab","batchAll","batchNone","batchChanged"])q(F).disabled=U;for(let F of w)F.pick.disabled=F.mode.disabled=F.retry.disabled=U,F.loop.disabled=U||!!F.clip.mismatch;s.disabled=r.disabled=U,d.disabled=U,o.hidden=U,h.textContent=U?"Stop":"Close",l.hidden=!U,a.baking=U,K()}function B(){return G()?E?(E.abort(),!0):(S?.abort(),c.textContent=g?"Cancelling the combined file\u2026":"Stopping\u2026 Completed results stay available.",T?.(),!0):!1}async function V(U){let W=z().reduce((X,$)=>X+$.size,0);!W||W+a.rig.source.byteLength<=j||(await new Promise(X=>{T=X,c.textContent="Paused before \u201C"+U.label+"\u201D to free memory. Save every available GLB, then choose Saved \xB7 Continue to release these files.",K()}),T=null,K())}u.onclick=()=>{if(!(!T||u.disabled)){for(let U of z())U.blob=null,O(w[U.job.index]);T()}};async function Q(U){if(G())return;be();let F=U.filter(X=>X.job).map(X=>X.job);if(!F.length)return;let W=e();S=new AbortController;for(let X of F){let $=w[X.index];$.failure=null,D.delete(X.index),$.state.dataset.kind=$.error.textContent="",$.state.textContent="Queued",$.retry.hidden=!0}l.value=0,c.textContent="Preparing "+F.length+" clips\u2026",k();try{let X=await lh(a.rig,F,{send:W,signal:S.signal,returnTime:a.time,before:V,event({job:$,number:ee,type:Te,result:ke,value:Je,stage:he,message:ve}){let We=w[$.index];if(Te==="progress"){We.state.textContent=Math.round(Je*100)+"%",l.value=(ee+Je)/F.length,c.textContent=ee+1+" / "+F.length+" \xB7 "+$.label+" \xB7 "+he+" \xB7 "+We.state.textContent;return}ke&&(P.set(We.index,ke),O(We),K()),We.state.textContent=Te==="done"?"Complete":"Failed",We.state.dataset.kind=Te==="done"?"ok":"blocked",ve&&(We.error.textContent=We.failure=ve,D.set($.index,ve),a.lastError=ke?.failed?"SEND":"BAKE")}});c.textContent=X.done+" completed \xB7 "+X.failed+" failed \xB7 "+X.stopped+" stopped."+(X.done&&W?" Review returned clips in Blender.":"")+(z().length?" Save your GLBs before changing characters or closing the page.":"")}catch(X){c.textContent=X.message||"Batch stopped. Save the completed GLBs."}finally{S=null,T=null,k(),a.view.pickKey=null,a.view.dirty=!0,be()}}function Y(U){let{clips:F,meshStats:W,expanded:X,worst:$}=U;q("combinedStats").textContent=F.length+" baked \xB7 "+U.originalClips+" original \xB7 "+(U.shared?"Shared compression":"Separate ranges")+" \xB7 "+Wn(X)+" expanded \xB7 "+U.tracks.toLocaleString()+" shape tracks \xB7 "+($.error?"Largest RMS error "+(100*$.error).toFixed(2)+"% on "+$.name+" / "+$.mesh:"No compression error"),q("combinedNames").replaceChildren(...F.map(ee=>Ae("div","",ee.name+" \xB7 "+ee.fps+" fps \xB7 "+ee.samples+" samples \xB7 "+(ee.closed?"Loop":"Once"))),...W.map(ee=>Ae("div","",ee.name+" \xB7 "+ee.old+" existing + "+ee.added+" physics")))}async function pe(){if(G()||(be(),o.disabled))return;let U=_().map(F=>F.job);S=new AbortController,k(),l.value=0,c.dataset.error="false",c.textContent="Preparing the selected clips\u2026";try{let F=await uh(a.rig,U,{...x(),signal:S.signal,returnTime:a.time,onProgress(W,X){l.value=W,c.textContent=X+" \xB7 "+Math.round(W*100)+"%"}});y={...F,key:M(U),recipes:new Map(U.map(W=>[W.index,W.recipe]))},Y(y),Hr(F.blob,F.filename),c.textContent="Download requested. In Godot, play "+F.clips[0].name+" in AnimationPlayer."}catch(F){let W=F.name==="AbortError";c.dataset.error=String(!W),W||(a.lastError="BAKE"),c.textContent=W?"Export cancelled. No partial file was saved.":F.message+" Choose Batch to export separate files."}finally{S=null,k(),a.view.pickKey=null,a.view.dirty=!0,be()}}b.onclick=()=>{y&&Hr(y.blob,y.filename)},f.oninput=()=>{f.validity.valid&&f.value&&(v=+f.value),Pe()},f.onchange=()=>{f.value=String(v),Pe()},m.onchange=Pe,p.onclick=async()=>{if(p.disabled||E)return;let U=z(),F=l.value,W=c.textContent;E=new AbortController,k(),c.textContent="Packing GLBs\u2026";try{let X=await pc(U,E.signal,$=>{l.value=$});Hr(X,Qo(a.rig.fileName));for(let $ of U)$.saved=!0;c.textContent=W}catch(X){c.textContent=T?W:X.name==="AbortError"?"ZIP cancelled. GLBs are still available.":"Could not create the ZIP. Save each GLB separately."}finally{l.value=F,E=null,k(),be()}},q("singleTab").onclick=()=>He(!1),q("batchTab").onclick=()=>He(!0),q("combinedTab").onclick=()=>He(!0,!0);for(let U of["batchAll","batchNone","batchChanged"])q(U).onclick=()=>{for(let F of w)F.pick.checked=U==="batchAll"||U==="batchChanged"&&F.current!=="Current";Pe()};return s.onchange=r.onchange=Pe,o.onclick=()=>g?pe():Q(_()),d.onclick=()=>Q(w.filter(U=>U.failure)),h.onclick=()=>{B()||n.close()},{refresh:be,stop:B,open(){let U=a.rig.clips.length;q("bakeTabs").hidden=!U,q("batchTab").textContent="Batch ("+U+")",c.textContent="",He(I&&!!U,g)},close(){A=null,w=[],i.replaceChildren()}}}var oe=a=>document.getElementById(a);function bh(a,e){let t=a.clips.length>1?"-"+e.replace(/[^a-zA-Z0-9._-]+/g,"-").slice(0,80):"-Baked";return a.fileName.replace(/\.glb$/i,"")+t+".glb"}function mh(a,e,t,n=t.outputName){if(!e)return bh(a,n)+" \xB7 Use Save project to keep the character and paint editable.";let i=a.blenderLink,s=i.staged?.includes(t.idx<0?n:t.idx)?" Sending again replaces the pending result for this clip.":"";if(!i.canApply||i.detached)return(i.detached?"Scene changed. Resend the character or use ":"")+"Import as New Copy \xB7 "+n+"."+s;let r=i.target?.clips[t.idx];if(r?.kind==="AMBIGUOUS")return"Multiple slots match. Use Import as New Copy or resend with Timeline."+s;let o=r?.kind==="ACTION"?"Action "+r.label+" \xB7 Slot "+r.slot:r?.label||t.sourceName,c=r?.replacing||t.idx<0&&i.target?.tests?.includes(t.sourceName);return[i.target?.rig,o].filter(Boolean).join(" \xB7 ")+(c?" \xB7 Existing bake at launch. Apply replaces it.":" \xB7 Confirm the target in Blender before applying.")+s}function gh(a,e){let t=e!==void 0,n=a.meshStats,i=oe("bakeMeshes"),s=n.reduce((o,c)=>o+c.vertices*c.added*24,0)/1e6,r=n.reduce((o,c)=>o+c.added,0);oe("bakeChecks").hidden=!1,oe("bakeTotals").textContent=(t?"Exported":"Estimate")+" \xB7 "+n.length+(n.length===1?" mesh \xB7 ":" meshes \xB7 ")+(t?"+":"up to +")+r+(r===1?" shape \xB7 ":" shapes \xB7 ")+(t?(e/1e6).toFixed(2)+" MB GLB":Math.ceil(s)+" MB expanded"),oe("shapeHeader").textContent=t?"Added":"Max added",i.replaceChildren();for(let o of n){let c=i.insertRow(),l=o.error==null?"\u2014":o.error<1e-4?"<0.01%":(o.error*100).toFixed(2)+"%";for(let h of[o.name,o.old,o.added,l])c.insertCell().textContent=h}oe("bakeFootnote").textContent=a.fps+" fps \xB7 "+a.samples+" samples \xB7 "+Math.ceil(s)+" MB estimated for new shape positions and normals on import. "+(a.compressed?"RMS estimates motion error after compression.":"Exact samples use no compression.")}function yh(a){let e=oe("bakeDialog"),t=oe("bakeMotion"),n=oe("bakeRate"),i=oe("bakeCompression"),s=oe("bakeModeHint"),r=oe("bakeLoop"),o=oe("bakeStart"),c=oe("bakeCancel"),l=oe("bakeInfo"),h=oe("bakeProgress"),d=oe("bakeMessage"),u=oe("bakeDownload"),p=oe("bakeDestination"),f=oe("bakeToBlender"),m=oe("bakeToFile"),b=!1,g=!1,y=ph(a,()=>b),v=null,x,_;a.projectBake={read(){return{single:e.open?E():v,...a.batchPrefs.read()}},restore(L){v=L?.single||null,x=a.rig.motion,a.batchPrefs.restore(L)}};function M(L){b=L,f.setAttribute("aria-pressed",String(b)),m.setAttribute("aria-pressed",String(!b)),oe("bakeAction").textContent=b?"Bake for Blender":"Bake & export",e.querySelector(".bakeSummary").textContent=b?a.rig?.blenderLink?.canApply?"Send a single clip to Blender. Choose Batch to bake multiple actions and apply them together.":"Send the GLB to Blender to import as a new copy. You can also download it here.":"Export a new GLB with animated blend shapes. The rig and original clips stay in the file."}f.onclick=()=>{b||(M(!0),P(),y.refresh())},m.onclick=()=>{b&&(M(!1),P(),y.refresh())};let w=null,A=!1,S=null,E=()=>({motion:t.value,fps:Number(n.value),loop:r.checked,compression:i.value}),T=()=>{if(S){let L=S;setTimeout(()=>URL.revokeObjectURL(L),3e4)}S=null,u.hidden=!0,u.removeAttribute("href"),c.textContent="Cancel",o.hidden=!1,h.hidden=!0},I=L=>{d.classList.add("error"),d.textContent=L,o.disabled=!0};function P(L=!1){T();let D=a.rig,z=D.clips[Number(t.value.split("-")[1])],{matchedEnds:G}=Rs(D,t.value),j=z&&Ts(z),N=G&&(t.value==="sway"||z?.duration&&!j);r.disabled=!N,(L||!N)&&(r.checked=!!N),oe("bakeLoopHint").textContent=N?"Warm up the simulation and match the first and last shapes.":G?z?"The first and last poses differ. Match the end keys on "+(j||"the pose")+" to loop.":"This motion plays once from rest.":"The blend ends at a different value. Match the start and end to allow looping.",d.classList.remove("error"),o.disabled=!1,l.textContent=s.textContent=oe("bakeTarget").textContent="",oe("bakeChecks").hidden=!0;try{if(!oe("enableRig").checked)throw Error("Turn on All physics in the Regions panel before baking.");let O=Vn(D,E());oe("bakeTarget").textContent=mh(D,b,O),gh(O);let K=a.regions.items.filter(Pe=>Pe.enabled&&Pe.count).length,ie=i.value==="auto";s.textContent=O.compressed?(ie?"Auto chose compression. ":"")+"Keep "+O.fps+" fps with up to "+O.shapes+" reusable shapes per mesh. "+(i.value==="high"?"High detail uses more memory.":"High detail can capture more complex motion."):(ie?"Auto chose exact baking. ":"")+O.shapes+" new shapes per mesh, one per unique sample.",l.textContent=[O.duration.toFixed(2)+" s",O.samples+" samples",K+" region"+(K===1?"":"s"),O.blendTrack?O.blendTrack.keys.length+" blend key"+(O.blendTrack.keys.length===1?"":"s")+" ("+O.blendTrack.interpolation+")":"Static settings"].join(" \xB7 ");let be=O.expanded*O.shapes*24/1e6;d.textContent=be>110?"Large bake. Expanded shapes may use about "+Math.ceil(be)+" MB on import. "+(O.compressed?"Fewer affected meshes use less memory.":"Try Compressed."):O.kick?"Nudge starts on "+a.regions.current.name+". All enabled regions are simulated.":"Bakes at normal speed and full mesh detail. Live mouse drags are excluded."}catch(O){I(O.message)}}oe("bakeGlb").onclick=()=>{if(!a.rig||a.baking)return;a.presets.finishBlend(),a.view.finish(),A=a.playing,a.setPlaying(!1);let L=a.rig;t.replaceChildren();let D=new Map([...oe("rigMotion").options].map(G=>[G.value,G.text]));L.clips.forEach((G,j)=>t.add(new Option(D.get("clip-"+j)||G.name||"Animation "+(j+1),"clip-"+j))),t.add(new Option("Test sway","sway")),t.add(new Option("Settle from rest","rest")),t.add(new Option("Nudge from rest","nudge")),_=L;let z=v&&x===L.motion;t.value=z?v.motion:L.motion==="rest"&&L.clips.length?"clip-0":L.motion,oe("bakeFile").textContent=L.fileName,n.value=String(v?.fps||30),i.value=v?.compression||"auto",p.hidden=!L.blenderLink,M(!!L.blenderLink?.online),P(!0),z&&!r.disabled&&(r.checked=v.loop,P()),y.open(),e.showModal()},t.onchange=()=>P(!0),r.onchange=i.onchange=n.onchange=()=>P(),e.oncancel=L=>{if(y.stop())return L.preventDefault();w&&(L.preventDefault(),g||w.abort())},c.onclick=()=>{w?w.abort():e.close()},e.onclose=()=>{a.rig===_&&(v=E(),x=a.rig.motion,y.close(),T(),a.playback.resume(),a.setPlaying(A),a.projects?.edited())},o.onclick=async()=>{if(w||o.disabled)return;w=new AbortController,oe("combinedTab").disabled=oe("batchTab").disabled=oe("singleTab").disabled=!0,a.baking=!0,o.disabled=t.disabled=i.disabled=n.disabled=f.disabled=m.disabled=!0;let L=r.disabled;r.disabled=!0,c.textContent="Stop",d.textContent="Preparing the character\u2026",h.value=0,h.hidden=!1;try{await new Promise(N=>requestAnimationFrame(()=>setTimeout(N,0)));let{blob:D,clipName:z,plan:G}=await Vr(a.rig,{...E(),returnTime:a.time,signal:w.signal,onProgress:(N,O)=>{h.value=N,d.textContent=O+" \xB7 "+Math.round(N*100)+"%"}}),j=bh(a.rig,z);if(gh(G,D.size),oe("bakeTarget").textContent=mh(a.rig,b,G,z),s.textContent="Exact \xB7 "+G.shapes+" new shapes per mesh.",G.compressed){let N=G.error*100;l.textContent=G.samples+" samples at "+G.fps+" fps \xB7 "+G.totalShapes+(G.totalShapes===1?" new shape":" new shapes")+" \xB7 "+(N<.01?"<0.01":N.toFixed(2))+"% RMS error",s.textContent="RMS compares compressed and simulated displacements on the least accurate mesh."+(N>5&&i.value!=="high"?" Try High detail for a closer match.":"")}if(u.download=j,u.href=S=URL.createObjectURL(D),u.hidden=!1,o.hidden=!0,c.textContent="Done",h.hidden=!0,b){u.textContent="Download GLB",d.textContent="Sending bake to Blender\u2026",g=!0,c.disabled=!0;try{await a.rig.blenderLink.sync?.flush();let N=await a.rig.blenderLink.send(D,Number(n.value),G.closed,G.idx),O=a.rig.blenderLink;G.idx>=0&&(O.receipts={...O.receipts,[G.idx]:N.id}),O.staged=[...new Set([...O.staged||[],G.idx<0?z:G.idx])];let K=O.canApply&&!O.detached&&O.target?.clips[G.idx]?.kind!=="AMBIGUOUS"?"Apply to Original or Import as New Copy":"Import as New Copy";d.textContent="\u201C"+z+"\u201D is ready. In Blender, choose SoftLab \u2192 "+K+"."}catch(N){a.lastError="SEND",d.classList.add("error"),d.textContent=N.message+" Download the GLB here to keep this bake."}}else u.textContent="Download again",d.textContent="Ready \xB7 "+(D.size/1e6).toFixed(1)+" MB. Choose \u201C"+z+"\u201D in Blender or Godot.",u.click()}catch(D){D.name==="AbortError"?(d.textContent="Bake cancelled. Your regions are unchanged.",h.hidden=!0,c.textContent="Close"):(h.hidden=!0,a.lastError="BAKE",I(D.message||"The GLB could not be baked."),c.textContent="Close")}finally{g=!1,oe("combinedTab").disabled=oe("batchTab").disabled=oe("singleTab").disabled=!1,c.disabled=f.disabled=m.disabled=!1,w=null,a.baking=!1,a.view.pickKey=null,a.view.dirty=!0,r.disabled=L,o.disabled=t.disabled=i.disabled=n.disabled=!1}}}function xh(a,e=!1){let{rig:t,items:n}=a,i=[],s=[],r=[];for(let c of fn){let{body:l,settings:h}=c,d=mn.get(l);if(n.some(f=>f.promoTarget===d||f.switchAs===d&&f.count)){s.push(l);continue}let u=_s(t,d);if(u&&(u.count=Bo(t,u.values)),!u?.count){r.push(l);continue}if(n.some(f=>!f.promoTarget&&f.count===u.count&&Ye(f.parameters,h)&&f.values.every((m,b)=>m===u.values[b]))){s.push(l);continue}let p=l;Et(n,p)&&(p=c.name);for(let f=2;Et(n,p);f++)p=c.name+" ("+f+")";i.push({name:p,target:d,settings:h,...u})}return{added:a.addPainted(i,e),kept:s,missing:r,results:i}}var me=a=>document.getElementById(a),ac=a=>a.toLocaleString("en-US"),vh=(a,e)=>a.slice(0,e).join(", ")+(a.length>e?" +"+(a.length-e):""),ic=a=>(a.estimated?"Estimated":"Bone weights")+" \xB7 "+ac(a.count)+" vertices",sc=a=>vh(a.bones,6)+"  \xB7  "+vh(a.meshes,3),rc=a=>a.count>0||a.values.some(e=>e>0);function _h(a){let e=me("autoPaint"),t=me("boneDialog"),n=me("boneSource"),i=me("boneScope"),s=me("confirmBonePaint"),r=()=>a.regions.current,o=new WeakMap,c;function l(){let g=r(),y=o.get(g);return(!y||y.revision!==g.paintRevision)&&o.set(g,{revision:g.paintRevision,target:y?.target||g.promoTarget}),o.get(g)}function h(){let g=a.rig;if(!g||!a.regions)return;let y=r(),v=l(),x=g.bones.length>0;e.disabled=me("fromBones").disabled=me("applyExaggerated").disabled=!x,m();let _=me("boneStatus"),M=v.message;x?!M&&y.count&&(M=ac(y.count)+" vertices"):M="No skin weights. Paint by hand.",_.textContent=M||"",_.title=v.detail||"",_.classList.toggle("warning",!!v.warning),me("boneResult").hidden=!M,me("refinePaint").textContent=y.count?"Refine":"Paint"}function d(g,y="",v=!1){Object.assign(l(),{message:g,detail:y,warning:v}),h()}function u(g,y,v,x){let _=a.rig,M=r(),w=v.startsWith("mesh:")?Number(v.slice(5)):_.soloIndex,A=_.parts[w],S=A?.begin??0,E=A?S+A.v:_.n,T=g.values.subarray(S,E),I=T.some((P,L)=>_.mask[S+L]!==P);I&&(a.commit(_.mask.slice()),_.mask.set(T,S),_.updateWeights()),o.set(M,{target:y,revision:M.paintRevision,automatic:x,solo:_.soloIndex,message:ic(g),detail:sc(g)}),a.display(0),a.refreshCount(),a.notify(I?"Painted "+ac(g.count)+" vertices. Choose Refine to brush or Ctrl+Z to undo.":"Paint already matches these weights.")}function p(g){let y=a.rig,v=r(),x=mn.get(g);if(!x||!y.bones.length)return;let _=l();if(_.target=x,!e.checked){d("Auto-paint off. Settings applied.");return}if(rc(v)&&(!_.automatic||_.solo!==y.soloIndex)){d("Existing paint kept.","Choose From bones to replace paint, or add an empty region.");return}let M=_s(y,x);if(!M){d("No matching weights. Try From bones.","Only the physics settings changed.",!0);return}u(M,x,"body",!0)}function f(){Object.assign(l(),{automatic:!0,example:!0,solo:-1})}function m(){me("promoResult").hidden=!a.regions.lastBatch}me("applyExaggerated").onclick=()=>{a.view.finish();let g=a.rig,y;try{y=xh(a.regions,l().example)}catch(S){a.notify(S.message);return}let{added:v,kept:x,missing:_,results:M}=y,w=g.soloIndex>=0,A=_.length?" No match for "+_.join(", ")+".":"";if(!v.length){a.notify(x.length?"Matching promo regions already exist. Edits kept."+A:w?"No matching weights on this mesh. Turn off Solo mesh and try again.":"No matching body weights. Try From bones to select individual bones.");return}v.forEach((S,E)=>{let T=M[E];o.set(S,{target:S.promoTarget,revision:S.paintRevision,message:ic(T),detail:sc(T)})}),me("promoStatus").textContent="Painted "+v.length+(v.length===1?" region":" regions")+(w?" on the solo mesh":"")+"."+(x.length?" Kept "+x.length+" existing.":"")+A,a.showRegion(),a.regionTab(!0),a.display(0),a.notify("Select a region to tune its physics, or choose Refine to adjust the paint.")},me("undoExaggerated").onclick=()=>{a.view.finish(),a.regions.undoBatch()&&(a.showRegion(),a.display(0),me("applyExaggerated").focus({preventScroll:!0}),a.notify("Previous regions restored."))};function b(){let g=a.rig,y=n.value,v=y&&_s(g,y,i.value);c=v?{rig:g,layer:r(),revision:r().paintRevision,result:v,target:y,scope:i.value}:null,s.disabled=!c,me("bonePreview").textContent=y?v?ic(v)+" on "+v.meshes.length+(v.meshes.length===1?" mesh":" meshes"):"No matching weights on these meshes. Try another bone or mesh.":"Choose a body part or an individual bone.",me("boneMatches").hidden=!v,me("boneMatches").textContent=v?sc(v):"";let x=i.value.startsWith("mesh:"),_=rc(r());s.textContent=_?"Replace paint":"Paint region",me("bonePrompt").textContent=(_?"Replace paint in \u201C":"Paint \u201C")+r().name+(x?"\u201D on this mesh only.":"\u201D.")+(_&&!x?" This clears the previous selection.":"")+" Physics settings stay the same."}return me("fromBones").onclick=()=>{a.view.finish();let g=a.rig;n.replaceChildren(new Option("Choose weights\u2026",""));let y=document.createElement("optgroup"),v=document.createElement("optgroup");y.label="Body parts",v.label="Individual bones";let x=new Set;for(let[A,S]of mn)x.has(S)||(x.add(S),y.append(new Option(S==="chest"?"Chest":A,S)));g.bones.forEach((A,S)=>v.append(new Option(Xo(A,S),"bone:"+S))),n.append(y,v);let _=me("rigPart").value,M=me("physicsPreset");n.value=l().target||mn.get(M.options[M.selectedIndex]?.dataset.body)||(_.startsWith("bone:")?_:""),i.replaceChildren();let w=g.soloIndex>=0;w||i.append(new Option("Body meshes (auto)","body"),new Option("All skinned meshes","all")),g.parts.forEach((A,S)=>{(w?g.soloIndex===S:A.skin)&&i.append(new Option((w?"Solo \xB7 ":"")+A.label,"mesh:"+S))}),i.disabled=w,b(),t.showModal(),(rc(r())?me("cancelBonePaint"):n).focus()},n.onchange=i.onchange=b,me("cancelBonePaint").onclick=()=>t.close(),t.addEventListener("close",()=>{c=null}),s.onclick=()=>{let g=c;if(!g||g.rig!==a.rig||g.layer!==r()||g.revision!==r().paintRevision||g.target!==n.value||g.scope!==i.value){t.close(),a.notify("Selection changed. Reopen From bones.");return}u(g.result,g.target,g.scope,!1),t.close()},e.onchange=()=>{d(e.checked?"Choose a body preset to auto-paint.":"Presets now change settings only.")},me("refinePaint").onclick=()=>{a.selectTool("paint"),a.display(0),me("rigScene").focus({preventScroll:!0})},{selected:p,refresh:h,refreshBatch:m,example:f}}var lm={robot:'<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M10 3h4M2 11v5m20-5v5M9 12v1m6-1v1m-5 4h4"/>',diamond:'<path d="m12 3 9 9-9 9-9-9Z"/>',prevKey:'<path d="M4 5v14m16-14L9 12l11 7Z"/>',nextKey:'<path d="M20 5v14M4 5l11 7-11 7Z"/>',mirror:'<path d="M12 2v20M8.5 5v14H2zM15.5 5v14H22z"/>',library:'<path d="M3 4h4v16H3zM10 4h3v16h-3zM15 5l3-1 4 15-3 1z"/>',layout:'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 8h20M15 8v13"/>',split:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 2v20M5 12h4m-2-2-2 2 2 2m12-2h-4m2-2 2 2-2 2"/>',eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>',grid:'<path d="M2 5h20M2 12h20M2 19h20M5 2v20M12 2v20M19 2v20"/>',layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',upload:'<path d="M12 15V3m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',pencil:'<path d="m14 5 5 5M4 15l-1 6 6-1L21 8a2 2 0 0 0 0-3l-2-2a2 2 0 0 0-3 0Z"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>',person:'<circle cx="12" cy="5" r="3"/><path d="M3 10h18m-13 0 1 5-2 7m9-12-1 5 2 7m-8-7h6"/>',bone:'<path d="M15 5a3 3 0 1 1 5 3 3 3 0 1 1-3 4l-5 5a3 3 0 1 1-4 3 3 3 0 1 1-3-5l7-7a3 3 0 0 1 3-3Z"/>',brush:'<path d="M12 16 21 4a2 2 0 0 0-2-2L8 13m4 3c0 5-5 6-10 5 3-1 1-6 6-8Z"/>',smooth:'<path d="M2 7 7 3l5 5 5-5 5 4M2 14q5-5 10-1t10-1M2 20h20"/>',erase:'<path d="m4 14 10-11a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3L11 21H8l-4-4a2 2 0 0 1 0-3ZM9 9l7 7M10 21h11"/>',undo:'<path d="m9 5-5 5 5 5M4 10h11a5 5 0 0 1 0 10h-2"/>',redo:'<path d="m15 5 5 5-5 5m5-5H9a5 5 0 0 0 0 10h2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 0 1 5.1.5c0 1.8-2.6 2-2.6 4m0 3h.01"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',surface:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" stroke="none" d="M7 18c7-2 10-6 11-12 5 6 1 17-11 12Z"/>',mesh:'<path d="m12 2 9 5v10l-9 5-9-5V7zm0 0L3 17h18zm0 20L3 7h18Z"/>',heat:'<path d="M3 6c5 0 4-4 9-2s4 5 9 4M3 12c5 0 5-5 10-2s3 6 8 5M3 18c5 0 5-5 10-2s3 5 8 5"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14m-7-7v14"/>',focus:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="3.4"/>',pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/>',play:'<path fill="currentColor" d="M6 4v16l13-8Z"/>',step:'<path fill="currentColor" d="M5 5v14l10-7Z"/><path d="M19 5v14" stroke-width="2.3"/>',restart:'<path d="M3.5 4v6h6M4 10A8.3 8.3 0 1 1 5 17" stroke-width="2"/>',reset:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>',chev:'<path d="m6 9 6 6 6-6"/>',pulse:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',sliders:'<path d="M4 6h7m5 0h4M4 12h3m5 0h8M4 18h9m5 0h2"/><circle cx="13.5" cy="6" r="2"/><circle cx="9.5" cy="12" r="2"/><circle cx="15.5" cy="18" r="2"/>',block:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12l9-5M3 7l9 5"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',orbit:'<ellipse cx="12" cy="12" rx="10" ry="4.7" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="2"/><path d="M4 9c4-7 12-7 16 0m-2 7c-3 4-9 6-13 0"/>',hand:'<path d="M7 12V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v6q0 7-6 7c-4 0-5-2-9-7-2-3 0-5 3-2Z"/>'};function Li(a){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+lm[a]+"</svg>"}function Mh(){for(let a of document.querySelectorAll("[data-i]"))a.innerHTML=Li(a.dataset.i)}var Z=a=>document.getElementById(a),hm=["Stiffness","Damping","Surface cohesion","Gravity","Max travel"];function wh(a){let e=Z("physicsPreset"),t=Z("presetDialog"),n=Z("presetName"),i=Z("confirmPreset"),s=Z("presetForm"),r=Z("presetList"),o=new WeakMap,c=new WeakMap,l=()=>a.regions.current,h,d=!1,u=null,p="",f=k=>Ql.includes(k)?k:k.name,m=[],b=Z("switchAs"),g={regular:Z("regularAll"),exaggerated:Z("exaggeratedAll")};for(let k of Ci)b.append(new Option(k.regular.name,k.id));let y=Z("presetBlend"),v=null,x=null;function _(k){let B=k===null;+y.value!==(k??50)&&(y.value=k??50),y.style.setProperty("--fill",(k??0)+"%"),Z("blendAmount").textContent=B?y.disabled?"\u2014":"Mixed":k+"%",y.setAttribute("aria-valuetext",B?y.disabled?"No linked regions":"Mixed settings":100-k+"% regular, "+k+"% exaggerated")}function M(){let k=a.regions.items,{linked:B,skipped:V,percent:Q}=ws(k),Y=a.regions.animated,pe=Y&&B.length?Math.round(Y.percent):Q,U=pe===0?"regular":pe===100?"exaggerated":null;x&&(x.items!==k||x.entries.some(({layer:W,settings:X,pair:$})=>!k.includes(W)||Ie(W)!==$||!Ye(W.parameters,X)))&&(x=null),y.disabled=!B.length,_(x?.pending??pe);let F=Z("switchStatus");b.value=Ie(l())?.id??"none",F.textContent=B.length?B.length+(V.length?" of "+k.length:"")+" linked"+(pe===null?" \xB7 Mixed":""):"Link a region in Physics \u2192 Switch as",F.title=V.length?"Unlinked regions \xB7 "+V.map(W=>W.name).join(", "):"All regions follow the switch, including muted regions.";for(let[W,X]of Object.entries(g))X.disabled=!B.length,X.setAttribute("aria-pressed",String(U===W));v&&!v.every(({layer:W,settings:X})=>k.includes(W)&&Ye(W.parameters,X))&&(v=null),Z("undoSwitch").hidden=!v||!!Y,a.timeline.render(B.length,Q===null)}let w=k=>({choice:c.get(k),settings:dn(k.parameters),switchAs:k.switchAs??null});function A(){if(a.view.finish(),a.regions.animated)return a.playing&&a.setPlaying(!1),{keyed:!0,motion:a.rig.motion,items:a.regions.items,entries:[]};let{linked:k,skipped:B}=ws(a.regions.items);return{items:a.regions.items,skipped:B,priorSwitch:v,pending:null,entries:k.map(({layer:V,pair:Q})=>({layer:V,pair:Q,before:w(V),prior:o.get(V),settings:V.parameters}))}}function S({layer:k,before:B,prior:V}){V?o.set(k,V):o.delete(k),c.set(k,B.choice)}function E(k,B){if(k.items!==a.regions.items)return!1;if(k.keyed)return k.motion!==a.rig.motion?!1:(nt(a.regions,B),k.keyValue=B,a.showPhysics(),!0);let{entries:V}=k;for(let Y of V)Y.settings=qo(Y.pair,B);if(V.every(({layer:Y,settings:pe})=>Ye(Y.parameters,pe)))return!1;a.regions.setPhysics(V);let Q=[];for(let Y of V){let{layer:pe,pair:U,before:F,settings:W}=Y;Ye(F.settings,W)?S(Y):(o.set(pe,F),c.set(pe,B===0?U.regular:B===100?U.exaggerated:void 0),Q.push(Y))}return v=Q.length?Q:k.priorSwitch,a.showPhysics(),!0}function T(){if(x?.pending==null)return;let k=x.pending;x.pending=null,E(x,k)}function I(){T();let k=x;x=null,k?.keyValue!=null&&k.items===a.regions.items&&k.motion===a.rig.motion&&a.timeline.put(k.keyValue)}y.addEventListener("pointerdown",k=>{k.button===0&&(I(),x={...A(),pointer:!0})}),y.oninput=()=>{let k=+y.value;x??(x=A()),x.pending=k,x.pointer?_(k):T()};for(let k of["change","pointerup","pointercancel","lostpointercapture","blur"])y.addEventListener(k,I);for(let[k,B]of Object.entries(g))B.onclick=()=>{if(I(),a.regions.animated)return a.timeline.put(k==="regular"?0:100);let V=A(),{entries:Q,skipped:Y}=V;E(V,k==="regular"?0:100)&&a.notify(B.textContent+" \xB7 "+Q.length+(Q.length===1?" region":" regions")+(Y.length?" \xB7 "+Y.length+" unlinked":"")+". Paint kept.")};Z("undoSwitch").onclick=()=>{if(I(),a.view.finish(),!!v){a.regions.setPhysics(v.map(({layer:k,before:B})=>({layer:k,settings:B.settings})));for(let k of v)S(k);v=null,a.showPhysics(),a.notify("Previous physics settings restored. Paint kept.")}},b.onchange=()=>{a.view.finish();let k=l();a.regions.setParameters(k.parameters,b.value),o.has(k)&&(o.get(k).switchAs=b.value),a.showPhysics()};function P(){if(y.disabled)return;let k=Math.round(a.regions.animated.percent);+y.value!==k&&(_(k),g.regular.setAttribute("aria-pressed",String(k===0)),g.exaggerated.setAttribute("aria-pressed",String(k===100))),e.disabled&&a.readPhysics()}function L(){if(!a.regions)return;M();let k=l(),B=k.parameters,V=!!a.regions.animated&&!!Ie(k);for(let F of[...Se,"resetRig","managePresets"])Z(F).disabled=V;if(Z("savePreset").disabled=!!p||V,e.disabled=V,V){e.options[0].text="Keyframed \xB7 "+Ie(k).regular.name,e.selectedIndex=0,e.title="Turn off Use keys or unlink this region to edit static settings.",Z("revertPreset").disabled=!0;return}let Q=F=>Ye(F.settings,B),Y=m.find(F=>f(F)===c.get(k)&&Q(F))||m.find(Q),pe=Ie(k),U=Ms(pe,B);e.options[0].text=U>0&&U<100?pe.regular.name+" \xB7 "+U+"% blend":"Custom settings",e.selectedIndex=m.indexOf(Y)+1,e.title=e.options[e.selectedIndex]?.text||"Custom settings",Z("revertPreset").disabled=!o.has(k)||Ye(o.get(k).settings,B)}function D(k,B,V){a.view.finish(),c.set(l(),B);for(let Q of Se)Z(Q).value=k[Q];a.parameters(V)}function z(k){let B=l();Ye(k.settings,B.parameters)||o.set(B,w(B));let V=Ci.find(Y=>Y.regular===k||Y.exaggerated===k),Q=!B.promoTarget&&Fr(k)?V?.id??"none":void 0;D(k.settings,f(k),Q)}e.onchange=()=>{let k=m[e.selectedIndex-1];if(!k)return;z(k);let B=Fr(k);B&&a.bonePaint.selected(B)},Z("revertPreset").onclick=()=>{let k=o.get(l());k&&(o.delete(l()),D(k.settings,k.choice,k.switchAs))};function G(){e.replaceChildren();let k=new Option("Custom settings","");k.disabled=!0,e.append(k,new Option(Ri.name,Ri.name)),m.length=0,m.push(Ri);for(let[B,V]of[["Body parts",Gn],["Exaggerated (promo)",fn],["My presets",h.items]]){if(!V.length)continue;let Q=document.createElement("optgroup");Q.label=B;for(let Y of V){let pe=V===h.items&&Et(fn,Y.name),U=new Option(Y.name+(pe?" (saved)":""),Y.name),F=Fr(Y);F&&(U.dataset.body=F),m.push(Y),Q.append(U)}e.append(Q)}Z("myPresetsLabel").textContent=h.items.length?"My presets ("+h.items.length+")":"My presets",Z("presetWarning").hidden=!p&&!h.temporary,Z("presetWarning").textContent=p||"Session only. Use My presets \u2192 Export all before closing.",Z("savePreset").disabled=!!p,L()}async function j(){try{await h.load(),p=""}catch(k){p=k.message}G()}function N(k="",B=!1){let V=Z("presetMessage");V.hidden=!k,V.textContent=k,V.classList.toggle("error",B)}function O(k,B){N(),Z("presetTitle").textContent=k,Z("presetManager").hidden=!B,s.hidden=B,t.open||t.showModal()}function K(k,B,V,Q){let Y=document.createElement("button");return Y.type="button",Y.title=B,Y.setAttribute("aria-label",B),Y.className="plain",Y.innerHTML=Li(V),Y.onclick=Q,k.append(Y),Y}function ie(){if(u=null,O("My presets",!0),Z("presetLocation").textContent=p||(h.temporary?"Available in this tab only. Export all to keep your presets.":h.link?"Saved in your Blender profile for all characters.":"Saved in this browser. Export a backup to use elsewhere."),r.replaceChildren(),!h.items.length){let k=document.createElement("p");k.textContent="Choose Save preset in Physics or import a SoftLab preset file.",r.append(k)}for(let k of h.items){let B=document.createElement("div");B.className="savedPreset";let V=document.createElement("button");V.type="button",V.className="applyPreset",V.title="Apply \u201C"+k.name+"\u201D to "+l().name,V.setAttribute("aria-label",V.title);let Q=document.createElement("span"),Y=document.createElement("span");Q.textContent=k.name,Y.textContent="Apply",V.append(Q,Y),V.onclick=()=>{z(k),t.close()},B.append(V),K(B,"Rename "+k.name,"pencil",()=>be("rename",k)).disabled=!!p,K(B,"Delete "+k.name,"trash",()=>be("delete",k)).disabled=!!p,r.append(B)}Z("exportPresets").disabled=!h.items.length,Z("importPresets").disabled=!!p}function be(k,B){let V=B?.settings||dn(l().parameters);u={mode:k,item:B,settings:V,revision:h.revision};let Q={save:["Save physics preset","Save the five values below for other characters. Paint and brush settings stay with this region.","Save preset"],rename:["Rename preset","Choose a new name for \u201C"+B?.name+"\u201D.","Rename"],delete:["Delete preset?","Remove \u201C"+B?.name+"\u201D from My presets? Applied settings on characters will stay the same.","Delete"],replace:["Replace preset?","Replace \u201C"+B?.name+"\u201D with these values? Existing regions keep their settings.","Replace"]},[Y,pe,U]=Q[k];O(Y,!1),Z("presetPrompt").textContent=pe,n.disabled=n.hidden=k==="delete"||k==="replace",n.value=B?.name||"",i.textContent=U,i.classList.toggle("danger",k==="delete"||k==="replace");let F=Z("presetSummary");F.replaceChildren();for(let[W,X]of Se.entries()){let $=document.createElement("dt"),ee=document.createElement("dd");$.textContent=hm[W],ee.textContent=Nr(X,V[X]),F.append($,ee)}n.disabled?Z("cancelPreset").focus():(n.focus(),n.select())}async function Pe(k){if(d)return;d=!0,t.setAttribute("aria-busy","true");let B=[...t.querySelectorAll("button:enabled,input:enabled")];for(let Q of B)Q.disabled=!0;let V;try{V=await k()}catch(Q){N(Q.message,!0)}finally{d=!1,t.removeAttribute("aria-busy");for(let Q of B)Q.disabled=!1}V&&V()}async function Be(k){try{await h.commit(k.sort((B,V)=>B.name.localeCompare(V.name)))}catch(B){throw await j(),B}G()}Z("managePresets").onclick=()=>{ie(),Pe(async()=>(await j(),ie))},Z("savePreset").onclick=()=>{let k=m[e.selectedIndex-1],B=c.get(l())??(k&&f(k)),V=typeof B=="string"?Et(h.items,B):void 0;be("save",{name:V?.name||"",settings:dn(l().parameters)})},Z("cancelPreset").onclick=()=>{u.mode==="replace"?be("save",u.item):u.mode==="save"?t.close():ie()},Z("closePresets").onclick=()=>t.close(),t.addEventListener("cancel",k=>{d&&k.preventDefault()}),s.onsubmit=k=>{if(k.preventDefault(),!u||d)return;let{mode:B,item:V,settings:Q}=u,Y=h.items.slice(),pe;try{pe=B==="delete"||B==="replace"?V.name:Vo(n.value);let U=Et(Y,pe);if(B!=="save"&&u.revision!==h.revision)throw Error("The library changed. Cancel and review My presets before editing.");if(B==="save"&&U){be("replace",{name:U.name,settings:Q});return}if(B==="rename"&&U&&U!==V)throw Error("That name is already in use.");if(B==="save")Y.push({name:pe,settings:Q});else{let F=B==="replace"?Y.indexOf(U):Y.indexOf(V);if(F<0)throw Error("Reopen My presets to see the current list.");B==="delete"?Y.splice(F,1):Y[F]={name:pe,settings:Q}}}catch(U){N(U.message,!0);return}Pe(async()=>(await Be(Y),()=>{B==="save"||B==="replace"?(c.set(l(),pe),L(),t.close(),a.notify(h.temporary?"Preset in this tab only. Export it from My presets.":"Saved \u201C"+pe+"\u201D.")):(B==="rename"&&c.get(l())===V.name&&c.set(l(),pe),L(),ie())}))},Z("exportPresets").onclick=()=>{let k=JSON.stringify(Ho(h.items),null,2),B=document.createElement("a");B.download="SoftLab-presets.json",B.href=URL.createObjectURL(new Blob([k],{type:"application/json"})),B.click(),setTimeout(()=>URL.revokeObjectURL(B.href),5e3)},Z("importPresets").onclick=()=>Z("presetFile").click(),Z("presetFile").onchange=()=>{let k=Z("presetFile").files[0];Z("presetFile").value="",!(!k||!t.open||u)&&Pe(async()=>{if(k.size>Yl)throw Error("Choose a preset JSON file up to 512 KB.");let B;try{B=JSON.parse(await k.text())}catch{throw Error("Choose a valid SoftLab preset JSON file.")}let V=Zl(h.items,B);return V.added&&await Be(V.items),()=>{ie(),N(V.added?"Imported "+V.added+(V.added===1?" preset.":" presets.")+(V.renamed?" Kept both versions where names matched.":""):"No new presets. Your library is unchanged.")}})};let He;try{He=window.localStorage,He.length}catch{He=null}return h=new vs({storage:He}),j(),{reflect:L,flushBlend:T,finishBlend:I,reflectTime:P,keepPair:()=>l().promoTarget?void 0:l().switchAs??Ie(l())?.id,reset:()=>z(Ri),async connect(k){h=new vs({link:k}),await j()}}}var dm=`#version 300 es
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
}`,um=`#version 300 es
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
}`;function fm(a){let e=a.createProgram();try{for(let[t,n]of[[a.VERTEX_SHADER,dm],[a.FRAGMENT_SHADER,um]]){let i=a.createShader(t);a.shaderSource(i,n),a.compileShader(i),a.attachShader(e,i),a.deleteShader(i)}if(a.linkProgram(e),!a.getProgramParameter(e,a.LINK_STATUS)){let t=a.getAttachedShaders(e).map(n=>a.getShaderInfoLog(n)).join(" ");throw Error("WebGL shader link: "+a.getProgramInfoLog(e)+" "+t)}return e}catch(t){throw a.deleteProgram(e),t}}var jn=a=>new Uint8Array(a.buffer,a.byteOffset,a.byteLength),Wr=class{constructor(e){this.gl=e,this.program=fm(e),e.useProgram(this.program),this.u={};for(let t of["center","rightAxis","upAxis","eyeAxis","scale","mode","cutoff","albedo","accent"])this.u[t]=e.getUniformLocation(this.program,t);e.uniform1i(this.u.albedo,0),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.clearColor(0,0,0,0),this.buffers=[],this.maps=[]}release(){let e=this.gl;this.vao&&e.deleteVertexArray(this.vao),this.compactVAO&&e.deleteVertexArray(this.compactVAO),this.compactVAO=null;for(let t of this.buffers)e.deleteBuffer(t);for(let t of this.maps)e.deleteTexture(t);this.buffers=[],this.maps=[],this.vao=null,this.r=null}buffer(e,t,n=!1){let i=this.gl,s=i.createBuffer();return this.buffers.push(s),i.bindBuffer(e,s),i.bufferData(e,n?t.byteLength:t,n?i.DYNAMIC_DRAW:i.STATIC_DRAW),s}attribute(e,t,n,i=!1,s=!1){let r=this.gl,o=this.buffer(r.ARRAY_BUFFER,t,i);return r.enableVertexAttribArray(e),r.vertexAttribPointer(e,n,s?r.UNSIGNED_BYTE:r.FLOAT,s,0,0),o}texture(e,t,n){let i=this.gl,s=i.createTexture();return this.maps.push(s),i.bindTexture(i.TEXTURE_2D,s),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,e,t,0,i.RGBA,i.UNSIGNED_BYTE,n),s}attach(e){this.release(),this.r=e;let t=this.gl;if(this.vao=t.createVertexArray(),t.bindVertexArray(this.vao),this.position=this.attribute(0,e.world,3,!0),this.normal=this.attribute(1,e.normals,3,!0),this.attribute(2,jn(e.colors),4,!1,!0),this.attribute(3,e.uvs,2),this.mask=this.attribute(4,e.mask,1,!0),this.overlays=this.attribute(5,jn(e.overlay),4,!0,!0),this.overlayVersion=-1,this.previewOverlay=null,this.indices=[this.buffer(t.ELEMENT_ARRAY_BUFFER,e.indices)],e.compact){let s=e.compact;this.compactVAO=t.createVertexArray(),t.bindVertexArray(this.compactVAO),this.stream=this.buffer(t.ARRAY_BUFFER,s.stream,!0);for(let[r,o,c]of[[0,3,0],[1,3,12],[4,1,24]])t.enableVertexAttribArray(r),t.vertexAttribPointer(r,o,t.FLOAT,!1,28,c);this.attribute(2,jn(s.colors),4,!1,!0),this.attribute(3,s.uvs,2),this.previewOverlay=new Uint32Array(s.ids.length),this.previewOverlayBuffer=this.attribute(5,jn(this.previewOverlay),4,!0,!0)}e.previewFaces&&this.indices.push(this.buffer(t.ELEMENT_ARRAY_BUFFER,e.compact?.indices??e.previewIndices.subarray(0,e.previewFaces*3))),this.lines=[];let n=this.texture(1,1,new Uint8Array([255,255,255,255])),i=new Map;for(let{w:s,h:r,begin:o}of e.textures.values())i.set(o,this.texture(s,r,jn(e.tex.subarray(o,o+s*r))));if(this.materials=e.parts.map((s,r)=>e.meta[10*r+3]?i.get(e.meta[r*10+2]):n),this.maskVersion=this.shapeVersion=-1,this.preview=-1,t.getError()!==t.NO_ERROR)throw Error("Insufficient graphics resources")}upload(e,t){let n=this.gl;n.bindBuffer(n.ARRAY_BUFFER,e),n.bufferSubData(n.ARRAY_BUFFER,0,t)}wireIndex(e){if(this.lines[e])return this.lines[e];let t=this.gl,n=this.r,i=e?n.compact?.indices??n.previewIndices.subarray(0,3*n.previewFaces):n.indices,s=new Uint32Array(i.length*2);for(let r=0,o=0;r<i.length;r+=3){let c=i[r],l=i[r+1],h=i[r+2];s[o++]=c,s[o++]=l,s[o++]=l,s[o++]=h,s[o++]=h,s[o++]=c}return this.lines[e]=this.buffer(t.ELEMENT_ARRAY_BUFFER,s)}pass(e,t){let n=this.gl,i=this.u,s=this.r,r=e===3;n.uniform1i(i.mode,e),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,r?this.wireIndex(t):this.indices[t]);let o=null,c=null;for(let l=0;l<s.parts.length;l++){let h=10*l;if(!s.meta[h+6])continue;let d=t?s.previewRanges[2*l]:s.meta[h],u=t?s.previewRanges[2*l+1]:s.meta[h+1];if(!u)continue;let p=this.materials[l];o!==p&&(n.bindTexture(n.TEXTURE_2D,p),o=p),n.uniform1f(i.cutoff,s.meta[h+5]/255),c!==s.meta[h+9]&&(c=s.meta[h+9],c?n.disable(n.CULL_FACE):n.enable(n.CULL_FACE));let f=r?6:3;n.drawElements(r?n.LINES:n.TRIANGLES,u*f,n.UNSIGNED_INT,d*f*4)}}draw(e,t,n,i){let s=this.gl,r=s.canvas,o=this.r,c=this.u;(r.width!==t||r.height!==n)&&(r.width=t,r.height=n),s.clear(s.COLOR_BUFFER_BIT|s.DEPTH_BUFFER_BIT),s.uniform3fv(c.center,e.camera),s.uniform3fv(c.rightAxis,e.right),s.uniform3fv(c.upAxis,e.up),s.uniform3fv(c.eyeAxis,e.eye);for(let l of e.panes){let h=Math.round(l.x*t/e.w);s.viewport(h,0,Math.round((l.x+l.width)*t/e.w)-h,n),s.uniform2f(c.scale,2*e.scale/l.width,2*e.scale/e.h),this.drawPane(e,i,l.original)}}drawPane(e,t,n){let i=this.gl,s=this.r,r=this.u,o=t&&s.compact;i.bindVertexArray(o?this.compactVAO:this.vao);let c=this.original!==n||this.shapeVersion!==s.shapeVersion||this.preview!==t;if(c&&s.e.ch_normals(t,+n),o?(c||this.previewMask!==s.maskVersion)&&(s.e.ch_stream(+n),this.upload(this.stream,o.stream),this.previewMask=s.maskVersion):(c&&(this.upload(this.position,n?s.pose:s.world),this.upload(this.normal,s.normals)),this.maskVersion!==s.maskVersion&&(this.upload(this.mask,s.mask),this.maskVersion=s.maskVersion)),this.overlayVersion!==s.overlayVersion){if(this.upload(this.overlays,jn(s.overlay)),this.previewOverlay){let l=s.compact.ids;for(let h=0;h<l.length;h++)this.previewOverlay[h]=s.overlay[l[h]];this.upload(this.previewOverlayBuffer,jn(this.previewOverlay))}i.uniform3fv(r.accent,s.accent),this.overlayVersion=s.overlayVersion}this.preview=t,this.shapeVersion=s.shapeVersion,this.original=n,e.mode===2&&(i.enable(i.POLYGON_OFFSET_FILL),i.polygonOffset(1,1)),this.pass(e.mode,t),e.mode===2&&(i.disable(i.POLYGON_OFFSET_FILL),i.enable(i.BLEND),i.depthMask(!1),this.pass(3,t),i.depthMask(!0),i.disable(i.BLEND))}};var oc=(a,e,t)=>Math.min(t,Math.max(e,a)),Sh=(a,e)=>a[0]*e[0]+a[1]*e[1]+a[2]*e[2],Ah=()=>document.createElement("canvas");function jr(a,e,t){a.moveTo(...e),a.lineTo(...t)}function Eh(a,e,t,n,i){a.beginPath(),a.arc(e,t,n,0,Math.PI*2),a.fillStyle=i,a.fill()}var Xr=class{constructor(e){this.el=e,this.g=e.getContext("2d"),this.layer=Ah(),this.face=this.layer.getContext("2d"),this.floor=Ah(),this.fg=this.floor.getContext("2d"),this.pointers=new Map,this.resize=new ResizeObserver(()=>{this.dirty=!0,this.floorKey=""}),this.resize.observe(e)}turn(e,t){this.yaw+=e;let n=this.blender?Math.PI/2:1.45;this.pitch=oc(this.pitch+t,-n,n),this.dirty=!0}project(e,t,n){let i=[e-this.camera[0],t-this.camera[1],n-this.camera[2]];return[(this.paneWidth??this.w)/2+Sh(i,this.right)*this.scale,this.h/2-Sh(i,this.up)*this.scale]}eachPane(e,t){for(let{x:n,width:i}of this.panes)e.save(),e.translate(n,0),e.beginPath(),e.rect(0,0,i,this.h),e.clip(),this.paneWidth=i,t(),this.paneWidth=null,e.restore()}updateFloor(){let e=this.fg,t=this.scale;this.floor.width=this.el.width,this.floor.height=this.el.height,e.setTransform(this.dpr,0,0,this.dpr,0,0),this.eachPane(e,()=>{this.grid&&this.gridPane(e,t),this.shadow(0,0,1.4,.94,.7,e)})}gridPane(e,t){if(this.blender){this.blenderFloor(e);return}let n=.52,i=e.createLinearGradient(0,0,0,this.h);i.addColorStop(0,"rgba(133,163,194,.015)"),i.addColorStop(.39,"rgba(133,163,194,.11)"),i.addColorStop(.72,"rgba(133,163,194,.17)"),i.addColorStop(1,"rgba(133,163,194,.025)");let s=Math.abs(Math.sin(this.pitch)),r=Math.min(140,Math.ceil(Math.max(this.w,this.h)/t/Math.max(.1,s)/n)+12),o=r*n;e.lineWidth=.8,e.strokeStyle=i,e.globalAlpha=oc(s*4,0,1),e.beginPath();for(let l=-r;l<=r;++l)jr(e,this.project(l*n,-1.72,-o),this.project(l*n,-1.72,o)),jr(e,this.project(-o,-1.72,l*n),this.project(o,-1.72,l*n));e.stroke(),e.globalAlpha=1;let c=e.createRadialGradient(this.paneWidth*.5,this.h*.56,0,this.paneWidth*.5,this.h*.56,Math.hypot(this.paneWidth,this.h)*.58);c.addColorStop(0,"#fff"),c.addColorStop(.55,"#fffd"),c.addColorStop(1,"#fff0"),e.globalCompositeOperation="destination-in",e.fillStyle=c,e.fillRect(0,0,this.paneWidth,this.h),e.globalCompositeOperation="source-over"}blenderFloor(e){let t=Math.abs(Math.sin(this.pitch)),n=.4*2**Math.round(Math.log2(70/this.scale)),i=t<.001&&Math.min(Math.abs(this.eye[0]),Math.abs(this.eye[2]))<.001,s=Math.abs(this.eye[0])>.99,r=Math.min(180,Math.ceil(Math.hypot(this.w,this.h)/(this.scale*n*(i?1:Math.max(.08,t))))+8),o=r*n,c=(l,h)=>{let d=u=>{if(!i)return this.project(h?u:l,-1.62,h?l:u);let p=h?u:l;return this.project(s?0:p,(h?l:u)-1.62,s?p:0)};jr(e,d(-o),d(o))};e.save(),e.lineWidth=1;for(let l of[!1,!0]){let h=l?"#191919":"#222222";if(!i&&t<.18){let d=this.project(0,-1.62,0)[1],u=e.createLinearGradient(0,d,0,d-o*this.scale*t);u.addColorStop(0,h),u.addColorStop(1,h+"00"),e.strokeStyle=u}else e.strokeStyle=h;if(e.globalAlpha=l?.45:i?.35:.45*oc((t*n*this.scale-2)/7,0,1),!!e.globalAlpha){e.beginPath();for(let d=-r;d<=r;++d)!d||d%5===0!==l||(c(d*n,!0),c(d*n,!1));e.stroke()}}e.globalAlpha=.78;for(let l of[!1,!0])e.strokeStyle=i&&!l?"#557dbe":l&&!(i&&s)?"#a64751":"#5e8c44",e.beginPath(),c(0,l),e.stroke();e.restore()}shadow(e,t,n,i,s,r=this.g){if(this.pitch<.04)return;let o=r,c=this.scale,l=this.project(e,-1.72,t);o.save(),o.transform(this.right[0]*c*n,-this.up[0]*c*n,this.right[2]*c*i,-this.up[2]*c*i,...l);let h=o.createRadialGradient(0,0,0,0,0,1);h.addColorStop(0,"rgba(0,3,8,"+s+")"),h.addColorStop(.44,"rgba(0,3,8,"+s*.72+")"),h.addColorStop(1,"rgba(0,3,8,0)"),o.fillStyle=h,o.fillRect(-1,-1,2,2),o.restore()}axes(){if(this.blender){let i=[[0,1],[2,-1],[1,1]];for(let[s,r]of this.axesButtons.entries()){let[o,c]=i[s],l=this.right[o]*c*32,h=-this.up[o]*c*32,d=this.eye[o]*c;r.style.transform="translate("+l+"px,"+h+"px)",r.style.zIndex=String(10+Math.round(d*8)),r.classList.toggle("axial",Math.abs(d)>.93),r.style.setProperty("--length",Math.hypot(l,h)+"px"),r.style.setProperty("--angle",Math.atan2(-h,-l)+"rad")}return}if(this.w<600||this.h<360)return;let e=this.g,t=60,n=this.h-53;e.save(),e.textAlign="center",e.textBaseline="middle",e.font="600 11px Inter, sans-serif";for(let[i,s,r]of[[2,"#79a8ff","Z"],[0,"#ff887f","X"],[1,"#60e4b6","Y"]]){let o=this.right[i],c=-this.up[i];Math.hypot(o,c)<.18||(e.lineWidth=1.4,e.strokeStyle=s,e.beginPath(),jr(e,[t,n],[t+o*32,n+c*32]),e.stroke(),Eh(e,t+o*32,n+c*32,2,s),e.fillText(r,t+o*47,n+c*47))}Eh(e,t,n,3,"#c1ced7"),e.restore()}};var Ve=a=>document.getElementById(a),cc=(a,e,t)=>Math.min(t,Math.max(e,a)),qr=class extends Xr{constructor(e){super(Ve("rigScene")),this.owner=e,this.mode=0,this.bones=!1,this.grid=!0,this.cursor=Ve("brushCursor"),this.quality="auto",this.gpu=null,this.glCanvas=document.createElement("canvas");for(let t of[this.floor,this.layer,this.glCanvas])t.className="rigLayer",t.setAttribute("aria-hidden","true"),this.el.before(t);this.glCanvas.addEventListener("webglcontextlost",t=>{t.preventDefault(),this.gpu=null,this.useSoftware()}),this.glCanvas.addEventListener("webglcontextrestored",()=>{this.rig&&this.initGraphics()}),this.listen()}attach(e){this.rig=e,this.pointers.clear(),this.drag=null,this.image=this.originalImage=null,this.pickKey=this.overlayKey=null,this.owner.comparison.reset(),this.autoFast=e.f>5e5,this.initGraphics(),this.home()}home(){this.yaw=0,this.pitch=.062,this.zoom=1,this.camera=[0,0,0],this.dirty=!0}magnify(e,t,n=this.h/2){let i=this.zoom;if(this.zoom=cc(i*e,.3,22),this.scale&&t!==void 0){let s=t<this.splitX?this.splitX/2:(this.w+this.splitX)/2;this.pan((t-s)*(1-i/this.zoom),(n-this.h/2)*(1-i/this.zoom))}this.dirty=!0}focus(){let e=this.rig;if(!e.totalSelected)return;let t=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let s=0;s<e.n;++s)if(e.mask[s]>.001)for(let r=0;r<3;r++){let o=e.world[s*3+r];t[r]=Math.min(t[r],o),n[r]=Math.max(n[r],o)}this.camera=t.map((s,r)=>(s+n[r])*.5);let i=Math.max(.1,...n.map((s,r)=>s-t[r]));this.zoom=cc(Math.min(this.fitWidth,this.h)*.59/(i*this.baseScale),.35,16),this.dirty=!0}pan(e,t){this.scale&&(this.camera=this.camera.map((n,i)=>n-(e*this.right[i]-t*this.up[i])/this.scale),this.dirty=!0)}useSoftware(e){this.gpu&&(this.gpu.release(),this.gpu.gl.deleteProgram(this.gpu.program),this.gpu=null),e&&(this.owner.lastError="GRAPHICS",console.warn("Software viewport:",e)),this.glCanvas.hidden=!0,this.layer.hidden=!1,this.pickKey=null,this.dirty=!0}initGraphics(){try{if(!this.gpu){let e=this.glCanvas.getContext("webgl2",{alpha:!0,depth:!0,antialias:!1,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!0});if(!e||e.isContextLost()){this.useSoftware();return}this.gpu=new Wr(e)}this.gpu.attach(this.rig),this.glCanvas.hidden=!1,this.layer.hidden=!0,this.dirty=!0}catch(e){this.useSoftware(e)}}draw(){let e=this.rig,t=this.g,n=this.el.clientWidth,i=this.el.clientHeight;if(!e||!n||!i)return;this.w=n,this.h=i,this.panes=this.owner.comparison.panes(n),this.splitX=this.panes[this.panes.length-1].x,this.fitWidth=Math.min(this.splitX||n,n-this.splitX);let s=this.dpr=Math.min(2,window.devicePixelRatio||1);(this.el.width!==Math.round(n*s)||this.el.height!==Math.round(i*s))&&(this.el.width=Math.round(n*s),this.el.height=Math.round(i*s));let r=Math.cos(this.yaw),o=Math.sin(this.yaw),c=Math.sin(this.pitch),l=Math.cos(this.pitch);this.right=[r,0,-o],this.up=[-o*c,l,-r*c],this.eye=[o*l,c,r*l];let h=this.blender?Math.min(164,Math.max(138,i*.2)):n<=540?154:Math.min(222,i*.354);this.baseScale=Math.min(this.fitWidth*.83/Math.max(1.7,e.size[0]),Math.max(40,i-h-(this.splitX?36:0))/Math.max(1.7,e.size[1])),this.scale=this.baseScale*this.zoom;let d=[n,i,this.splitX,s,this.yaw,this.pitch,this.scale,...this.camera].join(",");this.floorKey!==d&&(this.floorKey=d,this.updateFloor());let u=this.owner.playing||this.drag?.kind==="orbit"||this.drag?.kind==="pan"||this.pointers.size>1||this.owner.comparison.resizing,p=this.quality==="auto",f=u&&(this.quality==="fast"||p&&(!this.gpu||this.autoFast)),m=+(f&&e.previewFaces>0),b=n*i,g=f?280800:u?78e4:155e4;if(this.ratio=Math.min(1920/n,1200/i,u?1:Math.max(1.25,s),Math.sqrt((this.gpu?155e4:g)/b)),this.rw=Math.max(1,Math.round((n-this.splitX)*this.ratio)),this.rh=Math.max(1,Math.round(i*this.ratio)),this.projectionKey=d+","+e.shapeVersion+","+this.ratio,this.gpu){let x=Math.min(s,Math.sqrt((f?92e4:32e5)/b),4096/n,4096/i);try{this.gpu.draw(this,Math.max(1,Math.round(n*x)),Math.max(1,Math.round(i*x)),m)}catch(_){this.useSoftware(_),this.draw();return}}else{let x=this.splitX?Math.max(1,Math.round(this.splitX*this.ratio)):0,_=this.rw,M=this.rh;(this.layer.width!==x+_||this.layer.height!==M)&&(this.layer.width=x+_,this.layer.height=M);for(let w of this.panes){let A=w.original&&x?x:_,S=w.original?"originalImage":"image";(this[S]?.width!==A||this[S].height!==M)&&(this[S]=new ImageData(new Uint8ClampedArray(e.e.memory.buffer,e.e.ch_ptr(12),A*M*4),A,M)),e.e.ch_render(A,M,this.scale*this.ratio,this.yaw,this.pitch,...this.camera,this.mode,m,+w.original),this.face.putImageData(this[S],w.x?x:0,0)}this.pickKey=m||this.owner.comparison.holding?null:this.projectionKey,this.pickRatio=this.ratio}(this.bones||this.overlayKey!==d)&&(this.overlayKey=this.bones?null:d,t.setTransform(s,0,0,s,0,0),t.clearRect(0,0,n,i),this.bones&&this.eachPane(t,()=>this.skeleton()),(this.blender||n>740)&&this.axes());let y=e.soloIndex>=0?m?e.previewRanges[2*e.soloIndex+1]:e.parts[e.soloIndex].faces:m?e.previewFaces:e.f,v=(this.gpu?y:-y)*(this.splitX?2:1);this.info!==v&&(this.info=v,Ve("rigRenderer").textContent=(this.gpu?"WebGL 2":"Software")+" \xB7 "+(this.splitX?"2 \xD7 ":"")+y.toLocaleString("en-US")+" tris",Ve("rigRenderer").title=this.gpu?"WebGL 2 renders the character. The C++ solver runs in WebAssembly.":"WebGL 2 is unavailable. Enable hardware acceleration in your browser for faster playback."),this.dirty=!1}ensurePick(){this.pickKey!==this.projectionKey&&(this.rig.e.ch_render(this.rw,this.rh,this.scale*this.ratio,this.yaw,this.pitch,...this.camera,-1,0),this.pickKey=this.projectionKey,this.pickRatio=this.ratio)}skeleton(){let e=this.g,t=this.rig,n=new C,i=t.bones.map((r,o)=>(t.boneAt(o,n),this.project(n.x,n.y,n.z))),s=Ve("rigPart").value;e.save(),e.lineCap="round";for(let r=0;r<i.length;r++){let o=t.parents[r];o<0||(e.beginPath(),e.moveTo(...i[o]),e.lineTo(...i[r]),e.strokeStyle="#0b141fc9",e.lineWidth=5,e.stroke(),e.strokeStyle=s==="bone:"+r?"#ffbd71":"#c0e5ff",e.lineWidth=2,e.stroke())}for(let r=0;r<i.length;r++)e.beginPath(),e.arc(...i[r],s==="bone:"+r?6:3.1,0,2*Math.PI),e.fillStyle=s==="bone:"+r?"#ffbd71":"#86c8ef",e.fill(),e.lineWidth=1.5,e.strokeStyle="#171e28",e.stroke();e.restore()}hitFace(e,t){return this.owner.comparison.holding||e<this.splitX?-1:(this.ensurePick(),this.rig.e.ch_face(Math.floor((e-this.splitX)*this.ratio),Math.floor(t*this.ratio)))}cursorAt(e,t){this.cursorX=e,this.cursorY=t;let n=this.cursor,i=+Ve("brushSize").value;n.hidden=!1,this.splitX&&n.style.setProperty("--cursor-cut",this.splitX-e+i+"px"),n.style.width=n.style.height=2*i+"px",n.style.transform="translate("+(e-i)+"px,"+(t-i)+"px)";let s=!1;if(this.rig.symmetry&&!this.owner.tuning&&this.owner.tool!=="test"){let r=this.rig.e.ch_mirror_cursor(Math.floor((e-this.splitX)*this.ratio),Math.floor(t*this.ratio));if(r>=0){let o=((r&65535)+.5)/this.ratio-(e-this.splitX),c=((r>>>16)+.5)/this.ratio-t;s=Math.hypot(o,c)>2,n.style.setProperty("--mirrorX",o+"px"),n.style.setProperty("--mirrorY",c+"px")}}n.classList.toggle("mirrored",s)}stroke(e,t){if(e<this.splitX||this.owner.comparison.holding)return;let{e:n}=this.rig;this.ensurePick();let i=Math.floor((e-this.splitX)*this.ratio),s=Math.floor(t*this.ratio),r=+Ve("brushSize").value*this.ratio,o=+Ve("brushFalloff").value/100,c=this.drag.kind==="erase",l=this.drag.kind==="smooth"?n.ch_smooth_brush(i,s,r,+Ve("smoothStrength").value/100,o):n.ch_paint(i,s,r,c?1:+Ve("brushWeight").value/100,+c,o);this.rig.symmetry&&n.ch_mirror_hits()&&(this.drag.matched=!0),l&&(++this.rig.maskVersion,this.dirty=!0,this.drag.changed=!0)}finish(){this.drag&&(this.drag.changed&&(this.owner.commit(this.drag.before),this.rig.updateWeights(),this.owner.refreshCount(),this.rig.symmetry&&!this.drag.matched&&this.owner.notify(this.rig.soloIndex<0?"No opposite match here. Only the brushed side changed.":"No opposite match in this mesh. Turn off Solo mesh to include separate parts.")),this.rig.e.ch_end(),this.drag=null,this.cursor.hidden=!0,this.dirty=!0)}listen(){let e=this.el,t=this.pointers,n=r=>{let o=e.getBoundingClientRect();return[r.clientX-o.left,r.clientY-o.top]},i=()=>{let[r,o]=t.values();return[(r[0]+o[0])/2,(r[1]+o[1])/2,Math.max(1,Math.hypot(r[0]-o[0],r[1]-o[1]))]};e.addEventListener("contextmenu",r=>r.preventDefault()),e.addEventListener("pointerdown",r=>{if(!this.rig||this.owner.comparison.resizing||this.owner.comparison.holding)return;let[o,c]=n(r);if(!t.size&&this.dirty&&this.draw(),r.altKey&&r.button===0){let d=this.hitFace(o,c),u=this.rig.parts.findIndex(p=>d>=p.first&&d<p.first+p.faces);u!==-1&&(Ve("rigPart").value="mesh:"+u,this.owner.solo(),this.owner.notify(this.rig.parts[u].label+" \xB7 Use Select, Add or Remove."));return}if(e.setPointerCapture(r.pointerId),t.set(r.pointerId,[o,c]),t.size>1){this.finish(),this.pinch=i();return}let l=Ve("rigStage").dataset.tool;r.shiftKey||r.button===1?l="pan":(r.button===2||this.hitFace(o,c)<0)&&(l="orbit");let h=this.drag={x:o,y:c,kind:l};if(l==="paint"||l==="erase"||l==="smooth")this.owner.setPlaying(!1),h.before=this.rig.mask.slice(),l==="smooth"&&(h.spacing=Math.max(2,+Ve("brushSize").value*.25),h.untilDab=h.spacing),this.mode===1&&this.owner.display(0),this.stroke(o,c),this.cursorAt(o,c);else if(l==="test"){if(!this.owner.canTest()){this.drag=null;return}let d=this.ratio;this.rig.e.ch_begin((o-this.splitX)*d,c*d,Math.max(42,+Ve("brushSize").value)*d)?(this.owner.playback.interact(),this.owner.setPlaying(!0),this.cursorAt(o,c)):this.owner.tuning?h.kind="orbit":(this.owner.notify("Grab the selected region to pull it."),this.drag=null)}}),e.addEventListener("pointermove",r=>{if(!this.rig)return;this.dirty&&!t.size&&!this.owner.playing&&this.draw();let[o,c]=n(r),l=t.get(r.pointerId);if(e.classList.toggle("reference",o<this.splitX),!l){r.pointerType==="mouse"&&!this.owner.tuning&&this.owner.tool!=="test"&&!this.owner.playing&&this.hitFace(o,c)>=0&&!r.shiftKey?this.cursorAt(o,c):this.cursor.hidden=!0;return}if(t.set(r.pointerId,[o,c]),t.size>1){let u=i();this.pan(u[0]-this.pinch[0],u[1]-this.pinch[1]),this.magnify(u[2]/this.pinch[2],u[0],u[1]),this.pinch=u;return}if(!this.drag)return;if(o<this.splitX&&!["pan","orbit","test"].includes(this.drag.kind)){this.cursor.hidden=!0;return}let h=o-l[0],d=c-l[1];switch(this.drag.kind){case"pan":this.pan(h,d);break;case"orbit":this.turn(-h*.007,d*.007);break;case"test":this.rig.e.ch_pull((o-this.drag.x)*this.pickRatio,(c-this.drag.y)*this.pickRatio),this.cursorAt(o,c);break;case"smooth":{let u=Math.hypot(h,d),p=this.drag.untilDab;for(;p<=u;p+=this.drag.spacing)this.stroke(l[0]+h*p/u,l[1]+d*p/u);this.drag.untilDab=p-u,this.cursorAt(o,c);break}default:{let u=Math.min(24,Math.max(1,Math.ceil(Math.hypot(h,d)/Math.max(3,+Ve("brushSize").value*.38))));for(let p=1;p<=u;p++)this.stroke(l[0]+h*p/u,l[1]+d*p/u);this.cursorAt(o,c)}}});let s=r=>{t.delete(r.pointerId),this.finish()};for(let r of["pointerup","lostpointercapture","pointercancel"])e.addEventListener(r,s);e.addEventListener("pointerleave",()=>this.cursor.hidden=!0),window.addEventListener("blur",()=>{t.clear(),this.finish()}),e.addEventListener("wheel",r=>{r.preventDefault(),this.magnify(Math.exp(-cc(r.deltaY,-180,180)*.00165),...n(r))},{passive:!1})}};var Is=a=>document.getElementById(a),Th="softlab.layout";function Rh(a){let e=document.documentElement,t=a.view,n=Is("rigTools"),i=document.querySelectorAll("[data-switch-view]"),s=document.querySelector('meta[name="theme-color"]'),r=Is("floorGrid"),o=Is("motionClock"),c,l,h,d,u=Promise.resolve();try{l=window.localStorage.getItem(Th)}catch{}function p(){t.floorKey=t.overlayKey=t.pickKey=null,t.cursor.hidden=!0,t.dirty=!0,h=null}function f(m){let b=m!=="classic";t.blender=b,e.dataset.layout=b?"blender":"classic",s.content=b?"#232323":"#101419";for(let y of i){let v=b?"Classic view":"Blender view";y.querySelector("span").textContent=v,y.title="Switch to "+v}let g=Is(b?"brushCursor":"selectedRow");g.parentElement.insertBefore(n,g),t.grid=!b||r.getAttribute("aria-pressed")==="true",a.rig&&a.updateHint(),p()}for(let m of i)m.addEventListener("click",()=>{t.finish();let b=t.blender?"classic":"blender";f(b);try{window.localStorage.setItem(Th,b)}catch{}c&&(u=u.then(()=>c.saveView(b)).catch(()=>{a.rig&&a.notify("View changed for this session. Could not save the layout preference.")}))});r.addEventListener("click",()=>{t.grid=!t.grid,r.setAttribute("aria-pressed",String(t.grid)),p()}),t.axesButtons=[...Is("axisNav").querySelectorAll("button")];for(let[m,b]of t.axesButtons.entries())b.addEventListener("click",()=>{if(!t.eye)return;let g=[t.eye[0],-t.eye[2],t.eye[1]][m]>.9999?-1:1;t.yaw=m===0?g*Math.PI/2:m===1&&g>0?Math.PI:0,t.pitch=m===2?g*Math.PI/2:0,p()});return f(l),{connect(m,b){(b==="classic"||b==="blender")&&(c=m,f(b))},updateClock(){if(!t.blender)return;let b=a.rig.action?.getClip().duration||0,g=b?a.time%b:a.time,y=Math.floor(g*100);y===h&&b===d||(h=y,d=b,o.textContent=(y/100).toFixed(2)+(b?" / "+b.toFixed(2):"")+" s")}}}var R=a=>document.getElementById(a),ue=(a,e)=>R(a).addEventListener("click",e),Ps=["brushSize","brushWeight","brushFalloff","smoothStrength",...Se],Xn=a=>a.toLocaleString("en-US");function Ch(a){let e=R(a),t=+e.value;e.style.setProperty("--fill",100*(t-e.min)/(e.max-e.min)+"%"),e.closest("label").querySelector("output").textContent=a==="brushSize"?t+" px":Nr(a,t)}var Ih=async a=>{let e=await fetch(a);if(!e.ok)throw new Error("Missing "+a+" in the add-on. Reinstall SoftLab from the ZIP.");return e.arrayBuffer()};function ks(a,e,t){let n=document.createElement("option");n.value=t,n.textContent=e,a.append(n)}function Ph(a,e){let t=document.createElement("optgroup");return t.label=e,a.append(t),t}function pm(a,e){for(let t of document.querySelectorAll("[data-"+a+"]"))t.setAttribute("aria-pressed",t.dataset[a]===String(e))}var Kr=class{constructor(){this.busy=!1,this.view=new qr(this),this.comparison=fc(this),Xl(this),this.bind(),this.layout=Rh(this),this.bonePaint=_h(this),this.timeline=th(this),this.playback=nh(this),this.presets=wh(this),this.projects=Ol(this)}notify(e){let t=R("rigNotice");t.textContent=e,t.hidden=!1,clearTimeout(this.timer),this.timer=setTimeout(()=>t.hidden=!0,3600)}status(e,t=!1){R("importMessage").hidden=!e,R("importMessage").textContent=e,R("importMessage").classList.toggle("error",t)}open(e=!1){this.status(""),R("importBox").classList.toggle("opening",e),R("importTitle").textContent=e?"Opening in SoftLab":"Open in SoftLab",R("dismissImport").hidden=!this.rig,R("replaceWarning").hidden=e||!this.regions?.hasWork,R("sampleLinkTip").hidden=e||!this.rig?.blenderLink,R("refreshGlb").hidden=e||!this.rig,R("importBox").open||R("importBox").showModal()}async load(e,t=e?null:"mica",n=!1){let i=t==="mica",s=e?.name||"Mica.glb";if(this.busy)return;this.open(!0),this.busy=!0,R("pickGlb").disabled=R("sampleRig").disabled=!0;let r=this.token=Symbol();try{let o,c;if(n&&(!this.rig||!/\.glb$/i.test(s)))throw Error("Choose the same character re-exported with new animations as a GLB.");if(e&&/\.softlab$/i.test(s)){this.status("Checking project and embedded character\u2026");let g=await Dl(e);if(r!==this.token||!R("importBox").open)return;o=g.project,c=s,s=o.setup.file,e={name:s,size:g.source.byteLength,arrayBuffer:async()=>g.source}}if(e&&!/\.glb$/i.test(e.name))throw new Error("Choose a .glb character or a .softlab project.");if(e?.size>180*1024*1024)throw new Error("Please use a file under 180 MB.");this.status("Reading meshes and skin weights\u2026");let[l,h]=await Promise.all([e?e.arrayBuffer():Ih(s),this.module||Ih("character.wasm").then(g=>WebAssembly.compile(g))]);this.module=h;let d=await kr.load(l,s,h);if(r!==this.token||!R("importBox").open){d.dispose();return}let u;try{if(n){let g=Wl(this.rig,d,this.projects.snapshot());if(g.same){d.dispose(),this.open(),this.status("This GLB is identical. All regions and bakes are already current.");return}if(!jl(g,!!this.rig.blenderLink)){d.dispose(),this.open(),this.status("Animation update cancelled. Your current project is unchanged.");return}o=g.project}u=o?Fl(d,o):new Ai(d)}catch(g){throw d.dispose(),g}this.rig?.blenderLink?.sync?.dispose(),this.releaseBakes?.(),this.rig?.dispose(),this.rig=d,this.timing=null,this.lastError=null,Fs(d),document.title=d.fileName+" \xB7 SoftLab",R("fps").removeAttribute("title");for(let g of["characterApp","status","fps","guide","importGlb","saveProject","bakeGlb","switchView"])R(g).hidden=!1;this.regions=u,this.tool="paint",this.view.attach(d),this.time=0,this.playback.attach(),this.view.bones=!1,R("boneOverlay").disabled=!d.bones.length,R("boneOverlay").setAttribute("aria-pressed","false"),R("rigFileName").textContent=d.fileName,R("rigFileName").title=d.fileName,R("rigInfo").textContent=Xn(d.n)+" vertices \xB7 "+Xn(d.parts.length)+" meshes \xB7 "+Xn(d.bones.length)+" bones";for(let g of Ps)R(g).value=R(g).defaultValue;R("enableRig").checked=!0,R("soloPart").checked=!1,R("rigRate").value=1;let p=R("rigPart");p.replaceChildren();let f=Ph(p,"Meshes");if(d.parts.forEach((g,y)=>ks(f,g.label,"mesh:"+y)),d.bones.length){let g=Ph(p,"Bones \xB7 skin weights");d.bones.forEach((y,v)=>ks(g,y.userData.name||y.name||"Bone "+(v+1),"bone:"+v))}let m=R("rigMotion");m.replaceChildren(),ks(m,"Rest pose","rest"),ks(m,"Test sway","sway");let b=new Map;for(let g of d.clips)b.set(g.name,(b.get(g.name)||0)+1);for(let[g,y]of d.clips.entries()){let v=y.name||"Animation "+(g+1);ks(m,b.get(y.name)>1?g+1+" \xB7 "+v:v,"clip-"+g)}return i&&(p.value="mesh:2",d.partWeights("mesh:2","replace"),this.bonePaint.example()),this.solo(),this.showRegion(),this.regionTab(!1),this.selectTool("paint"),this.display(0),this.setPlaying(!1),this.projects.activate(d,o,c),R("rigPanel").scrollTop=0,R("importBox").close(),R("rigNotice").hidden=!0,i?this.notify("Mica\u2019s belly is selected. Choose Hop and press C to compare."):d.bones.length?d.skipped||d.missingTexture?this.notify("Some textures were unavailable. Using material colours for those parts."):this.notify("Try a body preset in Physics or paint your own region."):this.notify("No skin found. Paint the static surface and preview it with Test sway."),o&&this.notify(n?"Animations updated. Save a new project to keep your changes.":"Project opened. Press Play to resume from the saved pose."),d}catch(o){this.token===r&&R("importBox").open&&(this.lastError="LOAD",this.open(),this.status("Could not open the file. "+o.message,!0))}finally{this.busy=!1,R("pickGlb").disabled=R("sampleRig").disabled=!1}}display(e){this.view.mode=e,pm("display",e),R("weightKey").hidden=e===1,this.view.dirty=!0}selectTool(e){e==="test"&&!this.canTest()||(this.view.drag&&this.view.finish(),this.tool=e,(e!=="test"||this.view.blender)&&this.regionTab(!1),this.updateHint(),R("opacityRow").hidden=e!=="paint",R("smoothRow").hidden=e!=="smooth",R("falloffRow").hidden=R("symmetryRow").hidden=e==="test",R("toolTipText").hidden=e!=="test",R("radiusCaption").textContent=e==="test"?"Grab radius":"Brush radius",R("brushSize").setAttribute("aria-label",R("radiusCaption").textContent),e==="test"?(this.display(1),this.rig.totalSelected&&this.setPlaying(!0)):(this.setPlaying(!1),this.view.mode===1&&this.display(0)),this.view.cursor.hidden=!0,this.view.dirty=!0)}setPlaying(e){this.playing=e,this.playback?.playing(e),this.acc=0,this.last=this.fpsSince=performance.now(),this.frames=0,this.simMs=0,this.viewMs=0,R("rigPlay").innerHTML=Li(e?"pause":"play"),R("rigPlay").setAttribute("aria-label",e?"Pause":"Play"),R("status").classList.toggle("paused",!e),this.view.dirty=!0,R("state").textContent=e?"Running":"Paused",R("fps").textContent="\u2014 FPS"}updateHint(){let e=this.rig.totalSelected&&this.regions.current.enabled&&R("enableRig").checked,t=this.tuning?e?"test":"orbit":this.tool;R("rigStage").dataset.tool=t;for(let s of R("rigTools").querySelectorAll("button"))s.setAttribute("aria-pressed",String(s.dataset.tool===(this.view.blender?t:this.tool))),s.dataset.tool===this.tool&&(R("toolName").textContent=s.textContent);let n={test:"Pull the selected region",paint:"Paint on the model",erase:"Erase on the model",smooth:"Brush over an edge to blend weights",orbit:"Drag to orbit"},i=this.rig.symmetry&&(t==="paint"||t==="erase"||t==="smooth");R("rigHint").textContent=(i?"X Symmetry  \xB7  ":"")+n[t]+(t==="orbit"?"":"  \xB7  Drag background to orbit")+"  \xB7  Shift + drag to pan",this.comparison.active&&(R("rigHint").textContent=t==="orbit"?"Orbit either view  \xB7  Shift + drag to pan  \xB7  C to close comparison":(i?"X Symmetry  \xB7  ":"")+n[t]+" on the right  \xB7  Orbit on the left  \xB7  C to exit"),this.comparison.holding&&(R("rigHint").textContent="Original animation  \xB7  Release to return")}regionTab(e){this.tuning=e,this.updateHint(),this.view.cursor.hidden=!0,R("regionSelection").hidden=e,R("regionPhysics").hidden=!e,R("editWeights").setAttribute("aria-pressed",String(!e)),R("editPhysics").setAttribute("aria-pressed",String(e))}showRegion(){let e=this.regions,t=e.current;R("brushSymmetry").checked=t.parameters.brushSymmetry;for(let o of Ps)R(o).value=t.parameters[o];this.parameters(),R("characterApp").style.setProperty("--activeRegion",t.color),R("weightName").textContent=t.name,R("physicsName").textContent=t.name,R("physicsName").title=t.name;let n=R("regionList"),i=n.scrollTop;n.replaceChildren();for(let[o,c]of e.items.entries()){let l=e.index===o,h=document.createElement("div");h.className="regionRow"+(l?" chosen":""),h.style.setProperty("--swatch",c.color);let d=document.createElement("button");d.className="selectRegion",d.setAttribute("aria-pressed",String(l)),d.setAttribute("aria-label","Select "+c.name),d.title=c.name;let u=document.createElement("span"),p=document.createElement("span");if(u.className="regionLabel",u.textContent=c.name,p.className="regionCount",d.append(u,p),d.onclick=()=>{l||(this.view.finish(),e.select(o),!this.tuning&&this.tool==="test"&&(!c.enabled||!c.count)&&this.selectTool("paint"),this.showRegion(),n.querySelector(".chosen .selectRegion").focus({preventScroll:!0}))},h.append(d),l)for(let[b,g]of[["Rename","pencil"],["Delete","trash"]]){if(b==="Delete"&&e.items.length===1)continue;let y=document.createElement("button");y.className="regionAction region"+b,y.title=b+" region",y.setAttribute("aria-label",b+" region"),y.innerHTML=Li(g),y.onclick=()=>this.editRegion(b==="Delete"),h.append(y)}let f=document.createElement("label");f.className="toggle",f.title="Enable physics for "+c.name,f.innerHTML='<input type="checkbox" role="switch"><span class="track"></span>';let m=f.firstElementChild;m.setAttribute("aria-label",f.title),m.checked=c.enabled,m.onchange=()=>{if(this.view.finish(),e.enable(o,m.checked),l&&!c.enabled&&this.tool==="test"&&!this.tuning){let b=this.playing;this.selectTool("paint"),this.setPlaying(b)}this.refreshCount()},h.append(f),n.append(h)}n.scrollTop=i;let s=n.children[e.index],r=s.getBoundingClientRect().top-n.getBoundingClientRect().top;r<0?n.scrollTop+=r:r+s.offsetHeight>n.clientHeight&&(n.scrollTop+=r+s.offsetHeight-n.clientHeight),R("addRegion").disabled=e.items.length>=Wt,R("addRegion").title="Create a new empty region (up to "+Wt+")",this.refreshCount()}editRegion(e){this.view.finish();let t=this.regions.current;this.deleting=e,R("regionTitle").textContent=e?"Delete region?":"Rename region",R("regionPrompt").hidden=!e,R("regionPrompt").textContent="Remove \u201C"+t.name+"\u201D and its weights and settings? Other regions will be kept.",R("regionError").hidden=!0,R("confirmRegion").textContent=e?"Delete":"Rename",R("confirmRegion").classList.toggle("danger",e);let n=R("regionName");n.hidden=n.disabled=e,n.value=t.name,R("regionDialog").showModal(),e?R("cancelRegion").focus():n.select()}refreshCount(){let e=this.rig.totalSelected,t=this.regions,n=t.current;this.updateHint(),this.bonePaint.refresh(),R("selectionCount").textContent=Xn(e)+" selected \xB7 "+(100*e/this.rig.n).toFixed(1)+"%",R("clearMask").disabled=R("smoothMask").disabled=R("frameMask").disabled=!e,R("undoMask").disabled=!n.undo.length,R("redoMask").disabled=!n.redo.length;let i=R("enableRig").checked;R("simulatedCount").textContent=i?Xn(t.simulated)+" simulated":"Physics off",R("simulatedCount").title="Unique vertices with physics across all enabled regions",R("regionState").hidden=i&&n.enabled&&!!e,R("regionState").textContent=i?n.enabled?e?"":this.rig.bones.length?"Choose a body preset, or paint in Selection.":"Use Selection to paint this region.":"This region is muted. Use its switch to enable it.":"Turn on All physics to preview your settings.";for(let[s,r]of t.items.entries()){let o=R("regionList").children[s];o.classList.toggle("muted",!r.enabled);let c=o.querySelector(".regionCount");c.textContent=r.enabled?r.count?Xn(r.count):"Empty":"Off",c.title=Xn(r.count)+" selected vertices"}this.view.dirty=!0}commit(e){this.regions.record(e)}modify(e){this.view.finish(),this.setPlaying(!1);let t=this.rig,n=t.mask.slice(),i=t.maskVersion;e(),i===t.maskVersion&&t.updateWeights(),n.some((s,r)=>s!==t.mask[r])&&this.commit(n),this.tool==="test"&&this.selectTool("paint"),this.refreshCount(),this.view.mode===1&&this.display(0)}history(e){this.view.finish(),this.setPlaying(!1),this.regions.history(e),this.tool==="test"&&this.selectTool("paint"),this.refreshCount(),this.display(0)}solo(){let[e,t]=R("rigPart").value.split(":");R("soloPart").disabled=e!=="mesh",e!=="mesh"&&(R("soloPart").checked=!1),this.rig.isolate(R("soloPart").checked?Number(t):-1),this.view.dirty=!0}readPhysics(){let e=this.regions.response(this.regions.current);for(let t of Se){let n=R(t),i=+n.step;n.value=+(Math.round(e[t]/i)*i).toFixed(4),Ch(t)}}showPhysics(){this.readPhysics(),this.bonePaint.refreshBatch(),this.presets.reflect(),this.view.dirty=!0}parameters(e){for(let r of Ps)Ch(r);let t=Object.fromEntries(Ps.map(r=>[r,+R(r).value]));t.brushSymmetry=R("brushSymmetry").checked;let n=t.brushFalloff;R("characterApp").style.setProperty("--brushCore",100-n+"%"),R("brushFalloff").setAttribute("aria-valuetext",n===0?"0%, hard edge":n===100?"100%, soft from the centre":n+"% of the radius");let i=t.brushSize*n/100;this.view.cursor.classList.toggle("feathered",i>=3&&t.brushSize-i>=3);let s=this.regions.current;if(this.regions.animated&&Ie(s))for(let r of Se)t[r]=s.parameters[r];this.regions.setParameters(t,e),this.regions.animated&&this.readPhysics(),this.bonePaint.refreshBatch(),this.presets.reflect(),this.view.dirty=!0}restart(){this.presets.finishBlend(),this.time=0,this.acc=0,this.rig.changeMotion(R("rigMotion").value),this.playback.restart(),this.timeline.sync(),this.view.dirty=!0}canTest(){return this.rig.totalSelected?this.regions.current.enabled?R("enableRig").checked?!0:(this.notify("Enable soft-body physics to test the selection."),!1):(this.notify("Turn on the selected region to test it."),!1):(this.notify("Paint a region or select a part first."),!1)}nudge(){this.canTest()&&(this.playback.interact(),this.rig.e.ch_kick(1.12,3.38,.45),this.setPlaying(!0))}advance(e){if(this.playback.advance(e))return;let t=R("enableRig").checked;this.timeline.advance(e,t)||(this.time+=e/120,this.rig.motion!=="rest"&&this.rig.poseAt(this.time),t?this.rig.e.ch_advance(e):this.rig.e.ch_follow(),this.timeline.position()),++this.rig.shapeVersion,this.view.dirty=!0}frame(e){if(!this.baking)try{if(this.presets.flushBlend(),this.playback.pump())this.acc=0;else if(this.playing){this.acc=Math.min(20,this.acc+mm(e-this.last)*.12*+R("rigRate").value);let t=Math.min(20,Math.floor(this.acc));if(t>0){let n=performance.now();this.advance(t),this.simMs+=performance.now()-n,this.acc-=t}}if(this.last=e,this.view.dirty){let t=performance.now();this.view.draw(),this.layout.updateClock(),this.viewMs+=performance.now()-t,++this.frames}if(this.playing&&e-this.fpsSince>800){let t=this.frames*1e3/(e-this.fpsSince);this.frames&&(this.timing={fps:t,sim:this.simMs/this.frames,draw:this.viewMs/this.frames,panes:this.comparison.active?2:1}),R("fps").textContent=Math.round(t)+" FPS",this.frames&&(R("fps").title="CPU time per frame \xB7 Animation and physics "+(this.simMs/this.frames).toFixed(1)+" ms \xB7 Drawing and submission "+(this.viewMs/this.frames).toFixed(1)+" ms. GPU execution and display time are excluded.");let n=Math.min(46,90*+R("rigRate").value);this.view.quality==="auto"&&t<n&&(this.view.autoFast=!0),this.frames=0,this.simMs=0,this.viewMs=0,this.fpsSince=e}}catch(t){this.view.dirty=!1,this.playback.cancel(),this.setPlaying(!1),this.lastError="PREVIEW",this.notify("Preview stopped. "+t.message),console.error(t)}}save(){this.view.finish();let e=this.rig,t={...this.regions.save(),motion:e.motion,rate:R("rigRate").value,enabled:R("enableRig").checked},n=document.createElement("a");n.download=e.fileName.replace(/\.glb$/i,"")+".softlab.json",n.href=URL.createObjectURL(new Blob([JSON.stringify(t)],{type:"application/json"})),n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),5e3)}async restore(e){let t=this.rig;try{if(e.size>2097152+Wt*4*Math.ceil(4*t.n/3))throw Error("Choose a SoftLab setup JSON.");let n=JSON.parse(await e.text());if(this.rig!==t||!t||R("bakeDialog").open)return;this.view.finish(),this.regions.load(n),this.projectBake.restore(null),this.showSetup(n),this.projects.edited(),this.notify("Setup loaded. Press play to preview.")}catch(n){this.notify(n.message)}}showSetup(e){if(this.setPlaying(!1),this.selectTool("paint"),this.display(0),R("enableRig").checked=e.enabled!==!1,[...R("rigMotion").options].some(t=>t.value===e.motion))R("rigMotion").value=e.motion;else if(this.regions.blendTracks.length){let t=[...R("rigMotion").options],n=t.find(i=>i.value.startsWith("clip-")&&Rt(this.rig,i.value))||t.find(i=>Rt(this.rig,i.value));n&&(R("rigMotion").value=n.value)}[...R("rigRate").options].some(t=>t.value===e.rate)&&(R("rigRate").value=e.rate),R("soloPart").checked=!1,this.solo(),this.showRegion(),this.restart()}bind(){yh(this),ue("editWeights",()=>{this.view.finish(),this.tool==="test"&&(!this.regions.current.enabled||!this.rig.totalSelected||!R("enableRig").checked)&&this.selectTool("paint"),this.regionTab(!1)}),ue("editPhysics",()=>{this.view.finish(),this.regionTab(!0)}),ue("regionGuide",()=>R("rigHelp").showModal()),ue("addRegion",()=>{this.view.finish(),this.regions.add(),this.selectTool("paint"),this.showRegion(),this.notify("Choose a body preset in Physics to auto-paint, or use a brush.")}),ue("cancelRegion",()=>R("regionDialog").close()),R("regionForm").onsubmit=t=>{t.preventDefault();try{this.deleting?this.regions.remove():this.regions.rename(R("regionName").value)}catch(n){R("regionError").textContent=n.message,R("regionError").hidden=!1;return}R("regionDialog").close(),!this.tuning&&this.tool==="test"&&(!this.regions.current.enabled||!this.regions.current.count)&&this.selectTool("paint"),this.showRegion()},R("rigQuality").onchange=()=>{this.view.quality=R("rigQuality").value,this.view.autoFast=this.rig.f>5e5,this.view.dirty=!0,this.frames=0,this.simMs=0,this.viewMs=0,this.fpsSince=performance.now()},ue("importGlb",()=>this.open()),ue("pickGlb",()=>R("glbFile").click()),ue("sampleRig",()=>this.load(null,"mica")),ue("dismissImport",()=>{this.rig&&R("importBox").close()}),R("importBox").addEventListener("cancel",t=>{this.rig||t.preventDefault()}),R("importBox").addEventListener("close",()=>this.token=null),R("glbFile").onchange=t=>{let n=t.target.files[0];t.target.value="",n&&this.load(n)},ue("loadSetup",()=>R("jsonFile").click()),R("jsonFile").onchange=t=>{let n=t.target.files[0];t.target.value="",n&&this.restore(n)},ue("saveSetup",()=>this.save()),ue("guide",()=>R("rigHelp").showModal()),ue("closeRigHelp",()=>R("rigHelp").close());for(let t of document.querySelectorAll("[data-tool]"))t.onclick=()=>this.selectTool(t.dataset.tool);for(let t of document.querySelectorAll("[data-display]"))t.onclick=()=>{this.comparison.chooseMode(),this.display(+t.dataset.display)};ue("boneOverlay",()=>{this.view.bones=!this.view.bones,R("boneOverlay").setAttribute("aria-pressed",this.view.bones),this.view.dirty=!0}),ue("rigFit",()=>this.view.home()),ue("rigIn",()=>this.view.magnify(1.28)),ue("rigOut",()=>this.view.magnify(1/1.28)),ue("frameMask",()=>this.view.focus()),ue("undoMask",()=>this.history(!1)),ue("redoMask",()=>this.history(!0)),ue("clearMask",()=>this.modify(()=>this.rig.mask.fill(0))),ue("smoothMask",()=>this.modify(()=>this.rig.e.ch_smooth()));for(let[t,n]of[["replacePart","replace"],["addPart","add"],["removePart","subtract"]])ue(t,()=>this.modify(()=>this.rig.partWeights(R("rigPart").value,n)));R("rigPart").onchange=R("soloPart").onchange=()=>this.solo(),R("rigMotion").onchange=()=>{this.restart(),this.setPlaying(!0)},R("enableRig").onchange=()=>{this.view.finish(),this.regions.notifyChange(),this.rig.e.ch_reset(),this.playback.resume(),this.refreshCount(),++this.rig.shapeVersion,this.view.dirty=!0};for(let t of Ps)R(t).oninput=()=>this.parameters(Se.includes(t)?this.presets.keepPair():void 0);R("brushSymmetry").onchange=()=>{this.view.finish(),this.parameters(),this.updateHint(),this.view.cursor.hidden||this.view.cursorAt(this.view.cursorX,this.view.cursorY),this.rig.symmetry&&!this.rig.mirrorPairs&&this.notify("No matching left and right vertices found. Strokes will stay on one side.")},ue("rigPlay",()=>this.setPlaying(!this.playing)),ue("rigStep",()=>{this.playback.step(1)||(this.setPlaying(!1),this.advance(1))}),ue("rigRestart",()=>this.restart()),ue("nudge",()=>this.nudge()),ue("resetRig",()=>{this.presets.reset(),this.notify("Physics reset for "+this.regions.current.name+".")}),document.addEventListener("dragover",t=>{t.dataTransfer.types.includes("Files")&&(t.preventDefault(),R("dropOverlay").hidden=!!document.querySelector("dialog[open]"),R("pickGlb").classList.add("dragging"))});let e=()=>{R("dropOverlay").hidden=!0,R("pickGlb").classList.remove("dragging")};document.addEventListener("dragleave",t=>{t.relatedTarget||e()}),document.addEventListener("drop",t=>{if(t.preventDefault(),e(),R("regionDialog").open||R("bakeDialog").open||R("presetDialog").open||R("boneDialog").open)return;let n=t.dataTransfer.files[0];if(n){if(this.rig&&/\.json$/i.test(n.name)){this.restore(n);return}if(this.regions?.hasWork&&!R("importBox").open){this.open(),this.status("Drop the file here again to replace the current project.");return}this.load(n)}}),window.addEventListener("keydown",t=>{if(!this.rig||document.querySelector("dialog[open]")||t.altKey||t.target===R("keySeconds")||t.target===R("previewTime"))return;let n=t.key.toLowerCase();if(n==="escape"&&this.playback.cancel()){t.preventDefault();return}if(t.ctrlKey||t.metaKey){if(n==="s"||n==="o"){t.preventDefault(),t.repeat||R(n==="s"?"saveProject":"importGlb").click();return}(n==="z"||n==="y")&&(t.preventDefault(),R(n==="y"||t.shiftKey?"redoMask":"undoMask").click());return}let i=t.target===R("rigMotion")&&(n==="c"||n==="o");if(t.target.matches("select")&&!i||n===" "&&t.target.matches("button,input,summary")&&t.target!==R("motionScrub")&&t.target!==R("keyTime"))return;if(["c","o","escape"].includes(n)){t.preventDefault(),i&&R("rigScene").focus({preventScroll:!0}),this.comparison.key(t);return}["1","2","3"].includes(n)&&this.comparison.chooseMode();let s={b:()=>this.selectTool("paint"),e:()=>this.selectTool("erase"),s:()=>this.selectTool("smooth"),x:()=>{!t.repeat&&!this.tuning&&this.tool!=="test"&&!this.view.drag&&R("brushSymmetry").click()},t:()=>this.selectTool("test"),n:()=>this.nudge(),f:()=>this.view.home(),r:()=>this.restart()," ":()=>this.setPlaying(!this.playing),".":()=>R("rigStep").click(),",":()=>this.playback.step(-1),1:()=>this.display(0),2:()=>this.display(1),3:()=>this.display(2),"?":()=>R("rigHelp").showModal(),"=":()=>this.view.magnify(1.2),"+":()=>this.view.magnify(1.2),"-":()=>this.view.magnify(1/1.2)}[n];s&&(t.preventDefault(),s())})}};function mm(a){return Math.min(100,Math.max(0,a))}Mh();var Jt=new Kr;function kh(a){Jt.rig&&Jt.frame(a),requestAnimationFrame(kh)}document.addEventListener("visibilitychange",()=>{Jt.last=Jt.fpsSince=performance.now(),Jt.frames=Jt.acc=0});requestAnimationFrame(kh);uc(Jt).catch(a=>{Jt.open(),Jt.status(a.message,!0)});})();
