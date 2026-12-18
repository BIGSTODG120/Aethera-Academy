# Superseded source generator: keep the published illustrated collection intact.
from pathlib import Path as _LegacyPath
import json as _legacy_json
_current_catalog = _LegacyPath(__file__).resolve().parents[2] / 'src/app/creative/content.json'
if _current_catalog.exists() and _legacy_json.loads(_current_catalog.read_text(encoding='utf-8')).get('contentVersion','') >= '2026-12-17.1':
    raise SystemExit('This generator is superseded. Use bun run color-learn:source for the current illustrated books.')

"""Native vector art and separate Letter/A4 page layouts for the implemented studio."""
import runpy,json,re,math,xml.etree.ElementTree as ET
from pathlib import Path
base=runpy.run_path(str(Path(__file__).with_name('build_books.py')))
globals().update({k:v for k,v in base.items() if not k.startswith('__')})
def named(s,label):return '<g aria-label="'+esc(label)+'">'+s+'</g>'
def fine(d,w=1.15):return path(d,w=w)
def fox(x,y,s=1,pose='wave'):
    tail=path('M132 225 C204 250 224 170 182 166 C194 201 163 203 144 197 Z','white')+path('M181 167 Q203 202 179 225')
    body=path('M64 144 Q100 127 136 144 L148 229 Q102 250 52 229 Z','white')+path('M100 145 V230 M65 170 H84 V194 H65 Z M116 170 H135 V194 H116 Z')
    body+=path('M68 237 L63 270 H87 L92 241 M108 242 L113 270 H137 L131 237','white')+rect(51,267,43,20,8)+rect(109,267,43,20,8)
    body+=path('M63 148 Q37 145 25 177 L43 189 L64 172','white')+circle(31,185,13)
    body+=path('M135 150 Q160 137 164 111 L184 117 Q184 159 145 175 Z','white')+circle(174,108,14) if pose=='wave' else path('M135 151 L177 175 L164 193 L135 176 Z','white')+circle(174,187,13)
    return named(g(tail+body+kip(20,5,1)+star(100,214,13),x,y,s),'Kip explorer')
def bush(x,y,s=1):return named(g(path('M0 55 C-10 30 8 16 28 26 C21 -4 64 -11 72 20 C98 4 124 32 111 55 Z','white')+fine('M24 52 Q35 35 49 46 M68 47 Q81 31 95 46'),x,y,s),'Garden foliage')
def tree(x,y,s=1):return named(g(path('M44 105 L42 210 H70 L66 105 Z','white')+path('M5 102 C-14 70 6 35 30 43 C15 0 80 -10 85 30 C122 15 151 66 115 95 C124 117 83 135 65 115 C46 135 13 125 5 102 Z','white')+fine('M55 120 V190 M55 158 L44 144 M55 145 L66 128'),x,y,s),'Canopy and trunk')
def flower(x,y,s=1):
    petals=''.join(f'<ellipse cx="0" cy="-13" rx="7" ry="10" transform="rotate({i*60})" fill="white" stroke="black" stroke-width="1.5"/>' for i in range(6))
    stalk=rect(-1.5,10,3,48,1.5)+path('M-1 38 C-20 39 -28 22 -24 18 C-9 17 -1 27 -1 38 Z','white')+path('M1 47 C18 46 28 30 23 25 C9 25 1 36 1 47 Z','white')
    pot=rect(-17,58,34,10,3)+path('M-13 68 L-10 85 H10 L13 68 Z','white')
    return named(g(stalk+petals+circle(0,0,6)+pot,x,y,s),'Potted flower')
def pebbles(y=392):return ''.join(named(g(path('M0 6 Q10 -5 20 6 Q22 13 0 13 Z','white'),x,y,1),'Path stone') for x in [35,67,108,357,395,442])
def hills():return path('M10 290 Q110 240 205 285 Q338 205 494 290')+fine('M15 315 Q155 275 260 315 Q375 273 490 315')
def pageframe(label='Academy field scene'):
    return named(rect(2,2,500,416,22)+fine('M18 28 V18 H48 M456 18 H486 V48 M18 372 V400 H48 M456 400 H486 V372'),'Illustration frame')
