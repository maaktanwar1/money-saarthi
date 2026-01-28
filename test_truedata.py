import websocket
import ssl
import json

user = 'trial636'
password = 'aditya636'

for port in [8082, 8084, 8086]:
    try:
        ws_url = f'wss://push.truedata.in:{port}?user={user}&password={password}'
        print(f'Trying port {port}...')
        
        ws = websocket.WebSocket(sslopt={'cert_reqs': ssl.CERT_NONE})
        ws.connect(ws_url, timeout=10)
        
        response = ws.recv()
        data = json.loads(response)
        msg = data.get('message', 'SUCCESS' if data.get('success') else 'FAILED')
        print(f'  Port {port}: {msg}')
        
        if data.get('success'):
            print(f'  Subscription: {data.get("subscription")}')
            print(f'  Max Symbols: {data.get("maxsymbols")}')
            print(f'  Valid Until: {data.get("validity")}')
        
        ws.close()
    except Exception as e:
        print(f'  Port {port}: Error - {e}')
