// Smart Marksheet Generator - application logic (see README.md for a tour)
const K='smg_v1';
const DEF={students:[],subjects:[],exams:[],marks:{},n:1,set:{inst:'Your School Name',year:'2026-27',logo:'',grades:[[90,'A+'],[80,'A'],[70,'B'],[60,'C'],[50,'D'],[35,'E'],[0,'F']]}};
let db;try{db=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!db||!db.set)db=JSON.parse(JSON.stringify(DEF));
const save=()=>{try{localStorage.setItem(K,JSON.stringify(db))}catch(e){toast('Could not save: browser storage is blocked')}};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const low=s=>String(s).toLowerCase();
let tab='home',q='',M={sid:'',eid:''},cb=null;
const TABS=[['home','Home'],['stu','Students'],['mk','Marks'],['set','Setup'],['cfg','Settings']];

function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,2400)}
function openSheet(h){$('#sh').innerHTML='<div class="bk" onclick="closeSheet()"></div><div class="pn">'+h+'</div>';$('#sh').hidden=false}
function closeSheet(){$('#sh').hidden=true}
function ask(msg,fn,btn='Delete'){cb=fn;openSheet(`<h2>Are you sure?</h2><p>${esc(msg)}</p><div class="row"><button class="b2" onclick="closeSheet()">Cancel</button><button class="b1 dng" onclick="cb();closeSheet()">${btn}</button></div>`)}
const err=t=>{$('#err').textContent=t};
const fld=(i,l,v,t='text',x='')=>`<label>${l}<input id="${i}" type="${t}" value="${esc(v||'')}" ${x}></label>`;
const g=i=>$('#'+i).value.trim();

/* ---------- calculations ---------- */
const subsOf=e=>db.subjects.filter(s=>!e.subs||!e.subs.length||e.subs.includes(s.id));
const gradeOf=p=>{const l=[...db.set.grades].sort((a,b)=>b[0]-a[0]);return(l.find(x=>p>=x[0])||[0,'F'])[1]};
function result(sid,eid){
  const e=db.exams.find(x=>x.id==eid);if(!e)return{complete:false,rows:[]};
  const rows=subsOf(e).map(s=>{const v=db.marks[sid+'|'+eid+'|'+s.id];return{s,v,ok:v!==undefined&&v>=s.pass}});
  if(!rows.length||rows.some(r=>r.v===undefined))return{complete:false,rows};
  const max=rows.reduce((a,r)=>a+r.s.max,0),got=rows.reduce((a,r)=>a+r.v,0),pct=max?got/max*100:0;
  return{complete:true,rows,max,got,pct,grade:gradeOf(pct),pass:rows.every(r=>r.ok)};
}
function allResults(){const out=[];db.students.forEach(s=>db.exams.forEach(e=>{const r=result(s.id,e.id);if(r.complete)out.push({s,e,r})}));return out}

