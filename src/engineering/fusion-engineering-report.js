const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[char]));
const fmt=(value,d=3)=>Number.isFinite(value)?value.toLocaleString("en-US",{useGrouping:false,
  maximumFractionDigits:d
}):"Ukjent";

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
     'Anslag: treghetene fra Fusion er skalert jevnt med tettheten. De er ikke målt hver for seg. ':
     'Verdiene kommer fra Fusion og er ikke regnet ut fra STEP-nettet. ')+
   'Globale komponenter gjelder i koordinatsystemet til Fusion. xy, yz og xz er treghetsproduktene, '+
   'og fortegnet deres avhenger av konvensjonen. '+
   'Kontroller origo og akseretninger før tallene brukes i dynamikk.</p>'+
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
  '<span>Kilde: '+esc(info.sourceFile)+' · '+esc(info.exportedAt||"dato mangler")+'</span></header>'+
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
  (derived?'<p class="fusion-data-scope"><strong>Anslått masse, ikke målt i Fusion.</strong> '+
      'Regnet med jevn tetthet for '+esc(estimate.material)+', '+fmt(estimate.densityKgPerM3,0)+
      ' kg/m³, ganger materialvolumet fra Fusion. Massen med materialene i Fusion var '+
      fmt(estimate.originalFusionMassKg,3)+' kg. Anslått masse er '+
      fmt(estimate.estimatedMassKg,3)+' kg. Tregheten er skalert på samme måte, og tyngdepunktet '+
      'gjelder bare hvis tettheten er lik overalt. Motorer, batterier, fyllgrad og annet utstyr '+
      'er ikke kontrollert. ':
    '<p class="fusion-data-scope"><strong>Målt i Fusion.</strong> ')+
  (derived?'Volumet av materialet er ikke det samme som volumet under vann.':
     'Massen stemmer bare når materialene er satt riktig i Fusion. Volumet av materialet er ikke det samme som volumet under vann.')+
  ' Styrken er ikke beregnet.</p>'+
  (info.occurrences.length?'<details><summary>Deler (undersammenstillinger er alt med i summen)</summary>'+
    '<div class="fusion-engineering-table"><table><thead><tr><th>Del</th>'+
    '<th>Masse (kg)</th><th>Volum (m³)</th><th>Tyngdepunkt X / Y / Z (m)</th></tr></thead>'+
    '<tbody>'+rows+'</tbody></table></div>'+
    (info.occurrences.length>80?'<small>Viser de 80 første delene.</small>':'')+
    '</details>':'')+
  '<small>STEP-sammenstillingen er delt i trekanter for 3D-visning. Kontroller enheter, delreferanser, '+
  'orientering og at skroget er tett før du regner videre. Undersammenstillinger overlapper delene '+
  'sine, så bare totalen øverst kan summeres.</small>'+
  '</section>';
}
