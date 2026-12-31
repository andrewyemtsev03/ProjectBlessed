// The Tyrant at a lone spot of a place to roam. His fight: fight-tyrant.js. Leash, patience and what wakes him: design/shore/DINOSAURS.md, section 2
export default{id:'tyrant',name:'The Tyrant',leash:26,patience:5,sees:11,view:'far',low:true,clock:true,load:()=>import('./fight-tyrant.js'),settle:(M,at,back)=>M.settle(at,back),homeward:M=>M.homeward(),may:M=>M.f.state==='hunt'};
