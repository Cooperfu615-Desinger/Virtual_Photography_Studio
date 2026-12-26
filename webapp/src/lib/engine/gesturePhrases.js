// These phrases already own the hand subject. Use the resolved hand and necklace
// layer, never the requested side before hand/prop conflicts have been resolved.
function faceCover(cover, side, fallback, spread = false) {
  const fingers = spread ? 'fingers spread wide' : 'fingers held together';
  switch (cover) {
    case 'features clear': return `her ${side} hand held upright along the outer edge of her cheek, ${fingers}, eyes, nose and mouth clear`;
    case 'partial cover': return `her ${side} hand partly obscuring her ${side} cheek and the corner of her mouth, ${fingers}`;
    case 'one eye covered': return `her ${side} palm covering her ${side} eye, ${fingers}, the other eye visible`;
    case 'eyes visible between fingers': return `her ${side} hand held across her face, fingers spread so that both eyes show through the gaps`;
    default: return fallback;
  }
}

function signPosition({ placeSign, palm }, both) {
  const place = placeSign ? ' ' + placeSign : '';
  if (!palm) return place;
  const front = palm === 'palm forward';
  const surface = both ? (front ? 'palms' : 'backs of both hands') : (front ? 'palm' : 'back of the hand');
  return `${place}, ${surface} facing forward`;
}

const reach = {
  'natural reach': ", at arm's length",
  'near the lens': ', hand close to the lens',
  'dominant in the foreground': ', hand filling the foreground',
};
const intensity = {
  subtle: ', the gesture understated',
  natural: ', the gesture relaxed and natural',
  pronounced: ', the gesture pronounced',
};

