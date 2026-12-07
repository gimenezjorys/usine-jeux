/* ATELIER — catalogue des biens (fictifs). Une seule source pour les cartes et les pages. */
window.ATELIER_DATA = {
  photo: (name) => `../assets/photos/${name}.jpg`,
  residences: [
    {
      slug: 'maison-ombre', index: '01', name: 'Maison Ombre', place: 'Uccle, Brussels', country: 'Belgium',
      image: 'maison-ombre', ratio: '4 / 5', size: 'portrait',
      price: '€6,450,000', ref: 'AT-0112', surface: 410, bedrooms: 5, bathrooms: 4, grounds: 1800, year: 2019, feature: '14 m', featureLabel: 'Glazed atrium',
      architect: 'Atelier Noor', orientation: 'South', energy: 'A',
      lead: 'A charred-timber volume that turns its back to the street and opens, entirely, to an ancient garden.',
      gallery: ['facade-night', 'interior-living', 'interior-dining']
    },
    {
      slug: 'casa-lume', index: '02', name: 'Casa Lume', place: 'Comporta', country: 'Portugal',
      image: 'casa-lume', ratio: '4 / 3', size: 'landscape',
      price: '€8,900,000', ref: 'AT-0119', surface: 520, bedrooms: 6, bathrooms: 6, grounds: 6400, year: 2022, feature: '22 m', featureLabel: 'Pool',
      architect: 'Duarte & Sá', orientation: 'West', energy: 'A+',
      lead: 'Lime-washed walls, deep loggias and an unbroken line of pine on the Atlantic horizon.',
      gallery: ['white-cube', 'interior-sun', 'interior-pool']
    },
    {
      slug: 'villa-solenne', index: '03', name: 'Villa Solenne', place: "Cap d'Antibes", country: 'France',
      image: 'villa-solenne', ratio: '16 / 10', size: 'feature',
      price: '€14,800,000', ref: 'AT-0127', surface: 640, bedrooms: 6, bathrooms: 5, grounds: 4200, year: 2021, feature: '18 m', featureLabel: 'Infinity pool',
      architect: 'Studio Varenne', orientation: 'South-West', energy: 'A',
      lead: 'Three cantilevered floors of travertine and cedar, poised above a still body of water and the bay beyond.',
      gallery: ['solenne-living', 'solenne-terrace', 'solenne-stairs']
    },
    {
      slug: 'pavillon-cedre', index: '04', name: 'Pavillon Cèdre', place: 'Gordes, Luberon', country: 'France',
      image: 'pavillon-cedre', ratio: '3 / 4', size: 'tall',
      price: '€5,200,000', ref: 'AT-0131', surface: 360, bedrooms: 4, bathrooms: 4, grounds: 9000, year: 2020, feature: '300', featureLabel: 'Olive trees',
      architect: 'Maison Ferrand', orientation: 'South', energy: 'A',
      lead: 'Dry-stone, cedar slats and a single long roof drawn across a terraced Provençal hillside.',
      gallery: ['interior-warm', 'bath-stone', 'interior-living']
    },
    {
      slug: 'domaine-pins', index: '05', name: 'Domaine des Pins', place: 'Ramatuelle', country: 'France',
      image: 'domaine-pins', ratio: '3 / 2', size: 'wide',
      price: '€11,300,000', ref: 'AT-0138', surface: 580, bedrooms: 7, bathrooms: 7, grounds: 12000, year: 1964, feature: '1964', featureLabel: 'Restored 2023',
      architect: 'Restored by Studio Varenne', orientation: 'South-East', energy: 'B',
      lead: 'A sixties Riviera house, patiently restored: arcades, terracotta and a pool lit like a lantern at night.',
      gallery: ['interior-sun', 'interior-dining', 'detail-curves']
    }
  ]
};
