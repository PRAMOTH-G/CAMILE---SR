/**
 * Camille Website Embed Script
 * ============================================================
 * Drop this script tag on any page of the Saint Roman website
 * to inject the Camille AI Concierge widget.
 *
 * Usage:
 *   <script src="https://camille.saintoman.com/embed.js" async></script>
 *
 * Optional configuration:
 *   <script>
 *     window.CamilleConfig = {
 *       primaryColor: '#7D5A32',
 *       position: 'right',         // 'right' | 'left'
 *       locale: 'en-IN',
 *       customerId: null,          // Set for authenticated customers
 *       authToken: null,           // Set for authenticated sessions
 *       page: window.location.pathname,
 *       productId: null,           // Current product page ID
 *     };
 *   </script>
 *   <script src="https://camille.saintoman.com/embed.js" async></script>
 * ============================================================
 */
(function (window, document) {
  'use strict';

  if (window.__CamilleLoaded) return;
  window.__CamilleLoaded = true;

  var config = window.CamilleConfig || {};
  var BASE_URL = config.baseUrl || 'http://localhost:3000';

  // Create container
  var container = document.createElement('div');
  container.id = 'camille-widget-root';
  container.setAttribute('aria-label', 'Camille AI Assistant');
  document.body.appendChild(container);

  // Load the Next.js app as an iframe embed
  var iframe = document.createElement('iframe');
  iframe.src = BASE_URL + '/embed?' + new URLSearchParams({
    color: config.primaryColor || '#7D5A32',
    position: config.position || 'right',
    locale: config.locale || 'en-IN',
    page: config.page || window.location.pathname,
    product_id: config.productId || '',
  }).toString();
  iframe.id = 'camille-iframe';
  iframe.title = 'Camille Saint Roman Assistant';
  iframe.allow = 'microphone; camera';
  iframe.style.cssText = [
    'position: fixed',
    'bottom: 0',
    'right: 0',
    'width: 100vw',
    'height: 100vh',
    'border: none',
    'background: transparent',
    'z-index: 2147483647',
    'pointer-events: none',
  ].join('; ');

  container.appendChild(iframe);

  // Enable pointer events only on the widget area via postMessage
  window.addEventListener('message', function (e) {
    if (!e.data || typeof e.data !== 'string') return;
    if (e.data.indexOf('camille:') !== 0) return;
    var msg = JSON.parse(e.data.replace('camille:', ''));
    if (msg.event === 'widget-open') {
      iframe.style.pointerEvents = 'all';
    } else if (msg.event === 'widget-close') {
      iframe.style.pointerEvents = 'none';
    } else if (msg.event === 'page-change') {
      iframe.contentWindow && iframe.contentWindow.postMessage(
        'camille:' + JSON.stringify({ event: 'set-page', page: window.location.pathname }),
        BASE_URL
      );
    }
  });

  // Notify widget of page changes (SPA support)
  var lastHref = document.location.href;
  var observer = new MutationObserver(function () {
    if (document.location.href !== lastHref) {
      lastHref = document.location.href;
      iframe.contentWindow && iframe.contentWindow.postMessage(
        'camille:' + JSON.stringify({ event: 'set-page', page: window.location.pathname }),
        BASE_URL
      );
    }
  });
  observer.observe(document.body, { subtree: true, childList: true });

  // Expose public API
  window.Camille = {
    open: function () {
      iframe.contentWindow && iframe.contentWindow.postMessage(
        'camille:' + JSON.stringify({ event: 'open' }), BASE_URL
      );
    },
    close: function () {
      iframe.contentWindow && iframe.contentWindow.postMessage(
        'camille:' + JSON.stringify({ event: 'close' }), BASE_URL
      );
    },
    setCustomer: function (customer) {
      iframe.contentWindow && iframe.contentWindow.postMessage(
        'camille:' + JSON.stringify({ event: 'set-customer', customer: customer }), BASE_URL
      );
    },
  };

})(window, document);
