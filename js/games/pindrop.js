// Map Dart: the TV names a place. Everyone drops a pin on a world map on their phone. The closer the pin, the more
// points.
import { esc, payCard } from '../ui.js';
import { winnerLine, topNames } from './say.js';
import { twDone, twInit, twRound, twAct, twFrozen, twSettle, twSayAsk, twSayReveal, twTv, twPhone, twBot, twTvHtml, twPhoneHtml, twBind, twFrozenLeft } from '../twists.js';
import { own, knows, any } from './bot-brain.js';
import { at, face, kicker } from '../reel.js';

// Phones with an older copy fetch the TV's (js/games/lazy.js): the phone map was rebuilt on 1 Dec; ties on the end screen 8 Dec.
export const REV = '2026-12-12-pay';   // the phone's own result card
export const meta = {
  id: 'pindrop',
  name: 'Map Dart',
  min: 2,
  max: 20,
  blurb: 'Where in the world is it? Drop a pin on the map. Closest wins.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

// [what the TV asks about, where it is, latitude, longitude, picture]
export const PLACES = [
  ['the Eiffel Tower', 'Paris, France', 48.858, 2.294, '🗼'],
  ['the Statue of Liberty', 'New York, USA', 40.689, -74.045, '🗽'],
  ['the Great Pyramid of Giza', 'near Cairo, Egypt', 29.979, 31.134, '🔺'],
  ['the Taj Mahal', 'Agra, India', 27.175, 78.042, '🕌'],
  ['the Sydney Opera House', 'Sydney, Australia', -33.857, 151.215, '🎭'],
  ['Big Ben', 'London, England', 51.501, -0.125, '🕰️'],
  ['the Colosseum', 'Rome, Italy', 41.890, 12.492, '🏛️'],
  ['Machu Picchu', 'the Andes, Peru', -13.163, -72.545, '⛰️'],
  ['the Golden Gate Bridge', 'San Francisco, USA', 37.820, -122.478, '🌉'],
  ['Mount Everest', 'Nepal and China', 27.988, 86.925, '🏔️'],
  ['the Grand Canyon', 'Arizona, USA', 36.107, -112.113, '🏜️'],
  ['Niagara Falls', 'Canada and USA', 43.083, -79.074, '💦'],
  ['the Christ the Redeemer statue', 'Rio de Janeiro, Brazil', -22.952, -43.210, '🗿'],
  ['Mount Fuji', 'Japan', 35.361, 138.727, '🗻'],
  ['the Leaning Tower of Pisa', 'Pisa, Italy', 43.723, 10.397, '🏛️'],
  ['Stonehenge', 'Wiltshire, England', 51.179, -1.826, '🪨'],
  ['the Acropolis', 'Athens, Greece', 37.972, 23.726, '🏛️'],
  ['Mount Kilimanjaro', 'Tanzania', -3.068, 37.355, '🏔️'],
  ['Victoria Falls', 'Zambia and Zimbabwe', -17.924, 25.857, '💦'],
  ['the Great Barrier Reef', 'off Queensland, Australia', -18.287, 147.699, '🐠'],
  ['Mount Rushmore', 'South Dakota, USA', 43.879, -103.459, '🗿'],
  ['the Hollywood Sign', 'Los Angeles, USA', 34.134, -118.322, '🎬'],
  ['the Space Needle', 'Seattle, USA', 47.620, -122.349, '🗼'],
  ['the Gateway Arch', 'St. Louis, USA', 38.625, -90.185, '🌈'],
  ['Yellowstone\'s Old Faithful', 'Wyoming, USA', 44.460, -110.828, '♨️'],
  ['the White House', 'Washington, D.C., USA', 38.898, -77.037, '🏛️'],
  ['Walt Disney World', 'near Orlando, Florida, USA', 28.385, -81.564, '🏰'],
  ['the Alamo', 'San Antonio, Texas, USA', 29.426, -98.486, '🤠'],
  ['Chichén Itzá', 'Yucatán, Mexico', 20.684, -88.568, '🔺'],
  ['the Panama Canal', 'Panama', 9.080, -79.680, '🚢'],
  ['the Galápagos Islands', 'Ecuador', -0.830, -91.135, '🐢'],
  ['Easter Island', 'Chile, in the Pacific', -27.113, -109.350, '🗿'],
  ['Angel Falls', 'Venezuela', 5.968, -62.536, '💦'],
  ['the city of Buenos Aires', 'Argentina', -34.604, -58.382, '💃'],
  ['the CN Tower', 'Toronto, Canada', 43.643, -79.387, '🗼'],
  ['the city of Vancouver', 'British Columbia, Canada', 49.283, -123.121, '🏙️'],
  ['the city of Reykjavík', 'Iceland', 64.147, -21.943, '🌋'],
  ['the Brandenburg Gate', 'Berlin, Germany', 52.516, 13.378, '🏛️'],
  ['the Sagrada Família', 'Barcelona, Spain', 41.404, 2.174, '⛪'],
  ['the canals of Venice', 'Venice, Italy', 45.440, 12.316, '🛶'],
  ['the Kremlin', 'Moscow, Russia', 55.752, 37.617, '🏰'],
  ['the Matterhorn', 'Switzerland and Italy', 45.976, 7.658, '🏔️'],
  ['the city of Amsterdam', 'the Netherlands', 52.370, 4.895, '🚲'],
  ['the Little Mermaid statue', 'Copenhagen, Denmark', 55.693, 12.599, '🧜'],
  ['Loch Ness', 'Scotland', 57.323, -4.424, '🦕'],
  ['the Cliffs of Moher', 'Ireland', 52.972, -9.426, '🌊'],
  ['the Hagia Sophia', 'Istanbul, Türkiye', 41.009, 28.980, '🕌'],
  ['Petra', 'Jordan', 30.329, 35.444, '🏜️'],
  ['the Burj Khalifa', 'Dubai, United Arab Emirates', 25.197, 55.274, '🏙️'],
  ['the Dead Sea', 'Israel and Jordan', 31.559, 35.473, '🧂'],
  ['the Great Wall of China near Beijing', 'China', 40.432, 116.570, '🧱'],
  ['the Forbidden City', 'Beijing, China', 39.916, 116.397, '🏯'],
  ['the city of Shanghai', 'China', 31.230, 121.474, '🏙️'],
  ['Tokyo Tower', 'Tokyo, Japan', 35.659, 139.745, '🗼'],
  ['the city of Seoul', 'South Korea', 37.566, 126.978, '🏙️'],
  ['Angkor Wat', 'Cambodia', 13.412, 103.867, '🛕'],
  ['the Petronas Towers', 'Kuala Lumpur, Malaysia', 3.158, 101.712, '🏙️'],
  ['the city of Singapore', 'Singapore', 1.352, 103.820, '🦁'],
  ['Ha Long Bay', 'Vietnam', 20.910, 107.184, '⛵'],
  ['the island of Bali', 'Indonesia', -8.409, 115.189, '🏝️'],
  ['the city of Mumbai', 'India', 19.076, 72.878, '🏙️'],
  ['Uluru', 'the middle of Australia', -25.345, 131.036, '🪨'],
  ['the city of Auckland', 'New Zealand', -36.848, 174.763, '⛵'],
  ['the island of Fiji', 'the South Pacific', -17.713, 178.065, '🏝️'],
  ['Pearl Harbor', 'Hawaii, USA', 21.365, -157.950, '⚓'],
  ['the city of Anchorage', 'Alaska, USA', 61.218, -149.900, '🐻'],
  ['Table Mountain', 'Cape Town, South Africa', -33.963, 18.410, '⛰️'],
  ['the city of Nairobi', 'Kenya', -1.292, 36.822, '🦒'],
  ['the city of Marrakesh', 'Morocco', 31.630, -7.981, '🕌'],
  ['the island of Madagascar', 'off the east coast of Africa', -18.767, 46.869, '🐒'],
  ['Timbuktu', 'Mali', 16.767, -3.003, '🏜️'],
  ['the city of Lagos', 'Nigeria', 6.524, 3.379, '🏙️'],
  ['the South Pole', 'Antarctica', -90, 0, '🐧'],
  ['the North Pole', 'the Arctic Ocean', 90, 0, '🎅'],
  ['the city of Nuuk', 'the capital of Greenland', 64.175, -51.739, '🧊'],
  ['the island of Jamaica', 'the Caribbean', 18.110, -77.298, '🏝️'],
  ['Havana', 'Cuba', 23.114, -82.367, '🚗'],
  ['the Amazon River\'s mouth', 'northern Brazil', -0.170, -50.000, '🌴'],
  ['the city of Lima', 'Peru', -12.046, -77.043, '🏙️'],
  ['Lake Baikal', 'Siberia, Russia', 53.500, 108.000, '🐟'],
  // --- United States ---
  ['the city of Chicago', 'Illinois, USA', 41.878, -87.630, '🏙️'],
  ['the city of Miami', 'Florida, USA', 25.762, -80.192, '🌴'],
  ['the Las Vegas Strip', 'Nevada, USA', 36.115, -115.173, '🎰'],
  ['the city of New Orleans', 'Louisiana, USA', 29.951, -90.072, '🎷'],
  ['the city of Boston', 'Massachusetts, USA', 42.360, -71.059, '🦞'],
  ['the city of Denver', 'Colorado, USA', 39.739, -104.990, '🏔️'],
  ['the city of Nashville', 'Tennessee, USA', 36.163, -86.782, '🎸'],
  ['the city of Atlanta', 'Georgia, USA', 33.749, -84.388, '🍑'],
  ['the city of Dallas', 'Texas, USA', 32.777, -96.797, '🤠'],
  ['the city of Houston', 'Texas, USA', 29.760, -95.370, '🚀'],
  ['the city of Phoenix', 'Arizona, USA', 33.448, -112.074, '🌵'],
  ['the city of Minneapolis', 'Minnesota, USA', 44.978, -93.265, '❄️'],
  ['the city of Detroit', 'Michigan, USA', 42.331, -83.046, '🚗'],
  ['the city of Philadelphia', 'Pennsylvania, USA', 39.953, -75.165, '🔔'],
  ['the city of Salt Lake City', 'Utah, USA', 40.761, -111.891, '🧂'],
  ['the city of Portland', 'Oregon, USA', 45.515, -122.679, '🌲'],
  ['the city of San Diego', 'California, USA', 32.716, -117.161, '🏖️'],
  ['the city of Honolulu', 'Hawaii, USA', 21.307, -157.858, '🌺'],
  ['Kennedy Space Center', 'Florida, USA', 28.573, -80.649, '🚀'],
  ['the Everglades', 'Florida, USA', 25.286, -80.899, '🐊'],
  ['Key West', 'Florida, USA', 24.555, -81.780, '🏝️'],
  ['Yosemite National Park', 'California, USA', 37.865, -119.538, '🏞️'],
  ['Death Valley', 'California, USA', 36.505, -117.079, '🏜️'],
  ['Lake Tahoe', 'California and Nevada, USA', 39.097, -120.032, '🏞️'],
  ['Crater Lake', 'Oregon, USA', 42.944, -122.109, '🌋'],
  ['Mount St. Helens', 'Washington, USA', 46.191, -122.195, '🌋'],
  ['Glacier National Park', 'Montana, USA', 48.760, -113.787, '🏔️'],
  ['Denali', 'Alaska, USA', 63.069, -151.007, '🏔️'],
  ['the Hoover Dam', 'Nevada and Arizona, USA', 36.016, -114.738, '🏗️'],
  ['Monument Valley', 'Arizona and Utah, USA', 36.998, -110.098, '🏜️'],
  ['Mammoth Cave', 'Kentucky, USA', 37.187, -86.100, '🦇'],
  ['the Great Smoky Mountains', 'Tennessee and North Carolina, USA', 35.612, -83.490, '⛰️'],
  ['the Outer Banks', 'North Carolina, USA', 35.558, -75.467, '🏖️'],
  ['Cape Cod', 'Massachusetts, USA', 41.669, -70.296, '🦀'],
  ['Acadia National Park', 'Maine, USA', 44.339, -68.273, '🌲'],
  ['Mackinac Island', 'Michigan, USA', 45.849, -84.619, '🚲'],
  ['the Mall of America', 'Minnesota, USA', 44.855, -93.242, '🛍️'],
  ['Graceland', 'Memphis, Tennessee, USA', 35.048, -90.026, '🎤'],
  ['the Indianapolis Motor Speedway', 'Indiana, USA', 39.795, -86.235, '🏁'],
  ['Churchill Downs', 'Louisville, Kentucky, USA', 38.203, -85.770, '🐎'],
  ['Colonial Williamsburg', 'Virginia, USA', 37.271, -76.708, '🎩'],
  ['Virginia Beach', 'Virginia, USA', 36.853, -75.978, '🏖️'],
  ['the Liberty Bell', 'Philadelphia, USA', 39.950, -75.150, '🔔'],
  ['Carlsbad Caverns', 'New Mexico, USA', 32.148, -104.557, '🦇'],
  ['the Badlands', 'South Dakota, USA', 43.855, -102.340, '🏜️'],
  ['Devils Tower', 'Wyoming, USA', 44.590, -104.715, '🗿'],
  ['Arches National Park', 'Utah, USA', 38.733, -109.593, '🏜️'],
  ['the Mississippi River\'s mouth', 'Louisiana, USA', 29.150, -89.250, '🌊'],
  ['the island of Puerto Rico', 'the Caribbean', 18.221, -66.590, '🏝️'],
  ['the island of Guam', 'the western Pacific', 13.444, 144.794, '🏝️'],
  // --- Canada, Mexico, Central America, Caribbean ---
  ['the city of Montreal', 'Quebec, Canada', 45.502, -73.567, '🥯'],
  ['Quebec City', 'Quebec, Canada', 46.813, -71.208, '🏰'],
  ['Banff', 'Alberta, Canada', 51.178, -115.571, '🏔️'],
  ['the city of Calgary', 'Alberta, Canada', 51.045, -114.057, '🤠'],
  ['the city of Halifax', 'Nova Scotia, Canada', 44.649, -63.575, '⚓'],
  ['Hudson Bay', 'northern Canada', 60.000, -85.000, '🧊'],
  ['Mexico City', 'Mexico', 19.433, -99.133, '🌮'],
  ['Cancún', 'Mexico', 21.161, -86.851, '🏖️'],
  ['Cabo San Lucas', 'Baja California, Mexico', 22.890, -109.917, '🐋'],
  ['the city of Guadalajara', 'Mexico', 20.660, -103.350, '🎺'],
  ['the city of San José', 'the capital of Costa Rica', 9.928, -84.091, '🦥'],
  ['the island of Barbados', 'the Caribbean', 13.194, -59.543, '🏝️'],
  ['Nassau', 'the Bahamas', 25.047, -77.355, '🐚'],
  ['the island of Aruba', 'the Caribbean', 12.521, -69.968, '🏝️'],
  ['the city of Santo Domingo', 'Dominican Republic', 18.486, -69.931, '⚾'],
  // --- South America ---
  ['the city of Rio de Janeiro', 'Brazil', -22.907, -43.173, '🎉'],
  ['the city of São Paulo', 'Brazil', -23.551, -46.633, '🏙️'],
  ['Iguazú Falls', 'Argentina and Brazil', -25.695, -54.437, '💦'],
  ['the city of Bogotá', 'Colombia', 4.711, -74.072, '☕'],
  ['the city of Santiago', 'Chile', -33.449, -70.669, '🏔️'],
  ['Cape Horn', 'the southern tip of South America', -55.980, -67.270, '⛵'],
  ['Lake Titicaca', 'Peru and Bolivia', -15.840, -69.330, '🛶'],
  ['the Atacama Desert', 'northern Chile', -23.860, -69.130, '🏜️'],
  ['the city of Caracas', 'Venezuela', 10.480, -66.904, '🏙️'],
  ['the city of Quito', 'Ecuador', -0.181, -78.468, '🌋'],
  ['the city of Montevideo', 'Uruguay', -34.901, -56.165, '⚽'],
  ['the Falkland Islands', 'the South Atlantic', -51.796, -59.524, '🐧'],
  ['the city of Manaus', 'the Amazon, Brazil', -3.119, -60.022, '🌴'],
  // --- Europe ---
  ['the city of Madrid', 'Spain', 40.417, -3.704, '💃'],
  ['the city of Lisbon', 'Portugal', 38.722, -9.139, '🚋'],
  ['the city of Dublin', 'Ireland', 53.350, -6.260, '🍀'],
  ['the city of Edinburgh', 'Scotland', 55.953, -3.188, '🏰'],
  ['the city of Brussels', 'Belgium', 50.850, 4.352, '🧇'],
  ['the city of Vienna', 'Austria', 48.208, 16.373, '🎻'],
  ['the city of Prague', 'Czechia', 50.076, 14.438, '🏰'],
  ['the city of Budapest', 'Hungary', 47.498, 19.040, '♨️'],
  ['the city of Warsaw', 'Poland', 52.230, 21.012, '🏙️'],
  ['the city of Stockholm', 'Sweden', 59.329, 18.069, '👑'],
  ['the city of Oslo', 'Norway', 59.914, 10.752, '⛷️'],
  ['the city of Helsinki', 'Finland', 60.170, 24.938, '🧖'],
  ['the city of Zurich', 'Switzerland', 47.377, 8.542, '⌚'],
  ['the city of Munich', 'Germany', 48.135, 11.582, '🥨'],
  ['Neuschwanstein Castle', 'Bavaria, Germany', 47.558, 10.750, '🏰'],
  ['Mont Blanc', 'France and Italy', 45.833, 6.865, '🏔️'],
  ['the Palace of Versailles', 'near Paris, France', 48.805, 2.120, '👑'],
  ['Mont-Saint-Michel', 'Normandy, France', 48.636, -1.511, '🏰'],
  ['the city of Nice', 'the French Riviera, France', 43.710, 7.262, '🏖️'],
  ['Monaco', 'on the Mediterranean', 43.738, 7.425, '🏎️'],
  ['the Rock of Gibraltar', 'the southern tip of Spain', 36.144, -5.353, '🐒'],
  ['the Alhambra', 'Granada, Spain', 37.176, -3.588, '🏰'],
  ['the island of Ibiza', 'Spain', 38.907, 1.421, '🏝️'],
  ['Pompeii', 'near Naples, Italy', 40.749, 14.485, '🌋'],
  ['the city of Florence', 'Italy', 43.770, 11.256, '🎨'],
  ['the city of Milan', 'Italy', 45.464, 9.190, '👗'],
  ['the island of Sicily', 'Italy', 37.600, 14.015, '🍋'],
  ['Vatican City', 'inside Rome, Italy', 41.902, 12.453, '⛪'],
  ['the island of Santorini', 'Greece', 36.393, 25.461, '🏝️'],
  ['the island of Crete', 'Greece', 35.240, 24.810, '🏝️'],
  ['the city of Dubrovnik', 'Croatia', 42.651, 18.094, '🏰'],
  ['the city of St. Petersburg', 'Russia', 59.931, 30.360, '🎭'],
  ['the city of Kyiv', 'Ukraine', 50.450, 30.524, '🌻'],
  ['the White Cliffs of Dover', 'England', 51.135, 1.360, '🌊'],
  ['the city of Liverpool', 'England', 53.408, -2.992, '🎸'],
  ['the Giant\'s Causeway', 'Northern Ireland', 55.241, -6.512, '🪨'],
  ['the island of Malta', 'the Mediterranean', 35.937, 14.375, '🏝️'],
  ['the island of Cyprus', 'the Mediterranean', 35.126, 33.430, '🏝️'],
  ['the city of Bergen', 'on the fjords of Norway', 60.391, 5.322, '⛰️'],
  ['Rovaniemi, the Santa Claus village', 'Lapland, northern Finland', 66.503, 25.727, '🦌'],
  // --- Africa ---
  ['the city of Cairo', 'Egypt', 30.044, 31.236, '🏙️'],
  ['the Suez Canal', 'Egypt', 30.585, 32.265, '🚢'],
  ['the city of Casablanca', 'Morocco', 33.573, -7.590, '🕌'],
  ['the middle of the Sahara Desert', 'southern Algeria', 22.785, 5.523, '🏜️'],
  ['the city of Tunis', 'Tunisia', 36.806, 10.181, '🏛️'],
  ['the city of Dakar', 'Senegal', 14.716, -17.467, '🌊'],
  ['the city of Accra', 'Ghana', 5.604, -0.187, '🥁'],
  ['the city of Addis Ababa', 'Ethiopia', 9.030, 38.740, '☕'],
  ['the Serengeti', 'Tanzania', -2.333, 34.833, '🦁'],
  ['Lake Victoria', 'East Africa', -1.000, 33.000, '🐟'],
  ['the island of Zanzibar', 'Tanzania', -6.165, 39.202, '🏝️'],
  ['the city of Johannesburg', 'South Africa', -26.204, 28.047, '💎'],
  ['the Cape of Good Hope', 'South Africa', -34.357, 18.474, '⛵'],
  ['the Okavango Delta', 'Botswana', -19.290, 22.900, '🐘'],
  ['the Namib Desert', 'Namibia', -24.730, 15.290, '🏜️'],
  ['the city of Kinshasa', 'DR Congo', -4.441, 15.266, '🏙️'],
  ['the island of Mauritius', 'the Indian Ocean', -20.348, 57.552, '🏝️'],
  ['the Seychelles', 'the Indian Ocean', -4.680, 55.492, '🏝️'],
  ['the Canary Islands', 'Spain, off northwest Africa', 28.292, -16.629, '🏝️'],
  // --- Middle East and Asia ---
  ['the city of Jerusalem', 'the Middle East', 31.768, 35.214, '🕍'],
  ['the city of Mecca', 'Saudi Arabia', 21.389, 39.858, '🕋'],
  ['the city of Riyadh', 'Saudi Arabia', 24.713, 46.675, '🏙️'],
  ['the city of Doha', 'Qatar', 25.285, 51.531, '🏙️'],
  ['the city of Tehran', 'Iran', 35.689, 51.389, '🏙️'],
  ['the city of Baghdad', 'Iraq', 33.315, 44.366, '🏙️'],
  ['Cappadocia', 'Türkiye', 38.643, 34.829, '🎈'],
  ['the city of Delhi', 'India', 28.614, 77.209, '🏙️'],
  ['the city of Kolkata', 'India', 22.573, 88.364, '🏙️'],
  ['the city of Bengaluru', 'India', 12.972, 77.595, '💻'],
  ['the island of Sri Lanka', 'south of India', 7.873, 80.772, '🐘'],
  ['the Maldives', 'the Indian Ocean', 4.175, 73.509, '🏝️'],
  ['the city of Kathmandu', 'Nepal', 27.717, 85.324, '🏔️'],
  ['the city of Karachi', 'Pakistan', 24.861, 67.010, '🏙️'],
  ['the city of Dhaka', 'Bangladesh', 23.810, 90.413, '🏙️'],
  ['the city of Bangkok', 'Thailand', 13.756, 100.502, '🛺'],
  ['the island of Phuket', 'Thailand', 7.880, 98.392, '🏝️'],
  ['Ho Chi Minh City', 'Vietnam', 10.823, 106.630, '🛵'],
  ['the city of Hanoi', 'Vietnam', 21.028, 105.854, '🍜'],
  ['the city of Manila', 'the Philippines', 14.600, 120.984, '🏙️'],
  ['the city of Jakarta', 'Indonesia', -6.209, 106.846, '🏙️'],
  ['the island of Borneo', 'Southeast Asia', 0.960, 114.555, '🦧'],
  ['Hong Kong', 'China', 22.320, 114.169, '🏙️'],
  ['the Terracotta Army', 'Xi\'an, China', 34.384, 109.278, '🗿'],
  ['the city of Chengdu', 'China', 30.573, 104.066, '🐼'],
  ['the city of Lhasa', 'Tibet', 29.652, 91.172, '🏔️'],
  ['the city of Taipei', 'Taiwan', 25.033, 121.565, '🏙️'],
  ['the city of Kyoto', 'Japan', 35.012, 135.768, '⛩️'],
  ['the city of Osaka', 'Japan', 34.694, 135.502, '🏯'],
  ['Hiroshima', 'Japan', 34.385, 132.455, '🕊️'],
  ['the city of Sapporo', 'Hokkaido, Japan', 43.062, 141.354, '⛄'],
  ['the city of Ulaanbaatar', 'Mongolia', 47.886, 106.906, '🐎'],
  ['the city of Vladivostok', 'far eastern Russia', 43.115, 131.885, '🚂'],
  ['the Kamchatka Peninsula', 'far eastern Russia', 56.000, 160.000, '🌋'],
  ['the city of Tashkent', 'Uzbekistan', 41.299, 69.240, '🕌'],
  ['the city of Almaty', 'Kazakhstan', 43.222, 76.851, '🏔️'],
  ['the Caspian Sea', 'between Europe and Asia', 41.700, 50.700, '🌊'],
  ['the Aral Sea', 'Kazakhstan and Uzbekistan', 45.000, 60.000, '🏜️'],
  // --- Oceania and the far corners ---
  ['the city of Melbourne', 'Australia', -37.814, 144.963, '🎾'],
  ['the city of Perth', 'Western Australia', -31.951, 115.861, '🦘'],
  ['the city of Brisbane', 'Australia', -27.470, 153.026, '🐨'],
  ['the island of Tasmania', 'Australia', -42.000, 146.600, '😈'],
  ['the city of Darwin', 'northern Australia', -12.463, 130.845, '🐊'],
  ['the city of Wellington', 'New Zealand', -41.287, 174.776, '🥝'],
  ['Queenstown', 'New Zealand', -45.031, 168.663, '🪂'],
  ['the city of Port Moresby', 'the capital of Papua New Guinea', -9.443, 147.180, '🦜'],
  ['the island of Tahiti', 'French Polynesia', -17.651, -149.426, '🏝️'],
  ['the island of Samoa', 'the South Pacific', -13.759, -172.105, '🏝️'],
  ['Bora Bora', 'French Polynesia', -16.500, -151.741, '🏝️'],
  ['the Mariana Trench', 'the western Pacific', 11.350, 142.200, '🌊'],
  ['the island of Bermuda', 'the North Atlantic', 32.307, -64.750, '🔺'],
  ['the Azores', 'Portugal, in the mid-Atlantic', 37.741, -25.676, '🏝️'],
  ['Svalbard', 'Norway, in the Arctic', 78.223, 15.647, '🐻‍❄️'],
  ['the Faroe Islands', 'the North Atlantic', 62.008, -6.790, '🐑'],
  ['McMurdo Station', 'Antarctica', -77.846, 166.668, '🐧'],
  // --- More American cities ---
  ['the city of Austin', 'Texas, USA', 30.27, -97.74, '🎸'],
  ['the city of Kansas City', 'Missouri, USA', 39.10, -94.58, '🍖'],
  ['the city of Pittsburgh', 'Pennsylvania, USA', 40.44, -80.00, '🌉'],
  ['the city of Cleveland', 'Ohio, USA', 41.50, -81.69, '🎸'],
  ['the city of Charlotte', 'North Carolina, USA', 35.23, -80.84, '🏁'],
  ['the city of Sacramento', 'California, USA', 38.58, -121.49, '🏛️'],
  ['the city of Albuquerque', 'New Mexico, USA', 35.08, -106.65, '🎈'],
  ['the city of Oklahoma City', 'Oklahoma, USA', 35.47, -97.52, '🤠'],
  ['the city of Omaha', 'Nebraska, USA', 41.26, -95.93, '🌽'],
  ['the city of Milwaukee', 'Wisconsin, USA', 43.04, -87.91, '🧀'],
  ['the city of Boise', 'Idaho, USA', 43.62, -116.20, '🥔'],
  ['the city of Charleston', 'South Carolina, USA', 32.78, -79.93, '🌴'],
  ['the city of Buffalo', 'New York, USA', 42.89, -78.88, '🦬'],
  ['the city of Cincinnati', 'Ohio, USA', 39.10, -84.51, '⚾'],
  ['the city of Tampa', 'Florida, USA', 27.95, -82.46, '🏴‍☠️'],
  ['the city of Santa Fe', 'New Mexico, USA', 35.69, -105.94, '🌶️'],
  ['the city of Savannah', 'Georgia, USA', 32.08, -81.09, '🌳'],
  ['the city of Juneau', 'Alaska, USA', 58.30, -134.42, '🦅'],
  ['the city of Seattle', 'Washington, USA', 47.61, -122.33, '☕'],
  ['the city of Los Angeles', 'California, USA', 34.05, -118.24, '🎬'],
  ['the city of Washington, D.C.', 'USA', 38.90, -77.04, '🏛️'],
  ['the city of St. Louis', 'Missouri, USA', 38.63, -90.20, '⚾'],
  ['the city of San Antonio', 'Texas, USA', 29.42, -98.49, '🤠'],
  ['the city of Memphis', 'Tennessee, USA', 35.15, -90.05, '🎷'],
  ['the city of Louisville', 'Kentucky, USA', 38.25, -85.76, '🐎'],
  ['the city of Indianapolis', 'Indiana, USA', 39.77, -86.16, '🏁'],
  ['the city of Columbus', 'Ohio, USA', 39.96, -83.00, '🏈'],
  ['the city of Raleigh', 'North Carolina, USA', 35.78, -78.64, '🌳'],
  // --- National parks and wild places ---
  ['Zion National Park', 'Utah, USA', 37.30, -113.03, '🏜️'],
  ['Grand Teton National Park', 'Wyoming, USA', 43.79, -110.68, '🏔️'],
  ['Rocky Mountain National Park', 'Colorado, USA', 40.34, -105.68, '🏔️'],
  ['Olympic National Park', 'Washington, USA', 47.80, -123.60, '🌲'],
  ['Big Bend National Park', 'Texas, USA', 29.25, -103.25, '🌵'],
  ['Joshua Tree National Park', 'California, USA', 33.87, -115.90, '🌵'],
  ['Sequoia National Park', 'California, USA', 36.49, -118.57, '🌲'],
  ['Bryce Canyon', 'Utah, USA', 37.59, -112.19, '🏜️'],
  ['Shenandoah National Park', 'Virginia, USA', 38.53, -78.35, '🍂'],
  ['Hawaii Volcanoes National Park', 'the Big Island, Hawaii', 19.42, -155.29, '🌋'],
  ['Redwood National Park', 'northern California, USA', 41.21, -124.00, '🌲'],
  ['Mount Rainier', 'Washington, USA', 46.85, -121.76, '🏔️'],
  ['White Sands National Park', 'New Mexico, USA', 32.78, -106.17, '🏜️'],
  ['Jasper National Park', 'Alberta, Canada', 52.87, -118.08, '🏔️'],
  ['Kruger National Park', 'South Africa', -24.00, 31.50, '🦏'],
  ['Torres del Paine National Park', 'Patagonia, Chile', -51.00, -73.00, '🏔️'],
  ['Plitvice Lakes National Park', 'Croatia', 44.88, 15.62, '💦'],
  ['Milford Sound', 'New Zealand', -44.67, 167.93, '⛰️'],
  ['Kakadu National Park', 'northern Australia', -12.67, 132.83, '🐊'],
  ['Komodo National Park', 'Indonesia', -8.55, 119.49, '🦎'],
  ['the Ngorongoro Crater', 'Tanzania', -3.17, 35.58, '🦓'],
  ['Mount Etna', 'Sicily, Italy', 37.75, 14.99, '🌋'],
  ['the Dolomites', 'northern Italy', 46.41, 11.84, '🏔️'],
  ['the Black Forest', 'Germany', 48.00, 8.20, '🌲'],
  ['Ben Nevis', 'the Scottish Highlands', 56.797, -5.004, '🏔️'],
  ['the Lake District', 'England', 54.46, -3.09, '🏞️'],
  // --- Rivers, lakes and seas ---
  ['the Nile River\'s mouth', 'northern Egypt', 31.50, 31.00, '🐊'],
  ['the Danube River\'s mouth', 'Romania', 45.20, 29.70, '🌊'],
  ['the Yangtze River\'s mouth', 'near Shanghai, China', 31.40, 121.80, '🌊'],
  ['the Ganges River\'s mouth', 'Bangladesh', 22.00, 90.00, '🌊'],
  ['the Congo River\'s mouth', 'the west coast of Africa', -6.05, 12.40, '🌊'],
  ['the Rhine River\'s mouth', 'the Netherlands', 51.98, 4.10, '🌊'],
  ['the Mekong River\'s mouth', 'southern Vietnam', 9.80, 106.50, '🌊'],
  ['the Volga River\'s mouth', 'southern Russia', 46.00, 48.50, '🌊'],
  ['the St. Lawrence River\'s mouth', 'Quebec, Canada', 49.30, -67.00, '🌊'],
  ['the Columbia River\'s mouth', 'Oregon and Washington, USA', 46.25, -124.05, '🌊'],
  ['the Rio Grande\'s mouth', 'Texas and Mexico', 25.96, -97.15, '🌊'],
  ['the Hudson River\'s mouth', 'New York, USA', 40.70, -74.02, '🌊'],
  ['the Zambezi River\'s mouth', 'Mozambique', -18.80, 36.30, '🌊'],
  ['the Indus River\'s mouth', 'Pakistan', 24.00, 67.50, '🌊'],
  ['the Niger River\'s mouth', 'Nigeria', 4.40, 6.10, '🌊'],
  ['the Orinoco River\'s mouth', 'Venezuela', 8.60, -61.00, '🌊'],
  ['the Murray River\'s mouth', 'South Australia', -35.55, 138.88, '🌊'],
  ['Lake Superior', 'USA and Canada', 47.70, -87.50, '🌊'],
  ['Lake Michigan', 'USA', 44.00, -87.00, '🌊'],
  ['the Great Salt Lake', 'Utah, USA', 41.10, -112.50, '🧂'],
  ['Lake Okeechobee', 'Florida, USA', 26.95, -80.80, '🐊'],
  ['Lake Champlain', 'Vermont and New York, USA', 44.50, -73.30, '🛶'],
  ['Chesapeake Bay', 'Maryland and Virginia, USA', 38.00, -76.20, '🦀'],
  ['the Bay of Fundy', 'eastern Canada', 45.00, -65.80, '🌊'],
  ['Lake Louise', 'Alberta, Canada', 51.42, -116.18, '🏞️'],
  ['Great Bear Lake', 'northern Canada', 66.00, -121.00, '🐻'],
  ['Lake Nicaragua', 'Nicaragua', 11.50, -85.50, '🌋'],
  ['Lake Geneva', 'Switzerland and France', 46.45, 6.55, '⛵'],
  ['Lake Como', 'northern Italy', 46.00, 9.26, '⛵'],
  ['the Bosphorus', 'Istanbul, Türkiye', 41.10, 29.05, '🚢'],
  ['the English Channel', 'between England and France', 50.20, -1.00, '🌊'],
  ['Lake Tanganyika', 'East Africa', -6.50, 29.60, '🐟'],
  ['Lake Malawi', 'southeast Africa', -12.00, 34.50, '🐟'],
  ['the Red Sea', 'between Africa and Arabia', 20.00, 38.50, '🐠'],
  ['the Persian Gulf', 'the Middle East', 26.50, 52.00, '🌊'],
  ['the Sea of Galilee', 'Israel', 32.82, 35.59, '🛶'],
];

// Places asked only in a region game: [what, where, latitude, longitude, picture, bullseye radius in km, region].
// The spot is the middle of the state or country; a pin within the radius is a bullseye.
export const REGION_PLACES = [
  ['the state of Alabama', 'the United States', 32.8, -86.8, '🇺🇸', 150, 'usa'],
  ['the state of Arizona', 'the United States', 34.3, -111.7, '🇺🇸', 150, 'usa'],
  ['the state of Arkansas', 'the United States', 34.9, -92.4, '🇺🇸', 150, 'usa'],
  ['the state of California', 'the United States', 37.2, -119.4, '🇺🇸', 350, 'usa'],
  ['the state of Colorado', 'the United States', 39.0, -105.5, '🇺🇸', 150, 'usa'],
  ['the state of Connecticut', 'the United States', 41.6, -72.7, '🇺🇸', 60, 'usa'],
  ['the state of Delaware', 'the United States', 39.0, -75.5, '🇺🇸', 50, 'usa'],
  ['the state of Florida', 'the United States', 28.6, -82.4, '🇺🇸', 250, 'usa'],
  ['the state of Georgia', 'the United States', 32.7, -83.4, '🇺🇸', 150, 'usa'],
  ['the state of Idaho', 'the United States', 44.4, -114.6, '🇺🇸', 250, 'usa'],
  ['the state of Illinois', 'the United States', 40.0, -89.2, '🇺🇸', 150, 'usa'],
  ['the state of Indiana', 'the United States', 39.9, -86.3, '🇺🇸', 150, 'usa'],
  ['the state of Iowa', 'the United States', 42.1, -93.5, '🇺🇸', 150, 'usa'],
  ['the state of Kansas', 'the United States', 38.5, -98.4, '🇺🇸', 150, 'usa'],
  ['the state of Kentucky', 'the United States', 37.5, -85.3, '🇺🇸', 150, 'usa'],
  ['the state of Louisiana', 'the United States', 31.1, -92.0, '🇺🇸', 150, 'usa'],
  ['the state of Maine', 'the United States', 45.4, -69.2, '🇺🇸', 150, 'usa'],
  ['the state of Maryland', 'the United States', 39.0, -76.8, '🇺🇸', 80, 'usa'],
  ['the state of Massachusetts', 'the United States', 42.3, -71.8, '🇺🇸', 80, 'usa'],
  ['the state of Michigan', 'the United States', 44.3, -85.4, '🇺🇸', 250, 'usa'],
  ['the state of Minnesota', 'the United States', 46.3, -94.3, '🇺🇸', 150, 'usa'],
  ['the state of Mississippi', 'the United States', 32.7, -89.7, '🇺🇸', 150, 'usa'],
  ['the state of Missouri', 'the United States', 38.4, -92.5, '🇺🇸', 150, 'usa'],
  ['the state of Montana', 'the United States', 47.0, -109.6, '🇺🇸', 300, 'usa'],
  ['the state of Nebraska', 'the United States', 41.5, -99.8, '🇺🇸', 150, 'usa'],
  ['the state of Nevada', 'the United States', 39.3, -116.6, '🇺🇸', 250, 'usa'],
  ['the state of New Hampshire', 'the United States', 43.7, -71.6, '🇺🇸', 80, 'usa'],
  ['the state of New Jersey', 'the United States', 40.2, -74.7, '🇺🇸', 70, 'usa'],
  ['the state of New Mexico', 'the United States', 34.4, -106.1, '🇺🇸', 150, 'usa'],
  ['New York State', 'the United States', 42.9, -75.5, '🇺🇸', 150, 'usa'],
  ['the state of North Carolina', 'the United States', 35.6, -79.4, '🇺🇸', 150, 'usa'],
  ['the state of North Dakota', 'the United States', 47.5, -100.5, '🇺🇸', 150, 'usa'],
  ['the state of Ohio', 'the United States', 40.3, -82.8, '🇺🇸', 150, 'usa'],
  ['the state of Oklahoma', 'the United States', 35.6, -97.5, '🇺🇸', 150, 'usa'],
  ['the state of Oregon', 'the United States', 43.9, -120.6, '🇺🇸', 150, 'usa'],
  ['the state of Pennsylvania', 'the United States', 40.9, -77.8, '🇺🇸', 150, 'usa'],
  ['the state of Rhode Island', 'the United States', 41.7, -71.5, '🇺🇸', 40, 'usa'],
  ['the state of South Carolina', 'the United States', 33.9, -80.9, '🇺🇸', 150, 'usa'],
  ['the state of South Dakota', 'the United States', 44.4, -100.2, '🇺🇸', 150, 'usa'],
  ['the state of Tennessee', 'the United States', 35.9, -86.4, '🇺🇸', 150, 'usa'],
  ['the state of Texas', 'the United States', 31.5, -99.3, '🇺🇸', 400, 'usa'],
  ['the state of Utah', 'the United States', 39.3, -111.7, '🇺🇸', 150, 'usa'],
  ['the state of Vermont', 'the United States', 44.0, -72.7, '🇺🇸', 70, 'usa'],
  ['the state of Virginia', 'the United States', 37.5, -78.8, '🇺🇸', 150, 'usa'],
  ['Washington State', 'the United States', 47.4, -120.5, '🇺🇸', 150, 'usa'],
  ['the state of West Virginia', 'the United States', 38.6, -80.6, '🇺🇸', 150, 'usa'],
  ['the state of Wisconsin', 'the United States', 44.6, -89.9, '🇺🇸', 150, 'usa'],
  ['the state of Wyoming', 'the United States', 43.0, -107.5, '🇺🇸', 150, 'usa'],
  ['the country of Portugal', 'Europe', 39.6, -8.0, '🇪🇺', 120, 'europe'],
  ['the country of Spain', 'Europe', 40.2, -3.6, '🇪🇺', 300, 'europe'],
  ['the country of France', 'Europe', 46.6, 2.5, '🇪🇺', 300, 'europe'],
  ['the country of Ireland', 'Europe', 53.2, -8.1, '🇪🇺', 120, 'europe'],
  ['the country of Iceland', 'Europe', 64.9, -18.6, '🇪🇺', 150, 'europe'],
  ['the country of Norway', 'Europe', 61.4, 8.8, '🇪🇺', 300, 'europe'],
  ['the country of Sweden', 'Europe', 62.0, 15.5, '🇪🇺', 300, 'europe'],
  ['the country of Finland', 'Europe', 64.5, 26.0, '🇪🇺', 300, 'europe'],
  ['the country of Denmark', 'Europe', 56.0, 9.6, '🇪🇺', 100, 'europe'],
  ['the country of the Netherlands', 'Europe', 52.2, 5.5, '🇪🇺', 80, 'europe'],
  ['the country of Belgium', 'Europe', 50.6, 4.6, '🇪🇺', 80, 'europe'],
  ['the country of Germany', 'Europe', 51.1, 10.4, '🇪🇺', 250, 'europe'],
  ['the country of Switzerland', 'Europe', 46.8, 8.2, '🇪🇺', 100, 'europe'],
  ['the country of Austria', 'Europe', 47.6, 14.1, '🇪🇺', 150, 'europe'],
  ['the country of Italy', 'Europe', 42.8, 12.5, '🇪🇺', 300, 'europe'],
  ['the country of Poland', 'Europe', 52.1, 19.4, '🇪🇺', 250, 'europe'],
  ['the country of Czechia', 'Europe', 49.8, 15.5, '🇪🇺', 120, 'europe'],
  ['the country of Hungary', 'Europe', 47.2, 19.4, '🇪🇺', 120, 'europe'],
  ['the country of Romania', 'Europe', 45.9, 25.0, '🇪🇺', 200, 'europe'],
  ['the country of Bulgaria', 'Europe', 42.7, 25.5, '🇪🇺', 150, 'europe'],
  ['the country of Greece', 'Europe', 39.1, 22.9, '🇪🇺', 200, 'europe'],
  ['the country of Croatia', 'Europe', 45.1, 15.2, '🇪🇺', 120, 'europe'],
  ['the country of Serbia', 'Europe', 44.0, 20.9, '🇪🇺', 120, 'europe'],
  ['the country of Ukraine', 'Europe', 49.0, 31.4, '🇪🇺', 350, 'europe'],
  ['the country of Estonia', 'Europe', 58.7, 25.5, '🇪🇺', 100, 'europe'],
  ['the country of Latvia', 'Europe', 56.9, 24.9, '🇪🇺', 100, 'europe'],
  ['the country of Lithuania', 'Europe', 55.3, 23.9, '🇪🇺', 100, 'europe'],
  ['the country of Slovakia', 'Europe', 48.7, 19.5, '🇪🇺', 100, 'europe'],
  ['the country of Albania', 'Europe', 41.1, 20.1, '🇪🇺', 80, 'europe'],
  ['the country of Türkiye', 'Europe', 39.0, 35.2, '🇪🇺', 400, 'europe'],
];
const ALL = [...PLACES, ...REGION_PLACES];
// Where a game is played. box: longitudes and latitudes of the map shown; k: how much to narrow the map so shapes look
// right at that latitude; far: the distance (km) at which a pin scores nothing; bull: the bullseye distance (km).
export const REGIONS = {
  world: { name: 'the world', lon: [-180, 180], lat: [-90, 90], k: 1, far: 5000, bull: 100 },
  usa: { name: 'the United States', lon: [-127, -65], lat: [23, 51], k: 0.79, far: 1600, bull: 60 },
  europe: { name: 'Europe', lon: [-26, 46], lat: [33, 72], k: 0.62, far: 1300, bull: 50 },
};
// What kind of place each one is, so a game can ask for only one kind.
export const KINDS = { mix: 'a bit of everything', landmarks: 'Famous landmarks', cities: 'Cities', parks: 'National parks and nature', water: 'Rivers, lakes and seas', islands: 'Islands' };
export function kindOf(p) {
  const n = p[0];
  if (p[6]) return 'area';
  if (/^the city of |^(Havana|Quebec City|Mexico City|Cancún|Nassau|Hong Kong|Ho Chi Minh City|Hiroshima|Queenstown|Monaco|Vatican City|Timbuktu|Cabo San Lucas|Virginia Beach)$/.test(n)) return 'cities';
  if (/National Park|Old Faithful/.test(n)) return 'parks';
  if (/River|Rio Grande|Lake(?! District)|Loch |Falls|\bSea\b|\bBay\b|Canal\b|Reef|Trench|Delta|Bosphorus|Channel|Gulf|Sound/.test(n) && !/Ha Long/.test(n)) return 'water';
  if (/[Ii]sland|Maldives|Seychelles|Azores|Svalbard|Bora Bora|Key West|Ha Long/.test(n)) return 'islands';
  if (/National Park|Mount(?! Rushmore)|Mont Blanc|Canyon|Valley|Desert|Denali|Matterhorn|Uluru|Serengeti|Everglades|Badlands|Devils Tower|Cavern|Cave|Table Mountain|Cliffs|Causeway|Cape (Horn|of|Cod)|Kamchatka|Cappadocia|Smoky|Pole|Banff|Machu|Crater|Dolomites|Forest|Ben Nevis|Lake District|Outer Banks/.test(n)) return 'parks';
  return 'landmarks';
}
// The box around a region also holds some of its neighbors: "Where in the United States is Havana?" was asked until 22 Dec.
const ELSEWHERE = { usa: /Canada|Cuba|Bahamas/, europe: /Morocco|Tunisia|Iraq/ };
const inRegion = (p, r) => !(r === REGIONS.usa ? ELSEWHERE.usa : r === REGIONS.europe ? ELSEWHERE.europe : /^$/).test(p[1] || '-') && p[3] >= r.lon[0] && p[3] <= r.lon[1] && p[2] >= r.lat[0] && p[2] <= r.lat[1];

// The last place of the game is worth this many times as much.
export const FINAL = 2;
export const TIMES = { place: 35000, after: 7000 };
const ROUNDS = 8, MILES = 0.621371;
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
// Distance over the globe between two points, in kilometres.
export function km(lat1, lon1, lat2, lon2) {
  const r = Math.PI / 180, a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
}
// 1,000 for a bullseye (within about 60 miles), falling to nothing at 5,000 km (about 3,100 miles) away.
export const pointsFor = (d, far = 5000, bull = 100) => (d <= bull ? 1000 : Math.round((1000 * Math.max(0, 1 - (d - bull) / (far - bull)) ** 1.6) / 10) * 10);
const miles = d => Math.round((d * MILES) / (d * MILES >= 100 ? 10 : 1)) * (d * MILES >= 100 ? 10 : 1);

// With Settings → U.S. questions "Left out", the world map keeps only U.S. places known around the world (a third of
// the world list is in the U.S.; 5 Dec, review #12). The U.S. map is left alone: choosing it asks for U.S. places.
export const US_WORLD_FAMOUS = new Set(['the Statue of Liberty', 'the Golden Gate Bridge', 'the Grand Canyon', 'Niagara Falls', 'the Hollywood Sign', 'the White House', 'Walt Disney World', 'the Las Vegas Strip',
  'the city of Chicago', 'the city of Miami', 'the city of Los Angeles', 'the city of Washington, D.C.', 'the city of Honolulu', 'the city of New Orleans', 'Kennedy Space Center', 'Yosemite National Park']);
const usLocal = p => /USA$/.test(p[1] || '') && !US_WORLD_FAMOUS.has(p[0]);
// Settings → Kids (review pick #28, 19 Dec): only places a ten-year-old has heard of, and a kinder map: the bullseye
// is twice as wide and points last farther out (KID_MAP).
export const KID_PLACES = new Set(['the Eiffel Tower', 'the Statue of Liberty', 'the Great Pyramid of Giza', 'the Taj Mahal', 'the Sydney Opera House', 'Big Ben',
  'the Colosseum', 'Machu Picchu', 'the Golden Gate Bridge', 'Mount Everest', 'the Grand Canyon', 'Niagara Falls', 'the Christ the Redeemer statue', 'Mount Fuji',
  'the Leaning Tower of Pisa', 'Stonehenge', 'Mount Kilimanjaro', 'the Great Barrier Reef', 'Mount Rushmore', 'the Hollywood Sign', 'the Space Needle',
  'the Gateway Arch', 'the White House', 'Walt Disney World', 'the Alamo', 'the Galápagos Islands', 'Easter Island', 'the Brandenburg Gate', 'the canals of Venice',
  'the Kremlin', 'Loch Ness', 'the Burj Khalifa', 'the Great Wall of China near Beijing', 'the South Pole', 'the North Pole', 'the city of Chicago',
  'the city of Miami', 'the Las Vegas Strip', 'the city of Honolulu', 'Kennedy Space Center', 'the Everglades', 'Yosemite National Park', 'the Hoover Dam',
  'the Liberty Bell', 'Mexico City', 'the city of Rio de Janeiro', 'Neuschwanstein Castle', 'the Palace of Versailles', 'Vatican City', 'Pompeii',
  'Rovaniemi, the Santa Claus village', 'the middle of the Sahara Desert', 'Hong Kong', 'the city of Los Angeles', 'the city of Washington, D.C.',
  'the city of Seattle', 'the city of Madrid', 'the city of Dublin', 'the White Cliffs of Dover', 'Uluru', 'the city of Amsterdam']);
export const KID_MAP = { bull: 2, far: 1.4 };
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const where = REGIONS[opts.where] ? opts.where : 'world', R = REGIONS[where];
  const skipUS = i => !!opts.noUS && where === 'world' && usLocal(ALL[i]);
  const what = KINDS[opts.what] && opts.what !== 'mix' ? opts.what : 'mix';
  const inMap0 = i => !ALL[i][6] && !skipUS(i) && (where === 'world' || inRegion(ALL[i], R));
  // Kids: famous places only, when the map has enough of them for a game (the U.S. and Europe maps may not).
  const kids = !!opts.kidsOn && ALL.filter((p, i) => inMap0(i) && KID_PLACES.has(p[0])).length >= (opts.short ? 5 : ROUNDS);
  const inMap = i => inMap0(i) && (!kids || KID_PLACES.has(ALL[i][0]));
  // One kind of place only, when the map has enough of them for a game; otherwise everything.
  const enough = what !== 'mix' && ALL.filter((p, i) => inMap(i) && kindOf(p) === what).length >= (opts.short ? 5 : ROUNDS);
  const fits = i => inMap(i) && (!enough || kindOf(ALL[i]) === what);
  const used = new Set((prev?.where === where && !!prev?.kids === kids && (prev?.what || 'mix') === (enough ? what : 'mix') && prev?.usedPlaces) || []);
  let pool = ALL.map((_, i) => i).filter(i => fits(i) && !used.has(i));
  const n = opts.short ? 5 : ROUNDS;
  if (pool.length < n) { used.clear(); pool = ALL.map((_, i) => i).filter(fits); }
  // States and countries on their own made dull questions ("where is Ohio?"), so every stop is a real place:
  // a city, a landmark, a park, a river.
  const order = shuffle(pool.filter(i => !ALL[i][6]), rnd).slice(0, n);
  const st = {
    game: 'pindrop', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    where, what: enough ? what : 'mix', kids, order, i: 0, pins: {}, result: null, settled: false, settleAt: 0,
    usedPlaces: [...used, ...order],
    phase: 'place', deadline: Date.now() + TIMES.place,
  };
  twInit(st, opts, rnd, n, 250, { bar: 'drop a pin worth 800 or more', jam: { name: 'Lights out', icon: '🌑', verb: 'turned the lights out on', look: 'dark', what: 'Their map goes dark for a few seconds.' } }); twRound(st, 1, Date.now());
  return st;
}
const place = s => ALL[s.order[s.i]];
const region = s => REGIONS[s.where] || REGIONS.world;

