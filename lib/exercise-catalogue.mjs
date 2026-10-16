// Specific movement aliases, rather than guessing from a lone "press" or "curl".
export const EXERCISE_CATALOGUE = [
 ['Squat',['quads','glutes'],['squat','squats','bulgarian split squat']],
 ['Lunge',['quads','glutes'],['lunge','lunges']],
 ['Step-up',['quads','glutes'],['step up','step ups','stepup','stepups']],
 ['Leg press',['quads','glutes'],['leg press']],
 ['Leg extension',['quads'],['leg extension','leg extensions']],
 ['Romanian deadlift',['hamstrings','glutes','back'],['romanian deadlift','rdl','rdls','stiff leg deadlift','stiff legged deadlift','deadlift','deadlifts','good morning','good mornings']],
 ['Leg curl',['hamstrings'],['leg curl','leg curls','hamstring curl','hamstring curls','nordic curl','nordic curls']],
 ['Hip thrust',['glutes'],['hip thrust','hip thrusts','glute bridge','glute bridges','hip bridge','hip bridges','glute kickback','glute kickbacks']],
 ['Calf raise',['calves'],['calf raise','calf raises','calves raise','heel raise','heel raises']],
 ['Bench press',['chest','triceps','shoulders'],['bench press','chest press','incline press','decline press','floor press','incline bench','flat bench','decline bench']],
 ['Push-up',['chest','triceps','shoulders'],['push up','push ups','pushup','pushups']],
 ['Chest fly',['chest','shoulders'],['chest fly','chest flies','chest flyes','pec fly','pec flies','pec flyes','pectoral fly','pectoral flies','pec deck','cable fly','cable flies','cable flyes','dumbbell fly','dumbbell flies','dumbbell flyes','cable crossover','cable crossovers']],
 ['Shoulder press',['shoulders','triceps'],['shoulder press','overhead press','over head press','military press','arnold press','ohp','push press','landmine press']],
 ['Lateral raise',['shoulders'],['lateral raise','lateral raises','side raise','side raises','lateral delt raise','lateral delt raises']],
 ['Front raise',['shoulders'],['front raise','front raises']],
 ['Reverse fly',['back','shoulders'],['reverse fly','reverse flies','reverse flyes','rear delt fly','rear delt flies','rear delt flyes','rear delt raise','rear delt raises','reverse pec deck','rear delt pec deck','rear deltoid fly','rear deltoid flies','face pull','face pulls']],
 ['Pull-up',['back','biceps'],['pull up','pull ups','pullup','pullups','chin up','chin ups','chinup','chinups']],
 ['Lat pulldown',['back','biceps'],['lat pulldown','lat pull down','lat pull downs','lat pulldowns','pulldown','pull down']],
 ['Row',['back','biceps'],['row','rows']],
 ['Shrug',['back'],['shrug','shrugs']],
 ['Hammer curl',['biceps','forearms'],['hammer curl','hammer curls']],
 ['Reverse curl',['biceps','forearms'],['reverse curl','reverse curls','reverse bicep curl','reverse biceps curl','reverse bicep curls','reverse biceps curls']],
 ['Wrist curl',['forearms'],['wrist curl','wrist curls','wrist extension','wrist extensions']],
 ['Biceps curl',['biceps'],['bicep curl','biceps curl','bicep curls','biceps curls','preacher curl','preacher curls','concentration curl','concentration curls','incline curl','incline curls','ez bar curl','ez bar curls','dumbbell curl','dumbbell curls','barbell curl','barbell curls','cable curl','cable curls','ez curl','ez curls','ez bar bicep curl','ez bar biceps curl','spider curl','spider curls','bayesian curl','bayesian curls']],
 ['Triceps extension',['triceps'],['tricep extension','triceps extension','tricep extensions','triceps extensions','tricep kickback','triceps kickback','tricep kickbacks','triceps kickbacks','skull crusher','skull crushers','skullcrusher','skullcrushers','french press','french presses','overhead triceps press']],
 ['Triceps pushdown',['triceps'],['pushdown','pushdowns','push down','push downs','pressdown','pressdowns','press down','press downs']],
 ['Dip',['triceps'],['dip','dips']],
 ['Plank',['core'],['plank','planks','side plank']],
 ['Crunch',['core'],['crunch','crunches','sit up','sit ups','situp','situps','ab crunch pull down','crunch pull down','crunch pulldown','rope crunch pull down']],
 ['Ab rollout',['core'],['ab wheel','ab rollout','ab rollouts','ab roller','ab roll out','ab roll outs']],
 ['Dead bug',['core'],['dead bug','dead bugs','deadbug','deadbugs']],
 // Bird dogs recruit trunk extensors and glutes as well as abdominal stabilizers.
 // Sources: nasm.org/resource-center/exercise-library/bird-dog; blog.nasm.org/workout-plans/9-best-arm-exercises/
 ['Bird dog',['core','back','glutes'],['bird dog','bird dogs','birddog','birddogs']],
 ['Pallof press',['core'],['pallof press','pallof hold','pallof holds']],
 ['Leg raise',['core'],['leg raise','leg raises','knee raise','knee raises']],
 ['Core rotation',['core'],['core rotation','russian twist','russian twists','wood chop','wood chops','woodchop','woodchops','woodchopper','woodchoppers']],
].map(([name,muscles,aliases])=>({name,muscles,aliases}));

export function normalizeExerciseName(value='') {
 return String(value).normalize('NFKC').toLowerCase()
  .replace(/\((?:per hand|total load|load basis unspecified|reps per side|seconds per side)\)/g,' ')
  .replace(/\bflys\b/g,'flies')
  .replace(/\bdb\b/g,'dumbbell').replace(/\bbb\b/g,'barbell').replace(/\bkb\b/g,'kettlebell')
  .replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
}
export function findExercise(value='') {
 const normalized=normalizeExerciseName(value);
 // Removing equipment allows "incline dumbbell chest press" to match "chest press".
 const movement=normalized.replace(/\b(?:dumbbells?|barbells?|kettlebells?|smith machine|machine)\b/g,' ').trim().replace(/\s+/g,' ');
 let best=null,length=0;
 for(const entry of EXERCISE_CATALOGUE)for(const alias of entry.aliases){
  const key=normalizeExerciseName(alias);
  if(key.length>length && [normalized,movement].some(n=>(' '+n+' ').includes(' '+key+' '))){best=entry;length=key.length;}
 }
 return best;
}

