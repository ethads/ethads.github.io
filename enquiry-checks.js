// Local input feedback only. The browser still submits the original form.
(() => {
  const form = document.querySelector('form[method="POST"]');
  if (!form) return;

  function publicName(host) {
    const labels = host.split('.');
    return host.length <= 253 && labels.length > 1 &&
      labels.every(s => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(s)) &&
      /^(?:[a-z]{2,63}|xn--[a-z0-9-]+)$/i.test(labels.at(-1));
  }

  function webAddress(value) {
    if (/^(?:\/|\\)|^[^/?#]*@/.test(value) || /\\/.test(value)) return false;
    try {
      const u = new URL(/^https?:\/\//i.test(value) ? value : 'https://' + value);
      return !u.username && !u.password && publicName(u.hostname);
    } catch { return false; }
  }

  function phoneNumber(value) {
    const number = value.replace(/\s*(?:ext\.?|x|#)\s*\d{1,6}$/i, '');
    const compact = number.replace(/[\s().-]/g, '');
    return /^\+?\d{6,16}$/.test(compact) || /^(?:13\d{2}|18\d{2}|13)[a-z0-9]{4,12}$/i.test(compact);
  }

  function validate(field) {
    if (field.form !== form || !field.willValidate || typeof field.value !== 'string') return;
    const value = field.value.trim();
    let error = '';
    if (!value) {
      if (field.required && field.value) error = 'Please enter more than spaces.';
    } else if (field.name === 'email') {
      const [local, host, extra] = value.split('@');
      if (!local || !host || extra !== undefined || !publicName(host) || local.length > 64 || value.length > 254 ||
          local.startsWith('.') || local.endsWith('.') || local.includes('..'))
        error = 'Use a complete email address, such as name@example.com.au.';
    } else if (field.name === 'website' && !webAddress(value)) {
      error = 'Enter a website such as example.com.au or paste a full Google Maps or Facebook link.';
    } else if (field.name === 'phone' && !phoneNumber(value)) {
      error = 'Enter a phone number including the area code, or leave this field blank.';
    }
    field.setCustomValidity(error);
  }

  for (const event of ['input', 'change']) form.addEventListener(event, e => validate(e.target));
  form.addEventListener('reset', () => {
    for (const field of form.elements) if (field.willValidate) field.setCustomValidity('');
  });
  form.addEventListener('submit', event => {
    for (const field of form.elements) validate(field);
    if (!form.reportValidity()) event.preventDefault();
  });
})();
