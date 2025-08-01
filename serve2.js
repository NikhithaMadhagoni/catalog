const fs = require("fs");

// ✅ Custom BigInt base conversion
function baseXToBigInt(str, base) {
    const digits = str.toLowerCase().split('');
    const symbols = '0123456789abcdefghijklmnopqrstuvwxyz';
    return digits.reduce((acc, digit) => {
        const value = BigInt(symbols.indexOf(digit));
        if (value < 0n || value >= BigInt(base)) {
            throw new Error(`Invalid digit '${digit}' for base ${base}`);
        }
        return acc * BigInt(base) + value;
    }, 0n);
}

// ✅ Step 1: Read input from JSON
const data = JSON.parse(fs.readFileSync("input2.json", "utf8"));
const k = data.keys.k;
const allEntries = Object.entries(data).filter(([key]) => key !== "keys");

// ✅ Step 2: Get first `k` roots (x, y) pairs and decode y-values
const points = allEntries
    .slice(0, k)
    .map(([xStr, obj]) => {
        const x = BigInt(xStr);
        const y = baseXToBigInt(obj.value, parseInt(obj.base));
        return { x, y };
    });

console.log("✅ Decoded Points:");
points.forEach(({ x, y }) => console.log(`x = ${x}, y = ${y}`));

// ✅ Step 3: Build matrix system for polynomial of degree m = k - 1
const degree = k - 1;

// Build Vandermonde matrix A and vector Y
const A = points.map(({ x }) => {
    return Array.from({ length: k }, (_, i) => x ** BigInt(degree - i));
});
const Y = points.map(p => p.y);

// ✅ Solve system Ax = Y using Cramer's Rule (works for small k)
function determinant(matrix) {
    const n = matrix.length;
    if (n === 1) return matrix[0][0];

    let det = 0n;
    for (let i = 0; i < n; i++) {
        const sign = (i % 2 === 0) ? 1n : -1n;
        const subMatrix = matrix.slice(1).map(row =>
            row.filter((_, colIndex) => colIndex !== i)
        );
        det += sign * matrix[0][i] * determinant(subMatrix);
    }
    return det;
}

function replaceColumn(matrix, colIndex, newCol) {
    return matrix.map((row, i) => {
        const newRow = [...row];
        newRow[colIndex] = newCol[i];
        return newRow;
    });
}

// Main solving logic
function solveSystem(A, Y) {
    const detA = determinant(A);
    if (detA === 0n) throw new Error("System has no unique solution");

    const coeffs = [];
    for (let i = 0; i < A.length; i++) {
        const Ai = replaceColumn(A, i, Y);
        const detAi = determinant(Ai);
        coeffs.push(detAi / detA);
    }
    return coeffs;
}

const coefficients = solveSystem(A, Y);

// ✅ Final Output
console.log("\n✅ Polynomial Coefficients (Highest to Lowest Degree):");
coefficients.forEach((coeff, i) => {
    console.log(`a${i} = ${coeff}`);
});
console.log(`\n🎯 Secret (constant term c) = a${k - 1} = ${coefficients[k - 1]} ✅`);
