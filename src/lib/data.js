// Sample trips, rooms, and bookings for the travel site.
// Changes are saved in this browser's localStorage.

// Starter trips loaded when the app has no saved data.
const DEFAULT_PACKAGES = [
  {
    id: 'pkg-1',
    title: 'Santorini Sunset & Aegean Island Escape',
    destination: 'Santorini',
    country: 'Greece',
    continent: 'Europe',
    category: 'Beach & Island',
    price: 1899,
    originalPrice: 2199,
    duration: 7,
    groupSize: '12 Travelers Max',
    rating: 4.9,
    reviewCount: 38,
    featured: true,
    deal: true,
    coverImage: '/images/travel/photo-1570077188670-e3a8d69ac5ff.jpg',
    gallery: [
      '/images/travel/photo-1570077188670-e3a8d69ac5ff.jpg',
      '/images/travel/photo-1533105079780-92b9be482077.jpg',
      '/images/travel/photo-1507525428034-b723cf961d3e.jpg'
    ],
    shortDescription: 'Witness legendary pink sunsets over caldera cliffs, explore whitewashed villages, and sail private catamarans on the Aegean Sea.',
    fullDescription: 'Immerse yourself in Greek island magic. From wine tastings overlooking the volcanic caldera in Oia to swimming in the crystalline waters of the Red Beach, this 7-day curated escape balances luxury with authentic Cycladic culture.',
    included: [
      '6 nights in 4-star boutique cliffside hotel',
      'Daily Mediterranean breakfast & 3 gourmet dinners',
      'Private sunset catamaran sailing with open bar',
      'Volcanic winery tour & local cheese tasting',
      'All local airport/ferry transfers in air-conditioned van'
    ],
    notIncluded: [
      'International flights to Athens/Santorini',
      'Travel insurance (available as add-on)',
      'Personal shopping & discretionary tips'
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Fira & Welcome Dinner', description: 'Arrive at Santorini Airport. Private transfer to your cliffside boutique hotel. Meet your tour guide and fellow travelers for an evening Greek mezze feast.' },
      { day: 2, title: 'Oia Village Walking Tour & Caldera Hike', description: 'Morning guided stroll through the postcard-perfect streets of Oia. Afternoon scenic hike along the caldera rim with panoramic ocean vistas.' },
      { day: 3, title: 'Volcanic Wine Tasting Tour', description: 'Discover Santorini’s centuries-old basket-vine viticulture. Visit three award-winning estate wineries with sommelier pairings.' },
      { day: 4, title: 'Private Catamaran Sunset Cruise', description: 'Sail to the volcanic Hot Springs, Red Beach, and White Beach. Savor freshly prepared BBQ seafood on deck while watching the world-famous sunset.' },
      { day: 5, title: 'Akrotiri Archaeological Site & Red Beach', description: 'Step into prehistoric history at the preserved Minoan Bronze Age ruins of Akrotiri, followed by relaxing beach time.' },
      { day: 6, title: 'Leisure Day & Traditional Cooking Class', description: 'Free morning for boutique shopping. In the afternoon, learn to cook authentic Greek tomato fritters and moussaka with a local chef.' },
      { day: 7, title: 'Farewell Aegean Breakfast & Departure', description: 'Enjoy your final sunrise breakfast overlooking the sparkling Aegean before your transfer to the airport.' }
    ],
    departureDates: ['2027-03-15', '2027-05-10', '2027-08-05', '2027-09-12']
  },
  {
    id: 'pkg-2',
    title: 'Kyoto Ancient Temples & Cultural Odyssey',
    destination: 'Kyoto',
    country: 'Japan',
    continent: 'Asia',
    category: 'Cultural',
    price: 2450,
    originalPrice: 2750,
    duration: 9,
    groupSize: '10 Travelers Max',
    rating: 5.0,
    reviewCount: 42,
    featured: true,
    deal: false,
    coverImage: '/images/travel/photo-1493976040374-85c8e12f0c0e.jpg',
    gallery: [
      '/images/travel/photo-1493976040374-85c8e12f0c0e.jpg',
      '/images/travel/photo-1686560663895-34def14ccfe8.jpg',
      '/images/travel/photo-1741851374655-3911c1b0e95a.jpg'
    ],
    shortDescription: 'Step through thousand vermillion torii gates, participate in traditional matcha ceremonies, and stay in authentic ryokans.',
    fullDescription: 'Discover the peaceful heart of historic Japan. Wander through bamboo groves, marvel at gold-leaf shrines, savor seasonal multi-course kaiseki meals, and experience peaceful Zen meditation under ancient cedar trees.',
    included: [
      '8 nights accommodations including 2 nights in a luxury Onsen Ryokan',
      '7-day Japan Rail Pass for Shinkansen bullet trains',
      'Private authentic tea ceremony masterclass',
      'Daily breakfast and 4 traditional kaiseki banquets',
      'Expert English-speaking Japanese cultural guide'
    ],
    notIncluded: [
      'International flights to Osaka Kansai or Tokyo',
      'Kimono rental (optional)',
      'Personal incidental expenses'
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Kyoto & Gion Evening Stroll', description: 'Check-in to historic district hotel. Take a peaceful twilight walk through Gion’s lantern-lit geisha quarter.' },
      { day: 2, title: 'Fushimi Inari Shrine & Tofuku-ji', description: 'Early morning climb through the iconic thousand vermilion torii gates followed by Zen rock garden contemplation.' },
      { day: 3, title: 'Kinkaku-ji (Golden Pavilion) & Ryoan-ji', description: 'Marvel at the glistening Golden Pavilion mirrored in its pond and decipher the mystery of the 15-stone Zen garden.' },
      { day: 4, title: 'Arashiyama Bamboo Grove & Monkey Park', description: 'Wander the towering Arashiyama bamboo forest and visit the historic Tenryu-ji mountain temple.' },
      { day: 5, title: 'Traditional Tea Ceremony & Nishiki Market', description: 'Hands-on tea ceremony with a Grandmaster, followed by street food exploration through Kyoto’s culinary kitchen.' },
      { day: 6, title: 'Scenic Bullet Train to Nara Deer Park', description: 'Day trip to Nara to bow to friendly wild deer and stand before the colossal bronze Great Buddha at Todai-ji.' },
      { day: 7, title: 'Transfer to Mountain Onsen Ryokan', description: 'Check into a traditional hot spring inn. Relax in natural thermal waters and indulge in multi-course kaiseki.' },
      { day: 8, title: 'Zen Meditation & Philosopher’s Path', description: 'Practice guided Zazen meditation with a Buddhist monk, followed by a quiet walk along the Philosopher’s Path.' },
      { day: 9, title: 'Sayonara Breakfast & Return Transfer', description: 'Enjoy a peaceful morning tea ceremony before departure to the train station.' }
    ],
    departureDates: ['2027-05-20', '2027-06-18', '2027-10-10', '2027-11-05']
  },
  {
    id: 'pkg-3',
    title: 'Swiss Alps & Matterhorn Glacier Expedition',
    destination: 'Zermatt & Interlaken',
    country: 'Switzerland',
    continent: 'Europe',
    category: 'Adventure & Nature',
    price: 2890,
    originalPrice: 3200,
    duration: 8,
    groupSize: '8 Travelers Max',
    rating: 4.8,
    reviewCount: 29,
    featured: true,
    deal: true,
    coverImage: '/images/travel/photo-1530122037265-a5f1f91d3b99.jpg',
    gallery: [
      '/images/travel/photo-1530122037265-a5f1f91d3b99.jpg',
      '/images/travel/photo-1506744038136-46273834b3fb.jpg',
      '/images/travel/photo-1464822759023-fed622ff2c3b.jpg'
    ],
    shortDescription: 'Ride the Glacier Express, gaze upon the towering Matterhorn, and trek across pristine alpine meadows and emerald lakes.',
    fullDescription: 'Breathe in pure mountain air amidst Europe’s most awe-inspiring peaks. From the car-free village of Zermatt to the towering Jungfrau glacier pass, this expedition includes scenic panoramic train journeys and Swiss alpine cuisine.',
    included: [
      '7 nights in cozy 4-star Swiss alpine chalets & hotels',
      'Swiss Travel Pass First Class (unlimited trains & lake steamers)',
      'Gornergrat Cogwheel Train ticket with Matterhorn view',
      'Jungfraujoch "Top of Europe" high-altitude excursion',
      'Traditional Swiss cheese fondue & raclette dinner'
    ],
    notIncluded: [
      'Ski or snow equipment rental',
      'Personal mountain hiking gear',
      'Optional tandem paragliding flight'
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Zurich & Scenic Train to Lucerne', description: 'Board the panoramic train along Lake Lucerne. Stroll across the medieval wooden Chapel Bridge.' },
      { day: 2, title: 'Mount Pilatus Golden Roundtrip', description: 'Ascend Mt. Pilatus on the world’s steepest cogwheel railway, then descend by aerial cableway.' },
      { day: 3, title: 'Transfer to Interlaken & Lauterbrunnen Waterfalls', description: 'Journey to the valley of 72 waterfalls. Walk behind Staubbach Falls in fairy-tale Lauterbrunnen.' },
      { day: 4, title: 'Jungfraujoch Top of Europe', description: 'Ride the state-of-the-art Eiger Express cable car to the highest railway station in Europe at 3,454m.' },
      { day: 5, title: 'Glacier Express Scenic Rail to Zermatt', description: 'Experience the world’s slowest express train crossing deep gorges and snowy alpine passes.' },
      { day: 6, title: 'Matterhorn Views from Gornergrat', description: 'Take the cogwheel railway up to 3,089m for breathtaking vistas of 29 peaks exceeding 4,000 meters.' },
      { day: 7, title: 'Five Lakes Alpine Hike & Fondue Evening', description: 'Hike past alpine lakes reflecting the Matterhorn, followed by a farewell Swiss cheese fondue feast.' },
      { day: 8, title: 'Zermatt Departure to Zurich Airport', description: 'Scenic return train transfer to Zurich for outbound flights.' }
    ],
    departureDates: ['2027-04-01', '2027-07-22', '2027-08-15', '2027-09-02']
  },
  {
    id: 'pkg-4',
    title: 'Serengeti Big Five Safari & Ngorongoro Crater',
    destination: 'Serengeti National Park',
    country: 'Tanzania',
    continent: 'Africa',
    category: 'Safari & Wildlife',
    price: 3200,
    originalPrice: 3500,
    duration: 6,
    groupSize: '6 Travelers Max (4x4 Land Cruiser)',
    rating: 4.9,
    reviewCount: 34,
    featured: false,
    deal: false,
    coverImage: '/images/travel/photo-1516426122078-c23e76319801.jpg',
    gallery: [
      '/images/travel/photo-1516426122078-c23e76319801.jpg',
      '/images/travel/photo-1534177616072-ef7dc120449d.jpg',
      '/images/travel/photo-1547471080-7cc2caa01a7e.jpg'
    ],
    shortDescription: 'Witness the Great Migration, track majestic lions and leopards, and camp in luxury tented lodges under African stars.',
    fullDescription: 'An unforgettable African adventure across endless savannahs. Led by professional Maasai trackers, you will descend into the geological wonder of Ngorongoro Crater and track herds of elephants, rhinos, and prides of lions.',
    included: [
      '5 nights in luxury eco-friendly tented safari lodges',
      'Full-board gourmet meals & safari picnic lunches',
      'Guaranteed window seat in custom 4x4 pop-top Land Cruiser',
      'All Tanzania National Park & Crater conservation fees',
      'Professional certified wildlife guide and Maasai tracker'
    ],
    notIncluded: [
      'Hot air balloon safari over Serengeti (optional add-on)',
      'Tanzania tourist visa',
      'Gratuities for driver guide and lodge staff'
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Arusha & Safari Briefing', description: 'Transfer to Arusha Coffee Lodge. Meet your lead naturalist guide for an orientation on tracking the Big Five.' },
      { day: 2, title: 'Tarangire National Park (Elephant Haven)', description: 'Game drive through giant baobab landscapes renowned for massive elephant herds and tree-climbing lions.' },
      { day: 3, title: 'The Great Serengeti Plains', description: 'Drive into the boundless Serengeti. Afternoon game drive tracking leopards resting in acacia branches.' },
      { day: 4, title: 'Full Day Serengeti Migration Safari', description: 'Sunrise safari watching predator-prey dynamics, tracking cheetahs on hunt across golden grasslands.' },
      { day: 5, title: 'Ngorongoro Crater Conservation Area', description: 'Descend 600 meters into the volcanic caldera floor, home to over 25,000 large mammals and rare black rhinos.' },
      { day: 6, title: 'Maasai Cultural Village & Departure to Kilimanjaro', description: 'Learn traditional singing and survival techniques with Maasai elders before departure transfer.' }
    ],
    departureDates: ['2027-06-10', '2027-07-15', '2027-08-20', '2027-09-25']
  },
  {
    id: 'pkg-5',
    title: 'Bali Tropical Wellness & Secret Waterfalls',
    destination: 'Ubud & Uluwatu',
    country: 'Indonesia',
    continent: 'Asia',
    category: 'Beach & Island',
    price: 1350,
    originalPrice: 1600,
    duration: 8,
    groupSize: '12 Travelers Max',
    rating: 4.8,
    reviewCount: 45,
    featured: true,
    deal: true,
    coverImage: '/images/travel/photo-1537996194471-e657df975ab4.jpg',
    gallery: [
      '/images/travel/photo-1537996194471-e657df975ab4.jpg',
      '/images/travel/photo-1518548419970-58e3b4079ab2.jpg',
      '/images/travel/photo-1552733407-5d5c46c3bb3b.jpg'
    ],
    shortDescription: 'Recharge your spirit with jungle yoga, emerald rice terrace walks, sacred water cleansing, and cliffside sunsets in Uluwatu.',
    fullDescription: 'Discover the Island of the Gods. This immersive journey blends wellness and outdoor wonders: sunrise volcano hikes, traditional Balinese sound healing, swimming in hidden jungle waterfalls, and surfing or relaxing on limestone cliffs.',
    included: [
      '7 nights in serene boutique jungle villas with private plunge pool',
      'Daily organic tropical breakfast and healthy smoothie bowls',
      'Sacred water blessing ceremony at Tirta Empul Temple',
      'Morning yoga and sound bath meditation sessions',
      'Private air-conditioned chauffeur for all excursions'
    ],
    notIncluded: [
      'Flight tickets to Denpasar (DPS)',
      'Spa treatments outside included sessions',
      'Scooter rental'
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Bali & Ubud Jungle Check-in', description: 'Arrive at Denpasar Airport. Scenic drive to your peaceful villa nestled in Ubud’s lush river valley.' },
      { day: 2, title: 'Tegalalang Rice Terraces & Jungle Swing', description: 'Stroll through the iconic tiered emerald rice paddies and experience the exhilarating jungle swing.' },
      { day: 3, title: 'Sacred Water Temple Blessing & Sound Healing', description: 'Participate in a centuries-old purification ritual at Tirta Empul temple, followed by Tibetan bowl meditation.' },
      { day: 4, title: 'Hidden Canyon & Tegenungan Waterfall Trek', description: 'Hike through tropical rainforest to swim under cascading jungle waterfalls.' },
      { day: 5, title: 'Mount Batur Sunrise Volcano Trek', description: 'Early morning hike up Mt. Batur to watch the sun rise above clouds with breakfast cooked over steam vents.' },
      { day: 6, title: 'Transfer to Uluwatu Coastal Cliffs', description: 'Travel south to Uluwatu’s dramatic coastline. Relax on pristine white-sand Padang Padang beach.' },
      { day: 7, title: 'Uluwatu Sunset Temple & Fire Dance', description: 'Perched 70 meters above crashing surf, watch the hypnotic Kecak fire dance performance at dusk.' },
      { day: 8, title: 'Tropical Farewell & Airport Transfer', description: 'Final beachside coconut brunch before your transfer to Denpasar International Airport.' }
    ],
    departureDates: ['2027-05-10', '2027-06-05', '2027-07-12', '2027-09-08']
  },
  {
    id: 'pkg-6',
    title: 'Amalfi Coast & Positano Dolce Vita',
    destination: 'Amalfi & Capri',
    country: 'Italy',
    continent: 'Europe',
    category: 'Luxury Escapes',
    price: 2690,
    originalPrice: 2990,
    duration: 7,
    groupSize: '10 Travelers Max',
    rating: 4.9,
    reviewCount: 31,
    featured: false,
    deal: false,
    coverImage: '/images/travel/photo-1533105079780-92b9be482077.jpg',
    gallery: [
      '/images/travel/photo-1533105079780-92b9be482077.jpg',
      '/images/travel/photo-1516483638261-f4dbaf036963.jpg',
      '/images/travel/photo-1555939594-58d7cb561ad1.jpg'
    ],
    shortDescription: 'Cruise private speedboats along pastel cliffside villages, explore the Isle of Capri, and taste fresh handmade limoncello.',
    fullDescription: 'Indulge in the true Italian Dolce Vita. Experience winding coastal roads, cliffside Michelin-rated dining, private boat cruises to the Blue Grotto of Capri, and relaxing in glamorous seaside lidos.',
    included: [
      '6 nights in historic sea-view boutique hotel',
      'Private Gozzo boat excursion around Capri & Blue Grotto',
      'Lemon grove tour with homemade limoncello masterclass',
      'Daily Italian breakfast & 3 sunset dinners with local wines',
      'Private Mercedes transfers along the Amalfi Drive'
    ],
    notIncluded: [
      'Naples or Rome flights',
      'Capri funicular or taxi fares during free time',
      'City tourist taxes'
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Naples & Drive to Amalfi', description: 'Scenic drive along the cliffside road to your seaside retreat. Welcome prosecco reception overlooking the Tyrrhenian Sea.' },
      { day: 2, title: 'Positano Pastel Village Walking Tour', description: 'Explore Positano’s stepped alleyways, artisan linen boutiques, and relax at Spiaggia Grande.' },
      { day: 3, title: 'Private Boat Day to Isle of Capri', description: 'Cruise around Faraglioni rock formations, swim in emerald grottos, and explore Anacapri villas.' },
      { day: 4, title: 'Ravello Cliff Gardens (Villa Rufolo & Cimbrone)', description: 'Visit Ravello high above the coast, famous for the breathtaking Terrace of Infinity.' },
      { day: 5, title: 'Lemon Grove Walk & Pizza Making Workshop', description: 'Pick fresh Amalfi lemons, sample homemade limoncello, and bake wood-fired Neapolitan pizza.' },
      { day: 6, title: 'Path of the Gods (Sentiero degli Dei) Hike', description: 'Gentle panoramic trek along historic mountain paths offering staggering coastal views.' },
      { day: 7, title: 'Arrivederci Breakfast & Naples Transfer', description: 'Savor fresh espresso and pastries before your return transfer to Naples airport or train station.' }
    ],
    departureDates: ['2027-06-01', '2027-06-25', '2027-09-05', '2027-09-20']
  },
  {
    id: 'pkg-7',
    title: 'Iceland Aurora Borealis & Ice Caves',
    destination: 'Reykjavik & Golden Circle',
    country: 'Iceland',
    continent: 'Europe',
    category: 'Adventure & Nature',
    price: 2150,
    originalPrice: 2400,
    duration: 6,
    groupSize: '12 Travelers Max',
    rating: 4.9,
    reviewCount: 27,
    featured: true,
    deal: false,
    coverImage: '/images/travel/photo-1517411032315-54ef2cb783bb.jpg',
    gallery: [
      '/images/travel/photo-1517411032315-54ef2cb783bb.jpg',
      '/images/travel/photo-1509316975850-ff9c5deb0cd9.jpg',
      '/images/travel/photo-1489549132488-d00b7eee80f1.jpg'
    ],
    shortDescription: 'Hunt dancing Northern Lights, explore shimmering sapphire ice caves beneath glaciers, and soak in geothermal hot springs.',
    fullDescription: 'Experience the land of fire and ice in its most dramatic season. Walk behind roaring waterfalls, traverse black-sand beaches with ice diamonds, step inside natural crystal-blue ice caves, and unwind in the geothermal Blue Lagoon.',
    included: [
      '5 nights in design hotels and countryside Aurora lodges',
      'Super Jeep 4x4 guided Northern Lights hunting expeditions',
      'Vatnajökull sapphire crystal ice cave entry & crampon gear',
      'Comfort ticket to Blue Lagoon with silica mud mask & drink',
      'All Golden Circle national park entrance fees'
    ],
    notIncluded: [
      'International flights to Keflavik (KEF)',
      'Thermal winter clothing rental (boots, parkas available)',
      'Lunches and alcoholic drinks'
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Reykjavik & Northern Lights Hunt', description: 'Arrive at Keflavik. Evening drive into dark countryside to spot the ethereal green Aurora Borealis.' },
      { day: 2, title: 'The Golden Circle (Thingvellir, Geysir, Gullfoss)', description: 'Walk between tectonic plates at Thingvellir, watch Strokkur geysir erupt, and admire Gullfoss golden falls.' },
      { day: 3, title: 'South Coast Waterfalls & Reynisfjara Black Beach', description: 'Walk behind Seljalandsfoss waterfall and marvel at roaring basalt sea stacks at Reynisfjara.' },
      { day: 4, title: 'Sapphire Crystal Ice Cave & Diamond Beach', description: 'Equip with helmets and crampons to step into a glacial blue ice cave beneath Vatnajökull.' },
      { day: 5, title: 'Jökulsárlón Glacier Lagoon & Blue Lagoon Soak', description: 'Watch icebergs drift to the ocean, then relax in the healing waters of the mineral-rich Blue Lagoon.' },
      { day: 6, title: 'Reykjavik Architecture Stroll & Airport Farewell', description: 'Morning tour of Hallgrimskirkja and Harpa Concert Hall before departing to Keflavik Airport.' }
    ],
    departureDates: ['2027-02-14', '2027-10-15', '2027-11-10', '2027-12-05']
  },
  {
    id: 'pkg-8',
    title: 'Machu Picchu & Sacred Valley Inca Trail',
    destination: 'Cusco & Machu Picchu',
    country: 'Peru',
    continent: 'Americas',
    category: 'Cultural',
    price: 1980,
    originalPrice: 2250,
    duration: 7,
    groupSize: '10 Travelers Max',
    rating: 5.0,
    reviewCount: 36,
    featured: false,
    deal: true,
    coverImage: '/images/travel/photo-1526392060635-9d6019884377.jpg',
    gallery: [
      '/images/travel/photo-1526392060635-9d6019884377.jpg',
      '/images/travel/photo-1589802829985-817e51171b92.jpg',
      '/images/travel/photo-1587595431973-160d0d94add1.jpg'
    ],
    shortDescription: 'Uncover the mysteries of the Lost City of the Incas, ride the Vistadome train through Andean cloud forests, and explore Cusco.',
    fullDescription: 'Traverse the ancient empire of the Sun. From the cobbled stone alleys of Cusco to the agricultural terraces of Moray and the breathtaking mountaintop citadel of Machu Picchu, this journey reveals one of humanity’s greatest wonders.',
    included: [
      '6 nights in charming colonial boutique hotels',
      'Vistadome 360-degree glass ceiling panoramic train ride',
      'Official Machu Picchu entrance permit with private historian',
      'Sacred Valley weaving demonstration and market excursion',
      'Daily breakfast and 3 traditional Andean lunches'
    ],
    notIncluded: [
      'Lima to Cusco domestic flights',
      'Huayna Picchu mountain summit climb permit (optional)',
      'Personal trekking gear and tips'
    ],
    itinerary: [
      { day: 1, title: 'Arrival in Imperial Cusco & Acclimatization', description: 'Arrive in historic Cusco (3,400m). Relax with soothing coca tea and take a gentle stroll around the Plaza de Armas.' },
      { day: 2, title: 'Cusco City Tour & Sacsayhuamán Fortress', description: 'Explore the Sun Temple (Qorikancha) and marvel at the colossal zig-zag megaliths of Sacsayhuamán.' },
      { day: 3, title: 'Pisac Artisan Market & Inca Terraces', description: 'Visit Pisac village market for hand-woven alpaca textiles, then explore the cliffside agricultural ruins.' },
      { day: 4, title: 'Ollantaytambo Living Inca Town', description: 'Walk through original Inca stone street grids and climb the monumental Sun Temple terraces.' },
      { day: 5, title: 'Scenic Vistadome Train & Machu Picchu Sanctuary', description: 'Ride the train through the Urubamba canyon to Aguas Calientes. Afternoon tour of the majestic citadel.' },
      { day: 6, title: 'Sunrise Over Machu Picchu & Return to Cusco', description: 'Catch early morning mist lifting over Huayna Picchu before scenic return train journey to Cusco.' },
      { day: 7, title: 'Farewell Andean Breakfast & Departure', description: 'Transfer to Alejandro Velasco Astete International Airport for your connection home.' }
    ],
    departureDates: ['2027-06-08', '2027-07-14', '2027-08-18', '2027-09-22']
  }
]

