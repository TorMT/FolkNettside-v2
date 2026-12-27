// Text part of the LaTeX preview. Only known commands become markup, unknown
// ones are dropped and their text is kept, and all text is escaped.
import {escapeHTML} from "./utils.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";

const SIZES={tiny:"small",scriptsize:"small",footnotesize:"small",small:"small",normalsize:"",
  large:"large",Large:"xlarge",LARGE:"xxlarge",huge:"xxlarge",Huge:"huge"};
const SWITCHES={bfseries:["bold",true],bf:["bold",true],itshape:["italic",true],it:["italic",true],
  em:["italic",true],slshape:["italic",true],ttfamily:["mono",true],tt:["mono",true],
  mdseries:["bold",false],upshape:["italic",false],centering:["center",true],raggedright:["center",false]};
const STYLED={textbf:"bold",textit:"italic",emph:"italic",textsl:"italic",texttt:"mono",underline:"under"};
const HEADINGS={part:2,chapter:2,section:2,subsection:3,subsubsection:4,paragraph:4};
// Commands whose arguments are settings, not text: the number of arguments to drop.
const DROP={vspace:1,hspace:1,label:1,pagestyle:1,thispagestyle:1,pagenumbering:1,setlength:2,
  addtolength:2,setcounter:2,addtocounter:2,newcommand:2,renewcommand:2,providecommand:2,
  usepackage:1,documentclass:1,bibliographystyle:1,bibliography:1,addcontentsline:3,rule:2,
  input:1,include:1,color:1,fontsize:2,linespread:1,hypersetup:1,geometry:1,graphicspath:1,
  title:1,author:1,date:1,cline:1,rowcolor:1};
const WORDS={LaTeX:"LaTeX",TeX:"TeX",ldots:"…",dots:"…",textbackslash:"\\",S:"§",o:"ø",O:"Ø",
  aa:"å",AA:"Å",ae:"æ",AE:"Æ",ss:"ß",textdegree:"°",degree:"°",textendash:"–",textemdash:"—",
  quad:" ",qquad:"  ",textbullet:"•",copyright:"©",euro:"€",pounds:"£",textpm:"±",textmu:"µ"};

/** Removes comments, keeping escaped percent signs. */
export const stripLatexComments=source=>String(source)
  .replace(/(?<!\\)((?:\\\\)*)%.*$/gm,"$1");

/** The text of the {…} that follows the command, braces balanced. */
export function latexArgument(source,command){
  const start=source.search(new RegExp("\\\\"+command+"\\s*\\{"));
  if(start<0)return "";
  let depth=0;
  for(let i=source.indexOf("{",start),from=i+1;i<source.length;i++){
    if(source[i]==="\\"){i++;continue}
    if(source[i]==="{")depth++;
    else if(source[i]==="}"&&--depth===0)return source.slice(from,i);
  }
  return "";
}

