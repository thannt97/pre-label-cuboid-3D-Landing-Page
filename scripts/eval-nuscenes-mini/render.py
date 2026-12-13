from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess,imageio_ffmpeg
from PIL import Image
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 page=browser.new_page(viewport={'width':1440,'height':810})
 page.on('pageerror',lambda e:print(e,flush=True))
 page.goto(Path('demo.html').resolve().as_uri())
 for i,name in enumerate(['input','output','compare']):
  page.evaluate(f'pred.checked={int(i>0)};truth.checked={int(i==2)};draw()')
  page.screenshot(path=name+'.png')
  Image.open(name+'.png').resize((720,405)).save(name+'-small.png')
 assert page.locator('#np').inner_text()=='53'
 enc=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','image2pipe','-framerate','8','-vcodec','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-preset','fast','-crf','17','-movflags','+faststart','demo.mp4'],stdin=subprocess.PIPE)
 for j in range(216):
  f=max(0,(j-60)//4)
  title='01   /   Đám mây điểm LiDAR' if j<20 else '02   /   Cuboid do CenterPoint dự đoán' if j<40 else '03   /   Đối chiếu với nhãn chuẩn' if j<60 else '04   /   Dự đoán qua 39 khung hình'
  page.evaluate(f"bar.value={f};angle={-.38+.004*j};pitch={.54+.004*max(0,j-120)};pred.checked={int(j>=20)};truth.checked={int(40<=j<60)};msg.textContent='{title}';draw()")
  enc.stdin.write(page.screenshot(type='jpeg',quality=94))
 enc.stdin.close();assert enc.wait()==0
 browser.close()