// Standalone rooms can be booked without buying a travel package.
const DEFAULT_ROOMS = [
  {
    id: 'room-1', name: 'Caldera View Suite', property: 'Aegean House', destination: 'Santorini', country: 'Greece',
    type: 'Private suite', price: 285, originalPrice: 329, rating: 4.9, reviewCount: 126, guests: 2, beds: '1 king bed',
    coverImage: '/images/travel/photo-1611892440504-42a792e24d32.jpg',
    gallery: ['/images/travel/photo-1611892440504-42a792e24d32.jpg', '/images/travel/photo-1616486338812-3dadae4b4ace.jpg', '/images/travel/photo-1571896349842-33c89424de2d.jpg'],
    description: 'A quiet whitewashed suite with a private terrace, plunge pool and open views across the Aegean.',
    amenities: ['Sea view', 'Private terrace', 'Plunge pool', 'Breakfast included', 'Wi-Fi']
  },
  {
    id: 'room-2', name: 'Garden Ryokan Room', property: 'Kiri Kyoto Inn', destination: 'Kyoto', country: 'Japan',
    type: 'Traditional room', price: 198, originalPrice: 235, rating: 4.8, reviewCount: 94, guests: 2, beds: '2 futon beds',
    coverImage: '/images/travel/photo-1540518614846-7eded433c457.jpg',
    gallery: ['/images/travel/photo-1540518614846-7eded433c457.jpg', '/images/travel/photo-1618221195710-dd6b41faaea6.jpg', '/images/travel/photo-1616486029423-aaa4789e8c9a.jpg'],
    description: 'A calm tatami room opening onto a small garden, a short walk from Kyoto’s historic lanes.',
    amenities: ['Garden view', 'Tatami flooring', 'Tea set', 'Onsen access', 'Wi-Fi']
  },
  {
    id: 'room-3', name: 'Paris Corner Room', property: 'Maison des Arts', destination: 'Paris', country: 'France',
    type: 'Boutique hotel room', price: 225, originalPrice: 270, rating: 4.7, reviewCount: 211, guests: 2, beds: '1 queen bed',
    coverImage: '/images/travel/photo-1590490360182-c33d57733427.jpg',
    gallery: ['/images/travel/photo-1590490360182-c33d57733427.jpg', '/images/travel/photo-1611892440504-42a792e24d32.jpg', '/images/travel/photo-1616486338812-3dadae4b4ace.jpg'],
    description: 'A bright boutique stay in a classic Paris building, close to cafés, galleries and the metro.',
    amenities: ['City view', 'Air conditioning', 'Coffee machine', 'Daily housekeeping', 'Wi-Fi']
  },
  {
    id: 'room-4', name: 'Jungle Pool Villa', property: 'Sari Ubud Retreat', destination: 'Ubud, Bali', country: 'Indonesia',
    type: 'Entire villa', price: 245, originalPrice: 295, rating: 4.9, reviewCount: 87, guests: 3, beds: '1 king bed + sofa bed',
    coverImage: '/images/travel/photo-1537996194471-e657df975ab4.jpg',
    gallery: ['/images/travel/photo-1537996194471-e657df975ab4.jpg', '/images/travel/photo-1571896349842-33c89424de2d.jpg', '/images/travel/photo-1616486029423-aaa4789e8c9a.jpg'],
    description: 'A private villa tucked into tropical greenery with a pool, outdoor shower and a slow island feel.',
    amenities: ['Private pool', 'Garden view', 'Outdoor shower', 'Breakfast included', 'Wi-Fi']
  },
  {
    id: 'room-5', name: 'Harbour View Loft', property: 'Porto Blue House', destination: 'Porto', country: 'Portugal', type: 'Boutique hotel room', price: 154, originalPrice: 185, rating: 4.7, reviewCount: 73, guests: 2, beds: '1 queen bed',
    coverImage: '/images/travel/photo-1601918774946-25832a4be0d6.jpg', gallery: ['/images/travel/photo-1601918774946-25832a4be0d6.jpg', '/images/travel/photo-1611892440504-42a792e24d32.jpg', '/images/travel/photo-1616486338812-3dadae4b4ace.jpg'],
    description: 'A light-filled loft near the Douro waterfront, with a balcony for watching the old town wake up.', amenities: ['River view', 'Balcony', 'Breakfast included', 'Wi-Fi']
  },
  {
    id: 'room-6', name: 'Alpine Chalet Room', property: 'Matterhorn Lodge', destination: 'Zermatt', country: 'Switzerland', type: 'Mountain hotel room', price: 278, originalPrice: 320, rating: 4.9, reviewCount: 108, guests: 2, beds: '1 king bed',
    coverImage: '/images/travel/photo-1510798831971-661eb04b3739.jpg', gallery: ['/images/travel/photo-1510798831971-661eb04b3739.jpg', '/images/travel/photo-1449158743715-0a90ebb6d2d8.jpg', '/images/travel/photo-1611892440504-42a792e24d32.jpg'],
    description: 'A warm wood-lined retreat with mountain views and an easy walk to the village railway station.', amenities: ['Mountain view', 'Sauna access', 'Breakfast included', 'Wi-Fi']
  },
  {
    id: 'room-7', name: 'Riad Courtyard Suite', property: 'Dar Zayna', destination: 'Marrakech', country: 'Morocco', type: 'Traditional riad suite', price: 142, originalPrice: 170, rating: 4.8, reviewCount: 82, guests: 2, beds: '1 king bed',
    coverImage: '/images/travel/photo-1600210492486-724fe5c67fb0.jpg', gallery: ['/images/travel/photo-1600210492486-724fe5c67fb0.jpg', '/images/travel/photo-1616486029423-aaa4789e8c9a.jpg', '/images/travel/photo-1618221195710-dd6b41faaea6.jpg'],
    description: 'A peaceful suite around a leafy courtyard, a few minutes from the spice-scented medina lanes.', amenities: ['Courtyard view', 'Rooftop terrace', 'Breakfast included', 'Wi-Fi']
  },
  {
    id: 'room-8', name: 'Safari Canvas Suite', property: 'Savanna House', destination: 'Serengeti', country: 'Tanzania', type: 'Luxury tented suite', price: 390, originalPrice: 445, rating: 4.9, reviewCount: 56, guests: 2, beds: '1 king bed',
    coverImage: '/images/travel/photo-1516426122078-c23e76319801.jpg', gallery: ['/images/travel/photo-1516426122078-c23e76319801.jpg', '/images/travel/photo-1534177616072-ef7dc120449d.jpg', '/images/travel/photo-1547471080-7cc2caa01a7e.jpg'],
    description: 'A comfortable canvas suite on the open plains, with a private deck for watching the sunset.', amenities: ['Safari view', 'Private deck', 'Full board', 'Wi-Fi']
  },
  {
    id: 'room-9', name: 'Oceanfront Casita', property: 'Casa Palma', destination: 'Tulum', country: 'Mexico', type: 'Beachfront villa', price: 265, originalPrice: 310, rating: 4.8, reviewCount: 143, guests: 3, beds: '1 king bed + daybed',
    coverImage: '/images/travel/photo-1500375592092-40eb2168fd21.jpg', gallery: ['/images/travel/photo-1500375592092-40eb2168fd21.jpg', '/images/travel/photo-1571896349842-33c89424de2d.jpg', '/images/travel/photo-1537996194471-e657df975ab4.jpg'],
    description: 'A breezy beach casita with a shaded patio, turquoise water and cafés close by.', amenities: ['Sea view', 'Private terrace', 'Pool', 'Wi-Fi']
  },
  {
    id: 'room-10', name: 'Garden Pavilion', property: 'Harbour Fern Retreat', destination: 'Queenstown', country: 'New Zealand', type: 'Garden suite', price: 219, originalPrice: 250, rating: 4.8, reviewCount: 67, guests: 2, beds: '1 queen bed',
    coverImage: '/images/travel/photo-1449158743715-0a90ebb6d2d8.jpg', gallery: ['/images/travel/photo-1449158743715-0a90ebb6d2d8.jpg', '/images/travel/photo-1510798831971-661eb04b3739.jpg', '/images/travel/photo-1616486338812-3dadae4b4ace.jpg'],
    description: 'A quiet garden hideaway near the lake, with a timber deck and clear views toward the hills.', amenities: ['Garden view', 'Private deck', 'Hot tub', 'Wi-Fi']
  },
  {
    id: 'room-11', name: 'Lantern District Studio', property: 'Hoi An Riverside Rooms', destination: 'Hoi An', country: 'Vietnam', type: 'Boutique studio', price: 96, originalPrice: 118, rating: 4.7, reviewCount: 91, guests: 2, beds: '1 queen bed',
    coverImage: '/images/travel/photo-1540518614846-7eded433c457.jpg', gallery: ['/images/travel/photo-1540518614846-7eded433c457.jpg', '/images/travel/photo-1600210492486-724fe5c67fb0.jpg', '/images/travel/photo-1618221195710-dd6b41faaea6.jpg'],
    description: 'A simple, calm studio close to the riverside market and Hoi An’s lantern-lit old streets.', amenities: ['River view', 'Air conditioning', 'Breakfast included', 'Wi-Fi']
  },
  {
    id: 'room-12', name: 'Cliffside Ocean Room', property: 'Pacific Lookout', destination: 'Big Sur, California', country: 'United States', type: 'Coastal hotel room', price: 315, originalPrice: 360, rating: 4.8, reviewCount: 118, guests: 2, beds: '1 king bed',
    coverImage: '/images/travel/photo-1518837695005-2083093ee35b.jpg', gallery: ['/images/travel/photo-1518837695005-2083093ee35b.jpg', '/images/travel/photo-1500375592092-40eb2168fd21.jpg', '/images/travel/photo-1571896349842-33c89424de2d.jpg'],
    description: 'A coastal hideaway with wide Pacific views, a fireplace and scenic trails just outside.', amenities: ['Sea view', 'Fireplace', 'Restaurant', 'Wi-Fi']
  },
  {
    id: 'room-13', name: 'Old Town Balcony Room', property: 'Casa Alfama', destination: 'Lisbon', country: 'Portugal', type: 'City hotel room', price: 168, originalPrice: 199, rating: 4.6, reviewCount: 75, guests: 2, beds: '1 double bed',
    coverImage: '/images/travel/photo-1590490360182-c33d57733427.jpg', gallery: ['/images/travel/photo-1590490360182-c33d57733427.jpg', '/images/travel/photo-1601918774946-25832a4be0d6.jpg', '/images/travel/photo-1616486338812-3dadae4b4ace.jpg'],
    description: 'A bright room with a small balcony in a historic neighbourhood above the Tagus River.', amenities: ['City view', 'Balcony', 'Breakfast included', 'Wi-Fi']
  },
  {
    id: 'room-14', name: 'Palm Garden Bungalow', property: 'Coral Sands Stay', destination: 'Phuket', country: 'Thailand', type: 'Beach bungalow', price: 176, originalPrice: 210, rating: 4.7, reviewCount: 103, guests: 3, beds: '1 king bed + sofa bed',
    coverImage: '/images/travel/photo-1571896349842-33c89424de2d.jpg', gallery: ['/images/travel/photo-1571896349842-33c89424de2d.jpg', '/images/travel/photo-1500375592092-40eb2168fd21.jpg', '/images/travel/photo-1537996194471-e657df975ab4.jpg'],
    description: 'A private bungalow surrounded by palms, a short stroll from the sand and island restaurants.', amenities: ['Sea view', 'Private pool', 'Breakfast included', 'Wi-Fi']
  },
  {
    id: 'room-15', name: 'Canal House Suite', property: 'The Nine Streets House', destination: 'Amsterdam', country: 'Netherlands', type: 'City suite', price: 204, originalPrice: 240, rating: 4.7, reviewCount: 132, guests: 2, beds: '1 queen bed',
    coverImage: '/images/travel/photo-1601918774946-25832a4be0d6.jpg', gallery: ['/images/travel/photo-1601918774946-25832a4be0d6.jpg', '/images/travel/photo-1611892440504-42a792e24d32.jpg', '/images/travel/photo-1618221195710-dd6b41faaea6.jpg'],
    description: 'A relaxed canal-side suite within walking distance of galleries, cafés and the city centre.', amenities: ['Canal view', 'Coffee machine', 'Breakfast included', 'Wi-Fi']
  },
  {
    id: 'room-16', name: 'Vineyard Guest Suite', property: 'Casa da Vinha', destination: 'Douro Valley', country: 'Portugal', type: 'Country house suite', price: 188, originalPrice: 220, rating: 4.9, reviewCount: 48, guests: 2, beds: '1 king bed',
    coverImage: '/images/travel/photo-1449158743715-0a90ebb6d2d8.jpg', gallery: ['/images/travel/photo-1449158743715-0a90ebb6d2d8.jpg', '/images/travel/photo-1510798831971-661eb04b3739.jpg', '/images/travel/photo-1600210492486-724fe5c67fb0.jpg'],
    description: 'A countryside guest suite overlooking the Douro hills, with a terrace and vineyard walks nearby.', amenities: ['Vineyard view', 'Private terrace', 'Breakfast included', 'Wi-Fi']
  }
]

