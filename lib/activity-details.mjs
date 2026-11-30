// Read-only view of the workout and the already-stored TrainingPeaks summary.
// Never read provider fields on the public view, even if a caller supplies them.
const positive = v => {
 const n = typeof v === 'number' || (typeof v === 'string' && v.trim()) ? Number(v) : NaN;
 return Number.isFinite(n) && n > 0 ? n : null;
};
const first = (...vs) => vs.map(positive).find(v => v !== null) ?? null;
const fmt = (n, digits = 1) => new Intl.NumberFormat('en-US',{maximumFractionDigits:digits}).format(n);
const clock = n => {
 const sec = Math.round(n), h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
 return h ? h+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0') : m+':'+String(s).padStart(2,'0');
};
const duration = n => n == null ? null : clock(n*3600);
const val = (n,unit='',digits=1) => n == null ? null : fmt(n,digits)+(unit?' '+unit:'');
const measure = (n,type) => val(n === null ? null : n/(type === 'Swim' ? .9144 : 1609.344),type === 'Swim' ? 'yd' : 'mi',type === 'Swim' ? 0 : 2);
export function activityDetails(row, owner = false) {
 const tp = owner ? row.trainingpeaks_export || {} : {};
 const done = row.status !== 'planned' && row.status !== 'skipped';
 const actual = (...v) => done ? first(...v) : null;
 const privateActual = (...v) => owner ? actual(...v) : null;
 const useExportActuals = !row.manual_actuals && !row.distance_correction;
 const distance = actual(positive(row.swim_yards)*.9144,positive(row.bike_miles)*1609.344,positive(row.run_miles)*1609.344,useExportActuals?tp.DistanceInMeters:null);
 const time = actual(row.duration_hours,useExportActuals?tp.TimeTotalInHours:null);
 const paceFromSpeed = n => {
   if (n == null) return null;
   if (row.type === 'Swim') return clock(91.44/n)+' /100 yd';
   if (['Run','Walk','Hike'].includes(row.type)) return clock(1609.344/n)+' /mi';
   return val(n*3600/1609.344,'mph');
 };
 const speed = actual(useExportActuals?tp.VelocityAverage:null,time && distance ? distance/(time*3600) : null);
 const stats = [
  ['Avg. '+(['Run','Walk','Hike','Swim'].includes(row.type)?'pace':'speed'),paceFromSpeed(speed)],
  ['Peak '+(['Run','Walk','Hike','Swim'].includes(row.type)?'pace':'speed'),paceFromSpeed(privateActual(tp.VelocityMax))],
  ['Elev. gain',val(privateActual(row.elevation_feet),'ft',0)],
  ['Avg. heart rate',val(privateActual(row.average_hr,tp.HeartRateAverage),'bpm',0)],
  ['Max heart rate',val(privateActual(row.max_hr,tp.HeartRateMax),'bpm',0)],
  ['Avg. power',val(privateActual(row.average_power,tp.PowerAverage),'W',0)],
  ['Max power',val(privateActual(tp.PowerMax),'W',0)],
  ['Avg. cadence',val(privateActual(tp.CadenceAverage),['Run','Walk','Hike'].includes(row.type)?'spm':row.type==='Swim'?'':'rpm',0)],
  ['Max cadence',val(privateActual(tp.CadenceMax),['Run','Walk','Hike'].includes(row.type)?'spm':row.type==='Swim'?'':'rpm',0)],
  ['Avg. torque',val(privateActual(tp.TorqueAverage),'N·m')],
  ['Max torque',val(privateActual(tp.TorqueMax),'N·m')],
  ['Energy',val(privateActual(tp.Energy),'kJ',0)],
  ['Intensity factor',val(privateActual(tp.IF),'',3)],['Training stress (TSS)',val(privateActual(row.tss,tp.TSS))],
  ['Perceived effort',privateActual(row.rpe,tp.Rpe) ? val(privateActual(row.rpe,tp.Rpe))+' / 10' : null],
  ['Feeling',privateActual(tp.Feeling) ? val(privateActual(tp.Feeling))+' / 10 (lower is better)' : null],
 ].filter(([,v])=>v !== null);
 const comparison = [
  ['Duration',owner?duration(first(row.planned_duration_hours,tp.PlannedDuration)):null,duration(time)],
  ['Distance',owner?measure(first(row.planned_distance_meters,tp.PlannedDistanceInMeters),row.type):null,measure(distance,row.type)],
 ].filter(([,p,a])=>p !== null || a !== null);
 const zones = ['HR','PWR'].flatMap(prefix => {
   const items = Array.from({length:10},(_,i)=>({zone:i+1,minutes:privateActual(tp[prefix+'Zone'+(i+1)+'Minutes'])})).filter(x=>x.minutes !== null);
   return items.length ? [{label:prefix==='HR'?'Heart rate':'Power',items:items.map(x=>({...x,time:clock(x.minutes*60)}))}] : [];
 });
 const notes = owner ? [
  ['Workout description',tp.WorkoutDescription || row.summary],
  ['Coach comments',tp.CoachComments],['Athlete comments',tp.AthleteComments],
  ['Workout notes',row.details && row.details !== [tp.WorkoutDescription,tp.CoachComments,tp.AthleteComments].filter(Boolean).join('\n\n') && row.details !== (tp.WorkoutDescription||row.summary) ? row.details : null],
  ['Private notes',row.private_notes],
 ].filter(([,v])=>typeof v==='string'&&v.trim()) : [];
 return {stats,comparison,zones,notes,hasSummary:owner&&Boolean(row.trainingpeaks_export)};
}
