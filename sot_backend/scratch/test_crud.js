const BASE_URL = 'http://localhost:5000/api';

async function req(method, path, body = null, token = null) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE_URL}${path}`, opts);
  return { status: res.status, data: await res.json() };
}

async function run() {
  // Login
  const login = await req('POST', '/auth/login', { username: 'admin', password: 'password' });
  const token = login.data.data.token;

  // Test 401 without token
  const unauth = await req('POST', '/suppliers', { code: 'SUP-99', name: 'Test', contact: '1', address: '1' });
  console.log('401 check:', unauth.status === 401 ? 'PASS' : 'FAIL', unauth.status);

  // Test POST/PUT/DELETE supplier
  const createSup = await req('POST', '/suppliers', {
    code: 'SUP-99', name: 'Test Supplier', contact: '0811-0000', address: 'Jl. Test', notes: 'Note'
  }, token);
  console.log('POST /suppliers:', createSup.status === 201 ? 'PASS' : 'FAIL', createSup.data);
  const supId = createSup.data.data.id;

  const updateSup = await req('PUT', `/suppliers/${supId}`, {
    name: 'Test Supplier Updated', contact: '0811-1111', address: 'Jl. Test 2', notes: 'Updated'
  }, token);
  console.log('PUT /suppliers/:id:', updateSup.status === 200 ? 'PASS' : 'FAIL', updateSup.data);

  const delSup = await req('DELETE', `/suppliers/${supId}`, null, token);
  console.log('DELETE /suppliers/:id:', delSup.status === 200 ? 'PASS' : 'FAIL', delSup.data);

  // Test POST/PUT/DELETE criteria
  const createCrit = await req('POST', '/criteria', {
    code: 'C99', name: 'Test Crit', type: 'benefit', weight: 10, description: 'Test'
  }, token);
  console.log('POST /criteria:', createCrit.status === 201 ? 'PASS' : 'FAIL', createCrit.data);

  const allCrit = await req('GET', '/criteria');
  const crit99 = allCrit.data.data.criteria.find(c => c.code === 'C99');
  const updateCrit = await req('PUT', `/criteria/${crit99.id}`, {
    name: 'Test Crit Updated', type: 'cost', weight: 15, description: 'Updated'
  }, token);
  console.log('PUT /criteria/:id:', updateCrit.status === 200 ? 'PASS' : 'FAIL', updateCrit.data);

  const delCrit = await req('DELETE', `/criteria/${crit99.id}`, null, token);
  console.log('DELETE /criteria/:id:', delCrit.status === 200 ? 'PASS' : 'FAIL', delCrit.data);

  // Test bulk weights invalid (!= 100) and valid (== 100)
  const invalidBulk = await req('PUT', '/criteria/weights/bulk', {
    weights: [{ id: 1, weight: 50 }, { id: 2, weight: 30 }]
  }, token);
  console.log('PUT /criteria/weights/bulk (invalid):', invalidBulk.status === 400 ? 'PASS' : 'FAIL', invalidBulk.data);

  const validBulk = await req('PUT', '/criteria/weights/bulk', {
    weights: [{ id: 1, weight: 25 }, { id: 2, weight: 30 }, { id: 3, weight: 25 }, { id: 4, weight: 20 }]
  }, token);
  console.log('PUT /criteria/weights/bulk (valid):', validBulk.status === 200 ? 'PASS' : 'FAIL', validBulk.data);

  // Test assessment cell & 404
  const cellRes = await req('PUT', '/assessments/cell', { supplierId: 1, criterionId: 1, score: 80 }, token);
  console.log('PUT /assessments/cell:', cellRes.status === 200 ? 'PASS' : 'FAIL', cellRes.data);

  const notFound = await req('GET', '/nonexistent-route');
  console.log('404 handler:', notFound.status === 404 ? 'PASS' : 'FAIL', notFound.data);
}

run().catch(e => { console.error(e); process.exit(1); });
