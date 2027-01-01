"""0.3.15: no network, user projects or model calls."""
from copy import deepcopy
from pathlib import Path
import json
import shutil
import unittest

import test_sketch
import editions as ed
import local
import preferences
import selection
import workflow


class EditionTests(unittest.TestCase):
    setUp=test_sketch.Sketch.setUp
    save=test_sketch.Sketch.save

    def split(self):
        self.q.SHOTS=[dict(start=0,end=1,seen='A'),dict(start=1,end=2,seen='B')]

    def link(self,name):
        path=self.q.PROJECT/name
        shutil.copy2(self.q.FILES['source'],path)
        return ed.register(self.q,str(path))

    def test_graph_and_cycle(self):
        a=self.link('Episode.mp4')
        b=self.link('Episode-Shampoo.mp4')
        self.assertEqual(ed.catalog(self.q)[b]['parent'],a)
        self.assertEqual(ed.set_parent(self.q,b,a)[b]['relation'],'confirmed')
        with self.assertRaises(ValueError):ed.set_parent(self.q,a,b)
        with self.assertRaises(ValueError):ed.set_parent(self.q,'source',a)
        reopened=local.Project((self.q.PROJECT,None,self.q.FILES['source']))
        self.assertEqual(ed.catalog(reopened)[b]['relation'],'confirmed')
        self.assertEqual(reopened.INITIAL['base'],'source')

    def test_incompatible_and_external(self):
        path=self.q.PROJECT/'short.mp4'
        local.ff(['-f','lavfi','-i','color=size=160x90:rate=24:duration=1','-c:v','libx264',path])
        with self.assertRaises(ValueError):ed.register(self.q,str(path))
        with self.assertRaises(ValueError):ed.register(self.q,'../external.mp4')
        with self.assertRaises(ValueError):ed.thumbnail(self.q,'source',-1)
        with self.assertRaises(ValueError):ed.thumbnail(self.q,'missing',0)
        self.assertTrue(ed.thumbnail(self.q,'source',1,'source').startswith(b'\xff\xd8'))

    def start(self,kind='analysis',ids=(1,),lang='ko',key='source',force=False):
        token,_=ed.contract(self.q,key,kind,lang)
        return ed.job(self.q,dict(key=key,token=token,kind=kind,language=lang,ids=list(ids),force=force))

    def finish(self,job,scene='Actual',wrong=None):
        path=Path(job['path'])
        req=json.loads(path.read_text())
        doc=req['example']
        doc['shots']=[dict(id=s['id'],a=s['a'],b=s['b'],values=dict(scene=scene)) for s in req['shots']]
        if wrong:wrong(doc)
        preferences.write(path.with_name('result.json'),doc)

    def view(self):
        return ed.dispatch(self.q,dict(op='view',language='ko',base='source'))

    def test_returned_shots_and_request_reuse(self):
        self.split()
        job=self.start()
        self.assertEqual(job['path'],self.start()['path'])
        self.assertFalse(self.view()['sides']['source']['records'])
        self.finish(job)
        self.assertTrue(self.start()['cached'])
        only_new=self.start(ids=(1,2))
        self.assertEqual([r['id'] for r in ed.read(Path(only_new['path']))['shots']],[2])
        self.finish(only_new,'Next')
        self.finish(self.start(force=True),'Revised')
        rows=self.view()['sides']['source']['records']
        self.assertEqual([rows[k]['values']['scene'] for k in (1,2)],['Revised','Next'])
        self.assertEqual(ed.recipe_library(self.q,'source','ko')['project'][-1]['count'],2)

    def test_atomic_return_and_binding(self):
        self.split()
        for bad in (lambda r:r.update(token='wrong'),lambda r:r['shots'].pop(),
                    lambda r:r['shots'][0].update(a=-1),lambda r:r['shots'][1].update(id=1),
                    lambda r:r['shots'][0].update(values={'scene':1})):
            self.finish(self.start(ids=(1,2),force=True),wrong=bad)
        info=self.view()
        self.assertEqual(len(info['issues']),5)
        self.assertFalse(info['sides']['source']['records'])

    def test_no_cross_version_or_source_reuse(self):
        a=self.link('A.mp4')
        b=self.link('B.mp4')
        self.finish(self.start(key=a))
        self.assertFalse(ed.describe(self.q,b,'ko')['records'])
        with self.q.FILES[a].open('ab') as f:f.write(b'changed')
        self.assertFalse(ed.describe(self.q,a,'ko')['records'])

    def test_translation_is_keyed_by_text_and_language(self):
        self.split()
        self.finish(self.start('translation'),scene='첫 컷')
        self.assertEqual(self.view()['translations'][1]['values']['scene'],'첫 컷')
        self.assertFalse(self.start('translation',lang='en').get('cached'))
        self.q.SHOTS[0]['seen']='new'
        self.assertFalse(self.view()['translations'])

    def approve(self,level,**kw):
        return ed.publish(self.q,dict(level=level,name='Demo',key='source',shot=1,
            rules={'visual':level},approved=True,**kw))

    def test_scoped_approval_and_reuse(self):
        self.split()
        key=self.p['sketches'][0]['original']
        asset=ed.reference(self.q,dict(asset=key,type='ref',name='Character'))
        link=self.approve('series',assets=[asset])['state']['series']['id']
        self.approve('episode')
        self.approve('shot')
        self.assertIn('shots',ed.approved(self.q,[(23,25)]))
        self.assertNotIn('shots',ed.approved(self.q,[(24,48)]))
        self.q.DATA=self.q.DATA.parent/'second'
        self.assertFalse(ed.approved(self.q,[(0,48)]))
        self.approve('series',link=link)
        active=ed.approved(self.q,[(0,48)])
        self.assertNotIn('episode',active)
        self.assertNotIn('shots',active)
        self.assertTrue(Path(active['series']['references'][0]['file']).is_file())
        ed.publish(self.q,dict(level='series',clear=True))
        self.assertFalse(ed.approved(self.q,[(0,48)]))
        self.assertEqual(len(ed.profiles(self.q)['library']),1)

    def test_unapproved_not_accepted(self):
        with self.assertRaises(ValueError):ed.publish(self.q,dict(level='series',approved=False))
        with self.assertRaises(ValueError):self.approve('series',assets=[dict(key='../file')])
        self.assertFalse(ed.profiles(self.q)['library'])

    def test_only_copied_selection_is_baseline(self):
        q=self.q
        self.approve('episode')
        layers=self.p['sketches'][0]['layers']
        layers.insert(1,dict(deepcopy(layers[0]),id='extra',instruction='Two'))
        ids=['sketch/s1/layer/'+i for i in ('add','extra')]
        def prepare(delta=False):
            return selection.focus(q,q.latest(),'sketch',[],ids,dict(a=12,b=24),delta_only=delta)
        self.save()
        req=prepare()
        self.assertNotIn('deltaCount',prepare())
        self.assertIn('episode',req['data']['approvedRules'])
        workflow.dispatch(q,dict(op='track-selection',version=q.latest(),token=Path(req['path']).parent.name),local.probe)
        self.assertEqual(prepare()['deltaCount'],0)
        with self.assertRaises(ValueError):prepare(True)
        layers[1]['instruction']='Changed'
        self.save()
        self.assertEqual(prepare()['deltaCount'],1)
        subset=prepare(True)['data']
        self.assertEqual([row['part'] for row in subset['changes']],['layer/extra'])
        self.assertTrue(subset['comparison']['changesOnly'])
        self.assertEqual(subset['previousRequest']['token'],Path(req['path']).parent.name)
        layers[-1]['instruction']='new protection'
        self.save()
        self.assertEqual(prepare()['deltaCount'],2)

