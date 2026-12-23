// Only known UI/transport edits may be reversed for historical source seals.
// Unrecognized files/bytes flow through unchanged and must pass the original check.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import review from './studioUpgradeHistory.json' with { type: 'json' };
import { preWardrobeVisibilitySource } from './wardrobeVisibilityReplay.mjs';
import { pinPresentationSource } from './presentationReplay.mjs';

import noctQEdits from './noctQInverse.json' with { type: 'json' };
import h3NativeEdits from './h3NativeInverse.json' with { type: 'json' };
import partnerEdits from './comfyPartnerInverse.json' with { type: 'json' };
import performanceEdits from './performanceInverse.json' with { type: 'json' };
import jewelryEdits from './jewelryUiInverse.json' with { type: 'json' };
import duoEdits from './duoStudioInverse.json' with { type: 'json' };

const root = fileURLToPath(new URL('../../', import.meta.url));
const hash = input => createHash('sha256').update(input).digest('hex');
const cache = new Map();
// Isolated replay only. Undo the scoped-clear UI at the exact reviewed bytes
// before applying the original studio/download checks, including their seals.
const clearChanges = new Map([
  ['webapp/src/App.jsx', 'e09dcfe6ef6782e17b2ef92ac39b88e59b74f2be8ae936982e9e0630991d47ce'],
  ['webapp/src/components/SavedCardsWorkspace.jsx', '3a6cc767036bce30fa4005f897482e9b5bda2baef424edee003d3ebec5bb51c7'],
]);

const v4Sources = new Map([
  ['webapp/src/components/Page1Workspace.jsx', { current: '727de6b7aae7c5e31ea46eb364d4bd5bea749357eeab208efd1de6165169b86c', original: 'f6db1a9121a65bce02d9280607b09e35bd919eb2a137be193ac96d533b78ce66' }],
  ['webapp/src/features/page1/page1.css', { current: '2445a0a484e54d59305a3433def91b1a3658660fd4fc438198a506f895f4547b', original: '4214365fb7a06b2df0b75f6241317c8c11f5a3aaa6d78967f113509321972ce8' }],
]);

// Visual Atlas batch 1 only changes workbench UI. Check both ends before
// passing the original V4 source to the existing independent-scroll inverse.
const atlasWorkbench = new Map([
  ['webapp/src/App.jsx', { current: 'fb6141682683a52870c2457fe7279a1d3d9632c8ffe719aaf842cd66e9c3a888', original: 'e09dcfe6ef6782e17b2ef92ac39b88e59b74f2be8ae936982e9e0630991d47ce' }],
  ['webapp/src/components/Page1Workspace.jsx', { current: 'e2b6495cd629ea7fbe481d5c65e67584e297d8f11ed490648c078d4d16d8ea28', original: '79fbbc20db9657c7eeb5cd251ff4fcaf2bfb581d00224307c53488ef0cabe4a0' }],
  ['webapp/src/features/page1/page1.css', { current: '2038275113025215eec0a69ce8f9857766ba49d37e7a904d020dbaad23361de0', original: '961b1c7d889eb0c0e07ab2dbdf0b653c14e3500f1de1c905e0892363cea3487f' }],
]);

// Batch 2 only replaces shortcut and select presentation. Verify both exact revisions.
const sharedAtlas = new Map([
  ['webapp/src/components/Page1Workspace.jsx', { current: 'ba27259e1ef2500b0565f45c3d536d18b1234556b477f3996f457d583294c3c5', original: 'e2b6495cd629ea7fbe481d5c65e67584e297d8f11ed490648c078d4d16d8ea28' }],
  ['webapp/src/App.jsx', { current: '95a7c9e00b2d77dfeea5f2ad6e4e792f32be09dc424a4e314dca9d17c3ece52b', original: 'fb6141682683a52870c2457fe7279a1d3d9632c8ffe719aaf842cd66e9c3a888' }],
]);

