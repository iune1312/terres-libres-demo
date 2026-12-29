/* TL-04.25 — independent port infrastructure atop protected land/water.
 * Units and capacity are provisional game quantities, not historical balance.
 * Original harbour models; no free water reclamation or duplicated stocks. */
const PORT={
 'port.quay':{name:'Quai droit',variants:{wood:'Quai sur pieux',stone:'Quai maçonné',stairs:'Quai maçonné à escalier'},terrain:'land',stages:['Quai de service','Quai équipé','Quai de manutention avec grue'],cost:[8,6,12],rate:[6,10,16]},
 'port.corner':{name:'Angle de quai',variants:{left:'Retour à gauche',right:'Retour à droite'},terrain:'land',stages:['Angle maçonné','Angle de manutention'],cost:[9,10,14],rate:[6,10]},
 'port.landing':{name:'Débarcadère',variants:{ramp:'Cale de rive',timber:'Débarcadère en bois'},terrain:'land',stages:['Accostage simple','Débarcadère équipé'],cost:[6,3,9],rate:[3,6]},
 'port.jetty':{name:'Jetée',variants:{straight:'Jetée droite',braced:'Estacade renforcée',head:'Tête de jetée en T'},terrain:'water',stages:['Estacade sur pieux','Estacade équipée','Jetée renforcée'],cost:[11,3,13],rate:[4,7,10]},
 'port.warehouse':{name:'Entrepôt riverain',variants:{dry:'Magasin de marchandises sèches',mixed:'Magasin de fûts et marchandises'},terrain:'land',stages:['Magasin','Magasin et cour de manutention','Magasin et dépendance'],cost:[12,10,15]},
 'port.shipyard':{name:'Chantier naval',variants:{barge:'Chantier de barques et barges',coaster:'Chantier de petits caboteurs'},terrain:'land',stages:['Cale de charpentier','Chantier couvert','Chantier équipé'],cost:[15,7,18]}
};
const portFacing=c=>c.type==='port.corner'?[c.dir,(c.dir+(c.variant==='left'?2:6))%8]:['port.quay','port.landing','port.shipyard'].includes(c.type)?[c.dir]:[];
const portIsDock=c=>!!(c&&PORT[c.type].rate);
const portIsWater=c=>c?.type==='port.jetty';
function portEdge(c,d){
 if(!c)return '';
 if(portIsWater(c))return d===(c.dir+4)%8||d===c.dir&&c.variant!=='head'?'deck':'';
 if(portFacing(c).includes(d))return c.type==='port.shipyard'?'launch':'sea';
 if(c.type==='port.warehouse')return d===c.dir||d===(c.dir+4)%8?'land':'';
 if(c.type==='port.shipyard')return d===(c.dir+4)%8?'land':'';
 if(c.type==='port.landing')return d===(c.dir+4)%8?'land':'';
 return 'land';
}
function portLink(a,b,d){
 let e=portEdge(a,d),f=portEdge(b,(d+4)%8);
 return e==='land'&&f==='land'||e==='sea'&&f==='deck'||e==='deck'&&f==='sea'||e==='deck'&&f==='deck'&&a.dir===b.dir;
}
