"""Optional local camera/print-file bridge. Run only on a trusted private network."""
import argparse, hmac, secrets, socket, threading, time, datetime, pathlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs
import cv2

ROOT=pathlib.Path(__file__).resolve().parent
JOBS=ROOT/'print_jobs'
KEY=secrets.token_urlsafe(24)
LOCK=threading.Lock()
FRAME=None
ERROR='Waiting for camera frame. Check camera index and webcam mode.'
STOP=threading.Event()

def camera_loop(index):
    global FRAME, ERROR
    while not STOP.is_set():
        cap=cv2.VideoCapture(index)
        if not cap.isOpened():
            with LOCK: FRAME=None; ERROR=f'Cannot open camera index {index}. Close camera apps and try another index.'
            cap.release(); STOP.wait(2); continue
        cap.set(cv2.CAP_PROP_FRAME_WIDTH,1920)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT,1080)
        while not STOP.is_set():
            ok, frame=cap.read()
            if not ok:
                with LOCK: FRAME=None; ERROR='Camera stopped delivering frames. Reconnecting…'
                break
            ok, data=cv2.imencode('.jpg',frame,[cv2.IMWRITE_JPEG_QUALITY,92])
            if ok:
                with LOCK: FRAME=data.tobytes(); ERROR=''
            STOP.wait(.04)
        cap.release(); STOP.wait(1)

class Handler(BaseHTTPRequestHandler):
    def send_bytes(self, data, typ='text/plain; charset=utf-8', code=200):
        self.send_response(code); self.send_header('Content-Type',typ); self.send_header('Content-Length',str(len(data))); self.send_header('Cache-Control','no-store'); self.send_header('X-Content-Type-Options','nosniff'); self.send_header('Referrer-Policy','no-referrer'); self.end_headers()
        try: self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError): pass
    def authorized(self):
        supplied=parse_qs(urlsplit(self.path).query).get('key',[''])[0]
        if not hmac.compare_digest(supplied,KEY):
            self.send_bytes(b'Invalid bridge link. Copy the current link from the laptop.',code=403); return False
        return True
    def do_GET(self):
        path=urlsplit(self.path).path
        if path in ('/','/index.html'):
            if not self.authorized(): return
            self.send_bytes((ROOT/'public'/'index.html').read_bytes(),'text/html; charset=utf-8')
        elif path=='/api/frame':
            if not self.authorized(): return
            with LOCK: frame,error=FRAME,ERROR
            if frame is None: self.send_bytes(error.encode(),code=503)
            else: self.send_bytes(frame,'image/jpeg')
        else: self.send_bytes(b'Not found',code=404)
    def do_POST(self):
        if urlsplit(self.path).path!='/api/save': self.send_bytes(b'Not found',code=404); return
        if not self.authorized(): return
        try: size=int(self.headers.get('Content-Length','0'))
        except ValueError: size=0
        if not 0<size<=12*1024*1024 or self.headers.get_content_type()!='image/jpeg': self.send_bytes(b'Expected a JPEG under 12 MB',code=400); return
        self.connection.settimeout(15)
        try: data=self.rfile.read(size)
        except (OSError,TimeoutError): self.send_bytes(b'Upload timed out',code=408); return
        if len(data)!=size or not data.startswith(b'\xff\xd8') or not data.endswith(b'\xff\xd9'): self.send_bytes(b'Invalid JPEG',code=400); return
        JOBS.mkdir(exist_ok=True)
        name='booth-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S')+'-'+secrets.token_hex(3)+'.jpg'
        try: (JOBS/name).write_bytes(data)
        except OSError: self.send_bytes(b'Could not save print file',code=500); return
        print('Saved:',name,flush=True); self.send_bytes(name.encode())
    def log_message(self,*args): pass # do not log the secret key or photos

def local_ips():
    ips=set()
    try:
        with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as s:
            s.connect(('192.0.2.1',80)); ips.add(s.getsockname()[0])
    except OSError: pass
    try: ips.update(socket.gethostbyname_ex(socket.gethostname())[2])
    except OSError: pass
    return sorted(x for x in ips if not x.startswith('127.'))

def main():
    p=argparse.ArgumentParser(); p.add_argument('--camera',type=int,default=0); p.add_argument('--port',type=int,default=8765); p.add_argument('--bind',default='0.0.0.0'); a=p.parse_args()
    server=ThreadingHTTPServer((a.bind,a.port),Handler); server.daemon_threads=True
    worker=threading.Thread(target=camera_loop,args=(a.camera,),daemon=True); worker.start()
    print('\nLITTLE PROOF — local bridge. Use a trusted private network only.\nCamera index:',a.camera)
    for ip in ['127.0.0.1',*local_ips()]: print(f'http://{ip}:{a.port}/?bridge=1&key={KEY}')
    print('Open a non-127 link on the iPad. Keep this terminal open. Ctrl+C stops the bridge.\nPrint files:',JOBS,flush=True)
    try: server.serve_forever()
    except KeyboardInterrupt: pass
    finally: STOP.set(); server.server_close()
if __name__=='__main__': main()
