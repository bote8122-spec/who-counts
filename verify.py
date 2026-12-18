"""Independent numerical checks. Run with Python 3.10 or later, no dependencies."""
from fractions import Fraction as F
from itertools import product
from collections import Counter

def check():
    # Results in percentage points, represented exactly.
    counts=Counter()
    for n, a, b in product(range(5,100,5),range(0,101,20),range(0,101,20)):
        u,v=F(n*a,100),F((100-n)*b,100)
        assert u.denominator==v.denominator==1
        p=u+v
        s=F(a+b,2)
        assert p-s==(F(n,100)-F(1,2))*(a-b)
        assert (p==s)==(n==50 or a==b)
        counts['same' if p==s else 'different']+=1
    assert counts=={'same':144,'different':540}
    print('Two-store synthetic tables',dict(counts))
    for k in range(11):
        a,b=F(k,100),F(10-k,900)
        assert (a==b)==(k==1)
        assert 8*a+18*b==F(20+6*k,100)
    print('Two-store draws',11)
    totals=Counter()
    half=[]
    for a in range(13):
        for b in range(13-a):
            c=12-a-b
            chances=(F(a,120),F(b,480),F(c,120))
            p=sum(x*n for x,n in zip(chances,(8,20,2)))
            fair=len(set(chances))==1
            assert (p==F(1,2))==(a==c)
            assert fair==((a,b,c)==(2,8,2))
            if p==F(1,2):
                half.append((a,b,c))
            totals['triples']+=1
            totals['half']+=int(p==F(1,2))
            totals['fair']+=int(fair)
    assert totals==dict(triples=91,half=7,fair=1)
    print('Three-store audit',dict(totals))
    print('All 50% draws',half)
    for n,a,m,b,p,s in [(20,12,60,4,6,8),(30,6,10,2,5,4),
                         (15,10,5,2,8,6),(90,2,10,12,3,7)]:
        assert F(n*a+m*b,n+m)==p and F(a+b,2)==s and s!=p
    print('Transfer keys verified',4)

if __name__=='__main__':
    check()
