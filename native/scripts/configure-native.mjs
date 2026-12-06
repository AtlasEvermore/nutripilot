// Applies everything the App Store and Google Play require to the generated native projects.
// Safe to run many times (idempotent). Run after `npx cap add ios|android` and after each `npx cap sync`.
//   node scripts/configure-native.mjs           → apply
//   node scripts/configure-native.mjs --check   → only report what is missing
// Environment (optional): APP_VERSION (e.g. 1.0.0), BUILD_NUMBER (integer, must grow with each upload).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const VERSION = process.env.APP_VERSION || JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).version;
const rawBuild = process.env.BUILD_NUMBER || process.env.CM_BUILD_NUMBER || '';
const BUILD = /^[1-9]\d*$/.test(rawBuild) && Number(rawBuild) <= 2100000000 ? rawBuild : '';
const at = process.argv.indexOf('--platform');
const platform = at < 0 ? 'all' : process.argv[at+1];
if (!['all','ios','android'].includes(platform) || !/^\d+\.\d+\.\d+$/.test(VERSION) || (rawBuild && !BUILD)) { console.error('Invalid platform, APP_VERSION or BUILD_NUMBER'); process.exit(2); }
// Meta (Facebook) SDK for app-promotion campaigns. Both values come from developers.facebook.com → the NutriPilot app.
const META_APP_ID = process.env.META_APP_ID || '';
const META_CLIENT_TOKEN = process.env.META_CLIENT_TOKEN || '';
if ((META_APP_ID && !/^\d{5,20}$/.test(META_APP_ID)) || (META_CLIENT_TOKEN && !/^[a-f0-9]{32}$/i.test(META_CLIENT_TOKEN)) || (!META_APP_ID !== !META_CLIENT_TOKEN)) { console.error('Invalid META_APP_ID / META_CLIENT_TOKEN (both are needed together)'); process.exit(2); }
const targets = new Set(platform === 'all' ? ['ios','android'] : [platform]);
const problems = [];
const done = [];
if (CHECK && !BUILD) problems.push('BUILD_NUMBER must be an explicit positive release build number');

function edit(file, fn, label) {
  if (!fs.existsSync(file)) return false;
  const before = fs.readFileSync(file, 'utf8');
  const after = fn(before);
  if (after === before) return true;
  if (CHECK) { problems.push(`${label}: ${path.relative(root, file)}`); return true; }
  fs.writeFileSync(file, after);
  done.push(`${label}: ${path.relative(root, file)}`);
  return true;
}
function write(file, content, label) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === content) return;
  if (CHECK) { problems.push(`${label}: ${path.relative(root, file)}`); return; }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  done.push(`${label}: ${path.relative(root, file)}`);
}

