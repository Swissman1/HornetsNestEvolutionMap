document.addEventListener('DOMContentLoaded', () => {
  const zoomImages = document.querySelectorAll('img.zoomable-map');

  zoomImages.forEach((img) => {
    const zoomLevel = parseFloat(img.dataset.zoom) || 2.5;

    const wrapper = document.createElement('div');
    wrapper.className = 'zoom-placeholder';
    img.parentNode.insertBefore(wrapper, img);
    wrapper.appendChild(img);

    const syncWrapperHeight = () => {
      wrapper.style.height = `${img.offsetHeight}px`;
    };

    if (img.complete) {
      syncWrapperHeight();
    } else {
      img.addEventListener('load', syncWrapperHeight);
    }
    window.addEventListener('resize', syncWrapperHeight);

    img.addEventListener('mousemove', (e) => {
      const rect = wrapper.getBoundingClientRect();
      const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
      const yPercent = ((e.clientY - rect.top) / rect.height) * 100;

      img.classList.add('is-zoomed');
      img.style.transformOrigin = `${xPercent}% ${yPercent}%`;
      img.style.transform = `scale(${zoomLevel})`;
    });

    img.addEventListener('mouseleave', () => {
      img.classList.remove('is-zoomed');
      img.style.transformOrigin = 'center center';
      img.style.transform = 'scale(1)';
    });
  });
});