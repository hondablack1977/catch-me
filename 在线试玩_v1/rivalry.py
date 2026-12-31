"""Hooks for both hash-checked clients. The 120 Hz step also runs in replays."""
from pathlib import Path
root=Path(__file__).parent
def guide(markup,touch,once):
    markup=markup.replace('八站大逃跑　/　V22','损友大作战　/　V13')
    hint='靠近对手，按住漂移蓄力，脚下亮金后松手出招。道具快到时点按漂移反打。贴后借风，跳起踩背。'
    if touch:
        marker='<div class="tablet-help"><b>双人</b>'
        return once(markup,marker,'<div class="tablet-help"><b>损友</b>'+hint+'</div>'+marker)
    marker='<div id="grid"></div>'
    return once(markup,marker,marker+'<p class="duelGuide"><b>双人互坑</b> '+hint+'</p>')

def install(js,touch,once):
    def edit(old,new):
        nonlocal js
        js=once(js,old,new)
    helpers=(root/'friends.mjs').read_text().replace('export function ','function ')
    fx=(root/'friends_fx.js').read_text()
    game,views,sub,impact,clear=('H','n2','M1','M4','xr') if touch else ('G','Q1','R1','m0','i9')
    anchor='this.transferLog=[],this.lock='
    edit(anchor,'friends??=makeRivalry('+clear+'),'+anchor)
    anchor='step(t){if(this.mode!=="run")return;for(let c of this.runners)c.aimBefore=!!'
    edit(anchor,'step(t){if(!this.dual||this.mode!=="run")return this.baseTick(t);for(const r of this.runners)friends.state(r);this.baseTick(t);friends.tick(this,t)}baseTick'+anchor[4:])
    # Match the main renderer, not the secondary worker source string.
    args='p3,M3,G2,F2,D2,C1' if touch else 'ue,xe,Nt,St,Ct,T1'
    marker='p3=class e extends x2{constructor(t=1,n=1,i=1,o=1,r=1,s=1)' if touch else 'ue=class e extends dt{constructor(t=1,n=1,i=1,o=1,r=1,s=1)'
    edit(marker,'getPainter=()=>buddyPainter('+args+'),'+marker)
    pos,angle=('A','M') if touch else ('F','w')
    anchor=f'o.position.set({pos}.x,{pos}.y+.008,{pos}.z),o.rotation.y={angle},'
    edit(anchor,anchor+f't||(drawBuddy??=getPainter())(o,D,{angle}),')
    anchor='T($1)}function y3(Q)' if touch else 'E(P)}function ko(v1)'
    edit(anchor,anchor.replace('}function',f';buddyTips({game},{views})}}function'))
    anchor='catchLine(a1,H.winners.includes(R1))' if touch else 'catchLine(S1,G.winners.includes(X1))'
    edit(anchor,anchor+'+buddyMedal('+('a1' if touch else 'S1')+')')
    # A tie when walking around a guest must follow approach, not seat.
    edit('e.slot===1?-1:1;e.passing=', '(e.buddy?Math.cos(e.heading)<0?-1:1:e.slot===1?-1:1);e.passing=')
    edit('e.passing={e:i,side:e.slot?-1:1}', 'e.passing={e:i,side:e.buddy?Math.cos(e.heading)<0?-1:1:e.slot?-1:1}')
    # Two shoppers can simultaneously separate the same flying rack.
    anchor='let i=e.runners.filter(o=>o.zone==="mall"&&!o.flight);'
    edit(anchor,anchor+'if(i.length===2&&(i[0].p.x<i[1].p.x||i[0].p.x===i[1].p.x&&i[0].p.z<i[1].p.z))i.reverse();')
    edit('serve:!1,owners:', 'serve:!1,returnedBy:null,owners:')
    # Score and return existing physics objects, without a second projectile.
    edit('t.serve&&u<1.34','(t.serve||friends.chair(e,t,o))&&u<1.34')
    edit('t.owners=new Set([o.p])','friends.returned(e,o,t),t.owners=new Set([o.p]),t.parriedBy=t.owners')
    a=impact+'(o,t.vx*.48,t.vz*.48,.52,r?'
    i=js.index(a);j=js.index(')):t.near.has',i)+1
    edit(js[i:j],'!friends.guard(e,o,t)&&'+js[i:j]+'&&friends.credit(e,o,t)')
    a=impact+'(t,n.vx*.4,n.vz*.4,.48,r)'
    edit('if(!'+a+')return!1;', 'if(!i&&(friends.guard(e,t,n)||friends.deflect(e,t,n))||!'+a+')return!1;if(!i)friends.credit(e,t,n);')
    a=impact+'(u,o.vx*.48,o.vz*.48,.46,'+('be' if touch else 'ao')+'[o.role])'
    edit(a,'!friends.guard(e,u,o)&&!friends.deflect(e,u,o)&&'+a+'&&(friends.credit(e,u,o),true)')
    edit('owner:r?.slot,vx:', 'returnedBy:null,owner:r?.slot,vx:')
    edit('age:0,owner:i,active:!0,rebound:!1','age:0,returnedBy:null,owner:i,active:!0,rebound:!1')
    edit('e.stats.pass++','e.stats.pass++,friends.credit(e,i,n)')
    edit('i.owner=s.slot,s.boost=1.43','i.owner=s.slot,s.boost=1.43,s.buddy&&friends.counter(s,"漂移截球！")')
    edit('t.hat=0,','t.hat=0,t.buddy&&friends.counter(t,"蒸笼甩回去！"),')
    # Basket lands during movement. Its caster is the other pet in a duet.
    edit('r.hatAt=e.time,r.hatHeld=', 'r.hatAt=e.time,e.dual&&friends.credit(e,r,{owner:1-r.slot}),r.hatHeld=')
    return '(()=>{\n'+helpers+'\n'+fx+'\nlet drawBuddy,getPainter,friends;\n'+js+'\n})();'
