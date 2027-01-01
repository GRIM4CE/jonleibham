const CELL = 96

export interface Area {
  left: number
  top: number
  right: number
  bottom: number
}

interface Home {
  x: number
  y: number
  price: string
}

export function homesIn({ left, top, right, bottom }: Area): Home[] {
  const homes: Home[] = []
  for (let column = Math.floor(left / CELL) - 1; column <= right / CELL; column += 1) {
    for (let row = Math.floor(top / CELL) - 1; row <= bottom / CELL; row += 1) {
      const x = (column + 0.25 + scatter(column, row) * 0.5) * CELL
      const y = (row + 0.25 + scatter(row + 9, column) * 0.5) * CELL
      if (x > left && x < right && y > top && y < bottom) {
        homes.push({ x, y, price: priceAt(column, row) })
      }
    }
  }
  return homes
}

function scatter(a: number, b: number) {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return n - Math.floor(n)
}

function priceAt(column: number, row: number) {
  return `$${330 + Math.floor(scatter(column + 5, row + 3) * 500)}k`
}
