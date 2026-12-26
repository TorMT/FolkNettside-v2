import {initSettings,getSettings,setSetting} from "./settings.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {clearLocalStudyProgress,settingsPageHTML} from "./settings/settings-page.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {createStudyProgressBackup,importStudyProgressBackup} from "./settings/study-progress-backup.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {writeSpaceMouseSettings,resetSpaceMouseSettings} from "./model/spacemouse-settings.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {mountViewer} from "./viewer.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {courseViewerNeighbors} from "./viewers/course-file-navigation.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {loadContent} from "./content.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {renderResourceTree} from "./components/resource-tree.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {optionalKarakterwebUrl} from "./courses/external-links.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {bindCourseNavigation} from "./courses/course-navigation.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {createResourceNotices} from "./courses/resource-updates.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {initialCourseSemester,semesterTabsHTML,courseCatalogWarningHTML,emptySemesterHTML} from "./courses/course-catalog-availability.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {escapeHTML as escCourse} from "./viewers/utils.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {hydroPanelHTML,hydroPreflightHTML} from "./engineering/hydro-panel.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {hydroPressureResultHTML} from "./engineering/hydro-pressure-panel.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {hydrostaticParticulars} from "./hydro/stability.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {createHydroInclude} from "./hydro/hydro-selection.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {prepareHydroModel} from "./hydro/hydrostatics.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {sectionalAreaCurve,sacCSV} from "./hydro/sac-curve.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {sacCurvePanelHTML} from "./engineering/sac-panel.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {combinePointWeights,pointWeightsFromLines} from "./hydro/point-loads.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {areaLoadsFromLines,combineHullLoading} from "./hydro/hull-loading.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {bindProjectTabs,findProject,renderProjectCard,renderProjectDetail} from "./components/project-card.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {mountProjectScene,renderProjectSceneSection} from "./projects/project-scene.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {bindProjectImageFallback} from "./components/project-image-fallback.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {buildSearchIndex} from "./search/search-index.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {createSearchController} from "./components/search-dialog.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {toolsIndexHTML} from "./tools/tools-index.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {activeTools} from "./tools/tool-registry.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {loadModelDocument} from "./model/load-model.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {parseModelBuffer} from "./tools/model-inspector-core.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {prepareGenericHydroImport,withHydroSurfaceSelection,selectedHydroSurfaceIds} from "./model/generic-hydro-import.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {UNIT_SCALE_TO_METERS} from "./model/model-document.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {validateHydroModel} from "./model/hull-surface-validator.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {repairedHullSTL} from "./model/mesh-repair.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {mountModelScene} from "./model/model-scene.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {mountWaveControls} from "./model/model-wave-controls.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {analyzeModelDiagnostics} from "./model/mesh-diagnostics.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {componentSemantic,semanticComponents,semanticSummary} from "./model/semantic-assembly.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {integrateHullPressureAsync,analyzeHydroAsync,attitudeHydroAsync,gzCurveAsync,hydroCurveAsync,solveAttitudeEquilibriumAsync,solveHydroDraftAsync,validateHydroAsync} from "./hydro/hydro-client.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {downloadTextFile,gzCurveCSV,hydrostaticRowsCSV} from "./hydro/export.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {loadStructureFixture,structurePanelHTML} from "./engineering/structure-panel.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {mountFrame3D} from "./engineering/frame-3d.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {solveHullGirder} from "./structure/hull-girder.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {parseGirderStations} from "./structure/girder-profiles.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {parseStructuralMembers,deriveLongitudinalSections} from "./structure/girder-section-properties.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {mountSectionSketch} from "./engineering/section-sketch.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {girderResponseCSV,girderLoadsCSV,girderReactionsCSV,girderSectionsCSV} from "./structure/girder-export.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {projectPressureToBeam} from "./structure/hydro-beam-transfer.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {hullGirderPanelHTML} from "./engineering/hull-girder-panel.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {mountLoadSketch} from "./engineering/load-sketch.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {analysisCapability,capabilityLabel} from "./engineering/capabilities.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {downloadEngineeringCase,engineeringCaseReport} from "./engineering/case-report.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {loadResistanceFixture,resistancePanelHTML} from "./engineering/resistance-panel.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {loadPropulsionFixture,propulsionPanelHTML} from "./engineering/propulsion-panel.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {analyzeThrusterSystem,thrustersFromModelDocument} from "./propulsion/thruster-system.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {renderTopShell,bindShellNavigation,updateAccountChip} from "./shell/navigation.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {portfolioInfoPageHTML,loadCV} from "./portfolio/profile-pages.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {analyticsConsentChoice,analyticsConfigured,setAnalyticsConsent,registerAnalyticsCourses} from "./platform/analytics.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {mountAnalyticsNotice} from "./platform/analytics-notice.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {bindWorkspaceDrawers} from "./shell/workspace-drawers.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {mountWorkspaceResultsResize} from "./shell/workspace-resizer.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {diversePageHTML} from "./diverse/diverse-page.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {gamesPageHTML} from "./games/games-page.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {DIVERSE_MODULES} from "./diverse/diverse-registry.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {configuredMatprisEndpoint} from "./diverse/matpris-api.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {connectGoogleSession,disconnectGoogleSession,getGoogleSessionSnapshot,initGoogleSession,loadGoogleSessionConfig} from "./platform/google-session.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {initializeFolkAccount,getFolkAccountSnapshot,folkSignIn,folkSignOut,getFolkLinkedProviders,consumeFolkAuthCallback} from "./platform/folkside-auth.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {bindFolkAccountPanel} from "./settings/folk-account-panel.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {probeFolkCoreBackend} from "./platform/folkside-cloud.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {createFolkAppearanceBackup} from "./platform/folkside-preferences.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {detectProff,proffAllows,proffCV,proffHeroHTML,proffProjects,proffTools,proffToolsHTML,renderProffShell,watchProff} from "./shell/proff.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {isStartRoute} from "./shell/start-route.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {lazyRouteKeys} from "./shell/lazy-routes.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";

// Route-level code splitting. These page modules (and everything only they import,
// about 80 files) are loaded the first time their route is opened instead of on every
// page load. render() awaits loadLazyRouteModules(path) before it dispatches, so the
// page functions below can keep using these names synchronously.
let kisssoftPageHTML, mountKisssoft, cadToolHTML, mountCADTool, gerberPageHTML, mountGerberPage,
    staticVaultPageHTML, bindStaticVaultPage, renderPythonWorkbench, fluidCalculatorHTML,
    modelInspectorHTML, bindModelInspector, chemEditorHTML, bindChemEditor,
    coolPropToolHTML, bindCoolPropTool, loadPeriodicFixture, periodicTableHTML,
    crystalToolHTML, mountCrystalViewer, editFromState, readCrystalEditorState,
    themeStudioHTML, bindThemeStudio, photoFeedPageHTML, mountPhotoFeed,
    diveMapHTML, mountDiveMap, sandalenPageHTML, studyCatalogPageHTML,
    mountStudyCatalog, matprisPageHTML, mountMatpris, brewingPageHTML,
    mountBrewing, medisinPageHTML, mountMedisin, mountCourseAdmin;
