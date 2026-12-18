"""Print settings calculator, PDF image/font preflight, and PNG proof exporter.

Does not rewrite source PDFs or claim to restore missing native image detail.
"""
import argparse, json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent

def settings():
    return json.loads((HERE / 'print_presets.json').read_text(encoding='utf-8'))

def multiply(a, b):
    return (a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1],
            a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3],
            a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5])

def preflight(path, profile='worksheet', paper='letter'):
    from pypdf import PdfReader
    from pypdf.generic import ContentStream
    data=settings(); policy=data['profiles'][profile]
    reader=PdfReader(str(path),strict=False)
    if reader.is_encrypted: raise ValueError('Unlock the PDF before checking it.')
    images=[];fonts=[];unknown=[];pages=[];warnings=[]
    def obj(value): return value.get_object() if hasattr(value,'get_object') else value
    def font_embedded(font):
        font=obj(font)
        if str(font.get('/Subtype'))=='/Type3': return True
        if '/DescendantFonts' in font:
            return all(font_embedded(f) for f in obj(font['/DescendantFonts']))
        descriptor=obj(font.get('/FontDescriptor',{}))
        return any(key in descriptor for key in ('/FontFile','/FontFile2','/FontFile3'))
    def walk(stream,resources,ctm,page_no,user_unit,depth=0,font_state=None):
        if depth>20:
            unknown.append({'page':page_no,'reason':'Form nesting exceeds 20'});return
        if stream is None:return
        resources=obj(resources); stack=[]
        content=ContentStream(stream,reader)
        for operands,operator in content.operations:
            if operator==b'q':stack.append((ctm,font_state))
            elif operator==b'Q':
                if stack:ctm,font_state=stack.pop()
                else:unknown.append({'page':page_no,'reason':'Unbalanced graphics state'})
            elif operator==b'cm':ctm=multiply(ctm,tuple(map(float,operands)))
            elif operator==b'Tf':
                font_map=obj(resources.get('/Font',{}));name=str(operands[0])
                font=font_map.get(name)
                font_state=(name,font,float(operands[1]))
            elif operator in (b'Tj',b'TJ',b"'",b'"'):
                values=operands[0] if operator==b'TJ' else operands
                if not any(isinstance(value,(str,bytes)) and len(value)>0 for value in values):continue
                if font_state is None:
                    unknown.append({'page':page_no,'reason':'Painted text has no selected font'});continue
                name,font,size=font_state
                fonts.append({'page':page_no,'resource':name,'embedded':bool(font is not None and font_embedded(font))})
                if size<data['shared']['small_text_warning_below_pt']:
                    warnings.append({'page':page_no,'reason':'Nominal text size below 8 pt; inspect legibility'})
            elif operator==b'Do':
                item=obj(obj(resources.get('/XObject',{})).get(str(operands[0])))
                if item is None:
                    unknown.append({'page':page_no,'reason':'Missing XObject'});continue
                subtype=str(item.get('/Subtype'))
                if subtype=='/Image':
                    width_pt=math.hypot(ctm[0],ctm[1])*user_unit
                    height_pt=math.hypot(ctm[2],ctm[3])*user_unit
                    if not width_pt or not height_pt:
                        unknown.append({'page':page_no,'reason':'Zero-size image transform'});continue
                    width_px=int(item.get('/Width',0));height_px=int(item.get('/Height',0))
                    effective=min(width_px*72/width_pt,height_px*72/height_pt)
                    images.append({'page':page_no,'resource':str(operands[0]),'pixels':[width_px,height_px],
                                   'placed_inches':[width_pt/72,height_pt/72],
                                   'effective_ppi':round(effective,3),
                                   'passes_minimum':effective+0.01>=policy['minimum_effective_ppi'],
                                   'meets_target':effective+0.01>=policy['raster_target_ppi']})
                elif subtype=='/Form':
                    matrix=tuple(map(float,item.get('/Matrix',[1,0,0,1,0,0])))
                    walk(item,item.get('/Resources',resources),multiply(ctm,matrix),page_no,user_unit,depth+1,font_state)
                else:unknown.append({'page':page_no,'reason':'Unsupported XObject '+subtype})
            elif operator==b'INLINE IMAGE':
                unknown.append({'page':page_no,'reason':'Inline image requires manual resolution inspection'})
    expected=data['papers'][paper]
    for number,page in enumerate(reader.pages,1):
        unit=float(page.get('/UserUnit',1))
        width=float(page.mediabox.width)*unit/72;height=float(page.mediabox.height)*unit/72
        rotation=int(page.get('/Rotate',0))%360
        if rotation in (90,270):width,height=height,width
        size_ok=abs(width-expected['width_in'])<.01 and abs(height-expected['height_in'])<.01
        pages.append({'page':number,'inches':[width,height],'paper_matches':size_ok,'rotation':rotation})
        walk(page.get_contents(),page.get('/Resources',{}),(1,0,0,1,0,0),number,unit)
    failures=[]
    if any(not p['paper_matches'] for p in pages): failures.append('Page dimensions differ from selected paper')
    if any(not image['passes_minimum'] for image in images): failures.append('Placed image below minimum effective PPI')
    if any(not font['embedded'] for font in fonts): failures.append('A used font is not embedded')
    if unknown:failures.append('Some content requires manual inspection')
    return {'file':str(Path(path).resolve()),'profile':profile,'paper':paper,
            'minimum_effective_ppi':policy['minimum_effective_ppi'],'raster_target_ppi':policy['raster_target_ppi'],
            'technical_status':'FAIL_OR_REVIEW' if failures else 'PASS_TECHNICAL_CHECKS_ONLY',
            'pages':pages,'images':images,'used_fonts':fonts,'failures':failures,'warnings':warnings,
            'uninspected_content':unknown,'limits':data['shared']['automatic_checks_do_not_certify'],
            'resolution_note':'Embedded pixel count is measured. Upscaling history and original source detail cannot be established from this check.'}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest='command',required=True)
    pixel=sub.add_parser('pixels',help='Calculate source dimensions at final print size')
    pixel.add_argument('--width',type=float,required=True);pixel.add_argument('--height',type=float,required=True)
    pixel.add_argument('--profile',choices=settings()['profiles'],default='worksheet')
    check=sub.add_parser('check',help='Read-only PDF resolution, used-font and paper preflight')
    check.add_argument('input',type=Path);check.add_argument('--profile',choices=settings()['profiles'],default='worksheet')
    check.add_argument('--paper',choices=settings()['papers'],default='letter');check.add_argument('--report',type=Path)
    render=sub.add_parser('render',help='Export proof PNGs; does not restore missing source detail')
    render.add_argument('input',type=Path);render.add_argument('--dpi',type=int,choices=[150,300,600],default=300)
    render.add_argument('--out-dir',type=Path,required=True)
    args=parser.parse_args()
    if args.command=='pixels':
        if args.width<=0 or args.height<=0:parser.error('Dimensions must be positive inches')
        target=settings()['profiles'][args.profile]['raster_target_ppi']
        print(json.dumps({'width_in':args.width,'height_in':args.height,'profile':args.profile,'target_ppi':target,
                          'pixels':[math.ceil(args.width*target),math.ceil(args.height*target)]},indent=2));return 0
    if args.command=='check':
        result=preflight(args.input,args.profile,args.paper)
        serialized=json.dumps(result,indent=2)
        if args.report:
            if args.report.resolve()==args.input.resolve():parser.error('Report must not overwrite the source PDF')
            args.report.parent.mkdir(parents=True,exist_ok=True);args.report.write_text(serialized,encoding='utf-8')
        print(serialized);return 0 if not result['failures'] else 2
    import pypdfium2 as pdfium
    if args.out_dir.resolve()==args.input.resolve():parser.error('Output directory must differ from source PDF')
    args.out_dir.mkdir(parents=True,exist_ok=True)
    with pdfium.PdfDocument(str(args.input)) as document:
        for index in range(len(document)):
            page=document[index]
            try:
                # PDFium rounds pixel dimensions up; avoid a floating-point extra row
                # when an exact physical size should produce an integer pixel count.
                bitmap=page.render(scale=math.nextafter(args.dpi/72,0))
                image=bitmap.to_pil();image.save(args.out_dir/f'page_{index+1:03}.png',dpi=(args.dpi,args.dpi))
                image.close();bitmap.close()
            finally:page.close()
    print('Exported proof PNGs. This export does not increase native raster detail.');return 0

if __name__=='__main__':raise SystemExit(main())
