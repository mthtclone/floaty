export class Floaty extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({
            mode: "open"
        });

        this._popover = null;

        this._hoveringLink = false;
        this._hoveringPopover = false;

        this.offsetY = 12;

        this._loading = false;
        this._data = null;

        this._cache = new Map();
    }

    connectedCallback() {
        const href = this.getAttribute("href");

        this.shadowRoot.innerHTML = `
        <style>
          a {
            color: #2563eb;
            text-decoration: underline;
            cursor: pointer;
          }
  
          .popover {
            position: fixed;
            z-index: 9999;
            width: 260px;
            padding: 12px;
            border-radius: 10px;
            background: white;
            border: 1px solid #e5e7eb;
            box-shadow: 0 10px 30px rgba(0,0,0,0.12);
            font-family: system-ui, sans-serif;
            display: none;
          }

          .image {
            width: 100%;
            height: 140px;
            overflow: hidden;
            border-radius: 8px;
            margin-bottom: 10px;
          }

          .image img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
           }
  
          .title {
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 6px;
          }
  
          .desc {
            font-size: 12px;
            color: #6b7280;
          }
  
          .domain {
            margin-top: 8px;
            font-size: 11px;
            color: #9ca3af;
          }
        </style>
  
        <a href="${href}" target="_blank" rel="noopener noreferrer">
          <slot></slot>
        </a>
  
        <div class="popover" id="popover">
          <div class="title"></div>
          <div class="desc"></div>
          <div class="domain">${this._getDomain(href)}</div>
        </div>
      `;

        this._link = this.shadowRoot.querySelector("a");
        this._popover = this.shadowRoot.querySelector("#popover");

        this._setupEvents();
    }

    _setupEvents() {
        this._link.addEventListener("mouseenter", () => {
            this._hoveringLink = true;
            this._showPopover();
        });

        this._link.addEventListener("mouseleave", () => {
            this._hoveringLink = false;
            this._scheduleHide();
        });

        this._popover.addEventListener("mouseenter", () => {
            this._hoveringPopover = true;
        });

        this._popover.addEventListener("mouseleave", () => {
            this._hoveringPopover = false;
            this._scheduleHide();
        });
    }

    _showPopover() {
        const url = this.getAttribute("href");

        this._popover.style.display = "block";

        this._positionPopover();

        if (!this._data && !this._loading) {
            this._fetchPreview(url);
        }
    }

    _positionPopover() {
        const rect = this.getBoundingClientRect();

        const popoverRect = this._popover.getBoundingClientRect();

        const OFFSET_Y = this.offsetY;
        const padding = 8;

        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        let top = rect.bottom + OFFSET_Y;
        let left = rect.left;

        if (left + popoverRect.width > viewportWidth - padding) {
            left = viewportWidth - popoverRect.width - padding;
        }

        if (left < padding) {
            left = padding;
        }

        if (top + popoverRect.height > viewportHeight - padding) {
            top = rect.top - popoverRect.height - OFFSET_Y;
        }

        if (top < padding) {
            top = padding;
        }

        this._popover.style.top = `${top}px`;
        this._popover.style.left = `${left}px`;
    }

    _scheduleHide() {
        setTimeout(() => {
            if (!this._hoveringLink && !this._hoveringPopover) {
                this._popover.style.display = "none";
            }
        }, 80);
    }

    _getDomain(url) {
        try {
            return new URL(url).hostname;
        } catch {
            return url;
        }
    }

    async _fetchPreview(url) {
        this._loading = true;

        if (this._cache.has(url)) {
            this._data = this._cache.get(url);
            this._renderPreview(this._data);
            this._loading = false;
            return;
        }

        try {
            const res = await fetch(url, { mode: "cors" });
            const html = await res.text();

            const data = this._parseHTML(html);

            this._cache.set(url, data);
            
            this._data = data;
            this._renderPreview(data);

        } catch (err) {
            const fallback = {
                title: "Preview unavailable",
                description: "This site blocked preview access.",
                image: null,
                domain: this._getDomain(url)
              };

            this._cache.set(url, fallback);

            this._renderPreview(fallback);
        }

        this._loading = false;
    }

    _parseHTML(html) {
        const doc = new DOMParser().parseFromString(html, "text/html");

        const getMeta = (name) =>
            doc.querySelector(`meta[property='og:${name}']`)?.content ||
            doc.querySelector(`meta[name='${name}']`)?.content;

        return {
            title: getMeta("title") ||
                doc.querySelector("title")?.innerText ||
                "No title",

            description: getMeta("description") ||
                "",

            image: getMeta("image") ||
                null
        };
    }

    _renderPreview(data) {
        this._popover.innerHTML = `
          ${data.image ? `
            <div class="image">
              <img src="${data.image}" alt="preview image" />
            </div>
          ` : ""}
      
          <div class="title">${data.title}</div>
          <div class="desc">${data.description || ""}</div>
          <div class="domain">${this._getDomain(this.getAttribute("href"))}</div>
        `;

        this._positionPopover();
    }
}

customElements.define("floaty", Floaty);