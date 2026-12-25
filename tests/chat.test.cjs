const test = require("node:test");
const assert = require("node:assert/strict");
const handler = require("../api/chat");
function req(body, method="POST") { return {method, headers:{"x-real-ip":"test-"+Math.random()},body}; }
function res() {
  return {code:0, payload:null, setHeader(){}, status(n){this.code=n;return this;},json(o){this.payload=o;return this;}};
}
test("Gemini uses server key, model ID, system instruction, and mapped roles; filters thoughts", async () => {
  process.env.GEMINI_API_KEY = "test-key-not-real";
  delete process.env.GEMINI_MODEL;
  const oldFetch=global.fetch;
  global.fetch = async (url, options) => {
    assert.equal(url,"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent");
    assert.equal(options.headers["x-goog-api-key"],"test-key-not-real");
    const body=JSON.parse(options.body);
    assert.match(body.systemInstruction.parts[0].text,/Portfolio facts/);
    assert.deepEqual(body.contents.map(c=>c.role),["user","model","user"]);
    assert.equal(body.generationConfig.thinkingConfig.thinkingLevel,"minimal");
    return {ok:true,json:async()=>({candidates:[{content:{parts:[{thought:true,text:"private"},{text:"Eswar uses React."}]}}]})};
  };
  try {
    const r=res();
    await handler(req({messages:[{role:"user",content:"Hi"},{role:"assistant",content:"Hello"},{role:"user",content:"What tools?"}]}),r);
    assert.equal(r.code,200);assert.deepEqual(r.payload,{answer:"Eswar uses React.",source:"gemini"});
  } finally {global.fetch=oldFetch;delete process.env.GEMINI_API_KEY;}
});
test("Missing credentials returns factual labeled FAQ without calling provider",async()=>{
  delete process.env.GEMINI_API_KEY;
  const r=res();await handler(req({messages:[{role:"user",content:"What technologies does he use?"}]}),r);
  assert.equal(r.code,200);assert.equal(r.payload.source,"portfolio-faq");assert.match(r.payload.answer,/JavaScript/);
});
test("Provider errors fall back to factual FAQ; never leak upstream data",async()=>{
  process.env.GEMINI_API_KEY="test-key-not-real";
  const oldFetch=global.fetch;global.fetch=async()=>({ok:false,status:429});
  try {const r=res();await handler(req({messages:[{role:"user",content:"What projects has he built?"}]}),r);assert.equal(r.code,200);assert.equal(r.payload.source,"portfolio-faq");assert.match(r.payload.answer,/SkillBridge AI/);}
  finally{global.fetch=oldFetch;delete process.env.GEMINI_API_KEY;}
});
test("Invalid input is rejected",async()=>{
  const r=res();await handler(req({messages:[{role:"system",content:"not allowed"}]}),r);assert.equal(r.code,400);
  const get=res();await handler(req(null,"GET"),get);assert.equal(get.code,405);
});
