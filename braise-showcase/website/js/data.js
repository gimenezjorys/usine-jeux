/* BRAISE — menu dégustation (fictif). Une seule source pour la liste, les pages plat et la réservation. */
window.BRAISE_DATA = {
  photo: (n) => `../assets/photos/${n}.jpg`,
  courses: [
    { slug: 'tartare', name: 'Trout tartare, roe & basil', short: 'Tartare', image: 'dish-tartare', wood: 'Cherry · cold smoke', heat: '24 °C', time: '6 h', pairing: 'Champagne, blanc de blancs',
      lead: 'Lake trout cured for a night, smoked cold over cherry wood, with its roe and a basil oil made at the pass.' },
    { slug: 'prawns', name: 'Prawns from the coals', short: 'Prawns', image: 'dish-prawns', wood: 'Vine shoots', heat: '520 °C', time: '90 s', pairing: 'Albariño, Rías Baixas',
      lead: 'Whole prawns thrown straight onto vine embers for ninety seconds, finished with burnt lemon and wild fennel.' },
    { slug: 'noodles', name: 'Hand-pulled noodles, smoked ragù', short: 'Noodles', image: 'dish-noodles', wood: 'Oak', heat: '140 °C', time: '14 h', pairing: 'Nebbiolo, Langhe',
      lead: 'A ragù that spends the whole night above the fire, and noodles pulled by hand a few minutes before you sit down.' },
    { slug: 'trout', name: 'Sea trout, fig leaf & embers', short: 'Sea trout', image: 'dish-fish', wood: 'Olive', heat: '210 °C', time: '8 min', pairing: 'Chenin blanc, Savennières',
      lead: 'Wrapped in fig leaves and laid on olive embers, the fish steams in its own perfume. Sauce of charred tomato water.' },
    { slug: 'broth', name: 'Prawn broth, kelp, fire-roast rice', short: 'Broth', image: 'dish-shrimp', wood: 'Vine shoots', heat: '300 °C', time: '3 h', pairing: 'Sake, junmai',
      lead: 'Shells roasted until dark, a broth of kelp and smoke, rice crisped in the pan directly over the flame.' },
    { slug: 'beef', name: 'Beef rib, sixty days, oak', short: 'Beef rib', image: 'dish-beef', second: 'dish-cut', wood: 'Oak', heat: '380 °C', time: '60 days', pairing: 'Syrah, northern Rhône',
      lead: 'A rib aged sixty days in our cellar, seared on oak at three hundred and eighty degrees, then rested by the hearth and carved at your table.' },
    { slug: 'brioche', name: 'Ash-baked brioche, smoked cream', short: 'Brioche', image: 'dish-dessert', wood: 'Apple', heat: '180 °C', time: '25 min', pairing: 'Tawny port, 20 years',
      lead: 'Brioche baked in the ashes, a cream smoked over apple wood, and a caramel cooked until it almost burns.' }
  ],
  times: ['18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'],
  full: ['19:30', '21:00']
};
