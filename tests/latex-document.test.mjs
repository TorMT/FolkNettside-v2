import test from "node:test";
import assert from "node:assert/strict";
import {latexPreviewHTML} from "../src/viewers/adapters/latex.js";

const document=String.raw`\documentclass[12pt]{article}
\usepackage{graphicx}
\title{Rapport}\author{Gruppe 1}
\begin{document}
\begin{titlepage}
    \centering
    \vspace*{2cm}
    {\Huge\bfseries Skrogstyrke \& utmatting\par}
    \vfill
    {\large \textsc{Marin} teknikk\par}
    \hspace{1em}
\end{titlepage}
\newpage
\tableofcontents
\section{Innledning} % a comment with $ and \badcommand
Se \ref{fig:a}, 5\,\% og \emph{viktig \textbf{ord}}.
\ukjentkommando[valg]{Beholdt tekst}
\begin{itemize}
  \item Første
  \item Andre med $a+b$
\end{itemize}
\begin{tabular}{ll} A & B \\ 1 & 2 \\ \end{tabular}
\begin{verbatim}
\section{ikke en overskrift} % 100 $
\end{verbatim}
\maketitle
\end{document}`;

test("a whole LaTeX document is shown without raw commands",()=>{
  const html=latexPreviewHTML(document);
  const visible=html.replace(/<pre>[\s\S]*?<\/pre>/,"");
  assert.doesNotMatch(visible,/\\[A-Za-z]/);
  assert.doesNotMatch(visible,/2cm|1em|titlepage|valg|[{}]|badcommand/);
  assert.match(html,/<p class="latex-center"><span class="latex-size-huge"><strong> ?Skrogstyrke /);
  assert.match(html,/<p>Se \[fig:a\]/);
  assert.match(html,/<nav class="latex-contents">[\s\S]*Innledning/);
  assert.match(html,/<h2>Innledning<\/h2>/);
  assert.match(html,/Beholdt tekst/);
  assert.match(html,/<ul><li><p>Første<\/p><\/li><li>/);
  assert.match(html,/<td>A<\/td><td>B<\/td><\/tr><tr><td>1<\/td><td>2<\/td>/);
  assert.match(html,/<pre>\\section\{ikke en overskrift\} % 100 \$/);
  assert.match(html,/<h2>Rapport<\/h2><p>Gruppe 1<\/p>/);
});

test("LaTeX text stays text",()=>{
  const html=latexPreviewHTML(String.raw`\section{<img src=x>} \textbf{<script>a</script>} \url{"><b>}`);
  assert.doesNotMatch(html,/<img|<script|<b>/);
});
