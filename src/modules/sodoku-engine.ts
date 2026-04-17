export class SudokuEngine {
  private solution: SudokuBoard;
  private currentBoard: SudokuBoard;

  constructor() {
    this.solution = Array.from({ length: 81 }).fill(0) as Array<number>;
    this.currentBoard = Array.from({ length: 81 }).fill(0) as Array<number>;
  }

  /**
   * Genera una nueva partida
   */
  public generate(difficulty: Difficulty = "medium"): SudokuBoard {
    // 1. Limpiar y generar solución completa
    this.solution = Array.from({ length: 81 }).fill(0) as Array<number>;
    this.fillDiagonalBoxes(); // Optimización: llenar diagonales primero (son independientes)
    this.solveBoard(this.solution); // Completar el resto con backtracking

    // 2. Crear el puzzle borrando números
    this.currentBoard = [...this.solution];
    const attempts =
      difficulty === "easy" ? 30 : difficulty === "medium" ? 45 : 58;
    this.removeDigits(attempts);

    return [...this.currentBoard];
  }

  /**
   * Valida si un movimiento es válido según las reglas de Sudoku
   */
  public isValidMove(
    board: SudokuBoard,
    index: number,
    value: number,
  ): boolean {
    const row = Math.floor(index / 9);
    const col = index % 9;
    return (
      this.isRowSafe(board, row, value) &&
      this.isColSafe(board, col, value) &&
      this.isBoxSafe(board, row - (row % 3), col - (col % 3), value)
    );
  }

  /**
   * Verifica si el número es el correcto según la solución generada
   * (Útil para dar feedback inmediato al usuario)
   */
  public isCorrectValue(index: number, value: number): boolean {
    return this.solution[index] === value;
  }

  /**
   * Comprueba si el tablero actual está completo y correcto
   */
  public isGameWon(board: SudokuBoard): boolean {
    return board.every((val, idx) => val === this.solution[idx]);
  }

  // --- Algoritmos Internos (Backtracking) ---

  private solveBoard(board: SudokuBoard): boolean {
    for (let i = 0; i < 81; i++) {
      if (board[i] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (this.isValidMove(board, i, num)) {
            board[i] = num;
            if (this.solveBoard(board)) return true;
            board[i] = 0;
          }
        }
        return false;
      }
    }
    return true;
  }

  private fillDiagonalBoxes(): void {
    // Las cajas 0, 4 y 8 son independientes entre sí
    [0, 30, 60].forEach((startIdx) => this.fillBox(startIdx));
  }

  private fillBox(startIdx: number): void {
    let num: number;
    const startRow = Math.floor(startIdx / 9);
    const startCol = startIdx % 9;

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        do {
          num = Math.floor(Math.random() * 9) + 1;
        } while (!this.isBoxSafe(this.solution, startRow, startCol, num));

        const idx = (startRow + i) * 9 + (startCol + j);
        this.solution[idx] = num;
      }
    }
  }

  private removeDigits(attempts: number): void {
    while (attempts > 0) {
      let idx = Math.floor(Math.random() * 81);
      while (this.currentBoard[idx] === 0) {
        idx = Math.floor(Math.random() * 81);
      }
      this.currentBoard[idx] = 0;
      attempts--;
    }
  }

  private isRowSafe(board: SudokuBoard, row: number, num: number): boolean {
    for (let c = 0; c < 9; c++) if (board[row * 9 + c] === num) return false;
    return true;
  }

  private isColSafe(board: SudokuBoard, col: number, num: number): boolean {
    for (let r = 0; r < 9; r++) if (board[r * 9 + col] === num) return false;
    return true;
  }

  private isBoxSafe(
    board: SudokuBoard,
    boxStartRow: number,
    boxStartCol: number,
    num: number,
  ): boolean {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (board[(boxStartRow + r) * 9 + (boxStartCol + c)] === num)
          return false;
      }
    }
    return true;
  }
}
