import {plainError} from "./platform/plain-error.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {crumbHTML,pageHead,stateMessage} from "./shell/page-parts.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {initSettings,getSettings,setSetting} from "./settings.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {clearLocalStudyProgress,settingsPageHTML} from "./settings/settings-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {createStudyProgressBackup,importStudyProgressBackup} from "./settings/study-progress-backup.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {writeSpaceMouseSettings,resetSpaceMouseSettings} from "./model/spacemouse-settings.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {mountViewer} from "./viewer.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {courseViewerNeighbors} from "./viewers/course-file-navigation.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {loadContent} from "./content.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {renderResourceTree} from "./components/resource-tree.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {optionalKarakterwebUrl} from "./courses/external-links.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {readableSection} from "./courses/ntnu-catalog.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {bindCourseNavigation} from "./courses/course-navigation.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {createResourceNotices} from "./courses/resource-updates.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {initialCourseSemester,semesterTabsHTML,courseCatalogWarningHTML,emptySemesterHTML} from "./courses/course-catalog-availability.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {escapeHTML as escCourse} from "./viewers/utils.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {hydroPanelHTML,hydroPreflightHTML} from "./engineering/hydro-panel.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {hydroPressureResultHTML} from "./engineering/hydro-pressure-panel.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {hydrostaticParticulars} from "./hydro/stability.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {createHydroInclude} from "./hydro/hydro-selection.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {prepareHydroModel} from "./hydro/hydrostatics.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {sectionalAreaCurve,sacCSV} from "./hydro/sac-curve.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {sacCurvePanelHTML} from "./engineering/sac-panel.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {combinePointWeights,pointWeightsFromLines} from "./hydro/point-loads.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {areaLoadsFromLines,combineHullLoading} from "./hydro/hull-loading.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {bindProjectTabs,findProject,renderProjectCard,renderProjectDetail} from "./components/project-card.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {mountProjectScene,renderProjectSceneSection} from "./projects/project-scene.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {bindProjectImageFallback} from "./components/project-image-fallback.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {buildSearchIndex} from "./search/search-index.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {DIVE_PAGES} from "./search/dive-pages.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {createSearchController} from "./components/search-dialog.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {searchableTools,toolsPageHTML,courseToolLinks} from "./tools/tools-index.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {loadModelDocument} from "./model/load-model.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {girderActionsHTML,hullGeometry,hydroCasesHTML,vesselGirderForm,vesselNoteHTML,vesselPropulsionHTML,vesselResistanceHTML,weightTableHTML} from "./engineering/vessel-panels.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {parseModelBuffer} from "./tools/model-inspector-core.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {prepareGenericHydroImport,withHydroSurfaceSelection,selectedHydroSurfaceIds} from "./model/generic-hydro-import.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {UNIT_SCALE_TO_METERS} from "./model/model-document.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {validateHydroModel} from "./model/hull-surface-validator.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {openSealingDialog} from "./engineering/sealing-dialog.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {hullResistanceCase,loadCaseHTML,solveLoadCase,t200Layout,t200PanelHTML} from "./engineering/hull-tools.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {submergedParts,submergedPanelHTML} from "./engineering/submerged.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {namedDpvDocument} from "./engineering/dpv-model.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {sealedSTL,worldSoup} from "./model/hull-sealing.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {mountModelScene} from "./model/model-scene.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {mountWaveControls} from "./model/model-wave-controls.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {analyzeModelDiagnostics} from "./model/mesh-diagnostics.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {componentSemantic,semanticComponents,semanticSummary} from "./model/semantic-assembly.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {integrateHullPressureAsync,analyzeHydroAsync,attitudeHydroAsync,gzCurveAsync,hydroCurveAsync,solveAttitudeEquilibriumAsync,solveHydroDraftAsync,validateHydroAsync} from "./hydro/hydro-client.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {downloadTextFile,gzCurveCSV,hydrostaticRowsCSV} from "./hydro/export.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {loadStructureFixture,structurePanelHTML} from "./engineering/structure-panel.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {mountFrame3D} from "./engineering/frame-3d.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {solveHullGirder} from "./structure/hull-girder.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {parseGirderStations} from "./structure/girder-profiles.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {parseStructuralMembers,deriveLongitudinalSections} from "./structure/girder-section-properties.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {mountSectionSketch} from "./engineering/section-sketch.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {girderResponseCSV,girderLoadsCSV,girderReactionsCSV,girderSectionsCSV} from "./structure/girder-export.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {projectPressureToBeam} from "./structure/hydro-beam-transfer.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {hullGirderPanelHTML} from "./engineering/hull-girder-panel.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {mountLoadSketch} from "./engineering/load-sketch.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {ENGINEERING_VIEWS,engineeringStartHTML,engineeringBarHTML as barHTML,partsTableHTML,roleLabel} from "./engineering/workspace-shell.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {norwegianMessage} from "./engineering/messages.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {analysisCapability,capabilityLabel} from "./engineering/capabilities.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {downloadEngineeringCase,engineeringCaseReport} from "./engineering/case-report.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {loadResistanceFixture,resistancePanelHTML} from "./engineering/resistance-panel.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {loadPropulsionFixture,propulsionPanelHTML} from "./engineering/propulsion-panel.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {analyzeThrusterSystem,thrustersFromModelDocument} from "./propulsion/thruster-system.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {PRIMARY_NAV,searchablePages,renderTopShell,bindShellNavigation,updateAccountChip} from "./shell/navigation.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {portfolioInfoPageHTML,loadCV} from "./portfolio/profile-pages.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {analyticsConsentChoice,analyticsConfigured,setAnalyticsConsent,registerAnalyticsCourses} from "./platform/analytics.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {mountAnalyticsNotice} from "./platform/analytics-notice.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {bindWorkspaceDrawers} from "./shell/workspace-drawers.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {mountWorkspaceResultsResize} from "./shell/workspace-resizer.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {homePageHTML,modelOfTheDay,mountHome} from "./home/home-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {loadUpdates} from "./home/updates.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {projectsPageHTML} from "./projects/projects-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {createPageChanger} from "./shell/transitions.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {bindMotion} from "./shell/motion.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {kokFinderHTML,mountKokFinder} from "./courses/kok-finder.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {hubHTML} from "./shell/hub-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {projectScene,sceneRotation} from "./projects/scene-config.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {DIVERSE_GROUPS,diversePageHTML} from "./diverse/diverse-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {gamesPageHTML} from "./games/games-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {configuredMatprisEndpoint} from "./diverse/matpris-api.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {connectGoogleSession,disconnectGoogleSession,getGoogleSessionSnapshot,initGoogleSession,loadGoogleSessionConfig} from "./platform/google-session.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {initializeFolkAccount,getFolkAccountSnapshot,folkSignIn,folkSignOut,getFolkLinkedProviders,consumeFolkAuthCallback} from "./platform/folkside-auth.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {bindFolkAccountPanel} from "./settings/folk-account-panel.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {accountMessage} from "./settings/messages.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {probeFolkCoreBackend} from "./platform/folkside-cloud.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {createFolkAppearanceBackup} from "./platform/folkside-preferences.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {PROFF_NAV,detectProff,proffAllows,proffCV,proffProjects,renderProffShell,watchProff} from "./shell/proff.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {isStartRoute} from "./shell/start-route.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {lazyRouteKeys} from "./shell/lazy-routes.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {createMemory,mountPageExtras} from "./shell/page-extras.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {initOffline} from "./platform/offline.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

// Route-level code splitting. These page modules (and everything only they import,
// about 80 files) are loaded the first time their route is opened instead of on every
// page load. render() awaits loadLazyRouteModules(path) before it dispatches, so the
// page functions below can keep using these names synchronously.
let kisssoftPageHTML, mountKisssoft, cadToolHTML, mountCADTool, gerberPageHTML, mountGerberPage,
    staticVaultPageHTML, bindStaticVaultPage, renderPythonWorkbench, fluidCalculatorHTML,
    modelInspectorHTML, bindModelInspector, chemEditorHTML, bindChemEditor,
    coolPropToolHTML, bindCoolPropTool, wavesToolHTML, mountWaves, loadPeriodicFixture, periodicTableHTML,
    crystalToolHTML, mountCrystalViewer, editFromState, readCrystalEditorState,
    themeStudioHTML, bindThemeStudio, photoFeedPageHTML, mountPhotoFeed,
    diveMapHTML, mountDiveMap, sandalenPageHTML, studyCatalogPageHTML,
    mountStudyCatalog, matprisPageHTML, mountMatpris, brewingPageHTML,
    mountBrewing, medisinPageHTML, mountMedisin, mountCourseAdmin,
    dykkingPageHTML, mountDykkingPage, loadDivePart, verkstedPageHTML, mountVerksted, utvekslingPageHTML, mountUtveksling;
