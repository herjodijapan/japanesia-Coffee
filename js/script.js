window.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  const navbar = $('.navbar');
  const navbarListGroup = $('.navbar-list-group');
  const hamburger = $('#hamburger');

  const products = [
    { image: 'kapal selam.jpg', name: 'ペンペック・カパル・セラム', price: 1300, description: '新鮮な魚と卵を使ったパレンバン名物。甘酸っぱいソースと一緒にお楽しみください。' },
    { image: 'sate kambing.jpg', name: 'サテ・カンビン', price: 1100, description: '柔らかい羊肉をインドネシアのスパイスで香ばしく焼き上げました。' },
    { image: 'martabak.jpg', name: 'マルタバック', price: 1250, description: 'チーズやココナッツ、練乳などを楽しめるインドネシアのスイーツ。' },
    { image: 'gayo.jpg', name: 'ガヨコーヒー', price: 350, description: 'アチェ産アラビカ。チョコレートのような甘みと穏やかな酸味が特徴です。' },
    { image: 'wamena.jpg', name: 'ワメナ・パプアコーヒー', price: 400, description: '豊かな香りとまろやかな口当たり。チョコレートやキャラメルの風味。' },
    { image: 'luwak.jpg', name: 'ルワクコーヒー', price: 300, description: 'まろやかな口当たりと奥深い香りを楽しめる特別なコーヒー。' },
    { image: 'flores.jpg', name: 'フローレス・バジャワコーヒー', price: 500, description: '芳醇な香りとチョコレートやキャラメルを思わせる風味。' },
    { image: 'dandang.jpg', name: 'ダンダンティー', price: 350, description: 'ジャスミンの豊かな香りと、バランスのよい味わいのお茶。' },
    { image: 'pagar alam.jpg', name: 'パガーアラムティー', price: 320, description: 'グヌン・デンポ山の麓で育った、香り豊かなお茶。' }
  ];

  const money = value => `¥${Number(value || 0).toLocaleString('ja-JP')}`;
  const safe = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function notify(icon, message) {
    if (window.Swal) {
      Swal.fire({ toast: true, position: 'top-end', icon, title: message, showConfirmButton: false, timer: 1800 });
    } else {
      window.alert(message);
    }
  }

  // Navbar
  const updateNavbar = () => navbar?.classList.toggle('active', window.scrollY > 0);
  updateNavbar();
  window.addEventListener('scroll', updateNavbar);

  hamburger?.addEventListener('click', () => navbarListGroup?.classList.toggle('active'));
  $$('.navbar-list').forEach(link => link.addEventListener('click', () => navbarListGroup?.classList.remove('active')));
  document.addEventListener('click', event => {
    if (navbar && hamburger && !navbar.contains(event.target)) navbarListGroup?.classList.remove('active');
  });

  // Modals
  const modals = $$('.modal');
  $$('.btn-modal').forEach(button => {
    button.addEventListener('click', () => {
      const target = button.dataset.modal;
      modals.forEach(modal => modal.classList.toggle('active', modal.dataset.id === target));
    });
  });
  $$('.btn-modal-close').forEach(button => button.addEventListener('click', () => modals.forEach(modal => modal.classList.remove('active'))));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') modals.forEach(modal => modal.classList.remove('active'));
  });

  // Product cards
  const cardContainer = $('.card-container');
  const productContainer = $('.product-container');

  function renderCards() {
    if (!cardContainer) return;
    cardContainer.innerHTML = products.map((product, index) => `
      <article class="card" data-product-index="${index}">
        <img src="images/${safe(product.image)}" alt="${safe(product.name)}" class="card-image gambar-produk" loading="lazy">
        <h4 class="nama-produk">${safe(product.name)}</h4>
        <h5 class="harga-produk">${money(product.price)}</h5>
        <p>${safe(product.description)}</p>
        <button type="button" class="button button-cart" data-index="${index}">カートに入れる</button>
      </article>
    `).join('');
  }
  renderCards();

  // Shopping cart persistence
  let tasks = [];
  try {
    const stored = JSON.parse(localStorage.getItem('shopping-cart') || '[]');
    tasks = Array.isArray(stored) ? stored.filter(item => item && item.name).map(item => ({
      ...item, price: Number(item.price) || 0, quantity: Math.max(1, Number(item.quantity) || 1)
    })) : [];
  } catch {
    tasks = [];
  }

  const boxContainer = $('.box-container');
  const priceElement = $('.price');
  const cartCount = $('.cart-count');
  const cartBadge = $('.cart-badge');

  function saveCart() {
    try {
      localStorage.setItem('shopping-cart', JSON.stringify(tasks));
    } catch (error) {
      console.error('Cart storage error:', error);
      notify('error', 'カートを保存できませんでした。');
    }
  }

  function renderCart() {
    if (!boxContainer) return;
    if (tasks.length === 0) {
      boxContainer.innerHTML = `<div class="cart-empty"><i class="fa-solid fa-basket-shopping"></i><p>カートに商品がありません。</p><p>お気に入りの商品を追加してください。</p></div>`;
    } else {
      boxContainer.innerHTML = tasks.map((item, index) => `
        <div class="box">
          <div class="box-wrapper">
            <img src="${safe(item.image)}" alt="${safe(item.name)}" class="image">
            <div class="text-wrapper">
              <h4>${safe(item.name)}</h4>
              <span>${money(item.price)}</span>
            </div>
          </div>
          <div class="cart-controls">
            <div class="quantity-control" aria-label="${safe(item.name)}の数量">
              <button type="button" class="quantity-btn quantity-minus" data-index="${index}" aria-label="数量を減らす">−</button>
              <span class="quantity-value">${item.quantity}</span>
              <button type="button" class="quantity-btn quantity-plus" data-index="${index}" aria-label="数量を増やす">＋</button>
            </div>
            <span class="cart-line-total">${money(item.price * item.quantity)}</span>
          </div>
          <button type="button" class="icon-button btn-delete" data-index="${index}" aria-label="${safe(item.name)}を削除"><i class="fa-solid fa-trash-alt"></i></button>
        </div>
      `).join('');
    }

    const quantity = tasks.reduce((sum, item) => sum + item.quantity, 0);
    const total = tasks.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (cartCount) cartCount.textContent = `${quantity} 商品`;
    if (cartBadge) cartBadge.textContent = quantity;
    if (priceElement) priceElement.textContent = money(total);
    saveCart();
  }

  function addToCart(product) {
    const existing = tasks.find(item => item.name === product.name);
    if (existing) existing.quantity += 1;
    else tasks.push({ ...product, quantity: 1 });
    renderCart();
    notify('success', 'カートに追加しました。');
  }

  cardContainer?.addEventListener('click', event => {
    const button = event.target.closest('.button-cart');
    if (!button) return;
    const product = products[Number(button.dataset.index)];
    if (product) addToCart({ ...product, image: `images/${product.image}` });
  });

  boxContainer?.addEventListener('click', async event => {
    const quantityButton = event.target.closest('.quantity-btn');
    if (quantityButton) {
      const index = Number(quantityButton.dataset.index);
      if (!Number.isInteger(index) || !tasks[index]) return;

      if (quantityButton.classList.contains('quantity-plus')) {
        tasks[index].quantity += 1;
      } else if (quantityButton.classList.contains('quantity-minus')) {
        tasks[index].quantity -= 1;

        // 数量が0になったら商品をカートから取り除きます。
        if (tasks[index].quantity <= 0) {
          tasks.splice(index, 1);
        }
      }

      renderCart();
      return;
    }

    const button = event.target.closest('.btn-delete');
    if (!button) return;
    const index = Number(button.dataset.index);
    if (!Number.isInteger(index) || !tasks[index]) return;

    let confirmed = true;
    if (window.Swal) {
      const result = await Swal.fire({
        icon: 'warning', title: '削除しますか？',
        text: 'この商品をカートから削除しますか？',
        showCancelButton: true, confirmButtonText: '削除',
        cancelButtonText: 'キャンセル', confirmButtonColor: '#B58C5E'
      });
      confirmed = result.isConfirmed;
    } else {
      confirmed = window.confirm('商品を削除しますか？');
    }

    if (confirmed) {
      tasks.splice(index, 1);
      renderCart();
      notify('success', '商品を削除しました。');
    }
  });

  renderCart();

  // Live product search
  function renderSearchResults(query = '') {
    if (!productContainer) return;
    const normalized = query.trim().toLocaleLowerCase();
    const matches = products.filter(product => product.name.toLocaleLowerCase().includes(normalized));
    productContainer.innerHTML = matches.length ? matches.map(product => `
      <button type="button" class="box-product" data-name="${safe(product.name)}">
        <img src="images/${safe(product.image)}" alt="" class="image">
        <span class="search-product-info"><strong>${safe(product.name)}</strong><small>${money(product.price)}</small></span>
        <span class="search-add">＋</span>
      </button>
    `).join('') : '<p class="search-empty">該当する商品がありません。</p>';
  }
  const searchInput = $('.search-input');
  searchInput?.addEventListener('input', () => renderSearchResults(searchInput.value));
  renderSearchResults();

  productContainer?.addEventListener('click', event => {
    const row = event.target.closest('.box-product');
    if (!row) return;
    const product = products.find(item => item.name === row.dataset.name);
    if (product) addToCart({ ...product, image: `images/${product.image}` });
  });

  // Checkout: orders are stored in this browser only (no server/payment connection).
  $('.button-checkout')?.addEventListener('click', async () => {
    if (!tasks.length) {
      notify('warning', 'カートに商品がありません。');
      return;
    }

    let confirmed = true;
    if (window.Swal) {
      const result = await Swal.fire({
        icon: 'question', title: 'ご注文の確認',
        text: 'ご注文内容を確定してもよろしいですか？',
        showCancelButton: true, confirmButtonText: 'はい、注文します',
        cancelButtonText: 'キャンセル', confirmButtonColor: '#B58C5E'
      });
      confirmed = result.isConfirmed;
    } else {
      confirmed = window.confirm('注文を確定しますか？');
    }
    if (!confirmed) return;

    try {
      const orders = JSON.parse(localStorage.getItem('cafe-orders') || '[]');
      const safeOrders = Array.isArray(orders) ? orders : [];
      const nextId = safeOrders.reduce((max, order) => Math.max(max, Number(order.id) || 1000), 1000) + 1;
      const order = {
        id: String(nextId),
        createdAt: new Date().toISOString(),
        status: '受付済み',
        items: tasks.map(item => ({ image: item.image, name: item.name, price: item.price, quantity: item.quantity })),
        total: tasks.reduce((sum, item) => sum + item.price * item.quantity, 0)
      };
      const API_URL = "https://script.google.com/macros/s/AKfycbykH7GS4dM65-jqpGeHI3qRqgJ27VpoLxrN-e8HkxUKUERxpYG2yzrGtGt1P18dkcOpeQ/exec";

      for (const item of order.items) {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "text/plain;charset=utf-8"
          },
          body: JSON.stringify({
            nama: "Web Customer",
            menu: item.name,
            jumlah: item.quantity,
            harga: item.price,
            catatan: "Website Order #" + order.id
          })
        });
      
        const result = await response.json();
      
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Order gagal dikirim");
        }
      }
      safeOrders.push(order);
      localStorage.setItem('cafe-orders', JSON.stringify(safeOrders));
      localStorage.setItem('last-order-id', order.id);
      tasks = [];
      renderCart();
      window.location.href = 'respon-pesanan.html';
      } catch (error) {
        console.error('Checkout error:', error);
        notify('error', 'エラー: ' + error.message);
      }
  });

  // Save customer feedback locally on this device (offline demo).
  $('#contactForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const feedback = $('#complaintFeedback');
    try {
      const entries = JSON.parse(localStorage.getItem('japanesia_customer_complaints') || '[]');
      if (!Array.isArray(entries)) throw new Error('Invalid storage');
      const record = {
        id: 'JC-' + Date.now().toString(36).toUpperCase(),
        createdAt: new Date().toISOString(),
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(),
        message: form.elements.message.value.trim(),
        status: '未対応'
      };
      entries.unshift(record);
      localStorage.setItem('japanesia_customer_complaints', JSON.stringify(entries));
      feedback.textContent = '✓ 送信完了！ご意見を保存しました。受付番号：' + record.id;
      feedback.style.display = 'block';
      feedback.style.background = '#d9f5e2';
      feedback.style.color = '#124a2c';
      form.reset();
      feedback.scrollIntoView({behavior:'smooth',block:'nearest'});
    } catch (error) {
      feedback.textContent = '保存できませんでした。ブラウザの保存設定や空き容量をご確認ください。';
      feedback.style.display = 'block';
      feedback.style.background = '#ffe2e2';
      feedback.style.color = '#8b2020';
    }
  });
});
