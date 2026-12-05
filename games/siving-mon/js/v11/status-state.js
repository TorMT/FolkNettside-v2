(function(root){
 const aliases={gift:'poison',brann:'burn',lammet:'paralysis',paralyzed:'paralysis',frozen:'frost',freeze:'frost',sovn:'sleep',asleep:'sleep',forvirret:null,confusion:null};
 const persistent=new Set(['poison','burn','paralysis','frost','sleep']);
 function normalize(m){let status=Object.prototype.hasOwnProperty.call(aliases,m.status)?aliases[m.status]:m.status; if(!persistent.has(status)||m.hp<=0)status=null;m.status=status;
   const timed=status==='frost'||status==='sleep';m.statusTurns=timed?(m.statusTurns==null?2:Math.min(2,Math.max(1,Math.floor(Number(m.statusTurns)||1)))):0;return m;}
 function clear(m){m.status=null;m.statusTurns=0;return m;}
 // Called from the authoritative resolver, NOT the renderer; action opportunities only, no random draw.
 function timedBlock(c){if(!['frost','sleep'].includes(c.status))return null;const old=c.status;c.statusTurns=Math.max(0,(c.statusTurns??2)-1);const expired=c.statusTurns===0;if(expired)clear(c);return {[old==='sleep'?'asleep':'frozen']:true,expiredStatus:expired?old:null};}
 root.V11Status={normalize,clear,timedBlock};if(typeof module!=='undefined')module.exports=root.V11Status;
})(globalThis);
