// Every printable tool, in the order of the list on the page.
import {COMMON_TOOLS} from "./service-verktoy-former.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {SECOND_TOOLS,STEP_TRAY} from "./service-verktoy-andre.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

export const TOOLS=[...COMMON_TOOLS,STEP_TRAY,...SECOND_TOOLS];
export const toolOf=id=>TOOLS.find(tool=>tool.id===id)||TOOLS[0];
