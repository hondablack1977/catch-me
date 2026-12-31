"""Serve only the generated site. An explicit second launcher enables Wi-Fi play."""
from contextlib import closing
from pathlib import Path
from urllib.parse import urlsplit
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import http.client,ipaddress,re,secrets,subprocess,sys,tempfile,threading

base=Path(__file__).resolve().parent
root=base/('本地试听' if '--audition' in sys.argv and '--wifi' not in sys.argv else 'site')
test='--test' in sys.argv
lan='--wifi' in sys.argv
prefix='/local-play-'+secrets.token_urlsafe(18)+'/' if lan else '/catch-me/'
def local_address():
    if test or not lan: return '127.0.0.1'
    for dev in ('en0','en1','en2','en3','en4','en5','en6'):
        value=subprocess.run(['/usr/sbin/ipconfig','getifaddr',dev],capture_output=True,text=True)
        if value.returncode or not value.stdout.strip():continue
        ip=ipaddress.IPv4Address(value.stdout.strip())
        if any(ip in ipaddress.ip_network(net) for net in ('10.0.0.0/8','172.16.0.0/12','192.168.0.0/16')):return str(ip)
    sys.exit('请先连接家庭 Wi-Fi。')
files={prefix:root/'index.html',prefix+'three-LICENSE.txt':root/'three-LICENSE.txt'}
for f in (root/'assets').iterdir():
    if re.fullmatch(r'[a-zA-Z_]+-[a-f0-9]{12,16}\.(bin|jpg|mp3)',f.name) and not f.is_symlink():
        files[prefix+'assets/'+f.name]=f
class ReadOnly(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        f=files.get(urlsplit(self.path).path)
        if f is None:
            self.send_error(404)
            return
        mime={'.mp3':'audio/mpeg','.html':'text/html; charset=utf-8','.txt':'text/plain; charset=utf-8','.jpg':'image/jpeg','.bin':'application/octet-stream'}
        data=f.read_bytes()
        partial=f.suffix=='.mp3' and self.headers.get('Range')
        if partial:
            match=re.fullmatch(r'bytes=(\d*)-(\d*)',partial)
            size=len(data)
            if not match or not any(match.groups()):
                self.send_error(416)
                return
            left,right=match.groups()
            start=int(left) if left else max(0,size-int(right))
            end=min(size-1,int(right)) if left and right else size-1
            if start>end:
                self.send_response(416)
                self.send_header('Content-Range',f'bytes */{size}')
                self.end_headers()
                return
            data=data[start:end+1]
        self.send_response(206 if partial else 200)
        if f.suffix=='.mp3':self.send_header('Accept-Ranges','bytes')
        if partial:self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
        self.send_header('Content-Type',mime[f.suffix])
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-cache' if f.suffix=='.html' else 'private, max-age=604800, immutable')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('X-Content-Type-Options','nosniff')
        self.end_headers()
        if self.command=='GET':
            try:self.wfile.write(data)
            except (BrokenPipeError,ConnectionResetError):pass
    do_HEAD=do_GET
def qr(url,tmp):
    swift=base.parent/'触屏版_v1'
    out=subprocess.check_output(['/usr/bin/swift',str(swift/'扫码.swift'),url],text=True,timeout=45)
    if test:
        subprocess.run(['/usr/bin/swift',str(swift/'验码.swift'),url],input=out,text=True,timeout=45,check=True)
        return
    q=Path(tmp)/'扫码.html'
    q.write_text(f'''<!doctype html><meta charset="utf-8"><title>来抓我呀！ · 扫码试玩</title>
    <style>body{{text-align:center;background:#fff1d7;font:18px system-ui;color:#153e43;margin:8vh auto}}img{{width:min(72vw,340px);padding:34px;border-radius:24px;background:white;image-rendering:pixelated}}a{{color:#11625c}}</style>
    <h1>来抓我呀！</h1><p>手机或平板连接同一个 Wi-Fi，扫码横屏开追。</p>
    <img src="data:image/png;base64,{out.strip()}"><p><a href="{url}">在 Mac 上打开游戏</a></p>
    <p>结束分享请在终端按 Control + C</p>''',encoding='utf8')
    subprocess.run(['/usr/bin/open',str(q)])
ip=local_address()
preferred=56998 if root.name=='本地试听' else 19686
try: httpd=ThreadingHTTPServer((ip,0 if test else preferred),ReadOnly)
except OSError: httpd=ThreadingHTTPServer((ip,0),ReadOnly)
with httpd,tempfile.TemporaryDirectory() as tmp:
    port=httpd.server_port
    url=f'http://{ip}:{port}'+prefix
    if test:
        threading.Thread(target=httpd.serve_forever,daemon=True).start()
        for path,f in files.items():
            with closing(http.client.HTTPConnection(ip,port)) as c:
                c.request('GET',path+'?device=phone')
                resp=c.getresponse()
                assert resp.status==200 and resp.read()==f.read_bytes()
            if f.suffix=='.mp3':
                with closing(http.client.HTTPConnection(ip,port)) as c:
                    c.request('GET',path,headers={'Range':'bytes=0-1'})
                    resp=c.getresponse()
                    assert resp.status==206 and resp.read()==f.read_bytes()[:2]
        for path in ('/',prefix+'../README.md',prefix+'assets/',prefix+'loader.js'):
            with closing(http.client.HTTPConnection(ip,port)) as c:
                c.request('GET',path)
                assert c.getresponse().status==404
        if lan:qr(url,tmp)
        httpd.shutdown()
        print('PASS',len(files),'public paths, private paths denied')
    else:
        print('本地试玩',url,'\n结束请按 Control + C。',flush=True)
        if lan:
            try:qr(url,tmp)
            except (OSError,subprocess.SubprocessError):print('请在手机浏览器输入上方地址。')
        elif '--headless' not in sys.argv:subprocess.run(['/usr/bin/open',url])
        try:httpd.serve_forever()
        except KeyboardInterrupt:print('已关闭。')
