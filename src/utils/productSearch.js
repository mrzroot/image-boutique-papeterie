function searchKey(value) {
  return String(value ?? "").toLowerCase()
    .replace(/[يى]/g, "ی").replace(/ك/g, "ک")
    .replace(/[۰-۹٠-٩]/g, digit => digit.charCodeAt(0) % 16)
    .replace(/[\u064b-\u065f\u200c\s-]/g, "");
}

export function matchesProduct({ fa, en, sku }, query) {
  const key = searchKey(query);
  return !key || [sku, fa?.title, fa?.subtitle, fa?.description, en?.title, en?.subtitle, en?.description]
    .some(value => searchKey(value).includes(key));
}
