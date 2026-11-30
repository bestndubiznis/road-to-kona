import test from 'node:test';
import assert from 'node:assert/strict';
import {activityDetails} from '../lib/activity-details.mjs';
const row={type:'Run',status:'completed',duration_hours:0.5,run_miles:3,average_hr:156,trainingpeaks_export:{TimeTotalInHours:'0.49',PlannedDuration:'0.75',PlannedDistanceInMeters:'6437.376',HeartRateMax:'175',CadenceAverage:'170',TSS:'46',HRZone1Minutes:'0',HRZone2Minutes:'9.5',VelocityAverage:'2.7',CoachComments:'Private comment'},private_notes:'Owner notes'};
test('stored activity is compared with plan and uses real metrics and zone minutes',()=>{
 const d=activityDetails(row,true);
 assert.deepEqual(d.comparison,[['Duration','45:00','30:00'],['Distance','4 mi','3 mi']]);
 assert.deepEqual(d.zones[0].items,[{zone:2,minutes:9.5,time:'9:30'}]);
 assert.ok(d.stats.some(([k,v])=>k==='Max heart rate'&&v==='175 bpm'));
 assert.ok(d.notes.some(([k,v])=>k==='Coach comments'&&v==='Private comment'));
});
test('public view cannot see owner metrics, notes, planned targets or provider metadata',()=>{
 const d=activityDetails(row,false);
 assert.equal(d.hasSummary,false);
 assert.deepEqual(d.notes,[]);assert.deepEqual(d.zones,[]);
 assert.ok(!JSON.stringify(d).match(/Private|175|156|45:00|4 mi|TSS/));
});
test('planned and skipped do not treat any provider value as completed',()=>{
 for(const status of ['planned','skipped']){
  const d=activityDetails({...row,status},true);
  assert.ok(d.comparison.every(x=>x[2]===null));
  assert.deepEqual(d.stats,[]);assert.deepEqual(d.zones,[]);
 }
});
test('manual corrections retain local distance and derive pace without using conflicting speed',()=>{
 const d=activityDetails({...row,manual_actuals:true},true);
 assert.ok(d.stats.some(([k,v])=>k==='Avg. pace'&&v==='10:00 /mi'));
 const blank=activityDetails({type:'Strength',trainingpeaks_export:{HeartRateMax:'Not available',CadenceAverage:'0',IF:''}},true);
 assert.deepEqual(blank.stats,[]);assert.deepEqual(blank.comparison,[]);
});