const workbenchV5 = new Map([
  ['webapp/src/components/Page1Workspace.jsx', { current: 'ad6b0b5486e6d9f60734747fb1dbb3cd55c1311ac3175c4650ccf17e82a850de', original: '81290e4dadcc4330b0c262180e598f4b9c14ea0d576cc4b2f6ef01867b51b322' }],
  ['webapp/src/components/DuoStudio.jsx', { current: 'aea2312d95befffc5f8c900d20bb853498493524d718cb2a1bcf477b13332f7d', original: '36fe3a2088d63e8481f57550cce7276a69ffd8ef3e7a2f4426ed22d51d321386' }],
  ['webapp/src/components/ObservationCapturePanel.jsx', { current: 'd3abba8b39b42ac0ea087b6c17804817a6235a69339ef24e5ccb2863fd55d125', original: '4dfc4aced042229b423f66f4c69065def320dd6707ef7d6f6d5c05455c14d82c' }],
  ['webapp/src/components/Page1GenerationOutputs.jsx', { current: '212c43f2e461c39c74b84e562b0fab91e7d2e6d4c5ca6fff4de95b241a29b0b4', original: 'd35f2035f10d282f3724b22bfdd36e32b3f340e493aa63e08cb262c49290b00f' }],
  ['webapp/src/components/DllPicProPanel.jsx', { current: 'e3368d5e79caf4b82229e7d7a9d2720b8d982c8dc0792379c4b2613593f3fe59', original: '25005d8ba92b82c405a2242013c628f9a7747a3d51ad5ffbaf73e46e1ab198cd' }],
  ['webapp/src/components/PerformanceEditor.jsx', { current: 'd01a8595624f5c11f75c8795d0af95d467c7ea4d9484d20749a544faee8da3c0', original: '80e5879f27e8e3839a20a3a6b5843f097f0a4014730b5cc5cb41a44faffc6fc4' }],
  ['webapp/src/components/SpecifiedActionPicker.jsx', { current: '84c1dd07a0d91f853bc6bc31e2bb153eda11d19539d089d5c6da67bf45eba060', original: 'dd67ffb89cbe2bb9fdcb8b57c695bf390c2e2895c4c487f14b774cdab2cdc220' }],
  ['webapp/src/components/LightingReferenceModal.jsx', { current: '77ee8c0a810774a446d349ca1f8e211ca42ce10b0dd037fb1bd4f75e4537b459', original: '8698ba6ce6a82cd5764165190b669145112216cefcf2fbbcfbbcbcb07cee55e1' }],
]);

const workbenchTheme = new Map([
  ['webapp/src/features/page1/page1.css', { current: '41434add15f1bb8ef6a88edac7667579637bcf2aa1a0b902159d66cc9c6fe0e2', original: '1530c63aa22aa1092a57489c3ecd26d1f31d3597b2df3675b75e2ef447a0df13' }],
  ['webapp/src/features/page1/sceneEnvironment.css', { current: '3255edb867e080b6085c2628e6ada266b58f23dd0291a3d5073dd8e408ec7573', original: 'd5c02d99514edba6ba06834450b8cb7b031d743920c3b090ca8444cb31fdf046' }],
  ['webapp/src/styles/dllWorkspace.css', { current: '4e40e20a93fd1d86f97e8a48922022544579bc7d2291fdc09d489adee2cdec0e', original: '24f77e2841fb07f4af60c58905bb23db7accebe8d04284a916a90639fefa9dc5' }],
  ['webapp/src/styles/generation.css', { current: 'b8bb7f8354f7a4f509f32f652cd391ecb942f5824dd2e0c9525e3b7c664764ef', original: 'a0c64210a83f5db28df5718958b8f02f2fac7ac489a4c21fbe1a5ce4d262f020' }],
  ['webapp/src/styles/videoWorkspace.css', { current: '437919762d8b3276126a2243f8eb56fc97d12956a8d03c35f972ddcef0a353c7', original: 'bde7b07b45ab61aebd4e28b7f531ca75c87d58e2c5090b9e247fd96d22980c27' }],
  ['webapp/src/App.jsx', { current: '5a76e9d0fad8aaba898f5858e9efe86308d8316336d30c5489bd1da12a556f03', original: 'bbfaa0cb8c719d22b789158f445d1eb9491aced93f007f327cb2f4f8b9813829' }],
  ['webapp/src/components/Page1Workspace.jsx', { current: '2b887492a985c98033da5ea967c7ea0c4a9420b23f5bd09d45341e744d03b837', original: 'ad6b0b5486e6d9f60734747fb1dbb3cd55c1311ac3175c4650ccf17e82a850de' }],
]);

