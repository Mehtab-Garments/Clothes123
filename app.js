// Mehtab Garments - Main eCommerce & Logic Engine

class AppController {
  constructor() {
    this.cart = [];
    this.wishlist = [];
    this.orders = [
      {
        id: "MEHTAB-1002",
        date: "2026-06-10",
        items: [
          { title: "Gulbahar Embroidered Silk Lawn", qty: 1, size: "M", price: 6850 }
        ],
        subtotal: 6850,
        shipping: 250,
        tax: 342,
        total: 7442,
        payment: "Cash on Delivery",
        status: "delivered"
      },
      {
        id: "MEHTAB-2045",
        date: "2026-06-25",
        items: [
          { title: "Mehrunisa Block Print Pret", qty: 2, size: "S", price: 4950 }
        ],
        subtotal: 9900,
        shipping: 0,
        tax: 495,
        total: 10395,
        payment: "EasyPaisa",
        status: "shipped"
      }
    ];
    this.currentUser = {
      name: "Muhammad Musab",
      email: "muhammadmusabmehtab1@gmail.com",
      phone: "0300-1234567",
      address: "Mehtab Garments Factory Outlet, Tariq Road",
      city: "Karachi",
      province: "Sindh"
    };

    // Filter states
    this.filters = {
      priceRange: 30000,
      category: "all",
      size: "all",
      fabric: "all",
      subcategory: "all",
      searchQuery: ""
    };

    // Active detail item & configuration
    this.activeProduct = null;
    this.selectedColor = null;
    this.selectedSize = null;
    this.selectedQty = 1;
    this.appliedDiscount = 0; // percentage
    this.appliedCouponCode = "";

    // Run core routines
    this.initSession();
    this.initRouter();
    this.initDomElements();
    this.renderHomeViews();
    this.renderCatalog();
    this.bindEvents();
    this.initCanvasEffects();
  }

  // --- INITIALIZE SEED SESSION ---
  initSession() {
    // Load local storage if exists
    if (localStorage.getItem("mehtab_cart")) {
      this.cart = JSON.parse(localStorage.getItem("mehtab_cart"));
    }
    if (localStorage.getItem("mehtab_wishlist")) {
      this.wishlist = JSON.parse(localStorage.getItem("mehtab_wishlist"));
    }
    this.updateBadges();
  }

  updateBadges() {
    const cartCount = document.getElementById("cart-badge-count");
    const wishCount = document.getElementById("wishlist-badge-count");
    
    if (cartCount) {
      cartCount.innerText = this.cart.reduce((sum, item) => sum + item.qty, 0);
    }
    if (wishCount) {
      wishCount.innerText = this.wishlist.length;
    }
  }

  // --- SPA ROUTER SYSTEM ---
  initRouter() {
    const handleRoute = () => {
      let hash = window.location.hash || "#home";
      let viewId = "home-view";
      
      // Reset view flags
      document.querySelectorAll(".view-panel").forEach(panel => panel.classList.add("hidden"));
      document.querySelectorAll(".nav-link").forEach(link => link.classList.remove("active"));
      document.querySelectorAll(".mobile-nav-link").forEach(link => link.classList.remove("active"));

      // Parse routing path
      if (hash === "#catalog-new") {
        viewId = "catalog-view";
        this.filters.category = "all";
        this.filters.subcategory = "New Arrivals";

        const targetLink = document.querySelector(`[data-view="catalog-view"]`);
        if (targetLink) targetLink.classList.add("active");

        this.renderCatalog();
      } else if (hash.startsWith("#catalog")) {
        viewId = "catalog-view";
        const urlParams = new URLSearchParams(hash.split("?")[1] || "");
        this.filters.category = urlParams.get("category") || "all";
        this.filters.subcategory = urlParams.get("sub") || "all";
        
        // Highlight correct navbar link
        const targetLink = document.querySelector(`[data-view="catalog-view"]`);
        if (targetLink) targetLink.classList.add("active");

        this.renderCatalog();
      } else if (hash.startsWith("#product/")) {
        viewId = "details-view";
        const productId = hash.split("/")[1];
        this.openProductDetails(productId);
      } else if (hash === "#tryon-standalone") {
        viewId = "tryon-standalone-view";
        const targetLink = document.querySelector(`[data-view="tryon-standalone-view"]`);
        if (targetLink) targetLink.classList.add("active");
        this.renderStandaloneTryOnSelection();
      } else if (hash === "#about") {
        viewId = "about-view";
        const targetLink = document.querySelector(`[data-view="about-view"]`);
        if (targetLink) targetLink.classList.add("active");
      } else if (hash === "#reviews") {
        viewId = "reviews-view";
        const targetLink = document.querySelector(`[data-view="reviews-view"]`);
        if (targetLink) targetLink.classList.add("active");
        this.renderGlobalReviews();
      } else if (hash === "#contact") {
        viewId = "contact-view";
        const targetLink = document.querySelector(`[data-view="contact-view"]`);
        if (targetLink) targetLink.classList.add("active");
      } else if (hash === "#dashboard") {
        viewId = "dashboard-view";
        this.renderDashboard();
      } else if (hash === "#checkout") {
        viewId = "checkout-view";
        this.renderCheckout();
      } else {
        viewId = "home-view";
        const targetLink = document.querySelector(`[data-view="home-view"]`);
        if (targetLink) targetLink.classList.add("active");
      }

      const activePanel = document.getElementById(viewId);
      if (activePanel) {
        activePanel.classList.remove("hidden");
        activePanel.classList.add("fade-in");
      }
      window.scrollTo(0, 0);
    };

    window.addEventListener("hashchange", handleRoute);
    window.addEventListener("load", handleRoute);
  }

  // --- INITIALIZE GENERAL UI NODES ---
  initDomElements() {
    this.navbar = document.getElementById("navbar");
    this.mobileSidebar = document.getElementById("mobile-sidebar");
    this.sidebarOverlay = document.getElementById("sidebar-overlay");
    this.cartDrawer = document.getElementById("cart-drawer");
    this.cartOverlay = document.getElementById("cart-overlay");
  }

  // --- RENDERING HOMEPAGE FEEDS ---
  renderHomeViews() {
    // 1. Featured Categories
    const catContainer = document.getElementById("featured-categories-container");
    if (catContainer) {
      catContainer.innerHTML = CATEGORIES_DATA.map(cat => `
        <div class="category-card" onclick="window.location.hash='#catalog?category=${encodeURIComponent(cat.name)}'">
          <img src="${cat.image}" alt="${cat.name}">
          <div class="category-card-overlay">
            <h3>${cat.name}</h3>
            <p>${cat.count} items</p>
          </div>
        </div>
      `).join("");
    }

    // 2. New Arrivals Grid
    const newArrivals = PRODUCTS_DATA.filter(p => p.subcategories.includes("New Arrivals"));
    const newContainer = document.getElementById("new-arrivals-grid-container");
    if (newContainer) {
      newContainer.innerHTML = this.generateProductCardsHtml(newArrivals);
    }

    // 3. Best Sellers Grid
    const bestSellers = PRODUCTS_DATA.filter(p => p.subcategories.includes("Best Sellers"));
    const bestContainer = document.getElementById("bestsellers-grid-container");
    if (bestContainer) {
      bestContainer.innerHTML = this.generateProductCardsHtml(bestSellers);
    }
  }

