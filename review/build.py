from pathlib import Path
import json,subprocess,random,math
random.seed(3)
root=Path(__file__).resolve().parent
palette=dict(shell='ffe4c6',coral='ce6349',glass='18324b',brass='c4874c',trim='114755',mint='58ffed',pink='ff386d',lamp='ffbd6a',white='fff1db',stone='a68d84',road='403b50',bark='70403b',ink='162338',leaf='245343',clay='ab4835')
parts=[]
def add(m,shape,x,y,z,rot=0):
 c=tuple(round(int(palette[m][i:i+2],16)/255,4) for i in (0,2,4))
 parts.append(f'{prefix}_{m}_{len(parts)} = {shape} | rot(0,0,{rot}) | move({x:.5f},{y:.5f},{z:.5f}) | mat("{m}",color={c},metallic={.55 if m in ["glass","brass"] else .08},roughness={.18 if m=="glass" else .54})')
def box(m,x,y,z,w,d,h,b=0,rot=0):
 add(m,f'box({w},{d},{h})'+(f' | bevel(all,{b},3)' if b else ''),x,y,z,rot)
def pole(m,x,y,z,r,h):add(m,f'cyl({r},{h},segs=16)',x,y,z)
def save(name):
 path=root/(name+'.sculta');path.write_text('\n'.join(parts)+'\n')
 p=subprocess.run([root.parent/'.tools/bin/sculta','eval','--strict','--scene','--out',root/(name+'.glb')],input=path.read_text(),text=True,capture_output=True)
 if p.returncode:raise Exception((p.stderr+p.stdout)[:450])
 print(name,len(parts));parts.clear()
prefix='grounds'
box('stone',0,8,-.45,86,27,.9,.11)
box('road',0,-9,-.57,86,7,1)
box('stone',0,-14,-.51,86,3,1)
for i in range(-26,27):
 x=i*1.6
 box('shell',x,-5.48,-.015,1.58,.22,.17,.02)
 if i%2:box('white',x,-9,-.06,1.7,.09,.014)
 if i%3==0:
  pole('trim',x,-15.3,.48,.055,1)
  pole('lamp',x,-15.3,1,.06,.09)
for z in [.42,.93]:box('brass',0,-15.3,z,85,.05,.05)
for i in range(11):box('shell',0,-5.87-.6*i,-.06,3,.3,.012)
for x in [-36,-24,-12,12,24,36]:
 for z,r,h,m in [(.2,.165,.4,'trim'),(1.9,.068,3.1,'brass'),(3.65,.15,.52,'white'),(3.96,.21,.12,'trim')]:pole(m,x,-5,z,r,h)
 for y in [-2,10]:
  box('shell',x,y,.28,2.35,2.1,.56,.14)
  box('bark',x,y,.56,2.1,1.86,.04)
for i in range(36):
 x=random.uniform(-68,68);y=random.uniform(32,69);h=random.uniform(5,22)
 if -32<x<-12:continue
 box('clay',x,y,h/2-1,5,5,h)
 for j in range(int(h/2.5)):
  for k in [-1,0,1]:
   if random.random()<.53:box('lamp',x+1.4*k,y-2.52,j*2.5+.9,.88,.06,.55)