def sky():return named(cloud(33,32,.6)+cloud(383,38,.55)+sun(316,45,18),'Sky')
def pennant(x,y):return named(path(f'M{x} {y} v48 l-28 -24 Z','white'),'Triangle flag')
def shelf(x,y,w=450):return named(rect(x,y,w,12,3)+fine(f'M{x+20} {y+12} v20 M{x+w-20} {y+12} v20'),'Workbench shelf')
def pencil(x,y,s=1):return named(g(path('M0 20 L135 20 L157 31 L135 42 H0 Z','white')+fine('M12 20 V42 M135 20 V42 M12 27 H135 M12 35 H135'),x,y,s),'Drawing pencil')
def console(key,subject):
    # A purposeful illustration surrounds each original technical diagram without obscuring its labels.
    v=pageframe()+named(rect(21,30,462,307,17)+rect(30,39,444,289,10),'Field notebook')
    if key=='measure':
        ruler_length=(100/25.4*72)/.84
        unit=ruler_length/10
        scale_drawing=rect(40,180,ruler_length+20,65,0)
        for i in range(11):
            tick=50+i*unit
            scale_drawing+=path(f'M{tick} 180 V200')+text(tick,228,i,12,False,'middle')
        drawing=scale_drawing+rect(50+2*unit,70,5*unit,55,0)+path(f'M{50+2*unit} 125 V175 M{50+7*unit} 125 V175')+text(50+4.5*unit,50,'board strip',18,True,'middle')+text(252,285,'Centimeter scale / print at 100% actual size',14,False,'middle')
        v+=g(drawing,40,42,.84)
    else:v+=g(scene(key),40,42,.84)
    v+=shelf(22,351,460)+pencil(175,365,1.15)
    if subject in ['science','health','engineering']:
        flask=rect(15,-4,30,7,2)+path('M20 3 V15 L4 45 Q0 55 12 55 H50 Q62 55 58 45 L42 15 V3 Z','white')+path('M9 39 H53')+circle(24,35,3)+circle(37,46,3)
        v+=named(g(flask,34,374,.6),'Model lab flask')
    elif subject in ['reading','social','debate']:
        v+=named(book(31,365,.34),'Field guide')
    elif subject in ['ai','cyber']:
        v+=named(rect(29,366,105,36,8)+circle(49,384,8)+fine('M70 376 H119 M70 384 H105 M70 392 H116'),'Data module')
    elif subject in ['math','money','trades','construction','logistics']:
        v+=named(rect(29,370,115,31,3)+''.join(fine(f'M{x} 371 V{386 if i%2 else 391}') for i,x in enumerate(range(38,140,12))),'Measurement ruler')
    else:v+=named(g(note(40,70),35,370,.55),'Music notation ornament')
    v+=kip(408,344,.48)
    return v