  // --- RENDER DYNAMIC CATALOG PAGE ---
  renderCatalog() {
    const grid = document.getElementById("catalog-products-grid");
    if (!grid) return;

    // Filter logic
    let filtered = [...PRODUCTS_DATA];

    if (this.filters.category && this.filters.category !== "all") {
      filtered = filtered.filter(p => p.category === this.filters.category);
    }

    if (this.filters.subcategory && this.filters.subcategory !== "all") {
      filtered = filtered.filter(p => p.subcategories.includes(this.filters.subcategory));
    }

    if (this.filters.searchQuery) {
      const q = this.filters.searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(q) || 
        p.desc.toLowerCase().includes(q) || 
        p.fabric.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    // Filter by Price range slider
    filtered = filtered.filter(p => {
      const finalPrice = p.discount ? p.price * (1 - p.discount/100) : p.price;
      return finalPrice <= this.filters.priceRange;
    });

    // Filter by Selected Size
    if (this.filters.size && this.filters.size !== "all") {
      filtered = filtered.filter(p => p.sizes.includes(this.filters.size));
    }

    // Filter by Fabric
    if (this.filters.fabric && this.filters.fabric !== "all") {
      filtered = filtered.filter(p => p.fabric.toLowerCase().includes(this.filters.fabric));
    }

    // Sort criteria
    const sortVal = document.getElementById("sort-dropdown")?.value || "popularity";
    if (sortVal === "price-low") {
      filtered.sort((a, b) => this.getProductPrice(a) - this.getProductPrice(b));
    } else if (sortVal === "price-high") {
      filtered.sort((a, b) => this.getProductPrice(b) - this.getProductPrice(a));
    } else if (sortVal === "rating") {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortVal === "newest") {
      // simulated
      filtered.reverse();
    }

    // Update count labels
    const countTxt = document.getElementById("catalog-results-count");
    if (countTxt) {
      countTxt.innerText = `Showing ${filtered.length} elegant garments`;
    }

    grid.innerHTML = this.generateProductCardsHtml(filtered);

    // Re-render check filters inside sidebar to preserve selections
    this.renderFilterCheckboxes();
  }

  getProductPrice(product) {
    return product.discount ? product.price * (1 - product.discount/100) : product.price;
  }

  generateProductCardsHtml(productList) {
    if (productList.length === 0) {
      return `<div style="grid-column: 1/-1; text-align: center; padding: 40px;"><p>No garments match your active filters.</p></div>`;
    }

    return productList.map(p => {
      const isDiscounted = p.discount !== null;
      const finalPrice = isDiscounted ? Math.round(p.price * (1 - p.discount/100)) : p.price;
      const isWish = this.wishlist.includes(p.id) ? "active" : "";

      const badges = [];
      if (p.discount) badges.push(`<span class="badge-tag sale">-${p.discount}%</span>`);
      if (p.subcategories.includes("New Arrivals")) badges.push(`<span class="badge-tag new">New</span>`);
      if (p.subcategories.includes("Best Sellers")) badges.push(`<span class="badge-tag hot">Best</span>`);

      return `
        <div class="product-card" data-id="${p.id}">
          <div class="product-card-visuals">
            <img src="${p.images[0]}" alt="${p.title}" class="product-card-image" onclick="window.location.hash='#product/${p.id}'">
            <img src="${p.images[1] || p.images[0]}" alt="${p.title}" class="product-card-image-secondary" onclick="window.location.hash='#product/${p.id}'">
            
            <div class="product-badges">
              ${badges.join("")}
            </div>

            <button class="product-card-wishlist ${isWish}" onclick="event.stopPropagation(); app.toggleWishlist('${p.id}')" aria-label="Add to Wishlist">
              <i class="fa-solid fa-heart"></i>
            </button>

            <!-- Card Actions -->
            <div class="product-card-actions">
              <button class="product-action-btn btn-try" onclick="event.stopPropagation(); aiTryOnEngine.openQuickModal('${p.id}')" title="AI Virtual Try-On">
                <i class="fa-solid fa-wand-magic-sparkles"></i>
              </button>
              <button class="product-action-btn" onclick="event.stopPropagation(); app.quickAddToCart('${p.id}')" title="Add to Bag">
                <i class="fa-solid fa-bag-shopping"></i>
              </button>
              <button class="product-action-btn" onclick="event.stopPropagation(); app.openQuickView('${p.id}')" title="Quick Details">
                <i class="fa-solid fa-eye"></i>
              </button>
            </div>
          </div>

          <div class="product-card-content">
            <h3 class="product-card-title" onclick="window.location.hash='#product/${p.id}'">${p.title}</h3>
            <span class="product-card-category">${p.category}</span>
            
            <div class="product-card-footer">
              <div class="product-card-price-wrapper">
                <span class="product-card-price ${isDiscounted ? 'discounted' : ''}">Rs. ${finalPrice.toLocaleString()}</span>
                ${isDiscounted ? `<span class="product-card-old-price">Rs. ${p.price.toLocaleString()}</span>` : ""}
              </div>
              <div class="product-card-rating">
                <i class="fa-solid fa-star"></i>
                <span>${p.rating}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  renderFilterCheckboxes() {
    // Categories checkbox list
    const catBox = document.getElementById("category-filter-list");
    if (catBox) {
      const categories = ["all", ...CATEGORIES_DATA.map(c => c.name)];
      catBox.innerHTML = categories.map(cat => {
        const isChecked = this.filters.category === cat;
        return `
          <label class="filter-checkbox-label">
            <input type="checkbox" class="cat-filter-checkbox" value="${cat}" ${isChecked ? 'checked' : ''}>
            ${cat === "all" ? "All Collections" : cat}
          </label>
        `;
      }).join("");
    }

    // Fabric filter list
    const fabricBox = document.getElementById("fabric-filter-list");
    if (fabricBox) {
      const fabrics = [
        { label: "All Fabrics", val: "all" },
        { label: "Pure Pima Lawn", val: "lawn" },
        { label: "Silk & Velvet", val: "velvet" },
        { label: "Raw Silk & Organza", val: "silk" },
        { label: "Karandi Linen", val: "karandi" }
      ];
      fabricBox.innerHTML = fabrics.map(fab => {
        const isChecked = this.filters.fabric === fab.val;
        return `
          <label class="filter-checkbox-label">
            <input type="checkbox" class="fabric-filter-checkbox" value="${fab.val}" ${isChecked ? 'checked' : ''}>
            ${fab.label}
          </label>
        `;
      }).join("");
    }

    // Sizes boxes inside filter panel
    const sizeBox = document.getElementById("size-filter-list");
    if (sizeBox) {
      const sizes = ["all", "XS", "S", "M", "L", "XL"];
      sizeBox.innerHTML = sizes.map(sz => {
        const isActive = this.filters.size === sz;
        return `
          <button class="size-box ${isActive ? 'active' : ''}" style="min-width:36px; height:36px; font-size:0.75rem;" onclick="app.setCatalogSizeFilter('${sz}')">${sz}</button>
        `;
      }).join("");
    }
  }

  setCatalogSizeFilter(size) {
    this.filters.size = size;
    this.renderCatalog();
  }

  // --- OPEN PRODUCT DETAILS PANEL ---
  openProductDetails(productId) {
    const product = PRODUCTS_DATA.find(p => p.id === productId);
    if (!product) return;

    this.activeProduct = product;
    this.selectedColor = product.colors[0];
    this.selectedSize = product.sizes[0];
    this.selectedQty = 1;

    // Load textual views
    const categoryTxt = document.getElementById("details-category-txt");
    const titleTxt = document.getElementById("details-title-txt");
    const ratingVal = document.getElementById("details-rating-val");
    const ratingCount = document.getElementById("details-rating-count-txt");
    const descTxt = document.getElementById("details-desc-txt");
    const priceTxt = document.getElementById("details-price-txt");
    const oldPriceTxt = document.getElementById("details-old-price-txt");
    const discBadge = document.getElementById("details-discount-badge-txt");

    if (categoryTxt) categoryTxt.innerText = product.category;
    if (titleTxt) titleTxt.innerText = product.title;
    if (ratingVal) ratingVal.innerText = product.rating;
    if (ratingCount) ratingCount.innerText = `(${product.reviewsCount} Reviews)`;
    if (descTxt) descTxt.innerText = product.desc;

    // Load price values
    const finalPrice = product.discount ? Math.round(product.price * (1 - product.discount/100)) : product.price;
    if (priceTxt) priceTxt.innerText = `Rs. ${finalPrice.toLocaleString()}`;
    
    if (product.discount) {
      if (oldPriceTxt) {
        oldPriceTxt.innerText = `Rs. ${product.price.toLocaleString()}`;
        oldPriceTxt.classList.remove("hidden");
      }
      if (discBadge) {
        discBadge.innerText = `-${product.discount}% OFF`;
        discBadge.classList.remove("hidden");
      }
      if (priceTxt) priceTxt.classList.add("discounted");
    } else {
      if (oldPriceTxt) oldPriceTxt.classList.add("hidden");
      if (discBadge) discBadge.classList.add("hidden");
      if (priceTxt) priceTxt.classList.remove("discounted");
    }

    // Set stock warning status
    const stockTxt = document.getElementById("details-stock-status-txt");
    if (stockTxt) {
      if (product.stock <= 5) {
        stockTxt.innerText = `Only ${product.stock} left in stock!`;
        stockTxt.className = "details-stock-status low-stock";
      } else {
        stockTxt.innerText = "In Stock";
        stockTxt.className = "details-stock-status in-stock";
      }
    }

    // Render colors bubbles
    const bubbles = document.getElementById("details-color-bubbles");
    if (bubbles) {
      bubbles.innerHTML = product.colors.map(col => `
        <div class="color-bubble ${col.name === this.selectedColor.name ? 'active' : ''}" style="background-color: ${col.hex}" title="${col.name}" onclick="app.setDetailsColor('${col.name}')"></div>
      `).join("");
    }

    // Render size boxes
    const boxes = document.getElementById("details-size-boxes");
    if (boxes) {
      boxes.innerHTML = product.sizes.map(sz => `
        <button class="size-box ${sz === this.selectedSize ? 'active' : ''}" onclick="app.setDetailsSize('${sz}', this)">${sz}</button>
      `).join("");
    }

    // Set fabric properties table
    const fabricTable = document.getElementById("details-fabric-table");
    if (fabricTable) {
      fabricTable.innerHTML = Object.entries(product.details).map(([key, val]) => `
        <tr style="border-bottom: 1px solid rgba(27,67,50,0.05);">
          <td style="padding:10px 0; font-weight:600; color:var(--color-forest);">${key}:</td>
          <td style="padding:10px 0; text-align:right; color:var(--color-gray-dark);">${val}</td>
        </tr>
      `).join("");
    }

    // Setup thumbnails images and 360 views trigger
    const mainImg = document.getElementById("details-main-image");
    if (mainImg) mainImg.src = product.images[0];

    const thumbContainer = document.getElementById("details-thumbnails-container");
    if (thumbContainer) {
      thumbContainer.innerHTML = product.images.map((img, idx) => `
        <div class="details-thumb ${idx === 0 ? 'active' : ''}" onclick="app.setDetailsThumb(this, '${img}')">
          <img src="${img}" alt="Preview thumbnail">
        </div>
      `).join("");
    }

    // Load initial reviews inside details view
    this.renderProductReviews();

    // Hook up details Try-On CTA trigger
    const tryCta = document.getElementById("details-tryon-btn-cta");
    if (tryCta) {
      tryCta.onclick = () => {
        aiTryOnEngine.openQuickModal(product.id);
      };
    }
  }

  setDetailsColor(colorName) {
    const colorObj = this.activeProduct.colors.find(c => c.name === colorName);
    if (!colorObj) return;
    this.selectedColor = colorObj;

    // re-add active bubble border
    document.querySelectorAll("#details-color-bubbles .color-bubble").forEach(b => b.classList.remove("active"));
    const activeBubble = document.querySelector(`#details-color-bubbles .color-bubble[title="${colorName}"]`);
    if (activeBubble) activeBubble.classList.add("active");
  }

  setDetailsSize(size, buttonElem) {
    this.selectedSize = size;
    document.querySelectorAll("#details-size-boxes .size-box").forEach(b => b.classList.remove("active"));
    const target = buttonElem || (typeof event !== "undefined" ? event.target : null);
    if (target) target.classList.add("active");
  }

  setDetailsThumb(thumbElem, imgUrl) {
    document.querySelectorAll("#details-thumbnails-container .details-thumb").forEach(t => t.classList.remove("active"));
    thumbElem.classList.add("active");

    const mainImg = document.getElementById("details-main-image");
    if (mainImg) mainImg.src = imgUrl;
  }

  // --- 360 PRODUCT VIEW INTERACTION ---
  setup360View() {
    if (!this.activeProduct) return;
    const container = document.getElementById("details-main-image-container");
    const mainImg = document.getElementById("details-main-image");
    if (!container || !mainImg) return;

    let isDragging = false;
    let startX = 0;
    let currentImageIndex = 0;
    const imageCount = this.activeProduct.images.length;

    const onStart = (e) => {
      isDragging = true;
      startX = e.pageX || e.touches[0].pageX;
      container.style.cursor = "grabbing";
    };

    const onMove = (e) => {
      if (!isDragging) return;
      const x = e.pageX || e.touches[0].pageX;
      const deltaX = x - startX;
      
      // Calculate rotation frames index based on drag amount
      if (Math.abs(deltaX) > 40) {
        if (deltaX > 0) {
          currentImageIndex = (currentImageIndex + 1) % imageCount;
        } else {
          currentImageIndex = (currentImageIndex - 1 + imageCount) % imageCount;
        }
        mainImg.src = this.activeProduct.images[currentImageIndex];
        
        // Highlight corresponding preview thumb
        const thumbs = document.querySelectorAll("#details-thumbnails-container .details-thumb");
        thumbs.forEach(t => t.classList.remove("active"));
        if (thumbs[currentImageIndex]) thumbs[currentImageIndex].classList.add("active");

        startX = x; // Reset pivot point
      }
    };

    const onEnd = () => {
      isDragging = false;
      container.style.cursor = "crosshair";
    };

    container.addEventListener("mousedown", onStart);
    container.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onEnd);

    container.addEventListener("touchstart", onStart);
    container.addEventListener("touchmove", onMove);
    container.addEventListener("touchend", onEnd);
  }

  // --- RENDER DYNAMIC REVIEWS FOR INDIVIDUAL PRODUCT ---
  renderProductReviews() {
    const list = document.getElementById("product-reviews-list");
    if (!list) return;

    const summaryTotal = document.getElementById("review-summary-total-count");
    if (summaryTotal) summaryTotal.innerText = this.activeProduct.reviews.length;

    if (this.activeProduct.reviews.length === 0) {
      list.innerHTML = `<p style="text-align: center; color:var(--color-gray-dark);">No reviews posted for this dress yet. Be the first to leave your feedback!</p>`;
      return;
    }

    list.innerHTML = this.activeProduct.reviews.map(rev => {
      const starsHtml = Array.from({ length: 5 }, (_, i) => `
        <i class="fa-${i < rev.rating ? 'solid' : 'regular'} fa-star"></i>
      `).join("");

      const repliesHtml = rev.replies.map(rep => `
        <div class="review-reply-card">
          <div class="reply-author">${rep.author}</div>
          <p>${rep.content}</p>
        </div>
      `).join("");

      return `
        <div class="review-item-card" data-rev-id="${rev.id}">
          <div class="review-user-row">
            <div class="review-user-info">
              <div class="review-user-avatar">${rev.userName.charAt(0)}</div>
              <div>
                <div class="review-user-name">${rev.userName} ${rev.verified ? `<span class="review-verified-badge"><i class="fa-solid fa-circle-check"></i> Verified Purchase</span>` : ""}</div>
                <div class="review-stars">${starsHtml}</div>
              </div>
            </div>
            <span class="review-date">${rev.date}</span>
          </div>

          <p class="review-text">${rev.content}</p>

          <div class="review-actions">
            <button class="review-action-btn" onclick="app.likeReview('${rev.id}')"><i class="fa-solid fa-thumbs-up"></i> Helpful (${rev.likes})</button>
            <button class="review-action-btn" onclick="app.replyToReviewPrompt('${rev.id}')"><i class="fa-solid fa-reply"></i> Reply</button>
          </div>

          ${rev.replies.length > 0 ? `<div class="review-replies">${repliesHtml}</div>` : ""}
        </div>
      `;
    }).join("");
  }

  likeReview(reviewId) {
    const rev = this.activeProduct.reviews.find(r => r.id === reviewId);
    if (rev) {
      rev.likes++;
      this.renderProductReviews();
    }
  }

  replyToReviewPrompt(reviewId) {
    const replyText = prompt("Type your support/customer reply to this review:");
    if (!replyText) return;
    
    const rev = this.activeProduct.reviews.find(r => r.id === reviewId);
    if (rev) {
      rev.replies.push({
        author: "Mehtab Support",
        content: replyText
      });
      this.renderProductReviews();
    }
  }

  renderGlobalReviews() {
    const board = document.getElementById("global-reviews-board");
    if (!board) return;

    // Collect all reviews from database
    let allReviews = [];
    PRODUCTS_DATA.forEach(p => {
      p.reviews.forEach(r => {
        allReviews.push({ ...r, productTitle: p.title });
      });
    });

    board.innerHTML = allReviews.map(rev => {
      const starsHtml = Array.from({ length: 5 }, (_, i) => `
        <i class="fa-${i < rev.rating ? 'solid' : 'regular'} fa-star"></i>
      `).join("");

      return `
        <div class="review-item-card">
          <div class="review-user-row">
            <div class="review-user-info">
              <div class="review-user-avatar">${rev.userName.charAt(0)}</div>
              <div>
                <h4 class="review-user-name">${rev.userName}</h4>
                <div class="review-stars">${starsHtml}</div>
              </div>
            </div>
            <span class="review-date">${rev.date}</span>
          </div>
          <p class="review-text">${rev.content}</p>
          <div style="font-size:0.8rem; color:var(--color-gold); font-weight:600;"><i class="fa-solid fa-bag-shopping"></i> Dress: ${rev.productTitle}</div>
        </div>
      `;
    }).join("");
  }

  // --- CART SYSTEMS ---
  quickAddToCart(productId) {
    const product = PRODUCTS_DATA.find(p => p.id === productId);
    if (!product) return;

    this.addToCartInternal(product, product.sizes[0], product.colors[0].name, 1);
    alert(`🛍️ Added 1 x ${product.title} to your Shopping Bag!`);
  }

  addToCartInternal(product, size, color, qty) {
    const existing = this.cart.find(item => item.id === product.id && item.size === size && item.color === color);
    if (existing) {
      existing.qty += qty;
    } else {
      this.cart.push({
        id: product.id,
        title: product.title,
        price: product.discount ? Math.round(product.price * (1 - product.discount/100)) : product.price,
        image: product.images[0],
        size: size,
        color: color,
        qty: qty
      });
    }

    localStorage.setItem("mehtab_cart", JSON.stringify(this.cart));
    this.updateBadges();
    this.renderCartItems();
  }

  renderCartItems() {
    const list = document.getElementById("cart-items-list-container");
    if (!list) return;

    if (this.cart.length === 0) {
      list.innerHTML = `
        <div class="cart-empty-message">
          <i class="fa-solid fa-bag-shopping"></i>
          <p>Your Shopping Bag is empty.</p>
        </div>
      `;
      this.updateCartInvoice(0);
      return;
    }

    list.innerHTML = this.cart.map((item, index) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.title}" class="cart-item-img">
        <div class="cart-item-info">
          <div>
            <h4 class="cart-item-title">${item.title}</h4>
            <p class="cart-item-meta">Size: ${item.size} | Color: ${item.color}</p>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="cart-item-price">Rs. ${item.price.toLocaleString()}</span>
            <div class="quantity-control" style="padding: 2px;">
              <button class="quantity-btn" style="width:24px; height:24px; font-size:0.9rem;" onclick="app.updateCartQty(${index}, -1)">-</button>
              <span class="quantity-val" style="width:20px;">${item.qty}</span>
              <button class="quantity-btn" style="width:24px; height:24px; font-size:0.9rem;" onclick="app.updateCartQty(${index}, 1)">+</button>
            </div>
          </div>
        </div>
        <button class="cart-item-remove" onclick="app.removeCartItem(${index})"><i class="fa-solid fa-trash-can"></i></button>
      </div>
    `).join("");

    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    this.updateCartInvoice(subtotal);
  }

  updateCartQty(index, delta) {
    if (this.cart[index]) {
      this.cart[index].qty += delta;
      if (this.cart[index].qty <= 0) {
        this.cart.splice(index, 1);
      }
      localStorage.setItem("mehtab_cart", JSON.stringify(this.cart));
      this.updateBadges();
      this.renderCartItems();
    }
  }

  removeCartItem(index) {
    this.cart.splice(index, 1);
    localStorage.setItem("mehtab_cart", JSON.stringify(this.cart));
    this.updateBadges();
    this.renderCartItems();
  }

  updateCartInvoice(subtotal) {
    const subtotalTxt = document.getElementById("cart-subtotal-val");
    const discountRow = document.getElementById("cart-discount-row");
    const discountTxt = document.getElementById("cart-discount-val");
    const deliveryTxt = document.getElementById("cart-delivery-val");
    const grandTxt = document.getElementById("cart-grand-total-val");

    if (!subtotalTxt) return;

    subtotalTxt.innerText = `Rs. ${subtotal.toLocaleString()}`;

    // Delivery charges: Free over 5000, else 250
    let delivery = subtotal >= 5000 || subtotal === 0 ? 0 : 250;
    if (deliveryTxt) {
      deliveryTxt.innerText = delivery === 0 ? "FREE" : `Rs. ${delivery}`;
    }

    // Coupon discount logic
    let discountVal = 0;
    if (this.appliedDiscount > 0) {
      discountVal = Math.round(subtotal * (this.appliedDiscount / 100));
      if (discountRow && discountTxt) {
        discountTxt.innerText = `-Rs. ${discountVal.toLocaleString()}`;
        discountRow.style.display = "flex";
      }
    } else {
      if (discountRow) discountRow.style.display = "none";
    }

    const grandTotal = subtotal - discountVal + delivery;
    if (grandTxt) {
      grandTxt.innerText = `Rs. ${grandTotal.toLocaleString()}`;
    }
  }

  applyCoupon() {
    const input = document.getElementById("cart-coupon-input");
    if (!input) return;
    const code = input.value.trim().toUpperCase();

    if (code === "MEHTAB10") {
      this.appliedDiscount = 10;
      this.appliedCouponCode = "MEHTAB10";
      alert("🎟️ Coupon applied! 10% discount has been subtracted from your subtotal.");
    } else if (code === "LAWNSALE") {
      this.appliedDiscount = 15;
      this.appliedCouponCode = "LAWNSALE";
      alert("🎟️ Coupon applied! Special 15% Lawn season discount applied.");
    } else {
      alert("⚠️ Invalid Coupon Code. Try using 'MEHTAB10' or 'LAWNSALE'.");
      this.appliedDiscount = 0;
      this.appliedCouponCode = "";
    }

    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    this.updateCartInvoice(subtotal);
  }

  // --- CHECKOUT SUB-SYSTEM ---
  renderCheckout() {
    const summaryList = document.getElementById("checkout-items-summary-list");
    if (!summaryList) return;

    if (this.cart.length === 0) {
      summaryList.innerHTML = `<p>No items in cart</p>`;
      window.location.hash = "#home";
      return;
    }

    summaryList.innerHTML = this.cart.map(item => `
      <div class="checkout-item-row mb-4">
        <span class="checkout-item-name">${item.title} (x${item.qty}) <br><small style="color:var(--color-gray-dark)">Size: ${item.size} | Color: ${item.color}</small></span>
        <span style="font-weight:600">Rs. ${(item.price * item.qty).toLocaleString()}</span>
      </div>
    `).join("");

    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    let delivery = subtotal >= 5000 ? 0 : 250;
    let tax = Math.round(subtotal * 0.05); // 5% sales tax
    let discountVal = this.appliedDiscount > 0 ? Math.round(subtotal * (this.appliedDiscount / 100)) : 0;
    const grandTotal = subtotal - discountVal + delivery + tax;

    document.getElementById("check-subtotal-val").innerText = `Rs. ${subtotal.toLocaleString()}`;
    document.getElementById("check-shipping-val").innerText = delivery === 0 ? "FREE" : `Rs. ${delivery}`;
    document.getElementById("check-tax-val").innerText = `Rs. ${tax.toLocaleString()}`;
    document.getElementById("check-grand-total-val").innerText = `Rs. ${grandTotal.toLocaleString()}`;
  }

  processPlaceOrder() {
    // Collect customer fields
    const name = document.getElementById("check-fullname").value;
    const phone = document.getElementById("check-phone").value;
    const address = document.getElementById("check-address").value;
    const city = document.getElementById("check-city").value;
    const province = document.getElementById("check-province").value;
    const payMethodElement = document.querySelector(".payment-method-card.active");
    const payment = payMethodElement ? payMethodElement.querySelector("span").innerText : "Cash on Delivery";

    const orderId = `MEHTAB-${Math.floor(Math.random() * 8999) + 1000}`;
    const date = new Date().toISOString().split("T")[0];

    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    let delivery = subtotal >= 5000 ? 0 : 250;
    let tax = Math.round(subtotal * 0.05);
    let discountVal = this.appliedDiscount > 0 ? Math.round(subtotal * (this.appliedDiscount / 100)) : 0;
    const grandTotal = subtotal - discountVal + delivery + tax;

    // Structure complete order object
    const newOrder = {
      id: orderId,
      date: date,
      items: this.cart.map(i => ({ title: i.title, qty: i.qty, size: i.size, price: i.price })),
      subtotal: subtotal,
      shipping: delivery,
      tax: tax,
      total: grandTotal,
      payment: payment,
      status: "placed"
    };

    // Add to history
    this.orders.unshift(newOrder);

    // Simulate sending email to muhammadmusabmehtab1@gmail.com
    const emailPayload = {
      to_email: "muhammadmusabmehtab1@gmail.com",
      customer_name: name,
      customer_phone: phone,
      customer_email: this.currentUser.email,
      customer_address: `${address}, ${city}, ${province}, Pakistan`,
      order_id: orderId,
      order_date: date,
      payment_method: payment,
      grand_total: `Rs. ${grandTotal.toLocaleString()}`,
      items_ordered: this.cart.map(i => `${i.title} (x${i.qty}) - Size: ${i.size}`).join(", ")
    };

    // Create popup diagnostics log monitor
    this.displayOrderEmailLogMonitor(emailPayload, newOrder);

    // Clear cart
    this.cart = [];
    localStorage.removeItem("mehtab_cart");
    this.updateBadges();
  }

  // --- DIAGNOSTICS MONITOR PRINT PAYLOAD ON SUCCESS ---
  displayOrderEmailLogMonitor(emailPayload, newOrder) {
    // Setup a beautiful glass success popup box
    const modal = document.createElement("div");
    modal.className = "auth-modal active";
    modal.style.zIndex = "4000";
    
    const itemsRows = newOrder.items.map(i => `<li>${i.title} (x${i.qty}) - Size: ${i.size}</li>`).join("");

    modal.innerHTML = `
      <div class="auth-modal-backdrop"></div>
      <div class="auth-modal-box" style="max-width: 600px; text-align: center;">
        <div style="font-size: 3rem; color: var(--color-olive);"><i class="fa-solid fa-circle-check"></i></div>
        <h2 style="color:var(--color-forest)">Order Placed Successfully!</h2>
        <p class="mt-2">Thank you, <strong>${newOrder.payment === "Cash on Delivery" ? 'Order has been logged as Cash on Delivery.' : newOrder.payment}</strong></p>
        <h3 class="mt-4" style="color: var(--color-gold)">ID: ${newOrder.id}</h3>
        
        <div class="success-monitor">
          <h5>⚡ OUTGOING MAIL SMTP LOGGER (Diagnostic Check)</h5>
          <p>Sending email to: <strong>muhammadmusabmehtab1@gmail.com</strong>...</p>
          <p>Headers: [Content-Type: text/html, Subject: New Order ${newOrder.id}]</p>
          <p>Payload: ${JSON.stringify(emailPayload, null, 2)}</p>
          <p style="color:#00ff00; font-weight:bold;">>>> [SUCCESS] SMTP server code 250 OK. Confirmation message delivered to customer.</p>
        </div>

        <button class="btn btn-primary mt-4" onclick="app.closeOrderSuccessModal(this)" style="width:100%">Return To Shopping</button>
      </div>
    `;

    document.body.appendChild(modal);
  }

  closeOrderSuccessModal(btnElement) {
    const modal = btnElement.closest(".auth-modal");
    if (modal) {
      modal.remove();
    }
    window.location.hash = "#dashboard";
  }

  // --- RENDER CUSTOMER DASHBOARD ---
  renderDashboard() {
    // 1. Load basic details
    document.getElementById("dash-username-txt").innerText = this.currentUser.name;
    document.getElementById("dash-useremail-txt").innerText = this.currentUser.email;
    document.getElementById("dash-avatar-circle").innerText = this.currentUser.name.charAt(0);
    
    document.getElementById("address-block-name").innerText = this.currentUser.name;
    document.getElementById("address-block-address").innerText = this.currentUser.address;
    document.getElementById("address-block-city").innerText = `${this.currentUser.city}, ${this.currentUser.province}`;
    document.getElementById("address-block-phone").innerText = this.currentUser.phone;

    // 2. Render Order History list
    const historyContainer = document.getElementById("order-history-list-container");
    if (historyContainer) {
      if (this.orders.length === 0) {
        historyContainer.innerHTML = `<p>No previous orders registered under this profile.</p>`;
        return;
      }

      historyContainer.innerHTML = this.orders.map(ord => {
        const itemNames = ord.items.map(i => `${i.title} (x${i.qty}) [Size: ${i.size}]`).join("<br>");
        return `
          <div class="order-history-card">
            <div class="order-history-top">
              <span class="order-history-id">${ord.id}</span>
              <span class="order-history-date">${ord.date}</span>
            </div>
            <div class="order-history-items-text">
              ${itemNames}
            </div>
            <div class="order-history-summary">
              <span>Total Price: <strong>Rs. ${ord.total.toLocaleString()}</strong></span>
              <span class="order-status-badge ${ord.status}">${ord.status}</span>
            </div>
          </div>
        `;
      }).join("");
    }

    // 3. Render wishlist items
    const wishContainer = document.getElementById("dashboard-wishlist-container");
    if (wishContainer) {
      const items = PRODUCTS_DATA.filter(p => this.wishlist.includes(p.id));
      if (items.length === 0) {
        wishContainer.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 30px;"><p>No items inside your wishlist.</p></div>`;
      } else {
        wishContainer.innerHTML = this.generateProductCardsHtml(items);
      }
    }
  }