// The reveal on the TV: pins land one at a time, farthest first; then the real spot; then the distances.
export const revealMs = n => 1200 + n * 420 + 1800;
function reveal(s, now) {
  const [, , lat, lon, , bull] = place(s), before = { ...s.scores }, R = region(s);
  const rows = s.players.map(p => { const pin = s.pins[p.pid]; const d = pin ? km(lat, lon, pin[1], pin[0]) : null; return { pid: p.pid, d, pts: d === null ? 0 : pointsFor(d, R.far * (s.kids ? KID_MAP.far : 1), (bull || R.bull) * (s.kids ? KID_MAP.bull : 1)) }; });
  if (s.i === s.order.length - 1) rows.forEach(r => (r.pts *= FINAL));   // last place: double
  rows.forEach(r => (s.scores[r.pid] += r.pts));
  const extra = twSettle(s, Object.fromEntries(rows.map(r => [r.pid, { right: r.pts >= 800 * (s.i === s.order.length - 1 ? FINAL : 1), pts: r.pts }])));   // 800 or more counts as "right" for the twists
  rows.forEach(r => (r.pts += extra[r.pid]));
  s.result = { rows, before };
  (s.reel ||= []).push({ p: s.order[s.i], pins: rows.filter(r => r.d !== null).map(r => ({ pid: r.pid, at: s.pins[r.pid], d: r.d })), after: { ...s.scores } });   // for the highlight reel
  s.settled = false; s.settleAt = now + revealMs(rows.filter(r => r.d !== null).length);
  s.phase = 'reveal'; s.round++; s.deadline = s.settleAt + TIMES.after;
}
function next(s, now) {
  if (s.i + 1 >= s.order.length) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  s.i++; s.pins = {}; s.result = null; s.settled = false; s.phase = 'place'; s.round++; s.deadline = now + TIMES.place;
  twRound(s, s.i + 1, now); if (s.tw && s.i === s.order.length - 1) s.tw.bar = `drop a pin worth ${(800 * FINAL).toLocaleString()} or more`;   // the last place pays double
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'place' && twAct(s, pid, a, !!s.pins[pid], now)) return s;
  if (s.phase === 'place' && a.type === 'pin' && !s.pins[pid] && !twFrozen(s, pid, now)) {
    const lon = Number(a.lon), lat = Number(a.lat);
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) return s;
    twDone(s, pid); s.pins[pid] = [Math.max(-180, Math.min(180, lon)), Math.max(-90, Math.min(90, lat))];
    if (s.players.every(p => s.pins[p.pid])) reveal(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'place') reveal(s, now);
  else if (s.phase === 'reveal') next(s, now);
  return s;
}
export function tick(s, now = Date.now()) {
  if (s.phase === 'reveal' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }   // the reveal has played: scores and phones catch up
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const say = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every round

// Music by step (gap review, check 2): the tense part for the double-points final place; the reveal keeps it low.
export const tense = s => s.phase === 'place' && s.i === s.order.length - 1;

export function narration(s) {
  const p = place(s);
  if (s.phase === 'place') return `${s.i === 0 ? 'Welcome to Map Dart! Drop your pin on the map. Closest wins.' : twSayAsk(s) || say(['Next stop.', 'On we go.', 'Where to now?', 'Pack your bags.'], s.i)} ${s.where === 'world' ? 'Where in the world is' : 'Where is'} ${p[0]}?`;
  if (s.phase === 'reveal') {
    const ds = s.result.rows.map(r => r.d).filter(d => d !== null), best = ds.length ? Math.min(...ds) : null;
    return `${p[6] ? say(['There it is.', 'Right there.', 'That is the one.'], s.i) : `It is in ${p[1]}.`}${best === null ? ' Nobody dropped a pin!' : best < region(s).far * 0.03 ? say([' Somebody nearly hit it!', ' Right on top of it!'], s.i) : best < region(s).far * 0.24 ? say([' Close!', ' Not far off.'], s.i) : best > region(s).far ? (s.where === 'world' ? say([' Not even the right continent.', ' Wrong side of the world!'], s.i) : say([' Not even close!', ' That is a long way off.'], s.i)) : ''}`;
  }
  if (s.phase === 'over') return 'That\'s the whole world tour. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'place') return { sound: 'join', wait: 700, title: s.i === 0 ? 'Map Dart' : `Place ${s.i + 1}`, sub: s.i === 0 ? (s.where === 'usa' ? 'Where in the USA?' : s.where === 'europe' ? 'Where in Europe?' : 'Where in the world?') : `of ${s.order.length}` };
  if (s.phase === 'reveal') return s.settled ? null : { sound: 'drumroll', wait: Math.max(0, s.settleAt - Date.now() - 400) };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s), undefined, n => `${n} knows the world`), tone: 'dawn', fx: 'confetti' };
  return null;
}

