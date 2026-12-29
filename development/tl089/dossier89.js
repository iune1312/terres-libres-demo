function fabricDetail89(s,p){
 if(!isUrban04(p))return '';
 const map=occupied04(s),k=p.parcelId,{x,y}=TLGAME.coords(k),d=district04(s,{sx:x,sy:y,ex:x+1,ey:y+1});
 const cell=(y-d.top)*d.w+x-d.left,q=A8.inspectFabric89(d.cells,d.w,d.h,{x:d.left,y:d.top})[cell];
 const side=['Nord','Nord-est','Est','Sud-est','Sud','Sud-ouest','Ouest','Nord-ouest'];
 const mat={earth:'Terre battue',gravel:'Empierrement',paved:'Pavage',grass:'Sol naturel',mixed:'Sol mixte'};
 let text='';
 if(p.type==='chemin'&&q){
   const types={integrated:'Façade intégrée',house:'Maison riveraine',square:'Place',monument:'Monument',boundary:'Limite bâtie (sans entrée)'};
   text='<p>'+esc(mat[q.material]||q.material)+' · '+(q.full?'espace public continu sur la parcelle':q.edges.length?'raccords sur les côtés bâtis':'accotements naturels')+'</p>'+
   (q.edges.length?'<ul>'+q.edges.map(e=>'<li>'+side[e.dir]+' · '+types[e.kind]+'</li>').join('')+'</ul>':'<p>Aucune façade urbaine directement riveraine.</p>');
   const eligible=neighbors04(k).map(n=>map.get(n)).filter(h=>h?.type==='maison'&&lev04(h)>=3&&family04(h)!=='rural'&&h.street04===undefined);
   if(eligible.length)text+='<h4>Aligner les logements riverains</h4>'+eligible.map(h=>{const a=TLGAME.coords(h.parcelId);return gameActionButton(geo,s,{type:'urban04',op:'frontage',k:h.parcelId,value:k},'Planifier la façade · '+a.x+', '+a.y,'3 bois · 2 pierre · chantier individuel')}).join('');
 }else if(p.type==='maison'){
   if(p.street04!==undefined){const a=TLGAME.coords(p.street04);text='<p>Façade intégrée à la rue '+a.x+', '+a.y+'. La parcelle arrière reste la cour du même logement.</p>'}
   else if(q?.front)text='<p>'+(q.front.type==='none'?'Sans façade sur une voie ou une place.':(q.front.type==='place'?'Place':'Rue')+' · façade '+side[q.front.dir])+'. '+(q.party?.length?q.party.length+' côté(s) propice(s) à la mitoyenneté.':'Bâti indépendant.')+'</p>';
   text+='<p>La densité dépend du niveau et de la famille architecturale. Les corps de bâtiment dessinés ne créent pas de capacité de logement supplémentaire.</p>';
 }else{
   const counts=neighbors04(k).map(n=>map.get(n)?.type);
   text='<p>'+counts.filter(n=>n==='chemin').length+' voie(s) riveraine(s) · '+counts.filter(n=>n==='maison').length+' parcelle(s) résidentielle(s) riveraine(s).</p>';
 }
 return text?box8('Insertion urbaine',text):'';
}
