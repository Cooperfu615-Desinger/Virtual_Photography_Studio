const { models } = require('./videoModels.json');
const happy = 'Start from the supplied frame. Pace connected beats over the available seconds and reach the end frame only if configured.';
const native = 'Single 5s FL2VA start image. One continuous motion in plain language. No trigger words, tags or second frame.';
const profiles = {
  wan3: 'First frame, prompt extension off. Specify subject and environmental movement then camera explicitly.',
  seedance25: 'Explain the role of Image 1 as visual reference, not a guaranteed opening frame. Time the action.',
  minimaxH3: 'Continuous natural description. With reference video the image is a reference only, otherwise the first frame. No control tags.',
  flux31Video: 'Follow the start frame with a clear camera path and final composition for the selected mode.',
  kling45: 'Relate @Image1 to action and consequence. Mention @Image2 only for an enabled end frame, describing how to reach it.',
  happyWan: happy, happyWanPrime: happy,
  minimaxH3Native: native, pikaH3Flex: native,
};
function profile(key) {
  if (!Object.hasOwn(profiles, key)) throw new Error('model');
  return models[key].label + ': ' + profiles[key];
}
module.exports = { profiles, profile };
