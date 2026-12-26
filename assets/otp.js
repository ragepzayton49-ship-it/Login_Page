(function () {
  var boxes = Array.prototype.slice.call(document.querySelectorAll('.code input'));
  var form = document.getElementById('form');
  var helper = document.getElementById('helper');
  var resendBtn = document.getElementById('resend');
  var timerEl = document.getElementById('timer');
  var submit = document.getElementById('submit');
  var seconds = 59;
  var tick = null;

  function value() { return boxes.map(function (b) { return b.value; }).join(''); }

  function refresh() {
    var full = value().length === 6;
    submit.disabled = !full;
    boxes.forEach(function (b) { b.classList.toggle('filled', !!b.value); });
  }

  function startTimer() {
    seconds = 59;
    resendBtn.classList.remove('on');
    timerEl.textContent = 'Resend code in 0:' + String(seconds).padStart(2, '0');
    clearInterval(tick);
    tick = setInterval(function () {
      seconds--;
      if (seconds <= 0) {
        clearInterval(tick);
        timerEl.textContent = 'Didn’t get the code?';
        resendBtn.classList.add('on');
        return;
      }
      timerEl.textContent = 'Resend code in 0:' + String(seconds).padStart(2, '0');
    }, 1000);
  }

  boxes.forEach(function (box, i) {
    box.addEventListener('input', function () {
      box.value = box.value.replace(/\D/g, '').slice(-1);
      if (box.value && i < boxes.length - 1) boxes[i + 1].focus();
      document.querySelector('.code').classList.remove('err');
      helper.textContent = 'Demo screen. Any 6 digits will pass.';
      helper.classList.remove('warn');
      refresh();
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Backspace' && !box.value && i > 0) {
        boxes[i - 1].focus();
        boxes[i - 1].value = '';
        refresh();
      }
      if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); boxes[i - 1].focus(); }
      if (e.key === 'ArrowRight' && i < boxes.length - 1) { e.preventDefault(); boxes[i + 1].focus(); }
    });
    box.addEventListener('paste', function (e) {
      e.preventDefault();
      var text = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 6);
      if (!text) return;
      text.split('').forEach(function (ch, k) { if (boxes[k]) boxes[k].value = ch; });
      boxes[Math.min(text.length, 5)].focus();
      refresh();
    });
    box.addEventListener('focus', function () { box.select(); });
  });

  resendBtn.addEventListener('click', function () {
    startTimer();
    boxes.forEach(function (b) { b.value = ''; });
    refresh();
    helper.textContent = 'A new code was "sent". Demo only.';
    boxes[0].focus();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (value().length !== 6) {
      document.querySelector('.code').classList.add('err');
      helper.textContent = 'Enter all 6 digits first.';
      helper.classList.add('warn');
      return;
    }
    document.body.classList.add('is-done');
  });

  document.getElementById('again').addEventListener('click', function () {
    document.body.classList.remove('is-done');
    boxes.forEach(function (b) { b.value = ''; });
    refresh(); startTimer(); boxes[0].focus();
  });

  startTimer();
  refresh();
})();
