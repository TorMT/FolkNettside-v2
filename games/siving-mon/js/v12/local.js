// Lokale tilpasninger til V12-pakken (lastes før interiors-v12.js). Pakkens filer er urørt.
// Skipslogen ble utvidet til klubbhus i V8 D (19 × 9 i stedet for 11 × 6). Den gamle delen ligger på samme plass øverst
// til venstre, så pakkens møbler kan stå der de var; profilen får bare riktig størrelse. Resten av rommet er klubbene sitt.
(() => {
  const r = V12_CONTENT.rooms.find(x => x.map === 'skipslogen');
  if (r && r.size[0] === 11 && r.size[1] === 6) r.size = [19, 9];
})();
