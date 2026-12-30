/* TL-08.17: optional communal fiscal policy, actual cash flows, persistent wage claims.
   No monetary issuance, no implicit commercial or tax debt. */
const FISCAL_KEYS817=['tax','fee','transport','wage','arrears','market','external','other'];
const fiscalOn817=h=>h.fiscal817?.enabled===true;
const fiscalPolicy817=()=>({rate:10,fee:1,reserve:12});
const fiscalRow817=(openingDebt=0)=>({openingDebt,earned:0,units:0,taxDue:0,taxPaid:0,feeDue:0,feePaid:0,newDebt:0,repaid:0});
const fiscalPeriod817=(h,debt={})=>({month:h.month,opening:cash86(h,0),income:Object.fromEntries(FISCAL_KEYS817.map(k=>[k,0])),expense:Object.fromEntries(FISCAL_KEYS817.map(k=>[k,0])),rows:Object.fromEntries(entries(debt).filter(([,n])=>n>0).map(([id,n])=>[id,fiscalRow817(n)]))});
const blankFiscal817=()=>({enabled:false,policy:fiscalPolicy817(),current:null,last:null});
const debtRow817=r=>r.openingDebt+r.newDebt-r.repaid;
const debt817=(h,id)=>fiscalOn817(h)?debtRow817(h.fiscal817.current.rows[id]||fiscalRow817()):0;
function row817(h,id){return h.fiscal817.current.rows[id]??=(fiscalRow817())}
function publicFlow817(h,delta,kind){
 if(!fiscalOn817(h)||!delta)return;
 const key=FISCAL_KEYS817.includes(kind)?kind:'other',side=delta>0?'income':'expense',p=h.fiscal817.current;
 p[side][key]+=Math.abs(delta);int8(p[side][key],0,1000000000,'Plafond du mouvement communal');
}
function wageClaim817(h,id,n){if(fiscalOn817(h)&&n>0){const r=row817(h,id);r.newDebt+=n;int8(debtRow817(r),0,1000000000,'Plafond de créance salariale')}}
function transit817(h,q,n){if(fiscalOn817(h)&&q.seller812)row817(h,q.seller812).units+=n}
function normalizeFiscal817(h,raw){
 const v=raw??blankFiscal817();check8(v&&typeof v==='object'&&!Array.isArray(v),'Registre fiscal invalide');bool8(v.enabled,'Régime fiscal invalide');
 const normPolicy=p=>{check8(p&&typeof p==='object','Politique fiscale invalide');return {rate:int8(p.rate,0,50,'Taux fiscal invalide'),fee:int8(p.fee,0,3,'Tarif de transport invalide'),reserve:int8(p.reserve,0,100,'Réserve communale invalide')}};
 const policy=normPolicy(v.policy);
 if(!v.enabled){check8(v.current===null&&v.last===null,'Fiscalité inactive incohérente');return {enabled:false,policy,current:null,last:null}}
 check8(employmentOn814(h)&&marketOn813(h)&&active812(h),'Fiscalité sans économie familiale active');
 const norm=(a,last)=>{
  check8(a&&a.month===h.month-(last?1:0)&&a.rows&&typeof a.rows==='object'&&!Array.isArray(a.rows),'Période fiscale invalide');
  const z={month:a.month,opening:int8(a.opening,0,1000000000,'Trésorerie initiale invalide'),income:{},expense:{},rows:{}};
  if(last)z.policy=normPolicy(a.policy);
  for(const side of ['income','expense']){check8(a[side]&&typeof a[side]==='object','Flux communal manquant');for(const k of FISCAL_KEYS817)z[side][k]=int8(a[side][k],0,1000000000,'Mouvement communal invalide')}
  for(const [id,x] of entries(a.rows)){
   check8(h.households.some(f=>String(f.id)===id)&&x&&typeof x==='object','Créancier fiscal inconnu');
   const r=fiscalRow817();for(const k of keys(r))r[k]=int8(x[k],0,1000000000,'Mouvement fiscal familial invalide');
   check8(r.taxPaid<=r.taxDue&&r.feePaid<=r.feeDue&&debtRow817(r)>=0&&debtRow817(r)<=1000000000,'Créance ou prélèvement incohérent');
   const l=(last?h.estate812.last:h.estate812.current)[id];
   check8(l&&-l.tax817===r.taxPaid&&-l.fee817===r.feePaid&&l.arrears817===r.repaid,'Mouvements fiscaux et ménages incohérents');
   if(last){check8(r.newDebt===l.wageDue-l.wagePaid,'Créance salariale incohérente');check8(r.feeDue===Math.floor(r.units/10)*z.policy.fee&&r.earned===Math.max(0,l.wages+l.rentIn+l.sales+l.inputs+l.services+l.maintenance-r.feePaid)&&r.taxDue===Math.floor(r.earned*z.policy.rate/100),'Assiette ou prélèvement théorique incohérent')}
   else check8(!r.earned&&!r.taxDue&&!r.taxPaid&&!r.feeDue&&!r.feePaid&&!r.newDebt&&!r.repaid&&!r.units,'Mouvements de clôture prématurés');
   z.rows[id]=r;
  }
  for(const f of h.households){const l=(last?h.estate812.last:h.estate812.current)[f.id];if(l)check8((z.rows[f.id]?.taxPaid||0)===-l.tax817&&(z.rows[f.id]?.feePaid||0)===-l.fee817&&(z.rows[f.id]?.repaid||0)===l.arrears817&&(!last||(z.rows[f.id]?.newDebt||0)===l.wageDue-l.wagePaid),'Flux fiscal familial non rattaché')}
  for(const [k,field] of [['tax','taxPaid'],['fee','feePaid']])check8(z.income[k]===sum8(Object.values(z.rows).map(r=>r[field]))&&z.expense[k]===0,'Recette fiscale incohérente');
  check8(z.expense.arrears===sum8(Object.values(z.rows).map(r=>r.repaid))&&!z.income.arrears,'Remboursement communal incohérent');
  const closing=z.opening+sum8(Object.values(z.income))-sum8(Object.values(z.expense));
  if(last){z.closing=int8(a.closing,0,1000000000,'Trésorerie finale invalide');check8(closing===z.closing,'Bilan communal déséquilibré')}
  else check8(closing===cash86(h,0),'Trésorerie courante déséquilibrée');
  return z;
 };
 const last=v.last===null?null:norm(v.last,true),current=norm(v.current,false);
 for(const f of h.households)check8((current.rows[f.id]?.openingDebt||0)===(last?debtRow817(last.rows[f.id]||fiscalRow817()):0),'Report de la dette incohérent');
 if(last)check8(current.opening===last.closing,'Report du budget communal incohérent');
 return {enabled:true,policy,current,last};
}
function settleFiscal817(h){
 if(!fiscalOn817(h))return;
 const v=h.fiscal817,p=v.policy,period=v.current;
 // Food, rents and purchases have already taken place. Protect next month's cash for staples.
 // No tax or fee arrears: only actual unpaid WORK is recorded as a wage debt.
 for(const f of h.households){
  const r=row817(h,f.id),l=ledger812(h,f.id),floor=f.size*quote813(h,'food');
  const collectible=due=>Math.max(0,Math.min(due,cash86(h,f.id)-floor,1000000000-cash86(h,0)));
  r.feeDue=Math.floor(r.units/10)*p.fee;r.feePaid=collectible(r.feeDue);
  transfer812(h,f.id,0,r.feePaid,'fee817','fee');
  r.earned=Math.max(0,l.wages+l.rentIn+l.sales+l.inputs+l.services+l.maintenance-r.feePaid);
  r.taxDue=Math.floor(r.earned*p.rate/100);r.taxPaid=collectible(r.taxDue);
  transfer812(h,f.id,0,r.taxPaid,'tax817','tax');
 }
 // Never manufacture cash. Preserve the chosen operating reserve and distribute repayment
 // proportionally, rotating the residual pennies, so the first household is not privileged.
 const eligible=h.households.map(f=>({id:f.id,r:row817(h,f.id)})).map(x=>({...x,n:Math.min(debtRow817(x.r),1000000000-cash86(h,x.id))})).filter(x=>x.n>0);
 const total=sum8(eligible.map(x=>x.n)),budget=Math.max(0,Math.min(total,cash86(h,0)-p.reserve));
 if(budget&&total){
  let used=0;for(const x of eligible){x.pay=Number(BigInt(budget)*BigInt(x.n)/BigInt(total));used+=x.pay}
  for(let i=0;used<budget&&i<eligible.length;i++){const x=eligible[(i+h.month)%eligible.length];if(x.pay<x.n){x.pay++;used++}}
  for(const x of eligible){transfer812(h,0,x.id,x.pay,'arrears','arrears817');x.r.repaid+=x.pay}
 }
 // Ensure even an unpaid wage that occurred on a month with no levy is carried.
 const debt=Object.fromEntries(entries(period.rows).map(([id,r])=>[id,debtRow817(r)]));
 v.last={...period,policy:{...p},closing:cash86(h,0)};
 v.current=fiscalPeriod817(h,debt);v.current.month=h.month+1;
}
function fiscalAction817(h,a,note){
 if(a.op==='enable'){
  check8(!fiscalOn817(h)&&employmentOn814(h)&&marketOn813(h),'Activez d’abord l’emploi individuel et le marché local');
  h.fiscal817={enabled:true,policy:fiscalPolicy817(),current:fiscalPeriod817(h),last:null};
  // Legacy missed wages are not reconstructed; future claims only.
  note(h,'Comptabilité communale ouverte : impôt et transport paramétrables, créances salariales suivies.');return;
 }
 check8(fiscalOn817(h)&&a.op==='policy','Ordre fiscal invalide');
 const keys817={rate:50,fee:3,reserve:100};check8(Object.hasOwn(keys817,a.key),'Paramètre fiscal inconnu');
 h.fiscal817.policy[a.key]=int8(a.value,0,keys817[a.key],'Valeur fiscale invalide');
 note(h,'Politique communale modifiée ; applicable à la prochaine clôture.');
}
const fiscalButton817=(label,a)=>'<button data-action="'+esc(JSON.stringify({type:'fiscal817',...a}))+'">'+esc(label)+'</button>';
function fiscalPanel817(s){
 const h=s.hamlet;if(!fiscalOn817(h))return box8('Trésorerie communale','<p>Activez le registre fiscal pour suivre les recettes et dépenses, instaurer des prélèvements et conserver les créances de salaires publics. Les anciens impayés ne sont pas reconstruits.</p>'+(employmentOn814(h)?fiscalButton817('Activer la comptabilité et la fiscalité',{op:'enable'}):'<p>Activez le marché local et l’emploi individuel dans les menus correspondants.</p>'+link8('Métiers')+link8('Marché local')));
 const v=h.fiscal817,p=v.policy,c=v.current,l=v.last,rs=Object.values(l?.rows||{}),debt=sum8(h.households.map(f=>debt817(h,f.id)));
 const set=(key,values,suffix)=>values.map(n=>n===p[key]?'<b style="padding:.4rem">'+n+suffix+' ✓</b>':fiscalButton817(n+suffix,{op:'policy',key,value:n})).join('');
 const facts=(a)=>'<dl class="facts"><dt>Solde initial</dt><dd>'+a.opening+' d</dd><dt>Recettes totales</dt><dd>'+sum8(Object.values(a.income))+' d</dd><dt>Dépenses totales</dt><dd>'+sum8(Object.values(a.expense))+' d</dd><dt>Solde final</dt><dd>'+(a.closing??cash86(h,0))+' d</dd></dl>';
 const labels={tax:'Impôt sur revenu net',fee:'Redevance de transport',transport:'Salaires convoyeurs',wage:'Autres salaires publics',arrears:'Remboursement de salaires',market:'Marché local',external:'Échanges extérieurs',other:'Chantiers, entretien et autres'};
 const flows=a=>'<table style="width:100%;font-size:.85em"><thead><tr><th>Flux</th><th>Recettes</th><th>Dépenses</th></tr></thead><tbody>'+FISCAL_KEYS817.map(k=>'<tr><td>'+labels[k]+'</td><td>'+a.income[k]+' d</td><td>'+a.expense[k]+' d</td></tr>').join('')+'</tbody></table>';
 return box8('Trésorerie et dette salariale','<dl class="facts"><dt>Deniers disponibles</dt><dd>'+cash86(h,0)+' d</dd><dt>Créances des ménages</dt><dd>'+debt+' d</dd><dt>Réserve cible pour remboursements</dt><dd>'+p.reserve+' d</dd></dl>'+(debt?'<p class="notice">La communauté doit encore rémunérer du travail déjà effectué.</p>':'')+facts(c)+flows(c))+
 box8('Politique de prélèvement','<h4>Impôt sur les revenus nets encaissés</h4>'+set('rate',[0,5,10,15,20,30,50],'%')+'<p>Salaires, loyers et ventes, diminués des intrants, du travail rémunéré et de l’entretien. Les investissements ne sont pas déduits de cette assiette ; les remboursements d’anciens salaires ne sont pas imposés.</p><h4>Transport des marchandises privées</h4>'+set('fee',[0,1,2,3],' d')+'<p>Par tranche entière de 10 unités livrées par les convoyeurs publics durant le mois. Sans livraison, aucune redevance.</p><h4>Réserve avant remboursement</h4>'+set('reserve',[0,6,12,24,50,100],' d')+'<p>Prélèvements à la clôture après les repas et les dépenses ; conservation d’une réserve familiale pour les vivres. Le manque de liquidités limite les prélèvements, sans dette fiscale automatique. La réserve communale limite le remboursement des créances, pas les autres dépenses.</p>')+
 box8('Dernière clôture',l?facts(l)+flows(l)+'<p>Impôt perçu '+l.income.tax+' d / '+sum8(rs.map(r=>r.taxDue))+' d théoriques · transport '+l.income.fee+' d / '+sum8(rs.map(r=>r.feeDue))+' d théoriques. Les recettes de transport restent dans la trésorerie générale.</p><p>Nouvelles créances '+sum8(rs.map(r=>r.newDebt))+' d · remboursées '+l.expense.arrears+' d.</p>':'<p>Avancez d’un mois pour clôturer le premier exercice.</p>')+
 box8('Comptes des ménages',h.households.map(f=>{const r=l?.rows[f.id]||fiscalRow817(),budget=h.estate812.last[f.id],net=budget?budget.sales+budget.inputs+budget.services+budget.maintenance:0;return '<div class="row8"><span>Ménage '+f.id+' · '+cash86(h,f.id)+' d disponibles</span><b>'+debt817(h,f.id)+' d à recevoir</b></div><p>Solde professionnel encaissé (avant frais et impôts) '+money812(net)+' · '+(cash86(h,f.id)<f.size*quote813(h,'food')?'Liquidités sous la réserve alimentaire · ':'')+'Revenu net fiscal '+r.earned+' d · impôt '+r.taxPaid+' d · transport '+r.feePaid+' d · salaires rattrapés '+r.repaid+' d.</p>'}).join(''));
}
