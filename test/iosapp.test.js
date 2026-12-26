// The App Store iPhone app is a controller only (Tom, 22 Dec): what may open in it, and that the family edition's parts
// (AirPlay, being the game screen) are nowhere in it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const dir = new URL('../iosapp/', import.meta.url);
const { where, roomIn, isOurs, roomUrl } = createRequire(import.meta.url)('../iosapp/rules.js');
const S = 'https://couchcommotion.com';
for (const [u, top, want] of [
  [S + '/play.html?code=ABCD', true, 'in'], ['https://www.couchcommotion.com/play.html?code=ABCD&v=2#x', true, 'in'], [S + '/play?code=ABCD', true, 'in'],
  [S + '/play.html?host=1', true, 'no'], [S + '/play.html?code=ABCD&host', true, 'no'],
  [S + '/tv.html', true, 'no'], [S + '/tv.html?phonehost=1', false, 'no'], [S + '/start.html?app=ios', true, 'no'], [S + '/', true, 'no'],
  [S + '/watch.html?code=ABCD&embed=1', false, 'in'], [S + '/watch.html?code=ABCD', true, 'no'],
  [S + '/site/account.html?tv=1&want=game', true, 'no'], [S + '/site/pricing.html', true, 'no'], [S + '/site/account.html', false, 'no'],
  [S + '/site/privacy.html', true, 'out'], ['mailto:support@toolshedapps.com', true, 'out'], ['https://example.com/play.html', true, 'out'], ['https://example.com/', false, 'no'],
  ['http://couchcommotion.com/play.html?code=ABCD', true, 'no'], ['https://couchcommotion.com.evil.com/play.html', true, 'out'], ['https://couchcommotion.com@evil.com/play.html', true, 'out'],
  ['javascript:alert(1)', true, 'no'], ['file:///etc/passwd', true, 'no'], ['about:blank', false, 'in'], ['about:blank', true, 'no'],
]) assert.equal(where(u, top), want, `${u} (${top ? 'page' : 'frame'})`);
assert.equal(roomIn(S + '/play.html?code=abcd'), 'ABCD');
assert.equal(roomIn(S + '/play.html?local=1&code=WXYZ'), 'WXYZ');
assert.equal(roomIn('couchcommotion://join?code=ABCD'), 'ABCD');
for (const no of [S + '/site/account.html?tv=1&code=ABCD', S + '/play.html?code=ABC', S + '/play.html', 'https://example.com/play.html?code=ABCD', 'ABCD', '', null]) assert.equal(roomIn(no), '', String(no));
assert.ok(isOurs(S + '/site/account.html') && !isOurs('https://example.com') && !isOurs('hello'));
assert.equal(where(roomUrl('ABCD')), 'in');
// iOS cuts the page off from the app when app.json lists its sites and the web view does not keep to them (25 Dec).
assert.ok(JSON.parse(fs.readFileSync(new URL('app.json', dir), 'utf8')).expo.ios.infoPlist.WKAppBoundDomains && /limitsNavigationsToAppBoundDomains/.test(fs.readFileSync(new URL('App.js', dir), 'utf8')));
assert.ok(/delete config\.ios\.infoPlist\.WKAppBoundDomains/.test(fs.readFileSync(new URL('app.config.js', dir), 'utf8')), 'the family edition goes without the list');
// Nothing of the family edition in the App Store one.
const read = f => fs.readFileSync(new URL(f, dir), 'utf8');
for (const f of ['App.js', 'app.json', 'package.json', 'index.js']) assert.ok(!/tv-screen|TvScreen|AirPlay|tv\.html|start\.html/i.test(read(f)), f + ' names the family edition');
assert.ok(/^\/modules\/$/m.test(read('.gitignore')), 'iosapp/modules (the family switch) stays out of git');
const site = JSON.parse(fs.readFileSync(new URL('../.well-known/apple-app-site-association', import.meta.url), 'utf8'));
assert.equal(site.applinks.details[0].appIDs[0], 'C3YYGV7Q8C.' + JSON.parse(read('app.json')).expo.ios.bundleIdentifier);
console.log('ok iPhone app: controller only');
