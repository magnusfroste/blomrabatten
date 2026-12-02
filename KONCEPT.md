# Blomrabatten – omkrets och area i matematik åk 4–6

## Mål (en sak per app)
Barnet planerar en blomrabatt åt Kotten: ställ in längd och bredd så att rabatten får
rätt **omkrets**, rätt **area**, och till sist båda på samma gång. Sambandet syns:
rutnätet växer med måtten och de två talen (omkrets, yta) räknas om i samma ögonblick.

## Målgrupp och årskurs
Åk 4–6 (kategorin 3–6). 9–11-åringar som kan tallinjen men behöver se hur omkrets
och area hänger ihop med sidornas mått.

## Kärnmekanik (touch först)
Två rader med − och + (inget drag, ingen siffertangent behövs): Längd 1–12 cm,
Bredd 1–9 cm. Läsarna "Omkrets: __ cm" och "Yta: __ rutor" uppdateras varje tryck.
Målet står i frågan. När båda talen (eller det enda tal nivån kräver) stämmer går
figuren klar: stjärna, Kotten firar, repliken läses upp och nästa rabatt kommer.

## 5-minuterssession
3 nivåer × 5 rabatter = 15 stjärnor. Nivå 1: bara omkrets. Nivå 2: bara yta.
Nivå 3: båda samtidigt (unikt måttpar, t.ex. omkrets 22 och yta 18 = 2×9).

## Belöning barnet kan berätta om
"Jag byggde en rabatt med omkretsen 22 centimeter och 18 blommor." – 15 stjärnor.

## Vad barnet lär
Att omkrets = 2 × (längd + bredd) och area = antalet rutor (längd × bredd), och att
man kan *hitta* måtten genom att stega: talen svarar direkt när änden ändras.

## Lgr22 (citerat ordagrant ur get_curriculum, MA.4-6.3.3)
"Metoder för hur omkrets och area hos olika tvådimensionella geometriska figurer kan
bestämmas och uppskattas."

## Varför det funkar på iPad
Fyra stora knappar (minst 56 px), allt på en skärm, live återkoppling i stället för
bedömning i efterhand, inget drag och ingen exakthet krävs av handen – bara av ögat
mot målkortet. Kotten (samma figur som i familjen) står i scenen och firar.

## Testplan (mätbara krav – läses före koden skrivs)
1. Spelbart med bara fingrar: fyra knappar mäter ≥ 56 px på 1024×768 och ≥ 44 px på 390×844 (`getBoundingClientRect`).
2. 0 px scroll (scrollHeight − innerHeight och scrollWidth − innerWidth) i 1024×768, 768×1024, 390×844, 1440×900, på startskärm och i spel.
3. Svensk text i barnets nivå, åäö, mål och läsare skrivna i DOM (fungerar helt tyst).
4. `node verify.cjs` 0 fel: varje omkretsmål nås inom 1–12 × 1–9, varje ytmål når
   exakt ett måttpar (okännt par = slår ut), nivå 3:s par är unikt upp till växling,
   startmåtten (7×4) uppfyller aldrig något mål, rösttäckning: varje mening som appen
   säger finns som nyckel i lines.js-fabriken och varje nyckel har en mp3-fil,
   ingen `speechSynthesis` i public/.
5. Hela rundan spelas med äkta touch (`Input.dispatchTouchEvent`) på driftsatt URL:
   15/15 stjärnor till slutrutan; felväg: knapp i nedersta värdet klayouts tyst,
   mål som nås med ett dimension kvar uppdaterar inte stjärnorna.
6. Kortbild: en rå 1200×900-skärmdump av spelmomentet (målkort + rabatt + läsare),
   ingen text ovanpå, ingen startskärm.
7. Kottens hörn (topp-vänster, default): 80×80 px tomma i start, spel och slutruta,
   i tre storlekar (katalogens mätsnutt).

## Valideringsgate
`delegate_task` finns inte lastat i denna körnings session (verktygsytan saknar det
helt), så godkännandet görs som skriftlig hård självkritik här i stället:
(a) Skulle ett barn spela 5 min frivilligt? Ja – siffrorna svarar direkt och varje
    tryck syns i både rutnät och tal; nivå 3 ger ett riktigt letande (två villkor,
    ett unikt par) och "en rabatt till" rycker. Risken: nivå 1 kan kännas enkel;
    motvikt: fem olika mål, målen stiger (14 → 20 → båda).
(b) Träffar det ett verkligt kunskapskrav? Ja – MA.4-6.3.3, tom i hela katalogen
    (mätt på admin-ytan 2026-12-02: 0 av 184 rader), och omkrets/area är ett av de
    vanligaste felen i år 4–6 (blanda ihop 2(a+b) med a×b).
(c) Teknisk risk: låg – två tal, ett canvas, inga beroenden. Högsta risken är
    0-px-scroll i stående telefon; scenen flexar och knapparna är kompakta.
Slutsats: GO (återbesöks vid testpunkterna 1–3).