/* SignalDéchets — interactions */
(function () {
  "use strict";

  /* Signale que JS est présent : le CSS ne masque les .reveal que dans ce cas */
  document.documentElement.classList.add("js");

  /* ── Barre haute : trait quand on quitte le sommet ── */
  var topbar = document.querySelector(".topbar");
  var majTopbar = function () {
    topbar.classList.toggle("est-scrolle", window.scrollY > 8);
  };
  majTopbar();
  window.addEventListener("scroll", majTopbar, { passive: true });

  /* ── Menu mobile ── */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("mainnav");

  var fermerMenu = function () {
    nav.classList.remove("est-ouvert");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Ouvrir le menu");
  };

  burger.addEventListener("click", function () {
    var ouvert = nav.classList.toggle("est-ouvert");
    burger.setAttribute("aria-expanded", String(ouvert));
    burger.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
  });

  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) fermerMenu();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("est-ouvert")) {
      fermerMenu();
      burger.focus();
    }
  });

  /* ── Apparitions au défilement ── */
  var reveals = document.querySelectorAll(".reveal");
  var prefereReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefereReduit || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("est-visible"); });
  } else {
    var observateur = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (entree) {
        if (entree.isIntersecting) {
          entree.target.classList.add("est-visible");
          observateur.unobserve(entree.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { observateur.observe(el); });
  }

  /* ── Compteurs de la bande de chiffres ── */
  var compteurs = document.querySelectorAll("[data-compteur]");
  if (!prefereReduit && "IntersectionObserver" in window && compteurs.length) {
    var obsCompteurs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (entree) {
        if (!entree.isIntersecting) return;
        obsCompteurs.unobserve(entree.target);

        var el = entree.target;
        var cible = parseFloat(el.getAttribute("data-cible"));
        var prefixe = el.getAttribute("data-prefixe") || "";
        var suffixe = el.getAttribute("data-suffixe") || "";
        var duree = 1100;
        var debut = null;

        var pas = function (ts) {
          if (!debut) debut = ts;
          var progression = Math.min((ts - debut) / duree, 1);
          var attenue = 1 - Math.pow(1 - progression, 3);
          var valeur = Math.round(cible * attenue);
          el.textContent = prefixe + valeur.toLocaleString("fr-FR") + suffixe;
          if (progression < 1) requestAnimationFrame(pas);
        };
        requestAnimationFrame(pas);
      });
    }, { threshold: 0.5 });
    compteurs.forEach(function (c) { obsCompteurs.observe(c); });
  }

  /* ── Formulaire de raccordement (démo front) ── */
  var form = document.getElementById("form-contact");
  var succes = document.getElementById("form-success");

  if (form && succes) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      /* Validation native, champ par champ, focus sur le premier invalide */
      var champs = form.querySelectorAll("input, textarea");
      var premierInvalide = null;
      champs.forEach(function (champ) {
        if (!premierInvalide && !champ.checkValidity()) premierInvalide = champ;
      });
      if (premierInvalide) {
        premierInvalide.reportValidity();
        premierInvalide.focus();
        return;
      }

      succes.hidden = false;
      succes.setAttribute("role", "status");
      succes.setAttribute("tabindex", "-1");
      succes.focus();
    });
  }
})();