  // --- ORDER TRACKING LIVE CHECK ---
  trackOrder(orderId) {
    const order = this.orders.find(o => o.id === orderId.trim().toUpperCase());
    const notFound = document.getElementById("tracker-not-found");
    const stepper = document.getElementById("tracker-stepper-container");
    const displayId = document.getElementById("tracker-display-id");

    if (!notFound || !stepper) return;

    if (!order) {
      notFound.innerHTML = `<p style="color:#d63031; font-weight:600">⚠️ Order ID "${orderId}" not found in our central boutique records. Check spelling or try "MEHTAB-2045".</p>`;
      notFound.classList.remove("hidden");
      stepper.classList.add("hidden");
      return;
    }

    notFound.classList.add("hidden");
    if (displayId) displayId.innerText = `Order Tracking: ${order.id}`;

    // Reset status steps active highlights
    document.querySelectorAll(".tracking-step").forEach(step => step.classList.remove("active"));
    
    // Highlight step milestones based on status
    const statusSteps = {
      placed: ["placed"],
      processed: ["placed", "processed"],
      shipped: ["placed", "processed", "shipped"],
      delivered: ["placed", "processed", "shipped", "delivered"]
    };

    const activeList = statusSteps[order.status] || ["placed"];
    activeList.forEach(st => {
      const stepElem = document.getElementById(`step-${st}`);
      if (stepElem) stepElem.classList.add("active");
    });

    stepper.classList.remove("hidden");
  }

