import {clothDefaults, looseRole, fabricDefaults, defaultContact} from './surface.js';

// Only fields owned by the selected panel are changed. Painted pins and
// the collision layer are deliberately independent of the material.
export const garments = {
  garment:[
    ['Stretch fit',{clearance:1.5}],
    ['Fitted shirt',{clearance:3}],
    ['Outer jacket',{clearance:6}]
  ],
  skirt:[
    ['Pleated skirt',{clearance:4,pin:14,stiffness:80,damping:38,inertia:66,travel:160}],
    ['Light skirt',{clearance:3,pin:10,stiffness:52,damping:28,gravity:52,inertia:79,travel:220}]
  ],
  dress:[
    ['Day dress',{clearance:4,pin:45,stiffness:66,damping:44,inertia:59,travel:180}],
    ['Flowing gown',{clearance:6,pin:37,stiffness:49,damping:36,gravity:55,inertia:73,travel:285}]
  ],
  cape:[
    ['Heavy cape',{clearance:6,pin:11,stiffness:71,damping:47,gravity:86,inertia:61,travel:240}],
    ['Windblown cape',{clearance:5,pin:9,stiffness:45,damping:30,gravity:47,inertia:85,travel:350,wind:16}]
  ]
};
export const isPanel=role=>role==='garment'||looseRole(role);
export function preset(role,index,old) {
  const selected=garments[role]?.[index];
  if(!selected) return old;
  return {...clothDefaults[role],...selected[1],...(old?.layer!==undefined && {layer:old.layer})};
}
export function recommend(rig,roles,styles=[],matched) {
  let faces=0,vertices=0,largest=0,parts=0,loose=0;
  for(const [i,p] of rig.parts.entries()) {
    if(!isPanel(roles[i]) || styles[i]?.layer===0 || (matched && !matched[i])) continue;
    faces+=p.faces;
    const n=matched ? matched[i] : p.v;
    vertices+=n;largest=Math.max(largest,n);
    ++parts;
    if(looseRole(roles[i])) loose+=n;
  }
  const proxy=!!rig.e.ch_proxy_available();
  // Multiple overlapping panels can be much costlier than one piece
  // of the same size. Only change the suggestion for new setups.
  const layered=parts>=3 && faces>=12000;
  const detail=proxy && largest>=1024 && (layered || faces>=40000 || vertices>=20000) ? 'fast' :
    proxy && largest>=3072 ? 'balanced' : proxy && largest>=1024 && faces>=8000 ? 'fast' : 'full';
  const passes=faces>8000 || vertices>5000 ? 1 : faces>2200 ? 2 : 3;
  const label=({full:'Full mesh',balanced:'Balanced',fast:'Fast'})[detail];
  return {detail,passes,faces,vertices,parts,loose,
    label:label+' · '+passes+(passes===1?' pass':' passes'),
    explanation:vertices.toLocaleString('en-US')+' fabric vertices · '+parts+(parts===1?' part':' parts')};
}
export function guidedContact(rig,prior,q) {
  const c={...defaultContact,...prior,mode:'correct'};
  if(rig.e.ch_fabric_available() && (q.parts>1 || q.loose)) {
    c.fabric={...fabricDefaults,friction:30,...c.fabric,mode:'correct',
      between:q.parts>1,self:!!q.loose,detail:q.detail,passes:q.passes,adaptive:true};
  }
  return c;
}
