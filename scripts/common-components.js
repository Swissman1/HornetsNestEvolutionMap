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
          <a href="${ROOT}snapshotMaps/index.html" class = "header-link">Snapshots</a>
          <div class="dropdown">
            <button class="header-link dropbtn">Articles</button>
            <div class="dropdown-content">
              <a href="${ROOT}population-growth/index.html">Growth of Charlotte</a>
              <a href="${ROOT}Lakewood/index.html">Lakewood Amusement park</a>
              
              <a href="${ROOT}Streetcar/index.html">Streetcars</a>
              <a href="${ROOT}trade-tyron/index.html">Trade and Tyron</a>
              <a href="${ROOT}thestory.html">The Story</a>
              <a href="${ROOT}weird-wild-clt/index.html">Weird CLT</a>
              </div>
              </div>
              <a href="${ROOT}Sources.html" class="header-link">Sources</a>
        </nav>
      </header>
    `;
  }
}

class SiteFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="site-footer">
        <section class="support-section">
          <div id="support-text">
            <p>
              The Crossroads of Charlotte is a citizen led, Geographic Information Systems (GIS) project dedicated
              to digitizing the historical evolution of Mecklenburg County, and
              surrounding areas, via physical infrastructure, primarily roads and
              railways, and other traces left in the present.
            </p>
            <p>
              I am always looking for fellow appreciators of history interested in
              contributing to the project, whether that be via tracking down
              sources, pulling those into the map, or just suggestions. Get more
              info and reach out on the project's github by "opening an issue"! 
              <br>If you want to just be notified when I publish a notable amount of new content, send me an email at <a href="mailto:info@crossroadsofcharlotte.org">info@crossroadsofcharlotte.org</a>
            </p>
            <p>
              You can also support by buying me a coffee. As a token of gratitude I
              will prioritize researching a neighborhood of your choice, providing a
              quick report about it, and adding an info point crediting you as a
              patron
            </p>
            <p>
              Thank you in advance for any and all support, even if it is just
              admiring the hidden history of Charlotte!
            </p>
          </div>
          <div>
            <a
              class="github-button info-button"
              href="https://github.com/Swissman1/HornetsNestEvolutionMap"
              data-color-scheme="no-preference: light; light: light; dark: dark;"
              data-size="large"
              aria-label="Follow Crossroads on GitHub"
              >Crossroads on GitHub</a
            >
            <a
              class="github-button info-button"
              href="https://github.com/swissman1/hornets-nest-evolution-project/issues"
              data-color-scheme="no-preference: light; light: light; dark: dark;"
              data-icon="octicon-issue-opened"
              data-size="large"
              aria-label="Issue swissman1/hornets-nest-evolution-project on GitHub"
              >Open an Issue/Reach out</a
            >
            <a
              class="info-button"
              href="https://www.buymeacoffee.com/hornetsnestevoproject"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png"
                alt="Buy Me A Coffee"
                style="height: 40px; width: auto; vertical-align: middle;"
              >
            </a>
          </div>
        </section>

        <p>
        <a href="${ROOT}AI-use-policy/index.html"> Responsible AI-Use Policy</a>
          &copy; 2026 The Crossroads of Charlotte. Map data generated via QGIS
          &amp; OpenLayers. Last update: 12/7/2026 <a href="mailto:info@crossroadsofcharlotte.org">Contact</a>
        </p>
      </footer>
    `;

    // Re-load GitHub buttons script dynamically so it renders the <a> tags above
    if (!document.querySelector('script[src="https://buttons.github.io/buttons.js"]')) {
      const ghScript = document.createElement('script');
      ghScript.src = 'https://buttons.github.io/buttons.js';
      ghScript.async = true;
      document.body.appendChild(ghScript);
    }
  }
}

class SiteBoiler extends HTMLElement{
  connectedCallback(){
    this.innerHTML=    ` <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="initial-scale=1,user-scalable=no,maximum-scale=1,width=device-width">
    <meta name="description" content="Revealing the hidden history and knowledge of Charlotte and Mecklenburg North Carolina through its roads and rail. History in plain sight."/>
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <link rel="stylesheet" href="${ROOT}resources/ol.css">
    <link rel="stylesheet" href="${ROOT}resources/fontawesome-all.min.css">
    <link rel="stylesheet" href="${ROOT}resources/ol-layerswitcher.css">
    <link rel="stylesheet" href="${ROOT}resources/qgis2web.css">
    <link rel="stylesheet" href="${ROOT}css/zoom.css">
    <link rel="stylesheet" href="${ROOT}css/style.css" />
    <link rel="icon" href="./images/HNEP Logo.png" type="image/png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link href="https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&family=Lato:wght@400;700&display=swap" rel="stylesheet"/>
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="style.css"/>`
  }
}
class WipBanner extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div class="wip-banner" role="status">
        <h3>Pardon our Dust: This article is still under development. You may find some trail-offs and issues. But it's here, and you get to be an insider! </h3>
      </div>
    `;
  }
}

customElements.define('wip-banner', WipBanner);

function loadScriptsInOrder(urls) {
  return urls.reduce((chain, src) => {
    return chain.then(() => new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
      document.body.appendChild(script);
    }));
  }, Promise.resolve());
}

class MapScripts extends HTMLElement {
  connectedCallback() {
    // Prevent double-execution if moved in DOM
    if (this.dataset.loaded) return;
    this.dataset.loaded = 'true';

    // Allows overriding via <map-scripts config="custom/path.js">, defaults to local resources/map-config.js
    const localConfig = this.getAttribute('config') || 'resources/map-config.js';

    const scripts = [
      `${ROOT}resources/qgis2web_expressions.js`,
      `${ROOT}resources/functions.js`,
      `${ROOT}resources/ol.js`,
      `${ROOT}resources/ol-layerswitcher.js`,
      `${ROOT}resources/Autolinker.min.js`,
      `${ROOT}resources/common-map.js`,
      localConfig
    ];

    window.mapScriptsReady = loadScriptsInOrder(scripts);
  }
}

customElements.define('map-scripts', MapScripts);
customElements.define('site-boiler',SiteBoiler);
customElements.define('site-header', SiteHeader);
customElements.define('site-footer',SiteFooter);
