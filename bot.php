<?php
/* Telegram bot webhook.
   Bir marta sozlash (brauzerda oching): https://SAYT/bot.php?setup=1&key=AGENT_TOKEN
   Bu webhook, "Do'kon" menyu tugmasi va buyruqlarni o'rnatadi. */
require 'config.php';
require_once __DIR__.'/tgbot.php';
header('Content-Type: application/json; charset=utf-8');
function bj($d){echo json_encode($d,JSON_UNESCAPED_UNICODE);exit;}

if(isset($_GET['setup'])){
  if(!(AGENT_TOKEN!==''&&hash_equals(AGENT_TOKEN,(string)($_GET['key']??''))))bj(['error'=>'key noto\'g\'ri (.env dagi AGENT_TOKEN)']);
  if(!TG_TOKEN||!SITE_URL||strpos(SITE_URL,'https://')!==0)bj(['error'=>".env da TG_TOKEN va SITE_URL (https://sayt.uz) kerak. Mini App faqat https da ishlaydi"]);
  bj([
    'webhook'=>tgCall('setWebhook',['url'=>SITE_URL.'/bot.php','secret_token'=>tgSecret(),'allowed_updates'=>['message']]),
    'menu'=>tgCall('setChatMenuButton',['menu_button'=>['type'=>'web_app','text'=>"🛍 Do'kon",'web_app'=>['url'=>SITE_URL.'/index.html']]]),
    'commands'=>tgCall('setMyCommands',['commands'=>[['command'=>'start','description'=>"Do'konni ochish"],['command'=>'orders','description'=>'Buyurtmalarim'],['command'=>'help','description'=>'Yordam']]]),
  ]);
}

/* webhook: faqat Telegram yuborgan so'rovlar */
if(!TG_TOKEN||!hash_equals(tgSecret(),(string)($_SERVER['HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN']??''))){http_response_code(403);bj(['error'=>'forbidden']);}
$up=json_decode(file_get_contents('php://input'),true);
$m=$up['message']??null;
if(!$m||empty($m['chat']['id']))bj(['ok'=>1]);
$chat=(int)$m['chat']['id'];$text=trim((string)($m['text']??''));
$name=trim((string)($m['from']['first_name']??''));
$send=function($t,$kb=null)use($chat){$p=['chat_id'=>$chat,'text'=>$t];if($kb)$p['reply_markup']=$kb;tgCall('sendMessage',$p);};

if(strpos($text,'/orders')===0){
  $s=$pdo->prepare('SELECT o.id,o.total,o.status FROM orders o JOIN users u ON u.id=o.user_id WHERE u.tg_id=? ORDER BY o.id DESC LIMIT 5');$s->execute([$chat]);
  $rows=$s->fetchAll();
  if(!$rows)$send("Hozircha buyurtmangiz yo'q. Do'konni oching va birinchi buyurtmani bering.",tgShopBtn());
  else $send("Oxirgi buyurtmalaringiz:\n\n".implode("\n",array_map(fn($r)=>'#'.$r['id'].' · '.(TG_ST[$r['status']]??$r['status']).' · '.number_format((int)$r['total'],0,'',' ')." so'm",$rows)),tgShopBtn("🧾 Hammasi",'?v=orders'));
}elseif(strpos($text,'/help')===0){
  $send("TREND STORE: kiyim-kechak do'koni.\n/start: do'konni ochish\n/orders: buyurtmalarim\n\nBuyurtma holati o'zgarganda shu yerga xabar keladi.",tgShopBtn());
}else{
  $send(($name?"Salom, $name! ":'Salom! ')."TREND STORE ga xush kelibsiz. Pastdagi tugma orqali do'konni oching.",tgShopBtn());
}
bj(['ok'=>1]);
