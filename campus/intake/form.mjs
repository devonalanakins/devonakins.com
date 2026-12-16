import {categories} from './schema.mjs'

// Not linked by the public build. The host must inject an isolated test transport.
export function mount(root,send){
  root.innerHTML=`<form autocomplete="off">
    <h2>Message Devon</h2>
    <p>Test only. Use made-up text. Nothing goes to Devon. Only the message is required.</p>
    <label>Message <textarea name="message" rows="6" maxlength="5000" required></textarea></label>
    <details><summary>Add details or reply options</summary>
      <label>Subject (optional)<input name="subject" maxlength="160"></label>
      <label>Category (optional)<select name="category"><option value="">No category</option>
        ${categories.map(c=>'<option>'+c+'</option>').join('')}</select></label>
      <label>Name (optional)<input name="name" maxlength="100"></label>
      <label>Email (optional)<input name="email" type="email" maxlength="254"></label>
      <label><input type="checkbox" name="reply"> Devon may reply by email.</label>
      <label><input type="checkbox" name="themes"> Devon may discuss anonymized themes publicly.</label>
    </details>
    <p>Use synthetic examples only. The test store is temporary. Do not enter private information.</p>
    <button type="button">Test submission</button>
    <p role="status" tabindex="-1"></p>
  </form>`
  const $=selector=>root.querySelector(selector)
  const form=$('form'),button=$('button'),status=$('[role=status]')
  // Never allow native form serialization, even on Enter.
  form.method='dialog'
  form.onsubmit=event=>event.preventDefault()
  form.addEventListener('invalid',event=>{if(event.target.closest('details'))$('details').open=true},true)
  button.onclick=async()=>{
    if(button.disabled||!form.reportValidity())return
    const data={}
    for(const field of form.querySelectorAll('[name]')){
      if(field.type==='checkbox')data[field.name]=field.checked
      else if(field.value)data[field.name]=field.value
    }
    const tell=message=>{status.textContent=message;status.focus()}
    if(!data.message?.trim())return tell('Write a message before submitting.')
    if(data.reply&&!data.email)return tell('Add an email for a reply or turn off reply permission.')
    button.disabled=true
    status.textContent='Checking delivery…'
    try{
      const result=await send(data)
      if(result.status===201 && (await result.json()).received===true){
        form.reset()
        tell('Test message received. Nothing was sent to Devon.')
      }else if(result.status===429)tell('Too many attempts. Wait a minute and try again.')
      else tell('Receipt unconfirmed. Your text is still here.')
    }catch{tell('Connection failed. Receipt unconfirmed. Your text is still here.')}
    finally{button.disabled=false}
  }
}
