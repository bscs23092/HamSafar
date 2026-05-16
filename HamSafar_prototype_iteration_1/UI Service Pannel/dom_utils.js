// =============================================================================
// FILE:    dom_utils.js
// PURPOSE: General-purpose browser DOM and UI utility functions.
//          Self-contained — no framework, no build tool, no npm required.
//          Drop this file into any HTML page with a <script> tag and go.
// LANGUAGE: Vanilla JavaScript (ES2020+)
// ENVIRONMENT: Modern browsers (Chrome 80+, Firefox 75+, Safari 13+, Edge 80+)
// =============================================================================

"use strict"; // Enable strict mode to catch common coding mistakes early.


// =============================================================================
// SECTION 1: ELEMENT SELECTION & TRAVERSAL
// Shortcuts and helpers for finding elements in the DOM.
// =============================================================================

/**
 * Select a single element matching a CSS selector.
 * Shorthand for document.querySelector() with an optional root element.
 *
 * @param {string}  selector - Any valid CSS selector string.
 * @param {Element} [root=document] - The element to search within.
 * @returns {Element|null} The first matching element, or null if none found.
 *
 * @example
 *   const btn = $(".submit-btn");
 *   const input = $("input[type=email]", myForm);
 */
function $(selector, root = document) {
  return root.querySelector(selector);
}


/**
 * Select all elements matching a CSS selector, returned as a plain Array.
 * Unlike querySelectorAll(), the result supports .map(), .filter(), etc.
 *
 * @param {string}  selector - Any valid CSS selector string.
 * @param {Element} [root=document] - The element to search within.
 * @returns {Element[]} Array of matching elements (may be empty).
 *
 * @example
 *   const allLinks = $$("a[href]");
 *   allLinks.forEach(link => console.log(link.href));
 */
function $$(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}


/**
 * Walk up the DOM tree from a given element, looking for a CSS selector match.
 * Starts with the element itself, then checks each ancestor in turn.
 *
 * @param {Element} el       - The starting element.
 * @param {string}  selector - The CSS selector to match against.
 * @returns {Element|null} The first matching ancestor (or the element itself).
 *
 * @example
 *   document.addEventListener("click", (e) => {
 *     const card = closest(e.target, ".card");
 *     if (card) console.log("Clicked inside a card:", card);
 *   });
 */
function closest(el, selector) {
  // .closest() is natively available but this wraps it with a null guard.
  return el ? el.closest(selector) : null;
}


/**
 * Get all sibling elements of a given element (excludes the element itself).
 *
 * @param {Element} el - The reference element.
 * @returns {Element[]} Array of sibling elements.
 *
 * @example
 *   const tabs = siblings($(".tab.active"));
 *   tabs.forEach(t => t.classList.remove("active"));
 */
function siblings(el) {
  if (!el || !el.parentElement) return [];
  return Array.from(el.parentElement.children).filter(child => child !== el);
}


// =============================================================================
// SECTION 2: CLASS & ATTRIBUTE MANIPULATION
// Helpers for toggling classes, reading/writing attributes, and data values.
// =============================================================================

/**
 * Add one or more CSS class names to an element.
 *
 * @param {Element}    el       - Target DOM element.
 * @param {...string}  classes  - One or more class name strings.
 *
 * @example
 *   addClass(myDiv, "active", "highlighted");
 */
function addClass(el, ...classes) {
  el.classList.add(...classes);
}


/**
 * Remove one or more CSS class names from an element.
 *
 * @param {Element}   el      - Target DOM element.
 * @param {...string} classes - One or more class name strings.
 *
 * @example
 *   removeClass(myDiv, "loading", "disabled");
 */
function removeClass(el, ...classes) {
  el.classList.remove(...classes);
}


/**
 * Toggle a CSS class on an element. Optionally force add or remove.
 *
 * @param {Element} el        - Target DOM element.
 * @param {string}  className - The class to toggle.
 * @param {boolean} [force]   - If true, add; if false, remove; if omitted, toggle.
 * @returns {boolean} True if the class is now present, false otherwise.
 *
 * @example
 *   toggleClass(menu, "open");           // Toggles
 *   toggleClass(menu, "open", true);     // Always adds
 */
function toggleClass(el, className, force) {
  return el.classList.toggle(className, force);
}