const lazyRouteLoaders={
  "kisssoft":async()=>{({kisssoftPageHTML,mountKisssoft}=await import("./engineering/kisssoft-tool.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "cad":async()=>{({cadToolHTML,mountCADTool}=await import("./engineering/cad-tool.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "gerber":async()=>{({gerberPageHTML,mountGerberPage}=await import("./engineering/gerber-viewer.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "vault":async()=>{({staticVaultPageHTML,bindStaticVaultPage}=await import("./tools/static-vault-page.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "python":async()=>{({render:renderPythonWorkbench}=await import("./viewers/adapters/python.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "fluid":async()=>{({fluidCalculatorHTML}=await import("./tools/fluid-calculator.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "model-inspector":async()=>{({modelInspectorHTML,bindModelInspector}=await import("./tools/model-inspector.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "chem":async()=>{({chemEditorHTML,bindChemEditor}=await import("./tools/chem-editor.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "coolprop":async()=>{({coolPropToolHTML,bindCoolPropTool}=await import("./tools/coolprop-tool.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "periodic":async()=>{({loadPeriodicFixture,periodicTableHTML}=await import("./tools/periodic-table.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "crystal":async()=>{({crystalToolHTML,mountCrystalViewer}=await import("./tools/crystal-viewer.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "crystal-editor":async()=>{({editFromState,readCrystalEditorState}=await import("./tools/crystal-editor-panel.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "theme-studio":async()=>{({themeStudioHTML,bindThemeStudio}=await import("./settings/theme-studio.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "photo-feed":async()=>{({photoFeedPageHTML,mountPhotoFeed}=await import("./diverse/photo-feed-page.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "dive-map":async()=>{({diveMapHTML,mountDiveMap}=await import("./diverse/dive-map.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "sandalen":async()=>{({sandalenPageHTML}=await import("./diverse/sandalen-page.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "study-catalog":async()=>{({studyCatalogPageHTML,mountStudyCatalog}=await import("./diverse/study-catalog-pages.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "matpris":async()=>{({matprisPageHTML,mountMatpris}=await import("./diverse/matpris-page.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "brewing":async()=>{({brewingPageHTML,mountBrewing}=await import("./diverse/brewing-page.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "medisin":async()=>{({medisinPageHTML,mountMedisin}=await import("./diverse/medisin-page.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))},
  "course-admin":async()=>{({mountCourseAdmin}=await import("./courses/admin-page.js?v=15316aaee0b5368d8d0361832a0eba92893b45db"))}
};
const lazyRouteLoads=new Map();
function loadLazyRouteModules(path){
  return Promise.all(lazyRouteKeys(path).map(key=>{
    if(!lazyRouteLoads.has(key)){
      // A failed download (offline, deploy in progress) must not be cached as a failure.
      lazyRouteLoads.set(key,lazyRouteLoaders[key]().catch(error=>{lazyRouteLoads.delete(key);throw error}));
    }
    return lazyRouteLoads.get(key);
  }));
}

// Before anything reads the address: links in account emails carry tokens in it.
consumeFolkAuthCallback();
initSettings();
initGoogleSession();

const app=document.querySelector("#app");
// A single handler survives Portfolio/Detail route changes.
bindProjectImageFallback(app);
mountAnalyticsNotice();
const content=await loadContent();
const {site,semesters,navLabels,courseSource}=content;
// /proff shows the same site without school work (src/shell/proff.js).
const proff=detectProff({location,referrer:document.referrer,storage:(()=>{try{return sessionStorage}catch{return null}})()});
const projects=proff?proffProjects(content.projects):content.projects;
if(proff){
  document.title="Tor Markus Tønnessen";
  // Keeps the view when the page is reloaded or its address is copied.
  if(!new URLSearchParams(location.search).has("proff"))history.replaceState(history.state,"","?proff"+location.hash);
  watchProff(app,location.href);
}
const courseNotices=createResourceNotices(semesters);
registerAnalyticsCourses(semesters);
const engineeringModels=content.models?.length?content.models:[content.model];
let engineeringModelId=engineeringModels[0]?.id||"fixture";
let model=engineeringModels.find(item=>item.id===engineeringModelId)||engineeringModels[0]||content.model;
let configuredComponents=model?.components||[];
const LOCAL_HYDRO_MODEL_ID="uploaded-hydro-model";
let importedHydroOriginal=null;
let importedHydroDocument=null;
let importedHydroUnit="meter";
let importedHydroAxis="z-up";
let importedHydroRepairPreview=null;
let importedHydroBeforeRepair=null;
let importedHydroRepairNotice="";
const safeImportName=value=>String(value??"").replace(/[&<>"'\\\x00-\x1f]/g,"_").slice(0,160);

let engineeringDocument=null;
let engineeringDocumentPromise=null;
let engineeringCleanup=null;
let engineeringRenderId=0;
let selectedComponentId=null;
let engineeringMode="Model";
let hydroDraft=Number(model.hydro?.defaultDraft??1.20);
let hydroTargetTonnes="";
let hydroKg="";
let hydroLcg="";
let hydroTcg="";
let hydroPointWeightsText="";
let hullMassText="";
let hullAreaLoadsText="";
let hydroPointWeightSummary=null;
let hydroPointBaseline=null;
let hydroPointError=null;
let hydroRollRadiusM="";
let hydroHeel=0;
let hydroTrim=0;
let hydroGzRequested=false;
let hydroAttitudeAction="";
let hydroCurveCache={model:null,data:null};
let structureMode="girder";
let girderRunRequested=false;
let girderForm={hullMassTonnes:"",cg:[0,0,0],pointText:"",areaText:"",
  eGpa:210,iM4:"",extremeFiberM:"",neutralZ:0,segments:12,axisConfirmed:false,
  loadingMode:"gravity-only",supportModel:"pinned-roller",pressureDraft:null,
  pressureDensity:null,pressureSections:12,stiffnessText:"",massProfileText:"",
  sectionText:"",sectionMassMode:"independent"};
let girderComputeError="";
let structureLoadKn=-20;
let structureLoadPosition=3;
let resistanceSpeedKn=10;
let propulsionThrustKn=20;
let propulsionInflow=3;
let propulsionDiameter=1.5;
let propulsionInitialized=false;
let fluidToolState={fluid:"air",temperature:20,unit:"C"};
let coolPropState={fluid:"Air",input1:"P",value1:1,input2:"T",value2:25};
let periodicToolState={search:"",phase:"all",category:"all",material:"all",period:"all",group:"all",crystal:"all",property:"atomic_mass",quick:"",temperature:298,selected:null};
let crystalToolState={type:"bcc",preset:"",nx:1,ny:1,nz:1,a:1,c:"",showTetra:false,showOcta:false,measure:false,showBonds:false,visibility:"both",editMode:"none",manualAtom:"fe",manualRadius:.14,manualColor:"#9aa6ad",placeX:.5,placeY:.5,placeZ:.5,planeFamily:"none",h:1,k:0,l:0,edits:[]};
let crystalCleanup=null;
let coolPropCleanup=null;
let chemEditorCleanup=null;
let modelInspectorCleanup=null;
let workspaceDrawerCleanup=null;
let themeStudioState={mode:"manual",name:"custom-theme",colors:{},palette:[],imageSrc:""};
let settingsSection="appearance";
let diveMapCleanup=null;
let diveMapMountId=0;
let projectSceneCleanup=null;
let kisssoftCleanup=null;
let cadToolCleanup=null;
let gerberCleanup=null;
let brewingCleanup=null;
let medisinCleanup=null;
let photoFeedCleanup=null;
let studyCatalogCleanup=null;
let studyCatalogMountId=0;
let brewingMountId=0;

function getEngineeringDocument(){
  if(!engineeringDocumentPromise){
    engineeringDocumentPromise=(model.id===LOCAL_HYDRO_MODEL_ID
      ?Promise.resolve(importedHydroDocument)
      :loadModelDocument(model)).then(documentModel=>{
      engineeringDocument=documentModel;
      selectedComponentId=selectedComponentId
        || documentModel.components.find(component=>componentSemantic(component).role==="hull"&&component.geometry)?.id
        || documentModel.components.find(component=>component.geometry)?.id
        || documentModel.components[0]?.id
        || null;
      return documentModel;
    });
  }
  return engineeringDocumentPromise;
}

function engineeringModelReadinessLabel(item){
  const names=["hydro","structure","resistance","propulsion"];
  const ready=names.filter(name=>analysisCapability(item,name).enabled).length;
  if(ready===names.length)return "all analyses ready";
  if(ready===0)return "visual only";
  return `${ready}/${names.length} analyses ready`;
}

function engineeringModelSelectHTML(){
  const capability=engineeringMode==="Model"
    ?analysisCapability(model,"model")
    :analysisCapability(model,engineeringMode.toLowerCase());
  const uploaded=model?.id===LOCAL_HYDRO_MODEL_ID;
  return `<div class="engineering-model-control">
    <label class="engineering-model-select"><span>Model</span><select id="engineering-model-select">${engineeringModels.map(item=>`<option value="${item.id}" ${item.id===engineeringModelId?"selected":""}>${item.label||item.name} · ${engineeringModelReadinessLabel(item)}</option>`).join("")}</select></label>
    <button type="button" class="btn" id="engineering-import-hull">Import STL/3MF</button><button type="button" class="btn" data-go="/engineering/cad">CAD workbench</button><button type="button" class="btn" data-go="/engineering/gerber">Gerber viewer</button><button type="button" class="btn" data-go="/engineering/kisssoft">KISSsoft</button>
    <input type="file" id="engineering-hull-file" accept=".stl,.3mf" hidden>
    ${uploaded&&importedHydroOriginal?.format==="STL"
      ?`<label class="engineering-model-select"><span>STL source units</span><select id="engineering-hull-unit">${Object.keys(UNIT_SCALE_TO_METERS).map(unit=>`<option value="${unit}" ${unit===importedHydroUnit?"selected":""}>${unit}</option>`).join("")}</select></label>`:""}
    ${uploaded?`<label class="engineering-model-select"><span>Source up axis</span><select id="engineering-hull-axis">
      <option value="z-up" ${importedHydroAxis==="z-up"?"selected":""}>Z-up (as stored)</option>
      <option value="y-up" ${importedHydroAxis==="y-up"?"selected":""}>Y-up → Z-up</option>
      <option value="x-up" ${importedHydroAxis==="x-up"?"selected":""}>X-up → Z-up</option>
    </select></label>`:""}
    <span class="engineering-mode-capability ${capability.enabled?"ready":"blocked"}">${capabilityLabel(capability)}</span>
  </div>`;
}

function selectEngineeringModel(id){
  const next=engineeringModels.find(item=>item.id===id);
  if(!next||next===model)return false;
  model=next;
  engineeringModelId=next.id;
  configuredComponents=model.components||[];
  engineeringDocument=null;
  engineeringDocumentPromise=null;
  selectedComponentId=null;
  hydroDraft=Number(model.hydro?.defaultDraft??1.2);
  hydroTargetTonnes="";
  hydroKg="";
  hydroLcg="";
  hydroTcg="";
  hydroPointWeightsText="";
  hullMassText="";
  hullAreaLoadsText="";
  hydroPointWeightSummary=null;
  hydroPointBaseline=null;
  hydroPointError=null;
  hydroRollRadiusM="";
  hydroHeel=0;
  hydroTrim=0;
  hydroGzRequested=false;
  hydroAttitudeAction="";
  hydroCurveCache={model:null,data:null};
  propulsionInitialized=false;
  girderRunRequested=false;girderComputeError="";
  girderForm={hullMassTonnes:"",cg:[0,0,0],pointText:"",areaText:"",
    eGpa:210,iM4:"",extremeFiberM:"",neutralZ:0,segments:12,axisConfirmed:false,
     loadingMode:"gravity-only",supportModel:"pinned-roller",pressureDraft:null,
     pressureDensity:null,pressureSections:12,stiffnessText:"",massProfileText:"",
  sectionText:"",sectionMassMode:"independent"};
  return true;
}

function bindEngineeringModelSelector(){
  app.querySelector("#engineering-model-select")?.addEventListener("change",event=>{
    if(selectEngineeringModel(event.currentTarget.value))engineeringPage();
  });
  const fileInput=app.querySelector("#engineering-hull-file");
  app.querySelector("#engineering-import-hull")?.addEventListener("click",()=>fileInput?.click());
  fileInput?.addEventListener("change",async()=>{
    const file=fileInput.files?.[0];if(!file)return;
    try{
      if(file.size>40_000_000)throw new Error("File exceeds 40 MB safe import limit");
      const parsed=await parseModelBuffer(await file.arrayBuffer(),file.name);
      parsed.name=safeImportName(file.name);
      const ids=new Map(parsed.components.map((component,index)=>[component.id,"uploaded-component-"+(index+1)]));
      for(const component of parsed.components){
        component.parentId=ids.get(component.parentId)||null;
        component.id=ids.get(component.id);
        component.name=safeImportName(component.name);
        component.sourceObjectId=safeImportName(component.sourceObjectId||"");
      }
      if(parsed.components.filter(c=>c.geometry).reduce((sum,c)=>sum+(c.geometry.indices?.length||c.geometry.positions.length/3)/3,0)>350000)
        throw new Error("Model exceeds 350,000 triangle safety limit");
      importedHydroOriginal=parsed;
      importedHydroUnit=parsed.format==="STL"?"meter":parsed.unit;
      importedHydroAxis="z-up";
      importedHydroRepairPreview=null;
      importedHydroBeforeRepair=null;
      importedHydroRepairNotice="";
      importedHydroDocument=prepareGenericHydroImport(parsed,{unit:importedHydroUnit,upAxis:importedHydroAxis});
      const localConfig={
        id:LOCAL_HYDRO_MODEL_ID,
        name:parsed.name,label:parsed.name,format:parsed.format,
        components:importedHydroDocument.components.map(c=>({id:c.id,name:c.name,type:c.type})),
        hydro:{enabled:true,minDraft:0,maxDraft:1,defaultDraft:.5,density:1025},
        analysisCapabilities:{
          model:{enabled:true,status:"local file"},
          hydro:{enabled:false,status:"confirm units/axes",
            reason:"Confirm source units and Z-up orientation, then explicitly select the external displacement surface."},
          structure:{enabled:false,status:"not configured"},
          resistance:{enabled:false,status:"not configured"},
          propulsion:{enabled:false,status:"not configured"}
        }
      };
      const i=engineeringModels.findIndex(m=>m.id===LOCAL_HYDRO_MODEL_ID);
      if(i>=0)engineeringModels[i]=localConfig;else engineeringModels.push(localConfig);
      selectEngineeringModel(engineeringModels.find(m=>m.id===LOCAL_HYDRO_MODEL_ID).id);
      const bounds=analyzeModelDiagnostics(importedHydroDocument).bounds;
      localConfig.hydro.minDraft=bounds.min[2];localConfig.hydro.maxDraft=bounds.max[2];
      localConfig.hydro.defaultDraft=(bounds.min[2]+bounds.max[2])/2;
      hydroDraft=localConfig.hydro.defaultDraft;
      engineeringMode="Hydro";
      engineeringPage();
    }catch(error){
      const button=app.querySelector("#engineering-import-hull");
      if(button)button.textContent="Import failed: "+String(error?.message||error).slice(0,110);
    }
  });
  function applyImportedSettings(){
    if(!importedHydroOriginal||model.id!==LOCAL_HYDRO_MODEL_ID)return;
    importedHydroRepairPreview=null;
    importedHydroBeforeRepair=null;
    importedHydroRepairNotice="Repair reset after source units or axis change.";
    const selected=selectedHydroSurfaceIds(importedHydroDocument);
    importedHydroDocument=withHydroSurfaceSelection(
      prepareGenericHydroImport(importedHydroOriginal,{
        unit:importedHydroUnit,upAxis:importedHydroAxis
      }),selected);
    model.analysisCapabilities.hydro.enabled=false;
    model.analysisCapabilities.hydro.status="confirm units/axes";
    engineeringDocument=importedHydroDocument;
    engineeringDocumentPromise=Promise.resolve(importedHydroDocument);
    hydroCurveCache={model:null,data:null};
    hydroGzRequested=false;hydroAttitudeAction="";
    const bounds=analyzeModelDiagnostics(importedHydroDocument).bounds;
    model.hydro.minDraft=bounds.min[2];model.hydro.maxDraft=bounds.max[2];
    hydroDraft=(bounds.min[2]+bounds.max[2])/2;
    model.hydro.defaultDraft=hydroDraft;
    engineeringPage();
  }
  app.querySelector("#engineering-hull-unit")?.addEventListener("change",event=>{
    importedHydroUnit=event.currentTarget.value;
    applyImportedSettings();
  });
  app.querySelector("#engineering-hull-axis")?.addEventListener("change",event=>{
    importedHydroAxis=event.currentTarget.value;
    applyImportedSettings();
  });
}

function engineeringExportButtonHTML(enabled=true){
  return `<button class="engineering-export-case" id="engineering-export-case" ${enabled?"":"disabled"}>Export case</button>`;
}

function bindEngineeringCaseExport(report){
  const button=app.querySelector("#engineering-export-case");
  if(!button||!report)return;
  button.disabled=false;
  button.addEventListener("click",()=>downloadEngineeringCase(report));
}

function blockedEngineeringReport(documentModel,mode,capability){
  return engineeringCaseReport({
    modelConfig:model,
    modelDocument:documentModel,
    mode,
    capability,
    method:{name:"capability gate",scope:"no numerical analysis executed"},
    inputs:{},
    results:{status:"blocked"},
    assumptions:[],
    warnings:[capability.reason||"Analysis capability is not configured."]
  });
}

function blockedEngineeringWorkspaceHTML(documentModel,mode,capability){
  const requirements=capability.requirements?.length
    ?`<div class="engineering-requirements"><strong>Required before analysis</strong><ul>${capability.requirements.map(item=>`<li>${item}</li>`).join("")}</ul></div>`
    :"";
  return `<main class="workspace">
    <div class="workspace-bar"><strong>${documentModel.name}</strong>${engineeringModelSelectHTML()}${engineeringExportButtonHTML()}<div class="mode-tabs">
      ${["Model","Hydro","Structure","Resistance","Propulsion"].map(item=>`<button data-engineering-mode="${item}" class="${mode===item?"active":""}">${item}</button>`).join("")}
    </div></div>
    <aside class="tree">
      <div class="tree-label">Analysis capability</div>
      <div class="tree-row selected"><span>!</span><span class="tree-row-copy">${mode}<small>${capabilityLabel(capability)}</small></span></div>
      <div class="tree-label">Model source</div>
      <div class="tree-row"><span>◇</span><span class="tree-row-copy">${model.name}<small>${model.source?.datasetVersion?"dataset "+model.source.datasetVersion:"configured model"}</small></span></div>
    </aside>
    <section class="viewport"><div id="engineering-scene" class="engineering-scene"></div><div class="hud">${mode} · sourced geometry only</div></section>
    <aside class="inspector">
      <h3>${mode} unavailable</h3>
      <div class="readout"><span>Status</span><strong class="status-warn">${capabilityLabel(capability)}</strong></div>
      <p class="muted hydro-note">${capability.reason||"This analysis is not configured for the selected model."}</p>
      ${requirements}
    </aside>
    <section class="results">
      <div class="results-summary"><strong>No fabricated result</strong><div class="readout"><span>Model</span><strong>${documentModel.name}</strong></div></div>
      <div class="engineering-empty-analysis"><strong>${mode} is capability-gated</strong><p>${capability.reason||"Required analysis inputs are not available."}</p></div>
    </section>
    <footer class="statusbar"><span>Units SI</span><span>${capabilityLabel(capability)}</span><span>Mode ${mode}</span><span class="top-spacer"></span><span>Sourced geometry</span></footer>
  </main><div class="preview-badge">${mode} · capability gated</div>`;
}

function bindBlockedEngineeringWorkspace(documentModel,renderId,mode,capability){
  bindNav();
  bindEngineeringModelSelector();
  bindEngineeringCaseExport(blockedEngineeringReport(documentModel,mode,capability));
  app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
  mountModelScene(app.querySelector("#engineering-scene"),documentModel,{
    showSidebar:false,selectedComponentId
  }).then(handle=>{
    if(renderId!==engineeringRenderId){handle.cleanup();return}
    engineeringCleanup=handle.cleanup;
  }).catch(error=>{
    const target=app.querySelector("#engineering-scene");
    if(target)target.innerHTML=`<pre class="code-view">3D render error: ${String(error?.message||error)}</pre>`;
  });
}

const vessel='<svg viewBox="0 0 760 380"><path d="M120 236 L560 236 L642 265 L603 305 L184 306 L104 268 Z" fill="#bccbd2" stroke="#eff7fa" stroke-width="3"/><path d="M250 151 L486 151 L541 230 L196 230 Z" fill="#dbe7ec" stroke="#eff7fa" stroke-width="3"/><rect x="292" y="109" width="165" height="39" rx="4" fill="#dbe7ec"/><path d="M326 109V45" stroke="#eff7fa" stroke-width="4"/><g fill="#17384c"><rect x="276" y="168" width="35" height="17" rx="3"/><rect x="321" y="168" width="35" height="17" rx="3"/><rect x="366" y="168" width="35" height="17" rx="3"/><rect x="411" y="168" width="35" height="17" rx="3"/></g><path d="M160 273 Q370 325 615 274" fill="none" stroke="#6dc6eb" stroke-width="3"/></svg>';

const route=()=>location.hash.slice(1)||"/portfolio";
const go=path=>{location.hash=path};
const connectionsOpen=()=>/^\/settings(?:\/connections)?$/.test(route())&&settingsSection==="connections";
const globalSearch=createSearchController({index:buildSearchIndex(proff?{projects,tools:proffTools(activeTools())}:{semesters,projects,tools:activeTools(),diverse:DIVERSE_MODULES}),onNavigate:go});
function parseCourseRoute(path){const m=path.match(/^\/(?:courses|study)\/(\d+)\/([^/]+)(?:\/section\/(\d+))?$/i);return m?{semester:Number(m[1]),code:decodeURIComponent(m[2]),sectionIndex:m[3]===undefined?null:Number(m[3])}:null}
function parseViewerRoute(path){const m=path.match(/^\/viewer\/(\d+)\/([^/]+)\/(\d+)$/i);return m?{semester:Number(m[1]),code:decodeURIComponent(m[2]),resourceIndex:Number(m[3])}:null}
function getSemester(id){return semesters.find(s=>Number(s.id)===Number(id))}
function getCourse(semesterId,code){return getSemester(semesterId)?.courses.find(c=>c.code.toLowerCase()===String(code).toLowerCase())}
function courseRoute(semester,code){return `/courses/${semester}/${encodeURIComponent(code)}`}
function viewerRoute(semester,code,index){return `/viewer/${semester}/${encodeURIComponent(code)}/${index}`}
function originalNTNUCourseURL(semester,code){
  const sid=Number(semester);
  if(!Number.isInteger(sid)||sid<1||sid>20||
     typeof code!=="string"||!code||/[\\/%?#]/.test(code))return null;
  return `https://tormt.folk.ntnu.no/semestre/${sid}/${encodeURIComponent(code)}/index.html`;
}
function engineeringModeRoute(mode){return `/engineering/${String(mode).toLowerCase()}`}

function top(active){
  if(proff)return renderProffShell(active);
  return renderTopShell(active,{coursesLabel:navLabels.courses,account:getGoogleSessionSnapshot(),folkAccount:getFolkAccountSnapshot(),courseUpdates:courseNotices.total});
}

function bindNav(){
  workspaceDrawerCleanup?.();
  workspaceDrawerCleanup=null;
  bindShellNavigation(app,{
    navigate:go,
    openSearch:()=>globalSearch.open(),
    onHome:()=>go("/portfolio")
  });
  workspaceDrawerCleanup=bindWorkspaceDrawers(app);
}

function portfolioPage(){
  document.documentElement.dataset.lens="portfolio";
  app.innerHTML=top("portfolio")+(proff?"<main>"+proffHeroHTML():
    '<main><section class="hero"><div><h1>Engineering for real-world challenges</h1><p>Marine technology, CAD, analysis, practical fabrication and repair projects — presented without the course archive clutter.</p><div class="hero-actions"><button class="btn primary" data-go="/engineering">Explore engineering</button><button class="btn dark" data-go="/courses">Open Courses</button></div></div><div class="vessel-card">'+vessel+'<div class="waterline"></div></div></section>')+
    '<section class="section">'+(proff?"":'<div class="section-head"><div><h2>Selected projects</h2><p class="muted">Design, analysis, software and hands-on engineering work. Ongoing projects come first and are marked.</p></div></div>')+'<div class="project-list">'+[...projects.filter(item=>item.current===true),...projects.filter(item=>item.current!==true)].map(renderProjectCard).join("")+'</div></section></main>';
  bindNav();
  // Project cards are real links, supporting keyboard, new tab and deep links.
}

function projectPage(slug){
  const project=findProject(projects,slug);
  if(!project)return notFoundPage("Project was not found.");
  if(project.slug!==slug)history.replaceState(null,"","#/projects/"+encodeURIComponent(project.slug));
  document.documentElement.dataset.lens="portfolio";
  app.innerHTML=top("portfolio")+renderProjectDetail(project,{scene:renderProjectSceneSection(project,{projects})});
  bindNav();
  bindProjectTabs(app);
  projectSceneCleanup=mountProjectScene(app,project);
}

function gamesPage(){
  document.documentElement.dataset.lens="portfolio";
  app.innerHTML=top("spill")+gamesPageHTML();
  bindNav();
}

function diversePage(){
  document.documentElement.dataset.lens="portfolio";
  app.innerHTML=top("diverse")+diversePageHTML()+'<div class="preview-badge">Diverse · shared v2 shell</div>';
  bindNav();
}

async function diveMapPage(){
  const mountId=++diveMapMountId;
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("diverse")+diveMapHTML();
  bindNav();
  try{
    const cleanup=await mountDiveMap(app,{onBack:()=>go("/diverse")});
    if(mountId!==diveMapMountId||!["/diverse/diving","/diverse/dive-map"].includes(route())){
      cleanup?.();
      return;
    }
    diveMapCleanup=cleanup;
  }catch(error){
    if(mountId!==diveMapMountId)return;
    const note=app.querySelector("#dive-map-note");
    if(note)note.textContent=`Dykkekartet kunne ikke lastes / The dive map could not load: ${String(error?.message||error)}`;
    const list=app.querySelector("#dive-list");
    if(list)list.innerHTML='<div class="dive-empty"><strong>Fikk ikke lastet dykkestedene</strong><span>Sjekk nettforbindelsen og last siden på nytt. / Check your connection and reload.</span></div>';
  }
}

async function brewingPage(){
  const mountId=++brewingMountId;
  document.documentElement.dataset.lens="study";
  const account=getGoogleSessionSnapshot();
  app.innerHTML=top("diverse")+brewingPageHTML({account})+'<div class="preview-badge">Brewing · native v2 UI</div>';
  bindNav();
  const cleanup=await mountBrewing(app,{account,onBack:()=>go("/diverse")});
  if(mountId!==brewingMountId||route()!=="/diverse/brewing"){
    cleanup?.();
    return;
  }
  brewingCleanup=cleanup;
}

function photoFeedPage(){
  document.documentElement.dataset.lens="portfolio";
  app.innerHTML=top("diverse")+photoFeedPageHTML();
  bindNav();
  photoFeedCleanup=mountPhotoFeed(app,{onBack:()=>go("/diverse")});
}

function medisinPage(){
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("diverse")+medisinPageHTML();
  bindNav();
  medisinCleanup=mountMedisin(app,{onBack:()=>go("/diverse")});
}

async function studyCatalogPage(kind){
  const mountId=++studyCatalogMountId;
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("diverse")+studyCatalogPageHTML(kind);
  bindNav();
  const cleanup=await mountStudyCatalog(app,{kind,semesters,onBack:()=>go("/diverse"),onNavigate:go});
  if(mountId!==studyCatalogMountId||route()!==(kind==="laos"?"/diverse/laos":"/diverse/andrekok")){
    cleanup?.cleanup?.();return;
  }
  studyCatalogCleanup=cleanup;
}

function matprisPage(){
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("diverse")+matprisPageHTML()+'<div class="preview-badge">Matpris · server-key architecture</div>';
  bindNav();
  const form=app.querySelector("#matpris-search-form");
  if(form)form.querySelector('button[type="submit"]').disabled=true;
  const status=app.querySelector("#matpris-status");
  if(status)status.textContent="Kontrollerer om en autorisert serverproxy er tilgjengelig…";
  fetch("./data/service-endpoints.json",{cache:"no-store"})
    .then(async response=>response.ok?response.json():null)
    .catch(()=>null)
    .then(config=>{
      if(route()!=="/diverse/matpris"||!form?.isConnected)return;
      const endpoint=configuredMatprisEndpoint(config);
      mountMatpris(app,{endpoint});
    });
}

function sandalenPage(){
  document.documentElement.dataset.lens="portfolio";
  app.innerHTML=top("diverse")+sandalenPageHTML()+'<div class="preview-badge">Sandalen Gård · migration bridge</div>';
  bindNav();
}

function coursesPage(requestedSemester){
  document.documentElement.dataset.lens="study";
  const semesterId=initialCourseSemester(semesters,courseSource,{
    requested:requestedSemester,preferred:site.defaultSemester
  });
  const semester=getSemester(semesterId)||semesters[0];
  const semesterTabs=semesterTabsHTML(semesters,semester.id,courseSource);
  const courseCards=semester.courses.map(course=>{
    const resourceCount=course.resources?.length||0;
    const sectionCount=course.sections?.length||0;
    const newCount=courseNotices.count(semester.id,course.code);
    return `<a class="course-card" href="#${courseRoute(semester.id,course.code)}" data-course="${escCourse(course.code)}" aria-label="Åpne ${escCourse(course.title)}">
      <div class="course-card-top">
        <span class="course-code">${escCourse(course.code)}</span>${newCount?`<span class="course-update-pill">${newCount} nye</span>`:""}
        <span class="course-count">${resourceCount} ressurs${resourceCount===1?"":"er"}</span>
      </div>
      <h3>${escCourse(course.title)}</h3>
      <p>${escCourse(course.description)}</p>
      <div class="course-card-bottom">
        <div class="tags">${(course.tags||[]).slice(0,3).map(tag=>`<span class="tag">${escCourse(tag)}</span>`).join("")}</div>
        <span class="course-sections">${sectionCount} seksjon${sectionCount===1?"":"er"} <span aria-hidden="true">→</span></span>
      </div>
    </a>`;
  }).join("");

  app.innerHTML=top("courses")+`<main class="study courses-overview">
    ${courseCatalogWarningHTML(courseSource)}
    <section class="study-hero courses-hero">
      <div>
        <span class="project-kicker">Study archive</span>
        <h1>Courses</h1>
        <p>Fag, ressurser, Kok, øvinger, videoer, quiz og verktøy — organisert per semester.</p>
      </div>
      <div class="courses-hero-actions">
        ${courseSource?.mode==="github-ntnu"||courseSource?.mode==="ntnu"?
          '<a class="btn courses-name-editor" href="#/admin/courses" title="Logg inn som administrator for å endre visningsnavn">Rediger fag og filer (admin) ↗</a>':""}
        <button class="btn dark courses-tools-button" data-go="/tools">Open Tools</button>
      </div>
    </section>

    <div class="semester-navigation">
      <div class="semester-tabs" aria-label="Semester navigation">${semesterTabs}</div>
    </div>

    <section class="study-main courses-main">
      ${courseNotices.total?'<div class="course-updates-banner" role="status"><strong>'+courseNotices.total+' nye ressurser</strong><span>Filer lagt til siden du sist markerte kursoversikten som oppdatert.</span><button type="button" class="btn" id="course-updates-ack">Merk alle som sett</button></div>':""}
      <div class="title-row courses-title-row">
        <div>
          <span class="project-kicker">Selected semester</span>
          <h2>${escCourse(semester.label)}</h2>
          <div class="muted">${semester.courses.length} fag · ${semester.courses.reduce((sum,course)=>sum+(course.resources?.length||0),0)} ressurser</div>
        </div>
      </div>
      ${semester.courses.length
        ?`<div class="course-grid">${courseCards}</div>`
        :emptySemesterHTML(semester,courseSource)}
    </section>
  </main><div class="preview-badge">Courses exposes Kok; Portfolio does not</div>`;

  bindNav();
  app.querySelector("#course-updates-ack")?.addEventListener("click",()=>{
    courseNotices.acknowledge();
    coursesPage(semester.id);
  });
  const activeSemester=app.querySelector(".semester-tabs .active");
  activeSemester?.scrollIntoView?.({behavior:"instant",block:"nearest",inline:"center"});
}

function courseAdminPage(){
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("courses")+'<main class="study course-admin-page"><nav class="crumbs"><a href="#/courses">← Kurs</a></nav><section class="study-main"><h1>Rediger kursinnhold</h1><div id="course-admin-host"></div></section></main>';
  bindNav();
  void mountCourseAdmin(app.querySelector("#course-admin-host"),{semesters});
}
function coursePage(semesterId,code,focusSectionIndex=null){
  const course=getCourse(semesterId,code);
  if(!course)return notFoundPage("Course "+code+" was not found in semester "+semesterId);
  document.documentElement.dataset.lens="study";

  const grouped=course.resources.reduce((groups,resource)=>{
    (groups[resource.section]??=[]).push(resource);
    return groups;
  },Object.create(null));
  const sections=course.sections
    .map((label,index)=>({label,index,items:grouped[label]||[],
      originalLabel:grouped[label]?.[0]?.originalSection||label}))
    .filter(section=>section.items.length);
  const karakterwebHref=optionalKarakterwebUrl(course.code);
  const resourceCount=course.resources.length;
  const originalCourseURL=(courseSource.mode==="ntnu"||courseSource.mode==="github-ntnu")
    ?originalNTNUCourseURL(semesterId,course.code):null;
  const newResources=courseNotices.newResources(semesterId,course.code);
  const newResourcesHTML=newResources.length?`<aside class="course-updates-banner" role="status">
    <strong>${newResources.length} nye ressurser i dette faget</strong>
    <div class="course-updates-list">${newResources.slice(0,15).map(resource=>`<button class="btn" data-resource="${course.resources.indexOf(resource)}" type="button">${escCourse(resource.label||resource.name||"Ressurs")}</button>`).join("")}</div>
    <button class="btn" type="button" id="course-updates-ack">Merk alle nye filer som sett</button>
  </aside>`:"";

  app.innerHTML=top("courses")+`<main class="layout">
    <aside class="side course-side">
      <div class="side-title">${escCourse(course.code)}</div>
      <button class="active" data-course-nav="overview"><span>Overview</span><small>${resourceCount} resources</small></button>
      ${sections.map(section=>`<button data-course-nav="section-${section.index}"><span>${escCourse(section.label)}</span><small>${section.items.length}</small></button>`).join("")}
      ${karakterwebHref?'<button data-course-nav="karakterweb"><span>Karakterweb</span><small>external ↗</small></button>':""}
    </aside>
    <section class="content">
      <nav class="crumbs" aria-label="Brødsmulesti"><a href="#/courses/${Number(semesterId)}">← ${escCourse(getSemester(semesterId).label)}</a> <span aria-hidden="true">/</span> ${escCourse(course.code)}</nav>
      <header class="course-header" id="course-overview">
        <div class="course-header-meta"><span class="course-code">${escCourse(course.code)}</span><span>${resourceCount} resources · ${sections.length} sections</span></div>
        <h1>${escCourse(course.title)}</h1>
        <p>${escCourse(course.description)}</p>
        ${originalCourseURL?`<div class="course-action-links">
          <a class="btn primary" href="${escCourse(originalCourseURL)}" target="_blank" rel="noopener noreferrer">Åpne original fagside på NTNU ↗</a>
          <span class="muted">Ressursene vises nedenfor. Filer som krever CORS åpnes direkte på NTNU.</span>
        </div>`:""}
      </header>
      ${resourceCount===0?`<section class="course-empty-resources"><h2>Ingen offentlige filer registrert</h2>
          <p>Faget finnes i NTNUs kursoversikt, men har foreløpig ingen indekserte filer i V2.
          ${originalCourseURL?"Originalfagsiden kan fortsatt ha innhold.":""}</p></section>`:""}
      ${newResourcesHTML}
      ${sections.map(section=>`<section class="resource-section" id="course-section-${section.index}" data-course-section="section-${section.index}">
        <div class="resource-section-head"><h2>${escCourse(section.label)}</h2>${section.originalLabel!==section.label?`<small class="muted">NTNU: ${escCourse(section.originalLabel)}</small>`:""}<span>${section.items.length} item${section.items.length===1?"":"s"}</span></div>
        <div class="resource-list">${renderResourceTree(section.items,item=>course.resources.indexOf(item),{
          routeForResource:index=>"#"+viewerRoute(semesterId,course.code,index)
        })}</div>
      </section>`).join("")}
      ${karakterwebHref?`<section class="resource-section" id="course-karakterweb" data-course-section="karakterweb">
        <div class="resource-section-head"><h2>Karakterweb</h2><span>external course statistics</span></div>
        <div class="resource-list">
          <button class="resource-row resource-row-button" id="karakterweb">
            <span class="file-icon">KW</span>
            <div><strong>Open ${escCourse(course.code)} on Karakterweb</strong><div class="muted">karakterweb.no/ntnu/${escCourse(course.code)}</div></div>
            <span class="muted">Open ↗</span>
          </button>
        </div>
      </section>`:""}
    </section>
  </main><div class="preview-badge">Manifest-driven course workspace</div>`;

  bindNav();
  app.querySelectorAll("[data-resource]").forEach(element=>{
    // Native file links survive refresh, copied URLs and new-tab navigation.
    if(element.matches("a[href]"))return;
    element.onclick=()=>go(viewerRoute(semesterId,course.code,element.dataset.resource));
    element.onkeydown=event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();element.click();}};
  });
  app.querySelector("#course-updates-ack")?.addEventListener("click",()=>{
    courseNotices.acknowledge();
    coursePage(semesterId,course.code);
  });
  app.querySelector("#karakterweb")?.addEventListener("click",()=>{
    window.open(karakterwebHref,"_blank","noopener");
  });

  const observed=[
    {element:app.querySelector("#course-overview"),id:"overview"},
    ...sections.map(section=>({element:app.querySelector("#course-section-"+section.index),id:"section-"+section.index})),
    ...(karakterwebHref?[{element:app.querySelector("#course-karakterweb"),id:"karakterweb"}]:[])
  ].filter(item=>item.element);
  app.__courseObserver=bindCourseNavigation({
    sections:observed,
    buttons:app.querySelectorAll("[data-course-nav]"),
    topbar:app.querySelector(".topbar")
  });
  if(Number.isInteger(focusSectionIndex)&&focusSectionIndex>=0){
    const target=app.querySelector("#course-section-"+focusSectionIndex);
    if(target)requestAnimationFrame(()=>target.scrollIntoView({block:"start",behavior:"instant"}));
  }
}
function toolsPage(){
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("courses")+(proff?proffToolsHTML():toolsIndexHTML());
  bindNav();
  app.querySelectorAll("[data-tool-route]").forEach(button=>button.onclick=()=>go(button.dataset.toolRoute));
  app.querySelectorAll("[data-tool-legacy]").forEach(button=>button.onclick=()=>{
    window.open(button.dataset.toolLegacy,"_blank","noopener");
  });
}

let vaultToolCleanup=null;
function vaultToolPage(){
  document.documentElement.dataset.lens="study";
  vaultToolCleanup?.();vaultToolCleanup=null;
  app.innerHTML=top("courses")+staticVaultPageHTML();
  bindNav();
  vaultToolCleanup=bindStaticVaultPage(app);
}
let pythonToolCleanup=null;
async function pythonToolPage(){
  document.documentElement.dataset.lens="study";
  pythonToolCleanup?.();pythonToolCleanup=null;
  app.innerHTML=top("courses")+`<main class="tool-page python-tool-page">
    <div class="crumbs">Tools / Python</div>
    <header class="tool-header"><div><span class="project-kicker">Developer tools</span>
      <h1>Python workbench</h1>
      <p>Run a local scratch script in Pyodide. Code is not uploaded to FolkNettside. Use only code you trust.</p>
    </div></header>
    <section id="python-tool-host" aria-label="Python source and output"></section>
  </main>`;
  bindNav();
  try{
    const result=await renderPythonWorkbench(app.querySelector("#python-tool-host"),{
      kind:"FILE",name:"scratch.py",label:"Scratch Python",sourceText:"print('Hello from Python')",
      initialEdit:true
    });
    pythonToolCleanup=result?.cleanup||null;
  }catch(error){
    app.querySelector("#python-tool-host").textContent="Python viewer: "+String(error?.message||error);
  }
}
function fluidToolPage(){
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("courses")+fluidCalculatorHTML(fluidToolState);
  bindNav();
  app.querySelector("#fluid-calculate")?.addEventListener("click",()=>{
    fluidToolState={
      fluid:app.querySelector("#fluid-id")?.value||"air",
      temperature:Number(app.querySelector("#fluid-temperature")?.value)||0,
      unit:app.querySelector("#fluid-unit")?.value||"C"
    };
    fluidToolPage();
  });
}

async function modelInspectorPage(){
  document.documentElement.dataset.lens="study";
  modelInspectorCleanup?.();
  modelInspectorCleanup=null;
  app.innerHTML=top("courses")+modelInspectorHTML();
  bindNav();
  try{
    const handle=await bindModelInspector(app);
    modelInspectorCleanup=handle?.cleanup||null;
  }catch(error){
    const target=app.querySelector("#model-inspector-status");
    if(target)target.textContent="Inspector error: "+String(error?.message||error);
  }
}

async function chemEditorPage(){
  document.documentElement.dataset.lens="study";
  chemEditorCleanup?.();
  chemEditorCleanup=null;
  app.innerHTML=top("courses")+chemEditorHTML();
  bindNav();
  try{
    const handle=await bindChemEditor(app);
    chemEditorCleanup=handle?.cleanup||null;
  }catch(error){
    const target=app.querySelector("#chem-message");
    if(target)target.textContent="Editor error: "+String(error?.message||error);
  }
}

function coolPropToolPage(){
  document.documentElement.dataset.lens="study";
  coolPropCleanup?.();
  coolPropCleanup=null;
  app.innerHTML=top("courses")+coolPropToolHTML(coolPropState);
  bindNav();
  const handle=bindCoolPropTool(app,coolPropState,(next,rerender=true)=>{
    coolPropState={...coolPropState,...next};
    if(rerender)coolPropToolPage();
  });
  coolPropCleanup=handle?.cleanup||null;
}

async function periodicToolPage(){
  document.documentElement.dataset.lens="study";
  try{
    const elements=await loadPeriodicFixture();
    app.innerHTML=top("courses")+periodicTableHTML(elements,periodicToolState);
    bindNav();

    const rerender=()=>{
      periodicToolState={
        ...periodicToolState,
        search:app.querySelector("#periodic-search")?.value||"",
        category:app.querySelector("#periodic-category")?.value||"all",
        material:app.querySelector("#periodic-material")?.value||"all",
        period:app.querySelector("#periodic-period")?.value||"all",
        group:app.querySelector("#periodic-group")?.value||"all",
        phase:app.querySelector("#periodic-phase")?.value||"all",
        crystal:app.querySelector("#periodic-crystal")?.value||"all",
        property:app.querySelector("#periodic-property")?.value||"atomic_mass",
        quick:periodicToolState.quick||"",
        temperature:Number(app.querySelector("#periodic-temperature")?.value)||298
      };
      periodicToolPage();
    };

    app.querySelector("#periodic-search")?.addEventListener("change",rerender);
    app.querySelector("#periodic-property")?.addEventListener("change",rerender);
    app.querySelector("#periodic-category")?.addEventListener("change",rerender);
    app.querySelector("#periodic-material")?.addEventListener("change",rerender);
    app.querySelector("#periodic-period")?.addEventListener("change",rerender);
    app.querySelector("#periodic-group")?.addEventListener("change",rerender);
    app.querySelector("#periodic-phase")?.addEventListener("change",rerender);
    app.querySelector("#periodic-crystal")?.addEventListener("change",rerender);
    app.querySelector("#periodic-temperature")?.addEventListener("change",rerender);
    app.querySelectorAll("[data-periodic-quick]").forEach(button=>button.onclick=()=>{
      periodicToolState={...periodicToolState,quick:periodicToolState.quick===button.dataset.periodicQuick?"":button.dataset.periodicQuick};
      periodicToolPage();
    });
    app.querySelector("#periodic-reset")?.addEventListener("click",()=>{
      periodicToolState={search:"",phase:"all",category:"all",material:"all",period:"all",group:"all",crystal:"all",property:"atomic_mass",quick:"",temperature:298,selected:null};
      periodicToolPage();
    });
    app.querySelector("#periodic-clear-selection")?.addEventListener("click",()=>{
      periodicToolState={...periodicToolState,selected:null};
      periodicToolPage();
    });
    app.querySelectorAll("[data-element]").forEach(button=>button.onclick=()=>{
      periodicToolState={...periodicToolState,selected:Number(button.dataset.element)};
      periodicToolPage();
    });
  }catch(error){
    app.innerHTML=top("courses")+`<main class="tool-page"><div class="course-header"><h1>Periodic table error</h1><p>${String(error?.message||error)}</p></div></main>`;
    bindNav();
  }
}

async function crystalToolPage(){
  document.documentElement.dataset.lens="study";
  crystalCleanup?.();
  crystalCleanup=null;
  app.innerHTML=top("courses")+crystalToolHTML(crystalToolState);
  bindNav();

  const readState=()=>{
    const base={
      ...crystalToolState,
      type:app.querySelector("#crystal-type")?.value||"bcc",
      preset:app.querySelector("#crystal-preset")?.value||"",
      nx:Number(app.querySelector("#crystal-nx")?.value)||1,
      ny:Number(app.querySelector("#crystal-ny")?.value)||1,
      nz:Number(app.querySelector("#crystal-nz")?.value)||1,
      a:Number(app.querySelector("#crystal-a")?.value)||1,
      c:app.querySelector("#crystal-c")?.value||""
    };
    return readCrystalEditorState(app,base);
  };
  const rerender=()=>{crystalToolState=readState();crystalToolPage()};
  app.querySelector("#crystal-type")?.addEventListener("change",()=>{crystalToolState={...readState(),edits:[]};crystalToolPage()});
  app.querySelector("#crystal-preset")?.addEventListener("change",event=>{
    const value=event.target.value;
    if(value){
      const preset={Na:"sc",Fe:"bcc",Cu:"fcc",Al:"fcc",Ni:"fcc",Si:"diamond",C:"diamond",MgAl2O4:"spinel",Fe3O4:"spinel"}[value];
      crystalToolState={...readState(),preset:value,type:preset||crystalToolState.type,edits:[]};
      crystalToolPage();
    }else{
      crystalToolState={...readState(),preset:"",edits:[]};
      crystalToolPage();
    }
  });
  for(const id of ["#crystal-nx","#crystal-ny","#crystal-nz","#crystal-a","#crystal-c"]){
    app.querySelector(id)?.addEventListener("change",rerender);
  }
  app.querySelector("#crystal-tetra")?.addEventListener("click",()=>{
    crystalToolState={...readState(),showTetra:!crystalToolState.showTetra};
    crystalToolPage();
  });
  app.querySelector("#crystal-octa")?.addEventListener("click",()=>{
    crystalToolState={...readState(),showOcta:!crystalToolState.showOcta};
    crystalToolPage();
  });
  app.querySelector("#crystal-measure")?.addEventListener("click",()=>{
    crystalToolState={...readState(),measure:!crystalToolState.measure};
    crystalToolPage();
  });
  app.querySelector("#crystal-bonds")?.addEventListener("click",()=>{
    crystalToolState={...readState(),showBonds:!crystalToolState.showBonds};
    crystalToolPage();
  });
  for(const id of ["#crystal-visibility","#crystal-edit-mode","#crystal-plane-family"]){
    app.querySelector(id)?.addEventListener("change",rerender);
  }
  for(const id of ["#crystal-manual-atom","#crystal-x","#crystal-y","#crystal-z","#crystal-radius","#crystal-color","#crystal-h","#crystal-k","#crystal-l"]){
    app.querySelector(id)?.addEventListener("change",()=>{crystalToolState=readState()});
  }
  app.querySelector("#crystal-add-edit")?.addEventListener("click",()=>{
    const next=readState();
    const edit=editFromState(next);
    if(!edit)return;
    crystalToolState={...next,edits:[...(next.edits||[]),edit]};
    crystalToolPage();
  });
  app.querySelector("#crystal-undo-edit")?.addEventListener("click",()=>{
    const next=readState();
    crystalToolState={...next,edits:(next.edits||[]).slice(0,-1)};
    crystalToolPage();
  });
  app.querySelector("#crystal-clear-edits")?.addEventListener("click",()=>{
    crystalToolState={...readState(),edits:[]};
    crystalToolPage();
  });

  app.querySelector("#crystal-stage")?.addEventListener("crystal-site-edit",event=>{
    const next=readState();
    const edit=editFromState(next,Number(event.detail?.baseIndex));
    if(!edit)return;
    crystalToolState={...next,edits:[...(next.edits||[]),edit]};
    crystalToolPage();
  });

  try{
    const handle=await mountCrystalViewer(app.querySelector("#crystal-stage"),crystalToolState);
    crystalCleanup=handle.cleanup;
  }catch(error){
    const target=app.querySelector("#crystal-stage");
    if(target)target.textContent="3D render error: "+String(error?.message||error);
  }
}

function mobilePreviewPage(){
  document.documentElement.dataset.lens="study";
  const targets=[
    ["Portfolio","/portfolio"],
    ["Courses","/courses"],
    ["Engineering","/engineering"],
    ["Tools","/tools"]
  ];
  app.innerHTML=top("")+`<main class="mobile-preview-page">
    <section class="mobile-preview-copy">
      <div class="crumbs">Developer preview / Mobile</div>
      <h1>Mobile preview</h1>
      <p class="muted">This is the real v2 site rendered inside a 390 × 844 CSS-pixel viewport.</p>
      <div class="mobile-preview-tabs">${targets.map(([label,path],index)=>`<button data-preview-route="${path}" class="${index===0?"active":""}">${label}</button>`).join("")}</div>
    </section>
    <div class="device-frame">
      <div class="device-speaker"></div>
      <iframe id="mobile-preview-frame" title="Mobile site preview" src="./?mobile-preview=1#/portfolio"></iframe>
      <div class="device-home"></div>
    </div>
  </main>`;
  bindNav();
  const frame=app.querySelector("#mobile-preview-frame");
  app.querySelectorAll("[data-preview-route]").forEach(button=>button.onclick=()=>{
    app.querySelectorAll("[data-preview-route]").forEach(item=>item.classList.toggle("active",item===button));
    frame.src="./?mobile-preview=1#"+button.dataset.previewRoute;
  });
}

function themeStudioPage(mode="manual"){
  document.documentElement.dataset.lens="study";
  themeStudioState={...themeStudioState,mode:mode==="image"?"image":"manual"};
  app.innerHTML=top("")+themeStudioHTML(themeStudioState);
  bindNav();
  bindThemeStudio(app,themeStudioState,(next,rerender=true)=>{
    themeStudioState={...themeStudioState,...next};
    if(rerender)themeStudioPage(themeStudioState.mode);
  });
}

function settingsPage(){
  const settings=getSettings();
  const stats={
    semesters:semesters.length,
    courses:semesters.reduce((sum,semester)=>sum+(semester.courses?.length||0),0),
    resources:semesters.reduce((sum,semester)=>sum+(semester.courses||[]).reduce((courseSum,course)=>courseSum+(course.resources?.length||0),0),0),
    models:engineeringModels.length
  };
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("")+settingsPageHTML({settings,section:settingsSection,stats,account:getGoogleSessionSnapshot(),folkAccount:getFolkAccountSnapshot()});
  bindNav();

  app.querySelectorAll("[data-settings-section]").forEach(button=>button.addEventListener("click",()=>{
    settingsSection=button.dataset.settingsSection||"appearance";
    settingsPage();
  }));

  app.querySelectorAll("[data-setting]").forEach(button=>button.addEventListener("click",()=>{
    setSetting(button.dataset.setting,button.dataset.value);
    settingsPage();
  }));

  app.querySelector("[data-google-connect]")?.addEventListener("click",async event=>{
    event.currentTarget.disabled=true;
    try{await connectGoogleSession()}catch{}
    settingsPage();
  });
  app.querySelector("[data-google-disconnect]")?.addEventListener("click",()=>{
    disconnectGoogleSession();
    settingsPage();
  });
  const folkAuthForm=app.querySelector("[data-folk-auth-form]");
  const folkCredentials=()=>({
    email:folkAuthForm?.querySelector('[name="folk-email"]')?.value||"",
    password:folkAuthForm?.querySelector('[name="folk-password"]')?.value||"",
    remember:folkAuthForm?.querySelector('[name="folk-remember"]')?.checked===true
  });
  let folkLoginPending=false;
  const folkAction=async ()=>{
    if(!folkAuthForm||folkLoginPending)return;
    folkLoginPending=true;
    const buttons=folkAuthForm.querySelectorAll("button");
    const feedback=folkAuthForm.querySelector("[data-folk-auth-error]");
    buttons.forEach(button=>button.disabled=true);
    if(feedback)feedback.textContent="";
    try{
      await folkSignIn(folkCredentials());
      if(connectionsOpen())settingsPage();
    }catch(error){
      // Keep email for retry, remove the rejected password, and show errors
      // as text instead of injecting untrusted provider messages as markup.
      if(folkAuthForm.isConnected){
        const password=folkAuthForm.querySelector('[name="folk-password"]');
        if(password)password.value="";
        if(feedback)feedback.textContent=String(error?.message||"Sign-in failed.");
        buttons.forEach(button=>button.disabled=false);
      }
    }finally{folkLoginPending=false}
  };
  folkAuthForm?.addEventListener("submit",event=>{
    event.preventDefault();
    void folkAction();
  });
  app.querySelector("[data-folk-signout]")?.addEventListener("click",async()=>{
    await folkSignOut();
    if(connectionsOpen())settingsPage();
  });
  bindFolkAccountPanel(app,{rerender:()=>{if(connectionsOpen())settingsPage()}});
  async function appearanceCloud(action,button){
    const feedback=app.querySelector("[data-folk-backup-status]");
    if(!feedback)return;
    button.disabled=true;
    feedback.textContent="Checking private cloud backup…";
    try{
      const response=await fetch("./data/folkside-auth.json",{cache:"no-store"});
      if(!response.ok)throw Error("FolkNet cloud is not configured");
      const backup=createFolkAppearanceBackup({config:await response.json()});
      const existing=await backup.read();
      if(action==="restore"){
        if(!existing){
          feedback.textContent="No saved cloud appearance backup was found.";
          return;
        }
        if(!window.confirm("Replace this browser's Appearance settings with the cloud backup?"))
          {feedback.textContent="Restore cancelled.";return}
        for(const [key,value] of Object.entries(existing.settings))setSetting(key,value);
        settingsPage();
        const restored=app.querySelector("[data-folk-backup-status]");
        if(restored)restored.textContent="Appearance restored from private cloud.";
        return;
      }
      if(existing&&!window.confirm(
        "Replace the existing private cloud Appearance backup with this browser's current settings?"))
        {feedback.textContent="Backup cancelled.";return}
      const result=await backup.save(getSettings(),{
        expectedRevision:existing?.revision??null
      });
      feedback.textContent="Saved Appearance to private cloud (revision "+result.revision+").";
    }catch(error){feedback.textContent=String(error?.message||"Cloud backup failed")}
    finally{if(button.isConnected)button.disabled=false}
  }
  for(const [selector,action] of [
    ["[data-folk-backup]","backup"],["[data-folk-restore]","restore"]
  ]){
    app.querySelector(selector)?.addEventListener("click",event=>
      void appearanceCloud(action,event.currentTarget));
  }
  app.querySelector("[data-folk-probe]")?.addEventListener("click",async event=>{
    const button=event.currentTarget;
    const feedback=app.querySelector("[data-folk-probe-result]");
    button.disabled=true;
    if(feedback)feedback.textContent="Checking your Supabase account and private backend…";
    try{
      const result=await probeFolkCoreBackend();
      if(feedback)feedback.textContent="Verified: Supabase backend identity matches this account. Private bucket is configured; actual upload/download is not yet tested. "+
        (result.autodeskConnected?"Autodesk connected.":"Autodesk authorization is not connected yet.");
    }catch(error){
      if(feedback)feedback.textContent=String(error?.message||"Backend verification failed");
    }finally{if(button.isConnected)button.disabled=false}
  });

  app.querySelector("[data-folk-identities]")?.addEventListener("click",async event=>{
    const button=event.currentTarget;
    const feedback=app.querySelector("[data-folk-identities-result]");
    button.disabled=true;
    if(feedback)feedback.textContent="Checking linked providers in FolkNet…";
    try{
      const linked=await getFolkLinkedProviders();
      if(feedback)feedback.textContent=!linked.available?
        "Provider details are not available from this account session.":
        linked.googleLinked?
        "Google is linked as a FolkNet sign-in method. Google Drive storage is a separate permission.":
        "No Google sign-in identity is currently linked to this FolkNet account. Google Drive sign-in does not automatically link it.";
    }catch(error){
      if(feedback)feedback.textContent=String(error?.message||"Could not verify account providers.");
    }finally{if(button.isConnected)button.disabled=false}
  });

  app.querySelectorAll("[data-spacemouse-setting]").forEach(input=>{
    const update=()=>{
      const key=input.dataset.spacemouseSetting;
      const value=input.type==="checkbox"?input.checked:input.type==="range"?
        Number(input.value):input.value;
      writeSpaceMouseSettings({[key]:value});
      const output=app.querySelector('[data-spacemouse-output="'+key+'"]');
      if(output)output.textContent=String(value);
      const feedback=app.querySelector("[data-spacemouse-feedback]");
      if(feedback)feedback.textContent="SpaceMouse preferences saved locally. Connected 3D views use these values immediately.";
    };
    input.addEventListener(input.type==="range"?"input":"change",update);
  });
  app.querySelector("[data-spacemouse-reset]")?.addEventListener("click",()=>{
    resetSpaceMouseSettings();
    settingsPage();
  });

  const analyticsButtons=[...app.querySelectorAll("[data-analytics-choice]")];
  if(analyticsButtons.length){
    const label=()=>{
      const choice=analyticsConsentChoice();
      for(const button of analyticsButtons){
        button.disabled=!analyticsConfigured();
        button.setAttribute("aria-pressed",String(button.dataset.analyticsChoice===choice));
      }
      const state=app.querySelector("[data-analytics-status]");
      if(state)state.textContent=!analyticsConfigured()?"Not configured":
        choice==="granted"?"Full GA4 measurement (analytics cookies permitted)":
        choice==="limited"?"Limited Google measurement (analytics cookies denied)":
        choice==="denied"?"No statistics (manual page views off)":
        "No analytics connection until you choose";
    };
    label();
    for(const button of analyticsButtons){
      button.addEventListener("click",()=>{
        setAnalyticsConsent(button.dataset.analyticsChoice);
        label();
      });
    }
  }
  app.querySelector("#settings-export-study-progress")?.addEventListener("click",()=>{
    const feedback=app.querySelector("#settings-feedback");
    try{
      const backup=createStudyProgressBackup();
      if(!backup.records.length){
        if(feedback)feedback.textContent="No local study progress to export.";
        return;
      }
      const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"});
      const href=URL.createObjectURL(blob);
      const link=document.createElement("a");
      link.href=href;
      link.download="folk-v2-study-progress.json";
      link.click();
      setTimeout(()=>URL.revokeObjectURL(href),1000);
      if(feedback)feedback.textContent="Downloaded "+backup.records.length+
        " progress records. Keep the unencrypted file private.";
    }catch(error){
      if(feedback)feedback.textContent="Backup failed: "+String(error?.message||error);
    }
  });
  app.querySelector("#settings-choose-study-import")?.addEventListener("click",()=>{
    app.querySelector("#settings-import-study-progress")?.click();
  });
  app.querySelector("#settings-import-study-progress")?.addEventListener("change",async event=>{
    const input=event.currentTarget;
    const feedback=app.querySelector("#settings-feedback");
    const file=input.files?.[0];
    if(!file)return;
    input.disabled=true;
    try{
      if(file.size>2_500_000)throw Error("Backup exceeds 2.5 MB file limit.");
      const backup=JSON.parse(await file.text());
      if(!window.confirm("Import this local quiz/video progress backup? Newer dated records will be merged. Other local data will not be removed."))return;
      const result=importStudyProgressBackup(backup);
      if(feedback)feedback.textContent="Restored "+result.imported+
        " records; preserved "+result.skipped+
        " local conflicts; "+result.unchanged+" unchanged. Refresh an open quiz/video viewer to see restored progress.";
    }catch(error){
      if(feedback)feedback.textContent="Import failed: "+String(error?.message||error);
    }finally{
      input.value="";
      if(input.isConnected)input.disabled=false;
    }
  });
  app.querySelector("#settings-clear-study-progress")?.addEventListener("click",event=>{
    const feedback=app.querySelector("#settings-feedback");
    // Local quiz and video progress cannot be recovered after this operation
    // unless the visitor has exported a backup. Never clear on an accidental tap.
    if(!window.confirm(
      "Delete all quiz attempts, question selections and video resume progress saved in this browser? This cannot be undone. Export a study progress backup first if you want to keep it."
    )){
      if(feedback)feedback.textContent="Clear cancelled. Your study progress was not deleted.";
      return;
    }
    const removed=clearLocalStudyProgress();
    if(feedback)feedback.textContent=removed?`Cleared ${removed} local progress record${removed===1?"":"s"}.`:"No local study progress was stored.";
    const button=event.currentTarget; // null inside the timer below
    button.textContent="Cleared";
    setTimeout(()=>{if(button.isConnected)button.textContent="Clear progress"},1200);
  });
}

function depthFor(component,list){
  const byId=new Map(list.map(c=>[c.id,c]));
  let depth=0,current=component;
  while(current?.parentId&&depth<20){depth++;current=byId.get(current.parentId)}
  return depth;
}
function engineeringRoleIcon(component){
  const role=componentSemantic(component).role;
  if(role==="assembly")return "▾";
  if(role==="hull")return "◇";
  if(role==="thruster")return "◎";
  if(role==="structure")return "⌗";
  if(role==="tank")return "▣";
  return component.geometry?"○":"▾";
}

async function engineeringPage(){
  const renderId=++engineeringRenderId;
  engineeringCleanup?.();
  engineeringCleanup=null;
  document.documentElement.dataset.lens="workspace";
  const modes=["Model","Hydro","Structure","Resistance","Propulsion"];

  if(engineeringMode==="Structure"&&structureMode==="girder"){
    try{
      const documentModel=await getEngineeringDocument();
      if(renderId!==engineeringRenderId)return;
      const diagnostics=analyzeModelDiagnostics(documentModel);
      const bounds=diagnostics.bounds;
      if(!(bounds.size[0]>0)||diagnostics.geometryComponents===0)
        throw new Error("Hull girder preview requires geometry with positive longitudinal X length");
      const derived={
        ...girderForm,
        pressureDraft:girderForm.pressureDraft??hydroDraft,
        pressureDensity:girderForm.pressureDensity??(Number(model.hydro?.density)||1025),
        hullMassTonnes:hullMassText||girderForm.hullMassTonnes,
        pointText:hydroPointWeightsText||girderForm.pointText,
        areaText:hullAreaLoadsText||girderForm.areaText,
        // Structural mass bookkeeping needs the UNLOADED hull CG.
        // Reusing the already combined CG would count deck/point loads twice.
        cg:hydroPointBaseline?.cg||(
          hydroKg!==""?[
            Number(hydroLcg)||0,Number(hydroTcg)||0,Number(hydroKg)
          ]:girderForm.cg
        )
      };
      let girder=null;
      if(girderRunRequested){
        try{
          if(!girderForm.axisConfirmed)
            throw new Error("Confirm the imported model longitudinal axis is world X before running the beam calculation");
          let buoyancyTransfer=null;
          if(derived.loadingMode==="pressure-gravity"){
            const hydroCapability=analysisCapability(model,"hydro");
            if(!hydroCapability.enabled||model.hydro?.enabled===false)
              throw new Error("Hydrostatic pressure is not enabled for this model. Select independently qualified external hull geometry first.");
            const sections=Number(derived.pressureSections);
            if(!Number.isSafeInteger(sections)||sections<2||sections>24)
              throw new Error("Structure pressure transfer requires 2–24 stations");
            const pressure=await integrateHullPressureAsync(documentModel,{
              waterline:Number(derived.pressureDraft),
              densityKgM3:Number(derived.pressureDensity),
              sections,maxTriangles:160000
            });
            if(renderId!==engineeringRenderId)return;
            buoyancyTransfer=projectPressureToBeam(pressure,{
              xMin:bounds.min[0],xMax:bounds.max[0]
            });
          }
          const structuralMembers=parseStructuralMembers(derived.sectionText);
          const sectionModel=deriveLongitudinalSections(structuralMembers,{
            xMin:bounds.min[0],xMax:bounds.max[0],
            referenceE:Number(derived.eGpa)*1e9
          });
          if(sectionModel&&String(derived.stiffnessText).trim())
            throw new Error("Choose structural cross-section members OR the manual EI table, not both");
          if(derived.sectionMassMode==="derived"&&!sectionModel)
            throw new Error("Derived structural baseline mass requires entered plate/stiffener members");
          if(derived.sectionMassMode==="derived"&&String(derived.massProfileText).trim())
            throw new Error("Choose derived structural baseline mass OR manual baseline mass stations, not both");
          const sectionMass=derived.sectionMassMode==="derived"?sectionModel?.massStations:null;
          girder=solveHullGirder({
            buoyancyTransfer,
            supportModel:derived.loadingMode==="pressure-gravity"?derived.supportModel:"pinned-roller",
            xMin:bounds.min[0],xMax:bounds.max[0],
            hullMassTonnes:Number(derived.hullMassTonnes),hullCG:derived.cg,
            pointWeights:pointWeightsFromLines(derived.pointText),
            areaLoads:areaLoadsFromLines(derived.areaText),
            E:Number(derived.eGpa)*1e9,
            I:sectionModel?.sections[0].I??Number(derived.iM4),
            extremeFiberM:sectionModel?.sections[0].extremeFiberM??Number(derived.extremeFiberM),
            sectionModel,
            segments:Number(derived.segments),
            stiffnessStations:sectionModel?null:parseGirderStations(derived.stiffnessText,{kind:"stiffness"}),
            massStations:sectionMass??parseGirderStations(derived.massProfileText,{kind:"mass"})
          });
          girderComputeError="";
        }catch(error){
          girderComputeError=String(error?.message||error);
        }
      }
      const panel=hullGirderPanelHTML({caseInput:derived,result:girder,
        error:girderComputeError,modelName:documentModel.name,bounds});
      app.innerHTML=top("engineering")+`<main class="workspace">
        <div class="workspace-bar"><strong>${documentModel.name}</strong>
          ${engineeringModelSelectHTML()}${engineeringExportButtonHTML(Boolean(girder))}
          <div class="mode-tabs">${modes.map(mode=>
            `<button data-engineering-mode="${mode}" class="${engineeringMode===mode?"active":""}">${mode}</button>`
          ).join("")}</div>
        </div>
        <aside class="tree">
          <div class="tree-label">Global structure model</div>
          <div class="tree-row selected"><span>⌗</span>Euler–Bernoulli beam approximation</div>
          <div class="tree-label">Geometry</div>
          <div class="tree-row">World X: ${bounds.min[0].toFixed(2)}–${bounds.max[0].toFixed(2)} m</div>
          <div class="tree-row">World Z: ${bounds.min[2].toFixed(2)}–${bounds.max[2].toFixed(2)} m</div>
          <div class="tree-label">Support idealisation</div>
          <div class="tree-row">${girder?.buoyancyTransfer?(girder.supportModel==="floating-equilibrium"?"Numerical pin/roller, zero reaction required":"Explicit pin/roller fixture with reactions"):"Pinned/roller fixture · gravity only"}</div>
          <div class="tree-label">Approval</div>
          <div class="tree-row"><strong>Uncertified structural preview</strong></div>
        </aside>
        <section class="viewport"><div id="engineering-scene"></div>
          <div class="hud">Global beam stress colors · not shell FEM</div>
          ${girder?`<div class="hull-fem-3d-legend" id="girder-3d-legend">
            <strong>Signed longitudinal bending</strong>
            <div class="hull-fem-gradient"></div>
            <span>Blue −${(girder.maxStressPa/1e6).toFixed(2)} MPa ·
              red +${(girder.maxStressPa/1e6).toFixed(2)} MPa</span>
          </div>`:""}
        </section>
        <aside class="inspector">
          <label class="engineering-girder-axis"><input id="girder-axis-confirm"
            type="checkbox" ${girderForm.axisConfirmed?"checked":""}>
            World X is the ship's longitudinal direction, and mass coordinates are in metres.</label>
          ${panel.inspector}
        </aside>
        <section class="results"><div class="results-summary">${panel.summary}</div>
          ${panel.results}</section>
        <footer class="statusbar"><span>Global beam FEM · linear static</span>
          <span>Manual E, I and support assumptions</span>
          <span>${girder?.buoyancyTransfer?(girder.supportModel==="floating-equilibrium"?"Force-balanced floating beam reference":"Hydro pressure + mass · fixture supports"):"No hydro pressure; gravity-only fixture"}</span></footer>
      </main>`;
      bindNav();bindEngineeringModelSelector();
      mountWorkspaceResultsResize(app.querySelector(".workspace"));
      const report=girder?engineeringCaseReport({
        modelConfig:model,modelDocument:documentModel,mode:"Structure",
        method:{name:"global Euler–Bernoulli girder proxy",scope:girder.buoyancyTransfer?
          "exact wetted pressure strips with force and first-moment conserving Euler beam load projection":
          "simply supported gravity-only laboratory idealisation"},
        inputs:{...derived,bounds,axisConfirmed:girderForm.axisConfirmed},
        results:{girder},
        assumptions:["not structural shell FEM",girder.buoyancyTransfer?
          "pressure derived from validated external wetted hull and mapped to Euler beam":"no hydrostatic buoyancy applied",
          girder.supportModel==="floating-equilibrium"?"numerical supports remove rigid-body modes and must have zero reactions":
            "pin/roller external reactions are allowed and do not represent floating equilibrium",
          girder.sectionModel?"gross composite cross-sections entered by engineer":"manual EI profile or constant E/I",
          girder.baselineAudit?.isExplicit?"audited nonuniform baseline mass ledger":"uniform hull mass per beam length"]
      }):null;
      bindEngineeringCaseExport(report);
      if(girder){
        for(const [id,filename,makeCSV] of [
          ["girder-export-response","hull-girder-response.csv",girderResponseCSV],
          ["girder-export-loads","hull-girder-loads.csv",girderLoadsCSV],
          ["girder-export-reactions","hull-girder-reactions.csv",girderReactionsCSV],
          ["girder-export-sections","hull-girder-sections.csv",girderSectionsCSV]
        ]){
          app.querySelector("#"+id)?.addEventListener("click",()=>
            downloadTextFile(makeCSV(girder),filename));
        }
      }
      app.querySelectorAll("[data-engineering-mode]").forEach(button=>
        button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
      mountLoadSketch(app.querySelector("#girder-load-sketch"),{
        bounds,modelDocument:documentModel,areaInput:app.querySelector("#girder-areas"),
        pointInput:app.querySelector("#girder-points")
      });
      mountSectionSketch(app.querySelector("#girder-section-sketch"),{
        modelBounds:bounds,textInput:app.querySelector("#girder-section-members")
      });
      const readForm=()=>{
        girderForm={
          hullMassTonnes:app.querySelector("#girder-hull-mass").value,
          cg:["x","y","z"].map(axis=>Number(app.querySelector("#girder-cg-"+axis).value)),
          pointText:app.querySelector("#girder-points").value,
          areaText:app.querySelector("#girder-areas").value,
          stiffnessText:app.querySelector("#girder-stiffness-profile").value,
          massProfileText:app.querySelector("#girder-mass-profile").value,
          sectionText:app.querySelector("#girder-section-members").value,
          sectionMassMode:app.querySelector("#girder-section-mass-mode").value,
          eGpa:app.querySelector("#girder-e").value,
          iM4:app.querySelector("#girder-i").value,
          extremeFiberM:app.querySelector("#girder-c").value,
          loadingMode:app.querySelector("#girder-loading-mode").value,
          supportModel:app.querySelector("#girder-support-model").value,
          pressureDraft:app.querySelector("#girder-pressure-draft").value,
          pressureDensity:app.querySelector("#girder-pressure-density").value,
          pressureSections:app.querySelector("#girder-pressure-sections").value,
          neutralZ:Number(app.querySelector("#girder-neutral-z").value),
          segments:Number(app.querySelector("#girder-segments").value),
          axisConfirmed:app.querySelector("#girder-axis-confirm").checked
        };
      };
      app.querySelector("#girder-run")?.addEventListener("click",()=>{
        readForm();girderRunRequested=true;
        hullMassText=girderForm.hullMassTonnes;
        hydroPointWeightsText=girderForm.pointText;
        hullAreaLoadsText=girderForm.areaText;
        [hydroLcg,hydroTcg,hydroKg]=girderForm.cg.map(String);
        hydroPointWeightSummary=null;hydroPointBaseline=null;
        engineeringPage();
      });
      app.querySelector("#girder-frame-example")?.addEventListener("click",()=>{
        structureMode="frame";engineeringPage();
      });
      let sceneHandle=null;
      mountModelScene(app.querySelector("#engineering-scene"),documentModel,{showSidebar:false})
        .then(handle=>{
          if(renderId!==engineeringRenderId){handle.cleanup();return}
          sceneHandle=handle;
          if(girder){
            const legend=handle.actions.setHullGirderContour({
              girder,neutralZ:Number(derived.neutralZ),visible:true
            });
            const note=app.querySelector("#girder-3d-legend span");
            if(note)note.textContent=
              "−"+(legend.maxMPa).toFixed(2)+" MPa to +"+(legend.maxMPa).toFixed(2)+" MPa"+
              " · global beam projection";
          }
          app.querySelector("#girder-color-mode")?.addEventListener("change",event=>{
            const visible=event.target.value==="stress"&&Boolean(girder);
            const field=handle.actions.setHullGirderContour({
              girder,neutralZ:Number(derived.neutralZ),visible
            });
            const label=app.querySelector("#girder-3d-legend");
            if(label)label.hidden=!visible;
          });
          engineeringCleanup=()=>handle.cleanup();
        }).catch(error=>{
          const viewport=app.querySelector("#engineering-scene");
          if(viewport)viewport.textContent="3D rendering unavailable: "+String(error?.message||error);
        });
    }catch(error){
      if(renderId!==engineeringRenderId)return;
      app.innerHTML=top("engineering")+`<main class="study">
        <section class="study-main"><h1>Global hull-girder preview unavailable</h1>
          <p>${String(error?.message||error).replace(/[&<>]/g,"")}</p></section>
        </main>`;
      bindNav();
    }
    return;
  }

  if(engineeringMode==="Structure"){
    try{
      const capability=analysisCapability(model,"structure");
      if(!capability.enabled){
        const documentModel=await getEngineeringDocument();
        if(renderId!==engineeringRenderId)return;
        app.innerHTML=top("engineering")+blockedEngineeringWorkspaceHTML(documentModel,"Structure",capability);
        bindBlockedEngineeringWorkspace(documentModel,renderId,"Structure",capability);
        return;
      }

      const fixture=await loadStructureFixture();
      if(renderId!==engineeringRenderId)return;
      const structure=structurePanelHTML(fixture,{loadFy:structureLoadKn*1000,loadPosition:structureLoadPosition});
      const caseModel=structure.model;
      app.innerHTML=top("engineering")+`<main class="workspace">
        <div class="workspace-bar"><strong>${caseModel.name}</strong>${engineeringModelSelectHTML()}${engineeringExportButtonHTML()}<div class="mode-tabs">
          ${modes.map(mode=>`<button data-engineering-mode="${mode}" class="${engineeringMode===mode?"active":""}">${mode}</button>`).join("")}
        </div></div>
        <aside class="tree">
          <div class="tree-label">Frame nodes</div>
          ${caseModel.nodes.map(node=>`<div class="tree-row"><span>○</span>${node.id} <span class="muted">(${node.x}, ${node.y})</span></div>`).join("")}
          <div class="tree-label">Elements</div>
          ${caseModel.elements.map(element=>`<div class="tree-row"><span>─</span>${element.id} <span class="muted">${element.n1}→${element.n2}</span></div>`).join("")}
          <div class="tree-label">Capability</div>
          <div class="tree-row selected"><span>✓</span><span class="tree-row-copy">Structure<small>${capabilityLabel(capability)}</small></span></div>
        </aside>
        <section class="viewport">${structure.viewport}<div class="hud">2D frame FEM · Euler–Bernoulli</div></section>
        <aside class="inspector">${structure.inspector}</aside>
        <section class="results"><div class="results-summary">${structure.summary}</div>${structure.results}</section>
        <footer class="statusbar"><span>Units SI</span><span>2D frame</span><span>${capabilityLabel(capability)}</span><span class="top-spacer"></span><span>Linear static</span></footer>
      </main><div class="preview-badge">Structure · tested frame FEM</div>`;
      bindNav();
      bindEngineeringModelSelector();
      const frameStage=app.querySelector("#structure-3d-stage");
      let frameView=null;
      if(frameStage){
        const to2d=app.querySelector("#structure-show-2d");
        const to3d=app.querySelector("#structure-show-3d");
        const onView=show3d=>{
          const modelCanvas=app.querySelector("#structure-3d-stage");
          const diagram=app.querySelector("#structure-2d-stage");
          if(modelCanvas)modelCanvas.hidden=!show3d;
          if(diagram)diagram.hidden=show3d;
          to3d?.setAttribute("aria-pressed",String(show3d));
          to2d?.setAttribute("aria-pressed",String(!show3d));
        };
        to2d?.addEventListener("click",()=>onView(false));
        to3d?.addEventListener("click",()=>onView(true));
        app.querySelector("#structure-view-reset")?.addEventListener("click",()=>frameView?.reset());
        try{
          frameView=await mountFrame3D(frameStage,caseModel,structure.result);
          if(renderId!==engineeringRenderId){frameView?.cleanup?.();return}
          engineeringCleanup=()=>frameView?.cleanup?.();
        }catch(error){
          if(renderId!==engineeringRenderId)return;
          frameStage.textContent="3D beam unavailable: "+String(error.message||error)+". Use the 2D diagram.";
          onView(false);
        }
      }
      bindEngineeringCaseExport(engineeringCaseReport({
        modelConfig:model,
        mode:"Structure",
        capability,
        method:{name:"2D Euler-Bernoulli frame FEM",caseModel:caseModel.name,scope:"linear static"},
        inputs:{loadFy:structureLoadKn*1000,pointLoadPosition:structureLoadPosition,
          pointLoads:caseModel.pointLoads,nodes:caseModel.nodes,elements:caseModel.elements,supports:caseModel.supports},
        results:structure.result,
        assumptions:["2D frame idealisation","linear elastic response","small displacements"]
      }));
      app.querySelector(".inspector")?.insertAdjacentHTML("afterbegin",
        '<button type="button" class="btn" id="structure-show-girder">Use hull-girder FEM</button>');
      app.querySelector("#structure-show-girder")?.addEventListener("click",()=>{
        structureMode="girder";girderRunRequested=false;engineeringPage();
      });
      app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
      for(const id of ["#structure-load","#structure-load-position"]){
        app.querySelector(id)?.addEventListener("change",()=>{
          structureLoadKn=Number(app.querySelector("#structure-load")?.value)||0;
          structureLoadPosition=Number(app.querySelector("#structure-load-position")?.value);
          engineeringPage();
        });
      }
    }catch(error){
      if(renderId!==engineeringRenderId)return;
      app.innerHTML=top("engineering")+`<main class="study"><section class="study-main"><div class="course-header"><h1>Structure error</h1><p>${String(error?.message||error)}</p></div></section></main>`;
      bindNav();
    }
    return;
  }

  if(engineeringMode==="Resistance"){
    try{
      const capability=analysisCapability(model,"resistance");
      if(!capability.enabled){
        const documentModel=await getEngineeringDocument();
        if(renderId!==engineeringRenderId)return;
        app.innerHTML=top("engineering")+blockedEngineeringWorkspaceHTML(documentModel,"Resistance",capability);
        bindBlockedEngineeringWorkspace(documentModel,renderId,"Resistance",capability);
        return;
      }

      const fixture=await loadResistanceFixture();
      if(renderId!==engineeringRenderId)return;
      const resistance=resistancePanelHTML(fixture,{speedKnots:resistanceSpeedKn});
      app.innerHTML=top("engineering")+`<main class="workspace">
        <div class="workspace-bar"><strong>${fixture.name}</strong>${engineeringModelSelectHTML()}${engineeringExportButtonHTML()}<div class="mode-tabs">
          ${modes.map(mode=>`<button data-engineering-mode="${mode}" class="${engineeringMode===mode?"active":""}">${mode}</button>`).join("")}
        </div></div>
        <aside class="tree">
          <div class="tree-label">Method</div>
          <div class="tree-row selected"><span>≈</span>ITTC-1957 friction line</div>
          <div class="tree-label">Inputs</div>
          <div class="tree-row"><span>L</span>Length <span class="muted">${fixture.length} m</span></div>
          <div class="tree-row"><span>S</span>Wetted surface <span class="muted">${fixture.wettedSurface} m²</span></div>
          <div class="tree-label">Capability</div>
          <div class="tree-row selected"><span>✓</span><span class="tree-row-copy">Resistance<small>${capabilityLabel(capability)}</small></span></div>
        </aside>
        <section class="viewport">${resistance.viewport}<div class="hud">Resistance · friction baseline</div></section>
        <aside class="inspector">${resistance.inspector}</aside>
        <section class="results"><div class="results-summary">${resistance.summary}</div>${resistance.results}</section>
        <footer class="statusbar"><span>Units SI</span><span>ITTC-1957</span><span>${capabilityLabel(capability)}</span><span class="top-spacer"></span><span>Not total resistance</span></footer>
      </main><div class="preview-badge">Resistance · ITTC friction baseline</div>`;
      bindNav();
      bindEngineeringModelSelector();
      bindEngineeringCaseExport(engineeringCaseReport({
        modelConfig:model,
        mode:"Resistance",
        capability,
        method:{name:"ITTC-1957 friction line",scope:"frictional resistance only"},
        inputs:{
          speedKnots:resistance.speedKnots,
          length:fixture.length,
          wettedSurface:fixture.wettedSurface,
          density:fixture.density,
          kinematicViscosity:fixture.kinematicViscosity
        },
        results:resistance.result,
        assumptions:["smooth flat-plate friction correlation","no form, wave, appendage or air resistance"]
      }));
      app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
      app.querySelector("#resistance-speed")?.addEventListener("change",event=>{
        resistanceSpeedKn=Number(event.target.value)||0;
        engineeringPage();
      });
    }catch(error){
      if(renderId!==engineeringRenderId)return;
      app.innerHTML=top("engineering")+`<main class="study"><section class="study-main"><div class="course-header"><h1>Resistance error</h1><p>${String(error?.message||error)}</p></div></section></main>`;
      bindNav();
    }
    return;
  }

  if(engineeringMode==="Propulsion"){
    try{
      const [fixture,documentModel]=await Promise.all([
        loadPropulsionFixture(),
        getEngineeringDocument()
      ]);
      if(renderId!==engineeringRenderId)return;

      const capability=analysisCapability(model,"propulsion");
      const thrusters=documentModel?semanticComponents(documentModel,{role:"thruster"}).map(node=>node.component):[];
      const sourceThruster=thrusters.find(component=>component.id===selectedComponentId)||thrusters[0]||null;
      const sourceSemantic=sourceThruster?componentSemantic(sourceThruster):null;
      const sourceCase=sourceSemantic?.thruster||{};
      const hasForceModel=capability.enabled&&(!sourceThruster||(
        sourceCase.forceModel!=="unset"
        &&sourceCase.thrust!==null&&sourceCase.thrust!==undefined&&sourceCase.thrust!==""
        &&Number.isFinite(Number(sourceCase.thrust))
        &&Number(sourceCase.diameter)>0
      ));

      if(!capability.enabled||sourceThruster&&!hasForceModel){
        const ratedPower=Number(sourceCase.ratedPowerKw);
        app.innerHTML=top("engineering")+`<main class="workspace">
          <div class="workspace-bar"><strong>${documentModel.name}</strong>${engineeringModelSelectHTML()}${engineeringExportButtonHTML()}<div class="mode-tabs">
            ${modes.map(mode=>`<button data-engineering-mode="${mode}" class="${engineeringMode===mode?"active":""}">${mode}</button>`).join("")}
          </div></div>
          <aside class="tree">
            <div class="tree-label">Sourced thruster components</div>
            ${thrusters.map(component=>{const semantic=componentSemantic(component);return `<div class="tree-row ${component.id===sourceThruster.id?"selected":""}" data-propulsion-component="${component.id}"><span>◎</span><span class="tree-row-copy">${component.name}<small>${semantic.subtype||semantic.role}</small></span></div>`}).join("")}
          </aside>
          <section class="viewport"><div id="engineering-scene" class="engineering-scene"></div><div class="hud">Propulsion · sourced geometry</div></section>
          <aside class="inspector">
            <h3>${sourceThruster?.name||"Propulsion capability"}</h3>
            <div class="readout"><span>Type</span><strong>${sourceSemantic?.subtype||"thruster"}</strong></div>
            <div class="readout"><span>Rated power</span><strong>${Number.isFinite(ratedPower)?ratedPower+" kW":"—"}</strong></div>
            <div class="readout"><span>Source node</span><strong>${sourceThruster.sourceObjectId||"—"}</strong></div>
            <div class="readout"><span>Capability</span><strong class="status-warn">${capabilityLabel(capability)}</strong></div>
            <div class="readout"><span>Force model</span><strong class="status-warn">${hasForceModel?"Configured":"Not configured"}</strong></div>
            <p class="muted hydro-note">${capability.reason||"Geometry and component identity are sourced. Thrust, actuator diameter and local thrust axis are intentionally not inferred from rated power or appearance."}</p>
            ${capability.requirements?.length?`<div class="engineering-requirements"><strong>Required before analysis</strong><ul>${capability.requirements.map(item=>`<li>${item}</li>`).join("")}</ul></div>`:""}
          </aside>
          <section class="results"><div class="results-summary"><strong>Propulsion analysis blocked</strong><div class="readout"><span>Reason</span><strong>Missing force model</strong></div></div>
            <div class="engineering-empty-analysis"><strong>No fabricated thrust result</strong><p>Add sourced or explicitly assumed thrust/diameter/axis metadata before actuator-disk and rigid-body force/moment analysis is enabled.</p></div>
          </section>
          <footer class="statusbar"><span>Units SI</span><span>${capabilityLabel(capability)}</span><span>No thrust assumption</span><span class="top-spacer"></span><span>ModelDocument</span></footer>
        </main><div class="preview-badge">Propulsion · sourced identity only</div>`;

        bindNav();
        bindEngineeringModelSelector();
        bindEngineeringCaseExport(engineeringCaseReport({
          modelConfig:model,
          modelDocument:documentModel,
          mode:"Propulsion",
          capability,
          method:{name:"capability gate",scope:"no thrust calculation executed"},
          inputs:{
            componentId:sourceThruster?.id||null,
            ratedPowerKw:Number.isFinite(ratedPower)?ratedPower:null
          },
          results:{status:"blocked",forceModelConfigured:hasForceModel},
          warnings:[capability.reason||"Thruster force model is not configured."]
        }));
        app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
        app.querySelectorAll("[data-propulsion-component]").forEach(row=>row.onclick=()=>{
          selectedComponentId=row.dataset.propulsionComponent;
          propulsionInitialized=false;
          engineeringPage();
        });
        mountModelScene(app.querySelector("#engineering-scene"),documentModel,{
          showSidebar:false,selectedComponentId:sourceThruster.id,
          onSelect:component=>{
            if(componentSemantic(component||{}).role==="thruster"){
              selectedComponentId=component.id;
              propulsionInitialized=false;
              engineeringPage();
            }
          }
        }).then(handle=>{
          if(renderId!==engineeringRenderId){handle.cleanup();return}
          engineeringCleanup=handle.cleanup;
        }).catch(error=>{
          const target=app.querySelector("#engineering-scene");
          if(target)target.innerHTML=`<pre class="code-view">3D render error: ${String(error?.message||error)}</pre>`;
        });
        return;
      }

      if(!propulsionInitialized){
        propulsionThrustKn=Number(sourceCase.thrust??fixture.thrust)/1000;
        propulsionInflow=Number(sourceCase.inflowSpeed??fixture.inflowSpeed);
        propulsionDiameter=Number(sourceCase.diameter??fixture.diameter);
        propulsionInitialized=true;
      }

      const systemThrusters=documentModel?thrustersFromModelDocument(documentModel):[];
      const selectedSystemThrusters=systemThrusters.map(item=>item.id===sourceThruster?.id?{
        ...item,
        thrust:propulsionThrustKn*1000,
        inflowSpeed:propulsionInflow,
        diameter:propulsionDiameter
      }:item);
      const system=selectedSystemThrusters.length
        ?analyzeThrusterSystem(selectedSystemThrusters,{reference:[0,0,0]})
        :null;

      const propulsion=propulsionPanelHTML(
        {
          ...fixture,
          name:sourceThruster?`${sourceThruster.name} · actuator-disk estimate`:fixture.name,
          diameter:Number(sourceCase.diameter??fixture.diameter),
          thrust:Number(sourceCase.thrust??fixture.thrust),
          inflowSpeed:Number(sourceCase.inflowSpeed??fixture.inflowSpeed)
        },
        {
          thrustKn:propulsionThrustKn,
          inflowSpeed:propulsionInflow,
          diameter:propulsionDiameter,
          system
        }
      );

      app.innerHTML=top("engineering")+`<main class="workspace">
        <div class="workspace-bar"><strong>${sourceThruster?.name||fixture.name}</strong>${engineeringModelSelectHTML()}${engineeringExportButtonHTML()}<div class="mode-tabs">
          ${modes.map(mode=>`<button data-engineering-mode="${mode}" class="${engineeringMode===mode?"active":""}">${mode}</button>`).join("")}
        </div></div>
        <aside class="tree">
          <div class="tree-label">Thruster components</div>
          ${thrusters.length?thrusters.map(component=>{const semantic=componentSemantic(component);return `<div class="tree-row ${component.id===sourceThruster?.id?"selected":""}" data-propulsion-component="${component.id}"><span>◎</span><span class="tree-row-copy">${component.name}<small>${semantic.subtype||semantic.role}</small></span></div>`}).join(""):'<div class="tree-row"><span>○</span>No tagged thruster</div>'}
          <div class="tree-label">Method</div>
          <div class="tree-row selected"><span>≈</span>Ideal actuator disk</div>
          <div class="tree-row"><span>Σ</span>Rigid-body force/moment <span class="muted">${system?.thrusters.length||0} thruster(s)</span></div>
          <div class="tree-label">Source metadata</div>
          <div class="tree-row"><span>D</span>Diameter <span class="muted">${sourceCase.diameter??"fixture"} m</span></div>
          <div class="tree-row"><span>→</span>Axis <span class="muted">${Array.isArray(sourceCase.axis)?sourceCase.axis.join(", "):"not set"}</span></div>
          <div class="tree-row"><span>↝</span>OpenFOAM body force <span class="muted">later</span></div>
        </aside>
        <section class="viewport">${propulsion.viewport}<div class="hud">Propulsion · ${sourceThruster?.name||"fixture"}</div></section>
        <aside class="inspector">${propulsion.inspector}</aside>
        <section class="results"><div class="results-summary">${propulsion.summary}</div>${propulsion.results}</section>
        <footer class="statusbar"><span>Units SI</span><span>Momentum theory</span><span>Source ${sourceThruster?"ModelDocument":"fixture"}</span><span class="top-spacer"></span><span>Ideal estimate</span></footer>
      </main><div class="preview-badge">Propulsion · component-linked actuator disk</div>`;

      bindNav();
      bindEngineeringModelSelector();
      bindEngineeringCaseExport(engineeringCaseReport({
        modelConfig:model,
        modelDocument:documentModel,
        mode:"Propulsion",
        capability,
        method:{
          name:"ideal actuator disk + rigid-body force/moment balance",
          scope:"momentum-theory estimate"
        },
        inputs:{
          componentId:sourceThruster?.id||null,
          thrustN:propulsionThrustKn*1000,
          inflowSpeed:propulsionInflow,
          diameter:propulsionDiameter,
          density:Number(fixture.density)||1025
        },
        results:{actuatorDisk:propulsion.result,system},
        assumptions:[
          "ideal actuator disk",
          "uniform inflow",
          "no cavitation, swirl, blade geometry or hull interaction"
        ]
      }));
      app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
      app.querySelectorAll("[data-propulsion-component]").forEach(row=>row.onclick=()=>{
        selectedComponentId=row.dataset.propulsionComponent;
        propulsionInitialized=false;
        engineeringPage();
      });
      const rerun=()=>{
        propulsionThrustKn=Number(app.querySelector("#propulsion-thrust")?.value)||0;
        propulsionInflow=Number(app.querySelector("#propulsion-inflow")?.value)||0;
        propulsionDiameter=Number(app.querySelector("#propulsion-diameter")?.value)||Number(sourceCase.diameter??fixture.diameter);
        engineeringPage();
      };
      app.querySelector("#propulsion-thrust")?.addEventListener("change",rerun);
      app.querySelector("#propulsion-inflow")?.addEventListener("change",rerun);
      app.querySelector("#propulsion-diameter")?.addEventListener("change",rerun);
    }catch(error){
      if(renderId!==engineeringRenderId)return;
      app.innerHTML=top("engineering")+`<main class="study"><section class="study-main"><div class="course-header"><h1>Propulsion error</h1><p>${String(error?.message||error)}</p></div></section></main>`;
      bindNav();
    }
    return;
  }

  if(!engineeringDocument){
    const fallback=configuredComponents||[];
    app.innerHTML=top("engineering")+`<main class="workspace">
      <div class="workspace-bar"><strong>${model.name}</strong>${engineeringModelSelectHTML()}<div class="mode-tabs">
        ${modes.map(mode=>`<button data-engineering-mode="${mode}" class="${engineeringMode===mode?"active":""}">${mode}</button>`).join("")}
      </div></div>
      <aside class="tree"><div class="tree-label">Components</div>
        ${fallback.map(c=>`<div class="tree-row" style="padding-left:${8+depthFor(c,fallback)*16}px">${c.type==="assembly"?"▾":"○"} ${c.name}</div>`).join("")}
      </aside>
      <section class="viewport"><div class="engineering-loading"><strong>Loading ${model.format}</strong><span>${model.sourcePath}</span></div></section>
      <aside class="inspector"><h3>Model</h3><p class="muted">Parsing component hierarchy and geometry…</p></aside>
      <section class="results"><div class="results-summary"><strong>Preparing workspace</strong></div><div class="chart"></div></section>
      <footer class="statusbar"><span>Units SI</span><span class="top-spacer"></span><span>Loading model…</span></footer>
    </main>`;
    bindNav();
    bindEngineeringModelSelector();
    app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
    getEngineeringDocument()
      .then(()=>{if(renderId===engineeringRenderId)engineeringPage()})
      .catch(error=>{
        if(renderId!==engineeringRenderId)return;
        const viewport=app.querySelector(".viewport");
        if(viewport)viewport.innerHTML=`<pre class="code-view">Model load error: ${String(error?.message||error)}</pre>`;
      });
    return;
  }

  const documentModel=engineeringDocument;
  const uiComponents=documentModel.components;
  const diagnostics=analyzeModelDiagnostics(documentModel);
  const semanticInfo=semanticSummary(documentModel);
  const selected=uiComponents.find(c=>c.id===selectedComponentId)||uiComponents.find(c=>c.geometry)||uiComponents[0];
  const selectedSemantic=selected?componentSemantic(selected):null;
  const selectedDiagnostics=diagnostics.components.find(item=>item.componentId===selected?.id)||null;
  if(selected&&!selectedComponentId)selectedComponentId=selected.id;

  let hydro=null;
  let engineeringReport=null;
  if(engineeringMode==="Hydro"){
    const config=model.hydro||{};
    const capability=analysisCapability(model,"hydro");
    if(!capability.enabled||config.enabled===false){
      const reason=capability.reason||config.reason||"Hydro analysis is not enabled for this model.";
      const requirements=capability.requirements?.length
        ?`<div class="engineering-requirements"><strong>Required before analysis</strong><ul>${capability.requirements.map(item=>`<li>${item}</li>`).join("")}</ul></div>`
        :"";
      engineeringReport=engineeringCaseReport({
        modelConfig:model,
        modelDocument:documentModel,
        mode:"Hydro",
        capability,
        method:{name:"capability gate",scope:"no hydrostatic solve executed"},
        inputs:{draft:Number(config.defaultDraft)||0,density:Number(config.density)||1025},
        results:{status:"blocked"},
        warnings:[reason]
      });
      hydro={
        inspector:`<h3>Hydro validation required</h3>
          <div class="geometry-warning"><strong>${capabilityLabel(capability)}</strong><span>${reason}</span></div>
          <div class="readout"><span>Model</span><strong>${documentModel.name}</strong></div>
          <div class="readout"><span>Geometry</span><strong>Sourced visual assembly</strong></div>
          <p class="muted hydro-note">The 3D model remains available for inspection. Hydrostatic results stay disabled until the capability requirements are met.</p>
          ${requirements}`,
        summary:`<strong>Hydro not yet validated</strong><div class="readout"><span>Status</span><strong class="status-warn">${capabilityLabel(capability)}</strong></div>`,
        results:`<div class="engineering-empty-analysis"><strong>No hydrostatic result shown</strong><p>${reason}</p></div>`,
        draft:Number(config.defaultDraft)||0,
        density:Number(config.density)||1025,
        waterlinePercent:0
      };
    }else{
    const minWaterline=Number(config.minDraft??0);
    const maxWaterline=Number(config.maxDraft??10);
    hydroDraft=Math.min(maxWaterline,Math.max(minWaterline,Number.isFinite(hydroDraft)?hydroDraft:minWaterline));
    const samples=Math.max(3,Number(config.curveSamples??9));
    const density=Number(config.density)||1025;
    let hydroValidation=null;
    try{
      hydroValidation=await validateHydroAsync(documentModel);
      if(renderId!==engineeringRenderId)return;
      if(!hydroValidation.passed)throw new Error("Selected hull surface failed geometry preflight");
      const analysisPromise=analyzeHydroAsync(documentModel,hydroDraft);
      const curvePromise=hydroCurveCache.model===documentModel&&hydroCurveCache.data
        ? Promise.resolve(hydroCurveCache.data)
        : hydroCurveAsync(documentModel,{minWaterline,maxWaterline,samples});
      let solvePromise=Promise.resolve(null);
      let gzPromise=Promise.resolve({value:null,error:null});
      let attitudePromise=Promise.resolve({value:null,error:null});

      const target=Number(hydroTargetTonnes);
      const targetVolume=Number.isFinite(target)&&target>0?target*1000/density:null;
      const hasKg=hydroKg!==""&&Number.isFinite(Number(hydroKg));
      const centerOfGravity=[
        Number.isFinite(Number(hydroLcg))?Number(hydroLcg):0,
        Number.isFinite(Number(hydroTcg))?Number(hydroTcg):0,
        hasKg?Number(hydroKg):0
      ];

      if(hydroGzRequested&&hasKg){
        gzPromise=(async()=>{
          try{
            const upright=targetVolume??(await analysisPromise).volume;
            const value=await gzCurveAsync(documentModel,{
              targetVolume:upright,
              kg:Number(hydroKg),
              density,
              minHeel:-30,
              maxHeel:30,
              step:5,
              tolerance:1e-9,
              maxIterations:80
            });
            return {value,error:null};
          }catch(error){
            return {value:null,error:String(error?.message||error)};
          }
        })();
      }

      if(hydroAttitudeAction&&hasKg){
        attitudePromise=(async()=>{
          try{
            const referenceVolume=targetVolume??(await analysisPromise).volume;
            const common={
              targetVolume:referenceVolume,
              centerOfGravity,
              density,
              tolerance:1e-8,
              maxIterations:80
            };
            let value;
            if(hydroAttitudeAction==="heelEq"){
              value=await solveAttitudeEquilibriumAsync(documentModel,{
                ...common,axis:"heel",minAngle:-30,maxAngle:30,
                trimDeg:Number(hydroTrim)||0,
                angleTolerance:1e-5,leverTolerance:1e-7
              });
            }else if(hydroAttitudeAction==="trimEq"){
              value=await solveAttitudeEquilibriumAsync(documentModel,{
                ...common,axis:"trim",minAngle:-15,maxAngle:15,
                heelDeg:Number(hydroHeel)||0,
                angleTolerance:1e-5,leverTolerance:1e-7
              });
            }else{
              value=await attitudeHydroAsync(documentModel,{
                ...common,
                heelDeg:Number(hydroHeel)||0,
                trimDeg:Number(hydroTrim)||0
              });
            }
            return {value,error:null};
          }catch(error){
            return {value:null,error:String(error?.message||error)};
          }
        })();
      }

      if(targetVolume){
        solvePromise=solveHydroDraftAsync(documentModel,targetVolume,{
          minWaterline,maxWaterline,tolerance:1e-7,maxIterations:60
        }).then(value=>({value,error:null})).catch(error=>({value:null,error:String(error?.message||error)}));
      }

      const [result,curve,solvedState,gzState,attitudeState]=await Promise.all([
        analysisPromise,curvePromise,solvePromise,gzPromise,attitudePromise
      ]);
      if(renderId!==engineeringRenderId)return;
      let loadedGM=null;
      if(hydroPointWeightSummary&&solvedState?.value&&hasKg){
        try{
          const solvedDraft=solvedState.value.waterline;
          const loadedHydro=await analyzeHydroAsync(documentModel,solvedDraft);
          if(renderId!==engineeringRenderId)return;
          const p=hydrostaticParticulars(loadedHydro,{density,kg:Number(hydroKg)});
          loadedGM={draft:solvedDraft,gmTransverse:p.gmTransverse,
            gmLongitudinal:p.gmLongitudinal,displacementTonnes:p.displacementTonnes};
        }catch(error){
          hydroPointError="Loaded GM evaluation failed: "+String(error?.message||error);
        }
      }
      hydroCurveCache={model:documentModel,data:curve};
      const includedIds=new Set(result.components.map(item=>item.componentId));
      const geometryWarnings=diagnostics.components.filter(item=>includedIds.has(item.componentId)&&!item.watertight);
      hydro=hydroPanelHTML({
        modelDocument:documentModel,result,curve,
        solved:solvedState?.value||null,
        solveError:solvedState?.error||null,
        draft:hydroDraft,
        targetDisplacementTonnes:hydroTargetTonnes,
        pointWeightsText:hydroPointWeightsText,
        hullMassText,
        areaLoadsText:hullAreaLoadsText,
        pointWeightSummary:hydroPointWeightSummary,
        pointWeightError:hydroPointError,
        loadedGM,
        rollRadiusM:hydroRollRadiusM,
        kg:hydroKg,
        lcg:hydroLcg,
        tcg:hydroTcg,
        heel:hydroHeel,
        trim:hydroTrim,
        gz:gzState?.value||null,
        gzError:gzState?.error||null,
        attitude:attitudeState?.value||null,
        attitudeError:attitudeState?.error||null,
        attitudeAction:hydroAttitudeAction,
        geometryWarnings,
        hydroValidation,
        config
      });
      hydro.sceneState=attitudeState?.value||solvedState?.value||{waterline:hydroDraft};
      hydro.sceneSource=attitudeState?.value?"Attitude solution":solvedState?.value?"Displacement solution":"Reference waterline";
      engineeringReport=engineeringCaseReport({
        modelConfig:model,
        modelDocument:documentModel,
        mode:"Hydro",
        capability,
        method:{
          name:"clipped-triangle hydrostatics",
          scope:"world-space ModelDocument geometry with constant-displacement stability"
        },
        inputs:{
          draft:hydroDraft,
          targetDisplacementTonnes:hydroTargetTonnes===""?null:Number(hydroTargetTonnes),
          density,
          centerOfGravity:hasKg?centerOfGravity:null,
          pointWeights:hydroPointWeightSummary?.pointWeights||[],
          areaLoads:hydroPointWeightSummary?.areaLoads||[],
          hullMassTonnes:hullMassText===""?null:Number(hullMassText),
          unloadedHullRollRadiusM:hydroRollRadiusM===""?null:Number(hydroRollRadiusM),
          pointWeightBaseline:hydroPointBaseline,
          heelDeg:Number(hydroHeel)||0,
          trimDeg:Number(hydroTrim)||0
        },
        results:{
          hydro:result,
          particulars:hydro.particulars||null,
          smallAngleRollPeriod:hydro.rollPeriod||null,
          smallAngleRollPeriodError:hydro.rollPeriodError||null,
          loadedPointWeightCase:hydroPointWeightSummary?{
            ...hydroPointWeightSummary,loadedGM
          }:null,
          hydrostaticCurve:hydro.curveRows||[],
          numericalQualification:hydro.qualityAudit||null,
          smallAngleGmCrossCheck:hydro.gmCrossCheck||null,
          solvedDraft:solvedState?.value||null,
          gz:gzState?.value||null,
          gzMetrics:hydro.gzSummary||null,
          attitude:attitudeState?.value||null
        },
        assumptions:["rigid body","constant water density","hydro geometry selected by semantic metadata"],
        warnings:[
          ...geometryWarnings.map(item=>`${item.name||item.componentId}: geometry is not watertight`),
          ...(hydro.qualityAudit?.errors||[]),
          ...(hydro.qualityAudit?.warnings||[]),
          ...(hydro.gmCrossCheck?.status==="review"?[hydro.gmCrossCheck.reason]:[])
        ]
      });
    }catch(error){
      if(renderId!==engineeringRenderId)return;
      const invalidHull=hydroValidation&&!hydroValidation.passed;
      const safeMessage=String(error?.message||error).replace(/[&<>"]/g,char=>({
        "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"
      }[char]));
      hydro={
        inspector:invalidHull
          ?`<h3>Hull surface validation</h3>${hydroPreflightHTML(hydroValidation)}`
          :`<h3>Hydro error</h3><p class="hydro-solve-error">${safeMessage}</p>`,
        summary:invalidHull?"<strong>Hydro blocked · invalid geometry</strong>":"<strong>Hydro unavailable</strong>",
        results:invalidHull?`<div class="engineering-empty-analysis"><strong>No hydro results computed</strong><p>Repair the indicated hull geometry and reimport it before continuing.</p></div>`:"",
        draft:hydroDraft,density:Number(model.hydro?.density)||1025,waterlinePercent:0
      };
      engineeringReport=engineeringCaseReport({
        modelConfig:model,modelDocument:documentModel,mode:"Hydro",capability,
        method:{name:invalidHull?"geometry preflight gate":"hydro analysis error",scope:"no unvalidated output"},
        inputs:{draft:hydroDraft,density},
        results:{status:invalidHull?"blocked-invalid-hull":"error",
          geometryValidation:hydroValidation},
        warnings:invalidHull?hydroValidation.errors:[String(error?.message||error)]
      });
    }
    }
  }

  if(!engineeringReport){
    const capability=analysisCapability(model,"model");
    engineeringReport=engineeringCaseReport({
      modelConfig:model,
      modelDocument:documentModel,
      mode:engineeringMode,
      capability,
      method:{name:"semantic ModelDocument inspection",scope:"geometry and metadata inspection only"},
      inputs:{selectedComponentId:selected?.id||null},
      results:{
        components:semanticInfo.components,
        geometryComponents:semanticInfo.geometryComponents,
        roles:semanticInfo.roles,
        triangles:diagnostics.triangles,
        watertight:diagnostics.watertight,
        bounds:diagnostics.bounds
      },
      warnings:diagnostics.watertight?[]:["Model topology requires review before geometry-dependent engineering analysis."]
    });
  }

  const semanticRoleText=Object.entries(semanticInfo.roles)
    .map(([role,count])=>`${role} ${count}`).join(" · ")||"unclassified";
  const importedControls=model.id===LOCAL_HYDRO_MODEL_ID?`<section class="hydro-import-controls">
    <h3>Imported hull selection</h3>
    <p class="muted">Temporary local file. Choose which surfaces displace water. Do not include equipment, enclosed tanks or interior shells. Verify source units and select the correct up-axis in the toolbar before confirming.</p>
    <div class="hydro-import-surfaces">${uiComponents.filter(c=>c.geometry).map(c=>`<label>
      <input type="checkbox" data-hydro-import-part="${c.id}" ${c.metadata?.hydro===true?"checked":""}>
      <span>${c.name}</span>
    </label>`).join("")}</div>
    <button type="button" class="btn" id="engineering-confirm-import" ${model.analysisCapabilities.hydro.enabled?"disabled":""}>${model.analysisCapabilities.hydro.enabled?"Axes + units acknowledged":"Confirm units and up-axis"}</button>
    <div class="hydro-import-repair">
      <strong>Local mesh repair (optional)</strong>
      <p class="muted">Test reversible repairs on selected hull surfaces: triangle-edge flips for local collisions, or reversing all triangles when a closed hull is inside-out. Original vertices and 3MF assembly stay unchanged. Hydro remains blocked unless the entire repaired surface passes validation.</p>
      <button type="button" class="btn" id="engineering-preview-mesh-repair">Preview mesh repair</button>
      ${importedHydroRepairPreview?.status==="ready"?`<div class="hydro-repair-preview">
        <strong>Repair preview · full preflight passed</strong>
        ${importedHydroRepairPreview.changes.filter(change=>change.status==="repaired").map(change=>
          change.method==="reverse-orientation"
            ?`<p>${escCourse(change.name)}: all ${change.reversedTriangles} triangles were oriented inward; their orientation is reversed so normals point outward. No vertex moves; enclosed-volume change ${(change.relativeDelta*100).toFixed(6)}%</p>`
            :`<p>${escCourse(change.name)}: ${change.before.metrics.selfIntersections} → ${change.after.metrics.selfIntersections} detected triangle collisions; ${change.flips} edge flips; enclosed-volume change ${(change.relativeDelta*100).toFixed(6)}%</p>`).join("")}
        <button type="button" class="btn primary" id="engineering-apply-mesh-repair">Apply repaired geometry</button>
        <button type="button" class="btn" id="engineering-dismiss-mesh-repair">Discard preview</button>
      </div>`:""}
      ${importedHydroBeforeRepair?`<button type="button" class="btn" id="engineering-undo-mesh-repair">Undo repair</button>
        <button type="button" class="btn" id="engineering-export-mesh-repair">Export selected hull as STL (metres)</button>`:""}
      <p id="engineering-mesh-repair-status" class="muted" role="status" aria-live="polite">${escCourse(importedHydroRepairNotice)}</p>
    </div>
    <small>Exploratory geometry only. Mesh closure does not prove external-hull isolation, self-intersection freedom, true datum or certified stability.</small>
  </section>`:"";
  const inspector=importedControls+(hydro?hydro.inspector+`
    <section class="hydro-sac-tools">
      <h3>Sectional Area Curve (SAC)</h3>
      <p class="muted">Generate area A(x) below the selected waterline from validated hull slices (exploratory, not class-approved).</p>
      <button type="button" class="btn" id="engineering-sac-run">Generate SAC</button>
      <div id="engineering-sac-result" role="status" aria-live="polite"></div>
    </section>`:`
    <h3>Properties</h3>
    <div class="readout"><span>Component</span><strong id="prop-component">${selected?.name||"—"}</strong></div>
    <div class="readout"><span>Semantic role</span><strong id="prop-role">${selectedSemantic?.subtype||selectedSemantic?.role||selected?.type||"—"}</strong></div>
    <div class="readout"><span>Subsystem</span><strong id="prop-subsystem">${selectedSemantic?.subsystem||"—"}</strong></div>
    <div class="readout"><span>Source ID</span><strong id="prop-source">${selected?.sourceObjectId||"—"}</strong></div>
    <div class="readout"><span>Units</span><strong>${documentModel.unit}</strong></div>
    ${selectedDiagnostics?`
      <div class="readout"><span>Triangles</span><strong>${selectedDiagnostics.triangleCount}</strong></div>
      <div class="readout"><span>Watertight</span><strong class="${selectedDiagnostics.watertight?"status-ok":"status-warn"}">${selectedDiagnostics.watertight?"Yes":"No"}</strong></div>
      <div class="readout"><span>Boundary edges</span><strong>${selectedDiagnostics.boundaryEdges}</strong></div>
      <div class="readout"><span>Non-manifold</span><strong>${selectedDiagnostics.nonManifoldEdges}</strong></div>
      <div class="readout"><span>Degenerate</span><strong>${selectedDiagnostics.degenerateTriangles}</strong></div>
    `:""}`);
  const summary=hydro?hydro.summary:`
    <strong>Model summary</strong>
    <div class="readout"><span>Components</span><strong>${semanticInfo.components}</strong></div>
    <div class="readout"><span>Geometry nodes</span><strong>${semanticInfo.geometryComponents}</strong></div>
    <div class="readout"><span>Roles</span><strong class="semantic-summary">${semanticRoleText}</strong></div>
    <div class="readout"><span>Triangles</span><strong>${diagnostics.triangles}</strong></div>
    <div class="readout"><span>Topology</span><strong class="${diagnostics.watertight?"status-ok":"status-warn"}">${diagnostics.watertight?"Watertight":"Check geometry"}</strong></div>
    <div class="readout"><span>Size</span><strong>${diagnostics.bounds.size.map(v=>v.toFixed(3)).join(" × ")} m</strong></div>
    <div class="readout"><span>Format</span><strong>${documentModel.format}</strong></div>`;
  const resultContent=hydro?hydro.results:`<div class="chart"><svg viewBox="0 0 700 170"><path d="M20 135 C90 132 122 80 190 92 S315 60 372 82 S502 35 675 46" fill="none" stroke="var(--accent)" stroke-width="3"/><path d="M20 145H680M20 20V145" stroke="var(--line-strong)"/></svg></div>`;
  // Waterline is now an actual 3D surface/mesh contour, never a viewport-positioned CSS line.

  app.innerHTML=top("engineering")+`<main class="workspace ${model.id==="munin"?"munin-workspace":""}">
    <div class="workspace-bar"><strong>${documentModel.name}</strong>${engineeringModelSelectHTML()}${engineeringExportButtonHTML()}<div class="mode-tabs">
      ${modes.map(mode=>`<button data-engineering-mode="${mode}" class="${engineeringMode===mode?"active":""}">${mode}</button>`).join("")}
    </div></div>
    <aside class="tree"><input id="component-filter" aria-label="Filter components by name, role or subsystem" placeholder="Filter name, role or subsystem"><div class="tree-label">Semantic assembly</div>
      <div id="component-tree">${uiComponents.map(component=>{
        const semantic=componentSemantic(component);
        const semanticLabel=semantic.subtype||semantic.role||component.type;
        const searchable=[component.name,semantic.role,semantic.subtype,semantic.subsystem,...semantic.tags].filter(Boolean).join(" ").toLowerCase();
        return `<div class="tree-row ${component.id===selectedComponentId?"selected":""}" data-component="${component.id}" data-component-name="${searchable}" style="padding-left:${8+depthFor(component,uiComponents)*16}px"><span class="tree-role-icon">${engineeringRoleIcon(component)}</span><span class="tree-row-copy">${component.name}<small>${semanticLabel}${semantic.subsystem?` · ${semantic.subsystem}`:""}</small></span></div>`;
      }).join("")}</div>
    </aside>
    <section class="viewport"><div id="engineering-scene" class="engineering-scene"></div><div class="hud">${engineeringMode==="Hydro"?"Hydro · 3D waterline and hull intersection":"Selected: "+(selected?.name||"—")}</div></section>
    <aside class="inspector">${inspector}
      ${engineeringMode==="Hydro"||engineeringMode==="Model"?
        `<section class="engineering-waterline-controls">
          <strong>3D waterline</strong>
          <label>Water surface elevation Z (m) <input id="engineering-water-z" type="number" step=".1" value="0"></label>
          <label><input id="engineering-water-show" type="checkbox" checked> Show hull intersection and still-water plane</label>
          <span id="engineering-water-status" role="status">Loading 3D hull intersection…</span>
          <small>Geometric preview only. Still-water Hydro and imported wave records are separate calculations.</small>
        </section><div id="engineering-wave-tools"></div>`:""}
    </aside>
    <section class="results"><div class="results-summary">${summary}</div>${resultContent}</section>
    <footer class="statusbar"><span>Units SI</span><span>Source ${documentModel.unit}</span><span>Mode ${engineeringMode}</span><span>Semantic ModelDocument</span><span class="top-spacer"></span><span>Ready</span></footer>
  </main><div class="preview-badge">${engineeringMode==="Hydro"?"Hydro · stability workspace":"Semantic ModelDocument"}</div>`;

  bindNav();
  mountWorkspaceResultsResize(app.querySelector(".workspace"));
  bindEngineeringModelSelector();
  bindEngineeringCaseExport(engineeringReport);
  app.querySelector("#hydro-pressure-run")?.addEventListener("click",async event=>{
    const button=event.currentTarget;
    const target=app.querySelector("#hydro-pressure-result");
    if(!target)return;
    button.disabled=true;
    target.textContent="Integrating wetted-surface pressure and checking moments…";
    try{
      const integration=await integrateHullPressureAsync(documentModel,{
        waterline:Number(hydro.draft),densityKgM3:Number(hydro.density),
        maxTriangles:160000,sections:24
      });
      if(renderId!==engineeringRenderId||!button.isConnected||!target.isConnected)return;
      target.innerHTML=hydroPressureResultHTML(integration);
    }catch(error){
      if(renderId===engineeringRenderId&&target.isConnected){
        target.textContent="Pressure integration unavailable: "+String(error?.message||error);
      }
    }finally{
      if(button.isConnected)button.disabled=false;
    }
  });

  app.querySelector("#engineering-sac-run")?.addEventListener("click",async event=>{
    const button=event.currentTarget;
    const result=app.querySelector("#engineering-sac-result");
    if(!result)return;
    button.disabled=true;result.textContent="Computing underwater sectional areas…";
    try{
      const documentModel=await getEngineeringDocument();
      if(!button.isConnected)return;
      const include=createHydroInclude(documentModel);
      const validation=validateHydroModel(documentModel,{include});
      if(!validation.passed)throw new Error("Hull mesh preflight required before calculating SAC");
      const prepared=prepareHydroModel(documentModel,{include});
      const sac=sectionalAreaCurve(prepared,{draft:Number(hydroDraft),stations:31});
      result.innerHTML=sacCurvePanelHTML(sac);
      result.querySelector("#engineering-sac-export")?.addEventListener("click",()=>{
        downloadTextFile(sacCSV(sac),"sectional-area-curve.csv");
      });
    }catch(error){
      if(result.isConnected)result.textContent="SAC unavailable: "+String(error?.message||error);
    }finally{if(button.isConnected)button.disabled=false}
  });

  app.querySelectorAll("[data-hydro-import-part]").forEach(input=>input.addEventListener("change",()=>{
    if(!importedHydroDocument||model.id!==LOCAL_HYDRO_MODEL_ID)return;
    const selected=[...app.querySelectorAll("[data-hydro-import-part]:checked")].map(node=>node.dataset.hydroImportPart);
    importedHydroRepairPreview=null;
    importedHydroDocument=withHydroSurfaceSelection(importedHydroDocument,selected);
    engineeringDocument=importedHydroDocument;
    engineeringDocumentPromise=Promise.resolve(importedHydroDocument);
    hydroCurveCache={model:null,data:null};
    hydroGzRequested=false;hydroAttitudeAction="";
    engineeringPage();
  }));

  // Preview runs in a module worker to keep large CAD meshes from freezing the UI.
  app.querySelector("#engineering-preview-mesh-repair")?.addEventListener("click",async()=>{
    if(!importedHydroDocument||model.id!==LOCAL_HYDRO_MODEL_ID)return;
    const original=importedHydroDocument,selectedIds=selectedHydroSurfaceIds(original);
    const button=app.querySelector("#engineering-preview-mesh-repair");
    const status=app.querySelector("#engineering-mesh-repair-status");
    if(!selectedIds.length){
      if(status)status.textContent="Select at least one external hull surface first.";
      return;
    }
    if(button)button.disabled=true;
    if(status)status.textContent="Checking local triangulation repair…";
    try{
      const preview=await new Promise((resolve,reject)=>{
        const worker=new Worker(new URL("./model/mesh-repair-worker.js?v=15316aaee0b5368d8d0361832a0eba92893b45db",import.meta.url),{type:"module"});
        let settled=false;
        const finish=(error,value)=>{
          if(settled)return;
          settled=true;clearTimeout(timeout);worker.terminate();
          if(error)reject(error);else resolve(value);
        };
        const timeout=setTimeout(()=>finish(new Error("Repair exceeded the 90-second safety limit.")),90000);
        worker.onmessage=event=>event.data.error
          ?finish(new Error(event.data.error))
          :finish(null,event.data.result);
        worker.onerror=event=>finish(new Error(event.message||"Repair worker could not start"));
        worker.postMessage({model:original,selectedIds});
      });
      // Ignore results if a different model or selection was loaded meanwhile.
      if(importedHydroDocument!==original||model.id!==LOCAL_HYDRO_MODEL_ID)return;
      importedHydroRepairPreview=preview.status==="ready"?preview:null;
      importedHydroRepairNotice=preview.status==="ready"
        ?"Preview ready. Original geometry has not been modified."
        :"No safe automatic repair: "+preview.reason;
      engineeringPage();
    }catch(error){
      if(importedHydroDocument!==original)return;
      importedHydroRepairNotice="Repair unavailable: "+String(error?.message||error);
      importedHydroRepairPreview=null;
      engineeringPage();
    }finally{if(button?.isConnected)button.disabled=false}
  });
  app.querySelector("#engineering-apply-mesh-repair")?.addEventListener("click",()=>{
    if(!importedHydroDocument||importedHydroRepairPreview?.status!=="ready")return;
    importedHydroBeforeRepair=importedHydroDocument;
    importedHydroDocument=importedHydroRepairPreview.model;
    importedHydroRepairPreview=null;
    importedHydroRepairNotice="Applied to this local session. Confirm units and up-axis again before Hydro.";
    engineeringDocument=importedHydroDocument;
    engineeringDocumentPromise=Promise.resolve(importedHydroDocument);
    model.analysisCapabilities.hydro.enabled=false;
    model.analysisCapabilities.hydro.status="confirm units/axes";
    hydroCurveCache={model:null,data:null};hydroGzRequested=false;hydroAttitudeAction="";
    engineeringPage();
  });
  app.querySelector("#engineering-dismiss-mesh-repair")?.addEventListener("click",()=>{
    importedHydroRepairPreview=null;importedHydroRepairNotice="Preview discarded; original unchanged.";
    engineeringPage();
  });
  app.querySelector("#engineering-undo-mesh-repair")?.addEventListener("click",()=>{
    if(!importedHydroBeforeRepair)return;
    importedHydroDocument=importedHydroBeforeRepair;
    importedHydroBeforeRepair=null;importedHydroRepairPreview=null;
    importedHydroRepairNotice="Original imported geometry restored.";
    engineeringDocument=importedHydroDocument;
    engineeringDocumentPromise=Promise.resolve(importedHydroDocument);
    model.analysisCapabilities.hydro.enabled=false;
    model.analysisCapabilities.hydro.status="confirm units/axes";
    hydroCurveCache={model:null,data:null};hydroGzRequested=false;hydroAttitudeAction="";
    engineeringPage();
  });
  app.querySelector("#engineering-export-mesh-repair")?.addEventListener("click",()=>{
    if(!importedHydroDocument||!importedHydroBeforeRepair)return;
    downloadTextFile(repairedHullSTL(importedHydroDocument,
      selectedHydroSurfaceIds(importedHydroDocument)),"repaired-hull-meters.stl","model/stl");
  });
  app.querySelector("#engineering-confirm-import")?.addEventListener("click",()=>{
    if(model.id!==LOCAL_HYDRO_MODEL_ID)return;
    model.analysisCapabilities.hydro={enabled:true,status:"exploratory · geometry-only",
      reason:"User-confirmed axes and units. Hull source, surface isolation and loading condition are not independently validated."};
    engineeringPage();
  });
  let sceneHandle=null;
  const updateSelection=component=>{
    if(!component)return;
    selectedComponentId=component.id;
    app.querySelectorAll("[data-component]").forEach(row=>row.classList.toggle("selected",row.dataset.component===component.id));
    const semantic=componentSemantic(component);
    const name=app.querySelector("#prop-component");
    const role=app.querySelector("#prop-role");
    const subsystem=app.querySelector("#prop-subsystem");
    const source=app.querySelector("#prop-source");
    if(name)name.textContent=component.name;
    if(role)role.textContent=semantic.subtype||semantic.role||component.type;
    if(subsystem)subsystem.textContent=semantic.subsystem||"—";
    if(source)source.textContent=component.sourceObjectId||"—";
  };

  mountModelScene(app.querySelector("#engineering-scene"),documentModel,{
    showSidebar:false,selectedComponentId,onSelect:updateSelection
  }).then(handle=>{
    if(renderId!==engineeringRenderId){handle.cleanup();return}
    sceneHandle=handle;
    let waves=null;
    if(engineeringMode==="Hydro"||engineeringMode==="Model"){
      const sceneBounds=handle.actions.getBounds();
      const initialZ=engineeringMode==="Hydro"&&hydro?Number(hydro.sceneState?.waterline??hydro.draft):
        sceneBounds.min[2]+sceneBounds.size[2]/2;
      if(engineeringMode==="Hydro"&&hydro)
        handle.actions.setRotation({x:hydro.sceneState?.heelDeg||0,y:hydro.sceneState?.trimDeg||0,
          z:hydro.sceneState?.yawDeg||0,hydro:true});
      const waterInput=app.querySelector("#engineering-water-z");
      const waterToggle=app.querySelector("#engineering-water-show");
      const waterStatus=app.querySelector("#engineering-water-status");
      waterInput.value=String(initialZ);
      waterInput.readOnly=engineeringMode==="Hydro";
      waterInput.title=engineeringMode==="Hydro"?"Calculated elevation. Edit Draft / waterline or the load and attitude inputs.":"";
      function updateSceneWaterline(){
        try{
          const info=handle.actions.setWaterline({
            visible:waterToggle.checked,z:Number(waterInput.value)
          });
          waterStatus.textContent=info.status==="ok"?
            (hydro?.sceneSource?hydro.sceneSource+": ":"")+info.loops.length+" actual 3D hull intersection contour(s)":
            info.reason||"Waterline hidden";
        }catch(error){waterStatus.textContent=String(error?.message||error)}
      }
      waterInput.addEventListener("change",updateSceneWaterline);
      waterToggle.addEventListener("change",updateSceneWaterline);
      updateSceneWaterline();
      const waveHost=app.querySelector("#engineering-wave-tools");
      if(waveHost)waves=mountWaveControls(waveHost,handle);
    }
    engineeringCleanup=()=>{waves?.dispose();handle.cleanup()};
  }).catch(error=>{
    const target=app.querySelector("#engineering-scene");
    if(target)target.innerHTML=`<pre class="code-view">3D render error: ${String(error?.message||error)}</pre>`;
  });

  app.querySelectorAll("[data-component]").forEach(row=>row.onclick=()=>{
    const component=uiComponents.find(c=>c.id===row.dataset.component);
    if(!component)return;
    updateSelection(component);sceneHandle?.selectById(component.id);
  });
  app.querySelector("#component-filter")?.addEventListener("input",event=>{
    const query=event.target.value.trim().toLowerCase();
    app.querySelectorAll("[data-component]").forEach(row=>row.hidden=query&&!row.dataset.componentName.includes(query));
  });
  app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));

  const readHydroCaseInputs=()=>{
    hydroTargetTonnes=app.querySelector("#hydro-target")?.value??hydroTargetTonnes;
    hydroKg=app.querySelector("#hydro-kg")?.value??hydroKg;
    hydroLcg=app.querySelector("#hydro-lcg")?.value??hydroLcg;
    hydroTcg=app.querySelector("#hydro-tcg")?.value??hydroTcg;
    hydroRollRadiusM=app.querySelector("#hydro-roll-radius")?.value??hydroRollRadiusM;
    hydroHeel=Number(app.querySelector("#hydro-heel")?.value??hydroHeel)||0;
    hydroTrim=Number(app.querySelector("#hydro-trim")?.value??hydroTrim)||0;
  };

  const pointInput=app.querySelector("#hydro-point-weights");
  const areaInput=app.querySelector("#hydro-area-loads");
  const massInput=app.querySelector("#hydro-hull-mass");
  mountLoadSketch(app.querySelector("#hydro-load-sketch"),{
    bounds:diagnostics.bounds,modelDocument:documentModel,areaInput,pointInput
  });
  pointInput?.addEventListener("input",()=>{hydroPointWeightsText=pointInput.value});
  areaInput?.addEventListener("input",()=>{hullAreaLoadsText=areaInput.value});
  massInput?.addEventListener("input",()=>{hullMassText=massInput.value});
  app.querySelector("#hydro-roll-radius")?.addEventListener("change",()=>{
    readHydroCaseInputs();
    engineeringPage();
  });
  app.querySelector("#hydro-point-apply")?.addEventListener("click",()=>{
    readHydroCaseInputs();
    hydroPointWeightsText=pointInput?.value||"";
    hullAreaLoadsText=areaInput?.value||"";
    hullMassText=massInput?.value||"";
    try{
      const weights=pointWeightsFromLines(hydroPointWeightsText);
      const areas=areaLoadsFromLines(hullAreaLoadsText);
      const explicitHullMass=hullMassText.trim()!==""?Number(hullMassText):null;
      if(hullMassText.trim()===""&&!weights.length&&!areas.length)
        throw new Error("Enter a hull mass or at least one additional mass load");
      if(!hydroPointBaseline){
        if(!hydro?.particulars?.displacementTonnes&&!Number.isFinite(explicitHullMass))
          throw new Error("Reference displacement is not calculated");
        if(hydroKg===""||!Number.isFinite(Number(hydroKg)))
          throw new Error("Enter hull/reference KG before applying loads");
        hydroPointBaseline={
          massTonnes:explicitHullMass??hydro.particulars.displacementTonnes,
          draft:hydroDraft,
          cg:[Number(hydroLcg)||0,Number(hydroTcg)||0,Number(hydroKg)],
          source:explicitHullMass===null?"reference draft":"entered hull mass"
        };
      }
      const summary=combineHullLoading({
        hullMassTonnes:hydroPointBaseline.massTonnes,
        hullCG:hydroPointBaseline.cg,
        pointWeights:weights,areaLoads:areas
      });
      hydroPointWeightSummary=summary;
      hydroPointError=null;
      hydroTargetTonnes=String(summary.totalMassTonnes);
      [hydroLcg,hydroTcg,hydroKg]=summary.centerOfGravity.map(value=>String(value));
      hydroGzRequested=false;hydroAttitudeAction="";
    }catch(error){
      hydroPointError=String(error?.message||error);
      hydroPointWeightSummary=null;
    }
    engineeringPage();
  });
  app.querySelector("#hydro-point-reset")?.addEventListener("click",()=>{
    if(!hydroPointBaseline)return;
    const baseline=hydroPointBaseline;
    hydroKg=String(baseline.cg[2]);hydroLcg=String(baseline.cg[0]);
    hydroTcg=String(baseline.cg[1]);hydroDraft=baseline.draft;
    hydroTargetTonnes="";
    hydroPointWeightSummary=null;hydroPointBaseline=null;
    hydroPointWeightsText="";hullAreaLoadsText="";hydroPointError=null;
    hydroGzRequested=false;hydroAttitudeAction="";
    engineeringPage();
  });
  app.querySelector("#hydro-target")?.addEventListener("change",()=>{
    hydroPointWeightSummary=null;hydroPointBaseline=null;
  });
  app.querySelector("#hydro-draft")?.addEventListener("change",event=>{
    hydroDraft=Number(event.target.value)||0;
    hydroPointWeightSummary=null;hydroPointBaseline=null;
    hydroAttitudeAction="";
    engineeringPage();
  });
  for(const selector of ["#hydro-kg","#hydro-lcg","#hydro-tcg","#hydro-heel","#hydro-trim"]){
    app.querySelector(selector)?.addEventListener("change",()=>{
      readHydroCaseInputs();
      if(["#hydro-kg","#hydro-lcg","#hydro-tcg"].includes(selector)){
        hydroPointWeightSummary=null;hydroPointBaseline=null;
      }
      hydroGzRequested=false;
      hydroAttitudeAction="";
      engineeringPage();
    });
  }
  app.querySelector("#hydro-solve")?.addEventListener("click",()=>{
    readHydroCaseInputs();
    hydroGzRequested=false;
    hydroAttitudeAction="";
    engineeringPage();
  });
  app.querySelector("#hydro-gz")?.addEventListener("click",()=>{
    readHydroCaseInputs();
    hydroGzRequested=true;
    engineeringPage();
  });
  app.querySelector("#hydro-attitude")?.addEventListener("click",()=>{
    readHydroCaseInputs();
    hydroAttitudeAction="analyze";
    engineeringPage();
  });
  app.querySelector("#hydro-equilibrium-heel")?.addEventListener("click",()=>{
    readHydroCaseInputs();
    hydroAttitudeAction="heelEq";
    engineeringPage();
  });
  app.querySelector("#hydro-equilibrium-trim")?.addEventListener("click",()=>{
    readHydroCaseInputs();
    hydroAttitudeAction="trimEq";
    engineeringPage();
  });
  app.querySelector("#hydro-target")?.addEventListener("keydown",event=>{
    if(event.key==="Enter"){
      readHydroCaseInputs();
      hydroAttitudeAction="";
      engineeringPage();
    }
  });
  app.querySelector("#hydro-export-table")?.addEventListener("click",()=>{
    if(!hydro?.curveRows?.length)return;
    downloadTextFile(hydrostaticRowsCSV(hydro.curveRows),"hydrostatic-table.csv");
  });
  app.querySelector("#hydro-export-gz")?.addEventListener("click",()=>{
    const gzCurve=engineeringReport?.analysis?.results?.gz||[];
    if(gzCurve.length)downloadTextFile(gzCurveCSV(gzCurve),"gz-curve.csv");
  });
}
function notFoundPage(message,back={route:"/courses",label:"Back to Courses"}){app.innerHTML=top("")+'<main class="study" id="main" tabindex="-1"><section class="study-main"><div class="course-header" data-not-found><h1>Not found</h1><p>'+escCourse(message)+'</p><button class="btn" data-go="'+escCourse(back.route)+'">'+escCourse(back.label)+'</button></div></section></main>';bindNav()}
function disposeActiveViewer(){
  const holder=app.__viewerHolder;
  if(!holder)return;
  app.__viewerHolder=null;
  // A native breadcrumb or next/previous link can detach the old viewer
  // without clicking its own Back button. Abort any pending adapter and
  // release blob URLs, WebGL scenes, workers and keyboard shortcuts.
  holder.__viewerTicket=(holder.__viewerTicket||0)+1;
  const cleanup=holder.__viewerCleanup;
  holder.__viewerCleanup=null;
  cleanup?.();
}
async function viewerPage(info){const course=getCourse(info.semester,info.code),resource=course?.resources[info.resourceIndex];if(!course||!resource)return notFoundPage("Viewer resource was not found.");app.innerHTML=top("courses");bindNav();const holder=document.createElement("div");app.append(holder);app.__viewerHolder=holder;await mountViewer(holder,{...resource,semester:info.semester,courseCode:course.code,courseTitle:course.title,sectionIndex:course.sections.indexOf(resource.section),fileNavigation:courseViewerNeighbors({...course,semester:info.semester},info.resourceIndex)},()=>go(courseRoute(info.semester,course.code)))}

let renderedHash="";
async function render(){disposeActiveViewer();projectSceneCleanup?.();projectSceneCleanup=null;renderedHash=location.hash;const currentPath=route();if(currentPath!=="/tools/python"){pythonToolCleanup?.();pythonToolCleanup=null;}if(currentPath!=="/tools/vault"){vaultToolCleanup?.();vaultToolCleanup=null;}app.__courseObserver?.disconnect();app.__courseObserver=null;const path=route();
  if(proff&&!proffAllows(path)&&!isStartRoute(path)){history.replaceState(null,"","#/portfolio");return render()}
  // Invalidate pending async engineering model loads when navigating to a
  // different route. Otherwise a slow WebGL/model promise may overwrite CAD,
  // KISSsoft, Tools or a document viewer after its page has already mounted.
  const isEngineeringWorkspace=/^\/engineering(?:\/(?:model|hydro|structure|resistance|propulsion))?$/i.test(path);
  if(!isEngineeringWorkspace){
    engineeringRenderId++;
    engineeringCleanup?.();
    engineeringCleanup=null;
  }
  if(path!=="/engineering/kisssoft"){kisssoftCleanup?.();kisssoftCleanup=null;}if(path!=="/engineering/cad"){cadToolCleanup?.();cadToolCleanup=null;}if(!path.startsWith("/engineering/gerber")){gerberCleanup?.();gerberCleanup=null;}if(path!=="/tools/crystal"){crystalCleanup?.();crystalCleanup=null;}if(path!=="/tools/chemistry-editor"){chemEditorCleanup?.();chemEditorCleanup=null;}if(path!=="/tools/model-inspector"){modelInspectorCleanup?.();modelInspectorCleanup=null;}if(path!=="/tools/coolprop"){coolPropCleanup?.();coolPropCleanup=null;}if(!["/diverse/diving","/diverse/dive-map"].includes(path)){diveMapMountId++;diveMapCleanup?.();diveMapCleanup=null;}if(path!=="/diverse/brewing"){brewingMountId++;brewingCleanup?.();brewingCleanup=null;}if(path!=="/diverse/medisin"){medisinCleanup?.cleanup?.();medisinCleanup=null;}if(path!=="/diverse/bilder"){photoFeedCleanup?.cleanup?.();photoFeedCleanup=null;}studyCatalogMountId++;studyCatalogCleanup?.cleanup?.();studyCatalogCleanup=null;const viewer=parseViewerRoute(path);
  // Load this route's on-demand modules first. If the visitor has moved on meanwhile,
  // the render started by that navigation owns the page.
  if(lazyRouteKeys(path).length){
    try{await loadLazyRouteModules(path)}
    catch(error){
      if(route()!==path)return;
      app.innerHTML=top("")+'<main class="study" id="main" tabindex="-1"><section class="study-main"><div class="course-header" data-lazy-route-error><h1>Could not load this page</h1><p>Part of the site did not download. Check the connection and try again.</p><button class="btn primary" id="lazy-route-retry">Try again</button></div></section></main>';
      bindNav();
      // A module that failed to download stays failed in this document's module map,
      // so trying again needs a fresh page load.
      app.querySelector("#lazy-route-retry")?.addEventListener("click",()=>location.reload());
      return;
    }
    if(route()!==path)return;
  }
  if(["/about","/cv","/contact"].includes(path)){document.documentElement.dataset.lens="portfolio";const page=path.slice(1);app.innerHTML=top(page)+'<main class="section"><p>Loading profile…</p></main>';bindNav();loadCV().then(cv=>{if(route()!==path)return;app.innerHTML=top(page)+portfolioInfoPageHTML(page,proff?proffCV(cv):cv);bindNav();}).catch(error=>{if(route()!==path)return;app.innerHTML=top(page)+`<main class="section"><h1>Profile unavailable</h1><p>${String(error.message||error).replace(/[&<>"]/g,"")}</p></main>`;bindNav();});return;}if(path.startsWith("/projects/"))return projectPage(decodeURIComponent(path.split("/")[2]||""));if(viewer)return viewerPage(viewer);const course=parseCourseRoute(path);if(course)return coursePage(course.semester,course.code,course.sectionIndex);const sem=path.match(/^\/(?:courses|study)\/(\d+)$/i);if(sem)return coursesPage(Number(sem[1]));if(path==="/admin/courses")return courseAdminPage();if(path==="/courses"||path==="/study")return coursesPage();if(path==="/spill")return gamesPage();if(path==="/diverse")return diversePage();if(path==="/diverse/bilder")return photoFeedPage();if(path==="/diverse/diving"||path==="/diverse/dive-map")return diveMapPage();if(path==="/diverse/sandalen")return sandalenPage();if(path==="/diverse/matpris")return matprisPage();if(path==="/diverse/brewing")return brewingPage();if(path==="/diverse/medisin")return medisinPage();if(path==="/diverse/laos")return studyCatalogPage("laos");if(path==="/diverse/andrekok")return studyCatalogPage("kok");if(path==="/engineering/gerber"||path==="/engineering/gerber/dykkecomputer"){
  document.documentElement.dataset.lens="workspace";
  gerberCleanup?.();
  app.innerHTML=top("engineering")+gerberPageHTML();
  bindNav();gerberCleanup=mountGerberPage(app,{preset:path.split("/")[3]||""});return;
}if(path==="/engineering/cad"||path==="/engineering/cad/dykkecomputer"||path==="/engineering/cad/dpv"){
  document.documentElement.dataset.lens="workspace";
  app.innerHTML=top("engineering")+cadToolHTML();
  bindNav();cadToolCleanup=mountCADTool(app,{open:path.split("/")[3]||""});return;
}
if(path==="/engineering/kisssoft"){document.documentElement.dataset.lens="workspace";app.innerHTML=top("engineering")+kisssoftPageHTML();bindNav();kisssoftCleanup=mountKisssoft(app);return;}if(path==="/tools")return toolsPage();if(path==="/tools/vault")return vaultToolPage();if(path==="/tools/python")return pythonToolPage();if(path==="/tools/fluid")return fluidToolPage();if(path==="/tools/model-inspector")return modelInspectorPage();if(path==="/tools/chemistry-editor")return chemEditorPage();if(path==="/tools/coolprop")return coolPropToolPage();if(path==="/tools/periodic")return periodicToolPage();if(path==="/tools/crystal")return crystalToolPage();if(path==="/mobile-preview")return mobilePreviewPage();if(path==="/settings/theme-studio/manual")return themeStudioPage("manual");if(path==="/settings/theme-studio/image")return themeStudioPage("image");const settingsMatch=path.match(/^\/settings(?:\/(appearance|connections|courses|engineering|privacy|advanced))?$/);if(settingsMatch){settingsSection=settingsMatch[1]||"appearance";return settingsPage();}const engineering=path.match(/^\/engineering(?:\/(model|hydro|structure|resistance|propulsion))?$/i);if(engineering){const requested=engineering[1]||"model";engineeringMode=requested.charAt(0).toUpperCase()+requested.slice(1).toLowerCase();return engineeringPage()}
  // Only the start page falls through to the portfolio. A mistyped or outdated
  // link gets an explicit Not found page instead of silently showing the start page.
  if(isStartRoute(path))return portfolioPage();
  return notFoundPage("There is no page at "+path.slice(0,120)+".",{route:"/portfolio",label:"Go to the start page"})}
window.addEventListener("keydown",event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){event.preventDefault();globalSearch.open()}});window.addEventListener("hashchange",render);
// No dialog outlives the page it was opened on, and a click beside one closes it.
const closeDialogs=()=>document.querySelectorAll("dialog[open]").forEach(dialog=>dialog.close());
window.addEventListener("hashchange",closeDialogs);window.addEventListener("popstate",closeDialogs);
document.addEventListener("click",event=>{
  const dialog=event.target;
  if(dialog?.tagName!=="DIALOG"||!dialog.open||!event.detail)return;
  const box=dialog.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();
});
// Chrome sends no hashchange when a step in the history also differs before the
// "#", as links to one dive site (?dive=ID) do.
window.addEventListener("popstate",()=>setTimeout(()=>{if(location.hash!==renderedHash)render()},0));render();
const refreshAccountChip=()=>updateAccountChip(app,{account:getGoogleSessionSnapshot(),folkAccount:getFolkAccountSnapshot()});
window.addEventListener("folk:account",refreshAccountChip);
window.addEventListener("folk-google-session",refreshAccountChip);
Promise.allSettled([initializeFolkAccount(),loadGoogleSessionConfig()]).then(()=>{
  refreshAccountChip();
  // Never redraw over something the visitor has already typed.
  const typed=[...app.querySelectorAll("[data-folk-auth-form] input")].some(input=>input.type!=="checkbox"&&input.value);
  if(connectionsOpen()&&(!typed||getFolkAccountSnapshot().status==="signed-in"))settingsPage();
});

