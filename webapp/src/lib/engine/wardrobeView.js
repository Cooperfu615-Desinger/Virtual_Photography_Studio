import { COMPANION_ORBIT_ID, isPhoneProp } from './phoneCapture.js';

// Camera height and crop do not rotate a standing person. Quarter views share
// tags with straight views, so resolve the more specific tag first. Left and
// right are the subject's sides, as in the station and carriage camera rules.
const orbitSides = new Map([
  ['camera:拍攝方位-orbit-angle:左前-45-度:2', 'left'],
  ['camera:拍攝方位-orbit-angle:左側-90-度:3', 'left'],
  ['camera:拍攝方位-orbit-angle:左後-135-度:4', 'left'],
  ['camera:拍攝方位-orbit-angle:右後-225-度:6', 'right'],
  ['camera:拍攝方位-orbit-angle:右側-270-度:7', 'right'],
  ['camera:拍攝方位-orbit-angle:右前-315-度:8', 'right'],
]);

const facing = (aspect, side = '') => Object.freeze({ aspect, side });
const unknown = facing('unknown');
const profile = facing('profile');
const front = facing('front');
const rear = facing('rear');
const frontQuarter = facing('front-quarter');

function orbitFacing(orbit) {
  const tags = new Set(orbit?.meta?.tags ?? []);
  const fromFront = tags.has('front_view') || tags.has('front_three_quarter');
  const fromBehind = tags.has('back_view') || tags.has('rear_three_quarter');
  if ([fromFront, fromBehind, tags.has('profile_view')].filter(Boolean).length !== 1) return unknown;
  const side = orbitSides.get(orbit.id);
  if (tags.has('rear_three_quarter')) return facing('rear-quarter', side);
  if (tags.has('front_three_quarter')) return facing('front-quarter', side);
  if (tags.has('profile_view')) return facing('profile', side);
  return fromBehind ? rear : front;
}

function lyingFacing(camera, orientation) {
  const supine = orientation === 'lying-supine';
  const prone = orientation === 'lying-prone';
  if (camera === 'lying-overhead') {
    if (supine) return front;
    if (prone) return rear;
    if (orientation === 'lying-side') return profile;
  }
  if (camera === 'lying-high-side') {
    if (supine) return frontQuarter;
    if (prone) return facing('rear-quarter');
  }
  if (camera === 'lying-surface-level' && (supine || prone)) return profile;
  // Along the body axis, or beside a side-lying person, the named camera
  // alone cannot tell us which side of the clothing is visible.
  return unknown;
}

function headFacing(pose, torso) {
  switch (pose.poseHeadId) {
    case 'head-camera-natural':
    case 'lying-prone-head-toward-camera':
    case 'lying-side-head-toward-camera':
      return front;
    case 'head-over-shoulder':
    case 'head-turned-back-camera':
    case 'head-down-three-quarter':
    case 'head-turned-away':
      return frontQuarter;
    case 'head-away-profile':
      return profile;
    case 'lying-side-head-away':
    case 'lying-prone-head-turned-side':
    case 'lying-supine-head-turned-side':
      return unknown;
    default:
      return torso;
  }
}

// Consume the effective camera and the *resolved* pose for this person.
// Stored locks may describe a paused camera, a rejected gesture or a different
// person. No selection, random draws or inference from the final prompt here.
export function resolveWardrobeView(context = {}, pose = {}) {
  const { orbit, fixedCompositionSet, lyingCamera, lyingActionActive } = context;
  const action = pose ?? {};
  const phone = [action.propId, action.posePropId, action.poseHandId].some(isPhoneProp);
  const independentCamera = phone || context.observationCapture || orbit?.id === COMPANION_ORBIT_ID
    || action.poseHandId === 'selfie-companion-camera-interaction'
    || fixedCompositionSet?.allowsCameraVariation === false;
  let torso = unknown;
  let pelvis = unknown;
  // Only the dedicated lying library suspends the standing camera. Restored
  // composer poses may still render an explicit orbit, even when supine.
  if (lyingActionActive) {
    torso = lyingFacing(lyingCamera?.id, action.poseOrientationId);
    pelvis = torso;
    if (torso.aspect === 'front' && ['lying-body-supine-side-crossed', 'lying-body-supine-side-separated'].includes(action.poseArrangementId)) {
      pelvis = profile;
    }
  } else if (!independentCamera) {
    torso = orbitFacing(orbit);
    if (torso.aspect === 'unknown' && (action.specifiedActionId === 'specified-standing-narrow-side'
        || ['standing-narrow-side', 'kneeling-side', 'squatting-side-low'].includes(action.poseArrangementId))) {
      torso = profile;
    }
    pelvis = action.poseArrangementId === 'standing-back-facing-turn' ? rear : torso;
  }
  return Object.freeze({ torso, pelvis, head: headFacing(action, torso) });
}

export function detailVisibility(view, { location, region }) {
  if (['wrap', 'all', 'neckline'].includes(location)) return 'visible';
  const part = region === 'head' ? view.head
    : ['pelvis', 'legs', 'feet'].includes(region) ? view.pelvis : view.torso;
  if (part.aspect === 'unknown') return 'unknown';
  if (location === 'front' || location === 'back') {
    if (part.aspect === 'profile') return 'partial';
    const facingFront = part.aspect === 'front' || part.aspect === 'front-quarter';
    return (location === 'front') === facingFront ? 'visible' : 'hidden';
  }
  if (location === 'left' || location === 'right' || location === 'side') {
    if (part.side) return location === 'side' || location === part.side ? 'visible' : 'hidden';
    return 'partial';
  }
  return 'unknown';
}
