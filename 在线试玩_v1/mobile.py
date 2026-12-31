"""Memory limit for the frozen V11.2 touch build's static shopping centre."""
from pathlib import Path

def mobile(s):
    def edit(a,b):
        nonlocal s
        if s.count(a)!=1:raise ValueError(a)
        s=s.replace(a,b)
    # Only apply the mobile detail budget to the initial rail and mall. The same
    # drawing helpers also build interactive characters and later stages.
    edit('async function Cc(e){', 'let buildingCity=false;async function Cc(e){buildingCity=true;')
    edit('lc(r),fz(),CR(e,t)','lc(r),fz(),buildingCity=false,CR(e,t)')
    edit('r=bx(i,o,Xy,Yy);','r=buildingCity?null:bx(i,o,Xy,Yy);')
    # Furniture trim uses flat faces in place of eight rings of tiny bevels.
    edit('box(t,n,i,o,r,s,a,l,u=.01){u=Math.min','box(t,n,i,o,r,s,a,l,u=.01){if(buildingCity)return cityBox(this,t,n,i,o,r,s,a,l);u=Math.min')
    edit('let buildingCity=false;',Path('city.js').read_text()+'\nlet buildingCity=false;')
    edit('ball(t,n,i,o,r,s,a=s,l=s,u=10){let f=[];for(let c=0;c<=6;c++){let h=c*Z1/6;', '''ball(t,n,i,o,r,s,a=s,l=s,u=10){let f=[],rows=buildingCity?4:6;
    if(buildingCity)u=Math.min(8,u);
    for(let c=0;c<=rows;c++){let h=c*Z1/rows;''')
    edit('tube(t,n,i,o,r=7){let s=o.map', 'tube(t,n,i,o,r=7){if(buildingCity)r=Math.min(r,5);let s=o.map')
    # Each floor keeps its own atlas. Four slabs on 2F reuse the same canvas.
    edit('function Ew(e,t){let n=document.createElement("canvas"),i=24;', 'function Ew(e,t){let n=document.createElement("canvas"),i=10;')
    # Keep the original canopy silhouettes with fewer leaves and thinner rail tube meshes.
    edit('for(let s=0;s<9;s++){let a=s*2.4+i*19.37','for(let s=0;s<6;s++){let a=s*2.4+i*19.37')
    edit('for(let s=0;s<34;s++){let a=s*2.4+i,l=s/34-.5','for(let s=0;s<6;s++){let a=s*2.4+i,l=s/6-.5')
    edit('new l5(m,f,.085,16)','new l5(m,f,.085,8)')
    edit('new l5(d,f,.16,14)','new l5(d,f,.16,8)')
    # Keep one decoded surface map at a time. The HDR lighting inputs and
    # character texture sets retain the original resolution.
    edit('await Promise.all(Object.entries(window.officeMaps).map(async([r,s])=>{','for(const [r,s] of Object.entries(window.officeMaps)){')
    edit('l=await(a?t:e).loadAsync(s);a?l.mapping','l=await(a?t:e).loadAsync(s);if(!a)cityMap(l);URL.revokeObjectURL(s);a?l.mapping')
    edit('s3[r]=l})),delete window.officeMaps;', 's3[r]=l}delete window.officeMaps;')
    return s
