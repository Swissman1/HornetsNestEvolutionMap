// Resolves the project root (one level up from /scripts/common-components.js)
const ROOT = new URL('../', document.currentScript.src).pathname;

class SiteHeader extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <header class="site-header">
        <nav style="display: flex; align-items: center; width: 100%; box-sizing: border-box; padding: 0;">
          <a href="${ROOT}index.html">
            <img id="home-logo" src="${ROOT}HNEP_Logo-removebg-preview.png" alt="HNEP-logo">
          </a>
          <a href="${ROOT}the-map/index.html" class="header-link">The Map</a>
          <a href=${ROOT}snapshotMaps/index.html" class = "header-link">Snapshots</a>
          <div class="dropdown">
            <button class="header-link dropbtn">Articles</button>
            <div class="dropdown-content">
              <a href="${ROOT}Streetcar/index.html">Streetcars</a>
              <a href="${ROOT}trade-tyron/index.html">Trade and Tyron</a>
              <a href="${ROOT}thestory.html">The Story</a>
            </div>
          </div>
          <a href="${ROOT}Sources.html" class="header-link">Sources</a>
        </nav>
      </header>
    `;
  }
}

customElements.define('site-header', SiteHeader);