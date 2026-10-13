// Makes the app icons from the latte photo. Run with: node scripts/make-icons.mjs
import sharp from "sharp"

const source = "public/images/latte.webp"

const icons = [
  { size: 192, file: "public/icons/icon-192.png" },
  { size: 512, file: "public/icons/icon-512.png" },
  // Next.js turns app/apple-icon.png into the <link rel="apple-touch-icon"> tag.
  { size: 180, file: "app/apple-icon.png" },
]

for (const { size, file } of icons) {
  await sharp(source).resize(size, size).png().toFile(file)
  console.log(`Made ${file} (${size}x${size})`)
}