// Each destination gets a few sample rooms with photos from the project's image folder.
const EXTRA_ROOM_PLACES = [
  ['Rome', 'Italy'], ['Barcelona', 'Spain'], ['London', 'United Kingdom'], ['Vienna', 'Austria'], ['Prague', 'Czechia'],
  ['Dubrovnik', 'Croatia'], ['Reykjavik', 'Iceland'], ['Istanbul', 'Turkey'], ['Cairo', 'Egypt'], ['Nairobi', 'Kenya'],
  ['Cape Town', 'South Africa'], ['Jaipur', 'India'], ['Kathmandu', 'Nepal'], ['Seoul', 'South Korea'], ['Singapore', 'Singapore'],
  ['Kuala Lumpur', 'Malaysia'], ['Sydney', 'Australia'], ['Nadi', 'Fiji'], ['Vancouver', 'Canada'], ['Rio de Janeiro', 'Brazil'],
  ['Cusco', 'Peru'], ['Santiago', 'Chile'], ['La Fortuna', 'Costa Rica'], ['Dubai', 'United Arab Emirates'], ['Bergen', 'Norway']
]
const ROOM_STYLES = [
  { name: 'Old Town Comfort Room', type: 'City hotel room', price: 145, beds: '1 queen bed', amenities: ['City view', 'Air conditioning', 'Breakfast included', 'Wi-Fi'], photos: ['photo-1590490360182-c33d57733427', 'photo-1601918774946-25832a4be0d6', 'photo-1611892440504-42a792e24d32'] },
  { name: 'Garden View Suite', type: 'Garden suite', price: 205, beds: '1 king bed', amenities: ['Garden view', 'Private terrace', 'Breakfast included', 'Wi-Fi'], photos: ['photo-1600210492486-724fe5c67fb0', 'photo-1616486029423-aaa4789e8c9a', 'photo-1618221195710-dd6b41faaea6'] },
  { name: 'Coastline Pool Stay', type: 'Beach hotel room', price: 238, beds: '1 king bed + sofa bed', amenities: ['Sea view', 'Private pool', 'Breakfast included', 'Wi-Fi'], photos: ['photo-1571896349842-33c89424de2d', 'photo-1500375592092-40eb2168fd21', 'photo-1537996194471-e657df975ab4'] },
  { name: 'Family Residence', type: 'Family apartment', price: 185, beds: '1 queen bed + sofa bed', amenities: ['Kitchen', 'City view', 'Air conditioning', 'Wi-Fi'], photos: ['photo-1611892440504-42a792e24d32', 'photo-1616486338812-3dadae4b4ace', 'photo-1540518614846-7eded433c457'] }
]

