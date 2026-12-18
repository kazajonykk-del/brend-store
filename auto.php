<?php
/* v22: Avtomatik yetkazish bosqichlari (Uzum Market kabi):
   Qabul qilindi -> Yig'ilmoqda -> Yo'lda -> Yetkazildi.
   Sozlamalar (admin > Sozlamalar > "Avtomatik yetkazish"):
     auto_mode      1 = yoqiq, 0 = o'chiq (hammasini menejer qo'lda o'zgartiradi)
     auto_pack_min  buyurtmadan necha daqiqa o'tgach "Yig'ilmoqda" bo'ladi (standart 10)
     auto_ship_min  "Yig'ilmoqda"dan necha daqiqa o'tgach "Yo'lda" bo'ladi (standart 30)
     auto_done_min  "Yo'lda"dan necha daqiqa o'tgach "Yetkazildi" (0 = o'chiq, kuryer o'zi bosadi; demo uchun 1-5 qo'ying)
     auto_courier   1 = "Yo'lda" bo'lganda eng kam band kuryerga o'zi tayinlaydi */
function aset($k,$d=''){global $pdo;xt2();$s=$pdo->prepare('SELECT v FROM settings WHERE k=?');$s->execute([$k]);$v=$s->fetchColumn();return($v===false||$v==='')?$d:$v;}

function autoCourier($id){
  global $pdo;
  if(aset('auto_courier','1')!=='1')return;
  $s=$pdo->prepare('SELECT courier_id FROM orders WHERE id=?');$s->execute([$id]);
  if((int)$s->fetchColumn()>0)return;
  $c=$pdo->query("SELECT u.id FROM users u LEFT JOIN orders o ON o.courier_id=u.id AND o.status='shipping' WHERE u.role='kuryer' AND u.blocked=0 GROUP BY u.id ORDER BY COUNT(o.id),u.id LIMIT 1")->fetchColumn();
  if($c){$pdo->prepare('UPDATE orders SET courier_id=? WHERE id=? AND courier_id=0')->execute([(int)$c,$id]);}
}

/* Holatni o'zgartirish + vaqt belgilari (menejer qo'lda o'zgartirganda ham ishlaydi) */
function orderSet($id,$st){
  global $pdo;
  $x=['packing'=>',packed_at=COALESCE(packed_at,NOW())',
      'shipping'=>',packed_at=COALESCE(packed_at,NOW()),shipped_at=COALESCE(shipped_at,NOW())',
      'done'=>',delivered_at=COALESCE(delivered_at,NOW())'][$st]??'';
  $pdo->prepare("UPDATE orders SET status=?$x WHERE id=?")->execute([$st,$id]);
  if($st==='shipping')autoCourier($id);
  tgUserNotify($id,$st);
}

/* Bitta o'tish: faqat hali o'sha holatda bo'lsa (ikki marta ishlamaydi) */
function autoStep($id,$from,$to,$msg){
  global $pdo;
  $x=['packing'=>',packed_at=NOW()','shipping'=>',shipped_at=NOW()','done'=>',delivered_at=NOW()'][$to]??'';
  $s=$pdo->prepare("UPDATE orders SET status=?$x WHERE id=? AND status=?");$s->execute([$to,$id,$from]);
  if(!$s->rowCount())return 0;
  if($to==='shipping')autoCourier($id);
  tgNotify("$msg #$id");
  tgUserNotify($id,$to);
  return 1;
}

function autoAdvance(){
  global $pdo;
  $r=['packing'=>0,'shipping'=>0,'done'=>0];
  if(aset('auto_mode','1')!=='1')return $r;
  try{
    $p=max(0,(int)aset('auto_pack_min',10));$sh=max(0,(int)aset('auto_ship_min',30));$dn=max(0,(int)aset('auto_done_min',0));
    $q=$pdo->prepare("SELECT id FROM orders WHERE status='new' AND created_at<=DATE_SUB(NOW(),INTERVAL ? MINUTE)");$q->execute([$p]);
    foreach($q->fetchAll(PDO::FETCH_COLUMN) as $id)$r['packing']+=autoStep((int)$id,'new','packing',"Yig'ilmoqda");
    $q=$pdo->prepare("SELECT id FROM orders WHERE status='packing' AND COALESCE(packed_at,created_at)<=DATE_SUB(NOW(),INTERVAL ? MINUTE)");$q->execute([$sh]);
    foreach($q->fetchAll(PDO::FETCH_COLUMN) as $id)$r['shipping']+=autoStep((int)$id,'packing','shipping',"Yo'lda");
    if($dn>0){
      $q=$pdo->prepare("SELECT id FROM orders WHERE status='shipping' AND COALESCE(shipped_at,created_at)<=DATE_SUB(NOW(),INTERVAL ? MINUTE)");$q->execute([$dn]);
      foreach($q->fetchAll(PDO::FETCH_COLUMN) as $id)$r['done']+=autoStep((int)$id,'shipping','done','Yetkazildi (avto)');
    }
  }catch(Throwable $e){}
  return $r;
}
