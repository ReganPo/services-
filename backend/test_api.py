import requests

resp = requests.post('http://127.0.0.1:5000/auth/login', json={'email':'admin@proserve.com','password':'admin123'})
print('status', resp.status_code)
print(resp.json())
