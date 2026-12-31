"""Lens-only hooks into the two hash-pinned renderers used by the local site."""
from pathlib import Path


def stabilize(js, once, touch):
    def edit(old, new):
        nonlocal js
        js = once(js, old, new)

    # Bind variable names from the respective frozen renderers. Each change
    # must match exactly once, including when moving to a new game version.
    def names(mobile, desktop):
        return (mobile if touch else desktop).split()

    helper = Path(__file__).with_name('chase-camera.js').read_text()
    js = '(()=>{\n' + helper + '\n' + js + '\n})();'
    wrap, ride, delta = names('m3 M w', 'ce w M')
    view, runner, heading, dt, speed, jam, zoom, boom, glance, dx, dz, under, pos, bird, flight, angle, release, cam, shock = names(
        'Q W G1 a1 V3 s2 J1 X9 x7 q9 t3 b7 t2 F1 g1 S8 Y9 R1 f0',
        'v1 Q xt S1 B1 J a1 Qt le Dt nt Ae i1 K V c2 V2 X1 W1')

    for error, tick, rate, transit, viewport, actor in [
        (f'{runner}.heading-{heading}', dt, 11, False, view, runner),
        ('t.heading-e.heading', 'n', 12, False, 'e', 't'),
        ('y.heading-_.heading', delta, 12, True, '_', 'y'),
    ]:
        old = f'{wrap}({error})*(1-Math.exp(-{tick}*{rate}))'
        new = f'followChase({wrap}({error}),{tick},{viewport},{actor})'
        edit(old, f'({ride}?{old}:{new})' if transit else new)

    # Office. Keep the wider split-screen FOV on tablets and computers.
    edit(f'{glance}={jam}*1.08', f'{glance}={jam}*(touchLens?.10:.20)')
    edit(f'{boom}=3.18+{speed}*.071-.8*{jam}', f'{boom}=3.18+{speed}*.071-(touchLens?.24:.48)*{jam}')
    edit(f'3.6*{view}.rush*(1-{zoom})+(O?61:53)+Math.min({speed},12)*.35-16*{zoom}-5*{jam}',
         f'(O?61:touchLens?55:54)+Math.min({speed},12)*(touchLens?.14:.27)'
         f'-(touchLens?8:12)*{zoom}+(touchLens?0:2.4*{view}.rush*(1-{zoom})-2*{jam})')
    for axis in (dx, dz):
        edit(f'{axis}*.59*{under}', f'{axis}*(touchLens?.26:.43)*{under}')
    edit(f'Math.min(1,{pos}.y)*.88', f'Math.min(1,{pos}.y)*(touchLens?.4:.64)')
    edit('s=p1(o/.155)*(1-p1((o-r)/.504))','s=(touchLens?.32:.68)*p1(o/.155)*(1-p1((o-r)/.504))')
    edit(f'{angle}={flight}.yaw-1.29+{release}*1.17', f'{angle}=chaseShot({view},{flight},{heading})')
    edit(f'{bird}.low?.87:1.08', f'{bird}.low?.87:touchLens?1.18:1.12')

    # Mall. Retain clearance probes and keep the chosen shoulder for the attempt.
    shoulder, cosine, sine, minimum, maximum, floor, absolute = names('hz I6 C5 Lm Ac J3 Ow','UR _i vn pm rc Ge gw')
    edit(f'function {shoulder}(e,t,n){{let i=t.flight', f'function {shoulder}(e,t,n,heading){{let i=t.flight')
    edit('for(let s of[-1.29,1.29,-.96,.96]){let a=i.yaw+s',
         'for(let s of mallAngles){let a=heading+s')
    edit('u=Math.cos(a)*n,f=Math.abs(s);for(let c of[0,1.5,3,4.5,6])',
         'u=Math.cos(a)*n,f=Math.abs(Math.sin(i.yaw-a));for(let c of[0,1.5,3,4.5,6])')
    edit(f'e.shotYaw={shoulder}(i,t,g)', f'e.shotYaw={shoulder}(i,t,g,e.heading)')
    edit(f'x.y+1.1,x.z-{cosine}(b)*g', f'x.y+(touchLens?1.23:1.16),x.z-{cosine}(b)*g')
    edit(f'd={minimum}(.83,{maximum}(0,r.y-{floor}', f'd={minimum}(touchLens?.39:.61,{maximum}(0,r.y-{floor}')
    edit(f'o.fov=60+{minimum}(5,{absolute}(t.speed)*.45)-15*a',
         f'o.fov=touchLens?61+{minimum}(2,{absolute}(t.speed)*.18)-8*a:60+{minimum}(4,{absolute}(t.speed)*.34)-12*a')
    edit('m?1.52:0)-(e.lift||0))*(1-Math.exp(-n*13))',
         'm?(touchLens?1.16:1.38):0)-(e.lift||0))*(1-Math.exp(-n*(touchLens?7:10)))')

    # Six other stations. Dedicated ride choreography remains unchanged.
    f, wet, pitch, gap, shot, range_, height, cos, bend, weight, minimum, absolute, camera, hit, sin = names(
        'S n2 v1 L1 L1 S1 Y1 n0 T1 Y1 hm T0 F H1 Q2',
        'A Q1 b1 k1 k1 A1 J1 Je D1 J1 Gp x2 T O1 Xt')
    edit(f'{shot}={f}.yaw-({wet}?1.91:1.28)', f'{shot}=chaseShot(_,{f},_.heading)')
    edit(f'{height}+1.2,{pitch}.z-{cos}({shot})*{range_}', f'{height}+(touchLens?1.32:1.25),{pitch}.z-{cos}({shot})*{range_}')
    edit(f'{pitch}*.59-m1({gap}*.035,-.24,.24)',
         f'touchLens?{pitch}*.34-m1({gap}*.022,-.15,.15):{pitch}*.46-m1({gap}*.029,-.19,.19)')
    dip = f'{range_}-(_.dip||0))*(1-Math.exp(-{delta}*7))'
    edit(dip, dip.replace('*7)', '*(touchLens?4.4:5.6))'))
    edit(f'm1({bend},-.56,.56)*{weight}', f'(touchLens?m1({bend},-.15,.15):m1({bend},-.21,.21))*{weight}')
    fov = f'{minimum}({absolute}(y.speed)*.37,5)-16*D'
    edit(fov, f'({ride}?{fov}:touchLens?{minimum}({absolute}(y.speed)*.18,2)-8*D:{minimum}({absolute}(y.speed)*.3,4)-12*D)')

    # Camera vibration and horizon roll only. Do not alter collision impulses.
    for term, roll, transit in [
        (f'{shock}*.1*Math.sin(66*{runner}.time)', f'{cam}.rotateZ(.018*{runner}.steer*({runner}.drift?.96:.38)+{shock}*.023*Math.cos(49*{runner}.time))', False),
        (f'f*.13*{sine}(t.time*66)', f'o.rotateZ(.02*t.steer+f*.029*{cosine}(t.time*49))', False),
        (f'{hit}*.13*{sin}(v.time*60)', f'{camera}.rotateZ(y.steer*.019+{hit}*.029*{cos}(v.time*55))', True),
    ]:
        keep = f'{ride}?1:' if transit else ''
        edit(term, f'({keep}touchLens?.18:.56)*{term}')
        # Preserve ride banking and the original collision impulse. Reduce steering roll alone.
        method, terms = roll[:-1].split('(', 1)
        steering, shock_term = terms.split('+', 1)
        level = f'touchLens?0:({steering})*.26+({shock_term})*.5'
        edit(roll, method + '(' + (f'{ride}?({terms}):' if transit else '') + level + ')')
    return js
