// The second screen: an Apple TV (or any AirPlay TV, or a cable) shows the game's TV page while the phone stays a phone.
// Null in an app built before this existed, and on Android.
import { requireOptionalNativeModule } from 'expo';
export default requireOptionalNativeModule('TvScreen');
