/**
 * Script uji endpoint backend KIMURA SPK
 * Jalankan: node test_api.js
 */

const BASE_URL = 'http://localhost:5000/api';
let TOKEN = '';

async function request(method, path, body = null, useAuth = false) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  if (useAuth && TOKEN) {
    opts.headers['Authorization'] = `Bearer ${TOKEN}`;
  }
  if (body) {
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(`${BASE_URL}${path}`, opts);
  const data = await res.json();
  return { status: res.status, data };
}

function log(label, result) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📋 ${label}`);
  console.log(`   Status: ${result.status}`);
  console.log(`   Response:`, JSON.stringify(result.data, null, 2));
}

async function runTests() {
  console.log('🧪 Memulai pengujian endpoint KIMURA SPK Backend...\n');

  // 1. Login
  const loginRes = await request('POST', '/auth/login', {
    username: 'admin',
    password: 'password'
  });
  log('1. POST /api/auth/login', loginRes);
  if (loginRes.data.success) {
    TOKEN = loginRes.data.data.token;
    console.log('   ✅ Token diperoleh!');
  } else {
    console.log('   ❌ Login gagal, menghentikan test.');
    process.exit(1);
  }

  // 2. Get Me
  const meRes = await request('GET', '/auth/me', null, true);
  log('2. GET /api/auth/me', meRes);

  // 3. Get Suppliers
  const suppRes = await request('GET', '/suppliers');
  log('3. GET /api/suppliers', suppRes);

  // 4. Get Suppliers with search
  const suppSearchRes = await request('GET', '/suppliers?q=sumber');
  log('4. GET /api/suppliers?q=sumber', suppSearchRes);

  // 5. Get Criteria
  const critRes = await request('GET', '/criteria');
  log('5. GET /api/criteria', critRes);

  // 6. Get Assessment Matrix
  const matRes = await request('GET', '/assessments/matrix');
  log('6. GET /api/assessments/matrix', matRes);

  // 7. SAW Calculate
  const sawRes = await request('GET', '/saw/calculate');
  log('7. GET /api/saw/calculate (RANKING)', sawRes);

  // Verifikasi ranking
  if (sawRes.data.success && sawRes.data.data.rankedResults) {
    const ranking = sawRes.data.data.rankedResults;
    console.log('\n   📊 Hasil Ranking SAW:');
    ranking.forEach(r => {
      console.log(`      #${r.rank} ${r.supplierName} — V_i = ${r.finalScore} (${r.recommendation})`);
    });

    // Check expected values (verified via manual SAW calculation against seed data)
    // With seed data, SUP-02 has the highest Vi because lower cost (70) normalizes to 1.0
    const expectedOrder = [
      'CV Sentosa Abadi Sparepart',   // Vi ≈ 0.9716
      'PT Sumber Motor Sejahtera'     // Vi ≈ 0.9549
    ];
    if (ranking[0].supplierName === expectedOrder[0]) {
      console.log(`   ✅ Peringkat #1 BENAR: ${ranking[0].supplierName} (Vi=${ranking[0].finalScore})`);
    } else {
      console.log(`   ❌ Peringkat #1: ${ranking[0].supplierName} (expected ${expectedOrder[0]})`);
    }
    if (ranking[1].supplierName === expectedOrder[1]) {
      console.log(`   ✅ Peringkat #2 BENAR: ${ranking[1].supplierName} (Vi=${ranking[1].finalScore})`);
    } else {
      console.log(`   ❌ Peringkat #2: ${ranking[1].supplierName} (expected ${expectedOrder[1]})`);
    }
    // Verify SUP-01 score ≈ 0.9549
    const sup01 = ranking.find(r => r.supplierCode === 'SUP-01');
    if (sup01 && Math.abs(sup01.finalScore - 0.9549) < 0.001) {
      console.log(`   ✅ SUP-01 V_i = ${sup01.finalScore} (expected ≈ 0.9549)`);
    }
  }

  // 8. Dashboard Summary
  const dashRes = await request('GET', '/dashboard/summary');
  log('8. GET /api/dashboard/summary', dashRes);

  // 9. Report Recap
  const repRes = await request('GET', '/reports/recap');
  log('9. GET /api/reports/recap', repRes);

  console.log(`\n${'='.repeat(60)}`);
  console.log('🏁 Pengujian selesai!');
}

runTests().catch(err => {
  console.error('❌ Error saat pengujian:', err.message);
  process.exit(1);
});
