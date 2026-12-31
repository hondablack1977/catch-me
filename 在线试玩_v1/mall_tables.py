"""Add a walkable upper face to the mall's teal counters in both pinned runtimes."""
def support_tables(js, once, touch):
    gate, floor, entry, name, bird, before = (
        ('r6', 'J3', 'fu', 'S.name', 'G', 'R<I0?25:') if touch else
        ('j4', 'Ge', 'ql', 'A.name', 'W', 'B<A2?25:'))
    def edit(old, new):
        nonlocal js
        js = once(js, old, new)

    # The slab is centered at +1.12 m and .24 m thick. Use the feet height
    # before integration so a descending step can't tunnel through the top.
    marker = 'function '+entry+'(e,t,n){let i=e.p;'
    edit(marker, """
function mallTop(table, feet) {
    return table && !table.jump && feet >= table.y+1.24-1e-6 ? table.y+1.24 : null
}
function mallSupport(x,z,deck,feet) {
    return mallTop("""+gate+"""(x,z,deck),feet) ?? """+floor+"""(x,z,deck)
}
""" + marker)
    orange = 'if(o.jump)return r>=.56||'+gate+'(i.x,i.z,i.deck)===o&&r>=.54;'
    edit(orange, orange+'if(mallTop(o,i.y)!==null)return true;')
    edit('p&&!p.jump&&(this.low=!0),','p&&!p.jump&&mallTop(p,t.y)===null&&(this.low=!0),')
    edit('let y=v+(b?.jump?.57:0);this.grounded=t.y<=y',
         'let y=mallTop(b,i)??(v+(b?.jump?.57:0));this.grounded=t.y<=y')
    edit('e.groundAt=(o,r)=>'+floor+'(o,r,e.p.deck),',
         'e.groundAt=(o,r)=>mallSupport(o,r,e.p.deck,e.p.y),')
    ground = floor+'(C.x,C.z,C.deck)'
    edit(before+ground, before+bird+'?'+ground+':mallSupport(C.x,C.z,C.deck,C.y)')
    edit(r'"\u94BB  /  "+'+name, name+'==="低头避开试香纸"?"试香台 · 跳上或钻过":"跳上 / "+'+name)
    edit(r'if(!l.jump)return l.name+" \xB7 \u6309\u4F4F C"',
         'if(!l.jump&&mallTop(l,e.p.y)===null)return e.low?"保持俯身，避开桌腿":"跳上台面 或 俯身钻过"')
    return js
