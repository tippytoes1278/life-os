// Jack's exercise drawings. Each pose is two key positions; draw.js works out the joints in between.
// Points are [x, y] in a 300 x 208 box, floor at y = 202.
//   hip, sh, foot   where the body is; `to` holds the ones that move
//   a, b            the hand at the start and the end (or `h`: the same, measured from the shoulder)
//   e, ang          for curls and pushdowns: the elbow, and the forearm's angle
//   lb, ab          which way knee and elbow bend
//   w               what he holds; hot: the muscle that glows; gear: the bench or machine; cable: where the cable starts
const STAND = { hip: [150, 112], sh: [150, 54], foot: [150, 196], lb: -1, leg: 42.4 }
const SEAT = { hip: [120, 142], sh: [115, 84], foot: [162, 190], lb: -1 }
const CHAIR = 'M104 160H150M127 160V200M106 200H148'
const CURL = { ...STAND, e: [[154, 88], [156, 87]], ang: [78, -58], hot: 'upper' }
const PULL = { ...SEAT, ab: 1, a: [140, 26], b: [140, 80], hot: 'back', cable: [140, 8], gear: `${CHAIR}M196 200V8H140M176 200H212M138 124H166M152 124V112` }
const LEFT_POST = 'M70 20V200M50 200H92'