save('quay')
for i in range(7):
 prefix='day'+str(i+1)
 x=[-30,-18,-9,0,9,18,30][i];y=[3,1,5,0,5,1,3][i]
 w=[9,9,5.6,13,5.6,9,9][i];floors=[2,3,4,3,4,3,2][i]
 accent=['mint','pink','lamp','mint','pink','mint','lamp'][i]
 for j in range(floors):
  z=3.18*j
  box('coral' if i%2 else 'shell',x,y+4,z+1.57,w,8,3.14,.09)
  box('glass',x,y-.05,z+1.55,w-.36,.2,2.6,.045)
  for k in range(int(w)+1):box('brass',x+(k/int(w)-.5)*(w-.42),y-.18,z+1.55,.053,.1,2.65)
  for s in [-1,1]:
   box('glass',x+s*w/2,y+4,z+1.55,.05,7.6,2.24)
   for k in range(8):box('trim',x+s*(w/2+.04),y+k+.5,z+1.55,.12,.08,2.4)
  box('shell',x,y+3.65,z+3,w+.58,9.25,.34,.085)
  box(accent,x,y-1,z+3,w+.4,.06,.055)
  if j:
   for k in range(3):box('trim',x,y-.66,z+.44+.19*k,w,.075,.045)
   for k in range(int(w)+1):box('trim',x+k-int(w)*.5,y-.66,z+.56,.04,.05,.79)
 for s in [-1,1]:
  box('coral',x+s*(w/2-.24),y-.52,1.5,.45,.84,3,.065)
  box('lamp',x+s*.64,y-.29,1.21,.042,.06,.66)
 box('trim',x,y-.89,2.49,min(w,6),.38,.77,.085)
 box('brass',x,y-1.09,2.13,min(w,6)-.2,.045,.035)
 if i==3:
  for k in range(-3,4):
   h=14.7-abs(k)*.88
   box('coral' if abs(k)>1 else 'trim',k*.86,1.4,(h+4)/2,.89,5,h-4,.08)
   box('pink' if abs(k)>1 else 'mint',k*.86,-1.14,(h+4)/2,.07,.07,h-4.4)
  box('trim',0,-1.3,10.47,2.12,.58,6.7,.17)
  for s in [-1,1]:box('lamp',s*.94,-1.62,10.5,.046,.05,6.35)
  for z,m,d,h in [(3.46,'pink',3.6,.16),(4.38,'trim',3.5,1.72),(5.3,'pink',3.6,.13),(5.5,'shell',3.75,.23),(5.68,'mint',3.69,.09)]:
   box(m,0,-1.3,z,12,d,h,.035)
  for k in range(39):
   for z in [3.68,5.09]:add('lamp','sphere(.05,segs=10)',(k-19)*.293,-3.06,z)
 else:
  for j in range(3):box('clay',x,y+4,floors*3.18+.16+j*.31,w+.6-j*.83,8.8-j*1.3,.32,.07)
  for k in range(5):box('coral',x+(k-2)*.32,y-.45,1.59+floors*1.59,.15,.65,floors*3.18-3.18)
 # Wayfinding totem
 a=x-1.75
 box('brass',a,y-2.15,1.09,1.13,.32,2.18,.08)
 box('ink',a,y-2.32,1.1,1.06,.09,2.06,.04)
 for z in [.17,2.02]:box(accent,a,y-2.38,z,.92,.03,.028)
 for j in range(13):box(accent,a+(j-6)*.066,y-2.38,.49,.038,.03,random.uniform(.06,.34))
save('campus')
palette.update(umber='934c32',copper='b96842',tan='ce865e',hair='231925',denim='26344a',jade='098f88',rose='e4465e',lime='c4de70',ochre='eda23a',lilac='9172cd',lip='80352e')
def oval(m,a,d,h,w,l,r):
 add(m,f'sphere(1,segs=20,rings=12) | scale({w},{l},{r})',x+a,y+d,h)
def form(m,rows):
 rings=[]
 for z,w,d,a,b in rows:
  rings.append((z,[(round(a+w*math.cos(i*math.pi/10),5),round(b+d*math.sin(i*math.pi/10),5)) for i in range(20)]))
 add(m,f'loft({rings})',x,y,0)
