import "./Table.ts";
import { SudokuEngine } from "../modules/sodoku-engine.ts";

// Styles
import rawStyles from "./Sodoku.css?raw";
const styles = new CSSStyleSheet();
styles.replaceSync(rawStyles);

class Sodoku extends HTMLElement {
  private engine: SudokuEngine;
  private currentGameState: SudokuBoard = [];

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.engine = new SudokuEngine();
  }

  static define(tag = "wc-sodoku", registry = customElements) {
    registry.define(tag, this);
    return this;
  }

  connectedCallback() {
    this.render();
    this.startNewGame();
    this.addEventListeners();
  }

  startNewGame() {
    this.currentGameState = this.engine.generate("medium");
    this.populateUI(this.currentGameState);
  }

  /**
   * Distribuye el array plano (0-80) en los componentes wc-table (Cajas)
   */
  populateUI(board: SudokuBoard) {
    if (!this.shadowRoot) return;

    // Iteramos por cada celda lógica (0 a 80)
    board.forEach((value, index) => {
      if (value === 0) return; // Si es 0, lo dejamos vacío para que el usuario escriba

      // Calcular a qué Caja y Input pertenece este índice
      const { boxId, inputId } = this.getDomLocationFromIndex(index);

      // Buscar el componente wc-table correspondiente
      const tableComponent = this.shadowRoot?.querySelector(
        `wc-table[data-class="box-${boxId}"]`,
      );

      // Acceder al ShadowRoot del wc-table para encontrar el input
      if (tableComponent && tableComponent.shadowRoot) {
        const input = tableComponent.shadowRoot.querySelector(
          `input[name="sodokuInput-${inputId}"]`,
        ) as HTMLInputElement;

        if (input) {
          input.value = value.toString();
          input.readOnly = true; // Bloquear celdas iniciales
          input.style.color = "var(--color-foreground)";
        }
      }
    });
  }

  addEventListeners() {
    // Escuchar eventos 'input' que burbujean desde los wc-table
    // Nota: Los eventos nativos 'input' dentro de shadowDOM necesitan 'composed: true' para burbujear.
    // Como los inputs nativos tienen composed:true por defecto, esto funcionará.
    this.shadowRoot?.addEventListener("input", (e) => {
      const target = e.target as HTMLInputElement;

      // Validar solo si es un input de nuestro juego
      if (target.tagName === "INPUT" && target.classList.contains("input")) {
        this.handleUserInput(target);
      }
    });
  }

  handleUserInput(input: HTMLInputElement) {
    const value = parseInt(input.value);

    // Si borran el contenido
    if (isNaN(value)) {
      input.style.backgroundColor = ""; // Resetear color
      input.classList.remove("error", "success");
      return;
    }

    // Identificar el índice lógico (0-80) basado en las clases del input
    // El input tiene clases tipo: "input input5 box-1"
    const boxClass = Array.from(input.classList).find((c) =>
      c.startsWith("box-"),
    );
    const inputClass = Array.from(input.classList).find(
      (c) => c.startsWith("input") && c !== "input",
    ); // input1...input9

    if (boxClass && inputClass) {
      const boxId = parseInt(boxClass.split("-")[1]); // 1-9
      const inputId = parseInt(inputClass.replace("input", "")); // 1-9

      const flatIndex = this.getIndexFromDomLocation(boxId, inputId);

      // Validar contra la solución real
      const isCorrect = this.engine.isCorrectValue(flatIndex, value);

      if (isCorrect) {
        input.style.backgroundColor = "lightgreen";
        input.style.color = "black";
        // Verificar victoria si se desea
      } else {
        input.style.backgroundColor = "#ffcccc"; // Rojo suave
        input.style.color = "red";
      }
    }
  }

  /**
   * Convierte índice plano (0-80) a Coordenadas visuales (Box 1-9, Input 1-9)
   */
  getDomLocationFromIndex(index: number): { boxId: number; inputId: number } {
    const row = Math.floor(index / 9);
    const col = index % 9;

    const boxRow = Math.floor(row / 3);
    const boxCol = Math.floor(col / 3);
    const boxId = boxRow * 3 + boxCol + 1; // 1 a 9

    const innerRow = row % 3;
    const innerCol = col % 3;
    const inputId = innerRow * 3 + innerCol + 1; // 1 a 9

    return { boxId, inputId };
  }

  /**
   * Convierte Coordenadas visuales (Box 1-9, Input 1-9) a índice plano (0-80)
   */
  getIndexFromDomLocation(boxId: number, inputId: number): number {
    // Ajustar a base 0
    const b = boxId - 1;
    const i = inputId - 1;

    // Fila base de la caja + fila interna
    const row = Math.floor(b / 3) * 3 + Math.floor(i / 3);
    // Columna base de la caja + columna interna
    const col = (b % 3) * 3 + (i % 3);

    return row * 9 + col;
  }

  render() {
    const htmlContent = /* html */ `
      <div>
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9]
          .map((i) => `<div><wc-table data-class="box-${i}"></wc-table></div>`)
          .join("")}
      </div>
    `;

    if (this.shadowRoot) {
      if ("setHTMLUnsafe" in this.shadowRoot) {
        // @ts-ignore - setHTMLUnsafe es muy nuevo
        this.shadowRoot.setHTMLUnsafe(htmlContent);
      } else {
        (this.shadowRoot as ShadowRoot).innerHTML = htmlContent;
      }
      this.shadowRoot.adoptedStyleSheets.push(styles);
    }
  }
}

const root = (
  typeof globalThis !== "undefined" ? globalThis : window
) as typeof window;
try {
  root.SodokuElement = Sodoku.define();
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
