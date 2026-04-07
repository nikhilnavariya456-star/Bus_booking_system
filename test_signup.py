import urllib.request
import json
from urllib.error import HTTPError

req = urllib.request.Request(
    'http://127.0.0.1:8000/api/v1/auth/signup',
    data=json.dumps({'username':'python_tester_2', 'password':'Pass@123'}).encode('utf-8'),
    headers={'Content-Type': 'application/json'}
)

try:
    print("SUCCESS: ", urllib.request.urlopen(req).read().decode('utf-8'))
except HTTPError as e:
    print("ERROR BODY: ", e.read().decode('utf-8'))
except Exception as e:
    print("OTHER ERROR: ", str(e))
