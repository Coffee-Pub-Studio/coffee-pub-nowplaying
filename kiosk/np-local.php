<?php
// Now Playing Pi: local control page, served by the Pi's own lighttpd at http://<pi>/np/
// Locked with the code shown in Now Playing Settings > Displays (stored in /etc/np-local.code).
// Actions run through: sudo /usr/local/sbin/np-ctl.sh <cmd>
session_start();
$code = trim(@file_get_contents('/etc/np-local.code'));
function ctl($cmd) { return shell_exec('sudo -n /usr/local/sbin/np-ctl.sh ' . escapeshellarg($cmd) . ' 2>&1'); }
function h($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
$err = ''; $msg = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['code'])) {
  if ($code !== '' && hash_equals(strtoupper($code), strtoupper(trim($_POST['code'])))) { session_regenerate_id(true); $_SESSION['ok'] = 1; }
  else { sleep(2); $err = 'That code is not right. It is in Now Playing Settings > Displays, on this Pi\'s row.'; }
}
$ok = !empty($_SESSION['ok']);
if (!isset($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
if ($ok && $_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['do']) && hash_equals($_SESSION['csrf'], (string)($_POST['csrf'] ?? ''))) {
  $do = $_POST['do'];
  if ($do === 'signout') { $_SESSION = []; session_destroy(); header('Location: ./'); exit; }
  if (in_array($do, ['reboot', 'shutdown', 'reload', 'wifi-setup'], true)) {
    $msg = ['reboot' => 'Rebooting. Back in about a minute.', 'shutdown' => 'Shutting down. Wait for the green light to stop blinking, then unplug it. Plug it back in to start it again.', 'reload' => 'Restarting the display. Back in a few seconds.',
            'wifi-setup' => 'Wi-Fi forgotten. Join NowPlaying-Setup from a phone to pick a network. This page goes away until then.'][$do];
    ignore_user_abort(true); header('Connection: close');
    echo '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px system-ui;background:#111;color:#eee;padding:24px">' . h($msg) . '</body>';
    @ob_end_flush(); flush(); sleep(1); ctl($do); exit;
  }
}
$st = $ok ? json_decode(ctl('status'), true) : null;
?><!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Now Playing Pi</title>
<style>
 body{margin:0;background:#0c0c0f;color:#fff;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding:24px 16px}
 .w{max-width:560px;margin:0 auto} h1{font-size:22px;margin:0 0 4px} .dim{color:rgba(255,255,255,.55);font-size:13px}
 .card{background:#17171c;border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:16px;margin:16px 0}
 table{width:100%;border-collapse:collapse} td{padding:5px 0;vertical-align:top} td:first-child{color:rgba(255,255,255,.55);width:38%}
 button,input{font:inherit;border-radius:9px;padding:10px 14px} input{background:#1f1f26;border:1px solid rgba(255,255,255,.15);color:#fff;width:100%;box-sizing:border-box}
 button{border:1px solid rgba(255,255,255,.15);background:#1f1f26;color:#fff;cursor:pointer;font-weight:600;margin:4px 6px 4px 0}
 .p{background:#f0b429;color:#1a1300;border:0} .d{color:#e5484d;border-color:rgba(229,72,77,.4);background:transparent}
 .err{color:#e5484d;margin-top:8px} pre{white-space:pre-wrap;font-size:12px;color:rgba(255,255,255,.7);max-height:300px;overflow:auto}
</style></head><body><div class="w">
<h1>Now Playing Pi</h1><div class="dim">This display's own control page</div>
<?php if (!$ok): ?>
 <div class="card"><form method="post">
  <label class="dim">Code (Now Playing Settings &rsaquo; Displays, on this Pi's row)</label>
  <input name="code" autocomplete="off" autofocus style="margin:6px 0 10px;text-transform:uppercase">
  <button class="p">Unlock</button>
  <?php if ($err) echo '<div class="err">' . h($err) . '</div>'; ?>
 </form></div>
<?php else: $t = $st['throttled'] ?? ''; ?>
 <div class="card"><table>
  <tr><td>Connection</td><td><?= h(['wifi' => 'Wi-Fi', 'ethernet' => 'Ethernet', 'hotspot' => 'Setup hotspot', 'offline' => 'Offline'][$st['mode'] ?? ''] ?? '?') ?><?= !empty($st['ssid']) ? ' &middot; ' . h($st['ssid']) . (isset($st['signal']) && $st['signal'] !== '' ? ' (' . h($st['signal']) . '%)' : '') : '' ?></td></tr>
  <tr><td>IP address</td><td><?= h($st['ip'] ?? '') ?></td></tr>
  <tr><td>Showing</td><td style="word-break:break-all"><?= h($st['url'] ?? '') ?></td></tr>
  <tr><td>Time zone</td><td><?= h($st['tz'] ?? '?') ?> &middot; <?= h(date('D H:i')) ?> <span class="dim">(set it in Settings &rsaquo; Displays)</span></td></tr>
  <tr><td>Temperature</td><td><?= h($st['temp'] ?? '?') ?> &deg;C</td></tr>
  <tr><td>Power</td><td><?= $t === '0x0' ? 'OK' : ($t === '' ? '?' : 'Under-voltage seen (' . h($t) . '). Use a better power supply.') ?></td></tr>
  <tr><td>Up for</td><td><?= h(round(((int)($st['uptime'] ?? 0)) / 3600, 1)) ?> h</td></tr>
  <tr><td>Board</td><td><?= h($st['model'] ?? '') ?> &middot; <?= h($st['os'] ?? '') ?></td></tr>
 </table></div>
 <div class="card"><form method="post" onsubmit="return (this.do.value!=='shutdown'||confirm('Shut down this Pi? To start it again, unplug it and plug it back in.'))&&(this.do.value!=='wifi-setup'||confirm('Forget all Wi-Fi and open the NowPlaying-Setup hotspot? This page goes away until someone picks a network from a phone.'))">
  <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>"><input type="hidden" name="do" value="">
  <button class="p" onclick="this.form.do.value='reload'">Reload display</button>
  <button onclick="this.form.do.value='reboot'">Reboot</button>
  <button onclick="this.form.do.value='shutdown'">Shut down</button>
  <button class="d" onclick="this.form.do.value='wifi-setup'">Wi-Fi setup mode</button>
  <button onclick="this.form.do.value='signout'" style="float:right">Lock</button>
 </form>
 <div class="dim" style="margin-top:6px">Wi-Fi setup mode forgets the saved networks and opens the NowPlaying-Setup hotspot, so a phone can pick a new one.</div></div>
 <details class="card"><summary>Setup log</summary><pre><?= h(ctl('log')) ?></pre></details>
<?php endif; ?>
</div></body></html>
