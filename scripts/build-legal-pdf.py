#!/usr/bin/env python3
"""Generate the readable Praxis legal package from the canonical legal source text.
Requires Python 3 and reportlab (only for regeneration; not for runtime).
The published PDF is included in the release and recovery archive.
"""
# Copyright (c) 2026 Salim El Khoury. All rights reserved for proprietary material.
from pathlib import Path
import hashlib, html, re, json
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
ROOT=Path(__file__).resolve().parents[1]
FILES=['EULA.md','PRIVACY.md','IP-BRAND.md','THIRD-PARTY.md','LEGAL-REVIEW.md']
VERSION='1.0'
DATE='23 December 2026'
INK=colors.HexColor('#213b53')
MID=colors.HexColor('#4d687d')
PALE=colors.HexColor('#eaf2fa')
ACC=colors.HexColor('#90adc5')
styles={
 'cover':ParagraphStyle('Cover',fontName='Times-Bold',fontSize=37,leading=41,textColor=INK,spaceAfter=19),
 'sub':ParagraphStyle('Sub',fontName='Helvetica',fontSize=16,leading=22,textColor=MID,spaceAfter=16),
 'h1':ParagraphStyle('Heading1',fontName='Helvetica-Bold',fontSize=19,leading=24,spaceBefore=4,spaceAfter=12,textColor=INK,keepWithNext=True),
 'h2':ParagraphStyle('Heading2',fontName='Helvetica-Bold',fontSize=13,leading=17,spaceBefore=11,spaceAfter=6,textColor=INK,keepWithNext=True),
 'h3':ParagraphStyle('Heading3',fontName='Helvetica-Bold',fontSize=11,leading=15,spaceBefore=8,spaceAfter=4,textColor=MID,keepWithNext=True),
 'body':ParagraphStyle('Body',fontName='Helvetica',fontSize=10.5,leading=14.8,spaceAfter=7,textColor=INK,allowWidows=0,allowOrphans=0,splitLongWords=True),
 'bullet':ParagraphStyle('Bullet',fontName='Helvetica',fontSize=10.5,leading=14.8,leftIndent=12,firstLineIndent=-10,spaceAfter=5,textColor=INK,splitLongWords=True),
 'small':ParagraphStyle('Small',fontName='Helvetica',fontSize=9,leading=13,textColor=MID,spaceAfter=5,splitLongWords=True)
}
def inline(s):
    s=html.escape(s,quote=False)
    s=re.sub(r'\[([^\]]+)\]\((https?://[^)]+)\)',lambda m:f'<a href="{html.escape(html.unescape(m[2]),quote=True)}" color="#285a82"><u>{m[1]}</u></a> ({m[2]})',s)
    s=re.sub(r'\*\*([^*]+)\*\*',r'<b>\1</b>',s)
    s=re.sub(r'\x60([^\x60]+)\x60',r'\1',s)
    return s
def para(t, style='body'):
    return Paragraph(inline(t),styles[style])
def markdown_to_flow(text):
    out=[];acc=[]
    def flush():
        if acc:out.append(para(' '.join(acc)));acc.clear()
    for line in text.splitlines():
        line=line.strip()
        if not line:flush();continue
        if line.startswith('#'):
            flush();n=len(line)-len(line.lstrip('#'));out.append(para(line[n:].strip(),'h1' if n==1 else 'h2' if n==2 else 'h3'))
        elif re.match(r'^(?:[-*] |\d+[.)] )',line):
            flush()
            if line.startswith(('- ','* ')):line='• '+line[2:]
            out.append(para(line,'bullet'))
        elif re.match(r'^[-*_]{3,}$',line):
            flush();out.append(Spacer(1,3*mm))
        elif line.startswith('|'):
            flush()
            if not re.match(r'^\|[ |:-]+\|?$',line):out.append(para('  ·  '.join(c.strip() for c in line.strip('|').split('|')),'small'))
        elif line.startswith('>'):
            flush();out.append(para(line[1:].strip(),'small'))
        else:acc.append(line)
    flush()
    return out
def footer(canvas,doc):
    canvas.saveState();w,h=A4
    canvas.setStrokeColor(ACC);canvas.line(20*mm,16.5*mm,w-20*mm,16.5*mm)
    canvas.setFillColor(MID);canvas.setFont('Helvetica',8)
    canvas.drawString(20*mm,11*mm,'PRAXIS  •  LEGAL PACKAGE  •  VERSION '+VERSION)
    canvas.drawRightString(w-20*mm,11*mm,str(doc.page))
    canvas.restoreState()
def main():
    srcs={n:(ROOT/'legal'/n).read_text(encoding='utf-8') for n in FILES}
    # The exact four terms documents are bundled by Node using the app's
    # canonical order and JSON serialization. Cite that same fingerprint in PDF.
    bundle=(ROOT/'legal-texts.js').read_text(encoding='utf-8')
    terms=json.loads(bundle.split('window.PraxisLegalTexts = ',1)[1].strip().rstrip(';'))
    assert terms['version']==VERSION and len(terms['fingerprint'])==64
    for document in terms['documents']:
        assert srcs[document['filename']].replace('\r\n','\n')==document['text']
    story=[Spacer(1,18*mm),para('Praxis','cover'),para('Legal protection package','sub'),para('Version '+VERSION+'  |  '+DATE,'small'),Spacer(1,5*mm),
      para('Accepted document set SHA-256: '+terms['fingerprint'],'small'),
      para('Copyright © 2026 Salim El Khoury. All Rights Reserved for proprietary materials, subject to applicable law and third-party rights.'),
      para('End User License Agreement, Privacy Policy, intellectual property and brand notice, third-party attributions, and legal-review notes.'),
      Spacer(1,6*mm),para('CONTENTS','h2')]
    for n,title in zip(FILES,['End User License Agreement','Privacy Policy','Intellectual Property & Brand Usage','Third-Party Notices','Legal review and limitations (non-contractual appendix)']):
        story.append(para(title,'bullet'))
    story.extend([Spacer(1,8*mm), para('The legal-review notes are explanatory, not an independent legal opinion. The licence cannot guarantee that someone will not copy publicly available source code.','small')])
    for n in FILES:
        story.append(PageBreak())
        story.extend(markdown_to_flow(srcs[n]))
    out=ROOT/'assets'/'Praxis-Legal-Package.pdf'
    doc=SimpleDocTemplate(str(out),pagesize=A4,rightMargin=20*mm,leftMargin=20*mm,topMargin=20*mm,bottomMargin=23*mm,title='Praxis Legal Protection Package v'+VERSION,author='Salim El Khoury',subject='Proprietary licence, privacy, brand and third-party notices')
    doc.build(story,onFirstPage=footer,onLaterPages=footer)
    print(out.name,out.stat().st_size,'bytes')
if __name__=='__main__':main()
