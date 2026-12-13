// Keyboard and mouse, translated into game actions. Space and the mouse
// button are the same verb all game long — hold to charge, release to cast,
// tap to strike, hold to reel, release to give line — while number keys
// move between spots and single keys open the shop, log and help.

export function attachInput(canvas, actions) {
  let spaceDown = false;
  let mouseDown = false;

  function press() {
    if (!spaceDown && !mouseDown) actions.press();
  }
  function release() {
    if (!spaceDown && !mouseDown) actions.release();
  }
  // Callers run press()/release() BEFORE flipping their own flag, so the
  // guard above sees the other input's state, not their own new one.

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    if (e.code === 'Space') {
      e.preventDefault();
      press();
      spaceDown = true;
    } else if (key === 'enter') actions.confirm();
    else if (key >= '1' && key <= '4') actions.spot(Number(key) - 1);
    else if (key === 'b') actions.toggleShop();
    else if (key === 'l') actions.toggleLog();
    else if (key === 'h') actions.toggleHelp();
    else if (key === 'p' || key === 'escape') actions.pauseOrClose();
    else if (key === 'm') actions.mute();
    else if (key === 'q') actions.cycleBait();
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      spaceDown = false;
      release();
    }
  });

  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousedown', (e) => {
    const pos = canvasPos(e);
    if (actions.click(pos.x, pos.y)) return; // overlay consumed the click
    press();
    mouseDown = true;
  });
  window.addEventListener('mouseup', () => {
    if (mouseDown) {
      mouseDown = false;
      release();
    }
  });
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const t = e.touches[0];
    const pos = canvasPos(t);
    if (actions.click(pos.x, pos.y)) return;
    press();
    mouseDown = true;
  }, { passive: false });
  canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (mouseDown) {
      mouseDown = false;
      release();
    }
  }, { passive: false });
}