// A bot that knows the place pins close to it. One that doesn't pins another real place nearby, so a miss lands on land.
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'place' || v.pinned || !v._t) return null;
  const tw = twBot(v.tw, rnd); if (tw) return tw;
  if (v.tw?.frozenMs > 0) return null;
  const zone = v.where0 && v.where0 !== 'world' ? 0.3 : 1, [lon, lat] = v._t;
  const at = own(v, 'pin|' + v.what, () => {
    if (!knows(v, v.what, 0.5, rnd)) {
      const far = p => Math.hypot((p[3] - lon) * Math.cos(lat * Math.PI / 180), p[2] - lat);
      const near = PLACES.filter(p => far(p) > 5 * zone && far(p) < 28 * zone);
      if (near.length) { const p = any(near, rnd); return [p[3], p[2], 1.5]; }
    }
    return [lon, lat, 1 + rnd() * 9];
  });
  const spread = at[2] * zone * rnd(), ang = rnd() * Math.PI * 2;
  return { type: 'pin', lon: at[0] + Math.cos(ang) * spread * 1.3, lat: Math.max(-85, Math.min(85, at[1] + Math.sin(ang) * spread)) };
}

export function tvView(s, now = Date.now()) {
  const p = place(s);
  const v = { phase: s.phase, where0: s.where, n: s.i + 1, of: s.order.length, what: p[0], icon: p[4], left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'place') { v.players = s.players.map(x => ({ name: x.name, done: !!s.pins[x.pid] })); v.tw = twTv(s, now); }
  if (s.phase === 'reveal') {
    v.where = p[6] ? p[0].replace(/^the (state|country) of /, '') : p[1]; v.area = !!p[6]; v.target = [p[3], p[2]]; v.settled = !!s.settled;
    v.pins = s.result.rows.filter(r => r.d !== null).sort((a, b) => b.d - a.d).map(r => ({ name: nameOf(s, r.pid), at: s.pins[r.pid], mi: miles(r.d), pts: r.pts }));
    v.missed = s.result.rows.filter(r => r.d === null).map(r => nameOf(s, r.pid)); v.tw = twTv(s, now);
    if (!s.settled) v.scores = s.players.map(x => ({ pid: x.pid, name: x.name, score: s.result.before[x.pid] })).sort((a, b) => b.score - a.score);
  }
  return v;
}
export function phoneView(s, pid, now = Date.now()) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const p = place(s), v = { phase: s.phase, where0: s.where, n: s.i + 1, of: s.order.length, what: p[0], icon: p[4], score: s.scores[pid] };
  if (s.phase === 'place' || (s.phase === 'reveal' && s.settled)) v.tw = twPhone(s, pid, now, !!s.pins[pid] || s.phase === 'reveal');
  if (s.phase === 'place') { v.pinned = !!s.pins[pid]; if (String(pid).startsWith('bot-')) v._t = [p[3], p[2]]; }
  if (s.phase === 'reveal') { v.settled = !!s.settled; if (s.settled) { const r = s.result.rows.find(x => x.pid === pid); v.where = p[6] ? 'the middle of the map pin' : p[1]; v.area = !!p[6]; v.mi = r && r.d !== null ? miles(r.d) : null; v.pts = r ? r.pts : 0;
    const ds = s.result.rows.filter(x => x.d !== null).map(x => x.d); if (r && r.d !== null) { v.rank = ds.filter(d => d < r.d).length + 1; v.of2 = ds.length; v.best = v.rank === 1; } } }
  if (s.phase === 'over') { const r = ranking(s); v.rank = r.filter(x => x.score > s.scores[pid]).length + 1; v.winner = r[0].name; v.tied = v.rank === 1 && topNames(r).length > 1; v.winLine = winnerLine(r); }
  return v;
}