/* ---------- render ---------- */
function render(){
  $('#inst').textContent=db.set.inst;
  $('#nav').innerHTML=TABS.map(t=>`<button class="${t[0]==tab?'on':''}" onclick="tab='${t[0]}';render();scrollTo(0,0)">${t[1]}</button>`).join('');
  $('#v').innerHTML={home:vHome,stu:vStu,mk:vMk,set:vSet,cfg:vCfg}[tab]();
  if(tab=='stu')renderList();
}
function vHome(){
  const R=allResults(),p=R.filter(x=>x.r.pass).length,pc=R.map(x=>x.r.pct);
  const st=(b,l,c='')=>`<div class="stat ${c}"><b>${b}</b><span>${l}</span></div>`;
  const rs=[...db.students].reverse().slice(0,4),re=[...db.exams].reverse().slice(0,4);
  return `<div class="grid">${st(db.students.length,'Students','big')}${st(db.exams.length,'Examinations')}${st(db.subjects.length,'Subjects')}${st(R.length?Math.round(p/R.length*100)+'%':'-','Pass rate')}${st(p,'Passed')}${st(R.length-p,'Failed')}${st(pc.length?Math.max(...pc).toFixed(1)+'%':'-','Highest score')}${st(pc.length?Math.min(...pc).toFixed(1)+'%':'-','Lowest score')}</div>
  <h2>Recent students</h2>${rs.length?rs.map(s=>`<div class="li"><span>${esc(s.name)}<br><small>Class ${esc(s.cls)}-${esc(s.div)}, roll ${esc(s.roll)}</small></span></div>`).join(''):'<div class="card empty">No students yet. Add one in the Students tab.</div>'}
  <h2>Recent examinations</h2>${re.length?re.map(e=>`<div class="li"><span>${esc(e.name)}<br><small>${db.students.filter(s=>result(s.id,e.id).complete).length} students with complete marks</small></span></div>`).join(''):'<div class="card empty">No examinations yet. Create one in Setup.</div>'}
  ${db.students.length?'':'<button class="b2 wide" onclick="demo()">Load demonstration data</button>'}`;
}
function vStu(){return `<input type="search" placeholder="Search by name or roll number" value="${esc(q)}" oninput="q=this.value;renderList()" aria-label="Search students"><button class="b1 wide" onclick="stForm(0)">Add student</button><div id="list" style="margin-top:12px"></div>`}
function renderList(){
  const r=db.students.filter(s=>low(s.name+' '+s.roll).includes(low(q.trim())));
  $('#list').innerHTML=r.length?r.map(s=>`<button class="li" onclick="stView(${s.id})"><span>${esc(s.name)}<br><small>Class ${esc(s.cls)}-${esc(s.div)}, roll ${esc(s.roll)}</small></span><small>${esc(s.year)}</small></button>`).join(''):`<div class="empty">${db.students.length?'No student matches your search.':'No students yet. Tap Add student to start.'}</div>`;
}
function vSet(){
  return `<h2 style="margin-top:0">Subjects</h2>${db.subjects.map(s=>`<button class="li" onclick="subForm(${s.id})"><span>${esc(s.name)}<br><small>Max ${s.max}, pass ${s.pass}</small></span></button>`).join('')||'<div class="card empty">No subjects yet.</div>'}<button class="b1 wide" onclick="subForm(0)">Add subject</button>
  <h2>Examinations</h2>${db.exams.map(e=>`<button class="li" onclick="exForm(${e.id})"><span>${esc(e.name)}<br><small>${subsOf(e).length} subjects</small></span></button>`).join('')||'<div class="card empty">No examinations yet.</div>'}<button class="b1 wide" onclick="exForm(0)">Add examination</button>`;
}
function vCfg(){
  const gr=[...db.set.grades].sort((a,b)=>b[0]-a[0]);
  return `<div class="card"><b>Institution</b>${fld('c_inst','Institution name',db.set.inst)}${fld('c_year','Default academic year',db.set.year)}<label>Logo (shown on the PDF)<input id="c_logo" type="file" accept="image/png,image/jpeg"></label><div class="err" id="err"></div><button class="b1 wide" onclick="saveCfg()">Save settings</button></div>
  <div class="card"><b>Grading scale</b><p class="mut">Minimum percentage for each grade.</p>${gr.map((x,i)=>`<label>Grade ${esc(x[1])}<input id="gr${i}" type="number" min="0" max="100" value="${x[0]}"></label>`).join('')}<button class="b1 wide" onclick="saveGr()">Save grading scale</button></div>
  <div class="card"><b>Data</b><p class="mut">Everything is saved on this device, in this browser.</p><button class="b1 wide" onclick="exportData()">Export backup (JSON file)</button><label>Restore from a backup file<input id="c_restore" type="file" accept=".json,application/json" onchange="importData(this)"></label><button class="b2 wide" onclick="demo()">Load demonstration data</button><button class="b2 wide" onclick="ask('This deletes all students, subjects, exams and marks on this device.',()=>{db=JSON.parse(JSON.stringify(DEF));save();render();toast('All data deleted')},'Delete everything')">Delete all data</button></div>`;
}
function vMk(){
  if(!db.students.length||!db.subjects.length||!db.exams.length)return '<div class="card empty">Add at least one student, one subject and one examination first.</div>';
  const o=(a,sel,f)=>a.map(x=>`<option value="${x.id}" ${x.id==sel?'selected':''}>${esc(f(x))}</option>`).join('');
  let h=`<label>Student<select onchange="M.sid=this.value;render()"><option value="">Choose a student</option>${o(db.students,M.sid,s=>s.name+' (roll '+s.roll+')')}</select></label><label>Examination<select onchange="M.eid=this.value;render()"><option value="">Choose an examination</option>${o(db.exams,M.eid,e=>e.name)}</select></label>`;
  if(M.sid&&M.eid){
    const e=db.exams.find(x=>x.id==M.eid);
    h+=`<h2>Enter marks</h2><div class="card">${subsOf(e).map(s=>`<label>${esc(s.name)} (max ${s.max}, pass ${s.pass})<input id="m${s.id}" type="number" inputmode="decimal" min="0" max="${s.max}" step="any" value="${db.marks[M.sid+'|'+M.eid+'|'+s.id]??''}"></label>`).join('')||'<p class="mut">This examination has no subjects.</p>'}<div class="err" id="err"></div><button class="b1 wide" onclick="saveMk()">Save marks</button></div>`;
    const r=result(M.sid,M.eid);
    h+=r.complete?`<h2>Result</h2><div class="card"><div class="sub"><span>Total</span><b>${r.got} / ${r.max}</b></div><div class="sub"><span>Percentage</span><b>${r.pct.toFixed(2)}%</b></div><div class="sub"><span>Grade</span><b>${esc(r.grade)}</b></div><div class="sub"><span>Overall result</span><span class="tag ${r.pass?'p':'f'}">${r.pass?'PASS':'FAIL'}</span></div>${r.rows.map(x=>`<div class="sub"><span>${esc(x.s.name)}</span><span>${x.v}/${x.s.max} <span class="tag ${x.ok?'p':'f'}">${x.ok?'Pass':'Fail'}</span></span></div>`).join('')}<button class="b1 wide" onclick="pdf()">Download PDF marksheet</button></div>`:'<p class="mut">Enter marks for every subject to see the result.</p>';
  }
  return h;
}

