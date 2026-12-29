const WHATSAPP_NUMBER = "966582666224"; // ضع رقم الواتساب بصيغة دولية بدون +
const VAT_RATE = 0.15;

// بيانات تجريبية — يمكنك استبدالها بمنتجاتك الحقيقية لاحقاً
const PRODUCTS = [
  {
    id: 1,
    name: "شوكولاتة ويفر كريسبي – كرتون",
    category: "شوكولاتة",
    unitsPerCarton: 24,
    suggestedRetail: 3.0,
    shelfLife: "10 أشهر",
    speed: "سريع التصريف (كاشير)",
    tiers: [
      { min: 1, max: 4, price: 48.0 },
      { min: 5, max: 19, price: 45.0 },
      { min: 20, max: Infinity, price: 42.0 }
    ]
  },
  {
    id: 2,
    name: "بسكويت كريمة محشي – كرتون",
    category: "بسكويت وويفر",
    unitsPerCarton: 36,
    suggestedRetail: 2.0,
    shelfLife: "12 شهر",
    speed: "يومي للتموينات",
    tiers: [
      { min: 1, max: 4, price: 46.0 },
      { min: 5, max: 19, price: 43.0 },
      { min: 20, max: Infinity, price: 40.0 }
    ]
  },
  {
    id: 3,
    name: "مصاص فواكه متنوع – كرتون",
    category: "حلويات أطفال",
    unitsPerCarton: 48,
    suggestedRetail: 1.0,
    shelfLife: "18 شهر",
    speed: "سريع التصريف (كاشير)",
    tiers: [
      { min: 1, max: 4, price: 30.0 },
      { min: 5, max: 19, price: 28.0 },
      { min: 20, max: Infinity, price: 25.5 }
    ]
  },
  {
    id: 4,
    name: "شوكولاتة مستوردة هبة – كرتون",
    category: "مستورد وهبة",
    unitsPerCarton: 12,
    suggestedRetail: 12.0,
    shelfLife: "8 أشهر",
    speed: "هامش ربح مرتفع",
    tiers: [
      { min: 1, max: 4, price: 102.0 },
      { min: 5, max: 19, price: 96.0 },
      { min: 20, max: Infinity, price: 90.0 }
    ]
  }
];

let cart = [];

const grid = document.getElementById("products-grid");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const cartCount = document.getElementById("cart-count");
const cartDrawer = document.getElementById("cart-drawer");
const overlay = document.getElementById("overlay");
const cartItemsEl = document.getElementById("cart-items");

function getTierPrice(product, qty) {
  const tier = product.tiers.find((t) => qty >= t.min && qty <= t.max);
  return tier ? tier.price : product.tiers[0].price;
}

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const cat = categoryFilter.value;

  const filtered = PRODUCTS.filter((p) => {
    const matchName = p.name.toLowerCase().includes(query);
    const matchCat = cat === "all" || p.category === cat;
    return matchName && matchCat;
  });

  grid.innerHTML = filtered
    .map((p) => {
      const basePrice = p.tiers[0].price;
      const basePriceVat = basePrice * (1 + VAT_RATE);
      const unitCost = basePriceVat / p.unitsPerCarton;

      return `
        <article class="product-card">
          <div>
            <span class="badge">${p.category} • ${p.speed}</span>
            <h3 class="product-title">${p.name}</h3>
            <p class="meta">العدد بالكرتون: ${p.unitsPerCarton} حبة | الصلاحية: ${p.shelfLife}</p>
            <div class="tiers" style="margin-top:10px;">
              ${p.tiers
                .map(
                  (t) =>
                    `<div><span>${t.max === Infinity ? `${t.min}+ كرتون` : `${t.min}-${t.max} كرتون`}</span><strong>${t.price.toFixed(2)} ر.س</strong></div>`
                )
                .join("")}
            </div>
          </div>

          <div>
            <div class="price-box">
              <div>يبدأ الكرتون: <span class="main-price">${basePrice.toFixed(2)} ر.س</span> <small>(قبل الضريبة)</small></div>
              <div class="meta">شامل الضريبة: ${basePriceVat.toFixed(2)} ر.س | تكلفة الحبة: ${unitCost.toFixed(2)} ر.س | مقترح البيع: ${p.suggestedRetail.toFixed(2)} ر.س</div>
            </div>

            <div class="card-actions" style="margin-top:10px;">
              <input type="number" min="1" value="1" id="qty-${p.id}" class="qty-input" />
              <button class="add-btn" onclick="addToCart(${p.id})">إضافة للطلب</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function addToCart(productId) {
  const qtyInput = document.getElementById(`qty-${productId}`);
  const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
  const existing = cart.find((item) => item.id === productId);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: productId, qty });
  }

  updateCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  updateCart();
}

function updateCart() {
  const totalCartons = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = totalCartons;

  let subtotal = 0;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p class="meta">السلة فارغة حالياً.</p>`;
  } else {
    cartItemsEl.innerHTML = cart
      .map((item) => {
        const p = PRODUCTS.find((prod) => prod.id === item.id);
        const unitPrice = getTierPrice(p, item.qty);
        const lineTotal = unitPrice * item.qty;
        subtotal += lineTotal;

        return `
          <div class="cart-item">
            <div>
              <strong>${p.name}</strong>
              <div class="meta">${item.qty} كرتون × ${unitPrice.toFixed(2)} ر.س = ${lineTotal.toFixed(2)} ر.س</div>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${p.id})">حذف</button>
          </div>
        `;
      })
      .join("");
  }

  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;

  document.getElementById("subtotal-amount").textContent = `${subtotal.toFixed(2)} ر.س`;
  document.getElementById("vat-amount").textContent = `${vat.toFixed(2)} ر.س`;
  document.getElementById("total-amount").textContent = `${total.toFixed(2)} ر.س`;
}

function toggleCart(open) {
  cartDrawer.classList.toggle("hidden", !open);
  overlay.classList.toggle("hidden", !open);
}

document.getElementById("open-cart-btn").addEventListener("click", () => toggleCart(true));
document.getElementById("close-cart-btn").addEventListener("click", () => toggleCart(false));
overlay.addEventListener("click", () => toggleCart(false));
searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);

document.getElementById("whatsapp-order-btn").addEventListener("click", () => {
  if (cart.length === 0) {
    alert("أضف منتجاً واحداً على الأقل قبل إرسال الطلب.");
    return;
  }

  const storeName = document.getElementById("store-name").value.trim() || "غير محدد";
  const district = document.getElementById("district").value.trim() || "جدة";

  let lines = [
    "السلام عليكم، طلب جملة جديد:",
    `اسم التموينات: ${storeName}`,
    `الحي: ${district}`,
    "------------------"
  ];

  let subtotal = 0;
  cart.forEach((item) => {
    const p = PRODUCTS.find((prod) => prod.id === item.id);
    const price = getTierPrice(p, item.qty);
    const lineTotal = price * item.qty;
    subtotal += lineTotal;
    lines.push(`- ${p.name} | ${item.qty} كرتون × ${price.toFixed(2)} = ${lineTotal.toFixed(2)} ر.س`);
  });

  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;

  lines.push("------------------");
  lines.push(`قبل الضريبة: ${subtotal.toFixed(2)} ر.س`);
  lines.push(`ضريبة 15%: ${vat.toFixed(2)} ر.س`);
  lines.push(`الإجمالي شامل الضريبة: ${total.toFixed(2)} ر.س`);

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  window.open(url, "_blank");
});

renderProducts();
updateCart();