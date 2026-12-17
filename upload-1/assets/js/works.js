/* Kenny Huang portfolio: Additional Works pages. Before/after sliders: the range input sits over the images,
   so dragging, tapping or using the arrow keys moves the handle and reveals more of either image. */
(() => {
  document.querySelectorAll('[data-compare]').forEach((box) => {
    const range = box.querySelector('.compare-range');
    if (!range) return;
    const set = () => box.style.setProperty('--pos', range.value + '%');
    range.addEventListener('input', set);
    set();
  });
})();
