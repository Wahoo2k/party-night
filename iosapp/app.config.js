// Adds to app.json what depends on the edition (see edition.js) and on the Apple account.
const { isFamily } = require('./edition');
module.exports = ({ config }) => {
  if (isFamily()) return { ...config, plugins: ['./family/plugins/tv-screen', ...config.plugins] };
  // The TV's code opens the app directly (Universal Links). Signing this needs Apple's Certificates, Identifiers & Profiles
  // page, which is locked while the account moves to Toolshed Apps LLC. Switch on with CC_LINKS=1 once the move is done.
  if (process.env.CC_LINKS === '1') config.ios = { ...config.ios, associatedDomains: ['applinks:couchcommotion.com'] };
  return config;
};
