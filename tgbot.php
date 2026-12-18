<?php
/* v23: Telegram bot + Mini App yordamchilari. TG_TOKEN faqat .env da turadi. */
const TG_ST=['new'=>"✅ Qabul qilindi",'packing'=>"📦 Yig'ilmoqda",'shipping'=>"🚚 Yo'lda",'done'=>"🎉 Yetkazildi",'cancel'=>"❌ Bekor qilindi"];
function tgSecret(){return substr(hash('sha256','ts-webhook|'.TG_TOKEN),0,48);}
function tgCall($m,$p=[]){
  if(!TG_TOKEN)return null;
  $ctx=stream_context_create(['http'=>['method'=>'POST','header'=>"Content-Type: application/json\r\n",'content'=>json_encode($p,JSON_UNESCAPED_UNICODE),'timeout'=>4,'ignore_errors'=>true]]);
  $r=@file_get_contents('https://api.telegram.org/bot'.TG_TOKEN.'/'.$m,false,$ctx);
  return $r?json_decode($r,true):null;
}
/* Mini App initData imzosini tekshirish (Telegram hujjatidagi HMAC usuli) */
function tgVerify($raw){
  if(!TG_TOKEN||$raw==='')return null;
  parse_str($raw,$d);if(empty($d['hash']))return null;
  $h=(string)$d['hash'];unset($d['hash']);ksort($d);
  $pairs=[];foreach($d as $k=>$v)$pairs[]="$k=$v";
  $secret=hash_hmac('sha256',TG_TOKEN,'WebAppData',true);
  if(!hash_equals(hash_hmac('sha256',implode("\n",$pairs),$secret),$h))return null;
  if(time()-(int)($d['auth_date']??0)>86400)return null;
  return $d;
}
function tgShopBtn($text="🛍 Do'konni ochish",$q=''){
  return SITE_URL?['inline_keyboard'=>[[['text'=>$text,'web_app'=>['url'=>SITE_URL.'/index.html'.$q]]]]]:null;
}
/* Mijozga (agar Telegram orqali kirgan bo'lsa) buyurtma holati haqida xabar */
function tgUserNotify($oid,$st){
  global $pdo;
  try{
    if(!TG_TOKEN||!array_key_exists($st,TG_ST))return;
    $s=$pdo->prepare('SELECT o.id,o.total,u.tg_id,c.name cn,c.phone cp FROM orders o JOIN users u ON u.id=o.user_id LEFT JOIN users c ON c.id=o.courier_id WHERE o.id=?');
    $s->execute([(int)$oid]);$r=$s->fetch();
    if(!$r||!$r['tg_id'])return;
    $t='Buyurtma #'.$r['id'].': '.TG_ST[$st];
    if($st==='new')$t.="\nJami: ".number_format((int)$r['total'],0,'',' ')." so'm";
    if($st==='shipping'&&$r['cn'])$t.="\nKuryer: ".$r['cn'].($r['cp']?' · '.$r['cp']:'');
    if($st==='done')$t.="\nXaridingiz uchun rahmat!";
    $p=['chat_id'=>(int)$r['tg_id'],'text'=>$t];
    $kb=tgShopBtn("🧾 Buyurtmalarim",'?v=orders');if($kb)$p['reply_markup']=$kb;
    tgCall('sendMessage',$p);
  }catch(Throwable $e){}
}
