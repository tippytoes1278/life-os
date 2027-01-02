// The render set: a master (Day 1 look) and a 4 × 4 grid of muscle × body fat.
// Written for one user today (his features are named); a multi-user version would describe these from the photo.
// Words for each level, so the image model draws the same steps every time.
const MUSCLE = {
  40: 'an average build with little visible muscle',
  55: 'an athletic build with decent shoulders and arms',
  70: 'a clearly muscular build with defined arms, broad shoulders and a strong chest',
  85: 'a very muscular fitness-model build with big rounded shoulders, full arms and a wide back',
}
const FAT = {
  15: 'very lean: sharp six-pack abs, visible veins on the arms, defined face',
  28: 'lean: visible abs and obliques, flat stomach',
  40: 'slight softness at the lower belly and love handles, only the upper abs faintly showing',
  55: 'a soft round belly with no ab definition, love handles and a slightly fuller face',
}
const GRID = Object.keys(MUSCLE).flatMap((m) => Object.keys(FAT).map((f) => ({ muscle: Number(m), fat: Number(f) })))

// Two looks to compare; the chosen one is avatar_profile.style
const STYLES = {
  cartoon: 'a single 3D animated movie character in a Pixar-like stylized feature-film look: slightly larger expressive eyes, softly exaggerated friendly proportions, smooth stylized skin with a warm subsurface glow, soft cinematic studio lighting with a gentle rim light',
  real: 'a lifelike digital human, as realistic as a photograph, like the hero of a top-end video game: true-to-life face and body proportions, natural skin texture, real-looking hair, soft even studio lighting',
}
const KEEP = [
  'Someone who knows him must recognise him at once, so copy him from the photos and do not beautify, tidy or slim him',
  'Face: the same face width, cheeks, jaw, eyes, nose, lips and skin tone',
  'Hair: the same curl size and looseness, length, hairline and uneven outline as in the photos; do not round it into a neat ball or make the curls tighter',
  'Facial hair: exactly as short and as sparse as in the photos; if he only has stubble, draw light stubble with the skin showing through, never a beard',
  'Body hair: keep the hair on his chest, stomach, arms and legs as visible as in the photos; never smooth it away',
  'Body: the same shoulder, chest, waist, arm and leg widths and the same softness as in the full-length photo',
  'Tattoo: copy the black tribal tattoo exactly. It covers his own right shoulder, upper arm and upper chest, which is on the left side of the picture when he faces us. Never mirror it, and leave the other arm bare',
  'Keep his rings',
].join('. ')
// The app cuts him off the flat background (frontend/src/lib/cutout.js) and stands him in the same place as the
// built-in Jack, so the pose and the plain background matter.
const FRAME = 'He wears dark grey boxer shorts, standing front-facing, relaxed and confident, arms straight and slightly away from his body, feet shoulder-width apart. Full body from head to feet, centred, filling the height of the picture, on one perfectly flat bright mid-green background (#5FC46B, like a green screen) with no green light on him, no shadow on the floor, no gradient, no text, no other people.'

// Face photos, when there are any, come after the other pictures and decide what his face looks like
const faceNote = (n) => (n ? ` The last ${n === 1 ? 'picture is a close photo' : `${n} pictures are close photos`} of his face: match his face, hair and beard to ${n === 1 ? 'it' : 'them'}, even where this text says otherwise.` : '')

// One picture holding several views of him (front, side, back, face close-ups), used for a trial from old photos
const sheetPrompt = (style) => `The reference picture is a sheet of photos of one man: full length from the front, side and back, and close-ups of his face. Turn him into ${STYLES[style]}. Draw him once, from the front only. ${KEEP}. Body exactly as in the photos, not fitter or slimmer. ${FRAME}`

const masterPrompt = (faces = 0, style = 'cartoon') => `Turn the man in the ${faces ? 'first' : 'reference'} photo into ${STYLES[style]}. ${KEEP}. Body exactly as in the ${faces ? 'first ' : ''}photo.${faceNote(faces)} ${FRAME}`

const bodyPrompt = (muscle, fat, faces = 0, style = 'cartoon') =>
  `The first image is the character sheet for this man in our ${style === 'real' ? 'realistic video game' : 'animated movie'}; the second is a photo of the real man. Draw the same character, same face, hair, beard, tattoo, style and lighting as the first image, but change only his body to ${MUSCLE[muscle]}, with ${FAT[fat]}.${faceNote(faces)} ${FRAME}`

module.exports = { STYLES, GRID, masterPrompt, sheetPrompt, bodyPrompt }