/**
 * Check whether an element currently has a specific CSS class.
 *
 * @param {Element} el        - The element to inspect.
 * @param {string}  className - Class name to look for.
 * @returns {boolean}
 *
 * @example
 *   if (hasClass(btn, "disabled")) return;
 */
function hasClass(el, className) {
  return el.classList.contains(className);
}


/**
 * Set one or more HTML attributes on an element.
 *
 * @param {Element} el    - Target DOM element.
 * @param {Object}  attrs - Key-value pairs of attribute names and values.
 *
 * @example
 *   setAttrs(img, { src: "/photo.jpg", alt: "Profile photo", loading: "lazy" });
 */
function setAttrs(el, attrs) {
  Object.entries(attrs).forEach(([key, val]) => el.setAttribute(key, val));
}


/**
 * Read the value of a data-* attribute from an element.
 * The attribute name should be given without the "data-" prefix.
 *
 * @param {Element} el   - Target DOM element.
 * @param {string}  key  - data attribute key (without "data-" prefix).
 * @returns {string|undefined} The attribute value, or undefined if absent.
 *
 * @example
 *   // <div data-user-id="42"> → getData(el, "userId") → "42"
 *   const id = getData(myDiv, "userId");
 */
function getData(el, key) {
  return el.dataset[key];
}


// =============================================================================
// SECTION 3: ELEMENT CREATION & INSERTION
// Factory helpers for building and inserting DOM nodes.
// =============================================================================

/**
 * Create a new DOM element with optional attributes, text content, and classes.
 *
 * @param {string} tag      - HTML tag name (e.g. "div", "button", "span").
 * @param {Object} [opts]   - Options object:
 *   @param {string}   [opts.text]    - Text content (sets textContent).
 *   @param {string}   [opts.html]    - Inner HTML (sets innerHTML — use carefully).
 *   @param {string[]} [opts.classes] - Array of CSS class names to add.
 *   @param {Object}   [opts.attrs]   - Attributes to set via setAttribute.
 * @returns {Element} The newly created element.
 *
 * @example
 *   const btn = createElement("button", {
 *     text: "Click me",
 *     classes: ["btn", "btn-primary"],
 *     attrs: { type: "button", "data-action": "save" }
 *   });
 *   document.body.appendChild(btn);
 */
function createElement(tag, opts = {}) {
  const el = document.createElement(tag);

  if (opts.text)    el.textContent = opts.text;          // Safe text — no XSS risk
  if (opts.html)    el.innerHTML   = opts.html;          // ⚠ Sanitize before use
  if (opts.classes) el.classList.add(...opts.classes);
  if (opts.attrs)   setAttrs(el, opts.attrs);

  return el;
}


/**
 * Insert an element immediately before a reference element in the DOM.
 *
 * @param {Element} newEl - The element to insert.
 * @param {Element} refEl - The reference element (newEl goes before this).
 *
 * @example
 *   insertBefore(errorMsg, submitButton);
 */
function insertBefore(newEl, refEl) {
  refEl.parentNode.insertBefore(newEl, refEl);
}


/**
 * Insert an element immediately after a reference element in the DOM.
 *
 * @param {Element} newEl - The element to insert.
 * @param {Element} refEl - The reference element (newEl goes after this).
 *
 * @example
 *   insertAfter(tooltip, inputField);
 */
function insertAfter(newEl, refEl) {
  refEl.parentNode.insertBefore(newEl, refEl.nextSibling);
}


/**
 * Remove an element from the DOM if it exists.
 *
 * @param {Element} el - The element to remove.
 *
 * @example
 *   removeEl($(".toast-notification"));
 */
function removeEl(el) {
  if (el && el.parentNode) {
    el.parentNode.removeChild(el);                       // Compatible with all browsers
  }
}


/**
 * Empty all children from a container element.
 *
 * @param {Element} el - The element to clear.
 *
 * @example
 *   clearChildren($(".results-list")); // Wipe old search results
 */
function clearChildren(el) {
  while (el.firstChild) {
    el.removeChild(el.firstChild);                       // Remove nodes one by one
  }
}


// =============================================================================
// SECTION 4: EVENTS
// Ergonomic wrappers for addEventListener and related patterns.
// =============================================================================