  // --- WISHLIST TOGGLE ---
  toggleWishlist(productId) {
    const idx = this.wishlist.indexOf(productId);
    if (idx > -1) {
      this.wishlist.splice(idx, 1);
      alert("💔 Removed dress from your wishlist.");
    } else {
      this.wishlist.push(productId);
      alert("💖 Added dress to your wishlist! You can view it anytime on your Account Dashboard.");
    }

    localStorage.setItem("mehtab_wishlist", JSON.stringify(this.wishlist));
    this.updateBadges();
    
    // Update card buttons visual fill inside viewport
    const heartBtns = document.querySelectorAll(`.product-card[data-id="${productId}"] .product-card-wishlist`);
    heartBtns.forEach(btn => btn.classList.toggle("active"));

    // If active dashboard, refresh list
    if (window.location.hash === "#dashboard") {
      this.renderDashboard();
    }
  }

  // --- STANDALONE AI SELECTION LIST ---
  renderStandaloneTryOnSelection() {
    const container = document.getElementById("standalone-dress-pickers");
    if (!container) return;

    container.innerHTML = PRODUCTS_DATA.map(p => `
      <div style="flex-shrink:0; width:90px; text-align:center; cursor:pointer;" onclick="app.setStandaloneTryOnDress('${p.id}')">
        <div style="width:70px; height:90px; border-radius:12px; overflow:hidden; margin: 0 auto 6px auto; border: 2px solid ${aiTryOnEngine.selectedDress.id === p.id ? 'var(--color-gold)' : 'transparent'}; transition:var(--transition-fast);">
          <img src="${p.images[0]}" alt="${p.title}" style="width:100%; height:100%; object-fit:cover;">
        </div>
        <p style="font-size:0.7rem; font-weight:600; line-height:1.2; text-overflow:ellipsis; white-space:nowrap; overflow:hidden;">${p.title}</p>
      </div>
    `).join("");
  }

