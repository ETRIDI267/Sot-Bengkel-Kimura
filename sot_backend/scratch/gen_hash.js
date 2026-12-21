import bcrypt from 'bcryptjs';

// The hash from kimura_spk.sql (PHP style $2y$)
const phpHash = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
// Normalize $2y$ -> $2a$
const nodeHash = '$2a$' + phpHash.slice(4);

const result1 = await bcrypt.compare('password', nodeHash);
console.log('password matches:', result1);

const result2 = await bcrypt.compare('admin123', nodeHash);
console.log('admin123 matches:', result2);
