import fs from "fs";
import Jimp from "jimp";

// filterImageFromURL
// Downloads an image from a public URL, filters it and saves it locally.
// Returns the absolute path of the filtered image.
export async function filterImageFromURL(inputURL) {
  const response = await fetch(inputURL, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; image-filter-microservice/1.0)" },
  });
  if (!response.ok) {
    throw new Error(`Could not download image: HTTP ${response.status}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  const photo = await Jimp.read(buffer); // throws if the file is not an image
  const outpath = `/tmp/filtered.${Date.now()}.${Math.floor(Math.random() * 1000)}.jpg`;
  await photo.resize(256, 256).quality(60).greyscale().writeAsync(outpath);
  return outpath;
}

// deleteLocalFiles
// Deletes files from the local disk.
export async function deleteLocalFiles(files) {
  for (const file of files) {
    fs.unlinkSync(file);
  }
}
