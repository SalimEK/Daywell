"""Build offline reading schedules from pinned Standard Ebooks CC0 editions.
Usage: python scripts/import-classics.py /path/to/checkouts (marcus/ and seneca/).
All chapter body paragraphs, salutations, quotations and farewells are retained.
Translator notes are presented separately. Only whitespace and paragraph division change.
"""
import json, re, sys
from pathlib import Path
from lxml import etree as E
root=Path(sys.argv[1])
NS='{http://www.idpf.org/2007/ops}'
result={}
for key,prefix,count,title,author,edition,source,commit in [
 ('marcus','book',12,'Meditations','Marcus Aurelius','George Long, 1862','https://standardebooks.org/ebooks/marcus-aurelius/meditations/george-long','a8e3ffe8052874d427f01713512837829495b5f4'),
 ('seneca','letter',124,'Moral Letters to Lucilius','Seneca','Richard M. Gummere, 1917–1925','https://standardebooks.org/ebooks/seneca/moral-letters-to-lucilius/richard-m-gummere','1dc9e86ca28b16efa44dd51e501fe935ba2c6e02')]:
 d=root/key/'src/epub/text'
 def plain(el):
  el=E.fromstring(E.tostring(el))
  for a in el.xpath('.//*[local-name()="a"]'):
   typ=a.get(NS+'type','')
   if 'noteref' in typ: a.text='['+a.text+']'
   if 'backlink' in typ: a.text=''
  return ' '.join(''.join(el.itertext()).split())
 notes={}
 for n in E.parse(str(d/'endnotes.xhtml')).xpath('//*[local-name()="li" and starts-with(@id,"note-")]'):
  notes[n.get('id').split('-')[-1]]=plain(n).replace('↩','').strip()
 days=[]; blocks=[]; words=0; wc=0; sourcewords=[]
 def flush():
  global blocks,words
  if not blocks:return
  nums=list(dict.fromkeys(re.findall(r'\[(\d+)\]',' '.join(v for _,v in blocks))))
  days.append({'blocks':blocks,'words':words,'notes':[[n,notes[n]] for n in nums if n in notes]})
  blocks=[];words=0
 for i in range(1,count+1):
  doc=E.parse(str(d/f'{prefix}-{i}.xhtml'))
  section=doc.xpath('//*[local-name()="section"]')[0]
  label=doc.xpath('//*[local-name()="title"]')[0].text
  pars=[plain(p) for p in section.xpath('.//*[local-name()="p" and not(ancestor::*[local-name()="hgroup"])]')]
  for par in pars:
   if not par:continue
   sourcewords.extend(par.split())
   # Keep paragraphs whole when possible; split exceptionally long paragraphs at sentence boundaries.
   segments=[]
   if len(par.split())<=680:segments=[par]
   else:
    group=[]
    for sentence in re.split(r'(?<=[.!?])\s+',par):
     if group and len(' '.join(group+[sentence]).split())>680:segments.append(' '.join(group));group=[]
     if len(sentence.split())>680:
      if group:segments.append(' '.join(group));group=[]
      w=sentence.split();segments.extend(' '.join(w[j:j+600]) for j in range(0,len(w),600))
     else:group.append(sentence)
    if group:segments.append(' '.join(group))
   for seg in segments:
    n=len(seg.split())
    if blocks and words+n>750:flush()
    blocks.append([label,seg]);words+=n;wc+=n
    if words>=550:flush()
 flush()
 assert sourcewords==[token for day in days for _,v in day['blocks'] for token in v.split()]
 assert len({l for day in days for l,_ in day['blocks']})==count
 result[key]={'title':title,'author':author,'edition':edition,'url':source,'commit':commit,'chapters':count,'words':wc,'days':days}
 print(key,count,wc,len(days),'days',min(x['words'] for x in days),max(x['words'] for x in days))
Path('assets/praxis-classics.js').write_text('/* Historical public-domain texts; Standard Ebooks transcription contributions CC0 1.0. See in-app source credits and docs/Becoming.md. */\nvar PRAXIS_CLASSICS='+json.dumps(result,ensure_ascii=False,separators=(',',':'))+';\n')
