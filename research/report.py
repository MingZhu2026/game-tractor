"""Validate complete seat pairs and report seed-level uncertainty."""
import sys
from pathlib import Path
from collections import defaultdict
import numpy as np

import json

d=Path(sys.argv[1])
sizes={'screen':(80,9),'tune':(80,6),'confirm':(200,5),'final':(200,5),'release':(250,3),'mixed':(100,3)}
for stage in sys.argv[2:] or sizes:
    n,k=sizes[stage]
    pairs=defaultdict(list)
    for j in range(2):
        for x in (d/f'{stage}{j}.jsonl').read_text().splitlines():
            r=json.loads(x)
            assert r['i']%2==j and type(r['win']) is bool and r['deals']>0
            pairs[r['a'],r['b']].append(r)
    assert len(pairs)==k
    for key,rows in pairs.items():
        rows.sort(key=lambda r:(r['i'],r['side']))
        assert [(r['i'],r['side']) for r in rows]==[(i,s) for i in range(n) for s in (0,1)]
        w=np.array([r['win'] for r in rows]).reshape(-1,2)
        loss,split,win=np.bincount(w.sum(1),minlength=3)
        ci=np.percentile(np.random.default_rng(705).choice(w.mean(1),(10000,n)).mean(1),[2.5,97.5])
        print(stage,*key,w.sum(),n*2,round(100*w.mean(),2),(ci*100).round(2),
              win,split,loss,'seats',*w.sum(0),'deals',sum(r['deals'] for r in rows))