  setStandaloneTryOnDress(productId) {
    aiTryOnEngine.setStandaloneDress(productId);
    this.renderStandaloneTryOnSelection();
  }

  // --- VOICE SEARCH SIMULATOR ---
  simulateVoiceSearch() {
    const voiceBtn = document.getElementById("voice-search-btn");
    const searchInput = document.getElementById("catalog-search-input");
    
    if (!voiceBtn || !searchInput) return;

    voiceBtn.classList.add("listening");
    searchInput.placeholder = "Listening... Speaks 'Lawn Collection' or 'Winter velvet'...";

    // Simulate recognition timeline
    setTimeout(() => {
      searchInput.value = "Lawn Collection";
      voiceBtn.classList.remove("listening");
      searchInput.placeholder = "Search lawn suits, velvet shawls, pret shirts...";
      
      // Execute search query
      this.filters.searchQuery = "Lawn Collection";
      this.renderCatalog();
    }, 2000);
  }

  // --- IMAGE SEARCH SIMULATOR ---
  simulateImageSearch() {
    const searchInput = document.getElementById("catalog-search-input");
    if (!searchInput) return;

    // Simulate texture scanner matches
    searchInput.placeholder = "Scanning textures patterns matches in catalogs...";
    
    setTimeout(() => {
      searchInput.value = "Embroidered Suits";
      searchInput.placeholder = "Search lawn suits, velvet shawls, pret shirts...";
      
      this.filters.searchQuery = "Embroidered Suits";
      this.renderCatalog();
      alert("🔍 AI Pattern Match found: Filtered list for embroidered patterns.");
    }, 2200);
  }

