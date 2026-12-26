import profiles from './skirtUnderlayerProfiles.json' with { type: 'json' };

export const SKIRT_LIFT_GESTURE_ID = 'gesture-lift-skirt-both';
export const isSkirtLiftGesture = id => id === SKIRT_LIFT_GESTURE_ID;
export const skirtUnderlayerProfile = item => profiles[item?.id] || '';

const liftPhrases = {
  short: 'each hand gripping one side of the front hem of her skirt, both hands lifting the front panel above her hips',
  gathered: 'both hands gathering the front of her skirt into two loose folds, one in each hand, and lifting them above her hips',
  fitted: 'both hands gripping the fitted skirt at two points across the front and sliding the fabric up her thighs to above her hips',
  petticoat: 'each hand gathering both layers at the front of her skirt, lifting the outer skirt and petticoat together above her hips',
};

export const skirtLiftText = item => liftPhrases[skirtUnderlayerProfile(item)] || '';