// Make a set of sample rooms from the destination and room-style lists.
EXTRA_ROOM_PLACES.forEach(([destination, country], placeIndex) => {
  ROOM_STYLES.forEach((style, styleIndex) => {
    const idNumber = 17 + placeIndex * ROOM_STYLES.length + styleIndex
    const gallery = style.photos.map(photo => `/images/travel/${photo}.jpg`)
    DEFAULT_ROOMS.push({
      id: `room-${idNumber}`,
      name: `${style.name} ${destination}`,
      property: `${destination} ${['House', 'Stay', 'Retreat', 'Suites'][styleIndex]}`,
      destination,
      country,
      type: style.type,
      price: style.price + (placeIndex % 6) * 12,
      originalPrice: style.price + 45 + (placeIndex % 6) * 12,
      rating: [4.6, 4.7, 4.8, 4.9][(placeIndex + styleIndex) % 4],
      reviewCount: 35 + placeIndex * 3 + styleIndex * 7,
      guests: styleIndex === 2 || styleIndex === 3 ? 4 : 2,
      beds: style.beds,
      coverImage: gallery[0],
      gallery,
      description: `A comfortable ${style.type.toLowerCase()} in ${destination}, with an easy base for exploring local food, neighbourhoods and nearby sights.`,
      amenities: style.amenities
    })
  })
})

