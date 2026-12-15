import fs from 'node:fs'
import {collect} from './data.mjs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const read = file=>fs.readFileSync(file,'utf8')
const {stats,days,languages}=process.argv[2]?JSON.parse(read(process.argv[2])):await collect()
const icons=JSON.parse(read('profile/icons.json')) // Simple Icons, CC0, https://simpleicons.org/
const face=read('profile/portrait.txt').trim().split(/\r?\n/)
assert(face.length===40 && face.every(row=>/^[0-7]{40}$/.test(row)))
const user='https://github.com/mohannadelhachimi'
const portfolio='https://mohannad-elhachimi.vercel.app/'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const seq=n=>Array.from({length:n},(_,i)=>i)
const rect=(x,y,w,h,c,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const block=(x,y,w,c)=>rect(x,y,w,w,c,w*.14)
const motion=(s,i=0,k='build')=>`<g style="animation:${k} 12s ${(i/100).toFixed(2)}s infinite both">${s}</g>`
const css=`text{font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace}
@keyframes build{0%,100%{opacity:0;transform:translateY(6px)}7%,89%{opacity:1;transform:none}}
@keyframes drop{0%,100%{opacity:0;transform:translateY(-18px)}6%,89%{opacity:1;transform:none}}
@keyframes flip{0%,100%{opacity:0;transform:scaleX(.01)}6%,89%{opacity:1;transform:none}}
@keyframes noise{0%,100%{opacity:1}12%,89%{opacity:0}}
@media(prefers-reduced-motion:reduce){g{animation:none!important}.noise{display:none}}`
const font={M:[17,27,21,21,17,17,17],O:[14,17,17,17,17,17,14],H:[17,17,17,31,17,17,17],A:[14,17,17,31,17,17,17],N:[17,25,25,21,19,19,17],D:[30,17,17,17,17,17,30]}
let longest=0,run=0,end=-1
days.forEach(([,n],i)=>{run=n?run+1:0;if(run>longest){longest=run;end=i}})
const sorted=Object.entries(languages).sort((a,b)=>b[1]-a[1])
const total=sorted.reduce((s,[,n])=>s+n,0)
assert(total>0)
const groups=sorted.length>4?[...sorted.slice(0,3),['Other',sorted.slice(3).reduce((s,[,n])=>s+n,0)]]:sorted
let cum=0
const parts=groups.map(([lang,n])=>{
 const start=Math.round(100*cum/total)
 cum+=n
 return [lang,Math.round(100*cum/total)-start]
})
const alt={}
fs.mkdirSync('assets/grid',{recursive:true})
for(const theme of ['dark','light']){
 const dark=theme==='dark'
 const [bg,tile,line,muted,ink,red]=dark?['#120c0f','#231518','#422329','#c39fa6','#fff4ee','#ff3548']:['#fff6ef','#f6e8e1','#e7cfc5','#78534e','#28191a','#cf142e']
 const palette=dark?['#211215','#49131d','#701828','#9e1e30','#ce263b','#f73b4f','#ff7680','#ffb4ae']:['#f3e6df','#720e26','#94102d','#b81733','#d73147','#ea5c65','#fc9290','#ffc1b5']
 const text=(x,y,s,size=17,c=ink,bold=400,anchor='start')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${bold}" text-anchor="${anchor}">${esc(s)}</text>`
 const title=(name,cmd)=>block(30,27,12,red)+text(54,40,name,20,ink,700)+text(930,40,cmd,15,muted,400,'end')
 function card(id,h,content,label,w=960){
  alt[id]=esc(label)
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${alt[id]}</title><style>${css}</style><rect x=".5" y=".5" width="${w-1}" height="${h-1}" rx="18" fill="${bg}" stroke="${line}"/>${content}</svg>\n`
  fs.writeFileSync(`assets/grid/${id}-${theme}.svg`,svg)
 }
 // Group cells of the same shade and phase to keep the animation lightweight.
 const batches=new Map()
 function cell(x,y,p,c,phase){
  const key=c+','+phase
  batches.set(key,(batches.get(key)||'')+`M${x} ${y}h${p}v${p}h-${p}Z`)
 }
 let header=''
 face.forEach((row,y)=>[...row].forEach((v,x)=>cell(24+x*7,24+y*7,6,palette[y<4&&(x<6||x>33)?0:+v],(x+y)%12*4)))
 let noise=''
 seq(11).forEach(y=>seq(49).forEach(x=>{
  const px=324+x*12,py=48+y*12
  const l=font['MOHANNAD'[Math.floor((x-1)/6)]]
  const on=l && (x-1)%6<5 && (l[y-2] & (16>>((x-1)%6)))
  header+=block(px,py,10.5,palette[0])
  if(on)header+=motion(block(px,py,10.5,red),20+x*2+y*2)
  const k=(x*73+y*43+x*y*19)%23
  if(k<9)noise+=block(px,py,10.5,palette[1+k%4])
 }))
 for(const [key,d] of batches){
  const [color,phase]=key.split(',')
  header+=motion(`<path fill="${color}" d="${d}"/>`,+phase)
 }
 header+='<g class="noise" style="animation:noise 12s infinite">'+noise+'</g>'
 header+=text(324,219,'Mohannad Elhachimi',26,ink,700)+text(324,253,'Data Science & AI Engineering Student',21)+block(325,273,10,red)+text(347,284,'ENSA Marrakech  /  Morocco',17,muted)
 card('header',328,header,'Mohannad Elhachimi — Data Science & AI Engineering Student at ENSA Marrakech, Morocco')
 const log=[
 ['HEAD','Open to internships and research collaborations.'],
 ['club','I lead the Advisory Office Unit at DSIA Club.'],
 ['ml','I built AquaPilot AI to flag unusual water use in simulated data.'],
 ['data','I explored how employment varies across Moroccan provinces.'],
 ['study','I study machine learning and statistical modeling at ENSA Marrakech.']]
 let about=title('about','git log --graph')
 log.forEach(([tag,s],i)=>{
  const y=83+i*42
  about+=motion((i?rect(41,y-48,3,42,red):'')+block(36,y-13,13,red)+(i?'':block(39,y-10,7,bg))+text(70,y,tag,17,red,700)+text(152,y,s,18),i*15)
 })
 card('about',282,about,log.map(r=>r[1]).join(' '))
 const names=['Python','C++','MySQL','NumPy','pandas','scikit-learn','Jupyter','Streamlit','Git','GitHub','React','Vite']
 const colors=['3776ab','528dd1','3886ab','579ddb','9874e0','f89939','ed7324','ff4b4b','f05133',ink.slice(1),'18aeca','966aff']
 let stack=title('stack','ls ~/tools')
 names.forEach((name,i)=>{
  const x=30+(i%6)*152,y=62+Math.floor(i/6)*104
  const path=icons[name.toLowerCase().replace('++','plusplus').replace('-','')]
  assert(path)
  stack+=`<g transform="translate(${x+70} ${y})">`+motion(rect(-70,0,140,94,tile,10)+`<path transform="translate(-18 13) scale(1.5)" fill="#${colors[i]}" d="${path}"/>`+text(0,77,name,16,ink,600,'middle'),i*9,'flip')+'</g>'
 })
 card('stack',288,stack,names.join(', '))
 const labels=['Commits','PRs','Issues','Stars','Repos']
 let towers=title('stats','public activity  /  default branch commits')
 stats.forEach((n,i)=>{
  const x=120+180*i
  const rows=Math.round(7*n/Math.max(1,...stats))
  for(const j of seq(7))for(const k of seq(6)){
   const square=block(x-41+k*14,181-14*j,12,j<rows?red:tile)
   towers+=j<rows?motion(square,j*10+k*4+i*8,'drop'):square
  }
  towers+=text(x,98,n,30,ink,700,'middle')+text(x,224,labels[i],17,muted,500,'middle')
 })
 card('stats',254,towers,stats.map((n,i)=>n+' '+labels[i]).join(', ')+' — public GitHub activity')
 const shades=[red,palette[6],dark?'#dd95c7':'#91376c',muted]
 let language=title('languages','public non-fork repos  /  1 square = 1%')
 parts.flatMap(([,n],i)=>Array(n).fill(shades[i])).forEach((c,i)=>{
  language+=motion(block(30+i%50*18,70+Math.floor(i/50)*18,15,c),i)
 })
 parts.forEach(([lang,n],i)=>{language+=block(30+i*224,133,12,shades[i])+text(53+i*224,146,lang+' '+n+'%',16)})
 card('languages',176,language,parts.map(([l,n])=>l+' '+n+'%').join(', ')+' of code by bytes')
 const start=new Date(days[0][0]).getUTCDay()
 const date=i=>new Date(days[i][0]).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
 let calendar=title('streak',days[0][0]+'  –  '+days.at(-1)[0])
 days.forEach(([d,n],i)=>{
  const x=30+Math.floor((i+start)/7)*17,y=94+(i+start)%7*17
  if(d.endsWith('-01') && x<895)calendar+=text(x,80,date(i).split(' ')[0],14,muted)
  calendar+=block(x,y,14,[tile,palette[2],palette[3],palette[4],red][n])
  if(i>end-longest && i<=end)calendar+=motion(block(x,y,14,red)+block(x+4,y+4,6,bg),100*(i-end+longest)/longest)
 })
 calendar+=text(30,250,longest+(longest===1?' day':' days'),22,red,700)+text(168,250,'longest streak'+(longest?'  /  '+date(end-longest+1)+(longest>1?' – '+date(end):''):''),17)+text(928,250,days.filter(d=>d[1]).length+' active days',17,muted,400,'end')
 card('streak',280,calendar,'Past 365 days · longest streak of '+longest+(longest===1?' day':' days'))
 const projects=[
 ['AquaPilot AI','Flagging unusual water use in','simulated meter readings.','Python / scikit-learn / Streamlit'],
 ['Morocco Data Explorer','Comparing provincial employment','rates using HCP data.','pandas / NumPy / Matplotlib'],
 ['Portfolio','My engineering projects in','two languages.','React / Vite'],
 ['Profile generator','Turning public GitHub activity','into animated SVG cards.','Node.js / GitHub Actions']]
 projects.forEach(([name,a,b,tech],i)=>{
  let content=block(26,28,12,red)+text(50,42,name,22,ink,700)+text(438,43,'↗',25,red,600,'end')
  content+=text(26,84,a,19)+text(26,111,b,19)+text(26,157,tech,16,muted)
  for(const j of seq(5))content+=motion(block(378+13*j,147,10,j<=i?red:line),j*15)
  card('project'+i,184,content,name+' — '+a+' '+b,472)
 })
 ;['Portfolio','LinkedIn','GitHub'].forEach((name,i)=>card('link'+i,70,motion(block(31,29,12,red),i*20)+text(60,43,name,22,ink,700)+text(265,43,'↗',22,muted),name,308))
 let footer=text(30,48,'$ git push origin main',18,ink,600)
 for(const j of seq(24))footer+=block(314+j*15,33,12,tile)+motion(block(314+j*15,33,12,red),j*5)
 footer+=motion(text(930,48,'Everything up-to-date',17,muted,400,'end'),130)
 card('footer',82,footer,'git push origin main — Everything up-to-date')
}
function picture(id,width='100%',url){
 const src='assets/grid/'+id
 const img=`<picture><source media="(prefers-color-scheme: dark)" srcset="${src}-dark.svg"><img width="${width}" src="${src}-light.svg" alt="${alt[id]}"></picture>`
 return url?`<a href="${url}">${img}</a>`:img
}
const cards=['header','about','stack','stats','languages','streak'].map(id=>picture(id))
const urls=[user+'/aquapilot-ai',user+'/disparites-emploi-maroc',portfolio,user+'/mohannadelhachimi']
for(const i of [0,2])cards.push([i,i+1].map(j=>picture('project'+j,'49%',urls[j])).join(' '))
cards.push([portfolio,'https://www.linkedin.com/in/mohannad-elhachimi/',user].map((url,i)=>picture('link'+i,'32%',url)).join(' '),picture('footer'))
fs.writeFileSync('README.md','<p align="center">\n  '+cards.join('<br>\n  ')+'\n</p>\n')
