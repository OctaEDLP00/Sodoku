// Styles
import rawStyles from "./Table.css?raw";
const styles = new CSSStyleSheet();
styles.replaceSync(rawStyles);

class Table extends HTMLElement {
  /**
   * The class applied to the inputs, usually representing the box (e.g., box-1)
   * @type {string | null}
   */
  private dataClass: string | null = null;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.dataClass = this.getAttribute("data-class") ?? "";
    this.render();
  }

  /**
   * Defines the custom element in the registry
   * @param {string} [tag="wc-table"] - The tag name
   * @param {CustomElementRegistry} [registry=customElements] - The registry
   * @returns {typeof Table}
   */
  static define(
    tag: string = "wc-table",
    registry: CustomElementRegistry = customElements,
  ): typeof Table {
    registry.define(tag, this);
    return this;
  }

  render() {
    if (!this.shadowRoot) return;
    const inputsHTML = Array.from({ length: 9 }, (_, i) => {
      const index = i + 1;
      return /* html */ `
        <input
          autocomplete="off"
          maxLength="1"
          pattern="[1-9]"
          inputmode="numeric"
          name="sodokuInput-${index}"
          type="text"
          class="input input${index} ${this.dataClass}"
        >`;
    }).join("");
    this.shadowRoot.setHTMLUnsafe(inputsHTML);
    this.shadowRoot.adoptedStyleSheets.push(styles);
  }
}

const root = (
  typeof globalThis !== "undefined" ? globalThis : window
) as typeof window;
try {
  root.TableElement = Table.define();
} catch (e: unknown) {
  if (
    !(
      root.DOMException &&
      e instanceof DOMException &&
      e.name === "NotSupportedError"
    ) &&
    !(e instanceof ReferenceError)
  ) {
    throw e;
  }
}