def enhanced(key,subject):
    v=pageframe()
    if key=='shapes':
        v+=named(path('M20 78 Q250 35 484 78'),'Parade banner cord')
        v+=''.join(pennant(x,y) for x,y in [(63,68),(157,55),(251,54),(345,58),(439,68)])
        v+=named(hills(),'Parade skyline')+fox(170,104,.8)+tree(20,170,.6)+bush(371,290,.9)
        v+=named(rect(85,202,10,60,2)+rect(390,201,10,60,2)+circle(90,180,29)+rect(365,140,61,61,9),'Circle and square signs')+pebbles()
    elif key=='kip':
        v+=named(path('M28 140 Q252 -30 476 140 V347 H28 Z','white')+path('M46 143 Q252 0 458 143 M78 144 V345 M425 144 V345'),'Library arch')
        v+=named(''.join(rect(40+i*37,160,25,110-(i%3)*15,3)+fine(f'M{48+i*37} 180 H{57+i*37}') for i in range(3))+shelf(32,280,120),'Library books')
        v+=fox(165,89,.92,'read')+named(book(286,226,.95),'Open storybook')+flower(54,327,.8)+bush(370,340,.8)+pebbles()
        v+=text(385,185,'K k',34,True,'middle')
    elif key=='seed':
        # No mullion passes behind a label, leaf or flower. Every small plant has a complete pot.
        v+=named(path('M34 132 L252 18 L470 132 V397 H34 Z','white')+path('M34 132 H470 M46 132 V383 M458 132 V383'),'Greenhouse glass and frame')
        v+=named(sun(416,59,19),'Sun outside the greenhouse')+named(cloud(53,40,.52),'Cloud outside the greenhouse')
        v+=named(rect(55,385,394,12,3),'Greenhouse shelf')
        v+=named(rect(199,275,112,25,5)+path('M210 300 L223 382 H287 L300 300 Z','white')+path('M255 275 V124')+path('M255 185 C216 191 190 160 199 145 C230 135 251 158 255 185 Z','white')+path('M255 154 C273 118 311 116 320 131 C311 157 273 173 255 154 Z','white'),'Growing plant and complete pot')
        v+=named(rect(65,335,72,48,8)+f'<ellipse cx="101" cy="359" rx="9" ry="6" fill="white" stroke="black" stroke-width="2.2"/>','Seed tray')
        v+=text(101,317,'seed',15,True,'middle')+arrow(145,337,185,300)+flower(400,308,.9)
    elif key=='town':
        v+=sky()+named(path('M22 312 H482 V367 H22 Z','white')+path('M160 165 H211 V312 H160 Z','white'),'Neighborhood roads')
        v+=house(32,151,.75)+house(365,151,.7)+named(rect(219,129,136,174,3)+path('M210 129 L286 77 L364 129 Z','white')+text(287,169,'LIBRARY',15,True,'middle')+book(236,185,.55),'Library')
        v+=bush(36,346,.8)+bush(373,346,.8)+pebbles()+named(fine('M85 314 V366 M293 303 V367 M414 287 V367'),'Footpaths')
    elif key=='habits':
        v+=named(rect(44,35,180,140,10)+fine('M134 35 V175 M44 105 H224')+sun(94,77,20),'Rest room window')
        v+=named(rect(266,73,207,107,12)+path('M276 120 H464 M300 80 V120 M365 80 V120')+path('M282 181 V213 M455 181 V213'),'Resting bed')
        v+=named(sprout(54,166,1.25),'Sprout')+named(rect(291,276,170,84,12),'Break table')
        v+=named(path('M323 216 H371 L366 276 H328 Z','white')+path('M327 235 H369'),'Cup of water')+flower(443,230,.54)+pebbles()
        v+=text(373,57,'REST + RESET',16,True,'middle')
    elif key=='coins':
        v+=named(path('M22 86 L48 27 H456 L482 86 Z','white')+path('M22 86 Q48 116 74 86 Q100 116 126 86 Q152 116 178 86 Q204 116 230 86 Q256 116 282 86 Q308 116 334 86 Q360 116 386 86 Q412 116 438 86 Q460 113 482 86')+path('M24 104 V354 M480 104 V354'),'Coin market canopy')
        v+=kip(178,77,.91)+shelf(24,200,456)
        v+=''.join(named(coin(x,270,n,44),label+' coin symbol')+text(x,341,label,15,True,'middle') for x,n,label in [(66,1,'penny'),(190,5,'nickel'),(314,10,'dime'),(438,25,'quarter')])
        v+=text(252,387,'Symbols, not true coin sizes',13,False,'middle')
    elif key=='listen':
        v+=sky()+named(path('M25 328 Q252 278 480 328'),'Garden path')+tree(13,134,.5)+tree(425,134,.5)
        v+=fox(65,113,.72,'read')+fox(298,113,.72)+bubble(174,91,150,62,'May I have a turn?')
        v+=arrow(193,359,313,359)+bush(16,346,.65)+bush(418,346,.65)+text(252,399,'Pause. Listen. Take turns.',17,True,'middle')
    elif key=='beat':
        v+=named(path('M20 78 Q252 8 484 78 V357 H20 Z','white')+path('M35 85 Q75 180 35 300 M469 85 Q429 180 469 300'),'Music room curtains')
        v+=named(rect(76,90,350,95,14),'Beat board')+''.join(named(circle(x,137,30),'Beat '+str(i+1))+text(x,144,i+1,23,True,'middle') for i,x in enumerate([119,208,297,386]))
        v+=named(path('M102 285 L105 345 Q173 371 240 345 L244 285 Z','white')+f'<ellipse cx="173" cy="285" rx="71" ry="23" fill="white" stroke="black" stroke-width="2.2"/>'+path('M102 302 L240 330 M105 330 L242 302'),'Drum')+fox(286,200,.58)+shelf(32,368,440)
    elif key=='bridge':
        v+=sky()+named(hills(),'River landscape')+named(bridge(45,129,1.02),'Bridge')+bush(14,328,.8)+bush(408,328,.8)+named(path('M25 390 Q150 367 250 390 Q360 413 484 390'),'River')
    elif key=='numbers':
        v+=named(rect(45,28,414,230,18)+rect(56,40,392,205,12),'Place-value discovery board')
        v+=''.join(named(star(x,88,22),'Star '+str(i+1)) for i,x in enumerate([100,177,254,331,408]))
        v+=''.join(named(rect(67+i*37,155,33,58,1),'One box '+str(i+1)) for i in range(10))
        v+=fox(35,254,.5)+named(rect(207,289,243,84,12)+text(327,325,'10 ONES',25,True,'middle')+text(327,354,'= 1 TEN',25,True,'middle'),'Place-value sign')+''.join(g(path('M0 6 Q10 -5 20 6 Q22 13 0 13 Z','white'),x,392) for x in [25,165,395,442])
    else:v=console(key,subject)
    return v

