export const spriteExtension = 'webp';
const visitSprites = [
  'cloth', 'comb', 'cotton-disc', 'cup', 'cup-empty', 'dental-model',
  'ear', 'eye-model', 'fit-sock', 'flying-doctor', 'forearm', 'hair-portrait', 'heart',
  'knee-bare', 'lint-0', 'lint-1', 'lint-2', 'lung-board', 'lung-left', 'lung-right',
  'nose-sniff', 'patient-seated', 'patient-tall', 'rinse-bottle', 'shoe-pose-heel',
  'shoe-pose-strap', 'shoe-pose-toe', 'shoe-tray', 'side-brush', 'sip-model',
  'snack-apple', 'snack-carrot', 'snack-chew', 'snack-open', 'snack-pear', 'snack-smile',
  'sock', 'sock-dry', 'sock-half', 'sock-loose', 'stethoscope', 'tissue-folded',
  'tissue-used', 'toothpaste-cap', 'toothpaste-tube', 'towel-hook', 'wash-back-cuff',
  'wash-palm-cuff', 'window-close', 'window-sink',
];
const paintedSprites = ['bell', 'dirt', 'germ', 'leaf', 'patch', 'soap', 'tooth-whole'];
const decoded = new Map();
const spritePath = (name, painted) => './assets/' + (painted ? 'painted/' : 'visit/') + name + '.' + spriteExtension;
const backgroundPaths = {
  'room-art': './assets/visit/sunbreak-room.webp',
  'title-art': './assets/visit/clinic-title.webp',
  'exam-art': spritePath('window-close', false),
  'sink-art': spritePath('window-sink', false),
  'palm-art': spritePath('wash-palm-cuff', false),
  'back-hand-art': spritePath('wash-back-cuff', false),
  'tooth-art': spritePath('tooth-whole', true),
  'left-lung-art': spritePath('lung-left', false),
  'right-lung-art': spritePath('lung-right', false),
};

export const clinicImagePaths = [...new Set([
  ...visitSprites.map(name => spritePath(name, false)),
  ...paintedSprites.map(name => spritePath(name, true)),
  ...Object.values(backgroundPaths),
])];
export function clinicSprite(name, painted = false) {
  const path = spritePath(name, painted);
  return decoded.get(path)?.src ?? path;
}
export async function prepareClinicImages(stage, onImage) {
  // Keep the decoded images and their local URLs alive through every round.
  await Promise.all(clinicImagePaths.map(async path => {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Could not load ' + path);
    const image = new Image();
    image.src = URL.createObjectURL(await response.blob());
    try {
      await image.decode();
      decoded.set(path, image);
      onImage();
    } catch (error) {
      URL.revokeObjectURL(image.src);
      throw new Error('Could not decode ' + path, {cause: error});
    }
  }));
  for (const [name, path] of Object.entries(backgroundPaths)) {
    stage.style.setProperty('--' + name, 'url("' + decoded.get(path).src + '")');
  }
}
