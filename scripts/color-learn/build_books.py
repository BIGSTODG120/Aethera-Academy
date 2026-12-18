# Superseded source generator: keep the published illustrated collection intact.
from pathlib import Path as _LegacyPath
import json as _legacy_json
_current_catalog = _LegacyPath(__file__).resolve().parents[2] / 'src/app/creative/content.json'
if _current_catalog.exists() and _legacy_json.loads(_current_catalog.read_text(encoding='utf-8')).get('contentVersion','') >= '2026-12-17.1':
    raise SystemExit('This generator is superseded. Use bun run color-learn:source for the current illustrated books.')

import json, math, re, html
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'artifacts/color-learn/generated'; OUT.mkdir(exist_ok=True,parents=True)
SOURCE=json.loads((ROOT/'scripts/color-learn/source-content.json').read_text())
GLYPHS=SOURCE['glyphs']
def esc(s): return html.escape(str(s),quote=True)
def path(d,fill='none',w=2.2,dash=''):
    return f'<path d="{d}" fill="{fill}" stroke="#000" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>'
def rect(x,y,w,h,r=8):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="white" stroke="black" stroke-width="2.2"/>'
def circle(x,y,r):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="white" stroke="black" stroke-width="2.2"/>'
def text(x,y,s,size=14,bold=False,anchor='start'):
    return f'<text x="{x}" y="{y}" fill="black" font-family="Arial" font-size="{size}" font-weight="{700 if bold else 400}" text-anchor="{anchor}">{esc(s)}</text>'
def g(s,x=0,y=0,scale=1):return f'<g transform="translate({x} {y}) scale({scale})">{s}</g>'
def arrow(x1,y1,x2,y2):
    a=math.atan2(y2-y1,x2-x1);p1=(x2-12*math.cos(a-.45),y2-12*math.sin(a-.45));p2=(x2-12*math.cos(a+.45),y2-12*math.sin(a+.45))
    return path(f'M{x1} {y1} L{x2} {y2} M{p1[0]} {p1[1]} L{x2} {y2} L{p2[0]} {p2[1]}')
def star(x,y,r=25):
    pts=[(x+math.cos(-math.pi/2+i*math.pi/5)*(r if i%2==0 else r*.44),y+math.sin(-math.pi/2+i*math.pi/5)*(r if i%2==0 else r*.44)) for i in range(10)]
    return path('M'+' L'.join(f'{a:.2f} {b:.2f}' for a,b in pts)+' Z','white')
def kip(x,y,s=1):
    # Outline adaptation of src/app/components/KipMascot.tsx, happy pose.
    v=path('M52 74 L43 26 L75 56 Z','white')+path('M108 74 L117 26 L85 56 Z','white')
    v+=path('M40 92 L18 102 L42 110 Z','white')+path('M120 92 L142 102 L118 110 Z','white')
    v+=circle(80,88,38)+path('M56 66 L50 38 L70 55 M104 66 L110 38 L90 55')
    v+=rect(46,72,68,24,12)+path('M60 86 Q65 80 70 86 M90 86 Q95 80 100 86')
    v+=path('M74 104 H86 L80 111 Z','white')+path('M68 116 Q80 128 92 116')
    return g(v,x,y,s)
def sprout(x,y,s=1):
    v=rect(46,44,68,30,12)+rect(40,66,80,62,18)+path('M62 88 Q67 82 72 88 M88 88 Q93 82 98 88 M72 104 Q80 112 88 104')
    v+=rect(18,112,124,9,4)+rect(24,102,14,29,4)+rect(122,102,14,29,4)
    return g(v,x,y,s)
def book(x,y,s=1):return g(path('M5 20 Q45 5 85 20 Q125 5 165 20 V120 Q125 105 85 120 Q45 105 5 120 Z','white')+path('M85 20 V120 M20 40 Q47 30 70 40 M100 40 Q127 30 150 40 M20 60 Q47 50 70 60 M100 60 Q127 50 150 60'),x,y,s)
def leaf(x,y,s=1):return g(path('M0 40 C0 -15 70 -15 90 0 C90 50 40 80 0 40 Z','white')+path('M0 40 L70 10 M28 28 V8 M44 22 L63 43'),x,y,s)
def plant(x,y,s=1):return g(path('M50 200 V45 M50 100 C0 100 -5 40 50 70 M50 70 C100 70 105 10 50 45')+rect(10,155,80,25,4)+path('M20 180 L30 240 H70 L80 180 Z','white')+path('M42 210 H58'),x,y,s)
def cloud(x,y,s=1):return g(path('M10 65 C-5 50 5 25 28 30 C27 -2 77 -8 86 25 C116 13 138 45 120 65 Z','white'),x,y,s)
def sun(x,y,r=28):
    v=circle(x,y,r)
    for i in range(8):
        a=i*math.pi/4;v+=path(f'M{x+math.cos(a)*(r+9)} {y+math.sin(a)*(r+9)} L{x+math.cos(a)*(r+20)} {y+math.sin(a)*(r+20)}')
    return v
