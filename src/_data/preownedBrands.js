import preowned from "./preowned.js";

const seen = new Set();
const brands = [];
for (const item of preowned) {
  const brand = String((item && item.brand) || "").trim();
  if (!brand) continue;
  const key = brand.toLowerCase();
  if (seen.has(key)) continue;
  seen.add(key);
  brands.push(brand);
}
brands.sort((a, b) => a.localeCompare(b));
export default brands;