/* ---------- students ---------- */
function stForm(id){
  const s=db.students.find(x=>x.id==id)||{year:db.set.year,inst:db.set.inst};
  openSheet(`<h2>${id?'Edit':'Add'} student</h2>${fld('f_name','Full name',s.name)}<div class="g2">${fld('f_roll','Roll number',s.roll)}${fld('f_adm','Admission number',s.adm)}${fld('f_cls','Class or year',s.cls)}${fld('f_div','Division',s.div)}</div>${fld('f_year','Academic year',s.year)}${fld('f_inst','School or college',s.inst)}${fld('f_dob','Date of birth (optional)',s.dob,'date')}${fld('f_con','Contact (optional)',s.contact,'tel')}<div class="err" id="err"></div><div class="row"><button class="b2" onclick="closeSheet()">Cancel</button><button class="b1" onclick="saveSt(${id})">Save student</button></div>`);
}
function saveSt(id){
  const s={name:g('f_name'),roll:g('f_roll'),adm:g('f_adm'),cls:g('f_cls'),div:g('f_div'),year:g('f_year'),inst:g('f_inst'),dob:g('f_dob'),contact:g('f_con')};
  if(['name','roll','adm','cls','div','year','inst'].some(k=>!s[k]))return err('Fill in every required field: name, roll, admission number, class, division, year and school.');
  const o=db.students.filter(x=>x.id!=id);
  if(o.some(x=>low(x.adm)==low(s.adm)))return err('This admission number is already registered.');
  if(o.some(x=>low(x.roll)==low(s.roll)&&low(x.cls)==low(s.cls)&&low(x.div)==low(s.div)&&low(x.year)==low(s.year)))return err('This roll number is already used in that class, division and year.');
  if(id)Object.assign(db.students.find(x=>x.id==id),s);else db.students.push({id:db.n++,...s});
  save();closeSheet();render();toast('Student saved');
}
function stView(id){
  const s=db.students.find(x=>x.id==id);
  const r=(l,v)=>v?`<div class="sub"><span class="mut">${l}</span><span>${esc(v)}</span></div>`:'';
  openSheet(`<h2>${esc(s.name)}</h2>${r('Roll number',s.roll)}${r('Admission number',s.adm)}${r('Class',s.cls+'-'+s.div)}${r('Academic year',s.year)}${r('School or college',s.inst)}${r('Date of birth',s.dob)}${r('Contact',s.contact)}<div class="row"><button class="b2" onclick="stForm(${id})">Edit</button><button class="b1 dng" onclick="ask('Delete ${esc(s.name).replace(/'/g,'’')} and all their marks?',()=>delSt(${id}))">Delete</button></div>`);
}
function delSt(id){db.students=db.students.filter(x=>x.id!=id);Object.keys(db.marks).filter(k=>k.startsWith(id+'|')).forEach(k=>delete db.marks[k]);save();render();toast('Student deleted')}

