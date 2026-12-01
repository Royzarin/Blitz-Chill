/* Blitz&Chill — petit moteur d'affichage des pages (aucune dépendance).
   Met à jour la page en place (seulement ce qui change) pour que les clics
   et les glisser-déposer ne soient jamais perdus. */
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; this._r = null; }
    setState(p, cb) {
      const patch = typeof p === 'function' ? p(this.state, this.props) : p;
      if (patch) Object.assign(this.state, patch);
      if (this._r) this._r();
      if (cb) cb();
    }
    forceUpdate(cb) { if (this._r) this._r(); if (cb) cb(); }
  }
  window.DCLogic = DCLogic;

  const RE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;

  function lookup(scope, path) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    let v = scope;
    for (const k of path.split('.')) { if (v == null) return undefined; v = v[k]; }
    return v;
  }
  function interp(str, scope) {
    return str.replace(RE, (_, p) => { const v = lookup(scope, p); return v == null ? '' : String(v); });
  }
  function setHandler(el, type, fn) {
    if (!el.__h) el.__h = {};
    if (!el.__ht) el.__ht = {};
    el.__h[type] = fn;
    if (!el.__ht[type]) {
      el.__ht[type] = true;
      el.addEventListener(type, function (e) { const f = this.__h && this.__h[type]; if (typeof f === 'function') return f(e); });
    }
  }

  function renderNodes(nodes, scope, parent) { for (const n of nodes) renderNode(n, scope, parent); }
  function renderNode(n, scope, parent) {
    if (n.nodeType === 3) { parent.appendChild(document.createTextNode(interp(n.nodeValue, scope))); return; }
    if (n.nodeType !== 1) return;
    const tag = n.localName;
    if (tag === 'sc-for') {
      const m = WHOLE.exec(n.getAttribute('list') || '');
      const list = m ? lookup(scope, m[1]) : [];
      const as = n.getAttribute('as') || 'item';
      (list || []).forEach((item, i) => {
        const s = Object.create(scope); s[as] = item; s.$index = i;
        renderNodes(Array.from(n.childNodes), s, parent);
      });
      return;
    }
    if (tag === 'sc-if') {
      const m = WHOLE.exec(n.getAttribute('value') || '');
      if (m ? lookup(scope, m[1]) : n.getAttribute('value')) renderNodes(Array.from(n.childNodes), scope, parent);
      return;
    }
    const el = document.createElementNS(n.namespaceURI, n.localName);
    for (const a of Array.from(n.attributes)) {
      const name = a.name, val = a.value;
      if (name.startsWith('hint-')) continue;
      const m = WHOLE.exec(val);
      if (/^on[a-zA-Z]+$/.test(name)) {
        const fn = m ? lookup(scope, m[1]) : null;
        if (typeof fn === 'function') setHandler(el, name.slice(2).toLowerCase(), fn);
        continue;
      }
      if (m) {
        const v = lookup(scope, m[1]);
        if (v === false || v == null) continue;
        el.setAttribute(name, v === true ? '' : String(v));
      } else el.setAttribute(name, interp(val, scope));
    }
    renderNodes(Array.from(n.childNodes), scope, el);
    parent.appendChild(el);
  }

  function morph(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName || a.namespaceURI !== b.namespaceURI) { a.replaceWith(b); return; }
    if (a.nodeType === 3) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    if (a.nodeType !== 1) return;
    for (const at of Array.from(a.attributes)) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
    for (const at of Array.from(b.attributes)) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
    if (a.__h) for (const t in a.__h) if (!b.__h || !(t in b.__h)) a.__h[t] = null;
    if (b.__h) for (const t in b.__h) setHandler(a, t, b.__h[t]);
    morphChildren(a, b);
  }
  function morphChildren(a, b) {
    const o = Array.from(a.childNodes), n = Array.from(b.childNodes);
    for (let i = 0; i < n.length; i++) { if (i < o.length) morph(o[i], n[i]); else a.appendChild(n[i]); }
    for (let i = n.length; i < o.length; i++) a.removeChild(o[i]);
  }

  function boot() {
    const tpl = document.getElementById('dc-template');
    const root = document.getElementById('app');
    const code = document.querySelector('script[type="text/x-dc"]').textContent;
    const Comp = new Function('DCLogic', code + '\n;return Component;')(DCLogic);
    const c = new Comp({});
    let pending = false;
    const render = () => {
      const next = document.createElement('div');
      renderNodes(Array.from(tpl.content.childNodes), c.renderVals(), next);
      morphChildren(root, next);
    };
    c._r = () => { if (pending) return; pending = true; queueMicrotask(() => { pending = false; render(); }); };
    render();
    if (c.componentDidMount) c.componentDidMount();
    window.addEventListener('beforeunload', () => { if (c.componentWillUnmount) c.componentWillUnmount(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