/**
 * Attach an event listener to one or more elements.
 *
 * @param {Element|Element[]} target  - Single element or array of elements.
 * @param {string}            event   - Event name (e.g. "click", "input").
 * @param {Function}          handler - The callback function.
 * @param {Object|boolean}    [opts]  - Options passed to addEventListener.
 *
 * @example
 *   on($$(".nav-link"), "click", handleNavClick);
 *   on(document, "keydown", handleKeydown, { once: true });
 */
function on(target, event, handler, opts) {
  const targets = Array.isArray(target) ? target : [target];
  targets.forEach(el => el.addEventListener(event, handler, opts));
}


/**
 * Remove an event listener from one or more elements.
 *
 * @param {Element|Element[]} target  - Single element or array of elements.
 * @param {string}            event   - Event name.
 * @param {Function}          handler - The callback to remove (must be same reference).
 *
 * @example
 *   off(submitBtn, "click", onSubmit);
 */
function off(target, event, handler) {
  const targets = Array.isArray(target) ? target : [target];
  targets.forEach(el => el.removeEventListener(event, handler));
}


/**
 * Attach a delegated event listener to a parent element.
 * Fires the handler only when the actual event target matches a selector.
 * More efficient than attaching listeners to each child individually.
 *
 * @param {Element}  parent   - The ancestor element to listen on.
 * @param {string}   event    - Event name.
 * @param {string}   selector - CSS selector that the target must match.
 * @param {Function} handler  - Callback, called with (event, matchedElement).
 *
 * @example
 *   delegate(document.body, "click", ".delete-btn", (e, btn) => {
 *     removeEl(closest(btn, ".list-item"));
 *   });
 */
function delegate(parent, event, selector, handler) {
  parent.addEventListener(event, function (e) {
    const matched = e.target.closest(selector);          // Walk up from click target
    if (matched && parent.contains(matched)) {
      handler(e, matched);                               // Pass event + matched element
    }
  });
}


/**
 * Create a debounced version of a function.
 * The wrapped function delays execution until 'wait' ms have elapsed
 * since the last invocation — useful for search inputs, resize handlers, etc.
 *
 * @param {Function} func - The function to debounce.
 * @param {number}   wait - Milliseconds to wait after the last call.
 * @returns {Function} The debounced wrapper.
 *
 * @example
 *   const onSearch = debounce(() => fetchResults(input.value), 300);
 *   on(searchInput, "input", onSearch);
 */
function debounce(func, wait) {
  let timer = null;                                      // Tracks the pending timeout
  return function (...args) {
    clearTimeout(timer);                                 // Cancel any previous timer
    timer = setTimeout(() => func.apply(this, args), wait);
  };
}


/**
 * Create a throttled version of a function.
 * Ensures the wrapped function fires at most once per 'limit' milliseconds,
 * no matter how many times it is called — good for scroll/mousemove handlers.
 *
 * @param {Function} func  - The function to throttle.
 * @param {number}   limit - Minimum milliseconds between invocations.
 * @returns {Function} The throttled wrapper.
 *
 * @example
 *   const onScroll = throttle(() => updateScrollProgress(), 100);
 *   on(window, "scroll", onScroll);
 */
function throttle(func, limit) {
  let lastCall = 0;                                      // Timestamp of last execution
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      return func.apply(this, args);
    }
  };
}


// =============================================================================
// SECTION 5: ANIMATION & VISUAL EFFECTS
// Pure CSS-transition-based show/hide and custom animation helpers.
// =============================================================================

/**
 * Smoothly fade an element in by transitioning opacity from 0 to 1.
 * Sets display to 'block' first so the element is visible, then animates.
 *
 * @param {Element} el          - The element to fade in.
 * @param {number}  [duration=300] - Transition duration in milliseconds.
 *
 * @example
 *   fadeIn($(".modal"));
 */
function fadeIn(el, duration = 300) {
  el.style.opacity = "0";
  el.style.display = "block";
  el.style.transition = `opacity ${duration}ms ease`;

  // Trigger a reflow so the browser registers the starting opacity before animating
  void el.offsetHeight;

  el.style.opacity = "1";
}


/**
 * Smoothly fade an element out by transitioning opacity to 0, then hiding it.
 *
 * @param {Element} el             - The element to fade out.
 * @param {number}  [duration=300] - Transition duration in milliseconds.
 *
 * @example
 *   fadeOut($(".toast"), 500);
 */