/* ---------- subjects and exams ---------- */
function subForm(id){
  const s=db.subjects.find(x=>x.id==id)||{max:100,pass:35};
  openSheet(`<h2>${id?'Edit':'Add'} subject</h2>${fld('s_name','Subject name',s.name)}<div class="g2">${fld('s_max','Maximum marks',s.max,'number','min="1"')}${fld('s_pass','Passing marks',s.pass,'number','min="0"')}</div><div class="err" id="err"></div><div class="row">${id?`<button class="b1 dng" onclick="ask('Delete this subject and its marks?',()=>delSub(${id}))">Delete</button>`:'<button class="b2" onclick="closeSheet()">Cancel</button>'}<button class="b1" onclick="saveSub(${id})">Save subject</button></div>`);
}
function saveSub(id){
  const n=g('s_name'),max=+g('s_max'),pass=+g('s_pass');
  if(!n)return err('Enter a subject name.');
  if(!(max>0))return err('Maximum marks must be greater than 0.');
  if(g('s_pass')===''||pass<0||pass>max)return err('Passing marks must be between 0 and the maximum marks.');
  if(db.subjects.some(x=>x.id!=id&&low(x.name)==low(n)))return err('A subject with this name already exists.');
  if(id){const s=db.subjects.find(x=>x.id==id);Object.assign(s,{name:n,max,pass});Object.keys(db.marks).filter(k=>k.endsWith('|'+id)&&db.marks[k]>max).forEach(k=>delete db.marks[k])}
  else db.subjects.push({id:db.n++,name:n,max,pass});
  save();closeSheet();render();toast('Subject saved');
}
function delSub(id){db.subjects=db.subjects.filter(x=>x.id!=id);db.exams.forEach(e=>{if(e.subs)e.subs=e.subs.filter(x=>x!=id)});Object.keys(db.marks).filter(k=>k.endsWith('|'+id)).forEach(k=>delete db.marks[k]);save();render();toast('Subject deleted')}
function exForm(id){
  const e=db.exams.find(x=>x.id==id)||{name:'',subs:[]};
  openSheet(`<h2>${id?'Edit':'Add'} examination</h2>${fld('e_name','Examination name',e.name)}<label>Subjects in this examination (none ticked means all)</label>${db.subjects.map(s=>`<label style="color:var(--ink);display:flex;gap:10px;align-items:center"><input type="checkbox" class="es" value="${s.id}" style="width:auto;margin:0" ${(e.subs||[]).includes(s.id)?'checked':''}>${esc(s.name)}</label>`).join('')}<div class="err" id="err"></div><div class="row">${id?`<button class="b1 dng" onclick="ask('Delete this examination and its marks?',()=>delEx(${id}))">Delete</button>`:'<button class="b2" onclick="closeSheet()">Cancel</button>'}<button class="b1" onclick="saveEx(${id})">Save examination</button></div>`);
}
function saveEx(id){
  const n=g('e_name');if(!n)return err('Enter an examination name.');
  if(db.exams.some(x=>x.id!=id&&low(x.name)==low(n)))return err('An examination with this name already exists.');
  const subs=[...document.querySelectorAll('.es:checked')].map(x=>+x.value);
  if(id)Object.assign(db.exams.find(x=>x.id==id),{name:n,subs});else db.exams.push({id:db.n++,name:n,subs});
  save();closeSheet();render();toast('Examination saved');
}
function delEx(id){db.exams=db.exams.filter(x=>x.id!=id);Object.keys(db.marks).filter(k=>k.split('|')[1]==id).forEach(k=>delete db.marks[k]);if(M.eid==id)M.eid='';save();render();toast('Examination deleted')}

