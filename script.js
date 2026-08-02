document.addEventListener("DOMContentLoaded", () => {
  const canAnimate =
    typeof window.gsap !== "undefined" &&
    typeof window.ScrollTrigger !== "undefined";
  if (canAnimate) gsap.registerPlugin(ScrollTrigger);

  const navbar = document.getElementById("navbar");
  const updateNavbar = (scrollY) =>
    navbar?.classList.toggle("is-scrolled", scrollY > 40);
  const lenis =
    canAnimate && typeof window.Lenis === "function"
      ? new window.Lenis({
          lerp: 0.085,
          smoothWheel: true,
          wheelMultiplier: 0.9,
          touchMultiplier: 1,
          easing: (t) => 1 - Math.pow(1 - t, 4),
        })
      : null;

  if (lenis) {
    lenis.on("scroll", (e) => {
      ScrollTrigger.update();
      updateNavbar(e.scroll);
    });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const handleNativeScroll = () => updateNavbar(window.scrollY);
    window.addEventListener("scroll", handleNativeScroll, { passive: true });
    handleNativeScroll();
  }

  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (menuToggle && mobileMenu) {
    const spans = menuToggle.querySelectorAll("span");
    function setMenuState(open) {
      mobileMenu.classList.toggle("open", open);
      mobileMenu.setAttribute("aria-hidden", String(!open));
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (spans.length === 3) {
        spans[0].style.transform = open
          ? "rotate(45deg) translate(5px,5px)"
          : "";
        spans[1].style.opacity = open ? "0" : "1";
        spans[2].style.transform = open
          ? "rotate(-45deg) translate(5px,-5px)"
          : "";
      }
      document.body.style.overflow = open ? "hidden" : "";
      if (lenis) open ? lenis.stop() : lenis.start();
    }
    function toggleMenu() {
      setMenuState(!mobileMenu.classList.contains("open"));
    }
    menuToggle.addEventListener("click", toggleMenu);
    document.querySelectorAll(".mobile-link").forEach((l) =>
      l.addEventListener("click", () => {
        if (mobileMenu.classList.contains("open")) toggleMenu();
      }),
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileMenu.classList.contains("open")) {
        setMenuState(false);
        menuToggle.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768 && mobileMenu.classList.contains("open")) {
        setMenuState(false);
      }
    });
  }

  if (!canAnimate) {
    document
      .querySelectorAll(
        ".reveal, .hero-label, .hero-para, .hero-actions, .hero-socials",
      )
      .forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
  }

  if (canAnimate) {
    // Split every h1 into individual words while preserving nested styling and line breaks.
    function splitHeadingWords(heading) {
      const label = heading.textContent.replace(/\s+/g, " ").trim();
      heading.setAttribute("aria-label", label);

      const textNodes = [];
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) textNodes.push(walker.currentNode);

      textNodes.forEach((textNode) => {
        const parts = textNode.textContent.split(/(\s+)/);
        const fragment = document.createDocumentFragment();

        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            fragment.appendChild(document.createTextNode(" "));
            return;
          }
          const word = document.createElement("span");
          word.className = "heading-word";
          word.textContent = part;
          fragment.appendChild(word);
        });
        textNode.replaceWith(fragment);
      });

      return heading.querySelectorAll(".heading-word");
    }

    const headingWordGroups = Array.from(document.querySelectorAll("h1")).map(
      (heading) => ({
        heading,
        words: splitHeadingWords(heading),
      }),
    );
    const heroHeading = document.querySelector(".hero h1");
    const heroWords = headingWordGroups.find(
      ({ heading }) => heading === heroHeading,
    )?.words;

    // GSAP ENTRANCE ANIMATION -- Hero image and text enter from their own axes.
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(
      ".hero-image",
      { opacity: 0, y: 80 },
      { opacity: 1, y: 0, duration: 1.25 },
    )
      .fromTo(
        ".hero-label",
        { opacity: 0, x: -28 },
        { opacity: 1, x: 0, duration: 0.65 },
        "-=.8",
      )
      .fromTo(
        heroWords,
        { opacity: 0, yPercent: 115 },
        { opacity: 1, yPercent: 0, duration: 0.85, stagger: 0.1 },
        "-=.35",
      )
      .fromTo(
        ".hero-para",
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.7 },
        "-=.45",
      )
      .fromTo(
        ".hero-actions",
        { opacity: 0, x: -28 },
        { opacity: 1, x: 0, duration: 0.7 },
        "-=.5",
      )
      .fromTo(
        ".hero-socials",
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.65 },
        "-=.45",
      );

    // Reveal headings below the hero as they enter the viewport. The hero title keeps
    // its completed entrance state instead of fading out while the page scrolls.
    headingWordGroups.forEach(({ heading, words }) => {
      if (heading === heroHeading) {
        return;
      }

      gsap.fromTo(
        words,
        { opacity: 0, yPercent: 115 },
        {
          opacity: 1,
          yPercent: 0,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: heading,
            start: "top 90%",
            end: "top 55%",
            scrub: 0.8,
          },
        },
      );
    });
    // GSAP SCROLL ANIMATION -- All elements marked with .reveal across About, Projects, Showcase, and Contact
    gsap.utils.toArray(".reveal").forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            toggleActions: "play none none none",
          },
        },
      );
    });

    // GSAP SCROLL ANIMATION -- About section image parallax (.about-image)
    gsap.to(".about-image", {
      yPercent: -10,
      ease: "none",
      scrollTrigger: {
        trigger: "#about",
        start: "top bottom",
        end: "bottom top",
        scrub: 0.8,
      },
    });

    // GSAP SCROLL ANIMATION -- Skills cards staggered entrance (.skill-card)
    gsap.fromTo(
      ".skill-card",
      { opacity: 0, y: 35, scale: 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".skills", start: "top 78%", once: true },
      },
    );

    const stats = document.querySelectorAll(".stat-num[data-target]");
    stats.forEach((stat) => {
      const target = +stat.dataset.target;
      // GSAP SCROLL ANIMATION -- About section statistic counters (.stat-num[data-target])
      ScrollTrigger.create({
        trigger: stat,
        start: "top 90%",
        onEnter: () => {
          gsap.to(stat, {
            innerText: target,
            duration: 2,
            snap: { innerText: 1 },
            ease: "power2.out",
          });
        },
        once: true,
      });
    });
    const horizontal = document.getElementById("horizontal");
    const track = document.getElementById("horizontal-track");
    const viewport = horizontal?.querySelector(".showcase-viewport");
    let horizontalTween;

    function getHorizontalDistance() {
      return Math.max(0, track.scrollWidth - viewport.clientWidth);
    }

    function setupHorizontalShowcase() {
      if (horizontalTween) {
        horizontalTween.scrollTrigger.kill();
        horizontalTween.kill();
        horizontalTween = null;
      }

      gsap.set(track, { x: 0 });
      const distance = getHorizontalDistance();
      if (!distance) return;

      // GSAP SCROLL ANIMATION -- Horizontal showcase track (#horizontal-track) pinned to #horizontal
      horizontalTween = gsap.to(track, {
        x: () => -getHorizontalDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: horizontal,
          start: "top top",
          end: () => "+=" + getHorizontalDistance(),
          scrub: 0.65,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
    }

    if (track && viewport) {
      // Wait for image/layout sizing, then rebuild after responsive resizes.
      window.addEventListener(
        "load",
        () => {
          setupHorizontalShowcase();
          ScrollTrigger.refresh();
        },
        { once: true },
      );

      let resizeTimer;
      window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          setupHorizontalShowcase();
          ScrollTrigger.refresh();
        }, 150);
      });
    }
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        gsap.to(btn, {
          x: x * 0.3,
          y: y * 0.3,
          duration: 0.3,
          ease: "power2.out",
        });
      });
      btn.addEventListener("mouseleave", () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1,.4)" });
      });
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const hash = a.getAttribute("href");
      if (!hash || hash === "#") {
        e.preventDefault();
        return;
      }

      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -80 });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  const contactForm = document.getElementById("contact-form");
  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    window.alert("Thank you! This is a demo form.");
  });
});