  // --- QUICK VIEW MODAL OVERLAY ---
  openQuickView(productId) {
    const product = PRODUCTS_DATA.find(p => p.id === productId);
    if (!product) return;

    // Generate quickview markup dynamically
    const modal = document.createElement("div");
    modal.className = "quickview-modal active";
    modal.id = "quickview-modal-overlay";

    const isDiscounted = product.discount !== null;
    const finalPrice = isDiscounted ? Math.round(product.price * (1 - product.discount/100)) : product.price;

    modal.innerHTML = `
      <div class="quickview-modal-backdrop" onclick="app.closeQuickView()"></div>
      <div class="quickview-modal-box">
        <button class="close-quickview-btn" onclick="app.closeQuickView()">&times;</button>
        <div class="details-grid" style="grid-template-columns: 320px 1fr;">
          <div style="height: 400px; border-radius: 16px; overflow:hidden;">
            <img src="${product.images[0]}" alt="${product.title}" style="width:100%; height:100%; object-fit:cover;">
          </div>
          <div>
            <span class="details-category">${product.category}</span>
            <h2 class="details-title" style="font-size:1.8rem; margin-bottom:10px;">${product.title}</h2>
            <div class="details-price-wrapper" style="margin-bottom:14px;">
              <span class="details-price" style="font-size:1.4rem;">Rs. ${finalPrice.toLocaleString()}</span>
              ${isDiscounted ? `<span class="details-old-price" style="font-size:1rem;">Rs. ${product.price.toLocaleString()}</span>` : ""}
            </div>
            <p style="font-size:0.9rem; margin-bottom:20px;">${product.desc}</p>
            <div class="purchase-row" style="margin-top:20px;">
              <button class="btn btn-primary" onclick="app.quickAddToCart('${product.id}'); app.closeQuickView();">Add to Bag</button>
              <button class="btn btn-secondary" onclick="aiTryOnEngine.openQuickModal('${product.id}'); app.closeQuickView();">Try with AI</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  }

  closeQuickView() {
    const modal = document.getElementById("quickview-modal-overlay");
    if (modal) modal.remove();
  }

  // --- FLOATING CANVAS ANIMATIONS PARTICLES ---
  initCanvasEffects() {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Fit canvas scale
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Particle class definition
    class SoftLightParticle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 6 + 2;
        this.speedX = Math.random() * 0.4 - 0.2;
        this.speedY = Math.random() * -0.5 - 0.1; // Move slowly upwards
        this.opacity = Math.random() * 0.5 + 0.1;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.y < 0) {
          this.y = canvas.height;
          this.x = Math.random() * canvas.width;
        }
      }
      draw() {
        ctx.fillStyle = `rgba(212, 175, 55, ${this.opacity})`; // golden light glow
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#d4af37";
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }
    }

    const particles = Array.from({ length: 25 }, () => new SoftLightParticle());

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      requestAnimationFrame(animate);
    };
    animate();
  }

  // --- EVENTS BINDING HANDLERS ---
  bindEvents() {
    // 1. Navigation Scrolled Background Shift
    window.addEventListener("scroll", () => {
      if (window.scrollY > 50) {
        this.navbar.classList.add("scrolled");
      } else {
        this.navbar.classList.remove("scrolled");
      }
    });

    // 2. Mobile Menu hamburger triggers
    const hamburger = document.getElementById("hamburger-menu-btn");
    const closeSidebar = document.getElementById("close-sidebar-btn");
    
    if (hamburger && this.mobileSidebar && this.sidebarOverlay) {
      hamburger.addEventListener("click", () => {
        this.mobileSidebar.classList.add("open");
        this.sidebarOverlay.classList.add("active");
        hamburger.setAttribute("aria-expanded", "true");
      });

      closeSidebar.addEventListener("click", () => this.closeMobileMenu());
      this.sidebarOverlay.addEventListener("click", () => this.closeMobileMenu());
    }

    // Toggle menu items hashes
    document.querySelectorAll(".mobile-nav-link").forEach(link => {
      link.addEventListener("click", () => this.closeMobileMenu());
    });

    // 3. Cart Drawer Toggle triggers
    const cartTrigger = document.getElementById("cart-trigger-btn");
    const closeCart = document.getElementById("close-cart-btn");
    if (cartTrigger && this.cartDrawer && this.cartOverlay) {
      cartTrigger.addEventListener("click", () => {
        this.cartDrawer.classList.add("open");
        this.cartOverlay.classList.add("active");
        this.renderCartItems();
      });
      
      closeCart.addEventListener("click", () => this.closeCartDrawer());
      this.cartOverlay.addEventListener("click", () => this.closeCartDrawer());
    }

    // 4. Details Quantity selector triggers
    const qtyDec = document.getElementById("qty-decrement-btn");
    const qtyInc = document.getElementById("qty-increment-btn");
    const qtyVal = document.getElementById("details-qty-val");

    if (qtyDec && qtyInc && qtyVal) {
      qtyDec.addEventListener("click", () => {
        if (this.selectedQty > 1) {
          this.selectedQty--;
          qtyVal.innerText = this.selectedQty;
        }
      });
      qtyInc.addEventListener("click", () => {
        if (this.selectedQty < (this.activeProduct ? this.activeProduct.stock : 10)) {
          this.selectedQty++;
          qtyVal.innerText = this.selectedQty;
        }
      });
    }

    // Add to cart main trigger button
    const addToCartMain = document.getElementById("details-add-to-cart-btn");
    if (addToCartMain) {
      addToCartMain.addEventListener("click", () => {
        if (!this.activeProduct) return;
        this.addToCartInternal(this.activeProduct, this.selectedSize, this.selectedColor.name, this.selectedQty);
        alert(`🛍️ Added ${this.selectedQty} x ${this.activeProduct.title} to your bag!`);
        this.closeCartDrawer();
      });
    }

    // Details 360 View Drag initializer
    const trigger360 = document.getElementById("details-360-trigger");
    if (trigger360) {
      trigger360.addEventListener("click", () => {
        this.setup360View();
        alert("🔄 360 Degree View activated! Drag or swipe left/right across the main product dress picture to inspect fabric panels.");
      });
    }

    // 5. Auth account modal popup triggers
    const authTrigger = document.getElementById("auth-trigger-btn");
    const closeAuth = document.getElementById("close-auth-btn");
    const authModal = document.getElementById("auth-modal");
    const authBackdrop = document.getElementById("auth-modal-backdrop");
    
    if (authTrigger && authModal) {
      authTrigger.addEventListener("click", () => {
        // If logged in, go straight to dashboard. Else open login modal
        if (this.currentUser) {
          window.location.hash = "#dashboard";
        } else {
          authModal.classList.add("active");
        }
      });

      if (closeAuth) closeAuth.addEventListener("click", () => authModal.classList.remove("active"));
      if (authBackdrop) authBackdrop.addEventListener("click", () => authModal.classList.remove("active"));
    }

    // Auth Login & Signup forms
    const loginForm = document.getElementById("auth-login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value;
        this.currentUser = {
          name: email.split("@")[0].toUpperCase(),
          email: email,
          phone: "0300-9876543",
          address: "Tariq Road boutique suites",
          city: "Karachi",
          province: "Sindh"
        };
        authModal.classList.remove("active");
        window.location.hash = "#dashboard";
        alert("✨ Successfully logged into Mehtab Garments club!");
      });
    }

    const signupForm = document.getElementById("auth-signup-form");
    if (signupForm) {
      signupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("signup-name").value;
        const email = document.getElementById("signup-email").value;
        this.currentUser = {
          name: name,
          email: email,
          phone: "0300-1112223",
          address: "Giga Mall Suite",
          city: "Islamabad",
          province: "Islamabad"
        };
        authModal.classList.remove("active");
        window.location.hash = "#dashboard";
        alert("🎉 Congratulations! Welcome to the premium Mehtab Club.");
      });
    }

    // Auth Switch Login/Signup tabs
    const tabLoginBtn = document.getElementById("auth-tab-login");
    const tabSignupBtn = document.getElementById("auth-tab-signup");
    const loginPanel = document.getElementById("login-panel");
    const signupPanel = document.getElementById("signup-panel");

    if (tabLoginBtn && tabSignupBtn && loginPanel && signupPanel) {
      tabLoginBtn.addEventListener("click", () => {
        tabLoginBtn.classList.add("active");
        tabSignupBtn.classList.remove("active");
        loginPanel.classList.add("active");
        signupPanel.classList.remove("active");
      });
      tabSignupBtn.addEventListener("click", () => {
        tabSignupBtn.classList.add("active");
        tabLoginBtn.classList.remove("active");
        signupPanel.classList.add("active");
        loginPanel.classList.remove("active");
      });
    }

    // Logout
    const logoutBtn = document.getElementById("dash-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        this.currentUser = null;
        window.location.hash = "#home";
        alert("🚪 Successfully logged out of your boutique profile.");
      });
    }

    // Dashboard Menu Subviews Switch
    const menuButtons = document.querySelectorAll(".dashboard-menu-btn");
    menuButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-dash");
        if (!targetId) return;

        menuButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        document.querySelectorAll(".dashboard-panel").forEach(p => p.classList.remove("active"));
        const panel = document.getElementById(targetId);
        if (panel) panel.classList.add("active");
      });
    });

    // 6. Checkout flow events
    const checkoutGoBtn = document.getElementById("cart-go-checkout-btn");
    if (checkoutGoBtn) {
      checkoutGoBtn.addEventListener("click", () => {
        this.closeCartDrawer();
        window.location.hash = "#checkout";
      });
    }

    // Checkout active payment selector
    const payCards = document.querySelectorAll(".payment-method-card");
    payCards.forEach(card => {
      card.addEventListener("click", () => {
        payCards.forEach(c => c.classList.remove("active"));
        card.classList.add("active");

        const btnPlace = document.getElementById("checkout-place-order-btn");
        const method = card.querySelector("span").innerText;
        if (btnPlace) {
          btnPlace.innerText = `Place Order (${method})`;
        }
      });
    });

    const checkoutForm = document.getElementById("checkout-shipping-form");
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.processPlaceOrder();
      });
    }

    // 7. Order Tracker trigger inside Dashboard
    const trackBtn = document.getElementById("track-order-submit-btn");
    if (trackBtn) {
      trackBtn.addEventListener("click", () => {
        const inputId = document.getElementById("tracker-order-id-input").value;
        this.trackOrder(inputId);
      });
    }

    // Wishlist navigation badge trigger
    const wishTrigger = document.getElementById("wishlist-trigger-btn");
    if (wishTrigger) {
      wishTrigger.addEventListener("click", () => {
        window.location.hash = "#dashboard";
        // Force switch dashboard subview to wishlist panel
        const wishMenuBtn = document.querySelector(`[data-dash="dash-wishlist"]`);
        if (wishMenuBtn) wishMenuBtn.click();
      });
    }

    // 8. Size chart modals
    const sizeGuideCta = document.getElementById("size-chart-trigger");
    const sizeModal = document.getElementById("sizechart-modal");
    const closeSizeModal = document.getElementById("close-sizechart-btn");
    const sizeBackdrop = document.getElementById("sizechart-backdrop");
    const sizeTableBody = document.getElementById("size-chart-table-body");

    if (sizeGuideCta && sizeModal) {
      sizeGuideCta.addEventListener("click", () => {
        if (sizeTableBody) {
          sizeTableBody.innerHTML = Object.entries(SIZE_CHART).map(([sz, meas]) => `
            <tr style="border-bottom:1px solid rgba(27,67,50,0.05);">
              <td style="padding:12px; font-weight:700; color:var(--color-forest)">${sz}</td>
              <td style="padding:12px;">${meas.chest}</td>
              <td style="padding:12px;">${meas.shoulder}</td>
              <td style="padding:12px;">${meas.waist}</td>
              <td style="padding:12px;">${meas.hips}</td>
              <td style="padding:12px;">${meas.length}</td>
            </tr>
          `).join("");
        }
        sizeModal.classList.add("active");
      });

      if (closeSizeModal) closeSizeModal.addEventListener("click", () => sizeModal.classList.remove("active"));
      if (sizeBackdrop) sizeBackdrop.addEventListener("click", () => sizeModal.classList.remove("active"));
    }

    // 9. Details Tab switching triggers
    const tabHeaders = document.querySelectorAll(".details-tabs .tab-header");
    tabHeaders.forEach(header => {
      header.addEventListener("click", () => {
        tabHeaders.forEach(h => h.classList.remove("active"));
        header.classList.add("active");

        const tabId = header.getAttribute("data-tab");
        document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.remove("active"));
        const panel = document.getElementById(tabId);
        if (panel) panel.classList.add("active");
      });
    });

    // 10. Search inputs suggestions triggers & execute search
    const searchTriggerNav = document.getElementById("search-trigger-btn");
    if (searchTriggerNav) {
      searchTriggerNav.addEventListener("click", () => {
        window.location.hash = "#catalog";
        const input = document.getElementById("catalog-search-input");
        if (input) {
          input.focus();
        }
      });
    }

    const searchInput = document.getElementById("catalog-search-input");
    const searchBtn = document.getElementById("execute-search-btn");
    const voiceBtn = document.getElementById("voice-search-btn");
    const imageBtn = document.getElementById("image-search-btn");
    const suggestDropdown = document.getElementById("search-suggestions");

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        const query = e.target.value.trim().toLowerCase();
        if (query.length < 2) {
          if (suggestDropdown) suggestDropdown.style.display = "none";
          return;
        }

        // Search suggestions matching items
        const matches = PRODUCTS_DATA.filter(p => 
          p.title.toLowerCase().includes(query) || 
          p.category.toLowerCase().includes(query)
        ).slice(0, 5);

        if (matches.length > 0 && suggestDropdown) {
          suggestDropdown.innerHTML = matches.map(m => `
            <div class="search-suggestion-item" onclick="app.executeAutocompleteSuggestion('${m.title}')">
              <i class="fa-solid fa-magnifying-glass" style="color:var(--color-gold)"></i>
              <span>${m.title}</span>
            </div>
          `).join("");
          suggestDropdown.style.display = "block";
        } else {
          if (suggestDropdown) suggestDropdown.style.display = "none";
        }
      });

      searchInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          this.filters.searchQuery = searchInput.value;
          this.renderCatalog();
          if (suggestDropdown) suggestDropdown.style.display = "none";
        }
      });
    }

    if (searchBtn) {
      searchBtn.addEventListener("click", () => {
        if (searchInput) {
          this.filters.searchQuery = searchInput.value;
          this.renderCatalog();
        }
      });
    }

    if (voiceBtn) {
      voiceBtn.addEventListener("click", () => this.simulateVoiceSearch());
    }

    if (imageBtn) {
      imageBtn.addEventListener("click", () => this.simulateImageSearch());
    }

    // Hide dropdown click listener outside search
    document.addEventListener("click", (e) => {
      if (suggestDropdown && !e.target.closest(".search-container-box")) {
        suggestDropdown.style.display = "none";
      }
    });

    // 11. Apply coupon button inside cart drawer
    const btnApplyCoupon = document.getElementById("apply-coupon-btn");
    if (btnApplyCoupon) {
      btnApplyCoupon.addEventListener("click", () => this.applyCoupon());
    }

    // 12. Newsletter signup simulation
    const newsletterForm = document.getElementById("newsletter-subscription-form");
    if (newsletterForm) {
      newsletterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        alert("📧 Welcome! You've been subscribed to Mehtab Garments. Use coupon code 'MEHTAB10' for 10% off your first checkout!");
        newsletterForm.reset();
      });
    }

    // 13. Contact form submit simulator
    const contactForm = document.getElementById("contact-message-form");
    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        alert("✉️ Message Sent! Our design boutique stylists will review your tailoring query and email you within 24 hours.");
        contactForm.reset();
      });
    }

    // Hero Section buttons navigation link bindings
    const heroShop = document.getElementById("hero-shop-btn");
    const heroTry = document.getElementById("hero-tryon-btn");
    if (heroShop) heroShop.onclick = () => window.location.hash = "#catalog";
    if (heroTry) heroTry.onclick = () => window.location.hash = "#tryon-standalone";

    const bannerTry = document.getElementById("banner-try-btn");
    if (bannerTry) bannerTry.onclick = () => window.location.hash = "#tryon-standalone";

    const viewNewAll = document.getElementById("view-all-new-btn");
    if (viewNewAll) viewNewAll.onclick = () => window.location.hash = "#catalog?sub=New%20Arrivals";

    const backToCatalog = document.getElementById("back-to-catalog-btn");
    if (backToCatalog) backToCatalog.onclick = () => window.location.hash = "#catalog";

    // Shared catalog navigation for category/subcategory links.
    document.addEventListener("click", (e) => {
      const target = e.target.closest("[data-cat], [data-sub]");
      if (!target) return;

      const cat = target.dataset.cat;
      const sub = target.dataset.sub;
      if (!cat && !sub) return;

      e.preventDefault();
      const params = new URLSearchParams();
      if (cat && cat !== "all") params.set("category", cat);
      if (sub && sub !== "all") params.set("sub", sub);
      window.location.hash = params.toString() ? `#catalog?${params.toString()}` : "#catalog";
      this.closeMobileMenu();
    });

    // Mobile action shortcuts mirror the desktop navbar.
    const mobileSearch = document.getElementById("mobile-search-btn");
    const mobileAuth = document.getElementById("mobile-auth-btn");
    const mobileWishlist = document.getElementById("mobile-wishlist-btn");
    const mobileCart = document.getElementById("mobile-cart-btn");

    if (mobileSearch) {
      mobileSearch.addEventListener("click", () => {
        this.closeMobileMenu();
        window.location.hash = "#catalog";
        setTimeout(() => document.getElementById("catalog-search-input")?.focus(), 0);
      });
    }

    if (mobileAuth) {
      mobileAuth.addEventListener("click", () => {
        this.closeMobileMenu();
        if (this.currentUser) {
          window.location.hash = "#dashboard";
        } else {
          document.getElementById("auth-modal")?.classList.add("active");
        }
      });
    }

    if (mobileWishlist) {
      mobileWishlist.addEventListener("click", () => {
        this.closeMobileMenu();
        window.location.hash = "#dashboard";
        const wishMenuBtn = document.querySelector(`[data-dash="dash-wishlist"]`);
        if (wishMenuBtn) wishMenuBtn.click();
      });
    }

    if (mobileCart) {
      mobileCart.addEventListener("click", () => {
        this.closeMobileMenu();
        if (this.cartDrawer && this.cartOverlay) {
          this.cartDrawer.classList.add("open");
          this.cartOverlay.classList.add("active");
          this.renderCartItems();
        }
      });
    }

    // 14. Filters side checklists bind
    document.body.addEventListener("change", (e) => {
      if (e.target.classList.contains("cat-filter-checkbox")) {
        // Toggle selected category checkbox
        const checkboxes = document.querySelectorAll(".cat-filter-checkbox");
        checkboxes.forEach(c => { if (c !== e.target) c.checked = false; });
        
        this.filters.category = e.target.checked ? e.target.value : "all";
        this.renderCatalog();
      }

      if (e.target.classList.contains("fabric-filter-checkbox")) {
        const checkboxes = document.querySelectorAll(".fabric-filter-checkbox");
        checkboxes.forEach(c => { if (c !== e.target) c.checked = false; });

        this.filters.fabric = e.target.checked ? e.target.value : "all";
        this.renderCatalog();
      }
    });

    const priceSlider = document.getElementById("price-range-slider");
    const priceSliderValue = document.getElementById("price-slider-value");
    if (priceSlider && priceSliderValue) {
      priceSlider.addEventListener("input", (e) => {
        const val = parseInt(e.target.value);
        priceSliderValue.innerText = `Rs. ${val.toLocaleString()}`;
        this.filters.priceRange = val;
        this.renderCatalog();
      });
    }

    const clearFilters = document.getElementById("clear-filters-btn");
    if (clearFilters) {
      clearFilters.addEventListener("click", () => {
        this.filters.priceRange = 30000;
        this.filters.category = "all";
        this.filters.size = "all";
        this.filters.fabric = "all";
        this.filters.subcategory = "all";
        this.filters.searchQuery = "";
        
        const slider = document.getElementById("price-range-slider");
        if (slider) slider.value = 30000;
        const sliderVal = document.getElementById("price-slider-value");
        if (sliderVal) sliderVal.innerText = "Rs. 30,000";

        const searchIn = document.getElementById("catalog-search-input");
        if (searchIn) searchIn.value = "";

        this.renderCatalog();
      });
    }

    const sortSelect = document.getElementById("sort-dropdown");
    if (sortSelect) {
      sortSelect.addEventListener("change", () => this.renderCatalog());
    }
  }

  executeAutocompleteSuggestion(title) {
    const input = document.getElementById("catalog-search-input");
    if (input) input.value = title;
    this.filters.searchQuery = title;
    this.renderCatalog();
    const suggestDropdown = document.getElementById("search-suggestions");
    if (suggestDropdown) suggestDropdown.style.display = "none";
  }

  closeMobileMenu() {
    if (this.mobileSidebar && this.sidebarOverlay) {
      this.mobileSidebar.classList.remove("open");
      this.sidebarOverlay.classList.remove("active");
    }
    const hamburger = document.getElementById("hamburger-menu-btn");
    if (hamburger) hamburger.setAttribute("aria-expanded", "false");
  }

  closeCartDrawer() {
    if (this.cartDrawer && this.cartOverlay) {
      this.cartDrawer.classList.remove("open");
      this.cartOverlay.classList.remove("active");
    }
  }
}

