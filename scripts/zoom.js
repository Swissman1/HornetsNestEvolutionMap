document.addEventListener('DOMContentLoaded', () => {
  const zoomImages = document.querySelectorAll('img.zoomable-map');
  if (!zoomImages.length) return;

  const overlay = document.createElement('div');
  overlay.className = 'zoom-center-preview';
  const previewImg = document.createElement('img');
  overlay.appendChild(previewImg);
  document.body.appendChild(overlay);

  zoomImages.forEach((img) => {
    img.style.width = img.dataset.width || '30%';
    const panZoom = parseFloat(img.dataset.zoom) || 2;

    img.addEventListener('mouseenter', () => {
      previewImg.src = img.currentSrc || img.src;
      previewImg.alt = img.alt || '';
      previewImg.style.maxWidth = img.dataset.zoomWidth || '80vw';
      previewImg.style.maxHeight = img.dataset.zoomHeight || '85vh';
      overlay.classList.add('is-visible');
    });

    img.addEventListener('mousemove', (e) => {
      const rect = img.getBoundingClientRect();
      const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
      const yPercent = ((e.clientY - rect.top) / rect.height) * 100;

      previewImg.style.transformOrigin = `${xPercent}% ${yPercent}%`;
      previewImg.style.transform = `scale(${panZoom})`;
    });

    img.addEventListener('mouseleave', () => {
      overlay.classList.remove('is-visible');
      previewImg.style.transform = 'scale(1)';
    });
  });
});