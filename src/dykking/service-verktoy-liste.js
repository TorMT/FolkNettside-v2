// Every printable tool, in the order of the list on the page.
import {COMMON_TOOLS} from "./service-verktoy-former.js";
import {SECOND_TOOLS,STEP_TRAY} from "./service-verktoy-andre.js";

export const TOOLS=[...COMMON_TOOLS,STEP_TRAY,...SECOND_TOOLS];
export const toolOf=id=>TOOLS.find(tool=>tool.id===id)||TOOLS[0];