// ---------- the map ----------
// The map data is large, so it is fetched the first time a map is drawn; whoever asked gets redrawn when it lands.
let MAP = null, waiting = [];
// Load-ahead: the TV fetches the map while the room is still in the lobby.
export const warm = () => { needMap(); };
function needMap(redraw) { if (MAP) return true; if (redraw) waiting.push(redraw); if (waiting.loading) return false; waiting.loading = true; Promise.all([import('./worldmap.js'), import('./maplabels.js').catch(() => null)]).then(([m, lb]) => { MAP = m; LBL = lb?.LABELS || null; const w = waiting; waiting = []; w.forEach(f => { try { f(); } catch {} }); }).catch(() => { waiting.loading = false; }); return false; }
// K narrows the map sideways so shapes look right at a region's latitude (1 for the whole world). It is set from the
// view at the top of each draw, and every x on the map goes through X().
const norm = t => String(t || '').toLowerCase().replace(/[^a-z]/g, '');
let K = 1, LBL = null;
// Place names on the phone's map are off unless the player turns them on (2 Dec, Tom: "an option, off by default").
const namesOn = () => { try { return localStorage.getItem('pd-names') === '1'; } catch { return false; } };   // LBL: place names for the phone's map (js/games/maplabels.js)
const X = lon => ((lon + 180) / 360) * 1000 * K, Y = lat => ((90 - lat) / 180) * 500;
const LON = x => (x / K / 1000) * 360 - 180, LAT = y => 90 - (y / 500) * 180;
const useRegion = w => { K = (REGIONS[w] || REGIONS.world).k; return w; };
// The box a game opens on: the whole map, or the region.
function homeBox(w) { const R = REGIONS[w]; if (!R || w === 'world') return [0, 0, 1000 * K, 500]; return [X(R.lon[0]), Y(R.lat[1]), X(R.lon[1]) - X(R.lon[0]), Y(R.lat[0]) - Y(R.lat[1])]; }
// box = [x, y, w, h] in map units; `inside` is extra SVG drawn on top (pins, the target).
// The map's shapes are put into the page once and every map on screen points at them. (Writing a megabyte of
// path data into the page again on every redraw is what made the game stutter.)
function mapDefs() { if (typeof document === 'undefined' || document.getElementById('pdworld')) return; document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="pdworld"><path class="pdland" d="${MAP.LAND}"/><path class="pdriver" d="${MAP.RIVERS || ''}"/><path class="pdstate" d="${MAP.STATES || ''}"/><path class="pdlake" d="${MAP.LAKES || ''}"/><path class="pdborder" d="${MAP.BORDERS}"/></g></defs></svg>`); }
// wrap: also draw the world once to the left and once to the right, so a reveal can look across the date line.
const mapSvg = (box, inside = '', cls = '', wrap = false) => (mapDefs(), `<svg class="pdmap ${cls}" data-keep="map" viewBox="${box.map(n => +n.toFixed(2)).join(' ')}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="${wrap ? -1010 : -10}" y="-10" width="${wrap ? 3020 : 1020}" height="520" class="pdsea"/>${real() ? `<path class="pdgrid" transform="scale(${K} 1)" d="${GRID}"/>` : ''}<g transform="scale(${K} 1)">${wrap ? '<use href="#pdworld" x="-1000"/><use href="#pdworld" x="1000"/>' : ''}<use href="#pdworld"/></g>${inside}</svg>`);
// Lines of latitude and longitude every 15 degrees, under the land.
const GRID = Array.from({ length: 73 }, (_, i) => `M${((i - 24) * 1000 / 24).toFixed(1)} 0V500`).join('') + Array.from({ length: 11 }, (_, i) => `M-1000 ${((i + 1) * 500 / 12).toFixed(1)}H2000`).join('');
// The reveal: the map on a layer of its own, with the pins in a see-through copy on top, so the pins dropping in
// one by one repaint only the pins and not the whole world map each frame (3 Dec smoothness check: 21 fps → see BACKLOG).
const lay = box => `<div class="pdlay" style="--ar:${(box[2] / box[3]).toFixed(3)}">`;
const mapLayers = (box, inside, cls = '', wrap = false, over = '') => `${lay(box)}${mapSvg(box, '', cls, wrap)}<svg class="pdover" viewBox="${box.map(n => +n.toFixed(2)).join(' ')}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${inside}</svg>${over}</div>`;
// A box around some points, with room to spare: never tighter than `min` wide and never past the home box.
// wrap: the points may lie past the map's left or right edge (the world drawn again there), so the box may too.
function boxAround(points, home, wrap = false, tight = 0.26) {
  const xs = points.map(p => X(p[0])), ys = points.map(p => Y(p[1])), ratio = home[2] / home[3], min = home[2] * tight;
  const w0 = Math.max(min, (Math.max(...xs) - Math.min(...xs)) * 1.5, (Math.max(...ys) - Math.min(...ys)) * 1.5 * ratio);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const left = wrap ? home[0] - home[2] : home[0], right = wrap ? home[0] + 2 * home[2] : home[0] + home[2];
  if (w0 >= home[2] * 0.86 && !wrap) return home;
  const w = Math.min(w0, home[2]), h = Math.min(home[3], w / ratio);
  return [Math.max(left, Math.min(right - w, cx - w / 2)), Math.max(home[1], Math.min(home[1] + home[3] - h, cy - h / 2)), w, h];
}
// The same longitude moved by a whole turn of the globe so it sits within 180° of `ref`: a pin near Hawaii for a
// place on Guam is drawn just east of Guam, past the map's right edge, not 300° away across the whole map (Tom, 21 Dec).
export const nearLon = (lon, ref) => lon + 360 * Math.round((ref - lon) / 360);
// The world reveal's points, moved across the date line where that is the short way, and the whole set shifted back
// by a turn if its middle ended up off the map. wrap says whether anything lies past an edge.
export function wrapPoints(target, ats) {
  let pts = [target, ...ats.map(a => [nearLon(a[0], target[0]), a[1]])];
  const lons = pts.map(p => p[0]), mid = (Math.max(...lons) + Math.min(...lons)) / 2, shift = mid > 180 ? -360 : mid < -180 ? 360 : 0;
  if (shift) pts = pts.map(p => [p[0] + shift, p[1]]);
  return { target: pts[0], ats: pts.slice(1), wrap: pts.some(p => p[0] < -180 || p[0] > 180) };
}

// ---------- renderers ----------
const COLORS = ['#ff5d73', '#ffb020', '#3ddc97', '#4cc9f0', '#b388ff', '#ff8fab', '#f9f871', '#7bdff2', '#f4a261', '#90be6d'];
// The framed map with push pins and a dart (the TV look with rendered boards, css/plates.css); elsewhere dots and a star.
const real = () => document.body.classList.contains('world') && !document.body.classList.contains('phone');
let revealKey = '', revealAt = 0, revealTimers = [];
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  useRegion(v.where0); const home = homeBox(v.where0);
  // Redrawn by the TV itself where it can be, so the score row and the characters are put back too.
  const ready = needMap(() => { if (!el.isConnected || !el.querySelector('.pdwait')) return; renderTV(v, el); document.dispatchEvent(new Event('cc-changed')); }), big = real();
  let h = '';
  if (v.phase === 'place') {
    h = `<p class="cat">Place ${v.n} of ${v.of}</p><div class="pdq"><span>${v.icon}</span><div><small>${v.where0 === 'usa' ? 'Where in the United States is' : v.where0 === 'europe' ? 'Where in Europe is' : 'Where in the world is'}</small><b>${esc(v.what)}?</b></div><em class="clock ${v.left <= 8 ? 'hurry' : ''}">${v.left}</em></div>
      ${ready ? (big ? lay(home) : '') + mapSvg(home, '', v.where0 !== 'world' ? 'region' : '') + (big ? '</div>' : '') : '<div class="pdwait">Unrolling the map…</div>'}
      <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>
      ${twTvHtml(v.tw, false)}<p class="muted center">Drop your pin on your phone, then lock it in.</p><button class="btn ghost" data-host="next">Show the answer</button>`;
  }
  if (v.phase === 'reveal') {
    import('../sfx.js').then(m => m.holdMusic(0.45, 0.6)).catch(() => {});   // the reveal keeps the music low (check 2)
    const key = 'r' + v.n, first = key !== revealKey;
    if (first) { revealKey = key; revealAt = Date.now(); revealTimers.forEach(clearTimeout); revealTimers = []; }
    const el0 = Date.now() - revealAt, n = v.pins.length, tAt = 1200 + n * 420;   // a redraw part-way through carries on from where the reveal is
    const W = v.where0 === 'world' ? wrapPoints(v.target, v.pins.map(p => p.at)) : { target: v.target, ats: v.pins.map(p => p.at), wrap: false };
    const T = W.target, box = boxAround([T, ...W.ats], home, W.wrap), u = big ? box[3] / 500 : box[2] / 1000;   // u: one screen unit at this zoom
    const line = (x, y, c) => `<line x1="${x}" y1="${y}" x2="${X(T[0])}" y2="${Y(T[1])}" class="pdline" style="animation-delay:${tAt + 300 - el0}ms" stroke="${c}" stroke-width="${2.2 * u}" stroke-dasharray="${7 * u} ${6 * u}"/>`;
    // On the framed map each push pin is an element of its own, so a pin dropping in moves without the map being painted again.
    const spot = (x, y) => `left:${((x - box[0]) / box[2] * 100).toFixed(2)}%;top:${((y - box[1]) / box[3] * 100).toFixed(2)}%`; let pushed = '';
    const pins = v.pins.map((p, k) => { const at = W.ats[k], x = X(at[0]), y = Y(at[1]), c = COLORS[k % COLORS.length], d = 1200 + k * 420 - el0;
      if (big) { pushed += `<i class="pdpush ${(y - box[1]) / box[3] < 0.17 ? 'top' : ''}" style="${spot(x, y)};animation-delay:${d}ms;--c:${c}"><img src="art/pindrop/pin-${k % COLORS.length}.webp?v=1" alt=""><b>${esc(p.name)}</b></i>`; return line(x, y, c); }
      return `<g class="pdpin" style="animation-delay:${d}ms">${line(x, y, c)}<circle cx="${x}" cy="${y}" r="${9 * u}" fill="${c}" stroke="#fff" stroke-width="${2.5 * u}"/><text x="${x}" y="${y - 14 * u}" font-size="${17 * u}" text-anchor="middle" class="pdname">${esc(p.name)}</text></g>`; }).join('');
    const tx = X(T[0]), ty = Y(T[1]);
    const target = `<g class="pdtarget" style="animation-delay:${tAt - el0}ms"><circle cx="${tx}" cy="${ty}" r="${30 * u}" class="pdring"/><circle cx="${tx}" cy="${ty}" r="${11 * u}" fill="#fff" stroke="#12203c" stroke-width="${3 * u}"/><text x="${tx}" y="${ty + 7 * u}" font-size="${17 * u}" text-anchor="middle">⭐</text></g>`;
    if (big) pushed += `<i class="pdpush pdart" style="${spot(tx, ty)};animation-delay:${tAt - el0}ms"><img src="art/pindrop/dart.webp?v=1" alt=""></i>`;
    const board = [...v.pins].reverse().slice(0, big ? 7 : 5).map((p, k) => `<div class="pdrow ${k === 0 ? 'best' : ''}" style="animation-delay:${tAt + 700 + k * 160 - el0}ms">${big ? `<i class="pdmine" style="background-image:url(art/pindrop/pin-${v.pins.indexOf(p) % COLORS.length}.webp?v=1)"></i>` : ''}<b>${esc(p.name)}</b><span>${p.mi.toLocaleString()} mi</span><em>${p.pts >= 0 ? '+' : ''}${p.pts.toLocaleString()}</em></div>`).join('');
    h = `<p class="cat">Place ${v.n} of ${v.of}</p><div class="pdq small"><span>${v.icon}</span><div><small>${v.area ? 'Here it is' : esc(v.what[0].toUpperCase() + v.what.slice(1))}</small><b class="pdwhere" style="animation-delay:${tAt - el0}ms">${esc(v.where)}</b></div></div>
      <div class="pdreveal" style="--at:${tAt + 300 - el0}ms">${ready ? mapLayers(box, pins + (big ? '' : target), 'zoomed' + (v.where0 !== 'world' ? ' region' : ''), W.wrap, big ? `<div class="pdpins ${v.pins.length > 8 ? 'many' : ''}">${pushed}</div>` : '') : '<div class="pdwait">Unrolling the map…</div>'}<div class="pdboard">${board}${v.missed.length ? `<p class="pdmiss" style="animation-delay:${tAt + 900 - el0}ms">No pin: ${v.missed.map(esc).join(', ')}</p>` : ''}</div></div>${v.settled ? twTvHtml(v.tw, true) : ''}<button class="btn" data-host="next">Next place</button>`;
    if (first) import('../sfx.js').then(m => {
      const at = (ms, fn) => revealTimers.push(setTimeout(fn, ms));
      v.pins.forEach((_, k) => at(1200 + k * 420, () => m.play('pop')));
      at(tAt, () => m.play('reveal|stamp'));   // the game's own reveal sound once recorded (check 3)
      at(tAt + 500, () => m.play(v.pins.some(p => p.pts >= 800) ? 'win' : v.pins.some(p => p.pts >= 300) ? 'safe' : 'groan'));
      if (v.pins.some(p => p.pts >= 900)) at(tAt + 900, () => m.play('cheer'));
    }).catch(() => {});
  }
  // The shared end screen draws the podium (review 8 Dec: the game's own sat hidden underneath and crowned one of a tie).
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} knows the world!`))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel pd">${h}</div>${scores}</div>`;
}

