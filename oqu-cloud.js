(function () {
  'use strict';
  const config=window.OQU_CONFIG || {};
  const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(config.supabaseUrl || '') &&
    config.supabaseAnonKey && !config.supabaseAnonKey.includes('PASTE_');
  const client=configured && window.supabase ? window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey) : null;
  window.OquCloud={
    client, configured:!!client,
    async user(){if(!client)return null;const {data,error}=await client.auth.getUser();return error?null:data.user;},
    async submit(taskId,record,setStatus){
      if(!client){setStatus('Әзірге ортақ база бапталмаған. OquSpace әкімшісіне хабарласыңыз.');return;}
      if(!record || !record.fields || !Object.values(record.fields).some(x=>String(x || '').trim())){
        setStatus('Алдымен тапсырмаға жауап жазыңыз.');return;
      }
      let user;
      try{user=await this.user();}catch(e){setStatus('Кіруді тексеру мүмкін болмады.');return;}
      if(!user){
        setStatus('Апайға жіберу үшін «Оқушы аккаунты» бөліміне кіріңіз.');
        window.location.href='student.html';return;
      }
      setStatus('Жауап жіберіліп жатыр…');
      const {error}=await client.rpc('submit_assignment',{p_task_id:taskId,p_answer:{fields:record.fields,extra:record.extra||{},complete:true}});
      if(error){console.error('Submission error:',error.message);setStatus('Жіберу сәтсіз болды: '+error.message);return;}
      setStatus('✅ Жауабыңыз апайға жіберілді.');
    }
  };
  if(client){client.auth.getUser().then(({data})=>{const a=document.getElementById('cloudAccount');if(a&&data.user)a.textContent='✓ Оқушы аккаунты';}).catch(()=>{});}
})();
