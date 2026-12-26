export async function downloadCanvas(canvas, fileName) {
  const blob = await new Promise((resolve, reject) => canvas.toBlob((data) => {
    if (data) resolve(data);
    else reject(new Error('PNG encoding failed'));
  }, 'image/png'));
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
