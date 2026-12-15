import {LOW_CAMERA_LABELS, DOWNWARD_CAMERA_LABELS} from './zImageSceneDirection.js';
import {resolveWardrobeView} from './wardrobeView.js';

export function cameraText(angle,bucket) {
  if (angle==='蟲眼視角鏡頭' && ['mediumWaist','cowboyKnee'].includes(bucket)) {
    return 'Lens almost touching the nearer figure at the lower crop edge, looking steeply upward along both women.';
  }
  if (LOW_CAMERA_LABELS.includes(angle)) return 'Looking up at the pair, nearer contours enlarged against the upper background.';
  if (DOWNWARD_CAMERA_LABELS.includes(angle)) return 'Looking down on the pair with the surface beneath them as background.';
  return '';
}

// Only an explicitly authored camera-relative pose overrides the shared orbit.
export function pairViews(s) {
  const tags={reverse:['front_view','back_view'],profile:['front_view','profile_view'],parallel:['front_view','front_view'],silhouette:['profile_view','profile_view']};
  if (!Object.hasOwn(tags,s.action)) return;
  const roles=s.lead==='B'?['B','A']:['A','B'];
  return Object.fromEntries(tags[s.action].map((tag,i)=>[roles[i],resolveWardrobeView({orbit:{meta:{tags:[tag]}}})]));
}
