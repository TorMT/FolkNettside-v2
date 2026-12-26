const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[char]));
const fmt=(value,d=3)=>Number.isFinite(value)?value.toLocaleString("en-US",{
  maximumFractionDigits:d
}):"Unknown";

/** Display physical properties with strictly labeled CAD-data provenance. */
export function fusionEngineeringReportHTML(info){
 if(!info?.total||!Array.isArray(info.occurrences))
   throw Error("Rapporten fra Fusion mangler");
 const t=info.total,com=t.centerOfMassM;
 const derived=info.materialEstimate?.kind==="uniform-density-estimate";
 const estimate=info.materialEstimate;
 const world=t.inertiaWorldKgM2,principal=t.principalMomentsKgM2;
 const worldDiagonals=world?[world.xx,world.yy,world.zz]:null;
 const worldProducts=world?[world.xy,world.yz,world.xz]:null;
 const inertiaDetails=(world||principal)?
   '<details><summary>'+(derived?"Anslått treghet":"Treghet fra Fusion")+' (kg·m²)</summary>'+
   '<p class="muted">'+(derived?
     'Derived estimate: uniformly density-scaled Fusion inertia values, NOT independently measured moments. ':
     'Source-reported values, not approximations from the STEP mesh. ')+
   'World components refer to the Fusion coordinate system; xy, yz and xz are '+
   (derived?'Products were uniformly scaled from Fusion-reported values. ': 
     'Fusion-reported products of inertia. ')+
   '(tensor off-diagonal signs depend on convention). '+
   'Check axis origin and orientation before use in dynamics.</p>'+
   (world?'<p><strong>Om globale akser xx / yy / zz:</strong> '+
     worldDiagonals.map(v=>fmt(v,6)).join(' / ')+' kg·m²</p>'+
     '<p><strong>Produkter xy / yz / xz:</strong> '+
     worldProducts.map(v=>fmt(v,6)).join(' / ')+' kg·m²</p>':'')+
   (principal?'<p><strong>Hovedmomenter 1 / 2 / 3:</strong> '+
     principal.map(v=>fmt(v,6)).join(' / ')+' kg·m²</p>':'')+
   '</details>':'';
 const rows=info.occurrences.slice(0,80).map(o=>
   '<tr><td>'+esc(o.fullPath||o.name)+'</td>'+
   '<td>'+fmt(o.massKg,3)+'</td><td>'+fmt(o.solidVolumeM3,6)+
   '</td><td>'+o.centerOfMassM.map(c=>fmt(c,3)).join(" / ")+'</td></tr>').join("");
 return '<section class="fusion-engineering-report" aria-label="'+
  (derived?'Anslag med jevn plast':'Egenskaper fra Fusion')+'">'+
  '<header><strong>'+(derived?
    'Regnet med PETG, ikke målt i Fusion':
    'Målt i Fusion')+'</strong>'+
  '<span>Source: '+esc(info.sourceFile)+' · '+esc(info.exportedAt||"dato mangler")+'</span></header>'+
  '<div class="fusion-engineering-numbers">'+
  '<div><span>'+(derived?'Anslått masse (PETG)':
    'Masse (materialer i Fusion)')+'</span><strong>'+fmt(t.massKg,3)+' kg</strong></div>'+
  '<div><span>Volum av materialet</span><strong>'+fmt(t.solidVolumeM3,6)+' m³</strong></div>'+
  (Number.isFinite(t.surfaceAreaM2)?
    '<div><span>Overflate</span><strong>'+fmt(t.surfaceAreaM2,3)+' m²</strong></div>':"")+
  (t.boundsM?'<div><span>Største mål X × Y × Z</span><strong>'+
    t.boundsM.min.map((n,i)=>fmt(t.boundsM.max[i]-n,3)).join(' × ')+
    ' m</strong></div>':"")+
  '<div><span>Tyngdepunkt X / Y / Z</span><strong>'+com.map(c=>fmt(c,3)).join(' / ')+' m</strong></div>'+
  '<div><span>Deler i sammenstillingen</span><strong>'+info.occurrences.length+'</strong></div></div>'+
  inertiaDetails+
  (derived?'<p class="fusion-data-scope"><strong>Derived mass; NOT a Fusion API mass measurement.</strong> '+
      'Assumed uniform '+esc(estimate.material)+' density '+fmt(estimate.densityKgPerM3,0)+
      ' kg/m³ applied to Fusion solid volume. Original assigned-material mass: '+
      fmt(estimate.originalFusionMassKg,3)+' kg. Calculated mass: '+
      fmt(estimate.estimatedMassKg,3)+' kg. Estimated inertia is uniformly scaled; '+ 
      'the CG is unchanged only under uniform density substitution. Actual thrust motors, batteries, '+ 
      'infill and other equipment loads are not validated. ':
    '<p class="fusion-data-scope"><strong>Målt i Fusion.</strong> ')+
  (derived?'Volumet av materialet er ikke det samme som volumet under vann.':
     'Massen stemmer bare når materialene er satt riktig i Fusion. Volumet av materialet er ikke det samme som volumet under vann.')+
  ' Styrken er ikke beregnet.</p>'+
  (info.occurrences.length?'<details><summary>Deler (undersammenstillinger er alt med i summen)</summary>'+
    '<div class="fusion-engineering-table"><table><thead><tr><th>Del</th>'+
    '<th>Masse (kg)</th><th>Volum (m³)</th><th>COM X / Y / Z (m)</th></tr></thead>'+
    '<tbody>'+rows+'</tbody></table></div>'+
    (info.occurrences.length>80?'<small>Viser de 80 første delene.</small>':'')+
    '</details>':'')+
  '<small>The STEP assembly is tessellated for 3D viewing. Verify units, component references, '+ 
  'orientation and hull watertightness before engineering calculations. If occurrences '+ 
  'contain child occurrences, their mass summaries overlap; only the top-level total is valid.</small>'+
  '</section>';
}