def house(x,y,s=1):return g(path('M0 75 L75 10 L150 75 Z','white')+rect(20,75,110,120,0)+rect(40,100,30,35,0)+rect(85,135,25,60,0)+circle(103,165,2),x,y,s)
def truck(x,y,s=1):return g(rect(5,30,170,105,2)+path('M175 70 H220 L265 110 V135 H175 Z','white')+path('M190 85 H215 L242 110 H190 Z','white')+circle(55,140,25)+circle(222,140,25)+circle(55,140,10)+circle(222,140,10),x,y,s)
def bridge(x,y,s=1):return g(rect(5,100,360,25,0)+rect(60,125,30,105,0)+rect(280,125,30,105,0)+path('M5 100 L90 30 L180 100 L275 30 L365 100 M90 30 V100 M275 30 V100 M5 250 Q65 230 125 250 Q185 270 245 250 Q305 230 365 250'),x,y,s)
def shield(x,y,s=1):return g(path('M5 10 Q65 -5 125 10 V90 Q125 145 65 175 Q5 145 5 90 Z','white')+path('M24 24 Q65 13 106 24 V87 Q106 127 65 151 Q24 127 24 87 Z')+star(65,78,34),x,y,s)
def lock(x,y,s=1):return g(path('M20 60 V30 C20 -10 90 -10 90 30 V60')+rect(5,60,100,90,12)+circle(55,95,11)+path('M55 106 V125'),x,y,s)
def note(x,y):return path(f'M{x} {y} v-65 l35 -10 v65')+f'<ellipse cx="{x-12}" cy="{y}" rx="12" ry="8" fill="white" stroke="black" stroke-width="2.2"/><ellipse cx="{x+23}" cy="{y-10}" rx="12" ry="8" fill="white" stroke="black" stroke-width="2.2"/>'
def coin(x,y,value,r=44):return circle(x,y,r)+circle(x,y,r-8)+text(x,y+6,str(value)+'¢',19,True,'middle')
def bubble(x,y,w,h,s):return rect(x,y,w,h,15)+path(f'M{x+25} {y+h} l-10 18 l35 -18','white')+text(x+w/2,y+h/2+5,s,14,False,'middle')
def bars(vals,labels):
    v=path('M70 30 V250 H460')
    for i,(n,l) in enumerate(zip(vals,labels)):
        x=100+i*110;v+=rect(x,250-n*35,60,n*35,0)+text(x+30,276,l,13,False,'middle')+text(x+30,235-n*35,n,14,True,'middle')
    return v