for i in range(7):
 prefix='host'+str(i+1)
 x=[-30,-18,-9,0,9,18,30][i]+.36;y=[3,1,5,0,5,1,3][i]-2.52
 skin=['umber','tan','copper'][i%3];shirt=['jade','ochre','rose','lilac','lime','trim','coral'][i]
 hair='hair';pants='denim' if i%2 else 'ink'
 for s in [-1,1]:
  a=s*.133;d=s*.052
  oval('shell',a,d-.035,.067,.075,.152,.063)
  oval(pants,a,d,.105,.069,.104,.072)
  form(pants,[(.12,.064,.074,a,d),(.19,.075,.085,a,d),(.43,.075,.081,a,-.024),(.53,.079,.09,a,-.03),(.8,.096,.106,s*.092,0),(.945,.084,.102,s*.085,0)])
  oval(skin,s*.243,-.06,.81,.041,.046,.097)
  oval(skin,s*.216,-.093,.835,.019,.023,.048)
  form(skin,[(.86,.032,.036,s*.244,-.06),(1.04,.055,.055,s*.255,.018),(1.16,.049,.055,s*.245,.016),(1.28,.06,.067,s*.217,0)])
  form(shirt,[(1.17,.076,.082,s*.246,.014),(1.34,.078,.093,s*.208,0),(1.405,.06,.072,s*.185,0),(1.43,.024,.048,s*.16,0)])
  oval(skin,s*.096,0,1.595,.02,.021,.037)
  oval('ink',s*.046,-.103,1.609,.049,.016,.031)
  oval('brass',s*.046,-.119,1.623,.043,.003,.003)
  add('lamp',f'cyl(.005,.254) | rot(0,{s*17},0)',x+s*.038,y-.134,1.315)
 form(shirt,[(.865,.211,.145,0,0),(.93,.207,.144,0,0),(1.04,.173,.116,0,0),(1.26,.207,.138,0,0),(1.38,.21,.127,0,0),(1.425,.164,.097,0,0),(1.45,.082,.081,0,0)])
 box('white',x,y-.15,1.16,.073,.009,.097,.003)
 box('pink',x,y-.156,1.182,.06,.004,.022)
 pole(skin,x,y,1.465,.061,.164)
 form(skin,[(1.481,.035,.044,0,-.042),(1.516,.073,.079,0,-.022),(1.576,.095,.103,0,-.006),(1.65,.098,.105,0,0),(1.715,.078,.083,0,0),(1.743,.034,.04,0,0)])
 oval(skin,0,-.107,1.58,.015,.021,.026);oval('lip',0,-.103,1.542,.027,.005,.006)
 box('ink',x,y-.111,1.612,.04,.01,.01)
 oval(hair,0,.032,1.65,.107,.098,.112)
 oval(hair,-.014,-.016,1.708,.108,.105,.061)
 if i%2:oval(hair,0,.097,1.722,.074,.064,.073);oval(hair,0,.105,1.51,.089,.052,.17)
 else:
  for j in range(12):oval(hair,random.uniform(-.079,.079),random.uniform(-.072,.043),random.uniform(1.713,1.75),.041,.046,.04)
 prefix='prop'+str(i+1);x+=1.04
 if i==4:
  pole('ink',x,y,.69,.018,1.38);pole('brass',x,y,.026,.18,.05);oval('ink',0,0,1.41,.056,.056,.089)
 else:
  box('trim',x,y,.44,.66,.43,.88,.045)
  box('lamp',x,y,.86,.68,.45,.024)
  if i==5:
   for j in range(4):box('shell' if j%2 else 'coral',x,y,.9+j*.044,.38,.29,.042,.009,8*j)
  else:
   w=[.46,.55,.88,.51,0,0,.62][i]
   box('ink',x,y,1.135,w,.072,.37,.027)
   box('mint',x,y-.04,1.14,w-.05,.012,.31)
   box('brass',x,y-.09,.91,.5,.3,.05,.012)
save('hosts')
for i in range(7):
 x=[-30,-18,-9,0,9,18,30][i]+.36;y=[3,1,5,0,5,1,3][i]-2.52
 prefix='host'+str(i+1)
 for s in [-1,1]:
  pole('brass',x+s*.244,y-.059,.89,.044,.018)
  box('hair',x+s*.094,y-.046,1.61,.008,.125,.01)
  for j in range(3):box('shell',x+s*.133,y+s*.052-.063-j*.017,.123-j*.004,.092,.009,.009)
  if i%2:oval('brass',s*.102,-.012,1.563,.009,.011,.017)
 if i%2:
  for j in range(9):oval('hair',.086-j*.022,-.059,1.675+.026*math.sin(j*.42),.029,.045,.035)
 prefix='prop'+str(i+1);x+=1.04
 if i not in [4,5]:
  box('ink',x,y-.049,1.14,[.46,.55,.88,.51,0,0,.62][i]-.07,.009,.279)
  if i!=6:
   for j in range(8):
    h=random.uniform(.034,.199)
    if i in [2,3]:box('mint' if j%2 else 'pink',x+(j-3.5)*.043,y-.056,1.036+h/2,.032,.005,h)
    else:box('mint' if j%3 else 'pink',x-.15+h*.5,y-.056,1.239-j*.027,h,.005,.01)
  for j in range(4):
   for k in range(12):box('ink',x+(k-5.5)*.037,y-.079-j*.034,.938,.032,.027,.009)
