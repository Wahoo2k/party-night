// Hint Squad's hint card: a category for every secret word that the Category Crasher lists do not already file.
// One sense per word (the commonest), so a word with two meanings gets the one most people think of first.
const CATS = {
  Animals: 'Ant Badger Bee Beetle Bird Cow Crab Crow Deer Donkey Fox Frog Goat Goose Hamster Hen Hippo Koala Lamb Lizard Llama Lobster Moth Mule Otter Panda Parrot Peacock Pig Pony Raven Rhino Sheep Sloth Snail Snake Squid Swan Tiger Toad Walrus Wolf',
  Food: 'Bagel Banana Bean Biscuit Bread Butter Cake Candy Cheese Cherry Chip Cocoa Cookie Corn Crumb Crust Dough Egg Fudge Garlic Grape Gravy Jelly Lime Mango Melon Muffin Noodle Onion Pancake Pasta Peach Peanut Pear Pepper Plum Potato Sauce Squash Sugar Syrup Taco Toast Waffle Yolk',
  Nature: 'Acorn Bamboo Bay Blossom Branch Breeze Bush Canyon Cave Clay Cloud Clover Comet Coral Creek Current Daisy Dune Dust Eclipse Feather Fern Flame Frost Glacier Hedge Hill Island Ivy Lake Lava Leaf Lily Meadow Meteor Moss Nest Oak Ocean Orbit Pearl Pebble Petal Pine Planet Pond Rain Reef Shell Spark Stem Storm Stump Sun Surf Thorn Thunder Tide Tree Valley Vine Wing',
  'Around the house': 'Alarm Attic Basket Bench Blanket Bowl Broom Bucket Bulb Cabinet Candle Carpet Clock Comb Cup Curtain Cushion Desk Dish Door Drawer Envelope Garage Garden Glue Grill Hammer Hammock Hanger Hose Jar Kettle Kitchen Ladder Ladle Lid Mop Napkin Oven Plug Quilt Remote Saucer Shed Sheet Shelf Shovel Soap Sofa Sponge Spoon Stool Stove Tape Teapot Towel Tray Vase Whisk Window',
  'Things you wear': 'Apron Badge Cape Coat Fleece Hat Helmet Jacket Jersey Jumper Lace Locket Mask Mitten Pocket Ribbon Scarf Silk Sleeve Sole Stitch Velvet Wig Wool Zipper',
  Music: 'Album Banjo Bass Brass Cello Chord Drum Fiddle Harp Record Speaker Trumpet Tuba Violin Whistle',
  'Getting around': 'Anchor Boat Cab Canal Canoe Dock Drone Float Glider Kayak Oar Paddle Pedal Pier Raft Ramp Rocket Saddle Sail Sled Tunnel Wagon Wheel',
  Places: 'Barn Cabin Circus Fountain Hut Igloo Market Mill Palace Ranch Range Rink Stable Stage Tent Vault',
  'Arts and school': 'Book Canvas Chalk Crayon Glitter Ink Map Paint Palette Pen Quill Stamp Statue',
  'Fun and games': 'Arrow Chess Cue Dart Domino Goal Hoop Joker Kite Magic Medal Puck Puppet Puzzle Rattle Skate Slide Tee Token Trophy Wand',
};
// Anything not filed here is one of the 'Things'.
export const CATEGORY = {};
for (const [cat, words] of Object.entries(CATS)) for (const w of words.split(' ')) CATEGORY[w] = cat;
