<?php
// .env faylidagi sozlamalarni yuklaymiz (server muhiti yoki .env)
$__env=[];
$__envFile=__DIR__.'/.env';
if(is_file($__envFile)){
  $parsed=@parse_ini_file($__envFile,false,INI_SCANNER_RAW);
  if(is_array($parsed)) $__env=$parsed;
}
foreach($__env as $__k=>$__v){
  $__v=(string)$__v;
  $_ENV[$__k]=$__v;
  $_SERVER[$__k]=$__v;
  putenv($__k.'='.$__v);
}
function env_value($key,$default=''){
  $value=getenv($key);
  return $value===false?$default:$value;
}

// XAMPP standart sozlamalari
$DB=[
  'host'=>env_value('DB_HOST','127.0.0.1'),
  'name'=>env_value('DB_NAME','brendstore'),
  'user'=>env_value('DB_USER','root'),
  'pass'=>env_value('DB_PASS','')
];
$https_=(!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off')||(($_SERVER['HTTP_X_FORWARDED_PROTO']??'')==='https');
// Telegram Web (brauzer ichidagi iframe) uchun COOKIE_SAMESITE_NONE=1 qo'ying (faqat https da)
$ss_=($https_&&env_value('COOKIE_SAMESITE_NONE','0')==='1')?'None':'Lax';
session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>$https_,'httponly'=>true,'samesite'=>$ss_]);
session_start();
try{
  $pdo=new PDO("mysql:host={$DB['host']};dbname={$DB['name']};charset=utf8mb4",$DB['user'],$DB['pass'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
}catch(Exception $e){
  http_response_code(500);header('Content-Type: application/json; charset=utf-8');
  die(json_encode(['error'=>"Bazaga ulanib bo'lmadi: ".$e->getMessage()],JSON_UNESCAPED_UNICODE));
}
const PROMOS=['VIP10'=>['pct',10],'SALE20000'=>['fix',20000]];

// Telegram, AI va virtual try-on kalitlari faqat .env faylida saqlanadi.
define('TG_TOKEN',env_value('TG_TOKEN',''));
define('TG_CHAT',env_value('TG_CHAT',''));
define('SITE_URL',rtrim(env_value('SITE_URL',''),'/'));
define('AI_PROVIDER',env_value('AI_PROVIDER','gemini'));
define('AI_KEY',env_value('AI_KEY',''));
define('AI_MODEL',env_value('AI_MODEL','gemini-3.5-flash-lite'));
define('AI_BASE',env_value('AI_BASE',''));
define('FASHN_BASE',env_value('FASHN_BASE','https://api.fashn.ai'));
define('AI_STT_MODEL',env_value('AI_STT_MODEL','whisper-1'));
define('FASHN_KEY',env_value('FASHN_KEY',''));
define('TRYON_CATS',['Kurtkalar','Hoodielar','Shimlar','Futbolkalar','Sport kiyimlari']);
// AI boshqaruvchi (agent) cron tokeni
// Cron: */30 * * * * curl -s "https://SAYT/ai.php?a=agent_run&token=SHU_TOKEN" > /dev/null
define('AGENT_TOKEN',env_value('AGENT_TOKEN',''));
const AI_LIMITS=['chat'=>40,'voice'=>20,'image_search'=>15,'recommend'=>80,'tryon'=>5,'describe'=>60,'seller_submit'=>30,'card'=>60,'staff_card'=>200,'boss_ask'=>60];

// Bazani avtomatik yangilash (bir marta, sessiyada): mahsulot statusi, sotuvchi, teglar, ruscha tavsif, AI hisoblagich
if(empty($_SESSION['schema_v10'])){
  try{
    $has10=fn($t,$c)=>(bool)$pdo->query("SHOW COLUMNS FROM `$t` LIKE '$c'")->fetch();
    foreach(['status'=>"ENUM('active','pending','rejected') NOT NULL DEFAULT 'active'",'seller_id'=>'INT NOT NULL DEFAULT 0','tags'=>"VARCHAR(255) NOT NULL DEFAULT ''",'descr_ru'=>'TEXT NULL','mod_note'=>"VARCHAR(500) NOT NULL DEFAULT ''"] as $c10=>$d10)
      if(!$has10('products',$c10))$pdo->exec("ALTER TABLE products ADD `$c10` $d10");
    $pdo->exec('CREATE TABLE IF NOT EXISTS ai_usage(k VARCHAR(80) NOT NULL,d DATE NOT NULL,n INT NOT NULL DEFAULT 0,PRIMARY KEY(k,d)) CHARACTER SET utf8mb4');
    $pdo->exec('CREATE TABLE IF NOT EXISTS settings(k VARCHAR(40) PRIMARY KEY,v TEXT) CHARACTER SET utf8mb4');
    $_SESSION['schema_v10']=1;
  }catch(Throwable $e10){/* jadvallar hali yo'q: setup.php dan keyin qayta uriniladi */}
}

// v11: rollar (admin, boss, manager, seller, customer), AI agent jurnali, sharh moderatsiyasi
if(empty($_SESSION['schema_v11'])){
  try{
    $r11=$pdo->query("SHOW COLUMNS FROM users LIKE 'role'")->fetch();
    if($r11&&stripos($r11['Type'],'boss')===false)$pdo->exec("ALTER TABLE users MODIFY role ENUM('admin','boss','manager','seller','customer') NOT NULL DEFAULT 'customer'");
    $pdo->exec('CREATE TABLE IF NOT EXISTS ai_actions(id INT AUTO_INCREMENT PRIMARY KEY,kind VARCHAR(30) NOT NULL,ref_type VARCHAR(20) NOT NULL DEFAULT \'\',ref_id INT NOT NULL DEFAULT 0,title VARCHAR(255) NOT NULL,detail TEXT,status ENUM(\'done\',\'proposed\',\'approved\',\'rejected\',\'undone\') NOT NULL DEFAULT \'proposed\',auto TINYINT NOT NULL DEFAULT 0,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,decided_by INT NOT NULL DEFAULT 0,decided_at DATETIME NULL,INDEX(status),INDEX(kind,ref_id)) CHARACTER SET utf8mb4');
    $pdo->exec('CREATE TABLE IF NOT EXISTS reviews(id INT AUTO_INCREMENT PRIMARY KEY,product_id INT NOT NULL,user_id INT NOT NULL,name VARCHAR(100),rating TINYINT NOT NULL,text VARCHAR(400) DEFAULT \'\',created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,UNIQUE KEY pu(product_id,user_id)) CHARACTER SET utf8mb4');
    foreach(['hidden'=>'TINYINT NOT NULL DEFAULT 0','ai_flag'=>"VARCHAR(20) NOT NULL DEFAULT ''"] as $c11=>$d11)
      if(!$pdo->query("SHOW COLUMNS FROM reviews LIKE '$c11'")->fetch())$pdo->exec("ALTER TABLE reviews ADD `$c11` $d11");
    $_SESSION['schema_v11']=1;
  }catch(Throwable $e11){}
}

// v12: omborchi (tovar qabul qiluvchi) va kuryer rollari, kirimlar jurnali, buyurtmaga kuryer
if(empty($_SESSION['schema_v12'])){
  try{
    $pdo->exec("ALTER TABLE users MODIFY role ENUM('admin','boss','manager','seller','omborchi','kuryer','customer') NOT NULL DEFAULT 'customer'");
    foreach(['courier_id'=>'INT NOT NULL DEFAULT 0','delivered_at'=>'TIMESTAMP NULL DEFAULT NULL'] as $c12=>$d12)
      if(!$pdo->query("SHOW COLUMNS FROM orders LIKE '$c12'")->fetch())$pdo->exec("ALTER TABLE orders ADD `$c12` $d12");
    $pdo->exec("CREATE TABLE IF NOT EXISTS stock_in(id INT AUTO_INCREMENT PRIMARY KEY,product_id INT NOT NULL,qty INT NOT NULL,cost INT NOT NULL DEFAULT 0,supplier VARCHAR(100) NOT NULL DEFAULT '',note VARCHAR(200) NOT NULL DEFAULT '',user_id INT NOT NULL DEFAULT 0,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) CHARACTER SET utf8mb4");
    $_SESSION['schema_v12']=1;
  }catch(Throwable $e12){}
}

// v22: avtomatik yetkazish: "Yig'ilmoqda" holati va vaqt belgilari
if(empty($_SESSION['schema_v22'])){
  try{
    $r22=$pdo->query("SHOW COLUMNS FROM orders LIKE 'status'")->fetch();
    if($r22&&stripos($r22['Type'],'packing')===false)$pdo->exec("ALTER TABLE orders MODIFY status ENUM('new','packing','shipping','done','cancel') NOT NULL DEFAULT 'new'");
    foreach(['packed_at','shipped_at'] as $c22)
      if(!$pdo->query("SHOW COLUMNS FROM orders LIKE '$c22'")->fetch())$pdo->exec("ALTER TABLE orders ADD `$c22` TIMESTAMP NULL DEFAULT NULL");
    $_SESSION['schema_v22']=1;
  }catch(Throwable $e22){}
}

// v23: Telegram Mini App: foydalanuvchini Telegram ID bilan bog'lash
if(empty($_SESSION['schema_v23'])){
  try{
    if(!$pdo->query("SHOW COLUMNS FROM users LIKE 'tg_id'")->fetch()){
      $pdo->exec("ALTER TABLE users ADD tg_id BIGINT NULL DEFAULT NULL");
      $pdo->exec("ALTER TABLE users ADD UNIQUE INDEX tg_id_u (tg_id)");
    }
    $_SESSION['schema_v23']=1;
  }catch(Throwable $e23){}
}

// XAMPP (localhost) da demo xodimlar o'zi yaratiladi, setup.php ni ochish shart emas.
// Hostingda (DB_HOST boshqa bo'lsa) yaratilmaydi: xodimni admin yoki boss panelda qo'shadi. O'chirish: .env da DEMO_STAFF=0
if(empty($_SESSION['demo_staff'])&&env_value('DEMO_STAFF',in_array($DB['host'],['127.0.0.1','localhost'],true)?'1':'0')==='1'){
  try{
    foreach([['Admin','901234567','admin123','admin'],['Boshliq','901111111','boss123','boss'],['Menejer','902222222','manager123','manager'],['Sardor Kiyim','903333333','seller123','seller'],['Dilnoza Style','904444444','seller123','seller'],['Aziz Sport','905555555','seller123','seller'],['Omborchi Akmal','906666666','ombor123','omborchi'],['Kuryer Jasur','907777777','kuryer123','kuryer'],['Kuryer Bekzod','908888888','kuryer123','kuryer']] as [$dn,$dp,$dw,$dr]){
      $dq=$pdo->prepare('SELECT id FROM users WHERE phone=?');$dq->execute([$dp]);
      if(!$dq->fetch())$pdo->prepare('INSERT INTO users(name,phone,pass,role) VALUES(?,?,?,?)')->execute([$dn,$dp,password_hash($dw,PASSWORD_DEFAULT),$dr]);
    }
    $_SESSION['demo_staff']=1;
  }catch(Throwable $eds){}
}
