const fs = require("fs");

const data = JSON.parse(fs.readFileSync("input.json", "utf8"));
console.log("Parsed JSON:", data);


const k = data.keys.k;
const entries = Object.entries(data)
    .filter(([key]) => key !== "keys")
    .slice(0, k);

const points = entries.map(([xStr, obj]) => {
    const x = BigInt(xStr);
    const y = BigInt(parseInt(obj.value, parseInt(obj.base)));
    return { x, y };
});

console.log("Decoded Points:");
points.forEach(({ x, y }) => console.log(`x = ${x}, y = ${y}`));

// ✅ 3. Find the Secret (C) from polynomial: f(x) = ax² + bx + c
// Let: f(x) = a*x² + b*x + c → build system of 3 equations
// We'll solve it using basic linear algebra with BigInt

function solveQuadratic(points) {
    const [p1, p2, p3] = points;

    const A = [
        [p1.x * p1.x, p1.x, 1n],
        [p2.x * p2.x, p2.x, 1n],
        [p3.x * p3.x, p3.x, 1n]
    ];
    const Y = [p1.y, p2.y, p3.y];

    function determinant(matrix) {
        return (
            matrix[0][0] * (matrix[1][1] * matrix[2][2] - matrix[1][2] * matrix[2][1]) -
            matrix[0][1] * (matrix[1][0] * matrix[2][2] - matrix[1][2] * matrix[2][0]) +
            matrix[0][2] * (matrix[1][0] * matrix[2][1] - matrix[1][1] * matrix[2][0])
        );
    }

    function replaceColumn(matrix, colIndex, newCol) {
        return matrix.map((row, i) => {
            const newRow = [...row];
            newRow[colIndex] = newCol[i];
            return newRow;
        });
    }

    const detA = determinant(A);
    const detA1 = determinant(replaceColumn(A, 0, Y));
    const detA2 = determinant(replaceColumn(A, 1, Y));
    const detA3 = determinant(replaceColumn(A, 2, Y));

    const a = detA1 / detA;
    const b = detA2 / detA;
    const c = detA3 / detA;

    return { a, b, c };
}

const { a, b, c } = solveQuadratic(points);

console.log("\nPolynomial Coefficients:");
console.log("a =", a.toString());
console.log("b =", b.toString());
console.log("c =", c.toString(), "← Secret Found ");
