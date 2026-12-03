// Naipe Frases: frases e trechos para tocar junto, por nível (Fácil, Intermediário, Avançado).
// Palco com as chaves do sax acendendo, a nota grande e a partitura inteira na tela.
// As frases (LV) e a digitação (BASE, XTRA, fing) vêm do protótipo aprovado pelo Tiago, sem mudanças.
// Som: amostras MusyngKite (midi-js-soundfonts, CC BY-SA 3.0) em frases/sax/<instrumento>/<midi>.mp3,
// já na altura real; só o instrumento escolhido é carregado, quando a ferramenta é aberta.
(() => {
"use strict";
const app = () => window.NaipeApp;
const MT = () => window.NaipeMotor;
const CHAVE = "naipe.frases.v1";

/* ---------- dados do protótipo (não editar à mão) ---------- */
const LV={
facil:{n:'Fácil',ph:[
{r:1,t:'When the Saints Go Marching In',c:'Tradicional (EUA)',g:'Spiritual',k:'Dó maior',m:4,f:120,s:84,n:'Rq C4q E4q F4q | G4w | Rq C4q E4q F4q | G4w | Rq C4q E4q F4q | G4h E4h | C4h E4h | D4w'},
{r:1,t:'Parabéns pra Você',c:'Mildred e Patty Hill',g:'Valsa',k:'Dó maior',m:3,f:100,s:72,n:'Rh G4E G4s | A4q G4q C5q | B4h G4E G4s | A4q G4q D5q | C5H'},
{r:1,t:'Ode à Alegria',c:'Beethoven',g:'Erudito',k:'Dó maior',m:4,f:100,s:72,n:'E4q E4q F4q G4q | G4q F4q E4q D4q | C4q C4q D4q E4q | E4Q D4e D4h'},
{r:1,t:'Brilha, Brilha Estrelinha',c:'Tradicional (França)',g:'Cantiga',k:'Dó maior',m:4,f:96,s:70,n:'C4q C4q G4q G4q | A4q A4q G4h | F4q F4q E4q E4q | D4q D4q C4h'},
{r:1,t:'Jingle Bells',c:'James Pierpont',g:'Natal',k:'Dó maior',m:4,f:120,s:84,n:'E4q E4q E4h | E4q E4q E4h | E4q G4q C4Q D4e | E4w'},
{r:1,t:'Oh! Susanna',c:'Stephen Foster',g:'Folk americano',k:'Dó maior',m:4,f:100,s:72,n:'Rh Rq C4e D4e | E4e G4e G4E A4s G4e E4e C4E D4s | E4e E4e D4e C4e D4h'},
{r:1,t:'Amazing Grace',c:'Tradicional',g:'Gospel',k:'Sol maior',m:3,f:90,s:66,n:'Rh D4q | G4h B4e G4e | B4h A4q | G4h E4q | D4h D4q | G4h B4e G4e | B4h A4q | D5H'},
{r:1,t:'La Cucaracha',c:'Tradicional (México)',g:'Folk mexicano',k:'Fá maior',m:4,f:120,s:84,n:'Rh Re C4e C4e C4e | F4q A4h Re C4e | C4e C4e F4q A4h | Rq F4e F4e E4e E4e D4e D4e | C4h Rh'},
{r:1,t:'Canção de Ninar',c:'Brahms',g:'Erudito',k:'Dó maior',m:3,f:84,s:60,n:'Rh E4e E4e | G4h E4e E4e | G4h E4e G4e | C5q B4Q A4e | A4q G4h'},
{r:1,t:'Sinfonia do Novo Mundo (Largo)',c:'Dvořák',g:'Erudito',k:'Dó maior',m:4,f:72,s:56,n:'E4Q G4e G4h | E4Q D4e C4h | D4q E4q G4q E4q | D4w'},
{r:1,t:'Quinta Sinfonia (abertura)',c:'Beethoven',g:'Erudito',k:'Dó menor',m:2,f:108,s:76,n:'Re G4e G4e G4e | Eb4h | Re F4e F4e F4e | D4h'},
{r:1,t:'Gymnopédie nº 1',c:'Erik Satie',g:'Erudito',k:'Ré maior',m:3,f:80,s:60,n:'Rq F#5q A5q | G5q F#5q C#5q | B4q C#5q D5q | A4H | F#4H'},
{t:'Primeiro sopro',g:'Balada',k:'Dó maior',m:4,f:80,s:60,n:'C4q D4q E4q G4q | A4h G4h | F4q E4q D4q E4q | C4w'},
{t:'Samba de roda',g:'Samba',k:'Sol maior',m:2,f:96,s:66,n:'G4e A4e B4q | A4e G4e E4q | D4e E4e G4e A4e | G4h'},
{t:'Baião simples',g:'Baião',k:'Sol mixolídio',m:2,f:90,s:64,n:'G4E G4s A4e B4e | C5e B4e A4q | F4e G4e A4e F4e | G4h'},
{t:'Bossa calma',g:'Bossa nova',k:'Fá maior',m:4,f:80,s:60,n:'A4q G4e A4e Rq C5q | Bb4h A4h | G4q F4e G4e A4q G4q | F4w'},
{t:'Blues em Dó',g:'Blues',k:'Dó (blues)',m:4,sw:1,f:100,s:70,n:'C4e Eb4e F4e G4e Bb4h | G4q F4q Eb4q C4q | C4w'},
{t:'Marchinha',g:'Marchinha',k:'Dó maior',m:2,f:100,s:72,n:'E4q G4q | C5h | B4e A4e G4e F4e | E4h'},
{t:'Valsinha',g:'Valsa',k:'Sol maior',m:3,f:100,s:72,n:'B4h G4q | A4h F#4q | G4q A4q B4q | D5H'},
{t:'Choro devagar',g:'Choro',k:'Dó maior',m:2,f:80,s:60,n:'G4e A4e G4e E4e | C5q G4q | A4e B4e C5e D5e | E5h'},
{t:'Xote',g:'Xote',k:'Sol maior',m:2,f:84,s:62,n:'B4E A4s G4q | E4E D4s E4q | G4e A4e B4e D5e | B4h'},
{t:'Pentatônica de Dó',g:'Jazz',k:'Dó maior',m:4,sw:1,f:100,s:70,n:'C4e D4e E4e G4e A4e G4e E4e D4e | C4h Rh'},
{t:'Ciranda',g:'Ciranda',k:'Fá maior',m:2,f:92,s:66,n:'F4q A4q | C5q A4q | Bb4e A4e G4e A4e | F4h'},
{t:'Bolero',g:'Bolero',k:'Lá menor',m:4,f:72,s:56,n:'E5Q F5e E5q D5q | C5h A4h | B4q C5q D5q B4q | A4w'},
{t:'Frevinho',g:'Frevo',k:'Dó maior',m:2,f:112,s:76,n:'C5e B4e C5e G4e | E4e G4e C5q | D5e C5e B4e A4e | G4h'},
{t:'Groove funk',g:'Funk',k:'Dó dórico',m:4,f:96,s:70,n:'C5e Re C5e Bb4e Re G4e Bb4q | C5e Re Re C5e Bb4e G4e F4q | G4w'},
{t:'Ijexá',g:'Ijexá',k:'Fá maior',m:4,f:88,s:64,n:'A4q C5e A4e G4q F4q | G4e A4e G4e F4e D4h | F4q A4e C5e D5q C5q | A4w'},
{t:'Arpejo de Sol',g:'Estudo',k:'Sol maior',m:2,f:96,s:66,n:'G4e B4e D5e G5e | F#5e D5e B4e A4e | G4h'},
{t:'Toada',g:'Toada',k:'Ré maior',m:3,f:90,s:66,n:'D5q C#5q B4q | A4h F#4q | G4q F#4q E4q | D4H'},
{t:'Samba-canção',g:'Samba-canção',k:'Dó maior',m:4,f:72,s:56,n:'E5h D5q C5q | A4Q G4e E4h | F4q A4q C5q E5q | D5w'},
{t:'Reggae',g:'Reggae',k:'Sol maior',m:4,f:80,s:60,n:'Rq B4e A4e G4q Rq | Rq D5e B4e A4q G4q | E4e G4e A4e B4e A4h | G4w'},
{t:'Pé de moleque',g:'Choro',k:'Fá maior',m:2,f:84,s:62,n:'C5e A4e F4e A4e | G4e Bb4e A4q | F4e G4e A4e Bb4e | C5h'},
{t:'Canção de ninar',g:'Valsa',k:'Fá maior',m:3,f:84,s:60,n:'C5h A4q | Bb4h G4q | A4q G4q F4q | F4H'},
{t:'Maracatu',g:'Maracatu',k:'Ré menor',m:4,f:88,s:64,n:'D4q F4q A4h | G4e F4e E4e F4e D4h | A4q C5q D5q A4q | D5w'},
{t:'Blues em Fá',g:'Blues',k:'Fá (blues)',m:4,sw:1,f:96,s:66,n:'F4e Ab4e Bb4e B4e C5h | Eb5q C5q Bb4q Ab4q | F4w'},
{t:'Coco',g:'Coco',k:'Sol maior',m:2,f:96,s:66,n:'D5e B4e D5e B4e | C5e A4e G4q | A4e B4e C5e A4e | G4h'},
{t:'Arrasta-pé',g:'Forró',k:'Dó maior',m:2,f:104,s:72,n:'G4e C5e E5e C5e | D5e B4e G4q | A4e B4e C5e D5e | C5h'},
{t:'Balada em Sol',g:'Balada',k:'Sol maior',m:4,f:72,s:56,n:'D5h B4q G4q | A4Q B4e A4h | G4q A4q B4q D5q | G4w'},
{t:'Escala de Fá',g:'Estudo',k:'Fá maior',m:4,f:90,s:64,n:'F4e G4e A4e Bb4e C5e D5e E5e F5e | E5e D5e C5e Bb4e A4e G4e F4q'},
{t:'Samba-reggae',g:'Samba-reggae',k:'Dó maior',m:4,f:92,s:66,n:'Re E4e G4e A4e Rq G4q | Re A4e C5e D5e Rq C5q | Re D5e E5e D5e C5h'}
]},
inter:{n:'Intermediário',ph:[
{r:1,t:'The Entertainer',c:'Scott Joplin',g:'Ragtime',k:'Dó maior',m:2,f:80,s:56,n:'Rq Re D4s D#4s | E4s C5e E4s C5e E4s C5s | C5h | C5s D5s D#5s E5s C5s D5s E5e | B4s D5e C5s C5q'},
{r:1,t:'Hava Nagila',c:'Tradicional (Israel)',g:'Judaica',k:'Mi frígio',m:4,f:120,s:80,n:'E4q E4q G#4e F4e E4q | G#4q G#4q B4e A4e G#4q | A4q A4e C5e B4q B4e A4e | A4e G#4e G#4e F4e F4e E4e Rq'},
{r:1,t:'Greensleeves',c:'Tradicional (Inglaterra)',g:'Folk inglês',k:'Lá menor',m:3,f:96,s:66,n:'Rh A4q | C5h D5q | E5Q F5e E5q | D5h B4q | G4Q A4e B4q | C5h A4q | A4Q G#4e A4q | B4h G#4q | E4H'},
{r:1,t:'Für Elise',c:'Beethoven',g:'Erudito',k:'Lá menor',m:3,f:90,s:62,n:'Rh E5e D#5e | E5e D#5e E5e B4e D5e C5e | A4q Re C4e E4e A4e | B4q Re E4e G#4e B4e | C5q Re E4e E5e D#5e | E5e D#5e E5e B4e D5e C5e | A4q Re C4e E4e A4e | B4q Re E4e C5e B4e | A4H'},
{r:1,t:'Minueto em Sol',c:'Christian Petzold',g:'Erudito',k:'Sol maior',m:3,f:110,s:76,n:'D5q G4e A4e B4e C5e | D5q G4q G4q | E5q C5e D5e E5e F#5e | G5q G4q G4q | C5q D5e C5e B4e A4e | B4q C5e B4e A4e G4e | F#4q G4e A4e B4e G4e | A4H'},
{r:1,t:'Pequena Serenata Noturna',c:'Mozart',g:'Erudito',k:'Sol maior',m:4,f:120,s:80,n:'G4q Re D4e G4q Re D4e | G4e D4e G4e B4e D5h | C5q Re A4e C5q Re A4e | C5e A4e F#4e A4e D4h'},
{r:1,t:'Na Gruta do Rei da Montanha',c:'Grieg',g:'Erudito',k:'Si menor',m:4,f:120,s:80,n:'B4e C#5e D5e E5e F#5e D5e F#5q | E#5e C#5e E#5q E5e C5e E5q | B4e C#5e D5e E5e F#5e D5e F#5e B5e | A5e F#5e D5e F#5e A5h'},
{t:'Choro em Sol',g:'Choro',k:'Sol maior',m:2,f:84,s:56,n:'B4s C5s D5s E5s D5s C#5s D5s B4s | G4s F#4s G4s A4s B4s A4s G4s F#4s | A4s C5s E5s G5s F#5s E5s D5s C5s | B4e G4Q'},
{t:'Baião lídio',g:'Baião',k:'Sol lídio ♭7',m:2,f:100,s:66,n:'G4s A4s B4s C#5s D5e E5e | F5E E5s D5e C#5e | D5s B4s A4s G4s F4e A4e | G4h'},
{t:'Frevo em Dó',g:'Frevo',k:'Dó maior',m:2,f:126,s:76,n:'C5s B4s C5s D5s E5s D#5s E5s G5s | F5s E5s D5s C5s B4s C5s D5s B4s | A4s G#4s A4s C5s E5s D5s C5s A4s | G4e E4e C4q'},
{t:'Samba sincopado',g:'Samba',k:'Fá maior',m:2,f:92,s:64,n:'A4s C5e A4s G4s A4e F4s | D4s F4e G4s A4e C5e | Bb4s A4e G4s F4e D4e | F4h'},
{t:'Bossa em Fá',g:'Bossa nova',k:'Fá maior',m:4,f:120,s:80,n:'Rq A4e C5e E5q D5e C5e | Bb4e A4e G4e F4e E4h | Rq G4e Bb4e D5q C5e Bb4e | A4w'},
{t:'Blues bebop em Fá',g:'Blues',k:'Fá (blues)',m:4,sw:1,f:140,s:90,n:'Rq C5e A4e Bb4e B4e C5e D5e | F5e Eb5e D5e C5e A4q F4q | G4e A4e Bb4e B4e C5e A4e F4e D4e | F4h Rh'},
{t:'Maxixe',g:'Maxixe',k:'Dó maior',m:2,f:88,s:60,n:'C5E B4s C5e E5e | D5s C5e B4s A4e G4e | F4s A4e C5s E5e D5e | C5h'},
{t:'Forró pé-de-serra',g:'Forró',k:'Ré mixolídio',m:2,f:104,s:70,n:'D5s E5s F#5s G5s A5e G5e | F#5s E5s D5s C5s B4e A4e | C5s B4s A4s G4s F#4e A4e | D5h'},
{t:'Valsa brasileira',g:'Valsa',k:'Mi menor',m:3,f:108,s:72,n:'B4q E5q G5q | F#5Q E5e D#5q | E5q B4q G4q | A4e G4e F#4e E4e D#4q | E4H'},
{t:'Arpejos ii-V-I',g:'Jazz',k:'Dó maior',m:4,sw:1,f:132,s:88,n:'D4e F4e A4e C5e B4e G4e F4e D4e | E4e G4e B4e D5e C5h'},
{t:'Samba-funk',g:'Samba-funk',k:'Sol menor',m:4,f:100,s:70,n:'G4s Bb4s Re C5s D5e Bb4s Re F5s D5s C5q | Bb4s G4e F4s G4e Re Rq D5q | C5e Bb4e G4e F4e G4h'},
{t:'Bossa em Ré menor',g:'Bossa nova',k:'Ré menor',m:4,f:120,s:80,n:'A4Q F4e D4q E4q | F4e G4e A4e C5e Bb4h | A4Q G4e F4q E4q | D4w'},
{t:'Partido-alto',g:'Partido-alto',k:'Dó maior',m:2,f:96,s:66,n:'Rs C5s E5s G5s A5e G5e | E5s G5e E5s D5e C5e | A4s C5e A4s G4e E4e | G4h'},
{t:'Choro em Lá menor',g:'Choro',k:'Lá menor',m:2,f:80,s:54,n:'E5s D#5s E5s C5s A4s C5s E5s A5s | G#5s A5s B5s A5s G#5s F#5s E5s D5s | C5s B4s A4s G#4s A4s C5s E5s A5s | A5e E5e A4q'},
{t:'Frevo em Si bemol',g:'Frevo',k:'Si♭ maior',m:2,f:126,s:76,n:'Bb4s D5s F5s Bb5s A5s Bb5s F5s D5s | Eb5s D5s C5s Bb4s A4s C5s Eb5s G5s | F5s Eb5s D5s C5s Bb4s A4s G4s F4s | Bb4e F4e Bb4q'},
{t:'Swing em Si bemol',g:'Swing',k:'Si♭ maior',m:4,sw:1,f:150,s:96,n:'F4e G4e Bb4e C5e D5e F5e D5q | C5e Bb4e G4e Bb4e Rh | Rq D5e Eb5e E5e F5e G5e F5e | D5h Rh'},
{t:'Ijexá menor',g:'Ijexá',k:'Dó menor',m:4,f:92,s:64,n:'G4e Bb4e C5q Bb4e G4e F4q | G4e Bb4e C5e Eb5e D5q C5q | Bb4e C5e Bb4e G4e F4e G4e Rq | G4w'},
{t:'Valsa-jazz',g:'Jazz waltz',k:'Dó maior',m:3,sw:1,f:132,s:88,n:'E5q D5e C5e B4q | A4Q B4e C5q | D5e E5e F5e E5e D5e B4e | C5H'},
{t:'Blues menor',g:'Blues',k:'Lá menor',m:4,sw:1,f:120,s:80,n:'A4e C5e D5e Eb5e E5e G5e E5e D5e | C5e A4e G4e E4e A4h'},
{t:'Menor harmônica',g:'Estudo',k:'Mi menor',m:2,f:96,s:64,n:'B4s D#5s F#5s A5s G5s F#5s E5s D#5s | E5s B4s G4s E4s F#4s A4s C5s D#5s | E5h'},
{t:'Chorinho em Ré',g:'Choro',k:'Ré maior',m:2,f:80,s:56,n:'A4s D5s F#5s A5s G5s F#5s E5s D5s | C#5s E5s A5s G5s F#5s E5s D5s C#5s | B4s D5s G5s F#5s E5s D5s C#5s B4s | A4e F#4e D4q'},
{t:'Frevo-canção',g:'Frevo',k:'Sol maior',m:2,f:116,s:74,n:'D5s E5s D5s B4s G4e B4e | C5s D5s C5s A4s F#4e A4e | B4s C5s D5s E5s F#5s G5s A5s F#5s | G5h'},
{t:'Baião em Lá',g:'Baião',k:'Lá mixolídio',m:2,f:100,s:66,n:'A4E A4s C#5e E5e | G5E F#5s E5e C#5e | D5s C#5s B4s A4s G4e B4e | A4h'},
{t:'Bossa em Sol',g:'Bossa nova',k:'Sol maior',m:4,f:120,s:80,n:'Rq B4e D5e F#5q E5e D5e | C5e B4e A4e G4e F#4h | Rq A4e C5e E5q D5e C5e | B4w'},
{t:'Shuffle em Sol',g:'Blues',k:'Sol (blues)',m:4,sw:1,f:126,s:84,n:'G4e Bb4e B4e D5e E5e D5e Bb4e G4e | F4e G4e Bb4e C5e Db5e D5e Rq'},
{t:'Samba de gafieira',g:'Gafieira',k:'Dó maior',m:2,f:96,s:66,n:'E5s D#5s E5s G5s C6e A5e | G5s F#5s G5s E5s C5e E5e | D5s C5s B4s A4s G4e B4e | C5h'},
{t:'Valsa em Ré menor',g:'Valsa',k:'Ré menor',m:3,f:112,s:76,n:'A4q D5q F5q | E5Q D5e C#5q | D5e E5e F5e G5e A5q | D5H'},
{t:'Arpejos de sétima',g:'Jazz',k:'Fá maior',m:4,sw:1,f:132,s:88,n:'G4e Bb4e D5e F5e E5e C5e Bb4e G4e | F4e A4e C5e E5e D5h'},
{t:'Xaxado',g:'Xaxado',k:'Mi menor',m:2,f:110,s:72,n:'E5s G5s E5s D5s B4e D5e | E5s D5s B4s A4s G4e A4e | B4s A4s G4s E4s D4e G4e | E4h'},
{t:'Afoxé',g:'Afoxé',k:'Si♭ maior',m:4,f:96,s:66,n:'F4e Bb4e D5q C5e Bb4e G4q | F4e G4e Bb4e C5e D5q F5q | Eb5e D5e C5e A4e Bb4h'}
]},
avanc:{n:'Avançado',ph:[
{r:1,t:'The Entertainer (oitava original)',c:'Scott Joplin',g:'Ragtime',k:'Dó maior',m:2,f:96,s:64,n:'Rq Re D5s D#5s | E5s C6e E5s C6e E5s C6s | C6h | C6s D6s D#6s E6s C6s D6s E6e | B5s D6e C6s C6q'},
{r:1,t:'Marcha Turca',c:'Mozart',g:'Erudito',k:'Lá menor',m:2,f:120,s:76,n:'B4s A4s G#4s A4s C5q | D5s C5s B4s C5s E5q | F5s E5s D#5s E5s B5s A5s G#5s A5s | B5s A5s G#5s A5s C6q'},
{r:1,t:'Can-Can',c:'Offenbach',g:'Erudito',k:'Dó maior',m:2,f:132,s:84,n:'C5q D5s F5s E5s D5s | G5e G5e G5s A5s E5s F5s | D5e D5e D5s F5s E5s D5s | C5s C6s B5s A5s G5s F5s E5s D5s | C5h'},
{t:'Enclosure bebop em Fá',g:'Bebop',k:'Fá maior',m:4,sw:1,f:180,s:110,n:'Rq C5e Bb4e A4e Ab4e G4e E4e | F4e A4e C5e Eb5e D5e Db5e C5e A4e | Bb4e D5e F5e A5e G5e E5e C5e Bb4e | A4q Rq Rh'},
{t:'Rhythm changes',g:'Bebop',k:'Si♭ maior',m:4,sw:1,f:200,s:120,n:'Bb4e C5e D5e F5e G5e F5e D5e Bb4e | C5e Eb5e G5e Bb5e A5e F5e Eb5e C5e | D5e F5e A5e C6e Bb5e G5e F5e D5e | Bb4q Rq Rh'},
{t:'Choro virtuoso em Ré',g:'Choro',k:'Ré maior',m:2,f:96,s:64,n:'D5s F#5s A5s D6s C#6s A5s F#5s E5s | D5s C#5s D5s E5s F#5s G5s A5s B5s | C#6s B5s A5s G5s F#5s E5s D5s C#5s | D5e A4e D5q'},
{t:'Frevo rápido',g:'Frevo',k:'Dó maior',m:2,f:144,s:88,n:'G5s F#5s G5s E5s C5s E5s G5s C6s | B5s A#5s B5s G5s D5s G5s B5s D6s | C6s G5s E5s C5s A4s C5s E5s A5s | G5e E5e C5q'},
{t:'Blues cromático em Si bemol',g:'Bebop',k:'Si♭ (blues)',m:4,sw:1,f:192,s:116,n:'Rq F5e E5e Eb5e D5e Db5e C5e | Bb4e D5e F5e Ab5e G5e Gb5e F5e Eb5e | D5e Bb4e Rq Rh'},
{t:'Samba-jazz em Dó menor',g:'Samba-jazz',k:'Dó menor',m:2,f:112,s:72,n:'C5s Eb5s G5s Bb5s A5s G5s F5s Eb5s | D5s F5s Ab5s C6s B5s G5s D5s F5s | Eb5s D5s C5s B4s C5s G4s Eb4s C4s | C4h'},
{t:'Padrão 1235 em tons inteiros',g:'Jazz moderno',k:'Tons inteiros',m:4,f:160,s:100,n:'C5e D5e E5e G5e Bb4e C5e D5e F5e | Ab4e Bb4e C5e Eb5e Gb4e Ab4e Bb4e Db5e | E4e F#4e G#4e B4e D4e E4e F#4e A4e | C5w'},
{t:'Baião lídio em semicolcheias',g:'Baião',k:'Sol lídio ♭7',m:2,f:120,s:76,n:'G4s A4s B4s C#5s D5s E5s F5s G5s | A5s G5s F5s E5s D5s C#5s B4s A4s | G4s B4s D5s F5s E5s C#5s A4s F4s | G4h'},
{t:'Registro agudo',g:'Balada',k:'Dó maior',m:4,f:72,s:56,n:'Rq D6q Eb6q F6q | E6h D6h | C6q B5q A5q G5q | C6w'},
{t:'Escala bebop dominante',g:'Bebop',k:'Dó maior',m:4,sw:1,f:200,s:120,n:'G5e F5e E5e D5e C5e B4e Bb4e A4e | G4e A4e Bb4e B4e C5e D5e E5e G5e | F5e D5e B4e G4e E4e G4e C5q'},
{t:'Partido-alto em Mi bemol',g:'Partido-alto',k:'Mi♭ maior',m:2,f:104,s:70,n:'Rs Eb5s G5s Bb5s C6e Bb5e | G5s F5e Eb5s C5e Bb4e | C5s Eb5e F5s G5e Bb5e | Eb6h'},
{t:'Valsa-choro em Si menor',g:'Valsa',k:'Si menor',m:3,f:96,s:64,n:'F#5s E5s D5s C#5s B4e F#5e B5q | A#5s B5s C#6s D6s C#6e B5e A#5q | B5s F#5s D5s B4s C#5s D5s E5s C#5s D5q | B4H'},
{t:'ii-V-i menor',g:'Jazz',k:'Ré menor',m:4,sw:1,f:176,s:108,n:'E5e F5e G5e A5e Bb5e A5e G5e F5e | E5e G5e Bb5e Db6e C6e Bb5e A5e G5e | F5e E5e D5e C#5e D5h'},
{t:'Frevo de bloco em Fá',g:'Frevo',k:'Fá maior',m:2,f:132,s:84,n:'C6s A5s F5s C5s D5s F5s A5s C6s | D6s C6s Bb5s A5s G5s E5s C5s E5s | F5s G5s A5s Bb5s C6s A5s F5s C5s | F5h'},
{t:'Cromática',g:'Estudo',k:'Cromática',m:2,f:120,s:72,n:'C5s C#5s D5s D#5s E5s F5s F#5s G5s | G#5s A5s A#5s B5s C6s B5s Bb5s A5s | Ab5s G5s Gb5s F5s E5s Eb5s D5s Db5s | C5h'},
{t:'Bossa com tensões',g:'Bossa nova',k:'Lá maior',m:4,f:120,s:80,n:'F#5Q E5e G#5q A5q | C#6h B5q A5q | G#5e F#5e E5e D5e C#5q B4q | A4w'},
{t:'Bebop descendente em Fá',g:'Bebop',k:'Fá maior',m:4,sw:1,f:208,s:124,n:'A4e C5e F5e A5e G5e F5e E5e D5e | Db5e C5e Bb4e A4e Ab4e G4e F4e E4e | G4e Bb4e Db5e E5e G5e Bb5e A5e F5e | F5q Rq Rh'},
{t:'Samba em Fá menor',g:'Samba',k:'Fá menor',m:2,f:104,s:70,n:'F5s Ab5e F5s Eb5s F5e C5s | Db5s Eb5e F5s G5e Ab5e | Bb5s Ab5e G5s F5s Eb5e Db5s | C5s E5s G5s Bb5s Ab5e F5e | F5h'},
{t:'Arpejos em terças maiores',g:'Jazz moderno',k:'Si, Sol e Mi♭',m:4,f:160,s:100,n:'B4e D#5e F#5e D#5e D5e F#5e A5e C6e | G4e B4e D5e F#5e Bb4e D5e F5e Ab5e | G5e Eb5e Bb4e G4e Eb4h'},
{t:'Escala de Si bemol com arpejo',g:'Dobrado',k:'Si♭ maior',m:2,f:116,s:76,n:'Bb4s C5s D5s Eb5s F5s G5s A5s Bb5s | C6s Bb5s A5s G5s F5s Eb5s D5s C5s | Bb4s D5s F5s Bb5s D6s Bb5s F5s D5s | Bb5e F5e Bb4q'},
{t:'Bebop em Sol',g:'Bebop',k:'Sol maior',m:4,sw:1,f:200,s:120,n:'Rq D5e C#5e D5e F#5e A5e C6e | B5e A5e G5e F#5e F5e E5e Eb5e D5e | C5e A4e F#4e A4e G4q Rq'},
{t:'Choro em Mi bemol',g:'Choro',k:'Mi♭ maior',m:2,f:92,s:62,n:'Bb4s Eb5s G5s Bb5s Ab5s G5s F5s Eb5s | D5s F5s Ab5s C6s Bb5s Ab5s G5s F5s | Eb5s G5s Bb5s Eb6s D6s C6s Bb5s G5s | Eb5e Bb4e Eb5q'},
{t:'Frevo de fanfarra',g:'Frevo',k:'Ré maior',m:2,f:140,s:86,n:'A5s G#5s A5s F#5s D5s F#5s A5s D6s | C#6s B5s A5s G5s F#5s E5s D5s C#5s | B4s D5s G5s B5s A5s F#5s D5s A4s | D5e A4e D4q'},
{t:'Escala alterada',g:'Jazz moderno',k:'Sol alterado',m:4,sw:1,f:184,s:112,n:'G4e Ab4e Bb4e B4e Db5e Eb5e F5e G5e | Ab5e F5e Eb5e Db5e B4e Bb4e Ab4e G4e | C5w'},
{t:'Samba-jazz em Ré menor',g:'Samba-jazz',k:'Ré menor',m:2,f:116,s:74,n:'D5s F5s A5s C6s Bb5s A5s G5s F5s | E5s G5s Bb5s Db6s C6s Bb5s A5s G5s | F5s E5s D5s C#5s D5s A4s F4s D4s | D4h'},
{t:'Diminuta em Dó',g:'Estudo',k:'Dó diminuto',m:2,f:116,s:72,n:'C5s D5s Eb5s F5s Gb5s Ab5s A5s B5s | C6s B5s A5s Ab5s Gb5s F5s Eb5s D5s | C5s Eb5s Gb5s A5s C6s A5s Gb5s Eb5s | C5h'},
{t:'Baião com cromatismo',g:'Baião',k:'Dó lídio ♭7',m:2,f:116,s:74,n:'C5s D5s E5s F#5s G5s A5s Bb5s C6s | D6s C6s Bb5s A5s G5s F#5s E5s D5s | C5s E5s G5s Bb5s A5s F#5s D5s Bb4s | C5h'},
{t:'Balada no agudo',g:'Balada',k:'Mi♭ maior',m:4,f:66,s:52,n:'Bb5Q C6e D6q Eb6q | F6h Eb6q D6q | C6q Bb5q Ab5q G5q | Eb6w'},
{t:'Swing rápido em Mi bemol',g:'Swing',k:'Mi♭ maior',m:4,sw:1,f:220,s:132,n:'Eb5e F5e G5e Bb5e C6e Bb5e G5e Eb5e | F5e Ab5e C6e Eb6e D6e Bb5e F5e D5e | Eb5q Rq Rh'},
{t:'Terças em Dó',g:'Estudo',k:'Dó maior',m:2,f:112,s:72,n:'C5s E5s D5s F5s E5s G5s F5s A5s | G5s B5s A5s C6s B5s D6s C6s E6s | D6s B5s C6s A5s B5s G5s A5s F5s | C6e G5e C5q'}
]}};

const DUR={s:.25,e:.5,E:.75,q:1,Q:1.5,h:2,H:3,w:4};
const L='CDEFGAB',PC=[0,2,4,5,7,9,11],PT=['Dó','Ré','Mi','Fá','Sol','Lá','Si'];
const BASE={60:'L1 L2 L3 R1 R2 R3 C',61:'L1 L2 L3 Cs R1 R2 R3 C',62:'L1 L2 L3 R1 R2 R3',63:'L1 L2 L3 R1 R2 R3 Eb',64:'L1 L2 L3 R1 R2',65:'L1 L2 L3 R1',66:'L1 L2 L3 R2',67:'L1 L2 L3',68:'L1 L2 L3 Gs',69:'L1 L2',70:'L1 bis',71:'L1',72:'L2',73:''};
const XTRA={Gs:'Sol♯',Cs:'Dó♯ grave',Eb:'Mi♭',C:'Dó grave',bis:'bis',pD:'palma Ré',pEb:'palma Mi♭',pF:'palma Fá',sE:'Mi agudo'};
const ALL=['oct','pD','pEb','pF','L1','bis','L2','L3','Gs','Cs','sE','sC','R1','R2','R3','Eb','C'];
function fing(m){
  if(m<=73)return(BASE[m]||'').split(' ').filter(Boolean);
  if(m<=85)return['oct',...fing(m-12)];
  return['oct','pD',...(m>=87?['pEb']:[]),...(m>=88?['sE']:[]),...(m>=89?['pF']:[])];
}
function parse(s){
  let b=0;return s.replace(/\|/g,' ').trim().split(/\s+/).map((tk,i)=>{
    const r=tk.match(/^(R|([A-G])([#b]?)(\d))([seEqQhHw])$/),d=DUR[r[5]];let n;
    if(r[1]==='R')n={rest:1,dur:d,start:b,i};
    else{const li=L.indexOf(r[2]),acc=r[3]==='#'?1:r[3]==='b'?-1:0,oc=+r[4];n={li,acc,oc,dn:oc*7+li,midi:12*(oc+1)+PC[li]+acc,dur:d,start:b,i}}
    b+=d;return n});
}
/* ---------- fim dos dados ---------- */

const $ = id => document.getElementById("frs-" + id);
const raiz = () => document.querySelector(".frs");
const ativa = () => /^#\/frases/.test(location.hash);

// ---------- Ajustes da ferramenta (guardados neste aparelho; entram no backup) ----------
let cfg = { lvl: "facil", idx: 0, mode: "reel", names: false, metro: true, inst: null, mic: true, subir: false, f: {} };
try { cfg = { ...cfg, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch { /* sem armazenamento */ }
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* sem armazenamento */ } };
// Padrão: o sax dos Ajustes do app (Mi♭ = alto, Si♭ = tenor). O soprano fica aqui nos ajustes da ferramenta.
const instDoApp = () => { const s = app() && app().estado().sax; return s === "Sib" ? "-14" : "-9"; };
const instAtual = () => cfg.inst || instDoApp();

// ---------- Fontes: a mesma tela serve para as frases por nível, escalas, leitura e ritmo ----------
const NIVS = ["facil", "inter", "avanc"];
const MODOS_PADRAO = [["reel", "Cheio → Estudo"], ["estudo", "Só estudo"], ["repete", "Escuta e repete"]];
const FONTES = {
  niveis: { marca: "<b>Naipe</b> Frases", diario: "Naipe Frases", segs: ["Fácil", "Intermediário", "Avançado"], modos: MODOS_PADRAO, modo: "reel" },
  escalas: { marca: "<b>Escalas</b> e arpejos", diario: "Escalas e arpejos", segs: ["Maiores", "Menores", "Arpejos"], modos: MODOS_PADRAO, modo: "estudo" },
  leitura: { marca: "<b>Leitura</b> à 1ª vista", diario: "Leitura à primeira vista", segs: ["Fácil", "Intermediário", "Avançado"], modos: [["leia", "Leia e confira"], ["estudo", "Só estudo"], ["repete", "Escuta e repete"]], modo: "leia" },
  ritmo: { marca: "<b>Ritmo</b>", diario: "Ritmo", segs: ["Fácil", "Intermediário", "Avançado"], modos: [["leia", "Leia e confira"], ["repete", "Escuta e repete"], ["estudo", "Ouvir"]], modo: "leia" }
};
const G = () => window.NaipeFrasesGerador;
const E = () => window.NaipeEscuta;
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let fonte = "niveis";
const fonteDaRota = () => { const f = (location.hash.split("/")[2] || "").split("?")[0]; return FONTES[f] ? f : "niveis"; };
const fcfg = f => cfg.f[f] || (cfg.f[f] = f === "niveis" ? { lvl: LV[cfg.lvl] ? cfg.lvl : "facil", idx: +cfg.idx || 0, mode: cfg.mode || "reel" } : { lvl: "facil", idx: 0, mode: FONTES[f].modo });
const sorteio = () => fonte === "leitura" || fonte === "ritmo";
const SORTEADAS = { leitura: { facil: [], inter: [], avanc: [] }, ritmo: { facil: [], inter: [], avanc: [] } }, ESCALAS = {};
function lista() {
  if (fonte === "niveis") return LV[lvl].ph;
  if (fonte === "escalas") return ESCALAS[lvl] || (ESCALAS[lvl] = G().escalas(lvl));
  const l = SORTEADAS[fonte][lvl]; if (!l.length) l.push(G()[fonte](lvl)); return l;
}
let lvl = "facil", idx = 0, mic = null, resumo = "";
let mode = "reel", useLetters = !!cfg.names, metro = cfg.metro !== false, loop = false;
let P = null, notes = [], bpm = { full: 80, slow: 60 }, sel = 0;
let ac = null, master = null, run = null, loading = false, cur = null, construido = false, gravando = false;

/* ---------- tela ---------- */
function html() {
  return `<div class="frs" data-lv="facil">
  <div class="frs-top"><a class="frs-voltar" href="#/ferramentas" aria-label="Voltar para Ferramentas">‹ Ferramentas</a><div class="frs-marca" id="frs-marca"><b>Naipe</b> Frases</div><button type="button" class="frs-gravar" id="frs-grav" aria-label="Modo gravação: tela limpa para gravar vídeo">● Gravar</button></div>
  <div class="frs-seg" id="frs-lvl" role="group" aria-label="Nível">${NIVS.map((k, i) => `<button type="button" data-l="${k}"><i></i>${FONTES.niveis.segs[i]}</button>`).join("")}</div>
  <div class="frs-pick">
    <button type="button" class="frs-nav" id="frs-prev" aria-label="Frase anterior">‹</button>
    <select id="frs-sel" aria-label="Escolher frase"></select>
    <button type="button" class="frs-nav" id="frs-next" aria-label="Próxima frase">›</button>
  </div>
  <p class="frs-sub" id="frs-sub"></p>
  <section class="frs-palco" id="frs-stage" aria-live="polite">
    <div class="frs-status" id="frs-status">Pronto</div>
    <div class="frs-grid">
      <svg id="frs-keys" viewBox="0 0 120 330" aria-label="Digitação do saxofone">
        <rect x="34" y="8" width="52" height="318" rx="26" fill="none" class="frs-corpo" stroke-width="2"/>
        <ellipse class="k ex" id="frs-k-oct" cx="14" cy="58" rx="9" ry="6"/><text x="6" y="44">8ª</text>
        <rect class="k ex" id="frs-k-pD" x="96" y="26" width="16" height="9" rx="4.5"/>
        <rect class="k ex" id="frs-k-pEb" x="96" y="40" width="16" height="9" rx="4.5"/>
        <rect class="k ex" id="frs-k-pF" x="96" y="54" width="16" height="9" rx="4.5"/>
        <circle class="k lh" id="frs-k-L1" cx="60" cy="74" r="14"/>
        <circle class="k ex" id="frs-k-bis" cx="60" cy="97" r="5"/>
        <circle class="k lh" id="frs-k-L2" cx="60" cy="120" r="14"/>
        <circle class="k lh" id="frs-k-L3" cx="60" cy="156" r="14"/>
        <rect class="k ex" id="frs-k-Gs" x="92" y="146" width="20" height="10" rx="5"/>
        <rect class="k ex" id="frs-k-Cs" x="92" y="162" width="20" height="10" rx="5"/>
        <line x1="40" y1="184" x2="80" y2="184" class="frs-linha-maos" stroke-width="2"/>
        <rect class="k ex" id="frs-k-sE" x="10" y="196" width="10" height="20" rx="5"/>
        <rect class="k ex" id="frs-k-sC" x="10" y="222" width="10" height="20" rx="5"/>
        <circle class="k rh" id="frs-k-R1" cx="60" cy="212" r="14"/>
        <circle class="k rh" id="frs-k-R2" cx="60" cy="248" r="14"/>
        <circle class="k rh" id="frs-k-R3" cx="60" cy="284" r="14"/>
        <rect class="k ex" id="frs-k-Eb" x="92" y="292" width="20" height="10" rx="5"/>
        <rect class="k ex" id="frs-k-C" x="92" y="308" width="20" height="10" rx="5"/>
      </svg>
      <div>
        <div class="frs-nota" id="frs-note">Dó</div>
        <div class="frs-oct" id="frs-oct">C4 · nota escrita</div>
        <div class="frs-fing" id="frs-fing"></div>
      </div>
    </div>
    <div class="frs-count" id="frs-count">1</div>
  </section>
  <div class="frs-pauta" id="frs-staffBox"><svg id="frs-staff" aria-label="Partitura da frase"></svg></div>
  <button type="button" class="frs-sair-grav" id="frs-sairgrav" aria-label="Sair do modo gravação">×</button>
  <p class="frs-grav-dica" id="frs-gravdica">Toque na tela para tocar ou parar</p>

  <div class="frs-sheet" id="frs-sheet" hidden>
    <div class="frs-sheetin" role="dialog" aria-modal="true" aria-labelledby="frs-sheetT">
      <div class="frs-sheethead"><b id="frs-sheetT">Ajustes</b><button type="button" class="frs-chip" id="frs-closeS">Fechar</button></div>
      <div class="frs-legenda"><span><i style="background:var(--mint)"></i>mão esquerda</span><span><i style="background:var(--gold)"></i>mão direita</span><span><i style="background:var(--coral)"></i>chaves extras</span></div>
      <div class="frs-bpm">
        <div><div class="frs-lbl">Andamento cheio</div><div class="frs-step"><button type="button" data-b="full" data-d="-4" aria-label="Diminuir">−</button><output id="frs-bFull">80</output><button type="button" data-b="full" data-d="4" aria-label="Aumentar">+</button></div></div>
        <div><div class="frs-lbl">Estudo</div><div class="frs-step"><button type="button" data-b="slow" data-d="-4" aria-label="Diminuir">−</button><output id="frs-bSlow">60</output><button type="button" data-b="slow" data-d="4" aria-label="Aumentar">+</button></div></div>
      </div>
      <div class="frs-row">
        <select id="frs-inst" aria-label="Instrumento"><option value="-9">Sax alto (Mi♭)</option><option value="-14">Sax tenor (Si♭)</option><option value="-2">Sax soprano (Si♭)</option></select>
        <button type="button" class="frs-chip" id="frs-metro" aria-pressed="true">Metrônomo</button>
        <button type="button" class="frs-chip" id="frs-loop" aria-pressed="false">Repetir</button>
        <button type="button" class="frs-chip" id="frs-names" aria-pressed="false">C D E</button>
      </div>
      <div class="frs-row">
        <button type="button" class="frs-chip" id="frs-mic" aria-pressed="true">Conferir com o microfone</button>
        <button type="button" class="frs-chip" id="frs-subir" aria-pressed="false">Subir +4 BPM a cada volta</button>
      </div>
      <p class="frs-lbl">No “Sua vez”, o microfone confere as notas (ou o ritmo) e pinta a partitura: verde certo, laranja errado, cinza sem som. Para o Subir andamento, ligue também o Repetir.</p>
      <p class="frs-lbl">Som do sax: amostras MusyngKite, de midi-js-soundfonts (licença CC BY-SA 3.0).</p>
    </div>
  </div>
  <div class="frs-dock" id="frs-dock">
    <div class="frs-dockin">
      <div class="frs-chips" id="frs-modes" role="group" aria-label="Modo"></div>
      <div class="frs-playrow">
        <button type="button" class="frs-btn" id="frs-play">Tocar</button>
        <button type="button" class="frs-adj" id="frs-openS" aria-haspopup="dialog"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="5" x2="17" y2="5"/><line x1="3" y1="10" x2="17" y2="10"/><line x1="3" y1="15" x2="17" y2="15"/></g><g fill="currentColor"><circle cx="7" cy="5" r="2.6"/><circle cx="13" cy="10" r="2.6"/><circle cx="8" cy="15" r="2.6"/></g></svg>Ajustes</button>
      </div>
    </div>
  </div>
</div>`;
}

const nomeFrase = p => (p.r ? "Trecho de " : "") + p.t;
function fillSel() {
  const ph = lista(), grupos = [];
  ph.forEach((p, i) => {
    const g = fonte === "niveis" ? (p.r ? "Trechos de músicas conhecidas" : "Frases Naipe") : p.grupo;
    let gr = grupos.find(x => x.g === g); if (!gr) grupos.push(gr = { g, itens: [] });
    gr.itens.push(`<option value="${i}">${String(i + 1).padStart(2, "0")} · ${esc(nomeFrase(p))}</option>`);
  });
  if (fonte === "niveis") grupos.sort((a, b) => (a.g.startsWith("Trechos") ? 0 : 1) - (b.g.startsWith("Trechos") ? 0 : 1));
  $("sel").innerHTML = grupos.map(g => `<optgroup label="${esc(g.g)}">${g.itens.join("")}</optgroup>`).join("") + (sorteio() ? `<option value="novo">＋ Sortear outra</option>` : "");
}
function setLevel(k) {
  lvl = k; fcfg(fonte).lvl = k; guardar(); raiz().dataset.lv = k;
  document.querySelectorAll("#frs-lvl button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === k));
  fillSel();
}
function setPhrase(i) {
  stop(); let ph = lista();
  if (sorteio() && i >= ph.length) { ph.push(G()[fonte](lvl)); fillSel(); i = ph.length - 1; }
  idx = (i + ph.length) % ph.length; fcfg(fonte).idx = idx; guardar(); P = ph[idx]; notes = parse(P.n); resumo = "";
  bpm = { full: P.f, slow: P.s }; $("bFull").value = bpm.full; $("bSlow").value = bpm.slow; $("sel").value = idx;
  const badge = `<span class="frs-badge">${FONTES[fonte].segs[NIVS.indexOf(lvl)]}</span>`;
  $("sub").innerHTML = badge + (fonte === "niveis"
    ? `${P.r ? `<b class="frs-tr">Trecho de ${P.t}</b> · ${P.c} · ` : `${P.g} · `}${P.k} · ${P.m}/4${P.sw ? " · swing" : ""}`
    : `<b class="frs-tr">${esc(P.g === "Leitura" || P.g === "Ritmo" ? P.t : P.g)}</b> · ${esc(P.k)} · ${P.m}/4`);
  sel = notes.findIndex(n => !n.rest); if (sel < 0) sel = 0; draw(); idle();
}
function accOf(n) { return n.acc > 0 ? "♯" : n.acc < 0 ? "♭" : ""; }
function show(i) {
  const n = notes[i]; if (!n) return;
  if (n.rest) { $("note").className = "frs-nota rest"; $("note").textContent = "Pausa"; $("oct").textContent = "respira"; $("fing").innerHTML = ""; ALL.forEach(id => $("k-" + id).classList.remove("on")); }
  else {
    const a = useLetters ? L[n.li] : PT[n.li], acc = accOf(n); $("note").className = "frs-nota"; if (run) { void $("note").offsetWidth; $("note").classList.add("pop"); }
    $("note").innerHTML = a + (acc ? `<sup>${acc}</sup>` : "");
    $("oct").textContent = `${L[n.li]}${acc}${n.oc} · nota escrita`;
    const k = fing(n.midi); ALL.forEach(id => $("k-" + id).classList.toggle("on", k.includes(id)));
    const dot = a => a.map(x => k.includes(x) ? "●" : "○").join(""); const ex = k.filter(x => XTRA[x]).map(x => XTRA[x]);
    $("fing").innerHTML = (k.includes("oct") ? '<span class="ex">8ª</span> · ' : "") + '<span class="lh">' + dot(["L1", "L2", "L3"]) + '</span> | <span class="rh">' + dot(["R1", "R2", "R3"]) + "</span>" + (ex.length ? ' <span class="ex">+ ' + ex.join(", ") + "</span>" : "") + (k.length === 0 ? ' <span class="ex">tudo solto</span>' : "");
  }
  document.querySelectorAll("#frs-staff .nh").forEach(e => e.classList.toggle("on", +e.dataset.i === i));
}

/* ---------- partitura: sempre inteira na tela, sem rolar ---------- */
const SY = 92, TOP = 32;
function draw() {
  if (!P || !construido) return;
  const sv = $("staff"), sb = $("staffBox"), sp = 8, m = P.m, ink = "currentColor";
  if (!sb.clientWidth) return; // tela escondida: desenha quando aparecer
  const total = notes.reduce((a, n) => a + n.dur, 0), nb = Math.ceil(total / m - 1e-9);
  let o = "";
  { const pv = {}; notes.forEach(n => { n.bar = Math.floor(n.start / m + 1e-9); if (n.rest) { n.accS = ""; return; }
    const k = n.bar + "-" + n.li + n.oc; let a = accOf(n); if (!n.acc && pv[k]) a = "♮"; pv[k] = n.acc; n.accS = a; }); }
  const BW = { .25: 1, .5: 1.45, .75: 1.7, 1: 2, 1.5: 2.4, 2: 2.9, 3: 3.3, 4: 3.7 };
  const units = per => { const us = []; notes.forEach((n, j) => { const s = Math.floor(n.bar / per), p = notes[j - 1]; us[s] = (us[s] || 0) + (n.accS ? .95 : 0) + (BW[n.dur] || 2) + (p && Math.floor(p.bar / per) === s && p.bar !== n.bar ? .8 : 0); }); return us; };
  // O rodapé fica logo acima da barra de abas; a tela reserva o espaço dele embaixo
  const dock = $("dock"), abas = document.querySelector(".abas");
  const ra = abas && getComputedStyle(abas).display !== "none" ? abas.getBoundingClientRect() : null;
  dock.style.bottom = (ra && ra.height ? Math.max(0, Math.round(innerHeight - ra.top)) : 0) + "px";
  // reserva embaixo só o que o rodapé cobre além do espaço que o app já deixa para a barra de abas
  const folga = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
  raiz().style.paddingBottom = gravando ? "" : Math.max(0, Math.round(innerHeight - dock.getBoundingClientRect().top - folga + 4)) + "px";
  // Espaço livre: da pauta até o rodapé (ou até o fim da tela no modo gravação)
  const limite = gravando ? innerHeight - 10 : dock.getBoundingClientRect().top;
  const aw = Math.max(240, sb.clientWidth - 8);
  const ah = Math.max(110, limite - (sb.getBoundingClientRect().top + (window.scrollY || 0)) - 18);
  let best = { Z: 0, per: nb };
  for (let k = 1; k <= nb; k++) { const per = Math.ceil(nb / k), ns = Math.ceil(nb / per);
    const Um = Math.max(...units(per)), Zw = aw / (72 + Um * 13), Zh = ah / ((ns - 1) * SY + TOP + 32 + 42), Z = Math.min(Zw, Zh, 1.25);
    if (Z > best.Z + .02) best = { Z, per }; }
  const Z = best.Z, per = best.per, sys = Math.ceil(nb / per), W = aw / Z;
  notes.forEach(n => n.sys = Math.floor(n.bar / per));
  const H = (sys - 1) * SY + TOP + 32 + 42; sv.setAttribute("viewBox", `0 0 ${W} ${H}`); sv.style.height = (H * Z) + "px";
  for (let s = 0; s < sys; s++) {
    const t = TOP + s * SY, x0 = s ? 40 : 58, last = s === sys - 1, ns = notes.filter(n => n.sys === s);
    let U = 0, pb = -1; ns.forEach((n, j) => { if (j && n.bar !== pb) U += .8; pb = n.bar; U += (n.accS ? .95 : 0) + (BW[n.dur] || 2); });
    const unit = Math.min((W - x0 - 14) / U, 26); let x = x0 + unit * .35; const bars = []; pb = -1;
    ns.forEach((n, j) => { if (j && n.bar !== pb) { bars.push(x + unit * .4); x += unit * .8; } pb = n.bar; x += n.accS ? unit * .95 : 0;
      n.t = t; n.x = x + 5; n.y = n.rest ? t + 16 : t + 32 - (n.dn - 30) * sp / 2; x += (BW[n.dur] || 2) * unit; });
    const xe = Math.min(W - 6, x + 4);
    for (let l = 0; l < 5; l++) o += `<line x1="4" x2="${xe}" y1="${t + l * sp}" y2="${t + l * sp}" stroke="${ink}" stroke-opacity=".85"/>`;
    o += `<text x="4" y="${t + 30}" font-family="'Noto Music',serif" font-size="40" fill="${ink}">𝄞</text>`;
    if (!s) o += `<text x="34" y="${t + 15}" font-weight="800" font-size="15" fill="${ink}">${m}</text><text x="34" y="${t + 31}" font-weight="800" font-size="15" fill="${ink}">4</text>`;
    bars.forEach(bx => o += `<line x1="${bx}" x2="${bx}" y1="${t}" y2="${t + 32}" stroke="${ink}"/>`);
    o += last ? `<line x1="${xe - 5}" x2="${xe - 5}" y1="${t}" y2="${t + 32}" stroke="${ink}"/><rect x="${xe - 2}" y="${t}" width="3.5" height="32" fill="${ink}"/>` : `<line x1="${xe}" x2="${xe}" y1="${t}" y2="${t + 32}" stroke="${ink}"/>`;
  }
  notes.forEach(n => {
    if (n.rest) {
      const g = { .25: "𝄿", .5: "𝄾", 1: "𝄽" }[n.dur];
      if (g) o += `<text x="${n.x - 5}" y="${n.t + 24}" font-family="'Noto Music',serif" font-size="${n.dur === 1 ? 30 : 26}" fill="${ink}">${g}</text>`;
      else if (n.dur === 2) o += `<rect x="${n.x - 6}" y="${n.t + 12}" width="12" height="4" fill="${ink}"/>`;
      else o += `<rect x="${n.x - 6}" y="${n.t + 8}" width="12" height="4" fill="${ink}"/>`;
      return; }
    const acc = n.accS;
    if (acc) o += `<text x="${n.x - 20}" y="${n.y + 7}" font-size="22" font-weight="700" font-family="'Noto Music',serif" fill="${ink}">${acc}</text>`;
    for (let l = 28; l >= n.dn; l -= 2) { const y = n.y + (n.dn - l) * sp / 2; o += `<line x1="${n.x - 9}" x2="${n.x + 9}" y1="${y}" y2="${y}" stroke="${ink}"/>`; }
    for (let l = 40; l <= n.dn; l += 2) { const y = n.y - (l - n.dn) * sp / 2; o += `<line x1="${n.x - 9}" x2="${n.x + 9}" y1="${y}" y2="${y}" stroke="${ink}"/>`; }
    o += `<ellipse class="nh${n.dur >= 2 ? " vazada" : ""}${n.res ? " r-" + n.res : ""}" data-i="${n.i}" cx="${n.x}" cy="${n.y}" rx="5.4" ry="3.9" transform="rotate(-20 ${n.x} ${n.y})"/>`;
    if ([.75, 1.5, 3].includes(n.dur)) o += `<circle cx="${n.x + 10}" cy="${n.y - ((n.dn % 2) ? 0 : 3)}" r="1.8" fill="${ink}"/>`;
  });
  const groups = {}; notes.forEach(n => { n.solo = 0; if (n.rest) return; if (n.dur < 1) { const g = Math.floor(n.start + 1e-9); (groups[g] = groups[g] || []).push(n); } else n.solo = 1; });
  Object.values(groups).forEach(g => {
    if (g.length === 1) { g[0].solo = 1; return; }
    const up = g.reduce((a, n) => a + n.dn, 0) / g.length < 34, sx = n => up ? n.x + 4.8 : n.x - 4.8;
    const by = up ? Math.min(...g.map(n => n.y)) - 28 : Math.max(...g.map(n => n.y)) + 28, th = up ? 0 : -4, off = up ? 6 : -6;
    g.forEach(n => o += `<line x1="${sx(n)}" x2="${sx(n)}" y1="${n.y}" y2="${by}" stroke="${ink}" stroke-width="1.3"/>`);
    o += `<rect x="${sx(g[0]) - .6}" y="${by + th}" width="${sx(g[g.length - 1]) - sx(g[0]) + 1.2}" height="4" fill="${ink}"/>`;
    g.forEach((n, j) => { if (n.dur !== .25) return; const nx = g[j + 1], pv = g[j - 1];
      if (nx && nx.dur === .25) o += `<rect x="${sx(n)}" y="${by + th + off}" width="${sx(nx) - sx(n)}" height="4" fill="${ink}"/>`;
      else if (!(pv && pv.dur === .25)) { const d = nx ? 7 : -7; o += `<rect x="${Math.min(sx(n), sx(n) + d)}" y="${by + th + off}" width="7" height="4" fill="${ink}"/>`; } });
  });
  notes.forEach(n => { if (!n.solo || n.dur >= 4) return; const up = n.dn < 34, x = up ? n.x + 4.8 : n.x - 4.8, y2 = up ? n.y - 28 : n.y + 28;
    o += `<line x1="${x}" x2="${x}" y1="${n.y}" y2="${y2}" stroke="${ink}" stroke-width="1.3"/>`;
    if (n.dur < 1) o += up ? `<path d="M${x} ${y2} q 2 8 8 12 q 2 4 -1 9" fill="none" stroke="${ink}" stroke-width="2"/>` : `<path d="M${x} ${y2} q 2 -8 8 -12 q 2 -4 -1 -9" fill="none" stroke="${ink}" stroke-width="2"/>`;
  });
  notes.forEach(n => { if (!n.rest) o += `<circle class="hit" data-i="${n.i}" cx="${n.x}" cy="${n.y}" r="12"/>`; });
  o += `<rect id="frs-cur" x="-20" y="0" width="3" height="56" rx="1.5" opacity=".8"/>`;
  sv.innerHTML = o; cur = $("cur"); show(sel);
  if (!run) idle();
}
function moveCur(x, s) { if (cur) { cur.setAttribute("x", x - 1.5); cur.setAttribute("y", TOP + s * SY - 12); } }

/* ---------- som ---------- */
function osc(type, f, t, dest, det) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; if (det) o.detune.value = det; o.connect(dest); o.start(t); return o; }
const INST = { "-9": "alto", "-14": "tenor", "-2": "soprano" }, RNG = { alto: [51, 80], tenor: [46, 75], soprano: [58, 87] }, RAW = {}, BUF = {};
function prefetch(k) {
  if (!RAW[k]) { const [a, b] = RNG[k], ms = []; for (let m = a; m <= b; m++) ms.push(m);
    RAW[k] = Promise.all(ms.map(m => fetch(`frases/sax/${k}/${m}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null).then(ab => [m, ab]))); }
  return RAW[k];
}
async function loadBuf(k) {
  if (BUF[k]) return BUF[k]; const list = await prefetch(k), out = {};
  await Promise.all(list.map(([m, ab]) => ab ? new Promise(res => { try { ac.decodeAudioData(ab.slice(0), b => { out[m] = b; res(); }, () => res()); } catch { res(); } }) : null));
  if (!Object.keys(out).length) delete RAW[k]; // sem internet: tenta de novo no próximo toque
  else BUF[k] = out;
  return out;
}
function tone(midi, t, d) {
  const iv = +instAtual(), k = INST[instAtual()], cm = midi + iv, buf = BUF[k] && BUF[k][cm];
  if (buf) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf;
    const e = Math.max(.07, d * .94); if (e > buf.duration - .3) { s.loop = true; s.loopStart = .9; s.loopEnd = Math.min(2.9, buf.duration - .1); }
    s.connect(g); g.connect(master); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.6, t + .012); g.gain.setValueAtTime(1.6, t + e - .05); g.gain.linearRampToValueAtTime(0, t + e + .03);
    s.start(t); s.stop(t + e + .06); return; }
  synth(midi, t, d);
}
function synth(midi, t, d) {
  const f = 440 * 2 ** ((midi + +instAtual() - 69) / 12), g = ac.createGain(), fl = ac.createBiquadFilter();
  fl.type = "lowpass"; fl.Q.value = 3; fl.frequency.setValueAtTime(900, t); fl.frequency.linearRampToValueAtTime(2600, t + .04); fl.frequency.linearRampToValueAtTime(1700, t + .25);
  fl.connect(g); g.connect(master); const e = Math.max(.05, d * .9);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .02); g.gain.linearRampToValueAtTime(.16, t + .1); g.gain.setValueAtTime(.16, Math.max(t + .02, t + e - .03)); g.gain.linearRampToValueAtTime(0, t + e);
  const a = osc("sawtooth", f, t, fl), b = ac.createOscillator(), lv = ac.createGain(); b.type = "square"; b.frequency.value = f; b.detune.value = 7; lv.gain.value = .3; b.connect(lv); lv.connect(fl); b.start(t);
  if (d > .35) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.2; lg.gain.value = f * .004; l.connect(lg); lg.connect(a.frequency); l.start(t + .2); l.stop(t + e); }
  a.stop(t + e + .02); b.stop(t + e + .02);
}
function click(t, acc) { const g = ac.createGain(); g.connect(master); g.gain.setValueAtTime(acc ? .2 : .11, t); g.gain.exponentialRampToValueAtTime(.001, t + .04); const o = osc("square", acc ? 1760 : 1200, t, g); o.stop(t + .05); }
function sw(x) { const f = Math.floor(x + 1e-9), r = x - f; return P.sw && Math.abs(r - .5) < 1e-6 ? f + 2 / 3 : x; }
function plan() {
  const c = b => ({ c: 1, bpm: b }), p = (b, l, a) => ({ bpm: b, l, a });
  if (mode === "estudo") return [c(bpm.slow), p(bpm.slow, fonte === "ritmo" ? "Ouça" : "Estudo", 1)];
  if (mode === "leia") return [c(bpm.slow), p(bpm.slow, "Sua vez: leia", 0), c(bpm.slow), p(bpm.slow, "Confira", 1)];
  if (mode === "repete") return [c(bpm.slow), p(bpm.slow, "Escuta", 1), c(bpm.slow), p(bpm.slow, "Sua vez", 0)];
  return [c(bpm.full), p(bpm.full, "Andamento cheio", 1), c(bpm.slow), p(bpm.slow, "Estudo", 1)];
}
function schedule(t) {
  const total = notes.reduce((a, n) => a + n.dur, 0), segs = plan(), cn = P.m === 3 ? 3 : 4;
  notes.forEach(n => { n.ms = sw(n.start); n.me = sw(n.start + n.dur); });
  segs.forEach(s => { const b = 60 / s.bpm; s.t0 = t; s.b = b;
    if (s.c) { s.n = cn; for (let k = 0; k < cn; k++) click(t + k * b, k % (P.m === 3 ? 3 : 2) === 0); s.end = t + cn * b; }
    else { if (s.a) notes.forEach(n => { if (!n.rest) tone(n.midi, t + n.ms * b, (n.me - n.ms) * b); });
      if (s.a === 0 && conferir()) { s.confere = true; s.frames = []; s.ataques = []; }
      // no Ritmo, o "Sua vez" fica sem clique quando o microfone confere (o clique confundiria a escuta)
      if (metro && !(s.confere && P.ritmo)) for (let k = 0; k < total; k++) click(t + k * b, k % P.m === 0); s.end = t + total * b; }
    t = s.end; });
  return segs;
}
async function start() {
  if (loading) return;
  const M = MT();
  if (!M || !M.liberar()) { $("status").textContent = "Este navegador não toca áudio"; return; }
  ac = M.contexto();
  M.assumirSom("frases", () => parar(false)); // o metrônomo, a banda e as outras ferramentas param
  const k = INST[instAtual()];
  if (!BUF[k]) {
    loading = true; $("play").disabled = true;
    $("status").innerHTML = "Carregando o som do <span>sax</span>…";
    await loadBuf(k);
    loading = false; $("play").disabled = false;
    if (!ativa()) { idle(); return; }
    if (!BUF[k]) app() && app().avisar("Sem internet: o som do sax não carregou. Vai tocar com um som simples.");
  }
  if (conferir() && plan().some(x => x.a === 0) && !mic) {
    $("status").innerHTML = "Ligando o <span>microfone</span>…"; $("play").disabled = true;
    try { mic = await E().ligar(aoQuadro); }
    catch (err) { cfg.mic = false; guardar(); tog("mic", false); app() && app().avisar((window.NaipeMic ? window.NaipeMic.mensagem(err).titulo : "Microfone indisponível") + ". Segue sem conferir."); }
    $("play").disabled = false;
    if (!ativa()) { if (mic) { mic.desligar(); mic = null; } idle(); return; }
  }
  notes.forEach(n => { n.res = null; }); resumo = ""; pintarResultados();
  master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
  run = { segs: schedule(ac.currentTime + .15), desde: Date.now(), frase: FONTES[fonte].diario + " · " + nomeFrase(P), antigos: [] };
  $("play").textContent = "Parar"; $("play").classList.add("stop");
  M.telaAcesa("frases", true);
  requestAnimationFrame(tick);
}
function stop() {
  if (master) { try { master.gain.setValueAtTime(0, ac.currentTime); master.disconnect(); } catch { /* já parado */ } master = null; }
  if (run) contarTempo();
  run = null;
  if (mic) { mic.desligar(); mic = null; }
  if (MT()) { MT().soltarSom("frases"); MT().telaAcesa("frases", gravando); }
  if (!construido) return;
  $("count").classList.remove("show"); $("play").textContent = "Tocar"; $("play").classList.remove("stop"); idle();
}
// Parar de tocar pela pessoa (botão, fim da frase ou saída da tela): oferece o registro no Diário
function parar(oferecer = true) { stop(); if (oferecer) oferecerDiario(); }
function idle() {
  if (!construido) return;
  $("status").innerHTML = resumo ? `Resultado · <span>${esc(resumo)}</span>` : `Pronto · <span>${mode === "reel" ? bpm.full : bpm.slow} BPM</span>`; moveCur(-20, 0);
}
function tick() {
  if (!run) return; const now = ac.currentTime, segs = run.segs, ultimo = segs[segs.length - 1], endT = ultimo.end;
  if (now >= endT) {
    if (fonte === "escalas" && run.escReg !== segs && window.NaipeProgresso) { run.escReg = segs; window.NaipeProgresso.registrar("esc", bpm.slow); }
    if (loop) { run.antigos = run.antigos.concat(segs.filter(x => x.confere && !x.avaliado)); subirAndamento(); run.segs = schedule(endT); }
    else if (!ultimo.confere || now >= endT + .45) { conferirPendentes(now, true); parar(); return; }
    else $("status").innerHTML = "Conferindo…";
  }
  conferirPendentes(now);
  const s = run.segs.find(x => now >= x.t0 && now < x.end);
  if (s) {
    if (s.c) { $("count").textContent = Math.min(s.n, Math.floor((now - s.t0) / s.b) + 1); $("count").classList.add("show"); $("status").innerHTML = `Contagem · <span>${s.bpm} BPM</span>`; }
    else { $("count").classList.remove("show"); $("status").innerHTML = `${s.l} · <span>${s.bpm} BPM</span>`;
      const bp = (now - s.t0) / s.b, bi = Math.floor(bp); if (bi !== run.lb) { run.lb = bi; const st = $("stage"); st.classList.remove("beat"); void st.offsetWidth; st.classList.add("beat"); } let i = 0; while (i < notes.length - 1 && notes[i + 1].ms <= bp) i++;
      if (i !== sel) { sel = i; show(i); } const n = notes[i], nx = notes[i + 1], fr = Math.min(1, (bp - n.ms) / (n.me - n.ms));
      moveCur(nx && nx.sys === n.sys ? n.x + (nx.x - n.x) * fr : n.x + fr * 14, n.sys); }
  }
  requestAnimationFrame(tick);
}

/* ---------- Conferência pelo microfone (o "Sua vez" do Leia e confira e do Escuta e repete) ---------- */
const conferir = () => !!cfg.mic && !!E();
function aoQuadro(fr) {
  if (!run || !ac) return;
  const t = fr.t - E().latencia(ac);
  run.segs.concat(run.antigos).forEach(s => {
    if (!s.confere || s.avaliado || t < s.t0 - .05 || t > s.end + .3) return;
    s.frames.push({ t, midi: fr.midi, rms: fr.rms });
    if (!s.det) s.det = E().detectorDeAtaques(a => s.ataques.push(a));
    s.det({ t, rms: fr.rms });
  });
}
function conferirPendentes(now, forca) {
  run.segs.concat(run.antigos).forEach(s => { if (s.confere && !s.avaliado && (forca || now > s.end + .4)) avaliar(s); });
}
function avaliar(s) {
  s.avaliado = true;
  const alvo = notes.filter(n => !n.rest); let ok = 0, msg;
  if (P.ritmo) {
    const usados = new Set(), tol = Math.max(.07, .12 * s.b), janela = Math.max(.18, .45 * s.b);
    let cedo = 0, tarde = 0, falta = 0;
    alvo.forEach(n => {
      const T = s.t0 + n.ms * s.b; let melhor = -1, dm = 1e9;
      s.ataques.forEach((a, i) => { if (usados.has(i)) return; const d = a - T; if (Math.abs(d) < Math.abs(dm) && Math.abs(d) <= janela) { dm = d; melhor = i; } });
      if (melhor < 0) { n.res = "falta"; falta++; return; }
      usados.add(melhor);
      if (Math.abs(dm) <= tol) { n.res = "ok"; ok++; } else if (dm < 0) { n.res = "cedo"; cedo++; } else { n.res = "tarde"; tarde++; }
    });
    const extra = s.ataques.length - usados.size;
    msg = `${ok} de ${alvo.length} no tempo${cedo ? ` · ${cedo} adiantou` : ""}${tarde ? ` · ${tarde} atrasou` : ""}${falta ? ` · ${falta} faltou` : ""}${extra > 0 ? ` · ${extra} a mais` : ""}`;
  } else {
    const desl = +instAtual(); let falta = 0;
    alvo.forEach(n => {
      const a = s.t0 + n.ms * s.b, b = s.t0 + n.me * s.b, w = b - a, ini = a + Math.min(.25 * w, .12), fim = b - Math.min(.1 * w, .05);
      const fr = s.frames.filter(f => f.t >= ini && f.t <= fim && f.midi !== null && f.rms > .015);
      if (fr.length < 2) { n.res = "falta"; falta++; return; }
      const certos = fr.filter(f => ((((f.midi - desl) - n.midi) % 12) + 12) % 12 === 0).length;
      if (certos / fr.length >= .4) { n.res = "ok"; ok++; } else n.res = "erro";
    });
    msg = `${ok} de ${alvo.length} notas certas${falta ? ` · ${falta} sem som` : ""}`;
  }
  resumo = msg; pintarResultados();
  if (window.NaipeProgresso && alvo.length) window.NaipeProgresso.registrar(P.ritmo ? "rit" : fonte === "leitura" ? "lei" : "rep", ok / alvo.length * 100);
  if (construido) $("status").innerHTML = `Resultado · <span>${esc(msg)}</span>`;
}
function pintarResultados() {
  if (!construido) return;
  document.querySelectorAll("#frs-staff .nh").forEach(e => {
    const n = notes[+e.dataset.i]; e.classList.remove("r-ok", "r-erro", "r-falta", "r-cedo", "r-tarde");
    if (n && n.res) e.classList.add("r-" + n.res);
  });
}
function subirAndamento() {
  if (!cfg.subir) return;
  bpm.slow = Math.min(Math.max(bpm.full, bpm.slow), bpm.slow + 4);
  if (bpm.slow > bpm.full) bpm.full = bpm.slow;
  $("bSlow").value = bpm.slow; $("bFull").value = bpm.full;
}

/* ---------- Diário: tempo estudado na ferramenta ---------- */
let estudado = 0; const porFrase = new Map();
function contarTempo() {
  const ms = Math.max(0, Date.now() - run.desde); estudado += ms;
  porFrase.set(run.frase, (porFrase.get(run.frase) || 0) + ms);
}
async function oferecerDiario() {
  const min = estudado / 60000;
  if (min < 1 || !app()) return;
  const frases = [...porFrase.entries()].sort((a, b) => b[1] - a[1]).map(([f]) => f);
  const nome = frases.length > 2 ? `${frases.slice(0, 2).join("; ")} e mais ${frases.length - 2}` : frases.join("; ");
  estudado = 0; porFrase.clear();
  const m = Math.max(1, Math.round(min));
  if (gravando) modoGravacao(false);
  const ok = await app().confirmar("Registrar no Diário?", `Você estudou ${m} min (${nome}). Quer registrar essa prática no Diário?`, `Registrar ${m} min`);
  if (ok) app().registrarPratica(m, nome);
}

/* ---------- modo gravação: só o palco e a partitura, para gravar a tela ---------- */
function modoGravacao(sim) {
  gravando = sim;
  document.body.classList.toggle("fat-gravando", sim);
  raiz().classList.toggle("gravacao", sim);
  if (MT()) MT().telaAcesa("frases", sim || !!run);
  try {
    if (sim && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    if (!sim && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  } catch { /* iPhone: fica só a tela limpa */ }
  const d = $("gravdica");
  if (sim) { d.classList.add("visivel"); clearTimeout(modoGravacao.t); modoGravacao.t = setTimeout(() => d.classList.remove("visivel"), 2500); }
  requestAnimationFrame(draw);
}

/* ---------- controles ---------- */
function tog(id, v) { $(id).setAttribute("aria-pressed", v); }
function setMode(m) { mode = m; fcfg(fonte).mode = m; guardar(); document.querySelectorAll("#frs-modes .frs-chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m)); if (!run) idle(); }
function openS() { $("sheet").hidden = false; $("closeS").focus(); }
function closeS() { $("sheet").hidden = true; $("openS").focus(); }
function ligar() {
  $("lvl").addEventListener("click", e => { const bt = e.target.closest("button"); const k = bt && bt.dataset.l; if (k) { setLevel(k); setPhrase(0); } });
  $("sel").addEventListener("change", () => setPhrase($("sel").value === "novo" ? lista().length : +$("sel").value));
  $("prev").addEventListener("click", () => setPhrase(idx - 1));
  $("next").addEventListener("click", () => setPhrase(idx + 1));
  $("play").addEventListener("click", () => run ? parar() : start());
  $("modes").addEventListener("click", e => { const m = e.target.dataset.m; if (m) { stop(); setMode(m); } });
  document.querySelectorAll(".frs-step button").forEach(b => b.addEventListener("click", () => { const k = b.dataset.b; bpm[k] = Math.max(40, Math.min(260, bpm[k] + +b.dataset.d)); $(k === "full" ? "bFull" : "bSlow").value = bpm[k]; if (!run) idle(); }));
  $("metro").addEventListener("click", () => { metro = !metro; cfg.metro = metro; guardar(); tog("metro", metro); });
  $("loop").addEventListener("click", () => { loop = !loop; tog("loop", loop); });
  $("mic").addEventListener("click", () => { cfg.mic = !cfg.mic; guardar(); tog("mic", cfg.mic); });
  $("subir").addEventListener("click", () => { cfg.subir = !cfg.subir; guardar(); tog("subir", cfg.subir); if (cfg.subir && !loop) { loop = true; tog("loop", true); } });
  $("names").addEventListener("click", () => { useLetters = !useLetters; cfg.names = useLetters; guardar(); tog("names", useLetters); show(sel); });
  $("inst").addEventListener("change", () => { const v = $("inst").value; cfg.inst = v === instDoApp() ? null : v; guardar(); stop(); prefetch(INST[v]); });
  $("staff").addEventListener("click", e => { const i = e.target.dataset && e.target.dataset.i; if (i !== undefined && !run) { sel = +i; show(sel); const n = notes[sel]; moveCur(n.x, n.sys); } });
  $("openS").addEventListener("click", openS); $("closeS").addEventListener("click", closeS);
  $("sheet").addEventListener("click", e => { if (e.target === $("sheet")) closeS(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && construido && !$("sheet").hidden) closeS(); });
  $("grav").addEventListener("click", () => modoGravacao(true));
  $("sairgrav").addEventListener("click", e => { e.stopPropagation(); modoGravacao(false); });
  // No modo gravação, um toque em qualquer lugar toca ou para
  raiz().addEventListener("click", e => { if (!gravando || e.target.closest("#frs-sairgrav")) return; run ? parar() : start(); });
  let lw = 0; new ResizeObserver(() => { const w = $("staffBox").clientWidth; if (w && w !== lw) { lw = w; draw(); } }).observe($("staffBox"));
  addEventListener("resize", () => { if (ativa()) draw(); });
}

function aplicarFonte() {
  const F = FONTES[fonte], fc = fcfg(fonte);
  raiz().dataset.fonte = fonte;
  $("marca").innerHTML = F.marca;
  document.querySelectorAll("#frs-lvl button").forEach((b, i) => { b.innerHTML = `<i></i>${F.segs[i]}`; });
  $("modes").innerHTML = F.modos.map(([m, t]) => `<button type="button" class="frs-chip" data-m="${m}">${t}</button>`).join("");
  setMode(F.modos.some(x => x[0] === fc.mode) ? fc.mode : F.modo);
  setLevel(NIVS.includes(fc.lvl) ? fc.lvl : "facil");
  setPhrase(Math.max(0, Math.min(fc.idx || 0, lista().length - 1)));
}
function render() {
  const el = document.getElementById("frases-conteudo"); if (!el) return;
  const f = fonteDaRota();
  if (!construido) {
    el.innerHTML = html(); construido = true; ligar();
    tog("metro", metro); tog("names", useLetters); tog("mic", cfg.mic); tog("subir", cfg.subir);
    $("inst").value = instAtual();
    fonte = f; aplicarFonte();
  } else {
    if (f !== fonte) { parar(false); fonte = f; aplicarFonte(); }
    if (!run) $("inst").value = instAtual(); // segue o sax dos Ajustes do app, se a pessoa não escolheu outro aqui
  }
  prefetch(INST[instAtual()]); // baixa só o instrumento escolhido, já ao abrir a ferramenta
  requestAnimationFrame(draw);
}

window.addEventListener("hashchange", () => {
  if (ativa()) return;
  if (gravando) modoGravacao(false);
  if (run) parar(); else oferecerDiario();
});
if (ativa()) render();

window.NaipeFrases = { render, parar: () => parar(false), _teste: () => ({ notes, run, inst: +instAtual(), P, resumo }), estado: () => ({ tocando: !!run, nivel: lvl, frase: P && nomeFrase(P), inst: INST[instAtual()], estudado, carregado: Object.keys(BUF) }) };
})();