// The phone's map: tap to drop the pin, drag to move the map, pinch (or + and −) to zoom. The view survives redraws.
let pad = { key: '', box: [0, 0, 1000, 500], pin: null };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? (v.tied ? 'Tied for first!' : 'You know the world!') : esc(v.winLine || `${v.winner} wins`)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.rank - 1] || v.rank + 'th'} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'reveal') {
    el.innerHTML = !v.settled ? '<h2>Watch the TV…</h2><p class="say">Here come the pins.</p>'
      : `${v.area ? `<h2>${esc(v.what[0].toUpperCase() + v.what.slice(1))}</h2><p class="muted">See it on the TV.</p>` : `<p class="muted">${esc(v.what[0].toUpperCase() + v.what.slice(1))} is in</p><h2>${esc(v.where)}</h2>`}${payCard('pd' + v.n, v.mi === null ? 'You did not drop a pin' : v.best ? `Closest! ${v.mi.toLocaleString()} miles away` : `${v.mi.toLocaleString()} miles away`, v.pts, v.pts >= 800 || !!v.best, v.mi === null ? '' : v.pts >= 900 ? 'Bullseye territory' : v.rank ? `${['', '1st', '2nd', '3rd'][v.rank] || v.rank + 'th'} closest of ${v.of2}` : '')}${(v.tw?.mine || []).map(t => `<p class="say">${esc(t)}</p>`).join('')}<p class="muted">${v.score.toLocaleString()} point${v.score === 1 ? '' : 's'}</p>`;
    return;
  }
  if (v.pinned) { el.innerHTML = `<p class="muted">Place ${v.n} of ${v.of}</p><h2>Pin locked 📍</h2>${twPhoneHtml(v.tw)}<p class="say">Waiting for everyone else…</p>`; twBind(el, send, () => renderPhone(v, el, send)); return; }
  useRegion(v.where0); const home = homeBox(v.where0), RATIO = 1;   // zoomed in, the view is square so the phone shows more of the map
  const key = 'p' + v.n + v.where0;
  if (pad.key !== key) pad = { key, box: [...home], pin: null };
  if (!needMap(() => { if (el.isConnected) renderPhone(v, el, send); })) { el.innerHTML = '<p class="say">Unrolling the map…</p>'; return; }
  // Updates from the TV arrive all through a turn (other players pinning, the clock). Rebuilding the map for each one
  // dropped a pinch or drag in progress (Tom, 1 Dec: the first pinch often didn't register), so the map stays put
  // unless the place or a twist on this phone changed.
  const tw = twPhoneHtml(v.tw), pdEl = el.querySelector('#pdpad');
  if (pdEl && pdEl.dataset.key === key && pdEl.dataset.tw === tw) return;
  const fmt = () => pad.box.map(n => +n.toFixed(2)).join(' ');
  const clamp = () => { pad.box[0] = Math.max(home[0], Math.min(home[0] + home[2] - pad.box[2], pad.box[0])); pad.box[1] = Math.max(home[1], Math.min(home[1] + home[3] - pad.box[3], pad.box[1])); };
  // Set the view to `w` map units wide, keeping the map point (cx, cy) at the same fraction (fx, fy) of the view.
  const setView = (w, cx, cy, fx = 0.5, fy = 0.5) => {
    w = Math.max(v.where0 && v.where0 !== 'world' ? home[2] / 12 : home[2] / 40, Math.min(home[2], w));
    if (w >= home[2] * 0.98) { pad.box = [...home]; return; }
    const h = Math.min(home[3], w * RATIO); pad.box = [cx - w * fx, cy - h * fy, w, h]; clamp();
  };
  // The phone's map (Tom, 1 Dec: smoother, more detail as you zoom, a magnifier under the finger, shortcuts). The page is
  // built once per place; taps, drags and zooms only move the view, the pin and the labels, so it stays fluid.
  const hide = norm(v.what);
  const labelsFor = () => {
    if (!LBL || !namesOn()) return '';
    const degW = pad.box[2] / K / 1000 * 360, lvl = 1.7 + 1.5 * Math.log2(360 / Math.max(1, degW)), sv = el.querySelector('#pdpad svg');
    const px = sv?.getBoundingClientRect().width || 340, u = pad.box[2] / px, [bx, by, bw, bh] = pad.box;
    // Most important names first; a name that would overlap one already placed is left out, so the map never clutters.
    const placed = [];
    return LBL.filter(l => l[3] <= lvl && !hide.includes(norm(l[0])) && !norm(l[0]).includes(hide)).sort((p, q) => p[3] - q[3]).map(l => [l[0], X(l[1]), Y(l[2]), l[3] >= 5.5]).filter(([, x, y]) => x > bx && x < bx + bw && y > by && y < by + bh)
      .filter(([n, x, y, st]) => { const f = (st ? 10 : 11.5) * u, w = n.length * f * 0.58 + 4 * u, h = f * 1.3; if (placed.some(b => Math.abs(b[0] - x) * 2 < b[2] + w && Math.abs(b[1] - y) * 2 < b[3] + h)) return false; placed.push([x, y, w, h]); return true; })
      .map(([n, x, y, st]) => `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="${((st ? 10 : 11.5) * u).toFixed(3)}" stroke-width="${(3 * u).toFixed(3)}" class="${st ? 'st' : ''}">${esc(n)}</text>`).join('');
  };
  const pinHtml = () => { if (!pad.pin) return ''; const sv = el.querySelector('#pdpad svg'), u = pad.box[2] / (sv?.getBoundingClientRect().width || 340); return `<circle cx="${X(pad.pin[0])}" cy="${Y(pad.pin[1])}" r="${14 * u}" fill="#ff3b5c55"/><circle cx="${X(pad.pin[0])}" cy="${Y(pad.pin[1])}" r="${6.5 * u}" fill="#ff3b5c" stroke="#fff" stroke-width="${2.5 * u}"/>`; };
  // Redraw only what moves.
  const update = () => {
    const sv = el.querySelector('#pdpad svg'); if (!sv) return;
    sv.setAttribute('viewBox', fmt()); sv.classList.toggle('near', pad.box[2] < home[2] * 0.5);
    sv.querySelector('#pdlbl').innerHTML = labelsFor(); sv.querySelector('#pdpin').innerHTML = pinHtml();
    const lock = el.querySelector('#pdlock'), frozen = twFrozenLeft(v.tw) > 0;
    if (lock && !lock.dataset.sent) { lock.disabled = !pad.pin || frozen; lock.textContent = frozen ? 'Frozen…' : pad.pin ? 'Lock it in' : 'Tap the map first'; }
  };
  let anim = 0;
  const glide = to => {   // zoom and jump smoothly to a new view
    cancelAnimationFrame(anim); const from = [...pad.box], t0 = performance.now(), ms = 240;
    const step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; pad.box = from.map((f, i) => f + (to[i] - f) * e); update(); if (k < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  };
  const viewAt = (w, cx, cy) => { const keep = [...pad.box]; setView(w, cx, cy); const to = [...pad.box]; pad.box = keep; return to; };
  const CHIPS = v.where0 === 'world' ? [['🌎 N. America', -130, -60, 10, 70], ['🌎 S. America', -85, -32, -56, 13], ['🌍 Europe', -12, 42, 35, 70], ['🌍 Africa', -20, 52, -36, 38], ['🌏 Asia', 40, 150, -10, 60], ['🌏 Oceania', 110, 180, -48, 0], ['🗺️ World']] : [['🗺️ Whole map']];
  const draw = () => {
    // Everything fits on one screen (Tom, 1 Dec: he had to scroll to lock in): one line for the question, the map
    // sized to the space left, and Lock it in floating on the map itself.
    el.innerHTML = `<p class="tq small pdask"><small>${v.n}/${v.of}</small> ${v.icon} Where is <b>${esc(v.what)}</b>?</p>${twPhoneHtml(v.tw)}
      <div class="pdchips">${CHIPS.map((c, i) => `<button type="button" class="chip" data-jump="${i}">${c[0]}</button>`).join('')}<button type="button" class="chip ${namesOn() ? 'on' : ''}" id="pdnames" aria-pressed="${namesOn()}">🏷️ Names</button></div>
      <div class="pdpad" id="pdpad" data-key="${esc(key)}" data-tw="${esc(twPhoneHtml(v.tw))}">${mapSvg(pad.box, '<g id="pdlbl" class="pdlbl"></g><g id="pdpin"></g>', 'phone' + (v.where0 !== 'world' ? ' region' : ''))}<div class="pdzoom"><button type="button" id="zin" aria-label="Zoom in">＋</button><button type="button" id="zout" aria-label="Zoom out">－</button></div><div class="pdloupe" id="pdloupe" hidden>${mapSvg([0, 0, 10, 10], '<g class="pdlbl"></g>', 'loupe' + (v.where0 !== 'world' ? ' region' : ''))}<i></i></div><p class="pdhint">Tap to drop your pin · hold for a close-up · pinch or double-tap to zoom</p><button class="btn pdlockbtn" id="pdlock" data-autolock disabled>Tap the map first</button></div>`;
    // The map takes exactly the room left above the floating buttons, whatever sits above it (twists, the question).
    // Measured again a frame later: the shell puts its Your move bar above the screen after the game draws it.
    { const pd = el.querySelector('#pdpad'), fit = () => { if (!pd.isConnected) return; const top = pd.getBoundingClientRect().top + (scrollY || 0); pd.style.height = Math.max(200, Math.min(pd.clientWidth * 1.15, innerHeight - top - 66)) + 'px'; const o = document.documentElement.scrollHeight - innerHeight; if (o > 2) pd.style.height = Math.max(180, pd.getBoundingClientRect().height - o - 1) + 'px'; }; fit(); requestAnimationFrame(fit); }
    el.querySelector('#pdnames')?.addEventListener('click', e => { const on = !namesOn(); try { localStorage.setItem('pd-names', on ? '1' : '0'); } catch {} e.currentTarget.classList.toggle('on', on); e.currentTarget.setAttribute('aria-pressed', on); update(); });
    const svg = el.querySelector('#pdpad svg'), loupe = el.querySelector('#pdloupe'), lsvg = loupe.querySelector('svg');
    // Screen point -> map point, and the scale (screen px per map unit).
    const toMap = (x, y) => { const r = svg.getBoundingClientRect(), sc = Math.min(r.width / pad.box[2], r.height / pad.box[3]), ox = r.left + (r.width - pad.box[2] * sc) / 2, oy = r.top + (r.height - pad.box[3] * sc) / 2; return [pad.box[0] + (x - ox) / sc, pad.box[1] + (y - oy) / sc, sc, (x - ox) / (pad.box[2] * sc), (y - oy) / (pad.box[3] * sc)]; };
    const fingers = new Map(); let drag = null, pinch = null, busy = false, hold = 0, holding = false, lastTap = null;
    const spread = () => { const [a, b] = [...fingers.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    const dropAt = (x, y) => { el.querySelector('.pdhint')?.remove(); const [mx, my] = toMap(x, y); pad.pin = [Math.max(-180, Math.min(180, LON(mx))), Math.max(-90, Math.min(90, LAT(my)))]; update(); };
    // The close-up: a bubble above the finger showing the map four times closer, with cross-hairs on the spot.
    const showLoupe = (x, y) => {
      const r = el.querySelector('#pdpad').getBoundingClientRect(), [mx, my] = toMap(x, y), w = pad.box[2] / 4;
      lsvg.setAttribute('viewBox', [mx - w / 2, my - w / 2, w, w].map(n => +n.toFixed(3)).join(' '));
      loupe.style.left = (x - r.left) + 'px'; loupe.style.top = Math.max(60, y - r.top - 90) + 'px'; loupe.hidden = false;
    };
    svg.onpointerdown = e => {
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { svg.setPointerCapture(e.pointerId); } catch {}
      cancelAnimationFrame(anim);
      if (fingers.size === 1) { drag = { x: e.clientX, y: e.clientY, box: [...pad.box], moved: false }; clearTimeout(hold); hold = setTimeout(() => { if (drag && !drag.moved && fingers.size === 1) { holding = true; showLoupe(drag.x, drag.y); dropAt(drag.x, drag.y); try { navigator.vibrate?.(10); } catch {} } }, 260); }
      else if (fingers.size === 2) { clearTimeout(hold); holding = false; loupe.hidden = true; const sp = spread(), m = toMap(sp.x, sp.y); pinch = { d: Math.max(10, sp.d), w: pad.box[2], mx: m[0], my: m[1] }; busy = true; }
    };
    svg.onpointermove = e => {
      if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingers.size >= 2 && pinch) { const sp = spread(), m = toMap(sp.x, sp.y); setView(pinch.w * (pinch.d / Math.max(10, sp.d)), pinch.mx, pinch.my, m[3], m[4]); update(); return; }
      if (!drag || busy) return;
      if (holding) { showLoupe(e.clientX, e.clientY); dropAt(e.clientX, e.clientY); return; }   // holding: the pin follows the finger
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 9) return;
      drag.moved = true; clearTimeout(hold); const sc = toMap(0, 0)[2]; pad.box[0] = drag.box[0] - dx / sc; pad.box[1] = drag.box[1] - dy / sc; clamp(); update();
    };
    const lift = e => {
      const had = fingers.size; fingers.delete(e.pointerId); clearTimeout(hold);
      if (had >= 2) { pinch = null; if (!fingers.size) { busy = false; drag = null; } return; }
      const d = drag; drag = null;
      if (holding) { holding = false; loupe.hidden = true; try { navigator.vibrate?.(15); } catch {} return; }
      if (!d || busy || e.type === 'pointercancel') { if (!fingers.size) busy = false; return; }
      if (d.moved) return;
      const now = performance.now();
      if (lastTap && now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40) { const m = toMap(e.clientX, e.clientY); glide(viewAt(pad.box[2] / 2, m[0], m[1])); lastTap = null; return; }   // double tap: zoom in there
      lastTap = { t: now, x: e.clientX, y: e.clientY };
      dropAt(e.clientX, e.clientY); try { navigator.vibrate?.(12); } catch {}
    };
    svg.onpointerup = lift; svg.onpointercancel = lift;
    svg.onwheel = e => { e.preventDefault(); const m = toMap(e.clientX, e.clientY); setView(pad.box[2] * (e.deltaY > 0 ? 1.25 : 0.8), m[0], m[1], m[3], m[4]); update(); };
    const zoom = f => { const c = pad.pin && f < 1 ? [X(pad.pin[0]), Y(pad.pin[1])] : [pad.box[0] + pad.box[2] / 2, pad.box[1] + pad.box[3] / 2]; glide(viewAt(pad.box[2] * f, c[0], c[1])); };
    el.querySelector('#zin').onclick = () => zoom(0.5);
    el.querySelector('#zout').onclick = () => zoom(2);
    el.querySelectorAll('[data-jump]').forEach(b => (b.onclick = () => { const c = CHIPS[+b.dataset.jump]; if (c.length < 5) return glide([...home]); const x0 = X(c[1]), x1 = X(c[2]), y0 = Y(c[4]), y1 = Y(c[3]); glide(viewAt(Math.max(x1 - x0, (y1 - y0)), (x0 + x1) / 2, (y0 + y1) / 2)); }));
    twBind(el, send, draw);
    el.querySelector('#pdlock').onclick = () => { if (pad.pin) { const b = el.querySelector('#pdlock'); b.disabled = true; b.dataset.sent = 1; send({ type: 'pin', lon: pad.pin[0], lat: pad.pin[1] }); } };
    update();
  };
  draw();
}