function describe(code, s, side, rule) {
  const hand = `her ${side} hand`;
  const pinch = `her ${side} thumb and index finger`;
  const contact = s.touch === 'hovering close' ? 'hovering just short of'
    : s.touch === 'firm contact' ? 'pressed against' : 'lightly touching';
  const where = s.hair ? ' ' + s.hair : '';
  const layer = { neck1: 'first', neck2: 'second', neck3: 'third' }[rule.layer];
  const necklace = layer ? `the ${layer} necklace` : 'her necklace';
  switch (code) {
    case 'A04': return 'both forearms crossed over her chest, each hand resting on the opposite upper arm';
    case 'A05': return `both hands low ${s.wrist === 'behind her back' ? 'behind her back' : 'in front of her body'}, her right hand wrapped around the left wrist crease just above the heel of the hand, left fingers hanging loosely downward`;
    case 'A06': return 'one forearm crossing her waist, palm facing upward to cradle the opposite elbow from below, the supported forearm rising vertically with fingertips at her chin';
    case 'A08': return `her ${side} thumb hooked just inside the ${s.pocket || 'pocket'} opening, the other four fingers resting outside`;

    case 'B01': return `her ${side} index fingertip ${contact} the center of her lower lip, other fingers softly curled below her chin`;
    case 'B02': return `one fingertip of her ${side} hand ${contact} the ${side} corner of her mouth, the rest of the hand clear of her lips`;
    case 'B03': return `her ${side} index finger held vertically against the center of her lips in a hush gesture, other fingers curled below her mouth`;
    case 'B04': return `her ${side} fingertips ${contact} her ${side} cheek, palm angled away from her face`;
    case 'B05': return s.cheekSide === 'palm'
      ? `her ${side} palm resting flat against the side of her cheek, nails facing outward, fingertips extending toward her temple`
      : `the back of her ${side} hand resting lightly against her outer cheekbone, palm facing outward, fingers together beside her temple, wrist clear of her jaw`;
    case 'B06': return faceCover(s.cover, side, `${hand} held vertically over the ${side} half of her face, fingers together, the other half visible`);
    case 'B07': return `the tip of her ${side} index finger touching the tip of her nose, other fingers bent clear of her lips`;
    case 'B08': return faceCover(s.cover, side, `her ${side} palm shielding her ${side} eye, fingers together, the other eye and mouth visible`);
    case 'B09': return `the heel of her ${side} palm beneath the corner of her jaw, supporting her cheek from below, fingers curved along her jawline toward her ear`;

    case 'C01': return `the ends of ${s.bundle || 'a lock'} of hair${where} curling around her ${side} index finger as she twirls them`;
    case 'C03': return `${hand} lifting ${s.bundle || 'a section'} of long hair away from the nape of her neck${where ? ', holding it' + where : ''}`;
    case 'C04': return `her ${side} fingertips smoothing her bangs across her forehead`;
    case 'C05': return 'both hands smoothing her hair at the temples, fingertips on opposite sides of her head';
    case 'C06': return `${hand} sweeping ${s.bundle || 'a section'} of hair${where} to one side in a single motion`;

    case 'D01': return `${hand} forming a V${signPosition(s, false)}, index and middle fingers spread, thumb pinning the ring and little fingers against her palm`;
    case 'D02': return `both hands forming matching V signs${signPosition(s, true)}, index and middle fingers spread on each hand, ring and little fingers tucked under the thumbs`;
    case 'D03': return `her ${side} thumb and index fingertip touching to form a closed OK ring, the other three fingers extended`;
    case 'D04': return `${hand} giving a thumbs-up, thumb pointing straight up above four curled fingers`;
    case 'D05': return `${hand} raised beside her head in a wave, elbow bent, palm facing outward and fingers loosely spread`;
    case 'D06': return `her ${side} fist raised just above shoulder height in a cheering gesture, thumb outside the curled fingers`;
    case 'D07': return 'both index fingers pointing inward, each toward the cheek on its own side, the remaining fingers curled';
    case 'D08': return `her open ${side} palm held just in front of her lips as she blows a kiss, fingertips pointing outward`;
    case 'D09': return `her ${side} palm facing up, index finger curling toward her in a beckoning gesture`;
    case 'D10': return 'both hands raised near her shoulders like cat paws, wrists bent downward and fingers loosely curled inward';

    case 'E01': return `${hand} held flat just above her eyebrows, palm down like a visor shading her eyes`;
    case 'E02': return `her ${side} forearm held horizontally across her brow, elbow bent, wrist near the opposite temple`;
    case 'E03': return faceCover(s.cover, side, `${hand} held in front of her face, fingers fanned apart with visible gaps between them`, true);
    case 'E04': return 'both hands forming a small horizontal rectangular viewfinder directly below her chin, one L at the upper left with index pointing right and thumb down, the opposite L at the lower right with index pointing left and thumb up, each thumb tip touching the opposite index fingertip, remaining three fingers of each hand curled into the palm, elbows out, face clear above the frame';
    case 'E05': return `her ${side} arm reaching toward the lens, fingertips leading and slightly spread${reach[s.depth] || ''}`;
    case 'E08': return `${hand} extended toward the viewer, palm up and fingers open in an invitation to take her hand${reach[s.depth] || ''}`;

    case 'F01': return s.count === 'both'
      ? 'both hands straightening the collar, each thumb and index finger pinching a different collar edge on its own side'
      : `${pinch} lightly pinching one collar edge and straightening it`;
    case 'F02': return 'both hands grasping her jacket lapels at upper chest level, one lapel in each hand';
    case 'F03': return 'one hand pinching and straightening the cuff around the opposite wrist, the other forearm raised and still';
    case 'F04': return `${pinch} holding the pull tab of her zipper, the slider stationary`;
    case 'F05': return `${pinch} pinching a small fold of fabric at the ${side} side of her skirt`;
    case 'F06': return 'both hands holding the drawstrings of her hoodie, one cord in each hand';
    case 'F07': return `her ${side} fingertips smoothing a small wrinkle along the lower hem of her top`;
    case 'F08': return `${pinch} adjusting the strap of her garment where it rests on her ${side} shoulder`;

    case 'G01': return `the tip of her ${side} index finger ${contact} the earring at her ${rule.side || side} earlobe`;
    case 'G02': return `${pinch} gently adjusting the earring at her ${rule.side || side} earlobe`;
    case 'G03': return `${pinch} ${s.grip === 'lifted' ? 'lifting' : 'gently pinching'} the edge of the pendant itself on ${necklace}, the pendant visibly held between the fingertips`;
    case 'G04': return `${pinch} ${s.grip === 'lifted' ? 'lifting' : 'gently pinching'} a short section of ${necklace} chain and drawing it gently outward`;
    case 'G05': return `her ${side} fingertips ${contact} the choker band${layer ? ' in the ' + layer + ' layer of neck jewelry' : ' around her neck'}`;
    case 'G06': return `her ${side} fingertips steadying the outer rim of her glasses near her ${side} temple`;
    case 'G07': return `${pinch} adjusting the fastened belt buckle at the front of her waist`;
    case 'G08': return `her ${side} index finger hooked lightly under a short section of her waist chain`;
    case 'G09': return `${hand} loosely holding the hanging loop of the chain attached to her trousers`;
    case 'G10': return `her ${side} fingertips resting lightly against a visible strand of her body chain`;

    case 'H01': return 'both hands resting flat over her abdomen, one hand laid loosely over the other';
    case 'H02': return 'both hands resting lightly over her eyes, one palm over each eye, nose and mouth clear';
    case 'H03': return 'the arm on her upper side lying along her torso, fingers resting against her outer thigh';
    case 'H04': return 'the fingertips of her upper hand resting lightly against her cheek as she lies on her side';
    case 'H06': return 'her left palm cupping her cheek with the left elbow planted beneath her shoulder, her right arm extended forward along the surface, palm down and fingers spread';
    default: return '';
  }
}

// These details use the short strength labels from the second review batch.
const shortStrength = new Set(['A08','B02','C01','D07','D08','E02','F07','F08','H02']);
export function gesturePhrase(code, details, used, rule) {
  const phrase = describe(code, details, used === 'right' ? 'right' : 'left', rule);
  if (!phrase || !details.strength) return phrase;
  return phrase + (shortStrength.has(code) ? ', ' + details.strength : intensity[details.strength]);
}