save('details')
# External sun shades, door hardware, roof services and promenade furniture
palette.update(alloy='596167',slate='293439',rubber='292d31',paint='d7ceac',terra='944d39')
for i,(x,y,w,floors) in enumerate(zip([-30,-18,-9,0,9,18,30],[3,1,5,0,5,1,3],[9,9,5.6,13,5.6,9,9],[2,3,4,3,4,3,2])):
 prefix='day'+str(i+1)
 for side in [-1,1]:
  a=x+side*.75
  box('alloy',a,y-.235,1.17,.07,.115,2.34)
  box('slate',a,y-.29,1.24,.045,.05,.35)
  for h in [.91,1.49]:box('brass',x+side*.64,y-.259,h,.048,.115,.048)
  for h in [.24,1.96]:box('alloy',x+side*.39,y-.23,h,.73,.06,.065)
  box('trim',x+side*(w/2-.28),y-.93,1.85,.185,.13,.61,.038)
  box('lamp',x+side*(w/2-.28),y-1.01,1.85,.11,.05,.44,.018)
  pole('alloy',x+side*(w/2-.12),y+8.14,floors*1.59,.07,floors*3.18)
  for j in range(floors):
   for k in range(4):box('slate',x+side*(w/2+.13),y+1+k*1.85,1.57+j*3.18,.32,.1,2.84)
  for j in range(1,floors):
   for k in range(4):box('alloy',x+side*w*.3,y-.4,j*3.18+2.15+k*.177,w*.36,.52,.038)
  a=x+side*w*.31
  box('alloy',a,y+4,3.18*floors+1.25,1.65,1.2,.91,.065)
  for j in range(8):box('slate',a,y+3.39,3.18*floors+.99+j*.075,1.45,.028,.036)
 for k in range(int(w)):box('slate',x+(k-(int(w)-1)/2),y+8.035,1.58,.065,.085,2.7)
 box('glass',x,y+8.014,1.58,w-.4,.03,2.43)
 box('rubber',x,y-.74,.012,1.9,.92,.024)
 for k in range(12):box('alloy',x,y-1.16+k*.076,.027,1.85,.018,.008)
prefix='grounds'
for x in range(-40,41,5):
 for z in [-5.92,-12.08]:
  box('rubber',x,z,-.047,.78,.35,.029)
  for k in range(11):box('alloy',x-.33+.066*k,z,-.027,.026,.336,.014)
for y in [-5.8,-12.2]:box('paint',0,y,-.052,85.5,.058,.014)
for x in [-21,-9,9,21,33]:
 for s in [-1,1]:box('paint',x+s*2.8,-7.1,-.05,.09,2.44,.016)
 box('paint',x,-8.32,-.05,5.64,.09,.016)
for x in range(-42,43,3):
 pole('slate',x,21.42,.56,.043,1.12)
for z in [.39,.74,1.1]:box('alloy',0,21.42,z,85,.048,.045)
save('street')
# Breakwaters at the road ends, and a small anchorage across the bay.
prefix='grounds'
for s in [-1,1]:
 x=42.85*s
 box('stone',x,2.9,.17,.29,36.7,.38)
 for j in range(19):
  pole('slate',x,-15+j*2,.63,.055,1.12)
 for z in [.62,1.1]:box('alloy',x,2.9,z,.054,36.7,.06)
 for j in range(5):
  pole('trim',s*41.9,-6-j*1.49,.34,.097,.83)
  pole('lamp',s*41.9,-6-j*1.49,.69,.099,.064)
 for j in range(11):
  a=s*(70+j*6.25);h=random.uniform(2.5,8)
  box('clay',a,12+math.sin(j)*4,h*.5-1,6.4,14,h,.36)
  for k in range(4):box('lamp',a-2+k*1.3,4.97+math.sin(j)*4,h*.5,.56,.09,.73)
for i,(x,y) in enumerate([(-55,-77),(-28,-57),(7,-88),(31,-63),(61,-108)]):
 prefix='boat'+str(i+1)
 form('shell',[(-.93,3.26,.68,0,0),(-.36,4.52,1.23,0,0),(.08,4.68,1.39,0,0)])
 box('trim',x,y,.16,4.4,1.91,.42,.16)
 box('shell',x,y,.46,3.87,1.83,.23,.09)
 pole('alloy',x-.58,y,5.18,.052,10.35)
 box('alloy',x+1.45,y,1.1,4.1,.09,.082)
 add('shell','extrude2d([(0,0),(4.04,0),(.04,8.85)],0,.036) | rot(90,0,0)',x-.5,y,1.15)
 add('terra' if i%2 else 'shell','extrude2d([(-3.37,0),(0,0),(0,8.1)],0,.036) | rot(90,0,0)',x-.71,y,.69)
 pole('lamp',x-.58,y,10.41,.079,.13)
save('marina')
