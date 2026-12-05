(function () {
  const names = `
H:Hydrogen;He:Helium;Li:Lithium;Be:Beryllium;B:Boron;C:Carbon;N:Nitrogen;O:Oxygen;F:Fluorine;Ne:Neon;
Na:Sodium;Mg:Magnesium;Al:Aluminium;Si:Silicon;P:Phosphorus;S:Sulfur;Cl:Chlorine;Ar:Argon;
K:Potassium;Ca:Calcium;Sc:Scandium;Ti:Titanium;V:Vanadium;Cr:Chromium;Mn:Manganese;Fe:Iron;Co:Cobalt;Ni:Nickel;Cu:Copper;Zn:Zinc;Ga:Gallium;Ge:Germanium;As:Arsenic;Se:Selenium;Br:Bromine;Kr:Krypton;
Rb:Rubidium;Sr:Strontium;Y:Yttrium;Zr:Zirconium;Nb:Niobium;Mo:Molybdenum;Tc:Technetium;Ru:Ruthenium;Rh:Rhodium;Pd:Palladium;Ag:Silver;Cd:Cadmium;In:Indium;Sn:Tin;Sb:Antimony;Te:Tellurium;I:Iodine;Xe:Xenon;
Cs:Caesium;Ba:Barium;La:Lanthanum;Ce:Cerium;Pr:Praseodymium;Nd:Neodymium;Pm:Promethium;Sm:Samarium;Eu:Europium;Gd:Gadolinium;Tb:Terbium;Dy:Dysprosium;Ho:Holmium;Er:Erbium;Tm:Thulium;Yb:Ytterbium;Lu:Lutetium;
Hf:Hafnium;Ta:Tantalum;W:Tungsten;Re:Rhenium;Os:Osmium;Ir:Iridium;Pt:Platinum;Au:Gold;Hg:Mercury;Tl:Thallium;Pb:Lead;Bi:Bismuth;Po:Polonium;At:Astatine;Rn:Radon;
Fr:Francium;Ra:Radium;Ac:Actinium;Th:Thorium;Pa:Protactinium;U:Uranium;Np:Neptunium;Pu:Plutonium;Am:Americium;Cm:Curium;Bk:Berkelium;Cf:Californium;Es:Einsteinium;Fm:Fermium;Md:Mendelevium;No:Nobelium;Lr:Lawrencium;
Rf:Rutherfordium;Db:Dubnium;Sg:Seaborgium;Bh:Bohrium;Hs:Hassium;Mt:Meitnerium;Ds:Darmstadtium;Rg:Roentgenium;Cn:Copernicium;Nh:Nihonium;Fl:Flerovium;Mc:Moscovium;Lv:Livermorium;Ts:Tennessine;Og:Oganesson
  `.trim().split(/\s*;\s*|\s*\n\s*/).filter(Boolean);

  function position(number) {
    const sBlockGroups = [1, 2, 13, 14, 15, 16, 17, 18];
    if (number === 1) return { row: 1, column: 1 };
    if (number === 2) return { row: 1, column: 18 };
    if (number <= 10) return { row: 2, column: sBlockGroups[number - 3] };
    if (number <= 18) return { row: 3, column: sBlockGroups[number - 11] };
    if (number <= 36) return { row: 4, column: number - 18 };
    if (number <= 54) return { row: 5, column: number - 36 };
    if (number <= 56) return { row: 6, column: number - 54 };
    if (number <= 71) return { row: 8, column: number - 53 };
    if (number <= 86) return { row: 6, column: number - 68 };
    if (number <= 88) return { row: 7, column: number - 86 };
    if (number <= 103) return { row: 9, column: number - 85 };
    return { row: 7, column: number - 100 };
  }

  window.CSIT_PERIODIC_ELEMENTS = names.map((entry, index) => {
    const [symbol, name] = entry.split(":");
    const number = index + 1;
    return { number, symbol, name, ...position(number) };
  });
})();
