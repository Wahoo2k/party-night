// Hot Potato: real answers for the test and demo players, one or two per letter where a sensible one exists.
// A letter with nothing listed is a miss, which is how a person would do too.
const W = {
  'Food & drink': 'apple avocado, bagel burrito, cheese cocoa, donut dumpling, eggs espresso, fries fudge, granola gumbo, hummus honey, ice cream, jam jerky, kale kiwi, lemonade lasagna, mango muffin, nachos noodles, oatmeal olives, pizza pancakes, quiche, ramen risotto, salsa sushi, tacos tea, udon, vanilla waffle, waffles watermelon, yogurt, ziti zucchini',
  'Animals': 'alligator ant, bear bison, camel cheetah, dolphin duck, eagle elephant, fox flamingo, giraffe goat, hippo hamster, iguana, jaguar jellyfish, koala kangaroo, lion llama, moose monkey, newt narwhal, otter owl, panda penguin, quail, raccoon rabbit, shark sloth, tiger turtle, urchin, vulture, walrus wolf, yak, zebra',
  'Places in the world': 'Australia Athens, Brazil Boston, Cairo Canada, Denver Dublin, Egypt Edinburgh, France Fiji, Greece Germany, Hawaii Houston, Iceland Italy, Japan Jamaica, Kenya Kyoto, London Lima, Mexico Madrid, Nepal Norway, Ohio Oslo, Paris Peru, Quebec, Rome Russia, Spain Sydney, Texas Tokyo, Utah Uganda, Venice Vietnam, Wales, Yemen Yukon, Zurich Zambia',
  'Jobs': 'actor architect, baker barber, chef carpenter, dentist driver, electrician editor, farmer firefighter, gardener guide, housekeeper, illustrator, janitor jeweler, keeper, lawyer librarian, mechanic mail carrier, nurse nanny, optician, pilot plumber, quarterback, reporter, sailor surgeon, teacher tailor, umpire, vet, waiter writer, yoga teacher, zookeeper',
  'Things in a house': 'armchair attic, bed bookshelf, couch closet, desk dresser, end table, fridge faucet, garage, hallway hamper, iron, jar, kitchen kettle, lamp ladder, mirror mattress, nightstand, oven ottoman, pillow pantry, quilt, rug radiator, sofa sink, table toaster, umbrella stand, vacuum vase, window washer, yard, zipper',
  'First names': 'Alice Aaron, Ben Bella, Chloe Carlos, Dana David, Emma Eli, Finn Fiona, Grace Gus, Hannah Hugo, Isla Ian, Jack Jade, Kate Kai, Liam Lucy, Mia Max, Nora Noah, Olivia Owen, Priya Paul, Quinn, Ruby Ryan, Sam Sofia, Theo Tess, Uma, Violet Victor, Will Wendy, Yara Yusuf, Zoe Zack',
  'Movies & TV shows': 'Avatar, Bluey, Cars, Dune, Elf, Frozen, Grease, Hook, Inside Out, Jaws, Kung Fu Panda, Lost, Moana, Nope, Onward, Psych, Rocky, Shrek, Titanic, Up, Wall-E, Zootopia',
  'Things in a grocery store': 'apples, bread butter, cereal carrots, deli, eggs, flour, grapes, ham, ice, juice, ketchup, lettuce, milk, nuts, onions, pasta, quinoa, rice, soup, tomatoes, vinegar, water, yogurt, zucchini',
  'Sports & hobbies': 'archery, baseball bowling, chess cycling, darts, embroidery, fishing, golf, hiking, ice skating, judo, karate knitting, lacrosse, music, netball, origami, painting, quilting, running, soccer, tennis, ultimate frisbee, volleyball, wrestling, yoga, zumba',
  'Famous people': 'Abraham Lincoln, Beethoven, Cleopatra, Darwin, Einstein, Frida Kahlo, Galileo, Houdini, Isaac Newton, Joan of Arc, Kepler, Leonardo da Vinci, Mozart, Napoleon, Oprah, Picasso, Queen Victoria, Rosa Parks, Shakespeare, Tesla, Van Gogh, Walt Disney',
  'Things that are round': 'apple, ball bagel, coin clock, donut, egg, Frisbee, globe, hoop, ice cube tray, jar lid, kiwi, lollipop, marble moon, nickel, orange, pizza, quarter, ring, sun, tire, umbrella top, vinyl record, wheel, yo-yo',
  'Words that describe a person': 'awesome, bold brave, calm clever, daring, eager, funny, gentle, honest, inventive, jolly, kind, loyal, modest, nice, optimistic, patient, quiet, relaxed, smart, tidy, upbeat, vivid, witty, youthful, zany',
  'Things in an office': 'archive, binder, calendar chair, desk, email, folder, glue, highlighter, ink, jacket, keyboard, laptop, monitor mouse, notepad, outlet, pen printer, quote board, ruler, stapler, tape, USB stick, vending machine, whiteboard, yellow pad',
  'Brands': 'Adidas, Barbie, Crayola, Doritos, Etsy, Ford, Gatorade, Honda, IKEA, Jeep, Kellogg, Lego, Nike, Oreo, Pepsi, Rolex, Sony, Toyota, Uber, Visa, Walmart, Xbox, Yahoo, Zillow',
  'Things you take on a trip': 'adapter, backpack, camera charger, deodorant, earbuds, flip-flops, guidebook, hat, ID, jacket, keys, laptop, map, neck pillow, outfit, passport, quarters, raincoat, sunscreen, toothbrush, umbrella, visa, water bottle, yoga mat, zip bags',
  'Things in a city': 'apartment, bus bakery, cafe crosswalk, diner, elevator, fountain, garage, hotel, intersection, jail, kiosk, library, museum, newsstand, office, park, quarter, restaurant, subway, taxi, university, vendor, warehouse, yard, zoo',
  'Songs & bands': 'ABBA, Beatles, Coldplay, Daft Punk, Eagles, Fleetwood Mac, Genesis, Heart, Imagine Dragons, Journey, Kiss, Living Colour, Maroon 5, Nirvana, Oasis, Police, Queen, Rush, Supertramp, Toto, U2, Van Halen, Weezer, Yes, ZZ Top',
  'Things in nature': 'acorn, bark, cave cloud, daisy, earth, fern, grass, hill, island, jungle, kelp, leaf lake, moss, nest, ocean, pebble, quartz, river, stone, tree, underbrush, valley, waterfall, yew, zephyr',
  'Things you do on a weekend': 'arts and crafts, brunch, camping, dance, errands, fishing, gardening, hiking, ice skating, jogging, karaoke, laundry, movies, nap, outing, picnic, quiz night, read, sleep in, travel, unwind, visit family, walk, yard work, zoo trip',
  'Things with a motor': 'airplane, boat bus, car chainsaw, drill drone, elevator, fan, go-kart, helicopter, ice resurfacer, jet ski, kart, lawn mower, motorcycle, nail gun, outboard, plane, quad bike, robot, scooter, tractor truck, Uber, van vacuum, washer, yacht, Zamboni',
  'Winter & the holidays': 'angel, boots, candle cocoa, December, eggnog, fireplace, gifts, holly, icicle, jingle bells, knit hat, lights, mittens, New Year, ornaments, presents, quilt, reindeer, snow sled, tinsel tree, ugly sweater, vacation, wreath, yule log, zero degrees',
  'Holiday food & treats': 'apple pie, brownies, cookies cocoa, dates, eggnog, fudge, gingerbread, ham, iced cookies, jam, kettle corn, latkes, mashed potatoes, nutmeg, oranges, pie, quiche, roast, stuffing, turkey, upside-down cake, vanilla, wassail, yams, zest',
  'Things you could give as a gift': 'apron, book, candle, diary, earrings, flowers, game, headphones, ice skates, jigsaw, kite, Lego set, mug, necklace, ornament, puzzle, quilt, robe, socks, tea, umbrella, voucher, wallet, yo-yo, zip-up hoodie',
};
const byCat = {};
for (const [cat, list] of Object.entries(W)) {
  const words = list.split(',').flatMap(group => {
    // A group holds one letter's answers. A word starting with that letter begins a new answer; any other word
    // (and "of", "and", "da", "the") continues the one before, so "ice cream" stays whole.
    const g = group.trim(), L = g[0]?.toUpperCase(); if (!L) return [];
    const parts = g.split(' '), out = [];
    for (const w of parts) { if (out.length && w[0]?.toUpperCase() === L && !/^(of|and|da|the)$/i.test(w)) out.push(w); else if (out.length) out[out.length - 1] += ' ' + w; else out.push(w); }
    return out;
  });
  byCat[cat] = words;
}
export function botWord(cat, letter, used, rnd = Math.random) {
  const pool = (byCat[cat] || []).filter(w => w[0].toUpperCase() === letter && !used.includes(w.toLowerCase()));
  return pool.length ? pool[Math.floor(rnd() * pool.length)] : null;
}