// A few starter bookings for the traveller account pages.
const DEFAULT_BOOKINGS = [
  {
    id: 'bkg-101',
    bookingRef: 'TRV-2026-4819',
    packageId: 'pkg-1',
    packageTitle: 'Santorini Sunset & Aegean Island Escape',
    customerName: 'Sarah Jenkins',
    customerEmail: 'sarah.j@example.com',
    customerPhone: '+1 (555) 382-9102',
    travelDate: '2026-07-10',
    adults: 2,
    children: 0,
    roomTier: 'Deluxe Suite (+ $300)',
    addOns: ['Airport Chauffeur ($50)', 'Comprehensive Travel Insurance ($120)'],
    basePrice: 1899,
    totalPrice: 4268,
    discountAmount: 0,
    paymentMethod: 'Credit Card (•••• 4242)',
    bookingDate: '2026-04-12',
    status: 'Confirmed',
    specialRequests: 'Celebrating 5th wedding anniversary. Ocean view room requested.'
  },
  {
    id: 'bkg-102',
    bookingRef: 'TRV-2026-8924',
    packageId: 'pkg-2',
    packageTitle: 'Kyoto Ancient Temples & Cultural Odyssey',
    customerName: 'Marcus Vance',
    customerEmail: 'm.vance@example.org',
    customerPhone: '+44 20 7946 0912',
    travelDate: '2026-06-18',
    adults: 1,
    children: 0,
    roomTier: 'Standard',
    addOns: ['Private Guided Tours ($250)'],
    basePrice: 2450,
    totalPrice: 2700,
    discountAmount: 0,
    paymentMethod: 'PayPal',
    bookingDate: '2026-04-18',
    status: 'Confirmed',
    specialRequests: 'Vegetarian meals preferred during ryokan kaiseki dinners.'
  },
  {
    id: 'bkg-103',
    bookingRef: 'TRV-2026-1530',
    packageId: 'pkg-4',
    packageTitle: 'Serengeti Big Five Safari & Ngorongoro Crater',
    customerName: 'Elena Rostova',
    customerEmail: 'elena.rostova@example.com',
    customerPhone: '+49 30 1234567',
    travelDate: '2026-08-20',
    adults: 2,
    children: 1,
    roomTier: 'Deluxe Suite (+ $300)',
    addOns: ['Comprehensive Travel Insurance ($120)'],
    basePrice: 3200,
    totalPrice: 8320,
    discountAmount: 0,
    paymentMethod: 'Credit Card (•••• 5521)',
    bookingDate: '2026-04-20',
    status: 'Pending',
    specialRequests: 'Bringing a 10-year-old child; requested family-friendly game drive group.'
  }
]

