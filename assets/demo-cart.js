/* Standalone Demo Cart (no Zid code) */
(function () {
  var items = [];
  var isDone = false;

  var backdrop = document.getElementById("demo-cart-backdrop");
  var drawer = document.getElementById("demo-cart-drawer");
  var bodyEl = document.getElementById("demo-cart-body");
  var footEl = document.getElementById("demo-cart-foot");
  var countPill = document.getElementById("demo-cart-count");
  var totalEl = document.getElementById("demo-cart-total");
  var closeBtn = document.getElementById("demo-cart-close");
  var checkoutBtn = document.getElementById("demo-cart-checkout");
  var headerCartBtn = document.querySelector(".site-header__tool");
  var headerBadge = document.querySelector(".cart-badge");

  function totalCount() {
    return items.reduce(function (sum, it) { return sum + it.qty; }, 0);
  }

  function totalPrice() {
    return items.reduce(function (sum, it) { return sum + it.price * it.qty; }, 0);
  }

  function openCart() {
    render();
    backdrop.classList.add("is-open");
    drawer.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    backdrop.classList.remove("is-open");
    drawer.classList.remove("is-open");
    document.body.style.overflow = "";
    if (isDone) {
      isDone = false;
    }
  }

  function updateBadge() {
    var count = totalCount();
    if (headerBadge) {
      headerBadge.textContent = count > 0 ? String(count) : "";
      headerBadge.classList.toggle("has-items", count > 0);
    }
    if (countPill) {
      countPill.textContent = String(count);
    }
  }

  function render() {
    updateBadge();

    if (isDone) {
      footEl.style.display = "none";
      bodyEl.innerHTML =
        '<div class="demo-cart__done">' +
          '<div class="demo-cart__done-icon">✓</div>' +
          '<h3>تم استلام طلبك بنجاح</h3>' +
          '<p>هذه نسخة تجريبية لعرض تجربة الشراء في متجر «تيلا رزّه». عند التفعيل على المتجر الفعلي يتم الانتقال مباشرة لصفحة الدفع والشحن.</p>' +
          '<button type="button" class="demo-cart__checkout" id="demo-cart-continue">متابعة التصفح</button>' +
        '</div>';
      var cont = document.getElementById("demo-cart-continue");
      if (cont) cont.addEventListener("click", closeCart);
      return;
    }

    if (items.length === 0) {
      footEl.style.display = "none";
      bodyEl.innerHTML =
        '<div class="demo-cart__empty">' +
          '<strong>السلة فاضية حالياً</strong>' +
          '<span>اختر الحجم المناسب من تيلا رزّه وأضفه للسلة.</span>' +
        '</div>';
      return;
    }

    footEl.style.display = "flex";
    totalEl.textContent = totalPrice() + " ر.س";

    bodyEl.innerHTML = items.map(function (it, idx) {
      return (
        '<div class="demo-cart__item">' +
          '<div class="demo-cart__thumb"><img src="' + it.img + '" alt=""></div>' +
          '<div class="demo-cart__info">' +
            '<div class="demo-cart__row">' +
              '<div>' +
                '<p class="demo-cart__name">' + it.name + '</p>' +
                '<span class="demo-cart__size">الحجم: ' + it.size + '</span>' +
              '</div>' +
              '<button type="button" class="demo-cart__remove" data-remove="' + idx + '" aria-label="حذف">×</button>' +
            '</div>' +
            '<div class="demo-cart__controls">' +
              '<div class="demo-cart__qty">' +
                '<button type="button" data-inc="' + idx + '" aria-label="زيادة">+</button>' +
                '<span>' + it.qty + '</span>' +
                '<button type="button" data-dec="' + idx + '" aria-label="نقصان">−</button>' +
              '</div>' +
              '<span class="demo-cart__price">' + (it.price * it.qty) + ' ر.س</span>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    bodyEl.querySelectorAll("[data-inc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = Number(btn.getAttribute("data-inc"));
        items[i].qty += 1;
        render();
      });
    });

    bodyEl.querySelectorAll("[data-dec]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = Number(btn.getAttribute("data-dec"));
        if (items[i].qty > 1) {
          items[i].qty -= 1;
        } else {
          items.splice(i, 1);
        }
        render();
      });
    });

    bodyEl.querySelectorAll("[data-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = Number(btn.getAttribute("data-remove"));
        items.splice(i, 1);
        render();
      });
    });
  }

  function addItem(product) {
    isDone = false;
    var existing = items.find(function (it) { return it.id === product.id; });
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({
        id: product.id,
        name: product.name,
        size: product.size,
        price: product.price,
        img: product.img,
        qty: 1
      });
    }
    openCart();
  }

  document.querySelectorAll("[data-demo-add]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var orig = btn.textContent;
      btn.textContent = "تمت الإضافة ✓";
      setTimeout(function () { btn.textContent = orig; }, 900);
      addItem({
        id: btn.getAttribute("data-id"),
        name: btn.getAttribute("data-name"),
        size: btn.getAttribute("data-size"),
        price: Number(btn.getAttribute("data-price")),
        img: btn.getAttribute("data-img")
      });
    });
  });

  if (headerCartBtn) {
    headerCartBtn.addEventListener("click", function (e) {
      e.preventDefault();
      openCart();
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", closeCart);
  if (backdrop) backdrop.addEventListener("click", closeCart);

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function () {
      items = [];
      isDone = true;
      render();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeCart();
  });

  updateBadge();
})();
