/* Reusable Default component behavior. No framework or network requests. */
(() => {
  "use strict";
  document.querySelectorAll('input[type="range"]').forEach((range) => {
    const update = () => {
      const min = Number(range.min || 0);
      const max = Number(range.max || 100);
      const percent = max > min ? (Number(range.value) - min) / (max - min) * 100 : 0;
      range.style.setProperty("--ca-range-fill", Math.max(0, Math.min(100, percent)) + "%");
    };
    update();
    range.addEventListener("input", update);
    range.form?.addEventListener("reset", () => requestAnimationFrame(update));
  });
  // Accept older snippets, but render one linked label with a decorative chevron.
  document.querySelectorAll('nav[data-layout] button[data-nav-toggle]').forEach(button => {
    const link = button.previousElementSibling;
    if (!link?.matches('a')) return;
    link.dataset.navToggle = '';
    link.setAttribute('aria-controls', button.getAttribute('aria-controls'));
    link.setAttribute('aria-expanded', 'false');
    const icon = button.querySelector('svg');
    if (icon) link.append(icon);
    button.remove();
  });
  // Responsive navigation is part of the theme, not the preview layout.
  const tabletNav = matchMedia("(max-width: 1024px)");
  const mobileNav = matchMedia("(max-width: 700px)");
  const compactNav = nav => nav.dataset.layout === "sidebar" ? mobileNav.matches : tabletNav.matches;
  document.querySelectorAll("nav[data-layout]").forEach((nav, index) => {
    const list = nav.querySelector(":scope > ul");
    if (!list) return;
    if (!list.id) {
      let id = "ca-navigation-" + (index + 1);
      while (document.getElementById(id)) id += "-menu";
      list.id = id;
    }
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.dataset.navMenu = "";
    toggle.setAttribute("aria-label", "Open navigation menu");
    toggle.setAttribute("aria-controls", list.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    nav.insertBefore(toggle, list);
    nav.dataset.navEnhanced = "";
    function setMenu(open, focus = false) {
      nav.dataset.menuOpen = String(open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      if (!open) nav.querySelectorAll('[data-nav-toggle][aria-expanded="true"]').forEach(button => closeNav(button));
      if (focus) toggle.focus();
    }
    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("keydown", event => {
      if (event.key === "Escape" && !event.defaultPrevented && toggle.getAttribute("aria-expanded") === "true") {
        event.preventDefault(); setMenu(false, true);
      }
    });
    nav.addEventListener("click", event => { if (compactNav(nav) && !event.defaultPrevented && event.target.closest("a")) setMenu(false); });
    document.addEventListener("click", event => { if (!nav.contains(event.target)) setMenu(false); });
    nav.addEventListener("focusout", () => requestAnimationFrame(() => { if (compactNav(nav) && !nav.contains(document.activeElement)) setMenu(false); }));
    const sync = () => {
      toggle.hidden = !compactNav(nav);
      setMenu(false);
      nav.querySelectorAll("li > ul").forEach(panel => { panel.style.removeProperty("left"); panel.style.removeProperty("top"); });
    };
    tabletNav.addEventListener("change", sync);
    mobileNav.addEventListener("change", sync);
    sync();
  });

  // Dropdown navigation: hover/focus reveals children; linked labels navigate.
  const navButtons = [
    ...document.querySelectorAll("nav[data-layout] [data-nav-toggle]"),
  ];
  const isAccordion = element => compactNav(element.closest("nav[data-layout]")) || Boolean(element.closest('nav[data-layout="sidebar"][data-side="left"][data-style="edge"]'));
  const navAnimations = new WeakMap();
  function setNavPanel(button, panel, expanded) {
    const running = navAnimations.get(panel);
    if (!running && button.getAttribute("aria-expanded") === String(expanded)) return;
    const start = panel.hidden ? 0 : panel.getBoundingClientRect().height;
    running?.cancel();
    navAnimations.delete(panel);
    panel.style.overflow = "";
    if (!expanded && panel.hidden) return;
    if (!isAccordion(button) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      panel.hidden = !expanded;
      return;
    }
    panel.hidden = false;
    panel.style.overflow = "hidden";
    const animation = panel.animate({ height: [start + "px", (expanded ? panel.scrollHeight : 0) + "px"], opacity: expanded ? [0, 1] : [1, 0] }, { duration: 220, easing: "ease-out" });
    navAnimations.set(panel, animation);
    animation.onfinish = () => {
      panel.hidden = !expanded;
      panel.style.overflow = "";
      navAnimations.delete(panel);
    };
  }
  let restoringNavFocus = false;
  function closeNav(button, focus = false) {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    panel
      .querySelectorAll("[data-nav-toggle]")
      .forEach((child) => closeNav(child));
    setNavPanel(button, panel, false);
    button.setAttribute("aria-expanded", "false");
    if (focus) { restoringNavFocus = true; button.focus(); restoringNavFocus = false; }
  }
  function openNav(button, focus = false) {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const list = button.closest("li").parentElement;
    [...list.children].forEach((item) => {
      const sibling = [...item.children].find((el) =>
        el.matches("[data-nav-toggle]"),
      );
      if (sibling && sibling !== button) closeNav(sibling);
    });
    setNavPanel(button, panel, true);
    panel.removeAttribute("data-align");
    button.setAttribute("aria-expanded", "true");
    if (!isAccordion(button)) {
      const anchor = button.closest("li").getBoundingClientRect();
      const bounds = panel.getBoundingClientRect();
      const nested = button.closest("ul").parentElement.matches("li");
      const nav = button.closest("nav[data-layout]");
      const sidebar = nav.dataset.layout === "sidebar";
      // Measure from the outer navigation surface, including its padding.
      const surface = nested ? button.closest("ul").getBoundingClientRect() : nav.getBoundingClientRect();
      const gap = Number.parseFloat(getComputedStyle(nav).getPropertyValue("--ca-nav-dropdown-gap")) || 12;
      const parent = button.getBoundingClientRect();
      let left = nested || sidebar ? surface.right + gap : parent.left + (parent.width - bounds.width) / 2;
      let top = nested || sidebar ? anchor.top : surface.bottom + gap;
      if (left + bounds.width > innerWidth - 12 && (nested || sidebar)) left = surface.left - bounds.width - gap;
      if (top + bounds.height > innerHeight - 12) top = (nested || sidebar ? anchor.top : surface.top) - bounds.height - gap;
      panel.style.left = (Math.max(12, Math.min(left, innerWidth - bounds.width - 12)) - anchor.left) + "px";
      panel.style.top = (top - anchor.top) + "px";
    }
    if (focus) panel.querySelector("a")?.focus();
  }
  navButtons.forEach((trigger) => {
    const item = trigger.closest('li');
    const nested = item.parentElement.parentElement.matches('li');
    if (nested && !trigger.querySelector('[data-nav-label]')) {
      const label = document.createElement('span');
      label.dataset.navLabel = '';
      [...trigger.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).forEach(node => label.append(node));
      trigger.prepend(label);
    }
    let closeTimer;
    const cancelClose = () => clearTimeout(closeTimer);
    item.addEventListener('mouseenter', () => {
      cancelClose();
      if (!compactNav(trigger.closest('nav[data-layout]'))) openNav(trigger);
    });
    item.addEventListener('mouseleave', () => {
      if (compactNav(trigger.closest('nav[data-layout]'))) return;
      closeTimer = setTimeout(() => {
        if (!item.contains(document.activeElement)) closeNav(trigger);
      }, 220);
    });
    item.addEventListener('focusin', () => {
      cancelClose();
      if (!restoringNavFocus && !compactNav(trigger.closest('nav[data-layout]'))) openNav(trigger);
    });
    item.addEventListener('focusout', event => {
      if (!item.contains(event.relatedTarget) && !item.matches(':hover') && !compactNav(trigger.closest('nav[data-layout]'))) closeNav(trigger);
    });
    trigger.addEventListener('click', event => {
      // Nested linked text keeps its destination; the remaining row toggles children.
      const compact = compactNav(trigger.closest('nav[data-layout]'));
      if (trigger.matches('a[href]') && (!compact || (nested && (event.target.closest('[data-nav-label]') || event.detail === 0)))) return;
      event.preventDefault();
      trigger.getAttribute('aria-expanded') === 'true' ? closeNav(trigger) : openNav(trigger);
    });
    trigger.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault(); openNav(trigger, true);
      }
    });
  });
  document.querySelectorAll("nav[data-layout]").forEach((nav) => {
    nav.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      const panel = event.target.closest("ul[id]");
      const button = panel
        ? navButtons.find((b) => b.getAttribute("aria-controls") === panel.id)
        : event.target.closest("[data-nav-toggle]");
      if (button) {
        event.preventDefault();
        event.stopPropagation();
        closeNav(button, true);
      }
    });
    nav.addEventListener("focusout", (event) => {
      if (!isAccordion(nav) && !nav.contains(event.relatedTarget))
        nav
          .querySelectorAll("[data-nav-toggle]")
          .forEach((button) => closeNav(button));
    });
  });
  document.addEventListener("click", (event) => {
    document.querySelectorAll("nav[data-layout]").forEach((nav) => {
      if (!isAccordion(nav) && !nav.contains(event.target))
        nav
          .querySelectorAll("[data-nav-toggle]")
          .forEach((button) => closeNav(button));
    });
  });
  // Related disclosures share a data-accordion owner; other details stay independent.
  const disclosures = new Map();
  document.querySelectorAll("details").forEach((details) => {
    const summary = details.querySelector(":scope > summary");
    if (!summary) return;
    let animation;
    let expanded = details.open;
    const setExpanded = (next) => {
      if (expanded === next && !animation) return;
      const start = details.getBoundingClientRect().height;
      animation?.cancel();
      expanded = next;
      details.style.height = "";
      details.open = true;
      const border = parseFloat(getComputedStyle(details).borderTopWidth) + parseFloat(getComputedStyle(details).borderBottomWidth);
      const end = expanded ? details.getBoundingClientRect().height : summary.getBoundingClientRect().height + border;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        details.open = expanded;
        details.style.overflow = "";
        animation = null;
        return;
      }
      details.style.overflow = "hidden";
      animation = details.animate({ height: [start + "px", end + "px"] }, {
        duration: 260, easing: "cubic-bezier(.2,.7,.2,1)"
      });
      animation.onfinish = () => {
        details.open = expanded;
        details.style.overflow = "";
        animation = null;
      };
    };
    disclosures.set(details, setExpanded);
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      const next = !expanded;
      const group = details.closest("[data-accordion]");
      if (next && group) {
        group.querySelectorAll("details").forEach((sibling) => {
          if (sibling !== details && sibling.closest("[data-accordion]") === group) disclosures.get(sibling)?.(false);
        });
      }
      setExpanded(next);
    });
  });
  function positionOverlay(panel, trigger, preferred) {
    const r = trigger.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    const gap = 10, edge = 8;
    const space = { top: r.top, bottom: innerHeight - r.bottom, left: r.left, right: innerWidth - r.right };
    let side = preferred;
    const needed = side === "left" || side === "right" ? p.width : p.height;
    const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" };
    if (space[side] < needed + gap && space[opposite[side]] > space[side]) side = opposite[side];
    let x = r.left + (r.width - p.width) / 2;
    let y = r.top + (r.height - p.height) / 2;
    if (side === "left") x = r.left - p.width - gap;
    if (side === "right") x = r.right + gap;
    if (side === "top") y = r.top - p.height - gap;
    if (side === "bottom") y = r.bottom + gap;
    x = Math.max(edge, Math.min(x, innerWidth - p.width - edge));
    y = Math.max(edge, Math.min(y, innerHeight - p.height - edge));
    panel.style.left = x + "px";
    panel.style.top = y + "px";
    panel.dataset.side = side;
    const arrow = side === "top" || side === "bottom" ? r.left + r.width / 2 - x : r.top + r.height / 2 - y;
    panel.style.setProperty("--ca-arrow-offset", arrow + "px");
  }
  document.querySelectorAll("[popovertarget]").forEach((trigger) => {
    const panel = document.getElementById(trigger.getAttribute("popovertarget"));
    if (!panel) return;
    const place = () => positionOverlay(panel, trigger, panel.id.split("-").pop());
    panel.addEventListener("toggle", () => { if (panel.matches(":popover-open")) place(); });
    window.addEventListener("resize", () => { if (panel.matches(":popover-open")) place(); });
    window.addEventListener("scroll", () => { if (panel.matches(":popover-open")) place(); }, true);
  });
  document.querySelectorAll("button[title]").forEach((trigger, index) => {
    const tip = document.createElement("div");
    tip.className = "ca-tooltip";
    tip.id = "ca-tooltip-" + index;
    tip.setAttribute("role", "tooltip");
    tip.setAttribute("popover", "manual");
    tip.textContent = trigger.title;
    trigger.removeAttribute("title");
    document.body.append(tip);
    const previousDescription = trigger.getAttribute("aria-describedby");
    const show = () => {
      tip.showPopover();
      trigger.setAttribute("aria-describedby", [previousDescription, tip.id].filter(Boolean).join(" "));
      const direction = trigger.textContent.trim().toLowerCase();
      positionOverlay(tip, trigger, ["top", "bottom", "left", "right"].includes(direction) ? direction : "top");
    };
    const hide = () => {
      tip.hidePopover();
      if (previousDescription) trigger.setAttribute("aria-describedby", previousDescription);
      else trigger.removeAttribute("aria-describedby");
    };
    trigger.addEventListener("pointerenter", show);
    trigger.addEventListener("focus", show);
    trigger.addEventListener("pointerleave", () => { if (document.activeElement !== trigger) hide(); });
    trigger.addEventListener("blur", hide);
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") hide(); });
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
  });
  const closePopovers = (except = null) => {
    document.querySelectorAll("[data-popover]").forEach((button) => {
      const panel = document.getElementById(button.dataset.popover);
      if (panel && panel !== except) {
        panel.hidden = true;
        button.setAttribute("aria-expanded", "false");
      }
    });
  };
  document.querySelectorAll("[data-tabs]").forEach((group) => {
    const tabs = [...group.querySelectorAll('[role="tab"]')];
    const activate = (tab) => {
      tabs.forEach((item) => {
        const active = item === tab;
        item.setAttribute("aria-selected", String(active));
        item.tabIndex = active ? 0 : -1;
        document.getElementById(item.getAttribute("aria-controls")).hidden =
          !active;
      });
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (event) => {
        const next =
          event.key === "ArrowRight"
            ? (index + 1) % tabs.length
            : event.key === "ArrowLeft"
              ? (index + tabs.length - 1) % tabs.length
              : event.key === "Home"
                ? 0
                : event.key === "End"
                  ? tabs.length - 1
                  : null;
        if (next === null) return;
        event.preventDefault();
        activate(tabs[next]);
        tabs[next].focus();
      });
    });
  });
  document.addEventListener("click", (event) => {
    const open = event.target.closest("[data-open-modal]");
    if (open) {
      const dialog = document.getElementById(open.dataset.openModal);
      if (dialog && !dialog.open) {
        dialog._opener = open;
        dialog.showModal();
      }
    }
    const close = event.target.closest("[data-close-modal]");
    if (close) close.closest("dialog")?.close();
    const dismiss = event.target.closest("[data-dismiss-alert]");
    if (dismiss) {
      const alert = dismiss.closest('[class^="alert-"]');
      const next = alert.nextElementSibling?.querySelector("button");
      alert.remove();
      const feedback = document.getElementById("notice-feedback");
      if (feedback) feedback.textContent = "Sample notice dismissed.";
      if (next) next.focus();
      else if (feedback) {
        feedback.tabIndex = -1;
        feedback.focus();
      }
    }
    const trigger = event.target.closest("[data-popover]");
    if (trigger) {
      const panel = document.getElementById(trigger.dataset.popover);
      const opening = panel.hidden;
      closePopovers(panel);
      panel.hidden = !opening;
      trigger.setAttribute("aria-expanded", String(opening));
    } else if (event.target.closest("[data-close-popover]")) {
      const panel = event.target.closest(".popover");
      panel.hidden = true;
      const owner = document.querySelector(`[data-popover="${panel.id}"]`);
      owner?.setAttribute("aria-expanded", "false");
      owner?.focus();
    } else if (!event.target.closest(".popover")) closePopovers();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const open = document.querySelector('[data-popover][aria-expanded="true"]');
    closePopovers();
    open?.focus();
    document
      .querySelectorAll(".dropdown details[open], .dropdown[open]")
      .forEach((item) => {
        item.open = false;
      });
  });
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("close", () => dialog._opener?.focus());
    dialog.addEventListener("click", (event) => {
      const rect = dialog.getBoundingClientRect();
      if (
        event.target === dialog &&
        (event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom)
      )
        dialog.close();
    });
  });
})();