// Default active promo codes
const PROMO_CODES = [
  { code: 'SUMMER2026', type: 'percent', value: 15, description: '15% Off Summer Escapes' },
  { code: 'SUMMER2027', type: 'percent', value: 15, description: '15% Off Summer Escapes' },
  { code: 'WELCOME10', type: 'percent', value: 10, description: '10% Welcome Discount for New Travelers' },
  { code: 'EXPLORE50', type: 'fixed', value: 50, description: '$50 Instant Credit' }
]

// Keys used in browser localStorage
const KEYS = {
  PACKAGES: 'wanderlust_packages',
  ROOMS: 'wanderlust_rooms',
  BOOKINGS: 'wanderlust_bookings',
  WISHLIST: 'wanderlust_wishlist',
  REVIEWS: 'wanderlust_reviews'
}

// Initialize localStorage with seeds if empty
export function initStorage() {
  if (!localStorage.getItem(KEYS.PACKAGES)) {
    localStorage.setItem(KEYS.PACKAGES, JSON.stringify(DEFAULT_PACKAGES))
  }
  // Refresh the Kyoto gallery for returning visitors while preserving edits to other package details.
  if (localStorage.getItem('wanderlust_kyoto_gallery_version') !== '2') {
    try {
      const savedPackages = JSON.parse(localStorage.getItem(KEYS.PACKAGES)) || []
      const kyotoPackage = DEFAULT_PACKAGES.find(pkg => pkg.id === 'pkg-2')
      const updatedPackages = savedPackages.map(pkg => pkg.id === 'pkg-2'
        ? { ...pkg, coverImage: kyotoPackage.coverImage, gallery: kyotoPackage.gallery }
        : pkg)
      localStorage.setItem(KEYS.PACKAGES, JSON.stringify(updatedPackages))
      localStorage.setItem('wanderlust_kyoto_gallery_version', '2')
    } catch (e) {
      console.error('Error refreshing Kyoto package photos', e)
    }
  }
  // Move expired built-in departure dates forward without replacing dates edited by the user.
  if (localStorage.getItem('wanderlust_departures_version') !== '2027-1') {
    try {
      const savedPackages = JSON.parse(localStorage.getItem(KEYS.PACKAGES)) || []
      const today = todayString()
      const updatedPackages = savedPackages.map(pkg => {
        const starter = DEFAULT_PACKAGES.find(item => item.id === pkg.id)
        const dates = Array.isArray(pkg.departureDates) ? pkg.departureDates : []
        const onlyOldDates = dates.length === 0 || dates.every(date => date < today)
        return starter && onlyOldDates ? { ...pkg, departureDates: starter.departureDates } : pkg
      })
      localStorage.setItem(KEYS.PACKAGES, JSON.stringify(updatedPackages))
      localStorage.setItem('wanderlust_departures_version', '2027-1')
    } catch (error) {
      console.error('Could not update sample departure dates', error)
    }
  }
  if (!localStorage.getItem(KEYS.ROOMS)) {
    localStorage.setItem(KEYS.ROOMS, JSON.stringify(DEFAULT_ROOMS))
  }
  // Add the new destination examples once for returning visitors without
  // replacing rooms they have edited.
  if (localStorage.getItem('wanderlust_rooms_seed_version') !== '3') {
    try {
      const savedRooms = JSON.parse(localStorage.getItem(KEYS.ROOMS)) || []
      const savedIds = new Set(savedRooms.map(room => room.id))
      const addedRooms = DEFAULT_ROOMS.filter(room => !savedIds.has(room.id))
      localStorage.setItem(KEYS.ROOMS, JSON.stringify([...savedRooms, ...addedRooms]))
      localStorage.setItem('wanderlust_rooms_seed_version', '3')
    } catch (e) {
      console.error('Error adding example rooms', e)
    }
  }
  if (!localStorage.getItem(KEYS.BOOKINGS)) {
    localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(DEFAULT_BOOKINGS))
  }
  // Add remaining places to older saved packages once, including places held by existing bookings.
  if (localStorage.getItem('wanderlust_package_capacity_version') !== '1') {
    try {
      const savedPackages = JSON.parse(localStorage.getItem(KEYS.PACKAGES)) || []
      const savedBookings = JSON.parse(localStorage.getItem(KEYS.BOOKINGS)) || []
      const updatedPackages = savedPackages.map(pkg => {
        const maximum = Number(pkg.maxGuests) || Number.parseInt(pkg.groupSize, 10) || 12
        const configuredPlaces = pkg.availablePlaces !== undefined && pkg.availablePlaces !== null && Number.isInteger(Number(pkg.availablePlaces))
          ? Number(pkg.availablePlaces)
          : maximum
        const bookedPlaces = savedBookings
          .filter(booking => booking.packageId === pkg.id && booking.bookingType !== 'room' && booking.status?.toLowerCase() !== 'cancelled')
          .reduce((sum, booking) => sum + Number(booking.adults || 0) + Number(booking.children || 0), 0)
        return { ...pkg, maxGuests: maximum, availablePlaces: Math.max(0, configuredPlaces - bookedPlaces) }
      })
      localStorage.setItem(KEYS.PACKAGES, JSON.stringify(updatedPackages))
      localStorage.setItem('wanderlust_package_capacity_version', '1')
    } catch (error) {
      console.error('Could not update package place counts', error)
    }
  }
  if (!localStorage.getItem(KEYS.WISHLIST)) {
    localStorage.setItem(KEYS.WISHLIST, JSON.stringify(['pkg-1', 'pkg-2']))
  }
}

// -----------------------------------------------------------------------------
// PACKAGES API
// -----------------------------------------------------------------------------

export function getPackages() {
  initStorage()
  try {
    return JSON.parse(localStorage.getItem(KEYS.PACKAGES)) || []
  } catch (e) {
    console.error('Error reading packages from localStorage', e)
    return DEFAULT_PACKAGES
  }
}

// Return the room listings saved in this browser.
export function getRooms() {
  initStorage()
  try {
    const storedRooms = JSON.parse(localStorage.getItem(KEYS.ROOMS)) || []
    return storedRooms.map(room => {
      const starterRoom = DEFAULT_ROOMS.find(item => item.id === room.id)
      return starterRoom ? {
        ...starterRoom,
        ...room,
        originalPrice: room.originalPrice || starterRoom.originalPrice,
        amenities: [...new Set([...(room.amenities || []), ...(starterRoom.amenities || []).filter(item => item === 'Wi-Fi')])]
      } : room
    })
  } catch (e) {
    console.error('Error reading rooms from localStorage', e)
    return DEFAULT_ROOMS
  }
}

export function getRoomById(id) {
  return getRooms().find(room => room.id === id) || null
}

