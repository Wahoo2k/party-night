// The family edition swaps in its own App.js, so the App Store edition does not even contain the other one's code.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const { isFamily } = require('./edition');
const config = getDefaultConfig(__dirname);
const family = isFamily();
config.cacheVersion = family ? 'family' : 'store';
config.resolver.resolveRequest = (ctx, name, platform) =>
  family && name === './App' && ctx.originModulePath === path.join(__dirname, 'index.js')
    ? { type: 'sourceFile', filePath: path.join(__dirname, 'family', 'App.js') }
    : ctx.resolveRequest(ctx, name, platform);
module.exports = config;