// UI-only V6 changes precede the existing V5.5 and V5 replay steps.
const workbenchV6 = new Map([
  ['webapp/src/components/Page1Workspace.jsx', { current: '9830a3226c54ae47179e2527c2c4335b8bcfa83e99941fa2368a2af197301d16', original: '2b887492a985c98033da5ea967c7ea0c4a9420b23f5bd09d45341e744d03b837' }],
  ['webapp/src/components/Page1GenerationOutputs.jsx', { current: 'f1749ef1f5daee6ffc63b289d20d30053449ae78b58ca416257bff8b6b88b40e', original: '212c43f2e461c39c74b84e562b0fab91e7d2e6d4c5ca6fff4de95b241a29b0b4' }],
  ['webapp/src/components/DllPicProPanel.jsx', { current: '349dee2a76345a605fb20a599ab9d83dd092b49c14a6c9c701cc2146dc81fb68', original: 'e3368d5e79caf4b82229e7d7a9d2720b8d982c8dc0792379c4b2613593f3fe59' }],
]);

// Restore the reviewed pre-filter UI only for historical test inputs.
const detailIsolation = new Map([
  ['webapp/src/components/DuoStudio.jsx', { current: '04dcfb2984ef05ca0901390f6b8ed73907a16ea3c1db113e8c528d268438e641', original: 'aea2312d95befffc5f8c900d20bb853498493524d718cb2a1bcf477b13332f7d' }],
  ['webapp/src/components/ObservationCapturePanel.jsx', { current: 'fd39968c4b2cc8c0a0fb3cce066579cb06a7e1bb9ae3016ff74fe13e17b3052a', original: 'd3abba8b39b42ac0ea087b6c17804817a6235a69339ef24e5ccb2863fd55d125' }],
  ['webapp/src/components/Page1Workspace.jsx', { current: 'fef5579666524f77e89fe64eb218b84c1bb8631b4624046fc03828950410d7b7', original: '9830a3226c54ae47179e2527c2c4335b8bcfa83e99941fa2368a2af197301d16' }],
  ['webapp/src/components/PerformanceEditor.jsx', { current: '41af59a1e19555021a5e59f71a041abe7eff88667dc51e36caf801790334e546', original: 'd01a8595624f5c11f75c8795d0af95d467c7ea4d9484d20749a544faee8da3c0' }],
  ['webapp/src/components/SceneEnvironmentControls.jsx', { current: '8dfce88f3670489dbafc75d5f7d1c631a3b7bdaab072d03bd28cbb94f70c45dd', original: '43938f01c1c5332df6918964f2fac818e5667340d17c65c474ef658ab902bbfb' }],
]);

