// 選修 III-2。Ksp 題按指定的假想鹽模型計算，避免套用不同溫度的真實常數。
window.CalibrationPrecipitate=(()=>{
  const sections=[['2-1 電解質與沉澱',['spClass','spIon','spNet']],['2-2 溶度積',['spRule','spValue','spSol']],['2-3 離子積與沉澱',['spQ','spDecision','spStart']],['2-4 同離子效應與定量',['spCommon','spMass','spMix']]];
  const labels={spClass:'難溶鹽與可溶鹽',spIon:'形成沉澱的離子',spNet:'淨離子反應式',spRule:'Ksp 與係數',spValue:'由溶解度求溶度積',spSol:'由溶度積求溶解度',spQ:'等體積混合的離子積',spDecision:'比較 Q 與 Ksp',spStart:'開始沉澱的濃度',spCommon:'同離子效應',spMass:'沉澱質量與限量離子',spMix:'混合後剩餘離子'};
  const calculation=['spValue','spSol','spQ','spStart','spMass','spMix'];
  function build(){
    const pools=Object.fromEntries(Object.keys(labels).map(k=>[k,[]]));
    const {put,number,classify}=CalibrationDrills.toolkit(pools,labels);
    const salts=[
      ['AgCl','Ag⁺','Cl⁻','AgNO₃','NaCl',1,1,143.5],
      ['AgBr','Ag⁺','Br⁻','AgNO₃','NaBr',1,1,188],
      ['AgI','Ag⁺','I⁻','AgNO₃','NaI',1,1,235],
      ['BaSO₄','Ba²⁺','SO₄²⁻','Ba(NO₃)₂','Na₂SO₄',1,1,233],
      ['BaCO₃','Ba²⁺','CO₃²⁻','Ba(NO₃)₂','Na₂CO₃',1,1,197],
      ['CaCO₃','Ca²⁺','CO₃²⁻','Ca(NO₃)₂','Na₂CO₃',1,1,100],
      ['Mg(OH)₂','Mg²⁺','OH⁻','Mg(NO₃)₂','NaOH',1,2,58],
      ['Cu(OH)₂','Cu²⁺','OH⁻','Cu(NO₃)₂','NaOH',1,2,98],
      ['PbI₂','Pb²⁺','I⁻','Pb(NO₃)₂','NaI',1,2,461]];
    const soluble=[...new Set(salts.flatMap(r=>r.slice(3,5)))];
    classify('spClass','溶解性',[...salts.map(([s])=>[s,'難溶',s+' 在常溫水中難溶。']),...soluble.map(s=>[s,'易溶','此處所列硝酸鹽和鈉鹽易溶。'])],s=>'依高中常用溶解性規則，'+s+' 在常溫水中屬於哪類？',g=>'常溫水中何者'+g+'？');
    const term=(a,x)=>(a===1?'':a)+x;
    for(const [s,x,y,f,g,a,b,m] of salts){
      const eq=term(a,x)+' ＋ '+term(b,y)+' → '+s+'(s)';
      const start='混合'+f+'水溶液與'+g+'水溶液後產生沉澱。';
      const why=eq+'，Na⁺和NO₃⁻為旁觀離子。';
      for(const [i,u,v] of [['陽離子',x,'Na⁺'],['陰離子',y,'NO₃⁻']])
        put('spIon',i+'沉澱',start+'哪一種'+i+'參與形成沉澱？',u,[u,v],why);
      put('spNet','淨離子式',start+'下列何者為此反應的淨離子反應式？',eq,
        [eq,x+' ＋ '+term(x.includes('²')?2:1,'NO₃⁻')+' → '+f+'(s)',
         term(y.includes('²')?2:1,'Na⁺')+' ＋ '+y+' → '+g+'(s)','Na⁺ ＋ NO₃⁻ → NaNO₃(s)'],why);
      if(b===1&&s!=='AgI')for(const v of [f,g,'NaNO₃','KNO₃']){
        const common=v===f||v===g;
        put('spCommon','加入鹽','定溫，與純水相比，'+s+' 在稀 '+v+' 水溶液中的莫耳溶解度如何？忽略錯合、水解及活度變化。',common?'下降':'不變',['下降','上升','不變'],
          common?'加入共同離子 '+(v===f?x:y)+'，使溶解平衡偏向固體。':'未添加共同離子，理想稀溶液近似下溶解度不變。');
      }
      for(const u of [1,2,3,4,6])for(const v of [1,2,4,6,8]){
        const n=Math.min(u/a,v/b),dx=u-n*a,dy=v-n*b;
        const stem=x+' '+u+' mmol 與 '+y+' '+v+' mmol 反應生成 '+s+'。忽略殘餘溶解度與副反應。';
        const steps='按 '+a+'：'+b+' 反應，生成 '+n+' mmol '+s+'。';
        number('spMass','質量','依表生成 '+s+'（式量 '+m+'），忽略殘餘溶解度與副反應。沉澱質量為何？',n*m,' mg',steps+n+' × '+m+' ＝ '+n*m+' mg。',[u*m,v*m,n*m/2,2*n*m],{rows:[['離子',x,y],['起始量 (mmol)',u,v]]});
        put('spMix','剩餘',stem+'哪一種離子過量？',dx?x:dy?y:'兩者均未過量',[x,y,'兩者均未過量'],steps+x+'剩下'+dx+' mmol，'+y+'剩下'+dy+' mmol。',{numeric:true});
        for(const [ion,left,total] of [[x,dx,u],[y,dy,v]]){
          const amounts=Array.from({length:2*total+1},(_,j)=>j/2).filter(w=>w!==left);
          put('spMix','剩餘量',stem+'反應完成後，溶液中還剩多少'+ion+'？',left+' mmol',
            [...new Set([0,total,total-left,...amounts])].filter(w=>w!==left).slice(0,3).map(w=>w+' mmol'),
            steps+'剩餘的'+ion+'為'+total+' − '+(total-left)+'＝'+left+' mmol。',{numeric:true});
        }
      }
      }
    for(const [s,expr,coef,p] of [['AB','[A⁺][B⁻]',1,2],['A₂B','[A⁺]²[B²⁻]',4,3],['AB₂','[A²⁺][B⁻]²',4,3],['A₃B','[A⁺]³[B³⁻]',27,4],['AB₃','[A³⁺][B⁻]³',27,4]]){
      const formula=coef===1?'s²':coef===4?'4s³':'27s⁴';
      const why='Ksp ＝ '+expr+' ＝ '+formula+'，係數同時影響離子濃度及次方。';
      const stem='假想鹽 '+s+' 在純水中達飽和平衡，溶解的部分完全解離，忽略副反應與活度修正。';
      put('spRule','常數式',stem+'莫耳溶解度為 s，Ksp 等於何者？',formula,['s²','s³','4s³','s⁴','27s⁴'],why);
      for(const n of [1,2,3,4,5,6,8]){
        const value=coef*n**p,exp=n=>'10⁻'+String(n).replace(/\d/g,x=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[x]);
        const unit=' × '+exp(3*p);
        number('spValue','代入',stem+'莫耳溶解度為 '+n+' × 10⁻³ M，求 Ksp。',value,unit,why,[n**p,2*value,4*value,n**2]);
        number('spSol','回推',stem+'Ksp＝'+value+unit+'。莫耳溶解度為何？',n,' × 10⁻³ M',why+'將選項代入驗算。',[n+1,n+2,n*2,n+3]);
      }
    }
    for(const u of [1,2,3,4,5])for(const v of [1,2,3,4,5]){
      const why='等體積混合，兩者濃度各減半，Q＝'+u+' × '+v+' × 10⁻⁶。';
      number('spQ','混合','等體積混合 '+2*u+' mM A⁺ 與 '+2*v+' mM B⁻ 溶液，體積可加成。沉澱前 AB 的 Q 為何？（1 mM＝10⁻³ M）',u*v,' × 10⁻⁶',why,[2*u*v,4*u*v,u+v,u*v/2]);
      if(v===1)for(const f of [0.5,1,2]){
        const opts=['過飽和，有沉澱趨勢','恰飽和，無淨析出','未飽和'];
        put('spDecision','比較','AB 的 Ksp＝'+u+' × 10⁻⁸，混合瞬間 Q＝'+u*f+' × 10⁻⁸。如何判斷？',opts[1-Math.sign(f-1)],opts,'Q 大於 Ksp 才有淨析出趨勢，相等時恰飽和。');
      }
      number('spStart','臨界','AB 的 Ksp＝'+u*v+' × 10⁻⁸，保持 [A⁺]＝'+u+' × 10⁻³ M。開始沉澱時 [B⁻] 為何？',v,' × 10⁻⁵ M','臨界時 Q＝Ksp，故 [B⁻]＝Ksp ÷ [A⁺]。',[u,u*v,2*v,v/2]);
    }
    return pools;
  }
  return {sections,labels,calculation,build};
})();
