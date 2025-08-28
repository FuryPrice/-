
    // Demo product data (можешь редактировать)
    const products = [
      { id:1, title:'Угловой диван "Лофт"', category:'sofa', price:199990, short:'Удобный угловой диван, плотная обивка. 3 цвета.' },
      { id:2, title:'Кровать "Сириус" 160x200', category:'bed', price:149990, short:'Прочная каркасная кровать с ортопедическим основанием.' },
      { id:3, title:'Обеденный стол "Милан"', category:'table', price:54990, short:'Стол из массива, 160×90 см, раздвижной.' },
      { id:4, title:'Кожаное кресло "Микс"', category:'chair', price:45990, short:'Комфортное кресло с мягкой спинкой.' },
      { id:5, title:'Шкаф-купе "Гранд" 200см', category:'wardrobe', price:89990, short:'Большой шкаф с зеркальными дверьми.' },
      { id:6, title:'Тумба прикроватная "Нова"', category:'table', price:12990, short:'Компактная тумба с ящиком.' },
      { id:7, title:'Диван-кровать "Комфорт"', category:'sofa', price:119990, short:'Удобный трансформер для гостиной и спальни.' },
      { id:8, title:'Стул "Сканди"', category:'chair', price:7990, short:'Легкий деревянный стул, эргономичный.' }
    ];

    // State
    const cart = {}; // id -> qty

    // Utils
    function formatPrice(n){
      return '₸' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ');
    }

    // Render products
    const grid = document.getElementById('productGrid');
    function renderProducts(list){
      grid.innerHTML = '';
      list.forEach(p=>{
        const el = document.createElement('article');
        el.className = 'card';
        el.innerHTML = `
          <div class="thumb" data-id="${p.id}">${p.title.split(' ')[0]}</div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div class="tag">${p.category}</div>
            <div class="price">${formatPrice(p.price)}</div>
          </div>
          <div class="title">${p.title}</div>
          <div class="muted small">${p.short}</div>
          <div class="card-actions">
            <button class="btn addBtn" data-id="${p.id}">В корзину</button>
            <button class="ghost detailsBtn" data-id="${p.id}">Подробнее</button>
          </div>
        `;
        grid.appendChild(el);
      });

      // listeners
      document.querySelectorAll('.addBtn').forEach(b => b.addEventListener('click', e => {
        addToCart(Number(e.currentTarget.dataset.id));
      }));
      document.querySelectorAll('.detailsBtn').forEach(b => b.addEventListener('click', e => {
        openModal(Number(e.currentTarget.dataset.id));
      }));
      document.querySelectorAll('.thumb').forEach(t => t.addEventListener('click', e => {
        const id = Number(e.currentTarget.dataset.id);
        openModal(id);
      }));
    }

    // Initial render
    renderProducts(products);

    // Search & filters & sort
    const searchInput = document.getElementById('search');
    const clearSearch = document.getElementById('clearSearch');
    const filters = document.querySelectorAll('.filter');
    const sortSelect = document.getElementById('sortSelect');

    let activeFilter = 'all';
    function applyFilters(){
      const q = searchInput.value.trim().toLowerCase();
      let list = products.filter(p => {
        const matchFilter = (activeFilter === 'all') || (p.category === activeFilter);
        const matchQuery = !q || p.title.toLowerCase().includes(q) || p.short.toLowerCase().includes(q);
        return matchFilter && matchQuery;
      });
      // sort
      const sortVal = sortSelect.value;
      if(sortVal === 'price-asc') list.sort((a,b)=>a.price-b.price);
      else if(sortVal === 'price-desc') list.sort((a,b)=>b.price-a.price);
      // popular — keep original order
      renderProducts(list);
    }

    searchInput.addEventListener('input', applyFilters);
    clearSearch.addEventListener('click', ()=>{ searchInput.value=''; applyFilters(); });

    filters.forEach(f=>{
      f.addEventListener('click', ()=> {
        filters.forEach(x=>x.style.background='transparent');
        f.style.background='rgba(43,124,255,0.08)';
        activeFilter = f.dataset.filter;
        applyFilters();
      });
    });
    sortSelect.addEventListener('change', applyFilters);

    // Cart functions
    const cartCount = document.getElementById('cartCount');
    const fabCount = document.getElementById('fabCount');
    const cartPanel = document.getElementById('cartPanel');
    const cartList = document.getElementById('cartList');
    const totalEl = document.getElementById('total');

    function updateCartUI(){
      const qty = Object.values(cart).reduce((s,v)=>s+v,0);
      if(qty>0){
        cartCount.style.display = 'inline-block';
        cartCount.textContent = qty;
        fabCount.style.display = 'inline-block';
        fabCount.textContent = qty;
      } else {
        cartCount.style.display = 'none';
        fabCount.style.display = 'none';
      }
      // update list & total
      renderCartList();
    }

    function addToCart(id){
      cart[id] = (cart[id]||0) + 1;
      updateCartUI();
    }
    function removeFromCart(id){
      delete cart[id];
      updateCartUI();
    }
    function changeQty(id, delta){
      cart[id] = (cart[id]||0) + delta;
      if(cart[id] <= 0) delete cart[id];
      updateCartUI();
    }

    function renderCartList(){
      cartList.innerHTML = '';
      const entries = Object.entries(cart);
      if(entries.length === 0){
        cartList.innerHTML = '<div class="muted" style="padding:10px">Корзина пуста</div>';
        totalEl.textContent = formatPrice(0);
        return;
      }
      let sum = 0;
      entries.forEach(([id,qty])=>{
        const p = products.find(x=>x.id == id);
        const row = document.createElement('div');
        row.className = 'cart-row';
        row.innerHTML = `
          <div>
            <div style="font-weight:700">${p.title}</div>
            <div class="muted small">${formatPrice(p.price)} × ${qty}</div>
          </div>
          <div style="display:flex;gap:6px;align-items:center">
            <button class="ghost" data-action="dec" data-id="${id}">−</button>
            <div class="muted small">${qty}</div>
            <button class="ghost" data-action="inc" data-id="${id}">+</button>
            <button class="ghost" data-action="del" data-id="${id}">✖</button>
          </div>
        `;
        cartList.appendChild(row);
        sum += p.price * qty;
      });
      totalEl.textContent = formatPrice(sum);

      cartList.querySelectorAll('button[data-action]').forEach(btn=>{
        btn.addEventListener('click', e=>{
          const id = Number(e.currentTarget.dataset.id);
          const action = e.currentTarget.dataset.action;
          if(action === 'dec') changeQty(id, -1);
          if(action === 'inc') changeQty(id, +1);
          if(action === 'del') removeFromCart(id);
        });
      });
    }

    // Cart UI toggles
    document.getElementById('cartBtn').addEventListener('click', ()=> {
      cartPanel.style.display = cartPanel.style.display === 'block' ? 'none' : 'block';
    });
    document.getElementById('fabCart').addEventListener('click', ()=> {
      cartPanel.style.display = cartPanel.style.display === 'block' ? 'none' : 'block';
    });
    document.getElementById('closeCart').addEventListener('click', ()=> cartPanel.style.display='none');
    document.getElementById('clearCartBtn').addEventListener('click', ()=> {
      for(const k of Object.keys(cart)) delete cart[k];
      updateCartUI();
    });

    document.getElementById('checkoutBtn').addEventListener('click', ()=> {
      const sum = Object.entries(cart).reduce((s,[id,qty])=>{
        const p = products.find(x=>x.id==id);
        return s + (p ? p.price*qty : 0);
      },0);
      if(sum === 0){
        alert('Корзина пуста — добавьте товары перед оформлением.');
        return;
      }
      // Демонстрационная отправка заказа
      const confirmMsg = `Оформить заказ на сумму ${formatPrice(sum)}?\\n(Демо — дальше можно подключить серверную оплату)`;
      if(confirm(confirmMsg)){
        // очищаем корзину
        for(const k of Object.keys(cart)) delete cart[k];
        updateCartUI();
        cartPanel.style.display = 'none';
        alert('Спасибо! Ваш заказ принят. Менеджер свяжется с вами в ближайшее время.');
      }
    });

    // Product modal
    const modal = document.getElementById('modal');
    function openModal(id){
      const p = products.find(x=>x.id==id);
      if(!p) return;
      document.getElementById('modalThumb').textContent = p.title.split(' ')[0];
      document.getElementById('modalTitle').textContent = p.title;
      document.getElementById('modalCategory').textContent = p.category;
      document.getElementById('modalDesc').textContent = p.short + ' Подробнее: размер, материалы, варианты цвета.';
      document.getElementById('modalPrice').textContent = formatPrice(p.price);
      document.getElementById('modalAdd').onclick = ()=>{ addToCart(p.id); closeModal(); };
      modal.style.display = 'flex';
    }
    function closeModal(){ modal.style.display = 'none'; }
    // close on Esc
    document.addEventListener('keydown', e => { if(e.key === 'Escape') closeModal(); });

    // Accessibility & small UX
    // close cart on outside click
    document.addEventListener('click', (e) => {
      const panel = document.getElementById('cartPanel');
      const cartBtn = document.getElementById('cartBtn');
      if(panel.style.display === 'block' && !panel.contains(e.target) && !cartBtn.contains(e.target) && e.target.id !== 'fabCart') {
        panel.style.display = 'none';
      }
    });

    // Initialize badge
    updateCartUI();

    // Optional: highlight "Все" filter initially
    document.querySelector('.filter[data-filter="all"]').style.background = 'rgba(43,124,255,0.08)';
