const KEY='levelup-v1';
const starter=()=>({xp:0,completed:0,quests:[
{id:1,title:'Study Korean for 20 minutes',category:'Learning',reward:20,done:false,created:Date.now()},
{id:2,title:'Review today's university notes',category:'University',reward:20,done:false,created:Date.now()},
{id:3,title:'Take a short walk',category:'Health',reward:10,done:false,created:Date.now()}
],skills:[
{id:1,name:'Learning',category:'Learning',points:0},
{id:2,name:'Fitness',category:'Fitness',points:0},
{id:3,name:'Consistency',category:'Personal',points:0}
],history:[]});
let state=load();let currentFilter='all';let toastTimer;
function load(){try{return {...starter(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return starter()}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function level(){return Math.floor(state.xp/100)+1}
function rank(){const l=level();return l>=20?'Legend':l>=10?'Elite':l>=5?'Veteran':l>=3?'Rising': 'Rookie'}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200)}
function render(){
 const lv=level(),within=state.xp%100,active=state.quests.filter(q=>!q.done),done=state.quests.filter(q=>q.done),todayDone=done.length,todayTotal=state.quests.length;
 document.getElementById('heroLevel').textContent=lv;document.getElementById('levelStat').textContent=lv;document.getElementById('totalXp').innerHTML=`${state.xp} <small>XP</small>`;document.getElementById('completedStat').textContent=state.completed;document.getElementById('skillsStat').textContent=state.skills.length;document.getElementById('levelName').textContent=rank();document.getElementById('rankName').textContent=rank().toUpperCase();document.getElementById('currentLevelLabel').textContent=`LEVEL ${lv}`;document.getElementById('xpProgressText').textContent=`${within} / 100 XP`;document.getElementById('xpProgress').style.width=within+'%';document.getElementById('xpRemaining').textContent=(100-within)+' XP';document.getElementById('nextLevelPill').textContent=`NEXT: LVL ${lv+1}`;document.getElementById('xpHint').textContent=`Earn ${100-within} more XP to reach level ${lv+1}.`;document.getElementById('todayDone').textContent=todayDone;document.getElementById('todayTotal').textContent=todayTotal;document.getElementById('todayProgress').style.width=(todayTotal?todayDone/todayTotal*100:0)+'%';document.getElementById('navQuestCount').textContent=active.length;
 document.getElementById('overviewQuests').innerHTML=active.slice(0,4).map(questHTML).join('')||'<div class="empty-state">All clear. Add a new quest to keep moving.</div>';
 const filtered=state.quests.filter(q=>currentFilter==='all'||(currentFilter==='active'?!q.done:q.done));document.getElementById('allQuests').innerHTML=filtered.map(questHTML).join('')||'<div class="empty-state">Nothing here yet. Create your first quest.</div>';
 document.getElementById('skillGrid').innerHTML=state.skills.map(s=>{const p=Math.min(100,s.points*10);return `<article class="skill-card"><div class="skill-head"><span class="skill-icon">⌁</span><span class="skill-level">LVL ${Math.floor(s.points/5)+1}</span></div><h3>${esc(s.name)}</h3><p>${esc(s.category)}</p><div class="progress-track"><div class="progress-fill" style="width:${p}%"></div></div><div class="skill-foot"><span>PROGRESS</span><span>${p}%</span></div></article>`}).join('')||'<div class="empty-state">Add a skill you want to develop.</div>';
 const achievements=[['First steps','Complete your first quest','✓',state.completed>=1],['Getting serious','Complete 5 quests','⚡',state.completed>=5],['Double digits','Complete 10 quests','✦',state.completed>=10],['Level up','Reach level 2','↗',lv>=2],['Rising star','Reach level 5','✧',lv>=5],['Skill builder','Create 3 skills','⌁',state.skills.length>=3]];
 document.getElementById('achievementGrid').innerHTML=achievements.map(a=>`<article class="achievement-card ${a[3]?'unlocked':''}"><div class="achievement-icon">${a[2]}</div><h3>${a[0]}</h3><p>${a[1]}</p><small>${a[3]?'UNLOCKED':'LOCKED'}</small></article>`).join('');
 document.getElementById('todayLabel').textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(new Date()).toUpperCase();
}
function questHTML(q){return `<article class="quest-item ${q.done?'done':''}" data-id="${q.id}"><button class="quest-check" data-action="toggle" data-id="${q.id}" aria-label="Complete quest">✓</button><div class="quest-info"><strong>${esc(q.title)}</strong><small>${esc(q.category)} · ${q.done?'Completed':'Active quest'}</small></div><span class="xp-tag">+${q.reward} XP</span><button class="delete-btn" data-action="delete" data-id="${q.id}" aria-label="Delete quest">×</button></article>`}
function navigate(view){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+view));document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));const titles={overview:'Overview',quests:'Quests',skills:'Skill tree',achievements:'Achievements',settings:'Settings'};document.getElementById('pageTitle').textContent=titles[view]||'Overview';}
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-view]');if(nav){navigate(nav.dataset.view);return}
 const go=e.target.closest('[data-go]');if(go){navigate(go.dataset.go);return}
 const action=e.target.closest('[data-action]');if(action){const q=state.quests.find(x=>x.id===Number(action.dataset.id));if(!q)return;if(action.dataset.action==='toggle'&&!q.done){q.done=true;state.xp+=q.reward;state.completed++;const skill=state.skills.find(s=>s.category===q.category)||state.skills[0];if(skill)skill.points++;toast(`Quest complete! +${q.reward} XP`);save()}else if(action.dataset.action==='delete'){state.quests=state.quests.filter(x=>x.id!==q.id);toast('Quest removed');save()}return}
 const filter=e.target.closest('[data-filter]');if(filter){currentFilter=filter.dataset.filter;document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b===filter));render()}
});
const questDialog=document.getElementById('questDialog'),skillDialog=document.getElementById('skillDialog');
function openQuest(){document.getElementById('questForm').reset();questDialog.showModal();setTimeout(()=>document.getElementById('questName').focus(),50)}
document.getElementById('quickAdd').onclick=openQuest;document.getElementById('addQuestBtn').onclick=openQuest;
document.getElementById('questForm').addEventListener('submit',e=>{e.preventDefault();const title=document.getElementById('questName').value.trim();if(!title)return;state.quests.unshift({id:Date.now(),title,category:document.getElementById('questCategory').value,reward:Number(document.getElementById('questXp').value),done:false,created:Date.now()});questDialog.close();toast('New quest added');save()});
document.getElementById('addSkillBtn').onclick=()=>{document.getElementById('skillForm').reset();skillDialog.showModal()};
document.getElementById('skillForm').addEventListener('submit',e=>{e.preventDefault();const name=document.getElementById('skillName').value.trim();if(!name)return;state.skills.push({id:Date.now(),name,category:document.getElementById('skillCategory').value,points:0});skillDialog.close();toast('Skill added to your tree');save()});
document.getElementById('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='level-up-backup.json';a.click();URL.revokeObjectURL(a.href);toast('Backup exported')};
document.getElementById('importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.quests)||!Array.isArray(data.skills)||typeof data.xp!=='number')throw Error();state={...starter(),...data};save();toast('Backup imported')}catch{toast('That backup file is not valid')}e.target.value=''};
document.getElementById('resetBtn').onclick=()=>{if(confirm('Reset all your LEVEL UP progress? This cannot be undone.')){state=starter();save();toast('Fresh start. You got this.')}};
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();