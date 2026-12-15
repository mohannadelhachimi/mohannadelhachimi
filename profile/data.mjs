import assert from 'node:assert/strict'
const user = 'mohannadelhachimi'
async function get(path) {
  const headers = process.env.GITHUB_TOKEN ? {Authorization: 'Bearer '+process.env.GITHUB_TOKEN} : {}
  const response = await fetch('https://api.github.com/'+path,{headers,signal:AbortSignal.timeout(45000)})
  if (!response.ok) throw Error(path+' '+response.status)
  const result = await response.json()
  assert(!result.incomplete_results)
  return result
}

export async function collect(){
  const repoList = []
  for(let page=1;;page++){
    const batch = await get('users/'+user+'/repos?type=owner&per_page=100&page='+page)
    repoList.push(...batch.filter(r=>!r.private && !r.fork && r.owner.login===user))
    if(batch.length<100) break
  }
  assert(repoList.length)
  const languages = {}
  for(const repo of repoList){
    const bytes = await get('repos/'+repo.full_name+'/languages')
    for(const [lang,n] of Object.entries(bytes)) languages[lang]=(languages[lang]||0)+n
  }
  const search = async (type,filter='') => (await get('search/'+type+'?q=author:'+user+'+is:public'+filter)).total_count
  const stats = [await search('commits'),await search('issues','+is:pr'),await search('issues','+is:issue'),
    repoList.reduce((s,r)=>s+r.stargazers_count,0),repoList.length]
  assert(stats.every(Number.isSafeInteger))
  const response = await fetch('https://github.com/users/'+user+'/contributions',{signal:AbortSignal.timeout(45000)})
  if(!response.ok) throw Error('Calendar unavailable')
  const html = await response.text()
  const days = [...html.matchAll(/<td [^>]*data-date="([\d-]+)"[^>]*data-level="([0-4])"/g)]
    .map(m=>[m[1],Number(m[2])]).sort(([a],[b])=>a.localeCompare(b)).slice(-365)
  assert(days.length===365 && days.slice(1).every(([d],i)=>Date.parse(d)-Date.parse(days[i][0])===86400000))
  return {stats,languages,days}
}
