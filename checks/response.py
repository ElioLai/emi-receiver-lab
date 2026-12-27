"""Independent integration of the didactic receiver model. Not CISPR certification."""
from verify import *
import verify
import math
def solve(hz,ms,delay):
    # Midpoint exponential method, 2 microseconds. Test periods are multiples of dt.
    dt=.002
    per=round(1000/hz/dt)
    start=per//2 if delay else 0
    charge=math.exp(-dt)
    decay=math.exp(-dt/550)
    damp=math.exp(-dt/100)
    y=z=v=count=0
    for i in range(round(ms/dt)):
        gate=i>=start and (i-start)%per<100
        count+=gate
        next_y=1+(y-1)*charge if gate else y*decay
        z=damp*z+(1-damp)*(y+next_y)/2
        y=next_y
        v=max(v,z)
    return v,count*dt/ms
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    with open_page(b):
        p=verify.p
        max_diff=0
        for hz,ms,delay in [(1,20,0),(2,1000,0),(5,1000,1),(20,50,1),(100,500,0),(200,1000,0),(2,10,1)]:
            got=p.evaluate('(v)=>pulseResponse(v[1],{hz:v[0],delay:v[2]})',[hz,ms,delay])
            q,a=solve(hz,ms,delay)
            max_diff=max(max_diff,abs(got['qp']-q))
            assert abs(q-got['qp'])<.000002,(q,got)
            assert abs(a-got['av'])<1e-9 and got['pk']==int(a>0)
        passed('PASS seven gating cases; max absolute QP envelope error vs numerical reference',round(max_diff,10))
        check("Object.values(cfgDefault()).length>20")
        check("Array.from({length:200},(_,i)=>pulseResponse(1000,{hz:i+1,delay:0})).every(r=>r.qp>=0&&r.qp<=r.pk && r.av>=0&&r.av<=r.pk)")
        check("Math.abs(level(72.065,120,s.site).pk-level(72.125,120,s.site).pk-6)<1e-6")
        check("reduced().length===5")
        check("bestSetup(48.026).v===1&&bestSetup(48.026).az===90&&bestSetup(48.026).h===2.5")
        passed('PASS 200 rates bounded / 6 dB filter edge / manual peak list / independent optimum')
    b.close()
(out/'model.txt').write_text('\n'.join(log),encoding='utf8')
