"""Checks the OpenAI submission limits and builds the ZIP. Run: python build.py [output.zip]"""
import json, struct, sys, zipfile
from pathlib import Path

root = Path(__file__).resolve().parent
plugin = json.loads((root / 'plugin.json').read_text(encoding='utf-8'))
mcp = json.loads((root / 'mcp.json').read_text(encoding='utf-8'))
oai = plugin['extensions']['com.openai']
ui = oai['interface']

def limit(label, text, n):
    assert 0 < len(text) <= n, f'{label}: {len(text)} characters, limit {n}'

limit('name', plugin['name'], 64)
limit('displayName', ui['displayName'], 30)
limit('shortDescription', ui['shortDescription'], 30)
limit('longDescription', ui['longDescription'], 4000)
limit('developerName', ui['developerName'], 80)
assert len(plugin['keywords']) <= 25 and len(ui['capabilities']) <= 20
assert len(ui['defaultPrompt']) <= 3
for p in ui['defaultPrompt']:
    limit('defaultPrompt', p, 128)
for k in ('websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL'):
    assert ui[k].startswith('https://'), k
cases = oai['review']['test_cases']
assert len(cases['positive']) == 5 and len(cases['negative']) == 3
for c in cases['positive']:
    assert all(c.get(k) for k in ('description', 'prompt', 'tools_triggered', 'expected_behavior'))
assert len(mcp['mcpServers']) == 1

files = ['plugin.json', 'mcp.json', *sorted({ui['logo'][2:], ui['composerIcon'][2:]})]
for f in files[2:]:
    w, h = struct.unpack('>II', (root / f).read_bytes()[16:24])
    assert w == h and 48 <= w <= 4096, f'{f}: {w}x{h}'

out = Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'spritz-game-publishing-tools.zip'
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(root / f, f)
if not oai['review'].get('demo_recording_url'):
    print('Still missing: review.demo_recording_url (needed before "Submit for review").')
print('Built', out)