// Instantiate core system controller
let app;
document.addEventListener("DOMContentLoaded", () => {
  app = new AppController();
});

// Global luxury fallback SVG image generator for missing assets
window.addEventListener('error', function(e) {
  if (e.target && e.target.tagName === 'IMG') {
    const altText = e.target.alt || 'Mehtab Luxury';
    
    // Curated elegant natural gradients
    const gradients = [
      ['#1b4332', '#4f772d'], // Green Forest
      ['#4a3728', '#6f4e37'], // Brown Earth
      ['#fbc4b6', '#ece5c8'], // Peach Sand
      ['#1b4332', '#6f4e37']  // Emerald Clay
    ];
    // Hash-based selection so each product gets a consistent color
    let hash = 0;
    for (let i = 0; i < altText.length; i++) {
      hash = altText.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % gradients.length;
    const grad = gradients[index];
    
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">
      <rect width="100%" height="100%" fill="url(#bg-grad)"/>
      <defs>
        <linearGradient id="bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${grad[0]}"/>
          <stop offset="100%" stop-color="${grad[1]}"/>
        </linearGradient>
      </defs>
      <!-- Luxury pattern background -->
      <g opacity="0.05">
        <path d="M0,50 Q100,0 200,50 T400,50 M0,150 Q100,100 200,150 T400,150 M0,250 Q100,200 200,250 T400,250 M0,350 Q100,300 200,350 T400,350 M0,450 Q100,400 200,450 T400,450" fill="none" stroke="#ffffff" stroke-width="2"/>
        <path d="M50,0 Q0,100 50,200 T50,400 M150,0 Q100,100 150,200 T150,400 M250,0 Q200,100 250,200 T250,400 M350,0 Q300,100 350,200 T350,400" fill="none" stroke="#ffffff" stroke-width="2"/>
      </g>
      <circle cx="200" cy="200" r="45" fill="none" stroke="#d4af37" stroke-width="1" stroke-dasharray="6 3"/>
      <circle cx="200" cy="200" r="40" fill="none" stroke="#d4af37" stroke-width="1.5"/>
      <text x="50%" y="206" dominant-baseline="middle" text-anchor="middle" fill="#d4af37" font-family="'Cinzel Decorative', Georgia, serif" font-size="32" font-weight="bold">M</text>
      
      <!-- Brand & Product detail labels -->
      <text x="50%" y="300" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="'Poppins', sans-serif" font-size="12" font-weight="700" letter-spacing="0.15em" text-transform="uppercase">${altText.substring(0, 26)}</text>
      <text x="50%" y="325" dominant-baseline="middle" text-anchor="middle" fill="#d4af37" font-family="'Playfair Display', serif" font-size="14" font-style="italic">Mehtab Couture</text>
      
      <!-- Border outline -->
      <rect x="15" y="15" width="370" height="470" fill="none" stroke="#d4af37" stroke-width="1" opacity="0.4"/>
    </svg>`;
    
    e.target.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
}, true);






















