import * as React from 'react';
import {act, render} from '@testing-library/react-native';

const mockInject = jest.fn();
const mockExit = jest.fn();
let mockPressBack: () => boolean = () => false;
let mockAppState: (s: string) => void = () => {};

jest.mock('@amazon-devices/webview', () => {
  const R = require('react');
  return {
    WebView: R.forwardRef((props: any, ref: any) => {
      R.useImperativeHandle(ref, () => ({injectJavaScript: mockInject}));
      return R.createElement('WebView', props);
    }),
  };
});
const mockHide = () => {};
// 'react-native' and '@amazon-devices/react-native-kepler' are the same package in a Vega project.
jest.mock('react-native', () => ({
  usePreventHideSplashScreen: () => {},
  useHideSplashScreenCallback: () => mockHide,
  AppState: {addEventListener: (_: string, f: any) => ((mockAppState = f), {remove() {}})},
  BackHandler: {
    exitApp: () => mockExit(),
    addEventListener: (_: string, f: any) => ((mockPressBack = f), {remove() {}}),
  },
  StyleSheet: {create: (s: unknown) => s, flatten: (s: unknown) => s, absoluteFillObject: {}},
  View: 'View',
  Text: 'Text',
}));

import {App} from '../src/App';
import {HELLO, PAGE} from '../src/page';

const find = (n: any, type: string): any =>
  !n || typeof n === 'string' ? null : n.type === type ? n : (n.children || []).map((c: any) => find(c, type)).find(Boolean) || null;

describe('App', () => {
  let ui: any;
  const web = () => find(ui.toJSON(), 'WebView').props;
  const say = (m: unknown) => act(() => web().onMessage({nativeEvent: {data: JSON.stringify(m)}}));
  const loaded = () => act(() => web().onLoad({nativeEvent: {url: PAGE}}));

  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'info').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    mockInject.mockClear();
    mockExit.mockClear();
    ui = render(<App />);
  });
  afterEach(() => jest.useRealTimers());

  it('asks for the browser name, then opens the game with ours added', () => {
    expect(web().source.uri).toBe(HELLO);
    say({cc: 'ua', ua: 'Browser/1'});
    expect(web().source.uri).toBe(PAGE);
    expect(web().userAgent).toBe('Browser/1 CouchCommotionTV/1.0.0 PartyNightTV/1.0.0');
  });

  it('opens the game even if the name never comes', () => {
    act(() => jest.advanceTimersByTime(5100));
    expect(web().source.uri).toBe(PAGE);
  });

  it('leaves on Back only when the page has nowhere to go', () => {
    say({cc: 'ua', ua: 'B'});
    expect(mockPressBack()).toBe(false);
    loaded();
    expect(mockPressBack()).toBe(true);
    say({cc: 'back', id: 1, handled: true});
    act(() => jest.advanceTimersByTime(5000));
    expect(mockExit).not.toHaveBeenCalled();
    mockPressBack();
    say({cc: 'back', id: 2, handled: false});
    expect(mockExit).toHaveBeenCalledTimes(1);
  });

  it('leaves when the page does not answer Back', () => {
    say({cc: 'ua', ua: 'B'});
    loaded();
    mockPressBack();
    act(() => jest.advanceTimersByTime(1600));
    expect(mockExit).toHaveBeenCalledTimes(1);
  });

  it('silences the page behind another app', () => {
    act(() => mockAppState('background'));
    expect(mockInject.mock.calls[0][0]).toContain('partyHush(true)');
    act(() => mockAppState('active'));
    expect(mockInject.mock.calls[1][0]).toContain('partyHush(false)');
  });

  it('says so when it cannot load, and keeps trying', () => {
    say({cc: 'ua', ua: 'B'});
    act(() => web().onError({nativeEvent: {code: -2, description: 'x', url: PAGE}}));
    loaded();
    expect(JSON.stringify(ui.toJSON())).toContain("Can't reach Couch Commotion");
    act(() => jest.advanceTimersByTime(6100));
    loaded();
    expect(JSON.stringify(ui.toJSON())).not.toContain("Can't reach");
  });
});