export function saveRoom(roomData) {
  if (!roomData || typeof roomData !== 'object') throw new Error('Enter room details before saving.')
  const rooms = getRooms()
  const existingRoom = roomData.id ? rooms.find(room => room.id === roomData.id) : null
  const nextRoom = { ...existingRoom, ...roomData }
  if (!String(nextRoom.name || '').trim() || !String(nextRoom.property || '').trim()) throw new Error('Enter a room name and hotel name.')
  if (!Number.isFinite(Number(nextRoom.price)) || Number(nextRoom.price) <= 0) throw new Error('Enter a room price greater than zero.')
  if (!Number.isInteger(Number(nextRoom.guests)) || Number(nextRoom.guests) < 1) throw new Error('Room capacity must be at least one guest.')
  if ([nextRoom.availableFrom, nextRoom.availableTo].some(date => date && !isValidDate(date))) throw new Error('Enter valid room availability dates.')
  if (nextRoom.availableFrom && nextRoom.availableTo && nextRoom.availableFrom > nextRoom.availableTo) throw new Error('The last check-in date must be on or after the first check-in date.')
  if (roomData.id) {
    const index = rooms.findIndex(room => room.id === roomData.id)
    if (index >= 0) rooms[index] = nextRoom
    else rooms.unshift(nextRoom)
  } else {
    const id = `room-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    rooms.unshift({ ...roomData, id, rating: 5, reviewCount: 0, gallery: roomData.gallery || [roomData.coverImage].filter(Boolean) })
  }
  localStorage.setItem(KEYS.ROOMS, JSON.stringify(rooms))
  return true
}

export function deleteRoom(id) {
  const rooms = getRooms().filter(room => room.id !== id)
  localStorage.setItem(KEYS.ROOMS, JSON.stringify(rooms))
  localStorage.setItem(KEYS.WISHLIST, JSON.stringify(getWishlist().filter(savedId => savedId !== id)))
  return true
}

export function getPackageById(id) {
  const packages = getPackages()
  return packages.find(pkg => pkg.id === id) || null
}

export function savePackage(packageData) {
  if (!packageData || typeof packageData !== 'object') throw new Error('Enter package details before saving.')
  const packages = getPackages()
  const existingPackage = packageData.id ? packages.find(pkg => pkg.id === packageData.id) : null
  const nextPackage = { ...existingPackage, ...packageData }
  if (!String(nextPackage.title || '').trim() || !String(nextPackage.destination || '').trim()) throw new Error('Enter a package name and destination.')
  if (!Number.isFinite(Number(nextPackage.price)) || Number(nextPackage.price) <= 0) throw new Error('Enter a package price greater than zero.')
  if (!Number.isInteger(Number(nextPackage.duration)) || Number(nextPackage.duration) < 1) throw new Error('Trip duration must be at least one day.')
  const maximumPlaces = Number(nextPackage.maxGuests) || Number.parseInt(nextPackage.groupSize, 10) || 12
  const availablePlaces = Number(nextPackage.availablePlaces ?? maximumPlaces)
  if (!Number.isInteger(maximumPlaces) || maximumPlaces < 1 || !Number.isInteger(availablePlaces) || availablePlaces < 0 || availablePlaces > maximumPlaces) {
    throw new Error('Enter a valid guest limit and number of available places.')
  }
  nextPackage.maxGuests = maximumPlaces
  nextPackage.availablePlaces = availablePlaces
  const dates = Array.isArray(nextPackage.departureDates) ? nextPackage.departureDates : []
  if (dates.some(date => !isValidDate(date))) throw new Error('Check the departure dates and enter valid dates.')
  if (packageData.id) {
    // Update existing package
    const index = packages.findIndex(p => p.id === packageData.id)
    if (index >= 0) packages[index] = nextPackage
    else packages.unshift(nextPackage)
  } else {
    // Create new package with unique ID
    const newPackage = {
      ...nextPackage,
      id: `pkg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      rating: 5.0,
      reviewCount: 0
    }
    packages.unshift(newPackage)
  }
  localStorage.setItem(KEYS.PACKAGES, JSON.stringify(packages))
  return true
}

export function deletePackage(id) {
  let packages = getPackages()
  packages = packages.filter(p => p.id !== id)
  localStorage.setItem(KEYS.PACKAGES, JSON.stringify(packages))
  localStorage.setItem(KEYS.WISHLIST, JSON.stringify(getWishlist().filter(savedId => savedId !== id)))
  return true
}

// -----------------------------------------------------------------------------
// BOOKINGS API
// -----------------------------------------------------------------------------

export function getBookings() {
  initStorage()
  try {
    return JSON.parse(localStorage.getItem(KEYS.BOOKINGS)) || []
  } catch (e) {
    console.error('Error reading bookings from localStorage', e)
    return DEFAULT_BOOKINGS
  }
}

function packagePlacesLeft(pkg) {
  const savedPlaces = Number(pkg.availablePlaces)
  return Number.isInteger(savedPlaces) && savedPlaces >= 0
    ? savedPlaces
    : Number(pkg.maxGuests) || Number.parseInt(pkg.groupSize, 10) || 12
}

function savePackagePlaces(packageId, places) {
  const packages = getPackages()
  const index = packages.findIndex(pkg => pkg.id === packageId)
  if (index < 0) return false
  packages[index] = { ...packages[index], availablePlaces: places }
  localStorage.setItem(KEYS.PACKAGES, JSON.stringify(packages))
  return true
}

export function getBookingById(id) {
  const bookings = getBookings()
  return bookings.find(b => b.id === id) || null
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function todayString() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
}

// Check availability again in the shared data layer, not only in the form.
export function getRoomBookingError({ roomId, checkIn, checkOut, guests = 1, ignoreBookingId = '' }) {
  const room = getRoomById(roomId)
  if (!room) return 'This room is no longer available.'
  if (room.status === 'Unavailable' || room.available === false) return 'This room is currently unavailable for new bookings.'
  if (!isValidDate(checkIn) || !isValidDate(checkOut)) return 'Enter valid check-in and check-out dates.'
  if (checkIn < todayString()) return 'Check-in must be today or a future date.'
  if (checkOut <= checkIn) return 'Check-out must be after check-in.'
  if (room.availableFrom && checkIn < room.availableFrom) return 'This room is not available for that check-in date.'
  if (room.availableTo && checkIn > room.availableTo) return 'This room is not available for that check-in date.'

  const guestCount = Number(guests)
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > Number(room.guests)) {
    return `This room allows up to ${room.guests} guests.`
  }

  const overlap = getBookings().some(booking => {
    if (booking.id === ignoreBookingId || booking.roomId !== roomId || booking.status?.toLowerCase() === 'cancelled') return false
    const bookedCheckIn = booking.travelDate
    let bookedCheckOut = booking.checkOutDate
    if (!bookedCheckOut && isValidDate(bookedCheckIn)) {
      const nextDay = new Date(`${bookedCheckIn}T12:00:00`)
      nextDay.setDate(nextDay.getDate() + 1)
      bookedCheckOut = `${nextDay.getFullYear()}-${String(nextDay.getMonth() + 1).padStart(2, '0')}-${String(nextDay.getDate()).padStart(2, '0')}`
    }
    return isValidDate(bookedCheckIn) && isValidDate(bookedCheckOut)
      && checkIn < bookedCheckOut && bookedCheckIn < checkOut
  })

  return overlap ? 'This room is already booked for some of those dates. Choose different dates.' : ''
}

// Return the number of full calendar days until a trip starts.
export function daysUntilTravel(date) {
  if (!isValidDate(date)) return null
  const [year, month, day] = date.split('-').map(Number)
  if (!year || !month || !day) return null
  const travelDay = Date.UTC(year, month - 1, day)
  const today = new Date()
  const todayDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.floor((travelDay - todayDay) / 86400000)
}

// Guests can cancel until the trip is fewer than three days away.
export function canCancelBooking(booking) {
  return Boolean(booking && booking.status !== 'Cancelled' && daysUntilTravel(booking.travelDate) >= 3)
}

