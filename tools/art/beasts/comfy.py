import json,sys,time,uuid,urllib.request as R,urllib.parse as P
H='http://127.0.0.1:8188'
def up(f):
    b=uuid.uuid4().hex;n=f'beast_{b[:10]}.png'
    d=(f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="{n}"\r\nContent-Type: image/png\r\n\r\n').encode()+open(f,'rb').read()+f'\r\n--{b}--\r\n'.encode()
    return json.load(R.urlopen(R.Request(H+'/upload/image',d,{'Content-Type':f'multipart/form-data; boundary={b}'})))['name']
def send(w,front=False): return json.load(R.urlopen(R.Request(H+'/prompt',json.dumps({'prompt':w,**({'front':True} if front else {})}).encode(),{'Content-Type':'application/json'})))['prompt_id']
def wait(p):
    while 1:
        h=json.load(R.urlopen(f'{H}/history/{p}'))
        if p in h:
            if not any('images' in o for o in h[p]['outputs'].values()): sys.exit('FAILED '+json.dumps(h[p]['status'])[-1500:])
            return [i for o in h[p]['outputs'].values() for i in o.get('images',[]) if i['filename'].endswith('.png')]
        time.sleep(2)
def get(i,f): open(f,'wb').write(R.urlopen(H+'/view?'+P.urlencode({k:i[k] for k in('filename','subfolder','type')})).read())
