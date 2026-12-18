"""Check generated masters and browser print proofs without changing their bytes."""
import importlib.util,json
from pathlib import Path
from PIL import Image

ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('print_quality',ROOT/'scripts/print-quality/print_quality.py')
quality=importlib.util.module_from_spec(spec);spec.loader.exec_module(quality)
artifacts=ROOT/'artifacts/color-learn'
content=json.loads((ROOT/'src/app/creative/content.json').read_text(encoding='utf-8'))
master_count=sum(1+len(b['pageIds'])+len(b['keySvgs']) for b in content['books'])
assert len(content['pages'])==57 and master_count==69,'Incomplete publication'
book_counts={b['id']:1+len(b['pageIds'])+len(b['keySvgs']) for b in content['books']}
files=[(ROOT/'public/color-learn'/f'activity-books-{paper}.pdf',paper,master_count) for paper in ['letter','a4']]
for name in ['aethera-k-2-letter','aethera-3-5-letter','aethera-6-8-letter','aethera-9-12-letter','offline-a4','colored-a4','custom-book-a4','legacy-letter','legacy-native300','archived-letter','worksheet','certificate']:
    count=book_counts[name.removesuffix('-letter')] if name.startswith('aethera') else book_counts[content['books'][3]['id']] if name=='offline-a4' else 4 if name=='custom-book-a4' else 2 if name=='worksheet' else 1
    files.append((artifacts/f'verified-{name}.pdf','a4' if 'a4' in name else 'letter',count))
for paper in ['letter','a4']:
    files.append((ROOT/'public/color-learn'/f'art-studio-{paper}.pdf',paper,10))
for path in sorted(artifacts.glob('verified-art-*.pdf')):
    files.append((path,'a4' if '-a4-' in path.name else 'letter',1))
summary=[]
for path,paper,count in files:
    assert path.exists(),f'Missing browser proof: {path}'
    report=quality.preflight(path,'coloring',paper)
    (artifacts/f'{path.stem}-preflight.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
    assert len(report['pages'])==count,(path,len(report['pages']),count)
    assert not report['failures'],(path,report['failures'])
    # A legacy thumbnail honestly retains its native pixels, placed at 300 PPI.
    if path.stem=='verified-legacy-native300':
        assert report['images'] and min(i['effective_ppi'] for i in report['images'])>=299.99
    elif path.stem not in ['verified-worksheet','verified-certificate']:
        assert not report['images'],f'Unexpected raster in vector studio proof: {path}'
    summary.append({'file':str(path.relative_to(ROOT)),'pages':count,'paper':paper,'status':report['technical_status'],'images':len(report['images']),'minimumPpi':min((i['effective_ppi'] for i in report['images']),default=None),'warnings':len(report['warnings'])})
png=Image.open(artifacts/'verified-600-ppi.png');assert png.size==(5100,6600),png.size
result={'status':'PASS','pdfs':summary,'pngPixels':list(png.size),'limits':'Technical inspection; physical printer proof and actual Safari/iOS devices were not tested.'}
(artifacts/'print-preflight-summary.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
print(json.dumps(result,indent=2))
