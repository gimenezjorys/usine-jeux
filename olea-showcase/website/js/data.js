/* OLEA — chambres et soins (fictifs). Une seule source pour le site et la réservation. */
window.OLEA_DATA = {
  photo: (n) => `../assets/photos/${n}.jpg`,
  rooms: [
    { slug: 'chambre-patio', index: '01', name: 'Chambre Patio', image: 'room-garden', size: 32, view: 'Garden & patio', bed: 'King', guests: 2, rate: 380,
      lead: 'A quiet room around a whitewashed patio, where the morning arrives through a curtain of jasmine.',
      gallery: ['room-garden', 'spa-stones', 'terrace-view'] },
    { slug: 'suite-atlantique', index: '02', name: 'Suite Atlantique', image: 'suite-salon', size: 68, view: 'Ocean, balcony', bed: 'King', guests: 3, rate: 840,
      lead: 'A salon, a balcony and the long horizon of the ocean — the suite our guests return to, year after year.',
      gallery: ['suite-salon', 'sea-terrace', 'pool-night'] },
    { slug: 'suite-olivier', index: '03', name: 'Suite Olivier', image: 'room-cedar', size: 54, view: 'Sea, cedar terrace', bed: 'King', guests: 3, rate: 620,
      lead: 'Cedar, lime and linen. A suite drawn around an old olive tree and a terrace that faces the Atlantic.',
      gallery: ['pool-deck', 'room-cedar', 'sea-dawn'] },
    { slug: 'villa-dune', index: '04', name: 'Villa Dune', image: 'pool-lounge', size: 140, view: 'Private pool', bed: '2 × King', guests: 4, rate: 1650,
      lead: 'Two bedrooms, a private pool and a pavilion in the dunes, a short walk from the thermes.',
      gallery: ['pool-lounge', 'pool-deck', 'vineyard'] }
  ],
  treatments: [
    { name: 'Hammam ritual', time: '90 min', price: '€140', image: 'spa-stones' },
    { name: 'Argan & olive massage', time: '60 min', price: '€120', image: 'spa-oil' },
    { name: 'Night bath under the stars', time: '45 min', price: '€70', image: 'pool-night' },
    { name: 'Atlantic dawn swim', time: '30 min', price: 'Included', image: 'sea-dawn' }
  ]
};
