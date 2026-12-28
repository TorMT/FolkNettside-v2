// Every printable tool, in the order of the list on the page.
import {COMMON_TOOLS} from "./service-verktoy-former.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {SECOND_TOOLS,STEP_TRAY} from "./service-verktoy-andre.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

export const TOOLS=[...COMMON_TOOLS,STEP_TRAY,...SECOND_TOOLS];
export const toolOf=id=>TOOLS.find(tool=>tool.id===id)||TOOLS[0];
