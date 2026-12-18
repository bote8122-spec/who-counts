"""Synthetic records only. No measurements from learners."""
import contextlib,io,json,tempfile,unittest
from pathlib import Path
import pilot

class Checks(unittest.TestCase):
    def setUp(self):
        f=tempfile.TemporaryDirectory()
        self.addCleanup(f.cleanup)
        self.root=Path(f.name)
        self.roster=self.root/'assigned.csv'
        self.roster.write_text('code,arm\nTEST01,A\nTEST02,B\n',encoding='utf8')
        self.rows={'E':(50,'-'),'Q1':(26,'P'),'Q2':(40,'S'),'T1':(6,'P'),'T2':(4,'S'),'Audit':('1','per'),'D1':(8,'P'),'D2':(7,'S')}
    def add(self,v,h=48,name=None):
        start=10000+h*3600000 if v==2 else 100
        record=dict(code='TEST01',arm='A',mode='pilot',version='1.0',start=start,end=start+9900,visit=v,
          answers={i:dict(value=x,method=m) for i,(x,m) in self.rows.items()},diagnosis='fit',labStart=500,testStart=800)
        (self.root/(name or str(v)+'.json')).write_text(json.dumps(record))
    def report(self):
        s=io.StringIO()
        with contextlib.redirect_stdout(s):
            pilot.summary(self.roster,self.root)
        return s.getvalue()
    def test_window(self):
        self.add(1)
        for h in [42,48,54,41.999,55]:
            self.add(2,h)
            self.assertIn('matched in window '+str(int(42<=h<=54))+'/1',self.report())
    def test_weights(self):
        self.rows['T1']=(6,'S')
        self.add(1)
        r=self.report()
        self.assertIn('primary 0/1',r)
        self.assertIn('number-only T1+T2 1/1',r)
        self.assertIn('weights-only T1+T2 0/1',r)
    def test_duplicate(self):
        self.add(1); self.add(1,name='copy.json')
        with self.assertRaises(ValueError):self.report()
    def test_missing(self):
        self.assertIn('received 0 primary 0/1',self.report())
        self.assertIn('delayed pass / in-window NA',self.report())
    def test_ignore_practice(self):
        (self.root/'demo.json').write_text('{"mode":"practice"}')
        self.assertIn('Skipped non-pilot file',self.report())

if __name__=='__main__':unittest.main()
