<?php
require_once __DIR__ . '/../db.php';

$id = intval($_GET['id'] ?? 0);
if (!$id) {
    http_response_code(400);
    echo "Missing sale id";
    exit;
}

// Sale + Customer
$stmt = $pdo->prepare("
    SELECT s.id, s.sale_date, s.total_amount, s.total_vat,
           c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone, c.address AS customer_address
    FROM sales s
    JOIN customers c ON c.id = s.customer_id
    WHERE s.id = ?
    LIMIT 1
");
$stmt->execute([$id]);
$sale = $stmt->fetch(PDO::FETCH_ASSOC);
if (!$sale) {
    http_response_code(404);
    echo "Sale not found";
    exit;
}

// Items (with VAT)
$it = $pdo->prepare("
    SELECT si.product_id, si.quantity, si.unit_price, si.vat_percent, si.vat_amount, si.line_total,
           p.name AS product_name, p.sku
    FROM sale_items si
    JOIN products p ON p.id = si.product_id
    WHERE si.sale_id = ?
    ORDER BY si.id ASC
");
$it->execute([$id]);
$items = $it->fetchAll(PDO::FETCH_ASSOC);

// Company (static; adjust if you have config)
$company = [
    'name'    => 'Akheri Company',
    'address' => 'House-1, Road-1, Dhaka-1230',
    'phone'   => '+880 1711-235875',
    'email'   => 'info@akheri.com'
];

// compute totals safely for legacy rows too
$totalQty = 0;
$subtotal = 0;
$total_vat = 0;
$grand = 0;
foreach ($items as $r) {
    $q = (float)$r['quantity'];
    $up= (float)$r['unit_price'];

    $vp = isset($r['vat_percent']) ? (float)$r['vat_percent'] : 0;
    $va = isset($r['vat_amount']) ? (float)$r['vat_amount'] : 0;

    $line_sub = $q * $up;
    // prefer stored vat_amount; fall back to calc if needed
    $line_vat = $va ?: ($line_sub * ($vp/100.0));
    $line_tot = isset($r['line_total']) ? (float)$r['line_total'] : ($line_sub + $line_vat);

    $totalQty += $q;
    $subtotal += $line_sub;
    $total_vat+= $line_vat;
    $grand    += $line_tot;
}

// headers for download
$fname = "invoice-{$sale['id']}.html";
header('Content-Type: application/octet-stream');
header('Content-Disposition: attachment; filename="'.$fname.'"');
?>
<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Invoice #<?php echo htmlspecialchars($sale['id']); ?></title>
<style>
  body { font-family: Arial, sans-serif; margin: 30px; color:#222; }
  .row { display:flex; justify-content:space-between; align-items:flex-start; }
  .muted { color:#666; font-size:13px; }
  h1,h2,h3,h4 { margin:0 0 8px 0; }
  table { width:100%; border-collapse: collapse; margin-top:15px; }
  th, td { border:1px solid #ddd; padding:8px; font-size:14px; }
  th { background:#f7f7f7; text-align:left; }
  .totals { margin-top:15px; width:360px; float:right; border:1px solid #ddd; }
  .totals table { margin:0; }
  .right { text-align:right; }
  .mt-2 { margin-top:10px; }
  .mt-3 { margin-top:18px; }
  .footer { margin-top:40px; font-size:12px; color:#777; }
  .badge { display:inline-block; padding:4px 8px; background:#222; color:#fff; border-radius:3px; font-size:12px; }
  .small { font-size:12px; }
</style>
</head>
<body>

<div class="row">
  <div>
    <h2><?php echo htmlspecialchars($company['name']); ?></h2>
    <div class="muted"><?php echo htmlspecialchars($company['address']); ?></div>
    <div class="muted">Phone: <?php echo htmlspecialchars($company['phone']); ?> | Email: <?php echo htmlspecialchars($company['email']); ?></div>
  </div>
  <div class="right">
    <h3>INVOICE</h3>
    <div>Invoice #: <strong>#<?php echo (int)$sale['id']; ?></strong></div>
    <div>Date: <strong><?php echo htmlspecialchars($sale['sale_date']); ?></strong></div>
    <div class="badge">PAID</div>
  </div>
</div>

<div class="row mt-3">
  <div style="width:48%">
    <h4>Bill To</h4>
    <div><strong><?php echo htmlspecialchars($sale['customer_name']); ?></strong></div>
    <?php if ($sale['customer_email']) { ?><div class="small">Email: <?php echo htmlspecialchars($sale['customer_email']); ?></div><?php } ?>
    <?php if ($sale['customer_phone']) { ?><div class="small">Phone: <?php echo htmlspecialchars($sale['customer_phone']); ?></div><?php } ?>
    <?php if ($sale['customer_address']) { ?><div class="small">Address: <?php echo htmlspecialchars($sale['customer_address']); ?></div><?php } ?>
  </div>
  <div style="width:48%">
    <h4>Summary</h4>
    <div class="small">Total Qty: <?php echo number_format($totalQty, 2); ?></div>
    <div class="small">Subtotal: ৳ <?php echo number_format($subtotal, 2); ?></div>
    <div class="small">Total VAT: ৳ <?php echo number_format($total_vat, 2); ?></div>
    <div class="small"><strong>Grand Total: ৳ <?php echo number_format($grand, 2); ?></strong></div>
  </div>
</div>

<table class="mt-2">
  <thead>
    <tr>
      <th style="width:6%">#</th>
      <th>Product</th>
      <th style="width:14%">SKU</th>
      <th style="width:12%" class="right">Qty</th>
      <th style="width:14%" class="right">Unit Price</th>
      <th style="width:10%" class="right">VAT %</th>
      <th style="width:14%" class="right">VAT Amt</th>
      <th style="width:16%" class="right">Line Total</th>
    </tr>
  </thead>
  <tbody>
    <?php foreach ($items as $i => $r): 
      $q=(float)$r['quantity']; $up=(float)$r['unit_price'];
      $vp=isset($r['vat_percent'])?(float)$r['vat_percent']:0;
      $va=isset($r['vat_amount'])?(float)$r['vat_amount']:0;
      $ls=$q*$up; $lv=$va ?: ($ls*($vp/100)); $lt=$ls+$lv;
    ?>
    <tr>
      <td><?php echo $i+1; ?></td>
      <td><?php echo htmlspecialchars($r['product_name']); ?></td>
      <td><?php echo htmlspecialchars($r['sku']); ?></td>
      <td class="right"><?php echo number_format($q, 2); ?></td>
      <td class="right"><?php echo number_format($up, 2); ?></td>
      <td class="right"><?php echo number_format($vp, 2); ?></td>
      <td class="right"><?php echo number_format($lv, 2); ?></td>
      <td class="right"><?php echo number_format($lt, 2); ?></td>
    </tr>
    <?php endforeach; ?>
    <?php if (!count($items)): ?>
    <tr><td colspan="8">No items</td></tr>
    <?php endif; ?>
  </tbody>
</table>

<div class="totals">
  <table>
    <tr>
      <th>Subtotal</th>
      <td class="right">৳ <?php echo number_format($subtotal, 2); ?></td>
    </tr>
    <tr>
      <th>Total VAT</th>
      <td class="right">৳ <?php echo number_format($total_vat, 2); ?></td>
    </tr>
    <tr>
      <th>Grand Total</th>
      <td class="right"><strong>৳ <?php echo number_format($grand, 2); ?></strong></td>
    </tr>
  </table>
</div>

<div style="clear:both"></div>

<div class="footer">
  This is a system generated invoice. Thank you for your business.
</div>

</body>
</html>
