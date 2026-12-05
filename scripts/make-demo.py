"""Build publication assets from real local synthetic fixture browser captures.
Requires Pillow. Run capture-demo.mjs first; never point it at a real project.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root=Path(__file__).resolve().parents[1]
import argparse
parser=argparse.ArgumentParser()
parser.add_argument('captures',type=Path)
parser.add_argument('--output-dir',type=Path,required=True)
args=parser.parse_args()
source=args.captures.resolve()
dest=args.output_dir.resolve()
if dest==root/'assets' or root/'assets' in dest.parents:
 parser.error('Use a separate output directory; published assets require manual review.')
dest.mkdir(parents=True,exist_ok=True)
if any((dest/name).exists() for name in ['demo.gif','social-preview.png']):
 parser.error('Refusing to overwrite existing output.')
font_paths=['/System/Library/Fonts/Supplemental/Arial.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','C:/Windows/Fonts/arial.ttf']
bold_paths=['/System/Library/Fonts/Supplemental/Arial Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','C:/Windows/Fonts/arialbd.ttf']
def f(size,bold=False):
 for p in (bold_paths if bold else font_paths):
  if Path(p).exists(): return ImageFont.truetype(p,size)
 return ImageFont.load_default()
BG='#101827'; PANEL='#17283d'; TXT='#e8f0fa'; ACC='#42c7aa'; MUT='#aebed0'; AMB='#ffc76b'
def frame():
 im=Image.new('RGB',(1280,640),BG); d=ImageDraw.Draw(im);d.rounded_rectangle((36,34,1244,606),radius=20,fill=PANEL,outline=ACC,width=2);return im,d
def text(d,xy,s,size=28,color=TXT,bold=False):
 d.text(xy,s,font=f(size,bold),fill=color)
def footer(d,i):
 text(d,(70,568),'SYNTHETIC FIXTURE  /  NOT A FULL AI-AGENT CERTIFICATION',16,MUT,True)
 text(d,(1142,568),f'{i}/5',18,ACC,True)
def shot(im,path,box):
 img=Image.open(path).convert('RGB');img.thumbnail((box[2],box[3]));im.paste(img,(box[0],box[1]));return img.size
# Social media preview matching the repository's existing visual identity.
im,d=frame();text(d,(78,91),'OPEN SOURCE  /  AI AGENT SKILL',25,ACC,True);text(d,(78,184),'Entire Audit Skill',79,TXT,True)
text(d,(82,294),'Evidence-based project review and launch readiness',36);text(d,(82,384),'Security  ·  UI/UX  ·  Functionality  ·  Data  ·  Operations',29,MUT);text(d,(82,479),'AUDIT ONLY BY DEFAULT  ·  GPL-3.0 LICENSE',25,ACC,True)
im.save(dest/'social-preview.png',optimize=True)
frames=[]
im,d=frame();text(d,(75,82),'01  /  Start an entire audit',40,TXT,True)
text(d,(75,156),'Discover project  →  freeze baseline  →  verify evidence',32,ACC)
text(d,(75,233),'Read-only production observation; isolated synthetic tests.',28)
text(d,(75,292),'Security, functionality, visual design, missing features and more.',27)
text(d,(75,382),'This demonstration uses real HTTP and Chrome fixture checks.',27,MUT)
footer(d,1);frames.append(im)
im,d=frame();text(d,(75,69),'02  /  Inspect rendered pages',40,TXT,True)
text(d,(75,128),'Desktop',23,ACC,True);text(d,(752,128),'Narrow viewport',23,ACC,True)
print('desktop capture:',Image.open(source/'desktop.png').size)
print('mobile capture:',Image.open(source/'mobile.png').size)
shot(im,source/'desktop.png',(75,167,640,377));shot(im,source/'mobile.png',(752,167,440,377))
footer(d,2);frames.append(im)
im,d=frame();text(d,(75,69),'03  /  Review the admin interface',40,TXT,True)
text(d,(75,130),'Actual Chrome render of the deliberately flawed fixture',25,ACC)
shot(im,source/'admin.png',(75,174,730,355))
text(d,(850,200),'Visual review',25,ACC,True);text(d,(850,249),'Low-contrast',27,AMB);text(d,(850,286),'Save button',27,AMB)
text(d,(850,352),'Check consistency',23);text(d,(850,387),'and accessibility.',23)
footer(d,3);frames.append(im)
im,d=frame();text(d,(75,72),'04  /  Verify real HTTP behavior',40,TXT,True)
text(d,(75,145),'Observed synthetic requests',27,ACC,True)
for i,(label,result,color) in enumerate([('Alice → own order','200',ACC),('Alice → Bob’s order','200  /  defect',AMB),('Promised password recovery','404  /  missing',AMB),('After scoped sandbox fix: foreign order','404',ACC)]):
 y=207+i*68;d.line((75,y+52,1195,y+52),fill='#30455c',width=1);text(d,(75,y),label,28);text(d,(850,y),result,28,color,True)
footer(d,4);frames.append(im)
im,d=frame();text(d,(75,70),'05  /  Readable findings and next steps',40,TXT,True)
text(d,(75,144),'Structured report example  ·  selected fixture findings',25,ACC)
for y,label,detail in [(207,'ISSUE-001','Order ownership defect  |  verify authorization'),(275,'FEATURE-001','Promised recovery missing  |  implement only if approved'),(343,'IMP-001','Review low-contrast admin controls'),(411,'SUGGESTION-001','Optional feature  |  never an automatic launch task')]:
 d.line((75,y+49,1195,y+49),fill='#30455c',width=1);text(d,(75,y),label,24,ACC,True);text(d,(335,y),detail,23)
text(d,(75,505),'Selected synthetic HTTP and regression checks.',25,ACC,True)
footer(d,5);frames.append(im)
frames=[x.quantize(colors=128) for x in frames]
frames[0].save(dest/'demo.gif',save_all=True,append_images=frames[1:],duration=[3500,4000,3500,4000,4500],loop=0,optimize=True,disposal=2)
for name in ['social-preview.png','demo.gif']:
 p=dest/name; print(name,p.stat().st_size,'bytes',Image.open(p).size)
