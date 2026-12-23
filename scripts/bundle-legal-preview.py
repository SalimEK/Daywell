"""Render the unchanged bundled legal PDF as offline, in-app page images."""
from pathlib import Path
import base64, hashlib, io, json, re, sys
import fitz
from PIL import Image
root=Path(__file__).resolve().parents[1]
pdf=root/'assets/Praxis-Legal-Package.pdf'
file=root/'legal.js'
pages=[]
with fitz.open(pdf) as doc:
    for page in doc:
        pix=page.get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False)
        image=Image.frombytes('RGB',(pix.width,pix.height),pix.samples).quantize(colors=32)
        data=io.BytesIO();image.save(data,'PNG',optimize=True)
        pages.append('data:image/png;base64,'+base64.b64encode(data.getvalue()).decode('ascii'))
bundle={'sha256':hashlib.sha256(pdf.read_bytes()).hexdigest(),'pages':pages}
block='/* BEGIN GENERATED LEGAL PDF PREVIEW */\nconst PraxisLegalPreview='+json.dumps(bundle,separators=(',',':'))+';\n/* END GENERATED LEGAL PDF PREVIEW */'
source=file.read_text()
start='/* BEGIN GENERATED LEGAL PDF PREVIEW */'
end='/* END GENERATED LEGAL PDF PREVIEW */'
if start in source:
    left,right=source.index(start),source.index(end)+len(end)
    result=source[:left]+block+source[right:]
else:
    result=source.replace("'use strict';","'use strict';\n"+block,1)
if '--check' in sys.argv:
    if result!=source:sys.exit('Legal PDF preview is stale')
else:
    file.write_text(result)
print(len(pages),'legal PDF pages; source SHA-256',bundle['sha256'])