/* ---------- marks ---------- */
function saveMk(){
  const e=db.exams.find(x=>x.id==M.eid),out={};
  for(const s of subsOf(e)){
    const t=$('#m'+s.id).value.trim();if(t==='')continue;
    const v=Number(t);
    if(!isFinite(v))return err(s.name+': enter a number.');
    if(v<0)return err(s.name+': marks cannot be negative.');
    if(v>s.max)return err(s.name+': marks cannot be more than '+s.max+'.');
    out[s.id]=v;
  }
  subsOf(e).forEach(s=>{const k=M.sid+'|'+M.eid+'|'+s.id;if(s.id in out)db.marks[k]=out[s.id];else delete db.marks[k]});
  save();render();toast('Marks saved');
}

/* ---------- settings ---------- */
function saveCfg(){
  if(!g('c_inst'))return err('Enter the institution name.');
  const f=$('#c_logo').files[0],done=()=>{db.set.inst=g('c_inst');db.set.year=g('c_year')||db.set.year;save();render();toast('Settings saved')};
  if(!f)return done();
  if(f.size>400000)return err('Logo is too large. Use an image under 400 KB.');
  const r=new FileReader();r.onload=()=>{db.set.logo=r.result;done()};r.readAsDataURL(f);
}
function saveGr(){
  const gr=[...db.set.grades].sort((a,b)=>b[0]-a[0]).map((x,i)=>[Number($('#gr'+i).value),x[1]]);
  if(gr.some(x=>!isFinite(x[0])||x[0]<0||x[0]>100))return toast('Each value must be between 0 and 100');
  db.set.grades=gr;save();render();toast('Grading scale saved');
}
function demo(){
  if(db.students.length||db.subjects.length)return toast('Demonstration data loads only into an empty app');
  ['Mathematics','Science','English'].forEach(n=>db.subjects.push({id:db.n++,name:n,max:100,pass:35}));
  db.exams.push({id:db.n++,name:'Demo Term 1',subs:[]});
  [['Demo Student A',90,82,95],['Demo Student B',64,58,71],['Demo Student C',30,55,48]].forEach((d,i)=>{
    const id=db.n++;db.students.push({id,name:d[0],roll:String(i+1),adm:'DEMO-'+(i+1),cls:'10',div:'A',year:db.set.year,inst:db.set.inst,dob:'',contact:''});
    d.slice(1).forEach((m,j)=>db.marks[id+'|'+db.exams[0].id+'|'+db.subjects[j].id]=m);
  });
  save();render();toast('Demonstration data loaded');
}

/* ---------- backup and restore ---------- */
function exportData(){
  const payload={format:'smart-marksheet-backup',version:1,exportedAt:new Date().toISOString(),data:db};
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
  a.download='marksheet-backup-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  toast('Backup downloaded');
}
// Checks a backup file thoroughly and returns clean data, or a string describing the problem.
function cleanBackup(p){
  const d=p&&p.format==='smart-marksheet-backup'?p.data:null;
  if(!d||typeof d!=='object')return 'This is not a Smart Marksheet backup file.';
  if(![d.students,d.subjects,d.exams].every(Array.isArray)||!d.marks||typeof d.marks!=='object'||!d.set)return 'The backup file is incomplete.';
  const str=v=>typeof v==='string',num=v=>typeof v==='number'&&isFinite(v);
  const req=['name','roll','adm','cls','div','year','inst'];
  if(!d.students.every(s=>s&&num(s.id)&&req.every(k=>str(s[k])&&s[k])))return 'Some student records in the backup are invalid.';
  if(!d.subjects.every(s=>s&&num(s.id)&&str(s.name)&&num(s.max)&&s.max>0&&num(s.pass)&&s.pass>=0&&s.pass<=s.max))return 'Some subjects in the backup are invalid.';
  if(!d.exams.every(e=>e&&num(e.id)&&str(e.name)&&(e.subs===undefined||(Array.isArray(e.subs)&&e.subs.every(num)))))return 'Some examinations in the backup are invalid.';
  if(!Object.values(d.marks).every(num))return 'Some marks in the backup are invalid.';
  const gr=d.set.grades;
  if(!Array.isArray(gr)||!gr.length||!gr.every(x=>Array.isArray(x)&&num(x[0])&&str(x[1])))return 'The grading scale in the backup is invalid.';
  const ids=[...d.students,...d.subjects,...d.exams].map(x=>x.id);
  return{students:d.students,subjects:d.subjects,exams:d.exams,marks:d.marks,
    n:Math.max(num(d.n)?d.n:1,...ids.map(i=>i+1),1),
    set:{inst:str(d.set.inst)&&d.set.inst||DEF.set.inst,year:str(d.set.year)&&d.set.year||DEF.set.year,
      logo:str(d.set.logo)&&d.set.logo.startsWith('data:image/')?d.set.logo:'',grades:gr}};
}
function importData(inp){
  const f=inp.files[0];inp.value='';
  if(!f)return;
  const r=new FileReader();
  r.onerror=()=>toast('Could not read that file');
  r.onload=()=>{
    let p;try{p=JSON.parse(r.result)}catch(e){return toast('That file is not valid JSON')}
    const c=cleanBackup(p);
    if(typeof c==='string')return toast(c);
    ask(`Replace all current data with this backup (${c.students.length} students, ${c.subjects.length} subjects, ${c.exams.length} examinations)? Export a backup first if you want to keep the current data.`,()=>{db=c;M={sid:'',eid:''};save();render();toast('Backup restored')},'Restore backup');
  };
  r.readAsText(f);
}

