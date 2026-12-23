"""First-use receipt fixture for disposable functional-test browser contexts only."""
import json
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlsplit

@lru_cache(maxsize=1)
def fixture_receipt():
    raw = (Path(__file__).resolve().parent.parent / 'legal-texts.js').read_text(encoding='utf-8')
    bundle = json.loads(raw.split('window.PraxisLegalTexts = ', 1)[1].strip().removesuffix(';'))
    return {k: bundle[k] for k in ('version', 'fingerprint', 'effectiveDate')} | {
        'accepted': True, 'acceptedAt': '2026-12-23T12:00:00.000Z'
    }

def goto_accepted(page, url, *args, **kwargs):
    if not getattr(page, '_praxis_receipt_installed', False):
        origin = urlsplit(url)
        page.add_init_script(f"""try {{
          if (location.origin === {json.dumps(origin.scheme + '://' + origin.netloc)} &&
              !localStorage.getItem('praxis_legal_acceptance_v1'))
            localStorage.setItem('praxis_legal_acceptance_v1', {json.dumps(json.dumps([fixture_receipt()]))});
        }} catch (_) {{}}""")
        page._praxis_receipt_installed = True
    response = page.goto(url, *args, **kwargs)
    page.wait_for_function("window.__praxisStarted === true")
    return response
