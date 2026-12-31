"""Use the same boarding apron for the renderer, physical objects and action cues."""
def align_entries(js, once, touch):
    def edit(old, new):
        nonlocal js
        js = once(js, old, new)

    populate, track, roads, abs_fn, point, edge, scene = (
        ('Xb','kv','QT','T0','k1','o1','A') if touch else
        ('Eb','fv','VT','x2','P1','s1','F'))
    # Stage is prepared either on direct start or during the preceding ride.
    # The last of eight visits ends on foot and still draws all its obstacles.
    for station, final in [('t','this.finalStation'), ('t+1','this.visited.length===7')]:
        call = f'{populate}({track}({station},this.random))'
        edit(call,call[:-1]+','+final+')')
    edit(f'function {populate}(e){{',f'function {populate}(e,finishOnFoot=false){{')
    edit(f'{roads}(e);for(let t of e.zones)t.people=',
         f'clearBoardingApron(e,finishOnFoot),{roads}(e);for(let t of e.zones)t.people=')
    # Skip the full obstacle including legs, before registerRoad creates boxes.
    marker = 'for(let s of r.pins){let{op:a,style:l}=s;'
    edit(marker, 'for(let s of r.pins){if(s.removed)continue;let{op:a,style:l}=s;')
    # Keep furniture descriptors and the end-of-race dining room intact.
    # Only the active race's dock loses the hidden tables and their occupants.
    seats = 'KC' if touch else 'TC'
    edit(f'return e.id===3&&{seats}(e),e}}',
         f'return e.id===3&&({seats}(e),!finishOnFoot&&clearDiningDock(e)),e}}')
    marker = f'function {roads}(e){{'
    edit(marker, """
function onZipDeck(p,edge){
    const side=Math.abs(p.z-edge.z)
    return (p.x>edge.x-6.5 && side<7.6) || (p.x>edge.x && side<75)
}
function onRideDeck(p,span){
    const side=Math.abs(p.x)
    return (p.z>-.55 && side<span) || (p.z>-7 && side<6)
}
function clearDiningDock(track){
    const room=track.zones[19], edge=track.locate(track.finish-2.8), hidden=new Set()
    room.tables=room.tables.filter(b=>{
        if(!onZipDeck(b,edge))return true
        for(const seat of track.seating.get(b)||[])hidden.add(seat)
        return false
    })
    room.people=room.people.filter(o=>!hidden.has(o))
    room.seats=room.seats.filter(o=>!hidden.has(o))
}
function clearBoardingApron(track,finishOnFoot){
    if(finishOnFoot)return
    const edge=track.locate(track.finish-2.8)
    const c=Math.cos(edge.yaw), s=Math.sin(edge.yaw)
    for(const path of track.zones[19].paths)for(const pin of path.pins){
        const dx=pin.x-edge.x, dz=pin.z-edge.z
        const local={x:c*dx-s*dz,z:s*dx+c*dz}
        if(track.id===3 ? onZipDeck(pin,edge) : onRideDeck(local,track.id===4?17:22))
            pin.removed=true
    }
}
""" + marker)
    edit(f'{point}.x>{edge}.x-6.5&&{abs_fn}({point}.z-{edge}.z)<7.6||{point}.x>{edge}.x&&{abs_fn}({point}.z-{edge}.z)<75',
         f'onZipDeck({point},{edge})')
    for pos,span in [('w1',22),('u1',17)]:
        edit(f'{pos}.z>-.55&&{abs_fn}({pos}.x)<{span}||{pos}.z>-7&&{abs_fn}({pos}.x)<6',
             f'onRideDeck({pos},{span})')
    # An early shortcut can reach the dock before a single prank has fired.
    # Positions on the ride also lack a zone index, so undefined === undefined.
    edit(f'{scene}.punchline?.i===', f'{scene}.punchline&&{scene}.punchline.i===')
    return js