export function createBooking(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Booking details are missing.')
  }

  const bookingType = data.bookingType || (data.roomId ? 'room' : 'package')
  const paymentMethod = data.paymentMethod || 'Demo card'
  if (!['Demo card', 'Pay at agency'].includes(paymentMethod)) {
    throw new Error('Choose a supported payment option.')
  }
  const isRoomBooking = bookingType === 'room'
  const item = isRoomBooking ? getRoomById(data.roomId) : getPackageById(data.packageId)
  if (!item) throw new Error(isRoomBooking ? 'This room is no longer available.' : 'This travel package is no longer available.')
  if (item.status === 'Unavailable' || item.available === false) throw new Error('This option is currently unavailable for new bookings.')

  const adults = Number(data.adults ?? 1)
  const children = Number(data.children ?? 0)
  const guestCount = adults + children
  if (!Number.isInteger(adults) || adults < 1 || !Number.isInteger(children) || children < 0) {
    throw new Error('Enter a valid number of guests.')
  }

  if (!isValidDate(data.travelDate) || data.travelDate < todayString()) {
    throw new Error('Choose a valid travel date from today onward.')
  }

  let nights = 0
  let expectedSubtotal = 0
  let serviceFee = 0
  if (isRoomBooking) {
    const roomError = getRoomBookingError({
      roomId: data.roomId,
      checkIn: data.travelDate,
      checkOut: data.checkOutDate,
      guests: guestCount,
      ignoreBookingId: data.id || ''
    })
    if (roomError) throw new Error(roomError)
    nights = Math.round((new Date(`${data.checkOutDate}T12:00:00`) - new Date(`${data.travelDate}T12:00:00`)) / 86400000)
    expectedSubtotal = Number(item.price) * nights
  } else {
    const maximumGuests = Number(item.maxGuests) || Number.parseInt(item.groupSize, 10) || 12
    if (guestCount > maximumGuests) throw new Error(`This trip allows up to ${maximumGuests} travellers.`)
    const placesLeft = packagePlacesLeft(item)
    if (guestCount > placesLeft) throw new Error(placesLeft === 0
      ? 'This trip is fully booked. Choose another package.'
      : `Only ${placesLeft} places remain on this trip.`)
    expectedSubtotal = Number(item.price) * guestCount
    serviceFee = Math.round(expectedSubtotal * 0.03)
  }

  if (!Number.isFinite(expectedSubtotal) || expectedSubtotal <= 0) {
    throw new Error('The price for this booking is not valid.')
  }
  const totalPrice = data.totalPrice === undefined ? expectedSubtotal + serviceFee : Number(data.totalPrice)
  const maximumTotal = expectedSubtotal + serviceFee
  if (!Number.isFinite(totalPrice) || totalPrice < 0 || totalPrice > maximumTotal) {
    throw new Error('The booking total is not valid. Please review the price and discounts.')
  }

  const bookings = getBookings()
  const randomNum = Math.floor(1000 + Math.random() * 9000)
  const year = new Date().getFullYear()
  const newBooking = {
    ...data,
    paymentMethod,
    paymentStatus: paymentMethod === 'Demo card' ? 'Demo payment approved' : 'Payment pending',
    bookingType: isRoomBooking ? 'room' : 'package',
    adults,
    children,
    nights: isRoomBooking ? nights : undefined,
    basePrice: Number(item.price),
    serviceFee,
    totalPrice,
    id: `bkg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    bookingRef: `TRV-${year}-${randomNum}`,
    bookingDate: new Date().toISOString().split('T')[0],
    status: 'Confirmed'
  }
  bookings.unshift(newBooking)
  if (!isRoomBooking) savePackagePlaces(item.id, packagePlacesLeft(item) - guestCount)
  localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(bookings))
  return newBooking
}

export function updateBooking(id, updates, ownerId = '') {
  const bookings = getBookings()
  const index = bookings.findIndex(b => b.id === id)
  if (index !== -1) {
    const current = bookings[index]
    if (ownerId && current.userId !== ownerId) return null
    const updated = { ...current, ...updates }
    const datesOrGuestsChanged = ['travelDate', 'checkOutDate', 'adults', 'children'].some(key => key in updates)
    if (datesOrGuestsChanged && updated.bookingType === 'room') {
      const roomError = getRoomBookingError({ roomId: updated.roomId, checkIn: updated.travelDate,
        checkOut: updated.checkOutDate, guests: Number(updated.adults || 0) + Number(updated.children || 0), ignoreBookingId: id })
      if (roomError) throw new Error(roomError)
      const room = getRoomById(updated.roomId)
      const nights = Math.round((new Date(`${updated.checkOutDate}T12:00:00`) - new Date(`${updated.travelDate}T12:00:00`)) / 86400000)
      const subtotal = Number(room.price) * nights
      const totalPrice = Number(updated.totalPrice)
      if (!Number.isFinite(totalPrice) || totalPrice < 0 || totalPrice > subtotal) {
        throw new Error('The updated room booking total is not valid.')
      }
      updated.nights = nights
      updated.basePrice = Number(room.price)
    } else if (updated.bookingType !== 'room' && (datesOrGuestsChanged || 'status' in updates)) {
      const trip = getPackageById(updated.packageId)
      if (!trip) throw new Error('This travel package is no longer available.')
      const previousGuests = Number(current.adults || 0) + Number(current.children || 0) || 1
      const nextGuests = Number(updated.adults || 0) + Number(updated.children || 0) || 1
      const maximumGuests = Number(trip.maxGuests) || Number.parseInt(trip.groupSize, 10) || 12
      if (datesOrGuestsChanged) {
        if (!isValidDate(updated.travelDate) || updated.travelDate < todayString()) throw new Error('Choose a valid travel date from today onward.')
        if (!Number.isInteger(nextGuests) || nextGuests < 1 || nextGuests > maximumGuests) throw new Error(`This trip allows up to ${maximumGuests} travellers.`)
        const subtotal = Number(trip.price) * nextGuests
        const totalPrice = Number(updated.totalPrice)
        if (!Number.isFinite(totalPrice) || totalPrice < 0 || totalPrice > subtotal + Math.round(subtotal * 0.03)) {
          throw new Error('The updated trip booking total is not valid.')
        }
        updated.basePrice = Number(trip.price)
      }

      // Confirmed or pending bookings hold places; cancelled bookings release them.
      const wasHoldingPlaces = current.status?.toLowerCase() !== 'cancelled'
      const willHoldPlaces = updated.status?.toLowerCase() !== 'cancelled'
      const previousHold = wasHoldingPlaces ? previousGuests : 0
      const nextHold = willHoldPlaces ? nextGuests : 0
      const placesLeft = packagePlacesLeft(trip)
      const placesAfterUpdate = placesLeft + previousHold - nextHold
      if (placesAfterUpdate < 0) {
        throw new Error(`Only ${placesLeft + previousHold} places remain on this trip.`)
      }
      if (previousHold !== nextHold) savePackagePlaces(trip.id, placesAfterUpdate)
    }
    bookings[index] = updated
    localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(bookings))
    return bookings[index]
  }
  return null
}

export function cancelBooking(id, ownerId) {
  const booking = getBookingById(id)
  if (!ownerId || booking?.userId !== ownerId) return false
  if (!canCancelBooking(booking)) return false
  return updateBooking(id, { status: 'Cancelled' })
}

// -----------------------------------------------------------------------------
// WISHLIST API
// -----------------------------------------------------------------------------

export function getWishlist() {
  initStorage()
  try {
    return JSON.parse(localStorage.getItem(KEYS.WISHLIST)) || []
  } catch (e) {
    return []
  }
}

export function isWishlisted(packageId) {
  const list = getWishlist()
  return list.includes(packageId)
}

export function toggleWishlist(packageId) {
  let list = getWishlist()
  if (list.includes(packageId)) {
    list = list.filter(id => id !== packageId)
  } else {
    list.push(packageId)
  }
  localStorage.setItem(KEYS.WISHLIST, JSON.stringify(list))
  return list
}

// -----------------------------------------------------------------------------
// PROMO CODES
// -----------------------------------------------------------------------------

export function validatePromoCode(code) {
  if (!code) return null
  const cleaned = code.trim().toUpperCase()
  return PROMO_CODES.find(p => p.code === cleaned) || null
}

// -----------------------------------------------------------------------------
// REVIEWS API
// -----------------------------------------------------------------------------

export function addReview(packageId, reviewData) {
  const packages = getPackages()
  const pkg = packages.find(p => p.id === packageId)
  if (!pkg) return false

  const currentTotal = pkg.rating * pkg.reviewCount
  const newCount = pkg.reviewCount + 1
  const newRating = Number(((currentTotal + reviewData.rating) / newCount).toFixed(1))
  pkg.rating = newRating
  pkg.reviewCount = newCount
  localStorage.setItem(KEYS.PACKAGES, JSON.stringify(packages))
  return true
}

// Reset, export, and import the browser's demo data.

export function resetToDemoData() {
  localStorage.setItem(KEYS.PACKAGES, JSON.stringify(DEFAULT_PACKAGES))
  localStorage.setItem(KEYS.ROOMS, JSON.stringify(DEFAULT_ROOMS))
  localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(DEFAULT_BOOKINGS))
  localStorage.setItem(KEYS.WISHLIST, JSON.stringify(['pkg-1', 'pkg-2']))
  return true
}

export function exportDataJSON() {
  return JSON.stringify({
    packages: getPackages(),
    rooms: getRooms(),
    bookings: getBookings(),
    wishlist: getWishlist(),
    exportedAt: new Date().toISOString()
  }, null, 2)
}

export function importDataJSON(jsonString) {
  try {
    const data = JSON.parse(jsonString)
    if (!data || typeof data !== 'object' || Array.isArray(data)) return false
    const listChecks = {
      packages: item => item && typeof item.id === 'string' && typeof item.title === 'string',
      rooms: item => item && typeof item.id === 'string' && typeof item.name === 'string',
      bookings: item => item && typeof item.id === 'string',
      wishlist: item => typeof item === 'string'
    }
    for (const [key, isValidItem] of Object.entries(listChecks)) {
      if (data[key] !== undefined && (!Array.isArray(data[key]) || !data[key].every(isValidItem))) return false
    }

    if (data.packages) localStorage.setItem(KEYS.PACKAGES, JSON.stringify(data.packages))
    if (data.rooms) localStorage.setItem(KEYS.ROOMS, JSON.stringify(data.rooms))
    if (data.bookings) localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(data.bookings))
    if (data.wishlist) localStorage.setItem(KEYS.WISHLIST, JSON.stringify(data.wishlist))
    return true
  } catch (err) {
    console.error('Invalid JSON import', err)
    return false
  }
}
