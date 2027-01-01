/* Preselects the package in the contact form. */
document.querySelectorAll('[data-need]').forEach(link => link.addEventListener('click', () => {
  const option = [...document.querySelectorAll('input[name="need"]')].find(input => input.value === link.dataset.need);
  if (option) {
    option.checked = true;
    option.dispatchEvent(new Event('input', {bubbles: true}));
  }
}));