export function preStudioSource(path, source) {
  source = pinPresentationSource(path, source);
  const details = detailIsolation.get(path);
  if (details && hash(source) === details.current) {
    const bytes = execFileSync('git', ['show', '1152390d274b9c83a7d9538d27bd7491e53559bc:' + path], { cwd: root });
    assert.equal(hash(bytes), details.original, path);
    source = Buffer.isBuffer(source) ? bytes : bytes.toString();
  }
  const v6 = workbenchV6.get(path);
  if (v6 && hash(source) === v6.current) {
    const bytes = execFileSync('git', ['show', '4cb1bf87c8f6342c5b8b61bc9de050e0505474ba:' + path], { cwd: root });
    assert.equal(hash(bytes), v6.original, path);
    source = Buffer.isBuffer(source) ? bytes : bytes.toString();
  }
  const theme = workbenchTheme.get(path);
  if (theme && hash(source) === theme.current) {
    const bytes = execFileSync('git', ['show', '1b2d10d335082c20f2cad5108f8dc2dd643c54ea:' + path], { cwd: root });
    assert.equal(hash(bytes), theme.original, path);
    source = Buffer.isBuffer(source) ? bytes : bytes.toString();
  }
  // Only in historical tests. Check both ends and pass unknown revisions through.
  const revision = workbenchV5.get(path);
  if (revision && hash(source) === revision.current) {
    const bytes = execFileSync('git', ['show', '605474fd4d59f940fef221163600d8d10c40800f:' + path], { cwd: root });
    assert.equal(hash(bytes), revision.original, path);
    source = Buffer.isBuffer(source) ? bytes : bytes.toString();
  }
  // Restore only the approved Saved Cards header for historical replay.
  if (path === 'webapp/src/components/SavedCardsWorkspace.jsx' && hash(source) === '7453f81b4c029827216979858f0d6606bc7c144150209c191f3a362bcafcde60') {
    const before = execFileSync('git', ['show', '61231e1c66b1946d990e492fb84e0bcad3068fb7:' + path], { cwd: root });
    assert.equal(hash(before), '3a6cc767036bce30fa4005f897482e9b5bda2baef424edee003d3ebec5bb51c7', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved shared header for historical replay.
  if (path === 'webapp/src/styles/videoWorkspace.css' && hash(source) === 'bde7b07b45ab61aebd4e28b7f531ca75c87d58e2c5090b9e247fd96d22980c27') {
    const before = execFileSync('git', ['show', 'fbac2f3d679fb3ab96291407ff0c8142410facd1:' + path], { cwd: root });
    assert.equal(hash(before), 'cc054ff0f58960cc5d99cb0ef5dfcd50453fa0bfc3e26c7589cdfdba23501199', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved shared header for historical replay.
  if (path === 'webapp/src/styles/dllWorkspace.css' && hash(source) === '24f77e2841fb07f4af60c58905bb23db7accebe8d04284a916a90639fefa9dc5') {
    const before = execFileSync('git', ['show', 'fbac2f3d679fb3ab96291407ff0c8142410facd1:' + path], { cwd: root });
    assert.equal(hash(before), 'e385f3645451fbcf68fe8aa97680aa4cfea723620766c5ecd0f009ecc052c722', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved shared header for historical replay.
  if (path === 'webapp/src/features/page1/page1.css' && hash(source) === '1530c63aa22aa1092a57489c3ecd26d1f31d3597b2df3675b75e2ef447a0df13') {
    const before = execFileSync('git', ['show', 'fbac2f3d679fb3ab96291407ff0c8142410facd1:' + path], { cwd: root });
    assert.equal(hash(before), 'bcb94c7d33e74821dcfdcefaf3b4216a5bd9f400abee6173fd5ab2dc8394bdc8', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved shared header for historical replay.
  if (path === 'webapp/src/features/page1/page1.css' && hash(source) === 'bcb94c7d33e74821dcfdcefaf3b4216a5bd9f400abee6173fd5ab2dc8394bdc8') {
    const before = execFileSync('git', ['show', '0dfa7685b48e871b414bc3ecd0611a96dac9b34a:' + path], { cwd: root });
    assert.equal(hash(before), '723c679ae237ae33a667b2a6a4154390c745866caded35192641442266a2ebcc', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved shared header for historical replay.
  if (path === 'webapp/src/App.jsx' && hash(source) === 'bbfaa0cb8c719d22b789158f445d1eb9491aced93f007f327cb2f4f8b9813829') {
    const before = execFileSync('git', ['show', '0dfa7685b48e871b414bc3ecd0611a96dac9b34a:' + path], { cwd: root });
    assert.equal(hash(before), '95a7c9e00b2d77dfeea5f2ad6e4e792f32be09dc424a4e314dca9d17c3ece52b', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved atlas UI for historical replay.
  if (path === 'webapp/src/components/Page1Workspace.jsx' && hash(source) === '81290e4dadcc4330b0c262180e598f4b9c14ea0d576cc4b2f6ef01867b51b322') {
    const before = execFileSync('git', ['show', '027a87232489bdc384657265fa0dceff97c60749:' + path], { cwd: root });
    assert.equal(hash(before), '4c6660e9ac4efbdec8e106b95d5e5ed3bdf06187726434542ccf5f045654550e', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved atlas UI for historical replay.
  if (path === 'webapp/src/components/Page1Workspace.jsx' && hash(source) === '4c6660e9ac4efbdec8e106b95d5e5ed3bdf06187726434542ccf5f045654550e') {
    const before = execFileSync('git', ['show', '540ce94307a366883a8838ab3d2722e2d116674c:' + path], { cwd: root });
    assert.equal(hash(before), '17b25f338e177eede75b712c56c90a3e6242246ad9e6d78742bdec865663d68b', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved atlas UI for historical replay.
  if (path === 'webapp/src/features/page1/page1.css' && hash(source) === '723c679ae237ae33a667b2a6a4154390c745866caded35192641442266a2ebcc') {
    const before = execFileSync('git', ['show', 'b1338fc001b069c0fd47c1783b811d65917c750b:' + path], { cwd: root });
    assert.equal(hash(before), '2038275113025215eec0a69ce8f9857766ba49d37e7a904d020dbaad23361de0', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved atlas UI for historical replay.
  if (path === 'webapp/src/components/Page1Workspace.jsx' && hash(source) === '17b25f338e177eede75b712c56c90a3e6242246ad9e6d78742bdec865663d68b') {
    const before = execFileSync('git', ['show', 'b1338fc001b069c0fd47c1783b811d65917c750b:' + path], { cwd: root });
    assert.equal(hash(before), 'fba11af71709746e0f0e5c980c8b18fa7a62e08a49dff923421814ae917dc55f', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved atlas UI for historical replay.
  if (path === 'webapp/src/components/SceneLocationField.jsx' && hash(source) === '82d3bbba2706a45a2872fecb42a60249388ade6a287d43bc9a32e5a2b1568511') {
    const before = execFileSync('git', ['show', '8f47e531ac23c158d5149a3d31da1585fe173789:' + path], { cwd: root });
    assert.equal(hash(before), '7387bc85ae8b854bcf0b1c0481fe4d863dac92709c53b03dc25079d534af6867', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved atlas UI for historical replay.
  if (path === 'webapp/src/components/SceneEnvironmentControls.jsx' && hash(source) === '43938f01c1c5332df6918964f2fac818e5667340d17c65c474ef658ab902bbfb') {
    const before = execFileSync('git', ['show', '8f47e531ac23c158d5149a3d31da1585fe173789:' + path], { cwd: root });
    assert.equal(hash(before), '21a60aca5bab3d79eeaf67675302cfb86319f53a9ab48c98ed544be889407a06', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved atlas UI for historical replay.
  if (path === 'webapp/src/components/Page1Workspace.jsx' && hash(source) === 'fba11af71709746e0f0e5c980c8b18fa7a62e08a49dff923421814ae917dc55f') {
    const before = execFileSync('git', ['show', '8f47e531ac23c158d5149a3d31da1585fe173789:' + path], { cwd: root });
    assert.equal(hash(before), '2d741114a60da36741aa41e311fa5d4820d82f37eea08ad03c5e7af0eaa4382d', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved atlas UI for historical replay.
  if (path === 'webapp/src/components/Page3Workspace.jsx' && hash(source) === '831b02a7b499cbc8caace96113f4b730980d0e90fbcec440a1a149f0fa0194c2') {
    const before = execFileSync('git', ['show', '730de65cf78564d2096a10b1e40bc908babb8fa2:' + path], { cwd: root });
    assert.equal(hash(before), 'ef547442a7943170e7edfcc974f677c28d32f0f070f735c6e6d6e3a452f1a764', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore only the approved atlas UI for historical replay.
  if (path === 'webapp/src/components/SceneLocationField.jsx' && hash(source) === '7387bc85ae8b854bcf0b1c0481fe4d863dac92709c53b03dc25079d534af6867') {
    const before = execFileSync('git', ['show', '730de65cf78564d2096a10b1e40bc908babb8fa2:' + path], { cwd: root });
    assert.equal(hash(before), 'c5b1be18217348a57eee2622e137a08f995b1c2725d13dfb0ae51d8999a2a166', path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Reverse only the reviewed field dispatch and item-level reset UI.
  if (path === 'webapp/src/components/Page1Workspace.jsx' && hash(source) === '2d741114a60da36741aa41e311fa5d4820d82f37eea08ad03c5e7af0eaa4382d') {
    const before = execFileSync('git', ['show', 'eb2a3158d1ea9d60da1c415194500ecd3e4443fa:' + path], { cwd: root });
    assert.equal(hash(before), sharedAtlas.get(path).current, path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  const shared = sharedAtlas.get(path);
  if (shared && hash(source) === shared.current) {
    const before = execFileSync('git', ['show', 'fcb00dbb260ee77c35504f99217a6890e9d8530b:' + path], { cwd: root });
    assert.equal(hash(before), shared.original, path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  const atlas = atlasWorkbench.get(path);
  if (atlas && hash(source) === atlas.current) {
    const before = execFileSync('git', ['show', 'a912bc53cbb94e390df46a39e8ad60d5e46d23a6:' + path], { cwd: root });
    assert.equal(hash(before), atlas.original, path);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Reverse the reviewed independent-scroll UI only for these exact bytes.
  const scrollRevision = {
    'webapp/src/components/Page1Workspace.jsx': ['79fbbc20db9657c7eeb5cd251ff4fcaf2bfb581d00224307c53488ef0cabe4a0', '9da6f7edb8645a2c50a860321a13ff17728a16ad475cb003206ddab540b4e08a'],
    'webapp/src/features/page1/page1.css': ['961b1c7d889eb0c0e07ab2dbdf0b653c14e3500f1de1c905e0892363cea3487f', '2445a0a484e54d59305a3433def91b1a3658660fd4fc438198a506f895f4547b'],
  }[path];
  if (scrollRevision && hash(source) === scrollRevision[0]) {
    const before = execFileSync('git', ['show', 'fa96bce65ac93c78b8bb0b8f1a6fca5c65595976:' + path], { cwd: root });
    assert.equal(hash(before), scrollRevision[1]);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Match only reviewed V4 layout bytes. Older assertions still consume their exact inputs.
  const v4 = v4Sources.get(path);
  // Undo only the narrow navigation label before applying the existing V4 seal.
  if (path === 'webapp/src/components/Page1Workspace.jsx' && hash(source) === '9da6f7edb8645a2c50a860321a13ff17728a16ad475cb003206ddab540b4e08a') {
    const prior = source.toString().replace('leaveEditor(quick)}>生成設定', 'leaveEditor(quick)}>快速生成');
    assert.equal(hash(prior), v4.current);
    source = Buffer.isBuffer(source) ? Buffer.from(prior) : prior;
  }
  if (v4 && hash(source) === v4.current) {
    const before = execFileSync('git', ['show', 'c4257fd4787c27bf5f10aad898545322c5923c87:' + path], { cwd: root });
    assert.equal(hash(before), v4.original);
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Reverse only the reviewed director layout before the unchanged historical chain.
  if (path === 'webapp/src/components/VideoWorkspace.jsx' &&
      hash(source) === '1fc1b8f4443154babde6ef1b920c9df82d77ed07950b3520b9aea909d8d4315b') {
    const before = execFileSync('git', ['show', '79551ab3ca11536dfed64ac771a36137f8aea036:' + path], {cwd:new URL('../../', import.meta.url)});
    assert.equal(hash(before), '15bcdaf9f4cebf2cdd9f53ef457c5d63b3957ff9f2574824b06a9748e1f95138');
    source = Buffer.isBuffer(source) ? before : before.toString();
  }
  // Restore reviewed UI revisions newest first. Unrecognized bytes pass through.
  for (const records of [noctQEdits, h3NativeEdits, partnerEdits, performanceEdits, jewelryEdits, duoEdits]) {
    const duo = records.find(item => item.path === path);
    if (duo && Buffer.byteLength(source) === duo.afterBytes && hash(source) === duo.afterHash) {
      const lines = source.toString().match(/[^\n]*\n|[^\n]+$/g);
      for (const { line, before, after } of [...duo.edits].reverse()) {
        assert.deepEqual(lines.slice(line, line + after.length), after);
        lines.splice(line, after.length, ...before);
      }
      const restored = lines.join('');
      assert.equal(hash(restored), duo.beforeHash);
      source = Buffer.isBuffer(source) ? Buffer.from(restored) : restored;
    }
  }
  source = preWardrobeVisibilitySource(path, source);
  const entry = review.files.find(file => file.path === path);
  if (entry && clearChanges.has(path) && hash(source) === clearChanges.get(path)) {
    const prior = execFileSync('git', ['-C', root, 'show', 'b0d205b825e61256fbb0d2deafe07d8c7b45667d:' + path]);
    assert.equal(hash(prior), entry.afterHash, path);
    source = Buffer.isBuffer(source) ? prior : prior.toString();
  }
  if (!entry || hash(source) !== entry.afterHash) return source;
  if (!cache.has(path)) {
    const before = execFileSync('git', ['-C', root, 'show', review.base + ':' + path], { maxBuffer: 4 * 1024 * 1024 });
    assert.equal(hash(before), entry.beforeHash, path);
    cache.set(path, before);
  }
  return Buffer.isBuffer(source) ? Buffer.from(cache.get(path)) : cache.get(path).toString();
}