def regionize(s,title):
    el=ET.fromstring('<svg xmlns="http://www.w3.org/2000/svg">'+s+'</svg>');regions=[]
    def walk(node,label,scale=1):
        label=node.attrib.get('aria-label',label)
        local=re.search(r'scale\(([-.\d]+)',node.attrib.get('transform',''))
        scale*=float(local.group(1)) if local else 1
        if 'stroke-width' in node.attrib:node.set('stroke-width',str(round(float(node.attrib['stroke-width'])/scale,4)))
        tag=node.tag.split('}')[-1]
        if node.attrib.get('fill')=='white' and (tag in ['rect','circle','ellipse','polygon'] or tag=='path' and node.attrib.get('d','').strip().upper().endswith('Z')):
            rid='r'+str(len(regions)+1);lab=f'{label}, area {len(regions)+1}'
            node.set('data-region',rid);node.set('data-label',lab);regions.append({'id':rid,'label':lab})
        for c in node:walk(c,label,scale)
    walk(el,title)
    ET.register_namespace('','http://www.w3.org/2000/svg')
    return ''.join(ET.tostring(c,encoding='unicode') for c in el),regions
def native(inner,title,paper='letter'):
    w,h=(612,792) if paper=='letter' else (595.275591,841.889764)
    dimensions=('8.5in','11in') if paper=='letter' else ('210mm','297mm')
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{dimensions[0]}" height="{dimensions[1]}" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(title)}"><title>{esc(title)}</title><rect width="{w}" height="{h}" fill="white"/>{inner}</svg>'
def layout(p,art,paper):
    w,h=(612,792) if paper=='letter' else (595.275591,841.889764)
    x=54.5;extra=h-792
    v=text(x,48,'AETHERA / COLOR & LEARN',10,True)+text(x+504,48,f'{p["gradeBand"]} / FIELD PAGE {p["order"]:02d}',10,True,'end')+path(f'M{x} 60 H{x+504}',w=.8)
    v+=text(x,94,p['title'],25,True)+text(x,120,p['instructions'][0],14)+text(x,141,p['instructions'][1],14)
    v+=g(art,x,156)
    v+=text(x,591+extra*.4,'NOTICE / THINK / EXPLAIN',10,True)
    for i,line in enumerate(wrap_words(p['task'],67)):v+=text(x,611+i*17+extra*.4,line,13)
    y=658+extra
    v+=text(x,y-9,'TRACE THE MODEL',9,True)+text(x+282,y-9,'MAKE IT YOURS',9,True)
    for yy in [y+15,y+69]:v+=path(f'M{x} {yy} H{x+504}',w=.75)
    v+=path(f'M{x} {y+42} H{x+504}',w=.75,dash='4 4')
    advance=min(48,265/max(1,len(p['traceText'])));sc=.84375
    for i,c in enumerate(p['traceText']):
        if c==' ':continue
        v+=g(''.join(path(d,w=1.2/sc,dash='3.5 3.5') for d in GLYPHS[c]['paths']),x-8+i*advance,y-.1875,sc)
    v+=text(x,h-39,p['id']+' / '+p['subjects'][0],8.5)
    return native(v,p['title'],paper)
