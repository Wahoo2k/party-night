// Supabase project used only for Realtime messaging (no tables).
// Currently shares the "mixwise" project; move to a dedicated project later by changing these two values.
// The publishable key is safe to ship in client code.
export const SUPABASE_URL = 'https://ecodwmmwuntslwyonewb.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_GKZuJkc8hxRO5qcsgcxIhQ_ACxRZM6R';
export const CHANNEL_PREFIX = 'partygames:';
// Private lines between the TV and each phone (js/lanes.js): off until Tom says yes. Only the TV reads this; phones follow it.
export const LANES = false;
// Play tickets (js/ticket.js, supabase/functions/party/ticket.js): the server's signed note of what a screen may play.
// TICKET_KEYS: the server's public signing keys by id (public keys: safe to ship; made with tools/ticketkey.mjs).
// TICKETS: 'off' = not used; 'watch' = TVs send them and phones only count what they would have turned away;
// 'on' = phones show a paid game only with a good ticket. Change one step at a time (BACKLOG, 24 Dec).
export const TICKET_KEYS = {};
export const TICKETS = 'off';
