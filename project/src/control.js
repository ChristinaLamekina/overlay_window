(function () {
  const slider = document.getElementById('opacitySlider');
  const valueEl = document.getElementById('opacityValue');
  const cbClickThrough = document.getElementById('cbClickThrough');
  const btnMinimize = document.getElementById('btnMinimize');
  const btnClose = document.getElementById('btnClose');

  function updateOpacity() {
    const v = parseInt(slider.value, 10);
    valueEl.textContent = v;
    if (window.controlAPI && window.controlAPI.setOpacity) {
      window.controlAPI.setOpacity(v);
    }
  }

  slider.addEventListener('input', updateOpacity);
  updateOpacity();

  cbClickThrough.addEventListener('change', function () {
    if (window.controlAPI && window.controlAPI.setIgnoreMouseEvents) {
      window.controlAPI.setIgnoreMouseEvents(this.checked);
    }
  });

  btnMinimize.addEventListener('click', function () {
    if (window.controlAPI && window.controlAPI.minimize) {
      window.controlAPI.minimize();
    }
  });

  btnClose.addEventListener('click', function () {
    if (window.controlAPI && window.controlAPI.close) {
      window.controlAPI.close();
    }
  });
})();