const lazyRouteLoaders={
  "kisssoft":async()=>{({kisssoftPageHTML,mountKisssoft}=await import("./engineering/kisssoft-tool.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "cad":async()=>{({cadToolHTML,mountCADTool}=await import("./engineering/cad-tool.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "gerber":async()=>{({gerberPageHTML,mountGerberPage}=await import("./engineering/gerber-viewer.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "vault":async()=>{({staticVaultPageHTML,bindStaticVaultPage}=await import("./tools/static-vault-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "python":async()=>{({render:renderPythonWorkbench}=await import("./viewers/adapters/python.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "fluid":async()=>{({fluidCalculatorHTML}=await import("./tools/fluid-calculator.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "model-inspector":async()=>{({modelInspectorHTML,bindModelInspector}=await import("./tools/model-inspector.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "chem":async()=>{({chemEditorHTML,bindChemEditor}=await import("./tools/chem-editor.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "coolprop":async()=>{({coolPropToolHTML,bindCoolPropTool}=await import("./tools/coolprop-tool.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "waves":async()=>{({wavesToolHTML,mountWaves}=await import("./tools/waves-tool.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "periodic":async()=>{({loadPeriodicFixture,periodicTableHTML}=await import("./tools/periodic-table.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "crystal":async()=>{({crystalToolHTML,mountCrystalViewer}=await import("./tools/crystal-viewer.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "crystal-editor":async()=>{({editFromState,readCrystalEditorState}=await import("./tools/crystal-editor-panel.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "theme-studio":async()=>{({themeStudioHTML,bindThemeStudio}=await import("./settings/theme-studio.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "dykking":async()=>{({dykkingPageHTML,mountDykkingPage,loadDivePart}=await import("./dykking/dykking-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "photo-feed":async()=>{({photoFeedPageHTML,mountPhotoFeed}=await import("./diverse/photo-feed-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "dive-map":async()=>{({diveMapHTML,mountDiveMap}=await import("./diverse/dive-map.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "sandalen":async()=>{({sandalenPageHTML}=await import("./diverse/sandalen-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "study-catalog":async()=>{({studyCatalogPageHTML,mountStudyCatalog}=await import("./diverse/study-catalog-pages.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "matpris":async()=>{({matprisPageHTML,mountMatpris}=await import("./diverse/matpris-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "brewing":async()=>{({brewingPageHTML,mountBrewing}=await import("./diverse/brewing-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "medisin":async()=>{({medisinPageHTML,mountMedisin}=await import("./diverse/medisin-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "utveksling":async()=>{({utvekslingPageHTML,mountUtveksling}=await import("./utveksling/utveksling-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "verksted":async()=>{({verkstedPageHTML,mountVerksted}=await import("./verksted/verksted-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))},
  "course-admin":async()=>{({mountCourseAdmin}=await import("./courses/admin-page.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a"))}
};
const lazyRouteLoads=new Map();
const UNIT_LABELS={micron:"mikrometer",micrometer:"mikrometer",millimeter:"millimeter",centimeter:"centimeter",meter:"meter",inch:"tomme",foot:"fot"};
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
const {site,semesters,courseSource}=content;
// /proff shows the same site without school work (src/shell/proff.js).
const proff=detectProff({location,referrer:document.referrer,storage:(()=>{try{return sessionStorage}catch{return null}})()});
const projects=proff?proffProjects(content.projects):content.projects;
if(proff){
  document.title="Tor Markus Tønnessen";
  // Keeps the view when the page is reloaded or its address is copied.
  if(!new URLSearchParams(location.search).has("proff"))history.replaceState(history.state,"","?proff"+location.hash);
  watchProff(app,location.href);
}
initOffline({proff});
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
let importedHydroBeforeRepair=null;
let importedHydroRepairNotice="";
const safeImportName=value=>String(value??"").replace(/[&<>"'\\\x00-\x1f]/g,"_").slice(0,160);

let engineeringDocument=null;
let engineeringDocumentPromise=null;
let engineeringCleanup=null;
let engineeringRenderId=0;
let selectedComponentId=null;
let pickedComponentId=null; // the part the visitor chose; nothing is highlighted before that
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
const emptyLoadCase=()=>({input:{mass:"",vcg:"",lcg:"",tcg:""},result:null,error:""});
let loadCase=emptyLoadCase();
const standardT200=()=>({volts:16,thrust:"",mode:"forward",inflow:0});
let t200Input=standardT200();
let submergedInput=null;
let hydroCaseId=null;          // the chosen load case of a vessel with data, or "custom"
let girderPrefilled=false;
let vesselSpeedKn=10;
let vesselDraft=null;
const vesselDisplays=new Map(); // the full ship, fetched after the calculation hull is shown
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
let crystalToolState={type:"bcc",preset:"",nx:1,ny:1,nz:1,a:1,c:"",showTetra:false,showOcta:false,measure:false,showBonds:false,visibility:"both",editMode:"none",manualAtom:"fe",manualRadius:.14,manualColor:"#ff9a5c",placeX:.5,placeY:.5,placeZ:.5,planeFamily:"none",h:1,k:0,l:0,edits:[]};
let crystalCleanup=null;
let coolPropCleanup=null;
let chemEditorCleanup=null;
let modelInspectorCleanup=null;
let workspaceDrawerCleanup=null;
let themeStudioState={mode:"manual",name:"custom-theme",colors:{},palette:[],imageSrc:""};
let settingsSection="appearance";
let dykkingCleanup=null;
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
      :model.vessel?loadCalculationHull(model):loadModelDocument(model).then(loaded=>model.partListPath?namedDpvDocument(loaded,model):loaded)).then(documentModel=>{
      if(model.id==="fixture"){
        documentModel.name="Eksempellekter";
        for(const part of documentModel.components)part.name={Vessel:"Lekter",Hull:"Skrog","Main Thruster":"Hovedthruster"}[part.name]||part.name;
      }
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

async function loadCalculationHull(config){
  const documentModel=await loadModelDocument({sourcePath:config.vessel.hull.sourcePath,name:config.name,
    coordinateSystem:"gltf-y-up",defaultHydro:true,source:config.source});
  const hull=documentModel.components.find(component=>component.geometry);
  Object.assign(hull,{id:"calculation-hull",name:"Beregningsskrog",parentId:null,
    metadata:{...hull.metadata,semantic:{role:"hull",subsystem:"hydro",tags:[]}}});
  documentModel.components=[hull];
  return documentModel;
}

/** Fetches the full ship once. The views work on the calculation hull until it is here, and if it never comes. */
function vesselDisplay(hullDocument){
  const config=model;
  let entry=vesselDisplays.get(config.id);
  if(entry)return entry;
  entry={shown:null,scene:null,failed:false};
  vesselDisplays.set(config.id,entry);
  loadModelDocument(config).then(full=>{
    const hull=hullDocument.components[0];
    entry.shown=full;
    entry.scene={...full,components:[...full.components,{...hull,metadata:{...hull.metadata,hiddenInView:true}}]};
  }).catch(()=>{entry.failed=true}).then(()=>{
    // Redraw only if the visitor is still here and not typing.
    if(model===config&&/^#\/engineering\/(model|hydro|structure|resistance|propulsion)/.test(location.hash)&&
      !document.activeElement?.matches?.("input,textarea,select"))engineeringPage();
  });
  return entry;
}
const sceneDocumentFor=documentModel=>model.vessel?vesselDisplay(documentModel).scene||documentModel:documentModel;
function vesselNoteFor(documentModel){
  if(!model.vessel)return "";
  const entry=vesselDisplay(documentModel);
  return vesselNoteHTML(model.vessel,entry.scene?"ready":entry.failed?"failed":"loading");
}

function engineeringBarHTML(exportEnabled=null){
  const uploaded=model?.id===LOCAL_HYDRO_MODEL_ID;
  const axis=(value,label)=>`<option value="${value}" ${importedHydroAxis===value?"selected":""}>${label}</option>`;
  const extra=uploaded?`${importedHydroOriginal?.format==="STL"
      ?`<label class="engineering-model-select"><span>Enhet i filen</span><select id="engineering-hull-unit">${Object.keys(UNIT_SCALE_TO_METERS).filter(unit=>unit!=="micrometer").map(unit=>`<option value="${unit}" ${unit===importedHydroUnit?"selected":""}>${UNIT_LABELS[unit]||unit}</option>`).join("")}</select></label>`:""}
    <label class="engineering-model-select"><span>Opp i filen</span><select id="engineering-hull-axis">${axis("z-up","Z")}${axis("y-up","Y")}${axis("x-up","X")}</select></label>`:"";
  return barHTML({models:engineeringModels,modelId:engineeringModelId,mode:engineeringMode,extra,exportEnabled});
}

function selectEngineeringModel(id){
  const next=engineeringModels.find(item=>item.id===id);
  if(!next||next===model)return false;
  model=next;
  engineeringModelId=next.id;
  configuredComponents=model.components||[];
  engineeringDocument=null;
  engineeringDocumentPromise=null;
  selectedComponentId=null;pickedComponentId=null;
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
  loadCase=emptyLoadCase();t200Input=standardT200();submergedInput=null;
  resistanceSpeedKn=model.resistanceFromHull?.speedKnots??10;
  hydroCaseId=null;girderPrefilled=false;vesselDraft=null;vesselSpeedKn=10;
  if(vesselDisplays.get(id)?.failed)vesselDisplays.delete(id);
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
  // On a phone the chosen calculation can lie outside the row of tabs.
  const tabs=app.querySelector(".mode-tabs"),active=tabs?.querySelector(".active");
  if(active)tabs.scrollLeft=active.offsetLeft-(tabs.clientWidth-active.offsetWidth)/2;
  const fileInput=app.querySelector("#engineering-hull-file");
  app.querySelector("#engineering-import-hull")?.addEventListener("click",()=>fileInput?.click());
  fileInput?.addEventListener("change",async()=>{
    const file=fileInput.files?.[0];if(!file)return;
    try{
      if(file.size>40_000_000)throw new Error("Filen er større enn 40 MB");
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
        throw new Error("Modellen har mer enn 350 000 trekanter");
      importedHydroOriginal=parsed;
      importedHydroUnit=parsed.format==="STL"?"meter":parsed.unit;
      importedHydroAxis="z-up";
      importedHydroBeforeRepair=null;
      importedHydroRepairNotice="";
      importedHydroDocument=prepareGenericHydroImport(parsed,{unit:importedHydroUnit,upAxis:importedHydroAxis});
      const localConfig={
        id:LOCAL_HYDRO_MODEL_ID,
        name:parsed.name,label:parsed.name,format:parsed.format,
        components:importedHydroDocument.components.map(c=>({id:c.id,name:c.name,type:c.type})),
        hydro:{enabled:true,minDraft:0,maxDraft:1,defaultDraft:.5,density:1025},
        analysisCapabilities:{
          model:{enabled:true,status:"egen fil"},
          hydro:{enabled:false,status:"velg enhet og akse",
            reason:"Sjekk enheten og hvilken akse som er opp, og velg flatene som ligger i vannet."},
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
      go("/engineering/hydro");
    }catch(error){
      const status=app.querySelector("#engineering-import-status");
      if(status)status.textContent="Kunne ikke åpne filen: "+norwegianMessage(error).slice(0,160);
    }
  });
  function applyImportedSettings(){
    if(!importedHydroOriginal||model.id!==LOCAL_HYDRO_MODEL_ID)return;
    importedHydroRepairNotice=importedHydroBeforeRepair?"Tettingen er fjernet fordi enhet eller akse ble endret.":"";
    importedHydroBeforeRepair=null;
    const selected=selectedHydroSurfaceIds(importedHydroDocument).filter(id=>id!=="sealed-hull");
    const prepared=prepareGenericHydroImport(importedHydroOriginal,{unit:importedHydroUnit,upAxis:importedHydroAxis});
    importedHydroDocument=withHydroSurfaceSelection(prepared,selected.filter(id=>prepared.components.some(c=>c.id===id)));
    for(const name of ["hydro","resistance","propulsion"])model.analysisCapabilities[name].enabled=false;
    model.analysisCapabilities.hydro.status="velg enhet og akse";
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
    ?`<div class="engineering-requirements"><strong>Dette trengs først</strong><ul>${capability.requirements.map(item=>`<li>${item}</li>`).join("")}</ul></div>`
    :"";
  return `<main class="workspace" id="main" tabindex="-1" data-view="${engineeringMode.toLowerCase()}">
    ${engineeringBarHTML(true)}
    <section class="viewport"><div id="engineering-scene" class="engineering-scene"></div><div class="hud">Modellen</div></section>
    <aside class="inspector">
      <h3>${ENGINEERING_VIEWS.find(view=>view.mode===mode)?.label||mode} er ikke klar</h3>
      <div class="readout"><span>Status</span><strong class="status-warn">${capabilityLabel(capability)}</strong></div>
      <p class="muted hydro-note">${capability.reason||"Beregningen er ikke satt opp for denne modellen."}</p>
      ${requirements}
    </aside>
    <section class="results">
      <div class="results-summary"><strong>Ingen resultat</strong><div class="readout"><span>Modell</span><strong>${documentModel.name}</strong></div></div>
      <div class="engineering-empty-analysis"><strong>Kan ikke regnes ut for denne modellen</strong><p>${capability.reason||"Modellen mangler det som trengs."}</p></div>
    </section>
  </main>`;
}

function bindBlockedEngineeringWorkspace(documentModel,renderId,mode,capability){
  bindNav();
  bindEngineeringModelSelector();
  bindEngineeringCaseExport(blockedEngineeringReport(documentModel,mode,capability));
  app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
  mountModelScene(app.querySelector("#engineering-scene"),documentModel,{
    showSidebar:false,selectedComponentId:pickedComponentId
  }).then(handle=>{
    if(renderId!==engineeringRenderId){handle.cleanup();return}
    engineeringCleanup=handle.cleanup;
  }).catch(error=>{
    const target=app.querySelector("#engineering-scene");
    if(target)target.innerHTML=stateMessage({kind:"error",title:"3D-visningen virker ikke",text:norwegianMessage(error)});
  });
}


// A page may keep its state after "?" in the address; that part is not part of the route.
const route=()=>location.hash.slice(1).split("?")[0]||"/portfolio";
const go=path=>{location.hash=path};
let offerFolkGoogle=false;
const connectionsOpen=()=>/^\/settings(?:\/connections)?$/.test(route())&&settingsSection==="connections";
const WORKSHOP_SEARCH={label:"Verksted",text:"Handleliste, deler og verktøy til byggene",keywords:["handleliste innkjøp verktøy 3d-print bygge deler workshop"],route:"/projects/verksted"};
const EXCHANGE_SEARCH={label:"Utveksling",text:"Godkjente emner i utlandet, sted for sted",keywords:["utveksling exchange utenlands erasmus godkjent godkjente emner fag innpassing forhåndsgodkjenning lisboa glasgow perth cape town shanghai singapore rio delft"],route:"/courses/utveksling"};
// «Fest», «Videre» and «Fortsett der du slapp» (src/shell/page-extras.js). /proff gets no school pages.
const memory=createMemory({semesters:proff?[]:semesters,projects,tools:searchableTools(proff?proffAllows:undefined)});
mountPageExtras(app,memory,{allows:proff?proffAllows:undefined});
const globalSearch=createSearchController({memory,index:buildSearchIndex(proff?{projects,tools:searchableTools(proffAllows),pages:[...searchablePages(PROFF_NAV),WORKSHOP_SEARCH]}:{pages:[...searchablePages(),WORKSHOP_SEARCH,EXCHANGE_SEARCH,...DIVE_PAGES],semesters,projects,tools:searchableTools(),diverse:DIVERSE_GROUPS.flatMap(group=>group.items.filter(item=>item.route).map(item=>({...item,category:"Diverse",summary:item.text})))}),onNavigate:go});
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
  return renderTopShell(active==="courses"&&route().startsWith("/tools")?"tools":active,{account:getGoogleSessionSnapshot(),folkAccount:getFolkAccountSnapshot(),courseUpdates:courseNotices.total});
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

/** The model of the day, as a still picture behind the overview pages. */
function sceneOfTheDay(){
  const models=sceneRotation(projects);
  return models.length?projectScene(models[modelOfTheDay(models.length)]):null;
}
let updatesLoad=null;
function portfolioPage(){
  document.documentElement.dataset.lens="portfolio";
  app.innerHTML=top("portfolio")+homePageHTML({areas:proff?PROFF_NAV:PRIMARY_NAV});
  bindNav();
  updatesLoad??=loadUpdates();
  projectSceneCleanup=mountHome(app,{projects,updates:updatesLoad,allows:proff?proffAllows:undefined});
}
function projectsPage(){
  document.documentElement.dataset.lens="portfolio";
  app.innerHTML=top("projects")+projectsPageHTML(projects);
  bindNav();
}

function projectPage(slug){
  if(slug==="verksted"){document.documentElement.dataset.lens="portfolio";app.innerHTML=top("projects")+verkstedPageHTML();bindNav();mountVerksted(app,{projects,from:route().split("/")[3]||""});return;}
  const project=findProject(projects,slug);
  if(!project)return notFoundPage("Fant ikke prosjektet.",{route:"/projects",label:"Prosjekter"});
  if(project.slug!==slug)history.replaceState(null,"","#/projects/"+encodeURIComponent(project.slug));
  document.documentElement.dataset.lens="portfolio";
  app.innerHTML=top("projects")+renderProjectDetail(project,{scene:renderProjectSceneSection(project,{projects})});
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
  app.innerHTML=top("diverse")+diversePageHTML({scene:sceneOfTheDay()});
  bindNav();
}

function dykkingPage(){
  document.documentElement.dataset.lens="study";
  dykkingCleanup?.();
  app.innerHTML=top("dykking")+dykkingPageHTML();
  bindNav();
  dykkingCleanup=mountDykkingPage(app);
}

async function divePartPage(path){
  document.documentElement.dataset.lens="study";
  dykkingCleanup?.();dykkingCleanup=null;
  const page=await loadDivePart(path.split("/")[2]).catch(()=>null);
  if(route()!==path)return;
  if(!page)return notFoundPage("Denne delen er ikke klar ennå.",{route:"/dykking",label:"Dykking"});
  app.innerHTML=top("dykking")+page.pageHTML();
  bindNav();
  dykkingCleanup=page.mount(app);
}

async function diveMapPage(){
  const mountId=++diveMapMountId;
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("dykking")+diveMapHTML();
  bindNav();
  try{
    const cleanup=await mountDiveMap(app,{onBack:()=>go("/dykking")});
    if(mountId!==diveMapMountId||!["/diverse/diving","/diverse/dive-map"].includes(route())){
      cleanup?.();
      return;
    }
    diveMapCleanup=cleanup;
  }catch(error){
    if(mountId!==diveMapMountId)return;
    const note=app.querySelector("#dive-map-note");
    if(note)note.textContent=`Dykkekartet kunne ikke lastes / The dive map could not load. ${plainError(error)}`;
    const list=app.querySelector("#dive-list");
    if(list)list.innerHTML='<div class="dive-empty"><strong>Fikk ikke lastet dykkestedene</strong><span>Sjekk nettforbindelsen og last siden på nytt. / Check your connection and reload.</span></div>';
  }
}

async function brewingPage(){
  const mountId=++brewingMountId;
  document.documentElement.dataset.lens="study";
  const account=getGoogleSessionSnapshot();
  app.innerHTML=top("diverse")+brewingPageHTML({account});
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
  app.innerHTML=top("diverse")+matprisPageHTML();
  bindNav();
  const form=app.querySelector("#matpris-search-form");
  if(form)form.querySelector('button[type="submit"]').disabled=true;
  const status=app.querySelector("#matpris-status");
  if(status)status.textContent="Kobler til prissøket …";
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
  app.innerHTML=top("diverse")+sandalenPageHTML();
  bindNav();
}

// Folders on NTNU without a course code have the folder name there, which repeats the title.
const realCourseCode=code=>/^[A-ZÆØÅ]{2,}[A-ZÆØÅ-]*\d/.test(String(code));
let utvekslingCleanup=null;
function utvekslingPage(path){
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("courses")+utvekslingPageHTML();
  bindNav();
  utvekslingCleanup=mountUtveksling(app,{place:(path.split("/")[3]||"").toLowerCase()});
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
    const newCount=courseNotices.count(semester.id,course.code);
    // The automatic catalogue gives every course the same text and tag; they say nothing.
    const description=course.description==="Originalfiler på NTNU"?"":course.description;
    const tags=(course.tags||[]).filter(tag=>tag!=="NTNU").slice(0,3);
    return `<a class="course-card" href="#${courseRoute(semester.id,course.code)}" data-course="${escCourse(course.code)}" aria-label="Åpne ${escCourse(course.title)}">
      <div class="course-card-top">
        <span class="course-code">${realCourseCode(course.code)?escCourse(course.code):""}</span>${newCount?`<span class="course-update-pill">${newCount} ${newCount===1?"ny":"nye"}</span>`:""}
        <span class="course-count">${resourceCount} fil${resourceCount===1?"":"er"}</span>
      </div>
      <h3>${escCourse(course.title)}</h3>
      ${description?`<p>${escCourse(description)}</p>`:""}
      ${tags.length?`<div class="tags">${tags.map(tag=>`<span class="tag">${escCourse(tag)}</span>`).join("")}</div>`:""}
    </a>`;
  }).join("");

  app.innerHTML=top("courses")+`<main class="study courses-overview">
    ${courseCatalogWarningHTML(courseSource)}
    ${hubHTML({title:"Studier",note:"Øvinger, notater, videoer og quiz fra fagene mine.",scene:sceneOfTheDay(),className:"study-hub",extra:kokFinderHTML()+`<ul class="hub-links"><li><a href="#/courses/utveksling">Utveksling</a></li><li><a href="#/diverse/andrekok">Andre koksider</a></li><li><a href="#/diverse/laos">LAOS</a></li>${courseSource?.mode==="github-ntnu"||courseSource?.mode==="ntnu"?
          '<li><a class="courses-name-editor" href="#/admin/courses" title="Logg inn som administrator for å endre visningsnavn">Rediger fag og filer</a></li>':""}</ul>`}).replace("<main ","<div ").replace(' id="main" tabindex="-1"',"").replace("</main>","</div>")}

    <div class="semester-navigation">
      <div class="semester-tabs tabs" aria-label="Semestre">${semesterTabs}</div>
    </div>

    <section class="study-main courses-main">
      ${courseNotices.total?'<div class="course-updates-banner" role="status"><strong>'+courseNotices.total+(courseNotices.total===1?' ny fil':' nye filer')+'</strong><span>Filer lagt til siden du sist markerte kursoversikten som oppdatert.</span><button type="button" class="btn" id="course-updates-ack">Merk alle som sett</button></div>':""}
      <div class="title-row courses-title-row">
        <div>
          <h2>${escCourse(semester.label)}</h2>
          <div class="muted">${semester.courses.length} fag · ${semester.courses.reduce((sum,course)=>sum+(course.resources?.length||0),0)} filer</div>
        </div>
      </div>
      ${semester.courses.length
        ?`<div class="course-grid">${courseCards}</div>`
        :emptySemesterHTML(semester,courseSource)}
    </section>
  </main>`;

  bindNav();
  mountKokFinder(app,{semesters});
  app.querySelector("[data-catalog-retry]")?.addEventListener("click",()=>location.reload());
  app.querySelector("#course-updates-ack")?.addEventListener("click",()=>{
    courseNotices.acknowledge();
    coursesPage(semester.id);
  });
  const activeSemester=app.querySelector(".semester-tabs .active");
  activeSemester?.scrollIntoView?.({behavior:"instant",block:"nearest",inline:"center"});
}

/** Narrows the course files by name, type or folder; folders open while searching. */
function bindCourseFileFilter(root){
  const input=root.querySelector("#course-filter");
  if(!input)return;
  const fold=value=>String(value).toLocaleLowerCase("nb-NO").replace(/[-_]+/g," ");
  const sections=[...root.querySelectorAll(".resource-section:not(#course-karakterweb)")];
  const folders=sections.flatMap(section=>[...section.querySelectorAll(".resource-folder")]);
  const rows=sections.flatMap(section=>[...section.querySelectorAll(".resource-row")].map(row=>{
    let text=row.textContent+" "+section.querySelector("h2").textContent;
    for(let node=row.closest(".resource-folder");node;node=node.parentElement.closest(".resource-folder"))
      text+=" "+node.querySelector("summary strong").textContent;
    return {row,text:fold(text)};
  }));
  const status=root.querySelector(".course-filter-status");
  let openBefore=null;
  input.addEventListener("input",()=>{
    const words=fold(input.value).split(/\s+/).filter(Boolean);
    if(words.length)openBefore??=folders.map(folder=>folder.open);
    let hits=0;
    for(const {row,text} of rows){
      row.hidden=!words.every(word=>text.includes(word));
      if(!row.hidden)hits++;
    }
    const visible=node=>Boolean(node.querySelector(".resource-row:not([hidden])"));
    folders.forEach((folder,index)=>{
      folder.hidden=!visible(folder);
      if(words.length)folder.open=true;
      else if(openBefore)folder.open=openBefore[index];
    });
    for(const section of sections)section.hidden=!visible(section);
    if(!words.length)openBefore=null;
    status.textContent=words.length?(hits?hits+" treff":"Ingen filer passer til søket."):"";
  });
}
function courseAdminPage(){
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("courses")+'<main class="section course-admin-page" id="main" tabindex="-1">'+pageHead({crumb:{route:"/courses",label:"Studier"},title:"Rediger fag og filer",lead:"Endre navnene og beskrivelsene som vises her på nettsiden."})+'<div id="course-admin-host"></div></main>';
  bindNav();
  void mountCourseAdmin(app.querySelector("#course-admin-host"),{semesters});
}
function coursePage(semesterId,code,focusSectionIndex=null){
  const course=getCourse(semesterId,code);
  if(!course)return notFoundPage("Fant ikke faget "+code+" i semester "+semesterId+".");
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
    <strong>${newResources.length} ${newResources.length===1?"ny fil":"nye filer"} i dette faget</strong>
    <div class="course-updates-list">${newResources.slice(0,15).map(resource=>`<button class="btn" data-resource="${course.resources.indexOf(resource)}" type="button">${escCourse(resource.label||resource.name||"Fil")}</button>`).join("")}</div>
    <button class="btn" type="button" id="course-updates-ack">Merk alle nye filer som sett</button>
  </aside>`:"";

  const description=course.description==="Originalfiler på NTNU"?"":course.description;
  app.innerHTML=top("courses")+`<main class="layout course-page" id="main" tabindex="-1">
    <aside class="side course-side" aria-label="Deler av faget">
      <div class="side-title">${escCourse(realCourseCode(course.code)?course.code:course.title)}</div>
      <button class="active" data-course-nav="overview"><span>Oversikt</span><small>${resourceCount} filer</small></button>
      ${sections.map(section=>`<button data-course-nav="section-${section.index}"><span>${escCourse(readableSection(section.label))}</span><small>${section.items.length}</small></button>`).join("")}
      ${karakterwebHref?'<button data-course-nav="karakterweb"><span>Karakterweb</span><small>ekstern ↗</small></button>':""}
    </aside>
    <section class="content">
      <header class="course-header" id="course-overview">
        ${crumbHTML({route:"/courses/"+Number(semesterId),label:getSemester(semesterId).label})}
        <h1>${escCourse(course.title)}</h1>
        <p class="course-header-meta">${!realCourseCode(course.code)?"":`<span class="course-code">${escCourse(course.code)}</span> · `}${resourceCount} fil${resourceCount===1?"":"er"}${description?` · ${escCourse(description)}`:""}</p>
        <div class="course-tools">
          ${resourceCount>5?`<div class="course-filter"><label for="course-filter">Søk i filene</label>
            <input id="course-filter" type="search" autocomplete="off" placeholder="For eksempel eksamen eller øving 3"></div>`:""}
          ${originalCourseURL?`<a class="btn" href="${escCourse(originalCourseURL)}" target="_blank" rel="noopener noreferrer">Åpne original fagside på NTNU ↗</a>`:""}
          ${courseToolLinks(course)}
        </div>
        <p class="course-filter-status muted" role="status" aria-live="polite"></p>
      </header>
      ${resourceCount===0?`<section class="course-empty-resources">${stateMessage({title:"Ingen offentlige filer registrert",
          text:"Faget finnes i NTNUs kursoversikt, men har foreløpig ingen indekserte filer her."+(originalCourseURL?" Originalfagsiden kan fortsatt ha innhold.":"")})}</section>`:""}
      ${newResourcesHTML}
      ${sections.map(section=>`<section class="resource-section" id="course-section-${section.index}" data-course-section="section-${section.index}">
        <div class="resource-section-head"><h2>${escCourse(readableSection(section.label))}</h2>${section.originalLabel!==section.label?`<small class="muted">NTNU: ${escCourse(section.originalLabel)}</small>`:""}<span>${section.items.length} fil${section.items.length===1?"":"er"}</span></div>
        <div class="resource-list">${renderResourceTree(section.items,item=>course.resources.indexOf(item),{
          routeForResource:index=>"#"+viewerRoute(semesterId,course.code,index)
        })}</div>
      </section>`).join("")}
      ${karakterwebHref?`<section class="resource-section" id="course-karakterweb" data-course-section="karakterweb">
        <div class="resource-section-head"><h2>Karakterweb</h2><span>karakterstatistikk</span></div>
        <div class="resource-list">
          <button class="resource-row resource-row-button" id="karakterweb">
            <span class="file-icon">KW</span>
            <div><strong>Åpne ${escCourse(course.code)} på Karakterweb</strong><div class="muted">karakterweb.no/ntnu/${escCourse(course.code)}</div></div>
            <span class="muted">Åpne ↗</span>
          </button>
        </div>
      </section>`:""}
    </section>
  </main>`;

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
  bindCourseFileFilter(app);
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
  app.innerHTML=top("tools")+toolsPageHTML({allows:proff?proffAllows:undefined,scene:sceneOfTheDay()});
  bindNav();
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
  app.innerHTML=top("courses")+`<main class="section tool-page python-tool-page" id="main" tabindex="-1">
    ${pageHead({crumb:{route:"/tools",label:"Verktøy"},title:"Python",lead:"Skriv og kjør Python i nettleseren. Ingenting lastes opp."})}
    <section id="python-tool-host" aria-label="Python-kode og utdata">${stateMessage({kind:"loading",text:"Laster Python …"})}</section>
  </main>`;
  bindNav();
  try{
    const result=await renderPythonWorkbench(app.querySelector("#python-tool-host"),{
      kind:"FILE",name:"scratch.py",label:"scratch.py",sourceText:"print('Hei fra Python')",
      initialEdit:true
    });
    pythonToolCleanup=result?.cleanup||null;
  }catch(error){
    const host=app.querySelector("#python-tool-host");
    host.innerHTML=stateMessage({kind:"error",title:"Python-visningen virker ikke",text:plainError(error),action:{label:"Prøv igjen",attributes:"data-retry"}});
    host.querySelector("[data-retry]").onclick=()=>pythonToolPage();
  }
}
function fluidToolPage(){
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("courses")+fluidCalculatorHTML(fluidToolState);
  bindNav();
  app.querySelector("#fluid-calculate")?.addEventListener("click",()=>{
    fluidToolState={
      fluid:app.querySelector("#fluid-id")?.value||"air",
      temperature:app.querySelector("#fluid-temperature")?.value??"",
      unit:app.querySelector("#fluid-unit")?.value||"C"
    };
    fluidToolPage();
  });
  app.querySelector("#fluid-temperature")?.addEventListener("keydown",event=>{
    if(event.key==="Enter")app.querySelector("#fluid-calculate")?.click();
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
    const stage=app.querySelector("#model-inspector-stage");
    if(target)target.textContent="";
    if(stage){stage.innerHTML=stateMessage({kind:"error",title:"Kunne ikke åpne modellvisningen",text:plainError(error),action:{label:"Prøv igjen",attributes:"data-retry"}});
      stage.querySelector("[data-retry]").onclick=()=>modelInspectorPage()}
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
    console.error(error);
    if(target)target.textContent="Tegneverktøyet kunne ikke startes.";
  }
}

function wavesToolPage(){
  document.documentElement.dataset.lens="study";
  app.innerHTML=top("tools")+wavesToolHTML();
  bindNav();
  mountWaves(app);
}
function coolPropToolPage(){
  document.documentElement.dataset.lens="study";
  coolPropCleanup?.();
  coolPropCleanup=null;
  const tab=document.activeElement?.dataset?.cpTab; // the page is redrawn: the keyboard stays on its tab
  app.innerHTML=top("courses")+coolPropToolHTML(coolPropState);
  bindNav();
  if(tab)app.querySelector(`[data-cp-tab="${tab}"]`)?.focus({preventScroll:true});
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
    // The whole page is redrawn on every change, so keep focus, open filters and table scroll.
    const focused=document.activeElement;
    const focusKey=focused?.id?"#"+focused.id:focused?.dataset?.element?`[data-element="${focused.dataset.element}"]`:focused?.dataset?.periodicQuick?`[data-periodic-quick="${focused.dataset.periodicQuick}"]`:"";
    const scrollLeft=app.querySelector(".periodic-table-wrap")?.scrollLeft||0;
    const filters=app.querySelector(".periodic-filters");
    if(filters)periodicToolState.filtersOpen=filters.open;
    app.innerHTML=top("courses")+periodicTableHTML(elements,periodicToolState);
    bindNav();
    const wrap=app.querySelector(".periodic-table-wrap");
    if(wrap)wrap.scrollLeft=scrollLeft;
    if(focusKey)app.querySelector(focusKey)?.focus({preventScroll:true});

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

    // Filter while typing. The redraw replaces the field, so the cursor is put back.
    const searchField=app.querySelector("#periodic-search");
    let searchTimer=0;
    searchField?.addEventListener("input",()=>{
      clearTimeout(searchTimer);
      searchTimer=setTimeout(()=>{
        if(!searchField.isConnected)return;
        const caret=searchField.selectionStart;
        rerender();
        requestAnimationFrame(()=>app.querySelector("#periodic-search")?.setSelectionRange(caret,caret));
      },250);
    });
    searchField?.addEventListener("change",rerender);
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
      const number=periodicToolState.selected;
      periodicToolState={...periodicToolState,selected:null};
      periodicToolPage().then(()=>app.querySelector(`[data-element="${number}"]`)?.focus({preventScroll:true}));
    });
    app.querySelectorAll("[data-element]").forEach(button=>button.onclick=()=>{
      periodicToolState={...periodicToolState,selected:Number(button.dataset.element)};
      periodicToolPage().then(()=>{
        const detail=app.querySelector(".periodic-detail");
        detail?.focus({preventScroll:true});
        detail?.scrollIntoView({block:"nearest"});
      });
    });
  }catch(error){
    app.innerHTML=top("courses")+`<main class="section tool-page periodic-page" id="main" tabindex="-1">${pageHead({crumb:{route:"/tools",label:"Verktøy"},title:"Periodesystem"})}${
      stateMessage({kind:"error",text:"Grunnstoffdataene kunne ikke lastes.",action:{label:"Prøv igjen",attributes:"data-retry"}})}</main>`;
    bindNav();
    app.querySelector("[data-retry]").onclick=()=>periodicToolPage();
  }
}

async function crystalToolPage(){
  document.documentElement.dataset.lens="study";
  crystalCleanup?.();
  crystalCleanup=null;
  // Redrawn on every change: keep the opened sections and the focused control.
  const open=[...app.querySelectorAll(".cx-group")].map(item=>item.open);
  const focusId=app.querySelector(".crystal-tool-layout")?.contains(document.activeElement)?document.activeElement.id:"";
  app.innerHTML=top("courses")+crystalToolHTML(crystalToolState);
  bindNav();
  app.querySelectorAll(".cx-group").forEach((item,index)=>{if(open.length)item.open=open[index]});
  if(focusId)app.querySelector("#"+focusId)?.focus({preventScroll:true});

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
  app.querySelector("#crystal-type")?.addEventListener("change",()=>{crystalToolState={...readState(),preset:"",edits:[]};crystalToolPage()});
  app.querySelector("#crystal-preset")?.addEventListener("change",async event=>{
    const value=event.target.value;
    if(value){
      const preset=(await import("./tools/crystal-structures-core.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a")).crystalPreset(value)?.structure;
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
  app.querySelector("#crystal-manual-atom")?.addEventListener("change",()=>{
    // Empty values make the form show the new atom type's own radius and colour.
    crystalToolState={...readState(),manualRadius:0,manualColor:""};
    crystalToolPage();
  });
  for(const id of ["#crystal-h","#crystal-k","#crystal-l"]){
    app.querySelector(id)?.addEventListener("change",rerender);
  }
  for(const id of ["#crystal-x","#crystal-y","#crystal-z","#crystal-radius","#crystal-color"]){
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
    console.error(error);
    if(target){target.innerHTML=stateMessage({kind:"error",title:"3D-visningen kunne ikke startes",text:"Nettleseren må støtte WebGL.",action:{label:"Prøv igjen",attributes:"data-retry"}});
      target.querySelector("[data-retry]").onclick=()=>crystalToolPage()}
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
      <div class="crumbs">Mobilvisning</div>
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
  const offlinePanel=app.querySelector("[data-offline-panel]");
  if(offlinePanel)import("./settings/offline-panel.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a").then(module=>module.mountOfflinePanel(offlinePanel)).catch(()=>{
    offlinePanel.innerHTML=stateMessage({kind:"error",text:"Fikk ikke lastet denne delen. Sjekk nettet og prøv igjen.",action:{label:"Prøv igjen",attributes:"data-offline-retry"}});
    offlinePanel.querySelector("[data-offline-retry]").addEventListener("click",()=>location.reload());
  });
  // On phones the tabs scroll sideways: keep the chosen one in sight.
  app.querySelector(".settings-side .active")?.scrollIntoView?.({behavior:"instant",block:"nearest",inline:"nearest"});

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
    try{await connectGoogleSession();offerFolkGoogle=true}catch{}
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
        if(feedback)feedback.textContent=accountMessage(error?.message||"Sign-in failed.");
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
  // Right after a Google Drive sign-in, offer the FolkNet account for the same email.
  const googleAccount=getGoogleSessionSnapshot();
  bindFolkAccountPanel(app,{rerender:()=>{if(connectionsOpen())settingsPage()},
    googleEmail:googleAccount.profile?.email||"",promptGoogle:offerFolkGoogle});
  offerFolkGoogle=false;
  async function appearanceCloud(action,button){
    const feedback=app.querySelector("[data-folk-backup-status]");
    if(!feedback)return;
    button.disabled=true;
    feedback.textContent="Sjekker kopien i skyen …";
    try{
      const response=await fetch("./data/folkside-auth.json",{cache:"no-store"});
      if(!response.ok)throw Error("FolkNet cloud is not configured");
      const backup=createFolkAppearanceBackup({config:await response.json()});
      const existing=await backup.read();
      if(action==="restore"){
        if(!existing){
          feedback.textContent="Fant ingen lagret kopi av utseendet i skyen.";
          return;
        }
        if(!window.confirm("Erstatte utseendet i denne nettleseren med kopien fra skyen?"))
          {feedback.textContent="Hentingen ble avbrutt.";return}
        for(const [key,value] of Object.entries(existing.settings))setSetting(key,value);
        settingsPage();
        const restored=app.querySelector("[data-folk-backup-status]");
        if(restored)restored.textContent="Utseendet er hentet fra skyen.";
        return;
      }
      if(existing&&!window.confirm(
        "Erstatte kopien i skyen med utseendet i denne nettleseren?"))
        {feedback.textContent="Lagringen ble avbrutt.";return}
      const result=await backup.save(getSettings(),{
        expectedRevision:existing?.revision??null
      });
      feedback.textContent="Utseendet er lagret i skyen (versjon "+result.revision+").";
    }catch(error){feedback.textContent=accountMessage(error?.message||"Lagringen i skyen mislyktes.")}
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
    if(feedback)feedback.textContent="Tester kontoen og den private lagringen …";
    try{
      const result=await probeFolkCoreBackend();
      if(feedback)feedback.textContent="Tjeneren kjenner igjen kontoen, og den private lagringen er satt opp. Opplasting og nedlasting er ikke testet. "+
        (result.autodeskConnected?"Autodesk er koblet til.":"Autodesk er ikke koblet til.");
    }catch(error){
      if(feedback)feedback.textContent=accountMessage(error?.message||"Testen mislyktes.");
    }finally{if(button.isConnected)button.disabled=false}
  });

  app.querySelector("[data-folk-identities]")?.addEventListener("click",async event=>{
    const button=event.currentTarget;
    const feedback=app.querySelector("[data-folk-identities-result]");
    button.disabled=true;
    if(feedback)feedback.textContent="Henter innloggingsmetoder …";
    try{
      const linked=await getFolkLinkedProviders();
      if(feedback)feedback.textContent=!linked.available?
        "Denne innloggingen har ingen opplysninger om metoder.":
        linked.googleLinked?
        "Google kan brukes til å logge inn på FolkNet. Tilgang til Google Drive gis for seg.":
        "Google er ikke koblet til denne FolkNet-kontoen. Innlogging i Google Drive kobler dem ikke sammen.";
    }catch(error){
      if(feedback)feedback.textContent=accountMessage(error?.message||"Kunne ikke hente innloggingsmetodene.");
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
      if(feedback)feedback.textContent="Lagret i nettleseren. 3D-visningene bruker de nye verdiene med en gang.";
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
      if(state)state.textContent=!analyticsConfigured()?"Ikke satt opp":
        choice==="granted"?"Nå: full statistikk med informasjonskapsler":
        choice==="limited"?"Nå: begrenset statistikk uten informasjonskapsler":
        choice==="denied"?"Nå: ingen statistikk":
        "Ingen kontakt med Google før du velger";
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
        if(feedback)feedback.textContent="Du har ingen lagret fremdrift å laste ned.";
        return;
      }
      const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"});
      const href=URL.createObjectURL(blob);
      const link=document.createElement("a");
      link.href=href;
      link.download="folk-v2-study-progress.json";
      link.click();
      setTimeout(()=>URL.revokeObjectURL(href),1000);
      if(feedback)feedback.textContent="Lastet ned "+backup.records.length+
        " oppføringer. Filen er ukryptert, så ta godt vare på den.";
    }catch(error){
      if(feedback)feedback.textContent="Kunne ikke lage kopien: "+accountMessage(error?.message||error);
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
      if(!window.confirm("Hente inn denne kopien av quiz- og videofremdriften? Nyere oppføringer slås sammen. Andre lokale data fjernes ikke."))return;
      const result=importStudyProgressBackup(backup);
      if(feedback)feedback.textContent="Hentet inn "+result.imported+
        " oppføringer. Beholdt "+result.skipped+
        " lokale ved konflikt, "+result.unchanged+" var like fra før. Last en åpen quiz eller video på nytt for å se fremdriften.";
    }catch(error){
      if(feedback)feedback.textContent="Importen mislyktes: "+accountMessage(String(error?.message||error).replace(/^Study progress import failed: /,""));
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
      "Slette alle quizforsøk, spørsmålsvalg og videoposisjoner som er lagret i denne nettleseren? Dette kan ikke angres. Last ned en sikkerhetskopi først hvis du vil beholde dem."
    )){
      if(feedback)feedback.textContent="Slettingen ble avbrutt. Ingenting er slettet.";
      return;
    }
    const removed=clearLocalStudyProgress();
    if(feedback)feedback.textContent=removed?`Slettet ${removed} ${removed===1?"oppføring":"oppføringer"}.`:"Det var ingen lagret fremdrift.";
    const button=event.currentTarget; // null inside the timer below
    button.textContent="Slettet";
    setTimeout(()=>{if(button.isConnected)button.textContent="Slett fremdrift"},1200);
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

function engineeringStartPage(){
  engineeringRenderId++;engineeringCleanup?.();engineeringCleanup=null;
  document.documentElement.dataset.lens="workspace";
  app.innerHTML=top("engineering")+engineeringStartHTML(engineeringModels);
  bindNav();bindEngineeringModelSelector();
  app.querySelectorAll("[data-engineering-open]").forEach(button=>button.onclick=()=>{
    selectEngineeringModel(button.dataset.engineeringOpen);
    go("/engineering/"+button.dataset.view);
  });
}

/** Thrusters built from many small parts (T200) get one row per group, not one per part. */
function thrusterRowsHTML(thrusters,current){
  const groups=new Map();
  for(const component of thrusters){
    const group=component.metadata?.viewerGroup;
    const key=group||component.id;
    if(!groups.has(key))groups.set(key,{component,name:group?group.split(" / ").pop():component.name,parts:0,selected:false});
    const row=groups.get(key);
    row.parts++;row.selected||=component.id===current?.id;
  }
  return [...groups.values()].map(row=>{
    const semantic=componentSemantic(row.component);
    return `<div class="tree-row ${row.selected?"selected":""}" data-propulsion-component="${row.component.id}"><span>◎</span><span class="tree-row-copy">${row.name}<small>${row.parts>1?row.parts+" deler":semantic.subtype||semantic.role}</small></span></div>`;
  }).join("");
}

/** Every change redraws the view. Keep open sections, scroll positions and the focused field. */
function renderWorkspace(html){
  const old=app.querySelector("main[data-view]"),view=engineeringMode.toLowerCase();
  const keep=old?.dataset.view===view;
  const key=details=>details.querySelector("summary")?.textContent.trim();
  const opened=new Map(keep?[...old.querySelectorAll("details")].map(d=>[key(d),d.open]):[]);
  const panes=[".inspector",".results",".tree"];
  const scroll=keep?panes.map(sel=>old.querySelector(sel)?.scrollTop||0):[];
  const pageY=window.scrollY,focused=keep&&old.contains(document.activeElement)?document.activeElement.id:"";
  app.innerHTML=top("engineering")+html;
  if(!keep)return;
  app.querySelectorAll("main details").forEach(d=>{if(opened.has(key(d)))d.open=opened.get(key(d))});
  panes.forEach((sel,i)=>{const pane=app.querySelector("main "+sel);if(pane)pane.scrollTop=scroll[i]});
  window.scrollTo(0,pageY);
  if(focused)document.getElementById(focused)?.focus({preventScroll:true});
}

function engineeringErrorHTML(title,error){
  return `${engineeringBarHTML(null)}<main class="study" id="main" tabindex="-1"><section class="study-main">${stateMessage({kind:"error",title,text:norwegianMessage(error),action:{label:"Prøv igjen",attributes:"data-retry"}})}</section></main>`;
}
function bindEngineeringErrorView(){
  bindNav();bindEngineeringModelSelector();
  app.querySelector(".study [data-retry]")?.addEventListener("click",()=>engineeringPage());
  app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>
    button.dataset.engineeringMode===engineeringMode?engineeringPage():go(engineeringModeRoute(button.dataset.engineeringMode)));
}

/** Fills the hydrostatic fields from a load case and asks for trim equilibrium and the GZ curve. */
function applyLoadCase(item){
  hydroCaseId=item.id;
  hydroTargetTonnes=String(item.massTonnes);
  [hydroLcg,hydroTcg,hydroKg]=item.cg.map(String);
  hydroDraft=item.draft;
  hydroPointWeightsText="";hullMassText="";hullAreaLoadsText="";
  hydroPointWeightSummary=null;hydroPointBaseline=null;hydroPointError=null;
  hydroHeel=0;hydroTrim=0;
  hydroGzRequested=true;hydroAttitudeAction="trimEq";
}

async function vesselWorkspace(renderId){
  const mode=engineeringMode;
  try{
    const documentModel=await getEngineeringDocument();
    if(renderId!==engineeringRenderId)return;
    vesselDraft??=model.vessel.resistance.draft;
    const resistance=mode==="Resistance";
    const panel=resistance
      ?vesselResistanceHTML(model,hullGeometry(documentModel),{draft:vesselDraft,speedKnots:vesselSpeedKn})
      :vesselPropulsionHTML(model,hullGeometry(documentModel));
    renderWorkspace(`<main class="workspace" id="main" tabindex="-1" data-view="${mode.toLowerCase()}">
      ${engineeringBarHTML(true)}
      <section class="viewport"><div id="engineering-scene" class="engineering-scene"></div>
        <div class="hud">${resistance?"Vannlinje":"Thrustere"}</div>${vesselNoteFor(documentModel)}</section>
      <aside class="inspector">${panel.inspector}</aside>
      <section class="results"><div class="results-summary">${panel.summary}</div>${panel.results}</section>
    </main>`);
    bindNav();bindEngineeringModelSelector();
    mountWorkspaceResultsResize(app.querySelector(".workspace"));
    bindEngineeringCaseExport(engineeringCaseReport({
      modelConfig:model,modelDocument:documentModel,mode,capability:analysisCapability(model,mode.toLowerCase()),
      method:{name:resistance?"ITTC-1957 og Holtrop-Mennen":"data fra spesifikasjonen og ideell propellskive",scope:"overslag"},
      inputs:resistance?{draft:vesselDraft,speedKnots:vesselSpeedKn,hull:panel.form}:{thrusters:model.vessel.propulsion.thrusters},
      results:resistance?{rows:panel.rows}:{operation:model.vessel.propulsion.operation},
      warnings:["Overslag, ikke forsøk, CFD eller sertifisert beregning."]
    }));
    app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
    const number=(id,set)=>app.querySelector(id)?.addEventListener("change",event=>{
      const value=Number(event.target.value),{min,max}=event.target;
      if(Number.isFinite(value)&&value>0)set(Math.min(Number(max),Math.max(Number(min),value)));
      engineeringPage();
    });
    number("#vessel-speed",value=>vesselSpeedKn=value);
    number("#vessel-draft",value=>vesselDraft=value);
    mountModelScene(app.querySelector("#engineering-scene"),sceneDocumentFor(documentModel),{showSidebar:false}).then(handle=>{
      if(renderId!==engineeringRenderId){handle.cleanup();return}
      if(resistance)handle.actions.setWaterline({visible:true,z:vesselDraft});
      engineeringCleanup=handle.cleanup;
    }).catch(error=>{
      const target=app.querySelector("#engineering-scene");
      if(target)target.textContent="3D-visningen virker ikke: "+norwegianMessage(error);
    });
  }catch(error){
    if(renderId!==engineeringRenderId)return;
    renderWorkspace(engineeringErrorHTML("Noe gikk galt",error));
    bindEngineeringErrorView();
  }
}

async function engineeringPage(){
  const renderId=++engineeringRenderId;
  engineeringCleanup?.();
  engineeringCleanup=null;
  document.documentElement.dataset.lens="workspace";

  if(engineeringMode==="Structure"&&structureMode==="girder"&&!model.submerged){
    try{
      const documentModel=await getEngineeringDocument();
      if(renderId!==engineeringRenderId)return;
      const diagnostics=analyzeModelDiagnostics(documentModel);
      const bounds=diagnostics.bounds;
      if(!(bounds.size[0]>0)||diagnostics.geometryComponents===0)
        throw new Error("Bjelken trenger en modell med lengde langs X");
      if(model.vessel&&!girderPrefilled){
        girderForm=vesselGirderForm(model,bounds,girderForm);girderPrefilled=true;
      }
      const derived={
        ...girderForm,
        pressureDraft:girderForm.pressureDraft??hydroDraft,
        pressureDensity:girderForm.pressureDensity??(Number(model.hydro?.density)||1025),
        hullMassTonnes:(!model.vessel&&hullMassText)||girderForm.hullMassTonnes,
        pointText:(!model.vessel&&hydroPointWeightsText)||girderForm.pointText,
        areaText:(!model.vessel&&hullAreaLoadsText)||girderForm.areaText,
        // Structural mass bookkeeping needs the UNLOADED hull CG.
        // Reusing the already combined CG would count deck/point loads twice.
        cg:hydroPointBaseline?.cg||(
          hydroKg!==""&&!model.vessel?[
            Number(hydroLcg)||0,Number(hydroTcg)||0,Number(hydroKg)
          ]:girderForm.cg
        )
      };
      // Shear and moment do not depend on the section, so a vessel with real weights shows them
      // before the visitor has given I and c. Stress and deflection are then left out.
      const actionsOnly=Boolean(model.vessel)&&!(Number(derived.iM4)>0&&Number(derived.extremeFiberM)>0)&&
        !String(derived.sectionText).trim()&&!String(derived.stiffnessText).trim();
      let girder=null;
      if(girderRunRequested||actionsOnly){
        try{
          if(!derived.axisConfirmed&&!girderForm.axisConfirmed)
            throw new Error("Bekreft at X går langs skipet før du regner");
          let buoyancyTransfer=null;
          if(derived.loadingMode==="pressure-gravity"){
            const hydroCapability=analysisCapability(model,"hydro");
            if(!hydroCapability.enabled||model.hydro?.enabled===false)
              throw new Error("Hydrostatikken er ikke klar for denne modellen, så vanntrykket kan ikke brukes.");
            const sections=Number(derived.pressureSections);
            if(!Number.isSafeInteger(sections)||sections<2||sections>24)
              throw new Error("Velg mellom 2 og 24 snitt");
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
            throw new Error("Bruk enten tegnede tverrsnitt eller tabellen for EI, ikke begge");
          if(derived.sectionMassMode==="derived"&&!sectionModel)
            throw new Error("Stålvekten trenger plater eller stivere");
          if(derived.sectionMassMode==="derived"&&String(derived.massProfileText).trim())
            throw new Error("Bruk enten stålvekten eller tabellen for skrogmasse, ikke begge");
          const sectionMass=derived.sectionMassMode==="derived"?sectionModel?.massStations:null;
          girder=solveHullGirder({
            buoyancyTransfer,
            supportModel:derived.loadingMode==="pressure-gravity"?derived.supportModel:"pinned-roller",
            xMin:bounds.min[0],xMax:bounds.max[0],
            hullMassTonnes:Number(derived.hullMassTonnes),hullCG:derived.cg,
            pointWeights:pointWeightsFromLines(derived.pointText),
            areaLoads:areaLoadsFromLines(derived.areaText),
            E:Number(derived.eGpa)*1e9,
            I:actionsOnly?1:sectionModel?.sections[0].I??Number(derived.iM4),
            extremeFiberM:actionsOnly?1:sectionModel?.sections[0].extremeFiberM??Number(derived.extremeFiberM),
            sectionModel,
            segments:Number(derived.segments),
            stiffnessStations:sectionModel?null:parseGirderStations(derived.stiffnessText,{kind:"stiffness"}),
            massStations:sectionMass??parseGirderStations(derived.massProfileText,{kind:"mass"})
          });
          girderComputeError="";
        }catch(error){
          girderComputeError=norwegianMessage(error);
        }
      }
      const actions=actionsOnly?girder:null;
      if(actionsOnly)girder=null;
      const panel=hullGirderPanelHTML({caseInput:derived,result:girder,
        error:girderComputeError,modelName:documentModel.name,bounds});
      if(model.vessel){
        const forces=actions?`<div class="vessel-results">
          <p class="vessel-warning">Skjærkraft og bøyemoment i stille vann, lastet tilstand. Her står hele massen i feltet for skrogmasse, dødvekten medregnet. Spenning og nedbøyning krever tverrsnittets I og c. De er ikke lest av midtspanttegningen, så du må fylle dem inn selv.</p>
          ${girderActionsHTML(actions)}</div>`:"";
        panel.results=forces+(actions?"":panel.results)+`<div class="vessel-results">${weightTableHTML(model.vessel)}</div>`;
        if(actions)panel.summary=`<strong>Lastet, ${String(derived.pressureDraft).replace(".",",")} m</strong>
          <div class="readout"><span>Største skjærkraft</span><strong>${(Math.max(...actions.field.map(p=>Math.abs(p.shearN)))/1000).toFixed(0)} kN</strong></div>
          <div class="readout"><span>Største bøyemoment</span><strong>${(Math.max(...actions.field.map(p=>Math.abs(p.momentNm)))/1000).toFixed(0)} kN·m</strong></div>`;
      }
      renderWorkspace(`<main class="workspace" id="main" tabindex="-1" data-view="${engineeringMode.toLowerCase()}">
        ${engineeringBarHTML(Boolean(girder||actions))}
        <section class="viewport"><div id="engineering-scene" class="engineering-scene"></div>
          <div class="hud">${actions?"Beregningsskroget":"Bøyespenning i skroget"}</div>
          ${model.vessel?vesselNoteHTML(model.vessel,"ready"):""}
          ${girder?`<div class="hull-fem-3d-legend" id="girder-3d-legend">
            <strong>Bøyespenning langs skipet</strong>
            <div class="hull-fem-gradient"></div>
            <span>Blå −${(girder.maxStressPa/1e6).toFixed(2)} MPa ·
              rød +${(girder.maxStressPa/1e6).toFixed(2)} MPa</span>
          </div>`:""}
        </section>
        <aside class="inspector">
          <label class="engineering-girder-axis"><input id="girder-axis-confirm"
            type="checkbox" ${girderForm.axisConfirmed?"checked":""}>
            X går langs skipet, og målene er i meter.</label>
          ${panel.inspector}
        
          <details class="about-case"><summary>Om modellen</summary>
          <div class="tree-label">Metode</div>
          <div class="tree-row selected"><span>⌗</span>Euler–Bernoulli-bjelke</div>
          <div class="tree-label">Mål</div>
          <div class="tree-row">X: ${bounds.min[0].toFixed(2)}–${bounds.max[0].toFixed(2)} m</div>
          <div class="tree-row">Z: ${bounds.min[2].toFixed(2)}–${bounds.max[2].toFixed(2)} m</div>
          <div class="tree-label">Opplagring</div>
          <div class="tree-row">${girder?.buoyancyTransfer?(girder.supportModel==="floating-equilibrium"?"Flytende, uten krefter i opplagrene":"Fast og glidende opplager"):"To opplagere, bare tyngde"}</div>
          <div class="tree-label">Bruk</div>
          <div class="tree-row"><strong>Til læring og overslag, ikke godkjent for dimensjonering</strong></div>
        </details></aside>
        <section class="results"><div class="results-summary">${panel.summary}</div>
          ${panel.results}</section>
      </main>`);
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
      }):actions?engineeringCaseReport({
        modelConfig:model,modelDocument:documentModel,mode:"Structure",
        method:{name:"Euler-Bernoulli-bjelke",scope:"skjærkraft og bøyemoment i stille vann, uten spenning og nedbøyning"},
        inputs:{hullMassTonnes:derived.hullMassTonnes,cg:derived.cg,draft:derived.pressureDraft,massStations:derived.massProfileText},
        results:{field:actions.field},
        assumptions:["utstrekningen til vektgruppene er antatt","dødvekten og plasseringen av den er antatt"]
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
        if(!model.vessel){
          hullMassText=girderForm.hullMassTonnes;
          hydroPointWeightsText=girderForm.pointText;
          hullAreaLoadsText=girderForm.areaText;
          [hydroLcg,hydroTcg,hydroKg]=girderForm.cg.map(String);
          hydroPointWeightSummary=null;hydroPointBaseline=null;
        }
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
              "−"+(legend.maxMPa).toFixed(2)+" MPa til +"+(legend.maxMPa).toFixed(2)+" MPa"+
              "";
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
          if(viewport)viewport.textContent="3D-visningen virker ikke: "+norwegianMessage(error);
        });
    }catch(error){
      if(renderId!==engineeringRenderId)return;
      renderWorkspace(`<main class="study">
        <section class="study-main"><h1>Bjelken kan ikke vises</h1>
          <p>${norwegianMessage(error).replace(/[&<>]/g,"")}</p></section>
        </main>`);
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
        renderWorkspace(blockedEngineeringWorkspaceHTML(documentModel,"Structure",capability));
        bindBlockedEngineeringWorkspace(documentModel,renderId,"Structure",capability);
        return;
      }

      const fixture=await loadStructureFixture();
      if(renderId!==engineeringRenderId)return;
      const structure=structurePanelHTML(fixture,{loadFy:structureLoadKn*1000,loadPosition:structureLoadPosition});
      const caseModel=structure.model;
      renderWorkspace(`<main class="workspace" id="main" tabindex="-1" data-view="${engineeringMode.toLowerCase()}">
        ${engineeringBarHTML(true)}
        <section class="viewport">${structure.viewport}<div class="hud">2D-ramme</div></section>
        <aside class="inspector">${structure.inspector}
          <details class="about-case"><summary>Om modellen</summary>
          <div class="tree-label">Noder</div>
          ${caseModel.nodes.map(node=>`<div class="tree-row"><span>○</span>${node.id} <span class="muted">(${node.x}, ${node.y})</span></div>`).join("")}
          <div class="tree-label">Elementer</div>
          ${caseModel.elements.map(element=>`<div class="tree-row"><span>─</span>${element.id} <span class="muted">${element.n1}→${element.n2}</span></div>`).join("")}
        </details></aside>
        <section class="results"><div class="results-summary">${structure.summary}</div>${structure.results}</section>
      </main>`);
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
          frameStage.textContent="3D-visningen virker ikke. "+plainError(error)+" Bruk 2D-tegningen.";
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
        '<button type="button" class="btn" id="structure-show-girder">Regn på hele skroget</button>');
      app.querySelector("#structure-show-girder")?.addEventListener("click",()=>{
        structureMode="girder";girderRunRequested=false;engineeringPage();
      });
      app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
      for(const id of ["#structure-load","#structure-load-position"]){
        app.querySelector(id)?.addEventListener("change",()=>{
          structureLoadKn=Number(app.querySelector("#structure-load")?.value)||0;
          // Keep the load on the beam: a typed value outside it must not replace the view with an error.
          const field=app.querySelector("#structure-load-position");
          structureLoadPosition=Math.min(Number(field?.max)||0,Math.max(0,Number(field?.value)||0));
          engineeringPage();
        });
      }
    }catch(error){
      if(renderId!==engineeringRenderId)return;
      renderWorkspace(engineeringErrorHTML("Noe gikk galt i styrkeberegningen",error));
      bindEngineeringErrorView();
    }
    return;
  }

  if(model.vessel&&(engineeringMode==="Resistance"||engineeringMode==="Propulsion")){
    await vesselWorkspace(renderId);
    return;
  }

  if(engineeringMode==="Resistance"){
    try{
      const capability=analysisCapability(model,"resistance");
      if(!capability.enabled){
        const documentModel=await getEngineeringDocument();
        if(renderId!==engineeringRenderId)return;
        renderWorkspace(blockedEngineeringWorkspaceHTML(documentModel,"Resistance",capability));
        bindBlockedEngineeringWorkspace(documentModel,renderId,"Resistance",capability);
        return;
      }

      const fixture=model.resistanceFromHull
        ?await hullResistanceCase(await getEngineeringDocument(),{draft:hydroDraft,
          density:Number(model.hydro?.density)||1025,...model.resistanceFromHull,speedKnots:resistanceSpeedKn})
        :await loadResistanceFixture();
      if(renderId!==engineeringRenderId)return;
      const resistance=resistancePanelHTML(fixture,{speedKnots:resistanceSpeedKn});
      renderWorkspace(`<main class="workspace" id="main" tabindex="-1" data-view="${engineeringMode.toLowerCase()}">
        ${engineeringBarHTML(true)}
        <section class="viewport">${resistance.viewport}<div class="hud">Friksjonsmotstand</div></section>
        <aside class="inspector">${resistance.inspector}
          <details class="about-case"><summary>Om modellen</summary>
          <div class="tree-label">Metode</div>
          <div class="tree-row selected"><span>≈</span>Friksjonslinjen ITTC-1957</div>
          <div class="tree-label">Tall inn</div>
          <div class="tree-row"><span>L</span>Lengde <span class="muted">${fixture.length} m</span></div>
          <div class="tree-row"><span>S</span>Våt flate <span class="muted">${fixture.wettedSurface} m²</span></div>
        </details></aside>
        <section class="results"><div class="results-summary">${resistance.summary}</div>${resistance.results}</section>
      </main>`);
      bindNav();
      bindEngineeringModelSelector();
      bindEngineeringCaseExport(engineeringCaseReport({
        modelConfig:model,
        mode:"Resistance",
        capability,
        method:{name:"Friksjonslinjen ITTC-1957",scope:"frictional resistance only"},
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
        resistanceSpeedKn=Math.max(0,Number(event.target.value)||0);
        engineeringPage();
      });
    }catch(error){
      if(renderId!==engineeringRenderId)return;
      renderWorkspace(engineeringErrorHTML("Noe gikk galt i motstandsberegningen",error));
      bindEngineeringErrorView();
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
      if(model.thrusters==="t200"){
        const panel=t200PanelHTML(t200Layout(documentModel),t200Input,{draft:hydroDraft});
        renderWorkspace(`<main class="workspace" id="main" tabindex="-1" data-view="propulsion">
          ${engineeringBarHTML(true)}
          <section class="viewport"><div id="engineering-scene" class="engineering-scene"></div><div class="hud">Thrusterne</div></section>
          <aside class="inspector">${panel.inspector}</aside>
          <section class="results"><div class="results-summary">${panel.summary}</div>${panel.results}</section>
        </main>`);
        bindNav();bindEngineeringModelSelector();mountWorkspaceResultsResize(app.querySelector(".workspace"));
        bindEngineeringCaseExport(engineeringCaseReport({modelConfig:model,modelDocument:documentModel,mode:"Propulsion",capability,
          method:{name:"T200 standard thrust, force balance and ideal actuator disk",scope:"published values, not measured"},
          inputs:{...t200Input,thrustN:panel.thrust,draft:hydroDraft},results:panel.result,
          assumptions:["thrusters angled 45 degrees","no duct or installation losses"]}));
        app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
        for(const key of ["volts","thrust","mode","inflow"])app.querySelector("#t200-"+key)?.addEventListener("change",event=>{
          t200Input={...t200Input,[key]:event.target.value};
          if(key==="volts")t200Input.thrust="";
          engineeringPage();
        });
        mountModelScene(app.querySelector("#engineering-scene"),documentModel,{showSidebar:false}).then(handle=>{
          if(renderId!==engineeringRenderId){handle.cleanup();return}
          engineeringCleanup=handle.cleanup;
        }).catch(error=>{
          const target=app.querySelector("#engineering-scene");
          if(target)target.textContent="3D-visningen virker ikke: "+norwegianMessage(error);
        });
        return;
      }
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

      if(!capability.enabled&&!sourceThruster){
        renderWorkspace(blockedEngineeringWorkspaceHTML(documentModel,"Propulsion",capability));
        bindBlockedEngineeringWorkspace(documentModel,renderId,"Propulsion",capability);
        return;
      }
      if(!capability.enabled||sourceThruster&&!hasForceModel){
        const ratedPower=Number(sourceCase.ratedPowerKw);
        renderWorkspace(`<main class="workspace" id="main" tabindex="-1" data-view="${engineeringMode.toLowerCase()}">
          ${engineeringBarHTML(true)}
          <section class="viewport"><div id="engineering-scene" class="engineering-scene"></div><div class="hud">Propulsjon</div></section>
          <aside class="inspector">
            <h3>${sourceThruster?.metadata?.viewerGroup?.split(" / ").pop()||sourceThruster?.name||"Propulsjon"}</h3>
            <div class="readout"><span>Type</span><strong>${sourceSemantic?.subtype||"thruster"}</strong></div>
            <div class="readout"><span>Merkeeffekt</span><strong>${Number.isFinite(ratedPower)?ratedPower+" kW":"—"}</strong></div>
            <div class="readout"><span>ID i filen</span><strong>${sourceThruster.sourceObjectId||"—"}</strong></div>
            <div class="readout"><span>Skyvekraft</span><strong class="status-warn">${hasForceModel?"Configured":"Mangler"}</strong></div>
            <p class="muted hydro-note">${capability.reason||"Modellen viser hvor thrusteren står, men ikke hvor stor skyvekraften er."}</p>
            ${capability.requirements?.length?`<div class="engineering-requirements"><strong>Dette trengs først</strong><ul>${capability.requirements.map(item=>`<li>${item}</li>`).join("")}</ul></div>`:""}
          
          <details class="about-case" open><summary>Om modellen</summary>
            <div class="tree-label">Thrustere</div>
            ${thrusterRowsHTML(thrusters,sourceThruster)}
          </details></aside>
          <section class="results"><div class="results-summary"><strong>Kan ikke regnes ut ennå</strong><div class="readout"><span>Årsak</span><strong>Skyvekraften mangler</strong></div></div>
            <div class="engineering-empty-analysis"><strong>Ingen skyvekraft å vise</strong><p>Modellen må ha skyvekraft, diameter og retning for hver thruster før dette kan regnes.</p></div>
          </section>
        </main>`);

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
          warnings:[capability.reason||"Thrusteren mangler skyvekraft."]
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
          if(target)target.innerHTML=stateMessage({kind:"error",title:"3D-visningen virker ikke",text:norwegianMessage(error)});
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
          inflowSpeed:Number(sourceCase.inflowSpeed??fixture.inflowSpeed),
          ...(model.id===LOCAL_HYDRO_MODEL_ID&&!sourceThruster
            ?{notes:"Tallene i feltene er et eksempel og kommer ikke fra skroget ditt. Skriv inn skyvekraft, innstrømning og diameter. Blader, turtall, kavitasjon og samspill med skroget er ikke med."}:{})
        },
        {
          thrustKn:propulsionThrustKn,
          inflowSpeed:propulsionInflow,
          diameter:propulsionDiameter,
          system
        }
      );

      renderWorkspace(`<main class="workspace" id="main" tabindex="-1" data-view="${engineeringMode.toLowerCase()}">
        ${engineeringBarHTML(true)}
        <section class="viewport">${propulsion.viewport}<div class="hud">${sourceThruster?.name||"Propulsjon"}</div></section>
        <aside class="inspector">${propulsion.inspector}
          <details class="about-case" open><summary>Om modellen</summary>
          <div class="tree-label">Thrustere</div>
          ${thrusters.length?thrusters.map(component=>{const semantic=componentSemantic(component);return `<div class="tree-row ${component.id===sourceThruster?.id?"selected":""}" data-propulsion-component="${component.id}"><span>◎</span><span class="tree-row-copy">${component.name}<small>${semantic.subtype||semantic.role}</small></span></div>`}).join(""):'<div class="tree-row"><span>○</span>Ingen thruster i modellen</div>'}
          <div class="tree-label">Metode</div>
          <div class="tree-row selected"><span>≈</span>Ideell propellskive</div>
          <div class="tree-row"><span>Σ</span>Kraft og moment på skroget <span class="muted">${system?.thrusters.length||0} thruster(e)</span></div>
          <div class="tree-label">Fra modellen</div>
          <div class="tree-row"><span>D</span>Diameter <span class="muted">${sourceCase.diameter??"–"} m</span></div>
          <div class="tree-row"><span>→</span>Retning <span class="muted">${Array.isArray(sourceCase.axis)?sourceCase.axis.join(", "):"ikke satt"}</span></div>
          
        </details></aside>
        <section class="results"><div class="results-summary">${propulsion.summary}</div>${propulsion.results}</section>
      </main>`);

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
        propulsionThrustKn=Math.max(0,Number(app.querySelector("#propulsion-thrust")?.value)||0);
        propulsionInflow=Math.max(0,Number(app.querySelector("#propulsion-inflow")?.value)||0);
        const typed=Number(app.querySelector("#propulsion-diameter")?.value);
        propulsionDiameter=typed>0?typed:Number(sourceCase.diameter??fixture.diameter);
        engineeringPage();
      };
      app.querySelector("#propulsion-thrust")?.addEventListener("change",rerun);
      app.querySelector("#propulsion-inflow")?.addEventListener("change",rerun);
      app.querySelector("#propulsion-diameter")?.addEventListener("change",rerun);
    }catch(error){
      if(renderId!==engineeringRenderId)return;
      renderWorkspace(engineeringErrorHTML("Noe gikk galt i propulsjonsberegningen",error));
      bindEngineeringErrorView();
    }
    return;
  }

  if(!engineeringDocument){
    const fallback=configuredComponents||[];
    renderWorkspace(`<main class="workspace" id="main" tabindex="-1" data-view="${engineeringMode.toLowerCase()}">
      ${engineeringBarHTML(null)}
      <section class="viewport">${stateMessage({kind:"loading",title:"Henter modellen",text:model.sourcePath})}</section>
      <aside class="inspector"><h3>Modell</h3><p class="muted">Leser delene i modellen…</p></aside>
      <section class="results"><div class="results-summary"><strong>Henter modellen</strong></div><div class="chart"></div></section>
    </main>`);
    bindNav();
    bindEngineeringModelSelector();
    app.querySelectorAll("[data-engineering-mode]").forEach(button=>button.onclick=()=>go(engineeringModeRoute(button.dataset.engineeringMode)));
    getEngineeringDocument()
      .then(()=>{if(renderId===engineeringRenderId)engineeringPage()})
      .catch(error=>{
        if(renderId!==engineeringRenderId)return;
        const viewport=app.querySelector(".viewport");
        if(viewport)viewport.innerHTML=`<pre class="code-view">Modellen kunne ikke hentes: ${norwegianMessage(error)}</pre>`;
      });
    return;
  }

  // Modell lists the parts of the full ship; the calculations use the closed hull.
  const documentModel=model.vessel&&engineeringMode==="Model"
    ?vesselDisplay(engineeringDocument).shown||engineeringDocument:engineeringDocument;
  const sceneDocument=sceneDocumentFor(engineeringDocument);
  const uiComponents=documentModel.components;
  const diagnostics=analyzeModelDiagnostics(documentModel);
  const semanticInfo=semanticSummary(documentModel);
  const selected=uiComponents.find(c=>c.id===selectedComponentId)||uiComponents.find(c=>c.geometry)||uiComponents[0];
  const selectedSemantic=selected?componentSemantic(selected):null;
  const selectedDiagnostics=diagnostics.components.find(item=>item.componentId===selected?.id)||null;
  if(selected&&!selectedComponentId)selectedComponentId=selected.id;

  let hydro=null;
  let engineeringReport=null;
  let submerged=null;
  if(engineeringMode==="Hydro"&&model.submerged){
    submergedInput||={water:"sea",mass:model.submerged.mass,cgX:""};
    const parts=submergedParts(documentModel,model.submerged);
    hydro=submergedPanelHTML(parts,model.submerged,submergedInput);
    hydro.submerged=parts;
    submerged=parts;
    engineeringReport=engineeringCaseReport({modelConfig:model,modelDocument:documentModel,mode:"Hydro",
      capability:analysisCapability(model,"hydro"),
      method:{name:"sealed housing plus material volume of flooded parts",scope:"wholly submerged"},
      inputs:{...submergedInput},results:{parts,trim:hydro.trim},
      warnings:["Computed from the CAD model, not measured. The prototype is not built or tested."]});
  }else if(engineeringMode==="Hydro"){
    const config=model.hydro||{};
    const capability=analysisCapability(model,"hydro");
    if(!capability.enabled||config.enabled===false){
      const reason=capability.reason||config.reason||"Hydrostatikk er ikke satt opp for denne modellen.";
      const requirements=capability.requirements?.length
        ?`<div class="engineering-requirements"><strong>Dette trengs først</strong><ul>${capability.requirements.map(item=>`<li>${item}</li>`).join("")}</ul></div>`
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
        inspector:`<h3>Hydrostatikk er ikke klar</h3>
          <div class="geometry-warning"><strong>${capabilityLabel(capability)}</strong><span>${reason}</span></div>
          <div class="readout"><span>Modell</span><strong>${documentModel.name}</strong></div>
          <div class="readout"><span>Mål</span><strong>Bare til visning</strong></div>
          <p class="muted hydro-note">Du kan se på modellen, men hydrostatikken mangler det som står under.</p>
          ${requirements}`,
        summary:`<strong>Ikke klar ennå</strong><div class="readout"><span>Status</span><strong class="status-warn">${capabilityLabel(capability)}</strong></div>`,
        results:`<div class="engineering-empty-analysis"><strong>Ingen resultat å vise</strong><p>${reason}</p></div>`,
        draft:Number(config.defaultDraft)||0,
        density:Number(config.density)||1025,
        waterlinePercent:0
      };
    }else{
    const minWaterline=Number(config.minDraft??0);
    const maxWaterline=Number(config.maxDraft??10);
    if(config.cases&&hydroCaseId===null)applyLoadCase(config.cases.find(item=>item.id===config.defaultCase));
    hydroDraft=Math.min(maxWaterline,Math.max(minWaterline,Number.isFinite(hydroDraft)?hydroDraft:minWaterline));
    const samples=Math.max(3,Number(config.curveSamples??9));
    const density=Number(config.density)||1025;
    let hydroValidation=null;
    try{
      hydroValidation=await validateHydroAsync(documentModel);
      if(renderId!==engineeringRenderId)return;
      if(!hydroValidation.passed)throw new Error("Skroget besto ikke kontrollen");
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
              minHeel:-(Number(config.gzMaxHeel)||30),
              maxHeel:Number(config.gzMaxHeel)||30,
              step:5,
              tolerance:1e-9,
              maxIterations:80
            });
            return {value,error:null};
          }catch(error){
            return {value:null,error:norwegianMessage(error)};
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
            return {value:null,error:norwegianMessage(error)};
          }
        })();
      }

      if(targetVolume){
        solvePromise=solveHydroDraftAsync(documentModel,targetVolume,{
          minWaterline,maxWaterline,tolerance:1e-7,maxIterations:60
        }).then(value=>({value,error:null})).catch(error=>({value:null,error:norwegianMessage(error)}));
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
          hydroPointError="GM med last kunne ikke regnes ut: "+norwegianMessage(error);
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
      hydro.sceneSource=attitudeState?.value?"Beregnet stilling":solvedState?.value?"Beregnet dypgang":"Vannlinje";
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
      const safeMessage=norwegianMessage(error).replace(/[&<>"]/g,char=>({
        "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"
      }[char]));
      hydro={
        inspector:invalidHull
          ?`<h3>Kontroll av skroget</h3>${hydroPreflightHTML(hydroValidation)}`
          :`<h3>Noe gikk galt</h3><p class="hydro-solve-error">${safeMessage}</p>`,
        summary:invalidHull?"<strong>Skroget må repareres</strong>":"<strong>Kan ikke regnes ut</strong>",
        results:invalidHull?`<div class="engineering-empty-analysis"><strong>Ingen resultat</strong><p>Trykk «Tett modellen», eller velg andre flater.</p></div>`:"",
        draft:hydroDraft,density:Number(model.hydro?.density)||1025,waterlinePercent:0
      };
      engineeringReport=engineeringCaseReport({
        modelConfig:model,modelDocument:documentModel,mode:"Hydro",capability,
        method:{name:invalidHull?"geometry preflight gate":"hydro analysis error",scope:"no unvalidated output"},
        inputs:{draft:hydroDraft,density},
        results:{status:invalidHull?"blocked-invalid-hull":"error",
          geometryValidation:hydroValidation},
        warnings:invalidHull?hydroValidation.errors:[norwegianMessage(error)]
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
    .map(([role,count])=>`${roleLabel(role)} ${count}`).join(", ")||"ingen";
  const importedControls=model.id===LOCAL_HYDRO_MODEL_ID?`<section class="hydro-import-controls">
    <h3>Skroget du åpnet</h3>
    <p class="muted">Velg flatene som ligger i vannet. Ta ikke med utstyr, tanker eller flater inne i skroget. Sjekk også enheten og hvilken akse som er opp, øverst på siden. Høyden z = 0 settes i bunnen av modellen, så dypgang og KG måles derfra.</p>
    <div class="hydro-import-surfaces">${uiComponents.filter(c=>c.geometry).map(c=>`<label>
      <input type="checkbox" data-hydro-import-part="${c.id}" ${c.metadata?.hydro===true?"checked":""}>
      <span>${c.name}</span>
    </label>`).join("")}</div>
    <button type="button" class="btn" id="engineering-confirm-import" ${model.analysisCapabilities.hydro.enabled?"disabled":""}>${model.analysisCapabilities.hydro.enabled?"Enhet og akse er bekreftet":"Bekreft enhet og akse"}</button>
    <div class="hydro-import-repair">
      <strong>Tett modellen</strong>
      <p class="muted">Lukker glipper, åpent dekk og hekk, snur flater, speiler halve skrog og fjerner innvendige flater. Du ser før og etter, og kan angre.</p>
      <button type="button" class="btn" id="engineering-seal">Tett modellen</button>
      ${importedHydroBeforeRepair?`<button type="button" class="btn" id="engineering-undo-mesh-repair">Angre tettingen</button>
        <button type="button" class="btn" id="engineering-export-mesh-repair">Last ned skroget som STL (meter)</button>`:""}
      <p id="engineering-mesh-repair-status" class="muted" role="status" aria-live="polite">${escCourse(importedHydroRepairNotice)}</p>
    </div>
    <small>Kontrollen sier at flaten er lukket, ikke at skroget er riktig eller stabilt.</small>
  </section>`:"";
  const loadCaseBlock=engineeringMode==="Hydro"&&model.loadCase&&hydro?.particulars
    ?loadCaseHTML(model.loadCase,loadCase.input,loadCase.result,loadCase.error):"";
  if(loadCaseBlock&&loadCase.result?.state){hydro.sceneState=loadCase.result.state;hydro.sceneSource="Lastetilfellet"}
  const loadCases=engineeringMode==="Hydro"&&hydro&&model.hydro?.cases?hydroCasesHTML(model.hydro,hydroCaseId):"";
  const inspector=importedControls+loadCaseBlock+loadCases+(hydro?hydro.inspector+(hydro.particulars?`
    <section class="hydro-sac-tools">
      <h3>Snittarealkurve (SAC)</h3>
      <p class="muted">Areal under vannlinjen, snitt for snitt langs skroget.</p>
      <button type="button" class="btn" id="engineering-sac-run">Lag kurven</button>
      <div id="engineering-sac-result" role="status" aria-live="polite"></div>
    </section>`:""):`
    <h3>Valgt del</h3>
    <div class="readout"><span>Del</span><strong id="prop-component">${selected?.name||"—"}</strong></div>
    <div class="readout"><span>Rolle</span><strong id="prop-role">${roleLabel(selectedSemantic?.subtype||selectedSemantic?.role||selected?.type)}</strong></div>
    <div class="readout"><span>System</span><strong id="prop-subsystem">${roleLabel(selectedSemantic?.subsystem)}</strong></div>
    <div class="readout"><span>ID i filen</span><strong id="prop-source">${selected?.sourceObjectId||"—"}</strong></div>
    <div class="readout"><span>Enhet i filen</span><strong>${UNIT_LABELS[documentModel.unit]||documentModel.unit}</strong></div>
    ${selectedDiagnostics?`
      <div class="readout"><span>Trekanter</span><strong>${selectedDiagnostics.triangleCount}</strong></div>
      <div class="readout"><span>Lukket flate</span><strong class="${selectedDiagnostics.watertight?"status-ok":"status-warn"}">${selectedDiagnostics.watertight?"Ja":"Nei"}</strong></div>
      <div class="readout"><span>Åpne kanter</span><strong>${selectedDiagnostics.boundaryEdges}</strong></div>
      <div class="readout"><span>Kanter med feil</span><strong>${selectedDiagnostics.nonManifoldEdges}</strong></div>
      <div class="readout"><span>Trekanter uten areal</span><strong>${selectedDiagnostics.degenerateTriangles}</strong></div>
    `:""}`);
  const summary=hydro?hydro.summary:`
    <strong>Modellen</strong>
    <div class="readout"><span>Deler</span><strong>${semanticInfo.components}</strong></div>
    <div class="readout"><span>Deler med form</span><strong>${semanticInfo.geometryComponents}</strong></div>
    <div class="readout"><span>Roller</span><strong class="semantic-summary">${semanticRoleText}</strong></div>
    <div class="readout"><span>Trekanter</span><strong>${diagnostics.triangles}</strong></div>
    <div class="readout"><span>Flate</span><strong class="${diagnostics.watertight?"status-ok":"status-warn"}">${diagnostics.watertight?"Lukket":"Har åpninger"}</strong></div>
${model.vessel?`<p class="muted hydro-note">${model.vessel.hull.note}</p>`:""}
    <div class="readout"><span>Mål</span><strong>${diagnostics.bounds.size.map(v=>v.toFixed(3)).join(" × ")} m</strong></div>
    <div class="readout"><span>Filtype</span><strong>${documentModel.format}</strong></div>`;
  const resultContent=hydro?hydro.results:partsTableHTML(diagnostics);
  // Waterline is now an actual 3D surface/mesh contour, never a viewport-positioned CSS line.

  const tree=`<input id="component-filter" aria-label="Søk etter en del" placeholder="Søk etter en del"><div class="tree-label">Deler</div>
      <div id="component-tree">${uiComponents.map(component=>{
        const semantic=componentSemantic(component);
        const semanticLabel=semantic.subtype||semantic.role||component.type;
        const searchable=[component.name,semantic.role,semantic.subtype,semantic.subsystem,...semantic.tags].filter(Boolean).join(" ").toLowerCase();
        return `<div class="tree-row ${component.id===selectedComponentId?"selected":""}" data-component="${component.id}" data-component-name="${searchable}" style="padding-left:${8+depthFor(component,uiComponents)*16}px"><span class="tree-role-icon">${engineeringRoleIcon(component)}</span><span class="tree-row-copy">${component.name}<small>${roleLabel(semanticLabel)}${semantic.subsystem?` · ${roleLabel(semantic.subsystem)}`:""}</small></span></div>`;
      }).join("")}</div>
    `;
  renderWorkspace(`<main class="workspace" id="main" tabindex="-1" data-view="${engineeringMode.toLowerCase()}">
    ${engineeringBarHTML(true)}
    ${engineeringMode==="Model"?`<aside class="tree">${tree}</aside>`:""}
    <section class="viewport"><div id="engineering-scene" class="engineering-scene"></div><div class="hud">${engineeringMode==="Hydro"?(model.submerged?"Oppdriftssenter":"Vannlinje"):pickedComponentId?"Valgt: "+(selected?.name||"—"):"Trykk på en del for å velge den"}</div>${vesselNoteFor(engineeringDocument)}</section>
    <aside class="inspector">${inspector}
      ${(engineeringMode==="Hydro"||engineeringMode==="Model")&&!model.submerged?
        `<section class="engineering-waterline-controls">
          <strong>Vannlinje</strong>
          <label>Høyde Z (m) <input id="engineering-water-z" type="number" step=".1" value="0"></label>
          <label><input id="engineering-water-show" type="checkbox" checked> Vis vannflaten</label>
          <span id="engineering-water-status" role="status">Henter 3D hull intersection…</span>
          <small>Vannflaten her er bare til å se på.</small>
        </section><div id="engineering-wave-tools"></div>`:""}
    
          ${engineeringMode==="Model"?"":`<details class="about-case"><summary>Deler</summary>${tree}</details>`}</aside>
    <section class="results"><div class="results-summary">${summary}</div>${resultContent}</section>
  </main>`);

  bindNav();
  mountWorkspaceResultsResize(app.querySelector(".workspace"));
  bindEngineeringModelSelector();
  bindEngineeringCaseExport(engineeringReport);
  for(const [id,key] of [["water","water"],["mass","mass"],["cg","cgX"]])
    app.querySelector("#submerged-"+id)?.addEventListener("change",event=>{
      submergedInput={...submergedInput,[key]:event.target.value};engineeringPage();
    });
  if(model.loadCase){
    const read=()=>{for(const key of ["mass","vcg","lcg","tcg"])loadCase.input[key]=app.querySelector("#loadcase-"+key)?.value??""};
    const solve=async()=>{
      const mine=model;loadCase.error="";loadCase.result=null;
      try{
        const result=await solveLoadCase(documentModel,loadCase.input,{density:Number(model.hydro?.density)||1025,maxDraft:Number(model.hydro?.maxDraft)});
        if(model!==mine)return;
        loadCase.result=result;
        // The rest of the view follows the same load: draft, GM and the GZ curve.
        hydroDraft=result.draft;
        hydroTargetTonnes=String(result.mass/1000);
        hydroKg=String(result.centre[2]);hydroLcg=String(result.centre[0]);hydroTcg=String(result.centre[1]);
        hydroAttitudeAction="";hydroGzRequested=true;
      }catch(error){loadCase.error=norwegianMessage(error)}
      if(model===mine)engineeringPage();
    };
    app.querySelector("#loadcase-run")?.addEventListener("click",event=>{event.currentTarget.disabled=true;read();solve()});
    app.querySelector("#loadcase-example")?.addEventListener("click",()=>{loadCase.input={...model.loadCase.example};solve()});
  }
  app.querySelector("#hydro-pressure-run")?.addEventListener("click",async event=>{
    const button=event.currentTarget;
    const target=app.querySelector("#hydro-pressure-result");
    if(!target)return;
    button.disabled=true;
    target.textContent="Regner ut trykket…";
    try{
      const integration=await integrateHullPressureAsync(documentModel,{
        waterline:Number(hydro.draft),densityKgM3:Number(hydro.density),
        maxTriangles:160000,sections:24
      });
      if(renderId!==engineeringRenderId||!button.isConnected||!target.isConnected)return;
      target.innerHTML=hydroPressureResultHTML(integration);
    }catch(error){
      if(renderId===engineeringRenderId&&target.isConnected){
        target.textContent="Trykket kunne ikke regnes ut: "+norwegianMessage(error);
      }
    }finally{
      if(button.isConnected)button.disabled=false;
    }
  });

  app.querySelector("#engineering-sac-run")?.addEventListener("click",async event=>{
    const button=event.currentTarget;
    const result=app.querySelector("#engineering-sac-result");
    if(!result)return;
    button.disabled=true;result.textContent="Regner ut snittene…";
    try{
      const documentModel=await getEngineeringDocument();
      if(!button.isConnected)return;
      const include=createHydroInclude(documentModel);
      const validation=validateHydroModel(documentModel,{include});
      if(!validation.passed)throw new Error("Skroget må være kontrollert først");
      const prepared=prepareHydroModel(documentModel,{include});
      const sac=sectionalAreaCurve(prepared,{draft:Number(hydroDraft),stations:31});
      result.innerHTML=sacCurvePanelHTML(sac);
      result.querySelector("#engineering-sac-export")?.addEventListener("click",()=>{
        downloadTextFile(sacCSV(sac),"sectional-area-curve.csv");
      });
    }catch(error){
      if(result.isConnected)result.textContent="Kurven kunne ikke lages: "+norwegianMessage(error);
    }finally{if(button.isConnected)button.disabled=false}
  });

  app.querySelectorAll("[data-hydro-import-part]").forEach(input=>input.addEventListener("change",()=>{
    if(!importedHydroDocument||model.id!==LOCAL_HYDRO_MODEL_ID)return;
    const selected=[...app.querySelectorAll("[data-hydro-import-part]:checked")].map(node=>node.dataset.hydroImportPart);
    importedHydroDocument=withHydroSurfaceSelection(importedHydroDocument,selected);
    engineeringDocument=importedHydroDocument;
    engineeringDocumentPromise=Promise.resolve(importedHydroDocument);
    hydroCurveCache={model:null,data:null};
    hydroGzRequested=false;hydroAttitudeAction="";
    engineeringPage();
  }));

  const useImported=(document,notice)=>{
    importedHydroDocument=document;
    importedHydroRepairNotice=notice;
    engineeringDocument=importedHydroDocument;
    engineeringDocumentPromise=Promise.resolve(importedHydroDocument);
    for(const name of ["hydro","resistance","propulsion"])model.analysisCapabilities[name].enabled=false;
    model.analysisCapabilities.hydro.status="velg enhet og akse";
    selectedComponentId=pickedComponentId=null;
    hydroCurveCache={model:null,data:null};hydroGzRequested=false;hydroAttitudeAction="";
    // The draft follows the new height of the hull.
    const bounds=analyzeModelDiagnostics(document).bounds;
    model.hydro.minDraft=bounds.min[2];model.hydro.maxDraft=bounds.max[2];
    hydroDraft=model.hydro.defaultDraft=(bounds.min[2]+bounds.max[2])/2;
    engineeringPage();
  };
  app.querySelector("#engineering-seal")?.addEventListener("click",()=>{
    if(!importedHydroDocument||model.id!==LOCAL_HYDRO_MODEL_ID)return;
    const original=importedHydroDocument;
    let ids=selectedHydroSurfaceIds(original);
    // Nothing chosen yet: a broken file is often many loose surfaces, so take them all.
    if(!ids.length)ids=original.components.filter(c=>c.geometry).map(c=>c.id);
    openSealingDialog({modelDocument:original,selectedIds:ids,fileName:model.label,mountScene:mountModelScene,
      downloadBlob:(blob,name)=>downloadTextFile(blob,name,blob.type),
      onAccept:sealed=>{
        if(importedHydroDocument!==original||model.id!==LOCAL_HYDRO_MODEL_ID)return;
        importedHydroBeforeRepair=original;
        useImported(sealed,"Det tettede skroget er tatt i bruk. Bekreft enhet og akse.");
      }});
  });
  app.querySelector("#engineering-undo-mesh-repair")?.addEventListener("click",()=>{
    if(!importedHydroBeforeRepair)return;
    const before=importedHydroBeforeRepair;
    importedHydroBeforeRepair=null;
    useImported(before,"Skroget er tilbake slik det var.");
  });
  app.querySelector("#engineering-export-mesh-repair")?.addEventListener("click",()=>{
    if(!importedHydroDocument||!importedHydroBeforeRepair)return;
    const soup=worldSoup(importedHydroDocument,selectedHydroSurfaceIds(importedHydroDocument));
    downloadTextFile(new Blob([sealedSTL(soup)],{type:"model/stl"}),"tettet-skrog-meter.stl","model/stl");
  });
  app.querySelector("#engineering-confirm-import")?.addEventListener("click",()=>{
    if(model.id!==LOCAL_HYDRO_MODEL_ID)return;
    model.analysisCapabilities.hydro={enabled:true,status:"exploratory · geometry-only",
      reason:"User-confirmed axes and units. Hull source, surface isolation and loading condition are not independently validated."};
    model.analysisCapabilities.resistance={enabled:true,status:"friction only"};
    model.analysisCapabilities.propulsion={enabled:true,status:"example values"};
    model.resistanceFromHull={speedKnots:resistanceSpeedKn,note:"Skroget du åpnet."};
    if(importedHydroRepairNotice)importedHydroRepairNotice=importedHydroRepairNotice.replace(" Bekreft enhet og akse.","");
    engineeringPage();
  });
  let sceneHandle=null;
  const updateSelection=component=>{
    if(!component)return;
    selectedComponentId=pickedComponentId=component.id;
    app.querySelectorAll("[data-component]").forEach(row=>row.classList.toggle("selected",row.dataset.component===component.id));
    const semantic=componentSemantic(component);
    const name=app.querySelector("#prop-component");
    const role=app.querySelector("#prop-role");
    const subsystem=app.querySelector("#prop-subsystem");
    const source=app.querySelector("#prop-source");
    if(name)name.textContent=component.name;
    if(role)role.textContent=roleLabel(semantic.subtype||semantic.role||component.type);
    if(subsystem)subsystem.textContent=roleLabel(semantic.subsystem);
    if(source)source.textContent=component.sourceObjectId||"—";
    const hud=app.querySelector(".viewport .hud");
    if(hud&&engineeringMode!=="Hydro")hud.textContent="Valgt: "+component.name;
  };

  app.querySelectorAll("[data-vessel-case]").forEach(button=>button.onclick=()=>{
    applyLoadCase(model.hydro.cases.find(item=>item.id===button.dataset.vesselCase));
    engineeringPage();
  });
  if(model.hydro?.cases)["#hydro-target","#hydro-kg","#hydro-lcg","#hydro-tcg"].forEach(id=>
    app.querySelector(id)?.addEventListener("input",()=>{hydroCaseId="custom"}));
  mountModelScene(app.querySelector("#engineering-scene"),sceneDocument,{
    showSidebar:false,selectedComponentId:pickedComponentId,onSelect:updateSelection
  }).then(handle=>{
    if(renderId!==engineeringRenderId){handle.cleanup();return}
    sceneHandle=handle;
    let waves=null;
    if(submerged){
      const trim=hydro.trim,x=trim?submerged.nose+trim.xb:submerged.centre[0];
      handle.actions.setMarkers?.({cb:[x,submerged.centre[1],submerged.centre[2]]});
    }else if(engineeringMode==="Hydro"||engineeringMode==="Model"){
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
      waterInput.title=engineeringMode==="Hydro"?"Regnet ut. Endre dypgangen eller lasten for å flytte vannlinjen.":"";
      function updateSceneWaterline(){
        try{
          const info=handle.actions.setWaterline({
            visible:waterToggle.checked,z:Number(waterInput.value)
          });
          waterStatus.textContent=info.status==="ok"?
            (hydro?.sceneSource?hydro.sceneSource+": ":"")+(info.loops.length===0?"Ingen lukket vannlinje i denne høyden":info.loops.length===1?"Én vannlinje på skroget":info.loops.length+" vannlinjer på skroget"):
            info.reason||"Vannlinjen er skjult";
        }catch(error){waterStatus.textContent=norwegianMessage(error)}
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
    if(target)target.innerHTML=stateMessage({kind:"error",title:"3D-visningen virker ikke",text:norwegianMessage(error)});
  });

  app.querySelectorAll("[data-component]").forEach(row=>row.onclick=()=>{
    const component=uiComponents.find(c=>c.id===row.dataset.component);
    if(!component)return;
    updateSelection(component);sceneHandle?.selectById(component.id);
  });
  app.querySelectorAll("[data-part-select]").forEach(button=>button.onclick=()=>{
    const component=uiComponents.find(c=>c.id===button.dataset.partSelect);
    if(component){updateSelection(component);sceneHandle?.selectById(component.id)}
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
        throw new Error("Skriv inn en skrogmasse eller minst én last");
      let baseline=hydroPointBaseline;
      if(!baseline){
        if(!hydro?.particulars?.displacementTonnes&&!Number.isFinite(explicitHullMass))
          throw new Error("Deplasementet er ikke regnet ut");
        if(hydroKg===""||!Number.isFinite(Number(hydroKg)))
          throw new Error("Fyll inn KG før du bruker lastene");
        baseline={
          referenceMassTonnes:hydro?.particulars?.displacementTonnes,
          draft:hydroDraft,
          cg:[Number(hydroLcg)||0,Number(hydroTcg)||0,Number(hydroKg)]
        };
      }
      baseline={...baseline,massTonnes:explicitHullMass??baseline.referenceMassTonnes};
      const summary=combineHullLoading({
        hullMassTonnes:baseline.massTonnes,
        hullCG:baseline.cg,
        pointWeights:weights,areaLoads:areas
      });
      // Kept only after the loads are accepted, so a rejected line leaves no hidden baseline.
      hydroPointBaseline=baseline;
      hydroPointWeightSummary=summary;
      hydroPointError=null;
      hydroTargetTonnes=String(summary.totalMassTonnes);
      [hydroLcg,hydroTcg,hydroKg]=summary.centerOfGravity.map(value=>String(value));
      hydroGzRequested=false;hydroAttitudeAction="";
    }catch(error){
      hydroPointError=norwegianMessage(error);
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
    // The fields are read again when loads are applied, also if that happens before the page is drawn anew.
    for(const [id,value] of [["kg",hydroKg],["lcg",hydroLcg],["tcg",hydroTcg],["target",""],["point-weights",""],["area-loads",""]]){
      const field=app.querySelector("#hydro-"+id);if(field)field.value=value;
    }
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
function notFoundPage(message,back={route:"/courses",label:"Studier"}){app.innerHTML=top("")+'<main class="section not-found" id="main" tabindex="-1"><div class="course-header" data-not-found>'+pageHead({crumb:back,title:"Fant ikke siden",lead:message})+'</div></main>';bindNav()}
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
async function viewerPage(info){const course=getCourse(info.semester,info.code),resource=course?.resources[info.resourceIndex];if(!course||!resource)return notFoundPage("Fant ikke filen. Den kan være flyttet eller fjernet.");app.innerHTML=top("courses");bindNav();const holder=document.createElement("div");app.append(holder);app.__viewerHolder=holder;await mountViewer(holder,{...resource,courseFiles:course.resources.map(item=>item.url).filter(Boolean),semester:info.semester,courseCode:course.code,courseTitle:course.title,sectionIndex:course.sections.indexOf(resource.section),fileNavigation:courseViewerNeighbors({...course,semester:info.semester},info.resourceIndex)},()=>go(courseRoute(info.semester,course.code)))}

/** Om meg, CV and Kontakt. The heading is there while the CV file is fetched, and when it fails. */
function profilePage(path){
  document.documentElement.dataset.lens="portfolio";
  const page=path.slice(1);
  const shell=state=>{
    app.innerHTML=top(page)+`<main class="section ${page==="cv"?"cv-page":"profile-page"}" id="main" tabindex="-1">${pageHead({title:page==="contact"?"Kontakt":"Tor Markus Tønnessen"})}${state}</main>`;
    bindNav();
  };
  shell(stateMessage({kind:"loading",text:"Laster …"}));
  loadCV().then(cv=>{
    if(route()!==path)return;
    app.innerHTML=top(page)+portfolioInfoPageHTML(page,proff?proffCV(cv):cv);
    bindNav();
    app.querySelector("[data-cv-print]")?.addEventListener("click",()=>window.print());
  }).catch(error=>{
    if(route()!==path)return;
    shell(stateMessage({kind:"error",title:"Kunne ikke vise siden",text:plainError(error),action:{label:"Prøv igjen",attributes:"data-profile-retry"}}));
    app.querySelector("[data-profile-retry]")?.addEventListener("click",()=>profilePage(path));
  });
}

let renderedHash="";
// Matpris keeps its search words in the address. They must not follow to other pages.
function dropSearchWords(path){
  if(path.startsWith("/diverse/matpris")||!new URLSearchParams(location.search).has("q"))return;
  const url=new URL(location.href);url.searchParams.delete("q");history.replaceState(history.state,"",url);
}
async function render(){disposeActiveViewer();projectSceneCleanup?.();projectSceneCleanup=null;renderedHash=location.hash;const currentPath=route();dropSearchWords(currentPath);if(currentPath!=="/tools/python"){pythonToolCleanup?.();pythonToolCleanup=null;}if(currentPath!=="/tools/vault"){vaultToolCleanup?.();vaultToolCleanup=null;}app.__courseObserver?.disconnect();app.__courseObserver=null;const path=route();
  if(proff&&!proffAllows(path)&&!isStartRoute(path)){history.replaceState(null,"","#/portfolio");return render()}
  // Invalidate pending async engineering model loads when navigating to a
  // different route. Otherwise a slow WebGL/model promise may overwrite CAD,
  // KISSsoft, Tools or a document viewer after its page has already mounted.
  const isEngineeringWorkspace=/^\/engineering\/(?:model|hydro|structure|resistance|propulsion)$/i.test(path);
  if(!isEngineeringWorkspace){
    engineeringRenderId++;
    engineeringCleanup?.();
    engineeringCleanup=null;
  }
  utvekslingCleanup?.();utvekslingCleanup=null;
  if(path!=="/engineering/kisssoft"){kisssoftCleanup?.();kisssoftCleanup=null;}if(path!=="/engineering/cad"){cadToolCleanup?.();cadToolCleanup=null;}if(!path.startsWith("/engineering/gerber")){gerberCleanup?.();gerberCleanup=null;}if(path!=="/tools/crystal"){crystalCleanup?.();crystalCleanup=null;}if(path!=="/tools/chemistry-editor"){chemEditorCleanup?.();chemEditorCleanup=null;}if(path!=="/tools/model-inspector"){modelInspectorCleanup?.();modelInspectorCleanup=null;}if(path!=="/tools/coolprop"){coolPropCleanup?.();coolPropCleanup=null;}if(path!=="/dykking"){dykkingCleanup?.();dykkingCleanup=null;}if(!["/diverse/diving","/diverse/dive-map"].includes(path)){diveMapMountId++;diveMapCleanup?.();diveMapCleanup=null;}if(path!=="/diverse/brewing"){brewingMountId++;brewingCleanup?.();brewingCleanup=null;}if(path!=="/diverse/medisin"){medisinCleanup?.cleanup?.();medisinCleanup=null;}if(path!=="/diverse/bilder"){photoFeedCleanup?.cleanup?.();photoFeedCleanup=null;}studyCatalogMountId++;studyCatalogCleanup?.cleanup?.();studyCatalogCleanup=null;const viewer=parseViewerRoute(path);
  // Load this route's on-demand modules first. If the visitor has moved on meanwhile,
  // the render started by that navigation owns the page.
  if(lazyRouteKeys(path).length){
    try{await loadLazyRouteModules(path)}
    catch(error){
      if(route()!==path)return;
      app.innerHTML=top("")+'<main class="section not-found" id="main" tabindex="-1"><div class="course-header" data-lazy-route-error>'+pageHead({title:"Kunne ikke laste siden"})+stateMessage({kind:"error",text:"En del av nettsiden ble ikke lastet ned. Sjekk nettforbindelsen og prøv igjen.",action:{label:"Prøv igjen",attributes:'id="lazy-route-retry"'}})+'</div></main>';
      bindNav();
      // A module that failed to download stays failed in this document's module map,
      // so trying again needs a fresh page load.
      app.querySelector("#lazy-route-retry")?.addEventListener("click",()=>location.reload());
      return;
    }
    if(route()!==path)return;
  }
  if(["/about","/cv","/contact"].includes(path))return profilePage(path);
  if(path.startsWith("/projects/"))return projectPage(decodeURIComponent(path.split("/")[2]||""));if(viewer)return viewerPage(viewer);const course=parseCourseRoute(path);if(course)return coursePage(course.semester,course.code,course.sectionIndex);const sem=path.match(/^\/(?:courses|study)\/(\d+)$/i);if(sem)return coursesPage(Number(sem[1]));if(path==="/admin/courses")return courseAdminPage();if(path==="/courses"||path==="/study")return coursesPage();if(/^\/courses\/utveksling(?:\/[a-z0-9-]*)?$/i.test(path))return utvekslingPage(path);if(path==="/spill")return gamesPage();if(path==="/dykking")return dykkingPage();if(path==="/dykking/utstyr"||path==="/dykking/oppsett"||path==="/dykking/vedlikehold"||path==="/dykking/service"||path==="/dykking/drakt"||path==="/dykking/teknikk"||path==="/dykking/ovelser"||path==="/dykking/planlegg"||path==="/dykking/eksamen"||path==="/dykking/forstehjelp"||path==="/dykking/rebreather"||path==="/dykking/gass"||path==="/dykking/reservedeler")return divePartPage(path);if(path==="/diverse")return diversePage();if(path==="/diverse/bilder")return photoFeedPage();if(path==="/diverse/diving"||path==="/diverse/dive-map")return diveMapPage();if(path==="/diverse/sandalen")return sandalenPage();if(path==="/diverse/matpris")return matprisPage();if(path==="/diverse/brewing")return brewingPage();if(path==="/diverse/medisin")return medisinPage();if(path==="/diverse/laos")return studyCatalogPage("laos");if(path==="/diverse/andrekok")return studyCatalogPage("kok");if(path==="/engineering/gerber"||path==="/engineering/gerber/dykkecomputer"){
  document.documentElement.dataset.lens="workspace";
  gerberCleanup?.();
  app.innerHTML=top("engineering")+gerberPageHTML();
  bindNav();gerberCleanup=mountGerberPage(app,{preset:path.split("/")[3]||""});return;
}if(path==="/engineering/cad"||path==="/engineering/cad/dykkecomputer"||path==="/engineering/cad/dpv"){
  document.documentElement.dataset.lens="workspace";
  app.innerHTML=top("engineering")+cadToolHTML();
  bindNav();cadToolCleanup=mountCADTool(app,{open:path.split("/")[3]||""});return;
}
if(path==="/engineering/kisssoft"){document.documentElement.dataset.lens="workspace";app.innerHTML=top("engineering")+kisssoftPageHTML();bindNav();kisssoftCleanup=mountKisssoft(app);return;}if(path==="/projects"||path==="/projects/")return projectsPage();if(path==="/tools")return toolsPage();if(path==="/tools/vault")return vaultToolPage();if(path==="/tools/python")return pythonToolPage();if(path==="/tools/fluid")return fluidToolPage();if(path==="/tools/model-inspector")return modelInspectorPage();if(path==="/tools/chemistry-editor")return chemEditorPage();if(path==="/tools/coolprop")return coolPropToolPage();if(path==="/tools/waves")return wavesToolPage();if(path==="/tools/periodic")return periodicToolPage();if(path==="/tools/crystal")return crystalToolPage();if(path==="/mobile-preview")return mobilePreviewPage();if(path==="/settings/theme-studio/manual")return themeStudioPage("manual");if(path==="/settings/theme-studio/image")return themeStudioPage("image");const settingsMatch=path.match(/^\/settings(?:\/(appearance|connections|courses|engineering|offline|privacy|advanced))?$/);if(settingsMatch){settingsSection=settingsMatch[1]||"appearance";return settingsPage();}const engineering=path.match(/^\/engineering(?:\/(model|hydro|structure|resistance|propulsion))?$/i);if(engineering){if(!engineering[1])return engineeringStartPage();const requested=engineering[1];engineeringMode=requested.charAt(0).toUpperCase()+requested.slice(1).toLowerCase();return engineeringPage()}
  // Only the start page falls through to the portfolio. A mistyped or outdated
  // link gets an explicit Not found page instead of silently showing the start page.
  if(isStartRoute(path))return portfolioPage();
  return notFoundPage("Det finnes ingen side på "+path.slice(0,120)+".",{route:"/portfolio",label:"Forsiden"})}
window.addEventListener("keydown",event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){event.preventDefault();globalSearch.open()}});// Downloads first, so that the page is changed in one step and the movement never waits for the network.
function preparePage(path){
  const jobs=[];
  if(lazyRouteKeys(path).length){
    const part=path.match(/^\/dykking\/([a-z]+)$/)?.[1];
    jobs.push(loadLazyRouteModules(path).then(()=>part&&loadDivePart(part)));
  }
  // On the first load nothing is shown yet: then the heading is drawn at once, and the CV file follows.
  if(["/about","/cv","/contact"].includes(path)&&app.childElementCount)jobs.push(loadCV());
  return jobs.length?Promise.all(jobs):null;
}
const changePage=createPageChanger({route,render,prepare:preparePage});
function showPage(){renderedHash=location.hash;changePage()}
bindMotion();
window.addEventListener("hashchange",showPage);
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
window.addEventListener("popstate",()=>setTimeout(()=>{if(location.hash!==renderedHash)showPage()},0));showPage();
const refreshAccountChip=()=>updateAccountChip(app,{account:getGoogleSessionSnapshot(),folkAccount:getFolkAccountSnapshot()});
window.addEventListener("folk:account",refreshAccountChip);
window.addEventListener("folk-google-session",refreshAccountChip);
Promise.allSettled([initializeFolkAccount(),loadGoogleSessionConfig()]).then(()=>{
  refreshAccountChip();
  // Never redraw over something the visitor has already typed.
  const typed=[...app.querySelectorAll("[data-folk-auth-form] input")].some(input=>input.type!=="checkbox"&&input.value);
  if(connectionsOpen()&&(!typed||getFolkAccountSnapshot().status==="signed-in"))settingsPage();
});