export function latexTextHTML(text,{title="",author="",date=""}={}){
  const tokens=text.match(/\u0001\d+\u0001|\\verb\*?(.)[^\n]*?\1|\\[A-Za-zÆØÅæøå]+\*?|\\[\s\S]|\n[ \t]*(?:\n[ \t]*)+|---|--|``|''|[{}&~\[\]]|[^\\{}&~\[\]\n\u0001`'-]+|[\s\S]/g)||[];
  let at=0;
  const root={tag:"",out:[]},frames=[root],toc=[];
  let style={},paragraph="",centered=false;
  const frame=()=>frames[frames.length-1];
  const add=html=>frame().out.push(html);
  const flush=()=>{
    if(paragraph.trim()){
      const body=paragraph.trim();
      if(frame().row)frame().cell+=body;
      else add("<p"+(centered?' class="latex-center"':"")+">"+body+"</p>");
    }
    paragraph="";
  };
  const put=(html,plain=false)=>{
    if(!paragraph.trim()){centered=Boolean(style.center);if(!html.trim())return}
    if(!plain){
      if(style.mono)html="<code>"+html+"</code>";
      if(style.under)html="<u>"+html+"</u>";
      if(style.italic)html="<em>"+html+"</em>";
      if(style.bold)html="<strong>"+html+"</strong>";
      if(style.size)html='<span class="latex-size-'+style.size+'">'+html+"</span>";
    }
    paragraph+=html;
  };
  const skipSpace=()=>{while(at<tokens.length&&/^\s+$/.test(tokens[at]))at++};
  // An optional [..] argument.
  const option=()=>{
    const from=at;skipSpace();
    if(tokens[at]!=="["){at=from;return}
    while(at<tokens.length&&tokens[at++]!=="]");
  };
  // A {..} argument as raw tokens.
  const argument=()=>{
    option();
    const from=at;skipSpace();
    if(tokens[at]!=="{"){at=from;return []}
    const start=++at;
    for(let depth=1;at<tokens.length;at++){
      if(tokens[at]==="{")depth++;
      else if(tokens[at]==="}"&&--depth===0)return tokens.slice(start,at++);
    }
    return tokens.slice(start);
  };
  const plainArgument=()=>argument().join("").replace(/\\([&_#$%{}])/g,"$1");
  // Formats tokens on their own and gives back inline HTML.
  const inline=list=>{
    const saved={tokens:tokens.splice(0),at,paragraph,style,centered,depth:frames.length};
    tokens.push(...list);at=0;paragraph="";style={};
    frames.push({tag:"",out:[],row:[],cell:""});
    run();flush();
    const inner=frames.splice(saved.depth);
    const html=inner.map(item=>item.out.join("")+(item.cell||"")).join("");
    tokens.splice(0,tokens.length,...saved.tokens);
    ({at,paragraph,style,centered}=saved);
    return html;
  };
  // An environment is a group: switches inside it end with it.
  const open=(tag,extra={})=>{flush();frames.push({tag,out:[],before:style,...extra})};
  const close=()=>{
    flush();
    if(frames.length<2)return;
    const done=frames.pop();
    style=done.before||style;
    if(done.tag==="table"){
      endRow(done);
      add('<div class="latex-table"><table>'+done.out.join("")+"</table></div>");
    }else if(done.tag==="ul"||done.tag==="ol"){
      const items=done.out.join("").split("\u0002");
      const lead=items.shift();
      add("<"+done.tag+">"+(lead?"<li>"+lead+"</li>":"")+items.map(item=>"<li>"+item+"</li>").join("")+"</"+done.tag+">");
    }else if(done.tag==="center")add('<div class="latex-center">'+done.out.join("")+"</div>");
    else add(done.out.join(""));
  };
  const endRow=table=>{
    if(table.cell||table.row.length)table.out.push("<tr>"+[...table.row,table.cell].map(cell=>"<td>"+cell+"</td>").join("")+"</tr>");
    table.row=[];table.cell="";
  };
  const groups=[];
  function command(name){
    const bare=name.replace(/\*$/,"");
    if(bare==="begin"||bare==="end"){
      const env=plainArgument().replace(/\*$/,"");
      const tag={itemize:"ul",enumerate:"ol",description:"ul",tabular:"table",tabularx:"table",
        longtable:"table",center:"center",titlepage:"center",abstract:"abstract",
        figure:"plain",table:"plain",minipage:"plain",quote:"plain"}[env];
      if(bare==="end"){if(tag)close();else flush();return}
      option();
      if(env==="tabularx")argument();
      if(tag==="table"){argument();open("table",{row:[],cell:""})}
      else if(tag){
        if(env==="minipage")argument();
        open(tag);
        if(tag==="abstract")add("<h3>Sammendrag</h3>");
      }else flush();
    }else if(bare in HEADINGS){
      flush();option();
      const html=inline(argument()),level=HEADINGS[bare];
      add("<h"+level+">"+html+"</h"+level+">");
      if(level<4)toc.push({level,html});
    }else if(bare==="item"){
      flush();skipSpace();add("\u0002");
      if(tokens[at]==="["){
        const start=++at;
        while(at<tokens.length&&tokens[at]!=="]")at++;
        put("<strong>"+inline(tokens.slice(start,at++))+"</strong> ",true);
      }
    }else if(name==="\\"){
      option();
      if(frame().row){flush();endRow(frame())}
      else if(paragraph.trim())paragraph+="<br>";
    }else if(bare in SIZES){style={...style,size:SIZES[bare]}}
    else if(bare in SWITCHES){const [key,value]=SWITCHES[bare];style={...style,[key]:value}}
    else if(bare in STYLED){
      const saved=style,list=argument();
      style={...style,[STYLED[bare]]:true};
      // Read the argument in place, so that formatting inside it still works.
      tokens.splice(at,0,"{",...list,"}");
      const depth=groups.length;
      run(()=>groups.length===depth);
      style=saved;
    }else if(bare==="par"){flush()}
    else if(bare==="newpage"||bare==="clearpage"||bare==="pagebreak"){option();flush();add("<hr>")}
    else if(bare==="tableofcontents"){flush();add("\u0003")}
    else if(bare==="maketitle"){
      flush();
      const lines=[title,author,date].map(value=>value?inline(value.match(/\\[A-Za-z]+\*?|\\[\s\S]|[{}]|[^\\{}]+/g)||[]):"");
      add('<div class="latex-center">'+(lines[0]?"<h2>"+lines[0]+"</h2>":"")+
        lines.slice(1).filter(Boolean).map(line=>"<p>"+line+"</p>").join("")+"</div>");
    }else if(bare==="includegraphics"){
      const file=plainArgument().split("/").pop();
      put('<span class="muted">[Bilde: '+escapeHTML(file)+"]</span>",true);
    }else if(bare==="caption"){flush();add('<p class="muted">'+inline(argument())+"</p>")}
    else if(bare==="footnote"){put(" ("+inline(argument())+")",true)}
    else if(bare==="href"){argument()}
    else if(bare==="url"){put("<code>"+escapeHTML(plainArgument())+"</code>",true)}
    else if(/^(cite|ref|eqref|pageref|autoref|cref)$/.test(bare)){put("["+escapeHTML(plainArgument())+"]")}
    else if(bare==="textcolor"){argument()}
    else if(bare==="multicolumn"){argument();argument()}
    else if(bare==="today"){put(escapeHTML(new Date().toLocaleDateString("nb-NO")))}
    else if(bare==="vskip"||bare==="hskip"){
      skipSpace();
      if(tokens[at])tokens[at]=tokens[at].replace(/^-?[\d.,]+\s*(?:pt|mm|cm|in|em|ex)/,"");
    }else if(bare in DROP){for(let n=0;n<DROP[bare];n++)argument();option()}
    else if(bare in WORDS){put(escapeHTML(WORDS[bare]));if(tokens[at]==="{"&&tokens[at+1]==="}")at+=2}
    else if(/^[&_#$%{}]$/.test(name))put(escapeHTML(name));
    else if(/^[,;: \n]$/.test(name))put(" ");
    else if(/^[A-Za-zÆØÅæøå]/.test(name))option(); // Unknown command: its text stays.
  }
  function run(done=()=>false){
    while(at<tokens.length){
      const token=tokens[at++];
      if(token[0]==="\u0001"&&token.length>2){put(token,true)}
      else if(token.startsWith("\\verb")&&token.length>6){
        const from=token[5]==="*"?7:6;
        put("<code>"+escapeHTML(token.slice(from,-1))+"</code>",true);
      }else if(token[0]==="\\")command(token.slice(1));
      else if(token==="{")groups.push(style);
      else if(token==="}"){style=groups.pop()??style;if(done())return}
      else if(token==="&"){
        if(frame().row){flush();frame().row.push(frame().cell);frame().cell=""}
        else put("&amp;");
      }else if(token==="~")put(" ");
      else if(token==="---")put("—");
      else if(token==="--")put("–");
      else if(token==="``")put("“");
      else if(token==="''")put("”");
      else if(/^\n[ \t]*\n/.test(token))flush();
      else if(token==="\n")put(" ");
      else put(escapeHTML(token));
    }
  }
  run();
  while(frames.length>1)close();
  flush();
  const contents=toc.length?'<nav class="latex-contents"><h3>Innhold</h3><ul>'+toc.map(item=>
    '<li class="latex-contents-'+item.level+'">'+item.html+"</li>").join("")+"</ul></nav>":"";
  return root.out.join("").replace(/\u0002/g,"").replace(/\u0003/g,contents);
}