export const POSES = {
  // chest
  incline: { hip: [122, 148], sh: [72, 120], foot: [182, 192], lb: -1, ab: 1, a: [90, 108], b: [80, 55], w: 'db', hot: 'chest', gear: 'M42 122L128 170M128 170H156M70 140V200M140 170V200M56 200H156' },
  flat: { hip: [138, 146], sh: [80, 146], foot: [196, 192], lb: -1, ab: 1, a: [96, 130], b: [84, 81], w: 'db', hot: 'chest', gear: 'M44 165H156M66 166V200M140 166V200M54 200H152' },
  chestpress: { ...SEAT, ab: 1, a: [142, 94], b: [178, 88], w: 'grip', hot: 'chest', gear: `${CHAIR}M96 76L102 160M92 30V200M92 30H190M190 30V60`, arm: [190, 60] },
  fly: { ...STAND, ab: 1, a: [168, 113], b: [204, 70], w: 'grip', hot: 'chest', gear: 'M62 20V200M44 200H84', cable: [62, 186], behind: true },
  // back
  pulldown: { ...PULL, w: 'bar' },
  onepull: { ...PULL, w: 'grip' },
  csrow: { hip: [112, 136], sh: [160, 102], foot: [56, 194], lb: 1, ab: 1, a: [162, 166], b: [140, 134], w: 'db', hot: 'back', up: true, gear: 'M118 156L178 114M140 142V200M112 200H170' },
  cablerow: { hip: [96, 156], sh: [94, 98], foot: [170, 168], lb: -1, ab: 1, a: [155, 116], b: [108, 126], w: 'grip', hot: 'back', gear: 'M66 174H150M80 174V200M136 174V200M186 148V190M238 200V20M218 200H256', cable: [238, 122] },
  dbrow: { hip: [106, 104], sh: [160, 90], foot: [104, 196], lb: -1, ab: 1, a: [160, 154], b: [140, 120], w: 'db', hot: 'back', up: true, rest: [196, 142], gear: 'M166 156H250M182 156V200M236 156V200' },
  // shoulders
  cablelat: { front: true, a: [180, 126], b: [233, 76], ab: -1, w: 'grip', hot: 'delt', cable: [70, 188], gear: LEFT_POST, hold: [116, 122] },
  dblat: { front: true, a: [180, 126], b: [233, 76], ab: -1, w: 'db', hot: 'delt', both: true },
  facepull: { ...STAND, e: [[181, 52], [146, 48]], a: [213, 48], b: [168, 36], w: 'grip', hot: 'delt', gear: 'M256 200V16M236 200H276', cable: [256, 44] },
  reardelt: { front: true, a: [184, 90], b: [234, 66], ab: 1, w: 'grip', hot: 'delt', both: true, cable: [30, 62], gear: 'M30 20V200M14 200H50M270 20V200M250 200H286' },
  rotate: { front: true, e: [[178, 98], [178, 98]], a: [152, 101], b: [209, 95], w: 'grip', hot: 'delt', cable: [70, 98], gear: LEFT_POST, hold: [118, 122] },
  // arms
  curl: { ...CURL, w: 'plate' },
  hammer: { ...CURL, w: 'dbv' },
  cablecurl: { ...CURL, ang: [70, -58], w: 'grip', gear: 'M232 200V20M212 200H252', cable: [232, 190] },
  pushdown: { ...STAND, e: [[155, 88], [154, 87]], ang: [-28, 76], w: 'rope', hot: 'upper', gear: 'M232 200V10H198M212 200H252', cable: [198, 12] },
  // legs
  legpress: { hip: [98, 162], sh: [60, 118], foot: [147, 113], to: { foot: [160, 100] }, lb: -1, ab: -1, a: [102, 148], b: [102, 148], toe: 'shin', hot: 'quad', sled: true, gear: 'M38 120L84 178H116M84 178V200M60 200H270M250 200L176 64' },
  squat: { ...STAND, to: { hip: [122, 153], sh: [144, 99] }, ab: 1, h: [[19, 22], [20, 22]], w: 'dbv', hot: 'quad' },
  splitsquat: { hip: [140, 114], sh: [140, 56], foot: [176, 196], back: [97, 192], to: { hip: [137, 149], sh: [139, 91] }, lb: -1, ab: 1, h: [[3, 63], [3, 63]], w: 'db', hot: 'quad' },
  legext: { ...SEAT, hip: [120, 144], sh: [112, 86], foot: [163, 190], to: { foot: [210, 140] }, ab: -1, a: [134, 146], b: [134, 146], toe: 'shin', hot: 'quad', pad: true, gear: `${CHAIR}M94 78L104 160M150 160L164 148` },
  legcurl: { hip: [124, 142], sh: [182, 140], foot: [33, 142], to: { foot: [84, 97] }, lb: -1, ab: 1, a: [218, 172], b: [218, 172], toe: 'shin', hot: 'ham', up: true, pad: true, gear: 'M84 161H206M100 161V200M190 161V200M84 200H206M218 178V200' },
  calf: { ...STAND, leg: 38, hip: [150, 119], sh: [150, 61], foot: [150, 194], to: { hip: [150, 108], sh: [150, 50], foot: [150, 182] }, tiptoe: [162, 192], ab: 1, h: [[4, 63], [4, 63]], w: 'db', hot: 'calf' },
  seatcalf: { hip: [110, 152], sh: [106, 94], foot: [156, 193], to: { foot: [156, 180] }, lb: -1, tiptoe: [168, 192], ab: 1, a: [146, 132], b: [146, 122], w: 'plate', hot: 'calf', gear: 'M92 170H134M113 170V200M94 200H134' },
  rdl: { ...STAND, to: { hip: [124, 124], sh: [172, 92] }, ab: 1, h: [[7, 62], [1, 63]], w: 'db', hot: 'ham' },
  hipthrust: { hip: [134, 178], sh: [90, 142], foot: [192, 196], to: { hip: [148, 146] }, lb: -1, ab: -1, a: [134, 158], b: [148, 126], w: 'plate', hot: 'glute', gear: 'M46 160H92M56 160V200M84 160V200' },
  backext: { hip: [138, 112], sh: [184, 146], foot: [80, 174], to: { sh: [182, 74] }, lb: -1, ab: 1, h: [[-8, 24], [2, 26]], w: 'plate', hot: 'ham', gear: 'M108 150L144 132M126 142V200M56 200H150M64 200L70 162' },
  // abs
  cablecrunch: { hip: [122, 150], sh: [134, 93], foot: [84, 197], to: { sh: [170, 119] }, lb: -1, ab: -1, h: [[20, -20], [22, -4]], w: 'rope', hot: 'abs', cable: [214, 12], gear: 'M240 200V10H214M220 200H260' },
  reversecrunch: { hip: [140, 180], sh: [82, 181], foot: [198, 152], to: { hip: [137, 170], foot: [158, 108] }, lb: -1, ab: 1, a: [134, 192], b: [134, 192], toe: 'shin', hot: 'abs' },
  // at home: a chair, a table, a backpack and bands
  tablepush: { hip: [128, 141], sh: [175, 106], foot: [58, 190], to: { hip: [136, 154], sh: [188, 128] }, lb: 1, leg: 44.4, ab: 1, a: [213, 158], b: [213, 158], hot: 'chest', gear: 'M190 168H280M204 168V200M266 168V200' },
  chairsquat: { ...STAND, to: { hip: [122, 149], sh: [144, 95] }, ab: 1, h: [[44, 34], [58, 18]], hot: 'quad', gear: 'M78 168H124M84 168V200M118 168V200M80 168V112' },
  kickback: { hip: [150, 112], sh: [160, 55], foot: [154, 196], back: [150, 196], to: { foot: [92, 176] }, leg: 42.4, lb: -1, ab: 1, a: [206, 98], b: [206, 98], hot: 'glute', gear: 'M208 106V200M208 160H254M248 160V200' },
  bagdeadlift: { ...STAND, to: { hip: [124, 124], sh: [172, 92] }, ab: 1, h: [[9, 62], [1, 63]], w: 'bag', hot: 'ham' },
  bridge: { hip: [140, 184], sh: [83, 184], foot: [190, 196], to: { hip: [141, 155], sh: [86, 174] }, lb: -1, ab: -1, a: [130, 197], b: [130, 197], up: true, hot: 'glute' },
  bandpushdown: { ...STAND, e: [[155, 88], [154, 87]], ang: [-28, 76], w: 'grip', hot: 'upper', gear: 'M232 200V10M212 200H252', cable: [230, 14] },
  bandpulldown: { ...SEAT, ab: 1, a: [158, 30], b: [142, 82], hot: 'back', cable: [226, 12], gear: `${CHAIR}M230 200V8M210 200H250`, w: 'grip' },
  straightarm: { ...STAND, ab: 1, a: [212, 38], b: [174, 114], hot: 'back', cable: [254, 16], gear: 'M258 200V10M238 200H278', w: 'grip' },
  bandrow: { ...STAND, ab: 1, a: [212, 76], b: [164, 92], hot: 'back', cable: [254, 82], gear: 'M258 200V10M238 200H278', w: 'grip' },
  bandlat: { front: true, a: [180, 126], b: [233, 76], ab: -1, w: 'grip', hot: 'delt', both: true, cable: [150, 198] },
  pullapart: { front: true, a: [170, 82], b: [234, 68], ab: 1, w: 'grip', hot: 'delt', both: true, cable: [150, 80] },
  bagcurl: { ...CURL, w: 'bag' },
  bandcurl: { ...CURL, w: 'grip', cable: [158, 198] },
  deadbug: { hip: [140, 182], sh: [82, 183], foot: [196, 146], back: [192, 144], to: { foot: [228, 182] }, lb: -1, ab: 1, a: [86, 118], b: [32, 152], toe: 'shin', hot: 'abs' },
  calffree: { ...STAND, leg: 38, hip: [150, 119], sh: [150, 61], foot: [150, 194], to: { hip: [150, 108], sh: [150, 50], foot: [150, 182] }, tiptoe: [162, 192], ab: 1, h: [[44, 46], [44, 57]], hot: 'calf', gear: 'M198 112V200M198 164H244M238 164V200' },
}
