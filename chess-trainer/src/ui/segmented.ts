export interface Segmented<T extends string> {
  value(): T;
  set(value: T): void;
}

/** A row of mutually exclusive buttons (radiogroup semantics, arrow keys move the choice). */
export function createSegmented<T extends string>(
  root: HTMLElement,
  label: string,
  options: readonly { value: T; label: string }[],
  initial: T,
  onChange: (value: T) => void,
): Segmented<T> {
  root.classList.add('segmented');
  root.setAttribute('role', 'radiogroup');
  root.setAttribute('aria-label', label);
  let current = initial;
  const buttons = options.map((o) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.textContent = o.label;
    b.dataset.value = o.value;
    b.addEventListener('click', () => choose(o.value));
    b.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const i = (options.findIndex((x) => x.value === current) + step + options.length) % options.length;
      choose(options[i].value);
      buttons[i].focus();
    });
    root.appendChild(b);
    return b;
  });

  function paint(): void {
    for (const b of buttons) {
      const on = b.dataset.value === current;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    }
  }

  function choose(v: T): void {
    if (v === current) return;
    current = v;
    paint();
    onChange(v);
  }

  paint();
  return {
    value: () => current,
    set(v) {
      current = v;
      paint();
    },
  };
}
