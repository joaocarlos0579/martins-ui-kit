/* Telas mobile reutilizáveis: window.PH */
window.PH=(function(){
  document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+'  <symbol id="cart-art" viewBox="0 0 120 62"><path d="M2 4h14l6 6" fill="none" stroke="#2478B5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 8h100l-12 30H26z" fill="#fff"/><path d="M20 18h92l-3.6 9H23.6z" fill="#FF8A3D"/><path d="M46 8l3 30M71 8l-1 30M96 8l-5 30" stroke="#C5DFF3" stroke-width="2.5"/><rect x="20" y="38" width="88" height="6" rx="3" fill="#12324A"/><circle cx="34" cy="52" r="9" fill="#12324A"/><circle cx="34" cy="52" r="3.8" fill="#8EC9F2"/><circle cx="94" cy="52" r="9" fill="#12324A"/><circle cx="94" cy="52" r="3.8" fill="#8EC9F2"/></symbol>  <symbol id="star-art" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></symbol>'+'</svg>');
  var I=window.ic;
  function phone(cls,inner,light){return '<div><div class="phone '+cls+'"><div class="screen">'+'<div class="notch"></div><div class="status" style="'+(light?'color:#fff':'')+'"><span>9:41</span><i><b style="width:14px;height:8px"></b><b></b></i></div>'+inner+'</div></div></div>'}
  function nav(on){var it=[['home','Início'],['bag','Despensa'],['pin','Lojas'],['user','Perfil']];return '<div class="nav-b">'+it.map(function(x,i){return '<a class="'+(i===on?'on':'')+'">'+I(x[0])+x[1]+'</a>'}).join('')+'</div>'}

  /* ---------- APP ---------- */
  var app1='<div class="body">'+
    '<div class="hdr"><div class="avatar">JM</div><div class="grow"><b>Olá, João</b><span>Terça, 1 de dezembro</span></div><button class="btn btn-secondary btn-icon bell" aria-label="Notificações">'+I('bell')+'</button></div>'+
    '<div class="hero-c"><span class="badge b-accent nodot" style="height:22px;font-size:11px">Compra de hoje</span><div style="font-size:18px;font-weight:600;margin-top:8px;line-height:1.2">Mercado do Bairro</div>'+
      '<div class="progress"><i style="width:62%"></i></div><div style="font-size:12px;opacity:.9;margin-bottom:12px">62% · 18 de 29 itens</div><button class="btn btn-accent btn-block">'+I('play','fill')+'Continuar compra</button></div>'+
    '<div class="mini">'+
      '<div class="card"><div class="stat"><div class="ico ico-blue">'+I('bag')+'</div><span class="val">128</span><span class="lbl">Na despensa</span></div></div>'+
      '<div class="card"><div class="stat"><div class="ico ico-yellow">'+I('star')+'</div><span class="val">4,8</span><span class="lbl">Avaliação</span></div></div>'+
    '</div>'+
    '<div class="alert a-warning" style="padding:10px 12px;font-size:12px">'+I('alert')+'<div><b style="font-size:13px">Vence em 5 dias</b>Leite integral 1 L</div></div>'+
    '<div class="lrow"><div class="ico ico-blue">'+I('pin')+'</div><div><b>Próxima loja</b><span class="s">Padaria Central · 14:35</span></div>'+I('chevr')+'</div>'+
  '</div>'+nav(0);

  var app2='<div class="body">'+
    '<div class="hdr"><div class="grow"><b style="font-size:22px;font-weight:600">Despensa</b><span>128 itens</span></div><button class="btn btn-accent btn-icon" aria-label="Novo">'+I('plus')+'</button></div>'+
    '<div class="input-wrap">'+I('search')+'<input class="input" placeholder="Buscar produto ou marca" style="height:42px;font-size:14px"></div>'+
    '<div class="chips"><span class="chip on">Todos</span><span class="chip">Na lista</span><span class="chip">Acabando</span><span class="chip">Em falta</span></div>'+
    [['Leite integral','Laticínios · 1 L','success','Em estoque','ico-ok'],['Café torrado','Mercearia · 500 g','warning','Acabando','ico-warn'],['Arroz','Grãos · 5 kg','danger','Em falta','ico-acc'],['Banana prata','Hortifruti · 1 kg','info','Na lista','ico-blue']].map(function(v){
      return '<div class="lrow"><div class="ico '+v[4]+'">'+I('bag')+'</div><div><b>'+v[0]+'</b><span class="s">'+v[1]+'</span></div><span class="badge b-'+v[2]+'">'+v[3]+'</span></div>'}).join('')+
  '</div>'+nav(1);

  var map='<svg class="map" viewBox="0 0 282 330" preserveAspectRatio="xMidYMid slice"><rect width="282" height="330" fill="#E1F0FB"/>'+
    '<rect x="14" y="70" width="70" height="52" rx="10" fill="#D0E7F8"/><rect x="104" y="60" width="64" height="70" rx="10" fill="#D0E7F8"/><rect x="190" y="84" width="76" height="46" rx="10" fill="#D0E7F8"/>'+
    '<rect x="14" y="160" width="86" height="60" rx="10" fill="#DDF5EC"/><rect x="124" y="170" width="58" height="52" rx="10" fill="#D0E7F8"/><rect x="204" y="160" width="62" height="70" rx="10" fill="#D0E7F8"/>'+
    '<path d="M-10 250 C60 215 110 270 180 235 S270 220 300 238" stroke="#8EC9F2" stroke-width="22" fill="none" opacity=".7"/>'+
    '<g stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"><path d="M0 140H282"/><path d="M94 40V300"/><path d="M186 40V300"/><path d="M0 235H120"/></g>'+
    '<path d="M40 235H94V140H186V92" stroke="#fff" stroke-width="12" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'+
    '<path d="M40 235H94V140H186V92" stroke="#FF8A3D" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'+
    '<circle cx="40" cy="235" r="9" fill="#2478B5" stroke="#fff" stroke-width="3"/>'+
    '<g transform="translate(186 92)"><path d="M0 0c-10-12-16-18-16-28a16 16 0 0 1 32 0c0 10-6 16-16 28z" transform="translate(0 6)" fill="#FF8A3D" stroke="#fff" stroke-width="3"/><circle cx="0" cy="-16" r="5" fill="#fff"/></g>'+
    '<g transform="translate(94 190)"><circle r="16" fill="#12324A" stroke="#fff" stroke-width="3"/><g transform="translate(-9 -9) scale(.75)" stroke="#fff" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></g></g></svg>';
  var app3='<div class="body" style="padding:0;gap:0">'+map+
    '<div class="maptop"><button class="btn btn-icon" style="background:#fff;color:var(--blue-900);box-shadow:var(--sh2);width:40px" aria-label="Voltar">'+I('chevl')+'</button><span class="pill">'+I('pin','')+'Pedido #4821</span><span style="flex:1"></span><span class="pill" title="Ao vivo" style="padding:0;width:40px;justify-content:center"><span style="width:10px;height:10px;border-radius:50%;background:var(--success-500)"></span></span></div>'+
    '<div class="sheet"><div class="grab"></div>'+
      '<div class="hdr"><div class="grow"><b style="font-size:16px;white-space:nowrap">Rua das Flores</b><span>N.º 482 · Jardim das Flores</span></div><span class="badge b-success">No prazo</span></div>'+
      '<div class="kv"><div><b>14:35</b><span>Chegada</span></div><div><b>1,2 km</b><span>Distância</span></div><div><b>12</b><span>Itens</span></div></div>'+
      '<button class="btn btn-accent btn-block">'+I('checkc')+'Confirmar recebimento</button>'+
      '<button class="btn btn-secondary btn-block">'+I('alert')+'Reportar problema</button>'+
    '</div></div>';

  /* ---------- JOGO ---------- */
  var coin=function(x,y,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#FFC72C"/><circle cx="'+x+'" cy="'+y+'" r="'+(r*.6)+'" fill="none" stroke="#FFF4C7" stroke-width="2.2"/>'};
  var cone=function(x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-14 0h28l-6-34h-16z" fill="#FF8A3D"/><path d="M-10 -14h20l-1.8 -10h-16.4z" fill="#fff"/><rect x="-18" y="0" width="36" height="6" rx="3" fill="#12324A"/></g>'};
  var cloud=function(x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+')" fill="#fff"><ellipse cx="0" cy="0" rx="26" ry="12"/><ellipse cx="-14" cy="-8" rx="14" ry="12"/><ellipse cx="8" cy="-12" rx="16" ry="14"/></g>'};
  /* cena 282x602 (tamanho interno da tela): opts = {rt: topo do piso, sun:[x,y], clouds:[[x,y,s]...], dash:y} */
  function scene(o,extra){var rt=o.rt,H=602;
    return '<svg viewBox="0 0 282 602" width="282" height="602"><rect width="282" height="602" fill="#CFE8FA"/><circle cx="'+o.sun[0]+'" cy="'+o.sun[1]+'" r="26" fill="#FFC72C"/>'+
    o.clouds.map(function(c){return cloud(c[0],c[1],c[2])}).join('')+
    '<path d="M0 '+(rt-30)+' Q60 '+(rt-95)+' 130 '+(rt-48)+' T282 '+(rt-66)+' V'+H+' H0z" fill="#8EC9F2"/><path d="M0 '+(rt-8)+' Q80 '+(rt-62)+' 170 '+(rt-20)+' T282 '+(rt-34)+' V'+H+' H0z" fill="#4BA3E3"/>'+
    '<rect y="'+rt+'" width="282" height="'+(H-rt)+'" fill="#2D5F85"/><rect y="'+rt+'" width="282" height="7" fill="#8EC9F2"/>'+
    [0,1,2,3,4].map(function(i){return '<rect x="'+(i*62+8)+'" y="'+o.dash+'" width="34" height="6" rx="3" fill="#fff" opacity=".9"/>'}).join('')+(extra||'')+'</svg>'}
  var cart=function(x,y,w){return '<ellipse class="gshadow" cx="'+(x+w*.48)+'" cy="'+(y+w*.52)+'" rx="'+(w*.5)+'" ry="'+(w*.045)+'" fill="#12324A" opacity=".3"/><use href="#cart-art" x="'+x+'" y="'+y+'" width="'+w+'" height="'+(w*62/120)+'"/>'};

  var g1='<div class="gscene">'+scene({rt:350,sun:[244,106],clouds:[[52,96,1],[226,292,.7]],dash:408},cart(56,296,170))+'</div>'+
    '<div class="hud" style="margin-top:8px"><span class="gpill"><span class="dot" style="background:var(--yellow-500);color:var(--text)">'+I('coin')+'</span>1.280</span><span style="flex:1"></span><span class="gpill"><span class="dot" style="background:var(--danger-500);color:#fff">'+I('heart','fill')+'</span>5/5</span><button class="gbtn lgt sq" style="width:36px;height:36px;border-radius:12px;font-size:18px" aria-label="Ajustes">'+I('gear')+'</button></div>'+
    '<div style="position:relative;z-index:2;margin-top:40px"><div class="gtitle">Cart<em><span>Rush</span></em></div><div style="text-align:center;margin-top:12px"><span class="badge b-accent nodot">Mercado</span></div></div>'+
    '<div class="gbottom" style="flex-direction:column;gap:16px;align-items:stretch;padding-bottom:22px"><button class="gbtn acc xl">'+I('play','fill')+'JOGAR</button>'+
      '<div style="display:flex;justify-content:center;gap:24px"><div class="pw"><button class="gbtn lgt rd">'+I('trophy')+'</button>Ranking</div><div class="pw"><button class="gbtn blu rd">'+I('cart')+'</button>Carrinhos</div><div class="pw"><button class="gbtn lgt rd">'+I('shield')+'</button>Missões</div></div></div>';

  var g2='<div class="gscene">'+scene({rt:404,sun:[238,262],clouds:[[48,300,.9],[150,352,.7]],dash:470},
      '<g opacity=".6" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M8 372h30M0 394h22M14 416h34"/></g>'+
      coin(150,300,11)+coin(184,276,11)+coin(218,300,11)+cart(30,346,130)+cone(224,430,1.05))+'</div>'+
    '<div class="hud" style="margin-top:8px"><button class="gbtn lgt sq" style="width:40px;height:40px;font-size:18px" aria-label="Pausar">'+I('pause')+'</button><div class="lvl"><i></i></div><span class="gpill" style="padding:0 10px 0 8px"><span class="dot" style="background:var(--danger-500);color:#fff">'+I('heart','fill')+'</span>3</span></div>'+
    '<div style="position:relative;z-index:2;margin-top:10px"><div class="score">12.480</div><div style="text-align:center;margin-top:4px;display:flex;justify-content:center;gap:8px;align-items:center"><span class="gpill" style="height:30px"><span class="dot" style="background:var(--yellow-500);color:var(--text)">'+I('coin')+'</span>+86</span><span class="badge b-info">Fase 4</span></div></div>'+
    '<div style="position:absolute;left:14px;right:14px;top:168px;z-index:2"><div class="alert a-warning" style="padding:8px 12px;font-size:12px;border-radius:14px">'+I('alert')+'<div><b style="font-size:12px;margin:0">Cone à frente</b>Pule para desviar!</div></div></div>'+
    '<div class="gbottom"><div class="pw"><button class="gbtn blu sq">'+I('shield')+'</button>Escudo</div>'+
      '<button class="gbtn acc" style="height:62px;width:62px;border-radius:50%;padding:0;font-size:28px" aria-label="Turbo">'+I('bolt','fill')+'</button>'+
      '<div class="pw"><button class="gbtn grn sq">'+I('star')+'</button>Bônus</div></div>';

  var star=function(on){return '<svg style="color:'+(on?'#FFC72C':'#C5DFF3')+'"><use href="#star-art"/></svg>'};
  var g3='<div class="gscene">'+scene({rt:420,sun:[232,96],clouds:[[56,130,1],[196,230,.8]],dash:500},cart(30,366,130))+'</div><div class="gmodal"><div class="gcard">'+
      '<div class="ribbon">FASE 4 CONCLUÍDA!</div>'+
      '<div class="stars">'+star(1)+star(1)+star(0)+'</div>'+
      '<div class="t-small" style="font-weight:600;letter-spacing:.06em;text-transform:uppercase;font-size:11px">Pontuação</div><div style="font-size:40px;font-weight:600;letter-spacing:-.02em;line-height:1.1">12.480</div>'+
      '<div class="rew"><div><b style="color:var(--yellow-700)">+320</b><span>Moedas</span></div><div><b style="color:var(--blue-700)">98%</b><span>Precisão</span></div><div><b style="color:#B8480C">x4</b><span>Combo</span></div></div>'+
      '<div class="alert a-success" style="padding:8px 12px;font-size:12px;border-radius:14px;margin-bottom:16px;text-align:left">'+I('checkc')+'<div><b style="font-size:12px;margin:0">Novo carrinho desbloqueado</b></div></div>'+
      '<button class="gbtn acc" style="height:56px;width:100%;font-size:18px">PRÓXIMA FASE'+I('arrow')+'</button>'+
      '<div style="display:flex;gap:10px;justify-content:center;margin-top:16px"><button class="gbtn lgt" style="height:44px;flex:1;font-size:14px">Repetir</button><button class="gbtn lgt sq" style="width:44px;height:44px" aria-label="Compartilhar">'+I('share')+'</button></div>'+
    '</div></div>';

  return {phone:phone,app:[app1,app2,app3],game:[g1,g2,g3]};
})();