/* ---------- PDF ---------- */
async function pdf(){
  const st=db.students.find(x=>x.id==M.sid),ex=db.exams.find(x=>x.id==M.eid),r=result(M.sid,M.eid);
  if(!r.complete||!window.jspdf)return toast('PDF library not found. Check that js/vendor/jspdf.umd.min.js exists.');
  const d=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
  d.setLineWidth(.8);d.rect(8,8,194,281);d.setLineWidth(.2);d.rect(10,10,190,277);
  let y=24;
  if(db.set.logo){try{d.addImage(db.set.logo,/image\/png/.test(db.set.logo)?'PNG':'JPEG',16,15,22,22)}catch(e){}}
  d.setFont('helvetica','bold');d.setFontSize(18);d.text(st.inst||db.set.inst,105,y,{align:'center'});
  d.setFontSize(13);d.text('STATEMENT OF MARKS',105,y+9,{align:'center'});
  d.setFont('helvetica','normal');d.setFontSize(11);d.text(ex.name+'  |  Academic year '+st.year,105,y+16,{align:'center'});
  d.line(16,y+21,194,y+21);y+=31;
  [['Student',st.name],['Roll number',st.roll],['Class and division',st.cls+'-'+st.div],['Admission number',st.adm]].forEach((p,i)=>{
    const x=i%2?112:16,yy=y+Math.floor(i/2)*8;d.setFont('helvetica','bold');d.text(p[0]+':',x,yy);d.setFont('helvetica','normal');d.text(String(p[1]),x+44,yy,{maxWidth:(i%2?192:110)-(x+44)})});
  y+=24;
  d.setFillColor(219,234,254);d.rect(16,y,178,9,'F');d.setFont('helvetica','bold');
  d.text('Subject',19,y+6);d.text('Maximum',100,y+6);d.text('Obtained',128,y+6);d.text('Result',164,y+6);
  d.setFont('helvetica','normal');y+=9;
  r.rows.forEach(x=>{d.rect(16,y,178,9);d.text(x.s.name,19,y+6);d.text(String(x.s.max),100,y+6);d.text(String(x.v),128,y+6);d.text(x.ok?'Pass':'Fail',164,y+6);y+=9});
  d.setFont('helvetica','bold');d.setFillColor(241,245,249);d.rect(16,y,178,9,'FD');d.text('Total',19,y+6);d.text(String(r.max),100,y+6);d.text(String(r.got),128,y+6);y+=17;
  d.text('Percentage: '+r.pct.toFixed(2)+'%',16,y);d.text('Grade: '+r.grade,80,y);d.text('Overall result: '+(r.pass?'PASS':'FAIL'),130,y);
  y=250;d.setFont('helvetica','normal');d.line(20,y,75,y);d.line(135,y,190,y);d.text('Class teacher signature',22,y+5);d.text('Principal signature',142,y+5);
  d.setFontSize(8);d.text('Generated on '+new Date().toLocaleDateString()+' by Smart Marksheet Generator. This is a computer-generated report and is not an officially certified document.',105,280,{align:'center',maxWidth:176});
  const name=(st.name+'_'+ex.name).replace(/[^\w]+/g,'_')+'.pdf';
  try{d.save(name);toast('PDF saved to your Downloads folder')}catch(e){toast('Could not save the PDF')}
}
render();
