/* Blomrabatten – data och ALL text appen SÄGER, inklusive ihopsatta meningar.
   generate.py läser denna fil med node och plockar ut exakt samma strängar som
   appen kommer att tala, så varje mening får en mp3-fil. */
(function () {
  var G = (typeof window !== 'undefined') ? window : globalThis;

  var EN = ['noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio',
    'elva', 'tolv', 'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitten'];
  var TIA = ['', '', 'tjugo', 'trettio', 'fyrtio', 'femtio', 'sextio', 'sjuttio', 'åttio', 'nittio'];

  function talord(n) {
    n = Math.round(n);
    if (n < 0 || n > 99) return String(n);
    if (n < 20) return EN[n];
    var t = Math.floor(n / 10), e = n % 10;
    return TIA[t] + (e ? EN[e] : '');
  }

  /* mål per rabatt: omkrets i cm, yta i rutor (en blomma per ruta) */
  var nivaer = [
    {
      nr: 1, namn: 'Nivå 1', typ: 'omkrets',
      intro: 'Nivå 1. Ställ in längd och bredd så att omkretsen blir rätt.',
      uppgifter: [
        { omkrets: 14 }, { omkrets: 12 }, { omkrets: 20 }, { omkrets: 18 }, { omkrets: 6 }
      ]
    },
    {
      nr: 2, namn: 'Nivå 2', typ: 'yta',
      intro: 'Nivå 2. Ställ in längd och bredd så att ytan blir rätt.',
      uppgifter: [
        { yta: 6 }, { yta: 12 }, { yta: 24 }, { yta: 30 }, { yta: 40 }
      ]
    },
    {
      nr: 3, namn: 'Nivå 3', typ: 'bada',
      intro: 'Nivå 3. Ställ in både omkretsen och ytan.',
      uppgifter: [
        { omkrets: 14, yta: 12 }, { omkrets: 20, yta: 24 },
        { omkrets: 22, yta: 18 }, { omkrets: 26, yta: 40 }, { omkrets: 10, yta: 6 }
      ]
    }
  ];

  /* frågan som skrivs och läses upp för varje rabatt */
  function fraga(u) {
    if (u.yta && u.omkrets) {
      return 'Kotten vill ha en rabatt med omkretsen ' + talord(u.omkrets) +
        ' centimeter och ytan ' + talord(u.yta) + ' rutor.';
    }
    if (u.omkrets) {
      return 'Kotten vill ha en rabatt med omkretsen ' + talord(u.omkrets) + ' centimeter.';
    }
    return 'Kotten vill ha en rabatt med ytan ' + talord(u.yta) + ' rutor.';
  }

  /* belöningsrepliken när rabatten stämmer */
  function bra(u) {
    if (u.yta && u.omkrets) {
      return 'Bra! Omkretsen är ' + talord(u.omkrets) + ' centimeter och ytan är ' +
        talord(u.yta) + ' rutor.';
    }
    if (u.omkrets) return 'Bra! Omkretsen är ' + talord(u.omkrets) + ' centimeter.';
    return 'Bra! Ytan är ' + talord(u.yta) + ' rutor.';
  }

  /* Ledtråd efter många tryck utan mål. Meningen byggs bara av målets egna
     tal (aldrig av nuvarande räknevärden), så generate.py kan plocka ut
     exakt de strängar som appen kan komma att tala. */
  function hint(u, omkOk, ytaOk) {
    if (u.omkrets && u.yta) {
      if (omkOk) return 'Omkretsen är rätt. Pröva på ytan.';
      if (ytaOk) return 'Ytan är rätt. Pröva på omkretsen.';
      return 'Målet är ' + talord(u.omkrets) + ' centimeter och ' + talord(u.yta) + ' rutor.';
    }
    if (u.omkrets) return 'Omkretsen är ' + talord(u.omkrets) + ' centimeter. Pröva igen.';
    return 'Ytan är ' + talord(u.yta) + ' rutor. Pröva igen.';
  }

  var FRASER = {
    start: 'Välkommen! Ställ in längd och bredd så att rabatten blir rätt.',
    klarniva: 'Nivån är klar!',
    klar: 'Alla nivåer är klara! Du kan omkrets och area!',
    saknasLjud: 'Ljudet är av. Du kan fortsätta tyst.'
  };

  G.BL = {
    talord: talord, nivaer: nivaer, fraga: fraga, bra: bra, hint: hint, FRASER: FRASER,
    START: { L: 7, B: 4 }, MINL: 1, MAXL: 12, MINB: 1, MAXB: 9, FIGURER: 5
  };
})();