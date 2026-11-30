import {activityDetails} from './lib/activity-details.mjs?v=activity1';
import {sportIcon} from './lib/icons.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function createActivityView({onEdit}){
 const dialog=document.createElement('dialog');
 dialog.className='activity-dialog';
 dialog.setAttribute('aria-labelledby','activityTitle');
 dialog.innerHTML='<header class="activity-top"><strong>Activity details</strong><button class="button outline small" type="button" autofocus>Close</button></header><div class="activity-content"></div>';
 document.body.append(dialog);
 const content=dialog.querySelector('.activity-content');
 const close=dialog.querySelector('button');
 let focusBack, privateView=false;
 close.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{
  content.replaceChildren();privateView=false;
  if(focusBack?.isConnected)focusBack.focus({preventScroll:true});
 });
 return {
  clearPrivate(owner){if(!owner&&privateView){content.replaceChildren();if(dialog.open)dialog.close();}},
  open(row,owner,trigger){
   if(!row)return;
   const d=activityDetails(row,owner), state=row.status==='planned'?'Planned':row.status==='skipped'?'Skipped':'Completed';
   privateView=owner;focusBack=trigger;
   const both=d.comparison.some(([,p])=>p!==null);
   const section=(title,html)=>html?'<section class="activity-section"><h3>'+esc(title)+'</h3>'+html+'</section>':'';
   content.innerHTML='<div class="activity-hero"><span class="app-sport-icon">'+sportIcon(row.type)+'</span><div><div class="eyebrow">'+esc(row.type)+' · '+state+'</div><h2 id="activityTitle">'+esc(row.title)+'</h2><p>'+esc(new Date(row.date+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}))+' · '+esc(row.source||'Manual')+'</p></div></div>'+
    section(both?'Planned vs. completed':'Overview',d.comparison.length?'<table class="activity-table"><thead><tr><th scope="col">Metric</th>'+(both?'<th scope="col">Planned</th>':'')+'<th scope="col">'+(both?'Completed':'Recorded')+'</th></tr></thead><tbody>'+d.comparison.map(([k,p,a])=>'<tr><th scope="row">'+esc(k)+'</th>'+(both?'<td>'+esc(p??'—')+'</td>':'')+'<td>'+esc(a??'—')+'</td></tr>').join('')+'</tbody></table>':'')+
    section('Performance',d.stats.length?'<dl class="activity-metrics">'+d.stats.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>':'')+
    section('Time in zones',d.zones.map(z=>'<h4>'+esc(z.label)+'</h4><ul class="activity-zones">'+z.items.map(i=>'<li><span>Z'+i.zone+'</span><progress max="'+z.items.reduce((n,j)=>n+j.minutes,0)+'" value="'+i.minutes+'" aria-label="'+esc(z.label)+' zone '+i.zone+'"></progress><strong>'+esc(i.time)+'</strong></li>').join('')+'</ul>').join(''))+
    section('Lifting sets',(row.exercises||[]).filter(e=>e.sets?.length).map(e=>'<h4>'+esc(e.name)+'</h4><ol class="activity-sets">'+e.sets.map(s=>'<li>'+esc([s.kind==='warmup'?'Warm-up':null,s.seconds!=null?s.seconds+' sec':s.reps+' reps',e.unit==='bodyweight'?'Bodyweight':s.weight+' '+e.unit,owner&&s.rpe?'RPE '+s.rpe:null].filter(Boolean).join(' · '))+'</li>').join('')+'</ol>').join(''))+
    section('Mobility & recovery',(row.recovery_boots_minutes?'<p>Normatec boots · '+esc(row.recovery_boots_minutes)+' min</p>':'')+(row.mobility_stretches||[]).map(s=>'<p>'+esc(s.name)+' · '+esc(s.seconds_per_side)+' sec'+(s.sides===2?' each side':'')+'</p>').join(''))+
    section('Comments & notes',d.notes.map(([k,v])=>'<h4>'+esc(k)+'</h4><p class="activity-note">'+esc(v)+'</p>').join(''))+
    (owner&&d.hasSummary?'<p class="fine activity-footnote">TrainingPeaks sync imports workout summaries. Maps, lap splits, and interval charts need the original recording. <a href="https://app.trainingpeaks.com/#calendar" target="_blank" rel="noopener noreferrer">Open TrainingPeaks ↗</a></p>':'')+
    (owner&&row.id?'<button class="button outline small activity-edit" type="button">Edit workout</button>':'');
   const edit=content.querySelector('.activity-edit');
   if(edit)edit.onclick=()=>{dialog.close();onEdit(row);};
   if(!dialog.open)dialog.showModal();
   content.scrollTop=0;
  }
 };
}
