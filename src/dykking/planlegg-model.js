// The dive plan: pressures from dive-physics, and the drawn dive as straight legs.
import {minimumPressure,turnPressure,minutesFor,surfaceRate} from "./dive-physics.js?v=ec32913da418ec9165942448f548648e677b90a4";

export const DESCENT=18,ASCENT=9,STOP_DEPTH=5,STOP_MINUTES=3;
export const START_PLAN={cylinder:12,start:200,rate:20,depth:20,divers:2,ascentDepth:10,minutes:10,share:2};

export function plan({cylinder,start,rate,depth,divers,ascentDepth,minutes,share}){
  const minimum=minimumPressure({rate,divers,averageDepth:ascentDepth,minutes,cylinder});
  const {usable,part,turn}=turnPressure({start,minimum:minimum.use,share});
  const out=start-turn,back=share===2?turn-Math.min(start,minimum.use):out;
  const extra=Math.max(0,turn-minimum.use-back);
  const barPerMinute=metres=>1/minutesFor({bar:1,cylinder,rate,depth:metres});
  const result={minimum,usable,part,turn,out,back,extra,barPerMinute,legs:null,problem:""};
  if(start<=minimum.use){
    result.problem=`Starttrykket på ${start} bar er ikke høyere enn minimumstrykket på ${minimum.use} bar. Det er ingen luft til selve dykket. Planlegg et grunnere dykk, eller bruk en større eller fullere flaske.`;
    return result;
  }
  const down=depth/DESCENT,downGas=down*barPerMinute(depth/2);
  if(out<=downGas){
    result.problem="Det er så lite å gå på at lufta ut knapt rekker til nedstigningen. Dette dykket bør ikke gjennomføres med denne flaska.";
    return result;
  }
  const legs=[];let time=0,bar=start;
  const add=(kind,duration,from,to)=>{
    if(duration<=0)return;
    const end=bar-duration*barPerMinute((from+to)/2);
    legs.push({kind,t0:time,t1:time+duration,d0:from,d1:to,bar0:bar,bar1:end});time+=duration;bar=end;
  };
  const stop=Math.min(STOP_DEPTH,depth);
  add("ned",down,0,depth);
  add("ut",(out-downGas)/barPerMinute(depth),depth,depth);
  add("tilbake",out/barPerMinute(depth),depth,depth);
  add("opp",(depth-stop)/ASCENT,depth,stop);
  add("stopp",STOP_MINUTES,stop,stop);
  add("opp",stop/ASCENT,stop,0);
  result.legs=legs;result.total=time;
  result.turnTime=legs.find(leg=>leg.kind==="tilbake").t0;
  result.leaveTime=legs.find(leg=>leg.kind==="tilbake").t1;
  result.ascentMinutes=time-result.leaveTime;
  result.endBar=bar;
  return result;
}

/** Depth and gauge at a time in the drawn dive. */
export function sample(result,time){
  const legs=result.legs,at=Math.max(0,Math.min(result.total,time)),leg=legs.find(item=>at<=item.t1)??legs.at(-1);
  const share=(at-leg.t0)/(leg.t1-leg.t0),depth=leg.d0+(leg.d1-leg.d0)*share;
  return {kind:leg.kind,depth,bar:leg.bar0-(at-leg.t0)*result.barPerMinute((leg.d0+depth)/2)};
}

/** Own use from a dive already done. */
export function ownRate({start,end,cylinder,minutes,depth}){
  if(end>=start)return {rate:null,problem:"Trykket etter dykket må være lavere enn trykket før."};
  return {rate:surfaceRate({start,end,cylinder,minutes,depth}),problem:""};
}
