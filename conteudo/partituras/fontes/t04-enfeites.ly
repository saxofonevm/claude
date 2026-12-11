\version "2.24.0"
\paper { indent = 0 ragged-right = ##t tagline = ##f print-page-number = ##f
  #(set-paper-size '(cons (* 150 mm) (* 90 mm))) }
\layout { \context { \Score \remove "Bar_number_engraver" } }
#(set-global-staff-size 22)
% Bend: sinal em forma de U antes da nota (a nota desce e volta)
bendU = \once \override NoteHead.stencil = #(lambda (grob)
  (ly:stencil-add (ly:note-head::print grob)
    (make-path-stencil '(moveto -2.0 0.75 curveto -2.0 -0.75 -0.7 -0.75 -0.7 0.75) 0.2 1 1 #f)))
bendSpace = \once \override NoteHead.extra-spacing-width = #'(-2.8 . 0)
\relative c'' { \time 4/4
  \acciaccatura b8 c2^\markup\bold "apojatura" r2 |
  \bendU \bendSpace e2^\markup { \bold "bend" \small "(desce e volta)" } r2 |
  g2^\markup\bold "fall" \bendAfter #-5 r2 \bar "|." }