// ---------------------------------------------------------------- iOS
if (targets.has('ios')) {
const plist = path.join(root, 'ios/App/App/Info.plist');
if (CHECK && !fs.existsSync(plist)) problems.push('iOS project or Info.plist missing');
if (CHECK && !fs.existsSync(path.join(root,'ios/App/App.xcodeproj/project.pbxproj'))) problems.push('iOS Xcode project missing');
const IOS_KEYS = {
  // Without these the app crashes the first time the camera opens (meal photo, barcode, label).
  NSCameraUsageDescription: 'NutriPilot uses the camera to photograph your meals and scan food labels and barcodes, so it can estimate calories and nutrients.',
  NSPhotoLibraryUsageDescription: 'NutriPilot lets you choose a photo of a meal, a food label or a progress picture from your library.',
  // No custom encryption: skips the export-compliance question on every upload.
  ITSAppUsesNonExemptEncryption: false,
  CFBundleDisplayName: 'NutriPilot',
  // Let the window resize during multitasking and fold/unfold transitions.
  UIRequiresFullScreen: false,
  // App Tracking Transparency (asked once, by the Meta bridge): lets Meta measure which ads bring installs and subscriptions.
  NSUserTrackingUsageDescription: 'Your data is used to measure which of our ads brought you to NutriPilot, so we can show the app to people it can help. It is never sold.',
  ...(META_APP_ID ? {
    FacebookAppID: META_APP_ID,
    FacebookClientToken: META_CLIENT_TOKEN,
    FacebookDisplayName: 'NutriPilot',
    // Installs/app opens are reported by the bridge (activateApp); purchases come from RevenueCat server-side, so no duplicates.
    FacebookAutoLogAppEventsEnabled: false,
    // Turned on at runtime only when the user allows tracking.
    FacebookAdvertiserIDCollectionEnabled: false,
    FBSDKAutoLogProductImprovementEnabled: false,
  } : {}),
};
// Languages the app really ships (LANGS in the web app), as Apple localization identifiers.
const IOS_LOCALIZATIONS = ['fr', 'en', 'es', 'pt-BR', 'de', 'it', 'nl', 'pl', 'tr', 'ja', 'ko', 'zh-Hans', 'ar', 'id'];
const plistValue = (v) => (typeof v === 'boolean' ? `<${v}/>` : `<string>${v}</string>`);
const hasIos = edit(plist, (xml) => {
  let out = xml;
  for (const [k, v] of Object.entries(IOS_KEYS)) {
    const re = new RegExp(`<key>${k}</key>\\s*<(string>[^<]*</string|true/|false/)>`);
    if (re.test(out)) out = out.replace(re, `<key>${k}</key>\n\t${plistValue(v)}`);
    else out = out.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>${k}</key>\n\t${plistValue(v)}\n</dict>\n</plist>\n`);
  }
  // Layout follows available space, including landscape and Duo fold/unfold.
  const orientations = '<array>\n\t\t<string>UIInterfaceOrientationPortrait</string>\n\t\t<string>UIInterfaceOrientationLandscapeLeft</string>\n\t\t<string>UIInterfaceOrientationLandscapeRight</string>\n\t</array>';
  const orientationKey = /<key>UISupportedInterfaceOrientations<\/key>\s*<array>[\s\S]*?<\/array>/;
  if (orientationKey.test(out)) out = out.replace(orientationKey, `<key>UISupportedInterfaceOrientations</key>\n\t${orientations}`);
  else out = out.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>UISupportedInterfaceOrientations</key>\n\t${orientations}\n</dict>\n</plist>\n`);
  // The interface is translated on the server (14 languages), not in .lproj folders: without this list iOS and
  // the App Store treat the app as English-only (Apple QA1828). Keep it in sync with LANGS in app.js.
  const locs = `<array>\n${IOS_LOCALIZATIONS.map((l) => `\t\t<string>${l}</string>`).join('\n')}\n\t</array>`;
  const locKey = /<key>CFBundleLocalizations<\/key>\s*<array>[\s\S]*?<\/array>/;
  if (locKey.test(out)) out = out.replace(locKey, `<key>CFBundleLocalizations</key>\n\t${locs}`);
  else out = out.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>CFBundleLocalizations</key>\n\t${locs}\n</dict>\n</plist>\n`);
  // App-Bound Domains: lets the service worker run inside the iPhone app (instant start, works offline).
  if (!out.includes('<key>WKAppBoundDomains</key>')) out = out.replace(/<\/dict>\s*<\/plist>\s*$/, '\t<key>WKAppBoundDomains</key>\n\t<array>\n\t\t<string>app.atlasevermore.com</string>\n\t</array>\n</dict>\n</plist>\n');
  // SKAdNetwork: Meta's ad-network ids, so iOS can attribute installs even when tracking is refused.
  if (META_APP_ID && !out.includes('<key>SKAdNetworkItems</key>')) out = out.replace(/<\/dict>\s*<\/plist>\s*$/, '\t<key>SKAdNetworkItems</key>\n\t<array>\n' + ['v9wttpbfk9', 'n38lu8286q'].map((id) => `\t\t<dict>\n\t\t\t<key>SKAdNetworkIdentifier</key>\n\t\t\t<string>${id}.skadnetwork</string>\n\t\t</dict>\n`).join('') + '\t</array>\n</dict>\n</plist>\n');
  // 64-bit only (every iPhone that runs iOS 15).
  out = out.replace(/(<key>UIRequiredDeviceCapabilities<\/key>\s*<array>\s*)<string>armv7<\/string>/, '$1<string>arm64</string>');
  return out;
}, 'iOS Info.plist (camera/photos texts, encryption, resizable orientations)');
if (hasIos) {
  edit(path.join(root, 'ios/App/App.xcodeproj/project.pbxproj'), (txt) => {
    let out = txt.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${VERSION};`);
    if (BUILD) out = out.replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${BUILD};`);
    return out;
  }, `iOS version ${VERSION}${BUILD ? ` (${BUILD})` : ''}`);
} else if (!fs.existsSync(path.join(root, 'ios'))) console.log('· iOS project not created yet (npx cap add ios) — skipped');

}

// ---------------------------------------------------------------- Android
if (targets.has('android')) {
const manifest = path.join(root, 'android/app/src/main/AndroidManifest.xml');
if (CHECK && !fs.existsSync(manifest)) problems.push('Android project or manifest missing');
if (CHECK && !fs.existsSync(path.join(root,'android/app/build.gradle'))) problems.push('Android build.gradle missing');
const hasAndroid = edit(manifest, (xml) => {
  let out = xml;
  const perms = ['android.permission.INTERNET', 'android.permission.CAMERA', 'android.permission.POST_NOTIFICATIONS'];
  for (const p of perms) if (!out.includes(`"${p}"`)) out = out.replace(/(\s*)<application/, `$1<uses-permission android:name="${p}" />$1<application`);
  // The camera is optional: phones/tablets without one can still install the app.
  if (!out.includes('android.hardware.camera"')) out = out.replace(/(\s*)<application/, '$1<uses-feature android:name="android.hardware.camera" android:required="false" />$1<application');
  return out;
}, 'Android manifest (camera, notifications)');
if (hasAndroid) {
  edit(path.join(root, 'android/app/build.gradle'), (g) => {
    let out = g.replace(/versionName\s+"[^"]*"/, `versionName "${VERSION}"`);
    if (BUILD) out = out.replace(/versionCode\s+\d+/, `versionCode ${BUILD}`);
    return out;
  }, `Android version ${VERSION}${BUILD ? ` (${BUILD})` : ''}`);
  // Small monochrome icon for reminders (otherwise Android shows a white square).
  write(path.join(root, 'android/app/src/main/res/drawable/ic_stat_nutripilot.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
  <path android:fillColor="#FFFFFFFF"
      android:pathData="M6.4,13.4C6.4,9.4 8.9,6.3 12,6.3s5.6,3.1 5.6,7.1c0,2.2 -0.8,3.9 -2.4,5.2 -1.2,0.9 -2.7,1.5 -3.2,1.5s-2,-0.5 -3.2,-1.5C7.2,17.3 6.4,15.6 6.4,13.4Z"/>
</vector>
`, 'Android notification icon');
} else if (!fs.existsSync(path.join(root, 'android'))) console.log('· Android project not created yet (npx cap add android) — skipped');

}

if (CHECK && targets.has('ios') && process.env.REQUIRE_META === '1' && !META_APP_ID) problems.push('META_APP_ID / META_CLIENT_TOKEN missing: Meta campaigns could not measure installs');
if (CHECK) {
  console.log(problems.length ? `Missing (${problems.length}):\n- ${problems.join('\n- ')}\nRun: npm run configure` : '✓ Native configuration checks passed; signing, purchases and store review are separate');
  process.exit(problems.length ? 1 : 0);
}
console.log(done.length ? `✓ Applied:\n- ${done.join('\n- ')}` : '✓ Nothing to change');
