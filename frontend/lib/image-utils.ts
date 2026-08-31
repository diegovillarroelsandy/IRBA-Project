export async function compressImage(
  file: File,
  maxWidth = 1600,
  quality = 0.8,
): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("El archivo seleccionado no es una imagen");
  }

  const bitmap = await createImageBitmap(file);

  const scale = Math.min(1, maxWidth / bitmap.width);

  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("No se pudo procesar la imagen");
  }

  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (!result) {
          reject(new Error("No se pudo comprimir la imagen"));
          return;
        }

        resolve(result);
      },
      "image/webp",
      quality,
    );
  });

  const compressedFile = new File(
    [blob],
    `${file.name.replace(/\.[^.]+$/, "")}.webp`,
    {
      type: "image/webp",
      lastModified: Date.now(),
    },
  );

  if (compressedFile.size >= file.size) {
    return file;
  }
  console.log({
    originalType: file.type,
    originalSizeKB: (file.size / 1024).toFixed(0),
    originalWidth: bitmap.width,
    originalHeight: bitmap.height,
    newWidth: width,
    newHeight: height,
    compressedSizeKB: (compressedFile.size / 1024).toFixed(0),
  });
  return compressedFile;
}