def cover(b,paper):
    w,h=(612,792) if paper=='letter' else (595.275591,841.889764);x=54.5
    inner=text(x,53,'AETHERA ACADEMY / THE EXPLORER COLLECTION',11,True)+path(f'M{x} 65 H{x+504}',w=.8)+text(x,108,b['title'],30,True)+text(x,139,f'COLOR / TRACE / CREATE     GRADES {b["gradeBand"]}',13,True)
    scenev=pageframe()+named(path('M12 273 Q251 200 492 273 V405 H12 Z','white'),'Academy landscape')+sky()+tree(25,112,.68)+tree(394,105,.63)+named(house(180,66,.94),'Academy house')+fox(173,146,.84)+book(37,298,.65)+shield(382,287,.55)+flower(153,338,.65)+bush(21,350,.7)+bush(408,353,.65)+pebbles()
    if b['gradeBand']=='3-5':scenev=enhanced('seed','science')
    if b['gradeBand']=='6-8':scenev=enhanced('truss','engineering')
    if b['gradeBand']=='9-12':scenev=enhanced('matrix','ai')
    inner+=g(scenev,x,172)+text(x,637,'A whole world. Your colors.',22,True)+text(x,668,'Belongs to',12,True)+path(f'M{x+81} 671 H{x+504}',w=.8)
    inner+=text(x,h-73,'10 illustrated learning adventures / go at your own pace',12)+text(x,h-48,('US LETTER' if paper=='letter' else 'A4')+' / ACTUAL SIZE 100% / SINGLE-SIDED / NO BLEED',9.5)
    return native(inner,b['title']+' cover',paper)