// The bar at the top of the phone (DESIGN rule 7).
export function phoneHelp(v) {
  if (v.phase === 'place') return v.pinned ? { wait: true } : { must: true, now: 'Tap the map.' };
  return v.phase === 'reveal' ? { wait: true } : null;
}

meta.options = [{ id: 'where', name: 'Map', choices: [['world', 'the whole world'], ['usa', 'United States only'], ['europe', 'Europe only']] }, { id: 'what', name: 'Places', choices: Object.entries(KINDS) }];

// The phone shell rebuilds a game's screen whenever its view changes (standings, other players pinning). While you
// are placing your pin, the map is kept as it is, so a pinch or drag in progress isn't lost (Tom, 1 Dec).
export function patchPhone(v, el) {
  if (v.phase !== 'place' || v.pinned) return false;
  const pd = el.querySelector('#pdpad');
  return !!pd && pd.dataset.key === 'p' + v.n + v.where0 && pd.dataset.tw === twPhoneHtml(v.tw);
}

// The highlight reel (js/reel.js): the biggest climb up the table, the closest pin, then the worst miss.
export function reelPicks(s) {
  const log = s.reel || [], R = region(s), out = [], pins = log.flatMap(x => x.pins.map(q => ({ ...q, p: x.p }))).sort((a, b) => a.d - b.d);
  // Where each player stood after every place. Only a real climb counts: from the bottom half, two places or more, from after the second place on.
  const rank = (after, pid) => 1 + Object.values(after).filter(v => v > after[pid]).length;
  const climbs = log.length < 3 ? [] : s.players.map(p => { const ranks = log.map(x => rank(x.after, p.pid)), low = Math.max(...ranks.slice(1)), end = ranks[ranks.length - 1]; return { kind: 'climb', pid: p.pid, ranks, low, end, up: low - end, from: ranks.lastIndexOf(low) }; })
    .filter(c => c.up >= 2 && c.low > s.players.length / 2).sort((a, b) => b.up - a.up || a.end - b.end);
  if (climbs[0]) out.push(climbs[0]);
  const near = pins[0], far = pins[pins.length - 1];
  if (near && near.d < R.far * 0.3) out.push({ kind: 'near', ...near });
  if (far && far !== near && far.d > R.far * 0.3) out.push({ kind: 'far', ...far });
  return out;
}
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
export function reel(s) {
  const mapped = needMap(); useRegion(s.where); const home = homeBox(s.where);
  return reelPicks(s).filter(m => mapped || m.kind === 'climb').map(m => {
    const who = nameOf(s, m.pid);
    if (m.kind === 'climb') {
      const n = m.ranks.length, worst = Math.max(...m.ranks), best = Math.min(...m.ranks), W = 1300, H = 560, x = i => 54 + (i * (W - 108)) / Math.max(1, n - 1), y = r => 54 + ((r - best) * (H - 108)) / Math.max(1, worst - best), t = i => 500 + i * Math.min(300, 2200 / n), done = t(n - 1) + 300;
      const u = v => `calc(${v.toFixed(1)}*var(--u))`;
      const legs = m.ranks.slice(1).map((r, i) => { const dx = x(i + 1) - x(i), dy = y(r) - y(m.ranks[i]); return `<u style="left:${u(x(i))};top:${u(y(m.ranks[i]))};width:${u(Math.hypot(dx, dy))};--a:${(Math.atan2(dy, dx) * 180 / Math.PI).toFixed(2)}deg;${at(t(i + 1))}"></u>`; }).join('');
      const dots = m.ranks.map((r, i) => `<em class="rslam ${i === n - 1 ? 'end' : i === m.from ? 'low' : ''}" style="left:${u(x(i))};top:${u(y(r))};${at(t(i))}">${nth(r)}</em>`).join('');
      return { kind: 'climb', ms: 4500, beats: [...m.ranks.map((_, i) => [t(i), 'pop']), [done, 'cheer']],
        html: `${kicker('The biggest comeback')}<div class="rq rin" style="${at(250)}">${esc(who)}, place by place</div><div class="rclimb">${legs}${dots}<div class="rhero rslam" style="left:${u(x(n - 1))};top:${u(y(m.end))};${at(done)}">${face(who)}</div></div><div class="rfoot rslam" style="${at(done + 200)}">From ${nth(m.low)} to ${nth(m.end)}</div>` };
    }
    const [what, where, lat, lon] = ALL[m.p], W = s.where === 'world' ? wrapPoints([lon, lat], [m.at]) : { target: [lon, lat], ats: [m.at], wrap: false };
    const T = W.target, A = W.ats[0], near = m.kind === 'near', box = boxAround([T, A], home, W.wrap, near ? 0.08 : 0.26), spot = q => `left:${((X(q[0]) - box[0]) / box[2] * 100).toFixed(2)}%;top:${((Y(q[1]) - box[1]) / box[3] * 100).toFixed(2)}%`, mi = miles(m.d);
    const pin = `<i class="rpin" style="${spot(A)};${at(800)}"><img src="art/pindrop/pin-0.webp?v=1" alt=""></i><i class="rpin dart" style="${spot(T)};${at(1700)}"><img src="art/pindrop/dart.webp?v=1" alt=""></i>`;
    const map = mapLayers(box, `<line x1="${X(A[0])}" y1="${Y(A[1])}" x2="${X(T[0])}" y2="${Y(T[1])}" class="pdline"/>`, 'zoomed' + (s.where !== 'world' ? ' region' : ''), W.wrap, pin);
    return { kind: 'map', ms: 4600, beats: [[800, 'pop'], [1700, 'stamp'], [2350, near ? 'cheer' : 'groan']],
      html: `${kicker(near ? 'The closest pin of the game' : 'The worst miss')}<div class="rq rin" style="${at(250)}">Where is ${esc(what)}?</div><div class="rmap" style="${at(2000)}">${map}</div>
        <div class="rside"><div class="rin" style="${at(500)}">${face(who, near ? 'happy' : 'sad')}</div><b class="rin" style="${at(500)}">${esc(who)}</b><strong class="rslam" style="${at(2300)}">${mi < 1 ? 'Dead on!' : mi.toLocaleString()}</strong><span class="rin" style="${at(2400)}">${mi < 1 ? '' : `mile${mi === 1 ? '' : 's'} away`}</span><span class="rin" style="${at(2600)}">It is in ${esc(where)}</span></div>` };
  });
}
