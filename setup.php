<?php
require 'config.php';
$need=['users'=>'phone','products'=>'category','orders'=>'total','order_items'=>'order_id'];
$moved=[];$err='';$n=0;
$seed=[1=>[1190000,''],2=>[0,'hit'],3=>[1150000,''],4=>[1590000,''],5=>[0,'new'],6=>[560000,''],7=>[0,'new'],8=>[0,'new'],9=>[850000,''],10=>[790000,''],11=>[0,'hit'],12=>[0,'new'],13=>[0,'hit'],14=>[0,'hit']];
$banners=[["Qish aksiyasi","Kurtkalarga -25% gacha chegirma","Kurtkalarga o'tish","-25%","Kurtkalar","p00.jpg","#1e3a8a,#0e7490"],["Yangi kolleksiya","Hoodie va sport kiyimlari endi omborda","Ko'rish","Yangi","Hoodielar","p10.jpg","#451a03,#b45309"],["Aksiyadagi mahsulotlar","Eng yaxshi narxlar bir joyda","Aksiyalarni ko'rish","Aksiya","__sale","p15.jpg","#7f1d1d,#e11d48"],["VIP10 promokodi","Birinchi buyurtmaga -10% chegirma, savatda kiriting","Xarid qilish","VIP10","Barchasi","p40.jpg","#3b0764,#2563eb"]];
try{
  foreach($need as $t=>$col){
    if($pdo->query("SHOW TABLES LIKE '$t'")->fetch() && !$pdo->query("SHOW COLUMNS FROM `$t` LIKE '$col'")->fetch()){
      $new=$t.'_old_'.date('His');$pdo->exec("RENAME TABLE `$t` TO `$new`");$moved[]="$t → $new";}}
  $stm=array_values(array_filter(array_map('trim',explode(";\n",file_get_contents(__DIR__.'/database.sql')))));
  foreach($stm as $s)if(stripos($s,'CREATE TABLE')===0)$pdo->exec($s);
  $has=fn($t,$c)=>(bool)$pdo->query("SHOW COLUMNS FROM `$t` LIKE '$c'")->fetch();
  $fresh=(int)$pdo->query('SELECT COUNT(*) FROM products')->fetchColumn()==0;$added=false;
  foreach(['old_price'=>'INT NOT NULL DEFAULT 0','badge'=>"VARCHAR(20) NOT NULL DEFAULT ''",'status'=>"ENUM('active','pending','rejected') NOT NULL DEFAULT 'active'",'seller_id'=>'INT NOT NULL DEFAULT 0','tags'=>"VARCHAR(255) NOT NULL DEFAULT ''",'descr_ru'=>'TEXT NULL','mod_note'=>"VARCHAR(500) NOT NULL DEFAULT ''"] as $c=>$d)if(!$has('products',$c)){$pdo->exec("ALTER TABLE products ADD `$c` $d");if(in_array($c,['old_price','badge']))$added=true;}
  foreach($stm as $s)if(stripos($s,'INSERT')===0)$pdo->exec($s);
  if($fresh||$added)foreach($seed as $id=>[$o,$b])$pdo->prepare('UPDATE products SET old_price=?,badge=? WHERE id=?')->execute([$o,$b,$id]);
  if(!(int)$pdo->query('SELECT COUNT(*) FROM banners')->fetchColumn()){$i=1;foreach($banners as $b)$pdo->prepare('INSERT INTO banners(title,subtitle,cta,badge,category,image,grad,sort) VALUES(?,?,?,?,?,?,?,?)')->execute([...$b,$i++]);}
  $s=$pdo->prepare('SELECT id FROM users WHERE phone=?');$s->execute(['901234567']);
  if(!$s->fetch())$pdo->prepare("INSERT INTO users(name,phone,pass,role) VALUES('Admin','901234567',?, 'admin')")->execute([password_hash('admin123',PASSWORD_DEFAULT)]);
  // demo xodimlar: boshliq, menejer va 3 ta sotuvchi (parollarni keyin almashtiring)
  $demo=[['Boshliq','901111111','boss123','boss'],['Menejer','902222222','manager123','manager'],['Sardor Kiyim','903333333','seller123','seller'],['Dilnoza Style','904444444','seller123','seller'],['Aziz Sport','905555555','seller123','seller'],['Omborchi Akmal','906666666','ombor123','omborchi'],['Kuryer Jasur','907777777','kuryer123','kuryer'],['Kuryer Bekzod','908888888','kuryer123','kuryer']];
  $yangi=[];
  foreach($demo as [$un,$up,$upw,$ur]){$q=$pdo->prepare('SELECT id FROM users WHERE phone=?');$q->execute([$up]);$ex=$q->fetch();
    if(!$ex){$pdo->prepare('INSERT INTO users(name,phone,pass,role) VALUES(?,?,?,?)')->execute([$un,$up,password_hash($upw,PASSWORD_DEFAULT),$ur]);$yangi[$up]=(int)$pdo->lastInsertId();}}
  // egasi yo'q tovarlarni sotuvchilarga taqsimlaymiz (faqat sotuvchilar birinchi marta yaratilganda)
  if(isset($yangi['903333333'],$yangi['904444444'],$yangi['905555555'])){
    $map=[[$yangi['903333333'],['Kurtkalar','Shimlar','Poyabzal']],[$yangi['904444444'],['Hoodielar','Futbolkalar']],[$yangi['905555555'],['Sport kiyimlari']]];
    foreach($map as [$sid,$cats]){$in=implode(',',array_fill(0,count($cats),'?'));$pdo->prepare("UPDATE products SET seller_id=? WHERE seller_id=0 AND category IN($in)")->execute([$sid,...$cats]);}
    $pdo->prepare('UPDATE products SET seller_id=? WHERE seller_id=0')->execute([$yangi['905555555']]);
  }
  $n=$pdo->query('SELECT COUNT(*) FROM products')->fetchColumn();
}catch(Exception $x){$err=$x->getMessage();}
?><!doctype html><meta charset="utf-8"><title>Setup</title><body style="font:20px sans-serif;background:#090d16;color:#e8edf7;padding:40px">
<?php if($err):?><h2 style="color:#f43f5e">Xatolik</h2><p><?=htmlspecialchars($err)?></p>
<?php else:?><h2>Baza yangilandi ✓</h2><p>Mahsulotlar: <?=$n?></p><p>Admin: <b>901234567</b> / <b>admin123</b><br>Boshliq: <b>901111111</b> / <b>boss123</b><br>Menejer: <b>902222222</b> / <b>manager123</b><br>Sotuvchilar: <b>903333333</b>, <b>904444444</b>, <b>905555555</b> / <b>seller123</b><br>Omborchi (tovar qabul): <b>906666666</b> / <b>ombor123</b><br>Kuryerlar: <b>907777777</b>, <b>908888888</b> / <b>kuryer123</b></p><p>Sahifalar: <a href="admin.html">admin.html</a> · <a href="boss.html">boss.html</a> · <a href="sotuvchi.html">sotuvchi.html</a> · <a href="omborchi.html">omborchi.html</a> · <a href="kuryer.html">kuryer.html</a></p>
<?php if($moved):?><p style="color:#94a3b8">Eski jadvallar nomi o'zgartirildi: <?=htmlspecialchars(implode(', ',$moved))?></p><?php endif;?>
<p><a style="color:#22d3ee" href="index.html">Saytni ochish →</a></p><p style="color:#94a3b8">Tayyor bo'lgach setup.php ni o'chirib qo'ying.</p><?php endif;?>
