function addCell(row, value) {

    const cell =
        document.createElement("td");

    cell.textContent =
        value ?? "";

    row.appendChild(cell);
}