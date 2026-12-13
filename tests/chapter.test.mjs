import test from 'node:test'
import assert from 'node:assert/strict'
import {answer,initial,resume,songs,story} from '../src/story.ts'
test('All rounds accept only the displayed notes and finish once',()=>{
  songs.forEach((song,round)=>song.forEach((note,i)=>{
    assert.equal(answer(round,i,(note+1)%3),'retry')
    assert.equal(answer(round,i,note),i<song.length-1?'next':round===songs.length-1?'finish':'round')
  }))
})
test('Both routes and every line restore correctly',()=>{
  for(const phase of Object.keys(story)){
    for(const line of story[phase].keys()){
      const save={...initial(),phase,line,boy:true}
      const saved=resume(JSON.stringify(save))
      assert.equal(saved.phase,phase)
      assert.equal(saved.line,line)
      if(['walk','bus'].includes(phase))assert.equal(saved.route,phase)
    }
  }
})
test('Corrupt progress starts safely',()=>{
 for (const raw of ['','{','null','{}','{"phase":"meet"}',JSON.stringify({...initial(),phase:'end'}),JSON.stringify({...initial(),round:3})])
   assert.deepEqual(resume(raw),initial())
})
