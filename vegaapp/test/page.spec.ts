import {askBack, HELLO, isOurs, nameFor, PAGE, readMessage} from '../src/page';

describe('page', () => {
  it('stays on our own site', () => {
    for (const u of [PAGE, HELLO, 'https://www.couchcommotion.com/tv.html', 'https://couchcommotion.com']) {
      expect(isOurs(u)).toBe(true);
    }
    for (const u of [
      'https://example.com/',
      'https://couchcommotion.com.example.com/',
      'https://example.com/?u=https://couchcommotion.com/',
      'http://couchcommotion.com/tv.html',
      'https://couchcommotion.com@example.com/',
      'file:///etc/hosts',
    ]) {
      expect(isOurs(u)).toBe(false);
    }
  });

  it('adds our name to the browser name', () => {
    expect(nameFor('Mozilla/5.0 X')).toBe(
      'Mozilla/5.0 X CouchCommotionTV/1.0.0 PartyNightTV/1.0.0',
    );
  });

  it('reads only its own messages', () => {
    expect(readMessage('{"cc":"back","id":2,"handled":true}')).toEqual({cc: 'back', id: 2, handled: true});
    for (const s of ['{"t":"buzz","p":40}', 'nonsense', 'null', '{"cc":"ua"}']) {
      expect(readMessage(s)).toBeNull();
    }
  });

  it('asks the page to go back and reports the answer', () => {
    const ask = (partyBack?: () => boolean) => {
      const said: string[] = [];
      const window = {partyBack, ReactNativeWebView: {postMessage: (s: string) => said.push(s)}};
      // eslint-disable-next-line no-new-func -- runs the very text the app sends to the page
      new Function('window', askBack(7))(window);
      return readMessage(said[0]);
    };
    expect(ask(() => true)).toEqual({cc: 'back', id: 7, handled: true});
    expect(ask(() => false)).toEqual({cc: 'back', id: 7, handled: false});
    expect(ask()).toEqual({cc: 'back', id: 7, handled: false});
    expect(ask(() => { throw new Error('x'); })).toEqual({cc: 'back', id: 7, handled: false});
  });
});
