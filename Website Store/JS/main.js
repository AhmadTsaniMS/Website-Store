document.addEventListener("DOMContentLoaded", () => {
  initScrollReveal();
  initPageTransitions();
  initMobileMenu();
});

// --- SCROLL REVEAL ANIMATION ---
function initScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal, .card, .cardp, .hero-box, .table-wrap");
  
  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        // Option to stop observing once animated
        observer.unobserve(entry.target);
      }
    });
  };

  const revealObserver = new IntersectionObserver(revealCallback, {
    root: null, // viewport
    threshold: 0.1, // trigger when 10% visible
    rootMargin: "0px 0px -50px 0px" // trigger slightly before entering
  });

  revealElements.forEach(el => {
    el.classList.add("reveal-init");
    revealObserver.observe(el);
  });
}

// --- AJAX PAGE/TAB TRANSITIONS ---
function initPageTransitions() {
  // Capture all navigation menu links and buttons with page links
  const links = document.querySelectorAll('a[href$=".html"], a[href^="/HTML/"], .menu a, .brand');
  const mainContent = document.querySelector("main");
  
  if (!mainContent) return;

  // Function to load page content asynchronously
  async function loadPage(url, pushToHistory = true) {
    try {
      // Add transition class for fade-out
      mainContent.classList.add("page-transition-exit");
      
      // Wait for exit animation to complete (approx 300ms)
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const response = await fetch(url);
      if (!response.ok) throw new Error("Gagal memuat halaman");
      
      const htmlText = await response.text();
      
      // Parse HTML
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlText, "text/html");
      
      // Get new main content and page title
      const newMain = doc.querySelector("main");
      const newTitle = doc.title;
      
      if (!newMain) {
        // Fallback if structure is different
        window.location.href = url;
        return;
      }
      
      // Update Title
      document.title = newTitle;
      
      // Replace main content
      mainContent.innerHTML = newMain.innerHTML;
      mainContent.className = newMain.className; // copy classes if any
      
      // Update browser history
      if (pushToHistory) {
        history.pushState({ url }, newTitle, url);
      }
      
      // Update active nav state
      updateActiveNavLink(url);
      
      // Re-initialize animations and handlers on new content
      initScrollReveal();
      
      // Scroll back to top smoothly or to hash if present
      const hash = url.split("#")[1];
      if (hash) {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      
      // Trigger fade-in animation
      mainContent.classList.remove("page-transition-exit");
      mainContent.classList.add("page-transition-enter");
      
      setTimeout(() => {
        mainContent.classList.remove("page-transition-enter");
      }, 300);

      // Re-bind buttons inside the new main content if they link to pages
      bindDynamicLinks();
      
    } catch (error) {
      console.error("Kesalahan transisi halaman:", error);
      // Fallback navigation
      window.location.href = url;
    }
  }

  function updateActiveNavLink(url) {
    const filename = url.substring(url.lastIndexOf("/") + 1);
    const navLinks = document.querySelectorAll(".menu a");
    navLinks.forEach(link => {
      const linkHref = link.getAttribute("href");
      if (linkHref === filename || (filename === "" && linkHref === "index.html")) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }

  function bindDynamicLinks() {
    const pageLinks = document.querySelectorAll('a[href$=".html"], .btn.beli, .btn.alt');
    pageLinks.forEach(link => {
      link.addEventListener("click", (e) => {
        let href = link.getAttribute("href");
        
        // Handle "Lihat Kategori" or "Pesan Sekarang" buttons which might not have href but point to certain pages
        if (!href) {
          if (link.textContent.includes("Kategori") || link.classList.contains("beli")) {
            if (window.location.pathname.includes("index.html") || window.location.pathname.endsWith("/")) {
              // On home page, decide destination based on product
              const cardTitle = link.closest(".card-body")?.querySelector("h3")?.textContent || "";
              if (cardTitle.includes("Item")) href = "Kategori.html";
              else if (cardTitle.includes("Top Up")) href = "topup.html";
              else if (cardTitle.includes("Joki")) href = "joki.html";
            }
          }
        }

        if (href && !href.startsWith("http") && !href.startsWith("#") && !href.startsWith("mailto:") && !href.startsWith("tel:")) {
          e.preventDefault();
          loadPage(href);
        }
      });
    });
  }

  // Intercept initial nav links
  const navLinks = document.querySelectorAll(".menu a, .brand");
  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (href && !href.startsWith("http") && !href.startsWith("#") && !href.startsWith("mailto:") && !href.startsWith("tel:")) {
        e.preventDefault();
        loadPage(href);
      }
    });
  });

  // Bind popstate (browser back/forward)
  window.addEventListener("popstate", (e) => {
    if (e.state && e.state.url) {
      loadPage(e.state.url, false);
    } else {
      // Fallback
      loadPage(window.location.pathname, false);
    }
  });

  // Set initial active nav link
  updateActiveNavLink(window.location.pathname);
  bindDynamicLinks();
}

// --- MOBILE MENU TOGGLE ---
function initMobileMenu() {
  const header = document.querySelector("header .container.nav");
  if (!header) return;

  // Create hamburger button dynamically if not exists
  let toggleBtn = document.querySelector(".mobile-menu-toggle");
  if (!toggleBtn) {
    toggleBtn = document.createElement("button");
    toggleBtn.className = "mobile-menu-toggle";
    toggleBtn.setAttribute("aria-label", "Buka menu navigasi");
    toggleBtn.innerHTML = `
      <span class="bar"></span>
      <span class="bar"></span>
      <span class="bar"></span>
    `;
    header.appendChild(toggleBtn);
  }

  const menu = document.querySelector(".menu");
  const authLinks = document.querySelector(".auth-links");

  toggleBtn.addEventListener("click", () => {
    toggleBtn.classList.toggle("active");
    if (menu) menu.classList.toggle("open");
    if (authLinks) authLinks.classList.toggle("open");
  });

  // Close menu when a link is clicked
  const navLinks = document.querySelectorAll(".menu a, .auth-links a");
  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      toggleBtn.classList.remove("active");
      if (menu) menu.classList.remove("open");
      if (authLinks) authLinks.classList.remove("open");
    });
  });
}