function fadeOut(el, duration = 300) {
  el.style.transition = `opacity ${duration}ms ease`;
  el.style.opacity = "0";

  // After the transition ends, hide the element from layout
  setTimeout(() => { el.style.display = "none"; }, duration);
}


/**
 * Animate a numeric value from start to end over a given duration,
 * calling onUpdate each frame with the current interpolated value.
 *
 * @param {number}   from       - Starting value.
 * @param {number}   to         - Ending value.
 * @param {number}   duration   - Animation duration in milliseconds.
 * @param {Function} onUpdate   - Called each frame with the current value.
 * @param {Function} [onDone]   - Optional callback when animation completes.
 *
 * @example
 *   animateValue(0, 1000, 1500, (val) => {
 *     counter.textContent = Math.round(val).toLocaleString();
 *   });
 */
function animateValue(from, to, duration, onUpdate, onDone) {
  const startTime = performance.now();                   // High-resolution start time

  function step(currentTime) {
    const elapsed  = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);   // Clamp to [0, 1]
    const value    = from + (to - from) * progress;     // Linear interpolation

    onUpdate(value);

    if (progress < 1) {
      requestAnimationFrame(step);                       // Schedule next frame
    } else {
      if (typeof onDone === "function") onDone();        // Signal completion
    }
  }

  requestAnimationFrame(step);                           // Kick off the loop
}


/**
 * Scroll the browser window smoothly to a target Y position.
 *
 * @param {number} targetY   - Target vertical scroll position in pixels.
 * @param {number} [duration=400] - Scroll animation duration in milliseconds.
 *
 * @example
 *   scrollToY(0);            // Scroll to top
 *   scrollToY(800, 600);     // Slow scroll to 800px
 */
function scrollToY(targetY, duration = 400) {
  const startY = window.scrollY;
  const diff   = targetY - startY;
  const start  = performance.now();

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-in-out: smooth deceleration at both ends
    const ease = progress < 0.5
      ? 2 * progress * progress
      : -1 + (4 - 2 * progress) * progress;

    window.scrollTo(0, startY + diff * ease);

    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}


// =============================================================================
// SECTION 6: FORM UTILITIES
// Helpers for reading, validating, and resetting HTML forms.
// =============================================================================

/**
 * Serialize all named form fields into a plain JavaScript object.
 * Handles text, number, email, select, checkbox, and radio inputs.
 *
 * @param {HTMLFormElement} form - The <form> element to serialize.
 * @returns {Object} Key-value pairs of field names to their current values.
 *
 * @example
 *   const data = serializeForm(document.querySelector("#signup-form"));
 *   // { username: "alice", email: "alice@example.com", newsletter: true }
 */
function serializeForm(form) {
  const result = {};
  const data   = new FormData(form);

  for (const [key, value] of data.entries()) {
    if (key in result) {
      // Already seen this key — convert to array (e.g. multi-select, checkboxes)
      result[key] = [].concat(result[key], value);
    } else {
      result[key] = value;
    }
  }

  return result;
}


/**
 * Populate a form's fields with values from a data object.
 * Handles text, select, checkbox, and radio inputs automatically.
 *
 * @param {HTMLFormElement} form - The form to populate.
 * @param {Object}          data - Field name → value pairs.
 *
 * @example
 *   fillForm(editForm, { username: "alice", role: "admin" });
 */
function fillForm(form, data) {
  Object.entries(data).forEach(([name, value]) => {
    const field = form.elements[name];
    if (!field) return;                                  // Skip unknown field names

    if (field.type === "checkbox") {
      field.checked = Boolean(value);                   // Tick/untick checkbox
    } else if (field.type === "radio") {
      // For radio groups, field is a RadioNodeList
      const radios = form.querySelectorAll(`[name="${name}"]`);
      radios.forEach(r => { r.checked = r.value === String(value); });
    } else {
      field.value = value;                              // Works for text, select, textarea
    }
  });
}


/**
 * Check whether all required fields in a form have non-empty values.
 * Uses the native HTML 'required' attribute to determine mandatory fields.
 *
 * @param {HTMLFormElement} form - The form to validate.
 * @returns {{ valid: boolean, missing: string[] }}
 *   valid:   true if all required fields are filled.
 *   missing: Array of field names that are empty.
 *
 * @example
 *   const { valid, missing } = validateRequired(myForm);
 *   if (!valid) console.warn("Missing:", missing);
 */
