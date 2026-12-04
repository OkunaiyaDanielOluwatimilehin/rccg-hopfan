export function plainText(value: string) {
  if (typeof document === 'undefined') return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const node = document.createElement('div');
  node.innerHTML = value;
  return (node.textContent || '').replace(/\s+/g, ' ').trim();
}

export function devotionalExcerpt(value: string, limit = 180) {
  const text = plainText(value);
  return text.length > limit ? `${text.slice(0, Math.max(0, limit - 3)).trimEnd()}...` : text;
}

export function safeDevotionalHtml(value: string) {
  if (typeof document === 'undefined') return '';
  const root = document.createElement('div');
  root.innerHTML = value;
  root.querySelectorAll('script, style, iframe, object, embed, form, link, meta').forEach((node) => node.remove());
  root.querySelectorAll('*').forEach((node) => {
    [...node.attributes].forEach((attribute) => {
      if (attribute.name.toLowerCase().startsWith('on') || attribute.name === 'style' || /^javascript:/i.test(attribute.value)) node.removeAttribute(attribute.name);
    });
  });
  return root.innerHTML;
}
