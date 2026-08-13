function exportToCSV() {
  if (inventory.length === 0) {
    alert("No inventory data to export.");
    return;
  }

  // 1. Separate inventory into Active (Bought) and Completed (Sold)
  const boughtItems = inventory.filter(item => !item.isSold);
  const soldItems = inventory.filter(item => item.isSold);

  // 2. Calculate Totals
  const totalSpent = inventory.reduce((sum, i) => sum + (i.buyPrice || 0), 0);
  const totalRevenue = soldItems.reduce((sum, i) => sum + (i.soldPrice || 0), 0);
  const totalSoldCost = soldItems.reduce((sum, i) => sum + (i.buyPrice || 0), 0);
  const totalProfit = totalRevenue - totalSoldCost;

  let csvRows = [];

  // Row 1: Top Totals Row (Matching B1, E1, F1 in your Google Sheet)
  csvRows.push([
    "TOTAL BOUGHT",
    `"${formatCurrency(totalSpent)}"`,
    "",
    "TOTAL REVENUE",
    `"${formatCurrency(totalRevenue)}"`,
    "NET PROFIT",
    `"${formatCurrency(totalProfit)}"`
  ].join(","));

  csvRows.push(""); // Blank row spacer

  // Row 3: Side-by-Side Table Headers
  csvRows.push([
    "Item Name (Bought)",
    "Buy Cost",
    "",
    "Item Name (Sold)",
    "Buy Cost",
    "Sold Price",
    "Profit"
  ].join(","));

  // 3. Build rows side-by-side
  const maxRows = Math.max(boughtItems.length, soldItems.length);

  for (let i = 0; i < maxRows; i++) {
    const bItem = boughtItems[i];
    const sItem = soldItems[i];

    // Left side: Active Inventory
    const leftName = bItem ? `"${bItem.name.replace(/"/g, '""')}"` : '""';
    const leftCost = bItem ? `"${formatCurrency(bItem.buyPrice)}"` : '""';

    // Right side: Sold Items
    const rightName = sItem ? `"${sItem.name.replace(/"/g, '""')}"` : '""';
    const rightBuy = sItem ? `"${formatCurrency(sItem.buyPrice)}"` : '""';
    const rightSold = sItem ? `"${formatCurrency(sItem.soldPrice)}"` : '""';
    const rightProfit = sItem ? `"${formatCurrency(sItem.soldPrice - sItem.buyPrice)}"` : '""';

    csvRows.push([
      leftName,
      leftCost,
      "", // Spacer
      rightName,
      rightBuy,
      rightSold,
      rightProfit
    ].join(","));
  }

  // 4. Trigger CSV Download
  const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + csvRows.join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `ResellTracker_SideBySide_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}