// Which on-demand module groups a route needs (see lazyRouteLoaders in app.js).
// Paths are the exact ones render() dispatches on; anything else needs none.
const ROUTES={
  "/engineering/kisssoft":["kisssoft"],
  "/engineering/cad":["cad"],
  "/engineering/cad/dykkecomputer":["cad"],
  "/engineering/cad/dpv":["cad"],
  "/engineering/gerber":["gerber"],
  "/engineering/gerber/dykkecomputer":["gerber"],
  "/tools/vault":["vault"],
  "/tools/python":["python"],
  "/tools/fluid":["fluid"],
  "/tools/model-inspector":["model-inspector"],
  "/tools/chemistry-editor":["chem"],
  "/tools/coolprop":["coolprop"],
  "/tools/waves":["waves"],
  "/tools/periodic":["periodic"],
  "/tools/crystal":["crystal","crystal-editor"],
  "/settings/theme-studio/manual":["theme-studio"],
  "/settings/theme-studio/image":["theme-studio"],
  "/dykking":["dykking"],
  "/dykking/utstyr":["dykking"],
  "/dykking/vedlikehold":["dykking"],
  "/dykking/service":["dykking"],
  "/dykking/drakt":["dykking"],
  "/dykking/reservedeler":["dykking"],
  "/dykking/oppsett":["dykking"],
  "/dykking/forstehjelp":["dykking"],
  "/dykking/teknikk":["dykking"],
  "/dykking/ovelser":["dykking"],
  "/dykking/planlegg":["dykking"],
  "/dykking/eksamen":["dykking"],
  "/dykking/gass":["dykking"],
  "/dykking/rebreather":["dykking"],
  "/diverse/bilder":["photo-feed"],
  "/diverse/diving":["dive-map"],
  "/diverse/dive-map":["dive-map"],
  "/diverse/sandalen":["sandalen"],
  "/diverse/matpris":["matpris"],
  "/diverse/brewing":["brewing"],
  "/diverse/medisin":["medisin"],
  "/diverse/laos":["study-catalog"],
  "/diverse/andrekok":["study-catalog"],
  "/admin/courses":["course-admin"]
};

export const LAZY_ROUTE_KEYS=Object.freeze([...new Set([...Object.values(ROUTES).flat(),"verksted","utveksling"])]);

export function lazyRouteKeys(path){
  // The workshop page takes a project in its address, so links can preselect it.
  if(/^\/projects\/verksted(\/[a-z0-9-]+)?$/.test(String(path)))return ["verksted"];
  if(/^\/courses\/utveksling(\/[a-z0-9-]*)?$/i.test(String(path)))return ["utveksling"];
  return Object.hasOwn(ROUTES,String(path))?ROUTES[String(path)]:[];
}
