"""Quick API smoke test."""
import sys
sys.path.insert(0, ".")
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app, raise_server_exceptions=True)
r = client.post('/auth/login', data={'username': 'admin', 'password': 'admin123'})
token = r.json()['access_token']
h = {'Authorization': 'Bearer ' + token}

tests = [
    ('GET',  '/health',  None),
    ('GET',  '/workers/', h),
    ('GET',  '/workers/W-104', h),
    ('GET',  '/workers/W-104/risk-explanation', h),
    ('GET',  '/analytics/dashboard', h),
    ('GET',  '/analytics/insights', h),
    ('GET',  '/incidents/', h),
    ('GET',  '/alerts/', h),
    ('GET',  '/zones/', h),
    ('GET',  '/simulation/scenarios', h),
    ('POST', '/simulation/run-scenario/scenario_missing_helmet', h),
    ('POST', '/risk/calculate/W-104', h),
]

all_pass = True
for method, path, headers in tests:
    try:
        r2 = (client.get if method == 'GET' else client.post)(path, headers=headers)
        ok = r2.status_code < 400
        status = 'PASS' if ok else 'FAIL'
        print(status, r2.status_code, method, path)
        if not ok:
            all_pass = False
            print('  ERROR:', r2.text[:200])
    except Exception as e:
        print('ERROR', method, path, ':', str(e)[:120])
        all_pass = False

print()
print('ALL ENDPOINTS PASS' if all_pass else 'SOME FAILURES')
