// A tag describes an observable calculation, never an intent.
export const items = {
 E: [40,50,10,50,'P'], Q1: [8,10,18,90,'P'], Q2: [48,80,4,20,'S'],
 Q3P: [56,70,12,30,'P'], Q3S: [56,70,12,30,'S']
}
export const transfer = {
 T1:['Reading time','Class A','Class B',20,12,60,4,'min','What was the average reading time across all 80 students?','P'],
 T2:['Delivery times','Center A','Center B',30,6,10,2,'days','Give both centers equal influence. What is the average of their delivery times?','S'],
 D1:['Upload times','Batch A','Batch B',15,10,5,2,'sec','Across all 20 files, what was the mean upload time?','P'],
 D2:['Club dues','Club A','Club B',90,2,10,12,'USD','Each club gets one vote. What is the average of the two clubs’ monthly dues per member?','S']
}
export function readNumber(value) {
 const v = String(value).trim()
 if (!/^(?:\d{1,3})(?:\.\d{1,3})?$/.test(v) || Number(v)>100) return null
 return Number(v)
}
export function keys([u,n,v,m,target]){
 if(![u,n,v,m].every(Number.isInteger)||n<=0||m<=0||u<0||v<0||u>n||v>m) throw Error('Invalid counts')
 return {P:100*(u+v)/(n+m),S:50*(u*m+v*n)/(n*m),target}
}
export function label(key,answer,method){
 const t=keys(items[key])
 if(method==='?'||answer===null) return '?'
 if(t.P===t.S) return '-'
 return (['P','S'].includes(method)&&t[method]===answer)?method:'X'
}
export function next(a,b) {
 if(a===b && a==='P')return 'Q3S'
 if(a===b && a==='S')return 'Q3P'
 return null
}
export function route(a,b,c){
 if(a==='P'&&b==='S')return 'fit'
 if(a===b&&b===c&&a==='S')return 'equal'
 if(a===b&&b===c&&a==='P')return 'pool'
 return 'hold'
}
export function lesson(k) {
 if(!Number.isInteger(k)||k<0||k>10)throw RangeError('Use 0–10 tickets.')
 return {chance:20+6*k, a:k/100, b:(10-k)/900}
}
export function testKey(id) {
 const [,,,n,a,m,b,,,,] = transfer[id]
 const method=transfer[id][9]
 return {value:method==='P'?(n*a+m*b)/(n+m):(a+b)/2, method}
}
export const auditChoices = [[4,4,4],[2,8,2],[5,2,5]]
export function audit([a,b,c]){
 if(a+b+c!==12||![a,b,c].every(i=>Number.isInteger(i)&&i>=0))throw RangeError('Use 12 tickets.')
 return {half:8*a+5*b+2*c===60, fair:4*a===b&&a===c}
}