def cells(n=8,cols=4,x=55,y=40,size=75):
    return ''.join(rect(x+i%cols*size,y+i//cols*size,size,size,0) for i in range(n))
def ruler(x,y,length=400):
    v=rect(x,y,length,65,0)
    for i in range(11):
        xx=x+i*length/10;v+=path(f'M{xx} {y} V{y+20}')+text(xx,y+48,i,12,False,'middle')
    return v
def scene(key):
    if key=='shapes':
        v=kip(175,75,1.2)
        for x,y in [(60,50),(420,50),(65,230),(425,230),(250,25)]:v+=path(f'M{x} {y} l-24 42 h48 Z','white')
        return v+circle(62,145,26)+rect(399,125,52,52,0)
    if key=='kip':return kip(130,10,1.55)+book(20,175,.7)+star(430,70,38)+text(380,235,'K k',46,True,'middle')
    if key=='seed':return plant(220,20,1)+sun(95,70,30)+cloud(360,45,.8)+text(40,255,'seed',16)+circle(95,226,9)+arrow(120,225,200,225)
    if key=='town':return house(20,45,.8)+house(330,45,.8)+rect(190,45,110,130,3)+text(245,95,'LIBRARY',14,True,'middle')+book(206,105,.45)+path('M30 260 H470 M100 200 V260 M245 175 V260 M390 200 V260')+text(90,290,'home',14)+text(375,290,'friend',14)
    if key=='habits':return sprout(10,60,1.35)+rect(270,40,180,85,8)+path('M285 90 H435 M325 40 V90 M390 40 V90')+text(360,150,'rest',16,False,'middle')+path('M290 210 H360 V270 H290 Z','white')+path('M290 225 H360')+text(400,248,'water',16,False,'middle')
    if key=='coins':return ''.join(coin(x,125,v) for x,v in [(66,1),(190,5),(314,10),(438,25)])+text(66,220,'penny',16,True,'middle')+text(190,220,'nickel',16,True,'middle')+text(314,220,'dime',16,True,'middle')+text(438,220,'quarter',16,True,'middle')+text(252,280,'Learning symbols - not coin-size comparisons',12,False,'middle')
    if key=='listen':return kip(10,45,1.1)+kip(310,45,1.1)+bubble(190,15,115,65,'My turn?')+arrow(185,240,315,240)+text(250,290,'Pause. Listen. Take turns.',17,True,'middle')
    if key=='beat':return ''.join(circle(x,120,36)+text(x,127,i+1,22,True,'middle') for i,x in enumerate([72,192,312,432]))+''.join(path(f'M{x} 210 v-40')+f'<ellipse cx="{x-8}" cy="210" rx="8" ry="6" fill="black"/>' for x in [72,192,312,432])+text(252,275,'Tap one steady beat for each circle.',15,False,'middle')
    if key=='bridge':return bridge(65,15,1)+text(252,295,'deck',15,True,'middle')
    if key=='numbers':return ''.join(star(x,70,26) for x in [62,157,252,347,442])+''.join(rect(40+i*44,145,40,60,0) for i in range(10))+text(252,250,'10 ones make 1 ten.',19,True,'middle')
    if key=='fraction':return cells()+leaf(380,120,.85)+text(205,245,'8 equal garden beds',17,True,'middle')+text(205,280,'Choose 3 beds to color.',16,False,'middle')
    if key=='story':return ''.join(rect(10+i*165,25,154,240,10)+text(87+i*165,55,s,16,True,'middle')+path(f'M{20+i*165} 295 H{154+i*165}',w=.75) for i,s in enumerate(['BEGINNING','MIDDLE','END']))+g(plant(0,0),35,80,.6)+g(cloud(0,0),200,135,.7)+g(leaf(0,0),365,170,.9)
    if key=='water':return sun(80,60,25)+cloud(290,20,1)+path('M40 245 Q100 225 160 245 Q220 265 280 245 Q340 225 460 245')+arrow(145,210,210,65)+arrow(330,110,330,215)+text(75,172,'water vapor',14,False,'middle')+text(410,160,'rain',14,False,'middle')+text(70,288,'surface water',14)
    if key=='map':
        v=cells(12,4,40,20,95)+text(467,43,'N',17,True,'middle')+arrow(467,105,467,58)
        v+=house(52,222,.34)+book(343,40,.36)
        for i,c in enumerate('ABCD'):v+=text(87+i*95,15,c,14,True,'middle')
        for i in range(3):v+=text(22,75+i*95,3-i,14,True,'middle')
        return v
    if key=='wash':return rect(50,40,180,120,15)+path('M90 90 H190 M140 90 V125')+cloud(300,70,.8)+text(325,200,'soap',16,True,'middle')+path('M60 250 H440')+''.join(circle(x,250,17)+text(x,256,i+1,14,True,'middle') for i,x in enumerate([90,195,300,405]))+text(250,295,'wet / soap + scrub / rinse / dry',16,False,'middle')
    if key=='budget':return rect(30,30,190,205,20)+rect(285,30,190,205,20)+text(125,65,'SPEND',20,True,'middle')+text(380,65,'SAVE',20,True,'middle')+''.join(circle(75+i%3*48,110+i//3*43,17) for i in range(7))+''.join(circle(330+i%3*48,110+i//3*43,17) for i in range(5))+text(252,285,'12 tokens in all',19,True,'middle')
    if key=='evidence':return plant(75,20,.8)+plant(340,60,.55)+text(115,270,'light: 8 cm',18,True,'middle')+text(375,270,'dark: 3 cm',18,True,'middle')+sun(270,50,22)+text(252,300,'Same starting height, type, water, soil and time.',13,False,'middle')
    if key=='measures':return rect(20,60,220,120,0)+rect(260,60,220,120,0)+''.join(circle(52+i*52,120,17) for i in range(4))+''.join(circle(292+i*52,120,17) for i in range(4))+text(130,215,'measure 1',16,True,'middle')+text(370,215,'measure 2',16,True,'middle')+text(252,280,'Each circle stands for one quarter-note beat.',14,False,'middle')
    if key=='cyber4':return lock(30,60,1)+rect(220,35,260,200,12)+text(350,72,'A MESSAGE SAYS:',15,True,'middle')+text(350,120,'Send your secret',18,False,'middle')+text(350,150,'code to get a prize.',18,False,'middle')+path('M250 185 H450')+text(350,215,'Pause and ask a trusted adult.',13,True,'middle')
    if key=='ai5':return rect(20,35,205,205,10)+rect(280,35,205,205,10)+text(122,65,'TRAINING EXAMPLES',13,True,'middle')+text(382,65,'NEW EXAMPLE',13,True,'middle')+circle(80,120,25)+rect(145,95,45,45,0)+circle(80,195,25)+rect(145,170,45,45,0)+path('M382 100 L340 190 H424 Z','white')+text(252,290,'A missing shape can expose a gap in the data.',14,False,'middle')
    if key=='scale':return house(150,0,1.1)+path('M140 280 H332 M140 270 V290 M332 270 V290')+text(238,262,'4 cm on the plan',17,True,'middle')+text(412,230,'1 cm = 2 m',16,True,'middle')
    if key=='circuit':return path('M60 65 H160 M160 35 V95 M180 48 V82 M180 65 H350 L405 35 M415 65 H460 V235 H306 M198 235 H60 V65')+circle(252,235,54)+path('M215 198 L289 272 M289 198 L215 272')+text(170,125,'cell',14,False,'middle')+text(395,125,'open switch',14,False,'middle')+text(252,310,'lamp',14,False,'middle')
    if key=='truss':return bridge(65,15,1)+text(252,310,'Trace the triangle load paths.',16,True,'middle')
    if key=='measure':return ruler(50,180)+rect(130,70,200,55,0)+path('M130 125 V175 M330 125 V175')+text(230,50,'board strip',18,True,'middle')+text(252,285,'Ruler units are centimeters.',16,False,'middle')
    if key=='frame':return path('M70 270 H440 M90 70 H420 M90 250 H420 M110 70 V250 M180 70 V250 M250 70 V250 M320 70 V250 M390 70 V250 M70 70 L255 10 L440 70 M255 10 V70')+text(252,310,'Five vertical studs between two plates',16,True,'middle')
    if key=='route':return ''.join(circle(x,y,24)+text(x,y+6,l,16,True,'middle') for x,y,l in [(70,155,'A'),(250,50,'B'),(435,155,'C'),(250,265,'D')])+path('M92 143 L229 63 M273 63 L413 143 M413 168 L273 252 M229 252 L92 168')+text(150,76,'4 km',15)+text(340,76,'3 km',15)+text(341,242,'6 km',15)+text(115,242,'2 km',15)
    if key=='phishing':return rect(20,25,465,245,12)+text(45,65,'From: school-help.example',17,True)+text(45,113,'URGENT: send your sign-in code.',18)+text(45,154,'You will lose access in 5 minutes.',17)+rect(90,190,320,48,8)+text(250,220,'Enter code now',17,True,'middle')+text(252,303,'Fictional message for analysis; no real link.',13,False,'middle')
    if key=='dataset':return bars([6,2,0],['circle','square','triangle'])+text(267,20,'Training examples',18,True,'middle')
    if key=='claim':return rect(30,25,440,90,10)+text(250,62,'CLAIM: THIS PLANT GREW FASTER.',16,True,'middle')+rect(30,150,205,115,10)+rect(265,150,205,115,10)+text(132,188,'A',22,True,'middle')+text(132,226,'I like its pot.',16,False,'middle')+text(367,188,'B',22,True,'middle')+text(367,220,'+5 cm in 7 days',16,False,'middle')
    if key=='rhythm':return rect(30,50,440,135,0)+''.join(path(f'M{x} 50 V185') for x in [140,250])+text(85,130,'1',34,True,'middle')+text(195,130,'1',34,True,'middle')+text(360,130,'2',34,True,'middle')+text(252,245,'quarter + quarter + half',20,True,'middle')+text(252,285,'Beat values in 4/4 time',15,False,'middle')
    if key=='data':return bars([2,5,3],['trial A','trial B','trial C'])+text(270,20,'Distance (meters)',18,True,'middle')
    if key=='source':return book(30,60,1.05)+rect(270,25,205,235,10)+text(372,65,'SOURCE CHECK',18,True,'middle')+''.join(text(290,110+i*42,s,16) for i,s in enumerate(['Who wrote it?','When?','What evidence?','Who confirms it?']))
    if key=='energy':return sun(70,145,28)+rect(175,75,140,140,0)+path('M175 110 H315 M175 145 H315 M175 180 H315 M210 75 V215 M245 75 V215 M280 75 V215')+arrow(115,145,165,145)+arrow(325,145,390,145)+circle(440,145,38)+path('M415 120 L465 170 M465 120 L415 170')+text(245,260,'panel',17,True,'middle')+text(440,220,'lamp',17,True,'middle')
    if key=='civic':return house(160,0,1.2)+bubble(10,205,145,65,'Cost?')+bubble(180,205,145,65,'Access?')+bubble(350,205,145,65,'Evidence?')
    if key=='access':return path('M30 225 H150 L330 125 H470 M150 225 H330 V125')+circle(100,171,35)+circle(100,105,12)+path('M100 120 V164 H145 L162 197 M100 145 H136')+text(350,245,'rise = 0.5 m',17,True,'middle')+text(300,290,'run = 6 m',17,True,'middle')
    if key=='profit':return rect(30,30,200,230,14)+rect(275,30,200,230,14)+text(130,70,'REVENUE',20,True,'middle')+text(375,70,'COST',20,True,'middle')+text(130,150,'$80',44,True,'middle')+text(375,150,'$35',44,True,'middle')+text(252,305,'Profit = revenue - cost',20,True,'middle')
    if key=='threat':return lock(200,70,1)+bubble(20,15,140,65,'Device')+bubble(335,15,140,65,'Backups')+bubble(20,215,140,65,'Updates')+bubble(335,215,140,65,'Recovery')+path('M160 58 L208 91 M335 58 L304 91 M160 235 L208 198 M335 235 L304 198')
    if key=='matrix':return rect(110,80,270,180,0)+path('M245 80 V260 M110 170 H380')+text(177,132,'18',28,True,'middle')+text(313,132,'2',28,True,'middle')+text(177,222,'4',28,True,'middle')+text(313,222,'16',28,True,'middle')+text(177,58,'Pred. yes',14,True,'middle')+text(313,58,'Pred. no',14,True,'middle')+text(95,132,'True yes',13,False,'end')+text(95,222,'True no',13,False,'end')
    if key=='design':return bridge(65,15,1)+text(252,295,'Span 6 m / budget 12 units / max load 8 units',14,True,'middle')
    if key=='packing':return rect(90,35,320,220,0)+path('M90 145 H410 M170 35 V255 M250 35 V255 M330 35 V255')+text(250,290,'Pallet: 120 cm x 80 cm',18,True,'middle')+text(250,315,'Boxes: 30 cm x 40 cm (top view)',14,False,'middle')
    raise ValueError(key)

# Each row: key, title, canonical subject, skill, instructions, task, teacher key, trace text.
BOOK_ROWS=[
('K-2','Little Explorers',[
('shapes','Kip finds the triangles','math','shape-recognition',['Color the five triangles around Kip.','Leave the circle and square uncolored.'],'Point to a triangle. Tell someone how many sides it has.','Five triangles; each triangle has three straight sides.','3 5'),
('kip','K is for Kip','reading','letter-sound',['Color Kip, the academy Cyber-Fox.','Say /k/ at the start of Kip. Trace K and k below.'],'Draw one more thing whose name starts with /k/.','K/k represents the initial /k/ in Kip; kite and key are examples.','K k'),
('seed','A seed begins','science','plant-needs',['Color the seed, the plant and its leaves.','Trace the arrow from the seed to the growing plant.'],'Tell someone two things a growing plant needs.','Examples: water and light; also air, nutrients and space.','seed'),
('town','Our learning neighborhood','social','community-places',['Color the homes and the library.','Trace a path along the road from home to the library.'],'What can people do together at a library?','Read, borrow books, learn or join a community activity.','map'),
('habits','Sprout takes a break','health','healthy-routines',['Color Sprout, the bed and the cup of water.','Point to something that helps your body rest.'],'Name one way you move and one way you rest.','Accept appropriate movement and rest examples; no fitness score.','rest'),
('coins','Meet four US coins','money','coin-values',['Color the coin symbols. Read the names with a helper.','A nickel is 5 cents. A dime is 10 cents.'],'Point to the coin worth 10 cents.','The dime; penny 1 cent, nickel 5, dime 10, quarter 25.','1 5 10'),
('listen','Kip listens first','debate','turn-taking',['Color both Kips. Trace the arrow between them.','Practice saying: May I have a turn?'],'What could you do while someone else is speaking?','Listen, pause, notice their idea; ask before taking a turn.','listen'),
('beat','Four steady beats','music','steady-beat',['Color one circle for each beat.','Tap the circles slowly from 1 to 4.'],'Clap four steady beats with a helper.','Four evenly spaced beats; tempo is a comfortable learner choice.','1 2 3 4'),
('bridge','Hold up the bridge','engineering','supports',['Color the bridge deck and its two supports below.','Trace the water line under the bridge.'],'Point to the part that carries people across.','The horizontal deck carries people; two piers support it below.','build'),
('numbers','Ten ones, one ten','math','place-value',['Count the ten boxes. Color five of them.','Trace 10 and 100, then try writing them yourself.'],'How many boxes are still uncolored?','Five boxes remain; 10 ones make one ten.','10 100'),
]),
('3-5','Color & Discover',[
('fraction','The fraction garden','math','fractions',['Color exactly three of the eight equal garden beds.','Use one color for the three beds you choose.'],'Write the fraction of beds you colored.','3/8; any three of eight equal beds are valid.','3 8'),
('story','A growing story','reading','sequence',['Color the seedling, cloud and leaf in order.','Tell a story with a beginning, a middle and an end.'],'Add one sentence below each story panel.','Answers vary; a coherent sequence connects all three panels.','grow'),
('water','Water on the move','science','water-cycle',['Color the sun, cloud and surface water.','Trace the arrows showing water moving.'],'What changes when liquid water evaporates?','It changes from liquid water to water vapor, a gas.','water'),
('map','A map for Kip','social','map-coordinates',['Color the home in A1 and the book in D3.','Columns use letters; rows use numbers.'],'Move from A1 to D3 using right and up moves. How many?','Three moves right and two up: five unit moves total.','A D 1 3'),
('wash','A clean-hands sequence','health','sequence-hygiene',['Color the sink, soap cloud and four step circles.','Read the steps with a helper.'],'Say the steps in order: wet, soap and scrub, rinse, dry.','Wet; lather and scrub with soap; rinse; dry. This is a sequence task.','wash'),
('budget','Spend some, save some','money','budgeting',['Color seven spend tokens and five save tokens.','Each learning token stands for one unit.'],'You start with 12 and spend 7. How many remain?','12 - 7 = 5 tokens remain. Tokens are fictional money units.','save'),
('evidence','What supports the claim?','debate','evidence',['Color the two plants from the classroom trial.','The light-grown plant reached 8 cm; the other reached 3 cm.'],'Which measured result supports a claim about more growth?','8 cm versus 3 cm supports greater measured height in this trial.','fact'),
('measures','Two measures of four','music','counting-beats',['Color the eight quarter-note beat circles.','Tap four beats, pause, then tap four more.'],'How many quarter-note beats are shown altogether?','Eight beats total; each of the two measures has four.','4 8'),
('cyber4','A secret code stays private','cyber','protecting-codes',['Grade 4+ activity. Color the lock and message frame.','Read the fictional prize message with a trusted adult.'],'Why should you pause before sending a sign-in code?','A sign-in code can let someone access an account. Do not share it.','safe'),
('ai5','What did the model miss?','ai','training-coverage',['Grade 5 activity. Color the circles and squares.','Trace around the new triangle without coloring it.'],'Why might a model trained only on circles and squares struggle?','No triangle examples are shown; its training coverage is incomplete.','data'),
]),
('6-8','Design & Investigate',[
('scale','A small plan, a real length','math','scale-drawings',['Color the house plan. The marked length is 4 cm.','The scale is 1 cm on the plan for every 2 m in reality.'],'Calculate the real length represented by 4 cm.','4 x 2 = 8 meters. Printed ruler measurement is not required.','scale'),
('circuit','The open circuit','science','circuit-continuity',['Color the cell, lamp and open switch.','Trace the wire and stop when you reach the gap.'],'Would the lamp light in this ideal circuit? Explain.','No. The open switch breaks the conducting loop.','loop'),
('truss','Triangles carry the idea','engineering','structural-forms',['Color the triangular sections above the deck.','Trace one triangle without lifting your pencil.'],'Explain one reason engineers use triangles in frames.','A triangle holds its shape without changing side lengths; joints matter.','truss'),
('measure','Read from the starting mark','trades','measurement',['Color the board strip above the ruler.','Its ends align with the 2 cm and 7 cm marks.'],'What is the board length? Show the subtraction.','7 cm - 2 cm = 5 cm. It does not start at zero.','2 7 5'),
('frame','A frame on paper','construction','frame-parts',['Color the five vertical studs and two horizontal plates.','This is a drawing exercise; use no tools.'],'How many studs and plates are shown altogether?','Five studs plus two plates = seven framing members. Roof excluded.','frame'),
('route','Choose the shorter route','logistics','route-comparison',['Color the four stops and trace A-B-C.','Then trace A-D-C with a different pencil pattern.'],'Which route is shorter, and by how many kilometers?','A-B-C is 4+3=7 km; A-D-C is 2+6=8 km; first is 1 km shorter.','route'),
('phishing','Pressure is a warning sign','cyber','message-analysis',['Outline two warning signs in the fictional message.','No code, sign-in or website is needed.'],'Write a safer way to check whether the request is real.','Urgency and code request are warnings. Verify via a known school channel.','check'),
('dataset','Count the training gap','ai','data-distribution',['Color each bar with a different pencil pattern.','Read the counts: 6 circles, 2 squares and 0 triangles.'],'What fraction of the training set consists of circles?','6/8 = 3/4 = 75%; no triangle examples are represented.','6 2 0'),
('claim','Opinion or measurement?','debate','evidence-quality',['Color the two evidence cards differently.','Read the claim about the plant growing faster.'],'Which card gives measurable evidence? What comparison is still needed?','B measures growth; compare another plant over the same time under fair conditions.','proof'),
('rhythm','Build a four-beat measure','music','duration-values',['Color the quarter, quarter and half-note beat blocks.','Count 1 + 1 + 2 while tapping four steady beats.'],'Do these note values fill one measure of 4/4 time?','Yes. 1+1+2=4 quarter-note beats. Blocks show duration, not notation.','1 1 2'),
]),
('9-12','Studio Field Notes',[
('data','Read the trial results','math','data-summary',['Color the three bars with distinct pencil patterns.','Trial distances are 2 m, 5 m and 3 m.'],'Find mean, range and population standard deviation. Keep units.','Mean = 10/3 m; range = 3 m; population SD = sqrt(14)/3 m, about 1.25 m.','data'),
('source','A claim needs a source trail','reading','source-evaluation',['Color the book and the source-check card.','Choose a claim from a lesson you are studying.'],'Record author, date and evidence; name an independent source to check.','Answers vary; require identifiable sources and relevant evidence, not appearance.','verify'),
('energy','Follow an energy transfer','science','energy-transfer',['Color the sun, solar panel and lamp.','Trace the energy-transfer arrows in order.'],'Name the main energy forms before and after the panel.','Radiant/light energy becomes electrical energy; lamp gives light and thermal energy.','energy'),
('civic','Plan a public library','social','civic-tradeoffs',['Color the proposed library and the discussion cards.','Consider cost, access and evidence of community need.'],'Write one benefit, one tradeoff and one question for a public meeting.','Answers vary; distinguish supported claims from preferences; include affected people.','civic'),
('access','A ramp as a design question','health','inclusive-design',['Color the ramp, landing and mobility-device symbol.','Use the labeled values: rise 0.5 m, run 6 m.'],'Calculate rise/run. Name one other access feature to examine.','0.5/6 = 1/12, about 8.33%. Examine surface, landings, width or handrails.','access'),
('profit','Revenue is not profit','money','net-profit',['Color the revenue and cost cards differently.','This fictional project earns $80 and costs $35.'],'Calculate profit and the fraction of revenue that is profit.','Profit = $45; margin = 45/80 = 56.25%. No other costs assumed.','profit'),
('threat','Protect the local portfolio','cyber','threat-modeling',['Color the lock and connect the four planning cards.','Consider a lost device and an accidentally cleared browser.'],'Write one prevention and one recovery action for each risk.','Examples: device lock and safe backups; export records and test restore.','secure'),
('matrix','Read a model result table','ai','classification-metrics',['Color the two correct-prediction cells on the diagonal.','Rows show actual values; columns show predictions.'],'Find precision, recall and accuracy for yes. Identify false negatives.','Precision = 18/22 = 81.82%; recall = 18/20 = 90%; accuracy = 34/40 = 85%; FN = 2.','model'),
('design','Constraints before decoration','engineering','design-constraints',['Color a bridge concept and mark a load path.','Treat the span, budget and load as design constraints.'],'Propose a change and a model test. What evidence would justify it?','Answers vary; test a safe model and compare measured results to stated constraints.','design'),
('packing','Pack without overlap','logistics','area-packing',['Color the eight box positions on the pallet plan.','Pallet is 120 x 80 cm; each box is 30 x 40 cm.'],'Prove that eight boxes fit and that a ninth cannot fit in one layer.','4x2=8 fit. Pallet area 9600 / box area 1200 = 8; nine exceed the available area.','plan'),
])]

def trace_row(word,y=598):
    chars=list(word);advance=min(58,480/max(1,len(chars)));scale=min(.84,advance/68)
    v=text(54,y-12,'TRACE THE MODEL, THEN TRY YOUR OWN',10,True)
    v+=path(f'M54 {y+18*scale} H558 M54 {y+82*scale} H558',w=.75)
    v+=path(f'M54 {y+46*scale} H558',w=.75,dash='4 4')
    for i,c in enumerate(chars):
        if c==' ':continue
        glyph=GLYPHS[c]
        inner=''.join(path(p,w=1.5/scale,dash=f'{3/scale:.2f} {3/scale:.2f}') for p in glyph['paths'])
        v+=g(inner,59+i*advance,y,scale)
    v+=path('M54 684 H558 M54 738 H558',w=.75)+path('M54 711 H558',w=.75,dash='4 4')
    return v
def wrap_words(s,limit=65):
    import textwrap
    return textwrap.wrap(s,limit,break_long_words=False,break_on_hyphens=False)
def fullsvg(inner,title):return f'<svg xmlns="http://www.w3.org/2000/svg" width="8.5in" height="11in" viewBox="0 0 612 792" role="img" aria-label="{esc(title)}"><title>{esc(title)}</title><rect width="612" height="792" fill="white"/>{inner}</svg>'
pages=[];books=[];allprint=[];physical=0
for band,booktitle,rows in BOOK_ROWS:
    bookid='aethera-'+band.lower(); ids=[];start=physical+1
    cv=text(54,65,'AETHERA ACADEMY',14,True)+text(54,110,booktitle,30,True)+text(54,145,'COLOR / TRACE / THINK / CREATE',15,True)
    cv+=text(54,184,f'Grades {band}   /   10 activities',17,True)
    cv+=kip(185,205,1.5)+book(65,420,.85)+shield(370,385,.8)+sprout(230,430,1)
    cv+=text(54,625,'This book belongs to:',16,True)+path('M54 662 H558',w=1)
    cv+=text(54,701,'Go at your pace. Ask a helper to read with you.',14)
    cv+=text(54,729,'US Letter / 100% actual size / single-sided / no bleed',11)
    physical+=1;allprint.append(fullsvg(cv,booktitle+' cover'))
    for i,row in enumerate(rows,1):
        key,title,subject,skill,instructions,task,answer,trace=row
        pid=f'{bookid}-{i:02d}-{key}';ids.append(pid)
        min_grade=4 if key=='cyber4' else 5 if key=='ai5' else (0 if band=='K-2' else int(band.split('-')[0]))
        art=scene(key)
        art_svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 504 330" role="img" aria-label="{esc(title)}"><title>{esc(title)}</title>{art}</svg>'
        v=text(54,49,'AETHERA ACADEMY',11,True)+text(558,49,f'{band} / {i:02d}',11,True,'end')
        v+=path('M54 60 H558',w=.75)+text(54,94,title,25,True)
        v+=text(54,122,instructions[0],14)+text(54,145,instructions[1],14)
        v+=g(art,54,165)
        v+=text(54,526,'THINK & TALK',11,True)
        for j,line in enumerate(wrap_words(task,66)):v+=text(54,550+j*19,line,14)
        v+=trace_row(trace)
        v+=text(54,753,f'{pid} / {subject} / Keep going at your pace.',9)
        physical+=1
        svg=fullsvg(v,title);allprint.append(svg)
        pages.append(dict(id=pid,bookId=bookid,order=i,title=title,gradeBand=band,minGrade=min_grade,subjects=[subject],skill=skill,
                          minutes=10 if band=='K-2' else 15,instructions=instructions,task=task,answerKey=answer,traceText=trace,
                          altText=title+'. '+instructions[0],artworkSvg=art_svg,printableSvg=svg,pdfPage=physical,
                          sourceFiles=['src/app/academy/curriculum.ts','src/app/academy/glyphs.ts',('src/app/academy/bank/early.ts' if subject=='math' and band=='K-2' else 'src/app/academy/bank/'+({'money':'future','cyber':'future','ai':'future','construction':'extras','logistics':'extras','math':'math'}.get(subject,subject))+'.ts')],
                          frameworkAlignment='Subject and skill tags only; no per-standard certification.',
                          modeSupport=['paper-color','trace','draw','discuss'],safetyNote=('Paper and model activity only; no real tools, electrical wiring or structural work.' if subject in ['engineering','trades','construction'] else ('Ratio exercise only; not an accessibility compliance specification.' if key=='access' else ''))))
    kv=text(54,49,'AETHERA ACADEMY / HELPER NOTES',11,True)+text(54,85,f'{booktitle}: teaching key',23,True)
    yy=118
    for i,row in enumerate(rows,1):
        kv+=text(54,yy,f'{i:02d}. {row[1]}',12,True);yy+=16
        for line in wrap_words(row[6],88):kv+=text(54,yy,line,11);yy+=14
        yy+=10
    kv+=text(54,700,'These are practice activities, not standardized assessments.',11)
    kv+=text(54,719,'Ask the learner to explain. Accept valid alternatives on open tasks.',11)
    if band=='3-5':kv+=text(54,738,'Activities 09 and 10 require grades 4+ and 5, respectively.',11,True)
    if band=='9-12':kv+=text(54,738,'Ramp ratios do not establish code compliance or construction safety.',10)
    physical+=1;allprint.append(fullsvg(kv,booktitle+' teaching key'))
    books.append(dict(id=bookid,title=booktitle,gradeBand=band,pageIds=ids,pdfRange=[start,physical],coverSvg=allprint[start-1],keySvg=allprint[-1]))

payload=dict(schemaVersion=1,contentVersion='2026-12-16.1',brand='Aethera Academy',sourceRevision='d7dd3c7',
             provenance=dict(brandGeometry='Outline adaptations from supplied KipMascot.tsx and Crest.tsx concepts; glyph paths from glyphs.ts.',newScenes='Original vector compositions for this handoff.',references='User photos used for activity themes only; their drawings were not reproduced.',license='Retain the source project AGPL-3.0-only notices for code and source-derived assets. No external stock art.'),
             printPolicy=dict(paper='letter',pagePoints=[612,792],contentBox=[54,36,558,756],safeMarginIn=.5,bindingMarginIn=.75,bleedIn=0,scalePercent=100,singleSided=True,mainOutlinePt=2.2,guidePt=.75,instructionPt=14,rasterMinimumEffectivePpi=300,rasterTargetPpi=600,font='Arial; embed or substitute and recheck layout',note='All delivered activities are vectors; raster PPI does not apply to these paths. A4 requires separate native layout.'),
             subjects=SOURCE['subjects'],glyphs=GLYPHS,books=books,pages=pages,
             digitalRegionPolicy='Artwork contains deliberate open paths and diagram lines. Do not infer fill regions from all strokes. Add closed selectable region paths or offer brush-only mode with an immutable outline layer.',
             tracePolicy='Use existing stroke paths, explicit check for a whole glyph/word, no auto-scoring on pointer-up. Coverage is practice feedback only.',
             legacyPagePolicy='Keep the 10 existing coloring pages and their stable ids; add the new registry separately. Do not replace a 4:3 path type with portrait full-page SVG.')
(OUT/'03_AETHERA_CONTENT_AND_VECTOR_ART.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding='utf-8')
html_doc='<!doctype html><html><head><meta charset="utf-8"><title>Aethera Academy Printable Activity Books</title><style>@page{size:letter;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;background:white}section{width:8.5in;height:11in;break-after:page}section:last-child{break-after:auto}svg{display:block;width:8.5in;height:11in}</style></head><body>'+''.join('<section>'+s+'</section>' for s in allprint)+'</body></html>'
(ROOT/'artifacts/color-learn/books-letter.html').write_text(html_doc,encoding='utf-8')
(ROOT/'artifacts/color-learn/book-index.json').write_text(json.dumps(dict(books=books,pageCount=physical),ensure_ascii=False),encoding='utf-8')
print(f'Created {len(pages)} activities in {len(books)} books; {physical} printable pages; JSON {(OUT/"03_AETHERA_CONTENT_AND_VECTOR_ART.json").stat().st_size:,} bytes')
