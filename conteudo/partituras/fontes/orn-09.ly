\version "2.24.0"
\paper { indent = 0 ragged-right = ##t tagline = ##f print-page-number = ##f
  #(set-paper-size '(cons (* 150 mm) (* 90 mm))) }
\layout { \context { \Score \remove "Bar_number_engraver" } }
#(set-global-staff-size 22)
% Bend: sinal em forma de U antes da nota (a nota desce e volta)
bendU = \once \override NoteHead.stencil = #(lambda (grob)
  (ly:stencil-add (ly:note-head::print grob)
    (make-path-stencil '(moveto -3.4 0.5 curveto -3.3 -1.15 -1.0 -1.15 -0.4 0.6) 0.24 1 1 #f)))
bendN = \once \override NoteHead.stencil = #(lambda (grob)
  (ly:stencil-add (ly:note-head::print grob)
    (make-path-stencil '(moveto -3.4 -0.5 curveto -3.3 1.15 -1.0 1.15 -0.4 -0.6) 0.24 1 1 #f)))
bendSpace = \once \override NoteHead.extra-spacing-width = #'(-4.0 . 0)
\relative c'' { \time 4/4
  \bendU \bendSpace g2^\markup\bold "Bend para baixo" r2 | \bendN \bendSpace g2^\markup\bold "Para cima" r2 \bar "||" \break
  \grace { fis16 } g2^\markup\bold "Meio tom abaixo e acima" \grace { aes16 } g2 | \grace { e16 f fis } g2^\markup\bold "De uma terça, passando pelas notas" \grace { ees16 e f fis } g2 \bar "|." }
