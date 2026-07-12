// Mehtab Garments - AI Try-On Engine

class AITryOnEngine {
  constructor() {
    this.selectedDress = PRODUCTS_DATA[0]; // Default dress
    this.uploadedImageSrc = null;
    this.isStandalone = false;

    // We will use high quality mock model photos for the "After" dress drape simulation
    this.mockModelFits = {
      p1: "images/product_p1_model.jpg",
      p2: "images/product_p2_model.jpg",
      p3: "images/product_p3_model.jpg",
      p4: "images/product_p4_model.jpg",
      p5: "images/product_p5_model.jpg",
      p6: "images/product_p6_model.jpg"
    };

    // Initialize UI links
    this.initStandaloneEvents();
    this.initQuickEvents();
  }

  // --- INITIALIZE STANDALONE VIEW ---
  initStandaloneEvents() {
    const fileBtn = document.getElementById("standalone-file-btn");
    const fileInput = document.getElementById("standalone-file-input");
    const cameraBtn = document.getElementById("standalone-camera-btn");
    const slider = document.getElementById("standalone-compare-slider");
    const retryBtn = document.getElementById("standalone-retry-btn");
    const downloadBtn = document.getElementById("standalone-download-btn");
    const shareBtn = document.getElementById("standalone-share-btn");

    if (fileBtn && fileInput) {
      fileBtn.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", (e) => this.handleUpload(e, true));
    }

    if (cameraBtn) {
      cameraBtn.addEventListener("click", () => this.simulateCamera(true));
    }

    if (slider) {
      slider.addEventListener("input", (e) => {
        const value = e.target.value;
        const afterSlide = document.getElementById("standalone-img-after-slide");
        if (afterSlide) {
          afterSlide.style.width = `${value}%`;
        }
      });
    }

    if (retryBtn) {
      retryBtn.addEventListener("click", () => this.resetTryOn(true));
    }

    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => this.downloadResult(true));
    }

    if (shareBtn) {
      shareBtn.addEventListener("click", () => this.shareResult());
    }
  }

  // --- INITIALIZE QUICK POPUP MODAL ---
  initQuickEvents() {
    const fileBtn = document.getElementById("quick-file-btn");
    const fileInput = document.getElementById("quick-file-input");
    const cameraBtn = document.getElementById("quick-camera-btn");
    const slider = document.getElementById("quick-compare-slider");
    const retryBtn = document.getElementById("quick-retry-btn");
    const downloadBtn = document.getElementById("quick-download-btn");
    const shareBtn = document.getElementById("quick-share-btn");
    const modalBackdrop = document.getElementById("tryon-quick-backdrop");
    const closeBtn = document.getElementById("tryon-quick-close-btn");

    if (fileBtn && fileInput) {
      fileBtn.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", (e) => this.handleUpload(e, false));
    }

    if (cameraBtn) {
      cameraBtn.addEventListener("click", () => this.simulateCamera(false));
    }

    if (slider) {
      slider.addEventListener("input", (e) => {
        const value = e.target.value;
        const afterSlide = document.getElementById("quick-img-after-slide");
        if (afterSlide) {
          afterSlide.style.width = `${value}%`;
        }
      });
    }

    if (retryBtn) {
      retryBtn.addEventListener("click", () => this.resetTryOn(false));
    }

    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => this.downloadResult(false));
    }

    if (shareBtn) {
      shareBtn.addEventListener("click", () => this.shareResult());
    }

    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", () => this.closeQuickModal());
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => this.closeQuickModal());
    }
  }

  // --- OPEN QUICK MODAL FOR PRODUCT ---
  openQuickModal(productId) {
    const product = PRODUCTS_DATA.find(p => p.id === productId);
    if (!product) return;

    this.selectedDress = product;
    this.isStandalone = false;

    const modal = document.getElementById("tryon-quick-modal");
    const modalTitle = document.getElementById("tryon-modal-title");

    if (modalTitle) {
      modalTitle.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles mr-2"></i> AI Try-On: ${product.title}`;
    }

    if (modal) {
      modal.classList.add("active");
    }

    // Reset popup try-on visual state
    this.resetTryOn(false);
  }

  closeQuickModal() {
    const modal = document.getElementById("tryon-quick-modal");
    if (modal) {
      modal.classList.remove("active");
    }
  }

  // --- IMAGE UPLOAD & SIMULATION HANDLERS ---
  handleUpload(event, isStandalone) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      this.uploadedImageSrc = e.target.result;
      this.runAIScanProcess(isStandalone);
    };
    reader.readAsDataURL(file);
  }

  simulateCamera(isStandalone) {
    // Generate a default portrait silhouette as camera frame capture simulation
    this.uploadedImageSrc = "images/user_camera_mock.jpg";
    this.runAIScanProcess(isStandalone);
  }

  // Set selected dress in standalone dressing room
  setStandaloneDress(productId) {
    const product = PRODUCTS_DATA.find(p => p.id === productId);
    if (!product) return;
    this.selectedDress = product;
    
    // If user already has uploaded image, run simulation again for the new dress!
    if (this.uploadedImageSrc) {
      this.runAIScanProcess(true);
    }
  }

  // --- RUN MULTI-STEP AI SCANNING PROCESS ---
  runAIScanProcess(isStandalone) {
    this.isStandalone = isStandalone;
    const suffix = isStandalone ? "standalone" : "quick";
    
    const uploader = document.getElementById(`${suffix}-uploader`);
    const scanningOverlay = document.getElementById(`${suffix}-scanning-overlay`);
    const scanStatus = document.getElementById(`${suffix}-scan-status`);
    const compareContainer = document.getElementById(`${suffix}-compare-container`);
    const actionsPanel = document.getElementById(`${suffix}-actions-panel`);
    
    const beforeView = document.getElementById(`${suffix}-img-before-view`);
    const afterView = document.getElementById(`${suffix}-img-after-view`);
    const afterSlide = document.getElementById(`${suffix}-img-after-slide`);
    const slider = document.getElementById(`${suffix}-compare-slider`);

    if (uploader) uploader.style.display = "none";
    if (scanningOverlay) scanningOverlay.classList.add("active");

    // Before/After previews source setup
    if (beforeView) beforeView.src = this.uploadedImageSrc;
    if (afterView) {
      // Use model fit photo corresponding to current dress, fallback to model view image
      afterView.src = this.mockModelFits[this.selectedDress.id] || this.selectedDress.images[3];
    }
    
    // Reset comparison slider position to 50%
    if (slider) slider.value = 50;
    if (afterSlide) afterSlide.style.width = "50%";

    // Multi-step scanning steps simulation
    const steps = [
      { text: "Detecting facial boundaries & gaze...", delay: 800 },
      { text: "Calculating shoulders & posture silhouette...", delay: 1600 },
      { text: "Mapping skin tone compatibility index...", delay: 2400 },
      { text: "Draping signature digital fabric folds...", delay: 3200 },
      { text: "Optimizing lighting blend & shadows...", delay: 4000 }
    ];

    steps.forEach((step, index) => {
      setTimeout(() => {
        if (scanStatus) {
          scanStatus.innerText = step.text;
        }
        
        // Final Step Complete
        if (index === steps.length - 1) {
          setTimeout(() => {
            if (scanningOverlay) scanningOverlay.classList.remove("active");
            if (compareContainer) compareContainer.classList.add("active");
            if (actionsPanel) actionsPanel.classList.remove("hidden");
            
            // Activate Styling Assistant recommendations
            this.generateStylingFeedback(isStandalone);
          }, 800);
        }
      }, step.delay);
    });
  }

  // --- GENERATE STYLING ASSISTANT CARDS ---
  generateStylingFeedback(isStandalone) {
    const suffix = isStandalone ? "standalone" : "quick";
    const promptPanel = document.getElementById(`${suffix}-assistant-prompt`);
    const resultPanel = document.getElementById(`${suffix}-assistant-result`);
    
    if (promptPanel) promptPanel.classList.add("hidden");
    if (resultPanel) resultPanel.classList.remove("hidden");

    // Dynamic specs generation based on selected dress attributes
    const compatibility = Math.floor(Math.random() * 8) + 92; // 92% to 99%
    const sizes = ["S", "M", "L", "XL"];
    const randomSize = sizes[Math.floor(Math.random() * 2) + 1]; // M or L usually

    const skinToneRecommendations = {
      "Lawn Collection": "Bright Pastel / Peachy glow matches the fabric print",
      "Winter Collection": "Warm radiant skin pairs perfectly with maroon velvet tilla",
      "Party Wear": "Golden / Olive undertone highlights the zardozi metallic work",
      "Pret Collection": "Fresh natural look fits the minimalist khadi block print",
      "Casual Wear": "Cool summer tone balances charcoal/mustard solid coordinates",
      "Formal Wear": "Rich glowing bridal makeup tones harmonize sheer organza sleeves"
    };

    const details = {
      p1: { shoes: "Emerald Khussas", bag: "Ivory Silk Clutch", dupatta: "Flowy Silk shoulder drape", tip: "Style with high-tied hair buns and minimalist gold ear studs to emphasize collar patterns." },
      p2: { shoes: "Maroon Velvet Pumps", bag: "Embroidered Maroon pouch", dupatta: "Velvet shawl shoulder fold", tip: "Traditional heavy oxidized silver jhumkas match the velvet tilla borders beautifully." },
      p3: { shoes: "Antique Gold Mojaris", bag: "Raw Silk hand purse", dupatta: "Head drape fold with border", tip: "A clean chignon hairstyle and gold statement chokers match the majestic Raw Silk neckline." },
      p4: { shoes: "Brown Leather Kohlapuris", bag: "Tote canvas jute bag", dupatta: "Loop scarf fold", tip: "Casual open curls and silver hoops complete a chic college/office pret aesthetic." },
      p5: { shoes: "Silver Studded Block Heels", bag: "Jacquard Mini Clutch", dupatta: "Elbow drape flow", tip: "Glossy makeup and delicate diamond pendant necklaces keep the organza sheer elegance light." },
      p6: { shoes: "Nude Flats", bag: "Peach Sling bag", dupatta: "No Dupatta (Co-ord style)", tip: "Comfortable and casual. Finish with modern aviator sunglasses for outdoors." }
    };

    const spec = details[this.selectedDress.id] || details["p1"];
    const skinTone = skinToneRecommendations[this.selectedDress.category] || "Radiant neutral skin glow";

    // Update styling assistant fields
    const scoreBar = document.getElementById(`${suffix}-confidence-bar`);
    const scoreVal = document.getElementById(`${suffix}-confidence-val`);
    const sizeTxt = document.getElementById(isStandalone ? "ai-size-txt" : "quick-ai-size");
    const skinToneTxt = isStandalone ? document.getElementById("ai-skintone-txt") : null;
    const dupattaTxt = document.getElementById(isStandalone ? "ai-dupatta-txt" : "quick-ai-dupatta");
    const bagTxt = document.getElementById(isStandalone ? "ai-bag-txt" : "quick-ai-bag");
    const shoesTxt = document.getElementById(isStandalone ? "ai-shoes-txt" : "quick-ai-shoes");
    
    const tipTxt = document.getElementById(isStandalone ? "ai-tip-txt" : "quick-ai-tip");

    if (scoreBar) scoreBar.style.width = `${compatibility}%`;
    if (scoreVal) scoreVal.innerText = `${compatibility}%`;
    if (sizeTxt) sizeTxt.innerText = `${randomSize} (Estimated)`;
    if (skinToneTxt) skinToneTxt.innerText = skinTone;
    if (dupattaTxt) dupattaTxt.innerText = spec.dupatta;
    if (bagTxt) bagTxt.innerText = spec.bag;
    if (shoesTxt) shoesTxt.innerText = spec.shoes;
    if (tipTxt) tipTxt.innerText = spec.tip;
  }

  // --- RESET/RETRY TRY-ON SCENE ---
  resetTryOn(isStandalone) {
    const suffix = isStandalone ? "standalone" : "quick";
    
    const uploader = document.getElementById(`${suffix}-uploader`);
    const compareContainer = document.getElementById(`${suffix}-compare-container`);
    const actionsPanel = document.getElementById(`${suffix}-actions-panel`);
    const promptPanel = document.getElementById(`${suffix}-assistant-prompt`);
    const resultPanel = document.getElementById(`${suffix}-assistant-result`);
    const fileInput = document.getElementById(`${suffix}-file-input`);

    if (uploader) uploader.style.display = "flex";
    if (compareContainer) compareContainer.classList.remove("active");
    if (actionsPanel) actionsPanel.classList.add("hidden");
    if (promptPanel) promptPanel.classList.remove("hidden");
    if (resultPanel) resultPanel.classList.add("hidden");
    if (fileInput) fileInput.value = "";
    
    if (isStandalone) {
      this.uploadedImageSrc = null;
    }
  }

  // --- DOWNLOAD RENDERED CANVAS COMPOSITE ---
  downloadResult(isStandalone) {
    if (!this.uploadedImageSrc) return;
    const suffix = isStandalone ? "standalone" : "quick";

    // Setup an HTML5 Canvas to composite the customer's face/before picture with the model fitting dress output
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext("2d");

    // Draw luxury borders and brand watermarks
    ctx.fillStyle = "#faf9f6"; // Cream background
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const imgBefore = new Image();
    const imgAfter = new Image();

    imgBefore.src = this.uploadedImageSrc;
    imgAfter.src = this.mockModelFits[this.selectedDress.id] || this.selectedDress.images[3];

    let loadedCount = 0;
    const onImageLoad = () => {
      loadedCount++;
      if (loadedCount === 2) {
        // Draw Original Portrait left half
        ctx.drawImage(imgBefore, 0, 0, 390, 520, 10, 10, 380, 500);
        
        // Draw AI draping portrait right half
        ctx.drawImage(imgAfter, 0, 0, 390, 520, 410, 10, 380, 500);

        // Add brand watermark labels
        ctx.fillStyle = "#1b4332"; // Forest green footer bar
        ctx.fillRect(0, 530, canvas.width, 70);

        ctx.fillStyle = "#faf9f6";
        ctx.font = "20px Georgia";
        ctx.fillText("Mehtab Garments | AI Fitting Studio", 30, 570);

        ctx.fillStyle = "#d4af37"; // Golden accent
        ctx.font = "14px Arial";
        ctx.fillText(`Outfit: ${this.selectedDress.title}`, canvas.width - 320, 570);

        // Convert canvas to download action
        const link = document.createElement("a");
        link.download = `mehtab-ai-fit-${this.selectedDress.id}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
      }
    };

    imgBefore.onload = onImageLoad;
    imgAfter.onload = onImageLoad;
    
    // In case image loading is immediate/cached
    if (imgBefore.complete) imgBefore.onload();
    if (imgAfter.complete) imgAfter.onload();
  }

  // --- SHARE RESULT SIMULATION ---
  shareResult() {
    alert("🔗 Dress Fit URL copied to clipboard! Share on WhatsApp, Facebook, or Instagram to show your friends your Mehtab Outfit.");
  }
}

// Instantiate engine when DOM is ready
let aiTryOnEngine;
document.addEventListener("DOMContentLoaded", () => {
  aiTryOnEngine = new AITryOnEngine();
});
