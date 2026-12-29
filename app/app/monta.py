import re,shutil,asyncio,os
s=open('/home/claude/app/index.html').read()
s,k=re.subn(r'<link href="https://fonts.googleapis[^>]*>','',s);assert k==1
s=s.replace('<style>','<style>@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(archivo.woff2) format("woff2")}',1)
# sempre claro no aplicativo: funciona em WebView antigo, sem light-dark()
def claro(t):
  while 'light-dark(' in t:
    i=t.index('light-dark(');d=0;v=None
    for j in range(i+10,len(t)):
      c=t[j]
      if c=='(':d+=1
      elif c==')':
        d-=1
        if d==0:break
      elif c==',' and d==1 and v is None:v=j
    t=t[:i]+t[i+11:v]+t[j+1:]
  return t
s=claro(s).replace('color-scheme:light dark','color-scheme:light');s=re.sub(r':root\[data-theme=dark\]\{[^}]*\}','',s)
assert 'light-dark' not in s and 'googleapis' not in s
os.makedirs('assets/vendor',exist_ok=True);open('assets/index.html','w').write(s);shutil.copy('/home/claude/app/vendor/jspdf.umd.min.js','assets/vendor/');shutil.copy('/home/claude/n/node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2','assets/archivo.woff2')
m=re.search(r"const maq=\(n,x=''\)=>`(.*?)`;",s,re.S)[1];m=m[m.index('<g class="mq">'):m.index('</g><circle class')];m=re.sub(r'<text.*?</text>','',m,flags=re.S);m=re.sub(r'<path class="feixe"[^>]*>','',m)
def roda(x,y,r):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#14151f"/><circle cx="{x}" cy="{y}" r="{r*.58}" fill="#c9cfe2"/><circle cx="{x}" cy="{y}" r="{r*.2}" fill="#555b75"/>'
m=re.sub(r'\$\{roda\((\d+),(\d+),(\d+)\)\}',lambda a:roda(*map(int,a.groups())),m)+'</g>';assert '${' not in m
fr=f'<svg xmlns="http://www.w3.org/2000/svg" width="432" height="432" viewBox="0 0 432 432"><g transform="translate(66 88) scale(.415)"><g transform="translate(-45 0)">{m}</g></g></svg>'
fu='<svg xmlns="http://www.w3.org/2000/svg" width="432" height="432"><defs><radialGradient id="a" cx=".6" cy=".35" r=".8"><stop stop-color="#4660ff"/><stop offset=".55" stop-color="#1d2fbd"/><stop offset="1" stop-color="#101b80"/></radialGradient></defs><rect width="432" height="432" fill="url(#a)"/><rect y="272" width="432" height="160" fill="#0003"/></svg>'
from playwright.async_api import async_playwright as P
async def main():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':432,'height':432})
    for n,x in[('frente',fr),('fundo',fu),('previa',None)]:
      h=x or f'<div style="width:288px;height:288px;margin:72px;border-radius:64px;overflow:hidden;position:relative"><div style="position:absolute;inset:-72px">{fu}</div><div style="position:absolute;inset:-72px">{fr}</div></div>'
      await g.set_content('<body style="margin:0">'+h);await g.screenshot(path=('res/drawable-nodpi/' if x else '')+n+'.png',omit_background=True)
    await b.close()
asyncio.run(main())
