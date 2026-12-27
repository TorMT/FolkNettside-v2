# The still pictures of the equipment guide: assets/scenes/bruk-<id>.webp, one for each 3D scene.
#   python3 -m http.server 8262 --bind 127.0.0.1 &
#   python3 scripts/bruk-bilder.py 8262 [id ...]
import base64,pathlib,sys
from playwright.sync_api import sync_playwright

root=pathlib.Path(__file__).resolve().parent.parent
port,wanted=sys.argv[1],sys.argv[2:]
W,H=960,720
with sync_playwright() as s:
    b=s.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':W,'height':H});errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(f'http://127.0.0.1:{port}/tests/')
    p.set_content(f'<base href="http://127.0.0.1:{port}/"><style>body{{margin:0}}canvas{{display:block;width:{W}px;height:{H}px}}</style>')
    ids=wanted or p.evaluate('async()=>(await import("/src/dykking/bruk3d.js")).BRUK_IDS')
    for name in ids:
        url=p.evaluate('''async id=>{
          const {createBruk}=await import("/src/dykking/bruk3d.js");
          const canvas=document.createElement("canvas");document.body.replaceChildren(canvas);
          const bruk=await createBruk(null,canvas,id,{auto:false});
          bruk.seek(bruk.stillAt);
          // The scenes on land are see-through; they get the colours of the page behind them.
          const out=document.createElement("canvas");out.width=canvas.width;out.height=canvas.height;
          const draw=out.getContext("2d"),sea=draw.createLinearGradient(0,0,0,out.height);
          sea.addColorStop(0,"#0f5c7a");sea.addColorStop(1,"#06263a");draw.fillStyle=sea;draw.fillRect(0,0,out.width,out.height);
          bruk.seek(bruk.stillAt);draw.drawImage(canvas,0,0);
          bruk.dispose();
          return out.toDataURL("image/webp",.82)}''',name)
        (root/'assets'/'scenes'/f'bruk-{name}.webp').write_bytes(base64.b64decode(url.split(',')[1]))
        print(name,end=' ',flush=True)
    print('\nfeil:',errors)
    b.close()
