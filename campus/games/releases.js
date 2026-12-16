// Notify only at a safe boundary. The driver decides whether to reload.
// No polling, telemetry submission, storage, worker replacement or navigation.
export async function availableRelease(phase,current,request=fetch){
  if(!['grid','done'].includes(phase)||!/^[0-9a-f]{16}$/.test(current))return false
  try{
    const response=await request('/race-release.json',{cache:'no-store',redirect:'error',credentials:'omit'})
    if(!response.ok)return false
    const {id}=await response.json()
    return /^[0-9a-f]{16}$/.test(id)&&id!==current
  }catch{return false}
}