payload=json.loads((OUT/'03_AETHERA_CONTENT_AND_VECTOR_ART.json').read_text(encoding='utf-8'))
payload['contentVersion']='2026-12-16.3'
payload['printPolicy']['a4PagePoints']=[595.275591,841.889764]
payload['printPolicy']['contentBox']=[54.5,36,558.5,756]
payload['printPolicy']['a4ContentBox']=[54.5,36,558.5,805.889764]
payload['printPolicy']['note']='Separate native Letter and A4 layouts; vector outlines, color regions and handwriting models; no raster PPI dependency.'
payload['digitalRegionPolicy']='Authored closed white shapes have stable data-region ids. Color and brush layers are independently saved; an immutable outline is always composed above them.'
payload['legacyPagePolicy']='The ten legacy coloring ids remain available through the shared document workspace; old raster gallery pieces reopen explicitly without inheriting another outline.'
payload['provenance']['newScenes']='Original version 2 vector illustrations: full-body Kip explorer, library arch, greenhouse, parade, neighborhood, coin market, music room, river bridge and illustrated technical field notebooks.'
letter=[];a4=[]
for p in payload['pages']:
    key=p['id'].split('-')[-1];subject=p['subjects'][0]
    if key=='shapes':p['instructions']=['Color the five triangle flags on the parade banner.','Leave the circle and square signs uncolored.'];p['answerKey']='Five triangle flags; each has three straight sides.'
    if key=='beat':p['instructions'][0]='Color one numbered circle for each beat.'
    art,regions=regionize(enhanced(key,subject),p['title'])
    p['regions']=regions;p['artworkSvg']=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 504 420" role="img" aria-label="{esc(p["title"])}"><title>{esc(p["title"])}</title>{art}</svg>'
    p['printableSvg']=layout(p,art,'letter');p['a4Svg']=layout(p,art,'a4')
    p['modeSupport']=['region-color','brush','eraser','trace','paper-color','discuss'];p['artEdition']='Explorer illustrated edition 3'
    p['traceCapToBaselinePt']=54
    if key=='measure':p['printCalibration']={'rulerLengthMm':100,'sourceLength':(100/25.4*72)/.84,'placedScale':.84}
for b in payload['books']:
    b['coverSvg']=cover(b,'letter');b['a4CoverSvg']=cover(b,'a4')
    rows=[p for p in payload['pages'] if p['bookId']==b['id']]
    for paper in ['letter','a4']:
        w,h=(612,792) if paper=='letter' else (595.275591,841.889764);x=54.5
        v=text(x,48,'AETHERA / EXPLORER COLLECTION / HELPER NOTES',10,True)+text(x,85,b['title']+': teaching key',22,True);yy=119
        for p in rows:
            v+=text(x,yy,f'{p["order"]:02d}. {p["title"]}',12,True);yy+=16
            for ln in wrap_words(p['answerKey'],87):v+=text(x,yy,ln,11);yy+=14
            yy+=10
        v+=text(x,h-86,'Ask for an explanation. Accept justified alternatives on open tasks.',11)+text(x,h-66,'Practice activities, not standardized assessments.',11)
        if b['gradeBand']=='3-5':v+=text(x,h-46,'Activities 09 and 10 are marked for grade 4+ and grade 5.',11,True)
        if b['gradeBand']=='9-12':v+=text(x,h-46,'Ramp ratios do not establish code compliance or construction safety.',10)
        b['keySvg' if paper=='letter' else 'a4KeySvg']=native(v,b['title']+' teaching key',paper)
    letter += [b['coverSvg']]+[p['printableSvg'] for p in rows]+[b['keySvg']]
    a4 += [b['a4CoverSvg']]+[p['a4Svg'] for p in rows]+[b['a4KeySvg']]
serialized=json.dumps(payload,ensure_ascii=False,indent=2)
(OUT/'03_AETHERA_CONTENT_AND_VECTOR_ART.json').write_text(serialized,encoding='utf-8')
target=ROOT/'src/app/creative/content.json';target.write_text(serialized,encoding='utf-8')
for paper,pageset in [('letter',letter),('a4',a4)]:
    dim=('8.5in','11in','letter') if paper=='letter' else ('210mm','297mm','A4')
    html_doc='<!doctype html><meta charset="utf-8"><title>Aethera Explorer Collection</title><style>@page{size:'+dim[2]+';margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0}section{width:'+dim[0]+';height:'+dim[1]+';break-after:page}section:last-child{break-after:auto}svg{display:block;width:100%;height:100%}</style>'+''.join('<section>'+s+'</section>' for s in pageset)
    (ROOT/('artifacts/color-learn/books-letter.html' if paper=='letter' else 'artifacts/color-learn/books-a4.html')).write_text(html_doc,encoding='utf-8')
print('Enhanced 40 illustrated activities; native Letter + A4; '+str(sum(len(p['regions']) for p in payload['pages']))+' keyboard-selectable color regions')
