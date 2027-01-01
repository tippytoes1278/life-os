// Shrinks a photo on the phone so the upload stays small. Returns base64 JPEG without the data: prefix.
export function shrink(file, max = 1280) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(img.src)
      resolve(c.toDataURL('image/jpeg', 0.88).split(',')[1])
    }
    img.onerror = () => reject(new Error("That file isn't an image this phone can read."))
    img.src = URL.createObjectURL(file)
  })
}
