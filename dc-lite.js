/* Blitz&Chill — petit moteur d'affichage des pages (aucune dépendance). */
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
        if (typeof fn === 'function') el.addEventListener(name.slice(2).toLowerCase(), fn);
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

  function boot() {
    const tpl = document.getElementById('dc-template');
    const root = document.getElementById('app');
    const code = document.querySelector('script[type="text/x-dc"]').textContent;
    const Comp = new Function('DCLogic', code + '\n;return Component;')(DCLogic);
    const c = new Comp({});
    let pending = false;
    const render = () => {
      const frag = document.createDocumentFragment();
      renderNodes(Array.from(tpl.content.childNodes), c.renderVals(), frag);
      root.replaceChildren(frag);
    };
    c._r = () => { if (pending) return; pending = true; queueMicrotask(() => { pending = false; render(); }); };
    render();
    if (c.componentDidMount) c.componentDidMount();
    window.addEventListener('beforeunload', () => { if (c.componentWillUnmount) c.componentWillUnmount(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