function validateRequired(form) {
  const missing = [];
  const fields  = form.querySelectorAll("[required]");

  fields.forEach(field => {
    if (!field.value.trim()) {
      missing.push(field.name || field.id || "unknown");
    }
  });

  return { valid: missing.length === 0, missing };
}


// =============================================================================
// SECTION 7: STORAGE HELPERS
// Thin wrappers around localStorage with JSON serialization.
// =============================================================================

/**
 * Save a value to localStorage under a given key.
 * The value is JSON-serialized, so objects and arrays are supported.
 *
 * @param {string} key   - Storage key.
 * @param {*}      value - Any JSON-serializable value.
 *
 * @example
 *   saveLocal("user", { name: "Alice", theme: "dark" });
 */
function saveLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn("localStorage.setItem failed:", e);    // Might fail in private mode
  }
}


/**
 * Retrieve and JSON-parse a value from localStorage.
 *
 * @param {string} key            - Storage key to read.
 * @param {*}      [fallback=null] - Returned if the key is absent or parsing fails.
 * @returns {*} The stored value, or fallback.
 *
 * @example
 *   const user = loadLocal("user", {});
 */
function loadLocal(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}


/**
 * Remove a key from localStorage.
 *
 * @param {string} key - The key to delete.
 *
 * @example
 *   removeLocal("session_token");
 */
function removeLocal(key) {
  localStorage.removeItem(key);
}


// =============================================================================
// SECTION 8: URL & QUERY STRING UTILITIES
// Helpers for parsing and building URLs and query parameters.
// =============================================================================

/**
 * Parse the current page's URL query string into a plain object.
 *
 * @returns {Object} Key-value pairs from the query string.
 *
 * @example
 *   // URL: https://example.com?page=2&sort=date
 *   const { page, sort } = getQueryParams();  // { page: "2", sort: "date" }
 */
function getQueryParams() {
  const params = {};
  new URLSearchParams(window.location.search).forEach((val, key) => {
    params[key] = val;
  });
  return params;
}


/**
 * Build a query string from a plain object.
 *
 * @param {Object} params - Key-value pairs to encode.
 * @returns {string} Encoded query string, without a leading "?".
 *
 * @example
 *   buildQueryString({ page: 2, sort: "date" })
 *   // → "page=2&sort=date"
 */
function buildQueryString(params) {
  return new URLSearchParams(params).toString();
}


/**
 * Extract just the path component from a full URL string.
 *
 * @param {string} url - A full URL (e.g. "https://example.com/blog/post?id=1").
 * @returns {string} The pathname (e.g. "/blog/post").
 *
 * @example
 *   getPathname("https://example.com/blog/post?id=1")
 *   // → "/blog/post"
 */
function getPathname(url) {
  return new URL(url).pathname;
}


// =============================================================================
// SECTION 9: CLIPBOARD & TEXT UTILITIES
// Helpers for copying text and formatting display values.
// =============================================================================

/**
 * Copy a string to the system clipboard using the modern Clipboard API.
 * Falls back to the deprecated execCommand approach if the API is unavailable.
 *
 * @param {string} text - The text to copy.
 * @returns {Promise<void>} Resolves on success, rejects on failure.
 *
 * @example
 *   copyToClipboard(apiKey).then(() => showToast("Copied!"));
 */
async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);          // Modern, Promise-based API
  }

  // Fallback: create a hidden textarea, select it, and run execCommand
  const textarea  = document.createElement("textarea");
  textarea.value  = text;
  textarea.style.cssText = "position:fixed;opacity:0;pointer-events:none;";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);                 // Always clean up
  }
}


/**
 * Format a number with thousands separators and optional decimal places.
 *
 * @param {number} num      - The number to format.
 * @param {number} [decimals=0] - Decimal places to show.
 * @param {string} [locale="en-US"] - BCP 47 locale tag for formatting rules.
 * @returns {string} Formatted string (e.g. "1,234,567.89").
 *
 * @example
 *   formatNumber(1234567.891, 2)   // → "1,234,567.89"
 *   formatNumber(9876543)          // → "9,876,543"
 */
function formatNumber(num, decimals = 0, locale = "en-US") {
  return num.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}


/**
 * Capitalize the first letter of every word in a string.
 *
 * @param {string} str - Input string.
 * @returns {string} Title-cased string.
 *
 * @example
 *   toTitleCase("the quick brown fox")
 *   // → "The Quick Brown Fox"
 */
function toTitleCase(str) {
  return str.replace(/\b\w/g, char => char.toUpperCase());
}


// =============================================================================
// SECTION 10: INTERSECTION OBSERVER HELPERS
// Detect when elements enter or leave the viewport.
// =============================================================================

/**
 * Call a function once when an element scrolls into view.
 * Uses IntersectionObserver for efficient, paint-friendly detection.
 * Automatically unobserves after the first trigger.
 *
 * @param {Element}  el       - The element to watch.
 * @param {Function} callback - Called when the element becomes visible.
 * @param {number}   [threshold=0.1] - Fraction of element that must be visible (0–1).
 *
 * @example
 *   onVisible($(".hero-section"), () => addClass($(".hero-section"), "animated"));
 */
function onVisible(el, callback, threshold = 0.1) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          callback(entry.target);                        // Element is now in view
          obs.unobserve(entry.target);                   // Stop watching after first trigger
        }
      });
    },
    { threshold }
  );

  observer.observe(el);
}


/**
 * Lazily load all images with a "data-src" attribute when they enter the viewport.
 * Swaps data-src into src, triggering the browser to fetch the image on demand.
 *
 * @param {string} [selector="img[data-src]"] - CSS selector for lazy images.
 *
 * @example
 *   // In HTML: <img data-src="/large-photo.jpg" alt="..." />
 *   initLazyImages();  // Call once on DOMContentLoaded
 */
function initLazyImages(selector = "img[data-src]") {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const img = entry.target;
      img.src = img.dataset.src;                         // Trigger actual download
      img.removeAttribute("data-src");                   // Prevent re-processing
      observer.unobserve(img);                           // Done watching this image
    });
  });

  $$(selector).forEach(img => observer.observe(img));   // Register all matching images
}


// =============================================================================
// EXPORT (optional — uncomment if using in a module / Node.js environment)
// =============================================================================

// if (typeof module !== "undefined" && module.exports) {
//   module.exports = {
//     $, $$, closest, siblings,
//     addClass, removeClass, toggleClass, hasClass, setAttrs, getData,
//     createElement, insertBefore, insertAfter, removeEl, clearChildren,
//     on, off, delegate, debounce, throttle,
//     fadeIn, fadeOut, animateValue, scrollToY,
//     serializeForm, fillForm, validateRequired,
//     saveLocal, loadLocal, removeLocal,
//     getQueryParams, buildQueryString, getPathname,
//     copyToClipboard, formatNumber, toTitleCase,
//     onVisible, initLazyImages,
//   };
// }


// =============================================================================
// SECTION 11: SMOKE TEST / DEMO (runs only in browser, not Node.js)
// Open this page in a browser with the console open to see the demo output.
// =============================================================================

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    console.group("dom_utils.js — Quick Demo");

    // Slugify simulation (pure logic, no DOM needed)
    console.log("toTitleCase:", toTitleCase("the quick brown fox"));
    console.log("formatNumber:", formatNumber(1234567.891, 2));
    console.log("buildQueryString:", buildQueryString({ page: 2, sort: "date" }));
    console.log("getPathname:", getPathname("https://example.com/blog/post?id=1"));

    // Storage round-trip
    saveLocal("_test_key", { x: 42 });
    console.log("loadLocal:", loadLocal("_test_key"));
    removeLocal("_test_key");

    // DOM creation
    const div = createElement("div", {
      text: "Hello from dom_utils!",
      classes: ["demo-box"],
      attrs: { id: "dom-utils-demo", "data-ready": "true" }
    });
    console.log("createElement:", div.outerHTML);
    console.log("getData:", getData(div, "ready"));
    console.log("hasClass:", hasClass(div, "demo-box"));

    // Event helpers
    const debouncedLog = debounce(() => console.log("debounce fired"), 300);
    debouncedLog(); debouncedLog(); debouncedLog(); // Only last call fires

    const throttledLog = throttle(() => console.log("throttle fired"), 200);
    throttledLog(); throttledLog();                  // Only first call fires immediately

    console.groupEnd();
  });
}
